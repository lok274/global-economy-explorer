// Node-only local package storage. All reads stay inside the verified package.
// The public security inventory, not a compressed stream, defines the URLs.
const {createHash,webcrypto}=require('node:crypto');
const {deflateRawSync,inflateRawSync}=require('node:zlib');
const {scanPublicTree}=require('./security-framework');
const MiB=1024*1024,MAX_PACK=8*MiB,MAX_EXPANDED=32*MiB;
const need=(ok,why)=>{if(!ok)throw Error('Local attachments: '+why)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const wire=rows=>Buffer.from(JSON.stringify(rows)+'\n');
function checked(record,bytes){
 need(Buffer.isBuffer(bytes)&&bytes.length===record.bytes&&sha(bytes)===record.sha256,'content changed '+record.path);
 return bytes;
}
// Parse only the canonical JSON of generated data. Never execute package code.
function projection(bytes,name){
 const text=bytes.toString('utf8'),start='\nconst '+name+' = ',end=';\nexport { '+name+' };\n';
 const i=text.indexOf(start);
 need(i>=0&&text.endsWith(end)&&Buffer.from(text).equals(bytes),'invalid security projection');
 const json=text.slice(i+start.length,-end.length),obj=JSON.parse(json);
 need(JSON.stringify(obj,null,2)===json,'noncanonical security projection');
 return obj;
}
async function inventory(read,pages){
 const {verifyInventory}=await import('../security/integrity.js');
 const {packFor}=await import('../release/manifest.js');
 const index=projection(read('data/security-index.js'),'SECURITY_INDEX');
 const entry=pages.find(p=>p.page==='security.html')?.bootstrap;
 need(/^runtime\/security-[a-f0-9]{24}\/security\/console\.js$/.test(entry),'missing scoped security entry');
 const series=require('./series-runtime');
 const summary=series.binding(read('security.html').toString('utf8'),'security').get('security/integrity-summary.js');
 index.integrity=summary?series.decode(summary,read(summary),'integritysummary').INTEGRITY_SUMMARY:
  projection(read(entry.replace(/console\.js$/,'integrity-summary.js')),'INTEGRITY_SUMMARY');
 const data=projection(read('data/security-integrity.js'),'SECURITY_INTEGRITY');
 const records=await verifyInventory(data,index,{digest:webcrypto.subtle});
 return records.filter(r=>packFor(r.path)).map(({path,bytes,sha256})=>({path,bytes,sha256}));
}
function checkExpandedSize(records){
 need(records.reduce((n,r)=>n+r.bytes,0)<=MAX_EXPANDED,'expanded budget');
}
function inflate(row,encoded){
 need(typeof encoded==='string','invalid stream');
 const raw=Buffer.from(encoded,'base64');
 need(raw.length&&raw.toString('base64')===encoded,'invalid encoding');
 const {buffer,engine}=inflateRawSync(raw,{info:true,maxOutputLength:row.bytes});
 need(engine.bytesWritten===raw.length,'trailing bytes');
 return checked(row,buffer);
}
async function pack(contents,pages){
 const {PACKS,packFor}=await import('../release/manifest.js');
 const records=await inventory(p=>contents.get(p),pages);
 checkExpandedSize(records);
 const packs=new Map();
 for(const file of PACKS){
  need(!contents.has(file),'reserved storage path');
  const rows=records.filter(r=>packFor(r.path)===file).map(r=>{
   const b=checked(r,contents.get(r.path));
   return [r.path,deflateRawSync(b,{level:9}).toString('base64')];
  });
  const bytes=wire(rows);
  need(rows.length&&bytes.length<=MAX_PACK,'empty or oversized archive');
  packs.set(file,bytes);
 }
 for(const r of records)contents.delete(r.path);
 for(const [file,b] of packs)contents.set(file,b);
 return records;
}
// The manifest binds both physical files and logical records. Recheck against
// the original security index even if the package has been re-sealed.
async function open(m,read){
 const {isLocalPolicy,PACKS,packFor}=await import('../release/manifest.js');
 const {RELEASE_POLICY}=await import('../release/policy.js');
 const files=new Map(m.files.map(r=>[r.path,r])),routes=new Map();
 const policy=m.policyVersion,packed=isLocalPolicy(policy);
 const bytes=p=>{need(files.has(p),'missing '+p);return checked(files.get(p),read(p))};
 need(PACKS.every(p=>files.has(p)===packed),'reserved pack paths');
 if(!packed&&m.policyVersion===RELEASE_POLICY&&m.environment!=='production'&&files.has('data/security-integrity.js')){
  // A genuine older static package carries its indexed attachments directly.
  const data=projection(bytes('data/security-integrity.js'),'SECURITY_INTEGRITY');
  for(const r of data.records)if(packFor(r.path)){
   const file=files.get(r.path);
   need(file&&file.bytes===r.bytes&&file.sha256===r.sha256,'missing original static URL');
  }
 }
 if(packed){
  const indexed=await inventory(bytes,m.pages);
  // Count only members stored by this version. Older packages must still
  // supply every other indexed original directly and with the same digest.
  const expected=indexed.filter(r=>packFor(r.path,policy));
  checkExpandedSize(expected);
  for(const r of indexed)if(!packFor(r.path,policy))checked(r,bytes(r.path));
  need(m.environment!=='production'&&JSON.stringify(expected)===JSON.stringify(m.attachments),'index mismatch');
  const decoded=new Map();
  for(const file of PACKS){
   const list=expected.filter(r=>packFor(r.path,policy)===file);
   need(list.length&&files.get(file).bytes<=MAX_PACK,'invalid pack size');
   const data=bytes(file),rows=JSON.parse(data.toString('utf8'));
   need(Array.isArray(rows)&&rows.length===list.length&&wire(rows).equals(data),'noncanonical or incomplete archive');
   for(const [i,r] of list.entries()){
    const pair=rows[i];
    need(Array.isArray(pair)&&pair.length===2&&pair[0]===r.path&&!files.has(r.path),'missing, duplicate or shadowed URL');
    decoded.set(r.path,inflate(r,pair[1]));
    routes.set(r.path,{file,r,encoded:pair[1]});
   }
  }
  need(scanPublicTree({files:[...decoded.keys()],contents:decoded}).findings.length===0,'decoded public security scan failed');
 }
 // Keep the two physical containers private to the server. Recheck disk
 // integrity on each request and inflate only the requested member.
 return p=>{
  if(PACKS.includes(p))return null;
  const route=routes.get(p);
  if(!route)return files.has(p)?bytes(p):null;
  bytes(route.file);
  return inflate(route.r,route.encoded);
 };
}
module.exports={pack,open};

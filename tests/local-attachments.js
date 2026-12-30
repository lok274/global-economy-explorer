const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash,webcrypto}=require('node:crypto'),{deflateRawSync}=require('node:zlib');
const {pack,open}=require('../scripts/local-attachments');
const {SECURITY_INTEGRITY}=require('../data/security-integrity.js');
const {verifyRecord}=require('../security/integrity.js');
const hash=b=>createHash('sha256').update(b).digest('hex');
const record=([path,b])=>({path,bytes:b.length,sha256:hash(b)});
const cmp=(a,b)=>a.path<b.path?-1:a.path>b.path?1:0;
const wire=x=>Buffer.from(JSON.stringify(x)+'\n');
async function exercise(){
 const {PACKS,LOCAL_POLICY,PREVIOUS_LOCAL_POLICY,FIRST_LOCAL_POLICY,packFor}=await import('../release/manifest.js');
 // Select the expected URL classes independently of the storage rules.
 const added=SECURITY_INTEGRITY.records.filter(({path:p})=>
  /^data\/imports\/wdi-core-[^/]+\/(?!drafts\/).*\.json$/.test(p)||
  p.startsWith('data/lineage/')||p.startsWith('data/partitions/teaching/'));
 assert.ok(added.length>=64);
 for(const r of added){
  assert.equal(packFor(r.path),r.path.endsWith('.js')?PACKS[1]:PACKS[0],r.path);
  for(const v of ['release-environment-v9','release-environment-v10'])assert.equal(packFor(r.path,v),undefined);
 }
 assert.deepEqual([FIRST_LOCAL_POLICY,PREVIOUS_LOCAL_POLICY,LOCAL_POLICY],['release-environment-v9','release-environment-v10','release-environment-v11']);
 for(const p of ['data/imports/wdi-core-001/../x.json','data/imports/wdi-core-001/private.json',
  'data/imports/wdi-core-001/crosscheck/metadata/NY.GDP.json','data/imports/not-a-batch/NY.GDP.json',
  'data/lineage/unregistered.json','data/partitions/teaching/sub/other.js',
  'data/partitions/teaching-manifest.js','data/partitions/published/estimate.js',
  'data/configuration/registry.json','data/publication-ledger.json','runtime/a/data/partitions/teaching/history.js',
  'series/'+'f'.repeat(64)+'.json',...PACKS])assert.equal(packFor(p),undefined,p);
 const originals=SECURITY_INTEGRITY.records.filter(r=>packFor(r.path));
 const leaves=originals.filter(r=>r.path.endsWith('.js')&&!added.includes(r));
 assert.deepEqual(leaves.map(r=>r.path),['catalog','research-angles','hk-series','publication-state','evidence-registry','partitions/published/reported','governance-index','lineage-index','metadata-index','metadata/datasets','metadata/dictionary','metadata/angles','monitoring-baseline'].map(name=>'data/'+name+'.js').sort());
 for(const p of ['data/security-index.js','data/security-integrity.js','security/integrity-summary.js','changes/impact-index.js','data/metadata/reference.js','data/other.js'])assert.equal(packFor(p),undefined);
 const entry=fs.readFileSync('security.html','utf8').match(/src="\.\/(runtime\/security-[a-f0-9]{24}\/security\/console\.js)"/)[1];
 const pages=[{page:'security.html',bootstrap:entry}];
 const source=[...originals.map(r=>r.path),'data/security-integrity.js','data/security-index.js',entry.replace('console.js','integrity-summary.js')];
 source.push('security.html',...require('../scripts/series-runtime').binding(fs.readFileSync('security.html','utf8'),'security').values());
 const inputs=()=>new Map(source.map(p=>[p,fs.readFileSync(p)]));
 const c=inputs(),attachments=await pack(c,pages);
 const m={environment:'preview',pages,policyVersion:LOCAL_POLICY,attachments,files:[...c].map(record).sort(cmp)};
 const read=await open(m,p=>c.get(p));
 for(const r of originals)assert.ok(read(r.path).equals(fs.readFileSync(r.path)));
 console.log('Replayed all '+attachments.length+' local URLs in '+PACKS.map(p=>c.get(p).length).join(' + ')+' bytes.');
 for(const p of PACKS)assert.equal(read(p),null);
 assert.deepEqual([...c].filter(([p])=>PACKS.includes(p)).length,2);
 assert.equal(attachments.length,originals.length);
 const second=inputs();
 assert.deepEqual(await pack(second,pages),attachments);
 assert.deepEqual(second,c);
 const first=attachments[0];
 for(const area of ['imports','lineage','partitions/teaching']){
  const r=added.find(x=>x.path.startsWith('data/'+area+'/'));
  const missing=inputs();missing.delete(r.path);
  await assert.rejects(()=>pack(missing,pages),/content changed/);
  const wrong=inputs();wrong.get(r.path)[0]^=1;
  await assert.rejects(()=>pack(wrong,pages),/content changed/);
 }
 const changed=inputs();
 changed.get(first.path)[0]^=1;
 await assert.rejects(()=>pack(changed,pages),/content changed/);
 const broken=m=>open(m,p=>c.get(p));
 for(const p of PACKS){
  const files=m.files.map(r=>r.path===p?{...r,bytes:8*1024*1024+1}:r);
  await assert.rejects(()=>broken({...m,files}),/invalid pack size/);
 }
 // A valid inventory can describe more than the local expansion budget.
 // Change only the in-memory declarations. Both paths must stop before inflation.
 const series=require('../scripts/series-runtime'),large=inputs(),html=large.get('security.html').toString();
 const inv=structuredClone(SECURITY_INTEGRITY),r=inv.records.find(r=>r.path===added[0].path);
 const link=series.binding(html,'security').get('security/integrity-summary.js');
 const data=series.decode(link,large.get(link),'integritysummary'),summary=data.INTEGRITY_SUMMARY;
 const extra=32*1024*1024+1-attachments.reduce((n,r)=>n+r.bytes,0);
 r.bytes+=extra;summary.bytes+=extra;summary.groups[r.group].bytes+=extra;
 const json=JSON.stringify(inv,null,2);
 summary.manifestSha256=hash(json+'\n');
 const b=series.encode(series.specs.find(s=>s.key==='integritysummary'),data);
 large.set(series.resource(hash(b)),b);
 large.set('security.html',Buffer.from(html.replace(hash(large.get(link)),hash(b))));
 const file='data/security-integrity.js';
 large.set(file,Buffer.from(large.get(file).toString().replace(JSON.stringify(SECURITY_INTEGRITY,null,2),json)));
 await assert.rejects(()=>pack(large,pages),/expanded budget/);
 for(const p of PACKS)large.set(p,c.get(p));
 await assert.rejects(()=>open({...m,files:[...large].map(record)},p=>large.get(p)),/expanded budget/);
 await assert.rejects(()=>broken({...m,environment:'production'}),/index mismatch/);
 await assert.rejects(()=>broken({...m,attachments:attachments.slice(1)}),/index mismatch/);
 await assert.rejects(()=>broken({...m,attachments:[...attachments].reverse()}),/index mismatch/);
 await assert.rejects(()=>broken({...m,attachments:[...attachments,{...first,path:'../private.json'}]}),/index mismatch/);
 // Re-sign the physical bytes as if the attacker also rebuilt the envelope.
 // Independent URL and security inventory checks must still fail.
 async function rejectArchive(edit,why,file=PACKS[0]){
  const data=new Map(c),rows=JSON.parse(c.get(file));
  edit(rows);data.set(file,wire(rows));
  const candidate={...m,files:[...data].map(record).sort(cmp)};
  await assert.rejects(()=>open(candidate,p=>data.get(p)),why);
 }
 await rejectArchive(rows=>rows.pop(),/incomplete/);
 await rejectArchive(rows=>rows[0]=rows[1],/shadowed/);
 await rejectArchive(rows=>rows[0][0]='../private.json',/shadowed/);
 await rejectArchive(rows=>rows[0][1]='invalid',/encoding/);
 await rejectArchive(rows=>rows[0][1]=Buffer.concat([Buffer.from(rows[0][1],'base64'),Buffer.from([0])]).toString('base64'),/trailing/);
 await rejectArchive(rows=>rows[0][1]=deflateRawSync(Buffer.from('[]')).toString('base64'),/content changed/);
 await rejectArchive(rows=>rows[0][1]=deflateRawSync(Buffer.alloc(600000)).toString('base64'),/larger than|output length|buffer/i);
 for(const area of ['imports','lineage','partitions/teaching']){
  const {path}=added.find(r=>r.path.startsWith('data/'+area+'/'));
  await rejectArchive(rows=>rows.find(([p])=>p===path)[1]=deflateRawSync(Buffer.from('{}')).toString('base64'),/content changed/,packFor(path));
 }
 const shadow=new Map(c);
 shadow.set(first.path,read(first.path));
 await assert.rejects(()=>broken({...m,files:[...shadow].map(record)}),/shadowed/);
 const stored=c.get(PACKS[0]);
 stored[5]^=1;
 assert.throws(()=>read(originals.find(r=>packFor(r.path)===PACKS[0]).path),/content changed/);
 stored[5]^=1;
 // v9 used two archives, v10 moved another 13 canonical leaves into them.
 for(const policyVersion of [FIRST_LOCAL_POLICY,PREVIOUS_LOCAL_POLICY]){
  const older=new Map(c),plain=new Set([...added,...(policyVersion===FIRST_LOCAL_POLICY?leaves:[])].map(r=>r.path));
  for(const r of originals){
   if(plain.has(r.path)){
    assert.equal(packFor(r.path,policyVersion),undefined);
    older.set(r.path,read(r.path));
   }else assert.equal(packFor(r.path,policyVersion),packFor(r.path));
  }
  for(const p of PACKS)older.set(p,wire(JSON.parse(c.get(p)).filter(([url])=>!plain.has(url))));
  const prior={...m,policyVersion,attachments:attachments.filter(r=>!plain.has(r.path)),files:[...older].map(record).sort(cmp)};
  assert.ok(prior.attachments.length>=25);
  const legacyPacked=await open(prior,p=>older.get(p));
  for(const r of originals)assert.deepEqual(legacyPacked(r.path),read(r.path));
  await assert.rejects(()=>broken({...m,policyVersion}),/missing/);
  await assert.rejects(()=>open({...prior,policyVersion:LOCAL_POLICY},p=>older.get(p)),/index mismatch/);
  const absent=added[0].path;
  await assert.rejects(()=>open({...prior,files:prior.files.filter(r=>r.path!==absent)},p=>older.get(p)),/missing/);
 }
 // Legacy v8 remains valid with physical originals, never with missing URLs.
 const staticFiles=inputs();
 const prior={...m,policyVersion:'release-environment-v8',files:[...staticFiles].map(record)};
 delete prior.attachments;
 const legacy=await open(prior,p=>staticFiles.get(p));
 assert.deepEqual(legacy(first.path),fs.readFileSync(first.path));
 prior.files=prior.files.filter(r=>r.path!==first.path);
 await assert.rejects(()=>open(prior,p=>staticFiles.get(p)),/missing original/);
 return originals;
}
async function exercisePackages(dir,[prod,...local]){
 const originals=await exercise();
 const {PACKS,packFor,validateManifest,LOCAL_POLICY}=await import('../release/manifest.js');
 const {serveVerifiedFiles}=require('../scripts/browser-quality');
 const {verifyPackage,writePackage}=require('../scripts/release-management');
 assert.equal(prod.manifest.policyVersion,'release-environment-v8');
 assert.ok(!prod.manifest.attachments&&PACKS.every(p=>!prod.contents.has(p)));
 assert.deepEqual(local.map(p=>p.manifest.environment),['preview','development']);
 for(const r of originals)assert.deepEqual(prod.contents.get(r.path),fs.readFileSync(r.path));
 for(const plan of local){
  const m=plan.manifest,base=path.join(dir,m.environment),site=path.join(base,'site');
  assert.equal(m.policyVersion,LOCAL_POLICY);
  assert.ok(m.files.length<=600);
  assert.ok(m.attachments.length>=102);
  assert.ok(m.files.some(r=>r.path.startsWith('series/')));
  for(const p of ['data/configuration/registry.json','data/security-integrity.js','data/acceptance-release.js','data/publication-ledger.json'])
   assert.ok(plan.contents.has(p));
  const server=await serveVerifiedFiles(base,m);
  try{
   assert.equal(m.attachments.length,originals.length);
   assert.ok(!m.files.some(r=>packFor(r.path)));
   assert.ok(PACKS.every(p=>plan.contents.has(p)));
   for(const r of originals){
    assert.ok(!fs.existsSync(path.join(site,r.path)));
    const url=server.origin+'/'+r.path;
    const res=await fetch(url+'?stage=193');
    assert.equal(res.status,200);
    const mime={'.csv':'text/csv','.json':'application/json','.js':'text/javascript'}[path.extname(r.path)]+'; charset=utf-8';
    assert.equal(res.headers.get('content-type'),mime);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),prod.contents.get(r.path));
    const head=await fetch(url,{method:'HEAD'});
    assert.equal(head.status,200);assert.equal(Number(head.headers.get('content-length')),r.bytes);assert.equal(head.headers.get('content-type'),mime);
    assert.equal((await head.arrayBuffer()).byteLength,0);
    const result=await verifyRecord(r,{base:server.origin+'/',digest:webcrypto.subtle});
    assert.equal(result.status,'pass');
   }
   for(const p of [...PACKS,'unknown.json'])assert.equal((await fetch(server.origin+'/'+p)).status,404);
   for(const storage of PACKS){
    const r=originals.find(row=>packFor(row.path)===storage);
    const p=path.join(site,storage),b=fs.readFileSync(p),changed=Buffer.from(b);
    changed[8]^=1;
    try{
     fs.writeFileSync(p,changed);
     assert.equal((await fetch(server.origin+'/'+r.path)).status,409);
     await assert.rejects(()=>verifyPackage(base),/integrity mismatch/);
     fs.unlinkSync(p);
     assert.equal((await fetch(server.origin+'/'+r.path)).status,409);
     const empty=fs.readdirSync(path.dirname(p)).length===0;
     await assert.rejects(()=>verifyPackage(base),empty?/Unexpected empty directory/:/Payload missing or extra paths/);
    }finally{fs.writeFileSync(p,b)}
   }
   assert.deepEqual(await verifyPackage(base),m);
  }finally{await server.close()}
  const altered=structuredClone(m);
  altered.attachments[0].sha256='0'.repeat(64);
  const {packageId,...body}=altered;
  altered.packageId='release-'+hash(JSON.stringify(body));
  await validateManifest(altered,{digest:webcrypto.subtle});
  const out=path.join(dir,'bad-attachment-'+m.environment);
  await assert.rejects(()=>writePackage({manifest:altered,contents:plan.contents},out),/index mismatch/);
  assert.ok(!fs.existsSync(path.join(out,'READY')));
  for(const update of [a=>a.attachments.reverse(),a=>a.attachments[0].path='../data/x.json',a=>a.attachments[0].bytes=0,
   a=>a.environment='production',a=>a.policyVersion='release-environment-v10',a=>a.policyVersion='release-environment-v12']){
   const bad=structuredClone(m);update(bad);
   const {packageId,...rest}=bad;
   bad.packageId='release-'+hash(JSON.stringify(rest));
   await assert.rejects(()=>validateManifest(bad,{digest:webcrypto.subtle}));
  }
  console.log('Verified '+m.environment+' GET, HEAD, security checks and disk tamper refusal for '+originals.length+' attachment URLs.');
 }
}
module.exports={exercisePackages};
if(require.main===module)exercise().catch(e=>{console.error(e);process.exitCode=1});

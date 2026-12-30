// Versioned browser files are materialized locally and on Pages. Only new
// content and its immutable URL bindings enter the Git tree after Stage 186.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,RUNTIME_PAGES}=require('./site-manifest');
const volumes=require('./runtime-volumes');
const DIR='scripts/runtime-deltas/';
const isArchive=p=>p.startsWith(DIR)||p.startsWith(volumes.DIR);
const BASE_FILES=29959,BASE_ROOTS=1334,MAX_SOURCE_FILES=30000,MAX_ROOTS=2000;
const BASE='caecfc044a96b9843c1b83954e8a0f67f7d16acfef03eb4772f5b6ec080d9783';
// The final standalone pack commits to all seven originals through its parent chain.
const SEALED_COUNT=7,SEALED_TIP='11834483dd28cd9aa4e238e8e01c88b556476017a4f5dbdf6863365e1f88e298';
const MiB=1024*1024, MAX_ROOT=32*MiB, MAX_PACK=volumes.BYTES;
const need=(ok,message)=>{if(!ok)throw Error('Runtime delta: '+message)};
function checkSourceCount(n){
 need(Number.isSafeInteger(n)&&n>=0&&n<=MAX_SOURCE_FILES,'source runtime file limit');
 return MAX_SOURCE_FILES-n;
}
const sha=b=>createHash('sha256').update(b).digest('hex');
const wire=obj=>Buffer.from(JSON.stringify(obj)+'\n');
const validHash=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
const kinds=new Map(RUNTIME_PAGES.map(p=>[p.kind,p]));
const prefix=p=>p.split('/').slice(0,2).join('/')+'/';
function member(p){
 need(typeof p==='string'&&p.length<=320&&/^runtime\/(?:scope-[a-f0-9]{16}|[a-z-]+-[a-f0-9]{24})\/[a-zA-Z0-9_.\/-]+\.(js|css)$/.test(p)
  &&p.split('/').every(s=>/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(s)&&!s.endsWith('.')&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s)),'invalid runtime path');
 return p;
}
function regular(base,rel,max=MAX_ROOT){
 const file=path.resolve(base,rel),stat=fs.lstatSync(file);
 need(file.startsWith(base+path.sep)&&fs.realpathSync(file)===file&&stat.isFile()&&stat.size<=max,'unsafe member '+rel);
 const bytes=fs.readFileSync(file);
 need(bytes.length===stat.size,'read changed '+rel);
 return bytes;
}
function safeDirectory(dir,create=false){
 dir=path.resolve(dir);
 if(create&&!fs.existsSync(dir))fs.mkdirSync(dir);
 need(fs.lstatSync(dir).isDirectory()&&fs.realpathSync(dir)===dir,'linked or unsafe directory');
}
function writeNew(base,p,b){
 let dir=base;
 for(const s of p.split('/').slice(0,-1)){dir=path.join(dir,s);safeDirectory(dir,true)}
 fs.writeFileSync(path.join(base,p),b,{flag:'wx'});
 need(regular(base,p).equals(b),'write mismatch '+p);
}
function packName(sequence,b){
 return DIR+String(sequence).padStart(6,'0')+'-'+sha(b)+'.json';
}
function recordName(sequence,b){
 return 'record '+String(sequence).padStart(6,'0')+'-'+sha(b);
}
function rules(name,roots){
 return '# Runtime delta '+name+'\n'+[...roots].map(p=>'/'+p+'\n').join('');
}
function archiveFiles(base,snapshot,folder){
 if(snapshot)return [...snapshot.keys()].filter(p=>p.startsWith(folder)).sort();
 const dir=path.join(base,folder);
 if(!fs.existsSync(dir))return [];
 safeDirectory(dir);
 return fs.readdirSync(dir).sort().map(n=>folder+n);
}
function rootId(files){
 const h=createHash('sha256');
 for(const [name,b] of files){h.update(name+'\0'+b.length+'\0');h.update(b)}
 return h.digest('hex').slice(0,24);
}
function catalog(base=root,snapshot=null,pending=null){
 const standalone=archiveFiles(base,snapshot,DIR),parts=archiveFiles(base,snapshot,volumes.DIR);
 const names=standalone.concat(parts);
 need(standalone.length<=SEALED_COUNT,'standalone packs sealed');
 checkSourceCount(BASE_FILES+names.length);
 need(standalone.every(p=>/^\d{6}-[a-f0-9]{64}\.json$/.test(p.slice(DIR.length))),'unexpected archive entry');
 const roots=new Set(),paths=new Map(),objects=new Map(),external=new Map();
 const read=(p,max=MAX_ROOT)=>{
  if(!snapshot)return regular(base,p,max);
  const b=snapshot.get(p);
  need(Buffer.isBuffer(b)&&b.length<=max,'missing or oversized snapshot member '+p);
  return b;
 };
 let prior=BASE,size=0,uniqueBytes=0,expectedRules='',generations=0;
 function consume(bytes,name){
  need(++generations<=2000,'archive count');
  if(name)need(name===packName(generations,bytes),'pack digest or sequence mismatch');
  else name=recordName(generations,bytes);
  const {parent,entries,added}=JSON.parse(bytes);
  need(parent===prior&&Array.isArray(entries)&&entries.length>0&&entries.length<=4096&&
   Array.isArray(added)&&added.length<=entries.length&&wire({parent,entries,added}).equals(bytes),'noncanonical or unlinked pack');
  prior=sha(bytes);
  const newRoots=new Set(),used=new Set(),folded=new Set();
  let last='',previousObject='';
  for(const row of added){
   need(Array.isArray(row)&&row.length===3,'bad object row');
   const [id,n,encoded]=row;
   need(validHash(id)&&id>previousObject&&!objects.has(id)&&!external.has(id)&&Number.isSafeInteger(n)&&n>0&&n<=MAX_ROOT&&typeof encoded==='string','invalid object');
   previousObject=id;
   uniqueBytes+=n;need(uniqueBytes<=256*MiB,'object budget');
   const raw=Buffer.from(encoded,'base64');
   need(raw.toString('base64')===encoded,'invalid encoding');
   const {buffer,engine}=zlib.inflateRawSync(raw,{maxOutputLength:n,info:true});
   need(engine.bytesWritten===raw.length&&buffer.length===n&&sha(buffer)===id,'object digest or length mismatch');
   objects.set(id,buffer);
  }
  for(const row of entries){
   need(Array.isArray(row)&&row.length===4,'bad path row');
   const [p,n,id,source]=row,dir=prefix(member(p)),kind=dir.slice(8,-26);
   need(kinds.has(kind)&&p>last&&!folded.has(p.toLowerCase())&&!roots.has(dir)&&validHash(id)&&Number.isSafeInteger(n)&&n>0&&n<=MAX_ROOT,'invalid or duplicate mapping');
   last=p;folded.add(p.toLowerCase());newRoots.add(dir);
   size+=n;
   need(size<=256*MiB&&paths.size<30000,'expanded delta budget');
   if(source!==null){
    member(source);
    need(!objects.has(id)&&(!external.has(id)||external.get(id)===source),'ambiguous object source');
    external.set(id,source);
   }else need(objects.has(id)&&objects.get(id).length===n,'missing or mismatched object');
   used.add(id);paths.set(p,{id,n,source});
  }
  need(added.every(([id])=>used.has(id)),'unreferenced content');
  for(const dir of newRoots)roots.add(dir);
  need(BASE_ROOTS+roots.size<=MAX_ROOTS,'runtime root limit');
  expectedRules+=rules(name,newRoots);
 }
 let standaloneBytes=0;
 for(const file of standalone){
  const bytes=read(file,MAX_PACK);
  consume(bytes,file);standaloneBytes+=bytes.length;
 }
 if(standalone.length===SEALED_COUNT)need(prior===SEALED_TIP,'standalone history changed');
 const volumeBytes=volumes.readRecords(parts,read,consume);
 const ignore=read('.gitignore',MiB).toString('utf8').replace(/\r\n/g,'\n');
 need(ignore.slice(ignore.indexOf('# Runtime delta ')<0?ignore.length:ignore.indexOf('# Runtime delta '))===expectedRules,'archive and generated URL list differ');
 const start=expectedRules.length;
 if(pending)consume(pending);
 for(const file of external.values())need(!roots.has(prefix(file)),'base reference to generated path');
 return {base,names,roots,paths,objects,external,prior,size,read,generations,volumeBytes,
  volumeFiles:parts.length,standaloneFiles:standalone.length,standaloneBytes,newRules:expectedRules.slice(start)};
}
function resolve(c){
 const files=new Map(),groups=new Map();
 for(const [id,p] of c.external){
  const b=c.read(p);need(sha(b)===id,'base digest mismatch '+p);
  files.set(id,b);
 }
 const expanded=new Map();
 for(const [p,{id,n,source}] of c.paths){
  const b=source===null?c.objects.get(id):files.get(id),dir=prefix(p);
  need(b.length===n,'length mismatch '+p);
  if(!groups.has(dir))groups.set(dir,new Map());
  groups.get(dir).set(p.slice(dir.length),b);
  expanded.set(p,b);
 }
 for(const [dir,group] of groups){
  const page=kinds.get(dir.slice(8,-26));
  need(group.size<=512&&group.has(page.main)&&(!page.stylesheet||group.has(page.stylesheet))&&
   [...group.values()].reduce((n,b)=>n+b.length,0)<=MAX_ROOT&&dir==='runtime/'+page.kind+'-'+rootId(group)+'/','root identity mismatch '+dir);
 }
 const scan=require('./security-framework').scanPublicTree({base:c.base,files:[...expanded.keys()],contents:expanded});
 need(scan.findings.length===0,'unsafe decoded public content');
 return expanded;
}
function verifyTree(c,hydrate=false){
 const expanded=resolve(c);
 for(const [p,b] of expanded){
  if(hydrate&&!fs.existsSync(path.join(c.base,p)))writeNew(c.base,p,b);
  else need(regular(c.base,p).equals(b),'immutable projection differs '+p);
 }
 function walk(rel){
  const dir=path.join(c.base,rel);safeDirectory(dir);
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const p=rel+e.name;
   if(e.isDirectory()){need(p.length<320,'path too deep');walk(p+'/')}
   else need(e.isFile()&&expanded.has(p),'unexpected projected file '+p);
  }
 }
 for(const dir of c.roots)walk(dir);
 return expanded;
}
// Git blob IDs only locate candidates. Compare actual bytes before using
// a legacy file and pin its SHA-256. New objects never depend on Git history.
function baseIndex(base){
 const text=execFileSync('git',['ls-files','--stage','-z','--','runtime/'],{cwd:base,encoding:'utf8',maxBuffer:16*MiB});
 const result=new Map();
 for(const line of text.split('\0').filter(Boolean)){
  const match=/^100(?:644|755) ([0-9a-f]{40}) 0\t(.+)$/.exec(line);
  need(match,'unexpected Git runtime entry');
  if(!result.has(match[1]))result.set(match[1],match[2]);
 }
 return result;
}
function encode(c,projected,lookup){
 const added=new Map(),entries=[];
 for(const p of [...projected.keys()].sort()){
  const b=projected.get(p),id=sha(b);
  let file=c.external.get(id)??null;
  if(!file&&!c.objects.has(id)&&!added.has(id)){
   const blob=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
   file=lookup.get(blob)??null;
   if(file)need(regular(c.base,member(file)).equals(b),'legacy candidate changed');
   else added.set(id,[id,b.length,zlib.deflateRawSync(b,{level:9}).toString('base64')]);
  }
  entries.push([p,b.length,id,file]);
 }
 return wire({parent:c.prior,entries,added:[...added.keys()].sort().map(id=>added.get(id))});
}
// Reuse the reader's validation before touching either the stream or URL list.
// The next record may fill the existing tail and continue in one new file.
function prepare(c,projected){
 const base=c.base;
 const dirs=new Set([...projected.keys()].map(p=>prefix(member(p))));
 for(const dir of dirs)need(!c.roots.has(dir)&&!fs.existsSync(path.join(base,dir)),'existing runtime cannot be extended');
 const raw=encode(c,projected,baseIndex(base));
 need(raw.length<=MAX_PACK,'oversized pack');
 const proposed=catalog(base,null,raw);
 need(proposed.generations===c.generations+1&&proposed.volumeBytes===c.volumeBytes,'stale catalog');
 const parts=volumes.plan(c.volumeBytes,raw);
 const files=parts.filter(r=>!r.offset).length;
 const sourceFiles=BASE_FILES+proposed.names.length+files,sourceHeadroom=checkSourceCount(sourceFiles);
 const expanded=resolve(proposed);
 for(const [p,b] of projected)need(expanded.get(p).equals(b),'pre-write mismatch');
 const ignore=regular(base,'.gitignore',MiB),extra=Buffer.from(proposed.newRules);
 need(ignore.at(-1)===10&&ignore.length+extra.length<=MiB&&fs.lstatSync(path.join(base,'.gitignore')).nlink===1,'unsafe ignore file, size or newline');
 const summary={generation:proposed.generations,appendBytes:raw.length,newSourceFiles:files,sourceFiles,sourceHeadroom,
  remainingRoots:MAX_ROOTS-BASE_ROOTS-proposed.roots.size};
 return {parts,ignore,extra,summary};
}
function planAppend(c,projected){
 if(projected.size)return prepare(c,projected).summary;
}
function append(c,projected){
 if(!projected.size)return;
 const base=c.base,lock=path.join(base,'.runtime-append.lock');
 const fd=fs.openSync(lock,'wx');
 try{
  const {parts,ignore,extra,summary}=prepare(c,projected);
  safeDirectory(path.join(base,'scripts'),true);
  safeDirectory(path.join(base,volumes.DIR),true);
  for(const p of parts)volumes.extend(base,p.file,p.offset,p.bytes);
  volumes.extend(base,'.gitignore',ignore.length,extra);
  verifyTree(catalog(base),true);
  return summary;
 }finally{fs.closeSync(fd);fs.unlinkSync(lock)}
}
// All ordinary files are still counted. Only byte-verified output from a
// registered archive is derived. Count standalone packs and physical volumes.
function verifyInventory(c,records,complete=false){
 const legacy=[],visible=new Map();
 for(const r of records){
  const ref=c.paths.get(r.path);
  if(ref){
   need(ref.id===r.sha256&&ref.n===r.bytes,'projection integrity '+r.path);
   visible.set(r.path,r);
  }else{
   need(!c.roots.has(prefix(r.path)),'undeclared generated path');
   legacy.push(r);
  }
 }
 const sourceFiles=legacy.length+c.names.length,sourceHeadroom=checkSourceCount(sourceFiles);
 if(complete){
  need(legacy.length===BASE_FILES&&new Set(legacy.map(r=>prefix(r.path))).size===BASE_ROOTS&&
   sha(JSON.stringify(legacy))===BASE,'Stage 186 base inventory differs');
  need(visible.size===c.paths.size,'incomplete generated inventory');
 }
 return {sourceFiles,sourceHeadroom,legacyFiles:legacy.length,deltaFiles:c.names.length,standaloneFiles:c.standaloneFiles,
  generations:c.generations,volumeFiles:c.volumeFiles,volumeBytes:c.volumeBytes,generatedFiles:visible.size,generatedBytes:c.size,
  remainingRoots:MAX_ROOTS-BASE_ROOTS-c.roots.size,remainingGeneratedFiles:30000-c.paths.size,remainingGeneratedBytes:256*MiB-c.size};
}
// The snapshot charges each logical file, even when its payload is deduplicated.
// Give the stream every byte left after the fixed sources. Ignoring other code
// and data here is deliberately conservative. All but its last volume are full.
function snapshotBound(storage,fixedBytes,snapshotLimit){
 need(Number.isSafeInteger(fixedBytes)&&fixedBytes>0&&Number.isSafeInteger(snapshotLimit)&&snapshotLimit>=fixedBytes,'invalid snapshot capacity');
 const maxVolumeFiles=Math.ceil((snapshotLimit-fixedBytes)/volumes.BYTES);
 const minFreeFiles=MAX_SOURCE_FILES-storage.legacyFiles-storage.standaloneFiles-maxVolumeFiles;
 return {fixedBytes,snapshotLimit,volumeLimit:volumes.BYTES,maxVolumeFiles,minFreeFiles};
}
function audit(inv,base=root){
 const c=catalog(base);
 need(c.standaloneFiles===SEALED_COUNT,'incomplete standalone history');
 if(fs.existsSync(path.join(base,'.git'))){
  const tracked=execFileSync('git',['ls-files','-z','--','runtime/'],{cwd:base,encoding:'utf8',maxBuffer:16*MiB}).split('\0').filter(Boolean);
  need(tracked.length===BASE_FILES&&tracked.every(p=>!c.paths.has(p)),'unexpected tracked runtime files');
  const archives=execFileSync('git',['ls-files','-z','--',DIR,volumes.DIR],{cwd:base,encoding:'utf8'}).split('\0').filter(Boolean);
  need(JSON.stringify(archives)===JSON.stringify(c.names),'untracked or missing runtime archives');
 }
 const storage=verifyInventory(c,inv.records,true);
 const fixedBytes=inv.records.reduce((n,r)=>n+(c.paths.has(r.path)?0:r.bytes),c.standaloneBytes);
 const {MAX_TOTAL}=require('../recovery/policy.js');
 return {...storage,snapshotBound:snapshotBound(storage,fixedBytes,MAX_TOTAL)};
}
// The drill reopens a verified, Git-free snapshot. Never write derived files
// into its exact source inventory or execute code from the restored tree.
function checkRestored(dir){
 const base=path.resolve(dir);
 safeDirectory(base);
 const c=catalog(base),actual=resolve(c),expected=verifyTree(catalog());
 need(actual.size===expected.size&&c.prior===catalog().prior,'restored archive identity differs');
 for(const [p,b] of actual)need(expected.get(p)?.equals(b),'restored content differs '+p);
 const source=require('./runtime-lifecycle').sourceInventory(base);
 const stats=verifyInventory(c,source.records.concat([...c.paths].map(([p,r])=>({path:p,sha256:r.id,bytes:r.n}))),true);
 return {...stats,verifiedURLs:source.records.length+actual.size};
}
// Reconstruct all historical URLs at a new isolated destination. Do not
// reset the branch, replace the source checkout or roll back formal data.
function restore(dest){
 const target=path.resolve(dest);
 need(!fs.existsSync(target)&&target!==root&&!target.startsWith(root+path.sep),'restore to a new directory outside source');
 safeDirectory(path.dirname(target));
 const c=catalog(),expanded=resolve(c),{sourceInventory}=require('./runtime-lifecycle');
 const files=require('./security-framework').repoFiles().filter(p=>!c.paths.has(p));
 const inv=sourceInventory(root,files);
 const records=inv.records.concat([...c.paths].map(([p,r])=>({path:p,sha256:r.id,bytes:r.n})));
 const result=verifyInventory(c,records,true);
 need(new Set(records.map(r=>prefix(r.path))).size<=MAX_ROOTS,'runtime root limit');
 fs.mkdirSync(target);
 for(const r of records){
  const b=expanded.get(r.path)??regular(root,r.path);
  need(sha(b)===r.sha256,'source changed during restore');
  writeNew(target,r.path,b);
 }
 return {...result,restored:records.length};
}
module.exports={DIR,BASE,sha,packName,recordName,rules,isArchive,checkSourceCount,snapshotBound,catalog,encode,resolve,verifyTree,planAppend,append,verifyInventory,audit,restore};
if(require.main===module){
 const [mode,dest,...extra]=process.argv.slice(2);
 if(mode==='--restore'&&dest&&!extra.length)console.log(JSON.stringify(restore(dest)));
 else if(mode==='--check-restored'&&dest&&!extra.length)console.log(JSON.stringify(checkRestored(dest)));
 else if((mode==='--hydrate'||mode==='--verify')&&!dest){
  const c=catalog();
  const files=verifyTree(c,mode==='--hydrate');
  console.log(JSON.stringify({packs:c.generations,archiveFiles:c.names.length,volumes:c.volumeFiles,urls:files.size,bytes:c.size,objects:c.objects.size}));
 }else throw Error('Use --hydrate | --verify | --restore NEW_DIRECTORY | --check-restored SOURCE');
}

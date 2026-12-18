// Local backup mechanism. Bundle published branch and reachable history to a new PRIVATE directory.
// Never pushes, uploads, restores in place, or runs code from a restored repository.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const BRANCH='gh-pages',REF='refs/heads/'+BRANCH;
const git=(cwd,args)=>execFileSync('git',['-c','core.hooksPath=/dev/null',...args],{cwd,encoding:'utf8',maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']}).trim();
const hex=x=>/^[a-f0-9]{40}$/.test(x||'');
const shaFile=p=>{const h=crypto.createHash('sha256'),fd=fs.openSync(p,'r'),buf=Buffer.alloc(1024*1024);try{for(;;){const n=fs.readSync(fd,buf,0,buf.length,null);if(!n)break;h.update(buf.subarray(0,n))}}finally{fs.closeSync(fd)}return h.digest('hex')};
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const inside=(parent,file)=>file===parent||file.startsWith(parent+path.sep);
function newOutside(repo,destination){
 const actual=fs.realpathSync(repo),parent=fs.realpathSync(path.dirname(path.resolve(destination))),dest=path.join(parent,path.basename(destination));
 assert(!inside(actual,dest)&&!fs.existsSync(dest)&&!['.','..'].includes(path.basename(destination)),'Destination must be new and outside the live repository');
 return dest;
}
function create(repo,destination){
 const actual=fs.realpathSync(repo);
 assert(fs.realpathSync(git(actual,['rev-parse','--show-toplevel']))===actual,'Use root of a real Git checkout');
 assert(!git(actual,['status','--porcelain']),'Working tree is not clean; commit reviewed work or back up uncommitted files separately');
 const commit=git(actual,['rev-parse','--verify',REF]);assert(hex(commit),'Local gh-pages ref required');
 const dest=newOutside(actual,destination);fs.mkdirSync(dest,{mode:0o700});
 const bundle=path.join(dest,'gh-pages.bundle');
 git(actual,['bundle','create',bundle,REF]);git(actual,['bundle','verify',bundle]);
 try{fs.chmodSync(bundle,0o600)}catch{}
 const info={schemaVersion:'1.0.0',branch:BRANCH,commit,sha256:shaFile(bundle),bytes:fs.statSync(bundle).size,createdAtUtc:new Date().toISOString(),scope:'gh-pages ref and reachable Git history; private storage required'};
 fs.writeFileSync(path.join(dest,'manifest.json'),JSON.stringify(info,null,2)+'\n',{flag:'wx',mode:0o600});
 return info;
}
function readBackup(dir){
 const base=fs.realpathSync(dir),m=path.join(base,'manifest.json'),bundle=path.join(base,'gh-pages.bundle');
 for(const p of [m,bundle]){const st=fs.lstatSync(p);assert(st.isFile()&&!st.isSymbolicLink()&&fs.realpathSync(p)===p,'Backup members must be regular files')}
 assert(fs.statSync(m).size<=16384,'Oversized backup manifest');
 const info=JSON.parse(fs.readFileSync(m,'utf8'));
 assert(info.schemaVersion==='1.0.0'&&info.branch===BRANCH&&hex(info.commit)&&/^[a-f0-9]{64}$/.test(info.sha256)&&info.bytes===fs.statSync(bundle).size&&info.sha256===shaFile(bundle),'Backup metadata or SHA-256 mismatch');
 const refs=git(base,['bundle','list-heads',bundle]);
 assert(refs===info.commit+' '+REF,'Unexpected Git bundle branch or head');
 return {info,bundle,base};
}
function cloneVerified(backup,dest){
 git(path.dirname(dest),['clone','--no-hardlinks','--branch',BRANCH,'--single-branch','--',backup.bundle,dest]);
 git(dest,['fsck','--full','--strict']);
 assert(git(dest,['rev-parse','HEAD'])===backup.info.commit,'Restored checkout commit mismatch');
 // Remove local bundle remote; there is intentionally no publishing target.
 git(dest,['remote','remove','origin']);
 return backup.info;
}
function verify(dir){
 const backup=readBackup(dir),temp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-backup-check-'));
 try{return cloneVerified(backup,path.join(temp,'restored'))}
 finally{fs.rmSync(temp,{recursive:true,force:true})}
}
function restore(repo,dir,destination){
 const backup=readBackup(dir),dest=newOutside(repo,destination);
 assert(!inside(backup.base,dest),'Restore outside backup folder');
 return cloneVerified(backup,dest);
}
module.exports={create,readBackup,verify,restore,shaFile};

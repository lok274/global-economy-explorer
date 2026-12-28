import { POLICY, LEGACY_POLICY, LEGACY_MAX_FILES, LEGACY_MAX_TOTAL, LEGACY_MAX_MANIFEST, MAX_OBJECTS, MAX_OBJECT_BYTES, CRITICAL, MAX_FILES, MAX_TOTAL, MAX_FILE, MAX_MANIFEST, assessment, validTime } from "./policy.js";
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const exact=(o,k)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const gitSha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const id=x=>typeof x==='string'&&/^snapshot-[a-f0-9]{64}$/.test(x);
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const blocked=/^(?:private|secrets|credentials|backups|security-backups|security-output|recovery-output|release-output|etl-output|migration-output|regression-output|configuration-output|review-results|publication-output|monitoring-output|node_modules|__pycache__)$/i;
function snapshotPath(p){
 if(typeof p!=='string'||p.length>320||!/^[A-Za-z0-9_.\/-]+$/.test(p)||p.split('/').some(s=>!s||s==='.'||s==='..'||blocked.test(s)))return false;
 if(p==='.gitattributes'||p==='.gitignore'||p==='.nojekyll')return true;
 if(/^\.github\/workflows\/[a-z0-9-]+\.yml$/.test(p))return true;
 if(/^scripts\/wpp-snapshots\/(?:collect|collect-test)\.py$/.test(p))return true;
 return !p.split('/').some(s=>s.startsWith('.'))&&/\.(?:js|json|md|html|css|yml|csv|txt)$/.test(p);
}
async function digestText(value,digest=globalThis.crypto?.subtle){
 need(digest,'Web Crypto SHA-256 required');
 return Array.from(new Uint8Array(await digest.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
}
// One object per exact SHA-256; every logical file still keeps its original path and Git mode.
function objectInventory(files){
 const objects=new Map();let bytes=0;
 for(const f of files){
  const previous=objects.get(f.sha256);
  if(previous){need(previous.bytes===f.bytes&&previous.gitBlob===f.gitBlob,'Conflicting object metadata');continue}
  objects.set(f.sha256,f);bytes+=f.bytes;
  need(objects.size<=MAX_OBJECTS&&bytes<=MAX_OBJECT_BYTES,'Snapshot physical object limit');
 }
 return {objects,storage:{format:'sha256-objects',objects:objects.size,bytes}};
}
async function validateManifest(m,{digest}={}){
 const legacy=m?.schemaVersion==='1.0.0',packed=m?.schemaVersion==='2.0.0';
 const fields=['schemaVersion','policyVersion','scope','sourceCommit','captureKind','createdAt','files','totalBytes','payloadSha256','snapshotId'];
 need((legacy||packed)&&exact(m,packed?[...fields,'storage']:fields),'Invalid snapshot manifest fields');
 need(m.policyVersion===(legacy?LEGACY_POLICY:POLICY)&&typeof m.scope==='string'&&/^scope-[a-f0-9]{16}$/.test(m.scope)&&validTime(m.createdAt),'Invalid snapshot version or timestamp');
 need((m.captureKind==='git-tree'&&gitSha(m.sourceCommit))||(m.captureKind==='unbound-local'&&m.sourceCommit===null),'Invalid capture provenance');
 need(Array.isArray(m.files)&&m.files.length>=CRITICAL.length&&m.files.length<=(legacy?LEGACY_MAX_FILES:MAX_FILES),'Invalid snapshot file count');
 let prev='',total=0;const paths=new Set();
 for(const f of m.files){
  need(exact(f,['path','bytes','sha256','mode','gitBlob'])&&snapshotPath(f.path)&&f.path>prev&&int(f.bytes,0,MAX_FILE)&&sha(f.sha256)&&['100644','100755'].includes(f.mode)&&(m.captureKind==='git-tree'?gitSha(f.gitBlob):f.gitBlob===null),'Invalid snapshot file record');
  // Reject file/directory collisions before creating any restored paths.
  const parts=f.path.split('/');
  need(parts.slice(0,-1).every((_,i)=>!paths.has(parts.slice(0,i+1).join('/'))),'Snapshot file/directory collision');
  prev=f.path;paths.add(f.path);total+=f.bytes;need(total<=(legacy?LEGACY_MAX_TOTAL:MAX_TOTAL),'Snapshot payload limit');
 }
 if(packed){
  const {storage}=objectInventory(m.files);
  need(exact(m.storage,['format','objects','bytes'])&&m.storage.format===storage.format&&m.storage.objects===storage.objects&&m.storage.bytes===storage.bytes,'Snapshot storage metadata mismatch');
 }
 need(new TextEncoder().encode(JSON.stringify(m,null,2)+'\n').length<=(legacy?LEGACY_MAX_MANIFEST:MAX_MANIFEST),'Snapshot manifest byte limit');
 need(CRITICAL.every(p=>paths.has(p))&&m.totalBytes===total&&sha(m.payloadSha256)&&await digestText(JSON.stringify(m.files),digest)===m.payloadSha256,'Snapshot critical files or payload digest mismatch');
 const {snapshotId,...body}=m;
 need(id(snapshotId)&&snapshotId==='snapshot-'+await digestText(JSON.stringify(body),digest),'Snapshot ID mismatch');
 return m;
}
function validateReport(r,m){
 need(exact(r,['schemaVersion','policyVersion','snapshotId','sourceCommit','scope','startedAt','completedAt','status','filesVerified','bytesVerified','assessment']),'Invalid rehearsal report fields');
 need(r.schemaVersion===m.schemaVersion&&r.policyVersion===m.policyVersion&&r.snapshotId===m.snapshotId&&r.sourceCommit===m.sourceCommit&&r.scope===m.scope,'Report does not match snapshot');
 need(validTime(r.startedAt)&&validTime(r.completedAt)&&Date.parse(r.completedAt)>=Date.parse(r.startedAt)&&r.status==='verified-isolated-restore'&&r.filesVerified===m.files.length&&r.bytesVerified===m.totalBytes,'Invalid rehearsal result');
 const a=r.assessment;
 need(exact(a,['checkpointAgeMs','checkpointTarget','isolatedRestoreMs','restoreTarget','productionRpo','productionRto'])&&int(a.isolatedRestoreMs,0,7*24*60*60*1000),'Invalid measurements');
 need(JSON.stringify(a)===JSON.stringify(assessment(m.createdAt,r.startedAt,a.isolatedRestoreMs)),'Rehearsal objective mismatch');
 return r;
}
export { snapshotPath, digestText, validateManifest, validateReport, objectInventory };

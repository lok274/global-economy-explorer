import { RELEASE_POLICY, FULL_HISTORY_RELEASE_POLICY, LEGACY_RELEASE_POLICY, PRIOR_RELEASE_POLICY, INCIDENT_RELEASE_POLICY, CHANGE_RELEASE_POLICY, SERVICE_RELEASE_POLICY, PERFORMANCE_RELEASE_POLICY, TARGETS, PAGES, PAGE_MAIN, ROOT_FILES, payloadPath } from "./policy.js";
const MAX_MANIFEST_BYTES=4*1024*1024;
const RELEASES=[LEGACY_RELEASE_POLICY,PRIOR_RELEASE_POLICY,INCIDENT_RELEASE_POLICY,CHANGE_RELEASE_POLICY,SERVICE_RELEASE_POLICY,PERFORMANCE_RELEASE_POLICY,FULL_HISTORY_RELEASE_POLICY,RELEASE_POLICY];
export const LOCAL_POLICY='release-environment-v11',PREVIOUS_LOCAL_POLICY='release-environment-v10',FIRST_LOCAL_POLICY='release-environment-v9';
export const PACKS=['data/imports/local-drafts-v1.json','data/governance/local-releases-v1.json'];
export const isLocalPolicy=v=>[FIRST_LOCAL_POLICY,PREVIOUS_LOCAL_POLICY,LOCAL_POLICY].includes(v);
export function packFor(p,v=LOCAL_POLICY){
 if(!isLocalPolicy(v)||typeof p!=='string')return;
 const name=/^data\/imports\/wdi-core-(?:001|[a-f0-9]{24})\/(.+)$/.exec(p)?.[1];
 if(name&&/^(?:drafts\/[A-Z0-9]+(?:\.[A-Z0-9]+)*\.json|draft-review\.csv)$/.test(name))return PACKS[0];
 if(/^data\/governance\/releases\/release-[a-f0-9]{24}-[a-f0-9]{16}\.json$/.test(p))return PACKS[1];
 if(v===FIRST_LOCAL_POLICY)return;
 if(/^data\/(?:catalog|research-angles|hk-series|publication-state|evidence-registry|partitions\/published\/reported|(?:governance|lineage|metadata)-index|metadata\/(?:datasets|dictionary|angles)|monitoring-baseline)\.js$/.test(p))return PACKS[1];
 if(v===PREVIOUS_LOCAL_POLICY)return;
 if(name&&/^(?:(?:(?:crosscheck|metadata)\/)?[A-Z0-9]+(?:\.[A-Z0-9]+)*|metadata\/source(?:-after)?|manifest|summary|changes|quality)\.json$/.test(name))return PACKS[0];
 if(/^data\/lineage\/wdi-core-(?:001|[a-f0-9]{24})-[A-Z0-9]+(?:\.[A-Z0-9]+)*-[a-f0-9]{16}\.json$/.test(p))return PACKS[0];
 if(/^data\/partitions\/teaching\/[a-z][a-z0-9-]*\.js$/.test(p))return PACKS[1];
}
// Full-history compatibility is an explicit local export, not the default production package.
const MAX_FILES=12000,MAX_FULL_COMPATIBILITY_FILES=19800,MAX_TOTAL=256*1024*1024;
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const need=(o,m)=>{if(!o)throw Error(m)};
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const canonical=x=>JSON.stringify(x);
async function digestText(text,digest=globalThis.crypto?.subtle){
 need(digest,'需要 Web Crypto SHA-256');
 return Array.from(new Uint8Array(await digest.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
}
async function validateManifest(m,{digest}={}){
 const v=m?.policyVersion,packed=isLocalPolicy(v),policy=packed?RELEASE_POLICY:v,current=policy===RELEASE_POLICY,version=RELEASES.indexOf(policy);
 need(exact(m,['schemaVersion','policyVersion','environment','sourceCommit','sourceScope','configurationRevision','configurationSha256','pages','files','totalBytes','payloadSha256','packageId',...(current?['runtimeRetention']:[]),...(packed?['attachments']:[])]),'發布 manifest 欄位不合格');
 need(m.schemaVersion==='1.0.0'&&version>=0&&TARGETS.some(t=>t.id===m.environment),'不支援的發布政策／環境');
 need((m.sourceCommit===null||typeof m.sourceCommit==='string'&&/^[a-f0-9]{40}$/.test(m.sourceCommit))&&typeof m.sourceScope==='string'&&/^scope-[a-f0-9]{16}$/.test(m.sourceScope),'來源識別無效');
 need(int(m.configurationRevision,1,1000)&&sha(m.configurationSha256),'設定修訂無效');
 // Each release from v2 to v7 added one page and its stylesheet.
 const omitted=['recovery','incidents','changes','services','performance','finops'].slice(version).flatMap(p=>[p+'.html',p+'.css']);
 const pages=PAGES.filter(p=>!omitted.includes(p)),roots=ROOT_FILES.filter(p=>!omitted.includes(p));
 const fullHistory=m.environment==='production'&&(m.policyVersion===FULL_HISTORY_RELEASE_POLICY||(current&&m.runtimeRetention?.mode==='full-compatibility'));
 need(Array.isArray(m.files)&&m.files.length>=roots.length&&m.files.length<=(fullHistory?MAX_FULL_COMPATIBILITY_FILES:MAX_FILES),'發布檔案數超限');
 let previous='',total=0;
 const records=new Map();
 for(const r of m.files){
  need(exact(r,['path','bytes','sha256'])&&payloadPath(r.path)&&r.path>previous&&int(r.bytes,0,32*1024*1024)&&sha(r.sha256),'檔案路徑、次序、大小或 digest 不合格');
  previous=r.path;total+=r.bytes;need(total<=MAX_TOTAL,'發布 payload 超限');records.set(r.path,r);
  if(r.path.startsWith('series/'))need(r.path==='series/'+r.sha256+'.json','數據網址不符');
 }
 need(roots.every(p=>records.has(p))&&m.totalBytes===total&&sha(m.payloadSha256)&&await digestText(canonical(m.files),digest)===m.payloadSha256,'發布檔案清單或 aggregate hash 不符');
 need(Array.isArray(m.pages)&&m.pages.length===pages.length,'頁面清單不完整');
 for(let i=0;i<pages.length;i++){
  const p=m.pages[i],page=pages[i],main=PAGE_MAIN[page];
  need(exact(p,['page','bootstrap'])&&p.page===page&&typeof p.bootstrap==='string'&&p.bootstrap.endsWith('/'+main)&&records.has(p.bootstrap),'頁面 bootstrap 不符');
  const prefix=p.bootstrap.slice(0,-main.length);
  const kind=page==='index.html'?'asset':page==='wdi-review.html'?'review':page.replace('.html','');
  const env=(m.environment!=='production'&&['asset','review'].includes(kind))?m.environment+'-':'';
  need(new RegExp('^runtime/'+env+kind+'-[0-9a-f]{24}/$').test(prefix),'bootstrap 與環境不符');
 }
 const active=m.pages.map(p=>p.bootstrap.split('/').slice(0,2).join('/')+'/');
 if(current){
  const r=m.runtimeRetention,production=m.environment==='production';
  need(exact(r,['mode','registrySha256','compatibilityRoots'])&&(production?['active-plus-pinned','full-compatibility'].includes(r.mode):r.mode==='active-only')&&sha(r.registrySha256)&&records.get('docs/runtime-retention.json')?.sha256===r.registrySha256,'runtime 保留政策不符');
  const pins=r.compatibilityRoots;
  need(Array.isArray(pins)&&pins.length<=(production?36:0)&&(!production||pins.length>0)&&pins.every((p,i)=>typeof p==='string'&&/^runtime\/[a-z][a-z0-9-]*-[0-9a-f]{24}\/$/.test(p)&&(i===0||p>pins[i-1])),'runtime 保留清單無效');
  const roots=[...new Set([...active,...pins])],actual=new Set(m.files.filter(f=>f.path.startsWith('runtime/')).map(f=>f.path.split('/').slice(0,2).join('/')+'/'));
  need(roots.every(p=>actual.has(p))&&(r.mode==='full-compatibility'||actual.size===roots.length),'runtime 保留範圍不符');
 }else if(m.environment!=='production'){
  need(m.files.filter(r=>r.path.startsWith('runtime/')).every(r=>active.some(p=>r.path.startsWith(p))),'非正式環境包含未選取或歷史 runtime');
 }
 const {packageId,...body}=m;
 need(PACKS.every(p=>records.has(p)===packed),'附件包與版本不符');
 if(packed){
  const a=m.attachments,groups=new Set();
  need(m.environment!=='production'&&Array.isArray(a)&&a.length+m.files.length<=MAX_FILES&&!m.files.some(r=>packFor(r.path,v)),'附件範圍無效');
  previous='';
  for(const r of a){
   const pack=packFor(r?.path,v);
   need(pack&&exact(r,['path','bytes','sha256'])&&payloadPath(r.path)&&r.path>previous&&int(r.bytes,1,32*1024*1024)&&sha(r.sha256),'附件記錄無效');
   previous=r.path;total+=r.bytes;groups.add(pack);
  }
  need(groups.size===PACKS.length&&total<=MAX_TOTAL,'附件不完整或超限');
 }
 need(typeof packageId==='string'&&/^release-[a-f0-9]{64}$/.test(packageId)&&packageId==='release-'+await digestText(canonical(body),digest),'發布套件識別不符');
 return m;
}
function compareManifests(older,newer){
 need(older.environment==='production'&&newer.environment==='production','回復規劃只比較正式套件');
 const before=new Map(older.files.map(r=>[r.path,r])),after=new Map(newer.files.map(r=>[r.path,r])),changes=[];
 for(const p of [...new Set([...before.keys(),...after.keys()])].sort()){
  const a=before.get(p),b=after.get(p);if(a?.sha256===b?.sha256)continue;
  changes.push({path:p,change:a?b?'modified':'removed':'added',protected:/^(data|series|schemas|review-submissions|runtime)\//.test(p)});
 }
 return {status:'forward-recovery-only',target:older.packageId,current:newer.packageId,changedFiles:changes.length,protectedChanges:changes.filter(c=>c.protected).length,configurationChanged:older.configurationSha256!==newer.configurationSha256,changes};
}
export { MAX_MANIFEST_BYTES, validateManifest, digestText, compareManifests };

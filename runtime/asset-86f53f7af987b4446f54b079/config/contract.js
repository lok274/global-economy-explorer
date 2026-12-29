// Public, typed, code-owned policy. Adding a key requires code review, never a free-form override.
const CONFIG_SCHEMA_VERSION='1.0.0';
const ENVIRONMENTS=Object.freeze(['production','preview','development']);
const FLAGS=Object.freeze([
 {id:'comparisonCsv',retired:true,label:'比較數據 CSV 匯出',action:'exportCompareCsv',owner:'comparison',description:'Stage 58 已移除日常下載；此歷史欄位不再控制功能。'},
 {id:'coverageCsv',retired:true,label:'研究覆蓋 CSV 匯出',action:'downloadResearchCoverage',owner:'coverage',description:'Stage 58 已移除日常下載；保留歷史設定格式。'},
 {id:'m12ReportDownload',retired:true,label:'M12 Markdown 報告下載',action:'downloadM12Report',owner:'research',description:'Stage 58 已移除下載；仍可查閱報告與引證。'},
 {id:'savedComparisonCreate',label:'新增本機比較組合',action:'saveCurrentComparisonSet',owner:'comparison',description:'暫停新增而不移除、隱藏或阻止載入／刪除既有組合。'}
].map(Object.freeze));
const SETTINGS=Object.freeze([
 {id:'coveragePageSize',label:'覆蓋矩陣初始每頁筆數',values:Object.freeze([20,50,100]),fallback:20},
 {id:'comparisonView',label:'比較初始檢視方式',values:Object.freeze(['chart','table']),fallback:'chart'}
].map(Object.freeze));
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const sha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const revisionNumber=n=>Number.isSafeInteger(n)&&n>=1&&n<=1000;
function freeze(v){if(v&&typeof v==='object'){for(const k of Object.keys(v))freeze(v[k]);Object.freeze(v)}return v}
const safeProfile=()=>({flags:Object.fromEntries(FLAGS.map(f=>[f.id,false])),settings:Object.fromEntries(SETTINGS.map(s=>[s.id,s.fallback]))});
function validateProfile(p){
 need(exact(p,['flags','settings']),'設定 profile 欄位不符');
 need(exact(p.flags,FLAGS.map(f=>f.id))&&FLAGS.every(f=>typeof p.flags[f.id]==='boolean'),'功能開關必須為完整的布林鍵清單');
 need(exact(p.settings,SETTINGS.map(s=>s.id))&&SETTINGS.every(s=>s.values.includes(p.settings[s.id])),'設定值未列入契約');
 return {flags:Object.fromEntries(FLAGS.map(f=>[f.id,p.flags[f.id]])),settings:Object.fromEntries(SETTINGS.map(s=>[s.id,p.settings[s.id]]))};
}
function validateRevision(r){
 need(exact(r,['schemaVersion','revision','previousRevision','rollbackTo','reason','profiles'])&&r.schemaVersion===CONFIG_SCHEMA_VERSION&&revisionNumber(r.revision),'設定修訂格式或版本無效');
 need(r.previousRevision===(r.revision===1?null:r.revision-1),'前一修訂編號不符');
 need(r.rollbackTo===null||(revisionNumber(r.rollbackTo)&&r.rollbackTo<r.revision-1),'回復目標必須更早於目前修訂');
 need(typeof r.reason==='string'&&r.reason.length>=8&&r.reason.length<=240&&r.reason===r.reason.trim()&&!/[\u0000-\u001f\u007f]/.test(r.reason),'變更理由須為 8–240 字元單行文字');
 need(exact(r.profiles,ENVIRONMENTS),'環境清單不完整或含未知環境');
 return {schemaVersion:r.schemaVersion,revision:r.revision,previousRevision:r.previousRevision,rollbackTo:r.rollbackTo,reason:r.reason,profiles:Object.fromEntries(ENVIRONMENTS.map(e=>[e,validateProfile(r.profiles[e])]))};
}
function profileChanges(before,after){
 const a=validateProfile(before),b=validateProfile(after);
 return [...FLAGS.map(f=>({kind:'flag',id:f.id,before:a.flags[f.id],after:b.flags[f.id]})),...SETTINGS.map(s=>({kind:'setting',id:s.id,before:a.settings[s.id],after:b.settings[s.id]}))].filter(c=>c.before!==c.after);
}
function runtimeConfiguration(snapshot,environment='production'){
 const selected=ENVIRONMENTS.includes(environment)?environment:'invalid';
 try{
  need(exact(snapshot,['schemaVersion','revision','revisionSha256','environment','flags','settings'])&&snapshot.schemaVersion===CONFIG_SCHEMA_VERSION&&revisionNumber(snapshot.revision)&&sha(snapshot.revisionSha256)&&selected!=='invalid'&&snapshot.environment===selected,'環境設定快照無效');
  return freeze({status:'valid',schemaVersion:CONFIG_SCHEMA_VERSION,revision:snapshot.revision,revisionSha256:snapshot.revisionSha256,environment:selected,...validateProfile({flags:snapshot.flags,settings:snapshot.settings})});
 }catch{return freeze({status:'fallback',schemaVersion:CONFIG_SCHEMA_VERSION,revision:null,revisionSha256:null,environment:selected,...safeProfile()})}
}
function flagEnabled(config,id){return FLAGS.some(f=>f.id===id&&!f.retired)&&config?.flags?.[id]===true}
function actionEnabled(config,name){const f=FLAGS.find(f=>f.action===name);return f?flagEnabled(config,f.id):true}
export { CONFIG_SCHEMA_VERSION, ENVIRONMENTS, FLAGS, SETTINGS, validateProfile, validateRevision, profileChanges, runtimeConfiguration, flagEnabled, actionEnabled };

// Public query descriptor only; never serializes the workspace or observation values.
import { appEnvironment } from "../../config/environment.js";
import { ACCEPTANCE_RELEASE_ID } from "../../data/acceptance-release.js";
import { PUBLICATION_STATE } from "../../data/publication-state.js";
import { COMPARISON_ENGINE_VERSION } from "../../data/comparison-engine.js";
import { normalizeSavedComparison } from "./saved-comparison.js";

const RESEARCH_LINK_PREFIX='#gese-compare-v1=',MAX_RESEARCH_LINK_LENGTH=2048;
const envs=['production','preview','development'];
const keys=['version','environment','reference','query'];
const referenceKeys=['scope','engine','release','snapshotSha256'];
const queryKeys=['ids','indicator','dataMode','yearMode','manualYear','viewMode'];
const exact=(v,fields)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===fields.length&&fields.every(k=>Object.hasOwn(v,k));
const need=(ok,message)=>{if(!ok)throw Error(message)};
const safeScope=x=>typeof x==='string'&&/^scope-[a-f0-9]{16}$/.test(x);
const safeEngine=x=>typeof x==='string'&&/^\d{1,4}(?:\.\d{1,4}){1,2}$/.test(x);
const safeRelease=x=>x===null||typeof x==='string'&&/^release-[a-f0-9]{24}$/.test(x);
const safeSha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function currentResearchReference(){
  return {scope:ACCEPTANCE_RELEASE_ID,engine:COMPARISON_ENGINE_VERSION,release:PUBLICATION_STATE.activeReleaseId,snapshotSha256:PUBLICATION_STATE.snapshotSha256};
}
function canonicalReference(r){
  need(exact(r,referenceKeys)&&safeScope(r.scope)&&safeEngine(r.engine)&&safeRelease(r.release)&&safeSha(r.snapshotSha256),'研究版本參考格式無效。');
  return Object.fromEntries(referenceKeys.map(k=>[k,r[k]]));
}
function canonicalQuery(q){
  need(exact(q,queryKeys),'比較條件欄位不支援。');
  const normalized=normalizeSavedComparison({id:'research_link',...q});
  need(normalized&&queryKeys.every(k=>same(q[k],normalized[k])),'比較條件無效：請檢查經濟體、指標、資料模式及年份。');
  return Object.fromEntries(queryKeys.map(k=>[k,normalized[k]]));
}
function comparisonQuery(state){
  return canonicalQuery({ids:state.compareIds,indicator:state.compareIndicator,dataMode:state.compareDataMode,yearMode:state.compareYearMode,manualYear:state.compareManualYear,viewMode:state.compareViewMode});
}
function encodeDescriptor(d){
  need(exact(d,keys)&&d.version===1&&envs.includes(d.environment),'不支援的研究連結版本或環境。');
  const canonical={version:1,environment:d.environment,reference:canonicalReference(d.reference),query:canonicalQuery(d.query)};
  const fragment=RESEARCH_LINK_PREFIX+encodeURIComponent(JSON.stringify(canonical));
  need(fragment.length<=MAX_RESEARCH_LINK_LENGTH,'研究連結過長。');
  return fragment;
}
function createResearchFragment(query,{environment=appEnvironment,reference=currentResearchReference()}={}){
  return encodeDescriptor({version:1,environment,reference,query});
}
function isResearchLinkFragment(hash){return typeof hash==='string'&&hash.startsWith('#gese-compare-')}
function publicUrl(raw){
  let u;try{u=new URL(raw)}catch{throw Error('請輸入有效的 HTTP(S) 研究網址或片段。')}
  need(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password,'研究網址必須為不含帳戶資料的 HTTP(S) 網址。');
  return u;
}
function createResearchUrl(baseUrl,query,options){
  const u=publicUrl(baseUrl);u.search='';u.hash=createResearchFragment(query,options);
  need(u.href.length<=MAX_RESEARCH_LINK_LENGTH,'研究網址過長。');return u.href;
}
function parseResearchLink(text,{environment=appEnvironment,reference=currentResearchReference()}={}){
  need(typeof text==='string'&&text.length<=MAX_RESEARCH_LINK_LENGTH,'研究連結過長或格式無效。');
  const input=text.trim();let fragment=input;
  if(!input.startsWith('#')){
    const u=publicUrl(input);
    need(!u.search,'研究分享網址不可含查詢參數；只接受原始分享片段。');
    fragment=u.hash;
  }
  need(fragment.startsWith(RESEARCH_LINK_PREFIX),'非支援的研究連結版本。');
  let descriptor;
  try{descriptor=JSON.parse(decodeURIComponent(fragment.slice(RESEARCH_LINK_PREFIX.length)))}catch{throw Error('研究連結編碼或 JSON 無效。')}
  need(exact(descriptor,keys)&&descriptor.version===1&&envs.includes(descriptor.environment),'不支援的研究連結版本或環境。');
  need(descriptor.environment===environment,'連結環境不同；不可跨正式、預覽或開發環境套用。');
  need(encodeDescriptor(descriptor)===fragment,'研究連結非標準格式或含重複欄位。');
  const current=canonicalReference(reference),source=canonicalReference(descriptor.reference);
  const differences=referenceKeys.filter(k=>current[k]!==source[k]);
  return {fragment,query:canonicalQuery(descriptor.query),reference:source,current,differences};
}
function researchNavigationPatch(preview,{acceptVersionDifference=false}={}){
  need(preview&&Array.isArray(preview.differences),'請先驗證連結。');
  need(!preview.differences.length||acceptVersionDifference,'來源版本不同；必須確認使用目前版本重新計算。');
  const q=canonicalQuery(preview.query);
  return {compareSubTab:'data',compareIds:q.ids,compareIndicator:q.indicator,compareDataMode:q.dataMode,compareYearMode:q.yearMode,compareManualYear:q.manualYear,compareViewMode:q.viewMode};
}
export {RESEARCH_LINK_PREFIX,MAX_RESEARCH_LINK_LENGTH,comparisonQuery,currentResearchReference,createResearchFragment,createResearchUrl,isResearchLinkFragment,parseResearchLink,researchNavigationPatch};

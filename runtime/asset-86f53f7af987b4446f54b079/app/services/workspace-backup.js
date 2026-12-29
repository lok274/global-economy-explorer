import { appEnvironment } from "../../config/environment.js";
import { validateStateFields } from "../core/state-contract.js";
import { normalizeSavedComparison, comparisonSetKey, SAVED_COMPARISON_LIMIT } from "./saved-comparison.js";

const WORKSPACE_FIELDS=['savedComparisons','studyNotes','quizAnswers'];
const KIND='gese-local-workspace-backup', MAX_BACKUP_BYTES=2*1024*1024;
const need=(ok,message)=>{if(!ok)throw Error(message)};
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const exact=(v,keys)=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const bytes=s=>new TextEncoder().encode(s);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const serialize=v=>JSON.stringify(v,null,2)+'\n';
const rowKeys=['id','ids','indicator','yearMode','dataMode','manualYear','viewMode'];
const exportRow=row=>Object.fromEntries(rowKeys.map(k=>[k,row[k]]));
function workspaceFields(v){return Object.fromEntries(WORKSPACE_FIELDS.map(k=>[k,v[k]]))}
function validateWorkspace(v){need(exact(v,WORKSPACE_FIELDS)&&!validateStateFields(v),'工作區資料格式無效。');return v}
function canonicalSections(sections){
  need(record(sections)&&Object.keys(sections).length>0&&Object.keys(sections).every(k=>WORKSPACE_FIELDS.includes(k)),'備份欄位不支援或未選取。');
  const result={};
  if(Object.hasOwn(sections,'savedComparisons')){
    const rows=sections.savedComparisons;
    need(Array.isArray(rows)&&rows.length<=SAVED_COMPARISON_LIMIT,'比較組合超出容量。');
    const normalized=rows.map(row=>{
      const n=exact(row,rowKeys)&&normalizeSavedComparison(row);
      need(n&&rowKeys.every(k=>equal(row[k],n[k])),'比較組合格式或資料識別碼無效。');return n;
    });
    need(!validateStateFields({savedComparisons:normalized}),'比較組合重複或格式無效。');
    result.savedComparisons=normalized.map(exportRow);
  }
  if(Object.hasOwn(sections,'studyNotes')){
    need(typeof sections.studyNotes==='string','研究筆記格式無效。');result.studyNotes=sections.studyNotes;
  }
  if(Object.hasOwn(sections,'quizAnswers')){
    const q=sections.quizAnswers;
    need(record(q)&&!validateStateFields({quizAnswers:q}),'小測紀錄格式無效。');
    result.quizAnswers=Object.fromEntries(Object.keys(q).sort().map(k=>[k,q[k]]));
  }
  return result;
}
async function digest(body){
  need(globalThis.crypto?.subtle,'安全雜湊功能不可用；請使用 HTTPS 或本機 localhost。');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(JSON.stringify(body)))),b=>b.toString(16).padStart(2,'0')).join('');
}
function bodyFor(sections,environment,createdAt){
  need(['production','preview','development'].includes(environment),'環境識別無效。');
  need(typeof createdAt==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(createdAt)&&!Number.isNaN(Date.parse(createdAt))&&new Date(createdAt).toISOString()===createdAt,'備份時間格式無效。');
  return {kind:KIND,schemaVersion:1,environment,createdAt,sections:canonicalSections(sections)};
}
async function createWorkspaceBackup(current,selected,{environment=appEnvironment,createdAt=new Date().toISOString()}={}){
  validateWorkspace(workspaceFields(current));
  need(Array.isArray(selected)&&selected.length>0&&selected.every(k=>WORKSPACE_FIELDS.includes(k)),'請至少選取一項備份資料。');
  const sections=Object.fromEntries(WORKSPACE_FIELDS.filter(k=>selected.includes(k)).map(k=>[k,k==='savedComparisons'?current[k].map(exportRow):current[k]]));
  const body=bodyFor(sections,environment,createdAt);
  const text=serialize({...body,sha256:await digest(body)});
  need(bytes(text).length<=MAX_BACKUP_BYTES,'備份超過 2 MiB，請減少選取資料。');return text;
}
async function parseWorkspaceBackup(text,{environment=appEnvironment}={}){
  need(typeof text==='string'&&bytes(text).length<=MAX_BACKUP_BYTES,'備份超過 2 MiB。');
  let input;try{input=JSON.parse(text)}catch{throw Error('備份不是有效 JSON。')}
  need(exact(input,['kind','schemaVersion','environment','createdAt','sections','sha256'])&&input.kind===KIND&&input.schemaVersion===1,'不支援的備份格式或版本。');
  need(input.environment===environment,'備份環境不同；不可跨正式、預覽或開發環境匯入。');
  const body=bodyFor(input.sections,input.environment,input.createdAt);
  need(/^[a-f0-9]{64}$/.test(input.sha256)&&input.sha256===await digest(body),'備份 SHA-256 驗證失敗。');
  need(text===serialize({...body,sha256:input.sha256}),'備份非原始標準格式，請使用未編輯的匯出檔。');
  // No upload, provenance claim or interpretation as official evidence.
  return body;
}
function planWorkspaceImport(current,backup,mode='merge',{allowComparisonChanges=true}={}){
  validateWorkspace(workspaceFields(current));need(['merge','replace'].includes(mode),'匯入模式無效。');
  const incoming=canonicalSections(backup.sections),next=structuredClone(workspaceFields(current)),summary=[];
  if(Object.hasOwn(incoming,'savedComparisons')){
    const imported=incoming.savedComparisons.map(normalizeSavedComparison);
    let duplicates=0;
    if(mode==='replace')next.savedComparisons=imported;
    else for(const row of imported){
      if(next.savedComparisons.some(v=>comparisonSetKey(v)===comparisonSetKey(row))){duplicates++;continue}
      need(!next.savedComparisons.some(v=>v.id===row.id),'比較組合 ID 衝突；請選擇替換模式或先管理現有組合。');
      next.savedComparisons.push(row);
    }
    need(next.savedComparisons.length<=SAVED_COMPARISON_LIMIT,'合併後超過 6 組比較組合；請先管理組合或選擇替換。');
    need(allowComparisonChanges||equal(current.savedComparisons,next.savedComparisons),'此環境未啟用比較組合儲存功能。');
    summary.push('比較組合：'+current.savedComparisons.length+' → '+next.savedComparisons.length+' 組'+(duplicates?'；略過 '+duplicates+' 組重複':''));
  }
  if(Object.hasOwn(incoming,'studyNotes')){
    const conflict=mode==='merge'&&current.studyNotes!==''&&current.studyNotes!==incoming.studyNotes;
    if(!conflict)next.studyNotes=incoming.studyNotes;
    summary.push('研究筆記：'+current.studyNotes.length+' → '+next.studyNotes.length+' 字'+(conflict?'；衝突，保留現有筆記':''));
  }
  if(Object.hasOwn(incoming,'quizAnswers')){
    let conflicts=0;
    if(mode==='replace')next.quizAnswers=incoming.quizAnswers;
    else for(const [k,v] of Object.entries(incoming.quizAnswers)){
      if(!Object.hasOwn(next.quizAnswers,k))next.quizAnswers[k]=v;
      else if(next.quizAnswers[k]!==v)conflicts++;
    }
    summary.push('小測：'+Object.keys(current.quizAnswers).length+' → '+Object.keys(next.quizAnswers).length+' 題'+(conflicts?'；'+conflicts+' 題衝突，保留現有答案':''));
  }
  for(const k of WORKSPACE_FIELDS)if(!Object.hasOwn(incoming,k))summary.push({savedComparisons:'比較組合',studyNotes:'研究筆記',quizAnswers:'小測'}[k]+'：不在備份內，維持原狀');
  validateWorkspace(next);
  need(bytes(JSON.stringify({...next,savedAt:'2000-01-01'})).length<=1024*1024,'匯入後工作區超過 1 MiB。');
  return {next,summary,changed:!equal(workspaceFields(current),next)};
}
export {WORKSPACE_FIELDS,MAX_BACKUP_BYTES,workspaceFields,createWorkspaceBackup,parseWorkspaceBackup,planWorkspaceImport};

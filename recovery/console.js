import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { POLICY, OBJECTIVES, RUNBOOK, SCENARIOS, MAX_MANIFEST, MAX_REPORT } from "./policy.js";
import { validateManifest, validateReport } from "./contract.js";
async function readCanonical(file,limit){
 if(!file||!Number.isSafeInteger(file.size)||file.size<1||file.size>limit)throw Error('檔案缺漏或超出大小限制');
 const bytes=await file.arrayBuffer();
 if(bytes.byteLength!==file.size)throw Error('檔案大小不符');
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes),m=JSON.parse(raw);
 if(JSON.stringify(m,null,2)+'\n'!==raw)throw Error('必須為原始正規化 JSON');
 return m;
}
async function inspectFiles(manifest,report,{digest}={}){
 const m=await validateManifest(await readCanonical(manifest,MAX_MANIFEST),{digest});
 return {manifest:m,report:report?validateReport(await readCanonical(report,MAX_REPORT),m):null};
}
const label=x=>({'within-target':'在演練目標內','outside-target':'超出演練目標',unknown:'無法判定'}[x]||'未測量');
function mountRecoveryConsole(doc,{digest}={}){
 const get=id=>doc.getElementById(id),text=(id,v)=>{get(id).textContent=String(v)},node=(tag,v)=>{const x=doc.createElement(tag);x.textContent=String(v);return x};
 const row=values=>{const tr=doc.createElement('tr');for(const v of values)tr.appendChild(node('td',v));return tr};
 text('scope',ACCEPTANCE_RELEASE_ID);text('policy',POLICY);text('rpo-target',OBJECTIVES.checkpointAgeMs/3600000+' 小時');text('rto-target',OBJECTIVES.isolatedRestoreMs/60000+' 分鐘');
 get('runbook-list').replaceChildren(...RUNBOOK.map(row));get('scenario-list').replaceChildren(...SCENARIOS.map(row));
 let generation=0;
 function reset(){get('summary').hidden=true;get('report-summary').hidden=true;text('feedback','');text('status','未匯入本機快照記錄')}
 for(const id of ['manifest-file','report-file'])get(id).addEventListener('change',()=>{generation++;reset()});
 get('clear').addEventListener('click',()=>{generation++;get('manifest-file').value='';get('report-file').value='';reset()});
 get('inspect').addEventListener('click',async()=>{
  const n=++generation;reset();text('feedback','核對本機記錄…');
  try{
   const {manifest:m,report:r}=await inspectFiles(get('manifest-file').files?.[0],get('report-file').files?.[0],{digest});if(n!==generation)return;
   text('status','記錄結構及清單雜湊一致（未驗證真實復原或身分）');get('summary').hidden=false;
   text('snapshot-id',m.snapshotId);text('commit',m.sourceCommit||'未綁定 Git commit');text('captured',m.createdAt);text('snapshot-scope',m.scope);text('size',m.files.length+' 個檔案 · '+m.totalBytes.toLocaleString('en-US')+' bytes'+(m.storage?' · 去重 '+m.storage.objects.toLocaleString('en-US')+' 個內容物件 / '+m.storage.bytes.toLocaleString('en-US')+' bytes':' · 舊版完整檔案格式'));
   if(r){get('report-summary').hidden=false;text('rehearsal-at',r.startedAt);text('age',r.assessment.checkpointAgeMs===null?'未知':(r.assessment.checkpointAgeMs/3600000).toFixed(2)+' 小時');text('age-result',label(r.assessment.checkpointTarget));text('duration',(r.assessment.isolatedRestoreMs/1000).toFixed(2)+' 秒');text('duration-result',label(r.assessment.restoreTarget))}
   text('feedback','僅在記憶體檢查 JSON；未讀取實際備份檔案、核驗可信 GitHub Actions 或正式站。');
  }catch(e){if(n===generation)text('feedback','拒絕匯入：'+e.message)}
 });
 reset();
}
if(typeof document!=='undefined')mountRecoveryConsole(document);
export { inspectFiles, mountRecoveryConsole };

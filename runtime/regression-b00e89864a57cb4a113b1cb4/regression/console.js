import { REGRESSION_INDEX } from "../data/regression-index.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { SUITES } from "./suites.js";
import { readReport } from "./report.js";

function mountRegressionConsole(doc){
 const get=id=>doc.getElementById(id),context={releaseId:ACCEPTANCE_RELEASE_ID,baselineSha256:REGRESSION_INDEX.baselineSha256};
 const text=(id,value)=>{get(id).textContent=String(value)};
 const row=(values)=>{const tr=doc.createElement('tr');for(const value of values){const td=doc.createElement('td');td.textContent=String(value);tr.appendChild(td)}return tr};
 const labels={pass:'通過',fail:'失敗',timeout:'逾時',error:'執行錯誤'};
 const render=report=>{
  text('run-state',report?(report.status==='pass'?'匯入報告：全部通過':'匯入報告：有測試失敗'):'未匯入報告');
  text('run-count',report?report.checks.filter(c=>c.status==='pass').length+' / '+SUITES.length:'—');
  text('run-context',report?((report.origin==='workflow'?'報告聲稱來自 Actions #'+report.runId+'（第 '+report.attempt+' 次）':'本機報告')+' · commit '+(report.commit||'未記錄')+' · '+report.completedAt):'尚未核驗任何執行結果。');
  get('suite-list').replaceChildren(...SUITES.map((s,i)=>row([s.label,s.id,report?labels[report.checks[i].status]:'未執行／未匯入',report?report.checks[i].durationMs+' ms':'—'])));
 };
 text('release',ACCEPTANCE_RELEASE_ID);text('baseline',REGRESSION_INDEX.baselineId);text('digest',REGRESSION_INDEX.baselineSha256);
 text('batches',REGRESSION_INDEX.batches.length);text('rows',REGRESSION_INDEX.batches.reduce((n,b)=>n+b.rows,0));text('suites',SUITES.length);
 get('batch-list').replaceChildren(...REGRESSION_INDEX.batches.map(b=>row([b.id,b.rows,b.missing,b.zero,b.crosschecked,b.normalizedSha256])));
 let request=0;
 function clear(){request++;get('report-file').value='';text('feedback','');render(null)}
 get('clear').addEventListener('click',clear);
 get('report-file').addEventListener('change',()=>{request++;text('feedback','');render(null)});
 get('import').addEventListener('click',async()=>{
  const id=++request;render(null);text('feedback','檢查報告格式與版本…');
  try{const report=await readReport(get('report-file').files?.[0],context);if(request!==id)return;render(report);text('feedback','報告格式及版本相符；內容未經 GitHub 身分或簽章核驗，不構成發布授權。')}
  catch(e){if(request!==id)return;text('feedback','拒絕報告：'+e.message)}
 });
 render(null);
}
if(typeof document!=='undefined')mountRegressionConsole(document);
export { mountRegressionConsole };

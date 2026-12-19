import { appEnvironment } from "../config/environment.js";
import { ROW_CHECKS } from "../data/quality-review.js";
import { openFindingsScope,STATES,REASON_LABELS } from "./findings-model.js";
import { CLASSES,MIN_FILES,MAX_FILES,PAGE_SIZE,checkSelection,reconcileFindingsReports,reconciliationRows,findingsReconciliationEligibility,createReconciliationReport } from "./findings-reconciliation.js";
import {createConflictFollowupPanel} from "./conflict-followup-panel.js";
function createFindingsReconciliationPanel(model,root,openRow){
 const $=id=>document.getElementById('reconcile-'+id),el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
 const option=(v,t)=>{const e=el('option',t);e.value=v;return e},button=(t,fn)=>{const e=el('button',t);e.type='button';e.className='outline';e.addEventListener('click',fn);return e};
 root.innerHTML=`
 <h2>多份覆核報告交叉核對及衝突分析</h2>
 <p>重新驗證同一 Stage 40 集合快照及 2–8 份 Stage 41 結果（每份 2 MiB）。獨立當頁記憶體；報告不是已確認身份的覆核者，聲稱一致不代表數據正確或批准發布。</p>
 <div class="review-controls"><label>載入共同集合快照<input id="reconcile-scope" type="file" accept=".json,application/json"></label><button id="reconcile-clear" type="button" class="outline" disabled>清除範圍及報告</button></div>
 <p id="reconcile-feedback" role="status" aria-live="polite">尚未載入集合。</p>
 <div id="reconcile-preview" hidden><p id="reconcile-preview-text" role="status"></p><div class="review-controls"><button id="reconcile-apply" type="button" class="outline">確認載入集合</button><button id="reconcile-cancel" type="button" class="outline">取消</button></div></div>
 <div id="reconcile-work" hidden>
 <p id="reconcile-binding"></p>
 <div class="review-controls"><label>選取 2–8 份覆核結果<input id="reconcile-files" type="file" multiple accept=".json,application/json"></label><button id="reconcile-run" type="button" class="solid" disabled>執行交叉核對</button><button id="reconcile-clear-files" type="button" class="outline">清除報告選取</button></div>
 <p id="reconcile-staged" role="status" aria-live="polite"></p>
 <div id="reconcile-results" hidden>
 <p id="reconcile-summary" role="status" aria-live="polite"></p>
 <div class="scroll"><table aria-label="覆核報告驗證結果"><thead><tr><th>輸入</th><th>狀態</th><th>聲稱數</th><th>SHA-256</th></tr></thead><tbody id="reconcile-inputs"></tbody></table></div>
 <div class="review-controls"><label>分類<select id="reconcile-class"></select></label><label>經濟體<select id="reconcile-economy"></select></label><label>指標<select id="reconcile-series"></select></label><label>年份<select id="reconcile-year"></select></label><label>只顯示證據不足<input id="reconcile-evidence-only" type="checkbox"></label></div>
 <div class="scroll"><table aria-label="逐筆覆核衝突"><thead><tr><th>經濟體／年份</th><th>指標</th><th>分類／證據</th><th>不同聲稱</th><th>有效報告次序</th><th>操作</th></tr></thead><tbody id="reconcile-rows"></tbody></table></div>
 <div class="review-controls"><button id="reconcile-prev" type="button" class="outline">上一頁</button><p id="reconcile-page" role="status" aria-live="polite"></p><button id="reconcile-next" type="button" class="outline">下一頁</button></div>
 <div id="reconcile-detail" tabindex="-1" hidden><h3>逐筆聲稱差異</h3><p id="reconcile-detail-info"></p><ul id="reconcile-claims"></ul><button id="reconcile-origin" type="button" class="outline">查看原始觀測及引證</button></div>
 <div class="review-controls"><button id="reconcile-export" class="outline" type="button" disabled>下載交叉核對摘要 JSON</button></div>
 <p id="reconcile-export-state"></p><p>下載只包含所選集合的重新計算摘要、識別碼、分類及指紋；須保留原 Stage 41 報告才可重演確切逐項差異。無自動存取工作台、上傳、決定勝出聲稱或發布功能。</p>
 <section id="reconcile-followup" hidden></section>
 </div></div>`;
 const followup=createConflictFollowupPanel(model,$('followup'),openRow);
 let scope=null,files=Object.freeze([]),result=null,candidate=null,selected=null,offset=0,epoch=0,busy=false,controller=null;
 const note=t=>$('feedback').textContent=t,hideDetail=()=>{selected=null;$('detail').hidden=true;$('detail-info').textContent='';$('claims').replaceChildren()};
 function controls(){
  $('work').hidden=!scope;$('clear').disabled=!scope&&!busy&&!candidate;$('run').disabled=busy||files.length<MIN_FILES||files.length>MAX_FILES;$('clear-files').disabled=!files.length;
  const state=findingsReconciliationEligibility(scope,result);$('export').disabled=busy||!state.eligible;$('export-state').textContent=state.reason;
  $('staged').textContent='已選取 '+files.length+' / '+MAX_FILES+' 份；執行核對前不讀取檔案。';$('results').hidden=!result;followup.setSource(scope,result,!busy&&!candidate);
 }
 function interrupt(){controller?.abort();controller=null;epoch++;busy=false;candidate=null;$('preview').hidden=true;$('preview-text').textContent=''}
 function resetResult(){result=null;offset=0;hideDetail();$('summary').textContent='';$('inputs').replaceChildren();$('rows').replaceChildren();$('page').textContent='';controls()}
 function setupScope(next){
  scope=next;files=Object.freeze([]);resetResult();$('binding').textContent='集合 SHA-256 '+next.collectionSha256+' · 選取 '+next.rows.length+'/'+next.batchTotal+' 筆';
  const set=(id,values)=>$(id).replaceChildren(option('','全部'),...[...new Set(values)].sort().map(v=>option(String(v),String(v))));
  $('class').replaceChildren(option('','全部'),...Object.entries(CLASSES).map(([k,v])=>option(k,v)));
  set('economy',next.rows.map(r=>r.economyId));set('series',next.rows.map(r=>r.seriesCode));set('year',next.rows.map(r=>r.year));$('evidence-only').checked=false;controls();
 }
 const slots=s=>s.length?s.map(x=>'#'+x).join('、'):'—';
 function showDetail(r){selected=r;const row=r.row;$('detail-info').textContent=row.id+' · 證據 SHA-256 '+row.evidenceSha256+' · '+CLASSES[r.classification];$('claims').replaceChildren(...(r.claims.length?r.claims.map(({claim,slots:s})=>el('li',STATES[claim.state]+' · '+REASON_LABELS[claim.reason]+' · '+slots(s)+' · '+ROW_CHECKS.map(([k,label])=>label+'：'+(claim.checks[k]?'已聲稱核對':'未勾選')).join('；'))):[el('li','所選有效報告沒有此觀測聲稱。')]));$('detail').hidden=false;$('detail').focus()}
 function tr(values){const row=el('tr','');for(const v of values)row.append(el('td',String(v)));return row}
 function renderRows(){
  if(!result)return;hideDetail();const p=reconciliationRows(result,{classification:$('class').value,economyId:$('economy').value,seriesCode:$('series').value,year:$('year').value,evidenceOnly:$('evidence-only').checked,offset});offset=p.offset;
  const rows=p.rows.map(r=>{const row=tr([r.row.economyId+' · '+r.row.year,r.row.seriesCode,CLASSES[r.classification]+(r.needsEvidence?' · 需要證據':''),r.claims.length,slots(r.slots)]);row.dataset.reconcileId=r.row.id;row.dataset.reconcileClass=r.classification;const td=el('td','');td.append(button('檢視聲稱',()=>showDetail(r)));row.append(td);return row});
  if(!rows.length){const row=el('tr',''),td=el('td','此條件沒有觀測記錄。');td.colSpan=6;row.append(td);rows.push(row)}
  $('rows').replaceChildren(...rows);$('page').textContent=p.total?'顯示 '+(offset+1)+'–'+Math.min(offset+PAGE_SIZE,p.total)+' / '+p.total+' 筆':'0 筆';$('prev').disabled=offset===0;$('next').disabled=offset+PAGE_SIZE>=p.total;
 }
 function render(){
  const r=result;$('summary').textContent='不同有效 '+r.distinctValid+' · 完全重複 '+r.duplicates+' · 無效 '+r.invalid+' · 有聲稱 '+r.recorded+'/'+r.selected+' · 批次未列入 '+r.unlisted+' · '+Object.entries(r.counts).map(([k,v])=>CLASSES[k]+' '+v).join(' · ')+' · 需要證據 '+r.evidenceNeeded+'（獨立標記）'+(!r.comparisonAvailable?'；不足兩份不同有效報告，不能作跨報告比較。':!r.allInputsValid?'；只涵蓋有效輸入，不可視為完整。':'；一致只指聲稱內容，非身份或正式核准。');
  $('inputs').replaceChildren(...r.inputs.map(i=>{const row=tr(['#'+i.slot,(i.status==='verified'?'有效':i.status==='duplicate'?'重複 #'+i.duplicateOf:'無效')+' · '+i.reason,i.records??'—',i.sha256??'—']);row.dataset.reconcileInput=i.status;return row}));controls();renderRows();
 }
 $('scope').addEventListener('change',async()=>{
  const f=$('scope').files[0];$('scope').value='';if(!f)return;interrupt();const token=epoch;controller=new AbortController();busy=true;controls();note('正在重驗集合及原始證據…');
  try{const next=await openFindingsScope(model,appEnvironment,f,{signal:controller.signal});if(token!==epoch)return;candidate=next;$('preview-text').textContent='已驗證 '+next.rows.length+'/'+next.batchTotal+' 筆 · 集合 SHA-256 '+next.collectionSha256+'。確認將清除本模組的舊報告選取及結果，其他模組不變。';$('preview').hidden=false;note('請確認或取消，原有範圍未改變。');$('cancel').focus()}catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){controller=null;busy=false;controls()}}
 });
 $('apply').addEventListener('click',()=>{if(!candidate)return;const next=candidate;interrupt();setupScope(next);note('已確認集合範圍。');$('files').focus()});
 $('cancel').addEventListener('click',()=>{interrupt();controls();note('已取消，原有核對範圍及報告不變。');$('scope').focus()});
 $('clear').addEventListener('click',()=>{interrupt();scope=null;files=Object.freeze([]);resetResult();$('binding').textContent='';note('已清除本模組範圍及報告。');$('scope').focus()});
 $('files').addEventListener('change',()=>{const next=Array.from($('files').files);$('files').value='';if(!next.length)return;
  try{const checked=checkSelection(next);interrupt();files=checked;resetResult();note('已選取 '+files.length+' 份，請執行核對。')}catch(e){note(e.message)}
 });
 $('clear-files').addEventListener('click',()=>{interrupt();files=Object.freeze([]);resetResult();note('已清除本模組報告；集合範圍不變。');$('files').focus()});
 $('run').addEventListener('click',async()=>{if(!scope||$('run').disabled)return;interrupt();resetResult();const token=epoch,source=scope,chosen=files;controller=new AbortController();busy=true;controls();note('正在逐份驗證原始覆核報告…');
  try{const next=await reconcileFindingsReports(source,chosen,{signal:controller.signal});if(token!==epoch)return;result=next;render();note('已完成所選報告核對，不代表正式覆核或發布。')}catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){controller=null;busy=false;controls()}}
 });
 for(const id of ['class','economy','series','year','evidence-only'])$(id).addEventListener('change',()=>{offset=0;renderRows()});
 $('prev').addEventListener('click',()=>{offset=Math.max(0,offset-PAGE_SIZE);renderRows()});$('next').addEventListener('click',()=>{offset+=PAGE_SIZE;renderRows()});
 $('origin').addEventListener('click',()=>{if(selected)openRow(selected.row.id)});
 $('export').addEventListener('click',async()=>{if($('export').disabled)return;interrupt();const token=epoch,source=scope,report=result;busy=true;controls();
  try{const data=await createReconciliationReport(source,report);if(token!==epoch)return;const url=URL.createObjectURL(new Blob([JSON.stringify(data)+'\n'],{type:'application/json'})),a=el('a','');try{a.href=url;a.download='gese-wdi-findings-reconciliation-'+data.environment+'-'+data.sha256.slice(0,12)+'.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}note('已觸發交叉核對摘要下載。SHA-256 非身份認證。')}catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){busy=false;controls()}}
 });controls();
}
export {createFindingsReconciliationPanel};

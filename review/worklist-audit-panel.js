import { appEnvironment } from "../config/environment.js";
import { MIN_AUDIT_FILES,MAX_AUDIT_FILES,AUDIT_PAGE_SIZE,reconcileWorklists,auditRows } from "./worklist-audit-model.js";
import { INPUT_PAGE_SIZE,stageFiles,removeStagedFile,pagedAuditInputs } from "./worklist-collection.js";
import { createCollectionSnapshotPanel } from "./collection-snapshot-panel.js";
import { createGapPlanPanel } from "./gap-plan-panel.js";
function createWorklistAuditPanel(model,manifest,openRow){
  const $=id=>document.getElementById(id),el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n};
  $('worklist-audit').innerHTML=`
  <div class="section-head"><div><h2>覆核工作清單交叉核對</h2><p>同一批次最多 80 份交接檔，每次選取最多 8 份；只核對選取範圍，不代表真正分配、覆核或發布。</p></div></div>
  <div class="review-controls"><label>取代收集（2–8 份）<input id="audit-files" type="file" multiple accept=".json,application/json"></label><label>加入交接清單（1–8 份）<input id="audit-append" type="file" multiple accept=".json,application/json"></label><button id="audit-run" type="button" class="outline" disabled>執行核對</button><button id="audit-clear" type="button" class="outline">清除核對</button></div>
  <div class="review-controls"><label>收集中的檔案次序<select id="audit-staged-slot" disabled></select></label><button id="audit-remove" type="button" class="outline" disabled>移除此份</button><p id="audit-staged-count" role="status" aria-live="polite"></p></div>
  <p>收集只存在目前頁面；移除或取代只會變更核對範圍，不刪除原始檔案。收集次序會重新編號，執行核對前不讀取內容。</p>
  <p id="audit-feedback" role="status" aria-live="polite">尚未選取交接檔。</p>
  <div id="collection-snapshot"></div>
  <div id="audit-results" hidden>
    <p id="audit-summary" role="status" aria-live="polite"></p>
    <p id="audit-coverage-status" role="status" aria-live="polite"></p>
    <div class="review-controls"><label>輸入核對狀態<select id="audit-input-filter"><option value="">全部輸入</option><option value="verified">有效</option><option value="duplicate">完全重複</option><option value="invalid">無效</option></select></label></div>
    <div class="scroll"><table aria-label="交接檔核對結果"><thead><tr><th>輸入次序</th><th>狀態／原因</th><th>記錄數</th><th>內容 SHA-256</th><th>操作</th></tr></thead><tbody id="audit-inputs"></tbody></table></div>
    <div class="review-controls"><button id="audit-input-prev" type="button" class="outline">上一頁輸入</button><p id="audit-input-page" role="status" aria-live="polite"></p><button id="audit-input-next" type="button" class="outline">下一頁輸入</button></div>
    <h3>按指標／品質的清單覆蓋</h3>
    <div class="scroll"><table aria-label="清單覆蓋分組"><thead><tr><th>分組</th><th>批次總數</th><th>已列入（去重）</th><th>跨清單重疊</th><th>未列入</th></tr></thead><tbody id="audit-series"></tbody></table></div>
    <h3>觀測詳目</h3>
    <div class="review-controls"><label>顯示<select id="audit-status"><option value="overlap">跨不同清單重疊</option><option value="unlisted">未出現在有效清單</option><option value="covered">有效清單已列入</option></select></label><label>指標<select id="audit-series-filter"><option value="">全部指標</option></select></label></div>
    <div class="scroll"><table aria-label="清單核對觀測詳目"><thead><tr><th>研究對象</th><th>指標／年度</th><th>品質</th><th>已列入清單次序</th><th>操作</th></tr></thead><tbody id="audit-rows"></tbody></table></div>
    <div class="review-controls"><button id="audit-prev" type="button" class="outline">上一頁</button><p id="audit-page" role="status" aria-live="polite"></p><button id="audit-next" type="button" class="outline">下一頁</button></div>
    <p>僅供本機交叉核對；未列入不代表未曾覆核或未被他人分配。資料不出現在有效檔案時，不推定任何人的覆核決定。重新載入不保存此報告。</p>
    <div id="gap-plan"></div>
  </div>`;
  const gapPanel=createGapPlanPanel(model,manifest,openRow,$('gap-plan'));
  const snapshotPanel=createCollectionSnapshotPanel(model,$('collection-snapshot'),next=>{
    resetResult();files=Object.freeze([...next]);renderStaged();note('已確認取代收集 '+files.length+' 份，按執行核對開始。');
  });
  let files=Object.freeze([]),result=null,offset=0,inputOffset=0,epoch=0,busy=false,controller=null;
  const note=t=>{$('audit-feedback').textContent=t};
  const label=code=>manifest.series.find(s=>s.code===code)?.label||code;
  for(const s of manifest.series){const opt=el('option',s.label);opt.value=s.code;$('audit-series-filter').append(opt)}
  function resetResult(){controller?.abort();controller=null;snapshotPanel.setAudit(null);gapPanel.setAudit(null);epoch++;result=null;offset=0;inputOffset=0;busy=false;$('audit-results').hidden=true;for(const id of ['audit-inputs','audit-series','audit-rows'])$(id).replaceChildren();$('audit-summary').textContent='';$('audit-coverage-status').textContent='';$('audit-input-page').textContent='';$('audit-input-filter').value='';$('audit-page').textContent='';$('audit-status').value='overlap';$('audit-series-filter').value=''}
  function canRun(){$('audit-run').disabled=busy||files.length<MIN_AUDIT_FILES||files.length>MAX_AUDIT_FILES}
  function renderStaged(){
    const select=$('audit-staged-slot');select.replaceChildren(...files.map((_,index)=>{const opt=el('option','#'+(index+1));opt.value=String(index+1);return opt}));
    select.disabled=!files.length;$('audit-remove').disabled=!files.length;
    $('audit-staged-count').textContent='已收集 '+files.length+' / '+MAX_AUDIT_FILES+' 份；'+(files.length<MIN_AUDIT_FILES?'至少兩份才可核對。':'尚可加入 '+(MAX_AUDIT_FILES-files.length)+' 份。');
    canRun();
  }
  function removeFile(slot,fromReport=false){
    try{const next=removeStagedFile(files,slot);resetResult();files=next;renderStaged();note('已移除 #'+slot+'，其餘重新編號；請重新執行核對。');if(fromReport)$('audit-staged-slot').disabled?$('audit-append').focus():$('audit-staged-slot').focus()}catch(e){note(e.message)}
  }
  function changeFiles(input,mode){
    const selected=Array.from(input.files);input.value='';if(!selected.length)return;
    try{const next=stageFiles(files,selected,mode);resetResult();files=next;renderStaged();note('已收集 '+files.length+' 份，按執行核對開始。')}
    catch(e){note(e.message)}
  }
  function tr(values){const row=el('tr','');for(const value of values)row.append(el('td',String(value)));return row}
  function renderRows(){
    if(!result)return;
    const p=auditRows(result,{status:$('audit-status').value,seriesCode:$('audit-series-filter').value,offset});offset=p.offset;
    const trs=p.rows.map(r=>{const line=tr([r.economyId,label(r.seriesCode)+' · '+r.year,r.grade,r.slots.length?r.slots.map(s=>'#'+s).join('、'):'未列入']);line.dataset.auditId=r.id;
      const td=el('td',''),b=el('button','核對原始觀測');b.type='button';b.className='outline';b.addEventListener('click',()=>openRow(r.id));td.append(b);line.append(td);return line});
    if(!trs.length){const line=el('tr',''),td=el('td','此條件沒有觀測記錄。');td.colSpan=5;line.append(td);trs.push(line)}
    $('audit-rows').replaceChildren(...trs);$('audit-prev').disabled=offset===0;$('audit-next').disabled=offset+AUDIT_PAGE_SIZE>=p.total;
    $('audit-page').textContent=p.total?'顯示 '+(offset+1)+'–'+Math.min(offset+AUDIT_PAGE_SIZE,p.total)+' / '+p.total+' 筆':'0 筆';
  }
  function renderInputs(){
    if(!result)return;
    const p=pagedAuditInputs(result,{status:$('audit-input-filter').value,offset:inputOffset});inputOffset=p.offset;
    const rows=p.inputs.map(i=>{const status=i.status==='verified'?'有效':i.status==='duplicate'?'重複 #'+i.duplicateOf:'無效';const line=tr(['#'+i.slot,status+' · '+i.reason,i.records??'—',i.sha256??'—']);line.dataset.auditStatus=i.status;line.dataset.auditSlot=String(i.slot);
      const td=el('td',''),b=el('button','移除');b.type='button';b.className='outline';b.setAttribute('aria-label','移除交接清單 #'+i.slot);b.addEventListener('click',()=>removeFile(i.slot,true));td.append(b);line.append(td);return line});
    if(!rows.length){const row=el('tr',''),td=el('td','沒有符合條件的輸入。');td.colSpan=5;row.append(td);rows.push(row)}
    $('audit-inputs').replaceChildren(...rows);
    $('audit-input-prev').disabled=inputOffset===0;$('audit-input-next').disabled=inputOffset+INPUT_PAGE_SIZE>=p.total;
    $('audit-input-page').textContent=p.total?'顯示 '+(inputOffset+1)+'–'+Math.min(inputOffset+INPUT_PAGE_SIZE,p.total)+' / '+p.total+' 份':'0 份';
  }
  function render(){
    const r=result;const warning=!r.comparisonAvailable?'有效且不同的清單不足兩份，不能作交叉核對；只展示所選有效檔案。':!r.allInputsValid?'部分檔案未通過；統計只涵蓋有效檔案，不可視為完整。':'只涵蓋選取的不同有效清單，不代表全體覆核分配。';
    $('audit-summary').textContent='已核對 '+r.inputs.length+' 份 · 不同有效 '+r.distinctValid+' · 完全重複 '+r.duplicates+' · 無效 '+r.invalid+' · 去重列入 '+r.covered+' / '+r.total+' 筆 · 重疊 '+r.overlap+' 筆 · 重複列入次數 '+r.repeatedMentions+' · 未列入 '+r.unlisted+' 筆。'+warning;
    const coverage=r.total?(r.covered/r.total*100).toFixed(2):'0.00';
    const closure=r.coverageStatus==='complete'?'已完整列入本批次的所有觀測；不表示實際覆核完成。':r.coverageStatus==='gaps'?'仍有 '+r.unlisted+' 筆未出現在本次有效清單。':'無法確認完整選取覆蓋；須先有至少兩份不同有效清單且無無效檔案。';
    $('audit-coverage-status').textContent='選取覆蓋 '+coverage+'% · '+closure;renderInputs();
    $('audit-series').replaceChildren(...[...r.series.map(s=>({label:label(s.seriesCode),...s})),...r.qualities.map(s=>({label:'品質 '+s.grade,...s}))].map(s=>tr([s.label,s.total,s.covered,s.overlap,s.unlisted])));
    $('audit-results').hidden=false;renderRows();gapPanel.setAudit(r);snapshotPanel.setAudit(r);
  }
  $('audit-files').addEventListener('change',()=>changeFiles($('audit-files'),'replace'));
  $('audit-append').addEventListener('change',()=>changeFiles($('audit-append'),'append'));
  $('audit-remove').addEventListener('click',()=>removeFile(Number($('audit-staged-slot').value)));
  $('audit-clear').addEventListener('click',()=>{files=Object.freeze([]);$('audit-files').value='';$('audit-append').value='';resetResult();renderStaged();note('已清除核對；工作清單及本機覆核決定不變。');$('audit-files').focus()});
  $('audit-run').addEventListener('click',async()=>{
    resetResult();const token=epoch,selected=[...files];controller=new AbortController();const signal=controller.signal;busy=true;canRun();note('正在逐份驗證交接清單…');
    try{const next=await reconcileWorklists(model,appEnvironment,selected,{signal});if(token!==epoch)return;result=next;render();note('核對完成。報告僅限所選有效檔案，沒有核准或發布。')}
    catch(e){if(token===epoch)note(e.message)}
    finally{if(token===epoch){controller=null;busy=false;canRun()}}
  });
  for(const id of ['audit-status','audit-series-filter'])$(id).addEventListener('change',()=>{offset=0;renderRows()});
  $('audit-prev').addEventListener('click',()=>{offset=Math.max(0,offset-AUDIT_PAGE_SIZE);renderRows()});
  $('audit-next').addEventListener('click',()=>{offset+=AUDIT_PAGE_SIZE;renderRows()});
  $('audit-input-filter').addEventListener('change',()=>{inputOffset=0;renderInputs()});
  $('audit-input-prev').addEventListener('click',()=>{inputOffset=Math.max(0,inputOffset-INPUT_PAGE_SIZE);renderInputs()});
  $('audit-input-next').addEventListener('click',()=>{inputOffset+=INPUT_PAGE_SIZE;renderInputs()});
  renderStaged();
}
export {createWorklistAuditPanel};

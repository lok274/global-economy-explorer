import { appEnvironment } from "../config/environment.js";
import { MIN_AUDIT_FILES,MAX_AUDIT_FILES,AUDIT_PAGE_SIZE,reconcileWorklists,auditRows } from "./worklist-audit-model.js";
import { createGapPlanPanel } from "./gap-plan-panel.js";
function createWorklistAuditPanel(model,manifest,openRow){
  const $=id=>document.getElementById(id),el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n};
  $('worklist-audit').innerHTML=`
  <div class="section-head"><div><h2>覆核工作清單交叉核對</h2><p>同一批次的 2–8 份交接檔；只核對選取範圍，不代表真正分配、覆核或發布。</p></div></div>
  <div class="review-controls"><label>選擇多份交接清單<input id="audit-files" type="file" multiple accept=".json,application/json"></label><button id="audit-run" type="button" class="outline" disabled>執行核對</button><button id="audit-clear" type="button" class="outline">清除核對</button></div>
  <p id="audit-feedback" role="status" aria-live="polite">尚未選取交接檔。</p>
  <div id="audit-results" hidden>
    <p id="audit-summary" role="status" aria-live="polite"></p>
    <div class="scroll"><table aria-label="交接檔核對結果"><thead><tr><th>輸入次序</th><th>狀態／原因</th><th>記錄數</th><th>內容 SHA-256</th></tr></thead><tbody id="audit-inputs"></tbody></table></div>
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
  let files=[],result=null,offset=0,epoch=0,busy=false;
  const note=t=>{$('audit-feedback').textContent=t};
  const label=code=>manifest.series.find(s=>s.code===code)?.label||code;
  for(const s of manifest.series){const opt=el('option',s.label);opt.value=s.code;$('audit-series-filter').append(opt)}
  function resetResult(){gapPanel.setAudit(null);epoch++;result=null;offset=0;busy=false;$('audit-results').hidden=true;for(const id of ['audit-inputs','audit-series','audit-rows'])$(id).replaceChildren();$('audit-summary').textContent='';$('audit-page').textContent='';$('audit-status').value='overlap';$('audit-series-filter').value=''}
  function canRun(){$('audit-run').disabled=busy||files.length<MIN_AUDIT_FILES||files.length>MAX_AUDIT_FILES}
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
  function render(){
    const r=result;const warning=!r.comparisonAvailable?'有效且不同的清單不足兩份，不能作交叉核對；只展示所選有效檔案。':!r.allInputsValid?'部分檔案未通過；統計只涵蓋有效檔案，不可視為完整。':'只涵蓋選取的不同有效清單，不代表全體覆核分配。';
    $('audit-summary').textContent='已核對 '+r.inputs.length+' 份 · 不同有效 '+r.distinctValid+' · 完全重複 '+r.duplicates+' · 無效 '+r.invalid+' · 去重列入 '+r.covered+' / '+r.total+' 筆 · 重疊 '+r.overlap+' 筆 · 重複列入次數 '+r.repeatedMentions+' · 未列入 '+r.unlisted+' 筆。'+warning;
    $('audit-inputs').replaceChildren(...r.inputs.map(i=>{const status=i.status==='verified'?'有效':i.status==='duplicate'?'重複 #'+i.duplicateOf:'無效';const line=tr(['#'+i.slot,status+' · '+i.reason,i.records??'—',i.sha256??'—']);line.dataset.auditStatus=i.status;return line}));
    $('audit-series').replaceChildren(...[...r.series.map(s=>({label:label(s.seriesCode),...s})),...r.qualities.map(s=>({label:'品質 '+s.grade,...s}))].map(s=>tr([s.label,s.total,s.covered,s.overlap,s.unlisted])));
    $('audit-results').hidden=false;renderRows();gapPanel.setAudit(r);
  }
  $('audit-files').addEventListener('change',()=>{files=Array.from($('audit-files').files);resetResult();canRun();note(files.length<2||files.length>8?'請選擇 2–8 份交接清單；不會自動截取。':'已選擇 '+files.length+' 份，按執行核對開始。')});
  $('audit-clear').addEventListener('click',()=>{files=[];$('audit-files').value='';resetResult();canRun();note('已清除核對；工作清單及本機覆核決定不變。');$('audit-files').focus()});
  $('audit-run').addEventListener('click',async()=>{
    resetResult();const token=epoch,selected=[...files];busy=true;canRun();note('正在逐份驗證交接清單…');
    try{const next=await reconcileWorklists(model,appEnvironment,selected);if(token!==epoch)return;result=next;render();note('核對完成。報告僅限所選有效檔案，沒有核准或發布。')}
    catch(e){if(token===epoch)note(e.message)}
    finally{if(token===epoch){busy=false;canRun()}}
  });
  for(const id of ['audit-status','audit-series-filter'])$(id).addEventListener('change',()=>{offset=0;renderRows()});
  $('audit-prev').addEventListener('click',()=>{offset=Math.max(0,offset-AUDIT_PAGE_SIZE);renderRows()});
  $('audit-next').addEventListener('click',()=>{offset+=AUDIT_PAGE_SIZE;renderRows()});
  canRun();
}
export {createWorklistAuditPanel};

import { appEnvironment } from "../config/environment.js";
import { addPlanRows,planProgress,createReviewPlan,readReviewPlan,MAX_PLAN_ROWS } from "./plan-model.js";
import { ISSUE_LABELS } from "./readiness-model.js";
function createReviewPlanPanel(model,manifest,statusOf,openRow){
  const $=id=>document.getElementById(id),el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n};
  $('review-plan').innerHTML=`
  <div class="section-head"><div><h2>證據覆核工作清單</h2><p>最多 30 筆；只保存指定批次的觀測識別碼。不是覆核封包、批准或發布計劃。</p></div></div>
  <div class="review-controls"><button id="plan-add-filtered" type="button" class="outline" disabled>加入目前篩選結果</button><button id="plan-next" type="button" class="outline" disabled>下一筆待覆核</button><button id="plan-clear" type="button" class="outline" disabled>清空清單</button></div>
  <p id="plan-filter-hint"></p><p><a href="#review-queue">前往逐筆覆核篩選</a></p><p id="plan-progress" role="status" aria-live="polite"></p>
  <div class="scroll"><table aria-label="證據覆核工作清單"><thead><tr><th>研究對象</th><th>指標／年度</th><th>品質</th><th>目前本機狀態</th><th>正式映射</th><th>操作</th></tr></thead><tbody id="plan-rows"></tbody></table></div>
  <p>清單只存於目前頁面記憶體。交接檔不含數值、覆核決定、帳戶名稱或私人備註；接收者進度按自己的本機覆核重算。</p>
  <div class="review-controls"><button id="plan-export" type="button" class="outline" disabled>下載交接清單 JSON</button><label>檢查交接清單<input type="file" id="plan-import" accept=".json,application/json"></label></div>
  <p id="plan-feedback" role="status" aria-live="polite"></p>
  <div id="plan-import-preview" hidden><p id="plan-import-summary"></p><ul id="plan-import-rows" class="plan-import-rows"></ul><div class="review-controls"><button id="plan-import-apply" type="button" class="outline">確認取代工作清單</button><button id="plan-import-cancel" type="button" class="outline">取消</button></div></div>
  `;
  let ids=[],filtered=[],pending=null,epoch=0;
  const feedback=t=>{$('plan-feedback').textContent=t};
  function clearImport(){epoch++;pending=null;$('plan-import-preview').hidden=true;$('plan-import-rows').replaceChildren();$('plan-import-summary').textContent='';$('plan-import').value=''}
  function replace(next){ids=next;clearImport();refresh()}
  function add(next){try{const before=ids.length;replace(addPlanRows(model,ids,next));feedback('已加入 '+(ids.length-before)+' 筆；重複識別碼未重加。')}catch(e){feedback(e.message)}}
  function button(t,click){const b=el('button',t);b.type='button';b.className='outline';b.addEventListener('click',click);return b}
  function refresh(){
    const p=planProgress(model,ids,statusOf),c=p.counts;
    const added=filtered.filter(id=>!ids.includes(id)).length;
    $('plan-add-filtered').disabled=added===0||filtered.length>MAX_PLAN_ROWS||ids.length+added>MAX_PLAN_ROWS;
    $('plan-filter-hint').textContent='目前篩選：'+filtered.length+' 筆；可加入新記錄 '+added+' 筆。'+(filtered.length>MAX_PLAN_ROWS||ids.length+added>MAX_PLAN_ROWS?'超過上限，請縮窄篩選或移除記錄。':'每次最多 30 筆，不會自動截取或加入。');
    $('plan-progress').textContent='清單 '+p.total+' / 30 筆 · 已有本機決定（未認證） '+p.recorded+' · 尚未覆核 '+c.pending+' · 須重新覆核 '+c.stale+' · 擬核准 '+c.candidate+' · 記錄缺失 '+c.confirmedMissing+' · 待修正 '+c.needsCorrection+' · 不建議發布 '+c.rejected+' · 缺正式映射 '+p.mappingMissing;
    $('plan-next').disabled=!p.nextId;$('plan-clear').disabled=!ids.length;$('plan-export').disabled=!ids.length;
    const trs=p.rows.map(r=>{
      const tr=el('tr','');tr.dataset.planId=r.id;
      for(const t of [r.economyId,(manifest.series.find(s=>s.code===r.seriesCode)?.label||r.seriesCode)+' · '+r.year,r.grade,ISSUE_LABELS[r.localStatus],r.mapping?'已有契約映射（非授權）':'缺映射'])tr.append(el('td',t));
      const td=el('td','');td.append(button('詳細覆核',()=>openRow(r.id)),document.createTextNode(' '),button('移除',()=>{replace(ids.filter(id=>id!==r.id));feedback('已從清單移除；原有覆核決定不變。');$('review-plan').focus()}));tr.append(td);return tr;
    });
    if(!trs.length){const tr=el('tr',''),td=el('td','尚未選取觀測。先在下方逐筆覆核清單篩選。');td.colSpan=6;tr.append(td);trs.push(tr)}
    $('plan-rows').replaceChildren(...trs);
  }
  $('plan-add-filtered').addEventListener('click',()=>add(filtered));
  $('plan-next').addEventListener('click',()=>{const next=planProgress(model,ids,statusOf).nextId;if(next)openRow(next)});
  $('plan-clear').addEventListener('click',()=>{replace([]);feedback('已清空工作清單；原有覆核決定不變。')});
  $('plan-export').addEventListener('click',async()=>{
    try{
      const file=await createReviewPlan(model,appEnvironment,ids),blob=new Blob([JSON.stringify(file,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a','');
      a.href=url;a.download='gese-wdi-review-worklist-'+appEnvironment+'-'+file.sha256.slice(0,12)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
      feedback('已觸發 '+file.observationIds.length+' 筆交接清單下載；SHA-256 只檢查內容完整性。');
    }catch(e){feedback(e.message)}
  });
  $('plan-import').addEventListener('change',async()=>{
    const file=$('plan-import').files[0];clearImport();const token=epoch;if(!file)return;
    feedback('檢查交接清單中…');
    try{
      const verified=await readReviewPlan(model,appEnvironment,file);if(token!==epoch)return;
      pending=verified;$('plan-import-summary').textContent='已核對同環境、同批次及 SHA-256；'+verified.observationIds.length+' 筆，確認後取代目前 '+ids.length+' 筆清單。不會套用任何覆核決定。';
      $('plan-import-rows').replaceChildren(...verified.observationIds.map(id=>el('li',id)));
      $('plan-import-preview').hidden=false;feedback('請檢閱識別碼，明確確認或取消。');$('plan-import-cancel').focus();
    }catch(e){if(token===epoch)feedback(e.message)}
  });
  $('plan-import-apply').addEventListener('click',()=>{if(!pending)return;const next=[...pending.observationIds];replace(next);feedback('已取代工作清單；本機覆核事件與正式資料不變。');$('review-plan').focus()});
  $('plan-import-cancel').addEventListener('click',()=>{clearImport();feedback('已取消，原有工作清單不變。');$('plan-import').focus()});
  refresh();
  return Object.freeze({refresh,setFiltered:records=>{filtered=records.map(r=>r.id);refresh()},addRow:id=>{add([id]);$('review-plan').focus()}});
}
export {createReviewPlanPanel};

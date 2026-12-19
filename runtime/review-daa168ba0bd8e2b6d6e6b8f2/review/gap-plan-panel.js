import { appEnvironment } from "../config/environment.js";
import { GROUP_SIZES,GRADES,gapEligibility,createGapPlan,createGapHandoff } from "./gap-plan-model.js";
function createGapPlanPanel(model,manifest,openRow,root){
  const $=id=>document.getElementById(id),el=(tag,t)=>{const node=document.createElement(tag);node.textContent=t;return node};
  root.innerHTML=`
    <h3>覆核缺口規劃及後續交接</h3>
    <p>只以目前核對中未列入的觀測建立建議分組，不代表真正分配、尚未覆核或發布資格。交接檔與 Stage 36 相容。</p>
    <p id="gap-feedback" role="status" aria-live="polite"></p>
    <div class="review-controls">
      <label>缺口指標<select id="gap-series"><option value="">全部指標</option></select></label>
      <label>缺口品質<select id="gap-grade"><option value="">全部品質</option></select></label>
      <label>每組上限<select id="gap-size"></select></label>
      <button type="button" class="outline" id="gap-generate" disabled>生成建議分組</button>
    </div>
    <div id="gap-results" hidden>
      <p id="gap-summary" role="status" aria-live="polite"></p>
      <div class="review-controls"><label>預覽分組<select id="gap-group"></select></label><button type="button" class="outline" id="gap-download" disabled>下載此組交接 JSON</button></div>
      <p id="gap-group-status" role="status" aria-live="polite"></p>
      <div class="scroll"><table aria-label="建議缺口工作清單"><thead><tr><th>研究對象</th><th>指標／年度</th><th>品質</th><th>識別碼</th><th>操作</th></tr></thead><tbody id="gap-rows"></tbody></table></div>
      <p>下載不會更新目前工作清單、任何覆核事件或核對覆蓋率。若要採用交接檔，請使用 Stage 36 的驗證及明確確認流程。</p>
    </div>`;
  let audit=null,plan=null,epoch=0,busy=false;
  const note=t=>{$('gap-feedback').textContent=t};
  const label=code=>manifest.series.find(s=>s.code===code)?.label||code;
  function option(id,value,text){const opt=el('option',text);opt.value=value;$(id).append(opt)}
  for(const s of manifest.series)option('gap-series',s.code,s.label);
  for(const g of GRADES)option('gap-grade',g,g);
  for(const size of GROUP_SIZES)option('gap-size',size,size+' 筆');
  $('gap-size').value=String(GROUP_SIZES.at(-1));
  const controls=['gap-series','gap-grade','gap-size','gap-generate'];
  function clearPlan(){epoch++;plan=null;busy=false;$('gap-results').hidden=true;$('gap-download').disabled=true;$('gap-group').replaceChildren();$('gap-rows').replaceChildren();$('gap-summary').textContent='';$('gap-group-status').textContent=''}
  function setAudit(next){
    clearPlan();audit=next;$('gap-series').value='';$('gap-grade').value='';$('gap-size').value=String(GROUP_SIZES.at(-1));
    const status=gapEligibility(model,appEnvironment,audit);for(const id of controls)$(id).disabled=!status.eligible;note(status.reason);
  }
  function showGroup(){
    epoch++;busy=false;const group=plan?.groups[Number($('gap-group').value)-1];
    $('gap-download').disabled=!group;$('gap-group').disabled=!group;
    $('gap-group-status').textContent=group?'第 '+group.number+' / '+plan.groups.length+' 組 · '+group.rows.length+' 筆；只匯出此組。':'本次篩選沒有缺口，不會建立空白交接檔。';
    $('gap-rows').replaceChildren(...(group?.rows||[]).map(r=>{
      const tr=el('tr','');tr.dataset.gapId=r.id;
      for(const t of [r.economyId,label(r.seriesCode)+' · '+r.year,r.grade,r.id])tr.append(el('td',t));
      const td=el('td',''),b=el('button','核對原始觀測');b.type='button';b.className='outline';b.addEventListener('click',()=>openRow(r.id));td.append(b);tr.append(td);return tr;
    }));
  }
  for(const id of ['gap-series','gap-grade','gap-size'])$(id).addEventListener('change',()=>{clearPlan();note('條件已變更，請重新生成建議分組。')});
  $('gap-generate').addEventListener('click',()=>{
    clearPlan();
    try{
      plan=createGapPlan(model,appEnvironment,audit,{seriesCode:$('gap-series').value,grade:$('gap-grade').value,size:Number($('gap-size').value)});
      $('gap-summary').textContent='核對未列入 '+plan.auditUnlisted+' 筆 · 本次規劃 '+plan.selected+' 筆 · 篩選外 '+plan.outsideFilter+' 筆 · '+plan.groups.length+' 組（互不重疊）。';
      for(const g of plan.groups)option('gap-group',g.number,'第 '+g.number+' 組（'+g.rows.length+' 筆）');
      $('gap-results').hidden=false;showGroup();note('已生成建議分組；請檢閱後逐份下載，不自動套用。');
    }catch(e){note(e.message)}
  });
  $('gap-group').addEventListener('change',()=>{showGroup();note('已切換預覽組別，交接清單尚未下載。')});
  $('gap-download').addEventListener('click',async()=>{
    if(busy||!plan)return;
    const token=epoch,selected=plan,number=Number($('gap-group').value),source=audit;
    busy=true;$('gap-download').disabled=true;
    try{
      const file=await createGapHandoff(model,appEnvironment,source,selected,number);if(token!==epoch)return;
      const blob=new Blob([JSON.stringify(file,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a','');
      try{a.href=url;a.download='gese-wdi-review-worklist-'+appEnvironment+'-'+file.sha256.slice(0,12)+'.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
      note('已觸發第 '+number+' 組 '+file.observationIds.length+' 筆交接清單下載；不表示任何工作已分配或完成。');
    }catch(e){if(token===epoch)note(e.message)}
    finally{if(token===epoch){busy=false;$('gap-download').disabled=false}}
  });
  setAudit(null);return Object.freeze({setAudit});
}
export {createGapPlanPanel};

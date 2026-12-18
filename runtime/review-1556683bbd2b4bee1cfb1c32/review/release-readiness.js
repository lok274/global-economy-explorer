import {ISSUE_LABELS,buildReleaseReadiness,previewReleaseReadiness} from "./readiness-model.js";
import {PUBLICATION_STATE} from "../data/publication-state.js";

function createReadinessPanel(model,manifest,statusOf,openQueue){
  const $=id=>document.getElementById(id);
  const el=(tag,t)=>{const node=document.createElement(tag);node.textContent=t;return node};
  $('release-readiness').innerHTML=` <div class="section-head"><div><h2>正式數據發布準備度</h2><p>只反映本批次資料品質、可比性待辦及未認證本機覆核；不構成批准、授權或正式發布。</p></div><span class="status">唯讀預覽</span></div>
 <div class="metrics" aria-label="發布準備統計"><div class="metric"><span>本批次目前正式使用</span><strong id="readiness-formal-count">—</strong><small id="readiness-release">—</small></div><div class="metric"><span>本機擬核准候選</span><strong id="readiness-local-candidate">—</strong><small>未認證；非發布候選授權</small></div><div class="metric"><span>缺正式比較映射</span><strong id="readiness-mapping-gap">—</strong><small>每批獨立計算</small></div></div>
 <div class="scroll"><table aria-label="分指標發布準備度"><thead><tr><th>指標</th><th>記錄</th><th>A</th><th>B</th><th>C</th><th>缺映射</th><th>本機候選</th><th>財政年</th><th>區域聚合</th><th>覆核清單</th></tr></thead><tbody id="readiness-series-body"></tbody></table></div>
 <details><summary>覆核及可比性問題清單</summary><p>問題可重疊，不可將數量加總為未通過筆數。</p><ul id="readiness-issues" class="readiness-issues"></ul></details>
 <h3>指標／年度發布準備預覽</h3>
 <p>只按目前草稿中 A 級記錄的相同期間、資料模式、系列、版本及比較契約分組；不建立正式觀測、映射、數值或排名。</p>
 <div class="filters"><label>指標<select id="readiness-series"><option value="">請選擇指標</option></select></label><label>年度<select id="readiness-year"><option value="">請選擇年度</option></select></label><button id="readiness-preview-run" type="button" class="outline">預覽可能候選</button></div>
 <p id="readiness-preview-status" role="status" aria-live="polite">請選擇指標及年份；只預覽可能的同契約候選，不發布資料。</p><ol id="readiness-preview" class="readiness-preview"></ol>
 <div class="notice"><strong>在人員覆核及發布授權前不可正式使用。</strong><span>完成原始證據、精確期間、資料分類及映射核對後，沿用既有獨立 GitHub 覆核與另一維護者授權。正式發布與回復仍使用既有可信流程。</span></div>`;
  let previewed=false;
  const select=$('readiness-series'),year=$('readiness-year');
  const addOption=(target,value,label)=>{const option=el('option',label);option.value=value;target.append(option)};
  const seriesLabel=code=>manifest.series.find(s=>s.code===code)?.label||code;
  for(const s of manifest.series)addOption(select,s.code,s.label);
  for(let y=manifest.lastYear;y>=manifest.firstYear;y--)addOption(year,String(y),String(y));
  const queue=(code,issue,y='')=>{const b=el('button','查看逐筆');b.type='button';b.className='outline';b.addEventListener('click',()=>openQueue(code,issue,y));return b};
  function renderPreview(){
    const out=$('readiness-preview');out.replaceChildren();
    if(!select.value||!year.value){$('readiness-preview-status').textContent='請選擇指標及年份；只預覽可能的同契約候選，不發布資料。';return}
    const p=previewReleaseReadiness(model,select.value,Number(year.value),statusOf);
    $('readiness-preview-status').textContent='已預覽 '+p.total+' 筆草稿；'+p.cohorts.length+' 個可能同契約組別；'+p.excluded.length+' 筆缺失／待複查；本機擬核准 '+p.localCandidateCount+' 筆（未認證）。';
    for(const g of p.cohorts){
      const li=el('li','');
      li.append(el('strong',g.proposedStatus==='estimate'?'擬定機構估計':'擬定已公布歷史'),el('p',g.periodStart+' 至 '+g.periodEnd+' · '+g.periodBasis+' · '+g.records.length+' 筆 A 級；本機擬核准 '+g.localCandidateCount+' 筆'));
      li.append(el('p',g.potentialSameContract?'可能相同期間／契約：'+g.records.map(r=>r.economyId).join('、'):'只有單一經濟體：'+g.records[0].economyId+'；不能構成並排比較。'));
      for(const overlap of g.overlaps)li.append(el('p',overlap.aggregateId+' 與 '+overlap.memberIds.join('、')+' 重疊：禁止加總或同榜排名。'));
      if(g.unknownMemberships.length)li.append(el('p','成員契約尚未確認：'+g.unknownMemberships.join('、')));
      const list=el('ul','');for(const r of g.records)list.append(el('li',r.economyId+' · '+r.id+' · '+ISSUE_LABELS[r.localStatus]+' · '+(r.mapping?'已有正式映射（非本筆授權）':'缺正式映射')));
      li.append(list);out.append(li);
    }
    if(p.excluded.length){const li=el('li','');li.append(el('strong','不納入有值候選'),el('p',p.excluded.map(r=>r.economyId+' · '+(r.missing?'來源缺失':'待複查')).join('；')));out.append(li)}
    out.append(el('li','不顯示數值或排名。原始狀態、期間、範圍及實際可比性仍須核對；沒有獨立覆核或發布授權。'));
  }
  function refresh(){
    const r=buildReleaseReadiness(model,statusOf);
    $('readiness-release').textContent=PUBLICATION_STATE.activeReleaseId||'尚無正式發布版本';
    $('readiness-formal-count').textContent=String(PUBLICATION_STATE.releasedByBatch[model.key.batchId]||0);
    $('readiness-local-candidate').textContent=String(r.series.reduce((n,s)=>n+s.localCandidate,0));
    $('readiness-mapping-gap').textContent=String(r.issues.mapping);
    $('readiness-series-body').replaceChildren(...r.series.map(s=>{
      const tr=el('tr','');
      for(const t of [seriesLabel(s.code),s.total,s.A,s.B,s.C,s.mappingMissing,s.localCandidate,s.fiscal,s.aggregate])tr.append(el('td',String(t)));
      const td=el('td','');td.append(queue(s.code,'pending'));tr.append(td);return tr;
    }));
    $('readiness-issues').replaceChildren(...Object.entries(ISSUE_LABELS).map(([k,label])=>{
      const li=el('li','');li.append(el('span',label+'：'+r.issues[k]+' 筆 '),queue('',k));return li;
    }));
    if(previewed)renderPreview();
  }
  $('readiness-preview-run').addEventListener('click',()=>{previewed=true;renderPreview()});
  for(const target of [select,year])target.addEventListener('change',()=>{previewed=false;$('readiness-preview').replaceChildren();$('readiness-preview-status').textContent='條件已改變，請重新預覽。'});
  return Object.freeze({refresh,renderPreview});
}
export {createReadinessPanel};

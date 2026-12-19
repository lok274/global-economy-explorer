import { appEnvironment } from "../config/environment.js";
import { ROW_CHECKS } from "../data/quality-review.js";
import { STATES,REASONS,REASON_LABELS,CHECK_KEYS,openFindingsScope,createFinding,mergeFindings,summarizeFindings,createFindingsReport,readFindingsReport } from "./findings-model.js";
function createFindingsPanel(model,root,openRow){
 const $=id=>document.getElementById('findings-'+id),el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n},option=(v,t)=>{const o=el('option',t);o.value=v;return o};
 root.innerHTML=`
 <h2>逐筆研究覆核結果及證據裁決</h2>
 <p>先驗證 Stage 40 集合快照。這裡記錄未認證的研究聲稱，不是正式覆核封包、身份驗證或發布授權；不改變工作清單或原有覆核工作台。</p>
 <div class="review-controls"><label>載入集合快照（2 MiB）<input id="findings-scope" type="file" accept=".json,application/json"></label><button id="findings-clear" class="outline" type="button" disabled>清除範圍及全部結果</button></div>
 <p id="findings-feedback" role="status" aria-live="polite">尚未載入集合。</p>
 <div id="findings-preview" hidden><p id="findings-preview-text" role="status"></p><div class="review-controls"><button id="findings-apply" type="button" class="outline">確認</button><button id="findings-cancel" type="button" class="outline">取消</button></div></div>
 <div id="findings-work" hidden>
 <p id="findings-binding"></p><p id="findings-summary" role="status" aria-live="polite"></p>
 <div class="review-controls"><label>按狀態篩選<select id="findings-filter"></select></label><label>選擇觀測<select id="findings-row"></select></label><button id="findings-detail" class="outline" type="button">查看原始觀測及引證</button></div>
 <p id="findings-evidence"></p>
 <div id="findings-editor">
 <fieldset class="review-checks" id="findings-checks"><legend>人工核對項目（請實際核對後才勾選）</legend></fieldset>
 <div class="review-controls"><label>研究聲稱<select id="findings-state"></select></label><label>理由<select id="findings-reason"></select></label><button id="findings-add" type="button" class="solid">記錄聲稱</button></div>
 <p>同一觀測的不同聲稱保留為衝突。只可明確移除本機聲稱；不表示欄位已通過真實身份或正式裁決。</p>
 <ul id="findings-claims"></ul></div>
 <div class="review-controls"><button id="findings-export" class="outline" type="button" disabled>下載覆核結果 JSON</button><label>檢查同一集合結果（2 MiB）<input id="findings-import" type="file" accept=".json,application/json"></label></div>
 <p>匯入先預覽再明確合併；完全重複不重計。清除或重新載入此頁即失去本機結果，請自行下載保存。只匯出固定原因、核對項目、識別碼及指紋，無身份、備註或原始數值。</p></div>`;
 let scope=null,claims=Object.freeze([]),candidate=null,epoch=0,controller=null,busy=false;
 const note=t=>{$('feedback').textContent=t};
 function invalidate(){controller?.abort();controller=null;epoch++;candidate=null;busy=false;$('preview').hidden=true;$('preview-text').textContent=''}
 function resetChecks(){for(const k of CHECK_KEYS)$('check-'+k).checked=false;$('state').value='needsEvidence';reasons()}
 function reasons(){$('reason').replaceChildren(...REASONS[$('state').value].map(k=>option(k,REASON_LABELS[k])))}
 function actions(){ $('export').disabled=busy||!claims.length;$('import').disabled=busy||!scope;$('clear').disabled=!scope&&!busy; }
 function renderRow(){
  const selected=scope?.rows.find(r=>r.id===$('row').value),entries=claims.filter(c=>c.observationId===selected?.id);
  $('editor').hidden=!selected;$('detail').disabled=!selected;$('evidence').textContent=selected?'觀測 '+selected.id+' · 品質 '+selected.grade+' · '+(selected.crosschecked?'已同源複查':'未同源複查')+' · '+(selected.missing?'來源明示缺失':'來源有值')+' · 證據 SHA-256 '+selected.evidenceSha256:'無符合篩選的觀測。';
  $('claims').replaceChildren(...entries.map(c=>{const li=el('li',STATES[c.state]+' · '+REASON_LABELS[c.reason]+' · 已勾選 '+CHECK_KEYS.filter(k=>c.checks[k]).length+'/'+CHECK_KEYS.length+' 項 '),b=el('button','移除此本機聲稱');b.type='button';b.className='outline';b.addEventListener('click',()=>{invalidate();claims=Object.freeze(claims.filter(x=>x!==c));render();note('已移除本機聲稱，沒有修改原始證據。');$('row').focus()});li.append(b);return li}));resetChecks();
 }
 function render(){
  $('work').hidden=!scope;actions();if(!scope){$('binding').textContent='';$('summary').textContent='';$('row').replaceChildren();$('claims').replaceChildren();$('evidence').textContent='';return}
  const r=summarizeFindings(scope,claims),old=$('row').value,filter=$('filter').value;
  $('binding').textContent='集合 SHA-256 '+scope.collectionSha256+' · '+scope.batchId;
  $('summary').textContent='選取 '+r.total+'/'+scope.batchTotal+' 筆 · 未列入 '+r.unlisted+' · 聲稱 '+r.claimCount+' · '+Object.entries(r.counts).map(([k,v])=>STATES[k]+' '+v).join(' · ')+'；不代表批次覆核完成。';
  $('row').replaceChildren(...r.rows.filter(x=>!filter||x.state===filter).map(({row,state})=>option(row.id,row.economyId+' · '+row.seriesCode+' · '+row.year+' · '+STATES[state])));if([...$('row').options].some(o=>o.value===old))$('row').value=old;renderRow();
 }
 for(const [k,label] of ROW_CHECKS){const l=el('label',''),i=document.createElement('input');i.type='checkbox';i.id='findings-check-'+k;l.append(i,document.createTextNode(label));$('checks').append(l)}
 $('state').append(...Object.keys(REASONS).map(k=>option(k,STATES[k])));$('filter').append(option('','全部'),...Object.entries(STATES).map(([k,v])=>option(k,v)));resetChecks();
 $('state').addEventListener('change',reasons);$('row').addEventListener('change',renderRow);$('filter').addEventListener('change',render);
 $('detail').addEventListener('click',()=>{if(scope?.rows.some(r=>r.id===$('row').value))openRow($('row').value)});
 $('add').addEventListener('click',()=>{try{const c=createFinding(scope,{observationId:$('row').value,state:$('state').value,reason:$('reason').value,checks:Object.fromEntries(CHECK_KEYS.map(k=>[k,$('check-'+k).checked]))});const next=mergeFindings(scope,claims,[c]);invalidate();const duplicate=next.length===claims.length;claims=next;render();note(duplicate?'完全重複；未新增。':'已記錄未認證聲稱；相異聲稱不互相覆蓋。')}catch(e){note(e.message)}});
 async function preview(input,type){
  const file=input.files[0];input.value='';if(!file)return;invalidate();const token=epoch;controller=new AbortController();const {signal}=controller;busy=true;actions();
  try{
   if(type==='scope'){
    const next=await openFindingsScope(model,appEnvironment,file,{signal});if(token!==epoch)return;candidate={type,next};$('preview-text').textContent='已驗證集合 '+next.collectionSha256+' · 選取 '+next.rows.length+'/'+next.batchTotal+' 筆。確認會清除目前本機聲稱並載入新範圍；不改變 Stage 39 收集。';
   }else{
    const source=scope,report=await readFindingsReport(source,file,{signal});if(token!==epoch)return;const next=mergeFindings(source,claims,report.claims),r=summarizeFindings(source,next);candidate={type,next};$('preview-text').textContent='結果 SHA-256 '+report.sha256+' · 新增 '+(next.length-claims.length)+' 個聲稱 · 合併後 '+r.claimCount+' 個聲稱、'+r.counts.conflict+' 筆衝突。尚未變更本機結果。';
   }
   $('preview').hidden=false;note('驗證完成；請確認或取消。');$('cancel').focus();
  }catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){busy=false;controller=null;actions()}}
 }
 $('scope').addEventListener('change',()=>preview($('scope'),'scope'));$('import').addEventListener('change',()=>preview($('import'),'report'));
 $('cancel').addEventListener('click',()=>{invalidate();actions();note('已取消；目前範圍及聲稱不變。');$('scope').focus()});
 $('apply').addEventListener('click',()=>{if(!candidate)return;const {type,next}=candidate;invalidate();if(type==='scope'){scope=next;claims=Object.freeze([]);$('filter').value=''}else claims=next;render();note(type==='scope'?'已確認載入集合範圍。':'已明確合併未認證結果，未批准或發布。');$('row').focus()});
 $('clear').addEventListener('click',()=>{invalidate();scope=null;claims=Object.freeze([]);render();note('已清除本機範圍及聲稱。');$('scope').focus()});
 $('export').addEventListener('click',async()=>{if(!scope||!claims.length||busy)return;invalidate();const token=epoch;busy=true;actions();try{const report=await createFindingsReport(scope,claims);if(token!==epoch)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)+'\n'],{type:'application/json'})),a=el('a','');try{a.href=url;a.download='gese-wdi-review-findings-'+report.environment+'-'+report.sha256.slice(0,12)+'.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}note('已觸發覆核結果下載；非正式覆核封包。')}catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){busy=false;actions()}}});
 render();
}
export {createFindingsPanel};

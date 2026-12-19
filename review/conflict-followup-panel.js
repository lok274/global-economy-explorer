import {appEnvironment} from '../config/environment.js';
import {CLASSES,findingsReconciliationEligibility} from './findings-reconciliation.js';
import {GROUP_SIZES,MODES,verifyReconciliationReplay,createConflictFollowupPlan,createConflictHandoff} from './conflict-followup.js';
import {createFollowupManifestPanel} from "./followup-manifest-panel.js";
function createConflictFollowupPanel(model,root,openRow){
 const $=id=>document.getElementById('followup-'+id),el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
 const option=(v,t)=>{const e=el('option',t);e.value=String(v);return e};
 root.innerHTML=`<h3>衝突核驗及證據再覆核交接</h3>
 <p>使用原集合及原覆核結果完成上述核對後，選取先前下載的 Stage 42 摘要（2 MiB 內）。核對全部欄位、指紋及原報告次序；不根據摘要聲稱直接建立清單。</p>
 <div class="review-controls"><label>Stage 42 核對摘要<input id="followup-file" type="file" accept=".json,application/json"></label><button id="followup-verify" type="button" class="outline" disabled>核驗摘要與原件</button><button id="followup-clear" type="button" class="outline" disabled>清除摘要及規劃</button></div>
 <p id="followup-status" role="status" aria-live="polite"></p>
 <div id="followup-work" hidden><p id="followup-summary" role="status"></p>
 <div class="review-controls"><label>再覆核類別<select id="followup-mode"></select></label><label>每組上限<select id="followup-size"></select></label><button id="followup-generate" type="button" class="outline">生成再覆核分組</button></div>
 <div id="followup-results" hidden><p id="followup-plan" role="status"></p><div class="review-controls"><label>預覽分組<select id="followup-group"></select></label><button id="followup-download" type="button" class="outline" disabled>下載此組交接 JSON</button></div>
 <p id="followup-group-status" role="status"></p><div class="scroll"><table aria-label="再覆核工作清單"><thead><tr><th>經濟體／年份</th><th>指標</th><th>分類／證據</th><th>識別碼</th><th>操作</th></tr></thead><tbody id="followup-rows"></tbody></table></div><section id="followup-manifest-panel" hidden></section></div>
 <p>只規劃本次聲稱差異或證據不足的觀測；重疊只計一筆。Stage 36 交接檔不含覆核決定、身份或摘要指紋，須自行保留原件。下載不代表分配、已完成覆核或發布。</p></div>`;
 const manifestPanel=createFollowupManifestPanel(model,$('manifest-panel'));
 $('mode').replaceChildren(...Object.entries(MODES).map(([k,v])=>option(k,v)));$('size').replaceChildren(...GROUP_SIZES.map(n=>option(n,n+' 筆')));$('size').value='30';
 let scope=null,result=null,file=null,proof=null,plan=null,epoch=0,busy=false,controller=null,available=false;
 const note=t=>$('status').textContent=t;
 function controls(){root.hidden=!available;$('file').disabled=!available;$('verify').disabled=!available||!file||busy;$('clear').disabled=!file&&!proof&&!busy;$('work').hidden=!proof;$('generate').disabled=!proof||busy;$('results').hidden=!plan;$('download').disabled=busy||!plan?.groups[Number($('group').value)-1];$('group').disabled=!plan?.groups.length;manifestPanel.setSource(scope,result,proof,plan,available)}
 function abort(){controller?.abort();controller=null;epoch++;busy=false}
 function clearPlan(){abort();plan=null;$('group').replaceChildren();$('rows').replaceChildren();$('plan').textContent='';$('group-status').textContent='';controls()}
 function clearProof(){proof=null;$('summary').textContent='';$('mode').value='all';$('size').value='30';clearPlan()}
 function reset(){file=null;$('file').value='';clearProof();note('尚未核驗摘要；請選取與目前原件順序完全相同的摘要。')}
 function setSource(nextScope,nextResult,enabled){
  const nextAvailable=enabled&&findingsReconciliationEligibility(nextScope,nextResult).eligible;
  if(scope===nextScope&&result===nextResult&&available===nextAvailable)return;
  scope=nextScope;result=nextResult;available=nextAvailable;reset();controls();
 }
 function showGroup(){abort();const group=plan?.groups[Number($('group').value)-1];$('group-status').textContent=group?'第 '+group.number+' / '+plan.groups.length+' 組 · '+group.rows.length+' 筆；只匯出此組。':'本次沒有符合條件的再覆核觀測，不會建立空白交接檔。';
  $('rows').replaceChildren(...(group?.rows||[]).map(r=>{const tr=el('tr','');tr.dataset.followupId=r.row.id;for(const t of [r.row.economyId+' · '+r.row.year,r.row.seriesCode,CLASSES[r.classification]+(r.needsEvidence?' · 需要證據':''),r.row.id])tr.append(el('td',t));const td=el('td',''),b=el('button','查看原始觀測');b.type='button';b.className='outline';b.addEventListener('click',()=>openRow(r.row.id));td.append(b);tr.append(td);return tr}));controls();
 }
 $('file').addEventListener('change',()=>{const f=$('file').files[0];$('file').value='';if(!available||!f)return;clearProof();file=f;controls();note('已選取摘要，尚未核驗；請明確執行核驗。')});
 $('clear').addEventListener('click',()=>{reset();$('file').focus()});
 $('verify').addEventListener('click',async()=>{if($('verify').disabled)return;clearProof();const token=epoch,source=scope,audit=result,chosen=file;controller=new AbortController();busy=true;controls();note('正在比對摘要與原件重演結果…');
  try{const next=await verifyReconciliationReplay(source,audit,chosen,{signal:controller.signal});if(token!==epoch)return;proof=next;$('summary').textContent='SHA-256 '+next.sha256+' · 選取 '+next.selected+' 筆 · 建議再覆核 '+next.eligible+' 筆（重疊不重計） · 狀態衝突 '+next.conflict+' · 部分一致 '+next.partial+' · 需要證據 '+next.evidenceNeeded;note('摘要與原件重演完全一致；可生成建議分組，並非正式批准。')}catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){busy=false;controller=null;controls()}}
 });
 for(const id of ['mode','size'])$(id).addEventListener('change',()=>{clearPlan();note('條件已變更，請重新生成分組。')});
 $('generate').addEventListener('click',()=>{if($('generate').disabled)return;clearPlan();try{plan=createConflictFollowupPlan(scope,result,proof,{mode:$('mode').value,size:Number($('size').value)});$('plan').textContent='建議再覆核 '+plan.eligible+' 筆 · 本次規劃 '+plan.selected+' 筆 · 篩選外 '+plan.outsideFilter+' 筆 · '+plan.groups.length+' 組（互不重疊）。';$('group').replaceChildren(...plan.groups.map(g=>option(g.number,'第 '+g.number+' 組（'+g.rows.length+' 筆）')));showGroup();note('分組已生成，請預覽並逐份下載。')}catch(e){note(e.message)}controls()});
 $('group').addEventListener('change',()=>{showGroup();note('已切換預覽分組；尚未下載。')});
 $('download').addEventListener('click',async()=>{if($('download').disabled)return;const token=epoch,number=Number($('group').value);busy=true;controls();try{const data=await createConflictHandoff(model,appEnvironment,scope,result,proof,plan,number);if(token!==epoch)return;const url=URL.createObjectURL(new Blob([JSON.stringify(data)+'\n'],{type:'application/json'})),a=el('a','');try{a.href=url;a.download='gese-wdi-review-worklist-'+data.environment+'-'+data.sha256.slice(0,12)+'.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}note('已觸發第 '+number+' 組 '+data.observationIds.length+' 筆 Stage 36 交接下載；未更新覆核決定。')}catch(e){if(token===epoch)note(e.message)}finally{if(token===epoch){busy=false;controls()}}});
 reset();return Object.freeze({setSource});
}
export {createConflictFollowupPanel};

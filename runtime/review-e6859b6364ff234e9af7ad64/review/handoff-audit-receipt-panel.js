import {appEnvironment} from '../config/environment.js';
import {receiptEligibility,createHandoffAuditReceipt,verifyHandoffAuditReceipt,repairEligibility,createMissingHandoff} from './handoff-audit-receipt.js';
function createHandoffAuditReceiptPanel(model,root){
 const $=id=>document.getElementById('handoff-receipt-'+id),el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
 root.innerHTML=`<h3>交接審計收據及缺漏修補</h3>
 <p>只有至少一組配對且沒有無效或不符清單才可下載收據。以相同原件及交接清單次序重演審計，再核驗原收據；只可重新下載缺漏的原分組，不代表已交付或完成覆核。</p>
 <div class="review-controls"><button id="handoff-receipt-export" type="button" class="outline" disabled>下載審計收據 JSON</button><label>審計收據（128 KiB 內）<input id="handoff-receipt-file" type="file" accept=".json,application/json"></label><button id="handoff-receipt-verify" type="button" class="outline" disabled>核驗審計收據</button><button id="handoff-receipt-clear" type="button" class="outline" disabled>清除收據核驗</button></div>
 <p id="handoff-receipt-status" role="status" aria-live="polite"></p>
 <div id="handoff-receipt-work" hidden><p id="handoff-receipt-binding"></p><div id="handoff-receipt-repair" hidden>
 <div class="review-controls"><label>預覽缺漏分組<select id="handoff-receipt-group"></select></label><button id="handoff-receipt-download" type="button" class="outline" disabled>重新下載此組交接 JSON</button></div>
 <p id="handoff-receipt-preview" role="status"></p><div class="scroll"><table aria-label="缺漏分組觀測預覽"><thead><tr><th>經濟體／年份</th><th>指標</th><th>觀測識別碼</th></tr></thead><tbody id="handoff-receipt-rows"></tbody></table></div></div></div>
 <p>下載不會變更覆蓋率。須重新選取原及補發交接清單並執行審計，以新的結果確認覆蓋。</p>`;
 let source=null,file=null,token=null,epoch=0,busy=false,controller=null;
 const args=s=>[model,appEnvironment,s?.scope,s?.result,s?.proof,s?.plan,s?.certificate,s?.audit],eligibility=()=>receiptEligibility(...args(source)),note=t=>$('status').textContent=t;
 function controls(){root.hidden=!source;const e=eligibility(),r=repairEligibility(...args(source),token);$('export').disabled=!e.eligible||busy;$('file').disabled=!e.eligible;$('verify').disabled=!e.eligible||!file||busy;$('clear').disabled=!file&&!token&&!busy;$('work').hidden=!token;$('repair').hidden=!r.eligible;$('group').disabled=!r.eligible||busy;$('download').disabled=!r.eligible||busy||!token?.missingGroups.includes(Number($('group').value))}
 function abort(){controller?.abort();controller=null;epoch++;busy=false}
 function resetToken(){abort();token=null;$('binding').textContent='';$('group').replaceChildren();$('preview').textContent='';$('rows').replaceChildren();controls()}
 function reset(){file=null;$('file').value='';resetToken();note(eligibility().reason)}
 function setSource(scope,result,proof,plan,certificate,audit){const next=audit?{scope,result,proof,plan,certificate,audit}:null;if((!source&&!next)||(source&&next&&Object.keys(next).every(k=>next[k]===source[k])))return;source=next;reset();controls()}
 function start(){abort();controller=new AbortController();busy=true;controls();return {epoch,signal:controller.signal,s:source}}
 function finish(id){if(id===epoch){controller=null;busy=false;controls()}}
 function download(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value)+'\n'],{type:'application/json'})),a=el('a','');try{a.href=url;a.download=name;document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}}
 function showGroup(){abort();const number=Number($('group').value),group=token?.missingGroups.includes(number)?source.plan.groups[number-1]:null;$('preview').textContent=group?'原計劃第 '+number+' 組 · '+group.rows.length+' 筆 · SHA-256 '+token.receipt.groups[number-1].sha256:'沒有缺漏分組。';
  $('rows').replaceChildren(...(group?.rows??[]).map(r=>{const tr=el('tr','');tr.dataset.receiptId=r.row.id;for(const v of [r.row.economyId+' · '+r.row.year,r.row.seriesCode,r.row.id])tr.append(el('td',v));return tr}));controls()}
 $('export').addEventListener('click',async()=>{if($('export').disabled)return;const {epoch:id,signal,s}=start();try{const v=await createHandoffAuditReceipt(...args(s),{signal});if(id!==epoch)return;download(v,'gese-wdi-handoff-audit-receipt-'+v.environment+'-'+v.sha256.slice(0,12)+'.json');note('已觸發收據下載；請保留原件及輸入次序。')}catch(e){if(id===epoch)note(e.message)}finally{finish(id)}});
 $('file').addEventListener('change',()=>{const f=$('file').files[0];$('file').value='';if(!eligibility().eligible||!f)return;resetToken();file=f;controls();note('已選取收據，尚未核驗。')});
 $('clear').addEventListener('click',()=>{reset();$('file').focus()});
 $('verify').addEventListener('click',async()=>{if($('verify').disabled)return;resetToken();const {epoch:id,signal,s}=start(),chosen=file;try{const v=await verifyHandoffAuditReceipt(...args(s),chosen,{signal});if(id!==epoch)return;token=v;$('binding').textContent='收據 SHA-256 '+v.receipt.sha256+' · 配對 '+v.receipt.matched+'/'+v.receipt.expectedGroups+' 組 · 缺漏 '+v.receipt.missing+' 組／'+v.receipt.missingRecords+' 筆';$('group').replaceChildren(...v.missingGroups.map(n=>{const e=el('option','第 '+n+' 組（'+v.receipt.groups[n-1].records+' 筆）');e.value=String(n);return e}));showGroup();note(v.missingGroups.length?'收據與原件重演完全一致；請預覽缺漏分組。':'收據與原件重演完全一致；本次選取沒有缺漏。')}catch(e){if(id===epoch)note(e.message)}finally{finish(id)}});
 $('group').addEventListener('change',()=>{showGroup();note('已切換預覽；尚未重新下載。')});
 $('download').addEventListener('click',async()=>{if($('download').disabled)return;const {epoch:id,signal,s}=start(),prior=token,number=Number($('group').value);try{const v=await createMissingHandoff(...args(s),prior,number,{signal});if(id!==epoch)return;download(v,'gese-wdi-review-worklist-'+v.environment+'-'+v.sha256.slice(0,12)+'.json');note('已觸發原第 '+number+' 組 '+v.observationIds.length+' 筆交接下載；審計結果未更新。')}catch(e){if(id===epoch)note(e.message)}finally{finish(id)}});
 reset();return Object.freeze({setSource});
}
export {createHandoffAuditReceiptPanel};

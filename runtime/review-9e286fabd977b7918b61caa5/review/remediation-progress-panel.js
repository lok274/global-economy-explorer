import {appEnvironment} from '../config/environment.js';
import {receiptEligibility} from './handoff-audit-receipt.js';
import {createRemediationProgress,verifyRemediationProgress} from './remediation-progress.js';
function createRemediationProgressPanel(model,root){
 const $=id=>document.getElementById('remediation-'+id),el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
 root.innerHTML=`<h3>缺漏修補進度核驗及覆蓋結案</h3>
 <p>保留原交接檔（含重複份數）及補發檔，重演審計，再核驗原收據。次序可不同，只證明所選覆蓋。</p>
 <div class="review-controls"><label>原審計收據（128 KiB 內）<input id="remediation-prior" type="file" accept=".json,application/json"></label><button id="remediation-run" type="button" class="outline" disabled>核驗前後修補進度</button><button id="remediation-clear" type="button" class="outline" disabled>清除進度核驗</button></div>
 <p id="remediation-status" role="status"></p><div id="remediation-result" hidden><p id="remediation-summary" role="status"></p><p id="remediation-binding"></p>
 <div class="scroll"><table aria-label="前後交接覆蓋差異"><thead><tr><th>分組</th><th>筆數</th><th>差異</th></tr></thead><tbody id="remediation-rows"></tbody></table></div>
 <div class="review-controls"><button id="remediation-export" type="button" class="outline" disabled>下載修補進度報告 JSON</button><label>修補進度報告（128 KiB 內）<input id="remediation-report" type="file" accept=".json,application/json"></label><button id="remediation-verify" type="button" class="outline" disabled>重驗進度報告</button></div></div>`;
 let source=null,prior=null,reportFile=null,report=null,busy=false,controller=null,epoch=0;
 const args=()=>[model,appEnvironment,source?.scope,source?.result,source?.proof,source?.plan,source?.certificate,source?.audit],eligible=()=>receiptEligibility(...args()).eligible,note=t=>$('status').textContent=t;
 function controls(){const e=eligible();root.hidden=!e;$('prior').disabled=!e;$('run').disabled=!e||!prior||busy;$('clear').disabled=!prior&&!report&&!busy;$('result').hidden=!report;$('export').disabled=!report||busy||!e;$('report').disabled=!report||busy;$('verify').disabled=!report||!reportFile||busy||!e}
 function abort(){controller?.abort();controller=null;epoch++;busy=false}
 function resetReport(){abort();report=null;reportFile=null;$('report').value='';$('summary').textContent='';$('binding').textContent='';$('rows').replaceChildren();controls()}
 function reset(){prior=null;$('prior').value='';resetReport();note('尚未選取原收據。')}
 function setSource(scope,result,proof,plan,certificate,audit){const next=audit?{scope,result,proof,plan,certificate,audit}:null;if((!source&&!next)||(source&&next&&Object.keys(next).every(k=>next[k]===source[k])))return;source=next;reset()}
 function start(){abort();controller=new AbortController();busy=true;controls();return {id:epoch,signal:controller.signal}}
 function finish(id){if(id===epoch){controller=null;busy=false;controls()}}
 function render(){const r=report;$('summary').textContent='分組 '+r.beforeGroups+' → '+r.afterGroups+'/'+r.expectedGroups+'；觀測 '+r.beforeRecords+' → '+r.afterRecords+'/'+r.expectedRecords+'；新增 '+r.addedGroups+' 組／'+r.addedRecords+' 筆；剩餘 '+r.missingGroups+' 組／'+r.missingRecords+' 筆。'+(r.complete?'選取覆蓋完整配對（非完成覆核）。':'仍有缺漏。');$('binding').textContent='前收據 '+r.beforeReceiptSha256+' · 後收據 '+r.afterReceiptSha256+' · 報告 '+r.sha256;
 $('rows').replaceChildren(...r.groups.map(g=>{const tr=el('tr','');tr.dataset.remediationStatus=g.status;for(const v of ['#'+g.number,g.records,{retained:'保留',added:'新增配對',missing:'缺漏'}[g.status]])tr.append(el('td',v));return tr}));controls()}
 $('prior').addEventListener('change',()=>{const f=$('prior').files[0];$('prior').value='';if(!f||!eligible())return;resetReport();prior=f;controls();note('已選取原收據，尚未核驗。')});
 $('clear').addEventListener('click',()=>{reset();$('prior').focus()});
 $('run').addEventListener('click',async()=>{if($('run').disabled)return;resetReport();const {id,signal}=start();try{const v=await createRemediationProgress(...args(),prior,{signal});if(id!==epoch)return;report=v;render();note('前後原件核驗一致；可下載進度報告。')}catch(e){if(id===epoch)note(e.message)}finally{finish(id)}});
 $('export').addEventListener('click',()=>{if($('export').disabled)return;const v=report,url=URL.createObjectURL(new Blob([JSON.stringify(v)+'\n'],{type:'application/json'})),a=el('a','');try{a.href=url;a.download='gese-wdi-remediation-progress-'+v.environment+'-'+v.sha256.slice(0,12)+'.json';document.body.append(a);a.click();note('已觸發進度報告下載。')}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}});
 $('report').addEventListener('change',()=>{const f=$('report').files[0];$('report').value='';if(!f||!report)return;abort();reportFile=f;controls();note('已選取進度報告，尚未重驗。')});
 $('verify').addEventListener('click',async()=>{if($('verify').disabled)return;const {id,signal}=start();try{await verifyRemediationProgress(...args(),prior,reportFile,{signal});if(id!==epoch)return;note('進度報告與前後原件重演完全一致。')}catch(e){if(id===epoch)note(e.message)}finally{finish(id)}});
 reset();return Object.freeze({setSource});
}
export {createRemediationProgressPanel};

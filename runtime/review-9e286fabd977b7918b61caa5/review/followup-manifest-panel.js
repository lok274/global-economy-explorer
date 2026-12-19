import {appEnvironment} from '../config/environment.js';
import {createFollowupManifest,verifyFollowupManifest,checkHandoffSelection,auditFollowupHandoffs,MAX_FILES} from './followup-manifest.js';
import {createHandoffAuditReceiptPanel} from "./handoff-audit-receipt-panel.js";
import {createRemediationProgressPanel} from "./remediation-progress-panel.js";
function createFollowupManifestPanel(model,root){
 const $=id=>document.getElementById('handoff-audit-'+id),el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
 root.innerHTML=`<h3>再覆核計劃憑證及交接覆蓋審計</h3>
 <p>下載本次計劃憑證（不含原始數值或聲稱）。日後以原件、同一類別及每組上限重新生成分組，再核驗該憑證。只核對完全相同的 Stage 36 分組檔案，不代表已指派或完成覆核。</p>
 <div class="review-controls"><button id="handoff-audit-export" type="button" class="outline" disabled>下載計劃憑證 JSON</button><label>計劃憑證（128 KiB 內）<input id="handoff-audit-manifest" type="file" accept=".json,application/json"></label><button id="handoff-audit-verify" type="button" class="outline" disabled>核驗計劃憑證</button><button id="handoff-audit-clear" type="button" class="outline" disabled>清除審計</button></div>
 <p id="handoff-audit-status" role="status" aria-live="polite"></p>
 <div id="handoff-audit-work" hidden><p id="handoff-audit-binding"></p>
 <div class="review-controls"><label>選取 1–80 份 Stage 36 交接檔（每份 16 KiB）<input id="handoff-audit-files" type="file" multiple accept=".json,application/json"></label><button id="handoff-audit-run" type="button" class="solid" disabled>執行覆蓋審計</button><button id="handoff-audit-clear-files" type="button" class="outline" disabled>清除交接選取</button></div>
 <p id="handoff-audit-selected" role="status"></p><div id="handoff-audit-result" hidden><p id="handoff-audit-summary" role="status" aria-live="polite"></p>
 <div class="scroll"><table aria-label="預期交接分組覆蓋"><thead><tr><th>分組</th><th>筆數</th><th>狀態</th><th>配對輸入</th></tr></thead><tbody id="handoff-audit-groups"></tbody></table></div>
 <div class="scroll"><table aria-label="所選交接檔核對"><thead><tr><th>輸入次序</th><th>狀態</th><th>分組</th><th>筆數</th><th>重複來源</th></tr></thead><tbody id="handoff-audit-inputs"></tbody></table></div><section id="handoff-receipt-panel" hidden></section><section id="remediation-panel" hidden></section></div></div>`;
 const receiptPanel=createHandoffAuditReceiptPanel(model,document.getElementById('handoff-receipt-panel'));
 const progressPanel=createRemediationProgressPanel(model,document.getElementById('remediation-panel'));
 const labels={matched:'配對',missing:'缺漏',unexpected:'不符分組',invalid:'無效',duplicate:'重複'};
 let source=null,chosen=null,certificate=null,files=Object.freeze([]),audit=null,busy=false,epoch=0,controller=null;
 const note=t=>$('status').textContent=t,valid=()=>Boolean(source?.plan?.groups.length);
 function controls(){root.hidden=!valid();$('export').disabled=!valid()||busy;$('manifest').disabled=!valid();$('verify').disabled=!valid()||!chosen||busy;$('clear').disabled=!chosen&&!certificate&&!busy;$('work').hidden=!certificate;$('run').disabled=!certificate||!files.length||busy;$('clear-files').disabled=!files.length;$('selected').textContent='已選取 '+files.length+' / '+MAX_FILES+' 份；執行審計前不讀取。';$('result').hidden=!audit;receiptPanel.setSource(source?.scope,source?.result,source?.proof,source?.plan,certificate,audit);progressPanel.setSource(source?.scope,source?.result,source?.proof,source?.plan,certificate,audit)}
 function abort(){controller?.abort();controller=null;epoch++;busy=false}
 function resetAudit(){abort();audit=null;$('summary').textContent='';$('groups').replaceChildren();$('inputs').replaceChildren();controls()}
 function resetProof(){certificate=null;files=Object.freeze([]);$('binding').textContent='';$('files').value='';resetAudit()}
 function reset(){chosen=null;$('manifest').value='';resetProof();note('尚未核驗計劃憑證；請先下載或選取原計劃憑證。')}
 function setSource(scope,result,proof,plan,enabled){const next=enabled&&plan?.groups.length?{scope,result,proof,plan}:null;if((!source&&!next)||(source&&next&&source.scope===scope&&source.result===result&&source.proof===proof&&source.plan===plan))return;source=next;reset();controls()}
 const args=s=>[model,appEnvironment,s.scope,s.result,s.proof,s.plan];
 function tr(values){const row=el('tr','');values.forEach(x=>row.append(el('td',String(x??'—'))));return row}
 function render(){const a=audit;$('summary').textContent=(a.complete?'選取交接完整配對':'選取交接未完整配對')+' · 分組 '+a.matched+'/'+a.expectedGroups+' · 觀測 '+a.matchedRecords+'/'+a.expectedRecords+' · 缺漏分組 '+a.missing+' · 缺漏觀測 '+a.missingRecords+' · 不符分組 '+a.unexpected+' · 無效 '+a.invalid+' · 重複 '+a.duplicates+'；非完成覆核或身份認證。';$('groups').replaceChildren(...a.groups.map(g=>{const row=tr(['#'+g.number,g.records,labels[g.status],g.slot===null?null:'#'+g.slot]);row.dataset.handoffGroup=g.status;return row}));$('inputs').replaceChildren(...a.inputs.map(i=>{const row=tr(['#'+i.slot,labels[i.status],i.group===null?null:'#'+i.group,i.records,i.duplicateOf===null?null:'#'+i.duplicateOf]);row.dataset.handoffInput=i.status;return row}));controls()}
 function start(){abort();controller=new AbortController();busy=true;controls();return {token:epoch,signal:controller.signal,s:source}}
 function finish(token){if(token===epoch){controller=null;busy=false;controls()}}
 $('export').addEventListener('click',async()=>{if($('export').disabled)return;const {token,signal,s}=start();try{const m=await createFollowupManifest(...args(s),{signal});if(token!==epoch)return;const url=URL.createObjectURL(new Blob([JSON.stringify(m)+'\n'],{type:'application/json'})),a=el('a','');try{a.href=url;a.download='gese-wdi-followup-manifest-'+m.environment+'-'+m.sha256.slice(0,12)+'.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}note('已觸發計劃憑證下載；請保留所有原件。')}catch(e){if(token===epoch)note(e.message)}finally{finish(token)}});
 $('manifest').addEventListener('change',()=>{const f=$('manifest').files[0];$('manifest').value='';if(!valid()||!f)return;resetProof();chosen=f;controls();note('已選取計劃憑證，尚未核驗。')});
 $('clear').addEventListener('click',()=>{reset();$('manifest').focus()});
 $('verify').addEventListener('click',async()=>{if($('verify').disabled)return;resetProof();const {token,signal,s}=start(),file=chosen;try{const next=await verifyFollowupManifest(...args(s),file,{signal});if(token!==epoch)return;certificate=next;$('binding').textContent='計劃 SHA-256 '+next.manifest.sha256+' · '+next.manifest.groups.length+' 組 / '+next.manifest.selected+' 筆';note('計劃憑證與原件重演完全一致；請選取實際交接清單。')}catch(e){if(token===epoch)note(e.message)}finally{finish(token)}});
 $('files').addEventListener('change',()=>{const next=Array.from($('files').files);$('files').value='';if(!certificate||!next.length)return;try{const checked=checkHandoffSelection(next);resetAudit();files=checked;controls();note('選取已更新，請執行審計。')}catch(e){note(e.message)}});
 $('clear-files').addEventListener('click',()=>{files=Object.freeze([]);resetAudit();note('已清除交接選取；憑證核驗保留。');$('files').focus()});
 $('run').addEventListener('click',async()=>{if($('run').disabled)return;resetAudit();const {token,signal,s}=start(),prior=certificate,selected=files;try{const next=await auditFollowupHandoffs(...args(s),prior,selected,{signal});if(token!==epoch)return;audit=next;render();note('已完成所選交接覆蓋審計。')}catch(e){if(token===epoch)note(e.message)}finally{finish(token)}});
 reset();return Object.freeze({setSource});
}
export {createFollowupManifestPanel};

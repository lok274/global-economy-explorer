import { appEnvironment } from "../config/environment.js";
import { snapshotEligibility,createCollectionSnapshot,readCollectionSnapshot } from "./collection-snapshot.js";
function createCollectionSnapshotPanel(model,root,onRestore){
  const $=id=>document.getElementById(id),el=(tag,t)=>{const node=document.createElement(tag);node.textContent=t;return node};
  root.innerHTML=`
  <h3>交接清單集合快照</h3>
  <p>保存已驗證的 2–80 份交接清單及次序。快照不是覆核封包，不含個人資料、覆核決定或發布授權；匯入會重新核對內容。</p>
  <div class="review-controls"><button id="collection-snapshot-export" class="outline" type="button" disabled>下載集合快照 JSON</button><label>檢查集合快照（2 MiB 上限）<input id="collection-snapshot-import" type="file" accept=".json,application/json"></label></div>
  <p id="collection-snapshot-feedback" role="status" aria-live="polite"></p>
  <div id="collection-snapshot-preview" hidden>
    <p id="collection-snapshot-summary" role="status" aria-live="polite"></p>
    <p>集合 SHA-256：<span id="collection-snapshot-sha"></span></p>
    <p>確認後只取代目前核對收集；須重新按「執行核對」。不會取代 Stage 36 工作清單或修改任何本機覆核決定。</p>
    <div class="review-controls"><button id="collection-snapshot-apply" type="button" class="outline">確認取代收集</button><button id="collection-snapshot-cancel" type="button" class="outline">取消快照匯入</button></div>
  </div>`;
  let audit=null,candidate=null,epoch=0,busy=false,controller=null;
  const note=t=>{$('collection-snapshot-feedback').textContent=t};
  function exportState(){ $('collection-snapshot-export').disabled=busy||!snapshotEligibility(model,appEnvironment,audit).eligible }
  function invalidate(){
    controller?.abort();controller=null;epoch++;busy=false;candidate=null;
    $('collection-snapshot-preview').hidden=true;$('collection-snapshot-summary').textContent='';$('collection-snapshot-sha').textContent='';exportState();
  }
  function setAudit(next){audit=next;invalidate();$('collection-snapshot-import').value='';note(snapshotEligibility(model,appEnvironment,audit).reason)}
  $('collection-snapshot-export').addEventListener('click',async()=>{
    if(busy||!snapshotEligibility(model,appEnvironment,audit).eligible)return;
    invalidate();const token=epoch,source=audit;busy=true;exportState();
    try{
      const snapshot=await createCollectionSnapshot(model,appEnvironment,source);if(token!==epoch)return;
      const blob=new Blob([JSON.stringify(snapshot)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a','');
      try{a.href=url;a.download='gese-wdi-worklist-collection-'+appEnvironment+'-'+snapshot.sha256.slice(0,12)+'.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
      note('已觸發 '+snapshot.worklists.length+' 份交接清單的集合快照下載。SHA-256 只驗證內容，並非簽署或授權。');
    }catch(e){if(token===epoch)note(e.message)}
    finally{if(token===epoch){busy=false;exportState()}}
  });
  $('collection-snapshot-import').addEventListener('change',async()=>{
    const input=$('collection-snapshot-import'),file=input.files[0];input.value='';if(!file)return;
    invalidate();const token=epoch;controller=new AbortController();const signal=controller.signal;busy=true;exportState();note('正在重新驗證集合及全部成員…');
    try{
      const next=await readCollectionSnapshot(model,appEnvironment,file,{signal});if(token!==epoch)return;
      candidate=next;const r=next.audit;
      $('collection-snapshot-summary').textContent='已驗證 '+r.inputs.length+' 份 · 不同有效 '+r.distinctValid+' · 完全重複 '+r.duplicates+' · 去重列入 '+r.covered+' / '+r.total+' 筆 · 重疊 '+r.overlap+' 筆 · 未列入 '+r.unlisted+' 筆；只供匯入預覽，不代表實際覆核完成。';
      $('collection-snapshot-sha').textContent=next.snapshot.sha256;$('collection-snapshot-preview').hidden=false;
      note('核對完成，請確認或取消；目前收集尚未改變。');$('collection-snapshot-cancel').focus();
    }catch(e){if(token===epoch)note(e.message)}
    finally{if(token===epoch){controller=null;busy=false;exportState()}}
  });
  $('collection-snapshot-cancel').addEventListener('click',()=>{invalidate();note('已取消；目前核對收集保持不變。');$('collection-snapshot-import').focus()});
  $('collection-snapshot-apply').addEventListener('click',()=>{
    if(!candidate)return;const next=candidate;invalidate();onRestore(next.files);note('已確認取代為 '+next.files.length+' 份清單；請重新執行核對。');$('audit-run').focus();
  });
  setAudit(null);return Object.freeze({setAudit});
}
export {createCollectionSnapshotPanel};

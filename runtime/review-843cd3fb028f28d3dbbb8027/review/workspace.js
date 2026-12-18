import { appEnvironment, environmentStorageKey } from "../config/environment.js";
// Browser-local review editor only. It never sends a packet or asserts account identity.
import { SOURCE_CHECKS, ROW_CHECKS, QUALITY_POLICY_VERSION, MAX_PACKET_BYTES, defaultChecks, newReviewPacket, inspectReviewPacket, appendReviewEvent, reviewReport } from "../data/quality-review.js";

// Non-production packages support local rehearsal, but cannot import/export official-workflow artifacts.
const reviewArtifactsAllowed=appEnvironment==='production';
const STATUS_LABELS=Object.freeze({pending:'尚未覆核',candidate:'擬核准候選',confirmedMissing:'已記錄來源缺失',needsCorrection:'待修正',rejected:'不建議發布',stale:'來源覆核已變更'});
const DECISION_LABELS=Object.freeze({confirm_source:'確認來源與使用條件',approve_candidate:'擬核准候選（非正式發布）',confirm_missing:'確認來源明示缺失',needs_correction:'待修正／資料不足',reject:'不建議發布'});
const el=(tag,value='',cls)=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;};
const $=id=>document.getElementById(id);
function downloadJSON(value,name){
  const blob=new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function createReviewWorkspace(model,onChanged){
  const storageKey=environmentStorageKey('gese.review.'+QUALITY_POLICY_VERSION+'.'+model.key.manifestSha256);
  let packet=null,inspection=null,stored=null,storageAvailable=true,invalidStored=false,selected=null;
  const feedback=msg=>{$('review-feedback').textContent=msg};
  try{stored=localStorage.getItem(storageKey);if(stored){if(new TextEncoder().encode(stored).length>MAX_PACKET_BYTES)throw Error('本機封包超過 4 MiB');const parsed=JSON.parse(stored);inspection=inspectReviewPacket(model,parsed);packet=parsed}}
  catch(e){if(stored!==null){invalidStored=true;feedback('本機草稿未能通過版本或契約檢查；未改寫原始內容。請先備份再清除。')}else{storageAvailable=false;feedback('瀏覽器儲存不可用；請在離開前匯出封包。')}}
  function persist(next){
    const validated=inspectReviewPacket(model,next);
    if(storageAvailable){
      let current;try{current=localStorage.getItem(storageKey)}catch(e){storageAvailable=false}
      if(storageAvailable&&current!==stored)throw Error('其他分頁已修改本機草稿；請重新載入後再操作。');
      if(storageAvailable){const bytes=JSON.stringify(next);try{localStorage.setItem(storageKey,bytes);stored=bytes}catch(e){storageAvailable=false}}
    }
    packet=next;inspection=validated;
    refresh();onChanged();
  }
  function renderForm(host,type,q=null){
    host.replaceChildren();
    if(!packet){host.append(el('p','先輸入 GitHub 帳戶名稱並開始本機覆核，才可記錄決定。'));return}
    const targetId=type==='source'?model.source.id:q.observation.id,latest=type==='source'?inspection.sourceEvent:inspection.latest(targetId);
    if(latest){const previous=el('div','','review-prior');previous.append(el('strong','最近本機決定：'+DECISION_LABELS[latest.decision]),el('p',latest.note),el('small',latest.recordedAtUtc+' · 事件 #'+latest.sequence));host.append(previous)}
    if(type==='observation'){
      const messages=q.blockers.join('；');host.append(el('p',messages,'review-hint'));
      if(!inspection.sourceEvent||inspection.sourceEvent.decision!=='confirm_source')host.append(el('p','尚未確認來源：目前只可記錄待修正或不建議發布。','review-warn'));
    }
    const form=el('form','','review-form'),field=el('label','覆核決定'),select=el('select');
    const placeholder=el('option','選擇決定');placeholder.value='';select.append(placeholder);select.required=true;
    const confirm=type==='source'?'confirm_source':q.missing?'confirm_missing':'approve_candidate';
    for(const decision of [confirm,'needs_correction','reject']){
      const opt=el('option',DECISION_LABELS[decision]);opt.value=decision;
      if(type==='observation'&&decision===confirm)opt.disabled=!q.crosschecked||inspection.sourceEvent?.decision!=='confirm_source';
      select.append(opt)
    }
    field.append(select);form.append(field);
    const checklist=el('fieldset','','review-checks');checklist.append(el('legend','逐項核對（確認決定須全部勾選）'));
    const checks=type==='source'?SOURCE_CHECKS:ROW_CHECKS,inputs={};
    for(const [key,label] of checks){const l=el('label'),input=el('input');input.type='checkbox';inputs[key]=input;l.append(input,document.createTextNode(' '+label));checklist.append(l)}
    form.append(checklist);
    const label=el('label','覆核證據／理由'),note=el('textarea');note.rows=3;note.required=true;note.minLength=8;note.maxLength=1200;note.placeholder='只填可公開的來源、口徑或異常理由（至少 8 字元；不要輸入密碼、token、私人資料）';label.append(note);form.append(label);
    const hint=el('p','此決定只儲存在本機，身分未驗證；若匯出並提交公開 GitHub，文字和帳戶名稱將公開。請勿輸入機密。','review-hint'),save=el('button','儲存本機覆核事件','solid');save.type='submit';form.append(hint,save);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      try{
        const values=Object.fromEntries(checks.map(([key])=>[key,inputs[key].checked]));
        const next=appendReviewEvent(model,packet,{targetType:type,targetId,decision:select.value,checks:values,note:note.value});
        persist(next);
        feedback('已新增本機覆核事件 #'+next.events.length+'。'+(!storageAvailable?' 瀏覽器儲存不可用，請立即匯出。':' 未發布。'));
      }catch(e){hint.textContent=e.message;hint.className='review-warn';feedback(e.message)}
    });
    host.append(form)
  }
  function refresh(){
    const counts=inspection?.counts||{pending:model.counts.total,candidate:0,confirmedMissing:0,needsCorrection:0,rejected:0,stale:0,mappingBlocked:0,eligibleForHandoff:0};
    $('review-login').readOnly=Boolean(packet);if(packet)$('review-login').value=packet.reviewerLogin;
    $('review-start').disabled=Boolean(packet)||invalidStored;$('review-export').disabled=!packet||!reviewArtifactsAllowed;$('review-report').disabled=!packet||!reviewArtifactsAllowed;$('review-import').disabled=!reviewArtifactsAllowed;
    $('review-clear').disabled=!packet&&!invalidStored;$('review-backup').hidden=!invalidStored||!reviewArtifactsAllowed;
    $('review-session-state').textContent=packet?'本機草稿 · 身分未驗證 · '+packet.events.length+' 個事件':'尚未開始本機覆核 · 身分未驗證';
    $('review-source-state').textContent=inspection?.sourceEvent?DECISION_LABELS[inspection.sourceEvent.decision]:'尚未確認來源';
    for(const key of ['pending','candidate','confirmedMissing','needsCorrection','rejected','stale','mappingBlocked','eligibleForHandoff'])$('review-count-'+key).textContent=String(counts[key]);
    $('review-global-blockers').textContent=model.counts.mappingMissing+' / '+model.counts.total+' 筆尚無已核准的正式比較映射。擬核准不等於可發布。';
    $('review-storage').textContent=!reviewArtifactsAllowed?'非正式環境本機演練；覆核封包匯入、匯出及備份已停用。':storageAvailable?'本機瀏覽器儲存（只限此批次、此裝置）':'本次工作階段記憶體（離開前必須匯出）';
    renderForm($('review-source-form'),'source');if(selected)renderForm($('review-row-form'),'observation',selected);
    const history=$('review-history');history.replaceChildren();
    if(!packet?.events.length)history.append(el('li','未有本機覆核事件。'));
    else for(const e of packet.events.slice().reverse().slice(0,10)){
      const li=el('li'),o=e.targetType==='observation'?model.quality(e.targetId)?.observation:null;
      li.append(el('strong','#'+e.sequence+' · '+(o?o.economyId+' / '+o.seriesCode+' / '+o.year:'來源')+' · '+DECISION_LABELS[e.decision]),el('div',e.note),el('small',e.recordedAtUtc));history.append(li)
    }
    $('review-history-count').textContent=packet?.events.length?'最近 '+Math.min(10,packet.events.length)+' 個事件（完整歷史請匯出 JSON）':'完整覆核事件會保留在封包';
  }
  $('review-start').addEventListener('click',()=>{
    try{persist(newReviewPacket(model,$('review-login').value.trim()));feedback('已開始本機覆核草稿。請先確認來源與使用條件。')}catch(e){feedback(e.message)}
  });
  $('review-export').addEventListener('click',()=>{if(!reviewArtifactsAllowed){feedback('非正式環境不可匯出覆核封包。');return;}try{inspectReviewPacket(model,packet);downloadJSON(packet,model.key.batchId+'_review_'+packet.reviewerLogin+'.json');feedback('已觸發未驗證覆核封包下載；未提交 GitHub。')}catch(e){feedback(e.message)}});
  $('review-report').addEventListener('click',()=>{if(!reviewArtifactsAllowed){feedback('非正式環境不可匯出覆核報告。');return;}try{downloadJSON(reviewReport(model,packet),model.key.batchId+'_review-report.json');feedback('已觸發本機覆核品質報告下載。')}catch(e){feedback(e.message)}});
  $('review-backup').addEventListener('click',()=>{if(!reviewArtifactsAllowed){feedback('非正式環境不可匯出覆核備份。');return;}if(invalidStored)downloadJSON({unverifiedBackup:stored},model.key.batchId+'_invalid-local-backup.json')});
  $('review-clear').addEventListener('click',()=>{
    if(!$('review-clear-confirm').checked){feedback('請先匯出備份，勾選清除確認，再停止此本機工作階段。');return}
    try{
      if(storageAvailable){if(localStorage.getItem(storageKey)!==stored)throw Error('其他分頁已更新；請先重新載入');localStorage.removeItem(storageKey)}
      packet=null;inspection=null;stored=null;invalidStored=false;$('review-login').value='';$('review-clear-confirm').checked=false;refresh();onChanged();feedback('已清除本機草稿；未修改 GitHub 或任何正式資料。')
    }catch(e){feedback(e.message)}
  });
  $('review-import').addEventListener('change',async()=>{
    const input=$('review-import');if(!reviewArtifactsAllowed){input.value='';feedback('非正式環境不可匯入覆核封包。');return;}const file=input.files?.[0];if(!file)return;
    try{
      if(file.size>MAX_PACKET_BYTES)throw Error('封包超過 4 MiB');
      const imported=JSON.parse(await file.text());inspectReviewPacket(model,imported);
      if(invalidStored)throw Error('先備份並清除無效本機草稿，才可匯入');
      // Never silently replace divergent work, different reviewer or later history.
      if(packet&&(packet.reviewerLogin!==imported.reviewerLogin||packet.createdAtUtc!==imported.createdAtUtc||packet.events.length>imported.events.length||packet.events.some((e,i)=>JSON.stringify(e)!==JSON.stringify(imported.events[i]))))throw Error('匯入與現有草稿歷史衝突。請先匯出備份並明確清除本機草稿。');
      persist(imported);feedback('已載入本機覆核封包；GitHub 身分仍未驗證。')
    }catch(e){feedback(e.message)}finally{input.value=''}
  });
  refresh();
  return Object.freeze({status:id=>inspection?.status(id)||'pending',statusLabel:id=>STATUS_LABELS[inspection?.status(id)||'pending'],openRow:id=>{selected=model.quality(id);renderForm($('review-row-form'),'observation',selected)},closeRow:()=>{selected=null;$('review-row-form').replaceChildren()}});
}
export { createReviewWorkspace, STATUS_LABELS, reviewArtifactsAllowed };

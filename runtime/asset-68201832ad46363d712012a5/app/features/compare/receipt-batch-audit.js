import { validateBatchSizes,previewReceiptBatch,auditReceiptBatch } from "../../services/receipt-batch-audit.js";

const button='px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold hover:bg-[var(--secondary)] disabled:opacity-50 disabled:cursor-not-allowed';
const labels={ready:'完整性通過，待重算',reference_changed:'來源版本不同，待確認',invalid:'收據無效（未重算）',foreign_environment:'環境不同（未驗證、未重算）',duplicate:'完全重複（不重複計算）',match:'目前比較表、逐列及版本一致',projection_match_reference_changed:'目前比較表一致，版本不同',different:'結果指紋不同',unverified:'未能完成重新計算'};
const kinds={reported_comparison:'已公布統計比較',diagnostic:'正式資料／缺口診斷',estimate_diagnostic:'機構估計診斷',forecast_diagnostic:'預測診斷',illustrative:'教學示範（非正式）'};

function renderReceiptBatchAudit(){
  return `<details id="receipt-batch-audit" class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
    <summary class="cursor-pointer font-semibold text-sm">研究收據批量核對</summary>
    <p class="text-xs text-[var(--muted-foreground)]">一次選取 2 至 8 份 Stage 31 收據（每份最多 16 KiB，合計最多 128 KiB），先預覽，再明確重算。無效、跨環境及完全重複的收據分開統計。核對不改動目前比較、工作區或正式資料；不是歷史還原或獨立研究覆核。</p>
    <div class="space-y-2 text-xs">
      <label for="receipt-batch-files" class="block font-semibold">選取研究收據 JSON 檔案</label>
      <input type="file" id="receipt-batch-files" accept=".json,application/json" multiple class="block max-w-full text-xs">
      <p id="receipt-batch-status" role="status" aria-live="polite" class="break-words">尚未選取收據。</p>
      <ol id="receipt-batch-preview" class="space-y-2"></ol>
      <label id="receipt-batch-warning" hidden><input type="checkbox" id="receipt-batch-accept" disabled> 我確認以目前版本核對所有版本不同的有效收據；不代表還原歷史結果。</label>
      <button type="button" id="receipt-batch-run" class="${button}" disabled>重新計算全部有效收據</button>
      <p id="receipt-batch-result" role="status" aria-live="polite" class="whitespace-pre-line break-words"></p>
      <ol id="receipt-batch-results" class="space-y-2"></ol>
      <label for="receipt-batch-output" class="block font-semibold">本機核對報告 JSON（不含檔名或原始數值）</label>
      <textarea id="receipt-batch-output" readonly rows="3" class="w-full min-w-0 rounded border border-[var(--border)] bg-[var(--card)] p-2" placeholder="完成核對後產生報告"></textarea>
      <button type="button" id="receipt-batch-download" class="${button}" disabled>下載批量核對報告</button>
    </div>
  </details>`;
}
function bindReceiptBatchAudit(){
  const root=document.getElementById('receipt-batch-audit');if(!root)return;
  const $=id=>document.getElementById('receipt-batch-'+id);
  const file=$('files'),status=$('status'),preview=$('preview'),warning=$('warning'),accept=$('accept'),run=$('run'),result=$('result'),results=$('results'),out=$('output'),download=$('download');
  let selected=null,model=null,generated='',seq=0,busy=false;
  function reset(){selected=null;model=null;generated='';busy=false;file.disabled=false;preview.replaceChildren();results.replaceChildren();result.textContent='';out.value='';warning.hidden=true;accept.checked=false;accept.disabled=true;run.disabled=true;download.disabled=true;}
  function enable(){run.disabled=busy||!model||!model.eligible||model.requiresAcknowledgement&&!accept.checked;}
  function show(container,entries){
    container.replaceChildren(...entries.map(r=>{
      const li=document.createElement('li');li.className='rounded border border-[var(--border)] p-2 whitespace-pre-line break-words';
      const query=r.query?('\n'+r.query.ids.join(' / ')+' · '+r.query.indicator+' · '+r.query.dataMode+' · '+r.query.yearMode+(r.query.yearMode==='manual'?' '+r.query.manualYear:'')+'\n來源範圍：'+r.sourceReference.scope+' · 聲稱 '+kinds[r.claimedKind]+'、'+r.claimedValidCount+' 筆可用數值'):'';
      const differences=r.verification?('\n目前：'+kinds[r.verification.currentKind]+'、'+r.verification.currentValidCount+' 筆可用數值；整表 '+(r.verification.tableMatches?'一致':'不同')+'，摘要 '+(r.verification.summaryMatches?'一致':'不同')+'，不同列：'+(r.verification.differingRows.join('、')||'無')):'';
      li.textContent='收據 '+r.position+'：'+labels[r.status]+(r.duplicateOf?'（同收據 '+r.duplicateOf+'）':'')+query+differences;return li;
    }));
  }
  file.addEventListener('change',async()=>{
    const token=++seq;reset();
    const files=Array.from(file.files||[]);
    if(!files.length){status.textContent='尚未選取收據。';return;}
    status.textContent='正在核對格式及完整性…';
    try{
      validateBatchSizes(files.map(f=>f.size));
      const inputs=[];
      for(const f of files){
        const buffer=await f.arrayBuffer();
        if(token!==seq||!root.isConnected)return;
        if(buffer.byteLength!==f.size)throw Error('收據檔案大小不一致，請重新選取。');
        inputs.push(new Uint8Array(buffer));
      }
      const p=await previewReceiptBatch(inputs);
      if(token!==seq||!root.isConnected)return;
      selected=inputs;model=p;show(preview,p.entries);
      warning.hidden=!p.requiresAcknowledgement;accept.disabled=!p.requiresAcknowledgement;
      status.textContent='已預覽 '+p.entries.length+' 份收據；'+p.eligible+' 份有效且不重複，尚未重新計算。';
      enable();
    }catch(e){if(token===seq&&root.isConnected)status.textContent=e.message;}
  });
  accept.addEventListener('change',enable);
  run.addEventListener('click',async()=>{
    if(!selected||run.disabled||busy)return;
    const token=seq;busy=true;file.disabled=true;accept.disabled=true;download.disabled=true;generated='';out.value='';results.replaceChildren();enable();
    result.textContent='正在逐份重新計算…';
    try{
      const report=await auditReceiptBatch(selected,{acceptVersionDifference:accept.checked});
      if(token!==seq||!root.isConnected)return;
      show(results,report.entries);
      const s=report.summary;
      result.textContent='完成 '+s.recalculationAttempted+' 份重算嘗試（共 '+s.selected+' 份）。\n版本及結果一致：'+s.match+'；結果一致但版本不同：'+s.projection_match_reference_changed+'；結果不同：'+s.different+'；未能重算：'+s.unverified+'。\n無效：'+s.invalid+'；跨環境：'+s.foreign_environment+'；重複：'+s.duplicate+'。\n核對一致不代表資料真確性、正式研究覆核或發件者身分驗證。';
      generated=JSON.stringify(report,null,2)+'\n';out.value=generated;download.disabled=false;
    }catch(e){if(token===seq&&root.isConnected)result.textContent=e.message;}
    finally{if(token===seq&&root.isConnected){busy=false;file.disabled=false;accept.disabled=!model.requiresAcknowledgement;enable();}}
  });
  download.addEventListener('click',()=>{
    if(!generated||download.disabled)return;
    try{const url=URL.createObjectURL(new Blob([generated],{type:'application/json'})),a=document.createElement('a');try{a.href=url;a.download='gese-comparison-batch-audit-v1.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}}
    catch{status.textContent='無法下載；可手動複製 JSON 報告。';}
  });
}
export {renderReceiptBatchAudit,bindReceiptBatchAudit};

import { state } from "../../core/state.js";
import { comparisonQuery } from "../../services/research-link.js";
import { comparisonYearEditPending } from "./workspace.js";
import { normalizeSavedComparison } from "../../services/saved-comparison.js";
import { MAX_RECEIPT_BYTES, createComparisonReceipt, parseComparisonReceiptBytes, verifyComparisonReceipt } from "../../services/comparison-receipt.js";

const button='px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold hover:bg-[var(--secondary)] disabled:opacity-50 disabled:cursor-not-allowed';
function renderComparisonReceipt(){
  return `<details id="comparison-receipt" class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
    <summary class="cursor-pointer font-semibold text-sm">研究結果指紋與重現核對</summary>
    <p class="text-xs text-[var(--muted-foreground)]">產生目前比較表的 SHA-256 指紋收據，核對對象、數值、引證及診斷欄位是否一致；不含原始數值、趨勢圖序列或私人筆記。指紋不是簽署的證據，不代表來源身分已獲驗證。</p>
    <button type="button" id="comparison-receipt-generate" class="${button}">產生結果指紋收據</button>
    <div class="space-y-1 text-xs">
      <label for="comparison-receipt-output" class="block font-semibold">指紋收據 JSON</label>
      <textarea id="comparison-receipt-output" readonly rows="3" class="w-full min-w-0 rounded border border-[var(--border)] bg-[var(--card)] p-2" placeholder="先產生結果指紋收據"></textarea>
      <button type="button" id="comparison-receipt-download" class="${button}" disabled>下載收據 JSON</button>
      <p id="comparison-receipt-export-status" role="status" aria-live="polite" class="break-words"></p>
    </div>
    <div class="border-t border-[var(--border)] pt-3 space-y-2 text-xs">
      <label for="comparison-receipt-file" class="block font-semibold">選取原始收據檔案（最多 16 KiB）</label>
      <input type="file" id="comparison-receipt-file" accept=".json,application/json" class="block max-w-full text-xs">
      <p id="comparison-receipt-preview" role="status" aria-live="polite" class="whitespace-pre-line break-words">先核對收據完整性；尚未重算比較。</p>
      <label id="comparison-receipt-version-warning" hidden><input type="checkbox" id="comparison-receipt-accept-version" disabled> 來源版本不同，我確認只核對目前版本的結果，不代表還原歷史結果。</label>
      <button type="button" id="comparison-receipt-verify" class="${button}" disabled>重新計算並核對指紋</button>
      <p id="comparison-receipt-result" role="status" aria-live="polite" class="whitespace-pre-line break-words"></p>
    </div>
  </details>`;
}
function bindComparisonReceipt(){
  const root=document.getElementById('comparison-receipt');if(!root)return;
  const $=id=>document.getElementById('comparison-receipt-'+id);
  const generate=$('generate'),download=$('download'),out=$('output'),file=$('file'),preview=$('preview'),warning=$('version-warning'),accept=$('accept-version'),verify=$('verify'),result=$('result');
  let generated='',pending=null,seq=0,busy=false;
  const exportStatus=message=>{$('export-status').textContent=message};
  const reset=()=>{pending=null;busy=false;verify.disabled=true;accept.checked=false;accept.disabled=true;warning.hidden=true;result.textContent=''};
  const updateVerify=()=>{verify.disabled=busy||!pending||pending.differences.length>0&&!accept.checked};
  const kinds={reported_comparison:'同口徑已公布統計比較',diagnostic:'正式資料／缺口診斷',estimate_diagnostic:'機構估計診斷',forecast_diagnostic:'預測診斷',illustrative:'教學示範（非正式）'};
  const refs={scope:'發布範圍',engine:'比較引擎',release:'正式發布版本',snapshotSha256:'正式快照'};
  generate.addEventListener('click',async()=>{
    if(generate.disabled)return;generate.disabled=true;generated='';out.value='';download.disabled=true;
    try{
      if(comparisonYearEditPending())throw Error('請先套用指定年份，再產生收據。');
      const text=await createComparisonReceipt(comparisonQuery(state));
      if(!root.isConnected)return;
      generated=text;out.value=text;download.disabled=false;exportStatus('已產生指紋收據。只含公開查詢、版本、摘要及指紋，不是原始資料匯出。');
    }catch(e){if(root.isConnected)exportStatus(e.message)}finally{generate.disabled=false}
  });
  download.addEventListener('click',()=>{
    if(!generated||download.disabled)return;
    try{const url=URL.createObjectURL(new Blob([generated],{type:'application/json'})),a=document.createElement('a');try{a.href=url;a.download='gese-comparison-receipt-v1.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}exportStatus('已準備本機下載。')}
    catch(e){exportStatus('無法下載收據，可手動複製 JSON。')}
  });
  file.addEventListener('change',async()=>{
    const token=++seq;reset();const f=file.files?.[0];
    if(!f){preview.textContent='尚未選取收據。';return}
    preview.textContent='正在核對收據完整性…';
    try{
      if(f.size>MAX_RECEIPT_BYTES)throw Error('收據超出 16 KiB。');
      const {text,parsed:p}=await parseComparisonReceiptBytes(new Uint8Array(await f.arrayBuffer()));
      if(token!==seq||!root.isConnected)return;
      const {descriptor:d,body}=p;
      const label=normalizeSavedComparison({id:'research_receipt',...d.query}).label;
      preview.textContent='收據完整性通過（非資料或發件者認證）。\n查詢：'+label+'\n收據聲稱：'+kinds[body.result.exportKind]+'；'+body.result.validCount+' / '+d.query.ids.length+' 可用數值。\n來源範圍：'+d.reference.scope+' · 引擎 '+d.reference.engine+'\n比較表 SHA-256：'+body.result.tableSha256+'\n'+(d.differences.length?'來源版本不同：'+d.differences.map(k=>refs[k]).join('、')+'；目前 '+d.current.scope+'。':'版本參考一致。')+'\n尚未重算；不會套用查詢或寫入本機工作區。';
      pending={text,differences:d.differences};
      if(d.differences.length){warning.hidden=false;accept.disabled=false}updateVerify();
    }catch(e){if(token===seq&&root.isConnected)preview.textContent=e.message}
  });
  accept.addEventListener('change',updateVerify);
  verify.addEventListener('click',async()=>{
    if(!pending||verify.disabled||busy)return;
    const token=seq,chosen=pending;busy=true;accept.disabled=true;updateVerify();result.textContent='正在從目前資料重新計算…';
    try{
      const r=await verifyComparisonReceipt(chosen.text,{acceptVersionDifference:accept.checked});
      if(token!==seq||!root.isConnected)return;
      const message=r.status==='match'?'比較表及逐列指紋一致；版本參考一致。':r.status==='projection_match_reference_changed'?'目前比較表及逐列指紋一致，但版本參考不同；不是歷史結果還原。':'指紋不同，不可宣稱已重現收據結果。';
      result.textContent=message+'\n目前結果：'+kinds[r.currentKind]+'；'+r.currentValidCount+' 筆可用數值。\n目前比較表 SHA-256：'+r.currentTableSha256+'\n'+(r.differingRows.length?'不同的逐列指紋：'+r.differingRows.join('、')+'（共用診斷不同也可能影響各列）。':'逐列指紋均一致。')+'\n摘要：'+(r.summaryMatches?'一致':'不同')+'；整表：'+(r.tableMatches?'一致':'不同')+'。\n核對僅限目前比較表投影，不認證來源或授權。';
    }catch(e){if(token===seq&&root.isConnected)result.textContent=e.message}
    finally{if(token===seq&&root.isConnected){busy=false;accept.disabled=!chosen.differences.length;updateVerify()}}
  });
}
export {renderComparisonReceipt,bindComparisonReceipt};

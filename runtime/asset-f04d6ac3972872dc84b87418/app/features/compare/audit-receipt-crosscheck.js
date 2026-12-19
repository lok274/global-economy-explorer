import {validateCrosscheckSizes,crosscheckAuditReceipts} from "../../services/audit-receipt-crosscheck.js";

const labels={linked:'原收據與可檢查聲稱一致（非重算）',conflict:'同指紋但聲稱矛盾',missing:'未提供相同指紋收據',extra:'未見於報告有效項',duplicate:'重複檔案',invalid:'收據無效',foreign_environment:'環境不同'};
const differences={query:'查詢條件',source_reference:'來源版本',reference_differences:'版本差異',receipt_summary:'原收據摘要',table_claim:'整表指紋一致聲稱'};
const tableLabels={consistent_claims:'整表指紋一致聲稱可相互核對',unavailable:'報告未能重算，無整表指紋聲稱',not_confirmed:'整表指紋聲稱未能核對'};
function renderAuditReceiptCrosscheck(){
  return `<details id="audit-receipt-crosscheck" class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
    <summary class="cursor-pointer font-semibold text-sm">研究收據與核對報告交叉核驗</summary>
    <p class="text-xs text-[var(--muted-foreground)]">選取一份 Stage 32 報告（最多 64 KiB）及 1 至 8 份 Stage 31 原始收據（每份最多 16 KiB）。核對原始收據與報告的完整指紋、查詢、版本、摘要及整表指紋一致聲稱。不能驗證實際重算、逐列結果、來源身分或正式數據。</p>
    <div class="space-y-2 text-xs">
      <label for="audit-cross-report" class="block font-semibold">選取核對報告 JSON</label>
      <input id="audit-cross-report" type="file" accept=".json,application/json" class="block max-w-full text-xs">
      <label for="audit-cross-receipts" class="block font-semibold">選取原始收據 JSON</label>
      <input id="audit-cross-receipts" type="file" accept=".json,application/json" multiple class="block max-w-full text-xs">
      <button type="button" id="audit-cross-clear" class="px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold">清除交叉核驗</button>
      <p id="audit-cross-status" role="status" aria-live="polite" class="whitespace-pre-line break-words">尚未選取報告及收據。</p>
      <ol id="audit-cross-results" class="space-y-2"></ol>
    </div>
  </details>`;
}
function bindAuditReceiptCrosscheck(){
  const root=document.getElementById('audit-receipt-crosscheck');if(!root)return;
  const $=id=>document.getElementById('audit-cross-'+id),report=$('report'),receipts=$('receipts'),status=$('status'),results=$('results');
  let seq=0;
  function show(lines){results.replaceChildren(...lines.map(line=>{const li=document.createElement('li');li.className='rounded border border-[var(--border)] p-2 whitespace-pre-line break-words';li.textContent=line;return li}))}
  async function read(f){let bytes;try{bytes=new Uint8Array(await f.arrayBuffer())}catch{throw Error('無法讀取本機檔案。')}if(bytes.byteLength!==f.size)throw Error('檔案大小不一致。');return bytes;}
  async function refresh(){
    const token=++seq;show([]);
    const rf=report.files?.[0],files=Array.from(receipts.files||[]);
    if(!rf||!files.length){status.textContent='請選取一份報告及 1 至 8 份原始收據。';return}
    status.textContent='正在核對格式、完整性及聲稱…';
    try{
      validateCrosscheckSizes(rf.size,files.map(f=>f.size));
      const data=await Promise.all([read(rf),...files.map(read)]);
      if(token!==seq||!root.isConnected)return;
      const r=await crosscheckAuditReceipts(data[0],data.slice(1));
      if(token!==seq||!root.isConnected)return;
      const s=r.summary;
      status.textContent='完成交叉核驗（並未重算）。\n報告有效項 '+s.reportEligible+'：聲稱一致 '+s.linked+'、矛盾 '+s.conflict+'、缺少原收據 '+s.missing+'；報告排除項 '+s.excludedReportEntries+' 不作配對。\n選取 '+s.selectedReceipts+' 份：額外 '+s.extra+'、重複 '+s.duplicate+'、無效 '+s.invalid+'、環境不同 '+s.foreignEnvironment+'。';
      show(['報告聲稱核對時間：'+r.reportCheckedAt+'；範圍：'+r.reportReference.scope+'。只核對聲稱，並非正式證據。',
        ...r.entries.map(e=>'報告位置 '+e.reportPosition+(e.receiptPosition?' ← 選取收據 '+e.receiptPosition:'')+'：'+labels[e.status]+'\n'+tableLabels[e.tableClaimCheck]+(e.differences.length?'；矛盾：'+e.differences.map(k=>differences[k]).join('、'):'')+'。逐列結果及實際重算未驗證。'),
        ...r.files.filter(e=>!['linked','conflict'].includes(e.status)).map(e=>'選取收據 '+e.position+'：'+labels[e.status]+(e.duplicateOf?'（同選取收據 '+e.duplicateOf+'）':''))]);
    }catch(e){if(token===seq&&root.isConnected)status.textContent=e.message;}
  }
  report.addEventListener('change',refresh);receipts.addEventListener('change',refresh);
  $('clear').addEventListener('click',()=>{++seq;report.value='';receipts.value='';show([]);status.textContent='尚未選取報告及收據。'});
}
export {renderAuditReceiptCrosscheck,bindAuditReceiptCrosscheck};

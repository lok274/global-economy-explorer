import {MAX_AUDIT_REPORT_BYTES,STATUSES,parseAuditReportBytes,compareAuditReports} from "../../services/audit-report-review.js";
const labels={match:'聲稱一致',projection_match_reference_changed:'聲稱結果一致、版本不同',different:'聲稱結果不同',unverified:'未核對',invalid:'無效',foreign_environment:'跨環境',duplicate:'重複'};
const refs={scope:'發布範圍',engine:'比較引擎',release:'發布 ID',snapshotSha256:'資料快照'};
function renderAuditReportReview(){
  return `<details id="audit-report-review" class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
    <summary class="cursor-pointer font-semibold text-sm">批量核對報告檢閱與差異比較</summary>
    <p class="text-xs text-[var(--muted-foreground)]">選取一份或兩份本機 Stage 32 報告（每份最多 64 KiB）。核對格式、SHA-256 與內部一致性，按完全相同的收據指紋配對。報告內容仍屬未認證聲稱；不重算、不套用、不確認來源或研究真確性。</p>
    <div class="space-y-2 text-xs">
      <label for="audit-review-a" class="block font-semibold">報告 A（必要）</label>
      <input id="audit-review-a" type="file" accept=".json,application/json" class="block max-w-full text-xs">
      <label for="audit-review-b" class="block font-semibold">報告 B（選填）</label>
      <input id="audit-review-b" type="file" accept=".json,application/json" class="block max-w-full text-xs">
      <button type="button" id="audit-review-clear" class="px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold">清除報告</button>
      <p id="audit-review-status" role="status" aria-live="polite" class="whitespace-pre-line break-words">尚未選取報告。</p>
      <ol id="audit-review-results" class="space-y-2"></ol>
    </div>
  </details>`;
}
function bindAuditReportReview(){
  const root=document.getElementById('audit-report-review');if(!root)return;
  const $=id=>document.getElementById('audit-review-'+id),a=$('a'),b=$('b'),status=$('status'),results=$('results');
  let seq=0;
  const show=lines=>results.replaceChildren(...lines.map(line=>{const li=document.createElement('li');li.className='rounded border border-[var(--border)] p-2 whitespace-pre-line break-words';li.textContent=line;return li}));
  const summary=(r,name)=>'報告 '+name+'：格式及校驗碼通過（未認證）\n聲稱核對時間：'+r.checkedAt+'\n版本：'+r.currentReference.scope+' · '+r.currentReference.engine+'\n'+STATUSES.map(k=>labels[k]+' '+r.summary[k]).join('；');
  const entry=r=>r.query?r.query.ids.join(' / ')+' · '+r.query.indicator+' · '+r.query.dataMode+' · '+r.query.yearMode+' · '+r.receiptSha256.slice(0,12):'';
  async function read(f){
    if(!f||!Number.isSafeInteger(f.size)||f.size<0||f.size>MAX_AUDIT_REPORT_BYTES)throw Error('每份報告最多 64 KiB。');
    const bytes=new Uint8Array(await f.arrayBuffer());if(bytes.byteLength!==f.size)throw Error('報告大小不一致。');return bytes;
  }
  async function refresh(){
    const token=++seq;show([]);status.textContent='正在檢閱報告…';
    const af=a.files?.[0],bf=b.files?.[0];
    if(!af){status.textContent='請先選取報告 A。';return}
    try{
      const [ab,bb]=await Promise.all([read(af),bf?read(bf):null]);
      if(token!==seq||!root.isConnected)return;
      if(!bb){
        const r=await parseAuditReportBytes(ab);
        if(token!==seq||!root.isConnected)return;
        show([summary(r,'A'),...r.entries.map(x=>'收據 '+x.position+'：'+labels[x.status]+(x.duplicateOf?'（同收據 '+x.duplicateOf+'）':'')+'\n'+entry(x))]);
        status.textContent='報告 A 通過格式及完整性檢查；並未重新核對收據。';return;
      }
      const d=await compareAuditReports(ab,bb);
      if(token!==seq||!root.isConnected)return;
      show([summary(d.a,'A'),summary(d.b,'B'),'兩報告聲稱版本差異：'+(d.referenceDifferences.map(k=>refs[k]).join('、')||'無'),...d.rows.map(r=>{
        const prefix=entry(r.a||r.b)+'\n';
        if(r.category==='only_a')return prefix+'僅見於 A（B 未有同指紋收據）';
        if(r.category==='only_b')return prefix+'僅見於 B（A 未有同指紋收據）';
        if(r.category==='conflicting_claims')return prefix+'相同指紋但聲稱資料矛盾；不比較結果。';
        return prefix+'A：'+labels[r.a.status]+'；B：'+labels[r.b.status]+'\n狀態'+(r.statusChanged?'不同':'相同')+'；聲稱重算整表指紋：'+({same:'相同',different:'不同',unavailable:'未能比較'}[r.fingerprintComparison]);
      })]);
      status.textContent='兩份報告通過格式及完整性檢查；只比較報告聲稱，不重算或驗證原始收據。';
    }catch(e){if(token===seq&&root.isConnected)status.textContent=e.message;}
  }
  a.addEventListener('change',refresh);b.addEventListener('change',refresh);
  $('clear').addEventListener('click',()=>{++seq;a.value='';b.value='';show([]);status.textContent='尚未選取報告。'});
}
export {renderAuditReportReview,bindAuditReportReview};

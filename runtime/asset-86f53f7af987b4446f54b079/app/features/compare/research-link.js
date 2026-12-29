import { state } from "../../core/state.js";
import { setView } from "../../core/router.js";
import { showToast } from "../../components/common.js";
import { comparisonYearEditPending } from "./workspace.js";
import { comparisonQuery, createResearchUrl, isResearchLinkFragment, parseResearchLink, researchNavigationPatch, MAX_RESEARCH_LINK_LENGTH } from "../../services/research-link.js";
import { normalizeSavedComparison } from "../../services/saved-comparison.js";

const button='px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold hover:bg-[var(--secondary)] disabled:opacity-50 disabled:cursor-not-allowed';
function renderResearchLink(){
  return `<details id="research-link" class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
    <summary class="cursor-pointer font-semibold text-sm">分享比較條件與版本追溯</summary>
    <p class="text-xs text-[var(--muted-foreground)]">連結只包含公開的比較條件及版本參考，不包含數據結果、筆記、小測或已儲存組合。收到連結的人可查看所選條件；連結不代表來源已認證或已重現舊統計。</p>
    <button type="button" id="research-link-generate" class="${button}">產生分享網址</button>
    <div class="space-y-1 text-xs">
      <label for="research-link-output" class="block font-semibold">分享網址</label>
      <input id="research-link-output" type="text" readonly class="w-full min-w-0 rounded border border-[var(--border)] bg-[var(--card)] p-2" placeholder="先產生分享網址">
      <button type="button" id="research-link-copy" class="${button}" disabled>複製網址</button>
      <p id="research-link-export-status" role="status" aria-live="polite" class="break-words"></p>
    </div>
    <div class="border-t border-[var(--border)] pt-3 space-y-2 text-xs">
      <label for="research-link-input" class="block font-semibold">貼上研究分享網址或片段</label>
      <input id="research-link-input" type="text" maxlength="${MAX_RESEARCH_LINK_LENGTH}" autocomplete="off" spellcheck="false" class="w-full min-w-0 rounded border border-[var(--border)] bg-[var(--card)] p-2">
      <button type="button" id="research-link-preview" class="${button}">驗證及預覽</button>
      <p id="research-link-status" role="status" aria-live="polite" class="whitespace-pre-line break-words">預覽不會變更現有比較或私人資料。</p>
      <label id="research-link-version-warning" hidden><input id="research-link-accept-version" type="checkbox" disabled> 我明白來源版本不同，使用目前資料重新計算（不是還原歷史結果）。</label>
      <button type="button" id="research-link-apply" class="${button}" disabled>套用比較條件</button>
    </div>
  </details>`;
}
function bindResearchLink(){
  const root=document.getElementById('research-link');if(!root)return;
  const $=id=>document.getElementById('research-link-'+id);
  const generate=$('generate'),output=$('output'),copy=$('copy'),input=$('input'),preview=$('preview'),status=$('status'),warning=$('version-warning'),accept=$('accept-version'),apply=$('apply');
  let pending=null;
  const message=s=>{status.textContent=s};
  const exportMessage=s=>{$('export-status').textContent=s};
  function invalidate(){
    pending=null;apply.disabled=true;accept.checked=false;accept.disabled=true;warning.hidden=true;
  }
  function previewLink(){
    invalidate();
    try{
      const p=parseResearchLink(input.value);
      const label=normalizeSavedComparison({id:'research_link',...p.query}).label;
      const fields={scope:'發布範圍',engine:'比較引擎',release:'正式發布版本',snapshotSha256:'正式快照'};
      message('比較條件：'+label+'\n來源範圍：'+p.reference.scope+' · 引擎 '+p.reference.engine+'\n來源正式發布：'+(p.reference.release||'尚無正式發布')+'\n'+(p.differences.length?'版本不同：'+p.differences.map(k=>fields[k]).join('、')+'。目前範圍：'+p.current.scope+'；須確認使用目前版本。':'版本參考一致；僅核對公開識別碼，不驗證發件者或歷史結果。')+'\n預覽尚未變更比較。');
      pending={plan:p,text:input.value};
      if(p.differences.length){warning.hidden=false;accept.disabled=false}else apply.disabled=false;
    }catch(e){message(e.message)}
  }
  generate.addEventListener('click',()=>{
    try{
      if(comparisonYearEditPending())throw Error('請先套用指定年份，再產生分享網址。');
      output.value=createResearchUrl(window.location.href,comparisonQuery(state));copy.disabled=false;output.focus();output.select();exportMessage('已產生分享網址；可複製或手動選取。');
    }catch(e){output.value='';copy.disabled=true;exportMessage(e.message)}
  });
  copy.addEventListener('click',async()=>{
    if(!output.value)return;
    try{await navigator.clipboard.writeText(output.value);if(root.isConnected)exportMessage('已複製分享網址。')}
    catch{if(root.isConnected){output.focus();output.select();exportMessage('瀏覽器未允許自動複製，請手動複製已選取網址。')}}
  });
  input.addEventListener('input',()=>{invalidate();message('連結已更改，請重新驗證及預覽。')});
  preview.addEventListener('click',previewLink);
  accept.addEventListener('change',()=>{apply.disabled=!pending||pending.plan.differences.length>0&&!accept.checked});
  apply.addEventListener('click',async()=>{
    if(!pending||apply.disabled||pending.text!==input.value)return;
    try{
      if(comparisonYearEditPending())throw Error('請先套用目前未提交的指定年份，再載入連結。');
      const p=pending.plan,patch=researchNavigationPatch(p,{acceptVersionDifference:accept.checked});invalidate();
      // Consume only the exact incoming fragment, not unrelated URL state.
      if(window.location.hash===p.fragment){
        try{const u=new URL(window.location.href);u.hash='';window.history.replaceState(window.history.state,'',u.href)}catch{/* preview remains explicit on a restricted browser */}
      }
      const ok=await setView('compare',patch);
      if(ok){const panel=document.getElementById('research-link');if(panel){panel.open=true;panel.querySelector('summary')?.focus();document.getElementById('research-link-status').textContent=p.differences.length?'已按目前版本重新計算比較；未還原歷史結果。':'已套用比較條件（未修改本機儲存組合）。'}showToast('已套用研究比較條件。')}
      else if(root.isConnected)message('比較未能載入，請重新預覽或重試。');
    }catch(e){if(root.isConnected)message(e.message)}
  });
  // An incoming link may open the Compare route, but never automatically applies settings.
  const hash=window.location?.hash||'';
  if(isResearchLinkFragment(hash)){root.open=true;if(hash.length>MAX_RESEARCH_LINK_LENGTH){message('研究連結過長。');return}input.value=hash;previewLink()}
}
export {renderResearchLink,bindResearchLink};

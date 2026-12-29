import { state } from "../core/state.js";
import { captureWorkspaceImport, commitWorkspaceImport } from "../core/storage.js";
import { render } from "../core/router.js";
import { showToast } from "../components/common.js";
import { isFeatureEnabled } from "../core/configuration.js";
import { appEnvironment } from "../../config/environment.js";
import { WORKSPACE_FIELDS, MAX_BACKUP_BYTES, createWorkspaceBackup, parseWorkspaceBackup, planWorkspaceImport } from "../services/workspace-backup.js";

const button='px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold hover:bg-[var(--secondary)] disabled:opacity-50 disabled:cursor-not-allowed';
function renderWorkspacePortability(){
  return `<details id="workspace-portability" class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
    <summary class="cursor-pointer font-semibold">備份與遷移本機工作區</summary>
    <p class="text-xs text-[var(--muted-foreground)]">在新瀏覽器或新託管網址手動還原同一環境的工作區（目前：${appEnvironment}）。備份是未加密 JSON，不會上傳；請妥善保管，勿提交至 GitHub 或分享私人筆記。</p>
    <fieldset class="space-y-2 text-xs"><legend class="font-semibold">選擇要下載的內容</legend>
      <label class="block"><input type="checkbox" id="workspace-backup-savedComparisons" checked> 已儲存比較組合</label>
      <label class="block"><input type="checkbox" id="workspace-backup-studyNotes"> 個人研究筆記（私人資料）</label>
      <label class="block"><input type="checkbox" id="workspace-backup-quizAnswers"> 小測作答紀錄（私人資料）</label>
    </fieldset>
    <button type="button" id="workspace-backup-export" class="${button}">下載備份 JSON</button>
    <div class="border-t border-[var(--border)] pt-3 space-y-2 text-xs">
      <label class="block font-semibold" for="workspace-backup-file">選取原始備份檔（最多 2 MiB，先預覽）</label>
      <input type="file" id="workspace-backup-file" accept=".json,application/json" class="block max-w-full text-xs">
      <label for="workspace-backup-mode" class="block font-semibold">匯入方式</label>
      <select id="workspace-backup-mode" class="max-w-full rounded border border-[var(--border)] bg-[var(--card)] p-2">
        <option value="merge">合併（保留現有衝突資料）</option>
        <option value="replace">替換備份包含的欄位</option>
      </select>
      <p id="workspace-backup-status" role="status" aria-live="polite" class="whitespace-pre-line break-words">尚未選取備份。</p>
      <label class="block"><input id="workspace-backup-confirm" type="checkbox" disabled> 已核對預覽，確認寫入；替換模式可清除現有資料。</label>
      <button type="button" id="workspace-backup-apply" class="${button}" disabled>套用匯入</button>
    </div>
  </details>`;
}
function bindWorkspacePortability(){
  const root=document.getElementById('workspace-portability');if(!root)return;
  const $=id=>document.getElementById('workspace-backup-'+id);
  const file=$('file'),mode=$('mode'),confirm=$('confirm'),apply=$('apply'),status=$('status'),download=$('export');
  let seq=0,pending=null;
  const clear=()=>{pending=null;confirm.checked=false;confirm.disabled=true;apply.disabled=true};
  const feedback=message=>{status.textContent=message};
  download.addEventListener('click',async()=>{
    if(download.disabled)return;download.disabled=true;
    // Export always takes an explicit selection, never the entire localStorage namespace.
    try{
      const selected=WORKSPACE_FIELDS.filter(k=>$(k).checked);
      const text=await createWorkspaceBackup(state,selected);
      if(!root.isConnected)return;
      const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');
      try{a.href=url;a.download='gese-workspace-backup-v1.json';document.body.append(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
      showToast('已準備備份下載；請妥善保管未加密檔案。');
    }catch(e){if(root.isConnected)showToast(e.message)}finally{download.disabled=false}
  });
  async function preview(){
    const token=++seq;clear();const chosen=file.files?.[0];if(!chosen){feedback('尚未選取備份。');return}
    feedback('正在驗證備份…');
    try{
      if(chosen.size>MAX_BACKUP_BYTES)throw Error('備份超過 2 MiB。');
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await chosen.arrayBuffer());
      const backup=await parseWorkspaceBackup(text);
      if(token!==seq||!root.isConnected)return;
      const snapshot=captureWorkspaceImport();
      const plan=planWorkspaceImport(snapshot.current,backup,mode.value,{allowComparisonChanges:isFeatureEnabled('savedComparisonCreate')});
      feedback('SHA-256 完整性通過（不代表來源身分已核實）。\n'+plan.summary.join('\n')+(plan.changed?'':'\n沒有需要變更的資料。'));
      if(plan.changed){pending={snapshot,next:plan.next};confirm.disabled=false}
    }catch(e){if(token===seq&&root.isConnected)feedback(e.message)}
  }
  file.addEventListener('change',preview);mode.addEventListener('change',preview);
  confirm.addEventListener('change',()=>{apply.disabled=!pending||!confirm.checked});
  apply.addEventListener('click',()=>{
    if(!pending||!confirm.checked||apply.disabled)return;
    const plan=pending;clear();
    try{
      commitWorkspaceImport(plan.snapshot,plan.next);render();
      const panel=document.getElementById('workspace-portability');if(panel){panel.open=true;panel.querySelector('summary')?.focus();document.getElementById('workspace-backup-status').textContent='匯入成功，已儲存至本機。'}
      showToast('工作區匯入成功，資料只儲存在此瀏覽器。');
    }catch(e){feedback(e.message)}
  });
}
export {renderWorkspacePortability,bindWorkspacePortability};

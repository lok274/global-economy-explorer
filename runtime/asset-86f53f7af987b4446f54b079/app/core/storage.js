import { isFeatureEnabled } from "./configuration.js";
import { environmentStorageKey } from "../../config/environment.js";
import { showToast } from "../components/common.js";
import { render } from "./router.js";
import { state, checkStatePatch, updateState } from "./state.js";
import { SAVED_COMPARISON_LIMIT, comparisonSetKey, normalizeSavedComparison } from "../services/saved-comparison.js";

/* Shared local workspace persistence (original storage key and shape). */
const LOCAL_STORAGE_KEY = environmentStorageKey('gese_phase4_workspace_v1');
let knownRaw; // undefined until hydration or a successful write/reset.
const workspaceData=()=>({savedComparisons:state.savedComparisons,studyNotes:state.studyNotes,quizAnswers:state.quizAnswers});

function loadLocalWorkspace() {
  try {
    if (typeof localStorage === 'undefined') throw Error('storage unavailable');
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw===null) {knownRaw=null;return;}
    if(new TextEncoder().encode(raw).length>1024*1024)throw Error('workspace exceeds 1 MiB');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('invalid workspace');
    const patch={workspaceStorageError:''};
    if (Array.isArray(parsed.savedComparisons)) {
      const seenIds=new Set(), seenKeys=new Set();
      patch.savedComparisons=parsed.savedComparisons.map(normalizeSavedComparison).filter(entry=>{
        if (!entry || seenIds.has(entry.id) || seenKeys.has(comparisonSetKey(entry))) return false;
        seenIds.add(entry.id); seenKeys.add(comparisonSetKey(entry)); return true;
      }).slice(0,SAVED_COMPARISON_LIMIT);
      if(patch.savedComparisons.length!==parsed.savedComparisons.length)
        patch.workspaceStorageError='部分舊組合格式無效或重複，未載入。';
    }
    if (typeof parsed.studyNotes === 'string') patch.studyNotes = parsed.studyNotes;
    if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object' && !Array.isArray(parsed.quizAnswers))
      patch.quizAnswers=Object.fromEntries(Object.entries(parsed.quizAnswers).filter(([id,choice])=>!checkStatePatch({quizAnswers:{[id]:choice}})));
    if(patch.quizAnswers&&Object.keys(patch.quizAnswers).length!==Object.keys(parsed.quizAnswers).length&&!patch.workspaceStorageError)
      patch.workspaceStorageError='部分舊小測記錄格式無效，未載入。';
    if(!updateState(patch,'workspace/hydrate'))throw Error('invalid workspace');
    // Unknown or malformed legacy fields must not be silently overwritten by an import.
    if(Object.keys(parsed).some(k=>!['savedComparisons','studyNotes','quizAnswers','savedAt'].includes(k))||('savedComparisons' in parsed&&!Array.isArray(parsed.savedComparisons))||('studyNotes' in parsed&&typeof parsed.studyNotes!=='string')||('quizAnswers' in parsed&&(!parsed.quizAnswers||typeof parsed.quizAnswers!=='object'||Array.isArray(parsed.quizAnswers))))
      updateState({workspaceStorageError:'舊工作區含未識別欄位，請先檢查及備份。'},'workspace/legacy-warning');
    knownRaw=raw;
  } catch (e) {
    updateState({workspaceStorageError:'無法讀取本機儲存資料；請檢查瀏覽器儲存權限。'},'workspace/read-error');
  }
}

function saveLocalWorkspace(savedComparisons = state.savedComparisons) {
  if(checkStatePatch({savedComparisons}))return false;
  try {
    if (typeof localStorage === 'undefined') throw Error('storage unavailable');
    const payload=JSON.stringify({
      savedComparisons, studyNotes: state.studyNotes, quizAnswers: state.quizAnswers,
      savedAt: new Date().toISOString().slice(0, 10)
    });
    if(new TextEncoder().encode(payload).length>1024*1024)throw Error('workspace exceeds 1 MiB');
    localStorage.setItem(LOCAL_STORAGE_KEY,payload);
    knownRaw=payload;
    return updateState({savedComparisons,workspaceStorageError:''},'workspace/save');
  } catch (e) {
    updateState({workspaceStorageError:'無法寫入本機儲存（可能已停用或空間不足）；變更未成功儲存。'},'workspace/write-error');
    return false;
  }
}

function updateStudyNotes(val) {
  if(!updateState({studyNotes:val},'workspace/notes'))return false;
  saveLocalWorkspace();
}

function resetLocalWorkspace() {
  try {
    if(typeof localStorage==='undefined')throw Error('storage unavailable');
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    knownRaw=null;
  } catch(e) {showToast('無法清除本機儲存；原有記錄未變更。');return;}
  updateState({savedComparisons:[],studyNotes:'',quizAnswers:{},workspaceStorageError:''},'workspace/reset');
  showToast('已重設並清除本機儲存的比較組合、筆記與小測紀錄。');
  render();
}

// Preview captures only this workspace, not unrelated UI or environment state.
function captureWorkspaceImport(){
  let raw;
  try{raw=localStorage.getItem(LOCAL_STORAGE_KEY)}catch{throw Error('無法讀取本機儲存。')}
  if(knownRaw===undefined||raw!==knownRaw||state.workspaceStorageError)throw Error('本機工作區有未儲存或其他分頁變更；請先備份現有資料並重新整理。');
  const current=workspaceData();
  return Object.freeze({raw,current,fingerprint:JSON.stringify(current)});
}
function commitWorkspaceImport(snapshot,next){
  const current=captureWorkspaceImport();
  if(current.raw!==snapshot.raw||current.fingerprint!==snapshot.fingerprint)throw Error('預覽後工作區已變更；請重新選擇備份及預覽。');
  if(!next||Object.keys(next).length!==3||!['savedComparisons','studyNotes','quizAnswers'].every(k=>Object.hasOwn(next,k))||checkStatePatch(next))throw Error('工作區格式無效。');
  if(!isFeatureEnabled('savedComparisonCreate')&&JSON.stringify(next.savedComparisons)!==JSON.stringify(current.current.savedComparisons))throw Error('此環境未啟用比較組合儲存功能。');
  const payload=JSON.stringify({...next,savedAt:new Date().toISOString().slice(0,10)});
  if(new TextEncoder().encode(payload).length>1024*1024)throw Error('匯入後工作區超過 1 MiB。');
  // Single storage key: never mutate memory before the storage write succeeds.
  try{localStorage.setItem(LOCAL_STORAGE_KEY,payload)}catch{throw Error('無法寫入本機儲存，原有工作區未變更。')}
  knownRaw=payload;
  if(!updateState({...next,workspaceStorageError:''},'workspace/import'))throw Error('已寫入本機儲存，請重新整理以讀取。');
}

export { captureWorkspaceImport, commitWorkspaceImport, LOCAL_STORAGE_KEY, loadLocalWorkspace, resetLocalWorkspace, saveLocalWorkspace, updateStudyNotes };

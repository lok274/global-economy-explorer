import { showToast } from "../components/common.js";
import { render } from "./router.js";
import { state } from "./state.js";
import { SAVED_COMPARISON_LIMIT, comparisonSetKey, normalizeSavedComparison } from "../services/saved-comparison.js";

/* Shared local workspace persistence (original storage key and shape). */
const LOCAL_STORAGE_KEY = 'gese_phase4_workspace_v1';

function loadLocalWorkspace() {
  try {
    if (typeof localStorage === 'undefined') throw Error('storage unavailable');
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('invalid workspace');
    if (Array.isArray(parsed.savedComparisons)) {
      const seenIds=new Set(), seenKeys=new Set();
      state.savedComparisons=parsed.savedComparisons.map(normalizeSavedComparison).filter(entry=>{
        if (!entry || seenIds.has(entry.id) || seenKeys.has(comparisonSetKey(entry))) return false;
        seenIds.add(entry.id); seenKeys.add(comparisonSetKey(entry)); return true;
      }).slice(0,SAVED_COMPARISON_LIMIT);
      if(state.savedComparisons.length!==parsed.savedComparisons.length)
        state.workspaceStorageError='部分舊組合格式無效或重複，未載入。';
    }
    if (typeof parsed.studyNotes === 'string') state.studyNotes = parsed.studyNotes;
    if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object' && !Array.isArray(parsed.quizAnswers))
      state.quizAnswers = parsed.quizAnswers;
  } catch (e) {
    state.workspaceStorageError='無法讀取本機儲存資料；請檢查瀏覽器儲存權限。';
  }
}

function saveLocalWorkspace(savedComparisons = state.savedComparisons) {
  try {
    if (typeof localStorage === 'undefined') throw Error('storage unavailable');
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
      savedComparisons, studyNotes: state.studyNotes, quizAnswers: state.quizAnswers,
      savedAt: new Date().toISOString().slice(0, 10)
    }));
    state.workspaceStorageError='';
    return true;
  } catch (e) {
    state.workspaceStorageError='無法寫入本機儲存（可能已停用或空間不足）；變更未成功儲存。';
    return false;
  }
}

function updateStudyNotes(val) {
  state.studyNotes = val;
  saveLocalWorkspace();
}

function resetLocalWorkspace() {
  try {
    if(typeof localStorage==='undefined')throw Error('storage unavailable');
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch(e) {showToast('無法清除本機儲存；原有記錄未變更。');return;}
  state.savedComparisons = [];
  state.studyNotes = '';
  state.quizAnswers = {};
  state.workspaceStorageError='';
  showToast('已重設並清除本機儲存的比較組合、筆記與小測紀錄。');
  render();
}

export { LOCAL_STORAGE_KEY, loadLocalWorkspace, resetLocalWorkspace, saveLocalWorkspace, updateStudyNotes };

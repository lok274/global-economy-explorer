# 階段五：統一狀態管理層

狀態契約版本 1。原生 JavaScript ES Modules，無框架、外部依賴或建置程序；可直接部署 GitHub Pages。狀態描述目前選擇與操作，不是研究資料登記冊。

## 1. 單一來源及依賴方向

```text
UI actions / 事件 / 路由 / 儲存 adapter
             │ updateState(patch, reason)
             ▼
app/core/state.js ──► state-contract.js ──► catalog / 比較組合契約
             │
             ▼
app/core/state-store.js
  驗證 → 深層唯讀快照 → 原子提交 → revision → selector 通知
             │
             ▼
功能渲染 / 頁首徽章 / 主題 / 查詢服務（只讀快照）
             │
             ▼
data/repository.js（獨立資料層，不反向讀 UI state）
```

`state-store.js` 是無 DOM 的通用 store；`state-contract.js` 定義合法欄位與值；`state.js` 唯一建立應用程式 store、提供預設值及公開讀寫 API。舊功能可繼續使用具名 ESM `state` live binding 讀取快照，不可修改其成員。使用解構動態 import 取得的普通物件不是 live binding；非靜態 import 調用使用 `getState()` 取得最新版本。

## 2. API 契約

| API | 用途 |
| --- | --- |
| `getState()` / `state` | 最新深層凍結快照；不要直接指定欄位或 mutation |
| `getStateRevision()` | 每次實質狀態提交遞增；不是發布或資料版本 |
| `checkStatePatch(patch)` | 無副作用驗證；成功回傳 null，失敗回傳原因 |
| `updateState(patch, reason)` | 一次提交多個欄位；成功 true，拒絕 false；相同值不增加 revision |
| `subscribeState(listener, {select, equals})` | 選擇性訂閱；listener 接收新選擇、舊選擇、事件；回傳取消訂閱函數 |
| `beginRouteLoad()` / `settleRouteLoad(id,status,error)` | 路由專用；只允許現行 loading 請求變為 ready 或 error |

事件含 `revision`、`reason`、`changedKeys`、`previous`、`next`。提交前驗證所有欄位；未知欄位、錯誤型別／枚舉、無效目錄 ID、重複選擇、越界年份、非法嵌套物件均整筆拒絕。JSON 資料複製隔離外部參照，深層 freeze，不容許函數、存取器、循環、特殊 prototype key 或 DOM。未變更的頂層分支保留參照，可供 selector 比對。訂閱通知期間禁止重入寫入，單一 listener 出錯不影響其他 listener；訂閱回呼只讀、不要執行儲存或路由等寫入操作。

```js
import { getState, updateState, subscribeState } from '../core/state.js';

const unsubscribe = subscribeState((ids, oldIds, event) => {
  // 更新依賴比較清單的顯示；不要在通知期間改寫 store
}, { select: s => s.compareIds });

const ok = updateState({
  compareIds: ['HKG', 'SGP'],
  compareIndicator: 'gdp_growth',
  compareYearMode: 'manual',
  compareManualYear: 2024
}, 'comparison/configure');
if (ok) {
  // 讀取 getState() 後由原有 render / bind 生命週期更新功能頁
}
unsubscribe();
```

## 3. 狀態分域（61 個欄位）

| 狀態分域 | 包含 |
| --- | --- |
| 導覽 | view、各主頁子頁籤、routeLoad（idle/loading/ready/error、requestId、error） |
| 探索／檔案 | 搜尋、區域／收入／實體類型、手機篩選展開、經濟體／模組／觀點、趨勢指標及圖表模式 |
| 比較 | 0–4 個暫選研究對象、指標、資料模式、年份模式、已套用年份及輸入草稿、表格／圖表模式 |
| 制度／歷史 | 2–4 個對照對象、制度主題／子管轄區、版面及維度、年代／事件類型／網絡圖層 |
| 研究實驗室 | 故事、步驟、角色、因果圖及節點、居民視角、全球議題、情境及強度 |
| M12 | 查詢、問答／報告／教師模式、報告主題、教師題目／提示／觀點／研究對象 |
| 學習／覆蓋 | 概念搜尋、測驗答案、筆記、100 角度覆蓋篩選及分頁 |
| 個人偏好／儲存 | 主題、已儲存比較組合、儲存錯誤 |

分域是責任劃分而非多套獨立 store。目錄 ID 由統一 catalog 驗證；大型延遲載入語料中的 ID 於核心只驗證安全 token，已載入的功能於各自 action／renderer 綁定對象或選項，不為驗證狀態而預載入整個語料。研究資料、證據、引用、圖表結果及 Provider cache 不複製進 UI 狀態；衍生結果由原有純引擎計算。

## 4. 重要交易及隔離

- `setView(view, extra)` 驗證合法 route patch，原子更新頁面和相關欄位（包括檔案連結及載入比較組合）。不得藉導覽修改筆記、小測、已儲存組合、主題、年份草稿或 routeLoad。
- `parseActionPayload` 在執行 JSON 動作序列前驗證直接導覽及 UI patch；非法值停止執行。各功能負責自身參數和資料可用性。整個多動作序列不是跨非同步功能的交易。
- 比較、歷史、制度清單用新陣列提交，維持上限及既有最少選擇規則；多欄位 preset、故事／因果圖切換、探索重設、覆蓋矩陣篩選與分頁重設同一提交，避免觀察到半套設定。
- `compareManualYearDraft` 只是輸入文字，未按套用時不改變 `compareManualYear`；重新渲染仍保留草稿和警示，有未套用變更時禁止儲存比較組合或匯出比較 CSV。套用年份、切換年份模式或明確載入組合清除草稿。
- 每次 render 建立遞增 route requestId；較舊的成功／失敗結果均不能變更最新 DOM、事件綁定或 routeLoad 狀態。失敗進入 error，重試新 requestId。
- 工作區模式初值 reported。儲存／恢復筆記或組合不會偷偷啟用示範；只有使用者明確切換模式或載入已儲存的特定組合才切換資料模式。WDI staging 不納入 state。

## 5. 本機持久化契約

保留 `gese_phase4_workspace_v1` 及原有 JSON shape（savedComparisons、studyNotes、quizAnswers、savedAt），已儲存的比較組合最多六個，舊格式正規化，無效／重複組合跳過。載入使用同一 patch；不從儲存物件 spread 任意欄位。本機儲存錯誤呈現於 workspaceStorageError。只有成功寫入才提交已儲存組合的新增／刪除，寫入失敗則保留舊清單；學習筆記和答案可保留尚未成功持久化的記憶體草稿。重設先移除本機資料，再一次清除組合／筆記／答案；失敗不清除現行資料。

`gese_theme` 保持原鍵；獨立 prepaint 在 ESM 啟動前選擇主題避免閃爍，bootstrap 將 DOM 的初值納入 store；主題選擇訂閱同步 DOM。頁面選擇、目前比較條件、研究暫存、年份草稿、routeLoad 都只在當次頁面 session 存在，不自動寫入本機。沒有後端、跨裝置、跨分頁同步或歷史 undo。

## 6. 渲染生命週期與例外

為維持既有按需載入、焦點及 IME 操作，功能事件提交後仍使用既有 render()；沒有每次 store 更新自動全頁重畫。頁首比較徽章、活躍經濟體及主題由 selector 訂閱更新。輸入法 composition、caret、焦點、抽屜 DOM 生命週期、toast timer、Promise／在途 module cache 屬短暫實作資源，不進入序列化 store。新的跨頁選擇需要納入狀態契約及測試。

## 7. 驗收與回歸

`npm test` 或 `node tests/state-store.test.js`。CI 運行通用 store 及應用程式契約、初值、原子拒絕、唯讀／參照隔離、no-op、選擇性通知、移除訂閱、惡意欄位／值、不合法導航、手動年份隔離、過時路由阻擋及整個 ESM 依賴圖禁止直接 state mutation；既有 workspace、lazy-loading、module-boundaries、全資料模式、729 個畫面及 CSV／Evidence／M12 測試繼續運行。

此階段只驗收架構，不代表任何研究角度完成、人工作業已核准或官方統計已正式發布。

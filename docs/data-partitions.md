> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

# 資料分區及索引（架構重構第六步）

保留 GitHub Pages、原生 ESM、Repository、State Store、五個產品階段與証據契約。不新增後端或搜尋服務、不改變研究完成度、不自動發布待覆核資料。

## 實體分區
`data/partitions/teaching-manifest.js` 是集合 owner 及分區白名單。實體分區位於 `data/partitions/teaching/`：

| 分區 | 內容 |
| --- | --- |
| overview | 13 個身份/示範觀測、解釋；數列與缺值原因的唯一基準 |
| profile-text | 完整候選敘事 |
| profile-economic / profile-living / profile-resilience / profile-future | 20 個跨學科專題，引用同一示範數列 |
| monetary | 貨幣與匯率 |
| institutions | 制度比較 |
| history / network | 歷史時序與全球關係 |
| issues / graphs / stories | 全球議題、因果圖、故事 |
| resident / scenarios | 居民視角、情境 |
| learning | 概念與小測 |

舊 illustrative 原始檔及 static-teaching-profiles/research providers 僅供離線相容聚合；主站不能重新導入。16 個分區鍵固定，路由透過 prepareTeachingGroups 載入並共享 in-flight promise；正式查詢先判斷 mode，不下載示範集合。Coverage 只需 7 個分區，來源與階段驗收 audit 需全部。跨頁 action 也須先宣告依賴，再確認導覽 requestId。

`data/partitions/published/` 的 reported / estimate / forecast 分別只收對應狀態的正式觀測。三者仍經 official-observations.js、引證登記冊和編譯器整體驗證，保留跨檔引證。WDI 暫存資料不在研究頁的依賴範圍內。實體分檔不授予發布或存取權限。

自 Stage 192 起，實績與引證分別按原有次序分段儲存。讀取時先逐段驗證，再核對整份資料的指紋，任何一段失敗均停止。詳見 [分段格式及容量限制](runtime-lifecycle.md#stage-192--research-profile-and-bounded-data-blocks)。

研究頁的實績、估算和預測模式直接使用 `app/features/profile/summary.js` 的角度狀態和進度。執行 `node scripts/acceptance-release.js --write` 時，會根據完整候選資料重新計算摘要。核對版本時若摘要過期，建置會停止。只有進入教學模式才載入示範內容。最新觀測共用同一模式已凍結的經濟體副本，避免每個指標都複製整段歷史。

## 查詢索引
- publication-index：私有 Map，mode → economyId → indicatorId → year；另有 mode / observationId、Source / Citation / Claim ID、Claim 涵蓋對象及 mode。以已驗證不可變 publication 物件為 key 快取，無效投影封鎖；可變輸入重建。年份桶不補值、合格引證和多對象 scope 規則不變。
- observation repository：一次分組，按 mode 建立 Economy ID 索引及 latest cache；比較引擎使用 Set 求共同年份。資料層不讀 UI state。
- catalog/teaching repository：目錄 ID、研究角度及教學集合 ID；coverage：economy/angle、module、status 索引和正規化搜尋，交集保留原有次序。查詢回傳不可變快照，不公開可修改 Map。
- M12、CSV 和比較報告重用同一正式發布索引，沒有繞過精確引用條件。

## 首次進入頁面原始教學 JS bytes

| 路由 | 改前 | 改後 |
| --- | ---: | ---: |
| 示範 Explore／M03 | 551143 | 143334 |
| 概念／小測 | 427591 | 12430 |
| 歷史時序 | 978734 | 23734 |
| 全球關係 | 978734 | 7776 |
| 因果圖 | 978734 | 163926 |
| 故事 | 978734 | 49365 |
| M12 問答 | 978734 | 192699 |
| M12 報告 | 978734 | 390329 |
| 正式 Profile／M06 coverage | 978734 | 576509 |
| 完整候選 audit | 978734 | 1030006 |

為未壓縮 UTF-8 資料檔、不含共用邏輯、HTML/CSS、網絡壓縮／等待時間；不是實測速度。正式 Explore/M03/M12 前後皆 0 教學 bytes。完整 audit 檔案總量增加約 5.2%，但日常查詢按需取用。現階段教學分區仍涵蓋 13 個對象，並非逐經濟體或逐年度下載；大型正式歷史序列可以日後再依規模按對象/指標/年份分檔、改用獨立 API Provider。

## 驗收及維護
`data/partition-inventory.json` 記錄各實體檔、資料集合、筆數、SHA-256 及正式狀態筆數。已逐集合確認重構前 38 個集合不變；新增 ECONOMY_OVERVIEWS，數列共享 559 個專題引用。修改資料時必須先檢視差異及正確性，再更新清單，禁止僅為讓 CI 通過而掩蓋意外變更。

1. 同一資料集合只分配一個 owner；如需數列重用，引用 overview，禁止另維護副本。
2. 更新 manifest、teaching repository 固定 loader、routePlan 和跨頁 actions；確認正式與示範隔離。
3. `node scripts/partition-inventory.js --write`，檢查差異及所有記錄的 mode。
4. `node scripts/acceptance-release.js --write`，`node scripts/runtime-release.js --write`，`npm test`（Node 22+）。CI 自動檢查清單、22 個冷路由、索引與回歸。
5. 正式資料仍須獨立覆核及通過 Source/Citation/Claim/Observation 契約，無自動升級。

## 版本化主站部署

GitHub Pages／瀏覽器可能同時取到舊的共用模組與新的延遲載入模組。主站入口實際指向 runtime/<asset-id>/app/core/bootstrap.js；其完整可達 ESM 閉包的各檔與原始碼逐 bytes 相同，全部相對 import 留在同一版本目錄。原始資料及功能只在 app/、data/ 維護，runtime 是可重建的發布產物，無需手動編輯；只下載當前頁面需要的分區，不重複下載原始碼。WDI 入口獨立且不複製草稿。CI 驗證當前版本路徑、實際可達依賴及各檔原始 bytes 一致；已存在的版本禁止覆寫。下次發布需生成新版本目錄並保留舊目錄以供尚未更新頁面使用（未來可制定舊版清理策略）。
資源版本 ID 由完整 ESM 閉包的檔案內容及路徑 SHA-256 衍生，與研究驗收 scope 分離；例如獨立人工覆核紀錄改變，會產生新資源版本，但不會因僅改變覆核紀錄而重置原有驗收 scope。舊 scope-* 資源目錄不覆寫。

架構第七步：WDI 也使用獨立 runtime/review-<asset-id> ESM 閉包（不包含原始 JSON 或正式、示範資料）；兩個入口都由 runtime-release 驗證。各分區快照、查詢索引、失效與容量見 [快取管理](cache-management.md)。

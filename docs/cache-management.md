# 統一資料快取與失效管理（架構重構第七步）

維持 agent.md v2.0 的研究驗收、資料契約及 GitHub Pages 靜態資料分區。快取不代表新增資料、官方查證或人工覆核。沒有 Service Worker、IndexedDB、localStorage 資料快取或後端資料庫。現有筆記、小測及已儲存比較組合的本機儲存不變。

## 分層與政策

- data/repositories/cache-store.js 是唯一通用快取 primitive：同步 memo、異步 single-flight、依賴 identity、LRU、固定 TTL、標籤失效、統計。Map 不外露，快取物件只作私有索引或不可變 JSON 快照。TTL 從成功完成起算，不因命中延長；到期於讀取、插入或診斷時計算，不設背景 timer。
- data/repositories/cache-registry.js 統一主站 10 個資料快取區域（總計最多 400 個項目，而非實際 RAM bytes）。各區域有獨立容量及 LRU；底層 ESM 原始 module namespace 仍由瀏覽器持有，清除快取不能保證釋放所有記憶體。
- 功能模組和教學分區共享 primitive 及 single-flight 行為；16 個功能 module namespace 使用獨立固定容量 store，不能透過資料清除來卸載程式。16 個教學資料分區的唯讀快照由主站 registry 管理。M12 使用正式 evidence/observation、教學及目錄索引，不儲存整份研究問句／答案的快取；CSV 及報告輸出按需重新產生，避免匯出時間及研究引證滯留。
- 自訂 repository provider 有獨立容量／快照；同一可變陣列或淺層凍結資料不得靠 identity 命中。依賴更換即重算。readonlySnapshot 保留 JSON 內容及快照內共用引用，不洩漏原始參考；已深層凍結的安全輸入才可作索引快取。

| 快取區域 | 容量（項目） | 有效期／依賴 |
| --- | ---: | --- |
| catalog | 1 | 本次發布／手動重建；基本身份與指標目錄 |
| publication | 1 | 本次發布／正式失效；完整 Source/Citation/Claim/Observation 契約投影；無效投影保持封鎖 |
| partitions | 16 | 本次發布／示範失效；固定分區鍵 |
| publicationIndex | 8 | 本次發布；正式發布投影物件 identity |
| teachingIndex | 48 | 本次發布；不可變教學陣列 identity |
| observations | 4 | 每資料模式一個；原始快照、身份及指標定義 identity |
| latest | 256 | 5 分鐘；模式、對象、指標、觀測模型／定義及來源 identity |
| coverage | 1 | 本次發布／候選資料失效；目錄、候選 inventory |
| audit | 1 | 本次發布／兩種資料範圍或衍生失效；自動年份對齊驗收摘要，依據正式／示範觀測與目錄快照 |
| comparisons | 64 | 5 分鐘；模式、經濟體順序、指標、對齊方式、已套用手動年（手動模式）、觀測與發布投影及定義 identity |

容量只限制條目數，不是記憶體用量或效能承諾。5 分鐘期限是衍生查詢 TTL，不表示重新擷取網絡或官方更新頻率。Cache 項目超限先淘汰完成的最久未用項目；必要時淘汰 pending，晚回的作業不得寫回任何更新後的 slot。

## 失效策略與資料安全

| 呼叫 | 影響 |
| --- | --- |
| researchRepository.cache.invalidate('derived') | 清除觀測模型、最新值、查詢比較、覆蓋及正式／教學索引；保留已驗證發布投影及分區／目錄快照 |
| researchRepository.cache.invalidate('formal') | 全部 3 種正式狀態的**同一完整發布投影**、正式索引、正式觀測及衍生查詢；不影響示範或 WDI |
| researchRepository.cache.invalidate('illustrative') | 教學分區、教學索引、示範觀測及衍生查詢、候選覆蓋；不影響正式發布 |
| researchRepository.cache.invalidate('all') | 主站 10 個 registry 資料區域；下次按路由準備所需資料，不清除本機研究紀錄、不卸載 ESM |

- 資料模式切換本身不必逐次清除快取；每個觀測／比較鍵均含模式，產生獨立結果，無跨模式回填。比較組合順序及已套用年份、指標等改變會換鍵。手動年份草稿及顯示 UI 狀態不參與比較鍵。無效／非 immutable provider 查詢不重用快取。
- 唯一有效的同一 key 並行作業可共用 promise。失效、依賴改變或 LRU 時立即解除舊 slot，新查詢可開始；舊 promise 即使遲到成功也只能拒絕 CacheInvalidatedError，舊失敗不刪除新值。Provider 失敗不轉成空集合或成功快取，重試需重新驗證；無效的正式契約投影僅保留封鎖狀態，不能作正式數值。
- 手動「重新建立資料快取」在 Learn → 來源及資料口徑頁面，執行 all、關閉舊 inspector、透過 router 新 requestId 準備並重畫目前工作區。舊路由或跨頁 action 不得更新新畫面。診斷只回傳區域容量、期限、命中、未命中、共享、淘汰、到期、失效、丟棄、錯誤及項目數的唯讀統計，不展示查詢鍵、研究問題、個人筆記或原始資料值；數字是自頁面開啟的累計量，不是網速測量。沒有把快取寫入 State Store 或瀏覽器持久儲存。
- WDI 待覆核入口使用同一 primitive 但獨立 single-flight store（1 個 in-flight，retain:false）；同時呼叫只驗證一批，完成或錯誤後清除。獨立下一次讀取必須重新以 no-store 下載 manifest 及原始快照，核對 SHA-256、契約及 draft-only 投影。共用 catalog、CSV 和快取工具不引入正式 publication repository 或教學資料；不同頁面具獨立 JS 記憶體。正式資料和 WDI 仍然無自動發布或升級連接。

## 發布版本與維護

主站 runtime/asset-… 與 WDI runtime/review-… 各自按完整 ESM 閉包內容生成獨立不可變網址。WDI 只複製其 JS 閉包，不複製待覆核 JSON 原始檔，也不共享主站的發布資源目錄。版本 ID 及驗收 scope 不相同，舊版資源保持不可變。瀏覽器開啟新 HTML 取得新模組及全新快取；重建舊頁快取只重建舊發布資料。沒有背景輪詢更新或 Service Worker，使用者要重整網頁才取得新發布版本。後續 API Provider 若要讀取可變資料，須先驗證新資料版本，提供不可變快照並明確失效相關標籤，不可靜默修改快取或用舊數值代替讀取錯誤。

改動政策、實體資料或模組後，檢查分區 inventory，必要時重新生成。然後執行 node scripts/acceptance-release.js --write，node scripts/runtime-release.js --write，npm test。禁止手動修改 runtime/ 的不可變檔案。CI 專門執行 tests/cache-management.test.js，驗證 TTL、LRU、single-flight、競態失效、模式隔離、唯讀、自訂 provider、真實比較及 WDI 重新驗證；module-boundaries 測試會操作實際重建按鈕並確認持久化研究狀態不變。舊 runtime 目錄保留供未重整頁面使用，將來須制定保留及清理策略。

大量自動驗收檢查明確繞過日常比較結果快取，僅快取自動年份對齊摘要，依賴正式發布投影及正式、示範觀測和候選及目錄快照；兩種範圍或衍生失效均清除摘要。原有檢查條件、獨立人工複核及驗收統計不變。

ETL 新候選只經明確登記後加入 WDI 的版本化 batch catalog；每個覆核頁選擇一個批次，獨立驗證 catalog pin、原始 SHA-256，切換批次重新載入頁面，不混用不同來源版本。新 WDI 版本不失效或填充主站正式觀測；另經人工批准的正式發布才會生成新的 immutable 主站資源與快取世代。詳見 [ETL Pipeline](etl-pipeline.md)。

本機覆核封包與資料查詢快取不同：按政策版本與 manifest SHA-256 分隔的 localStorage 保存人員自述事件，仍未獨立核驗。清除主站快取不會清除覆核封包。新資料批次不繼承舊覆核決定；只有明確同批次匯入才可能重載。詳見 [品質覆核工作流程](quality-review-workflow.md)。

# 研究完成度與階段驗收維護規格

依據 agent.md v2.0 §13、§13.1、§17。程式在瀏覽器讀取實際研究資料；不以固定百分比或預設的全綠勾號表示完成。

## 四種獨立指標

- 模組原型入口：有實際概覽內容的模組數 ÷ 目錄模組數。
- 候選內容覆蓋：(overview + prototype + evidence_pending + reviewed) ÷ 適用角度記錄。候選文字與示範不是研究完成。
- 正式研究覆核：reviewed ÷ 適用角度記錄。not_applicable 須經明確決策、只有此狀態排除在研究分母外；分母為零則顯示 —。
- 階段驗收通過：pass ÷ 適用驗收項數。pending、fail 都納入分母但不計通過。只有全部適用條件（含 §17）通過且所有前置階段正式驗收，才顯示階段已驗收。規劃角度可以跨階段，不應加總。

Phase 1 的 11 個核心條件另加 §17 質量閘門；Phase 2–5 按原規格各自拆開，亦加 §17 閘門。Phase 5 是後期選項，沒有角度獨立映射時顯示 —，不可捏造百分比。
自動檢查的通過只代表該明示的資料／邏輯範圍通過，不是整體 UI、證據品質或 CI 已驗收。CI 測試紀錄由 Actions 真實執行提供；UI 不猜測或假冒 CI 結果。若需將一次人工／端對端測試計入驗收，保存可追溯證據及其版本。

## 管理覆核

`data/acceptance-reviews.js` 初始空白；所有決策必須拒絕未核實的通過。人工驗收以穩定 ID 為鍵，例如 P1-10。記錄格式（僅為欄位說明，不是通過紀錄）：

- releaseId: 與 data/acceptance-release.js 相同的範圍版本
- status: pass / fail（有明確範圍理由時，只有 optional 條件允許 na）
- reviewer: 覆核者
- reviewedAt: YYYY-MM-DD
- scope: 實際核對的範圍與限制
- evidence: 測試執行連結、案例、結果或可追查的紀錄

硬性資料／邏輯錯誤不能由人工紀錄覆蓋。自動檢查異常時為未達標。製作品質、資料查核及瀏覽器操作均保留獨立待驗證條件。
Phase 1 最低 8 個別經濟體（區域聚合不計）需要正式概覽覆核；PHASE1_PROFILE_REVIEWS 以經濟體 ID 為鍵，除上述欄位與 status=pass 外包含 angleIds 及 angleEvidence（每個承諾核心角度的 scope 和可解析 citationIds）。不需要先完成所有深入研究；不適用範圍仍須由覆蓋矩陣明確記錄。已覆核概覽不會自動把深入研究改成 reviewed。
現有項目選擇了 §13 Phase 1 列出的全部核心及相關背景角度作保守範圍；若當次交付另有協議，應明確記錄範圍調整，不可為提升完成度默默刪除要求。

## 更新與自動驗證

1. 更新實際資料、來源及明確研究覆核決策。
2. 執行 `node scripts/acceptance-release.js --write` 重新產生範圍版本。版本取自研究規格、網站、樣式、資料、計算及測試程式的內容；版本變更時人工紀錄預設失效，需重新覆核。它是變更識別碼，不是密碼學簽名。
3. 執行 `node tests/research-coverage.test.js`、`node tests/research-progress.test.js`。工作流程 `.github/workflows/research-validation.yml` 檢查版本是否過時並執行這兩套測試。
4. 使用瀏覽器驗證桌面、手機、鍵盤、實際匯出與引用；保留可查證證據後才記錄人工決策。
5. 版本控制並發佈；GitHub Pages 為唯讀，不需增加後端、帳戶或外部依賴。

注意：分階段條件屬開發交付驗收而非經濟體排名或資料真實性評分。

## M03 比較引擎追加檢查

新版 M03 預設已公布統計，舊快照以明確示範模式驗證。比較測試 `node tests/comparison-engine.test.js` 隨 CI 執行。合約合成測試只驗證演算法，不證明任何正式經濟數值已查證，亦不自動完成 Phase 1 的 UI／資料品質驗收。詳見 [比較引擎規格](comparison-engine.md)。

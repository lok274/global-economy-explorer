# Stage 41 — Review Findings & Evidence Adjudication

WDI 待覆核頁新增獨立「逐筆研究覆核結果及證據裁決」。此模組記錄人工未認證聲稱，不是原有人工覆核封包或正式發布資格。它不修改既有 Stage 36 工作清單、Stage 39 收集、正式資料、覆核封包與本機工作台；不讀寫 storage、不上傳、不自動批准。原有獨立身份／權限／發布閘門完全不變。

## 範圍與操作

1. 選擇 Stage 40 集合快照，重新驗證所有成員與完整指紋，重新計算去重選取觀測。只顯示範圍預覽，明確確認後才開啟；若已有結果，換範圍會清除，請先下載。取消、錯誤保留舊範圍。
2. 按狀態選取觀測，使用既有原始觀測及引證詳情；每筆展示精確觀測 ID、品質、缺失／複查狀態及證據 SHA-256。證據指紋為 UTF-8 JSON 的 SHA-256（品質政策、固定批次三項版本、原始 source、observation、citation），不是即時 API 認證。
3. 手動勾選現有六項 ROW_CHECKS，選擇人工聲稱及固定原因。verified 需全勾及同來源第二次查詢；來源缺失仍是 null，不表示數值存在或正式核准。pending 代表未記錄；needsEvidence、disputed、deferred 代表所記錄的聲稱。
4. 相同 canonical 聲稱去重；同一觀測有不同狀態、原因或勾選項目即標為 conflict，沒有時間順序、身份或優先級，保留各項聲稱；可明確移除單項本機聲稱。進度分母是集合去重選取，不推定未列入觀測已覆核。
5. 明確下載結果；匯入須先載入完全相同的集合快照（包括成員次序），重驗結果與每筆證據指紋，展示新增聲稱／衝突預覽，明確確認才合併。不合併其他批次、環境或集合。重新選擇、清除、記錄／移除或下載作廢舊預覽；異步取消不能套用晚到結果。

## 固定 JSON v1

外層欄位依固定順序：kind=gese-wdi-review-findings、schemaVersion=1.0.0、qualityPolicyVersion、environment、batchId、manifestSha256、sourceVersion、collectionSha256、claims、sha256。外層 SHA-256 為移除 sha256 後 canonical UTF-8 JSON；只接受精確欄位和 canonical 聲稱順序，最多 2 MiB、3000 項聲稱／每筆最多 4 個不同聲稱。每項只有 observationId、state、reason、checks（六項 Boolean）、evidenceSha256。沒有姓名、自由文字、時間、原始值或匯入統計；指紋可由任何人重算，沒有簽章／身份認證，不證明人工確實執行。資料只在當頁記憶體，需明確下載；不提交正式覆核結果或發布資料。非完整無障礙認證。

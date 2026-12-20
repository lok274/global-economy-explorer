# Stage 62 — First Reference Data Release & Production Verification

本次候選以已合併 Stage 61 的 gh-pages commit 21db4cdabcb20a2f4948bb19f64db7b6df242be7 為基準，新增首個 reference-only 交易。正式分支合併前，這只是候選，並未部署。五筆資料為 2024 名目 GDP（現價美元換算為十億美元）：IDN、IND（2024-04-01 至 2025-03-31 財政年度）、JPN、SGP、ZAF。來源已刊載，但原始 obs_status 空白，不等於實績。八筆被封鎖資料不進入投影。報告模式、估計、預測、M12、比較、聚合、排名、CSV、研究主張維持原有隔離，舊版正式研究交易鏈不改動。

## 機器核驗及候選輸出

    node scripts/wdi-publication.js engine-reference-prepare /absolute/private/source-proof.json TRUSTED_BASE UTC_DATE /absolute/private/reference.json
    node scripts/wdi-publication.js engine-reference-verify /absolute/private/reference.json
    node scripts/publication/reference-release.js --export /absolute/private/reference.json TRUSTED_BASE /absolute/new/public-output

輸出目錄必須是 checkout 之外的全新目錄。只輸出 data/reference-publication-ledger.json 與 data/reference-publication.js；絕不可提交原始私有候選 JSON、擷取資料或整個私人目錄。輸出不自動寫入 repository，須在獨立候選 checkout 安裝上述兩個檔案；依既有流程重新生成 acceptance/runtime，執行 npm test，建立 Draft PR。CI 比對 trusted prior SHA、重播完整參考交易鏈及投影。此 PR 合併即授權首批參考資料發布，非正式研究資料的 reported、estimate 或 forecast。無須獨立真人／AI 覆核、憑證或 API Key。

## 合併前核驗及回滾演練

    node scripts/publication/reference-release.js --verify
    node scripts/publication/reference-release.js --rehearse TRUSTED_BASE UTC_DATE
    node scripts/wdi-publication.js verify-chain TRUSTED_PRIOR_SHA
    npm test

演練只在記憶體中執行（5 → 0 → 5），保持歷史交易及舊正式數據不變。真正撤回應在最新正式分支上，以 engine-reference-rollback GENESIS BASE_SHA UTC_DATE PRIVATE_JSON 建立下一筆交易，再核驗及輸出、生成新 runtime，經另一個 PR 合併；不得刪除或覆寫既有交易。恢復以先前 REF ID 為 target，另新增交易。

## 合併後生產核驗

從正式 gh-pages 的乾淨 checkout 執行既有 production probe 或從現有 GitHub Actions validation workflow 手動啟動（只准 trusted branch）：

    node scripts/release-management.js --probe-production

固定 HTTPS 來源，只讀、不發送認證、不跟隨重定向。除原有五個檢查路徑，逐位元核對治理首頁、版本化治理入口與參考 renderer、參考 ledger、canonical 及 runtime projection。六個參考路徑均須符合當前本機已重播的預期版本和五筆數據；若 CDN 傳回舊資產、HTTP 失敗、改動或截斷，報告 unverified，不宣稱已發布。治理首頁初次載入不包含參考投影；只在開啟發布區時單次延遲載入，失敗時封鎖並提供重試，既有效能預算不變。模擬測試涵蓋 match、漂移、不提供回應等情境。本次 Draft PR 尚未合併，因此不能宣稱正式部署或通過真實生產探測。生產位元組相等亦不代表實際瀏覽器畫面或上游資料未修訂；可另行確認治理頁 /governance.html#publication。

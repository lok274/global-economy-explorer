# Stage 18 — Data Testing & Regression Framework

## 目的與信任邊界

測試運營層獨立於正式統計及待覆核、教學資料；不匯入任何候選值、不修改觀測或發布 ledger，不寫入正式證據。測試通過不是統計事實核驗、獨立覆核或部署許可。

## 歷史 golden baseline

`data/regression/baseline-v1.json` 固定 Stage 17 合併版本 `22c8b821d6ca99f87c299f75da8d361a44215c89` 的兩個已註冊 WDI 批次，各 715 筆。使用原有 staging repository、釘選 manifest/digest、canonical version router 及品質模型從原始 JSON 重播，不直接信任既有 summary。每批保留 manifest SHA-256、sourceVersion、觀測／缺失／零值／同源複查／機器品質等級數量、全量正規化內容 SHA-256。

雜湊使用遞迴排序物件鍵、按照 observation ID 的序列排列、JSON 序列化 UTF-8；完整 observation、citation、source、grade/crosschecked/missing 都參與指紋。來源版本、參考周期、尺度、分類、原始定位、null/0 與精確引證因而受保護。現行 comparison mapping approval 刻意不凍結，避免合法擴充被錯判；現行映射及可比性由現有比較、發布、metadata、coverage 套件測試。新註冊批次仍須經原有 ETL/品質 gate，但不自動成為 golden batch。

| 批次 | 觀測 | 缺失 | 零值 | 同源複查 |
| --- | ---: | ---: | ---: | ---: |
| WDI-CORE-001 | 715 | 3 | 1 | 572 |
| WDI-CORE-921E25BD81C51A40EC453299 | 715 | 3 | 1 | 715 |

以上是已驗證待覆核快照，非正式發布。初始基線由目前已合併的 Stage 17 原始快照透過重播函式建立一次；不提供自動更新基線指令。CI immutable history gate 拒絕修改／刪除原有 baseline 檔。未來合理語意修訂應新增獨立 baseline 版本及測試、保留舊版、記錄原因及影響，明確覆核而非直接接受新的 hash。

## 本機與 CI

Node 22+，無新增 npm 依賴：

```sh
node scripts/regression-framework.js --verify
node scripts/regression-framework.js --run > ../report.json
npm test
```

`--verify` 重新重播全部固定批次，比對 baseline 並核對確定性索引。`--write-index` 只在通過歷史驗證後生成可公開索引，從不更新 baseline。acceptance release 及每日既有 monitoring 使用相同檢查。專項 profile `data-regression-v1` 重用 14 組現有真實測試以及一組新歷史重播，分別測試 ETL、review、publication、isolation、contracts、schema、migration、comparison、M12、CSV、coverage、repository、lineage、metadata。它不是全站測試替代品。

固定程式碼清單（regression/suites.js）、無 shell/外部命令輸入、每項 120 秒逾時、2 MiB 輸出上限；退出非零、逾時、執行錯誤均 fail closed，逐組執行收集結果。report.json 只含受限狀態、exit code、耗時、時間、驗收版本、基線雜湊、執行識別，不保存子程序內容。CI 以原有 read-only workflow 和 pinned artifact action 保存報告 30 日（包括測試失敗時；若 runner 本身失敗可能沒有有效報告）；保持既有全部驗收、歷史保護及授權 gate。無新增排程。

本機可將報告寫入 repo 外，CI 使用 gitignored regression-output；不得 commit。查看失敗 suite ID 再本機單獨執行清單中對應測試找出詳細差異；禁止為取得通過而改寫 golden baseline。

## 控制台

regression.html 顯示固定歷史摘要及測試清單，不聲稱是 live CI。匯入 Actions artifact 中 report.json（UTF-8、64 KiB 上限），在本機記憶體核對 schema/profile、驗收 scope、baseline digest、執行識別、精確 suite 集合順序、個別 exit code 及整體結果。拒絕不相符或矛盾報告；清除／切換檔案會重置結果。報告自述的 GitHub run、commit、時間不構成簽名或已核驗身分；上方 GitHub Actions 連結提供原始執行記錄。其他部署版本的報告刻意不接受，應回到對應版本審查；本機 scope token 非 Git 簽章。Node 子程序測試不等同實際瀏覽器、跨平台或真實新版正式遷移驗收。

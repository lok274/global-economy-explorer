# 階段四：按需載入資料及功能

## 目標與範圍

保留原生 HTML / CSS / ES Modules、GitHub Pages 和現有資料契約。沒有新增框架、bundler、npm runtime package、服務端、Service Worker、或強制的永久快取。首屏只載入核心、必要目錄及正式證據契約，其他功能及大型教學語料按頁面、子頁籤與工作區模式取用。

    bootstrap -> router -> view-registry.routePlan(state)
                              ├─ feature-loader.loadFeature(fixedKey)
                              └─ prepareTeachingGroups(fixedGroups)
                                      ├─ profiles provider
                                      └─ research provider
                 所有資源 ready -> renderRoute -> 選中功能的 binders
                                失敗 -> 可重試的錯誤畫面

## 路由載入策略

| 選擇 | 主要 feature | 大型教學資料 |
| --- | --- | --- |
| 正式 Explore | explore | 不載入 |
| 示範 Explore | explore | profiles |
| Profile（正式或示範） | profile + 共用展示 | profiles + research（研究角度及候選覆蓋盤點） |
| 正式 M03 | compare + compareData + workspace | 不載入 |
| 示範 M03 | compare + compareData + workspace | profiles |
| 正式 M09／M10 | compare gate | 不載入 |
| 示範 M09／M10 | compare + 對應 institutions/history | profiles + research |
| 正式 M04／M05／M07／M11 | research gate | 不載入 |
| 正式 M12 | research + assistant + report | 不載入 |
| 示範研究 | research + 選中 stories/graph/residentIssues/scenario/assistant | profiles + research |
| 正式 glossary/quiz | learn gate | 不載入 |
| 示範 glossary/quiz | learn | research |
| M06 sources／coverage | learn + coverage（選中 coverage 時） | profiles + research（候選盤點、階段驗收） |
| WDI 待覆核 | 獨立 wdi-review.html | 不載入教學或正式登記冊；獨立抓取鎖定草稿快照 |

正式 Profile 與 M06 仍需要候選教學資料來計算既有內容覆蓋及研究進度；這不是正式證據查詢，也不能發布或匯出為正式觀測。當前兩個 corpus 是整群載入，並非逐經濟體、逐指標、逐年下載；隨資料規模增長可再分區，並改寫候選索引生成流程。小型 mode-independent 提問提示、目錄及證據契約仍在初始閉包。

## 載入生命週期

- feature-loader.js 僅使用白名單中固定的 literal import()，不能由使用者輸入、資料內容或 URL 組出 import 路徑。
- lazy-resource.js 去重同一資源的並行 Promise，成功後保留快照及 namespace 至本頁生命週期結束。失敗不記成成功或空陣列；下次動作可以重試。在部分瀏覽器，原生 ESM 會保留失敗的同 URL 模組記錄，所以錯誤頁也提供重新整理選項。
- routePlan 先聲明所有必要依賴，再 load；若已就緒，當前功能仍同步渲染（包括 IME、搜尋、手動年份及表格控制）；未就緒顯示 role=status / aria-busy。失敗 role=alert，不渲染假統計。
- router 每次 render 由 State Store 增加 routeLoad.requestId，只有最新請求可以更新 DOM、綁定事件及 routeLoad 完成／失敗狀態；過時請求仍可能完成下載及進入快取，但不能覆蓋新工作區。Native import() 本身不支援取消網絡／解析。
- actions.js 保留完整 JSON 序列白名單檢查；已載入 owner 同步執行，未載入先載入固定 owner，再按順序執行。等待期間若已切換路由，該延遲動作取消，避免在錯誤工作區開啟 inspector。
- 正式/估計/預測及示範仍隔離，未準備的示範查詢拋出明確錯誤；正式查詢在檢查模式後直接回空集合，不觸發教學載入。資料不足與資料載入失敗是不同狀態。

## 維護及驗收

新增功能：在 feature-loader 的固定映射加入 module，再於 routePlan 聲明 renderer/binder/data groups，於 actions 的白名單宣告操作 owner。不要把其他全頁 renderer 靜態 import 到 core 或通用元件。跨功能輕量展示邏輯放 components。新增教學集合時同步更新 provider、鍵及群組白名單；不准正式模式讀取示範。

scripts/site-manifest.js 分別建立 static graph 與 full reachable graph；每個靜態閉包驗證無循環，動態 targets 必須是 canonical literal path。驗收 token 含全部可達模組而非只含首屏，不會漏掉未開啟功能。WDI 仍為獨立圖。GitHub Actions 包含 lazy-loading.test.js、實際 VM 冷啟動及原有 729 個渲染狀態回歸。執行：

    node scripts/acceptance-release.js --write
    npm test

效能比較以初始 JS 靜態閉包＋正式 Explore 首次 dynamic closure 去重後的未壓縮檔案總 bytes 列計；不含 HTML、CSS、圖片、網絡壓縮、瀏覽器實際下載耗時或 warm cache。不是實測載入秒數。

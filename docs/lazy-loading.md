# 階段四：按需載入資料及功能

## 目標與範圍

保留原生 HTML / CSS / ES Modules、GitHub Pages 和現有資料契約。沒有新增框架、bundler、npm runtime package、服務端、Service Worker、或強制的永久快取。首屏只載入核心、必要目錄及正式證據契約，其他功能及大型教學語料按頁面、子頁籤與工作區模式取用。

    bootstrap -> router -> view-registry.routePlan(state)
                              ├─ feature-loader.loadFeature(fixedKey)
                              └─ prepareTeachingGroups(fixedGroups)
                                      └─ 16 個明確用途分區（依路由組合）
                 所有資源 ready -> renderRoute -> 選中功能的 binders
                                失敗 -> 可重試的錯誤畫面

## 路由載入策略

| 選擇 | 大型教學資料 |
| --- | --- |
| 正式 Explore／M03／M12、正式未覆核功能 gate | 不載入 |
| 示範 Explore／M03 | overview |
| 正式 Profile／M06 coverage | coverage（7 個必要候選分區） |
| 示範 Profile | coverage + 4 個專題分區 |
| 示範 M09 | institutions、resident |
| 示範 M10 | history 或 network |
| 示範研究 | stories + learning / graphs / resident / issues / scenarios |
| 示範 M12 | overview、learning、stories；報告另加 profile-text |
| 示範 glossary/quiz | learning |
| M06 sources／階段驗收 | audit（全 16 分區） |
| WDI 待覆核 | 獨立入口及鎖定草稿快照 |

正式 Profile 與 M06 仍需候選盤點，不得視為正式證據。分區依用途而非逐經濟體、逐年傳輸；共享 overview 由 native ESM 去重。詳細載入量及索引見 [資料分區及索引](data-partitions.md)。

## 載入生命週期

- feature-loader.js 僅使用白名單中固定的 literal import()，不能由使用者輸入、資料內容或 URL 組出 import 路徑。
- lazy-resource.js 去重同一資源的並行 Promise，成功後保留快照及 namespace 至本頁生命週期結束，教學資料快照亦可由統一資料快取標籤失效。失敗不記成成功或空陣列；下次動作可以重試。在部分瀏覽器，原生 ESM 會保留失敗的同 URL 模組記錄，所以錯誤頁也提供重新整理選項。
- routePlan 先聲明所有必要依賴，再 load；若已就緒，當前功能仍同步渲染（包括 IME、搜尋、手動年份及表格控制）；未就緒顯示 role=status / aria-busy。失敗 role=alert，不渲染假統計。
- router 每次 render 由 State Store 增加 routeLoad.requestId，只有最新請求可以更新 DOM、綁定事件及 routeLoad 完成／失敗狀態；一般過時導覽可能仍完成有效載入，但不能覆蓋新工作區；已失效的快取世代不得寫回。Native import() 本身不支援取消網絡／解析。
- actions.js 保留完整 JSON 序列白名單檢查；已載入 owner 同步執行，未載入先載入固定 owner，再按順序執行。等待期間若已切換路由，該延遲動作取消，避免在錯誤工作區開啟 inspector。
- 正式/估計/預測及示範仍隔離，未準備的示範查詢拋出明確錯誤；正式查詢在檢查模式後直接回空集合，不觸發教學載入。資料不足與資料載入失敗是不同狀態。

## 維護及驗收

新增功能：在 feature-loader 的固定映射加入 module，再於 routePlan 聲明 renderer/binder/data groups，於 actions 的白名單宣告操作 owner。不要把其他全頁 renderer 靜態 import 到 core 或通用元件。跨功能輕量展示邏輯放 components。新增教學集合時同步更新分區 manifest、鍵、白名單及 partition-inventory；不准正式模式讀取示範。

scripts/site-manifest.js 分別建立 static graph 與 full reachable graph；每個靜態閉包驗證無循環，動態 targets 必須是 canonical literal path。驗收 token 含全部可達模組而非只含首屏，不會漏掉未開啟功能。WDI 仍為獨立圖。GitHub Actions 包含 lazy-loading.test.js、實際 VM 冷啟動及原有 729 個渲染狀態回歸。執行：

    node scripts/acceptance-release.js --write
    node scripts/runtime-release.js --write
    npm test

效能比較以初始 JS 靜態閉包＋正式 Explore 首次 dynamic closure 去重後的未壓縮檔案總 bytes 列計；不含 HTML、CSS、圖片、網絡壓縮、瀏覽器實際下載耗時或 warm cache。不是實測載入秒數。

主站採用版本化 ESM 發布目錄。修改原始碼後先執行 node scripts/acceptance-release.js --write，再執行 node scripts/runtime-release.js --write、npm test；不要直接改動 runtime/ 內已發布的快照。詳見 [資料分區](data-partitions.md)。

統一 cache-store 的容量、失效世代及 WDI 獨立 single-flight 規則見 [快取管理](cache-management.md)。

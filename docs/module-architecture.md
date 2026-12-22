# 前端模組架構 v2.0 — ES Modules、統一資料存取及按需載入

## 範圍

階段一拆分頁殼、資料、分析、功能 UI；階段二改為原生 ESM，階段三建立統一 Repository／Provider，階段四按需載入功能與資料，階段五建立統一狀態管理層，沒有換框架、加入 npm 依賴或建置工具。主站保留繁中介面、研究角度、比較模式、資料契約、儲存鍵和 GitHub Pages。WDI 草稿不因重構而正式發布。

## 入口及組裝

    index.html
     ├─ app/core/theme-prepaint.js         唯一 classic script，IIFE 無全域應用名稱
     └─ app/core/bootstrap.js (module)
         ├─ app/core/view-registry.js      Composition Root，註冊五個 renderer / binders
         ├─ app/core/actions.js            固定 action whitelist / 事件委派
         ├─ app/core/router.js             路由與 render callback
         ├─ app/core/theme.js              主題控制
         └─ app/core/storage.js            相容的本機儲存
    wdi-review.html
     └─ wdi-review.js (module)             獨立待覆核入口；只引入所需契約與草稿工具

核心 JS 由具名 import 靜態載入，feature-loader 及 teaching repository 使用固定 literal dynamic imports。路由先準備選定功能／資料再渲染，不全量預載。模組各自有 lexical scope，不需 UI 函數掛載到 window。state.js 提供唯一預設值、updateState 原子更新及唯讀 live binding；state-contract.js 驗證，state-store.js 管理 immutable snapshot 和 selector 訂閱。詳見 [統一狀態管理層](state-management.md)。

## 目錄及責任

| 路徑 | 責任 |
| --- | --- |
| app/core/state.js | 工作區預設值 |
| app/core/router.js | setView、頁頭更新及由 registry 配置的 renderer；不直接 import features |
| app/core/view-registry.js | 依頁面、子頁籤及資料模式規劃載入，組裝渲染與局部事件 |
| app/core/feature-loader.js | 固定功能模組的 literal import、在途去重、成功快取 |
| data/repositories/lazy-resource.js | 共用按需資源生命週期，失敗可重試 |
| app/core/action-markup.js | 安全序列化動作 JSON 為 HTML data attribute |
| app/core/actions.js | 具名 action 白名單、解析、click/change/keydown 委派；不 eval |
| app/core/events.js | IME-safe 搜尋與焦點 |
| app/core/theme-prepaint.js / theme.js | 無全域主題首屏設定與 ESM 控制 |
| app/core/storage.js | 本機筆記、小測、比較組合的相容儲存 |
| app/core/format.js | HTML 逸出、數值格式 |
| app/components/common.js / inspector-focus.js / charts.js | 共用抽屜、焦點、訊息與圖表 |
| app/services/data-access.js | 由工作區狀態接駁範圍限定的教學查詢 |
| data/repository.js | 主站查詢 facade：catalog、teaching、evidence、observations |
| data/providers/、data/repositories/ | 原始來源適配、不可變快照、契約編譯與獨立 staging |
| app/services/comparison.js | 比較引擎與觀測存取接駁 |
| app/services/saved-comparison.js | 純比較組合格式規則、舊欄位遷移、穩定 key |
| app/services/research-report.js | M12 報告及引證 |
| app/features/explore.js | M01 |
| app/features/profile/ | M02/M08 及分組研究面板 |
| app/features/compare/ | M03、M09、M10；institution-model.js 為共用管轄區與可比性模型 |
| app/features/research/ | M04、M05、M07、M11、M12 |
| app/features/learn.js / coverage-matrix.js | M06、100 角度矩陣 |
| data/ | 基本資料、候選／示範內容、正式 registry、觀測 repository、比較引擎、CSV、研究檢索與驗收 |
| app/styles/theme.css / styles.css | 主題及既有預編譯工具樣式 |
| scripts/site-manifest.js | 從實際 HTML 遞迴解析相對 ESM 依賴；拒絕循環、遺漏或不一致 URL |

## 依賴契約

1. 靜態使用明確具名 import/export，動態使用固定 literal import()，使用相對且帶 .js 的 canonical 路徑；禁止自行加入查詢字串造成同一模組多實例。不得透過 window/globalThis 曝露 UI 功能。
2. bootstrap 組裝 view registry、動作委派、靜態導覽及主題，再復原本機工作區與首次 render；其他主站模組載入不可渲染或綁 DOM。
3. Feature 可以依賴 core/services/components；core router 不可反向依賴 feature。Registry / actions 是明確的組裝層例外。比較引擎只計算 export kind，不依賴 CSV 格式化；CSV 依賴引擎。
4. state、觀測 repository 及正式發布投影仍是同一工作區／實例；資料模式隔離與本機儲存鍵 gese_phase4_workspace_v1 不變。資料存取層與 workspace adapter 已分離；見 [資料存取層](data-access.md)。
5. 不在資料中保存可執行程式字串。全球議題的 links 改成 JSON action 序列。M12 主張描述從 UI 移入證據契約，檢索不需引用 UI renderer。
6. 入口以外不要新增 script 標籤；新模組由消費者 import。保持無靜態循環圖、單一 module URL、現有資料發布門檻。GitHub Pages 須以 HTTP(S) 載入（不支援直接 file:// 雙擊）；無需 bundler 或 npm install。模組使用標準 URL 及伺服器快取重新驗證，不使用每個 import 的版本查詢字串。
7. 現在使用按需載入，詳見 [按需載入](lazy-loading.md)。資源量比較以實際依賴檔案原始 bytes 計算，並非真實網速測量。階段五已完成唯讀 store；狀態與資料存取層分離，不改動原始資料或研究發布狀態。

## 新增互動

在功能渲染器的 HTML template 中加入 actionAttr(['openEconomyProfile','HKG','D01'])。已登記的動作由 document 級 listener 派發，動態 DOM 不用重複綁定。多步動作可傳入多個 command 陣列；固定允許 state patch 欄位。以 changeAttr 表示指定 change 動作，委派器附上 select 的當前 value。非原生按鈕（例如 SVG role=button）加 data-action-keyboard="true"，處理 Enter／Space。原有局部輸入／表單事件仍由 feature bind 函數處理。禁止 inline JS、eval、new Function。

## 開發、驗證及部署

Node 22+；本機啟動 python -m http.server 8000，瀏覽 http://localhost:8000/。GitHub Pages 可直接部署，不用編譯。執行：

    node scripts/acceptance-release.js --write
    npm test

單個測試例如 node tests/module-boundaries.test.js。VM 模組測試自動以 --experimental-vm-modules 啟動；browser runtime 無需此旗標。測試使用獨立 VM native ESM 連結，只有既有合成 fixture 測試在隔離測試 VM 提供私人快取、provider snapshot、render、toast 的 mock seam，不會把測試接口加到生產模組。全部 renderer/action 合同測試直接使用 Node 原生 ESM import。

驗收版本包含主站和 WDI 覆核入口的實際依賴圖，排除衍生版本 token 與引用它的人工決定；新增模組無需手抄 script 清單。本次重構的自動驗證不等同人工內容覆核。715 筆原始 WDI 待覆核草稿（712 筆有值、3 筆缺失）保留原始逐筆引證，正式發布仍為 0。

完整直接依賴清單：[module-dependencies.md](module-dependencies.md)。

架構重構第六步：16 個教學分區、正式觀測三狀態分檔及唯讀發布／目錄／覆蓋索引，見 [資料分區與索引](data-partitions.md)。不改寫產品 Phase 1–5 的驗收規則。

架構重構第七步：[統一資料快取與失效](cache-management.md)，共用 cache-store 與主站 cache-registry；WDI 待覆核不保留完成快取，主站與 WDI 入口分別生成獨立版本化 ESM 閉包。

## Stage 88 — Module Graph Traversal Optimization

依賴分析仍從實際 HTML 入口、具名 static import 與固定 literal dynamic import 推導，保留原本依賴優先順序、單一 canonical path、完整靜態閉包的循環及檔案存在檢查、動態循環的合法性、錯誤處理與資料模式隔離。

每次獨立 `reachableModuleGraph` 呼叫只讀取每個實際可達模組一次：先從這次讀取的文字解析 static imports，保留尚未輸出的檔案及其依賴於暫時 Map；完整靜態閉包驗證後，按原順序輸出，使用同一份文字驗證 dynamic imports 並釋放該項目。只有已輸出且其全部靜態依賴也已驗證並輸出的節點，才可在後續靜態遍歷跳過。尚未輸出的重疊閉包仍需檢查；合法 dynamic back-edge 不遮蔽非法 static cycle。單獨 `moduleGraph`、`moduleImports` 及 `dynamicImports` 的規則不變。

Map 只存於單次同步遍歷內，沒有跨入口、跨呼叫、跨程序或持久快取；下次獨立分析重新讀取當時的來源。發布及 runtime 工具的獨立 source/versioned closure 分析、逐檔讀取、內容 ID、SHA-256、歷史與安全驗證不合併、不刪減。此分析不是原子檔案系統快照或來源完整性證明。

以 Stage 87 真實 39 個入口（18 個現用來源、3 個 legacy 來源、18 個現用版本化入口）量度，舊遍歷實際讀檔 2,974 次，新遍歷 689 次（減少約 76.8%），每個入口完全有序清單與舊算法一致。原有模組邊界測試增加 142 個合成相容／拒絕案例，涵蓋重疊靜態閉包、動態回接、靜態循環、非法路徑、遺漏及變更來源與固定種子圖譜。這是模組分析讀檔次數，不是總 CI 執行時間、瀏覽器網絡請求或帳單減幅；不改前端 runtime、正式研究數據及發布、備份與安全政策。

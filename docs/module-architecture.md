# 前端模組架構 v1.0

重構目標：把原約 5,217 行、373 KB 的 index.html 拆成頁殼、資料、分析服務、共用 UI 與功能模組。保留 GitHub Pages 靜態部署、繁中 UI、目前的資料語義、使用者本機儲存與已驗證的互動路徑。不升級框架，不接外部 API，不發布待覆核資料。

## 目錄與責任

```text
index.html                       靜態頁殼；導覽、入口、腳本和樣式清單
styles.css                       既有預編譯工具樣式（保留）
data/                            資料目錄、研究內容、純分析及資料契約
  catalog.js                      正式基本身分及指標目錄
  illustrative-*.js               教學資料及研究內容
  official-observations.js        正式統計各狀態分區
  evidence-registry.js            Source / Citation / Claim 登記
  evidence-contracts.js           資料契約驗證與發布投影
  observation-repository.js       資料模式隔離及觀測存取
  comparison-engine.js            純比較引擎
  csv-export.js                   CSV 生成、安全及下載
  m12-retrieval.js                確定性研究檢索及引證
  ui-presets.js                   問題範例與故事教學模型
  research-*.js                   角度、覆蓋與階段驗收
app/
  core/
    state.js                      單一工作區狀態與預設值
    storage.js                    本機學習筆記、比較組合、小測儲存
    format.js                     數值及安全 HTML 格式化
    router.js                     路由、模式顯示、渲染與重新綁定
    events.js                     共享 IME-safe 輸入、各功能事件分派
    theme.js                      首屏主題與切換控制
    bootstrap.js                  唯一主程式啟動（主題首屏設定除外）
  services/
    comparison.js                 M03 與觀測存取／發布投影接駁
    research-report.js            M12 Markdown 報告和逐筆引證
  components/
    common.js                     主張標籤、抽屜、提示及教學閘門
    charts.js                     共用 SVG 數據圖表
  features/
    explore.js                    M01
    profile/
      index.js                    M02/M08 檔案、研究視角與教學閘門
      panels-economic-demography.js
      panels-living-finance-tax.js
      panels-resilience-institutions.js
      panels-future-capabilities.js   原有教學專題面板分組
    compare/
      index.js                    比較頁導覽及模式閘門
      data.js                     M03 數值、CSV 及指標檢視
      workspace.js                比較組合及手動年份
      institutions.js             M09 管轄區、比較、制度檢視
      institution-visuals.js      教育及醫療圖表
      history.js                  M10 時間軸及網絡
    research/
      index.js                    Research & Lab 導覽及模式閘門
      stories.js                  M04 主題故事、角色、步驟
      story-visuals.js            M04 專屬互動視覺
      scenario.js                 M05 定性情境
      causal-graph.js             M07 關聯圖
      resident-issues.js          M11 居民及全球議題
      assistant.js                M12 檢索 UI、報告入口、教師預覽
    learn.js                      M06 概念、小測、來源及覆蓋入口
  styles/
    theme.css                     原內嵌主題與共用樣式
coverage-matrix.js               100 角度獨立矩陣（保留原入口）
wdi-review.html / wdi-review.js  待覆核 WDI 獨立工作區（不載入主站）
scripts/site-manifest.js         Node 解析主頁實際腳本清單
tests/module-boundaries.test.js  獨立載入、啟動、路由與 IME 回歸
```

## 依賴及資料流

1. HTML 預先設定主題；資料目錄、契約、純引擎及 repository 依原腳本順序載入。
2. 狀態及共用格式化、服務／元件定義；各功能註冊渲染與事件函數。除主題首屏設定外，模組載入不解析主畫面、不綁定靜態事件。
3. bootstrap 統一綁定一次靜態導覽、讀本機工作區、更新頁頭並 render()。
4. render() 按 state.view 呼叫五個功能入口；比較及研究子頁由自身入口分派。渲染後 bindViewEvents() 呼叫各功能局部事件函數，僅在對應 DOM 存在時綁定。共享搜尋輸入保留 IME、焦點與游標。
5. 數據頁 → comparison service → observation repository → 已驗證發布投影／明示示範 → 純比較引擎 → 圖表、表格、CSV。M12 UI → m12-retrieval → 已發布契約；報告 → comparison service／契約。不可繞過資料模式邊界。候選目錄不作證據。
6. 本機儲存仍使用原 `gese_phase4_workspace_v1` 鍵與相同欄位、比較組合 ID；不須遷移或重置。

## 日常開發
- 新增／修正經濟體或指標：先維護 data/catalog 與資料契約／真實資料；不要把數字直接寫進畫面。
- 比較規則必須在純引擎維護；視覺或操作可改相應 feature、components，勿在畫面複製核心算法。
- 新增功能：在 app/features 下建檔；必要時在 router 或功能入口登記；index.html 增加一次本地腳本標籤並維持順序。HTML 只保留頁殼與清單。
- 新功能的動態事件放自身 feature 的 bind...Events；如有搜尋，共用 bindSearchInput。由 router 統一呼叫，避免重覆靜態綁定。
- 此階段採 classic scripts（傳統共享全域範圍），以保持既有 inline onclick 模板及直部署相容。檔案邊界不是 JS 命名空間或安全權限。不要引入模組載入時 DOM 動作或重複全域名稱；尚未採 ESM、bundler、lazy loading 或移除所有 inline event handlers。
- 修改相關 JS/CSS 後更新 index.html 引用的快取版本；不新增 CDN 或需要秘密金鑰的前端程式。
- 測試與驗收版本由實際 HTML 清單派生；切勿重複手抄腳本清單。新腳本自動納入驗收版本（生成版本檔與引用該版本的人工決定除外）。執行：

```sh
node scripts/acceptance-release.js --write
node scripts/acceptance-release.js
for f in tests/*.test.js; do node "$f" || exit 1; done
node scripts/export-evidence-schema.js
node scripts/validate-wdi-core.js
```

GitHub Actions 亦執行以上驗證（不自動寫入）。測試過關不等於資料內容已人工覆核；715 筆 WDI 待覆核記錄仍完全隔離。

# 世界經濟體與社會發展研究平台

Global Economy & Society Explorer 是繁體中文的跨學科研究及學習工具，以簡易官方數據查詢、趨勢分析及經濟體比較為優先。原生 ES Modules 靜態網站；不需伺服器應用程式或 npm 依賴。

## 日常使用

| 入口 | 用途 |
| --- | --- |
| [全球經濟體探索](https://lok274.github.io/global-economy-explorer/) | 經濟體資料、比較及研究；正式資料、估計、預測、教學模式分開 |
| [官方數據查詢](https://lok274.github.io/global-economy-explorer/wdi-review.html?query=1#simple-query) | World Bank WDI：65 個經濟體（另有歐盟聚合）、35 項指標；趨勢圖、同年地圖及進階比較 |
| [簡易成本預算](https://lok274.github.io/global-economy-explorer/finops.html) | 手動計算同幣別月度成本與餘額 |
| [簡易系統管理](https://lok274.github.io/global-economy-explorer/monitoring.html) | 監控、測試、安全、資料基線與進階工具 |
| [備份及復原](https://lok274.github.io/global-economy-explorer/recovery.html) | 核對備份與隔離復原 |

[數據查詢操作說明](docs/simple-wdi-query.md)。

## 開發與維護

- **唯一日常維護入口：[精簡操作手冊](docs/simplified-operations.md)**（本機預覽、改版、CI、正式核驗、更新與復原）。
- [開發規格](agent.md) · [配置及歷史 feature flags](docs/configuration-management.md) · [前端模組架構](docs/module-architecture.md)。
- [正式與教學資料隔離](docs/data-isolation.md) · [資料契約](docs/evidence-contracts.md) · [機器品質核驗及發布政策](docs/machine-quality-publication.md)。

正式研究數據與唯讀 WDI 查詢隔離；缺值不得用教學數值或估計填補。已登記原件、正式數據、來源、歷史 runtime 和備份復原規則保留。獨立真人／AI 覆核已退役，正式數據發布仍暫停。日常 CSV／研究報告下載已退役，不應由舊配置重新啟用。

## 歷史紀錄

Stage 75 將日常手冊與 runtime 入口維護集中，不代表新增功能或部署已完成。舊階段的完整說明、連結及歷史操作可在 [Stage 74 README（固定 Git 版本）](https://github.com/lok274/global-economy-explorer/blob/bb7da1059ad033418f4ab2ef7bea5b1b404ce55e/README.md) 查閱；其中退役流程與舊數據狀態僅供歷史參考，須遵循現行政策。

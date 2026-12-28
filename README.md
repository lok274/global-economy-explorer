# Global Economy Explorer

繁體中文的世界經濟地圖、WDI 數據探索與經濟體檔案。以原生 ES Modules 提供靜態網站。

| 入口 | 用途 |
| --- | --- |
| [世界地圖](https://lok274.github.io/global-economy-explorer/) | 搜尋 170 個經濟體，查看 112 項指標、趨勢、原值及同年比較。由地圖卡片開啟經濟體檔案。 |
| [安全](https://lok274.github.io/global-economy-explorer/security.html)及[備份復原](https://lok274.github.io/global-economy-explorer/recovery.html) | 驗證正式資料檔案及備份復原紀錄。 |

13 個經濟體提供既有研究資料與覆核狀態，其餘提供 WDI 基本檔案。舊查詢頁和舊研究平台的網址均導向世界地圖。資料治理控制台連到獨立的 [WDI 資料覆核](https://lok274.github.io/global-economy-explorer/wdi-review.html?review=1)。

[操作說明](docs/simple-wdi-query.md) · [WDI 快照與發佈](docs/wdi-snapshots.md)

## 開發與維護

- **唯一日常維護入口：[精簡操作手冊](docs/simplified-operations.md)**（本機預覽、改版、CI、正式核驗、更新與復原）。
- [開發規格](agent.md) · [配置及歷史 feature flags](docs/configuration-management.md) · [前端模組架構](docs/module-architecture.md)。
- [正式與教學資料隔離](docs/data-isolation.md) · [資料契約](docs/evidence-contracts.md) · [正式研究數據匯入與發布](docs/publication-pipeline.md) · [WDI 機器品質核驗政策](docs/machine-quality-publication.md)。

正式研究數據與唯讀 WDI 查詢隔離；缺值不得用教學數值或估計填補。已登記原件、正式數據、來源、歷史 runtime 和備份復原規則保留。獨立真人／AI 覆核已退役，正式數據發布仍暫停。日常 CSV／研究報告下載已退役，不應由舊配置重新啟用。

## 歷史紀錄

Stage 75 將日常手冊與 runtime 入口維護集中，不代表新增功能或部署已完成。舊階段的完整說明、連結及歷史操作可在 [Stage 74 README（固定 Git 版本）](https://github.com/lok274/global-economy-explorer/blob/bb7da1059ad033418f4ab2ef7bea5b1b404ce55e/README.md) 查閱；其中退役流程與舊數據狀態僅供歷史參考，須遵循現行政策。

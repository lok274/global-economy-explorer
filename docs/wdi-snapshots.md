# WDI 探索快照及 Pages 發佈

Stage 130 首頁按螢幕距離聚合相鄰的經濟體點位。每個群組可以放大並開啟經濟體清單。搜尋、地區篩選和比較名單沿用原有目錄。

## 網頁讀取

同一頁面最多同時下載兩個分片。三項概覽指標共用一個核心分片，其他指標按需排隊。暫時逾時或連線失敗的分片可重試一次，同版本的已驗證分片可在圖表、原值及比較中重用。

## 雙週資料更新

- 隔週星期一 05:30 UTC 嘗試重抓全量 WDI。GitHub Actions 每週觸發，按固定 UTC 週次判斷該週是否執行。跳過的週不向世界銀行查詢。可在受信任的 `gh-pages` 手動啟動首批擷取或重試。
- 每批按 WDI 指標分頁抓取，過濾至 170 個經濟體和 112 項指標，年份從 1960 到擷取當年。來源在擷取中途改版、分頁不完整、欄位不符或逾時重試用盡，均保留已發佈版本。
- 快照保留原值、零值、缺值、缺列、F 標記及附註。來源更新日和擷取時間分開。分片內包括無任何觀測的目錄組合。按經濟體保存三項常用概覽指標，其餘指標分組按需取得。
- 發佈站的 `wdi-source.json` 指定本分頁使用的快照版本。快照模式只從同一網站讀取，可以重試暫時失敗的分片。原始來源連結仍指向世界銀行。版本檔案和清單只含公開 WDI 探索資料，與正式紀錄、正式發布帳本及其凍結來源分開。

## 預覽、首次切換與復原

1. 先跑研究驗收、來源安全檢查、Chromium 和備份復原。用 `node scripts/wdi-snapshots/collect.js --refresh NEW_CACHE` 擷取首批，再用 `node scripts/wdi-snapshots/collect.js --verify CACHE` 查驗。以 `node scripts/wdi-snapshots/pages.js COMMIT CACHE NEW_SITE` 從精確乾淨提交生成同站預覽。Pages 候選保留現有公開網址和歷史 runtime，另加獨立的快照目錄。
2. 工作流程在預設分支可用後，手動執行 **WDI snapshots and Pages**，選擇 refresh 且不選 publish。已有完整驗證的首批快照也可用名為 `wdi-snapshot.zip` 的 GitHub 預發行附件匯入。附件只封裝 `latest.json` 和該版本目錄，標籤為 `wdi-seed-<版本>`。手動提供 `bootstrap_version` 和附件的 `bootstrap_sha256`，並關閉 refresh。工作流程會重新驗證附件及快照，並保存已驗證的快照給後續發佈使用。以完整快照及候選套件檢查正常桌面、320 px、390 px、舊網址導向地圖、正式研究、安全及復原入口。正式切換確認前，分支託管沿用顯式的 legacy 資料模式。
3. 首批快照就緒、正式上線獲確認後，在 GitHub Pages 改用 GitHub Actions，設定儲存庫變數 `WDI_PAGES_ACTIVE=true`，然後手動選擇 publish。部署需要同一個 `gh-pages` 提交的研究驗收成功。部署職務只取得 Pages 和 OIDC 權限。保留首批快照後，合併後的驗收成功及隔週快照更新均可觸發發佈。
4. 每個成功候選保留目前和上一批完整快照，並保留可重建的 Pages 候選。更新失敗時查看 Actions，公開站繼續提供已發佈的完整版本。若首次切換未完成，可移除變數並恢復 Pages 的 `gh-pages` 分支來源。程式回退在受信任分支以審查過的回退提交重建，沿用已驗證快照。

## UN population pyramid

The same fortnight gate also checks WPP 2024. The separate population cache contains all 169 catalog economies and the official EU-27 aggregate (LocID 1551). The January 2026 interim file replaces all 151 years for Togo. Each year contains 21 age groups and two population counts. The interface opens at the 2023 estimate and labels 2024–2100 as medium projections.

The pipeline checks the official download catalog and both pinned files. It reuses verified releases on conditional responses or a source failure, retains one preceding complete version, and validates the cache again when assembling Pages. A changed upstream file needs a review of the source digest and coverage before adoption. Pages includes the public population pointer and per-economy shards. Opening the chart reads these same-origin assets. Year and unit controls use the data already loaded.

On the first Pages build, the pinned WPP seed commit supplies the already verified cache from the repository's seed tag. The workflow reads only the archive from that commit and verifies its digest, exact member list, population version and every shard before installing it. Scheduled refreshes thereafter use the latest trusted Pages cache.

For an offline rehearsal, run the following with the original UN downloads and an empty output location. The first command verifies the two source digests. The second builds a local Pages candidate from the clean checked-out commit.

```sh
python3 scripts/wpp-snapshots/collect.py import /path/to/new-population-cache /path/to/base.csv.gz /path/to/interim.zip
node scripts/wdi-snapshots/pages.js "$(git rev-parse HEAD)" /path/to/verified-wdi-cache /path/to/new-pages /path/to/new-population-cache
```

[UN data and interim update](https://population.un.org/wpp/assets/downloads.json) · [WPP 2024 methods and attribution](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf)

## 研發支出缺值覆核

2026 年 11 月版 UNESCO UIS `EXPGDP.TOT` 的 65 筆候選值，均符合原先 WDI 快照的缺值位置。固定查詢使用 API 版本 `20261207-ffe9f8e4`，覆核紀錄保存原始回應 SHA-256、UIS 附註、可比來源、各地統計網站及查核結果。WDI 與 UIS 指標均以全境執行部門的境內研發總支出佔當期 GDP 百分比為口徑。[逐筆覆核及來源](wdi-rd-review.json) · [World Bank 指標定義](https://api.worldbank.org/v2/indicator/GB.XPD.RSDV.GD.ZS?source=2&format=json) · [UIS 固定版本](https://api.uis.unesco.org/api/public/data/indicators?indicator=EXPGDP.TOT&start=2020&end=2025&geoUnitType=NATIONAL&footnotes=true&version=20261207-ffe9f8e4)

先核對統計機構原始發布，以及 Eurostat 收錄的各國統計機構申報與 OECD MSTI。61 個候選經濟體均記錄所查的官方機構及網址。只有同一經濟體、資料年、支出範圍及單位相符，且可比來源與 UIS 相差不超過 0.05 個百分點的資料，才納入探索補充。比較的來源都記錄在清單內。資料明示覆蓋不全、定義不符或時間序列斷點時保留缺值。比較來源有暫定或估計註記也會保留相應狀態。[Eurostat 方法及國家申報](https://ec.europa.eu/eurostat/cache/metadata/en/rd_esms.htm) · [OECD MSTI](https://www.oecd.org/en/data/datasets/main-science-and-technology-indicators.html)

| 覆核結果 | 筆數 |
|---|---:|
| 納入探索補充 | 34 |
| 未取得口徑相符的同期數值 | 10 |
| 可比來源間的版本差異大於 0.05 個百分點 | 9 |
| 部門或地區覆蓋不全 | 8 |
| 定義差異或序列斷點 | 4 |

納入的 34 筆涵蓋 31 個經濟體。17 筆標為暫定、2 筆為估計，15 筆無暫定或估計標記。例如加拿大 2025 年採用 UIS 的暫定值 1.80538%，加拿大統計局同年兩張原始表得 1.83724%。愛爾蘭的 UIS 2024 年值為 1.37804%，Eurostat 的 1.59% 超出門檻，先保留缺值。哈薩克統計局 2025 年全國占比為 0.16%，並標明採用暫定 GDP，UIS 的 0.16388% 因此保留暫定標記。[哈薩克統計局全國比重表](https://stat.gov.kz/api/iblock/element/68808/file/en/) · [加拿大研發表](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2710027301) · [加拿大 GDP 表](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3610022201)

每次雙週 Pages 候選生成時，先驗證 WDI 全量快照，再用逐筆覆核紀錄生成同站的版本化 UIS 補充分片。當新版 WDI 提供數值（包括零值或 F 觀測）時，該年自動以 WDI 為準。瀏覽器查詢有候選缺值的研發支出時才讀取補充分片，同一路徑重用已讀結果。分片遺失或無法驗證時，查詢仍可使用 WDI。圖表、摘要和原值顯示補充來源及狀態。未來採用新的 UIS 版本時，先更新逐筆覆核紀錄，部署端按同一方式生成分片。

## 加拿大研發支出的變化拆解

加拿大的研發支出圖表下方可展開「解讀變化」。預設比較 2024–2025 年。自訂年份時採用圖表的起訖年，若缺少已核對的官方數值，面板會列出缺漏和切回預設年份的按鈕。網站比重沿用當前 WDI／UIS 查詢結果及其版本。重算使用以下統計局原表的全國年度、當價百萬加元數值。四筆原表資料的 `STATUS` 和 `SYMBOL` 欄均空白。

| 數列 | 發布版本 | 2024 | 2025 |
| --- | --- | ---: | ---: |
| 研發支出總額 `v13682131`，所有出資及執行部門、所有科學 | 2026-12-01 | 59,324 | 59,659 |
| 支出法 GDP `v62787312`，市場價格 | 2026-11-05 | 3,109,092 | 3,247,208 |

原表版本可透過官方下載檔的 SHA-256 核對。研發支出 ZIP 為 `947bb63ce5649d048aab43079ccc7f4963a54dac3ef9568df32c2098f39d5c7d`，GDP ZIP 為 `fc1af9b0de0ba21ba5de85beaba358f3ffad710a3361188887ec7497da66edf8`。面板使用的摘錄保存在程式模組中，不需要額外查詢官方網站。[研發支出表 27-10-0273-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2710027301) · [GDP 表 36-10-0222-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3610022201)

比重為研發支出除以 GDP 乘以 100。把研發支出、GDP 依兩種順序分別換成期末值，再將每項在兩種順序中的百分點差值取平均。兩項平均貢獻加總等於官方比重的變化，計算以未四捨五入的值為準。

## Stage 136 各地研發支出原表

覆算只使用同一經濟體、曆年、全境全部門境內研發總額與當價 GDP。金額先統一為同一貨幣單位。優先選取核對時網站與兩張原表均有資料的最近兩個連續年份。若本地原表有較新年份，可另選該年，網站比重留空。切換年份沿用既有查詢，展開面板不會向外部統計網站發送請求。官方摘錄獨立於雙週 WDI 快照，更新前須重新核對表註、統計範圍、版本及年度。

以下為 2026-12-26 擷取版本及原始檔 SHA-256。無標記不代表已定稿。香港政府統計處的目錄更新日按 UTC 記錄。

### 香港 HKG

香港政府統計處，2018–2025 年，百萬港元。2018 年起計入研發設施的隱含使用成本。

- [研發 710-86001 · 2026-12-23 更新目錄](https://www.censtatd.gov.hk/api/get.php?id=710-86001&lang=en&full_series=1) `35d2a6cb6075136b55befbaa05fb87e6b25bad893a385b30c730570aa0476799`
- [GDP 310-31001 · 2026 年 11 月版](https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1) `9dcea6c2d728df11ce8069efb76c3d4b101f7566bb8303e465525b1de4af0453`

### 中國內地 CHN

中國國家統計局，2021–2025 年，億元人民幣。年鑑已按更新後的 GDP 修訂研發比重。

- [研發《中國統計年鑑 2026》表 20-1](https://www.stats.gov.cn/sj/ndsj/2026/html/E20-01.jpg) `bd53068f29e7f024f55b67663e9ffcdadeb2d74ca33a50d35b7d3f8a8169081c`
- [GDP 同版表 3-1](https://www.stats.gov.cn/sj/ndsj/2026/html/E03-01.jpg) `3a624cd69559012c4a2293022d70320747bd779076c141bcb171d55a68cf3f40`

### 哈薩克 KAZ

哈薩克國家統計局，2018–2025 年，百萬堅戈。GDP 採用當價生產法全年總額。

- [研發 68803 · 2026-04-01](https://stat.gov.kz/api/iblock/element/68803/file/en/) `8d6d12d77308bed435649b4c6e6076b58708840740a3ef44cc378cb384010758`
- [GDP 44207 · 2026-11-17](https://stat.gov.kz/api/iblock/element/44207/file/en/) `84fa8923d2304d6772e04ba9aa31f79b8302343ab2fd949643a087fa8b8480e3`
- [公布比重 68808 · 2026-04-01](https://stat.gov.kz/api/iblock/element/68808/file/en/) `57a21642da214c2330a3221fe4c2ff05575bbfd1abd8a10edc2a86111696146e`

### 阿塞拜疆 AZE

阿塞拜疆國家統計委員會，2018–2025 年，百萬馬納特。研發總額包括經常及資本支出，原表以千馬納特列示。

- [研發表 2.6.3 · 2026-12-26 擷取](https://www.stat.gov.az/source/education/en/002_6.3en.xls) `a775b93226d30aee7e4407a9d15c68b5f4e33dc358e5b4014d162ea508624fe9`
- [GDP 表 27 · 2026-12-26 擷取](https://www.stat.gov.az/source/system_nat_accounts/en/027en.xls) `12d39ea46759bc654970ac383303214e0ba08a28cbc4d6a27660049263872a23`

### 新加坡 SGP

新加坡統計局 SingStat，2018–2024 年，百萬新加坡元。研發來自 A*STAR 全國調查，GDP 採當年市價。

- [研發 M081331 · 2026-11-24](https://tablebuilder.singstat.gov.sg/api/table/tabledata/M081331) `8bc080bcaa1aa011c8fe3d55ce80630bd6d394a78dc3e8c0c8bdaf9c033216f8`
- [GDP M015731 · 2026-02-10](https://tablebuilder.singstat.gov.sg/api/table/tabledata/M015731) `9da77994b29fd850cd53674f22c46c2b8835a2c3995444199d8fe027b8878ac8`
- [比重 M085891 · 2026-11-23](https://tablebuilder.singstat.gov.sg/api/table/tabledata/M085891) `138561e037f9b282612ae21ad750260b91c277c946d46a6b6ef41acf0731e5f6`

### 德國 DEU

德國聯邦統計局，2023–2024 年，百萬歐元。2023 年起企業部門改用統計企業作呈報單位。GDP 原表以十億歐元列示。

- [研發部門總表 · 2026-03-27](https://www.destatis.de/EN/Themes/Society-Environment/Education-Research-Culture/Research-Development/Tables/research-development-sectors.html) `f2d99f003fffccffc30d1e3e65932e1d0e6adb35f0767f4ad61ed41bf0df2e29`
- [GDP 81000-117 · 2026-11-25](https://www.destatis.de/DE/Themen/Wirtschaft/Volkswirtschaftliche-Gesamtrechnungen-Inlandsprodukt/Publikationen/Downloads-Inlandsprodukt/statistischer-bericht-2180120.xlsx?__blob=publicationFile&v=32) `d3cc295114df9a69456131f20677c767075c19139432ed5eb558159cbc48e49f`

美國 NCSES 的國內序列可獨立覆算，但 UIS 標示與 Frascati 方法不同，2023 年另有斷點。英國 ONS 表 5 與註 4 指定的 2026-03-31 財政部曆年 GDP 未能重現同一比重。兩地均暫不啟用。

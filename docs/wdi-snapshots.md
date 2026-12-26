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

## Stage 137–138　研發比重的共同年份與原額

在地圖中選擇「研發開支佔 GDP 比重」，展開「解讀變化」。原額及版本集中在 `review/rd-tables.js`，僅在開啟研發解讀時載入。支援名單在 `review/change-model.js`，測試檢查名單與原表一致。共有 22 個經濟體、97 組年度原額。每次查詢在範圍內尋找網站比重及官方原額齊備的最近兩個連續年份，排除缺值及 F。網站未能提供完整配對時，另列已核實的官方年份，明示網站缺值或超出範圍。自訂年份不自動換年。資料來源保留各自版本，官方原額只用於覆算。

### 摩爾多瓦與毛里裘斯

- 摩爾多瓦採 [國家統計局研發活動表 5](https://statistica.gov.md/index.php/ro/activitatea-de-cercetare-dezvoltare-in-anul-2025-9454_62421.html) 的境內研發經常及資本支出，以及 [2026 統計年鑑表 13.20](https://statistica.gov.md/files/files/publicatii_electronice/Anuar_Statistic/2026/13_AS.pdf#page=26) 的當價 GDP。2024、2025 年分別為 699.1 / 323932、825.6 / 353521，均以百萬列伊計。研發調查地域及活動範圍見註 1、3、6。研發公告的 GDP 尚屬暫定，覆算依年鑑，2025 年為第二次估算。
- 毛里裘斯保留 WDI 比重。[統計局 SDG 工作簿](https://statsmauritius.govmu.org/Documents/Statistics/By_Subject/SDGs/un_sdg_database_Yr10-Yr25_241126.xlsx) Goal 9 第 30 行註明截至六月的財政年度，沒有可核對的 2024、2025 年原額。[MRIC 調查](https://www.mric.mu/r-d-survey) 亦按財政年度進行。[國民帳表 1 修訂版](https://statsmauritius.govmu.org/Documents/Statistics/ESI/2026/EI1960/NAE_Sep26_071026.pdf#page=26) 已修訂曆年 GDP。取得同期間、同口徑的官方原額前不作貢獻拆解，亦不以比重反推原額。

### 歐盟統計局原表

另採 Eurostat 的[全國全部門境內研發總額與公布比重](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/rd_e_gerdtot?lang=en&sectperf=TOTAL&unit=MIO_NAC&unit=PC_GDP&sinceTimePeriod=1996)（2026-12-07）及[當價 GDP](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_gdp?lang=en&na_item=B1GQ&unit=CP_MNAC&sinceTimePeriod=1996)（2026-12-23）。逐表按 JSON-stat 維度索引配對 geo 和年份。分子 MIO_NAC、分母 CP_MNAC 均為百萬本幣。只納入兩項原額均為正、兩表及 PC_GDP 均無旗標或僅有 p，且覆算比重捨入至小數兩位後與 PC_GDP 相符的連續序列。逐項標記暫定值，未標狀態不表示已定稿。兩表均屬 Eurostat 版本，與 WDI 或 UIS 可有差異。

| 年份 | Eurostat 地區代碼 | 本幣 |
|---|---|---|
| 2022–2025 | ES、FI、FR、IT、PT、SI、EE、EL、SK、LV | 歐元 |
| 2022–2025 | PL、CZ、RO | 波蘭茲羅提、捷克克朗、羅馬尼亞列伊 |
| 2022–2024 | SE | 瑞典克朗 |

瑞典 2025 年以 233626.735 ÷ 6650753 覆算為 3.51279%，與表列 3.52% 不符，暫不延伸至該年。測試另存每地逐年 PC_GDP 對照值。

2026-12-26 取用的檔案 SHA-256 如下。網站內容或 API 回應更新後，須先覆核新版表註及單位。

| 來源 | SHA-256 |
|---|---|
| 摩爾多瓦研發公告 HTML | `1b8593a08411006d536811d6cc9af21d9c29824720b71ee3aab53099a761e0df` |
| 摩爾多瓦年鑑第 13 章 | `e5bb92767b4de174cc6fe6a8866f390c9ad9b3e0ff3cbf29ede689b88bebf0ff` |
| 毛里裘斯 SDG 工作簿 | `5b4cdd9868f07abdd82e89ae7fa1d5f92a561018b9779d207c4ba25da5c48a0f` |
| 毛里裘斯國民帳 | `ad2b2cab3f863d2ba93e25f6517c8097cb57382ffa39ee1defe0e01c2b558373` |
| Eurostat rd_e_gerdtot | `bcb73466a9ebdf037ee4ea8ffa6eb350c1ed829003d48f8dc8ed48ed0c33546b` |
| Eurostat nama_10_gdp | `70f3f149242a6b698fd03f87e2dde135ab4598d5993bb53da3784968fcb8197c` |

## Stage 139–141　解讀人均 GDP、貿易和人口變化

在地圖或 WDI 檔案中切換到下列指標，於圖表下展開「解讀變化」。只有展開後才補讀相關序列。沿用同一經濟體、範圍與 WDI 版本，預設選最近連續兩個完整年份，亦可自訂非連續起訖年。任一必要數值缺失或屬 F 時不補零。展開「查看原值及來源」可核對輸入值與連結。

- 人均 GDP 可選現價美元、2015 年不變美元或 PPP 現價國際元。以相應 GDP 除以正數總人口，依次替換分子與分母，再反向計算，兩次貢獻取平均。另列 WDI 人均數值的變化和重算差額。
- 貨物及服務進出口可選現價美元或佔 GDP 比重。差額為出口減進口，差額的變動等於出口變動減進口變動。總額為兩者相加。進出口總額達一億美元時，摘要金額換算為億美元，原值照列。比重的變化用百分點，順差或逆差的大小用正數呈現。選貿易佔比時另列 WDI 總比重變化。
- 選總人口、[年度人口增長率](https://databank.worldbank.org/metadataglossary/2/series/SP.POP.GROW) 或三個年齡層佔比。期內增幅為總人口差除以期初人口。期內年均複合增長率以期末除以期初人口，再取相隔年數的方根減一。WDI 公布的年度人口增長率以對數計算。分組人數由各年總人口乘該組佔比估算，列明與總增減的餘差，不推算出生、死亡或遷移成因。

執行 `node tests/canada-rd-interpretation.test.js` 可重驗這些計算。自動化測試沿用現有 CI 入口，不寫入正式研究資料。

## Stage 142　勞動市場變化分析

在世界地圖或經濟體的 WDI 檔案中，選擇以下指標並展開「解讀變化」。沿用現有世界銀行 WDI 的 ILO 模型估計。選用同一經濟體、同一快照與相同更新日期的比率，不混合不同版本。只有展開時才補讀所需序列。預設比較各項皆有值的最近連續兩年，可自訂相隔多年的起訖年。缺值、未回傳、標為 F 或不在 0 至 100 範圍內的比率不參與計算。可在「查看原值及來源」核對未捨入的輸入值。

| 指標入口 | 解讀方式 |
|---|---|
| [就業人口比率](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.EMP.TOTL.SP.ZS)、[勞動參與率](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.TLF.CACT.ZS)、[整體失業率](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.UEM.TOTL.ZS) | 以 15 歲及以上人口為基礎，分列勞動參與率與失業率對就業人口比率變化的貢獻，另列與公布變化的差額。 |
| [青年失業率](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.UEM.1524.ZS) | 15 至 24 歲青年失業率減整體失業率。整體包括青年。 |
| 女性、男性失業率 | 女性減男性。各項分母為該組的勞動人口。 |
| 農業、工業、服務業就業佔比 | 顯示各業佔總就業的比重及變化，保留三項原值的合計。比重變化無法直接推算新增職位數。 |
| [受薪工作者](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.EMP.WORK.ZS)、[脆弱就業](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.EMP.VULN.ZS)佔比 | 分別列出兩項佔總就業的比重及變化。脆弱就業涵蓋自營工作者（沒有僱員）及無酬家庭從業員。兩類合計未必等於 100%，不據此推算其他類別或評定整體工作質素。 |

以 P、U 代表按百分數輸入的勞動參與率、失業率。重算就業人口比率為 P × (1 − U / 100)。先換 P 和先換 U 兩種次序各佔一半，得出參與率貢獻 ΔP × (1 − 平均 U / 100) 和失業率貢獻 −ΔU × 平均 P / 100。平均值採用兩個端點。兩項相加等於重算變化，公布變化與重算變化的差額另列。所有變化均用百分點表示，沒有推斷因果關係。

失業率比較同時列出帶符號的差額 D 和差距大小。差距變化採用 |D 終值| − |D 初值|。例如香港 2024 至 2025 年，女性減男性由 −1.266 變至 −1.074 個百分點，帶符號的差額增加 0.192 個百分點，差距收窄 0.192 個百分點。

執行 `node tests/canada-rd-interpretation.test.js` 可覆核 11 個入口、貢獻合計、差距正負轉換和缺值處理。此測試沿用原有 GitHub CI 步驟。

## Stage 143 — 所有經濟體及指標的歷年分析

在地圖選取經濟體或開啟其檔案，展開「全部指標分析」查看各分類的最新值及淨變化。點選指標會開啟「解讀變化」。也可直接從趨勢圖展開「解讀變化」，再選「完整歷年分析」。完整歷年只切換下方的走勢和相關對照，保留原有圖表、專題和比較設定。這些資料由瀏覽器按需讀取同一快照，不會寫回研究紀錄。

### 讀法及限制

- 自動比較採用所選範圍內首末兩個有值年份，逐項標明起訖。自訂起訖缺值時不改用其他年計算淨變化。未回傳、非有限值、空值及 F 預測值均排除，零和負數保留。單點只列原值，沒有觀測時標明無資料。UNESCO UIS 補充觀測保留來源和狀態。
- 中位數按有值年份計算。最大單年變化按絕對值選取，並列取最早一年。升跌、持平、最近一年變化只用相連曆年。百分率之差用百分點，指數之差用點。平均每年變化為淨變化除以相隔年數。
- 全部觀測為正的適用數列會列出累計變化和年均複合變化，分別為終值與初值之比減一，及該比值開相隔年數次方根後減一。利率、佔比等百分率、堅尼系數及淨流量不取此比值。實質增長率及 GDP 平減指數通脹率另在逐年齊備時，從起點下一年開始連乘各年的 1 加變化率。現價金額包含價格影響。
- 貸款與存款利率、商品出口與進口等 18 組對照依畫面列出的次序相減，只比較同一經濟體、同一版本、同一年的可用值。變化使用首末共同年份，只得一年時僅列差額。差額和同向變動均不能證明因果。
- 「通脹與購買力」以同一經濟體的 [CPI](https://data.worldbank.org/indicator/FP.CPI.TOTL) 終值除以初值得物價倍數。固定購買力的期末金額為原額乘以倍數，固定金額折回期初則除以倍數。這是整體指數換算，無法代表個人消費籃子或比較各地物價水平。通縮年份按有值的 [CPI 通脹率](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG) 小於零判斷，另對照同年 [GDP 平減指數通脹率](https://data.worldbank.org/indicator/NY.GDP.DEFL.KD.ZG)。
- 人口金字塔按 WPP 2024 男女各 21 個年齡組合計。每百名 15–64 歲人口對應的人數為 0–14 歲及 65 歲以上人口合計除以 15–64 歲人口，再乘 100。它只反映年齡結構。高齡人口佔比最遠回看十年，1950–2023 年估計和 2024–2100 年中位推算分開計算。

### 覆蓋核對

2026-12-24 擷取的 WDI 快照（更新日 2026-12-16，版本前綴 d38d06ef45f2）含 170 個目錄項目，包括歐盟總計。112 個指標共 19,040 個組合。1960–2026 年有 780,512 個可用觀測，其中 34 個來自 UIS。個別指標實際截止年份不同。

| 期間 | 至少兩筆 | 僅一筆 | 無可用值 |
| --- | ---: | ---: | ---: |
| 2017–2026 | 17,643 | 209 | 1,188 |
| 1960–2026 | 18,258 | 89 | 693 |

完整歷年有 18,053 組至少有兩個相連年份，其餘 205 組多筆觀測只能作跨期比較。以上為特定快照的盤點結果，更新後可變動。完整歷年沿用每次最多 40 年的讀取限制，按次序串接。未混合其他快照或用缺值補零。

執行 `node tests/canada-rd-interpretation.test.js` 可連同原有專題測試重跑全目錄合成案例、跨期分段、同年配對、極端值、物價和人口年齡組界線檢查。

## Stage 144 — 跨經濟體比較及綜合經濟分析

在世界地圖選取經濟體或開啟 WDI 經濟體檔案，展開「跨經濟體比較」。面板顯示當前指標，並提供獨立的年份、指標和比較組選單。自訂期間採用結束年，該年缺值會如實顯示。自動期間先取所選經濟體在範圍內的最近有效年，缺值時採用範圍內有其他個別經濟體資料的最近一年。如整段沒有資料，會顯示範圍末年或快照截止年。選單可另查快照內各年，無須改動上方趨勢圖。

### 如何閱讀排名

| 比較組 | 成員及限制 |
| --- | --- |
| 全球 | 169 個個別經濟體。歐盟合計可對照全球，但不入樣、不排名。 |
| 所屬區域 | 使用網站現有六個區域分類。這是該組可用數值的簡單平均，每地權重相等。 |
| 同類經濟體 | 以同年名義 GDP 和人均 GDP（現價美元）均為正的經濟體作候選。兩個數值各取自然對數，分別相減後以歐氏距離排序。選最接近的五地或全部可用候選中較少者，再加入本地。同距離按代碼升序。任何一項輸入不合要求時，該地無法建立同類組。 |

選定組員後，選取指標缺值不會以其他地區或年份補位。僅按該年同組有值、非 F 的未捨入原值計算平均、中位數和名次。零及負數保留。每列可前往地圖及查閱 WDI 原值或 UIS 補充資料，缺值地區另列。數值由高至低排列，同值並列並跳位，例如 1、1、3。同值者按代碼穩定排列。

百分位 = 100 ×（較低筆數 +（同值筆數 − 1）÷ 2）÷（樣本數 − 1）。單一最高值為 100，單一最低值為 0，全組同值時為 50。少於兩筆不列名次和百分位。名次表示數值相對位置，遇到 CPI 基期指數、國家貧窮線、現價金額等，須按統計口徑解讀。年度樣本會隨資料覆蓋改變。

### 綜合摘要和增長與通脹

- 按比較組顯示實質 GDP 增長、失業、貿易佔 GDP 比重、65 歲及以上人口佔比及各自與組內中位數的差距。按指標名稱可查其同年分布。
- 「相對優勢」和「值得關注」只檢視 14 項指標。預期壽命、互聯網使用、電力可及、基本飲水及衛生服務、成人識字、兩項疫苗接種、就業人口比率取較高為有利。整體及青年失業、五歲以下、嬰兒及孕產婦死亡率或比率取較低為有利。組內至少五地有值才比較。按有利方向換算百分位後，列出達 75 或不高於 25 的指標，每側最多三項，優先列出離中位位置最遠的項目。這是找線索的篩選條件，沒有計算綜合評分或推斷因果。
- 「全球增長與通脹」固定使用全部個別經濟體。按同一地區相鄰兩年的實質 GDP 增長率和 CPI 通脹率四筆有效值，區分兩項變化的四個方向。任一項不變單列持平，有缺值單列資料不足。點選類別可看名單，展開歷年狀態可切換年份。通脹回落仍可能伴隨物價上升。
- 以 2026-12-24 快照對照 2024 至 2025 年，150 地四項齊備。增長加快且通脹回落 47 地，增長放慢且通脹上升 31 地，同升 33 地，同跌 39 地，持平 0 地，另有 19 地資料不足。香港實質 GDP 增長率在 2025 年單項全球樣本有 163 地，排第 78。兩者的資料要求不同。

### 建置及驗證

Pages 建置以已核對的 WDI 快取和經核對的 UIS 補充值產生衍生檔案。目錄為 `wdi-benchmarks/<WDI 版本>/<UIS 版本或 none>/`，內含年份覆蓋及兩項增長率的 `index.json`，另按年輸出 `<年份>.json`。每檔最多 1 MiB，合計最多 32 MiB。索引由建置產生，不提交到研究資料目錄，不回寫來源快照。

展開後只取索引和當年檔案。切換同年指標及比較組不會重新抓取數據。關閉或切換查詢時取消請求，版本、年份、覆蓋數或資料格式不符可重試。直接使用舊版查詢模式時不提供此功能。執行 `node tests/canada-rd-interpretation.test.js` 重跑合成建置、排名、比較組、分類、失敗重試與過期回應測試。

## Stage 145　經濟表現及相對位置演變

在地圖或經濟體檔案選「跨經濟體比較」，設定比較指標、終年及比較組，再展開「排名與差距演變」。預設比較前一年。可按近 1、3、5、10 年，或指定快照內任何較早年份。近 5 年指起訖年相隔 5 年，例如 2020 至 2025。所有 112 項指標均可選。歐盟合計不參與排名，首年沒有更早年份可比較。

### 兩年的名次為何可能與單年不同

全球和區域沿用原有分類，同類組按終年的名義 GDP 及人均 GDP 選定，不因起年規模或缺值更換成員。每個指標只保留兩端都有有效值的經濟體，沿用 Stage 144 的原值、預測排除、UIS 補充、並列排名及百分位規則。起年或終年本地缺值，或共同樣本少於兩地時不計名次。展開「共同樣本、原值及來源」可查兩年原值、來源及未納入成員。

- 名次上移數 = 起年名次 − 終年名次。數值由低於另一經濟體變成高於它才計作超越，反向為被超越。涉及並列的變化另列，所以淨超越數有時與移動位數不同。只比兩端，無法據此確認中間哪年發生交叉。
- 差距 = 本地數值 − 同一固定樣本的中位數。用終年差距的絕對值減去起年差距的絕對值，負數為收窄，正數為擴大。百分比的差距用百分點。穿越中位數時，差距也可能擴大。失業率等指標的數值排名下降不一定表示表現轉差。
- 「優勢與弱項演變」獨立檢視 Stage 144 的 14 項指標，每項必須包含本地及最少四個其他共同成員。沿用有利方向，把失業率和死亡率的原百分位換成 100 減原百分位。兩端均達 75 屬持續優勢，從低於 75 變成達 75 屬新進優勢，兩端均不高於 25 屬持續偏低。分類只描述所選兩端的相對位置，不能推論中途一直維持相同狀態或判定因果。

### 歷年走勢

可切換排名、百分位及與中位數的差距。預設固定兩端共同樣本。中間年份只要有一位成員缺值，當年便不計算，圖線斷開。選「每年有值」則用整段期間每年均有值的成員重算所有年份，樣本及兩端名次都可能與上方不同。兩種模式均不以零補缺，也不逐年更換組員。

展開演變面板才讀取起年。另展開歷年走勢才讀取中間年份，最多同時讀三年，保留所選指標的中間年份資料。使用原有按年檔案並逐檔檢查版本、年份及覆蓋。關閉、切換指標、年期、經濟體或組別均會取消相關載入。載入失敗可重試，保留已成功讀取的兩端。無須新增資料收集工作。

以 2026-12-24 快照為例，2024 至 2025 年香港實質 GDP 增長率在 163 地共同樣本由第 107 名升至第 78 名，超越 38 地，被 9 地超越。人均 GDP（現價美元）則由第 18 名降至第 19 名，超越加拿大，被英國及以色列超越。數值和名次可向不同方向變動。

執行 `node tests/canada-rd-interpretation.test.js` 可重跑演變分析、缺值、同分、兩種樣本、資料來源、取消及重試測試。

## Stage 146　經濟韌性與復甦

在「跨經濟體比較」選擇經濟體和比較組別，再展開「經濟韌性與復甦」。可自行選擇基準年和截至年份，或用亞洲金融風暴（1996–2002）、全球金融危機（2007–2013）、新冠疫情（2019–2025）三段相同跨度的時期比較。名稱方便定位年份，不能據此把期內變化歸因於單一事件。

- 實質 GDP 及實質人均 GDP 採用 2015 年不變美元，圖中以基準年為 100，變化按百分比計。失業率和就業人口比率採用 ILO 模型估計，圖中顯示比率，變化按百分點計。各指標獨立計算，失業率上升或其餘三項下降視為轉差。
- 首次差於基準的年份為衝擊起點，之後首次達到基準或更佳的年份為首次恢復，兩年之差為復甦時間。全期均達基準、截至期末未恢復、資料不足分開顯示。另列最不利的按年變化、相對基準的最大不利差距、好轉後再次轉差，以及首次恢復後再度落後基準。首次恢復不代表其後一直維持。
- 全球及區域按既有分類比較。同類組按基準年的名義 GDP 和人均 GDP 選取最接近的五地與本地，之後缺值不補位。歐盟合計只供對照。只納入所選指標每年均有有效數值的成員。產出必須大於零，比率須介乎 0 至 100，缺值不補零或插值。
- 抗跌排名按基準年次年的變化由有利至不利排列，同值並列，少於兩地不排名。復甦分布只計次年已轉差的成員，保留尚未恢復者。較晚才轉差的經濟體可在成員表查閱起點及恢復年份。

以 2026-12-24 快照為例，2019–2025 年的實質 GDP 有 163 地具完整資料。2020 年有 133 地低於基準，其中 120 地在期內曾恢復，13 地到期末仍未恢復。香港在 2020 年收縮約 6.54%，2021 年回升後於 2022 年再度收縮，到 2024 年首次回到或高於 2019 年水平。實質人均 GDP 則在 2021 年首次恢復，2022 年再跌破基準。

展開面板才載入分析程式和所需年份，另展開危機比較才讀取其餘時段。每次最多同時讀取三年，沿用按年檔案的版本和覆蓋驗證。可查閱逐年原值和來源，切換選項時取消過期請求，失敗時可重試。分析全程在瀏覽器內進行，不寫入研究數據。

執行 `node tests/canada-rd-interpretation.test.js` 可重跑復甦計算、固定組別、延遲轉差、缺值、同分、載入、取消及重試測試。

## Stage 147–155　社會議題與政策比較

在地圖或經濟體概覽選取地區，再展開「社會議題與政策比較」。閱讀面板的選擇獨立於主查詢。更換主查詢或關閉面板會取消舊要求。議題文章可獨立閱讀，展開「逐年數據及跨地比較」才需要相符的年度快照。

### 147　由本地個案出發

169 個經濟體與歐盟合計各有一篇附來源的閱讀材料。可按地區、十個本地議題分類及關鍵字篩選。每篇分開列出來源記錄、可能受影響的人、其他解釋與驗證方法，並選出三項背景指標。韓國財閥、日本財團、香港高樓價及中國房地產各附四節深入閱讀。歷史研究有指定年期與適用人口，不可當作當期觀測。文章與七個分析角度分開，切換角度不會把別處的政策當作當地事實。

### 148–154　七個分析角度

| 階段 | 研究問題與算法 | 兩項政策個案 |
| --- | --- | --- |
| 148 | 企業集團與議價能力。工業增加值佔比除以工業就業佔比，分母須大於零。比值不能量度企業集中度。 | 韓國、日本 |
| 149 | 土地供應、租住與置業。輸入樓價相對年收入、首期比例、年利率、年期與儲蓄率，試算首期、儲蓄年期及等額月供負擔。 | 香港、新加坡 |
| 150 | 財富與階級流動。同年對照堅尼系數和實質人均 GDP。收入或消費分布不能直接推算淨財富。 | 巴西、墨西哥 |
| 151 | 升學機會。小學減初中完成率，單位為百分點。兩組學生並非同屆，差值不能當作輟學率。 | 英格蘭、智利 |
| 152 | 家庭結構與少子化。粗出生率減粗死亡率，顯示每千人口自然增減，沒有計入淨遷移。 | 德國、加拿大魁北克 |
| 153 | 勞工保障與就業分層。青年減整體失業率，單位為百分點。整體勞動人口也包括青年。 | 法國、韓國 |
| 154 | 公共資源分配。同年並列政府教育與醫療開支佔 GDP 比重。須另查採購記錄、服務覆蓋與實際成果。 | 格魯吉亞、烏克蘭 |

配對計算只採用兩地兩項皆有觀測的年份，列明共同年數、最早及最近可用年份與原值。住屋試算假設收入、樓價及利率固定，貸款按月攤還。零息時平均攤分本金，正首期而零儲蓄時無法由儲蓄達標。預填數字只作假設，試算不儲存亦不上傳。

### 155　比較政策、背景及證據

每個角度提供兩個有年份、適用範圍、成效記錄、來源與限制的政策個案。使用政策快捷鍵可一起選取兩地和涵蓋兩項政策的年份。按各自起始年，略過該年，以後兩年平均減前兩年平均。四個觀測須齊備，否則列明缺少年份。第 150、151 階段的政策快捷鍵分別先看實質人均 GDP、專上教育毛入學率，方便查閱完整年期。可另選同題或其他指標。全國數據不能代表局部計劃的參加者，前後差異也可能受其他政策、景氣和人口變化影響。不要據此推斷因果或排列政策優劣。

兩地比較可選全部 112 項指標。範圍從 1960 年至快照擷取年的上一年，含首尾共 2 至 40 年。摘要列出最近共同年份，起訖變化只用指定兩年，各地分開處理缺值。百分比的升跌以百分點表示。兩地變化之差按首選地減對照地計算，略去四個端點最大絕對值乘以四倍機器精度以內的浮點誤差。涉及歐盟合計、國家貧窮線或堅尼系數時不計跨地差值。缺值不補零，圖中斷線，逐年表保留原值、WDI 連結或 UNESCO UIS 補充來源與狀態。

沿用跨經濟體年度索引的版本、覆蓋及大小檢查。面板最多同時讀取三個年度檔，快取最多 40 年。若版本不符或讀取失敗，舊結果會清除，可重試。文章、政策註解及試算與正式研究數據分開，沒有新增數據收集或發布工作。

執行 `node --unhandled-rejections=strict tests/canada-rd-interpretation.test.js` 可連同既有分析測試核對文章覆蓋、來源、計算、缺值、圖表來源標記、按需載入、取消及重試。

## Stage 156　香港家庭經濟影響與利益分配

在地圖選取香港，或開啟 `wdi-review.html?economy=HKG`，展開「社會議題與政策比較」及「家庭經濟影響分析 · 香港四類住戶」。可從「本地個案與背景指標」或「房地產、土地制度與住屋負擔」進入。更換經濟體或分析角度會清除試算。原有的按揭試算及跨地比較各自獨立。

### 如何解讀官方資料

香港個案以 2023 至 2024 年的樓價和租金變化為背景，另列 2021 年人口普查的分布。市場指數、不同住戶組別及政策資料的觀察時間有別，不能從中推斷同一住戶在樓價下跌後的得失。準買家是置業意向，可能同時是租戶。四組不能相加為全港總數。

| 來源及位置 | 適用範圍和限制 |
| --- | --- |
| 差餉物業估價署《香港物業報告 2026》[表 14](https://www.rvd.gov.hk/doc/en/hkpr26/HKPR2026_Fullbook_TC.pdf#page=96)及[表 15](https://www.rvd.gov.hk/doc/en/hkpr26/HKPR2026_Fullbook_TC.pdf#page=97) | 全港私人住宅所有類別的年度租金及售價指數，1999 年為 100。售價剔除一手交易。年度指數變動與年末按年升跌可不同。 |
| 金管局 2025 年 3 月半年度報告[圖 4.21 及註 47](https://www.hkma.gov.hk/media/eng/publication-and-research/quarterly-bulletin/qb202503/E_Half-yearly_202503.pdf#page=38)及[圖 4.23](https://www.hkma.gov.hk/media/eng/publication-and-research/quarterly-bulletin/qb202503/E_Half-yearly_202503.pdf#page=39) | 2024 年底典型 50 平方米單位的模型、私人房屋住戶入息和負資產貸款估計。模型不能代替準買家實際收入或還款紀錄。 |
| 政府統計處《2021 年人口普查主要結果》[表 7.13](https://www.censtatd.gov.hk/en/data/stat_report/product/B1120109/att/B11201092021XXXXB0100.pdf#page=232)、[表 7.14](https://www.censtatd.gov.hk/en/data/stat_report/product/B1120109/att/B11201092021XXXXB0100.pdf#page=233)和[表 7.15](https://www.censtatd.gov.hk/en/data/stat_report/product/B1120109/att/B11201092021XXXXB0100.pdf#page=234) | 2021 年 6 月。私人租戶選整個單位或洋房，包括可在公開市場出售的前資助出售單位。供款戶選私人永久性房屋自置戶，剔除僅由非住戶成員付款者。全港住戶按收入分十組，剔除船艇住戶，各組分別列租金與還款的金額及比率中位數，無法交叉細分房屋類型。 |
| 同一普查[表 4.12](https://www.censtatd.gov.hk/en/data/stat_report/product/B1120109/att/B11201092021XXXXB0100.pdf#page=116)、[表 7.8](https://www.censtatd.gov.hk/en/data/stat_report/product/B1120109/att/B11201092021XXXXB0100.pdf#page=227)及[詞彙 46–61](https://www.censtatd.gov.hk/en/data/stat_report/product/B1120109/att/B11201092021XXXXB0100.pdf#page=340) | 按房屋類型列月入和面積。月入包括零收入住戶，付款額剔除零付款，比率亦剔除零收入。房屋面積剔除共用空間，公屋按室內樓面面積、私人永久性房屋按實用面積計。不得相減或用兩個中位數相除。 |
| [房委會 2024 年 7 月 19 日公布](https://www.info.gov.hk/gia/general/202407/19/P2024071900252p.htm) | 2024 年 10 月起的租金調整、首三個月寬免額外租金及「富戶」例外。這次檢討不能預測往後的租金。 |

### 試算假設及驗證

四個兩人家庭均為教學假設，使用名義港元。準買家和供款戶月入各 50,000 元，原樓價 600 萬元，起始年息 3%，新造或餘下年期為 20 年。準買家借更新後樓價的七成。現有供款戶欠款固定 480 萬元，物業淨值為更新後市值減欠款。兩者共用原有試算的等額月供公式。私人租戶和公屋住戶月入分別為 40,000 和 20,000 元，月租固定為 14,000 和 2,500 元。收入全數來自工資。每月付款除以當時月入得負擔比率。沒有把普查中位數當成四戶的輸入。

每次只模擬樓價下跌（0–50%）、按息上升（0–10 個百分點，即時全數調整）或工資上升（0–50%）。以原值計算，顯示時才四捨五入。零幅度保持原值，空白、越界或超過兩位小數時清除結果。沒有模擬續租、生活開支、稅費、補助、利率上限或銀行審批。情境範圍只供教學，不能視為預測或貸款資格。

資料以附來源的個案註解保存，和 WDI 快照、正式研究數據及發布流程分開。日後更新時逐表核對年份、範圍、原值及缺項。面板按需載入，試算不儲存或上傳輸入。執行 `node --unhandled-rejections=strict tests/canada-rd-interpretation.test.js` 及 `npm test`。另在手機和桌面核對來源、重設、經濟體切換、比較及重試。

## Stage 156 後續審查與故障處理

### 發布前檢查

- 全量擷取須為每項指標取得至少一個來自個別經濟體的非預測有效值。單一經濟體或年份可以缺值。歐盟合計及 F 預測不能單獨使檢查通過。零值照常計算。
- 有上一版時，同一指標的可用觀測數或有值經濟體數減少至少一半，或來源日期倒退，均停止更新。50% 是操作警戒線，用於識別大規模遺失。遇到來源口徑改版，先核對舊版和新版的涵蓋、年份及代碼，再決定是否另行調整。不要覆寫上一版。
- 啟用 Pages 後，合併驗收觸發的發布如找不到可信快取，工作流會明確失敗。維護者可按上文的首次匯入或更新步驟復原。上傳前另以實際輸出測試 WDI、地圖、年度比較、UIS 及已啟用的人口資料。工作流列出的 pagesFiles 和 pagesBytes 包含歷史資產及快照，與 CI 的三環境候選套件、瀏覽器首次載入分開計算。
- 舊分頁固定同一版本。若跨過更新，衍生年度索引或 UIS 檔案可能已輪替。先重試，若仍不成功，完整重新載入頁面以取得當前版本。不能將兩次快照的數值混合。

### 查詢與比較

- 研發補充暫不可用時，保留 WDI 原值、零值及回傳狀態，標示未核實，可重試。失敗結果不會進入五分鐘查詢快取。年度比較檔案可能仍有先前核實的 UIS 數值。原值表會按實際來源提供連結。
- 國家貧窮線和堅尼系數須留意統計定義，保留原值和各地自身的變化，不計不可比的跨地差距。判斷差距方向時，與來源數值尺度相稱的浮點誤差視為不變，來源數值本身不取整。
- 地圖選取經濟體後會同步網址，指標搜尋保留目前選項。智能比較優先顯示最近共同有效年份，手動期間保持指定範圍。

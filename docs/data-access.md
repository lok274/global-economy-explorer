> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

# 統一資料存取層 — 階段三
狀態：靜態 GitHub Pages 體系的 Repository / Provider 重構（階段四已加入按需載入）；不是新的資料審批或後端權限系統。

## 架構及責任

    app/features + app/components + app/services
        │ app/services/data-access.js（僅在此接駁 UI 資料模式）
        ▼
    data/repository.js (researchRepository)
        ├─ catalog         基本身份、定義、候選來源及研究角度
        ├─ teaching        明確 illustrative 模式的教學資料、查詢提示
        ├─ evidence        通過 Source/Citation/Claim/Observation 契約的發布投影
        └─ observations    按狀態隔離的觀測模型，供比較引擎及 latest 查詢
             ▼
    data/repositories/* + data/observation-repository.js
             ▼
    data/providers/static-*.js
             ▼
    原始資料檔（不直接被功能頁 import）

    M06 覆蓋／階段驗收 ── candidateInventory（只作候選內容盤點）
    WDI 覆核獨立入口 ── createStagingRepository().readWdiBatch()
                         └─ wdi-staging provider（本批次原始快照、SHA-256）
                         └─ draft transformer + evidence compiler

主站不依賴 staging provider；WDI 頁不依賴示範或正式發布登記冊。WDI 有自己獨立的異步存取路徑，故不把它掛入主站的 facade 造成不必要載入及混用。所有查詢回傳資料而非 DOM；資料模式由參數決定，Repository 不讀 app state。覆蓋及驗收渲染仍屬舊有模組，只有它們可讀候選內容盤點，不能把候選內容視為 Claim 或 Observation。

## 讀取介面

```js
import { researchRepository } from './data/repository.js';
const repo = researchRepository;
const profile = repo.catalog.getEconomy('IDN'); // 基本身份，不含示範數值
const indicator = repo.catalog.getIndicator('gdp_growth');
const sources = repo.catalog.sourceDirectory(); // 候選來源目錄，不是引證
const published = repo.evidence.publication(); // 共同通過契約的發布投影
const claims = repo.evidence.listClaims(['IDN'], 'reported');
const series = repo.observations.listEconomies('reported'); 
const latest = repo.observations.latest('IDN', 'gdp_growth', 'reported');
// 在 route 已完成 prepareTeachingGroups(['learning']) 之後：
const concepts = repo.teaching.read('CONCEPTS', 'illustrative');
const prompts = repo.teaching.sampleQuestions(); // 提問提示，不是證據
```

| Repository | Query | 回傳／失敗規則 |
| --- | --- | --- |
| catalog | listEconomies(), getEconomy(id), indicatorMap(), getIndicator(id) | 研究對象／指標定義；未知 ID 為 undefined |
| catalog | sourceDirectory(), getSourceCandidate(id), listModules(), listPerspectives(), listResearchAngles(), claimTypes(), teachingYears(), basicReviewDate() | 候選來源、目錄與教學年度；不能代替逐筆引證或正式期間 |
| teaching | read(key, mode), getById(key, id, mode), sampleQuestions(), quizItemCount() | 僅 illustrative 讀教學；正式／未知 mode 回空陣列或空物件；未知 key 為 undefined；提示獨立；小測分母需已載入 learning 分區；illustrative 未 prepare 則拋出載入錯誤，不曝露正式題目 |
| evidence | publication(), listObservations(mode), findObservations(mode, economyId, indicatorId, year), getObservation(mode, id), listClaims(ids, mode), resolveClaimCitations(claim) | 整份發布 bundle 經 runtime compiler；無效全封鎖；缺失不轉示範；僅發布主張定位引證 |
| observations | listEconomies(mode), getEconomy(id, mode), latest(id, indicator, mode) | 模式限定的比較模型／最新合資格記錄；未知 id 為 null，未知模式不產生資料；缺值不是零 |
| staging（獨立） | readWdiBatch()（Promise） | 驗證傳輸原始 bytes、SHA-256、契約，並確認發布投影為空；失敗拋出錯誤而不回傳草稿 |

正式模式 = reported / estimate / forecast 三者獨立；draft 和 illustrative 不是正式模式。比較引擎繼續負責年份、定義、統計範圍、版本、成員重疊、缺失等規則；CSV 和 M12 仍使用同一正式發布投影及既有精確引證檢查。M12 問答顯式傳 mode，報告指定年從已對齊結果讀取 requestedYear，不直接讀工作區狀態。

## 不可變快照、生命週期及 Provider 置換

- Repository 工廠複製 JSON-compatible 物件並遞迴凍結，隔絕原始物件及其他畫面的意外修改；正式 cache 只保存契約編譯結果（包含 invalid 診斷）；每頁生命週期只編譯一次。觀測投影按模式記憶並依來源快照身份重算，不共用模式資料。
- createCatalogRepository(read)、createTeachingRepository(read)、createEvidenceRepository(readBundle, context)、createObservationRepository({catalog,teaching,evidence})、createStagingRepository(provider) 支援獨立 Provider 注入。正式自訂 Provider 必須輸出 raw evidence bundle，仍執行編譯驗證，不接受任意預編譯發布物件。
- 目前 catalog/evidence 為同步靜態 Provider；teaching 使用 16 個固定白名單按需 import 的本地靜態分區，查詢需先由路由 prepare；WDI 採獨立 async 傳輸。若改 API / DB，先寫新 provider / async 初始化及 loading/error UI，再組裝 repository；不要讓各 M 模組自行 fetch，也不要一邊讀取靜態教學一邊當作正式缺值 fallback。
- 查詢值不可直接改動；使用副本作 UI 排序或轉換。若要更新資料，變更原始檔，重新驗證並發布新 release。沒有瀏覽器端寫入正式發布表、跨頁永久 cache、API token 或審批功能。GitHub Pages 公開檔案可被外部取得，模式隔離屬資料完整性而非身份授權。

## 新增或修改資料的路徑

1. 身份、定義、來源目錄、研究角度：修改對應 raw 檔，由 catalog provider 讀取。
2. 教學：修改對應 data/partitions/teaching 檔及 manifest 的明確具名映射。新資料不得加入正式模式；只允許候選盤點或示範查詢。
3. 正式：先獨立覆核、完成 Source/Citation/Claim/Observation 契約及版本，才可修改正式 registry/observations。不得從 staging 自動發布。
4. 新功能：透過 facade 查詢，不直接 import raw datasets 或 provider，不將候選內容當正式證據。
5. 測試：`node scripts/acceptance-release.js --write`，`npm test`（Node 22+），提交前確認模組圖及快照驗證。專用 `tests/repository.test.js` 驗證來源邊界、provider 注入、快照不變、狀態隔離、WDI SHA-256 及錯誤封鎖。WDI 原始 715 筆（712 有值、3 缺失）及覆核狀態未改變，正式發布仍為 0 筆。

查詢索引與分區清單、冷啟動範圍及維護規則見 [資料分區與索引](data-partitions.md)。正式索引只從契約發布投影建立，不直接讀取 raw/staging；分區與索引不是後端權限。

統一快取政策、失效介面及生命週期見 [快取管理](cache-management.md)。Repository 資料查詢按不可變快照依賴重用，正式 publication 同一快取世代整體編譯，正式／示範失效分隔；不同 WDI 讀取不保留已完成的草稿快取。

WDI 待覆核 provider 現限制於 ESM catalog 中的已登記批次（含 manifest SHA-256）；可透過批次 ID 明確選擇，未知 ID 封鎖讀取。ETL/CLI 不在主站或 WDI 瀏覽器依賴圖；只在建置端運作，產生 draft，無正式 Repository 寫入介面。詳見 [ETL](etl-pipeline.md)。

品質/覆核工作台只依賴已由 Staging Repository 驗證的快照，評級及封包檢查為獨立 pure module；瀏覽器只寫本機 batch/manifest hash 分隔的未驗證事件，不連接 Evidence Repository 或寫入正式資料。GitHub 身分核驗在建置端 CLI 進行，見 [品質覆核工作流程](quality-review-workflow.md)。

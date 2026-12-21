// Code-owned objectives for rehearsal, not a measured production SLA.
const LEGACY_POLICY='continuity-v1',POLICY='continuity-v2';
const OBJECTIVES=Object.freeze({checkpointAgeMs:24*60*60*1000,isolatedRestoreMs:60*60*1000});
// Bound logical restore expansion separately from physical, deduplicated backup payload.
const LEGACY_MAX_FILES=20000,LEGACY_MAX_TOTAL=320*1024*1024,LEGACY_MAX_MANIFEST=8*1024*1024;
const MAX_FILES=40000,MAX_TOTAL=640*1024*1024,MAX_OBJECTS=20000,MAX_OBJECT_BYTES=320*1024*1024,MAX_FILE=32*1024*1024,MAX_MANIFEST=24*1024*1024,MAX_REPORT=16384;
const CRITICAL=Object.freeze(['.github/workflows/research-validation.yml','.gitignore','README.md','agent.md','index.html','styles.css','package.json','scripts/run-tests.js','scripts/release-management.js','scripts/disaster-recovery.js','data/acceptance-release.js','data/publication-ledger.json','data/official-observations.js','data/evidence-registry.js','data/configuration/registry.json','schemas/contracts/registry.json','recovery.html']);
const RUNBOOK=Object.freeze([
 ['01','界定事故','記錄故障位置、觀測時間 UTC、影響及維護負責人。停止新的發布或資料晉升；已有事故時勿刪除舊檔。'],
 ['02','選擇復原點','核對來源 commit、成功 Actions、snapshot ID 與保存期限；用獨立私人 Git bundle 保留完整歷史。'],
 ['03','隔離復原','以新目錄復原並重算每個檔案 SHA-256；不執行匯入程式碼，不連接正式站。'],
 ['04','確認及修復','比較目前正式版本；以原有不可變資料、契約及設定歷史為基礎建立向前修復 PR，執行完整驗收。'],
 ['05','恢復服務','維護者審核及明確授權後使用既有部署；另作正式網站及功能驗收，再記錄實際 RPO/RTO、事件及改善。']
]);
const SCENARIOS=Object.freeze([
 ['GitHub Pages 中斷','保留服務狀態與已知正式版本；使用已驗證候選於本機提供唯讀研究參考，等待維護者決定替代託管。'],
 ['檔案損毀或誤刪','隔離復原已知快照，核對 Git 歷史和全部資料 bytes，不重新發布過時統計或覆核。'],
 ['設定／Runtime 回歸','使用 Stage 19 設定追加修訂及 Stage 20 向前修復 PR；保留舊 runtime。'],
 ['儲存庫失效／帳戶事件','從獨立私人 Git bundle 重建無遠端本機 checkout；另行恢復帳戶及主機，人工核驗權限。']
]);
const validTime=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
function assessment(createdAt,startedAt,elapsedMs){
 if(!validTime(createdAt)||!validTime(startedAt)||!Number.isSafeInteger(elapsedMs)||elapsedMs<0)throw Error('Invalid recovery measurements');
 const age=Date.parse(startedAt)-Date.parse(createdAt);
 return {checkpointAgeMs:age<0?null:age,checkpointTarget:age<0?'unknown':age<=OBJECTIVES.checkpointAgeMs?'within-target':'outside-target',isolatedRestoreMs:elapsedMs,restoreTarget:elapsedMs<=OBJECTIVES.isolatedRestoreMs?'within-target':'outside-target',productionRpo:'not-measured',productionRto:'not-measured'};
}
export { POLICY, LEGACY_POLICY, LEGACY_MAX_FILES, LEGACY_MAX_TOTAL, LEGACY_MAX_MANIFEST, MAX_OBJECTS, MAX_OBJECT_BYTES, OBJECTIVES, CRITICAL, RUNBOOK, SCENARIOS, MAX_FILES, MAX_TOTAL, MAX_FILE, MAX_MANIFEST, MAX_REPORT, validTime, assessment };

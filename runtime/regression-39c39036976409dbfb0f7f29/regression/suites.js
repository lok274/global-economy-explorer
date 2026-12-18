// Closed, code-owned regression inventory. No commands are taken from report files.
const REGRESSION_PROFILE = 'data-regression-v1';
const SUITES=Object.freeze([
 ['history','歷史 WDI 重播及固定指紋','scripts/regression-framework.js','--verify'],
 ['etl','ETL 管線及註冊快照','tests/etl-pipeline.test.js'],
 ['review','資料品質及覆核','tests/quality-review.test.js'],
 ['publication','正式發布 ledger 及隔離','tests/publication-pipeline.test.js'],
 ['isolation','全站正式／教學資料隔離','tests/data-isolation.test.js'],
 ['contract','Evidence 資料契約','tests/evidence-contracts.test.js'],
 ['schema','Schema 生命週期','tests/contract-lifecycle.test.js'],
 ['migration','版本分流及遷移演練','tests/evidence-migration.test.js'],
 ['comparison','跨經濟體比較','tests/comparison-engine.test.js'],
 ['retrieval','M12 引證式檢索','tests/m12-retrieval.test.js'],
 ['csv','CSV 匯出及試算表安全','tests/csv-export.test.js'],
 ['coverage','研究覆蓋及缺失狀態','tests/research-coverage.test.js'],
 ['repository','資料儲存庫與來源範圍','tests/repository.test.js'],
 ['lineage','資料血緣與來源追溯','tests/lineage.test.js'],
 ['metadata','元資料映射與目錄','tests/metadata-catalog.test.js']
].map(([id,label,file,...args])=>Object.freeze({id,label,file,args:Object.freeze(args)})));
export { REGRESSION_PROFILE, SUITES };

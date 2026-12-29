// Public repo / GitHub Pages classification. Logical publication status != confidentiality.
const path=require('node:path');
const PRIVATE_DIRS=new Set(['etl-output','migration-output','regression-output','configuration-output','release-output','recovery-output','incident-output','change-output','service-output','performance-output','finops-output','accessibility-output','hosting-output','.firebase','migration-lab-run','migration-lab-restore','review-results','publication-output','monitoring-output','security-output','security-backups','backups','private','secrets','credentials','.ssh','.aws','.gnupg','node_modules','__pycache__']);
const PRIVATE_FILES=/^(?:\.env(?:\..*)?|\.npmrc|\.netrc|\.pypirc|id_rsa(?:\.pub)?|id_ed25519(?:\.pub)?|credentials(?:\..*)?|service-level-assessment(?:-[a-z0-9_-]+)?\.json|frontend-quality(?:-[a-z0-9_-]+)?\.json|gese-workspace-backup(?:[- _.a-z0-9()]+)?\.json|gese-comparison-batch-audit(?:[- _.a-z0-9()]+)?\.json|gese-comparison-receipt(?:[- _.a-z0-9()]+)?\.json|hosting-(?:manifest|assessment|readiness-assessment)(?:-[a-z0-9_-]+)?\.json|firebase\.json|\.firebaserc|finops-(?:assessment|scenario)(?:-[a-z0-9_-]+)?\.json|performance-assessment(?:-[a-z0-9_-]+)?\.json|slo-sample(?:-[a-z0-9_-]+)?\.json|change-workspace(?:-[a-z0-9_-]+)?\.json|incident-workspace(?:-[a-z0-9_-]+)?\.json|secrets?(?:\..*)?|.*\.(?:pem|key|pfx|p12|kdbx|jks|sqlite3?|db|bundle|backup|bak|zip|tar|tgz|gz|7z))$/i;
const PUBLIC_ROOT=new Set(['README.md','agent.md','AGENTS.md','SECURITY.md','.gitattributes','.gitignore','.nojekyll','package.json','index.html','styles.css','coverage-matrix.js','wdi-review.html','wdi-review.css','wdi-source.json','wdi-review.js','governance.html','governance.css','monitoring.html','monitoring.css','security.html','security.css','lineage.html','lineage.css','metadata.html','metadata.css','contracts.html','contracts.css','migration.html','migration.css','regression.html','regression.css','configuration.html','configuration.css','release.html','release.css','recovery.html','recovery.css','incidents.html','incidents.css','changes.html','changes.css','services.html','services.css','performance.html','performance.css','finops.html','finops.css']);
const FORMAL=new Set(['data/reference-publication-ledger.json','data/reference-publication.js','data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js']);
const CONTRACTS=new Set(['data/evidence-active-router.js','data/catalog.js','data/quality-review.js','data/evidence-contracts.js','data/evidence-contracts-v2.js','data/evidence-contracts-v3.js','data/evidence-version-router.js','data/evidence-ui.js','data/research-angles.js','data/research-coverage.js','data/research-progress.js','data/comparison-engine.js','data/csv-export.js','data/repository.js','data/observation-repository.js','data/partition-inventory.json','data/acceptance-release.js','data/acceptance-reviews.js','data/ui-presets.js','data/m12-retrieval.js']);
const OPS=new Set(['data/governance-index.js','data/monitoring-baseline.js','data/security-index.js','data/security-integrity.js','data/lineage-index.js','data/metadata-index.js','data/contract-index.js','data/regression-index.js','data/configuration-index.js','data/app-configuration.js','data/build-environment.js']);
function validPath(p){return typeof p==='string'&&p.length<=320&&/^[A-Za-z0-9_.\/-]+$/.test(p)&&!p.startsWith('/')&&p.split('/').every(s=>s&&s!=='.'&&s!=='..')&&path.posix.normalize(p)===p}
function classify(p){
 if(!validPath(p))return 'blocked-path';
 if(/^series\/[a-f0-9]{64}\.json$/.test(p)||p==='data/hk-series.js')return 'public-contract';
 const parts=p.split('/'),name=parts.at(-1);
 if(parts.some(s=>PRIVATE_DIRS.has(s.toLowerCase()))||PRIVATE_FILES.test(name)||parts.includes('.git'))return 'private-never-commit';
 if(FORMAL.has(p)||p.startsWith('data/partitions/published/'))return 'public-formal';
 if(p.startsWith('data/imports/')||['data/wdi-batch-catalog.js','data/wdi-core-staging.js'].includes(p))return 'public-staging';
 if(p.startsWith('review-submissions/'))return 'public-review';
 if(p.startsWith('data/partitions/teaching/')||['data/illustrative-profiles.js','data/illustrative-research.js','examples/evidence-bundle.synthetic.json'].includes(p))return 'public-teaching';
 if(OPS.has(p)||p.startsWith('data/governance/')||p.startsWith('data/monitoring/')||p.startsWith('data/lineage/')||p.startsWith('data/metadata/')||p.startsWith('data/regression/')||p.startsWith('data/configuration/'))return 'public-operations';
 if(CONTRACTS.has(p)||p.startsWith('data/repositories/')||p.startsWith('data/providers/')||p.startsWith('data/partitions/')||p.startsWith('schemas/'))return 'public-contract';
 if(PUBLIC_ROOT.has(p)||/^(?:app|scripts|tests|docs|governance|review|monitoring|security|lineage|metadata|contracts|migration|regression|config|configuration|release|recovery|incidents|changes|services|performance|finops|runtime)\//.test(p)||/^\.github\/workflows\/[a-z0-9-]+\.yml$/.test(p))return 'public-code';
 return 'unclassified';
}
function mayPublish(p){return classify(p).startsWith('public-')}
const CLASSIFICATIONS=Object.freeze([
 ['public-formal','正式資料','所有人可讀；原有獨立覆核及授權才可晉升'],
 ['public-staging','公開待覆核及原始快照','所有人可讀；不是正式證據，絕非私人分區'],
 ['public-review','公開覆核封包','只可提交可公開的證據／理由；帳戶名稱及文字可能永續公開'],
 ['public-teaching','示範／教學','所有人可讀；與正式研究資料隔離'],
 ['public-operations','運營摘要及版本證明','所有人可讀；不保存憑證、私人筆記或未公開作業輸出'],
 ['public-contract','資料契約及索引','所有人可讀；資料可比性及引用契約'],
 ['public-code','程式、文件及測試','所有人可讀；禁止真實秘密或私人記錄'],
 ['private-never-commit','機密、私有或本機專用','禁止提交至公開儲存庫；移至受控私人儲存，瀏覽器未驗證本機狀態亦不作機密保存'],
 ['unclassified','未分類／不合法檔案','預設拒絕；須修訂資料分類及進行人工公開審查']
]);
module.exports={classify,mayPublish,validPath,PRIVATE_DIRS,PRIVATE_FILES,CLASSIFICATIONS};

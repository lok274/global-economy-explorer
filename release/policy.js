// Candidates only.
const LEGACY_RELEASE_POLICY='release-environment-v1';
const PRIOR_RELEASE_POLICY='release-environment-v2';
const INCIDENT_RELEASE_POLICY='release-environment-v3';
const CHANGE_RELEASE_POLICY='release-environment-v4';
const SERVICE_RELEASE_POLICY='release-environment-v5';
const PERFORMANCE_RELEASE_POLICY='release-environment-v6';
const FULL_HISTORY_RELEASE_POLICY='release-environment-v7';
const RELEASE_POLICY='release-environment-v8';
const PRODUCTION_URL='https://lok274.github.io/global-economy-explorer/';
const TARGETS=Object.freeze([
 {id:'production',label:'正式 Production',port:8122,purpose:'有界正式候選；不會自動部署',historicalRuntime:true},
 {id:'preview',label:'預覽 Preview',port:8120,purpose:'本機隔離預覽；禁止正式發布',historicalRuntime:false},
 {id:'development',label:'開發 Development',port:8121,purpose:'本機隔離開發；禁止正式發布',historicalRuntime:false}
].map(Object.freeze));
const PAGES=Object.freeze(['index.html','wdi-review.html','governance.html','monitoring.html','security.html','lineage.html','metadata.html','contracts.html','migration.html','regression.html','configuration.html','release.html','recovery.html','incidents.html','changes.html','services.html','performance.html','finops.html']);
const PAGE_MAIN=Object.freeze({'index.html':'app/core/bootstrap.js','wdi-review.html':'wdi-review.js','governance.html':'governance/console.js','monitoring.html':'monitoring/console.js','security.html':'security/console.js','lineage.html':'lineage/console.js','metadata.html':'metadata/console.js','contracts.html':'contracts/console.js','migration.html':'migration/console.js','regression.html':'regression/console.js','configuration.html':'configuration/console.js','release.html':'release/console.js','recovery.html':'recovery/console.js','incidents.html':'incidents/console.js','changes.html':'changes/console.js','services.html':'services/console.js','performance.html':'performance/console.js','finops.html':'finops/console.js'});
const ROOT_FILES=Object.freeze([...PAGES,'styles.css','governance.css','wdi-review.css','wdi-source.json','monitoring.css','security.css','lineage.css','metadata.css','contracts.css','migration.css','regression.css','configuration.css','release.css','recovery.css','incidents.css','changes.css','services.css','performance.css','finops.css','app/core/theme-prepaint.js','app/styles/theme.css','README.md','SECURITY.md','agent.md','package.json']);
const safePath=p=>typeof p==='string'&&p.length<=320&&/^[A-Za-z0-9_.\/-]+$/.test(p)&&!p.startsWith('/')&&p.split('/').every(s=>s&&s!=='.'&&s!=='..'&&!s.startsWith('.'));
function payloadPath(p){
 if(/^series\/[a-f0-9]{64}\.json$/.test(p))return true;
 return safePath(p)&&(ROOT_FILES.includes(p)||p==='app/core/archive-entry.js'||/^(?:data|schemas|docs|examples|review-submissions|runtime)\//.test(p))&&!/(?:^|\/)gese-(?:workspace-backup|comparison-receipt|comparison-batch-audit)[^/]*\.json$/i.test(p)&&!/(?:^|\/)(?:finops-(?:assessment|scenario)|frontend-quality|hosting-(?:manifest|assessment|readiness-assessment)|firebase)(?:-[a-z0-9_-]+)?\.json$/i.test(p)&&/\.(?:js|json|md|html|css|csv|txt)$/.test(p)&&!p.split('/').some(s=>/^(?:private|secrets|credentials|node_modules|release-output|recovery-output|incident-output|change-output|service-output|performance-output|finops-output|accessibility-output|hosting-output)$/i.test(s));
}
export { RELEASE_POLICY, FULL_HISTORY_RELEASE_POLICY, LEGACY_RELEASE_POLICY, PRIOR_RELEASE_POLICY, INCIDENT_RELEASE_POLICY, CHANGE_RELEASE_POLICY, SERVICE_RELEASE_POLICY, PERFORMANCE_RELEASE_POLICY, PRODUCTION_URL, TARGETS, PAGES, PAGE_MAIN, ROOT_FILES, safePath, payloadPath };

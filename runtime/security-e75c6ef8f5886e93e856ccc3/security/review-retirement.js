const WDI_PAGES_WORKFLOW='.github/workflows/wdi-pages.yml';
const WDI_PAGES_ACTIONS=Object.freeze({
 'actions/upload-pages-artifact':'56afc609e74202658d3ffba0e8f6dda462b719fa',
 'actions/deploy-pages':'d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e'
});

// Explicit retirement projection of the immutable original security baseline.
export function retiredReviewPolicy(baseline){
 const access=baseline.access.map(a=>a.actor==='獨立 GitHub 覆核者'||a.actor==='發布授權者'?{...a,authority:'已退役',scope:'歷史角色；無現行入口',operation:'不接受新覆核／授權'}:a.actor==='儲存庫維護者／部署者'?{...a,operation:'維護程式及部署安全；研究正式發布尚未啟用機器交易'}:a);
 const classifications=baseline.classifications.map(r=>r[0]==='public-formal'?[r[0],r[1],'所有人可讀；新正式交易暫停，待機器品質發布政策']:r[0]==='public-review'?[r[0],'歷史覆核封包','保留歷史；禁止新增封包，私人品質資料只在本機']:r);
 // Stage 55: only the WDI page may issue credential-free GETs to the fixed official API origin.
 const pages=baseline.pages.map(p=>p.page==='wdi-review.html'?{...p,policy:p.policy.replace("connect-src 'self';","connect-src 'self' https://api.worldbank.org;")}:p);
 // Stage 56: remove only the synthetic FinOps artifact upload action; pins and read-only permissions unchanged.
 // Stage 57: retire the synthetic SLO sample upload; the monitoring report and read-only checks remain.
 return {...baseline,access,classifications,pages,workflows:{...baseline.workflows,count:3,uses:17}};
}

function snapshotPagesPolicy(baseline){
 const policy=retiredReviewPolicy(baseline);
 // The read-only Pages build retains WPP with one more use of the pinned artifact uploader.
 return {...policy,workflows:{count:4,uses:23,pins:{...policy.workflows.pins,...WDI_PAGES_ACTIONS}}};
}
export {WDI_PAGES_WORKFLOW,WDI_PAGES_ACTIONS,snapshotPagesPolicy};

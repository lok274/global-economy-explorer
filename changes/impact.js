import { IMPACT_INDEX } from "./impact-index.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { digestText } from "../incidents/journal.js";
const POLICY='change-impact-v1', MAX_RECORDS=12000, MAX_BYTES=4*1024*1024;
const CHECKS=['tests','rollback','security','data','deployment','affected-pages'];
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const commit=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const exact=(o,k)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const safePath=p=>typeof p==='string'&&p.length<=320&&/^[A-Za-z0-9_.\/-]+$/.test(p)&&!p.startsWith('/')&&p.split('/').every(s=>s&&s!=='.'&&s!=='..'&&!/^(?:private|secrets?|credentials|node_modules|[a-z-]+-output|\.git|\.env(?:\..*)?)$/i.test(s))&&!/(?:^|\/)(?:(?:incident|change)-workspace|service-level-assessment|slo-sample|performance-assessment|finops-assessment|finops-scenario|frontend-quality)[^/]*\.json$|\.(?:pem|key|p12|pfx|db|sqlite|zip|backup)$/i.test(p);
const immutable=p=>/^(?:series\/|scripts\/runtime-deltas\/|runtime\/|schemas\/contracts\/evidence-bundle\/|data\/imports\/|data\/governance\/releases\/|data\/lineage\/|review-submissions\/[^/]+\.json$|data\/monitoring\/coverage-anchor\.json$|data\/regression\/baseline-[a-z0-9-]+\.json$|data\/configuration\/releases\/|performance\/baseline(?:-v[0-9]+)?\.js$)/.test(p);
const sort=a=>[...a].sort();
function computeImpact(records,index=IMPACT_INDEX){
 need(Array.isArray(records)&&records.length>0&&records.length<=MAX_RECORDS,'變更清單數量不合法');
 const known=new Map(index.files.map(([p,c,owners])=>[p,{c,owners}])),pages=new Set(),unknownPaths=[],protectedChanges=[],checks=new Set(['tests','rollback']),seen=new Set();
 let risk=0;const mark=(level,...codes)=>{risk=Math.max(risk,level);codes.forEach(c=>checks.add(c))};
 const normalized=records.map(r=>{need(exact(r,['path','status'])&&safePath(r.path)&&['A','M','D'].includes(r.status)&&!seen.has(r.path),'無效、私有或重複路徑');seen.add(r.path);return {path:r.path,status:r.status}}).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 for(const {path:p,status} of normalized){
  if(immutable(p)&&status!=='A'){protectedChanges.push(p);mark(2,'security')}
  const runtime=p.match(/^runtime\/([^/]+)-[a-f0-9]{16,24}\//);
  if(runtime){const page=({scope:'index.html',asset:'index.html',review:'wdi-review.html'})[runtime[1]]||runtime[1]+'.html';if(index.pages.includes(page)){pages.add(page);mark(1,'deployment','affected-pages');continue}}
  const row=known.get(p);
  if(!row||status==='D'){unknownPaths.push(p);index.pages.forEach(x=>pages.add(x));mark(2,'security','data','deployment','affected-pages');continue}
  row.owners.forEach(x=>pages.add(x));
  if(/^(?:data|schemas|config|configuration|security|release|recovery|\.github)\//.test(p)||/^(?:scripts\/|tests\/|package\.json$|\.gitignore$)/.test(p)||(p.startsWith('docs/')&&!p.endsWith('.md'))||row.c!=='public-code'){mark(2,'security','data','deployment');if(row.owners.length===0)index.pages.forEach(x=>pages.add(x))}
  else if(/^(?:docs\/|README\.md$|agent\.md$|SECURITY\.md$)/.test(p)){if(p==='SECURITY.md')mark(2,'security')}
  else mark(1);
 }
 if(pages.size>1)mark(2,'affected-pages');else if(pages.size)checks.add('affected-pages');
 return {records:normalized,impact:{risk:['low','medium','high'][risk],affectedPages:sort(pages),protectedChanges,unknownPaths,requiredChecks:CHECKS.filter(c=>checks.has(c)),changedCount:normalized.length}};
}
async function createReport(records,{origin='manual',baseCommit=null,headCommit=null,index=IMPACT_INDEX,scope=ACCEPTANCE_RELEASE_ID,digest}={}){
 need(origin==='manual'&&baseCommit===null&&headCommit===null||origin==='git-diff'&&commit(baseCommit)&&commit(headCommit)&&baseCommit!==headCommit,'變更來源不合法');
 const result=computeImpact(records,index);
 const body={schemaVersion:'1.0.0',policyVersion:POLICY,origin,baseCommit,headCommit,scope,indexSha256:await digestText(JSON.stringify(index),digest),...result};
 return {...body,reportId:await digestText(JSON.stringify(body),digest)};
}
async function validateReport(report,{digest}={}){
 need(report&&sha(report.reportId)&&JSON.stringify(report).length<=MAX_BYTES,'影響報告格式不合法');
 const now=await createReport(report.records,{origin:report.origin,baseCommit:report.baseCommit,headCommit:report.headCommit,digest});
 need(JSON.stringify(now)===JSON.stringify(report),'報告內容、指紋或來源範圍不一致；請重新分析');
 return now;
}
export { POLICY, MAX_BYTES, MAX_RECORDS, CHECKS, safePath, immutable, computeImpact, createReport, validateReport, need, exact, sha, commit };

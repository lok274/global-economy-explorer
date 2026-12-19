// Shared, side-effect-free monitoring policy. Signals are diagnostics, not evidence or approval.
export const POLICY=Object.freeze({version:'observability-1.0.0',freshDays:90,heartbeatHours:36,completenessPct:99,recheckPct:100,historyMin:5,madMultiplier:6,ppFloor:5,gdpLogFloor:Math.log(1.5),historyLimit:30});
export const STATUSES=Object.freeze(['pass','warn','fail','unknown','na']);
const rank={not_started:0,overview:1,prototype:2,evidence_pending:3,reviewed:4};
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const pct=(n,d)=>d>0?100*n/d:null;
const sorted=xs=>xs.slice().sort((a,b)=>a-b);
const median=xs=>{const s=sorted(xs),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2};
const check=(id,group,label,status,detail,value=null,target=null)=>({id,group,label,status,detail,value,target});
export function coverageRegression(anchor,current){
 const curr=new Map(current.map(c=>[c.key,c.status])),previous=new Map(anchor.map(c=>[c.key,c.status]));
 if(curr.size!==current.length||previous.size!==anchor.length)throw Error('Duplicate coverage keys');
 const changes=[];
 for(const [key,before] of previous){
  const after=curr.get(key);
  if(!(before in rank)&&before!=='not_applicable')throw Error('Unexpected previous coverage status');
  if(after!==undefined&&!(after in rank)&&after!=='not_applicable')throw Error('Unexpected current coverage status');
  if(after===undefined)changes.push({key,before,after:null,kind:'removed'});
  else if(before!==after&&(before==='not_applicable'||after==='not_applicable'))changes.push({key,before,after,kind:'applicability'});
  else if(rank[after]<rank[before])changes.push({key,before,after,kind:'downgrade'});
 }
 for(const [key,after] of curr)if(!(after in rank)&&after!=='not_applicable')throw Error('Unknown current status');
 return changes.sort((a,b)=>a.key.localeCompare(b.key));
}
// Last observed calendar label only, comparable contiguous annual changes within one series/economy.
// GDP current USD: log ratios, other four percentage series: percentage-point differences.
export function detectAnomalies(rows,lastYear,policy=POLICY){
 const groups=new Map(),findings=[];let tested=0,insufficient=0,missing=0;
 for(const r of rows){const key=r.economyId+':'+r.seriesCode;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
 for(const [key,series] of groups){
  const data=series.slice().sort((a,b)=>a.year-b.year),[economy,code]=key.split(':');
  const logarithmic=code==='NY.GDP.MKTP.CD',supported=logarithmic||['NY.GDP.MKTP.KD.ZG','FP.CPI.TOTL.ZG','NV.SRV.TOTL.ZS','SL.UEM.TOTL.ZS'].includes(code);
  if(!supported){insufficient++;continue}
  const d=(a,b)=>a&&b&&b.year===a.year+1&&finite(a.rawValue)&&finite(b.rawValue)&&(!logarithmic||a.rawValue>0&&b.rawValue>0)?(logarithmic?Math.log(b.rawValue)-Math.log(a.rawValue):b.rawValue-a.rawValue):null;
  const cur=data.find(r=>r.year===lastYear),prior=data.find(r=>r.year===lastYear-1),delta=d(prior,cur);
  if(delta===null){missing++;continue}
  const hist=[];for(let i=1;i<data.length;i++){if(data[i].year>=lastYear)break;const x=d(data[i-1],data[i]);if(x!==null)hist.push(x)}
  if(hist.length<policy.historyMin){insufficient++;continue}
  tested++;
  const center=median(hist),mad=median(hist.map(x=>Math.abs(x-center))),threshold=Math.max(logarithmic?policy.gdpLogFloor:policy.ppFloor,policy.madMultiplier*1.4826*mad);
  if(Math.abs(delta-center)>threshold)findings.push({key,observationId:cur.id,economy,series:code,year:lastYear,unit:logarithmic?'log-ratio':'pp',current:delta,baseline:center,threshold,history:hist.length});
 }
 return {tested,insufficient,missing,groups:groups.size,findings:findings.sort((a,b)=>a.key.localeCompare(b.key))};
}
export function ageHours(iso,now=new Date()){
 const time=Date.parse(iso),end=+now;
 return Number.isFinite(time)&&Number.isFinite(end)&&time<=end?(end-time)/3600000:null;
}
export function snapshotChecks(b,now=new Date(),policy=POLICY){
 if(!b?.batch)return [check('snapshot.unknown','snapshot','已登記快照','unknown','未有可驗證的本地基線')];
 const q=b.batch,age=ageHours(q.retrievedAtUtc,now),complete=pct(q.values,q.total),recheck=pct(q.machineRechecked,q.total);
 const coverage=b.coverage,an=b.anomalies,gate=b.publication;
 const outputs=[
 check('etl.integrity','pipeline','已登記 ETL 快照','pass',q.id+'；已檢查凍結批次及證據契約',b.batchCount),
 check('freshness.retrieval','freshness','擷取重新檢查週期',age===null?'unknown':age/24>policy.freshDays?'warn':'pass',age===null?'日期無效或在未來':'距離擷取 '+Math.floor(age/24)+' 天',age===null?null:Math.floor(age/24),policy.freshDays),
 check('quality.grid','quality','格點完整性',q.total===q.expected&&q.expected>0?'pass':'fail','記錄數／預期格點',q.total,q.expected),
 check('quality.values','quality','有值比例',complete===null?'unknown':complete>=policy.completenessPct?'pass':'warn',q.values+' 有值；'+q.missing+' 明示缺失（null）',complete,policy.completenessPct),
 check('quality.recheck','quality','同源複查比例',recheck===null?'unknown':recheck>=policy.recheckPct?'pass':'warn','機器同源複查，不等於人工證據',recheck,policy.recheckPct),
 check('schema.contract','schema','本地資料契約','pass','已重建已登記快照及驗證證據契約'),
 check('coverage.regression','coverage','研究角度覆蓋倒退',coverage.regressions.some(x=>x.kind!=='applicability')?'fail':coverage.regressions.length?'warn':'pass',coverage.regressions.length+' 個基線差異（適用性變更須覆核）',coverage.regressions.length,0),
 check('citation.integrity','citation','逐筆引證完整性',b.citations.linked===b.citations.observations?'pass':'fail','歷史版本逐筆引證已重建；不等於外部網址可用',b.citations.linked,b.citations.observations),
 check('anomaly.annual','statistics','年度變動異常訊號',an.findings.length?'warn':an.tested?'pass':'unknown',an.tested+' 組可測；'+an.insufficient+' 組歷史不足；'+an.missing+' 組當期／前期缺失或不可算',an.findings.length,0),
 check('publication.integrity','publication','正式交易鏈及分區','pass','本地交易鏈重播通過；'+(gate.activeReleaseId||'尚無正式發布'),gate.transactions),
 check('publication.coverage','publication','WDI 正式資料規模',gate.total>0?'pass':'na','正式 Observation 數；0 表示尚未發布而非工作流故障',gate.total),
 ];
 return outputs;
}
export function alertsFor(checks){
 return checks.filter(c=>c.status==='fail'||c.status==='warn'||c.status==='unknown').map(c=>({id:'MON:'+c.id,severity:c.status==='fail'?'critical':c.status==='warn'?'warning':'unverified',checkId:c.id,group:c.group,label:c.label,detail:c.detail}));
}
export function reportStatus(checks){
 return checks.some(c=>c.status==='fail')?'fail':checks.some(c=>c.status==='unknown')?'unknown':checks.some(c=>c.status==='warn')?'warn':checks.some(c=>c.status==='pass')?'pass':'na';
}
export function monitorHeartbeat(runs,now=new Date()){
 const completed=runs.find(r=>r.status==='completed');
 if(!completed)return check('pipeline.heartbeat','pipeline','監控執行間隔','unknown','沒有可核實的已完成監控執行',null,POLICY.heartbeatHours);
 const age=ageHours(completed.updatedAt,now);
 return check('pipeline.heartbeat','pipeline','監控執行間隔',age===null?'unknown':age>POLICY.heartbeatHours?'warn':'pass',age===null?'完成時間無效':'距離最近已完成執行 '+Math.round(age*10)/10+' 小時',age,POLICY.heartbeatHours);
}
export function normalizeRuns(payload){
 if(!Array.isArray(payload?.workflow_runs))throw Error('無法辨識 GitHub 工作流資料');
 const allowed=new Set(['queued','in_progress','completed','requested','waiting','pending']);
 return payload.workflow_runs.slice(0,POLICY.historyLimit).filter(r=>Number.isSafeInteger(r.id)&&r.id>0&&r.head_branch==='gh-pages'&&allowed.has(r.status)&&/^[a-f0-9]{40}$/.test(r.head_sha||'')&&Number.isFinite(Date.parse(r.created_at))&&Number.isFinite(Date.parse(r.updated_at))).map(r=>({id:r.id,status:r.status,conclusion:typeof r.conclusion==='string'?r.conclusion.slice(0,40):null,event:typeof r.event==='string'?r.event.slice(0,40):'unknown',sha:r.head_sha,createdAt:r.created_at,updatedAt:r.updated_at,attempt:Number.isSafeInteger(r.run_attempt)?r.run_attempt:null})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||b.id-a.id);
}
export function validateReport(r){
 const bounded=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n;
 if(!r||r.schemaVersion!=='1.0.0'||r.policyVersion!==POLICY.version||!['workflow','local','local-offline'].includes(r.origin)||!finite(Date.parse(r.startedAt))||!finite(Date.parse(r.completedAt))||Date.parse(r.completedAt)<Date.parse(r.startedAt)||!Array.isArray(r.checks)||r.checks.length<1||r.checks.length>100)throw Error('報告版本、時間或檢查結構不符');
 if(r.commit!==null&&!/^[a-f0-9]{40}$/.test(r.commit)||r.runId!==null&&(!Number.isSafeInteger(r.runId)||r.runId<=0)||r.attempt!==null&&(!Number.isSafeInteger(r.attempt)||r.attempt<=0))throw Error('報告版本識別不合法');
 if(r.origin==='workflow'&&(!r.commit||!r.runId||!r.attempt))throw Error('工作流識別欠缺');
 const ids=new Set();for(const c of r.checks){
  if(!c||!bounded(c.id,100)||!/^[a-z][a-z0-9._-]*$/.test(c.id)||ids.has(c.id)||!bounded(c.group,40)||!bounded(c.label,160)||!bounded(c.detail,1200)||!STATUSES.includes(c.status)||!(c.value===null||finite(c.value))||!(c.target===null||finite(c.target)))throw Error('報告檢查項目不合法或重複');
  ids.add(c.id);
 }
 // Do not trust user-supplied alert or aggregate fields. Recompute and strip extras.
 return {schemaVersion:r.schemaVersion,policyVersion:r.policyVersion,origin:r.origin,commit:r.commit,runId:r.runId,attempt:r.attempt,startedAt:r.startedAt,completedAt:r.completedAt,checks:r.checks.map(({id,group,label,status,detail,value,target})=>({id,group,label,status,detail,value,target})),alerts:alertsFor(r.checks),status:reportStatus(r.checks)};
}
export {check};

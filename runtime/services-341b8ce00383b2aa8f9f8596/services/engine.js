import { validateReport as validateMonitoringReport, POLICY as MONITOR } from "../monitoring/rules.js";
import { digestText } from "../incidents/journal.js";
import { POLICY_VERSION, MONITOR_POLICY, WINDOWS, OBJECTIVES, REQUIRED_RULES, DAY_MS, MAX_SAMPLES, MAX_INPUT_BYTES, STATUSES, NEED, exact, hash, positive, utc, date } from "./policy.js";
const SAMPLE_KEYS=['schemaVersion','kind','policyVersion','sourcePolicy','commit','runId','attempt','startedAt','completedAt','reportSha256','checks','sampleSha256'];
const policyShape=()=>({policyVersion:POLICY_VERSION,sourcePolicy:MONITOR_POLICY,windows:WINDOWS,objectives:OBJECTIVES,dayDefinition:'UTC-completion-conservative-v1',unknownHandling:'not-success'});
function checkPolicy(){
 NEED(MONITOR.version===MONITOR_POLICY&&WINDOWS.length===2&&OBJECTIVES.length>0&&new Set(OBJECTIVES.map(o=>o.id)).size===OBJECTIVES.length,'政策版本或目標不符');
 for(const o of OBJECTIVES)NEED(/^[a-z][a-z0-9-]+$/.test(o.id)&&Number.isInteger(o.targetBps)&&o.targetBps>0&&o.targetBps<10000&&o.rules.length>0&&new Set(o.rules).size===o.rules.length,'不合法的 SLO 政策');
 return true;
}
function sampleBody(r){
 return {schemaVersion:'1.0.0',kind:'monitoring-sample',policyVersion:POLICY_VERSION,sourcePolicy:MONITOR_POLICY,commit:r.commit,runId:r.runId,attempt:r.attempt,startedAt:r.startedAt,completedAt:r.completedAt,reportSha256:r.reportSha256,checks:r.checks.map(({id,status})=>({id,status}))};
}
async function makeSample(raw,{digest}={}){
 checkPolicy();const r=validateMonitoringReport(raw);
 NEED(r.origin==='workflow'&&r.policyVersion===MONITOR_POLICY&&hash(r.commit,40)&&positive(r.runId)&&positive(r.attempt),'只接受具有工作流識別的監控報告；本機及離線結果不可計入');
 NEED(utc(r.startedAt)&&utc(r.completedAt)&&r.completedAt>=r.startedAt,'無效監控 UTC 時間');
 const map=new Map(r.checks.map(x=>[x.id,x.status]));
 const reportSha256=await digestText(JSON.stringify(r),digest);
 const body=sampleBody({...r,reportSha256,checks:REQUIRED_RULES.map(id=>({id,status:map.get(id)||'missing'}))});
 return {...body,sampleSha256:await digestText(JSON.stringify(body),digest)};
}
async function validateSample(s,{digest}={}){
 checkPolicy();NEED(exact(s,SAMPLE_KEYS)&&s.schemaVersion==='1.0.0'&&s.kind==='monitoring-sample'&&s.policyVersion===POLICY_VERSION&&s.sourcePolicy===MONITOR_POLICY,'樣本版本或欄位不符');
 NEED(hash(s.commit,40)&&positive(s.runId)&&positive(s.attempt)&&utc(s.startedAt)&&utc(s.completedAt)&&s.completedAt>=s.startedAt&&hash(s.reportSha256)&&hash(s.sampleSha256),'樣本識別或時間無效');
 NEED(Array.isArray(s.checks)&&s.checks.length===REQUIRED_RULES.length&&s.checks.every((c,i)=>exact(c,['id','status'])&&c.id===REQUIRED_RULES[i]&&STATUSES.includes(c.status)),'樣本檢查項目不合格');
 const body=sampleBody(s);NEED(s.sampleSha256===await digestText(JSON.stringify(body),digest),'樣本 SHA-256 不符');
 return {...body,sampleSha256:s.sampleSha256};
}
async function parseInput(raw,opts={}){
 return raw?.kind==='monitoring-sample'?validateSample(raw,opts):makeSample(raw,opts);
}
async function readInput(file,opts={}){
 NEED(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_INPUT_BYTES,'每個輸入須為不超過 256 KiB 的 JSON');
 const bytes=await file.arrayBuffer();NEED(bytes.byteLength===file.size&&bytes.byteLength<=MAX_INPUT_BYTES,'檔案大小不符');
 let raw;try{raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('輸入不是有效 UTF-8 JSON')}
 return parseInput(raw,opts);
}
function sampleState(s,objective){
 const map=new Map(s.checks.map(c=>[c.id,c.status])),statuses=objective.rules.map(id=>map.get(id)||'missing');
 return statuses.some(s=>s==='fail'||s==='warn')?'bad':statuses.every(s=>s==='pass')?'good':'unknown';
}
function scoreDay(samples,o){
 if(!samples.length)return 'unknown';
 const states=samples.map(s=>sampleState(s,o));
 return states.includes('bad')?'bad':states.every(s=>s==='good')?'good':'unknown';
}
function scoreObjective(o,days,byDay){
 const states=days.map(day=>scoreDay(byDay.get(day)||[],o)),good=states.filter(x=>x==='good').length,bad=states.filter(x=>x==='bad').length,unknown=states.filter(x=>x==='unknown').length,total=days.length;
 // Integer arithmetic: budget is whole failed sample days, not downtime minutes.
 const allowedBadDays=Math.floor((10000-o.targetBps)*total/10000),budgetRemainingMin=Math.max(0,allowedBadDays-bad-unknown),budgetRemainingMax=Math.max(0,allowedBadDays-bad);
 const status=bad>allowedBadDays?'breached':unknown?'incomplete':'met';
 return {id:o.id,label:o.label,targetBps:o.targetBps,rules:[...o.rules],good,bad,unknown,total,coverageBps:Math.floor((good+bad)*10000/total),lowerBps:Math.floor(good*10000/total),upperBps:Math.floor((good+unknown)*10000/total),allowedBadDays,confirmedBadDays:bad,budgetRemainingMin,budgetRemainingMax,excessBadDays:Math.max(0,bad-allowedBadDays),status,dayStates:states};
}
async function evaluate(rawSamples,{endDate,days=30,now=new Date(),digest}={}){
 checkPolicy();NEED(date(endDate)&&WINDOWS.includes(days)&&Number.isFinite(+now)&&endDate<=now.toISOString().slice(0,10),'僅分析已完整結束的 UTC 7／30 日窗口');
 NEED(Array.isArray(rawSamples)&&rawSamples.length<=MAX_SAMPLES,'樣本數超限');
 const end=Date.parse(endDate+'T00:00:00.000Z'),start=end-days*DAY_MS;NEED(start>=Date.parse('2000-01-01T00:00:00.000Z'),'窗口起點無效');
 const daysUTC=Array.from({length:days},(_,i)=>new Date(start+i*DAY_MS).toISOString().slice(0,10)),all=new Map(),runCommits=new Map();
 let duplicates=0;
 for(const raw of rawSamples){
  const s=await validateSample(raw,{digest});NEED(Date.parse(s.completedAt)<=+now,'不接受未來監控結果');
  const key=s.runId+':'+s.attempt,old=all.get(key);NEED(!old||old.sampleSha256===s.sampleSha256,'同一工作流 attempt 有矛盾證據');
  NEED(!runCommits.has(s.runId)||runCommits.get(s.runId)===s.commit,'同一工作流 run 的 commit 不一致');
  runCommits.set(s.runId,s.commit);if(old){duplicates++;continue}all.set(key,s);
 }
 const sorted=[...all.values()].sort((a,b)=>a.completedAt.localeCompare(b.completedAt)||a.runId-b.runId||a.attempt-b.attempt);
 const byDay=new Map(daysUTC.map(d=>[d,[]])),selected=sorted.filter(s=>Date.parse(s.completedAt)>=start&&Date.parse(s.completedAt)<end);
 for(const s of selected)byDay.get(s.completedAt.slice(0,10)).push(s);
 const scores=OBJECTIVES.map(o=>scoreObjective(o,daysUTC,byDay)),status=scores.some(s=>s.status==='breached')?'breached':scores.some(s=>s.status==='incomplete')?'incomplete':'met';
 const body={schemaVersion:'1.0.0',kind:'service-assessment',policyVersion:POLICY_VERSION,policySha256:await digestText(JSON.stringify(policyShape()),digest),evidenceTrust:'unattested-local-input',startDate:daysUTC[0],endDateExclusive:endDate,days,daysUTC,uniqueSamples:all.size,duplicates,outsideWindow:all.size-selected.length,inWindowSamples:selected.length,daysWithEvidence:daysUTC.filter(d=>byDay.get(d).length>0).length,sampleReferences:selected.map(s=>({runId:s.runId,attempt:s.attempt,commit:s.commit,completedAt:s.completedAt,reportSha256:s.reportSha256,sampleSha256:s.sampleSha256})),scores,status};
 return {...body,assessmentSha256:await digestText(JSON.stringify(body),digest)};
}
export { checkPolicy,policyShape,makeSample,validateSample,parseInput,readInput,sampleState,scoreDay,evaluate };

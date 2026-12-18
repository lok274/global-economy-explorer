import { digestText } from "../incidents/journal.js";
import { validateBaseline,validateReport } from "../performance/engine.js";
import { POLICY,FACTORS,MAX_BYTES,need,int,validateInput } from "./policy.js";
const MB=1000000n,GB=1000000000n,ceil=(n,d)=>(n+d-1n)/d;
const n=x=>BigInt(x),num=x=>{const v=Number(x);need(Number.isSafeInteger(v),'計算超出精確整數範圍');return v},positive=x=>x>0n?x:0n;
function scenario(input,packageBytes,factor){
 need(FACTORS.includes(factor)&&int(packageBytes,1,256*1024*1024),'情境或套件容量無效');
 const visits=ceil(n(input.visits)*n(factor),10000n),minutes=ceil(n(input.buildMinutes)*n(factor),10000n),egress=visits*n(input.bytesPerVisit),storage=n(packageBytes)*n(input.storageCopies)+n(input.extraStorageMB)*MB;
 const plans=input.plans.map((p,i)=>{
  // rates are millionths of one currency unit; integer cent charges round up per modeled meter.
  const chargedEgress=positive(egress-n(p.freeEgressMB)*MB),chargedStorage=positive(storage-n(p.freeStorageMB)*MB),chargedMinutes=positive(minutes-n(p.freeBuildMinutes));
  const egressCents=num(ceil(chargedEgress*n(p.egressMicrosPerGB),GB*10000n)),storageCents=num(ceil(chargedStorage*n(p.storageMicrosPerGBMonth),GB*10000n)),buildCents=num(ceil(chargedMinutes*n(p.buildMicrosPerMinute),10000n));
  const totalCents=egressCents+storageCents+buildCents+p.fixedCents;need(Number.isSafeInteger(totalCents),'成本超出安全範圍');
  const budgetStatus=totalCents>input.budgetCents?'over-budget':totalCents===input.budgetCents?'at-budget':n(totalCents)*100n>=n(input.budgetCents)*80n?'warning':'within-budget';
  return {plan:i===0?'A':'B',chargedEgressBytes:num(chargedEgress),chargedStorageBytes:num(chargedStorage),chargedBuildMinutes:num(chargedMinutes),egressCents,storageCents,buildCents,fixedCents:p.fixedCents,totalCents,budgetStatus,remainingCents:input.budgetCents-totalCents};
 });
 return {factorBps:factor,visits:num(visits),egressBytes:num(egress),storageBytes:num(storage),buildMinutes:num(minutes),plans,differenceBMinusACents:plans[1].totalCents-plans[0].totalCents};
}
async function createAssessment(input,performanceReport=null,{digest}={}){
 validateInput(input);
 const report=performanceReport===null?null:await validateReport(performanceReport,{digest});
 const b=report??await validateBaseline({digest,version:'performance-capacity-v2'}),p=b.packages.find(x=>x.environment===input.environment);
 const source={kind:report?'unattested-performance-report':'verified-local-stage25-baseline',sha256:report?report.reportSha256:b.sha256,commit:report?p.sourceCommit:b.referenceCommit,sourceScope:p.sourceScope,packageId:p.packageId,packageBytes:p.capacity.packageBytes};
 const scenarios=FACTORS.map(factor=>scenario(input,source.packageBytes,factor));
 const body={schemaVersion:'1.0.0',kind:'finops-cost-assessment',policyVersion:POLICY,evidenceTrust:'local-scenario-not-billing',input,performanceReport:report,source,scenarios};
 return {...body,assessmentSha256:await digestText(JSON.stringify(body),digest)};
}
async function validateAssessment(r,{digest}={}){
 need(r&&typeof r.assessmentSha256==='string'&&/^[a-f0-9]{64}$/.test(r.assessmentSha256)&&JSON.stringify(r).length<=MAX_BYTES,'成本評估格式或大小無效');
 const expected=await createAssessment(r.input,r.performanceReport,{digest});need(JSON.stringify(r)===JSON.stringify(expected),'成本報告指紋或重算結果不一致');return expected;
}
async function readAssessment(f,opts={}){
 need(f&&int(f.size,1,MAX_BYTES),'只接受 2 MiB 內 JSON 成本報告');const bytes=await f.arrayBuffer();need(bytes.byteLength===f.size,'檔案大小不一致');let x;try{x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('無效 UTF-8 JSON')}return validateAssessment(x,opts);
}
export { scenario,createAssessment,validateAssessment,readAssessment };

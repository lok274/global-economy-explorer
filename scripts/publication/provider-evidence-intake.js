// Stage 68 — local, opaque response intake. Never interprets a document as a grant.
const crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const p=require('./pipeline'),io=require('./private-candidate'),prior=require('./observation-provider-evidence');
const reg=require('./provider-intake-registry.json'),stage67=require('./observation-provider-registry.json');
const {requireOk:ok}=require('../review/packet'),{BOUNDARY}=require('./source-published-policy');
const PIN='ee9265e314d7d26ac822a16ddf6b8a81a879702009adc0f073c82e57940cedb5';
const PLAN='gese-provider-intake-plan',INPUT='gese-provider-response-input',BUNDLE='gese-provider-intake-bundle';
const {hash}=p,sha=b=>crypto.createHash('sha256').update(b).digest('hex'),same=(a,b)=>hash(a)===hash(b);
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const exact=(v,ks)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const time=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
const str=(s,max)=>typeof s==='string'&&s.length>0&&s.length<=max&&s===s.trim()&&!/[\x00-\x1f\x7f-\x9f]/.test(s);
const tally=xs=>Object.fromEntries([...new Set(xs)].sort().map(x=>[x,xs.filter(y=>y===x).length]));
const order=(a,b)=>a<b?-1:a>b?1:0;
const cohort=()=>reg.series.flatMap(seriesCode=>reg.economies.map(economyId=>['OBS',reg.sourceVersion,seriesCode,economyId,reg.year].join('.')));

function planFromVerified(source){
 ok(hash(reg)===PIN&&reg.state==='private-unregistered-intake-only'&&hash(stage67)===reg.stage67RegistrySha256&&
  stage67.sourceVersion===reg.sourceVersion&&same(stage67.economies,reg.economies)&&same(stage67.series,reg.series)&&stage67.year===reg.year&&
  stage67.referenceLedgerSha256===reg.referenceLedgerSha256&&stage67.legacyLedgerSha256===reg.legacyLedgerSha256,'Provider intake policy changed');
 const report=source.report;
 ok(source.kind==='gese-observation-provider-bundle'&&digest(source.bundleSha256)&&source.plan.registrySha256===reg.stage67RegistrySha256&&
  report.registrySha256===reg.stage67RegistrySha256&&digest(report.reportSha256)&&report.referenceLedgerSha256===reg.referenceLedgerSha256&&
  report.legacyLedgerSha256===reg.legacyLedgerSha256&&report.summary.selected===10&&report.summary.existingReferences===5&&
  report.summary.exactProviderRows===0&&report.summary.redistributionQualifiedRows===0&&report.summary.referenceEligible===0&&
  report.summary.formalEligible===0&&!report.activationReady&&Array.isArray(report.rows)&&Array.isArray(report.evidenceRequests)&&
  report.rows.length===10&&report.evidenceRequests.length===10,'Expected complete closed Stage 67 report');
 const ids=cohort(),rows=new Map(report.rows.map(r=>[r.id,r])),queue=new Map(report.evidenceRequests.map(r=>[r.id,r]));
 ok(rows.size===10&&queue.size===10,'Duplicate intake cohort');
 const requests=ids.map(id=>{
  const r=rows.get(id),q=queue.get(id);
  ok(r&&q&&q.state==='evidence-required-not-submitted'&&q.sourceVersion===reg.sourceVersion&&q.year===reg.year&&
   reg.economies.includes(q.economyId)&&reg.series.includes(q.seriesCode)&&id===['OBS',q.sourceVersion,q.seriesCode,q.economyId,q.year].join('.')&&
   r.economyId===q.economyId&&r.seriesCode===q.seriesCode&&r.sourceVersion===q.sourceVersion&&r.year===q.year&&r.rightsKey===q.rightsKey&&
   digest(r.lineageReceiptSha256)&&r.lineageReceiptSha256===q.lineageReceiptSha256&&r.providerOrigin==='unresolved'&&r.rightsProofSha256===null&&
   !r.referenceEligible&&!r.formalEligible&&Array.isArray(q.requiredEvidence)&&q.requiredEvidence.length===3,'Invalid Stage 67 request binding');
  const b={observationId:id,sourceVersion:q.sourceVersion,seriesCode:q.seriesCode,economyId:q.economyId,year:q.year,
   lineageReceiptSha256:q.lineageReceiptSha256,rightsKey:q.rightsKey,locator:q.locator,contactContext:q.contactContext,
   requiredEvidence:q.requiredEvidence,stage67BundleSha256:source.bundleSha256,stage67ReportSha256:report.reportSha256};
  return {...b,requestSha256:hash({policy:reg.id,registrySha256:PIN,...b})};
 });
 const b={kind:PLAN,format:1,policy:reg.id,registrySha256:PIN,stage67Base:reg.stage67Base,
  stage67BundleSha256:source.bundleSha256,stage67ReportSha256:report.reportSha256,
  referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,requests,limits:reg.limits,
  claimFields:reg.claimFields,channels:reg.channels,mediaTypes:reg.mediaTypes,submissionTracked:false,...BOUNDARY};
 return {...b,planSha256:hash(b)};
}
async function prepare(source){return planFromVerified(await prior.verify(source))}
function template(pl){
 return {kind:INPUT,format:1,stage67BundleSha256:pl.stage67BundleSha256,planSha256:pl.planSha256,responses:[]};
}

function parseResponses(pl,input){
 ok(exact(input,['kind','format','stage67BundleSha256','planSha256','responses'])&&input.kind===INPUT&&input.format===1&&
  input.stage67BundleSha256===pl.stage67BundleSha256&&input.planSha256===pl.planSha256&&Array.isArray(input.responses)&&
  input.responses.length<=reg.limits.maxResponses,'Invalid, stale or oversized private intake');
 const requests=new Map(pl.requests.map(r=>[r.requestSha256,r])),items=[],seen=new Map();let total=0;
 for(const r of input.responses){
  const fields=['responseId','observationId','sourceVersion','lineageReceiptSha256','requestSha256','receivedAtUtc','channel','claimedSender','claimedLocator','claims','artifact'];
  ok(exact(r,fields)&&str(r.responseId,reg.limits.maxLabelChars)&&/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(r.responseId)&&time(r.receivedAtUtc)&&
   reg.channels.includes(r.channel)&&str(r.claimedSender,reg.limits.maxClaimChars)&&
   (r.claimedLocator===null||str(r.claimedLocator,reg.limits.maxClaimChars))&&exact(r.claims,reg.claimFields)&&
   reg.claimFields.every(k=>r.claims[k]===null||str(r.claims[k],reg.limits.maxClaimChars)),'Invalid response record or claim shape');
  const q=requests.get(r.requestSha256);
  ok(q&&r.observationId===q.observationId&&r.sourceVersion===q.sourceVersion&&r.lineageReceiptSha256===q.lineageReceiptSha256,'Response not bound to exact request/version/lineage');
  const a=r.artifact;
  ok(exact(a,['mediaType','byteLength','sha256','bodyBase64'])&&reg.mediaTypes.includes(a.mediaType)&&
   Number.isSafeInteger(a.byteLength)&&a.byteLength>0&&a.byteLength<=reg.limits.maxArtifactBytes&&digest(a.sha256)&&
   typeof a.bodyBase64==='string'&&a.bodyBase64.length<=Math.ceil(reg.limits.maxArtifactBytes/3)*4,'Invalid opaque response artifact');
  const bytes=Buffer.from(a.bodyBase64,'base64');
  ok(bytes.length===a.byteLength&&bytes.toString('base64')===a.bodyBase64&&sha(bytes)===a.sha256,'Opaque response artifact byte/hash mismatch');
  total+=bytes.length;ok(total<=reg.limits.maxTotalArtifactBytes,'Intake artifact byte budget exceeded');
  // A receipt covers the exact untrusted submission and request identity. Its digest is not a signature.
  const receiptSha256=hash({policy:reg.id,registrySha256:PIN,...r});
  if(seen.has(receiptSha256)){seen.get(receiptSha256).occurrences++;continue}
  const item={responseId:r.responseId,observationId:r.observationId,requestSha256:r.requestSha256,lineageReceiptSha256:r.lineageReceiptSha256,
   receiptSha256,receivedAtUtc:r.receivedAtUtc,channel:r.channel,claimedSenderSha256:hash(r.claimedSender),
   claimedLocatorSha256:r.claimedLocator===null?null:hash(r.claimedLocator),
   claimDigests:Object.fromEntries(reg.claimFields.map(k=>[k,r.claims[k]===null?null:hash(r.claims[k])])),
   artifactSha256:a.sha256,byteLength:a.byteLength,declaredMediaType:a.mediaType,occurrences:1,
   authenticity:'not-authenticated',binding:'local-request-binding-only',authority:'unregistered-evidence'};
  seen.set(receiptSha256,item);items.push(item);
 }
 return {items:items.sort((a,b)=>order(a.receiptSha256,b.receiptSha256)),total,duplicates:input.responses.length-items.length};
}
function groupBy(xs,field){
 const out=new Map();for(const x of xs){const k=x[field],g=out.get(k)||[];g.push(x);out.set(k,g)}return out;
}
function report(pl,input){
 const {items,total,duplicates}=parseResponses(pl,input);
 const byId=groupBy(items,'responseId'),byArtifact=groupBy(items,'artifactSha256'),byRow=groupBy(items,'observationId');
 // Conflicting same-label receipts are retained rather than overwritten. Shared bytes
 // across distinct observations do not inherit a binding from one observation to another.
 const idConflicts=new Set([...byId].filter(([,xs])=>xs.length>1).map(([k])=>k));
 const sharedArtifacts=new Set([...byArtifact].filter(([,xs])=>new Set(xs.map(x=>x.observationId)).size>1).map(([k])=>k));
 const rows=pl.requests.map(q=>{
  const rs=byRow.get(q.observationId)||[],conflictingFields=reg.claimFields.filter(k=>new Set(rs.map(r=>r.claimDigests[k]).filter(Boolean)).size>1);
  const conflictIds=[...new Set(rs.filter(r=>idConflicts.has(r.responseId)).map(r=>r.responseId))].sort();
  const shared=[...new Set(rs.filter(r=>sharedArtifacts.has(r.artifactSha256)).map(r=>r.artifactSha256))].sort();
  const covered=reg.claimFields.filter(k=>rs.some(r=>r.claimDigests[k]!==null));
  const blockers=[...(!rs.length?['no-response-evidence-received']:[]),
   ...(conflictIds.length?['response-identity-conflict']:[]),...(conflictingFields.length?['conflicting-declared-claims']:[]),
   ...(shared.length?['shared-artifact-needs-row-binding']:[]),
   ...reg.claimFields.filter(k=>!covered.includes(k)).map(k=>'missing-declared-'+k),
   'original-provider-not-authenticated','version-specific-redistribution-proof-unregistered','draft-contract'];
  const state=!rs.length?'awaiting-response-evidence':conflictIds.length||conflictingFields.length?'conflicting-response-context':
   shared.length?'shared-artifact-needs-row-binding':'unregistered-response-context';
  const body={observationId:q.observationId,requestSha256:q.requestSha256,lineageReceiptSha256:q.lineageReceiptSha256,
   sourceVersion:q.sourceVersion,seriesCode:q.seriesCode,economyId:q.economyId,year:q.year,rightsKey:q.rightsKey,
   state,responseReceipts:rs.map(r=>r.receiptSha256),claimedFields:covered,missingClaimFields:reg.claimFields.filter(k=>!covered.includes(k)),
   conflictingFields,conflictingResponseIds:conflictIds,sharedArtifactSha256:shared,blockers,
   providerOrigin:'unresolved',rightsProofSha256:null,referenceEligible:false,formalEligible:false};
  return {...body,reconciliationSha256:hash({policy:reg.id,planSha256:pl.planSha256,...body})};
 });
 const summary={requests:rows.length,awaitingResponses:rows.filter(r=>r.state==='awaiting-response-evidence').length,
  rowsWithResponseContext:rows.filter(r=>r.responseReceipts.length).length,inputRecords:input.responses.length,uniqueReceipts:items.length,
  duplicateOccurrences:duplicates,uniqueArtifacts:byArtifact.size,totalArtifactBytes:total,responseIdentityConflicts:idConflicts.size,
  conflictingRows:rows.filter(r=>r.state==='conflicting-response-context').length,sharedArtifacts:sharedArtifacts.size,
  states:tally(rows.map(r=>r.state)),exactProviderRows:0,redistributionQualifiedRows:0,referenceEligible:0,formalEligible:0,existingReferences:5};
 const body={kind:'gese-provider-intake-report',format:1,policy:reg.id,registrySha256:PIN,planSha256:pl.planSha256,
  stage67BundleSha256:pl.stage67BundleSha256,referenceLedgerSha256:pl.referenceLedgerSha256,legacyLedgerSha256:pl.legacyLedgerSha256,
  summary,receipts:items,rows,submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY};
 return {...body,reportSha256:hash(body)};
}
async function reconcile(source,input){
 const verified=await prior.verify(source),pl=planFromVerified(verified),r=report(pl,input);
 const body={kind:BUNDLE,format:1,plan:pl,source:verified,input,report:r,provenance:'opaque-local-intake-not-provider-authentication',
  submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY};
 return {...body,bundleSha256:hash(body)};
}
async function verify(bundle){
 ok(bundle?.kind===BUNDLE&&bundle.format===1,'Invalid private provider intake bundle');
 const rebuilt=await reconcile(bundle.source,bundle.input);
 ok(same(rebuilt,bundle),'Provider intake bundle incomplete or tampered');return rebuilt;
}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private provider intake');
 return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...args]=process.argv.slice(2),planCmd=cmd==='--plan'&&args.length===2,templateCmd=cmd==='--template'&&args.length===2,
  create=cmd==='--reconcile'&&args.length===3,replay=cmd==='--verify'&&args.length===1;
 ok(planCmd||templateCmd||create||replay,'Use --plan PRIVATE_STAGE67_JSON NEW_PRIVATE_PLAN_JSON | --template PRIVATE_STAGE67_JSON NEW_PRIVATE_INPUT_JSON | --reconcile PRIVATE_STAGE67_JSON PRIVATE_INPUT_JSON NEW_PRIVATE_BUNDLE_JSON | --verify PRIVATE_BUNDLE_JSON');
 if(!replay)io.location(args.at(-1));
 const rev=revision(),source=io.read(args[0]);
 let out,status;
 if(planCmd||templateCmd){const pl=await prepare(source);out=planCmd?pl:template(pl);status={requests:pl.requests.length,planSha256:pl.planSha256}}
 else{out=await (create?reconcile(source,io.read(args[1])):verify(source));status={summary:out.report.summary,bundleSha256:out.bundleSha256}}
 ok(revision()===rev,'Checkout changed during provider intake');
 if(!replay)io.write(args.at(-1),out);
 // Only aggregate status and digests on stdout. Never render or transmit the opaque artifacts.
 console.log(p.json({status:reg.state,...status,submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={prepare,template,reconcile,verify};

// Stage 71: local, deterministic evidence gap worklist and unsent single-row request drafts.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const p=require('./pipeline'),continuity=require('./provider-evidence-continuity'),history=require('./provider-evidence-history'),io=require('./private-candidate');
const reg=require('./provider-request-registry.json'),r70=require('./provider-continuity-registry.json'),r68=require('./provider-intake-registry.json');
const {requireOk:ok}=require('../review/packet'),{MAX_BYTES}=require('./machine-engine'),{BOUNDARY}=require('./source-published-policy');
const PIN='9d4a2d0b31002273fe5f8aaa51765716da4b6cc9de74fc2aa639cf6b463d61ff',
 PLAN='gese-provider-request-worklist',PACKET='gese-provider-request-draft';
const {hash}=p,same=(a,b)=>hash(a)===hash(b),digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const closed={submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY};
function policy(){
 ok(hash(reg)===PIN&&hash(r70)===reg.stage70RegistrySha256&&hash(r68)===reg.stage68RegistrySha256&&
  [r70,r68].every(r=>r.sourceVersion===reg.sourceVersion&&r.referenceLedgerSha256===reg.referenceLedgerSha256&&r.legacyLedgerSha256===reg.legacyLedgerSha256)&&
  same(reg.series,r68.series)&&same(reg.economies,r68.economies)&&reg.year===r68.year&&r68.claimFields.every(k=>typeof reg.questions[k]==='string'),
  'Provider request planning policy changed');
}
const actionFor=state=>({
 'awaiting-response-evidence':'obtain-original-evidence',
 'conflicting-response-context':'resolve-declared-conflicts',
 'shared-artifact-needs-row-binding':'obtain-exact-row-binding',
 'unregistered-response-context':'obtain-authoritative-corroboration'
})[state];
const tally=(items,keys)=>Object.fromEntries(keys.map(k=>[k,items.filter(x=>x.action===k).length]));
const ACTIONS=['obtain-original-evidence','resolve-declared-conflicts','obtain-exact-row-binding','obtain-authoritative-corroboration'];
function buildTask(q,r){
 const action=actionFor(r.state);
 const locator='https://api.worldbank.org/v2/country/'+q.economyId+'/indicator/'+q.seriesCode+'?source=2&date='+reg.year+'&format=json&footnote=y';
 ok(action&&q.locator===locator&&q.contactContext===reg.helpdesk&&digest(q.requestSha256)&&digest(q.lineageReceiptSha256)&&
  digest(q.rightsKey)&&digest(r.reconciliationSha256)&&q.requestSha256===r.requestSha256&&q.observationId===r.observationId&&
  q.sourceVersion===r.sourceVersion&&q.lineageReceiptSha256===r.lineageReceiptSha256&&q.rightsKey===r.rightsKey&&
  q.seriesCode===r.seriesCode&&q.economyId===r.economyId&&q.year===r.year&&q.year===reg.year&&q.sourceVersion===reg.sourceVersion&&
  r.providerOrigin==='unresolved'&&r.rightsProofSha256===null&&!r.referenceEligible&&!r.formalEligible,'Unexpected row binding or authority');
 // Every declared field remains unverified. No response contents, sender labels, artifact bytes,
 // receipt identifiers, or claim hashes are included in this planning projection.
 const questions=r68.claimFields.map(id=>({id,context:r.conflictingFields.includes(id)?'conflicting-declarations':
  r.missingClaimFields.includes(id)?'missing-declaration':'declared-not-authenticated',text:reg.questions[id]}));
 if(r.conflictingResponseIds.length)questions.push({id:'identityConflict',context:'identity-conflict',text:reg.questions.identityConflict});
 if(r.conflictingFields.length)questions.push({id:'fieldConflict',context:'field-conflict',text:reg.questions.fieldConflict});
 if(r.sharedArtifactSha256.length)questions.push({id:'sharedArtifact',context:'shared-artifact',text:reg.questions.sharedArtifact});
 const body={requestSha256:q.requestSha256,observationId:q.observationId,sourceVersion:q.sourceVersion,seriesCode:q.seriesCode,
  economyId:q.economyId,year:q.year,lineageReceiptSha256:q.lineageReceiptSha256,rightsKey:q.rightsKey,
  reconciliationSha256:r.reconciliationSha256,locator,contactContext:reg.helpdesk,
  state:r.state,action,uniqueResponseReceipts:r.responseReceipts.length,missingClaimFields:[...r.missingClaimFields],
  conflictingFields:[...r.conflictingFields],identityConflict:r.conflictingResponseIds.length>0,
  sharedArtifactNeedsRowBinding:r.sharedArtifactSha256.length>0,questions,blockers:[...r.blockers],providerOrigin:'unresolved',
  rightsProofSha256:null,referenceEligible:false,formalEligible:false};
 return {...body,taskSha256:hash({policy:reg.id,...body})};
}
function build(latest,checkpoint,expected){
 const s=latest.report.summary,plan=latest.plan;
 ok(checkpoint.checkpointSha256===expected&&checkpoint.latestBundleSha256===latest.bundleSha256&&checkpoint.latestReportSha256===latest.report.reportSha256&&
  checkpoint.planSha256===plan.planSha256&&plan.registrySha256===reg.stage68RegistrySha256&&
  plan.referenceLedgerSha256===reg.referenceLedgerSha256&&plan.legacyLedgerSha256===reg.legacyLedgerSha256&&
  s.requests===10&&s.existingReferences===5&&s.exactProviderRows===0&&s.redistributionQualifiedRows===0&&s.referenceEligible===0&&s.formalEligible===0&&
  Object.entries(closed).every(([k,v])=>latest[k]===v&&latest.report[k]===v&&checkpoint[k]===v),'Expected closed Stage 70 checkpoint');
 const cohort=reg.series.flatMap(series=>reg.economies.map(economy=>['OBS',reg.sourceVersion,series,economy,reg.year].join('.')));
 ok(plan.requests.length===cohort.length&&latest.report.rows.length===cohort.length&&
  cohort.every((id,n)=>id===plan.requests[n].observationId&&id===latest.report.rows[n].observationId),'Unexpected request cohort/order');
 const tasks=plan.requests.map((q,n)=>buildTask(q,latest.report.rows[n]));
 ok(new Set(tasks.map(t=>t.requestSha256)).size===cohort.length,'Duplicate request');
 const bySeries=reg.series.map(seriesCode=>{
  const group=tasks.filter(t=>t.seriesCode===seriesCode);
  return {seriesCode,requests:group.length,actions:tally(group,ACTIONS),missingDeclarations:group.reduce((sum,t)=>sum+t.missingClaimFields.length,0),
   identityConflicts:group.filter(t=>t.identityConflict).length,sharedBindingGaps:group.filter(t=>t.sharedArtifactNeedsRowBinding).length};
 });
 const body={kind:PLAN,format:1,policy:reg.id,registrySha256:PIN,stage70Base:reg.stage70Base,
  checkpointSha256:expected,stage68PlanSha256:plan.planSha256,stage68BundleSha256:latest.bundleSha256,stage68ReportSha256:latest.report.reportSha256,
  referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,
  summary:{requests:tasks.length,actions:tally(tasks,ACTIONS),missingDeclarations:tasks.reduce((sum,t)=>sum+t.missingClaimFields.length,0),
   awaitingResponses:s.awaitingResponses,rowsWithResponseContext:s.rowsWithResponseContext,inputRecords:s.inputRecords,
   conflictingRows:s.conflictingRows,sharedBindingGaps:tasks.filter(t=>t.sharedArtifactNeedsRowBinding).length,
   existingReferences:5,exactProviderRows:0,redistributionQualifiedRows:0,referenceEligible:0,formalEligible:0},
  bySeries,tasks,provenance:'private-planning-not-provider-authentication-or-submission',...closed};
 return {...body,worklistSha256:hash(body)};
}
async function prepare(checkpoint,expected,journals){
 policy();
 return build(await continuity.recover(checkpoint,expected,journals),checkpoint,expected);
}
async function verify(plan,checkpoint,expected,journals){
 const known=await prepare(checkpoint,expected,journals);
 ok(plan?.kind===PLAN&&plan.format===1&&same(known,plan),'Stale, incomplete or modified request worklist');
 return known;
}
function draft(plan,request){
 ok(digest(request),'Select exact request digest');
 const t=plan.tasks.find(t=>t.requestSha256===request);
 ok(t,'Unknown request digest');
 // The plain-text draft contains only approved public-style identifiers and fixed questions.
 // It is not a submitted message and excludes all private reconciliation IDs/tokens and response information.
 const draftText=[
  'Subject: Documentation request for a specific World Development Indicators observation',
  '',
  'I am seeking authoritative documentation for the following WDI observation:',
  'Economy code: '+t.economyId,'Indicator code: '+t.seriesCode,'Observation year: '+t.year,
  'Archived WDI snapshot date: '+reg.sourceVersion.slice(4,14),
  'WDI record locator: '+t.locator,'',
  ...t.questions.map((q,n)=>(n+1)+'. '+q.text),'',
  'Please provide row-specific official references and applicable source-version details. If any information cannot be established, please indicate that explicitly.',
  'This request seeks documentation only; no redistribution permission or publication approval is assumed.'
 ].join('\n');
 const body={kind:PACKET,format:1,policy:reg.id,registrySha256:PIN,checkpointSha256:plan.checkpointSha256,
  worklistSha256:plan.worklistSha256,requestSha256:request,taskSha256:t.taskSha256,
  observationId:t.observationId,sourceVersion:t.sourceVersion,lineageReceiptSha256:t.lineageReceiptSha256,
  contactContext:t.contactContext,draftText,deliveryState:'unsent-local-draft',...closed};
 return {...body,packetSha256:hash(body)};
}
async function packet(plan,request,checkpoint,expected,journals){
 return draft(await verify(plan,checkpoint,expected,journals),request);
}
async function verifyPacket(value,plan,checkpoint,expected,journals){
 ok(value?.kind===PACKET&&value.format===1,'Invalid unsent request packet');
 const rebuilt=await packet(plan,value.requestSha256,checkpoint,expected,journals);
 ok(same(rebuilt,value),'Stale, incomplete or modified request packet');return rebuilt;
}
function privatePath(file){
 ok(typeof file==='string'&&file.length<=4096&&path.isAbsolute(file)&&path.resolve(file)===file&&path.extname(file)==='.json',
  'Use an absolute normalized private JSON path');
 const parent=path.dirname(file);
 ok(file!==p.root&&!file.startsWith(p.root+path.sep)&&fs.realpathSync(parent)===parent&&fs.statSync(parent).isDirectory(),
  'Private path must be outside the checkout and symlink-free');
 for(let dir=parent;;dir=path.dirname(dir)){
  let marker=false;try{fs.lstatSync(path.join(dir,'.git'));marker=true}catch(e){if(e.code!=='ENOENT')throw e}
  ok(!marker,'Private path must be outside every Git checkout');if(dir===path.dirname(dir))break;
 }
 return file;
}
function read(file,max=MAX_BYTES){return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(history.readBytes(privatePath(file),max)))}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private provider request planning');return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...a]=process.argv.slice(2);
 const prep=cmd==='--prepare'&&a.length>=4&&a.length<=7,check=cmd==='--verify'&&a.length>=4&&a.length<=7,
  make=cmd==='--packet'&&a.length>=6&&a.length<=9,checkPacket=cmd==='--verify-packet'&&a.length>=5&&a.length<=8;
 ok(prep||check||make||checkPacket,'Use --prepare CHECKPOINT EXPECTED NEW_WORKLIST JOURNAL... | --verify CHECKPOINT EXPECTED WORKLIST JOURNAL... | --packet CHECKPOINT EXPECTED WORKLIST REQUEST_SHA NEW_PACKET JOURNAL... | --verify-packet CHECKPOINT EXPECTED WORKLIST PACKET JOURNAL...');
 const output=prep?a[2]:make?a[4]:null;
 if(output)io.location(privatePath(output));
 const rev=revision(),cp=read(a[0],r70.maxCheckpointBytes),expected=a[1],files=a.slice(prep||check?3:make?5:4);
 ok(files.length>=1&&files.length<=r70.maxSegments&&new Set(files).size===files.length,'Supply 1–4 distinct ordered journal files');
 const journals=files.map(f=>read(f));
 let result;
 if(prep)result=await prepare(cp,expected,journals);
 else{
  const plan=read(a[2],reg.maxPlanBytes);
  result=check?await verify(plan,cp,expected,journals):make?await packet(plan,a[3],cp,expected,journals):
   await verifyPacket(read(a[3],reg.maxPacketBytes),plan,cp,expected,journals);
 }
 ok(revision()===rev,'Checkout changed during provider request planning');
 if(output){
  ok(Buffer.byteLength(JSON.stringify(result,null,2)+'\n')<=(prep?reg.maxPlanBytes:reg.maxPacketBytes),'Private planning output exceeds bound');
  io.write(privatePath(output),result);
 }
 const status=result.kind===PLAN?{worklistSha256:result.worklistSha256,summary:result.summary}:
  {packetSha256:result.packetSha256,deliveryState:result.deliveryState};
 console.log(p.json({status:reg.state,...status,...closed}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={prepare,verify,packet,verifyPacket};

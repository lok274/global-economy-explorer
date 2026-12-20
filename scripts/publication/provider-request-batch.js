// Stage 72: fully replayed series batches and exact plain-text unsent operator handoff.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const p=require('./pipeline'),planning=require('./provider-request-planning'),history=require('./provider-evidence-history'),io=require('./private-candidate');
const reg=require('./provider-batch-registry.json'),r71=require('./provider-request-registry.json'),r70=require('./provider-continuity-registry.json');
const {requireOk:ok}=require('../review/packet'),{MAX_BYTES}=require('./machine-engine'),{BOUNDARY}=require('./source-published-policy');
const PIN='ac954bed9ac5d70a610006f0622f031243ee08236b5313eb2aca482ce80ce83a',KIND='gese-provider-request-batch';
const {hash}=p,same=(a,b)=>hash(a)===hash(b),digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const rawHash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const closed={submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY};
function policy(){
 ok(hash(reg)===PIN&&hash(r71)===reg.stage71RegistrySha256&&hash(r70)===r71.stage70RegistrySha256&&
  r71.sourceVersion===reg.sourceVersion&&r71.referenceLedgerSha256===reg.referenceLedgerSha256&&r71.legacyLedgerSha256===reg.legacyLedgerSha256&&
  same(r71.series,reg.series)&&same(r71.economies,reg.economies)&&r71.year===reg.year&&
  same(Object.keys(r71.questions),[...reg.commonQuestions,...reg.followupQuestions]),'Provider batch handoff policy changed');
}
function coverage(plan,packets){
 ok(Array.isArray(packets)&&packets.length===reg.series.length*reg.economies.length,'Require exactly ten current individual request packets');
 const map=new Map();
 for(const v of packets){
  ok(v?.kind==='gese-provider-request-draft'&&v.format===1&&digest(v.requestSha256)&&digest(v.packetSha256)&&
   !map.has(v.requestSha256),'Invalid or duplicate individual request packet');
  map.set(v.requestSha256,v);
 }
 ok(plan.tasks.length===map.size&&plan.tasks.every(t=>map.has(t.requestSha256)),'Individual packets do not cover exact worklist');
 return map;
}
function group(plan,seriesCode,packets){
 const tasks=plan.tasks.filter(t=>t.seriesCode===seriesCode);
 ok(tasks.length===reg.economies.length&&tasks.every((t,n)=>t.economyId===reg.economies[n]),'Unexpected series/economy coverage');
 const rows=tasks.map((t,n)=>{
  const ids=t.questions.map(q=>q.id);
  ok(same(ids.slice(0,reg.commonQuestions.length),reg.commonQuestions)&&
   same(ids.slice(reg.commonQuestions.length),reg.followupQuestions.filter(id=>ids.includes(id)))&&
   t.questions.every(q=>q.text===r71.questions[q.id])&&new Set(ids).size===ids.length,
   'Unexpected row-specific question scope');
  const v=packets.get(t.requestSha256);
  ok(v.taskSha256===t.taskSha256&&v.observationId===t.observationId&&v.deliveryState==='unsent-local-draft'&&
   Object.entries(closed).every(([k,val])=>v[k]===val),'Expected bound unsent individual packet');
  return {ordinal:n+1,economyId:t.economyId,seriesCode:t.seriesCode,year:t.year,sourceVersion:t.sourceVersion,
   observationId:t.observationId,requestSha256:t.requestSha256,taskSha256:t.taskSha256,
   lineageReceiptSha256:t.lineageReceiptSha256,packetSha256:v.packetSha256,locator:t.locator,
   state:t.state,action:t.action,questionIds:ids,missingDeclarations:t.missingClaimFields.length,
   identityConflict:t.identityConflict,sharedArtifactNeedsRowBinding:t.sharedArtifactNeedsRowBinding};
 });
 // Never copy the input packets' draftText or untrusted response content. Construct only
 // fixed wording and the exact validated public-style row identifiers and locators.
 const text=[
  'Subject: Row-specific documentation request for WDI indicator '+seriesCode,
  '',
  'I am seeking authoritative documentation for five distinct observations of this WDI indicator.',
  'Indicator code: '+seriesCode,
  'Observation year: '+reg.year,
  'Archived WDI snapshot date: '+reg.sourceVersion.slice(4,14),
  '',
  'Please answer Q1–Q5 separately for EACH observation listed below. A shared document may be cited only with an exact row or scope reference for each observation; do not assume a common provider, source release or redistribution basis.',
  ...reg.commonQuestions.map((id,n)=>'Q'+(n+1)+'. '+r71.questions[id]),'',
  ...rows.flatMap(row=>[
   'Observation '+row.ordinal+' — '+row.economyId,
   'Economy code: '+row.economyId,
   'WDI record locator: '+row.locator,
   'Required responses: Q1, Q2, Q3, Q4 and Q5 for '+row.economyId+'.',
   ...row.questionIds.slice(reg.commonQuestions.length).map(id=>'Additional question for '+row.economyId+': '+r71.questions[id]),
   ''
  ]),
  'Please identify official row-specific references and applicable source-version details; mark any unavailable information explicitly.',
  'This is a documentation request only. No redistribution permission or publication approval is assumed.',
  ''
 ].join('\n');
 const bytes=Buffer.from(text,'utf8');
 ok(bytes.length<=reg.maxTextBytes,'Batch draft exceeds text byte limit');
 const body={seriesCode,year:reg.year,sourceVersion:reg.sourceVersion,contactContext:r71.helpdesk,rows,
  rowCount:rows.length,questionApplications:rows.reduce((n,row)=>n+row.questionIds.length,0),
  missingDeclarations:rows.reduce((n,row)=>n+row.missingDeclarations,0),draftText:text,draftTextSha256:rawHash(bytes),
  draftTextBytes:bytes.length,deliveryState:'unsent-local-batch-draft',...closed};
 return {...body,groupSha256:hash({policy:reg.id,...body})};
}
async function prepare(worklist,checkpoint,expected,journals,packets){
 policy();
 const plan=await planning.verify(worklist,checkpoint,expected,journals),map=coverage(plan,packets);
 ok(plan.registrySha256===reg.stage71RegistrySha256&&plan.checkpointSha256===expected&&plan.referenceLedgerSha256===reg.referenceLedgerSha256&&
  plan.legacyLedgerSha256===reg.legacyLedgerSha256&&plan.summary.requests===10&&plan.summary.existingReferences===5&&
  ['exactProviderRows','redistributionQualifiedRows','referenceEligible','formalEligible'].every(k=>plan.summary[k]===0)&&
  Object.entries(closed).every(([k,v])=>plan[k]===v),'Expected closed Stage 71 planning projection');
 // Reuse Stage 71's full replay/packet validator; do not duplicate its receipt contract.
 const verified=new Map();
 for(const t of plan.tasks){
  const v=await planning.verifyPacket(map.get(t.requestSha256),plan,checkpoint,expected,journals);
  verified.set(t.requestSha256,v);
 }
 const groups=reg.series.map(seriesCode=>group(plan,seriesCode,verified));
 const flat=groups.flatMap(g=>g.rows);
 ok(flat.length===10&&new Set(flat.map(r=>r.requestSha256)).size===10&&
  flat.every((r,n)=>r.requestSha256===plan.tasks[n].requestSha256),'Unexpected batch coverage');
 const body={kind:KIND,format:1,policy:reg.id,registrySha256:PIN,stage71Base:reg.stage71Base,
  checkpointSha256:expected,worklistSha256:plan.worklistSha256,stage68BundleSha256:plan.stage68BundleSha256,
  stage68ReportSha256:plan.stage68ReportSha256,referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,
  summary:{batches:groups.length,coveredRequests:flat.length,verifiedIndividualPackets:verified.size,
   questionApplications:groups.reduce((n,g)=>n+g.questionApplications,0),missingDeclarations:plan.summary.missingDeclarations,
   awaitingResponses:plan.summary.awaitingResponses,inputRecords:plan.summary.inputRecords,conflictingRows:plan.summary.conflictingRows,
   sharedBindingGaps:plan.summary.sharedBindingGaps,existingReferences:5,exactProviderRows:0,redistributionQualifiedRows:0,referenceEligible:0,formalEligible:0},
  groups,provenance:'private-unsent-batch-projection-not-authentication-or-delivery',...closed};
 return {...body,batchSha256:hash(body)};
}
async function verify(batch,worklist,checkpoint,expected,journals,packets){
 const rebuilt=await prepare(worklist,checkpoint,expected,journals,packets);
 ok(batch?.kind===KIND&&batch.format===1&&same(rebuilt,batch),'Stale, incomplete or modified batch');
 return rebuilt;
}
function select(batch,seriesCode){
 ok(reg.series.includes(seriesCode),'Select exact registered series code');
 const g=batch.groups.find(g=>g.seriesCode===seriesCode);
 ok(g,'Missing series group');return g;
}
async function render(batch,seriesCode,worklist,checkpoint,expected,journals,packets){
 ok(reg.series.includes(seriesCode),'Select exact registered series code');
 const g=select(await verify(batch,worklist,checkpoint,expected,journals,packets),seriesCode);
 return Buffer.from(g.draftText,'utf8');
}
async function verifyText(bytes,batch,seriesCode,worklist,checkpoint,expected,journals,packets){
 ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=reg.maxTextBytes,'Invalid text bytes');
 const rebuilt=await render(batch,seriesCode,worklist,checkpoint,expected,journals,packets);
 ok(bytes.equals(rebuilt),'Stale, incomplete or modified batch text');
 return {seriesCode,byteLength:bytes.length,textSha256:rawHash(bytes),deliveryState:'unsent-local-batch-draft',...closed};
}
// Keep JSON binding manifests and plaintext handoffs outside all checkouts.
function privatePath(file,ext='.json'){
 ok(typeof file==='string'&&file.length<=4096&&path.isAbsolute(file)&&path.resolve(file)===file&&path.extname(file)===ext,
  'Use an absolute normalized private '+ext+' path');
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
function absent(file){try{fs.lstatSync(file);throw Error('Private output already exists')}catch(e){if(e.code!=='ENOENT')throw e}return file}
function writeText(file,bytes){
 const target=absent(privatePath(file,'.txt'));
 ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=reg.maxTextBytes,'Invalid text output size');
 const tmp=path.join(path.dirname(target),'.gese-batch-'+crypto.randomBytes(16).toString('hex'));
 let fd,created=false;
 try{fd=fs.openSync(tmp,'wx',0o600);created=true;fs.writeFileSync(fd,bytes);fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;
  fs.linkSync(tmp,target)}finally{if(fd!==undefined)fs.closeSync(fd);if(created)fs.unlinkSync(tmp)}
}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for provider batch handoff');return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...a]=process.argv.slice(2),prep=cmd==='--prepare',check=cmd==='--verify',make=cmd==='--render',checkText=cmd==='--verify-text';
 ok(prep||check||make||checkText,'Use --prepare CHECKPOINT EXPECTED WORKLIST NEW_BATCH --journals JOURNAL... --packets TEN_PACKETS... | --verify CHECKPOINT EXPECTED WORKLIST BATCH --journals ... --packets ... | --render CHECKPOINT EXPECTED WORKLIST BATCH SERIES NEW_TEXT --journals ... --packets ... | --verify-text CHECKPOINT EXPECTED WORKLIST BATCH SERIES TEXT --journals ... --packets ...');
 const split=prep||check?4:6,packetIndex=a.indexOf('--packets',split+1);
 ok(a[split]==='--journals'&&packetIndex>split+1&&packetIndex<=split+1+r70.maxSegments&&
  a.length-packetIndex-1===reg.series.length*reg.economies.length,'Supply 1–4 ordered journals and exactly ten individual packet paths');
 const journalsFiles=a.slice(split+1,packetIndex),packetFiles=a.slice(packetIndex+1);
 ok(new Set([...journalsFiles,...packetFiles]).size===journalsFiles.length+packetFiles.length,'Duplicate input path');
 if(make||checkText)ok(reg.series.includes(a[4]),'Select exact registered series code');
 if(prep)io.location(privatePath(a[3]));
 if(make)absent(privatePath(a[5],'.txt'));
 const rev=revision(),checkpoint=read(a[0],r70.maxCheckpointBytes),expected=a[1],worklist=read(a[2],r71.maxPlanBytes),
  journals=journalsFiles.map(f=>read(f)),packets=packetFiles.map(f=>read(f,r71.maxPacketBytes));
 let result,bytes;
 if(prep)result=await prepare(worklist,checkpoint,expected,journals,packets);
 else{
  const batch=read(a[3],reg.maxBatchBytes);
  if(check)result=await verify(batch,worklist,checkpoint,expected,journals,packets);
  else if(make){
   bytes=await render(batch,a[4],worklist,checkpoint,expected,journals,packets);
   result={seriesCode:a[4],byteLength:bytes.length,textSha256:rawHash(bytes),deliveryState:'unsent-local-batch-draft'};
  }else result=await verifyText(history.readBytes(privatePath(a[5],'.txt'),reg.maxTextBytes),batch,a[4],worklist,checkpoint,expected,journals,packets);
 }
 ok(revision()===rev,'Checkout changed during provider batch handoff');
 if(prep){
  ok(Buffer.byteLength(JSON.stringify(result,null,2)+'\n')<=reg.maxBatchBytes,'Private batch exceeds bound');io.write(privatePath(a[3]),result);
 }else if(make)writeText(a[5],bytes);
 const status=prep||check?{batchSha256:result.batchSha256,summary:result.summary}:result;
 console.log(p.json({status:reg.state,...status,...closed}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={prepare,verify,render,verifyText};

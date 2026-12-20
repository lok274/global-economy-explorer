// Stage 69 — bounded offline direct-file intake and anchored append-only history.
// The caller retains head tokens outside this journal. Hashes do not authenticate providers.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const p=require('./pipeline'),io=require('./private-candidate'),intake=require('./provider-evidence-intake');
const reg=require('./provider-history-registry.json'),stage68=require('./provider-intake-registry.json');
const {MAX_BYTES}=require('./machine-engine'),{requireOk:ok}=require('../review/packet'),{BOUNDARY}=require('./source-published-policy');
const PIN='0b7892dd8a98472823585a00730407f60b354f83bbfd9eb632937601bdf76c9b';
const KIND='gese-provider-history-journal',DESCRIPTOR='gese-provider-file-descriptor';
const {hash}=p,sha=b=>crypto.createHash('sha256').update(b).digest('hex'),same=(a,b)=>hash(a)===hash(b);
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const closed={submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY};

function checkPolicy(){
 ok(hash(reg)===PIN&&reg.state==='private-append-only-unregistered-evidence'&&hash(stage68)===reg.stage68RegistrySha256&&
  stage68.sourceVersion===reg.sourceVersion&&stage68.referenceLedgerSha256===reg.referenceLedgerSha256&&stage68.legacyLedgerSha256===reg.legacyLedgerSha256&&
  stage68.limits.maxResponses===reg.maxResponses&&stage68.limits.maxArtifactBytes===reg.maxArtifactBytes&&stage68.limits.maxTotalArtifactBytes===reg.maxTotalArtifactBytes,
  'Provider history policy changed');
}
function checkClosed(b){
 const r=b.report,pl=b.plan;
 ok(b.kind==='gese-provider-intake-bundle'&&b.format===1&&digest(b.bundleSha256)&&digest(r.reportSha256)&&digest(pl.planSha256)&&
  pl.registrySha256===reg.stage68RegistrySha256&&r.registrySha256===reg.stage68RegistrySha256&&
  r.referenceLedgerSha256===reg.referenceLedgerSha256&&r.legacyLedgerSha256===reg.legacyLedgerSha256&&
  pl.requests.length===10&&pl.requests.every(q=>q.sourceVersion===reg.sourceVersion)&&
  r.summary.requests===10&&r.summary.existingReferences===5&&r.summary.exactProviderRows===0&&r.summary.redistributionQualifiedRows===0&&
  r.summary.referenceEligible===0&&r.summary.formalEligible===0&&r.summary.inputRecords===b.input.responses.length&&
  r.rows.length===10&&r.rows.every(row=>row.providerOrigin==='unresolved'&&row.rightsProofSha256===null&&!row.referenceEligible&&!row.formalEligible)&&
  Object.entries(closed).every(([k,v])=>b[k]===v&&r[k]===v),'Expected closed, exact Stage 68 reconciliation');
}
function genesis(b){
 const body={kind:'gese-provider-history-genesis',format:1,registrySha256:PIN,stage68Base:reg.stage68Base,
  stage68BundleSha256:b.bundleSha256,planSha256:b.plan.planSha256,reportSha256:b.report.reportSha256,
  inputRecords:b.input.responses.length,referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,...closed};
 return {...body,genesisSha256:hash(body)};
}
function checkpoint(entryList,g){return entryList.length?entryList.at(-1).entrySha256:g.genesisSha256}
function finish(b,g,entries,latest){
 const body={kind:KIND,format:1,policy:reg.id,registrySha256:PIN,stage68Base:reg.stage68Base,baseline:b,genesis:g,entries,
  headSha256:checkpoint(entries,g),latestBundleSha256:latest.bundleSha256,latestReport:latest.report,
  provenance:'local-hash-chain-requires-external-head-token-not-provider-authentication',...closed};
 return {...body,journalSha256:hash(body)};
}
async function init(baseline){
 checkPolicy();const b=await intake.verify(baseline);checkClosed(b);
 return finish(b,genesis(b),[],b);
}
function entryFor(prev,latest,response,sequence,previousHead){
 const map=new Map(prev.report.rows.map(r=>[r.observationId,r.reconciliationSha256]));
 const changedRows=latest.report.rows.filter(r=>map.get(r.observationId)!==r.reconciliationSha256).map(r=>({
  observationId:r.observationId,beforeSha256:map.get(r.observationId),afterSha256:r.reconciliationSha256,state:r.state}));
 const body={kind:'gese-provider-history-entry',format:1,registrySha256:PIN,sequence,previousHeadSha256:previousHead,
  response,addedResponseSha256:hash(response),previousBundleSha256:prev.bundleSha256,previousReportSha256:prev.report.reportSha256,
  resultBundleSha256:latest.bundleSha256,resultReportSha256:latest.report.reportSha256,inputRecords:latest.input.responses.length,
  uniqueReceipts:latest.report.summary.uniqueReceipts,duplicateOccurrences:latest.report.summary.duplicateOccurrences,changedRows,...closed};
 return {...body,entrySha256:hash(body)};
}
async function applyResponse(previous,response){
 ok(previous.input.responses.length<reg.maxResponses,'Stage 68 response count bound exceeded');
 const next=await intake.reconcile(previous.source,{...previous.input,responses:[...previous.input.responses,response]});
 checkClosed(next);
 ok(next.plan.planSha256===previous.plan.planSha256&&next.source.bundleSha256===previous.source.bundleSha256&&
  next.input.responses.length===previous.input.responses.length+1&&
  same(next.input.responses.slice(0,-1),previous.input.responses)&&same(next.input.responses.at(-1),response),
  'Append did not preserve all preceding response records');
 return next;
}
async function replay(journal,expectedHead){
 checkPolicy();
 ok(journal?.kind===KIND&&journal.format===1&&Array.isArray(journal.entries)&&journal.entries.length<=reg.maxEntries&&digest(journal.journalSha256),
  'Invalid or oversized provider history');
 ok(digest(expectedHead)&&journal.headSha256===expectedHead,'Expected external head token does not match journal');
 const baseline=await intake.verify(journal.baseline);checkClosed(baseline);
 const g=genesis(baseline);ok(same(g,journal.genesis),'Provider history genesis differs');
 let latest=baseline,head=g.genesisSha256;
 const rebuilt=[];
 for(const raw of journal.entries){
  ok(raw?.kind==='gese-provider-history-entry'&&raw.sequence===rebuilt.length+1&&raw.previousHeadSha256===head&&digest(raw.entrySha256),
   'History sequence, link or entry digest invalid');
  const next=await applyResponse(latest,raw.response),entry=entryFor(latest,next,raw.response,rebuilt.length+1,head);
  ok(same(entry,raw),'History entry incomplete or tampered');rebuilt.push(entry);latest=next;head=entry.entrySha256;
 }
 ok(head===expectedHead,'Replayed history head does not match external token');
 const result=finish(baseline,g,rebuilt,latest);
 ok(same(result,journal),'Provider history incomplete or tampered');
 return {journal:result,latest};
}
async function verify(journal,expectedHead){return (await replay(journal,expectedHead)).journal}
async function materialize(journal,expectedHead){return (await replay(journal,expectedHead)).latest}
const descriptorFields=['kind','format','headSha256','requestSha256','responseId','receivedAtUtc','channel','claimedSender','claimedLocator','claims','mediaType'];
async function descriptor(journal,expectedHead,requestSha256){
 const {latest}=await replay(journal,expectedHead);
 ok(latest.plan.requests.some(r=>r.requestSha256===requestSha256),'Unknown request digest');
 return {kind:DESCRIPTOR,format:1,headSha256:expectedHead,requestSha256,responseId:null,receivedAtUtc:null,channel:'other',
  claimedSender:null,claimedLocator:null,claims:Object.fromEntries(stage68.claimFields.map(k=>[k,null])),mediaType:'text/plain'};
}
async function append(journal,expectedHead,d,bytes){
 const {journal:current,latest}=await replay(journal,expectedHead);
 ok(current.entries.length<reg.maxEntries,'Provider history entry limit reached');
 ok(exact(d,descriptorFields)&&d.kind===DESCRIPTOR&&d.format===1&&d.headSha256===expectedHead,'Invalid or stale file descriptor');
 const q=latest.plan.requests.find(r=>r.requestSha256===d.requestSha256);
 ok(q&&Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=reg.maxArtifactBytes,'Unknown request or invalid opaque document size');
 // Request identity and artifact hash/size are computed, not accepted from the descriptor.
 const response={responseId:d.responseId,observationId:q.observationId,sourceVersion:q.sourceVersion,lineageReceiptSha256:q.lineageReceiptSha256,
  requestSha256:q.requestSha256,receivedAtUtc:d.receivedAtUtc,channel:d.channel,claimedSender:d.claimedSender,
  claimedLocator:d.claimedLocator,claims:d.claims,artifact:{mediaType:d.mediaType,byteLength:bytes.length,sha256:sha(bytes),bodyBase64:bytes.toString('base64')}};
 const next=await applyResponse(latest,response),entry=entryFor(latest,next,response,current.entries.length+1,expectedHead);
 return finish(current.baseline,current.genesis,[...current.entries,entry],next);
}
async function compare(left,leftHead,right,rightHead){
 const a=(await replay(left,leftHead)).journal,b=(await replay(right,rightHead)).journal;
 const sameBaseline=a.genesis.genesisSha256===b.genesis.genesisSha256;let common=0;
 if(sameBaseline)while(common<Math.min(a.entries.length,b.entries.length)&&a.entries[common].entrySha256===b.entries[common].entrySha256)common++;
 const state=!sameBaseline?'different-baseline':common===a.entries.length&&common===b.entries.length?'identical':
  common===a.entries.length?'right-descends-from-left':common===b.entries.length?'left-descends-from-right':'divergent-histories';
 return {state,commonEntries:common,leftEntries:a.entries.length,rightEntries:b.entries.length,leftHead:a.headSha256,rightHead:b.headSha256,
  sameBaseline,automaticMergeAllowed:false,...closed};
}

// All Stage 69 CLI paths must be outside *every* Git checkout, not just the current one.
function privatePath(file){
 ok(typeof file==='string'&&file.length<=4096&&path.isAbsolute(file),'Use an absolute private file path');
 const target=path.resolve(file),parent=path.dirname(target);
 ok(target!==p.root&&!target.startsWith(p.root+path.sep)&&fs.realpathSync(parent)===parent&&fs.statSync(parent).isDirectory(),
  'Private path must be outside the checkout and symlink-free');
 for(let dir=parent;;dir=path.dirname(dir)){
  let marker=false;try{fs.lstatSync(path.join(dir,'.git'));marker=true}catch(e){if(e.code!=='ENOENT')throw e}
  ok(!marker,'Private path must be outside every Git checkout');
  if(dir===path.dirname(dir))break;
 }
 return target;
}
function readBytes(file,max=reg.maxArtifactBytes){
 ok(Number.isSafeInteger(max)&&max>0&&max<=MAX_BYTES,'Invalid private file byte bound');
 const target=privatePath(file);
 // O_NONBLOCK avoids blocking on a FIFO. Validate the open fd, not a name-only precheck.
 const fd=fs.openSync(target,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
 try{
  const s=fs.fstatSync(fd),named=fs.lstatSync(target);
  ok(s.isFile()&&named.isFile()&&named.dev===s.dev&&named.ino===s.ino&&fs.realpathSync(target)===target&&
   Number.isSafeInteger(s.size)&&s.size>0&&s.size<=max,'Invalid, symlinked, nonregular or oversized private file');
  const bytes=Buffer.alloc(s.size);let offset=0;
  while(offset<bytes.length){const n=fs.readSync(fd,bytes,offset,bytes.length-offset,offset);ok(n>0,'Private file changed while reading');offset+=n}
  const extra=fs.readSync(fd,Buffer.alloc(1),0,1,s.size),end=fs.fstatSync(fd),last=fs.lstatSync(target);
  ok(extra===0&&end.size===s.size&&end.mtimeMs===s.mtimeMs&&end.ctimeMs===s.ctimeMs&&last.isFile()&&last.dev===s.dev&&last.ino===s.ino,
   'Private file changed while reading');
  return bytes;
 }finally{fs.closeSync(fd)}
}
function readJSON(file){ok(path.extname(file)==='.json','Use a private JSON file');return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readBytes(file,MAX_BYTES)))}
function outPath(file){return io.location(privatePath(file))}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private provider history');return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...a]=process.argv.slice(2),create=cmd==='--init'&&a.length===2,
  desc=cmd==='--descriptor'&&a.length===4,add=cmd==='--append'&&a.length===5,
  check=cmd==='--verify'&&a.length===2,mat=cmd==='--materialize'&&a.length===3,cmp=cmd==='--compare'&&a.length===4;
 ok(create||desc||add||check||mat||cmp,
  'Use --init STAGE68_JSON NEW_JOURNAL | --descriptor JOURNAL EXPECTED_HEAD REQUEST_SHA NEW_DESCRIPTOR | --append JOURNAL EXPECTED_HEAD DESCRIPTOR PRIVATE_FILE NEW_JOURNAL | --verify JOURNAL EXPECTED_HEAD | --materialize JOURNAL EXPECTED_HEAD NEW_STAGE68_JSON | --compare LEFT LEFT_HEAD RIGHT RIGHT_HEAD');
 const writable=create||desc||add||mat;
 if(writable)outPath(a.at(-1));
 const rev=revision(),first=readJSON(a[0]);let out,status;
 if(create)out=await init(first);
 else if(desc){out=await descriptor(first,a[1],a[2]);status={headSha256:a[1],requestSha256:out.requestSha256,descriptorState:'operator-fields-required'}}
 else if(add)out=await append(first,a[1],readJSON(a[2]),readBytes(a[3]));
 else if(check)out=await verify(first,a[1]);
 else if(mat){out=await materialize(first,a[1]);status={headSha256:a[1],latestBundleSha256:out.bundleSha256,summary:out.report.summary}}
 else{out=await compare(first,a[1],readJSON(a[2]),a[3]);status=out}
 if(!status)status={headSha256:out.headSha256,journalSha256:out.journalSha256,entries:out.entries.length,latestBundleSha256:out.latestBundleSha256,
  summary:out.latestReport.summary};
 ok(revision()===rev,'Checkout changed during provider history');
 if(writable)io.write(outPath(a.at(-1)),out);
 // Only aggregates and digests are printed. File content and declared claims stay private.
 console.log(p.json({status:reg.state,...status,...closed}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={init,descriptor,append,verify,materialize,compare,readBytes};

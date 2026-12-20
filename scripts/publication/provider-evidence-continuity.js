// Stage 70: offline checkpoint of fully replayed Stage 69 segments. No source or authority changes.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const p=require('./pipeline'),history=require('./provider-evidence-history'),io=require('./private-candidate');
const reg=require('./provider-continuity-registry.json'),r69=require('./provider-history-registry.json');
const {MAX_BYTES}=require('./machine-engine'),{requireOk:ok}=require('../review/packet'),{BOUNDARY}=require('./source-published-policy');
const PIN='6be6cbd1e04362ed4c8faf7aac36c1737be8a842a6a0e7175695969146d2b5b7',KIND='gese-provider-continuity-checkpoint';
const {hash}=p,same=(a,b)=>hash(a)===hash(b),digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const closed={submissionTracked:false,sentByTool:false,activationReady:false,...BOUNDARY};
function policy(){
 ok(hash(reg)===PIN&&hash(r69)===reg.stage69RegistrySha256&&r69.sourceVersion===reg.sourceVersion&&
  r69.referenceLedgerSha256===reg.referenceLedgerSha256&&r69.legacyLedgerSha256===reg.legacyLedgerSha256&&
  r69.maxEntries===reg.maxEntriesPerSegment&&r69.maxResponses===reg.maxResponses&&r69.maxTotalArtifactBytes===reg.maxTotalArtifactBytes&&
  reg.maxSegments*reg.maxEntriesPerSegment===reg.maxResponses,'Provider continuity policy changed');
}
function capacity(j){
 const s=j.latestReport.summary;
 return s.inputRecords<reg.maxResponses&&s.totalArtifactBytes<reg.maxTotalArtifactBytes;
}
function canRoll(items){
 const last=items.at(-1).journal;
 return items.length<reg.maxSegments&&last.entries.length===reg.maxEntriesPerSegment&&capacity(last);
}
async function verified(journal,head){
 // materialize replays the complete Stage 69 journal against this exact head.
 const latest=await history.materialize(journal,head),s=latest.report.summary;
 ok(s.requests===10&&s.existingReferences===5&&s.exactProviderRows===0&&s.redistributionQualifiedRows===0&&
  s.referenceEligible===0&&s.formalEligible===0&&Object.entries(closed).every(([k,v])=>latest[k]===v&&journal[k]===v),
  'Continuity requires closed evidence gates');
 return {journal,latest};
}
function row({journal:j,latest:b},n){
 return {sequence:n,genesisSha256:j.genesis.genesisSha256,headSha256:j.headSha256,journalSha256:j.journalSha256,
  baselineBundleSha256:j.baseline.bundleSha256,latestBundleSha256:b.bundleSha256,latestReportSha256:b.report.reportSha256,
  baselineRecords:j.baseline.input.responses.length,latestRecords:b.input.responses.length,entries:j.entries.length};
}
function bridge(previous,next){
 ok(previous.journal.entries.length===reg.maxEntriesPerSegment&&capacity(previous.journal),
  'Rollover requires full preceding segment and remaining cumulative capacity');
 // Exact Stage 68 materialization, not just counts or shared source version.
 ok(same(previous.latest,next.journal.baseline),'Rollover baseline must be exact preceding materialization');
}
function build(items){
 ok(items.length>=1&&items.length<=reg.maxSegments,'Invalid segment count');
 for(let n=1;n<items.length;n++)bridge(items[n-1],items[n]);
 const first=items[0],last=items.at(-1),segments=items.map((v,n)=>row(v,n+1));
 const entries=segments.reduce((sum,s)=>sum+s.entries,0),initialRecords=segments[0].baselineRecords;
 ok(initialRecords+entries===last.latest.input.responses.length,'Continuity response count differs');
 const body={kind:KIND,format:1,policy:reg.id,registrySha256:PIN,stage69Base:reg.stage69Base,
  sourceVersion:reg.sourceVersion,sourceBundleSha256:first.latest.source.bundleSha256,planSha256:first.latest.plan.planSha256,
  referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,
  segments,initialRecords,entries,latestHeadSha256:last.journal.headSha256,latestBundleSha256:last.latest.bundleSha256,
  latestReportSha256:last.latest.report.reportSha256,summary:last.latest.report.summary,rolloverAvailable:canRoll(items),
  appendCapacityAvailable:last.journal.entries.length<reg.maxEntriesPerSegment&&capacity(last.journal),
  provenance:'external-checkpoint-required-local-continuity-not-authentication',automaticMergeAllowed:false,...closed};
 return {...body,checkpointSha256:hash(body)};
}
async function init(journal,head){
 policy();return build([await verified(journal,head)]);
}
function anchored(checkpoint,expected,segmentCount){
 ok(checkpoint?.kind===KIND&&checkpoint.format===1&&Array.isArray(checkpoint.segments)&&
  checkpoint.segments.length>=1&&checkpoint.segments.length<=reg.maxSegments&&checkpoint.segments.length===segmentCount,
  'Missing, extra or invalid continuity segments');
 ok(digest(expected)&&checkpoint.checkpointSha256===expected,'Expected external checkpoint token does not match');
 const {checkpointSha256,...body}=checkpoint;
 ok(hash(body)===expected&&checkpoint.registrySha256===PIN,'Checkpoint digest or policy differs');
}
async function replay(checkpoint,expected,journals){
 policy();ok(Array.isArray(journals),'Supply ordered Stage 69 journals');
 anchored(checkpoint,expected,journals.length);
 const items=[];
 for(let n=0;n<journals.length;n++){
  const descriptor=checkpoint.segments[n];
  ok(descriptor?.sequence===n+1&&digest(descriptor.headSha256)&&digest(descriptor.journalSha256)&&
   journals[n]?.journalSha256===descriptor.journalSha256,'Segment identity or order differs');
  const v=await verified(journals[n],descriptor.headSha256);
  if(n)bridge(items[n-1],v);
  ok(same(descriptor,row(v,n+1)),'Segment descriptor differs');
  items.push(v);
 }
 const rebuilt=build(items);
 ok(same(rebuilt,checkpoint)&&rebuilt.checkpointSha256===expected,'Replayed checkpoint differs');
 return {items,checkpoint:rebuilt};
}
async function verify(checkpoint,expected,journals){return (await replay(checkpoint,expected,journals)).checkpoint}
async function recover(checkpoint,expected,journals){return (await replay(checkpoint,expected,journals)).items.at(-1).latest}
async function prepareRollover(checkpoint,expected,journals){
 const {items}=await replay(checkpoint,expected,journals);
 ok(canRoll(items),'Rollover unavailable: preceding segment must be full with remaining cumulative capacity');
 return history.init(items.at(-1).latest);
}
async function advance(checkpoint,expected,journals,candidate,candidateHead){
 const {items}=await replay(checkpoint,expected,journals);
 const old=items.at(-1),next=await verified(candidate,candidateHead);
 if(old.journal.genesis.genesisSha256===candidate.genesis.genesisSha256){
  // A strict descendant of the accepted tail only, with every former entry retained.
  const a=old.journal.entries,b=candidate.entries;
  ok(b.length>a.length&&a.every((entry,n)=>same(entry,b[n])),'Candidate is not a strict descendant of accepted tail');
  items[items.length-1]=next;
 }else{
  ok(canRoll(items)&&candidate.entries.length===0,'New segment requires explicit empty rollover from full accepted tail');
  bridge(old,next);items.push(next);
 }
 return build(items);
}
// Check file boundaries before reading or creating; do not infer filenames from checkpoint contents.
function privatePath(file){
 ok(typeof file==='string'&&file.length<=4096&&path.isAbsolute(file)&&path.resolve(file)===file&&path.extname(file)==='.json',
  'Use an absolute normalized private JSON path');
 const parent=path.dirname(file);
 ok(file!==p.root&&!file.startsWith(p.root+path.sep)&&fs.realpathSync(parent)===parent&&fs.statSync(parent).isDirectory(),
  'Private file must be outside the checkout and symlink-free');
 for(let dir=parent;;dir=path.dirname(dir)){
  let marker=false;try{fs.lstatSync(path.join(dir,'.git'));marker=true}catch(e){if(e.code!=='ENOENT')throw e}
  ok(!marker,'Private file must be outside every Git checkout');
  if(dir===path.dirname(dir))break;
 }
 return file;
}
function read(file,max=MAX_BYTES){
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(history.readBytes(privatePath(file),max)));
}
function readJournals(files){
 ok(files.length>=1&&files.length<=reg.maxSegments,'Supply 1–4 ordered private journal files');
 ok(new Set(files).size===files.length,'Duplicate journal path');
 return files.map(f=>read(f));
}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private provider continuity');return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...a]=process.argv.slice(2),create=cmd==='--init'&&a.length===3,
  check=cmd==='--verify'&&a.length>=3&&a.length<=6,
  restore=cmd==='--recover'&&a.length>=4&&a.length<=7,
  roll=cmd==='--prepare-rollover'&&a.length>=4&&a.length<=7,
  update=cmd==='--advance'&&a.length>=6&&a.length<=9;
 ok(create||check||restore||roll||update,'Use --init JOURNAL HEAD NEW_CHECKPOINT | --verify CHECKPOINT EXPECTED JOURNAL... | --recover CHECKPOINT EXPECTED NEW_STAGE68 JOURNAL... | --prepare-rollover CHECKPOINT EXPECTED NEW_JOURNAL JOURNAL... | --advance CHECKPOINT EXPECTED CANDIDATE CANDIDATE_HEAD NEW_CHECKPOINT JOURNAL...');
 const output=create||restore||roll?a[2]:update?a[4]:null;
 if(output)io.location(privatePath(output));
 const rev=revision();let result,summary;
 if(create)result=await init(read(a[0]),a[1]);
 else{
  const cp=read(a[0],reg.maxCheckpointBytes),expected=a[1],files=a.slice(check?2:update?5:3);
  anchored(cp,expected,files.length);const journals=readJournals(files);
  if(check)result=await verify(cp,expected,journals);
  else if(restore){result=await recover(cp,expected,journals);summary={checkpointSha256:expected,recoveredBundleSha256:result.bundleSha256,summary:result.report.summary}}
  else if(roll){result=await prepareRollover(cp,expected,journals);summary={checkpointSha256:expected,candidateHeadSha256:result.headSha256,accepted:false,summary:result.latestReport.summary}}
  else result=await advance(cp,expected,journals,read(a[2]),a[3]);
 }
 if(!summary)summary={checkpointSha256:result.checkpointSha256,segments:result.segments.length,entries:result.entries,
  rolloverAvailable:result.rolloverAvailable,appendCapacityAvailable:result.appendCapacityAvailable,summary:result.summary};
 ok(revision()===rev,'Checkout changed during provider continuity');
 if(output){
  if(create||update)ok(Buffer.byteLength(JSON.stringify(result,null,2)+'\n')<=reg.maxCheckpointBytes,'Checkpoint exceeds byte limit');
  io.write(privatePath(output),result);
 }
 console.log(p.json({status:reg.state,...summary,...closed}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={init,verify,recover,prepareRollover,advance};

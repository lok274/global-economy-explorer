// Offline canonical packet validation (not identity verification). No repository writes.
const fs=require('node:fs'),path=require('node:path'),{webcrypto,createHash}=require('node:crypto');
const root=path.resolve(__dirname,'../..'),packetLimit=4*1024*1024;
const sha256=b=>createHash('sha256').update(b).digest('hex');
const gitBlobSha=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const requireOk=(ok,msg)=>{if(!ok)throw Error(msg)};
function parsePacket(bytes){requireOk(Buffer.isBuffer(bytes)&&bytes.length<=packetLimit,'Review packet exceeds 4 MiB');try{return JSON.parse(bytes.toString('utf8'))}catch{throw Error('Invalid review packet JSON')}}
async function readModel(batchId){
  const {listWdiBatches,createStagingRepository}=await import('../../data/repositories/staging.js');
  const {createWdiStagingProvider}=await import('../../data/providers/wdi-staging.js');
  const {createQualityReviewModel}=await import('../../data/quality-review.js');
  const entry=listWdiBatches().find(b=>b.id===batchId);
  requireOk(entry,'Unknown registered WDI batch');
  const provider=createWdiStagingProvider({batchId,fetcher:async url=>{
    const file=path.resolve(root,url),base=path.resolve(root,provider.assetBase)+path.sep;
    requireOk(file.startsWith(base)&&fs.realpathSync(file)===file,'Invalid pinned snapshot path');
    return new Response(fs.readFileSync(file));
  },digest:webcrypto.subtle});
  return createQualityReviewModel(await createStagingRepository(provider).readWdiBatch(),entry);
}
async function validatePacket(bytes,date=new Date()){
  const packet=parsePacket(bytes),model=await readModel(packet?.batchId);
  const {inspectReviewPacket,reviewReport}=await import('../../data/quality-review.js');
  const inspection=inspectReviewPacket(model,packet,date),report=reviewReport(model,packet,date);
  return {packet,model,inspection,report:{...report,packetSha256:sha256(bytes)}};
}
async function validateSubmissions(dir=path.join(root,'review-submissions')){
  let count=0;
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    if(entry.name==='README.md')continue;
    requireOk(entry.isFile()&&!entry.isSymbolicLink()&&/^[A-Za-z0-9._-]+\.json$/.test(entry.name),'Unexpected review submission '+entry.name);
    await validatePacket(fs.readFileSync(path.join(dir,entry.name)));count++;
  }
  return count;
}
// Until an explicitly authorized promotion path exists, no WDI Source/Citation/Observation
// can be installed into the formal registry/partitions through normal validated releases.
function assertWdiReleaseGate(bundle){
  const direct=r=>typeof r?.id==='string'&&/^(?:SRC|CIT|OBS)\.WDI-/.test(r.id)||typeof r?.sourceRef==='string'&&r.sourceRef.startsWith('SRC.WDI-');
  const rows=[...bundle.sources,...bundle.citations,...bundle.claims,...Object.values(bundle.observations).flat()];
  requireOk(!bundle.sources.some(s=>s.catalogId==='S1')&&!rows.some(direct),'WDI promotion blocked: no separately authorized reviewed publication workflow');
}
async function validateReleaseGate(){
  const {registeredEvidenceBundle}=await import('../../data/repositories/evidence.js');
  assertWdiReleaseGate(registeredEvidenceBundle());
}
module.exports={root,packetLimit,sha256,gitBlobSha,requireOk,parsePacket,readModel,validatePacket,validateSubmissions,assertWdiReleaseGate,validateReleaseGate};

// Trusted Node-only publication engine. No staging dependency in deployed readers.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,requireOk:ok}=require('../review/packet');
const hk=require('./hk-csd');
const {PACKED_PUBLICATION,compactPublication,uniformRows}=require('../runtime-scope');
const POLICY='wdi-machine-quality-1',REPO='lok274/global-economy-explorer',MODES=['reported','estimate','forecast'];
const empty=()=>({schemaVersion:'1.0.0',sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}});
const json=v=>JSON.stringify(v,null,2)+'\n';
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
const hash=v=>sha256(canonical(v)),equal=(a,b)=>canonical(a)===canonical(b);
const rows=b=>MODES.flatMap(mode=>b.observations[mode]);
const sorted=a=>a.slice().sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
function mappings(bundle){
 const map=new Map();
 for(const o of rows(bundle)){
  const s=bundle.sources.find(s=>s.id===o.sourceRef);
  ok(s,'Missing active source');
  const m={indicatorId:o.indicatorId,sourceId:s.catalogId,seriesCode:o.seriesCode,methodologyId:o.methodologyId,scopeKey:o.scopeKey};
  map.set(canonical(m),m);
 }
 return [...map.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,m])=>m);
}
async function validateBundle(bundle){
 const {evidenceContext}=await import('../../data/evidence-contracts.js');
 const {compileVersionedEvidence}=await import('../../data/evidence-version-router.js');
 const c=evidenceContext(),indicators=Object.fromEntries(Object.entries(c.indicators).map(([id,v])=>[id,{...v,comparisonSeries:[]}]));
 for(const {indicatorId,...m} of mappings(bundle)){ok(indicators[indicatorId],'Unknown indicator');indicators[indicatorId].comparisonSeries.push(m)}
 const p=compileVersionedEvidence(bundle,{...c,indicators});
 ok(p.valid,'Formal evidence contract rejected: '+JSON.stringify(p.issues.slice(0,5)));
 ok(rows(p).length===rows(bundle).length&&p.sources.length===bundle.sources.length&&p.citations.length===bundle.citations.length&&p.claims.length===bundle.claims.length,'Nonpublished evidence in active snapshot');
 ok(bundle.claims.length===0&&bundle.sources.every(s=>s.catalogId===hk.CATALOG_ID),'Unregistered formal source or unsupported claims');
 return p;
}
function counts(bundle){return Object.fromEntries(MODES.map(m=>[m,bundle.observations[m].length]))}
// Keep small, historical releases byte-identical. Large data modules use
// the same lossless representation as the browser copy in all packages.
function publicationModule(name,records){
 const source='// Generated from formal publication ledger. Do not edit manually.\nconst '+name+' = Object.freeze('+json(records).trim()+');\nexport { '+name+' };\n';
 if(!['REPORTED_OBSERVATIONS','EVIDENCE_REGISTRY'].includes(name)||Buffer.byteLength(source)<=150*1024)return source;
 return PACKED_PUBLICATION+compactPublication(Buffer.from(source),name).toString('utf8');
}
function generated(state){
 const {bundle,activeId,ledger}=state,latest=ledger.transactions.at(-1),out={};
 out['data/publication-ledger.json']=json(ledger);
 out['data/evidence-registry.js']=publicationModule('EVIDENCE_REGISTRY',{sources:bundle.sources,citations:bundle.citations,claims:bundle.claims});
 for(const mode of MODES){
  const key=mode.toUpperCase()+'_OBSERVATIONS';
  out['data/partitions/published/'+mode+'.js']=publicationModule(key,bundle.observations[mode]);
 }
 const releasedByBatch={}; // No WDI staging batches are accepted by this policy.
 // Keep the first seven releases byte-identical. Share column names in larger catalogues.
 const series=mappings(bundle);
 const mappingSource=series.length>5?uniformRows(series):json(series).trim();
 out['data/publication-state.js']='// Generated from formal publication ledger; only active metadata, not staging or archives.\nconst PUBLICATION_STATE = Object.freeze('+json({activeReleaseId:activeId,publicationDate:latest?.plan.publicationDate||null,kind:latest?.plan.kind||null,snapshotSha256:hash(bundle),counts:counts(bundle),releasedByBatch}).trim()+');\nconst PUBLICATION_MAPPINGS = Object.freeze('+mappingSource+');\nexport { PUBLICATION_STATE, PUBLICATION_MAPPINGS };\n';
 return out;
}
async function readLedger(){return replay(JSON.parse(fs.readFileSync(path.join(root,'data/publication-ledger.json'),'utf8')))}
async function verifyReleaseGate(){
 const state=await readLedger();
 for(const [file,expected] of Object.entries(generated(state)))ok(fs.readFileSync(path.join(root,file),'utf8')===expected,'Formal publication gate: generated file mismatch '+file);
 await validateBundle(state.bundle);
 return state;
}

async function planTransaction(state, {kind, baseSha, publicationDate, target}) {
 const {comparisonDate}=await import('../../data/comparison-engine.js');
 ok(typeof baseSha==='string'&&/^[a-f0-9]{40}$/.test(baseSha),'A trusted previous gh-pages SHA is required');
 const lastDate=state.ledger.transactions.at(-1)?.plan.publicationDate;
 ok(comparisonDate(publicationDate)&&(!lastDate||publicationDate>=lastDate),'Invalid publication date or date predates previous release');
 const plan={kind,baseSha,previousReleaseId:state.activeId,publicationDate};
 let bundle;
 if(kind==='promote'){
  const additions=hk.importBatch(target,publicationDate,state.bundle);
  const activeIds=new Set(rows(state.bundle).map(row=>row.id));
  ok(additions.observations.every(row=>!activeIds.has(row.id)),'Observation is already active');
  bundle={...state.bundle,sources:sorted([...state.bundle.sources,...additions.sources]),
   citations:sorted([...state.bundle.citations,...additions.citations]),
   observations:{...state.bundle.observations,reported:sorted([...state.bundle.observations.reported,...additions.observations])}};
  Object.assign(plan,{evidenceKey:target,evidenceSha256:additions.evidenceSha256});
 }else{
  ok(kind==='rollback'&&state.history.has(target),'Unknown historic release');
  bundle=state.history.get(target);
  ok(!equal(bundle,state.bundle),'Rollback target must restore a different snapshot');
  plan.targetReleaseId=target;
 }
 await validateBundle(bundle);
 plan.snapshotSha256=hash(bundle);
 const transaction={id:'release-'+hash({policy:hk.POLICY,plan}).slice(0,24),policy:hk.POLICY,plan,packetBase64:null};
 return {transaction,bundle};
}

function append(state,{transaction,bundle}){
 return {bundle,activeId:transaction.id,history:new Map(state.history).set(transaction.id,bundle),
  ledger:{...state.ledger,transactions:[...state.ledger.transactions,transaction]}};
}

async function prepareRelease(state, intent){
 return append(state,await planTransaction(state,intent));
}

async function replay(ledger){
 ok(ledger?.schemaVersion==='1.0.0'&&Array.isArray(ledger.transactions)&&Object.keys(ledger).length===2,
  'Invalid formal ledger');
 const bundle=empty();
 let state={bundle,activeId:null,history:new Map([[null,bundle]]),ledger:{schemaVersion:'1.0.0',transactions:[]}};
 for(const transaction of ledger.transactions){
  ok(transaction?.policy===hk.POLICY&&transaction.plan,'Formal publication: retired release policy is not accepted');
  const {kind,baseSha,publicationDate,evidenceKey,targetReleaseId}=transaction.plan;
  const expected=await planTransaction(state,{kind,baseSha,publicationDate,target:kind==='promote'?evidenceKey:targetReleaseId});
  ok(equal(transaction,expected.transaction),'Formal publication transaction does not match its evidence, parent or snapshot');
  state=append(state,expected);
 }
 return state;
}
module.exports={POLICY,REPO,root,empty,json,hash,rows,mappings,counts,replay,generated,readLedger,verifyReleaseGate,prepareRelease};

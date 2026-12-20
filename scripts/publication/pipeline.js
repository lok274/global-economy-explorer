// Trusted Node-only publication engine. No staging dependency in deployed readers.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,gitBlobSha,requireOk:ok,validatePacket}=require('../review/packet');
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
 ok(bundle.claims.length===0&&bundle.sources.every(s=>s.catalogId==='S1'),'v1 supports only WDI observations, not claims or other providers');
 return p;
}
function counts(bundle){return Object.fromEntries(MODES.map(m=>[m,bundle.observations[m].length]))}
function generated(state){
 const {bundle,activeId,ledger}=state,latest=ledger.transactions.at(-1),out={};
 out['data/publication-ledger.json']=json(ledger);
 out['data/evidence-registry.js']='// Generated from formal publication ledger. Do not edit manually.\nconst EVIDENCE_REGISTRY = Object.freeze('+json({sources:bundle.sources,citations:bundle.citations,claims:bundle.claims}).trim()+');\nexport { EVIDENCE_REGISTRY };\n';
 for(const mode of MODES){const key=mode.toUpperCase()+'_OBSERVATIONS';out['data/partitions/published/'+mode+'.js']='// Generated from formal publication ledger. Do not edit manually.\nconst '+key+' = Object.freeze('+json(bundle.observations[mode]).trim()+');\nexport { '+key+' };\n'}
 const releasedByBatch={};
 for(const o of rows(bundle)){const s=bundle.sources.find(s=>s.id===o.sourceRef);const matching=ledger.transactions.find(t=>t.plan.kind==='promote'&&t.plan.review&&t.plan.selectedIds.includes(o.id)&&t.plan.changes.some(ch=>ch.sourceRef===s.id&&ch.id===o.id));if(matching)releasedByBatch[matching.plan.batchId]=(releasedByBatch[matching.plan.batchId]||0)+1}
 out['data/publication-state.js']='// Generated from formal publication ledger; only active metadata, not staging or archives.\nconst PUBLICATION_STATE = Object.freeze('+json({activeReleaseId:activeId,publicationDate:latest?.plan.publicationDate||null,kind:latest?.plan.kind||null,snapshotSha256:hash(bundle),counts:counts(bundle),releasedByBatch}).trim()+');\nconst PUBLICATION_MAPPINGS = Object.freeze('+json(mappings(bundle)).trim()+');\nexport { PUBLICATION_STATE, PUBLICATION_MAPPINGS };\n';
 return out;
}
async function readLedger(){return replay(JSON.parse(fs.readFileSync(path.join(root,'data/publication-ledger.json'),'utf8')))}
async function verifyReleaseGate(){
 const state=await readLedger();
 for(const [file,expected] of Object.entries(generated(state)))ok(fs.readFileSync(path.join(root,file),'utf8')===expected,'Formal publication gate: generated file mismatch '+file);
 await validateBundle(state.bundle);
 return state;
}

async function replay(ledger){ok(equal(ledger,{schemaVersion:'1.0.0',transactions:[]}),'Formal publication paused: retired release policy is not accepted');const bundle=empty();return {bundle,activeId:null,history:new Map([[null,bundle]]),ledger}}
module.exports={POLICY,REPO,root,empty,json,hash,rows,mappings,counts,replay,generated,readLedger,verifyReleaseGate};

// Stage 61: isolated, bounded reference-only release lane. No installation or network writes.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const p=require('./pipeline'),machine=require('./machine-engine'),policy=require('./source-published-policy'),proof=require('./source-proof'),reg=require('./reference-policy-registry.json'),{requireOk:ok}=require('../review/packet');
const LEDGER='data/reference-publication-ledger.json',VIEW='data/reference-publication.js',VERSION='2.0.0',POLICY='reference-publication-1';
const PIN='fee31c524918f8588f396477337a113630dee35ec9ca987917e5f5b1c5d0bc37',hash=p.hash,same=(a,b)=>hash(a)===hash(b),sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const genesis=()=>({schemaVersion:VERSION,transactions:[]});
const empty=()=>({schemaVersion:VERSION,sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[],source_published:[]}});
const exact=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===ks.slice().sort().join('|');
const rightsPin=()=>hash({policy:reg.policy,sourceVersion:reg.sourceVersion,rightsKey:reg.rightsKey,rightsEvidence:reg.rightsEvidence,license:reg.license,licenseUrl:reg.licenseUrl,attribution:reg.attribution,limitationsSha256:reg.limitationsSha256,registrySha256:PIN});
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
async function context(){
 ok(hash(reg)===PIN&&reg.rows.length===13&&new Set(reg.rows.map(r=>r.id)).size===13&&reg.license==='CC BY-4.0'&&reg.licenseUrl==='https://datacatalog.worldbank.org/public-licenses#cc-by'&&reg.attribution.length>80,'Reference policy registry mismatch');
 const contract=await policy.registeredDraft();ok(contract.state==='active','Reference contract not active');
 const {evidence:e,audit}=await machine.registered(reg.batchId,'pilot');
 ok(e.sourceVersion===reg.sourceVersion&&e.manifestSha256===reg.manifestSha256&&audit.auditSha256===reg.machineAuditSha256&&e.source.rights.status==='permitted','Frozen reference registration mismatch');
 const drafts=new Map(e.drafts.map(d=>[d.id,d])),audits=new Map(audit.rows.map(a=>[a.id,a])),pins=new Map(reg.rows.map(r=>[r.id,r]));
 const rows=e.rows.map(r=>{
  const id=r.observationId,d=drafts.get(id),a=audits.get(id),s=pins.get(id);
  ok(s&&d&&a&&sha(s.proofRowSha256),'Reference registry incomplete');
  const decision=policy.rowDecision(e,r,d,s,a);
  // Only the exact registered World Bank WDI series declaration is allowed. All other quality blockers survive.
  const rights=decision.exactBinding&&s.rights.key===reg.rightsKey&&s.rights.state==='exact-key-license-context-bound'&&same(s.rights.evidence,reg.rightsEvidence)&&a.grade==='A';
  if(rights){
   decision.rightsState='exact-redistribution-proof-qualified';decision.rightsProofSha256=rightsPin();
   decision.blockers=decision.blockers.filter(x=>!['source-rights-evidence-not-pinned','version-specific-redistribution-proof-required'].includes(x));
  }
  decision.policyEligible=rights&&decision.exactBinding&&decision.periodState==='reference-period-qualified'&&decision.classification===policy.MODE&&decision.blockers.length===0;
  return decision;
 }).sort((a,b)=>a.id.localeCompare(b.id,'en'));
 const ids=rows.filter(r=>r.policyEligible).map(r=>r.id);
 ok(rows.length===13&&ids.length===5&&rows.filter(r=>r.policyEligible).map(r=>r.economyId).sort().join(',')==='IDN,IND,JPN,SGP,ZAF','Unexpected reference eligibility drift');
 return {e,drafts,pins,rows,ids,contract};
}
async function audit(){const c=await context();return {policy:POLICY,registrySha256:PIN,sourceProofSha256:reg.sourceProofSha256,summary:{selected:c.rows.length,eligible:c.ids.length,blocked:c.rows.length-c.ids.length},rows:c.rows,publicationAllowed:false}}
async function verifySource(input,c){
 const v=await proof.verify(input);
 ok(v.bundleSha256===reg.sourceProofSha256&&v.report.reportSha256===reg.reportSha256&&v.plan.machineAuditSha256===reg.machineAuditSha256&&v.report.sourceAnchors.match&&v.report.rows.length===13&&v.report.rows.every(r=>c.pins.get(r.id)?.proofRowSha256===hash(r)),'Source proof is not the exact registered pilot');
 const capture=v.acquisition.captures.find(x=>x.id==='series:NY.GDP.MKTP.CD');
 ok(capture?.sha256===reg.metadataCaptureSha256,'Source metadata capture differs');
 const fields=JSON.parse(Buffer.from(capture.bodyBase64,'base64')).source[0].concept[0].variable[0].metatype,by=new Map(fields.map(f=>[f.id,f.value]));
 ok(by.size===fields.length&&same(fields.map(f=>f.id),reg.metadataFieldIds)&&by.get('Dataset')==='WB_WDI'&&by.get('License_Type')===reg.license&&by.get('License_URL')===reg.licenseUrl&&by.get('Source')===reg.attribution&&hash(by.get('Limitationsandexceptions'))===reg.limitationsSha256,'GDP metadata/license changed');
 return v;
}
const publish=(r,date)=>({...structuredClone(r),schemaVersion:VERSION,publicationStatus:'published',review:{reviewer:'Stage 61 deterministic machine policy',reviewedAt:date,evidenceNote:'Exact source and scope binding; reference-only, no independent reviewer or actual-status assertion.'},publishedAt:date});
async function releaseBundle(c,date){
 const bundle=empty();
 bundle.sources=[publish(c.e.source,date)];
 for(const id of c.ids){
  const d=c.drafts.get(id),r=c.rows.find(r=>r.id===id);
  bundle.citations.push(publish(d.citation,date));
  bundle.observations.source_published.push(publish(policy.referenceRecord(d,c.pins.get(id),r,reg.sourceProofSha256),date));
 }
 await compile(bundle);return bundle;
}
async function compile(bundle){
 const {compileVersionedEvidence}=await import('../../data/evidence-active-router.js'),{evidenceContext}=await import('../../data/evidence-contracts-v2.js');
 const out=compileVersionedEvidence(bundle,evidenceContext());
 ok(out.valid&&out.claims.length===0&&['reported','estimate','forecast'].every(m=>out.observations[m].length===0)&&out.observations.source_published.length===bundle.observations.source_published.length,'Reference-only graph invalid: '+JSON.stringify(out.issues).slice(0,1000));
 return out;
}
function specCheck(s){
 ok(exact(s,['kind','baseSha','date','target'])&&['promote','rollback'].includes(s.kind)&&/^[a-f0-9]{40}$/.test(s.baseSha||'')&&validDate(s.date)&&(s.kind==='promote'?s.target===null:s.target===null||typeof s.target==='string'&&/^REF\.[a-f0-9]{32}$/.test(s.target)),'Invalid reference transaction specification');
}
async function next(state,s,c){
 specCheck(s);ok(state.ledger.transactions.length<100,'Reference transaction limit');
 const last=state.ledger.transactions.at(-1);ok(!last||s.date>=last.plan.date,'Reference transaction date regressed');
 let bundle;
 if(s.kind==='promote'){ok(state.bundle.observations.source_published.length===0,'Reference pilot already active');bundle=await releaseBundle(c,s.date)}
 else{ok(state.activeId!==s.target&&state.activeId!==null&&state.snapshots.has(s.target),'Unknown or unchanged reference rollback target');bundle=structuredClone(state.snapshots.get(s.target))}
 const plan={...s,policy:POLICY,registrySha256:PIN,previousId:state.activeId,priorLedgerSha256:hash(state.ledger),priorSnapshotSha256:hash(state.bundle),selectedIds:s.kind==='promote'?c.ids:bundle.observations.source_published.map(x=>x.id),sourceProofSha256:reg.sourceProofSha256};
 const receipt={plan,snapshotSha256:hash(bundle),count:bundle.observations.source_published.length};
 const transaction={id:'REF.'+hash(receipt).slice(0,32),...receipt};
 return {transaction,bundle};
}
async function replay(ledger,c=undefined){
 c=c??await context();ok(exact(ledger,['schemaVersion','transactions'])&&ledger.schemaVersion===VERSION&&Array.isArray(ledger.transactions)&&ledger.transactions.length<=100,'Invalid reference ledger');
 const state={ledger:genesis(),bundle:empty(),activeId:null,snapshots:new Map([[null,empty()]])};
 for(const t of ledger.transactions){
  const plan=t?.plan;ok(plan&&exact(t,['id','plan','snapshotSha256','count']),'Malformed reference transaction');
  const {transaction,bundle}=await next(state,{kind:plan.kind,baseSha:plan.baseSha,date:plan.date,target:plan.target},c);
  ok(same(t,transaction)&&!state.snapshots.has(t.id),'Reference transaction tampered, stale or duplicate');
  state.ledger.transactions.push(transaction);state.bundle=bundle;state.activeId=t.id;state.snapshots.set(t.id,bundle);
 }
 await compile(state.bundle);return state;
}
function projection(state){
 const b=state.bundle;
 return {schemaVersion:VERSION,activeId:state.activeId,rows:b.observations.source_published.map(o=>({id:o.id,economyId:o.economyId,value:o.value,unit:o.unit,periodStart:o.periodStart,periodEnd:o.periodEnd,periodBasis:o.periodBasis,label:policy.LABEL,sourceVersion:reg.sourceVersion,sourceUrl:b.citations.find(c=>c.id===o.primaryCitationId).locator.url,license:reg.license,licenseUrl:reg.licenseUrl,attribution:reg.attribution,transformation:o.transformation.note})),transactions:state.ledger.transactions.length};
}
const generated=state=>'// Generated isolated reference projection; never a comparison or claim input.\nconst REFERENCE_PUBLICATION = '+JSON.stringify(projection(state))+';\nexport { REFERENCE_PUBLICATION };\n';
async function verifyGate(c){
 const state=await replay(JSON.parse(fs.readFileSync(path.join(p.root,LEDGER),'utf8')),c);
 ok(fs.readFileSync(path.join(p.root,VIEW),'utf8')===generated(state),'Stale or tampered reference projection');
 return state;
}
async function verifyChain(prior){
 ok(/^[a-f0-9]{40}$/.test(prior||''),'Trusted previous SHA required');
 const state=await verifyGate(),git=args=>execFileSync('git',args,{cwd:p.root,encoding:'utf8',maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
 git(['cat-file','-e',prior+'^{commit}']);
 const exists=git(['ls-tree','-r','--name-only',prior,LEDGER]).trim()===LEDGER;
 if(!exists){ok(state.ledger.transactions.length===0,'Reference lane must begin empty');return}
 const old=JSON.parse(git(['show',prior+':'+LEDGER]));await replay(old);
 ok(old.transactions.length<=state.ledger.transactions.length&&old.transactions.every((t,i)=>same(t,state.ledger.transactions[i])),'Reference ledger history rewritten');
 const added=state.ledger.transactions.slice(old.transactions.length);
 ok(added.length<=1&&added.every(t=>t.plan.baseSha===prior),'Reference transaction must extend exact trusted base');
}
async function candidate(state,s,c,input){
 const {transaction}=await next(state,s,c),ledger={schemaVersion:VERSION,transactions:[...state.ledger.transactions,transaction]},replayed=await replay(ledger,c);
 const legacy=await p.verifyReleaseGate();
 const body={kind:'gese-reference-publication-candidate',format:1,spec:s,sourceProof:s.kind==='promote'?input:null,priorReferenceLedgerSha256:hash(state.ledger),legacyLedgerSha256:hash(legacy.ledger),legacySnapshotSha256:hash(legacy.bundle),ledger,projection:projection(replayed),projectionSha256:hash(projection(replayed)),publicationAllowed:false,deploymentAllowed:false};
 return {...body,candidateSha256:hash(body)};
}
async function prepare(s,input){
 const c=await context(),state=await verifyGate(c);specCheck(s);
 if(s.kind==='promote')await verifySource(input,c);else ok(input===null,'Rollback cannot supply source captures');
 return candidate(state,s,c,input);
}
async function verify(b){
 ok(b?.kind==='gese-reference-publication-candidate'&&b.format===1,'Invalid reference candidate');
 const expected=await prepare(b.spec,b.sourceProof);ok(same(b,expected),'Reference candidate stale, incomplete or tampered');return expected;
}
module.exports={LEDGER,VIEW,context,audit,verifySource,genesis,replay,projection,generated,verifyGate,verifyChain,prepare,verify,next};

// Read-only machine quality and formal genesis verification. No external authority or application commands.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const p=require('./publication/pipeline'),{requireOk:ok}=require('./review/packet');
const sha=x=>/^[a-f0-9]{64}$/.test(x||'');
async function main(){
 const [command,...args]=process.argv.slice(2);
 if(command?.startsWith('engine-reference-')){
  const r=require('./publication/reference-engine'),io=require('./publication/private-candidate');
  if(command==='engine-reference-audit'){ok(args.length===0,'Unexpected arguments');console.log(JSON.stringify(await r.audit(),null,2));return}
  if(command==='engine-reference-verify'){ok(args.length===1,'Expected private JSON');const b=await r.verify(io.read(args[0]));console.log(JSON.stringify({candidateSha256:b.candidateSha256,count:b.projection.rows.length,deploymentAllowed:false}));return}
  const rollback=command==='engine-reference-rollback';ok((rollback||command==='engine-reference-prepare')&&args.length===4,'Expected SOURCE_PROOF_JSON or rollback TARGET, BASE_SHA, UTC_DATE, PRIVATE_JSON');
  const [input,baseSha,date,file]=args;io.location(file);
  const b=await r.prepare({kind:rollback?'rollback':'promote',baseSha,date,target:rollback&&input!=='GENESIS'?input:null},rollback?null:io.read(input));io.write(file,b);
  console.log(JSON.stringify({candidateSha256:b.candidateSha256,count:b.projection.rows.length,publicationAllowed:false,deploymentAllowed:false}));return;
 }
 ok(['verify','verify-chain','machine-audit','engine-audit','engine-prepare','engine-verify','engine-rollback','engine-evidence','engine-evidence-prepare','engine-evidence-verify','engine-acquisition-plan','engine-acquire','engine-acquisition-verify','engine-qualify','engine-qualification-prepare','engine-qualification-verify','engine-qualify-live','engine-source-proof-plan','engine-source-proof-acquire','engine-source-proof-verify','engine-source-published-plan','engine-source-published-prepare','engine-source-published-verify'].includes(command),'Retired command; use verify | verify-chain PRIOR_SHA | machine-audit | engine-audit pilot|all | engine-prepare pilot|all BASE_SHA UTC_DATE PRIVATE_JSON | engine-verify PRIVATE_JSON | engine-rollback TARGET BASE_SHA UTC_DATE PRIVATE_JSON | engine-evidence pilot|all | engine-evidence-prepare pilot|all PRIVATE_JSON | engine-evidence-verify PRIVATE_JSON | engine-acquisition-plan pilot|all | engine-acquire pilot|all PRIVATE_JSON | engine-acquisition-verify PRIVATE_JSON | engine-qualify pilot|all ACQUISITION_JSON | engine-qualification-prepare pilot|all ACQUISITION_JSON PRIVATE_JSON | engine-qualification-verify PRIVATE_JSON | engine-qualify-live pilot|all PRIVATE_JSON | engine-source-proof-plan | engine-source-proof-acquire ACQUISITION_JSON PRIVATE_JSON | engine-source-proof-verify PRIVATE_JSON | engine-source-published-plan | engine-source-published-prepare SOURCE_PROOF_JSON PRIVATE_JSON | engine-source-published-verify PRIVATE_JSON');
 if(command.startsWith('engine-source-published-')){
  const m=require('./publication/source-published-policy'),io=require('./publication/private-candidate');
  if(command==='engine-source-published-plan'){ok(args.length===0,'Expected no arguments');console.log(JSON.stringify({contract:await m.registeredDraft(),policy:m.RULES},null,2));return}
  let bundle;if(command==='engine-source-published-prepare'){ok(args.length===2,'Expected source proof path and new private JSON path');io.location(args[1]);bundle=await m.prepare(io.read(args[0]));io.write(args[1],bundle)}
  else{ok(args.length===1,'Expected private migration bundle path');bundle=await m.verify(io.read(args[0]))}
  console.log(JSON.stringify({status:'draft-reference-migration-not-publication',contract:bundle.report.contract,summary:bundle.report.summary,selectionReady:bundle.report.selectionReady,bundleSha256:bundle.bundleSha256,activationAllowed:false,publicationAllowed:false},null,2));return
 }
 if(command.startsWith('engine-source-proof-')){
  const proof=require('./publication/source-proof'),io=require('./publication/private-candidate');
  if(command==='engine-source-proof-plan'){ok(args.length===0,'Expected no arguments');console.log(JSON.stringify(await proof.plan(),null,2));return}
  let bundle;
  if(command==='engine-source-proof-acquire'){ok(args.length===2,'Expected acquisition path and new private JSON path');io.location(args[1]);bundle=await proof.acquire(io.read(args[0]));io.write(args[1],bundle)}
  else{ok(args.length===1,'Expected private source proof bundle path');bundle=await proof.verify(io.read(args[0]))}
  console.log(JSON.stringify({status:'source-proof-not-publication-authorization',summary:bundle.report.summary,blockerCounts:bundle.report.blockerCounts,selectionReady:bundle.report.selectionReady,bundleSha256:bundle.bundleSha256,publicationAllowed:false},null,2));return
 }
 if(['engine-qualify','engine-qualification-prepare','engine-qualification-verify','engine-qualify-live'].includes(command)){
  const q=require('./publication/evidence-qualification'),io=require('./publication/private-candidate');
  const summary=r=>({selection:r.selection,summary:r.summary,blockerCounts:r.blockerCounts,countryPeriodCounts:r.countryPeriodCounts,selectionReady:r.selectionReady,reportSha256:r.reportSha256,publicationAllowed:false});
  if(command==='engine-qualify'){ok(args.length===2,'Expected pilot or all and private acquisition path');console.log(JSON.stringify(summary(await q.qualify(io.read(args[1]),args[0])),null,2));return}
  if(command==='engine-qualification-prepare'){ok(args.length===3,'Expected scope, acquisition path and new private JSON path');io.location(args[2]);const b=await q.prepare(io.read(args[1]),args[0]);io.write(args[2],b);console.log(JSON.stringify({...summary(b.report),bundleSha256:b.bundleSha256}));return}
  if(command==='engine-qualify-live'){ok(args.length===2,'Expected pilot or all and new private JSON path');io.location(args[1]);const b=await q.live(args[0]);io.write(args[1],b);console.log(JSON.stringify({...summary(b.report),bundleSha256:b.bundleSha256}));return}
  ok(args.length===1,'Expected private qualification bundle path');const b=await q.verify(io.read(args[0]));console.log(JSON.stringify({status:'verified-qualification-not-publication-authorization',...summary(b.report),bundleSha256:b.bundleSha256}));return
 }
 if(['engine-acquisition-plan','engine-acquire','engine-acquisition-verify'].includes(command)){
  const a=require('./publication/source-acquisition'),io=require('./publication/private-candidate');
  if(command==='engine-acquisition-plan'){ok(args.length===1,'Expected pilot or all');console.log(JSON.stringify(await a.plan(args[0]),null,2));return}
  if(command==='engine-acquire'){ok(args.length===2,'Expected pilot or all and new private JSON path');io.location(args[1]);const r=await a.acquire(args[0]);io.write(args[1],r);console.log(JSON.stringify({summary:r.binding.summary,version:r.binding.version,endpointCodes:r.binding.endpointCodes,bundleSha256:r.bundleSha256,publicationAllowed:false},null,2));return}
  ok(args.length===1,'Expected private acquisition bundle path');const r=await a.verify(io.read(args[0]));console.log(JSON.stringify({status:'replayed-captured-bytes-not-origin-authentication',summary:r.binding.summary,version:r.binding.version,bundleSha256:r.bundleSha256,publicationAllowed:false}));return
 }
 if(command.startsWith('engine-evidence')){
  const resolver=require('./publication/source-evidence-resolution'),io=require('./publication/private-candidate');
  if(command==='engine-evidence'){ok(args.length===1,'Expected pilot or all');const r=await resolver.report(args[0]);console.log(JSON.stringify({counts:r.counts,productCounts:r.productCounts,requirementCounts:r.requirementCounts,reportSha256:r.reportSha256,publicationAllowed:false},null,2));return}
  if(command==='engine-evidence-prepare'){ok(args.length===2,'Expected scope and private JSON path');const r=await resolver.report(args[0]);io.write(args[1],r);console.log(JSON.stringify({counts:r.counts,reportSha256:r.reportSha256,publicationAllowed:false}));return}
  ok(args.length===1,'Expected private evidence report path');const r=await resolver.verify(io.read(args[0]));console.log(JSON.stringify({status:'verified-source-evidence',counts:r.counts,reportSha256:r.reportSha256,publicationAllowed:false}));return
 }
 if(command.startsWith('engine-')){
  const e=require('./publication/machine-engine'),io=require('./publication/private-candidate');
  if(command==='engine-audit'){ok(args.length===1,'Expected pilot or all');console.log(JSON.stringify(await e.audit(args[0]),null,2));return}
  if(command==='engine-verify'){ok(args.length===1,'Expected private candidate path');const r=await e.verify(io.read(args[0]));console.log(JSON.stringify({status:r.status,candidateSha256:r.candidateSha256,deploymentAllowed:false}));return}
  ok(args.length===4,'Expected scope or target, exact base SHA, UTC date, private JSON path');
  const [selection,baseSha,publicationDate,file]=args,rollback=command==='engine-rollback';
  const spec={kind:rollback?'rollback':'promote',scope:rollback?null:selection,baseSha,publicationDate,targetReleaseId:rollback?(selection==='GENESIS'?null:selection):null};
  const r=await e.prepare(spec);io.write(file,r);console.log(JSON.stringify({status:r.status,counts:r.audit?.counts??null,candidateSha256:r.candidateSha256,deploymentAllowed:false}));return;
 }
 const state=await p.verifyReleaseGate();
 if(command==='machine-audit'){ok(!args.length,'Unexpected arguments');console.log(JSON.stringify(await require('./publication/machine-quality').audit(),null,2));return}
 if(command==='verify'){ok(!args.length,'Unexpected arguments');await require('./publication/reference-engine').verifyGate();console.log(JSON.stringify({activeReleaseId:state.activeId,transactions:state.ledger.transactions.length,counts:p.counts(state.bundle)},null,2));return}
 if(command==='verify-chain'){
  const [priorSha]=args;ok(args.length===1&&/^[a-f0-9]{40}$/.test(priorSha||''),'A trusted previous gh-pages SHA is required');
  // Exact pre-migration parent is the only empty-ledger exception.
  const migrationParent='7e4b2a5d3c524078bcd8952aac8b42842592f990';
  const old=priorSha===migrationParent?{schemaVersion:'1.0.0',transactions:[]}:JSON.parse(execFileSync('git',['show',priorSha+':data/publication-ledger.json'],{cwd:p.root,encoding:'utf8',maxBuffer:32*1024*1024}));
  ok(old.schemaVersion==='1.0.0'&&Array.isArray(old.transactions)&&old.transactions.length<=state.ledger.transactions.length,'Publication ledger history was removed');
  ok(old.transactions.every((t,i)=>p.hash(t)===p.hash(state.ledger.transactions[i])),'Publication ledger history was rewritten');
  const added=state.ledger.transactions.slice(old.transactions.length);
  ok(added.length<=1&&added.every(t=>t.plan.baseSha===priorSha),'Each formal deployment must extend the exact prior trusted base by at most one authorized transaction');
  await require('./publication/reference-engine').verifyChain(priorSha);
  console.log('Append-only publication chain verified: '+old.transactions.length+' prior; '+added.length+' new.');return
 }
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

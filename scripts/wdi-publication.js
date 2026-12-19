// Run only from trusted current gh-pages checkout. No network writes or automatic deployment.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const p=require('./publication/pipeline'),{makeGitHubReader}=require('./review/github-attestation'),{requireOk:ok}=require('./review/packet');
const sha=x=>/^[a-f0-9]{64}$/.test(x||'');
function git(...args){return execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim()}
function base(){if(process.env.GITHUB_ACTIONS==='true'){ok(process.env.GITHUB_REF==='refs/heads/gh-pages'&&process.env.GITHUB_REPOSITORY===p.REPO,'Trusted gh-pages workflow only');return process.env.GITHUB_SHA}return git('rev-parse','HEAD')}
function reader(){return makeGitHubReader({repo:p.REPO,token:process.env.GITHUB_TOKEN||process.env.GH_TOKEN})}
function writeOutput(dir,files){
 ok(!fs.existsSync(dir),'Candidate output directory must not exist');
 fs.mkdirSync(dir,{recursive:true});
 for(const [f,v] of Object.entries(files)){const dst=path.join(dir,f);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,v,{flag:'wx'})}
}
async function main(){
 const [command,...args]=process.argv.slice(2),state=await p.verifyReleaseGate();
 if(command==='verify'){ok(!args.length,'Unexpected arguments');console.log(JSON.stringify({activeReleaseId:state.activeId,transactions:state.ledger.transactions.length,counts:p.counts(state.bundle)},null,2));return}
 if(command==='verify-chain'){
  const [priorSha]=args;ok(args.length===1&&/^[a-f0-9]{40}$/.test(priorSha||''),'A trusted previous gh-pages SHA is required');
  // Exact pre-migration parent is the only empty-ledger exception.
  const migrationParent='7e4b2a5d3c524078bcd8952aac8b42842592f990';
  const old=priorSha===migrationParent?{schemaVersion:'1.0.0',transactions:[]}:JSON.parse(execFileSync('git',['show',priorSha+':data/publication-ledger.json'],{cwd:p.root,encoding:'utf8',maxBuffer:32*1024*1024}));
  ok(old.schemaVersion==='1.0.0'&&Array.isArray(old.transactions)&&old.transactions.length<=state.ledger.transactions.length,'Publication ledger history was removed');
  ok(old.transactions.every((t,i)=>p.hash(t)===p.hash(state.ledger.transactions[i])),'Publication ledger history was rewritten');
  const added=state.ledger.transactions.slice(old.transactions.length);
  ok(added.length<=1&&added.every(t=>t.plan.baseSha===priorSha),'Each formal deployment must extend the exact prior trusted base by at most one authorized transaction');
  console.log('Append-only publication chain verified: '+old.transactions.length+' prior; '+added.length+' new.');return
 }
 if(command==='verify-authority'){
  const r=reader(),active=new Set(p.rows(state.bundle).map(o=>o.id));
  const relevant=state.ledger.transactions.filter(t=>t===state.ledger.transactions.at(-1)||t.plan.kind==='promote'&&t.plan.selectedIds.some(id=>active.has(id)));
  for(const t of relevant)await p.verifyRemoteReceipt(r,t);
  console.log('GitHub historical provenance verified for '+relevant.length+' relevant transaction(s).');return
 }
 const ai=command==='ai-prepare'||command==='ai-apply',rollback=command?.startsWith('rollback-'),mode=ai?(command==='ai-prepare'?'authorize':'apply'):rollback?command.slice(9):command;
 ok(['preview','authorize','apply'].includes(mode),'Usage: ai-prepare PR PACKET REASON | ai-apply PR PACKET REASON EXPECTED_DIGEST | preview|authorize|apply PR PACKET SELECTION REASON [EXPECTED_DIGEST] | rollback-preview|rollback-authorize|rollback-apply PR TARGET_OR_GENESIS REASON [EXPECTED_DIGEST] | verify | verify-authority');
 ok(args.length===(ai?(command==='ai-prepare'?3:4):(rollback?3:4)+(mode==='preview'?0:1)),'Invalid arguments');
 const [number,...rest]=args,prNumber=Number(number);
 ok(/^\d+$/.test(number)&&Number.isSafeInteger(prNumber)&&prNumber>0,'Invalid PR number');
 const reason=rest[ai?1:rollback?1:2],expected=rest[ai?2:rollback?2:3];
 if(mode!=='preview'&&!(ai&&mode==='authorize'))ok(sha(expected),'Explicit preview SHA-256 required');
 if(mode==='apply'){ok(process.env.GITHUB_ACTIONS!=='true','Apply is local only; workflows are read-only');ok(git('status','--porcelain')==='','Apply requires a clean tracked checkout')}
 const r=reader(),baseSha=base(),now=new Date();
 let result,tx;
 if(rollback){
  const targetId=rest[0]==='GENESIS'?null:rest[0];ok(state.history.has(targetId),'Unknown historic release');
  await p.currentBase(r,baseSha);
  result=await p.rollbackPlan({previous:state.bundle,activeId:state.activeId,target:state.history.get(targetId),targetId,baseSha,prNumber,publicationDate:now.toISOString().slice(0,10),reason});
  if(mode!=='preview'){
   ok(result.planSha256===expected,'Rollback plan changed');
   const receipt=await p.authorize(r,result,now);
   await p.currentBase(r,baseSha);
   const fresh=await p.authorize(r,result,now);
   ok(p.hash(receipt)===p.hash(fresh),'Authorization changed');
   tx=p.transaction(result,fresh,null);
  }
 }else if(ai){
  tx=await p.prepareAiPromotion({reader:r,baseSha,prNumber,packetPath:rest[0],selection:'ALL_APPROVED_CANDIDATES',reason,state,now},expected??null);
 }else{
  const input={reader:r,baseSha,prNumber,packetPath:rest[0],selection:rest[1],reason,state,now};
  if(mode==='preview')result=await p.livePlan(input);
  else tx=await p.authorizePromotion(input,expected);
 }
 if(mode==='preview'){
  const out=path.join(p.root,'publication-output');
  writeOutput(out,{'plan.json':p.json({plan:result.plan,planSha256:result.planSha256,authorizationComment:p.phrase(result),approvedForFormalUse:false})});
  console.log('Preview ONLY. Inspect all rows, differences and mappings, then an independent maintainer comments exactly:\n'+p.phrase(result));return
 }
 // Reconstruct from immutable packet + journal rather than trusting candidate data.
 const next=await p.replay({...state.ledger,transactions:[...state.ledger.transactions,tx]},now);
 const files=p.generated(next);
 await p.currentBase(r,baseSha);
 if(mode==='authorize'){
  writeOutput(path.join(p.root,'publication-output'),{...files,'authorization-summary.json':p.json({releaseId:next.activeId,planSha256:tx.planSha256,authorization:tx.authorization,installed:false})});
  console.log((ai?'AI policy candidate prepared; no human approval claimed; ':'Authorized candidate prepared; ')+'no formal files or live website modified: '+next.activeId);return
 }
 // Preflight all writes and save prior bytes outside tracked outputs. Never stage, commit or push.
 const out=path.join(p.root,'publication-output');
 writeOutput(out, Object.fromEntries(Object.keys(files).map(f=>['backup/'+f,fs.readFileSync(path.join(p.root,f),'utf8')])));
 try{
  for(const [f,v] of Object.entries(files))fs.writeFileSync(path.join(p.root,f),v);
  await p.verifyReleaseGate();
 }catch(e){for(const f of Object.keys(files))fs.copyFileSync(path.join(out,'backup',f),path.join(p.root,f));throw e}
 console.log('Local formal snapshot installed (NOT deployed): '+next.activeId+'\nRegenerate partition, acceptance (including governance projection) and runtime assets; npm test; inspect git diff; create and merge a release PR or push explicitly.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

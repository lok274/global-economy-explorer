// Offline WDI audit and append-only formal research publication commands.
const {execFileSync}=require('node:child_process');
const p=require('./publication/pipeline'),{requireOk:ok}=require('./review/packet');
const git=(args,input)=>execFileSync('git',args,{cwd:p.root,input,encoding:'utf8',maxBuffer:32*1024*1024});

function priorLedger(priorSha){
 ok(/^[a-f0-9]{40}$/.test(priorSha||''),'A trusted previous gh-pages SHA is required');
 // Exact pre-migration parent is the only empty-ledger exception.
 const migrationParent='7e4b2a5d3c524078bcd8952aac8b42842592f990';
 return priorSha===migrationParent?{schemaVersion:'1.0.0',transactions:[]}:JSON.parse(git(['show',priorSha+':data/publication-ledger.json']));
}

function verifyChain(priorSha,state){
 const old=priorLedger(priorSha);
 ok(old.schemaVersion==='1.0.0'&&Array.isArray(old.transactions)&&old.transactions.length<=state.ledger.transactions.length,'Publication ledger history was removed');
 ok(old.transactions.every((t,i)=>p.hash(t)===p.hash(state.ledger.transactions[i])),'Publication ledger history was rewritten');
 const added=state.ledger.transactions.slice(old.transactions.length);
 ok(added.length<=1&&added.every(t=>t.plan.baseSha===priorSha),'Each formal deployment must extend the exact prior trusted base by at most one authorized transaction');
 return {prior:old.transactions.length,added:added.length};
}

function stageRelease(current,next){
 const branch=git(['branch','--show-current']).trim();
 ok(branch&&branch!=='gh-pages','Stage the formal release in a separate local branch');
 const original=p.generated(current),updated=p.generated(next);
 const patch=Object.entries(updated).filter(([file,contents])=>contents!==original[file]).map(([file,contents])=>{
  const before=original[file].trimEnd().split('\n'), after=contents.trimEnd().split('\n');
  return ['diff --git a/'+file+' b/'+file,'--- a/'+file,'+++ b/'+file,
   '@@ -1,'+before.length+' +1,'+after.length+' @@',
   ...before.map(line=>'-'+line),...after.map(line=>'+'+line),''].join('\n');
 }).join('');
 // Git validates all paths and their index/worktree state before applying the patch.
 git(['apply','--index','--check','-'],patch);
 git(['apply','--index','-'],patch);
}

async function main(){
 const [command,...args]=process.argv.slice(2);
 ok(['verify','verify-chain','machine-audit','preview-add','stage-add','preview-rollback','stage-rollback'].includes(command),
  'Retired command; use verify | verify-chain PRIOR_SHA | machine-audit | preview-add | stage-add | preview-rollback | stage-rollback');
 const state=await p.verifyReleaseGate();
 if(command==='machine-audit'){ok(!args.length,'Unexpected arguments');console.log(JSON.stringify(await require('./publication/machine-quality').audit(),null,2));return}
 if(command==='verify'){
  ok(!args.length,'Unexpected arguments');
  console.log(p.json({activeReleaseId:state.activeId,transactions:state.ledger.transactions.length,counts:p.counts(state.bundle)}).trimEnd());
  return;
 }
 if(command==='verify-chain'){
  ok(args.length===1,'Expected verify-chain PRIOR_SHA');
  const {prior,added}=verifyChain(args[0],state);
  console.log('Append-only publication chain verified: '+prior+' prior; '+added+' new.');
  return;
 }
 const [target,baseSha,publicationDate]=args;
 ok(args.length===3,'Expected '+command+' SOURCE_KEY_OR_RELEASE_ID PRIOR_SHA YYYY-MM-DD');
 ok(verifyChain(baseSha,state).added===0,'Local ledger differs from the trusted base');
 git(['merge-base','--is-ancestor',baseSha,'HEAD']);
 const kind=command.endsWith('-add')?'promote':'rollback';
 const next=await p.prepareRelease(state,{kind,baseSha,publicationDate,target:kind==='rollback'&&target==='genesis'?null:target});
 if(command.startsWith('stage-')){
  stageRelease(state,next);
  await p.verifyReleaseGate();
 }
 const transaction=next.ledger.transactions.at(-1);
 console.log(p.json({transaction,counts:p.counts(next.bundle),observations:p.rows(next.bundle).map(row=>({
  economy:row.economyId,indicator:row.indicatorId,year:row.year,periodStart:row.periodStart,periodEnd:row.periodEnd,value:row.value,unit:row.unit,qualityNotes:row.qualityNotes,source:row.sourceRef
 }))}).trimEnd());
}

main().catch(e=>{console.error(e.message);process.exitCode=1});

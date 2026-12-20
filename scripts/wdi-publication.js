// Read-only machine quality and formal genesis verification. No external authority or application commands.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const p=require('./publication/pipeline'),{requireOk:ok}=require('./review/packet');
const sha=x=>/^[a-f0-9]{64}$/.test(x||'');
async function main(){
 const [command,...args]=process.argv.slice(2);
 ok(['verify','verify-chain','machine-audit'].includes(command),'Retired command; use verify | verify-chain PRIOR_SHA | machine-audit');
 const state=await p.verifyReleaseGate();
 if(command==='machine-audit'){ok(!args.length,'Unexpected arguments');console.log(JSON.stringify(await require('./publication/machine-quality').audit(),null,2));return}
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
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

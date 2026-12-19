const fs=require('node:fs'),{validatePacket,validateSubmissions,validateReleaseGate,readModel}=require('./review/packet');
async function main(){
  const [command,...args]=process.argv.slice(2);
  if(command==='validate'&&args.length===1){const r=await validatePacket(fs.readFileSync(args[0]));console.log(JSON.stringify(r.report,null,2))}
  else if(command==='quality'&&args.length===1){const model=await readModel(args[0]);console.log(JSON.stringify({...model.key,quality:model.counts,series:model.series,approvedForFormalUse:false},null,2))}
  else if(command==='validate-submissions'&&!args.length){console.log('Structurally valid review submissions (not publication approval): '+await validateSubmissions());const state=await validateReleaseGate();console.log('WDI formal publication gate verified: '+(state.activeId||'no authorized active release'))}
  else throw Error('Usage: node scripts/wdi-review.js quality BATCH_ID | validate PACKET_JSON | validate-submissions');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

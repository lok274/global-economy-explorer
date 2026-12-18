const path=require('node:path');
const {run,verify,register,verifyRegistered}=require('./etl/wdi');
async function main(){
  const [command,...args]=process.argv.slice(2);
  if(command==='run'){
    const outIndex=args.indexOf('--out'),yearIndex=args.indexOf('--last-year');
    if(outIndex<0||!args[outIndex+1]||(yearIndex>=0&&!/^\d{4}$/.test(args[yearIndex+1]||''))||args.length!==(yearIndex>=0?4:2))throw Error('Usage: node scripts/wdi-etl.js run --out etl-output [--last-year YYYY]');
    const result=await run({out:path.resolve(args[outIndex+1]),lastYear:yearIndex<0?undefined:Number(args[yearIndex+1])});console.log(JSON.stringify(result));
  }else if(command==='verify'&&args.length===1){const r=await verify(path.resolve(args[0]));console.log('Verified draft '+r.manifest.batchId)}
  else if(command==='register'&&args.length===1){console.log('Registered for review ONLY: '+JSON.stringify(await register(path.resolve(args[0]))));console.log('Run node scripts/acceptance-release.js --write (refreshes governance projection), then runtime-release.js --write and npm test before committing.')}
  else if(command==='verify-registered'&&!args.length)console.log('Registered WDI drafts validated: '+await verifyRegistered());
  else throw Error('Usage: wdi-etl.js run --out DIR [--last-year YYYY] | verify BATCH_DIR | register BATCH_DIR | verify-registered');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

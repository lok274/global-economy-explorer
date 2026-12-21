const path=require('node:path');
const {run,verify,register,verifyRegistered}=require('./etl/wdi');
async function main(){
  const [command,...args]=process.argv.slice(2);
  if(command==='run'){
    const flags=new Map(),allowed=new Set(['--out','--last-year','--mode']);
    for(let i=0;i<args.length;i+=2){const [k,v]=args.slice(i,i+2);if(!allowed.has(k)||flags.has(k)||!v||v.startsWith('--'))throw Error('Invalid or duplicate ETL argument');flags.set(k,v)}
    const out=flags.get('--out'),year=flags.get('--last-year'),mode=flags.get('--mode')??'full';
    if(!out||(year!==undefined&&!/^\d{4}$/.test(year))||!['adaptive','full'].includes(mode))throw Error('Usage: node scripts/wdi-etl.js run --out etl-output [--last-year YYYY] [--mode adaptive|full]');
    const result=await run({out:path.resolve(out),lastYear:year===undefined?undefined:Number(year),mode});console.log(JSON.stringify(result));
  }else if(command==='verify'&&args.length===1){const r=await verify(path.resolve(args[0]));console.log('Verified draft '+r.manifest.batchId)}
  else if(command==='register'&&args.length===1){console.log('Registered for review ONLY: '+JSON.stringify(await register(path.resolve(args[0]))));console.log('Run node scripts/acceptance-release.js --write (refreshes governance projection), then runtime-release.js --write and npm test before committing.')}
  else if(command==='verify-registered'&&!args.length)console.log('Registered WDI drafts validated: '+await verifyRegistered());
  else throw Error('Usage: wdi-etl.js run --out DIR [--last-year YYYY] [--mode adaptive|full] | verify BATCH_DIR | register BATCH_DIR | verify-registered');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

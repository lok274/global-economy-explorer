// Read-only Stage 24. No network, deploy, issue mutation, or history rewriting.
const fs=require('node:fs'),path=require('node:path'),{root,read}=require('./site-manifest');
async function verifyPolicy(){
 const {REQUIRED_RULES}=await import('../services/policy.js'),{checkPolicy}=await import('../services/engine.js');checkPolicy();
 const texts=['monitoring/rules.js','scripts/observability.js','scripts/monitoring/source.js'].map(read).join('\n');
 for(const id of REQUIRED_RULES)if(!texts.includes("'"+id+"'"))throw Error('Configured service objective references an unavailable monitoring rule');
 return true;
}
function readLocal(file,max){
 const p=path.resolve(file),st=fs.lstatSync(p);
 if(!st.isFile()||st.isSymbolicLink()||fs.realpathSync(p)!==p||st.size<1||st.size>max)throw Error('Unsafe or oversized local input');
 const bytes=fs.readFileSync(p);if(bytes.length!==st.size)throw Error('Input changed');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
function verifyWorkflowContext(s,env=process.env){
 if(env.GITHUB_ACTIONS==='true'&&(env.GITHUB_REPOSITORY!=='lok274/global-economy-explorer'||env.GITHUB_REF!=='refs/heads/gh-pages'||env.GITHUB_SHA!==s.commit||String(s.runId)!==env.GITHUB_RUN_ID||String(s.attempt)!==env.GITHUB_RUN_ATTEMPT))throw Error('Monitoring sample does not match current trusted workflow context');
}
async function main(args=process.argv.slice(2)){
 const [op,...rest]=args;await verifyPolicy();
 const {MAX_INPUT_BYTES,MAX_SAMPLES,MAX_TOTAL_BYTES}=await import('../services/policy.js'),{makeSample,parseInput,evaluate}=await import('../services/engine.js');
 if(op==='--verify-policy'&&rest.length===0){console.log('Service objective policy verified. No SLA or production uptime claim.');return}
 if(op==='--capture'&&rest.length===1){const sample=await makeSample(readLocal(rest[0],MAX_INPUT_BYTES));verifyWorkflowContext(sample);console.log(JSON.stringify(sample,null,2));return}
 if(op==='--evaluate'&&rest.length>=2&&rest.length<=MAX_SAMPLES+2){
  const [endDate,days,...files]=rest;if(!['7','30'].includes(days))throw Error('Invalid window');let total=0;const samples=[];
  for(const file of files){total+=fs.lstatSync(file).size;if(total>MAX_TOTAL_BYTES)throw Error('Total input too large');samples.push(await parseInput(readLocal(file,MAX_INPUT_BYTES)))}
  console.log(JSON.stringify(await evaluate(samples,{endDate,days:Number(days)}),null,2));return;
 }
 throw Error('Usage: --verify-policy | --capture MONITOR_REPORT | --evaluate END_DATE_EXCLUSIVE 7|30 [FILES...]');
}
if(require.main===module)main().catch(()=>{console.error('Service level analysis rejected input or policy. No private input content logged; no remote changes.');process.exitCode=1});
module.exports={verifyPolicy,readLocal,verifyWorkflowContext};

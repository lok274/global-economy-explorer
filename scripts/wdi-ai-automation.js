// Run on a trusted external orchestrator; no secrets in arguments, output or repo.
const {config,run}=require('./publication/ai-automation');
if(require.main===module)Promise.resolve().then(()=>run(config(process.env))).then(r=>console.log(JSON.stringify(r,null,2))).catch(()=>{console.error('AI automation blocked; inspect configuration, trusted checkout, service availability and GitHub permission privately. No merge or deployment was attempted.');process.exitCode=1});

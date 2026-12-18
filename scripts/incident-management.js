// Read-only local verification. Do not emit private titles, notes or owners; never mutate GitHub.
const fs=require('node:fs'),{webcrypto}=require('node:crypto'),{root}=require('./site-manifest'),path=require('node:path');
const json=x=>JSON.stringify(x,null,2)+'\n',digest=webcrypto.subtle;
function localFile(file,limit,{canonical=false}={}){
 const p=path.resolve(file),s=fs.lstatSync(p);
 if(!s.isFile()||s.isSymbolicLink()||fs.realpathSync(p)!==p||s.size<1||s.size>limit)throw Error('Unsafe or oversized local file');
 const b=fs.readFileSync(p);if(b.length!==s.size)throw Error('File changed');
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(b),data=JSON.parse(raw);
 if(canonical&&json(data)!==raw)throw Error('Noncanonical workspace JSON');
 return data;
}
async function verifyPolicy(){
 const {POLICY,MATRIX,PRIORITIES,OPERATIONS,priority}=await import('../incidents/policy.js'),{replay}=await import('../incidents/journal.js');
 if(POLICY!=='incident-problem-v1'||MATRIX.length!==4||PRIORITIES.length!==4||OPERATIONS.length!==14||priority(1,1)!=='P1'||priority(4,4)!=='P4'||replay([]).eventCount!==0||!fs.existsSync(path.join(root,'incidents.html')))throw Error('Incident policy incomplete');
 return {policy:POLICY,priorities:PRIORITIES.length,operations:OPERATIONS.length,remoteMutation:false};
}
async function main(){
 const [cmd,...args]=process.argv.slice(2),{MAX_BYTES}=await import('../incidents/policy.js'),{validateJournal,verifyPrefix}=await import('../incidents/journal.js'),{monitoringReferences,recoveryReferences}=await import('../incidents/evidence.js'),{MAX_MANIFEST,MAX_REPORT}=await import('../recovery/policy.js');
 let result;
 if(cmd==='--verify-policy'&&!args.length)result=await verifyPolicy();
 else if(cmd==='--verify'&&args.length===1){const j=localFile(args[0],MAX_BYTES,{canonical:true}),s=await validateJournal(j,{digest});result={status:'local-integrity-verified-not-authenticated',sha256:j.sha256,events:s.eventCount,incidents:s.incidents.length,problems:s.problems.length,actions:s.actions.length}}
 else if(cmd==='--verify-history'&&args.length===2){const [a,b]=args.map(f=>localFile(f,MAX_BYTES,{canonical:true}));await validateJournal(a,{digest});await validateJournal(b,{digest});verifyPrefix(a,b);result={status:'append-only-prefix-verified',priorEvents:a.events.length,currentEvents:b.events.length}}
 else if(cmd==='--monitor'&&args.length===1)result={status:'unattested-monitor-references',references:await monitoringReferences(localFile(args[0],MAX_BYTES),{digest})};
 else if(cmd==='--recovery'&&args.length===2)result={status:'unattested-recovery-references',references:await recoveryReferences(localFile(args[0],MAX_MANIFEST),localFile(args[1],MAX_REPORT),{digest})};
 else throw Error('Use --verify-policy | --verify JOURNAL | --verify-history PRIOR CURRENT | --monitor REPORT | --recovery MANIFEST REPORT');
 console.log(json(result));
}
if(require.main===module)main().catch(()=>{console.error('Incident verification failed. No private content was logged or remote changed.');process.exitCode=1});
module.exports={verifyPolicy,localFile};

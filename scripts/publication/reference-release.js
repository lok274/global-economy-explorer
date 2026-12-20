// Stage 62: export only verified public reference files to a new isolated directory.
// No repository installation, Git/network mutations, private evidence export or deployment.
const fs=require('node:fs'),path=require('node:path'),p=require('./pipeline'),r=require('./reference-engine'),io=require('./private-candidate'),{requireOk:ok}=require('../review/packet');
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function publicFiles(state){
 return {[r.LEDGER]:p.json(state.ledger),[r.VIEW]:r.generated(state)};
}
async function verifiedExport(candidate,trustedBase){
 ok(sha(trustedBase)&&candidate?.spec?.baseSha===trustedBase,'Candidate must match the explicitly trusted base SHA');
 const b=await r.verify(candidate),state=await r.replay(b.ledger);
 ok(p.hash(r.projection(state))===b.projectionSha256,'Reference projection hash mismatch');
 return {files:publicFiles(state),releaseId:state.activeId,count:r.projection(state).rows.length,ledgerSha256:p.hash(state.ledger),projectionSha256:b.projectionSha256,candidateSha256:b.candidateSha256,baseSha:trustedBase,publicationAllowed:false,deploymentAllowed:false};
}
function exportDirectory(result,target){
 ok(typeof target==='string'&&path.isAbsolute(target)&&target.length<=4096,'Use a new absolute output directory');
 const dest=path.resolve(target),parent=path.dirname(dest);
 ok(fs.realpathSync(parent)===parent&&dest!==p.root&&!dest.startsWith(p.root+path.sep)&&!fs.existsSync(dest),'New output directory must be outside checkout and symlink free');
 const allowed=[r.LEDGER,r.VIEW].sort();ok(Object.keys(result.files).sort().join('|')===allowed.join('|'),'Unexpected export file');
 // Exclusive creation; a failed export removes only the newly created output.
 fs.mkdirSync(dest,{mode:0o700});
 try{fs.mkdirSync(path.join(dest,'data'),{mode:0o700});for(const f of allowed)fs.writeFileSync(path.join(dest,f),result.files[f],{flag:'wx',mode:0o600});}
 catch(e){fs.rmSync(dest,{recursive:true,force:true});throw e}
 return dest;
}
async function rehearse(trustedBase,date){
 ok(sha(trustedBase)&&validDate(date),'Trusted base SHA and UTC date required');
 const state=await r.verifyGate(),legacy=await p.verifyReleaseGate(),c=await r.context(),before=r.projection(state);
 ok(before.rows.length===5&&state.activeId!==null,'Five active reference rows required for rehearsal');
 const zero=await r.next(state,{kind:'rollback',baseSha:trustedBase,date,target:null},c),rolled=await r.replay({...state.ledger,transactions:[...state.ledger.transactions,zero.transaction]},c);
 const back=await r.next(rolled,{kind:'rollback',baseSha:trustedBase,date,target:state.activeId},c),restored=await r.replay({...rolled.ledger,transactions:[...rolled.ledger.transactions,back.transaction]},c);
 const same=p.hash(restored.bundle)===p.hash(state.bundle);
 ok(r.projection(rolled).rows.length===0&&same&&p.hash((await r.verifyGate()).ledger)===p.hash(state.ledger)&&p.hash((await p.verifyReleaseGate()).bundle)===p.hash(legacy.bundle),'Isolated restoration failed');
 return {releaseId:state.activeId,originalCount:before.rows.length,rolledBackCount:0,restoredCount:r.projection(restored).rows.length,snapshotRestored:same,legacyCounts:p.counts(legacy.bundle),ledgerUnchanged:true,simulationOnly:true,deploymentAllowed:false};
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 if(cmd==='--export'&&args.length===3){
  const [file,base,dest]=args,b=await verifiedExport(io.read(file),base);
  exportDirectory(b,dest);const {files,...summary}=b;console.log(p.json({...summary,fileNames:Object.keys(files),status:'isolated-export-not-installed'}));return;
 }
 if(cmd==='--verify'&&!args.length){const s=await r.verifyGate(),l=await p.verifyReleaseGate();console.log(p.json({releaseId:s.activeId,count:r.projection(s).rows.length,transactions:s.ledger.transactions.length,legacyCounts:p.counts(l.bundle),status:'local-replay-verified-not-deployed'}));return}
 if(cmd==='--rehearse'&&args.length===2){console.log(p.json(await rehearse(...args)));return}
 throw Error('Use --export PRIVATE_JSON TRUSTED_BASE NEW_DIR | --verify | --rehearse BASE_SHA UTC_DATE');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={publicFiles,verifiedExport,exportDirectory,rehearse};

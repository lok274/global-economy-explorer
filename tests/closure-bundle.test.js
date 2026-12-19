const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const {readModel}=require('../scripts/review/packet');
const {KIND,MAX_BUNDLE_BYTES,limits,parseJson,createBundle,verifyBundle,summary}=require('../scripts/review/closure-bundle');
const cli=require('../scripts/wdi-closure-bundle');
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++},ok=v=>{assert.ok(v);count++},reject=async(f,r)=>{await assert.rejects(f,r);count++},throws=(f,r)=>{assert.throws(f,r);count++};
const blob=x=>new Blob([JSON.stringify(x)]),seal=v=>{const {sha256,...b}=v;return {...b,sha256:createHash('sha256').update(JSON.stringify(b)).digest('hex')}};
(async()=>{
 const env='preview',model=await readModel('WDI-CORE-921E25BD81C51A40EC453299'),ids=model.rows.map(r=>r.id).sort();
 const {createReviewPlan}=await import('../review/plan-model.js'),{reconcileWorklists}=await import('../review/worklist-audit-model.js'),{createCollectionSnapshot}=await import('../review/collection-snapshot.js');
 const {openFindingsScope,createFinding,createFindingsReport,CHECK_KEYS}=await import('../review/findings-model.js');
 const {reconcileFindingsReports,createReconciliationReport}=await import('../review/findings-reconciliation.js');
 const {verifyReconciliationReplay,createConflictFollowupPlan,createConflictHandoff}=await import('../review/conflict-followup.js');
 const {createFollowupManifest,verifyFollowupManifest,auditFollowupHandoffs}=await import('../review/followup-manifest.js');
 const {createHandoffAuditReceipt}=await import('../review/handoff-audit-receipt.js');
 const {createRemediationProgress}=await import('../review/remediation-progress.js');
 const no=Object.fromEntries(CHECK_KEYS.map(k=>[k,false])),protectedPaths=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(x=>'data/partitions/published/'+x+'.js')],before=protectedPaths.map(p=>fs.readFileSync(p));
 async function fixture(lists,full=false){
  const files=await Promise.all(lists.map(async v=>blob(await createReviewPlan(model,env,v))));
  const collection=await createCollectionSnapshot(model,env,await reconcileWorklists(model,env,files)),scope=await openFindingsScope(model,env,blob(collection));
  const selected=scope.rows.map(r=>r.id),a=await createFindingsReport(scope,selected.map(observationId=>createFinding(scope,{observationId,state:'needsEvidence',reason:'missingSource',checks:no}))),b=await createFindingsReport(scope,selected.map(observationId=>createFinding(scope,{observationId,state:'disputed',reason:'citationMismatch',checks:no})));
  const findingsReports=[a,b,a],r=await reconcileFindingsReports(scope,findingsReports.map(blob)),reconciliation=await createReconciliationReport(scope,r),proof=await verifyReconciliationReplay(scope,r,blob(reconciliation)),plan=createConflictFollowupPlan(scope,r,proof,{size:10});
  const args=[model,env,scope,r,proof,plan],planManifest=await createFollowupManifest(...args),certificate=await verifyFollowupManifest(...args,blob(planManifest)),all=await Promise.all(plan.groups.map(g=>createConflictHandoff(...args,g.number))),aa=[...args,certificate];
  const old=full?[all[0]]:[all[1],all[1]],handoffs=full?[...all].reverse().concat(all.slice(0,8)):[all[2],all[1],all[1]],current=await auditFollowupHandoffs(...aa,handoffs.map(blob)),priorReceipt=await createHandoffAuditReceipt(...aa,await auditFollowupHandoffs(...aa,old.map(blob))),progress=await createRemediationProgress(...aa,current,blob(priorReceipt));
  return {collection,findingsReports,reconciliation,planManifest,priorReceipt,handoffs,progress};
 }
 const e=await fixture([ids.slice(0,15),ids.slice(15,25)]),bundle=await createBundle(env,e);
 eq(bundle.kind,KIND);eq(bundle.evidence,e);eq(bundle.sha256,seal(bundle).sha256);eq(await verifyBundle(env,bundle),bundle);eq(await createBundle(env,e),bundle);eq(bundle.summary.selectionCoverageComplete,false);eq(bundle.summary.beforeGroups,1);eq(bundle.summary.afterGroups,2);eq(bundle.summary.addedGroups,1);eq(bundle.summary.missingGroups,1);eq(bundle.summary.handoffInputs,3);eq(bundle.summary.reportInputs,3);ok(Object.isFrozen(bundle)&&Object.isFrozen(bundle.evidence.handoffs[0]));eq(bundle.identityVerified,false);eq(bundle.approvedForFormalUse,false);eq(summary(bundle).verification,'exact-evidence-replay-not-authentication');ok(!('evidence' in summary(bundle)));ok(!JSON.stringify(summary(bundle)).includes(ids[0]));
 const {sha256,...rest}=bundle;eq(await verifyBundle(env,{sha256,...rest}),bundle);
 for(const v of [seal({...bundle,summary:{...bundle.summary,selectionCoverageComplete:true}}),seal({...bundle,approvedForFormalUse:true}),seal({...bundle,identityVerified:true}),seal({...bundle,extra:1}),{...bundle,sha256:'0'.repeat(64)},null,[]])await reject(()=>verifyBundle(env,v),/format|replay/);
 await reject(()=>verifyBundle('production',bundle),/environment/);await reject(()=>createBundle('wrong',e),/environment/);
 for(const [role,value] of [
  ['collection',seal({...e.collection,environment:'production'})],
  ['findingsReports',[e.findingsReports[1],e.findingsReports[0],e.findingsReports[2]]],
  ['findingsReports',[e.findingsReports[0],e.findingsReports[0]]],
  ['reconciliation',seal({...e.reconciliation,recorded:0})],
  ['planManifest',seal({...e.planManifest,size:20})],
  ['priorReceipt',seal({...e.priorReceipt,matched:2})],
  ['handoffs',[e.handoffs[0],e.handoffs[1]]],
  ['handoffs',[...e.handoffs].reverse()],
  ['handoffs',[...e.handoffs,{...e.handoffs[0],sha256:'0'.repeat(64)}]],
  ['progress',seal({...e.progress,complete:true})]
 ])await reject(()=>createBundle(env,{...e,[role]:value}),/不符|至少|未保留|無效|覆核|再覆核|規劃/);
 await reject(()=>verifyBundle(env,seal({...bundle,evidence:{...e,handoffs:[e.handoffs[0],e.handoffs[1]]}})),/未保留/);
 for(const data of [{...e,unused:'private'},{...e,findingsReports:[]},{...e,findingsReports:Array(9).fill(e.findingsReports[0])},{...e,handoffs:Array(81).fill(e.handoffs[0])},{...e,collection:null},{...e,progress:{x:'x'.repeat(limits.progress)}}])await reject(()=>createBundle(env,data),/roles|number|object|bound/);
 for(const data of [Buffer.from([255]),Buffer.from('{')])throws(()=>parseJson(data,100),/UTF-8/);
 for(const data of [Buffer.alloc(0),Buffer.alloc(101)])throws(()=>parseJson(data,100),/size/);
 const list=[];for(let i=0;i<ids.length;i+=30)list.push(ids.slice(i,i+30));
 const full=await fixture(list,true),closed=await createBundle(env,full);eq(closed.summary.selectionCoverageComplete,true);eq(closed.summary.handoffInputs,80);eq(closed.summary.afterRecords,715);eq(closed.summary.missingGroups,0);eq(closed.summary.addedGroups,71);eq(await verifyBundle(env,closed),closed);ok(Buffer.byteLength(JSON.stringify(closed))<MAX_BUNDLE_BYTES);
 // Exercise the public CLI with synthetic inputs only, outside the checkout.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-closure-'));
 try{
  const input=path.join(tmp,'input');fs.mkdirSync(input);const write=(p,v)=>fs.writeFileSync(path.join(input,p),JSON.stringify(v));
  for(const [role,name] of Object.entries({collection:'collection.json',reconciliation:'reconciliation.json',planManifest:'plan-manifest.json',priorReceipt:'prior-receipt.json',progress:'progress.json'}))write(name,e[role]);
  e.findingsReports.forEach((v,i)=>write('findings-'+String(i+1).padStart(2,'0')+'.json',v));
  e.handoffs.forEach((v,i)=>write('handoff-'+String(i+1).padStart(2,'0')+'.json',v));
  const output=path.join(tmp,'evidence.bundle'),run=(...a)=>spawnSync(process.execPath,['scripts/wdi-closure-bundle.js',...a],{encoding:'utf8'});
  const pack=['pack','--environment',env,'--input-dir',input,'--output',output],verify=['verify','--environment',env,'--bundle',output];
  const p=run(...pack);eq(p.status,0);eq(JSON.parse(p.stdout),summary(bundle));eq(JSON.parse(fs.readFileSync(output,'utf8')),bundle);if(process.platform!=='win32')eq(fs.statSync(output).mode&0o777,0o600);
  const v=run(...verify);eq(v.status,0);eq(JSON.parse(v.stdout),summary(bundle));
  const bytes=fs.readFileSync(output);eq(run(...pack).status,1);eq(fs.readFileSync(output),bytes);
  eq(run('verify','--environment','production','--bundle',output).status,1);
  eq(run('pack','--environment',env,'--input-dir',input,'--output',path.join(process.cwd(),'private.bundle')).status,1);ok(!fs.existsSync(path.join(process.cwd(),'private.bundle')));
  eq(run(...pack.slice(0,-1),path.join(tmp,'not-private.json')).status,1);
  for(const a of [[],['verify','--environment',env,'--environment',env],['verify','--bundle',output,'--unknown',env]])throws(()=>cli.flags(a),/Usage/);
  write('unexpected.json',{secret:'PRIVATE_TEST'});throws(()=>cli.readDirectory(input),/Unexpected/);fs.unlinkSync(path.join(input,'unexpected.json'));
  fs.renameSync(path.join(input,'handoff-02.json'),path.join(input,'handoff-04.json'));throws(()=>cli.readDirectory(input),/Unexpected/);fs.renameSync(path.join(input,'handoff-04.json'),path.join(input,'handoff-02.json'));
  const symlink=path.join(tmp,'symlink.bundle');if(process.platform!=='win32'){fs.symlinkSync(output,symlink);eq(run('verify','--environment',env,'--bundle',symlink).status,1)}
  const other=path.join(tmp,'oversize.bundle');fs.writeFileSync(other,Buffer.alloc(1));fs.truncateSync(other,MAX_BUNDLE_BYTES+1);eq(run('verify','--environment',env,'--bundle',other).status,1);
  const gitdir=path.join(tmp,'repo');fs.mkdirSync(gitdir);fs.mkdirSync(path.join(gitdir,'.git'));throws(()=>cli.checkedDirectory(gitdir),/Git working trees/);
  fs.writeFileSync(path.join(tmp,'bad.bundle'),'{"secret":"PRIVATE_TEST"}');const bad=run('verify','--environment',env,'--bundle',path.join(tmp,'bad.bundle'));eq(bad.status,1);ok(!bad.stderr.includes('PRIVATE_TEST')&&!bad.stdout);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 protectedPaths.forEach((p,i)=>eq(fs.readFileSync(p),before[i]));
 console.log('Stage 48 private closure bundle: '+count+' checks passed; exact canonical replay, duplicate order, partial/full coverage, tamper and filesystem boundaries.');
})().catch(e=>{console.error(e);process.exitCode=1});

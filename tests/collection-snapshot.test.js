// Stage 40: checksummed portable selection collection, replay validation, no trusted imported claims.
const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const {readModel}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
(async()=>{
 const {createReviewPlan,readReviewPlan,MAX_PLAN_BYTES}=await import('../review/plan-model.js');
 const {reconcileWorklists,verifiedAuditWorklists}=await import('../review/worklist-audit-model.js');
 const {createGapPlan,createGapHandoff}=await import('../review/gap-plan-model.js');
 const {SNAPSHOT_KIND,SNAPSHOT_VERSION,MAX_SNAPSHOT_BYTES,snapshotEligibility,createCollectionSnapshot,validateCollectionSnapshot,readCollectionSnapshot}=await import('../review/collection-snapshot.js');
 const paths=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(x=>'data/partitions/published/'+x+'.js')],original=paths.map(p=>fs.readFileSync(p));
 const m=await readModel('WDI-CORE-921E25BD81C51A40EC453299'),legacy=await readModel('WDI-CORE-001'),env='preview',ids=m.rows.map(o=>o.id).sort();
 const a=await createReviewPlan(m,env,ids.slice(0,2)),b=await createReviewPlan(m,env,ids.slice(1,3)),blob=x=>new Blob([JSON.stringify(x)]),run=values=>reconcileWorklists(m,env,values.map(blob));
 const r=await run([a,b,a]);ok(snapshotEligibility(m,env,r).eligible);eq(r.covered,3);eq(r.duplicates,1);
 const members=verifiedAuditWorklists(m,env,r);eq(members,[a,b,a]);ok(Object.isFrozen(members)&&Object.isFrozen(members[0])&&Object.isFrozen(members[0].observationIds));
 const snap=await createCollectionSnapshot(m,env,r);eq(snap.kind,SNAPSHOT_KIND);eq(snap.schemaVersion,SNAPSHOT_VERSION);eq(snap.worklists,[a,b,a]);eq(snap.environment,env);eq(snap.batchId,m.key.batchId);eq(snap.manifestSha256,m.key.manifestSha256);eq(snap.sourceVersion,m.key.sourceVersion);eq(MAX_SNAPSHOT_BYTES,2097152);
 eq(Object.keys(snap),['kind','schemaVersion','qualityPolicyVersion','environment','batchId','manifestSha256','sourceVersion','worklists','sha256']);ok(snap.worklists.every(w=>Object.keys(w).join(',')===Object.keys(a).join(',')));
 const {sha256,...body}=snap;eq(sha256,createHash('sha256').update(JSON.stringify(body)).digest('hex'));
 eq(await createCollectionSnapshot(m,env,r),snap);eq(await validateCollectionSnapshot(m,env,snap),snap);
 const restored=await readCollectionSnapshot(m,env,blob(snap));eq(restored.snapshot,snap);eq(restored.audit,r);ok(Object.isFrozen(restored)&&Object.isFrozen(restored.files)&&Object.isFrozen(restored.snapshot.worklists)&&Object.isFrozen(restored.snapshot.worklists[0].observationIds));
 for(let i=0;i<members.length;i++){eq(await readReviewPlan(m,env,restored.files[i]),members[i]);ok(restored.files[i].size<=MAX_PLAN_BYTES)}
 const replay=await reconcileWorklists(m,env,restored.files);eq(replay,r);eq(await createCollectionSnapshot(m,env,replay),snap);
 // Member key order and whitespace are not identity; original list order and duplicate ordinal are.
 const reordered={...snap,worklists:snap.worklists.map(w=>Object.fromEntries(Object.entries(w).reverse()))};eq(await validateCollectionSnapshot(m,env,reordered),snap);
 const reversed=await createCollectionSnapshot(m,env,await run([b,a,a]));ok(reversed.sha256!==snap.sha256);await reject(()=>validateCollectionSnapshot(m,env,{...snap,worklists:[b,a,a]}),/SHA-256/);
 const recalc=v=>{const {sha256:_,...body}=v;return {...body,sha256:createHash('sha256').update(JSON.stringify(body)).digest('hex')}};
 for(const invalid of [{...snap,sha256:'0'.repeat(64)}, {...snap,worklists:[a,a,b]}, {...snap,worklists:[a,b]}])await reject(()=>validateCollectionSnapshot(m,env,invalid),/SHA-256/);
 // An attacker recomputing the outer digest cannot bypass each member's own schema/fingerprint/batch checks.
 for(const member of [{...a,sha256:'0'.repeat(64)},{...a,observationIds:[ids[3]]},{...a,reviewer:'private'}, {...a,observationIds:[...a.observationIds].reverse()}])await reject(()=>validateCollectionSnapshot(m,env,recalc({...snap,worklists:[member,b]})),/SHA-256|格式|排序/);
 for(const invalid of [{...snap,kind:'review-packet'}, {...snap,schemaVersion:'2.0.0'}, {...snap,approvedForFormalUse:true}, {...snap,covered:715}])await reject(()=>validateCollectionSnapshot(m,env,invalid),/格式/);
 for(const worklists of [[],[a],Array(81).fill(a)])await reject(()=>validateCollectionSnapshot(m,env,recalc({...snap,worklists})),/2–80/);
 await reject(()=>validateCollectionSnapshot(m,env,recalc({...snap,worklists:[a,a]})),/兩份不同/);
 await reject(()=>validateCollectionSnapshot(m,env,recalc({...snap,worklists:[{...a,extra:'x'.repeat(MAX_PLAN_BYTES)},b]})),/16 KiB/);
 await reject(()=>readCollectionSnapshot(m,env,new Blob(['{'])),/UTF-8 JSON/);
 await reject(()=>readCollectionSnapshot(m,env,new Blob([new Uint8Array([0xff])])),/UTF-8 JSON/);
 let reads=0;const big={size:MAX_SNAPSHOT_BYTES+1,arrayBuffer(){reads++;throw Error('should not read')}};
 await reject(()=>readCollectionSnapshot(m,env,big),/2 MiB/);eq(reads,0);
 await reject(()=>readCollectionSnapshot(m,env,{size:10,async arrayBuffer(){return new ArrayBuffer(1)}}),/大小/);
 for(const bad of [null,structuredClone(r),await run([a,a]),await run([a,b,{...a,sha256:'0'.repeat(64)}]),await run([{},{}])]){
  eq(snapshotEligibility(m,env,bad).eligible,false);await reject(()=>createCollectionSnapshot(m,env,bad),/核對|有效/);throws(()=>verifiedAuditWorklists(m,env,bad),/快照須來自/);
 }
 for(const [model,environment] of [[m,'production'],[legacy,env]]){eq(snapshotEligibility(model,environment,r).eligible,false);await reject(()=>createCollectionSnapshot(model,environment,r),/核對/);await reject(()=>readCollectionSnapshot(model,environment,blob(snap)),/環境／批次/)}
 const otherPlan=await createReviewPlan(legacy,env,[legacy.rows[0].id]),production=await createReviewPlan(m,'production',[ids[0]]);
 for(const member of [otherPlan,production])await reject(()=>validateCollectionSnapshot(m,env,recalc({...snap,worklists:[member,b]})),/環境／批次/);
 const gap=createGapPlan(m,env,r,{size:10}),full=[blob(a),blob(b),blob(a)];
 for(const group of gap.groups)full.push(blob(await createGapHandoff(m,env,r,gap,group.number)));
 eq(full.length,75);while(full.length<80)full.push(blob(b));
 const fullAudit=await reconcileWorklists(m,env,full);eq(fullAudit.coverageStatus,'complete');eq(fullAudit.covered,715);eq(fullAudit.distinctValid,74);eq(fullAudit.duplicates,6);
 const fullSnap=await createCollectionSnapshot(m,env,fullAudit);eq(fullSnap.worklists.length,80);ok(blob(fullSnap).size<=MAX_SNAPSHOT_BYTES);const fullRestored=await readCollectionSnapshot(m,env,blob(fullSnap));eq(fullRestored.audit,fullAudit);eq(fullRestored.files.length,80);eq(await createCollectionSnapshot(m,env,fullRestored.audit),fullSnap);
 for(const f of fullRestored.files)ok(f.size<=MAX_PLAN_BYTES);
 const abort=new AbortController();abort.abort();await reject(()=>readCollectionSnapshot(m,env,{size:1,arrayBuffer(){reads++;return new ArrayBuffer(1)}},{signal:abort.signal}),/取消/);eq(reads,0);
 const mid=new AbortController(),sfile=blob(snap);await reject(()=>readCollectionSnapshot(m,env,{size:sfile.size,async arrayBuffer(){mid.abort();return sfile.arrayBuffer()}},{signal:mid.signal}),/取消/);
 const oldA=await createReviewPlan(legacy,env,[legacy.rows[0].id]),oldB=await createReviewPlan(legacy,env,[legacy.rows[1].id]),oldAudit=await reconcileWorklists(legacy,env,[blob(oldA),blob(oldB)]);
 eq((await readCollectionSnapshot(legacy,env,blob(await createCollectionSnapshot(legacy,env,oldAudit)))).audit,oldAudit);
 for(let i=0;i<paths.length;i++)eq(fs.readFileSync(paths[i]),original[i]);
 console.log('Portable collection snapshot: '+n+' checks passed; canonical member verification, ordered exact replay, limits, cancellation, no imported claims or repository writes.');
})().catch(e=>{console.error(e);process.exitCode=1});

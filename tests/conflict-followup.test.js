const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const {readModel}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
(async()=>{
 const {createReviewPlan,validateReviewPlan}=await import('../review/plan-model.js'),{reconcileWorklists}=await import('../review/worklist-audit-model.js'),{createCollectionSnapshot}=await import('../review/collection-snapshot.js');
 const {openFindingsScope,createFinding,createFindingsReport,CHECK_KEYS}=await import('../review/findings-model.js');
 const {reconcileFindingsReports,createReconciliationReport,MAX_EXPORT_BYTES}=await import('../review/findings-reconciliation.js');
 const {verifyReconciliationReplay,followupEligibility,createConflictFollowupPlan,createConflictHandoff}=await import('../review/conflict-followup.js');
 const m=await readModel('WDI-CORE-921E25BD81C51A40EC453299'),env='preview',ids=m.rows.map(o=>o.id).sort(),blob=x=>new Blob([JSON.stringify(x)]);
 const protectedPaths=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(x=>'data/partitions/published/'+x+'.js')],before=protectedPaths.map(p=>fs.readFileSync(p));
 const mkScope=async(lists)=>openFindingsScope(m,env,blob(await createCollectionSnapshot(m,env,await reconcileWorklists(m,env,await Promise.all(lists.map(async ids=>blob(await createReviewPlan(m,env,ids))))))));
 const scope=await mkScope([ids.slice(0,4),ids.slice(3,7)]),[a,b,c,d,e,f,g]=scope.rows.map(r=>r.id),none=Object.fromEntries(CHECK_KEYS.map(k=>[k,false]));
 const mk=(id,state,reason,s=scope)=>createFinding(s,{observationId:id,state,reason,checks:none});
 const ra=await createFindingsReport(scope,[mk(a,'disputed','valueMismatch'),mk(b,'needsEvidence','missingSource'),mk(c,'needsEvidence','missingCrosscheck'),mk(d,'deferred','timeNeeded'),mk(e,'deferred','timeNeeded')]);
 const rb=await createFindingsReport(scope,[mk(a,'deferred','timeNeeded'),mk(b,'needsEvidence','unclearMethod'),mk(d,'deferred','timeNeeded'),mk(f,'deferred','timeNeeded')]);
 const run=values=>reconcileFindingsReports(scope,values.map(blob)),result=await run([ra,rb,ra]),report=await createReconciliationReport(scope,result),verify=(value,r=result,s=scope)=>verifyReconciliationReplay(s,r,blob(value));
 const proof=await verify(report);eq(proof.selected,7);eq(proof.eligible,3);eq(proof.conflict,1);eq(proof.partial,1);eq(proof.evidenceNeeded,2);eq(proof.identityVerified,false);eq(proof.approvedForFormalUse,false);eq(proof.sha256,report.sha256);ok(Object.isFrozen(proof));
 eq(await verify(Object.fromEntries(Object.entries(report).reverse())),proof);eq(await verifyReconciliationReplay(scope,result,new Blob([JSON.stringify(report,null,2)])),proof);
 const rehash=report=>{const {sha256,...body}=report;return {...body,sha256:createHash('sha256').update(JSON.stringify(body)).digest('hex')}};
 for(const v of [{...report,sha256:'0'.repeat(64)},rehash({...report,rows:report.rows.slice(1)}),rehash({...report,counts:{...report.counts,conflict:0}}),rehash({...report,inputs:[...report.inputs].reverse()}),rehash({...report,environment:'production'}),rehash({...report,collectionSha256:'0'.repeat(64)}),rehash({...report,approvedForFormalUse:true}),rehash({...report,extra:'PRIVATE'}),rehash({...report,rows:report.rows.map((r,i)=>i===0?{...r,classification:'single'}:r)}),rehash({...report,rows:report.rows.map((r,i)=>i===0?{...r,extra:'PRIVATE'}:r)}),[],null])await reject(()=>verify(v),/摘要與本次原件重演不符/);
 const reverse=await run([rb,ra,ra]);await reject(()=>verify(report,reverse),/不符/);
 const noDup=await run([ra,rb]);await reject(()=>verify(report,noDup),/不符/);
 for(const r of [await run([ra,ra]),await run([ra,rb,{}]),structuredClone(result),null])await reject(()=>verify(report,r),/請先|至少兩份/);
 let reads=0;for(const size of [0,-1,MAX_EXPORT_BYTES+1,NaN])await reject(()=>verifyReconciliationReplay(scope,result,{size,arrayBuffer(){reads++;throw Error('PRIVATE')}}),/2 MiB/);eq(reads,0);
 await reject(()=>verifyReconciliationReplay(scope,result,{size:2,async arrayBuffer(){return new Uint8Array([1]).buffer}}),/大小/);
 await reject(()=>verifyReconciliationReplay(scope,result,{size:1,async arrayBuffer(){throw Error('PRIVATE')}}),/^Error: 無法讀取核對摘要$/);
 await reject(()=>verifyReconciliationReplay(scope,result,new Blob([new Uint8Array([0xff])])),/UTF-8/);
 const ac=new AbortController();ac.abort();await reject(()=>verifyReconciliationReplay(scope,result,{size:1,arrayBuffer(){reads++;throw Error('PRIVATE')}},{signal:ac.signal}),/取消/);eq(reads,0);
 const mid=new AbortController();await reject(()=>verifyReconciliationReplay(scope,result,{size:blob(report).size,async arrayBuffer(){mid.abort();return blob(report).arrayBuffer()}},{signal:mid.signal}),/取消/);
 const eligible=followupEligibility(scope,result,proof);eq(eligible.eligible,true);
 for(const [s,r,p] of [[scope,result,structuredClone(proof)],[scope,noDup,proof],[structuredClone(scope),result,proof],[scope,result,null]]){eq(followupEligibility(s,r,p).eligible,false);throws(()=>createConflictFollowupPlan(s,r,p),/核驗/)}
 const plan=createConflictFollowupPlan(scope,result,proof,{size:10});eq(plan.groups.length,1);eq(plan.selected,3);eq(plan.outsideFilter,0);eq(plan.groups[0].observationIds,[a,b,c].sort());ok(Object.isFrozen(plan)&&Object.isFrozen(plan.groups)&&Object.isFrozen(plan.groups[0].observationIds));eq(plan.sourceSha256,report.sha256);
 for(const [mode,expected] of [['conflict',[a]],['partial',[b]],['evidence',[b,c].sort()]]){const p=createConflictFollowupPlan(scope,result,proof,{mode,size:20});eq(p.groups[0].observationIds,expected);eq(p.outsideFilter,3-expected.length)}
 for(const options of [{mode:'pending'},{mode:'__proto__'},{mode:['all']},{size:0},{size:31},{size:'30'}])throws(()=>createConflictFollowupPlan(scope,result,proof,options),/無效/);
 const handoff=await createConflictHandoff(m,env,scope,result,proof,plan,1);eq(await validateReviewPlan(m,env,handoff),handoff);eq(handoff.observationIds,[a,b,c].sort());ok(!JSON.stringify(handoff).includes(report.sha256));ok(!JSON.stringify(handoff).includes('claim'));eq(handoff.kind,'gese-wdi-review-worklist');
 for(const number of [0,2,1.5,'1'])await reject(()=>createConflictHandoff(m,env,scope,result,proof,plan,number),/有效/);
 await reject(()=>createConflictHandoff(m,'production',scope,result,proof,plan,1),/不符/);await reject(()=>createConflictHandoff({...m,key:{...m.key,batchId:'wrong'}},env,scope,result,proof,plan,1),/不符/);
 for(const p of [null,structuredClone(plan)])await reject(()=>createConflictHandoff(m,env,scope,result,proof,p,1),/失效/);
 await reject(()=>createConflictHandoff(m,env,scope,noDup,proof,plan,1),/失效/);
 const zeroA=await createFindingsReport(scope,[mk(d,'deferred','timeNeeded')]),zeroB=await createFindingsReport(scope,[mk(f,'deferred','timeNeeded')]),zero=await run([zeroA,zeroB]),zeroProof=await verify(await createReconciliationReport(scope,zero),zero),zeroPlan=createConflictFollowupPlan(scope,zero,zeroProof);eq(zeroProof.eligible,0);eq(zeroPlan.groups,[]);await reject(()=>createConflictHandoff(m,env,scope,zero,zeroProof,zeroPlan,1),/有效/);
 const lists=[];for(let i=0;i<ids.length;i+=30)lists.push(ids.slice(i,i+30));const full=await mkScope(lists);
 const fullA=await createFindingsReport(full,full.rows.map(r=>mk(r.id,'needsEvidence','missingSource',full))),fullB=await createFindingsReport(full,full.rows.map(r=>mk(r.id,'disputed','citationMismatch',full))),fullResult=await reconcileFindingsReports(full,[blob(fullA),blob(fullB)]),fullProof=await verify(await createReconciliationReport(full,fullResult),fullResult,full);eq(fullProof.eligible,715);eq(fullProof.conflict,715);eq(fullProof.evidenceNeeded,715);
 for(const size of [10,20,30]){const p=createConflictFollowupPlan(full,fullResult,fullProof,{size});eq(p.selected,715);eq(p.groups.length,Math.ceil(715/size));eq(p.groups.flatMap(g=>g.observationIds),ids);ok(p.groups.every(g=>g.observationIds.length<=size));eq(new Set(p.groups.flatMap(g=>g.observationIds)).size,715);const last=await createConflictHandoff(m,env,full,fullResult,fullProof,p,p.groups.length);eq(last.observationIds,ids.slice(Math.floor(714/size)*size));eq(await validateReviewPlan(m,env,last),last)}
 protectedPaths.forEach((p,i)=>eq(fs.readFileSync(p),before[i]));
 console.log('Stage 43 verified conflict follow-up: '+n+' checks passed; replay equality, tamper rejection, bounded deduplicated planning, Stage 36 handoff and full batch.');
})().catch(e=>{console.error(e);process.exitCode=1});

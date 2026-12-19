const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const {readModel}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
(async()=>{
 const {createReviewPlan}=await import('../review/plan-model.js'),{reconcileWorklists}=await import('../review/worklist-audit-model.js'),{createCollectionSnapshot}=await import('../review/collection-snapshot.js');
 const {openFindingsScope,createFinding,createFindingsReport,CHECK_KEYS}=await import('../review/findings-model.js');
 const {KIND,VERSION,MAX_BYTES,MAX_EXPORT_BYTES,PAGE_SIZE,checkSelection,reconcileFindingsReports,reconciliationRows,findingsReconciliationEligibility,createReconciliationReport}=await import('../review/findings-reconciliation.js');
 const protectedPaths=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(x=>'data/partitions/published/'+x+'.js')],before=protectedPaths.map(p=>fs.readFileSync(p));
 const m=await readModel('WDI-CORE-921E25BD81C51A40EC453299'),env='preview',ids=m.rows.map(o=>o.id).sort(),blob=x=>new Blob([JSON.stringify(x)]),hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const snapshot=async(e,lists)=>createCollectionSnapshot(m,e,await reconcileWorklists(m,e,await Promise.all(lists.map(async x=>blob(await createReviewPlan(m,e,x))))));
 const snap=await snapshot(env,[ids.slice(0,4),ids.slice(3,7)]),scope=await openFindingsScope(m,env,blob(snap));eq(scope.rows.length,7);eq(scope.batchTotal,715);
 const [a,b,c,d,e,f,g]=scope.rows.map(r=>r.id),no=Object.fromEntries(CHECK_KEYS.map(k=>[k,false])),one={...no,[CHECK_KEYS[0]]:true};
 const mk=(id,state,reason,checks=no,s=scope)=>createFinding(s,{observationId:id,state,reason,checks});
 const same=mk(a,'deferred','timeNeeded'),partial1=mk(b,'needsEvidence','missingSource'),partial2=mk(b,'needsEvidence','unclearMethod',one),conflict1=mk(c,'disputed','citationMismatch'),conflict2=mk(c,'deferred','awaitClarification'),single=mk(d,'needsEvidence','missingCrosscheck');
 const intra1=mk(e,'deferred','timeNeeded'),intra2=mk(e,'deferred','awaitClarification'),intraConflict1=mk(f,'disputed','periodMismatch'),intraConflict2=mk(f,'needsEvidence','unclearMethod');
 const r1=await createFindingsReport(scope,[same,partial1,conflict1,single,intra1,intra2,intraConflict1,intraConflict2]),r2=await createFindingsReport(scope,[same,partial2,conflict2]);
 const run=values=>reconcileFindingsReports(scope,values.map(blob));
 const r=await run([r1,r2,r1]);eq(r.distinctValid,2);eq(r.duplicates,1);eq(r.invalid,0);eq(r.comparisonAvailable,true);eq(r.allInputsValid,true);eq(r.counts,{pending:1,single:1,agreement:1,partial:2,conflict:2});eq(r.evidenceNeeded,3);eq(r.mentions,11);eq(r.uniqueClaims,10);eq(r.repeatedClaims,1);eq(r.selected,7);eq(r.recorded,6);eq(r.unlisted,708);eq(r.identityVerified,false);eq(r.approvedForFormalUse,false);ok(Object.isFrozen(r)&&Object.isFrozen(r.rows)&&Object.isFrozen(r.inputs)&&Object.isFrozen(r.rows[0].claims[0].slots));
 eq(r.inputs.map(x=>[x.status,x.duplicateOf]),[['verified',null],['verified',null],['duplicate',1]]);
 const row=id=>r.rows.find(x=>x.row.id===id);eq(row(a).classification,'agreement');eq(row(a).slots,[1,2]);eq(row(a).claims[0].slots,[1,2]);eq(row(b).classification,'partial');eq(row(b).states,['needsEvidence']);eq(row(b).needsEvidence,true);eq(row(c).classification,'conflict');eq(row(c).states,['deferred','disputed']);eq(row(d).classification,'single');eq(row(e).classification,'partial');eq(row(e).slots,[1]);eq(row(f).classification,'conflict');eq(row(g).classification,'pending');eq(row(g).slots,[]);
 const sameState=await createFindingsReport(scope,[mk(a,'deferred','timeNeeded',one)]);eq((await run([r1,sameState])).rows[0].classification,'partial');
 const ro=await run([r2,r1]);eq(ro.counts,r.counts);eq(ro.uniqueClaims,10);eq(ro.rows[0].slots,[1,2]);
 const uni=await run([r1,r1]);eq(uni.comparisonAvailable,false);eq(uni.counts.agreement,0);eq(uni.rows.find(x=>x.row.id===a).classification,'single');eq(uni.rows.find(x=>x.row.id===f).classification,'conflict');
 const empty=await run([{},{}]);eq(empty.invalid,2);eq(empty.counts.pending,7);eq(empty.comparisonAvailable,false);
 const bad=await run([r1,{...r2,sha256:'0'.repeat(64)},r2]);eq(bad.invalid,1);eq(bad.distinctValid,2);eq(bad.allInputsValid,false);eq(bad.counts,r.counts);eq(bad.inputs[1].sha256,null);eq(bad.rows[0].slots,[1,3]);
 const order2=await openFindingsScope(m,env,blob(await snapshot(env,[ids.slice(3,7),ids.slice(0,4)]))),otherScopeR=await createFindingsReport(order2,[mk(a,'deferred','timeNeeded',no,order2)]);
 const prod=await openFindingsScope(m,'production',blob(await snapshot('production',[ids.slice(0,4),ids.slice(3,7)]))),prodR=await createFindingsReport(prod,[mk(a,'deferred','timeNeeded',no,prod)]);
 for(const invalid of [otherScopeR,prodR,{...r2,kind:KIND},{...r2,claims:[{...r2.claims[0],evidenceSha256:'0'.repeat(64)}]},{...r2,extra:'secret filename'}]){
  const x=await run([r1,invalid]);eq(x.invalid,1);eq(x.distinctValid,1);eq(x.inputs[1].records,null);ok(!JSON.stringify(x.inputs[1]).includes('secret filename'));
 }
 for(const x of [null,uni,bad,empty,structuredClone(r)]){eq(findingsReconciliationEligibility(scope,x).eligible,false);await reject(()=>createReconciliationReport(scope,x),/請先|至少兩份/)}
 eq(findingsReconciliationEligibility(order2,r).eligible,false);await reject(()=>createReconciliationReport(order2,r),/請先/);
 eq(findingsReconciliationEligibility(scope,r).eligible,true);
 const report=await createReconciliationReport(scope,r),{sha256,...body}=report;eq(report.kind,KIND);eq(report.schemaVersion,VERSION);eq(sha256,hash(body));eq(report.collectionSha256,scope.collectionSha256);eq(report.rows.length,7);eq(report.counts,r.counts);eq(report.rows.find(x=>x.observationId===g).classification,'pending');eq(report.rows[0].evidenceSha256,scope.rows[0].evidenceSha256);eq(report.inputs[2].duplicateOf,1);eq(report.identityVerified,false);eq(report.approvedForFormalUse,false);eq(await createReconciliationReport(scope,r),report);ok(Object.isFrozen(report)&&Object.isFrozen(report.rows[0]));ok(blob(report).size<=MAX_EXPORT_BYTES);
 for(const shouldNot of ['rawValue','reviewerLogin','recordedAtUtc','claims":','filename'])ok(!JSON.stringify(report).includes(shouldNot));
 eq(reconciliationRows(r,{classification:'conflict'}).total,2);eq(reconciliationRows(r,{classification:'partial',evidenceOnly:true}).total,1);eq(reconciliationRows(r,{classification:'pending'}).rows[0].row.id,g);
 eq(reconciliationRows(r,{economyId:scope.rows[0].economyId}).total,scope.rows.filter(z=>z.economyId===scope.rows[0].economyId).length);
 eq(reconciliationRows(r,{seriesCode:scope.rows[0].seriesCode,year:String(scope.rows[0].year)}).total,scope.rows.filter(z=>z.seriesCode===scope.rows[0].seriesCode&&z.year===scope.rows[0].year).length);
 throws(()=>reconciliationRows(structuredClone(r)),/篩選/);throws(()=>reconciliationRows(r,{classification:'false'}),/篩選/);throws(()=>reconciliationRows(r,{offset:-1}),/篩選/);
 let reads=0;const oversized={size:MAX_BYTES+1,arrayBuffer(){reads++;throw Error('private filename')}};
 eq((await reconcileFindingsReports(scope,[blob(r1),oversized])).invalid,1);eq(reads,0);
 const unread={size:1,arrayBuffer(){reads++;throw Error('private filename')}};
 for(const files of [[],[unread],Array(9).fill(unread)]){throws(()=>checkSelection(files),/2–8/);await reject(()=>reconcileFindingsReports(scope,files),/2–8/)}eq(reads,0);
 await reject(()=>reconcileFindingsReports(structuredClone(scope),[blob(r1),blob(r2)]),/重新驗證/);
 const abort=new AbortController();abort.abort();await reject(()=>reconcileFindingsReports(scope,[unread,blob(r2)],{signal:abort.signal}),/取消/);eq(reads,0);
 const mid=new AbortController(),source=blob(r1);await reject(()=>reconcileFindingsReports(scope,[{size:source.size,async arrayBuffer(){mid.abort();return source.arrayBuffer()}},unread],{signal:mid.signal}),/取消/);eq(reads,0);
 const eight=[r1,r2,r1,r2,r1,r2,r1,r2];eq((await run(eight)).duplicates,6);
 // Cross-report distinct claims must not truncate at the Stage 41 per-report cap.
 const many=await Promise.all(Array.from({length:8},(_,i)=>createFindingsReport(scope,[mk(a,'deferred','timeNeeded',Object.fromEntries(CHECK_KEYS.map((k,j)=>[k,Boolean(i&(1<<j))])))])));
 const mr=await run(many);eq(mr.rows[0].claims.length,8);eq(mr.rows[0].classification,'partial');eq(mr.distinctValid,8);
 const lists=[];for(let i=0;i<ids.length;i+=30)lists.push(ids.slice(i,i+30));
 const full=await openFindingsScope(m,env,blob(await snapshot(env,lists)));const all=full.rows.map(z=>mk(z.id,'deferred','timeNeeded',no,full)),fullA=await createFindingsReport(full,all),fullB=await createFindingsReport(full,[...all.slice(1),mk(all[0].observationId,'disputed','valueMismatch',no,full)]);
 const fullR=await reconcileFindingsReports(full,[blob(fullA),blob(fullB)]);eq(fullR.selected,715);eq(fullR.counts.agreement,714);eq(fullR.counts.conflict,1);eq(fullR.counts.pending,0);
 eq(reconciliationRows(fullR).rows.length,PAGE_SIZE);eq(reconciliationRows(fullR,{offset:99999}).offset,700);eq(reconciliationRows(fullR,{offset:99999}).rows.length,15);ok(blob(await createReconciliationReport(full,fullR)).size<=MAX_EXPORT_BYTES);
 for(let i=0;i<protectedPaths.length;i++)eq(fs.readFileSync(protectedPaths[i]),before[i]);
 console.log('Stage 42 multi-report reconciliation: '+n+' checks passed; exact scoped reports, duplicate handling, conflict/coverage classification, bounded selection, tamper refusal, immutable summary and cancellation.');
})().catch(e=>{console.error(e);process.exitCode=1});

const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const {readModel}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
(async()=>{
 const {createReviewPlan,validateReviewPlan}=await import('../review/plan-model.js'),{reconcileWorklists}=await import('../review/worklist-audit-model.js'),{createCollectionSnapshot}=await import('../review/collection-snapshot.js');
 const {openFindingsScope,createFinding,createFindingsReport,CHECK_KEYS}=await import('../review/findings-model.js'),{reconcileFindingsReports,createReconciliationReport}=await import('../review/findings-reconciliation.js');
 const {verifyReconciliationReplay,createConflictFollowupPlan,createConflictHandoff}=await import('../review/conflict-followup.js');
 const {createFollowupManifest,verifyFollowupManifest,auditFollowupHandoffs,isCurrentFollowupAudit}=await import('../review/followup-manifest.js');
 const {KIND,VERSION,MAX_RECEIPT_BYTES,receiptEligibility,createHandoffAuditReceipt,verifyHandoffAuditReceipt,repairEligibility,createMissingHandoff}=await import('../review/handoff-audit-receipt.js');
 const model=await readModel('WDI-CORE-921E25BD81C51A40EC453299'),env='preview',ids=model.rows.map(o=>o.id).sort(),blob=x=>new Blob([JSON.stringify(x)]),none=Object.fromEntries(CHECK_KEYS.map(k=>[k,false]));
 const protectedPaths=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(x=>'data/partitions/published/'+x+'.js')],before=protectedPaths.map(p=>fs.readFileSync(p));
 async function fixture(lists,size=10){
  const scope=await openFindingsScope(model,env,blob(await createCollectionSnapshot(model,env,await reconcileWorklists(model,env,await Promise.all(lists.map(async ids=>blob(await createReviewPlan(model,env,ids))))))));
  const mk=(id,state,reason)=>createFinding(scope,{observationId:id,state,reason,checks:none}),selected=scope.rows.map(r=>r.id);
  const a=await createFindingsReport(scope,selected.map(id=>mk(id,'needsEvidence','missingSource'))),b=await createFindingsReport(scope,selected.map(id=>mk(id,'disputed','citationMismatch'))),result=await reconcileFindingsReports(scope,[blob(a),blob(b)]),proof=await verifyReconciliationReplay(scope,result,blob(await createReconciliationReport(scope,result))),plan=createConflictFollowupPlan(scope,result,proof,{size});
  const args=[model,env,scope,result,proof,plan],manifest=await createFollowupManifest(...args),certificate=await verifyFollowupManifest(...args,blob(manifest)),handoffs=await Promise.all(plan.groups.map(g=>createConflictHandoff(...args,g.number)));
  return {args:[...args,certificate],manifest,handoffs};
 }
 const f=await fixture([ids.slice(0,15),ids.slice(15,25)]),{args,handoffs,manifest}=f;
 const run=values=>auditFollowupHandoffs(...args,values.map(blob));
 const audit=await run([handoffs[1],handoffs[1]]),base=[...args,audit];
 eq(audit.matched,1);eq(audit.missing,2);eq(audit.missingRecords,15);eq(audit.duplicates,1);ok(isCurrentFollowupAudit(...base));eq(receiptEligibility(...base).eligible,true);
 const receipt=await createHandoffAuditReceipt(...base);eq(receipt.kind,KIND);eq(receipt.schemaVersion,VERSION);eq(receipt.planManifestSha256,manifest.sha256);eq(receipt.missing,2);eq(receipt.complete,false);eq(receipt.identityVerified,false);eq(receipt.approvedForFormalUse,false);eq(receipt.inputs,audit.inputs);eq(receipt.groups,audit.groups);ok(Object.isFrozen(receipt)&&Object.isFrozen(receipt.inputs)&&Object.isFrozen(receipt.groups[0]));eq(await createHandoffAuditReceipt(...base),receipt);
 const {sha256,...body}=receipt;eq(sha256,createHash('sha256').update(JSON.stringify(body)).digest('hex'));ok(blob(receipt).size<=MAX_RECEIPT_BYTES);ok(!JSON.stringify(receipt).includes('observationIds'));ok(!JSON.stringify(receipt).includes('claims'));ok(!JSON.stringify(receipt).includes(ids[0]));
 const verify=(value,b=base)=>verifyHandoffAuditReceipt(...b,blob(value));const cert=await verify(receipt);eq(cert.missingGroups,[1,3]);eq(cert.receipt,receipt);eq(cert.identityVerified,false);eq(cert.approvedForFormalUse,false);ok(Object.isFrozen(cert)&&Object.isFrozen(cert.missingGroups));eq((await verify(Object.fromEntries(Object.entries(receipt).reverse()))).receipt,receipt);
 const rehash=v=>{const {sha256,...b}=v;return {...b,sha256:createHash('sha256').update(JSON.stringify(b)).digest('hex')}};
 for(const v of [{...receipt,sha256:'0'.repeat(64)},rehash({...receipt,inputs:receipt.inputs.slice(0,1)}),rehash({...receipt,groups:[...receipt.groups].reverse()}),rehash({...receipt,missing:0}),rehash({...receipt,complete:true}),rehash({...receipt,planManifestSha256:'0'.repeat(64)}),rehash({...receipt,environment:'production'}),rehash({...receipt,approvedForFormalUse:true}),rehash({...receipt,extra:'PRIVATE'}),rehash({...receipt,groups:receipt.groups.map((g,i)=>i===0?{...g,status:'matched'}:g)}),null,[]])await reject(()=>verify(v),/不符/);
 const different=await run([handoffs[1]]);await reject(()=>verify(receipt,[...args,different]),/不符/);
 const fresh=await run([handoffs[1],handoffs[1]]);eq((await verify(receipt,[...args,fresh])).receipt,receipt);
 for(const bad of [null,structuredClone(audit)]){eq(receiptEligibility(...args,bad).eligible,false);await reject(()=>createHandoffAuditReceipt(...args,bad),/須先執行/)}
 const wrong=await createReviewPlan(model,env,[ids.at(-1)]),badAudits=[await run([handoffs[0],wrong]),await run([handoffs[0],{...handoffs[1],sha256:'0'.repeat(64)}]),await run([wrong])];
 for(const bad of badAudits){eq(receiptEligibility(...args,bad).eligible,false);await reject(()=>createHandoffAuditReceipt(...args,bad),/無效或不符/);await reject(()=>verify(receipt,[...args,bad]),/無效或不符/)}
 eq(receiptEligibility(...args.slice(0,-1),structuredClone(args.at(-1)),audit).eligible,false);
 eq(repairEligibility(...base,cert).eligible,true);
 for(const i of [1,3]){const h=await createMissingHandoff(...base,cert,i);eq(h,handoffs[i-1]);eq(await validateReviewPlan(model,env,h),h)}
 for(const i of [0,2,4,1.5,'1'])await reject(()=>createMissingHandoff(...base,cert,i),/缺漏分組/);
 for(const t of [null,structuredClone(cert)]){eq(repairEligibility(...base,t).eligible,false);await reject(()=>createMissingHandoff(...base,t,1),/重新核驗/)}
 eq(repairEligibility(...args,fresh,cert).eligible,false);await reject(()=>createMissingHandoff(...args,fresh,cert,1),/重新核驗/);
 const complete=await run(handoffs),completeBase=[...args,complete],completeReceipt=await createHandoffAuditReceipt(...completeBase),completeCert=await verify(completeReceipt,completeBase);eq(completeReceipt.complete,true);eq(completeCert.missingGroups,[]);eq(repairEligibility(...completeBase,completeCert).eligible,false);await reject(()=>createMissingHandoff(...completeBase,completeCert,1),/沒有缺漏/);
 eq(audit.matched,1);eq(audit.missing,2);eq(complete.matched,3);eq(complete.matchedRecords,25);eq(complete.complete,true);
 let reads=0;const unread={size:1,arrayBuffer(){reads++;throw Error('PRIVATE')}};
 for(const size of [0,-1,MAX_RECEIPT_BYTES+1,NaN])await reject(()=>verifyHandoffAuditReceipt(...base,{size,arrayBuffer(){reads++;throw Error('PRIVATE')}}),/128 KiB/);eq(reads,0);
 await reject(()=>verifyHandoffAuditReceipt(...base,{size:2,async arrayBuffer(){return new ArrayBuffer(1)}}),/大小/);
 await reject(()=>verifyHandoffAuditReceipt(...base,unread),/不能讀取/);eq(reads,1);await reject(()=>verifyHandoffAuditReceipt(...base,new Blob([new Uint8Array([255])])),/UTF-8/);
 const ac=new AbortController();ac.abort();await reject(()=>createHandoffAuditReceipt(...base,{signal:ac.signal}),/取消/);await reject(()=>verifyHandoffAuditReceipt(...base,unread,{signal:ac.signal}),/取消/);await reject(()=>createMissingHandoff(...base,cert,1,{signal:ac.signal}),/取消/);eq(reads,1);
 const mid=new AbortController(),file=blob(receipt);await reject(()=>verifyHandoffAuditReceipt(...base,{size:file.size,async arrayBuffer(){mid.abort();return file.arrayBuffer()}},{signal:mid.signal}),/取消/);
 const lists=[];for(let i=0;i<ids.length;i+=30)lists.push(ids.slice(i,i+30));const full=await fixture(lists),partial=await auditFollowupHandoffs(...full.args,[blob(full.handoffs[0])]),fullBase=[...full.args,partial],fullReceipt=await createHandoffAuditReceipt(...fullBase),fullCert=await verify(fullReceipt,fullBase);eq(fullReceipt.expectedGroups,72);eq(fullReceipt.missing,71);eq(fullReceipt.missingRecords,705);eq(fullCert.missingGroups.at(-1),72);
 const repaired=await Promise.all(fullCert.missingGroups.map(i=>createMissingHandoff(...fullBase,fullCert,i)));eq(repaired,full.handoffs.slice(1));const final=await auditFollowupHandoffs(...full.args,[...full.handoffs,...full.handoffs.slice(0,8)].map(blob));eq(final.complete,true);eq(final.matchedRecords,715);eq(final.duplicates,8);eq(final.inputs.length,80);ok(blob(await createHandoffAuditReceipt(...full.args,final)).size<=MAX_RECEIPT_BYTES);
 protectedPaths.forEach((path,i)=>eq(fs.readFileSync(path),before[i]));
 console.log('Stage 45 verified handoff audit receipt and gap remediation: '+n+' checks passed; exact replay, clean gate, bounded receipt, tamper refusal, missing-only reissue, full batch and no mutation.');
})().catch(e=>{console.error(e);process.exitCode=1});

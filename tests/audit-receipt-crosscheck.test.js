const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
(async()=>{
 const {createComparisonReceipt}=await import('../app/services/comparison-receipt.js');
 const {auditReceiptBatch}=await import('../app/services/receipt-batch-audit.js');
 const {crosscheckAuditReceipts,validateCrosscheckSizes,MAX_CROSSCHECK_RECEIPTS,MAX_CROSSCHECK_RECEIPT_BYTES}=await import('../app/services/audit-receipt-crosscheck.js');
 const {appEnvironment}=await import('../config/environment.js'),{currentResearchReference}=await import('../app/services/research-link.js');
 const {getState,updateState}=await import('../app/core/state.js');
 const {moduleGraph,reachableModuleGraph}=require('../scripts/site-manifest');
 const bytes=x=>new TextEncoder().encode(x),format=x=>JSON.stringify(x,null,2)+'\n',asBytes=x=>bytes(format(x)),digest=x=>createHash('sha256').update(x).digest('hex');
 const rehash=(o,edit)=>{const {sha256,...body}=structuredClone(o);edit(body);return {...body,sha256:digest(JSON.stringify(body))}};
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
 const q={ids:['HKG','SGP'],indicator:'gdp_growth',dataMode:'reported',yearMode:'manual',manualYear:2023,viewMode:'table'},opts={createdAt:'2026-12-18T00:00:00.000Z'};
 const a=await createComparisonReceipt(q,opts),b=await createComparisonReceipt({...q,dataMode:'illustrative'},opts),c=await createComparisonReceipt(q,{...opts,createdAt:'2026-12-19T00:00:00.000Z'});
 const old=await createComparisonReceipt(q,{...opts,reference:{...currentResearchReference(),scope:'scope-0000000000000000'}});
 const foreign=await createComparisonReceipt(q,{...opts,environment:appEnvironment==='production'?'preview':'production'});
 const forged=format(rehash(JSON.parse(a),o=>o.result.rows[0].sha256='0'.repeat(64)));
 const report=await auditReceiptBatch([a,b,old,forged,a,'invalid-secret-content',foreign].map(bytes),{acceptVersionDifference:true});
 const check=(r,files)=>crosscheckAuditReceipts(asBytes(r),files.map(bytes));
 eq(MAX_CROSSCHECK_RECEIPTS,8);eq(MAX_CROSSCHECK_RECEIPT_BYTES,128*1024);validateCrosscheckSizes(65536,Array(8).fill(16384));
 for(const size of [-1,65537,NaN,0.5])throws(()=>validateCrosscheckSizes(size,[1]),/64 KiB/);
 for(const sizes of [[],Array(9).fill(1),'bad'])throws(()=>validateCrosscheckSizes(1,sizes),/1 至 8/);
 for(const sizes of [[16385],[-1],[NaN],Array(2)])throws(()=>validateCrosscheckSizes(1,sizes),/16 KiB/);
 await reject(()=>crosscheckAuditReceipts('bad',[bytes(a)]),/bytes/);await reject(()=>crosscheckAuditReceipts(asBytes(report),['a']),/bytes/);
 await reject(()=>crosscheckAuditReceipts(asBytes(report),Array(1)),/bytes/);
 const state=JSON.stringify(getState());ok(updateState({studyNotes:'private-cross-fixture'}));const before=JSON.stringify(getState());
 const r=await check(report,[b,a,old,forged,c,a,'invalid-private-rejected',foreign]);
 eq(r.summary,{reportSelected:7,reportEligible:4,excludedReportEntries:3,linked:4,conflict:0,missing:0,selectedReceipts:8,extra:1,duplicate:1,invalid:1,foreignEnvironment:1});
 eq(r.entries.map(e=>[e.reportPosition,e.receiptPosition,e.status,e.reportedStatus]),[[1,2,'linked','match'],[2,1,'linked','match'],[3,3,'linked','projection_match_reference_changed'],[4,4,'linked','different']]);
 eq(r.entries.map(e=>e.tableClaimCheck),Array(4).fill('consistent_claims'));
 eq(r.files.map(x=>x.status),['linked','linked','linked','linked','extra','duplicate','invalid','foreign_environment']);
 eq(r.files[5],{position:6,status:'duplicate',duplicateOf:2});eq(r.files[6],{position:7,status:'invalid'});eq(r.files[7],{position:8,status:'foreign_environment'});
 eq(JSON.stringify(getState()),before);ok(state!==before);ok(!JSON.stringify(r).includes('invalid-private-rejected')&&!JSON.stringify(r).includes('private-cross-fixture')&&!JSON.stringify(r).includes('receiptSha256')&&!JSON.stringify(r).includes('researchLink'));
 const missing=await check(report,[c,c]);eq(missing.summary.missing,4);eq(missing.summary.extra,1);eq(missing.summary.duplicate,1);eq(missing.summary.linked,0);eq(missing.entries[0].tableClaimCheck,'not_confirmed');
 const partial=await check(report,[a]);eq(partial.summary.linked,1);eq(partial.summary.missing,3);
 // Self-checksummed report claims can be internally valid yet contradict the original receipt.
 const edits=[
 [o=>o.entries[0].query.manualYear=2022,['query']],
 [o=>{o.entries[0].sourceReference.scope='scope-1111111111111111';o.entries[0].referenceDifferences=['scope'];o.entries[0].verification.referencesMatch=false;o.entries[0].status='projection_match_reference_changed';o.summary.match--;o.summary.projection_match_reference_changed++},['source_reference','reference_differences']],
 [o=>{const entry=o.entries[0];entry.claimedValidCount=entry.claimedValidCount===0?1:0;entry.verification.summaryMatches=false;entry.status='different';o.summary.match--;o.summary.different++},['receipt_summary']],
 [o=>{o.entries[0].verification.currentTableSha256='0'.repeat(64)},['table_claim']],
 [o=>{o.entries[0].verification.tableMatches=false;o.entries[0].status='different';o.summary.match--;o.summary.different++},['table_claim']]
 ];
 for(const [edit,differences] of edits){
   const rr=await check(rehash(report,edit),[a]);eq(rr.summary.conflict,1);eq(rr.entries[0].differences,differences);eq(rr.entries[0].tableClaimCheck,'not_confirmed');
 }
 const unverified=rehash(report,o=>{o.entries[0].status='unverified';delete o.entries[0].verification;o.summary.match--;o.summary.unverified++});
 const u=await check(unverified,[a]);eq(u.entries[0].status,'linked');eq(u.entries[0].reportedStatus,'unverified');eq(u.entries[0].tableClaimCheck,'unavailable');
 // Historical report references, not today's, define original receipt linkage.
 const historical=rehash(report,o=>{o.currentReference.scope='scope-1111111111111111';for(const e of o.entries.filter(e=>e.query)){e.referenceDifferences=['scope'];e.verification.referencesMatch=false;if(e.status==='match'){e.status='projection_match_reference_changed';o.summary.match--;o.summary.projection_match_reference_changed++}}});
 eq((await check(historical,[a,b,old,forged])).summary.linked,4);
 await reject(()=>check({...report,sha256:'0'.repeat(64)},[a]),/SHA-256/);
 await reject(()=>check(rehash(report,o=>o.environment=appEnvironment==='production'?'preview':'production'),[a]),/環境不同/);
 await reject(()=>crosscheckAuditReceipts(new Uint8Array(65537),[bytes(a)]),/64 KiB/);
 await reject(()=>crosscheckAuditReceipts(asBytes(report),[new Uint8Array(16385)]),/16 KiB/);
 const mutate=bytes(a),pending=crosscheckAuditReceipts(asBytes(report),[mutate]);mutate.fill(0);eq((await pending).summary.linked,1);
 eq((await crosscheckAuditReceipts(asBytes(report),[bytes(a.trim()),new Uint8Array([255])])).summary.invalid,2);
 ok(!moduleGraph('app/core/bootstrap.js').includes('app/services/audit-receipt-crosscheck.js'));ok(reachableModuleGraph('app/core/bootstrap.js').includes('app/services/audit-receipt-crosscheck.js'));
 const {renderAuditReceiptCrosscheck,bindAuditReceiptCrosscheck}=await import('../app/features/compare/audit-receipt-crosscheck.js');ok(renderAuditReceiptCrosscheck().includes('不能驗證實際重算'));
 class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[];this.isConnected=true}replaceChildren(...a){this.children=a}addEventListener(k,f){this.events[k]=f}}
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},el=id=>get('audit-cross-'+id);
 global.document={getElementById:get,createElement:()=>new El()};bindAuditReceiptCrosscheck();
 el('report').files=[new Blob([format(report)])];await el('report').events.change();eq(el('results').children.length,0);
 el('receipts').files=[new Blob([a]),new Blob([b]),new Blob([old]),new Blob([forged])];await el('receipts').events.change();ok(el('status').textContent.includes('聲稱一致 4'));eq(el('results').children.length,5);
 ok(el('results').children.every(x=>!x.textContent.includes('private-cross-fixture')));
 el('report').files=[new Blob(['invalid-private-fixture'])];await el('report').events.change();eq(el('results').children.length,0);ok(!el('status').textContent.includes('invalid-private-fixture'));
 el('report').files=[{size:1,arrayBuffer:()=>Promise.reject(Error('private-filename'))}];await el('report').events.change();eq(el('status').textContent,'無法讀取本機檔案。');
 let finish;el('report').files=[{size:asBytes(report).length,arrayBuffer:()=>new Promise(resolve=>finish=resolve)}];const race=el('report').events.change();el('clear').events.click();finish(asBytes(report).buffer);await race;eq(el('results').children.length,0);eq(el('status').textContent,'尚未選取報告及收據。');
 delete global.document;
 console.log('Research audit receipt cross-check: '+n+' checks passed (bounded, historical, exact linkage, claim conflicts, missing/extra, privacy and UI races).');
})().catch(e=>{console.error(e);process.exitCode=1});

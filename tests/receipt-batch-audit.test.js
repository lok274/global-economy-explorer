const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
(async()=>{
 const {createComparisonReceipt}=await import('../app/services/comparison-receipt.js');
 const {currentResearchReference}=await import('../app/services/research-link.js');
 const {appEnvironment}=await import('../config/environment.js');
 const {getState,updateState}=await import('../app/core/state.js');
 const {MAX_BATCH_FILES,MAX_BATCH_BYTES,validateBatchSizes,previewReceiptBatch,auditReceiptBatch}=await import('../app/services/receipt-batch-audit.js');
 const {classify}=require('../scripts/security/classification'),{payloadPath}=await import('../release/policy.js');
 const {moduleGraph,reachableModuleGraph}=require('../scripts/site-manifest');
 const digest=x=>createHash('sha256').update(x).digest('hex'),bytes=s=>new TextEncoder().encode(s);
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++},throws=(f,r)=>{assert.throws(f,r);n++};
 // Exercise an empty formal pair independently of the published HK growth series.
 const q={ids:['HKG','SGP'],indicator:'gdp_nominal',dataMode:'reported',yearMode:'manual',manualYear:2023,viewMode:'table'};
 const opt={createdAt:'2026-12-18T00:00:00.000Z'},same=await createComparisonReceipt(q,opt),old=await createComparisonReceipt(q,{...opt,reference:{...currentResearchReference(),scope:'scope-0000000000000000'}});
 const demo=await createComparisonReceipt({...q,dataMode:'illustrative'},opt),foreign=await createComparisonReceipt(q,{...opt,environment:appEnvironment==='production'?'preview':'production'});
 const {sha256,...body}=JSON.parse(same);body.result.rows[0].sha256='0'.repeat(64);const forged=JSON.stringify({...body,sha256:digest(JSON.stringify(body))},null,2)+'\n';
 const invalid='not a receipt: LOCAL_PRIVATE_FILE_CONTENT';
 const inputs=[same,old,forged,invalid,foreign,same,demo].map(bytes);
 eq(MAX_BATCH_FILES,8);eq(MAX_BATCH_BYTES,8*16*1024);validateBatchSizes([0,16*1024]);validateBatchSizes(Array(8).fill(16*1024));
 throws(()=>validateBatchSizes([]),/2 至 8/);throws(()=>validateBatchSizes([1]),/2 至 8/);
 throws(()=>validateBatchSizes(Array(9).fill(1)),/2 至 8/);throws(()=>validateBatchSizes([1,16*1024+1]),/16 KiB/);
 for(const sizes of [[1,-1],[1,NaN],[1,1.2],[1,undefined],Array(2)])throws(()=>validateBatchSizes(sizes),/16 KiB/);
 await reject(()=>previewReceiptBatch([bytes(same),'not bytes']),/bytes/);await reject(()=>previewReceiptBatch(Array(2)),/bytes/);
 await reject(()=>previewReceiptBatch([bytes(same),new Uint8Array(16*1024+1)]),/16 KiB/);
 const p=await previewReceiptBatch(inputs);
 eq(p.entries.map(r=>r.status),['ready','reference_changed','ready','invalid','foreign_environment','duplicate','ready']);
 eq(p.eligible,4);eq(p.requiresAcknowledgement,true);eq(p.entries[5],{position:6,status:'duplicate',duplicateOf:1});
 eq(p.entries[0].receiptSha256,digest(same));eq(p.entries[0].query,q);eq(p.entries[0].claimedValidCount,0);eq(p.entries[0].claimedKind,'diagnostic');eq(p.entries[1].referenceDifferences,['scope']);
 eq(p.entries[3],{position:4,status:'invalid'});eq(p.entries[4],{position:5,status:'foreign_environment'});
 ok(!JSON.stringify(p).includes('LOCAL_PRIVATE_FILE_CONTENT')&&!JSON.stringify(p).includes('researchLink'));ok(p.entries.every(r=>!Object.hasOwn(r,'text')&&!Object.hasOwn(r,'verification')));
 await reject(()=>auditReceiptBatch(inputs),/來源版本不同/);await reject(()=>auditReceiptBatch(inputs,{acceptVersionDifference:1}),/來源版本不同/);
 await reject(()=>auditReceiptBatch([bytes(invalid),bytes(foreign)]),/沒有可/);
 ok(updateState({studyNotes:'private-batch-notes-fixture',quizAnswers:{privateBatch:2}}));const initial=JSON.stringify(getState());
 const report=await auditReceiptBatch(inputs,{acceptVersionDifference:true});
 eq(JSON.stringify(getState()),initial);eq(report.kind,'gese-comparison-batch-audit');eq(report.schemaVersion,1);eq(report.environment,appEnvironment);eq(report.currentReference,currentResearchReference());
 eq(report.summary,{selected:7,recalculationAttempted:4,match:2,projection_match_reference_changed:1,different:1,unverified:0,invalid:1,foreign_environment:1,duplicate:1});
 eq(report.entries.map(r=>r.status),['match','projection_match_reference_changed','different','invalid','foreign_environment','duplicate','match']);
 eq(report.entries[0].verification.currentKind,'diagnostic');eq(report.entries[0].verification.currentValidCount,0);eq(report.entries[0].verification.referencesMatch,true);
 eq(report.entries[1].verification.referencesMatch,false);eq(report.entries[1].verification.tableMatches,true);
 eq(report.entries[2].verification.differingRows,['HKG']);eq(report.entries[2].verification.tableMatches,true);
 eq(report.entries[6].verification.currentKind,'illustrative');ok(report.entries[6].verification.currentValidCount>0);
 eq(report.entries[3],{position:4,status:'invalid'});eq(report.entries[4],{position:5,status:'foreign_environment'});eq(report.entries[5],{position:6,status:'duplicate',duplicateOf:1});
 const {sha256:reportDigest,...reportBody}=report;eq(digest(JSON.stringify(reportBody)),reportDigest);ok(new Date(report.checkedAt).toISOString()===report.checkedAt);
 ok(!JSON.stringify(report).includes('LOCAL_PRIVATE_FILE_CONTENT')&&!JSON.stringify(report).includes('private-batch-notes-fixture')&&!JSON.stringify(report).includes('privateBatch')&&!JSON.stringify(report).includes('researchLink'));
 // Re-selecting modified bytes cannot reuse old preview or its integrity outcome.
 const modified=[bytes(same),bytes(same)];eq((await previewReceiptBatch(modified)).entries[1].status,'duplicate');modified[1][0]=0xff;
 eq((await auditReceiptBatch(modified)).entries[1].status,'invalid');
 const malformed=[bytes(same),bytes('\uFEFF'+same),new Uint8Array([0xff]),bytes(same.trim())];
 eq((await previewReceiptBatch(malformed)).entries.map(x=>x.status),['ready','invalid','invalid','invalid']);
 // Inject a single WebCrypto failure during a recalculation; later entries must still be evaluated.
 const savedCrypto=globalThis.crypto;let calls=0;
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{subtle:{digest(...args){calls++;return calls===6?Promise.reject(Error('synthetic calculation failure')):savedCrypto.subtle.digest(...args)}}}});
 try{const failed=await auditReceiptBatch([bytes(same),bytes(demo)]);eq(failed.summary.unverified,1);eq(failed.summary.match,1);eq(failed.entries[0].status,'unverified');ok(!JSON.stringify(failed).includes('synthetic calculation failure'));}finally{Object.defineProperty(globalThis,'crypto',{configurable:true,value:savedCrypto});}
 const duplicated=[bytes(same),bytes(same)];const noChange=await auditReceiptBatch(duplicated);eq(noChange.summary.match,1);eq(noChange.summary.duplicate,1);
 const distinctTimestamp=await createComparisonReceipt(q,{createdAt:'2026-12-19T00:00:00.000Z'});eq((await previewReceiptBatch([bytes(same),bytes(distinctTimestamp)])).eligible,2);
 const mutating=[bytes(same),bytes(demo)];const inspecting=previewReceiptBatch(mutating);mutating[1].fill(0);eq((await inspecting).entries[1].status,'ready');
 eq(classify('docs/gese-comparison-batch-audit-v1.json'),'private-never-commit');eq(payloadPath('docs/gese-comparison-batch-audit-v1.json'),false);
 ok(!moduleGraph('app/core/bootstrap.js').includes('app/services/receipt-batch-audit.js'));ok(reachableModuleGraph('app/core/bootstrap.js').includes('app/services/receipt-batch-audit.js'));
 const {renderReceiptBatchAudit,bindReceiptBatchAudit}=await import('../app/features/compare/receipt-batch-audit.js');
 ok(renderReceiptBatchAudit().includes('multiple'));ok(renderReceiptBatchAudit().includes('id="receipt-batch-run"')&&renderReceiptBatchAudit().includes('disabled'));
 // Simulate local interaction and race-free selection replacement; never use real user files.
 class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[];this.disabled=false;this.hidden=false;this.checked=false;this.isConnected=true}replaceChildren(...a){this.children=a}addEventListener(k,f){this.events[k]=f}}
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
 global.document={getElementById:get,createElement:()=>new El()};
 const el=id=>get('receipt-batch-'+id);bindReceiptBatchAudit();
 el('files').files=[new Blob([same]),new Blob([old])];await el('files').events.change();
 eq(el('run').disabled,true);eq(el('warning').hidden,false);eq(el('output').value,'');eq(el('preview').children.length,2);
 el('accept').checked=true;el('accept').events.change();eq(el('run').disabled,false);
 await el('run').events.click();eq(JSON.parse(el('output').value).summary.projection_match_reference_changed,1);eq(el('download').disabled,false);eq(el('results').children.length,2);
 el('files').files=[new Blob([invalid]),new Blob([foreign])];await el('files').events.change();
 eq(el('run').disabled,true);eq(el('download').disabled,true);eq(el('output').value,'');eq(el('warning').hidden,true);
 delete global.document;
 console.log('Research receipt batch audit: '+n+' checks passed (bounded selection, privacy, integrity, mode/env isolation, dedup, explicit replay, checksummed report and UI).');
})().catch(e=>{console.error(e);process.exitCode=1});

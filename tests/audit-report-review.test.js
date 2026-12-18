const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
(async()=>{
 const {createComparisonReceipt}=await import('../app/services/comparison-receipt.js');
 const {auditReceiptBatch}=await import('../app/services/receipt-batch-audit.js');
 const {parseAuditReportBytes,compareAuditReports,MAX_AUDIT_REPORT_BYTES}=await import('../app/services/audit-report-review.js');
 const {appEnvironment}=await import('../config/environment.js'),{currentResearchReference}=await import('../app/services/research-link.js');
 const {getState,updateState}=await import('../app/core/state.js');
 const {moduleGraph,reachableModuleGraph}=require('../scripts/site-manifest');
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
 const bytes=s=>new TextEncoder().encode(s),format=o=>JSON.stringify(o,null,2)+'\n',hash=s=>createHash('sha256').update(s).digest('hex');
 const rehash=(o,edit)=>{const {sha256,...body}=structuredClone(o);edit(body);return {...body,sha256:hash(JSON.stringify(body))}};
 const asBytes=o=>bytes(format(o));
 const q={ids:['HKG','SGP'],indicator:'gdp_growth',dataMode:'reported',yearMode:'manual',manualYear:2023,viewMode:'table'},opts={createdAt:'2026-12-18T00:00:00.000Z'};
 const a=await createComparisonReceipt(q,opts),b=await createComparisonReceipt({...q,dataMode:'illustrative'},opts),c=await createComparisonReceipt(q,{...opts,createdAt:'2026-12-19T00:00:00.000Z'}),old=await createComparisonReceipt(q,{...opts,reference:{...currentResearchReference(),scope:'scope-0000000000000000'}});
 const foreign=await createComparisonReceipt(q,{...opts,environment:appEnvironment==='production'?'preview':'production'});
 const r=await auditReceiptBatch([a,b,a,'private-invalid',foreign,old].map(bytes),{acceptVersionDifference:true}),s=await auditReceiptBatch([b,c,a].map(bytes));
 eq(MAX_AUDIT_REPORT_BYTES,65536);ok(updateState({studyNotes:'local-private-review-fixture'}));const state=JSON.stringify(getState());
 eq(await parseAuditReportBytes(asBytes(r)),r);eq(await parseAuditReportBytes(asBytes(s)),s);
 const d=await compareAuditReports(asBytes(r),asBytes(s));eq(d.referenceDifferences,[]);eq(d.rows.map(x=>x.category),['paired','paired','only_a','only_b']);eq(d.rows[0].a.position,1);eq(d.rows[0].b.position,3);eq(d.rows[0].fingerprintComparison,'same');eq(d.rows[0].statusChanged,false);eq(JSON.stringify(getState()),state);
 // Self-checksummed but changed claims are compared as claims, never verified as actual results.
 const changed=rehash(s,o=>{o.entries[2].status='different';o.entries[2].verification.tableMatches=false;o.entries[2].verification.currentTableSha256='0'.repeat(64);o.summary.match--;o.summary.different++});
 const cd=await compareAuditReports(asBytes(r),asBytes(changed));eq(cd.rows[0].statusChanged,true);eq(cd.rows[0].fingerprintComparison,'different');
 const conflict=rehash(s,o=>{o.entries[2].query.manualYear=2022});eq((await compareAuditReports(asBytes(r),asBytes(conflict))).rows[0].category,'conflicting_claims');
 const unverified=rehash(s,o=>{o.entries[2].status='unverified';delete o.entries[2].verification;o.summary.match--;o.summary.unverified++});
 eq((await compareAuditReports(asBytes(r),asBytes(unverified))).rows[0].fingerprintComparison,'unavailable');
 const historical=rehash(s,o=>{o.currentReference.scope='scope-1111111111111111';for(const e of o.entries){e.status='projection_match_reference_changed';e.referenceDifferences=['scope'];e.verification.referencesMatch=false}o.summary.projection_match_reference_changed=o.summary.match;o.summary.match=0});
 eq((await compareAuditReports(asBytes(r),asBytes(historical))).referenceDifferences,['scope']);
 await reject(()=>parseAuditReportBytes(new Uint8Array(65537)),/64 KiB/);await reject(()=>parseAuditReportBytes('bad'),/64 KiB/);
 await reject(()=>parseAuditReportBytes(new Uint8Array([255])),/UTF-8/);await reject(()=>parseAuditReportBytes(bytes('\uFEFF'+format(r))),/UTF-8/);
 await reject(()=>parseAuditReportBytes(bytes(JSON.stringify(r))),/格式/);await reject(()=>parseAuditReportBytes(asBytes({...r,sha256:'0'.repeat(64)})),/SHA-256/);
 await reject(()=>parseAuditReportBytes(asBytes(rehash(r,o=>o.environment=appEnvironment==='production'?'preview':'production'))),/環境不同/);
 const edits=[
 o=>o.kind='receipt',o=>o.schemaVersion=2,o=>o.checkedAt='yesterday',o=>o.evidenceTrust='signed',
 o=>o.currentReference.scope='unsafe',o=>o.currentReference.engine='untrusted',o=>o.currentReference.x='x',
 o=>o.entries[0].position=2,o=>o.entries[0].status='ready',o=>o.entries[0].receiptSha256='raw',
 o=>o.entries[1].receiptSha256=o.entries[0].receiptSha256,o=>o.entries[0].query.ids=['HKG','HKG'],
 o=>o.entries[0].query.secret='private',o=>o.entries[0].claimedValidCount=99,o=>o.entries[0].claimedKind='illustrative',
 o=>o.entries[0].referenceDifferences=['scope'],o=>o.entries[0].verification.referencesMatch=false,
 o=>o.entries[0].verification.summaryMatches=false,o=>o.entries[0].verification.tableMatches='true',
 o=>o.entries[0].verification.differingRows=['USA'],o=>o.entries[0].verification.differingRows=['HKG','HKG'],
 o=>o.entries[0].verification.currentTableSha256='raw',o=>o.entries[0].verification.currentKind='illustrative',
 o=>o.entries[0].verification.currentValidCount=-1,o=>o.entries[0].verification.extra='secret',
 o=>o.entries[2].duplicateOf=4,o=>o.entries[2].duplicateOf=3,o=>o.entries[3].private='secret',
 o=>o.entries[4].receiptSha256='0'.repeat(64),o=>o.entries[0].status='different',o=>o.summary.selected++,
 o=>o.summary.recalculationAttempted--,o=>o.summary.match++,o=>o.summary.extra=0,o=>o.entries=[],
 o=>o.entries.push({position:7,status:'invalid'},{position:8,status:'invalid'},{position:9,status:'invalid'}),
 o=>o.extra='private'
 ];
 for(const edit of edits)await reject(()=>parseAuditReportBytes(asBytes(rehash(r,edit))),/格式/);
 await reject(()=>parseAuditReportBytes(bytes(format(r).replace('"schemaVersion": 1,','"schemaVersion": 1,\n  "schemaVersion": 1,'))),/格式/);
 const mut=asBytes(s),pending=compareAuditReports(asBytes(r),mut);mut.fill(0);eq((await pending).rows[0].category,'paired');
 ok(!moduleGraph('app/core/bootstrap.js').includes('app/services/audit-report-review.js'));ok(reachableModuleGraph('app/core/bootstrap.js').includes('app/services/audit-report-review.js'));
 const {renderAuditReportReview,bindAuditReportReview}=await import('../app/features/compare/audit-report-review.js');ok(renderAuditReportReview().includes('未認證'));
 class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[];this.isConnected=true}replaceChildren(...a){this.children=a}addEventListener(k,f){this.events[k]=f}}
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},el=id=>get('audit-review-'+id);
 global.document={getElementById:get,createElement:()=>new El()};bindAuditReportReview();
 el('a').files=[new Blob([format(r)])];await el('a').events.change();ok(el('status').textContent.includes('報告 A 通過'));eq(el('results').children.length,7);
 el('b').files=[new Blob([format(s)])];await el('b').events.change();ok(el('status').textContent.includes('兩份報告通過'));eq(el('results').children.length,7);
 el('b').files=[new Blob(['PRIVATE_REJECTED_FILE'])];await el('b').events.change();eq(el('results').children.length,0);ok(!el('status').textContent.includes('PRIVATE_REJECTED_FILE'));
 el('clear').events.click();eq(el('status').textContent,'尚未選取報告。');eq(el('results').children.length,0);
 // Clear while asynchronous input is pending must prevent stale results.
 let release;el('a').files=[{size:asBytes(r).byteLength,arrayBuffer:()=>new Promise(resolve=>release=resolve)}];el('b').files=[];
 const race=el('a').events.change();el('clear').events.click();release(asBytes(r).buffer);await race;eq(el('results').children.length,0);eq(el('status').textContent,'尚未選取報告。');
 delete global.document;
 console.log('Research audit report review: '+n+' checks passed (canonical report, integrity, claimed status consistency, pairing, rejection, privacy, UI and races).');
})().catch(e=>{console.error(e);process.exitCode=1});

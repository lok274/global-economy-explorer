const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
(async()=>{
 const s=await import('../app/services/comparison-receipt.js');
 const {appEnvironment}=await import('../config/environment.js');
 const {currentResearchReference,createResearchUrl,createResearchFragment}=await import('../app/services/research-link.js');
 const {getState,updateState}=await import('../app/core/state.js');
 const {researchRepository}=await import('../data/repository.js');
 const {alignComparisonSeries}=await import('../app/services/comparison.js');
 const {comparisonFingerprintMaterial,comparisonCsvDocument,COMPARISON_CSV_HEADER}=await import('../data/csv-export.js');
 const {moduleGraph,reachableModuleGraph}=require('../scripts/site-manifest');
 const {classify}=require('../scripts/security/classification');
 const {payloadPath}=await import('../release/policy.js');
 const digest=x=>createHash('sha256').update(x).digest('hex');
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},reject=async(fn,re)=>{await assert.rejects(fn,re);n++};
 await reject(()=>researchRepository.prepareComparisonData('staging'),/未知比較資料模式/);
 const q={ids:['HKG','SGP'],indicator:'gdp_growth',dataMode:'reported',yearMode:'manual',manualYear:2023,viewMode:'table'};
 const opts={environment:appEnvironment,createdAt:'2026-12-18T00:00:00.000Z'};
 const t=await s.createComparisonReceipt(q,opts),p=await s.parseComparisonReceipt(t);
 eq((await s.parseComparisonReceiptBytes(new TextEncoder().encode(t))).parsed.body,p.body);
 await reject(()=>s.parseComparisonReceiptBytes(new TextEncoder().encode('\uFEFF'+t)),/JSON|標準格式/);
 await reject(()=>s.parseComparisonReceiptBytes(new Uint8Array([0xff])),/UTF-8/);
 eq(p.descriptor.query,q);eq(p.descriptor.differences,[]);eq(p.body.result.profile,s.RECEIPT_PROFILE);
 const validCount=q.ids.filter(id=>researchRepository.evidence.findObservations(q.dataMode,id,q.indicator)
  .some(row=>row.year===q.manualYear&&Number.isFinite(row.value))).length;
 eq(p.body.result.rows.map(x=>x.economyId),q.ids);eq(p.body.result.exportKind,'diagnostic');eq(p.body.result.validCount,validCount);
 eq(await s.createComparisonReceipt(q,opts),t);
 const later=await s.parseComparisonReceipt(await s.createComparisonReceipt(q,{...opts,createdAt:'2026-12-19T00:00:00.000Z'}));eq(later.body.result,p.body.result);ok(later.body.createdAt!==p.body.createdAt);
 const actual=alignComparisonSeries(q.ids,q.indicator,q.yearMode,q.manualYear,q.dataMode,{cache:false}),publication=researchRepository.evidence.publication(),sources=researchRepository.catalog.sourceDirectory();
 const mat=comparisonFingerprintMaterial(actual,sources,{publication});
 eq(digest(mat.table),p.body.result.tableSha256);eq(mat.rows.map(r=>({economyId:r.economyId,sha256:digest(r.table)})),p.body.result.rows);
 ok(!mat.table.includes('"Exported_At_UTC"')&&!mat.table.includes('"App_Release_ID"'));ok(mat.table.includes('"Primary_Citation_ID"')&&mat.table.includes('"Missing_Reason"')&&mat.table.includes('"Value"'));
 const csv=comparisonCsvDocument(actual,sources,{date:new Date(opts.createdAt),publication});ok(csv.csv.includes('"Exported_At_UTC"')&&csv.csv.includes('"App_Release_ID"'));eq(csv.rowCount,2);eq(COMPARISON_CSV_HEADER.length,101);
 const match=await s.verifyComparisonReceipt(t);eq(match.status,'match');eq(match.differingRows,[]);eq(match.tableMatches,true);eq(match.summaryMatches,true);eq(match.currentValidCount,validCount);
 const views=await s.parseComparisonReceipt(await s.createComparisonReceipt({...q,viewMode:'chart'},opts));eq(views.body.result,p.body.result); // table fingerprint, not chart state
 const demoQ={...q,dataMode:'illustrative'},demo=await s.parseComparisonReceipt(await s.createComparisonReceipt(demoQ,opts));eq(demo.body.result.exportKind,'illustrative');ok(demo.body.result.validCount>0);ok(demo.body.result.tableSha256!==p.body.result.tableSha256);eq((await s.verifyComparisonReceipt(await s.createComparisonReceipt(demoQ,opts))).status,'match');
 for(const dataMode of ['estimate','forecast']){
  const r=await s.parseComparisonReceipt(await s.createComparisonReceipt({...q,dataMode},opts));eq(r.body.result.exportKind,dataMode+'_diagnostic');eq(r.body.result.validCount,0);
 }
 const reordered=await s.parseComparisonReceipt(await s.createComparisonReceipt({...q,ids:[...q.ids].reverse()},opts));ok(reordered.body.result.tableSha256!==p.body.result.tableSha256);
 const priorRef={...currentResearchReference(),scope:'scope-0000000000000000'};
 const old=await s.createComparisonReceipt(q,{...opts,reference:priorRef});
 await reject(()=>s.verifyComparisonReceipt(old),/來源版本不同/);
 const version=await s.verifyComparisonReceipt(old,{acceptVersionDifference:true});eq(version.status,'projection_match_reference_changed');eq(version.referencesMatch,false);eq(version.referenceDifferences,['scope']);eq(version.currentTableSha256,p.body.result.tableSha256);
 const other=await s.createComparisonReceipt(q,{...opts,environment:appEnvironment==='production'?'preview':'production'});
 await reject(()=>s.parseComparisonReceipt(other),/環境不同/);
 await reject(()=>s.parseComparisonReceipt(t.replace(/"sha256": "[0-9a-f]{64}"/,'"sha256": "'+'0'.repeat(64)+'"')),/完整性/);
 await reject(()=>s.parseComparisonReceipt(t.trim()),/標準格式/);
 await reject(()=>s.parseComparisonReceipt(t.replace('"schemaVersion": 1','"schemaVersion": 1, "schemaVersion": 1')),/重複欄位/);
 await reject(()=>s.parseComparisonReceipt('x'.repeat(s.MAX_RECEIPT_BYTES+1)),/16 KiB/);
 await reject(()=>s.parseComparisonReceipt('{'),/JSON/);
 const signed=fn=>{const {sha256,...body}=JSON.parse(t);fn(body);return JSON.stringify({...body,sha256:digest(JSON.stringify(body))},null,2)+'\n'};
 for(const [change,pattern] of [
  [b=>b.schemaVersion=2,/版本/],
  [b=>b.privateNotes='private',/格式/],
  [b=>b.result.profile='arbitrary',/契約/],
  [b=>b.result.exportKind='illustrative',/契約/],
  [b=>b.result.exportKind='reported_comparison',/契約/],
  [b=>b.result.validCount=5,/契約/],
  [b=>b.result.tableSha256='wrong',/契約/],
  [b=>b.result.rows.reverse(),/順序/],
  [b=>b.result.rows[1].economyId='HKG',/順序/],
  [b=>b.result.rows[0].value=123,/順序/],
  [b=>b.result.rows[0].sha256='wrong',/順序/],
  [b=>b.researchLink=createResearchUrl('https://example.invalid/',q),/標準研究片段/],
  [b=>b.createdAt='2026-02-31T00:00:00.000Z',/日期/]
 ])await reject(()=>s.parseComparisonReceipt(signed(change)),pattern);
 // A re-signed forged receipt can pass its envelope integrity, but not result verification.
 const forged=signed(b=>{b.result.rows[0].sha256='0'.repeat(64)});
 eq((await s.parseComparisonReceipt(forged)).body.result.rows[0].sha256,'0'.repeat(64));
 const f=await s.verifyComparisonReceipt(forged);eq(f.status,'different');eq(f.differingRows,['HKG']);eq(f.tableMatches,true);
 const different=await s.verifyComparisonReceipt(signed(b=>{b.result.tableSha256='0'.repeat(64);b.result.validCount=validCount===0?1:0}));eq(different.status,'different');eq(different.tableMatches,false);eq(different.summaryMatches,false);
 // A different applied query cannot use old fingerprints even with a recomputed envelope.
 const shifted=await s.verifyComparisonReceipt(signed(b=>{b.researchLink=createResearchFragment({...q,manualYear:2022})}));eq(shifted.status,'different');
 ok(updateState({studyNotes:'private-notes-fixture',quizAnswers:{secretQ:1}}));
 const before=JSON.stringify(getState());const isolated=await s.createComparisonReceipt(q,opts);await s.verifyComparisonReceipt(isolated);eq(JSON.stringify(getState()),before);ok(!decodeURIComponent(isolated).includes('private-notes-fixture')&&!decodeURIComponent(isolated).includes('secretQ')&&!isolated.includes('savedComparisons'));
 eq(classify('docs/gese-comparison-receipt-v1.json'),'private-never-commit');eq(payloadPath('docs/gese-comparison-receipt-v1.json'),false);
 ok(!moduleGraph('app/core/bootstrap.js').includes('app/services/comparison-receipt.js'));ok(reachableModuleGraph('app/core/bootstrap.js').includes('app/services/comparison-receipt.js'));
 console.log('Comparison result receipt: '+n+' checks passed (CSV-derived table/row fingerprints, actual mode separation, version differences, integrity, forged receipts, privacy and lazy graph).');
})().catch(e=>{console.error(e);process.exitCode=1});

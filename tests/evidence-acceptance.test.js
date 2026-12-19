// Stage 52 real pinned evidence replay, test-only synthetic local decisions; no actual approval or data writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {root,readModel}=require('../scripts/review/packet'),p=require('../scripts/publication/pipeline');
const {rehearse,buildRehearsal}=require('../scripts/publication/rehearsal');
const {pinned,evidenceRow,buildWorksheet,prepare,verifyWorksheet,summary,reviewView}=require('../scripts/publication/evidence-acceptance');
const rehearsalCli=require('../scripts/wdi-release-rehearsal'),cli=require('../scripts/wdi-evidence-acceptance');
const batch='WDI-CORE-921E25BD81C51A40EC453299',cohort='gdp_nominal/2024/reported';
(async()=>{
 const state=await p.verifyReleaseGate(),formal=Object.fromEntries(Object.keys(p.generated(state)).map(f=>[f,fs.readFileSync(path.join(root,f))]));
 const {listWdiBatches}=await import('../data/repositories/staging.js'),latest=listWdiBatches().at(-1).id,entry=listWdiBatches().find(x=>x.id===batch);
 const live=state.activeId===null&&state.ledger.transactions.length===0&&latest===batch,fixtureGenesis={activeId:null,ledger:{schemaVersion:'1.0.0',transactions:[]},bundle:p.empty()};
 const build=input=>live?rehearse(input):buildRehearsal({...input,state:fixtureGenesis});
 const r=await build({batchId:batch,selection:{cohort}}),w=live?await prepare(r):await buildWorksheet(r);
 assert.equal(w.stage51ReportSha256,r.reportSha256);assert.equal(w.counts.selected,13);assert.equal(w.counts.exactRawRows,13);assert.equal(w.counts.exactNormalizations,13);assert.equal(w.counts.exactCitations,13);
 assert.equal(w.counts.secondValueStatusMatched,13);assert.equal(w.counts.blankRawStatus,13);assert.equal(w.counts.footnoteNotIndependentlyMatched,13);assert.equal(w.counts.fiscal,1);assert.equal(w.counts.aggregate,1);assert.equal(w.counts.independentReviewed,0);assert.equal(w.counts.awaitingIndependentReview,13);
 assert.equal(w.reviewBoundary.publicationAllowed,false);assert.equal(w.reviewBoundary.identityVerified,false);assert.equal(w.reviewBoundary.secondRetrievalIsSameProvider,true);
 assert.ok(w.rows.every(x=>x.independentEvidenceStatus==='pending-human-review'&&x.unresolved.includes('api-status-blank-not-proof-of-reported')&&x.unresolved.includes('footnote-not-independently-confirmed')));
 assert.ok(w.rows.find(x=>x.economyId==='IND').unresolved.includes('fiscal-period-special-review'));assert.ok(w.rows.find(x=>x.economyId==='EUU').unresolved.includes('aggregate-membership-and-overlap'));
 assert.equal(w.checklist.source.length,3);assert.equal(w.checklist.row.length,6);
 const view=reviewView(w);assert.equal((view.match(/- \[ \]/g)||[]).length,3+13*6);assert.ok(view.includes('空白，不能視為實績')&&view.includes('由真正覆核者填寫'));
 const base=path.join(root,'data/imports',entry.folder),manifest=pinned(base,'manifest.json',entry.manifestSha256),s=manifest.series.find(s=>s.code==='NY.GDP.MKTP.CD'),raw=pinned(base,s.rawPath,s.rawSha256),cross=pinned(base,s.crosscheck.path,s.crosscheck.sha256),metadata=pinned(base,s.metadataPath,s.metadataSha256)[1][0],row=r.rows[0];
 const input={manifest,series:s,raw,cross,metadata,row};
 const e=evidenceRow(input);assert.equal(e.primary.value,row.observation.rawValue);assert.equal(e.normalized.value,row.observation.value);
 assert.ok(Number.isInteger(Number(e.primary.jsonPointer.split('/').at(-1))));
 assert.throws(()=>pinned(base,'../manifest.json',entry.manifestSha256),/path/);assert.throws(()=>pinned(base,s.rawPath,'0'.repeat(64)),/SHA-256/);
 const wrongRaw=structuredClone(raw);wrongRaw[1].find(x=>x.countryiso3code===row.observation.economyId&&x.date===String(row.observation.year)).value=123;
 assert.throws(()=>evidenceRow({...input,raw:wrongRaw}),/Raw-to-normalized/);
 const wrongCross=structuredClone(cross);wrongCross[1].find(x=>x.countryiso3code===row.observation.economyId&&x.date===String(row.observation.year)).obs_status='E';
 assert.throws(()=>evidenceRow({...input,cross:wrongCross}),/retrieval mismatch/);
 const duplicate=structuredClone(raw);duplicate[1].push(duplicate[1].find(x=>x.countryiso3code===row.observation.economyId&&x.date===String(row.observation.year)));duplicate[0].total=duplicate[1].length;
 assert.throws(()=>evidenceRow({...input,raw:duplicate}),/ambiguous/);
 const wrongCitation=structuredClone(row);wrongCitation.citation.locator.reference='forged locator';
 assert.throws(()=>evidenceRow({...input,row:wrongCitation}),/citation mismatch/);
 const wrongMode=structuredClone(row);wrongMode.observation.transformation.factor=1;
 assert.throws(()=>evidenceRow({...input,row:wrongMode}),/Raw-to-normalized/);
 const m=await readModel(batch),missing=m.rows.find(o=>o.value===null),estimate=m.rows.find(o=>o.status==='estimate'&&o.value!==null),reported=m.rows.find(o=>o.id===r.rows[0].id);
 const mixed=await build({batchId:batch,selection:{ids:[missing.id,estimate.id,reported.id]}}),wm=await buildWorksheet(mixed);
 assert.equal(wm.counts.missing,1);assert.equal(wm.counts.estimate,1);assert.equal(wm.rows.find(x=>x.observationId===missing.id).normalized.value,null);
 assert.ok(wm.rows.find(x=>x.observationId===estimate.id).unresolved.includes('estimate-mode-must-remain-separate'));
 // Even a local candidate decision cannot turn the independent status into approval. No reviewer names/notes in worksheet.
 const {newReviewPacket,appendReviewEvent,defaultChecks}=await import('../data/quality-review.js'),d=new Date('2026-12-18T13:05:00Z'),checks=t=>Object.fromEntries(Object.keys(defaultChecks(t)).map(k=>[k,true]));
 let packet=newReviewPacket(m,'fixture-reviewer',new Date('2026-12-18T13:00:00Z'));
 packet=appendReviewEvent(m,packet,{targetType:'source',targetId:m.source.id,decision:'confirm_source',checks:checks('source'),note:'Synthetic test fixture only, not actual review.'},d);
 packet=appendReviewEvent(m,packet,{targetType:'observation',targetId:reported.id,decision:'approve_candidate',checks:checks('observation'),note:'Synthetic test fixture only, not actual evidence.'},d);
 const bytes=Buffer.from(JSON.stringify(packet)+'\n'),reviewed=await build({batchId:batch,selection:{ids:[reported.id]},packetBytes:bytes}),wr=await buildWorksheet(reviewed);
 assert.equal(wr.counts.localCandidates,1);assert.equal(wr.counts.independentReviewed,0);assert.equal(wr.reviewBoundary.publicationAllowed,false);
 assert.ok(!JSON.stringify(wr).includes('fixture-reviewer')&&!JSON.stringify(wr).includes('Synthetic test fixture'));
 if(live){
  assert.deepEqual(await verifyWorksheet(r,w),w);assert.deepEqual(await verifyWorksheet(reviewed,wr,bytes),wr);
  await assert.rejects(()=>verifyWorksheet(reviewed,wr),/Exact original/);
  const forged=structuredClone(w);forged.reviewBoundary.independentReviewerVerified=true;forged.counts.independentReviewed=13;delete forged.worksheetSha256;forged.worksheetSha256=p.hash(forged);
  await assert.rejects(()=>verifyWorksheet(r,forged),/tampered/);
  await assert.rejects(()=>verifyWorksheet(mixed,w),/tampered/);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-evidence-acceptance-'));
  try{
   const report=path.join(tmp,'pilot.bundle'),out=path.join(tmp,'worksheet.bundle');
   await rehearsalCli.main(['rehearse','--batch',batch,'--cohort',cohort,'--output',report]);
   const args=['prepare','--report',report,'--output',out];assert.deepEqual(await cli.main(args),summary(w));assert.equal(fs.statSync(out).mode&0o077,0);
   assert.deepEqual(await cli.main(['verify','--report',report,'--worksheet',out]),summary(w));assert.equal(await cli.main(['view','--report',report,'--worksheet',out]),view);
   await assert.rejects(()=>cli.main(args),/already exists/);
   await assert.rejects(()=>cli.main(['prepare','--report',report,'--output',path.join(root,'private-stage52.bundle')]),/outside/);
   const link=path.join(tmp,'link.bundle');fs.symlinkSync(out,link);await assert.rejects(()=>cli.main(['verify','--report',report,'--worksheet',link]),/Invalid private file/);
   const tamper=path.join(tmp,'tamper.bundle');fs.writeFileSync(tamper,JSON.stringify(forged,null,2)+'\n');
   await assert.rejects(()=>cli.main(['verify','--report',report,'--worksheet',tamper]),/tampered/);
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 }else await assert.rejects(()=>prepare(r),/latest registered|genesis-only/);
 for(const [f,b] of Object.entries(formal))assert.deepEqual(fs.readFileSync(path.join(root,f)),b);
 console.log('Stage 52: 13 pinned primary/second records, exact normalization/citations, status and period caveats, private worksheet/replay/view, tamper rejection, local decisions never authority, no formal writes passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

const assert=require('node:assert/strict');
const p=require('../scripts/publication/pipeline');
const hk=require('../scripts/publication/hk-csd');

(async()=>{
 const intent={kind:'promote',target:hk.KEY,baseSha:'a'.repeat(40),publicationDate:'2026-12-28'};
 const genesis=await p.replay({schemaVersion:'1.0.0',transactions:[]});
 const staged=await p.prepareRelease(genesis,intent);
 const [row]=p.rows(staged.bundle);
 const [citation]=staged.bundle.citations;
 assert.deepEqual(p.counts(staged.bundle),{reported:1,estimate:0,forecast:0});
 assert.equal(row.value,3186526);
 assert.equal(row.rawValue,row.value);
 assert.equal(row.currency,'HKD');
 assert.equal(row.unit,'百萬港元');
 assert.equal(row.priceBasis,'當時市價');
 assert.deepEqual([row.periodStart,row.periodEnd],['2024-01-01','2024-12-31']);
 assert.match(row.qualityNotes[0],/修訂/);
 assert.match(citation.locator.url,/censtatd\.gov\.hk.*310-31001/);
 assert.equal(citation.target.id,row.id);
 assert.deepEqual(p.generated(await p.replay(staged.ledger)),p.generated(staged));

 const altered=structuredClone(staged.ledger);
 altered.transactions[0].plan.evidenceSha256='0'.repeat(64);
 await assert.rejects(()=>p.replay(altered),/does not match its evidence/);
 await assert.rejects(()=>p.prepareRelease(genesis,{...intent,target:'unregistered'}),/Unregistered/);
 await assert.rejects(()=>p.prepareRelease(genesis,{...intent,publicationDate:'2026-12-27'}),/precedes source retrieval/);
 await assert.rejects(()=>p.prepareRelease(staged,intent),/already active/);

 const rolled=await p.prepareRelease(staged,{...intent,kind:'rollback',target:null,baseSha:'b'.repeat(40)});
 assert.deepEqual((await p.replay(rolled.ledger)).bundle,genesis.bundle);
 assert.deepEqual(rolled.ledger.transactions[0],staged.ledger.transactions[0]);
 assert.equal(rolled.ledger.transactions.length,2);
 assert.equal(rolled.ledger.transactions[1].plan.previousReleaseId,staged.activeId);
 assert.deepEqual(rolled.history.get(staged.activeId),staged.bundle);

 const live=await p.verifyReleaseGate();
 const liveId=p.rows(live.bundle).find(o=>o.id===row.id)?.id;
 const {researchRepository}=await import('../data/repository.js');
 const {renderProfileView}=await import('../app/features/profile/index.js');
 const {updateState}=await import('../app/core/state.js');
 updateState({activeEconomyId:'HKG',compareDataMode:'reported',profileTrendIndicator:row.indicatorId},'test/formal-pilot');
 const lookup=researchRepository.observations.latest('HKG',row.indicatorId,'reported');
 assert.equal(lookup.value,liveId?row.value:null);
 assert.equal(researchRepository.observations.latest('HKG','gdp_nominal','reported').value,null);
 assert.equal(researchRepository.observations.latest('HKG',row.indicatorId,'estimate').value,null);
 if(liveId){
  const {prepareTeachingGroups}=await import('../data/repositories/teaching.js');
  await prepareTeachingGroups(['profiles','research']);
  const html=renderProfileView();
  assert.match(html,/3,186,526/);
  assert.match(html,/2024-01-01/);
  assert.match(html,/百萬港元/);
  assert.match(html,/修訂數字/);
  assert.match(html,/香港特別行政區政府擁有知識產權/);
  assert.match(html,/censtatd\.gov\.hk/);
 }
 console.log('Formal research: exact C&SD cell, deterministic replay, tamper rejection, rollback and profile verified.');
})().catch(e=>{console.error(e);process.exitCode=1});

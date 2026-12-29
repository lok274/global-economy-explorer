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

 const extension={...intent,target:hk.SERIES_KEY,baseSha:'b'.repeat(40)};
 const annual=await p.prepareRelease(staged,extension);
 const expected=[2398280,2490598,2659611,2835429,2845022,2675793,2867973,2808922,2981210,3186526,3329843];
 const values=p.rows(annual.bundle).slice().sort((a,b)=>a.year-b.year);
 assert.deepEqual(p.counts(annual.bundle),{reported:11,estimate:0,forecast:0});
 assert.deepEqual(annual.bundle.sources,staged.bundle.sources);
 assert.deepEqual(values.find(value=>value.year===2024),row);
 assert.deepEqual(annual.bundle.citations.find(value=>value.id===citation.id),citation);
 for(const [index,observation] of values.entries()){
  const year=2015+index;
  assert.equal(observation.year,year);
  assert.equal(observation.value,expected[index]);
  assert.equal(observation.rawValue,expected[index]);
  assert.equal(observation.sourceRef,row.sourceRef);
  assert.deepEqual([observation.periodStart,observation.periodEnd],[year+'-01-01',year+'-12-31']);
  assert.deepEqual(observation.qualityNotes,[year>=2024?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=annual.bundle.citations.find(c=>c.id===observation.primaryCitationId);
  assert.equal(cite.target.id,observation.id);
  assert.equal(cite.locator.periodStart,observation.periodStart);
 }
 assert.deepEqual(p.generated(await p.replay(annual.ledger)),p.generated(annual));
 await assert.rejects(()=>p.prepareRelease(genesis,extension),/prior GDP observation for 2024/);
 await assert.rejects(()=>p.prepareRelease(annual,extension),/already active/);
 const restoredPilot=await p.prepareRelease(annual,{...intent,kind:'rollback',baseSha:'c'.repeat(40),target:staged.activeId});
 assert.deepEqual((await p.replay(restoredPilot.ledger)).bundle,staged.bundle);
 assert.deepEqual(restoredPilot.ledger.transactions.slice(0,2),annual.ledger.transactions);

 const growthIntent={...intent,target:hk.GROWTH_KEY,baseSha:'c'.repeat(40),publicationDate:'2026-12-29'};
 const expanded=await p.prepareRelease(annual,growthIntent);
 const source=require('../scripts/publication/sources/hk-real-growth-1962-2025.json');
 const growth=p.rows(expanded.bundle).filter(o=>o.indicatorId==='gdp_growth');
 assert.equal(growth.length,64);
 assert.deepEqual(p.counts(expanded.bundle),{reported:75,estimate:0,forecast:0});
 assert.deepEqual(p.rows(expanded.bundle).filter(o=>o.indicatorId===row.indicatorId),p.rows(annual.bundle));
 assert.deepEqual(expanded.ledger.transactions.slice(0,2),annual.ledger.transactions);
 for(const [index,o] of growth.entries()){
  const original=source.dataSet[index];
  assert.deepEqual([original.freq,original.sv,original.svDesc],['Y','CON','Year-on-year % change']);
  assert.deepEqual([o.year,o.value,o.rawValue,o.unit,o.currency],[1962+index,original.figure,original.figure,'%',null]);
  assert.equal(String(o.year),original.period);
  assert.deepEqual(o.qualityNotes,[original.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=expanded.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/CON/YoY_1dp_%_s');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 assert.deepEqual(p.generated(await p.replay(expanded.ledger)),p.generated(expanded));
 await assert.rejects(()=>p.prepareRelease(expanded,growthIntent),/already active/);
 const restoredAnnual=await p.prepareRelease(expanded,{...growthIntent,kind:'rollback',target:annual.activeId,baseSha:'d'.repeat(40)});
 assert.deepEqual((await p.replay(restoredAnnual.ledger)).bundle,annual.bundle);

 const historyIntent={...growthIntent,target:hk.HISTORY_KEY,baseSha:'e'.repeat(40)};
 const history=await p.prepareRelease(expanded,historyIntent);
 const original=require('../scripts/publication/sources/hk-gdp-1961-2025.json');
 const amounts=p.rows(history.bundle).filter(o=>o.indicatorId===row.indicatorId);
 assert.equal(amounts.length,65);
 assert.deepEqual(p.counts(history.bundle),{reported:129,estimate:0,forecast:0});
 assert.deepEqual(history.bundle.sources,expanded.bundle.sources);
 assert.deepEqual(history.ledger.transactions.slice(0,3),expanded.ledger.transactions);
 for(const previous of p.rows(expanded.bundle))assert.deepEqual(p.rows(history.bundle).find(o=>o.id===previous.id),previous);
 for(const previous of expanded.bundle.citations)assert.deepEqual(history.bundle.citations.find(c=>c.id===previous.id),previous);
 for(const [index,o] of amounts.entries()){
  const year=1961+index, raw=original.dataSet[index];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period],['Y','CUR','HK$ million',String(year)]);
  assert.deepEqual([o.year,o.value,o.rawValue,o.currency,o.unit],[year,raw.figure,raw.figure,'HKD','百萬港元']);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=history.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/CUR/Raw_M_hkd_d');
 }
 assert.deepEqual(amounts.filter(o=>o.year>=2015),values);
 assert.deepEqual(p.generated(await p.replay(history.ledger)),p.generated(history));
 await assert.rejects(()=>p.prepareRelease(staged,historyIntent),/prior GDP observation for 2015/);
 await assert.rejects(()=>p.prepareRelease(history,historyIntent),/already active/);
 const undo=await p.prepareRelease(history,{...historyIntent,kind:'rollback',target:expanded.activeId,baseSha:'f'.repeat(40)});
 assert.deepEqual((await p.replay(undo.ledger)).bundle,expanded.bundle);

 const pcIntent={...historyIntent,target:hk.PER_CAPITA_KEY,baseSha:'1'.repeat(40)};
 const withPerCapita=await p.prepareRelease(history,pcIntent);
 const pcSource=require('../scripts/publication/sources/hk-gdp-per-capita-1961-2025.json');
 const pcRows=p.rows(withPerCapita.bundle).filter(o=>o.indicatorId==='gdp_pc_nominal_hkd');
 assert.equal(pcSource.responseSha256,original.responseSha256);
 assert.equal(pcRows.length,65);
 assert.deepEqual(p.counts(withPerCapita.bundle),{reported:194,estimate:0,forecast:0});
 assert.deepEqual(withPerCapita.ledger.transactions.slice(0,4),history.ledger.transactions);
 for(const [index,o] of pcRows.entries()){
  const year=1961+index,raw=pcSource.dataSet[index];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period],['Y','CURPGDP','HK$',String(year)]);
  assert.deepEqual([o.year,o.rawValue,o.value,o.unit,o.currency,o.priceBasis],[year,raw.figure,raw.figure,'港元','HKD','當時市價']);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withPerCapita.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/CURPGDP/Raw_hkd_d');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 assert.deepEqual(pcRows.filter(o=>o.qualityNotes[0].includes('標記 r')).map(o=>o.year),[2024,2025]);
 assert.deepEqual(p.generated(await p.replay(withPerCapita.ledger)),p.generated(withPerCapita));
 await assert.rejects(()=>p.prepareRelease(withPerCapita,pcIntent),/already active/);
 const restoreHistory=await p.prepareRelease(withPerCapita,{...pcIntent,kind:'rollback',target:history.activeId,baseSha:'2'.repeat(40)});
 assert.deepEqual((await p.replay(restoreHistory.ledger)).bundle,history.bundle);

 const pcGrowthIntent={...pcIntent,target:hk.PC_GROWTH_KEY,baseSha:'3'.repeat(40)};
 const full=await p.prepareRelease(withPerCapita,pcGrowthIntent);
 const pcGrowthSource=require('../scripts/publication/sources/hk-gdp-pc-real-growth-1962-2025.json');
 const pcGrowth=p.rows(full.bundle).filter(o=>o.indicatorId==='gdp_pc_growth');
 assert.equal(pcGrowthSource.responseSha256,pcSource.responseSha256);
 assert.equal(pcGrowth.length,64);
 assert.deepEqual(p.counts(full.bundle),{reported:258,estimate:0,forecast:0});
 assert.deepEqual(full.ledger.transactions.slice(0,5),withPerCapita.ledger.transactions);
 assert.deepEqual(p.rows(full.bundle).filter(o=>o.indicatorId!=='gdp_pc_growth'),p.rows(withPerCapita.bundle));
 for(const [index,o] of pcGrowth.entries()){
  const year=1962+index,raw=pcGrowthSource.dataSet[index];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period],['Y','CONPGDP','Year-on-year % change',String(year)]);
  assert.deepEqual([o.year,o.rawValue,o.value,o.unit,o.currency,o.baseYear],[year,raw.figure,raw.figure,'%',null,2024]);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=full.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/CONPGDP/YoY_1dp_%_s');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 assert.deepEqual(pcGrowth.filter(o=>o.qualityNotes[0].includes('標記 r')).map(o=>o.year),[2024,2025]);
 assert.deepEqual(p.generated(await p.replay(full.ledger)),p.generated(full));
 await assert.rejects(()=>p.prepareRelease(full,pcGrowthIntent),/already active/);
 const restorePC=await p.prepareRelease(full,{...pcGrowthIntent,kind:'rollback',target:withPerCapita.activeId,baseSha:'4'.repeat(40)});
 assert.deepEqual((await p.replay(restorePC.ledger)).bundle,withPerCapita.bundle);

 const realIntent={...pcGrowthIntent,target:hk.REAL_KEY,baseSha:'5'.repeat(40)};
 const withReal=await p.prepareRelease(full,realIntent);
 const volumeSource=require('../scripts/publication/sources/hk-real-gdp-1961-2025.json');
 const volume=p.rows(withReal.bundle).filter(o=>o.indicatorId==='gdp_real_hkd');
 assert.equal(volumeSource.responseSha256,pcSource.responseSha256);
 assert.equal(volume.length,65);
 assert.deepEqual(p.counts(withReal.bundle),{reported:323,estimate:0,forecast:0});
 assert.deepEqual(withReal.ledger.transactions.slice(0,-1),full.ledger.transactions);
 assert.deepEqual(p.rows(withReal.bundle).filter(o=>o.indicatorId!=='gdp_real_hkd'),p.rows(full.bundle));
 for(const [index,o] of volume.entries()){
  const year=1961+index,raw=volumeSource.dataSet[index];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Y','CON','HK$ million',String(year),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.rawValue,o.value,o.unit,o.currency,o.baseYear,o.priceBasis],
    [year,raw.figure,raw.figure,'百萬港元','HKD',2024,'環比物量（2024 年參照）']);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withReal.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/CON/Raw_M_hkd_d');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 assert.deepEqual([volume[0].value,volume[63].value,volume[64].value],[118642,3186526,3301474]);
 assert.deepEqual(p.generated(await p.replay(withReal.ledger)),p.generated(withReal));
 await assert.rejects(()=>p.prepareRelease(withReal,realIntent),/already active/);
 const restoreReal=await p.prepareRelease(withReal,{...realIntent,kind:'rollback',target:full.activeId,baseSha:'6'.repeat(40)});
 assert.deepEqual((await p.replay(restoreReal.ledger)).bundle,full.bundle);

 const perPersonIntent={...realIntent,target:hk.PC_REAL_KEY,baseSha:'7'.repeat(40)};
 const withRealPC=await p.prepareRelease(withReal,perPersonIntent);
 const pcVolumeSource=require('../scripts/publication/sources/hk-real-gdp-per-capita-1961-2025.json');
 const pcVolume=p.rows(withRealPC.bundle).filter(o=>o.indicatorId==='gdp_pc_real_hkd');
 assert.equal(pcVolumeSource.responseSha256,pcGrowthSource.responseSha256);
 assert.equal(pcVolumeSource.retrievedAt,pcGrowthSource.retrievedAt);
 assert.equal(pcVolume.length,65);
 assert.deepEqual(p.counts(withRealPC.bundle),{reported:388,estimate:0,forecast:0});
 assert.deepEqual(withRealPC.ledger.transactions.slice(0,-1),withReal.ledger.transactions);
 assert.deepEqual(p.rows(withRealPC.bundle).filter(o=>o.indicatorId!=='gdp_pc_real_hkd'),p.rows(withReal.bundle));
 const sourceVersion=o=>withRealPC.bundle.sources.find(s=>s.id===o.sourceRef).version;
 assert.notEqual(sourceVersion(pcVolume[0]),sourceVersion(pcGrowth[0]));
 for(const [i,o] of pcVolume.entries()){
  const year=1961+i,raw=pcVolumeSource.dataSet[i];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Y','CONPGDP','HK$',String(year),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.rawValue,o.value,o.unit,o.currency,o.baseYear,o.priceBasis],
    [year,raw.figure,raw.figure,'港元','HKD',2024,'環比物量（2024 年參照）']);
  assert.equal(o.populationScope,'香港人口（按原表人均口徑）');
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withRealPC.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/CONPGDP/Raw_hkd_d');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 assert.deepEqual([pcVolume[0].value,pcVolume[63].value,pcVolume[64].value],[37449,423509,440261]);
 assert.deepEqual(p.generated(await p.replay(withRealPC.ledger)),p.generated(withRealPC));
 await assert.rejects(()=>p.prepareRelease(withRealPC,perPersonIntent),/already active/);
 const restoreVolume=await p.prepareRelease(withRealPC,{...perPersonIntent,kind:'rollback',target:withReal.activeId,baseSha:'8'.repeat(40)});
 assert.deepEqual(p.generated(await p.replay(restoreVolume.ledger))['data/partitions/published/reported.js'],
   p.generated(withReal)['data/partitions/published/reported.js']);
 assert.deepEqual(restoreVolume.bundle,withReal.bundle);

 const deflatorIntent={...perPersonIntent,target:hk.DEFLATOR_KEY,baseSha:'9'.repeat(40)};
 const withDeflator=await p.prepareRelease(withRealPC,deflatorIntent);
 const deflatorSource=require('../scripts/publication/sources/hk-gdp-deflator-1961-2025.json');
 const indexRows=p.rows(withDeflator.bundle).filter(o=>o.indicatorId==='gdp_deflator');
 assert.equal(deflatorSource.responseSha256,volumeSource.responseSha256);
 assert.equal(deflatorSource.retrievedAt,volumeSource.retrievedAt);
 assert.equal(indexRows.length,65);
 assert.deepEqual(p.counts(withDeflator.bundle),{reported:453,estimate:0,forecast:0});
 assert.deepEqual(withDeflator.ledger.transactions.slice(0,-1),withRealPC.ledger.transactions);
 assert.deepEqual(p.rows(withDeflator.bundle).filter(o=>o.indicatorId!=='gdp_deflator'),p.rows(withRealPC.bundle));
 for(const [i,o] of indexRows.entries()){
  const year=1961+i,raw=deflatorSource.dataSet[i];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Y','DEF','Index (Year 2024=100)',String(year),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.rawValue,o.value,o.unit,o.currency,o.baseYear,o.priceBasis],
    [year,raw.figure,raw.figure,'指數（2024 年＝100）',null,2024,'本地生產總值內含價格']);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withDeflator.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/DEF/Index_2024_100');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 assert.deepEqual([indexRows[0].value,indexRows[63].value,indexRows[64].value],[6.3,100,100.9]);
 assert.deepEqual(p.generated(await p.replay(withDeflator.ledger)),p.generated(withDeflator));
 await assert.rejects(()=>p.prepareRelease(withDeflator,deflatorIntent),/already active/);
 const restoreIndex=await p.prepareRelease(withDeflator,{...deflatorIntent,kind:'rollback',target:withRealPC.activeId,baseSha:'a'.repeat(40)});
 assert.deepEqual((await p.replay(restoreIndex.ledger)).bundle,withRealPC.bundle);

 const yoyIntent={...deflatorIntent,target:hk.DEFLATOR_YOY_KEY,baseSha:'b'.repeat(40)};
 const withYoy=await p.prepareRelease(withDeflator,yoyIntent);
 const yoySource=require('../scripts/publication/sources/hk-gdp-deflator-yoy-1962-2025.json');
 const yoyRows=p.rows(withYoy.bundle).filter(o=>o.indicatorId==='gdp_deflator_yoy');
 assert.equal(yoySource.responseSha256,deflatorSource.responseSha256);
 assert.equal(yoySource.retrievedAt,deflatorSource.retrievedAt);
 assert.equal(yoyRows.length,64);
 assert.deepEqual(p.counts(withYoy.bundle),{reported:517,estimate:0,forecast:0});
 assert.deepEqual(withYoy.ledger.transactions.slice(0,-1),withDeflator.ledger.transactions);
 assert.deepEqual(p.rows(withYoy.bundle).filter(o=>o.indicatorId!=='gdp_deflator_yoy'),p.rows(withDeflator.bundle));
 const versionOf=o=>withYoy.bundle.sources.find(s=>s.id===o.sourceRef).version;
 assert.notEqual(versionOf(yoyRows[0]),versionOf(indexRows[0]));
 for(const [i,o] of yoyRows.entries()){
  const year=1962+i,raw=yoySource.dataSet[i];
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Y','DEF','Year-on-year % change',String(year),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.rawValue,o.value,o.unit,o.currency,o.baseYear,o.priceBasis],
    [year,raw.figure,raw.figure,'%',null,2024,'本地生產總值內含價格・按年變動']);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withYoy.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.equal(cite.locator.seriesCode,'310-31001/DEF/YoY_1dp_%_s');
  assert.equal(cite.sourceRef,o.sourceRef);
 }
 // The published 1962 rate differs from the ratio of the two rounded index levels.
 assert.deepEqual([1962,2003,2024,2025].map(y=>yoyRows[y-1962].value),[2,-6,4.1,0.9]);
 assert.deepEqual(p.generated(await p.replay(withYoy.ledger)),p.generated(withYoy));
 await assert.rejects(()=>p.prepareRelease(withYoy,yoyIntent),/already active/);
 const restoreYoy=await p.prepareRelease(withYoy,{...yoyIntent,kind:'rollback',target:withDeflator.activeId,baseSha:'c'.repeat(40)});
 assert.deepEqual((await p.replay(restoreYoy.ledger)).bundle,withDeflator.bundle);

 const qoqIntent={...yoyIntent,target:hk.QOQ_KEY,baseSha:'d'.repeat(40)};
 const withQuarters=await p.prepareRelease(withYoy,qoqIntent);
 const sa=require('../scripts/publication/sources/hk-real-gdp-qoq-1990q1-2026q3.json');
 const quarters=p.rows(withQuarters.bundle).filter(o=>o.indicatorId==='gdp_sa_qoq');
 assert.equal(sa.responseSha256,deflatorSource.responseSha256);
 assert.equal(sa.retrievedAt,deflatorSource.retrievedAt);
 assert.equal(quarters.length,147);
 assert.deepEqual(p.counts(withQuarters.bundle),{reported:664,estimate:0,forecast:0});
 assert.deepEqual(withQuarters.ledger.transactions.slice(0,-1),withYoy.ledger.transactions);
 assert.deepEqual(p.rows(withQuarters.bundle).filter(o=>o.indicatorId!=='gdp_sa_qoq'),p.rows(withYoy.bundle));
 for(const [i,o] of quarters.entries()){
  const year=1990+Math.floor(i/4),q=i%4,raw=sa.dataSet[i];
  const start=new Date(Date.UTC(year,q*3,1)).toISOString().slice(0,10);
  const end=new Date(Date.UTC(year,q*3+3,0)).toISOString().slice(0,10);
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Q','SA1','Quarter-to-quarter % change',end.slice(0,7).replace('-',''),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.periodStart,o.periodEnd,o.rawValue,o.value,o.unit,o.currency,o.baseYear],
    [year,start,end,raw.figure,raw.figure,'%',null,2024]);
  assert.deepEqual([o.frequency,o.seasonalAdjustment,o.annualized],['季度','adjusted',false]);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withQuarters.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.deepEqual([cite.locator.seriesCode,cite.locator.periodStart,cite.locator.periodEnd,cite.sourceRef],
   ['310-31001/SA1/QoQ_1dp_%_s',start,end,o.sourceRef]);
 }
 assert.deepEqual([quarters[0].value,quarters[120].value,...quarters.slice(-3).map(o=>o.value)],[1.2,-4.8,2.9,-0.7,1.9]);
 assert.deepEqual(p.generated(await p.replay(withQuarters.ledger)),p.generated(withQuarters));
 await assert.rejects(()=>p.prepareRelease(withQuarters,qoqIntent),/already active/);
 const restoreQ=await p.prepareRelease(withQuarters,{...qoqIntent,kind:'rollback',target:withYoy.activeId,baseSha:'e'.repeat(40)});
 assert.deepEqual((await p.replay(restoreQ.ledger)).bundle,withYoy.bundle);

 const nominalQuarterIntent={...qoqIntent,target:hk.QUARTERLY_KEY,baseSha:'f'.repeat(40)};
 const withQuarterlyGDP=await p.prepareRelease(withQuarters,nominalQuarterIntent);
 const quarterlySource=require('../scripts/publication/sources/hk-nominal-gdp-1973q1-2026q3.json');
 const nominalQuarters=p.rows(withQuarterlyGDP.bundle).filter(o=>o.indicatorId==='gdp_nominal_hkd_q');
 assert.equal(quarterlySource.responseSha256,sa.responseSha256);
 assert.equal(quarterlySource.retrievedAt,sa.retrievedAt);
 assert.equal(nominalQuarters.length,215);
 assert.deepEqual(p.counts(withQuarterlyGDP.bundle),{reported:879,estimate:0,forecast:0});
 assert.deepEqual(withQuarterlyGDP.ledger.transactions.slice(0,-1),withQuarters.ledger.transactions);
 assert.deepEqual(p.rows(withQuarterlyGDP.bundle).filter(o=>o.indicatorId!=='gdp_nominal_hkd_q'),p.rows(withQuarters.bundle));
 for(const [i,o] of nominalQuarters.entries()){
  const year=1973+Math.floor(i/4),q=i%4,raw=quarterlySource.dataSet[i];
  const start=new Date(Date.UTC(year,q*3,1)).toISOString().slice(0,10);
  const end=new Date(Date.UTC(year,q*3+3,0)).toISOString().slice(0,10);
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Q','CUR','HK$ million',end.slice(0,7).replace('-',''),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.periodStart,o.periodEnd,o.rawValue,o.value,o.unit,o.currency,o.baseYear],
    [year,start,end,raw.figure,raw.figure,'百萬港元','HKD',null]);
  assert.deepEqual([o.priceBasis,o.frequency,o.seasonalAdjustment,o.annualized],['當時市價','季度','unadjusted',false]);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withQuarterlyGDP.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.deepEqual([cite.locator.seriesCode,cite.locator.periodStart,cite.locator.periodEnd,cite.sourceRef],
   ['310-31001/CUR/Raw_M_hkd_d/Q',start,end,o.sourceRef]);
 }
 assert.deepEqual([nominalQuarters[0].value,...nominalQuarters.slice(-3).map(o=>o.value)],[9697,846523,842505,934335]);
 // Published annual and quarterly amounts are independently rounded to HK$ million.
 const annualGDP=p.rows(withQuarters.bundle).filter(o=>o.indicatorId==='gdp_nominal_hkd'&&o.year>=1973);
 assert.equal(annualGDP.length,53);
 for(const annual of annualGDP){
  const amounts=nominalQuarters.filter(o=>o.year===annual.year);
  assert.equal(amounts.length,4);
  assert.ok(Math.abs(amounts.reduce((sum,o)=>sum+o.value,0)-annual.value)<=2);
 }
 assert.deepEqual(p.generated(await p.replay(withQuarterlyGDP.ledger)),p.generated(withQuarterlyGDP));
 await assert.rejects(()=>p.prepareRelease(withQuarterlyGDP,nominalQuarterIntent),/already active/);
 const restoreNominal=await p.prepareRelease(withQuarterlyGDP,{...nominalQuarterIntent,kind:'rollback',target:withQuarters.activeId,baseSha:'1'.repeat(40)});
 assert.deepEqual((await p.replay(restoreNominal.ledger)).bundle,withQuarters.bundle);

 const realQuarterIntent={...nominalQuarterIntent,target:hk.QUARTERLY_REAL_KEY,baseSha:'2'.repeat(40)};
 const withRealQuarters=await p.prepareRelease(withQuarterlyGDP,realQuarterIntent);
 const realQSource=require('../scripts/publication/sources/hk-real-gdp-1973q1-2026q3.json');
 const realQuarters=p.rows(withRealQuarters.bundle).filter(o=>o.indicatorId==='gdp_real_hkd_q');
 assert.equal(realQSource.responseSha256,quarterlySource.responseSha256);
 assert.equal(realQSource.retrievedAt,quarterlySource.retrievedAt);
 assert.equal(realQuarters.length,215);
 assert.deepEqual(p.counts(withRealQuarters.bundle),{reported:1094,estimate:0,forecast:0});
 assert.deepEqual(withRealQuarters.ledger.transactions.slice(0,-1),withQuarterlyGDP.ledger.transactions);
 assert.deepEqual(p.rows(withRealQuarters.bundle).filter(o=>o.indicatorId!=='gdp_real_hkd_q'),p.rows(withQuarterlyGDP.bundle));
 for(const [i,o] of realQuarters.entries()){
  const year=1973+Math.floor(i/4),q=i%4,raw=realQSource.dataSet[i];
  const start=new Date(Date.UTC(year,q*3,1)).toISOString().slice(0,10);
  const end=new Date(Date.UTC(year,q*3+3,0)).toISOString().slice(0,10);
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Q','CON','HK$ million',end.slice(0,7).replace('-',''),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.periodStart,o.periodEnd,o.rawValue,o.value,o.unit,o.currency,o.baseYear],
    [year,start,end,raw.figure,raw.figure,'百萬港元','HKD',2024]);
  assert.deepEqual([o.priceBasis,o.frequency,o.seasonalAdjustment,o.annualized],['環比物量（2024 年參照）','季度','unadjusted',false]);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withRealQuarters.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.deepEqual([cite.locator.seriesCode,cite.locator.periodStart,cite.locator.periodEnd,cite.sourceRef],
   ['310-31001/CON/Raw_M_hkd_d/Q',start,end,o.sourceRef]);
  assert.equal(cite.limitation.includes('四季合計'),year<1987);
 }
 assert.deepEqual([realQuarters[0].value,...realQuarters.slice(-3).map(o=>o.value)],[83082,854226,823366,876267]);
 // Earlier quarterly sums differ from the official annual series. Never rescale the source.
 const sums=volume.filter(o=>o.year>=1973).map(o=>realQuarters.filter(r=>r.year===o.year).reduce((s,r)=>s+r.value,0)-o.value);
 assert.deepEqual(sums.slice(0,14),[-243,-607,-184,570,15,399,510,383,9,-406,-176,12,-320,24]);
 assert.deepEqual(sums.slice(14),Array(39).fill(0));
 assert.deepEqual(p.generated(await p.replay(withRealQuarters.ledger)),p.generated(withRealQuarters));
 await assert.rejects(()=>p.prepareRelease(withRealQuarters,realQuarterIntent),/already active/);
 const restoreRealQuarter=await p.prepareRelease(withRealQuarters,{...realQuarterIntent,kind:'rollback',target:withQuarterlyGDP.activeId,baseSha:'3'.repeat(40)});
 assert.deepEqual((await p.replay(restoreRealQuarter.ledger)).bundle,withQuarterlyGDP.bundle);

 const quarterGrowthIntent={...realQuarterIntent,target:hk.QUARTERLY_YOY_KEY,baseSha:'4'.repeat(40)};
 const withGrowthQ=await p.prepareRelease(withRealQuarters,quarterGrowthIntent);
 const growthQSource=require('../scripts/publication/sources/hk-real-gdp-yoy-1974q1-2026q3.json');
 const growthQ=p.rows(withGrowthQ.bundle).filter(o=>o.indicatorId==='gdp_growth_q');
 assert.equal(growthQSource.responseSha256,quarterlySource.responseSha256);
 assert.equal(growthQSource.retrievedAt,quarterlySource.retrievedAt);
 assert.equal(growthQ.length,211);
 assert.deepEqual(p.counts(withGrowthQ.bundle),{reported:1305,estimate:0,forecast:0});
 assert.deepEqual(withGrowthQ.ledger.transactions.slice(0,-1),withRealQuarters.ledger.transactions);
 assert.deepEqual(p.rows(withGrowthQ.bundle).filter(o=>o.indicatorId!=='gdp_growth_q'),p.rows(withRealQuarters.bundle));
 for(const [i,o] of growthQ.entries()){
  const year=1974+Math.floor(i/4),q=i%4,raw=growthQSource.dataSet[i];
  const start=new Date(Date.UTC(year,q*3,1)).toISOString().slice(0,10);
  const end=new Date(Date.UTC(year,q*3+3,0)).toISOString().slice(0,10);
  assert.deepEqual([raw.freq,raw.sv,raw.svDesc,raw.period,raw.sd_value],
    ['Q','CON','Year-on-year % change',end.slice(0,7).replace('-',''),year>=2024?'r':'']);
  assert.deepEqual([o.year,o.periodStart,o.periodEnd,o.rawValue,o.value,o.unit,o.currency,o.baseYear],
    [year,start,end,raw.figure,raw.figure,'%',null,2024]);
  assert.deepEqual([o.priceBasis,o.frequency,o.seasonalAdjustment,o.annualized],['環比物量（2024 年參照）・按年變動','季度','unadjusted',false]);
  assert.deepEqual(o.qualityNotes,[raw.sd_value==='r'?'修訂數字（原表標記 r）':'原表未加修訂標記']);
  const cite=withGrowthQ.bundle.citations.find(c=>c.id===o.primaryCitationId);
  assert.equal(cite.target.id,o.id);
  assert.deepEqual([cite.locator.seriesCode,cite.locator.periodStart,cite.locator.periodEnd,cite.sourceRef],
   ['310-31001/CON/YoY_1dp_%_s/Q',start,end,o.sourceRef]);
  // Check the published percentage independently against the same quarter one year earlier.
  assert.equal(raw.figure,Number(((realQuarters[i+4].value/realQuarters[i].value-1)*100).toFixed(1)));
 }
 assert.deepEqual([growthQ[0].value,...growthQ.slice(-3).map(o=>o.value)],[6.2,5.9,4.2,5.2]);
 assert.deepEqual(p.generated(await p.replay(withGrowthQ.ledger)),p.generated(withGrowthQ));
 await assert.rejects(()=>p.prepareRelease(withGrowthQ,quarterGrowthIntent),/already active/);
 const restoreGrowthQ=await p.prepareRelease(withGrowthQ,{...quarterGrowthIntent,kind:'rollback',target:withRealQuarters.activeId,baseSha:'5'.repeat(40)});
 assert.deepEqual((await p.replay(restoreGrowthQ.ledger)).bundle,withRealQuarters.bundle);

 const live=await p.verifyReleaseGate();
 const {PUBLICATION_MAPPINGS}=await import('../data/publication-state.js');
 assert.deepEqual(PUBLICATION_MAPPINGS,p.mappings(live.bundle));
 const {REPORTED_OBSERVATIONS}=await import('../data/partitions/published/reported.js');
 const {EVIDENCE_REGISTRY}=await import('../data/evidence-registry.js');
 assert.deepEqual(REPORTED_OBSERVATIONS,live.bundle.observations.reported);
 for(const key of ['sources','citations','claims'])assert.deepEqual(EVIDENCE_REGISTRY[key],live.bundle[key]);
 const liveRows=p.rows(live.bundle).filter(o=>o.economyId==='HKG'&&o.indicatorId===row.indicatorId).sort((a,b)=>a.year-b.year);
 const {researchRepository}=await import('../data/repository.js');
 const {renderProfileView}=await import('../app/features/profile/index.js');
 const {renderTrendLineSvg}=await import('../app/components/charts.js');
 const gap=renderTrendLineSvg([{
  economy:researchRepository.catalog.getEconomy('HKG'),colorVar:'--chart-1',
  points:[{year:2015,value:1},{year:2016,value:null},{year:2017,value:2}]
 }],researchRepository.catalog.getIndicator(row.indicatorId),{years:[2015,2016,2017],markPandemic:false});
 assert.match(gap,/2015至2017年趨勢折線圖/);
 assert.equal((gap.match(/<circle\b/g)||[]).length,2);
 assert.match(gap,/<path d="M[^"]+ M[^"]+"/);
 assert.doesNotMatch(gap,/<path d="[^"]* L/);
 const {updateState}=await import('../app/core/state.js');
 updateState({activeEconomyId:'HKG',compareDataMode:'reported',profileTrendIndicator:row.indicatorId},'test/formal-pilot');
 const lookup=researchRepository.observations.latest('HKG',row.indicatorId,'reported');
 assert.equal(lookup.value,liveRows.at(-1)?.value??null);
 assert.equal(researchRepository.observations.latest('HKG','gdp_nominal','reported').value,null);
 assert.equal(researchRepository.observations.latest('HKG',row.indicatorId,'estimate').value,null);
 if(liveRows.length){
  const {prepareTeachingGroups}=await import('../data/repositories/teaching.js');
  await prepareTeachingGroups(['profiles','research']);
  const html=renderProfileView();
  const growthChartQ=html.match(/<section[^>]*id="official-gdp-growth-quarterly"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_growth_q')){
   assert.match(growthChartQ,/季度實質 GDP 按年增長率 1974Q1至2026Q3趨勢折線圖/);
   assert.match(growthChartQ,/1974Q1：6\.2%/);
   assert.match(growthChartQ,/2026Q3：5\.2% · 修訂數字/);
   assert.match(growthChartQ,/完整歷史（1974Q1–2026Q3）/);
   assert.match(growthChartQ,/近年（2015Q1–2026Q3）/);
   assert.match(growthChartQ,/與上年同季比較，未經季節性調整或年率化/);
   assert.equal((growthChartQ.match(/<circle\b/g)||[]).length,211);
   assert.equal((growthChartQ.match(/data-gdp-quarter=/g)||[]).length,211);
   assert.doesNotMatch(growthChartQ,/按季變動率|1973Q|2026Q4|當時市價/);
   const {runM12GroundedRetrieval:query}=await import('../data/m12-retrieval.js');
   const facts=q=>query(q,'reported').facts;
   assert.match(facts('香港季度實質 GDP 按年增長率')[0].period,/2026Q3/);
   assert.match(facts('香港 2026Q2 實質 GDP 按年增長率')[0].text,/4\.2 %/);
   assert.match(facts('香港 1974 年第一季 季度實質 GDP 按年增長率')[0].text,/6\.2 %/);
   assert.equal(facts('香港 2025 季度實質 GDP 按年增長率').length,4);
   assert.equal(facts('香港 2025 實質 GDP 按年增長率').length,1);
   assert.equal(facts('香港 1973Q1 季度實質 GDP 按年增長率').length,0);
   assert.equal(query('香港 2026Q2 經季節性調整的季度實質 GDP 按年增長率','reported').status,'clarify');
  }else assert.equal(growthChartQ,undefined);
  const realQ=html.match(/<section[^>]*id="official-gdp-real-quarterly"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_real_hkd_q')){
   assert.match(realQ,/季度實質 GDP（以環比物量計算） 1973Q1至2026Q3趨勢折線圖/);
   assert.match(realQ,/1973Q1：83,082 \(百萬港元\)/);
   assert.match(realQ,/2026Q3：876,267 \(百萬港元\) · 修訂數字/);
   assert.match(realQ,/完整歷史（1973Q1–2026Q3）/);
   assert.match(realQ,/近年（2015Q1–2026Q3）/);
   assert.match(realQ,/未經季節性調整或年率化/);
   assert.match(realQ,/1973–1986 年的四季合計/);
   assert.equal((realQ.match(/<circle\b/g)||[]).length,215);
   assert.equal((realQ.match(/data-gdp-quarter=/g)||[]).length,215);
   assert.doesNotMatch(realQ,/按季變動率|1972Q4|2026Q4|當時市價/);
   const {runM12GroundedRetrieval:query}=await import('../data/m12-retrieval.js');
   const facts=q=>query(q,'reported').facts;
   assert.match(facts('香港季度實質 GDP')[0].period,/2026Q3/);
   assert.match(facts('香港 2026Q2 實質 GDP')[0].text,/823366 百萬港元/);
   assert.match(facts('香港 1973 年第一季 季度實質 GDP')[0].text,/83082 百萬港元/);
   assert.equal(facts('香港 2025 季度實質 GDP').length,4);
   assert.equal(facts('香港 2025 實質 GDP').length,1);
   assert.equal(facts('香港 2026Q4 季度實質 GDP').length,0);
   assert.equal(query('香港 2026Q2 經季節性調整的季度實質 GDP','reported').status,'clarify');
  }else assert.equal(realQ,undefined);
  const nominalQ=html.match(/<section[^>]*id="official-gdp-nominal-quarterly"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_nominal_hkd_q')){
   assert.match(nominalQ,/季度名義 GDP（港元） 1973Q1至2026Q3趨勢折線圖/);
   assert.match(nominalQ,/1973Q1：9,697 \(百萬港元\)/);
   assert.match(nominalQ,/2026Q3：934,335 \(百萬港元\) · 修訂數字/);
   assert.match(nominalQ,/完整歷史（1973Q1–2026Q3）/);
   assert.match(nominalQ,/近年（2015Q1–2026Q3）/);
   assert.match(nominalQ,/未經季節性調整或年率化/);
   assert.equal((nominalQ.match(/<circle\b/g)||[]).length,215);
   assert.equal((nominalQ.match(/data-gdp-quarter=/g)||[]).length,215);
   assert.doesNotMatch(nominalQ,/與上一季比較|1972Q4|2026Q4/);
   const {runM12GroundedRetrieval:query}=await import('../data/m12-retrieval.js');
   const facts=q=>query(q,'reported').facts;
   assert.match(facts('香港季度名義 GDP')[0].period,/2026Q3/);
   assert.match(facts('香港 2026Q2 名義 GDP')[0].text,/842505 百萬港元/);
   assert.match(facts('香港 1973 年第一季 名義 GDP（港元）')[0].text,/9697 百萬港元/);
   assert.equal(facts('香港 2025 季度名義 GDP').length,4);
   assert.equal(facts('香港 2025 名義 GDP（港元）').length,1);
   assert.equal(facts('香港 2026Q4 季度名義 GDP').length,0);
   assert.equal(query('香港 2026Q2 經季節性調整的季度名義 GDP','reported').status,'clarify');
  }else assert.equal(nominalQ,undefined);
  const quarterTrend=html.match(/<section[^>]*id="official-gdp-qoq"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_sa_qoq')){
   assert.match(quarterTrend,/經季節性調整的實質 GDP 按季變動率 1990Q1至2026Q3趨勢折線圖/);
   assert.match(quarterTrend,/1990Q1：1\.2%/);
   assert.match(quarterTrend,/2020Q1：-4\.8%/);
   assert.match(quarterTrend,/2026Q3：1\.9% · 修訂數字/);
   assert.match(quarterTrend,/完整歷史（1990Q1–2026Q3）/);
   assert.match(quarterTrend,/近年（2015Q1–2026Q3）/);
   assert.equal((quarterTrend.match(/<circle\b/g)||[]).length,147);
   assert.equal((quarterTrend.match(/data-gdp-quarter=/g)||[]).length,147);
   assert.doesNotMatch(quarterTrend,/1989Q4|2026Q4/);
   const latestQuarter=researchRepository.observations.latest('HKG','gdp_sa_qoq','reported');
   assert.deepEqual([latestQuarter.periodStart,latestQuarter.periodEnd,latestQuarter.value],['2026-07-01','2026-09-30',1.9]);
   const {runM12GroundedRetrieval:query}=await import('../data/m12-retrieval.js');
   const facts=q=>query(q,'reported').facts;
   assert.match(facts('香港實質 GDP 按季變動率')[0].period,/2026Q3/);
   assert.match(facts('香港 2026Q2 GDP QoQ')[0].text,/-0\.7 %/);
   assert.equal(facts('香港 GDP QoQ 2025').length,4);
   assert.equal(facts('香港 2026 年第四季 實質 GDP 按季變動率').length,0);
   assert.equal(query('香港 2026Q2 GDP growth','reported').status,'clarify');
  }else assert.equal(quarterTrend,undefined);
  const yoyTrend=html.match(/<section[^>]*id="official-gdp-deflator-yoy"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_deflator_yoy')){
   assert.match(yoyTrend,/GDP 平減指數按年變動率 1962至2025年趨勢折線圖/);
   assert.match(yoyTrend,/1962 年：2\.0%/);
   assert.match(yoyTrend,/2003 年：-6\.0%/);
   assert.match(yoyTrend,/2024 年：4\.1% · 修訂數字/);
   assert.match(yoyTrend,/2025 年：0\.9% · 修訂數字/);
   assert.match(yoyTrend,/id="gdp-deflator-yoy-range"/);
   assert.match(yoyTrend,/完整歷史（1962–2025）/);
   assert.match(yoyTrend,/近年（2015–2025）/);
   assert.equal((yoyTrend.match(/<circle\b/g)||[]).length,64);
   assert.equal((yoyTrend.match(/data-gdp-year=/g)||[]).length,64);
   assert.doesNotMatch(yoyTrend,/1961|港元|100\.9%/);
  }else assert.equal(yoyTrend,undefined);
  const priceTrend=html.match(/<section[^>]*id="official-gdp-deflator"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_deflator')){
   assert.match(priceTrend,/指數（2024 年＝100）/);
   assert.match(priceTrend,/1961 年：6\.3/);
   assert.match(priceTrend,/2024 年：100\.0 .*修訂數字/);
   assert.match(priceTrend,/2025 年：100\.9 .*修訂數字/);
   assert.match(priceTrend,/id="gdp-deflator-range"/);
   assert.match(priceTrend,/完整歷史（1961–2025）/);
   assert.match(priceTrend,/近年（2015–2025）/);
   assert.equal((priceTrend.match(/<circle\b/g)||[]).length,65);
   assert.equal((priceTrend.match(/data-gdp-year=/g)||[]).length,65);
   assert.doesNotMatch(priceTrend,/增長率|港元|100\.9%/);
  }else assert.equal(priceTrend,undefined);
  const pcRealTrend=html.match(/<section[^>]*id="official-gdp-per-capita-real"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_pc_real_hkd')){
   assert.match(pcRealTrend,/人均實質 GDP（以 2024 年環比物量計算）/);
   assert.match(pcRealTrend,/1961 年：37,449/);
   assert.match(pcRealTrend,/2025 年：440,261 .*修訂數字/);
   assert.match(pcRealTrend,/id="gdp-per-capita-real-range"/);
   assert.match(pcRealTrend,/完整歷史（1961–2025）/);
   assert.match(pcRealTrend,/近年（2015–2025）/);
   assert.equal((pcRealTrend.match(/<circle\b/g)||[]).length,65);
   assert.equal((pcRealTrend.match(/data-gdp-year=/g)||[]).length,65);
   assert.doesNotMatch(pcRealTrend,/增長率|百萬港元|當時市價/);
  }else assert.equal(pcRealTrend,undefined);
  const realTrend=html.match(/<section[^>]*id="official-gdp-real"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_real_hkd')){
   assert.match(realTrend,/以 2024 年環比物量計算/);
   assert.match(realTrend,/1961 年：118,642/);
   assert.match(realTrend,/2025 年：3,301,474.*修訂數字/);
   assert.match(realTrend,/id="gdp-real-range"/);
   assert.match(realTrend,/完整歷史（1961–2025）/);
   assert.match(realTrend,/近年（2015–2025）/);
   assert.equal((realTrend.match(/<circle\b/g)||[]).length,65);
   assert.equal((realTrend.match(/data-gdp-year=/g)||[]).length,65);
   assert.doesNotMatch(realTrend,/增長率|人均|當時市價/);
  }else assert.equal(realTrend,undefined);
  const pcTrend=html.match(/<section[^>]*id="official-gdp-per-capita-growth"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_pc_growth')){
   assert.match(pcTrend,/人均實質 GDP 按年增長率 1962至2025年趨勢折線圖/);
   assert.match(pcTrend,/1962 年：9\.6%/);
   assert.match(pcTrend,/2020 年：-6\.2%/);
   assert.match(pcTrend,/2025 年：4\.0% · 修訂數字/);
   assert.match(pcTrend,/id="gdp-per-capita-growth-range"/);
   assert.match(pcTrend,/近年（2015–2025）/);
   assert.equal((pcTrend.match(/<circle\b/g)||[]).length,64);
   assert.equal((pcTrend.match(/data-gdp-year=/g)||[]).length,64);
   assert.doesNotMatch(pcTrend,/1961|港元|購買力平價/);
  }else assert.equal(pcTrend,undefined);
  const perCapita=html.match(/<section[^>]*id="official-gdp-per-capita"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_pc_nominal_hkd')){
   assert.match(perCapita,/人均名義 GDP（港元） 1961至2025年趨勢折線圖/);
   assert.match(perCapita,/1961 年：2,353 \(港元\)/);
   assert.match(perCapita,/2025 年：444,044 \(港元\) · 修訂數字/);
   assert.match(perCapita,/id="gdp-per-capita-range"/);
   assert.match(perCapita,/近年（2015–2025）/);
   assert.equal((perCapita.match(/<circle\b/g)||[]).length,65);
   assert.equal((perCapita.match(/data-gdp-year=/g)||[]).length,65);
   assert.doesNotMatch(perCapita,/百萬港元|購買力平價/);
  }else assert.equal(perCapita,undefined);
  const growthSection=html.match(/<section[^>]*id="official-gdp-growth"[\s\S]*?<\/section>/)?.[0];
  if(p.rows(live.bundle).some(o=>o.indicatorId==='gdp_growth')){
   assert.match(growthSection,/1962至2025年趨勢折線圖/);
   assert.equal((growthSection.match(/<circle\b/g)||[]).length,64);
   assert.equal((growthSection.match(/data-gdp-year=/g)||[]).length,64);
   assert.match(growthSection,/2020 年：-6\.5%/);
   assert.match(growthSection,/2025 年：3\.6% · 修訂數字/);
   assert.match(growthSection,/近年（2015–2025）/);
  }else assert.equal(growthSection,undefined);
  assert.ok(html.includes(lookup.value.toLocaleString('en-US')));
  assert.ok(html.includes(lookup.periodStart));
  if(liveRows.length>1){
   const trend=html.match(/<section[^>]*id="official-gdp-trend"[\s\S]*?<\/section>/)?.[0];
   assert.ok(trend);
   if(liveRows[0].year===1961){
    assert.match(trend,/1961至2025年趨勢折線圖/);
    assert.match(trend,/id="gdp-nominal-range"/);
    assert.match(trend,/近年（2015–2025）/);
    assert.match(trend,/1961 年：7,455/);
    assert.equal(liveRows.length,65);
   }else assert.match(trend,/2015至2025年趨勢折線圖/);
   assert.equal((trend.match(/<circle\b/g)||[]).length,liveRows.length);
   assert.deepEqual([...trend.matchAll(/data-gdp-year="(\d{4})"/g)].map(m=>Number(m[1])),liveRows.map(o=>o.year));
   assert.match(trend,/原表未加修訂標記/);
   assert.match(trend,/修訂數字（原表標記 r）/);
   assert.match(trend,/2,675,793/);
   assert.match(trend,/3,329,843/);
  }
  assert.match(html,/百萬港元/);
  assert.match(html,/修訂數字/);
  assert.match(html,/香港特別行政區政府擁有知識產權/);
  assert.match(html,/censtatd\.gov\.hk/);
  updateState({activeEconomyId:'USA'},'test/formal-series');
  assert.doesNotMatch(renderProfileView(),/id="official-gdp-(trend|real|growth|per-capita|per-capita-real|per-capita-growth|deflator|deflator-yoy|qoq|nominal-quarterly|real-quarterly|growth-quarterly)"/);
  updateState({activeEconomyId:'HKG',compareDataMode:'estimate'},'test/formal-series');
  assert.doesNotMatch(renderProfileView(),/id="official-gdp-(trend|real|growth|per-capita|per-capita-real|per-capita-growth|deflator|deflator-yoy|qoq|nominal-quarterly|real-quarterly|growth-quarterly)"/);
 }
 console.log('Formal research: exact C&SD rows and revision markers, deterministic replay, tamper rejection, rollback and profile trend verified.');
})().catch(e=>{console.error(e);process.exitCode=1});

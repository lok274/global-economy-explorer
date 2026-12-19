// Test-only synthetic fixture, never written to a repository, approval packet or ledger.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {runSiteTest}=require('./esm-harness');
(async()=>{
 const protectedFiles=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(m=>'data/partitions/published/'+m+'.js')];
 const before=protectedFiles.map(p=>fs.readFileSync(p));
 const n=await runSiteTest(`
 let n=0;const ok=(x,l)=>{if(!x)throw Error(l);n++};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const original=getEvidencePublication(),empty={valid:true,issues:[],sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}};
 const ind=INDICATORS.gdp_nominal,code='SYN_RESEARCH_ACTIVATION',series='TEST_NOMINAL';
 const mapping={sourceId:code,seriesCode:series,methodologyId:'synthetic_method',scopeKey:'synthetic_scope'};
 const old=ind.comparisonSeries;
 const ctx=evidenceContext(),sourceMeta={org:'Synthetic publisher only'},context={...ctx,catalog:{...ctx.catalog,[code]:sourceMeta},indicators:{...ctx.indicators,gdp_nominal:{...ind,comparisonSeries:[mapping]}}};
 const editorial=id=>({schemaVersion:EVIDENCE_CONTRACT_VERSION,id,publicationStatus:'published',supersedesId:null,editor:'Synthetic editor',editedAt:'2026-12-14',review:{reviewer:'Synthetic reviewer',reviewedAt:'2026-12-15',evidenceNote:'Test fixture only'},publishedAt:'2026-12-16'});
 const source={...editorial('SRC.SYN.ACTIVATION'),catalogId:code,publisher:'Synthetic publisher only',title:'Synthetic GDP fixture',kind:'dataset',url:'https://example.org/test-source',version:'synthetic-v1',releaseDate:'2026-12-13',releaseDateReason:null,retrievedAt:'2026-12-14',scope:'Synthetic only',language:'en',seriesCodes:[series],rights:{status:'permitted',termsUrl:'https://example.org/terms',note:'Synthetic only'}};
 const obs=(key,economyId,value,status='reported',year=2024)=>{
   const fiscal=economyId==='IND',periodStart=year+(fiscal?'-04-01':'-01-01'),periodEnd=fiscal?(year+1)+'-03-31':year+'-12-31';
   return {...editorial('OBS.SYN.'+key),economyId,indicatorId:ind.id,definitionId:ind.id,status,year,periodStart,periodEnd,periodBasis:fiscal?'fiscal':'calendar',periodNote:'Synthetic test period',frequency:ind.frequency,unit:ind.unit,scale:ind.scale||ind.unit,priceBasis:ind.priceBasis,
    currency:'USD',baseYear:null,seasonalAdjustment:'not_applicable',annualized:null,scopeKey:mapping.scopeKey,geographyScope:'Synthetic <scope>',populationScope:'Synthetic population',sectorScope:'Synthetic sector',methodologyId:mapping.methodologyId,membershipSetId:economyId==='EUU'?'EU27_2020':null,
    rawValue:value,rawUnit:ind.unit,rawScale:ind.scale||ind.unit,value,transformation:{kind:'identity',factor:1,note:'Synthetic identity'},missingReason:value===null?'Synthetic source null':null,qualityNotes:['Synthetic only'],uncertainty:null,
    sourceRef:source.id,seriesCode:series,citationIds:['CIT.SYN.'+key],primaryCitationId:'CIT.SYN.'+key};
 };
 const citation=o=>({...editorial(o.primaryCitationId),sourceRef:source.id,target:{kind:'observation',id:o.id},role:'supports',locator:{kind:'record',reference:'Synthetic reference <locator>',url:'https://example.org/test-cell',seriesCode:series,economyId:o.economyId,sourceEconomyCode:o.economyId,periodStart:o.periodStart,periodEnd:o.periodEnd},evidenceNote:'Test only',limitation:'Synthetic <limitation>'});
 const a=obs('HKG','HKG',123),b=obs('SGP','SGP',0),f=obs('IND','IND',45),eu=obs('EUU','EUU',88),de=obs('DEU','DEU',9),nul=obs('JPN','JPN',null),estimate=obs('EST','USA',78,'estimate'),forecast=obs('FC','BRA',56,'forecast'),oldYear=obs('OLDER','CHN',99,'reported',2023);
 const records=[a,b,f,eu,de,nul,estimate,forecast,oldYear];
 const bundle={schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[source],citations:records.map(citation),claims:[],observations:{reported:[a,b,f,eu,de,nul,oldYear],estimate:[estimate],forecast:[forecast]}};
 const compiled=compileEvidenceBundle(bundle,context);ok(compiled.valid,JSON.stringify(compiled.issues));
 SOURCES[code]=sourceMeta;ind.comparisonSeries=[mapping];testCatalogRefresh();
 const set=(p)=>{testEvidenceCache.value=p};
 const model=(mode='reported')=>gdpResearchAvailability(mode);
 try{
   set(empty);
   ok(model().counts.available===0&&model().counts.unavailable===13,'genesis: 13 unavailable');
   ok(model().total===13&&model().rows.length===13,'fixed denominator');
   ok(gdpResearchQuestions('reported').length===0,'no unsupported prompts');
   ok(gdpResearchAvailability('illustrative')===null&&renderResearchActivation('illustrative')==='','teaching isolation');
   ok(updateState({compareDataMode:'reported',activeEconomyId:'HKG',compareIds:['HKG','SGP'],compareIndicator:'gdp_nominal',compareYearMode:'manual',compareManualYear:2024,m12Query:'香港 2024 名義 GDP',m12SubMode:'qa',labSubTab:'assistant',learnSubTab:'sources'},'test/setup'),'formal state');
   ok(renderExploreView().includes('data-gdp-available="0"'),'M01 genesis');
   ok(renderProfileView().includes('data-gdp-profile="unavailable"'),'M02 genesis');
   ok(renderDataComparison().includes('data-research-comparison="empty"'),'M03 genesis');
   ok(renderLearnView().includes('data-gdp-available="0"')&&renderLearnView().includes('data-gdp-economy="HKG"'),'M06 genesis');
   ok(renderM12Assistant().includes('此模式暫無可建議')&&runM12GroundedRetrieval('香港 2024 名義 GDP','reported').facts.length===0,'M12 genesis');
   set(compiled);
   let m=model();ok(m.counts.available===5&&m.counts['source-null']===1&&m.counts.unavailable===7,'partial availability 5/13 not 13');
   ok(m.rows.find(r=>r.id==='SGP').record.value===0,'zero not missing');
   ok(m.rows.find(r=>r.id==='CHN').status==='unavailable'&&m.rows.find(r=>r.id==='USA').status==='unavailable','no year or estimate fallback');
   ok(model('estimate').counts.available===1&&model('forecast').counts.available===1,'each formal mode independent');
   ok(model('estimate').rows.find(r=>r.id==='USA').record.observationId===estimate.id,'estimate exact');
   ok(model('forecast').rows.find(r=>r.id==='BRA').record.observationId===forecast.id,'forecast exact');
   ok(renderExploreView().includes('data-gdp-available="5"'),'M01 partial');
   let html=renderProfileView();ok(html.includes('data-gdp-profile="available"')&&html.includes('data-gdp-value="123"')&&html.includes('CIT.SYN.HKG')&&html.includes('https://example.org/test-cell'),'M02 exact source and value');
   ok(html.includes('&lt;limitation&gt;')&&!html.includes('<limitation>'),'escaped evidence');
   ok(updateState({activeEconomyId:'IND'},'test'),'India select');ok(renderProfileView().includes('2024-04-01 至 2025-03-31')&&renderProfileView().includes('財政年'),'fiscal period');
   ok(updateState({activeEconomyId:'EUU'},'test'),'EU select');ok(renderProfileView().includes('區域聚合，不可與成員直接加總'),'EU warning');
   ok(updateState({activeEconomyId:'JPN'},'test'),'null select');ok(renderProfileView().includes('data-gdp-value="null"')&&renderProfileView().includes('Synthetic source null'),'explicit null with evidence');
   ok(updateState({activeEconomyId:'CHN'},'test'),'other year');ok(renderProfileView().includes('data-gdp-profile="unavailable"'),'exact cohort does not borrow latest date');
   ok(updateState({compareIds:['HKG','USA']},'test'),'partial pair');ok(renderDataComparison().includes('data-research-comparison="partial"')&&!getCurrentComparison().rankingAllowed,'M03 partial no rank');
   ok(updateState({compareIds:['HKG','IND']},'test'),'fiscal pair');ok(renderDataComparison().includes('data-research-comparison="context"')&&!getCurrentComparison().comparisonAllowed,'M03 fiscal no compare');
   ok(updateState({compareIds:['EUU','DEU']},'test'),'aggregate pair');ok(!getCurrentComparison().rankingAllowed&&!getCurrentComparison().aggregationAllowed,'M03 overlap');
   ok(updateState({compareIds:['HKG','SGP']},'test'),'aligned pair');ok(getCurrentComparison().comparisonAllowed,'M03 legitimate pair remains possible');
   html=renderLearnView();ok(html.includes('data-gdp-economy="JPN" data-gdp-status="source-null"')&&html.includes('data-gdp-economy="USA" data-gdp-status="unavailable"'),'M06 explicit distinct statuses');
   const suggestions=gdpResearchQuestions('reported');ok(suggestions.length===5&&suggestions.every(q=>runM12GroundedRetrieval(q.query,'reported').facts.length===1),'M12 queries resolve real specific citation');
   html=renderM12Assistant();ok(html.includes('現有發布記錄研究問題')&&html.includes('香港 2024 年名義 GDP'),'M12 suggestions');
   ok(runM12GroundedRetrieval('香港 2024 名義 GDP','reported').facts[0].id===a.id,'M12 exact source');
   // Another valid record in the same year with a different reference period: no arbitrary choice.
   const double=clone(bundle),second=obs('SECOND','HKG',321);second.periodStart='2024-02-01';second.periodEnd='2025-01-31';double.observations.reported.push(second);double.citations.push(citation(second));
   const multiple=compileEvidenceBundle(double,context);ok(multiple.valid,JSON.stringify(multiple.issues));set(multiple);
   ok(model().rows.find(r=>r.id==='HKG').status==='multiple'&&model().rows.find(r=>r.id==='HKG').record===null&&!gdpResearchQuestions('reported').some(x=>x.economyId==='HKG'),'no arbitrary selection');
   // Corrupt in-memory projection deliberately to verify fail-closed citation handling.
   set({...compiled,citations:compiled.citations.filter(c=>c.id!==a.primaryCitationId)});
   ok(model().rows.find(r=>r.id==='HKG').status==='blocked'&&!gdpResearchQuestions('reported').some(q=>q.economyId==='HKG'),'missing citation withheld');
   set({...compiled,valid:false});ok(model().counts.blocked===13&&!gdpResearchQuestions('reported').length&&renderResearchActivation('reported').includes('驗證失敗'),'invalid publication blocked');
   // Full coverage scenario generated only in memory: 13 unique published observations.
   const full=clone(bundle);full.observations={reported:GDP_RESEARCH_SCOPE.economyIds.map((id,i)=>obs('FULL'+i,id,i+1)),estimate:[],forecast:[]};full.citations=full.observations.reported.map(citation);
   const fullCompiled=compileEvidenceBundle(full,context);ok(fullCompiled.valid,JSON.stringify(fullCompiled.issues));set(fullCompiled);
   ok(model().counts.available===13&&renderResearchActivation('reported').includes('data-gdp-available="13"'),'full coverage 13/13');
   set(empty);
   ok(model().counts.available===0&&renderExploreView().includes('data-gdp-available="0"')&&!gdpResearchQuestions('reported').length,'rollback clears availability and prompts');
 }finally{set(original);if(old===undefined)delete ind.comparisonSeries;else ind.comparisonSeries=old;delete SOURCES[code];testCatalogRefresh();}
 return n;
 `);
 for(let i=0;i<protectedFiles.length;i++)assert.deepEqual(fs.readFileSync(protectedFiles[i]),before[i]);
 console.log('Stage 54 research activation experience: '+n+' checks passed; synthetic in-memory only; formal files byte-identical.');
})().catch(e=>{console.error(e);process.exitCode=1});

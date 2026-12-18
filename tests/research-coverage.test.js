const {runSiteTest}=require('./esm-harness');
(async()=>{
// Run from any working directory: node tests/research-coverage.test.js
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
// Only compile the local published code and invoke pure data/rendering functions; no DOM writes/network.
const checks=await runSiteTest(`\n
const assert=(test,message)=>{if(!test)throw new Error(message);};
const model=getResearchCoverage();
assert(model.catalog.length===100,'100 stable angles');
assert(new Set(model.catalog.map(a=>a.id)).size===100,'unique angle IDs');
assert(new Set(model.catalog.map(a=>a.group)).size===25,'25 groups');
assert(model.catalog.filter(a=>a.discipline==='economic').length===40,'40 economic angles');
assert(model.catalog.every(a=>CONTENT_MODULES.some(m=>m.id===a.moduleId)),'valid primary module');
assert(model.catalog.find(a=>a.id==='X47').moduleId==='D09','X47 single primary mapping');
assert(model.cells.length===100*ECONOMIES.length&&model.byKey.size===model.cells.length,'unique Cartesian matrix');
assert(model.cells.every(c=>COVERAGE_STATUS[c.status]&&[...c.citationIds,...c.candidateSourceIds].every(id=>SOURCES[id])),'valid status and source IDs');
assert(model.cells.filter(c=>c.status==='reviewed').every(c=>c.latestReviewedAt&&c.reviewer&&c.citationIds.length&&c.sourceVersion),'completed check requires evidence');
assert(model.cells.filter(c=>c.status==='not_applicable').every(c=>c.missingReason&&c.reviewer&&c.latestReviewedAt),'N/A requires explicit decision');
assert(coverageCounts([{status:'reviewed'},{status:'not_applicable'}]).reviewRate===100,'N/A excluded from applicable denominator');
assert(coverageCounts([{status:'not_applicable'}]).reviewRate===null,'no applicable cells is not zero-percent coverage');
assert(filterResearchCoverage({economy:'IDN'}).matchingCells.length===100,'economy filter');
assert(filterResearchCoverage({group:'M'}).rows.length===4,'group filter');
assert(filterResearchCoverage({query:'X09'}).rows.length===1,'ID search');
assert(filterResearchCoverage({module:'D09',query:'X47'}).rows.length===1,'cross-link not duplicated');
assert(filterResearchCoverage({module:'D08',query:'X47'}).rows.length===0,'primary-module filter');
assert(filterResearchCoverage({query:'zzzzzz'}).rows.length===0,'empty state');
assert(model.byKey.get('X09:IDN').citationIds.includes('B01'),'prior Indonesian constitution reference');
assert(model.byKey.get('A03:EUU').status!=='not_applicable','regional income research itself applies');
const sample=model.byKey.get('D13:IDN').contentRefs.find(c=>c.indicatorId==='gdp_growth');
assert(sample.availableYears.length>0&&sample.dataStatus==='illustrative','prototype series explicitly illustrative');
if(!updateState({learnSubTab:'coverage'},'test/setup'))throw Error('invalid test state: learnSubTab');
if(!updateState({coveragePageSize:20},'test/setup'))throw Error('invalid test state: coveragePageSize');assert((renderLearnView().match(/data-coverage-cell=/g)||[]).length===20*ECONOMIES.length,'page size');
if(!updateState({coveragePageSize:100},'test/setup'))throw Error('invalid test state: coveragePageSize');assert((renderLearnView().match(/data-coverage-cell=/g)||[]).length===model.cells.length,'render entire matrix');
if(!updateState({coverageFilters:{economy:'IDN',query:'X09'}},'test/setup'))throw Error('invalid test state: coverageFilters');assert((renderLearnView().match(/data-coverage-cell=/g)||[]).length===1,'single filtered cell');
const csv=researchCoverageCSV(model.cells);assert(csv.split('\\r\\n').length===model.cells.length+1,'one CSV row per pair');
if(!updateState({activeEconomyId:'IDN'},'test/setup'))throw Error('invalid test state: activeEconomyId');if(!updateState({activeModuleId:'D01'},'test/setup'))throw Error('invalid test state: activeModuleId');assert(renderProfileView().includes('data-action="[[&quot;openEconomyCoverage&quot;,&quot;IDN&quot;]]"'),'profile entry');
return {angles:model.catalog.length,economies:ECONOMIES.length,cells:model.cells.length,counts:coverageCounts(model.cells)};
`,[],[]);
process.stdout.write('Coverage tests passed. '+JSON.stringify(checks,null,2)+'\n');

})().catch(error=>{console.error(error);process.exitCode=1;});

// node tests/comparison-engine.test.js
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const version=read('data/comparison-engine.js').match(/COMPARISON_ENGINE_VERSION='([^']+)'/)[1];
if(!html.includes('./data/comparison-engine.js?v='+version+'"'))throw Error('Comparison-engine browser cache version must match engine version');
if(/rankingAllowed:\s*true|state\.compareIds\.includes\('EUU'\)\s*&&\s*state\.compareIds\.includes\('DEU'\)/.test(html))throw Error('Legacy unsafe comparison gate remains');
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].at(-1)[1].split('// Static shell bindings')[0];
const code=["data/csv-export.js","data/research-angles.js","data/research-coverage.js","coverage-matrix.js","data/acceptance-release.js","data/acceptance-reviews.js","data/comparison-engine.js","data/research-progress.js","data/catalog.js","data/illustrative-profiles.js","data/illustrative-research.js","data/official-observations.js","data/evidence-registry.js","data/evidence-contracts.js","data/evidence-ui.js","data/observation-repository.js","data/m12-retrieval.js"].map(read).join('\n')+'\n'+inline;
const output=new Function(code+`
const ok=(condition,message)=>{if(!condition)throw Error(message);};
const production=getEvidencePublication();
ok(production.valid,'production canonical registry validation');
// Run empty-store regression with explicit fixture, even after true observations are ingested.
cachedEvidencePublication=compileEvidenceBundle({schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}},evidenceContext());
const formal=alignComparisonSeries(['HKG','SGP'],'gdp_growth','common',2024);
ok(formal.dataMode==='reported'&&formal.rows.length===2&&formal.rows.every(r=>r.value===null&&r.status==='missing'),'legacy snapshots not formal');
ok(!formal.comparisonAllowed&&!formal.rankingAllowed&&formal.exportKind==='diagnostic'&&!formal.trendAllowed,'formal missing safe');
const demo=alignComparisonSeries(['HKG','SGP'],'gdp_growth','common',2024,'illustrative');
ok(demo.yearUsed===2024&&demo.rows.length===2&&demo.rows.every(r=>r.status==='illustrative'&&r.sourceId===null&&r.targetSourceId),'demo separate actual vs target source');
ok(!demo.rankingAllowed&&demo.comparisonAllowed&&demo.exportKind==='illustrative','demo no rankings');
const missing=alignComparisonSeries(['HKG','SGP'],'services_share','manual',2024,'illustrative');
ok(missing.rows[0].value===null&&missing.rows[0].missingReason&&missing.rows[0].year===2024&&!missing.rankingAllowed,'manual missing, no substitute');
const india=alignComparisonSeries(['IND','HKG'],'gdp_growth','common',2024,'illustrative');
ok(!india.comparisonAllowed&&india.status==='context_only'&&india.warnings.some(w=>w.includes('財政年度')),'fiscal year guard');
ok(!india.trendAllowed,'fiscal mismatch prevents shared trend');
const eu=alignComparisonSeries(['EUU','DEU'],'gdp_growth','common',2024,'illustrative');
ok(eu.overlaps.some(o=>o.memberIds.includes('DEU'))&&!eu.aggregationAllowed&&!eu.rankingAllowed,'EU overlap');
const latest=alignComparisonSeries(['HKG','SGP'],'gini','latest',2024,'illustrative');
ok(!latest.rankingAllowed&&!latest.comparisonAllowed&&!latest.trendAllowed&&latest.rows.every(r=>r.year===null||r.value!==null),'latest context only');
ok(alignComparisonSeries(['HKG'],'gdp_growth','common',2024,'illustrative').status==='blocked','one economy refused');
ok(!alignComparisonSeries(['HKG','HKG'],'gdp_growth','common',2024,'illustrative').rows.length,'duplicates refused');
ok(!alignComparisonSeries(['HKG','ZZZ'],'gdp_growth','common',2024,'illustrative').rows.length,'unknown id refused');
ok(!alignComparisonSeries(['HKG','SGP','DEU','USA','IND'],'gdp_growth','common',2024,'illustrative').rows.length,'maximum enforced');
const gap=alignComparisonSeries(['HKG','SGP'],'gdp_growth','manual',1901,'illustrative');
ok(gap.status==='no_data'&&gap.yearUsed===1901&&gap.rows.length===2&&gap.rows.every(r=>r.year===1901&&r.value===null&&r.missingReason),'valid year outside snapshot remains missing');
for(const invalid of [null,0,10000,2024.5,'2024',NaN,Infinity])ok(!alignComparisonSeries(['HKG','SGP'],'gdp_growth','manual',invalid,'illustrative').rows.length,'invalid year rejected: '+String(invalid));
ok(!alignComparisonSeries(['HKG','SGP'],'bad','common',2024,'illustrative').rows.length,'unknown indicator rejected');
// All following observations are TEST-ONLY synthetic fixtures, not sourced data or published statistics.
const ind={id:'test',name:'Synthetic test',unit:'%',scale:'%',priceBasis:'constant-price',frequency:'annual',allowNegative:true,sourceId:'SYN1',seriesCode:'T1',sourcePriority:['SYN1','SYN2'],comparisonSeries:[
  {sourceId:'SYN1',seriesCode:'T1',methodologyId:'m',scopeKey:'residents'},
  {sourceId:'SYN2',seriesCode:'T2',methodologyId:'m',scopeKey:'residents'},
  {sourceId:'SYN1',seriesCode:'T1',methodologyId:'m',scopeKey:'workers'}]};
const sources={SYN1:{org:'Synthetic fixture 1'},SYN2:{org:'Synthetic fixture 2'}};
function rec(id,year,value,overrides={}){return {economyId:id,indicatorId:'test',definitionId:'test',year,value,status:'reported',periodStart:year+'-01-01',periodEnd:year+'-12-31',unit:'%',scale:'%',priceBasis:'constant-price',frequency:'annual',scopeKey:'residents',geographyScope:'test territory',methodologyId:'m',sourceId:'SYN1',sourceUrl:'https://example.invalid/test',seriesCode:'T1',sourceVersion:'v1',releaseDate:'2025-03-01',observationId:'OBS.TEST.'+id+'.'+year,sourceRef:'SRC.SYN1',sourceOrg:'Synthetic fixture',primaryCitationId:'CIT.TEST.'+id+'.'+year,citationIds:['CIT.TEST.'+id+'.'+year],citationLocator:'Synthetic test cell',sourceEconomyCode:'TEST-'+id,sourceRightsStatus:'permitted',sourceRightsTermsUrl:'https://example.invalid/terms',contractVersion:'1.0.0',retrievedAt:'2025-03-02',publicationStatus:'published',publishedAt:'2025-03-03',review:{reviewedAt:'2025-03-03'},...overrides};}
function econ(id,records,legacy={},type='economy'){return {id,name:id,entityType:type,observations:{test:legacy},comparisonObservations:{test:records}};}
function run(es,mode='common',year=2024,dataMode='reported',ids=es.map(e=>e.id),indicator=ind){return compareEconomySeries({economyIds:ids,indicatorId:'test',mode,manualYear:year,dataMode,economies:es,indicators:{test:indicator},sources,years:[2022,2023,2024]});}
let es=[econ('A',[rec('A',2023,2),rec('A',2024,0)]),econ('B',[rec('B',2023,4),rec('B',2024,-2)])];
let result=run(es);
ok(result.hasCommonYear&&result.yearUsed===2024&&result.rows[0].value===0&&result.rows[1].value===-2,'numeric zero and negative valid');
ok(result.rankingAllowed&&result.rankings[0].economyId==='A'&&!result.aggregationAllowed,'sample rank not sum');
ok(result.exportKind==='reported_comparison'&&result.rows.every(r=>r.sourceId==='SYN1'&&r.sourceVersion==='v1'),'formal export provenance');
let csv=comparisonCsv(result,sources);
ok(csv.includes('"0"')&&csv.includes('"-2"')&&csv.includes('"2024-01-01"')&&csv.includes('Source_Version'),'CSV uses normalized result');
ok(run([econ('A',[rec('A',2024,5)]),econ('B',[rec('B',2024,5)])]).rankings[1].rank===1,'tied ranks');
ok(run([econ('A',[rec('A',2023,1),rec('A',2024,2)]),econ('B',[rec('B',2023,3),rec('B',2024,4,{periodStart:'2024-04-01',periodEnd:'2025-03-31'})])]).yearUsed===2023,'same label differing period search falls back shared compatible period');
const fy=[econ('A',[rec('A',2024,1)]),econ('B',[rec('B',2024,2,{periodStart:'2024-04-01',periodEnd:'2025-03-31'})])];
ok(run(fy).rows.every(r=>r.value===null)&&!run(fy).comparisonAllowed,'no shared period means no common values');
ok(!run(fy,'manual').comparisonAllowed&&run(fy,'manual').rows.every(r=>r.value!==null),'manual mismatch context only');
for(const override of [{unit:'EUR'},{priceBasis:'current-price'},{frequency:'quarterly'},{scale:'0–1'},{definitionId:'other'},{scopeKey:'workers'},{sourceVersion:'v2'},{sourceId:'SYN2',seriesCode:'T2'},{methodologyId:'unknown'},{sourceUrl:''},{periodStart:'2024-02-30'},{releaseDate:'invalid'},{seriesCode:'unregistered'}]){
  const a=run([econ('A',[rec('A',2024,1)]),econ('B',[rec('B',2024,2,override)])]);
  ok(!a.comparisonAllowed&&!a.rankingAllowed&&a.rows.every(r=>r.value===null),'gate rejects '+JSON.stringify(override));
}
for(const value of [null,undefined,NaN,Infinity,'10']){
  const a=run([econ('A',[rec('A',2024,1)]),econ('B',[rec('B',2024,value)])],'manual');
  ok(a.rows[1].value===null&&a.rows[1].missingReason&&!a.rankingAllowed,'invalid observation normalized '+String(value));
}
const mix=[econ('A',[rec('A',2024,1,{status:'estimate'})]),econ('B',[rec('B',2024,2,{status:'reported'})])];
ok(run(mix).rows.every(r=>r.value===null),'no status blending');
ok(run(mix,'manual',2024,'estimate').rows[1].value===null,'estimate strict status');
const est=run([econ('A',[rec('A',2024,1,{status:'estimate'})]),econ('B',[rec('B',2024,2,{status:'estimate'})])],'common',2024,'estimate');
ok(est.comparisonAllowed&&!est.rankingAllowed&&est.exportKind==='estimate_diagnostic','estimate explicit no official rank');
const fc=run([econ('A',[rec('A',2024,1,{status:'forecast'})]),econ('B',[rec('B',2024,2,{status:'forecast'})])],'common',2024,'forecast');
ok(fc.comparisonAllowed&&!fc.rankingAllowed&&fc.exportKind==='forecast_diagnostic','forecast explicit no official rank');
const alternatives=[econ('A',[rec('A',2024,1),rec('A',2024,7,{sourceId:'SYN2',seriesCode:'T2'})]),econ('B',[rec('B',2024,8,{sourceId:'SYN2',seriesCode:'T2'})])];
ok(run(alternatives).rows.every(r=>r.sourceId==='SYN2'),'shared source fallback only when compatible');
const priority=[econ('A',[rec('A',2024,1),rec('A',2024,7,{sourceId:'SYN2',seriesCode:'T2'})]),econ('B',[rec('B',2024,2),rec('B',2024,8,{sourceId:'SYN2',seriesCode:'T2'})])];
ok(run(priority).rows.every(r=>r.sourceId==='SYN1'),'source preference among same-period compatible groups');
const conflict=[econ('A',[rec('A',2024,1),rec('A',2024,2)]),econ('B',[rec('B',2024,3)])];
ok(run(conflict).rows.every(r=>r.value===null)&&run(conflict).warnings.some(w=>w.includes('衝突')),'conflicting duplicate records excluded');
const agg=[econ('EUU',[rec('EUU',2024,99,{membershipSetId:'EU27_2020'})],{},'regional_aggregate'),econ('FRA',[rec('FRA',2024,20)])];
ok(run(agg).overlaps[0].memberIds.includes('FRA')&&!run(agg).rankingAllowed&&!run(agg).aggregationAllowed,'generic membership beyond DEU');
ok(run([econ('EUU',[rec('EUU',2024,99)],{},'regional_aggregate'),econ('FRA',[rec('FRA',2024,20)])]).rows.every(r=>r.value===null),'aggregate without composition rejected');
const legacy=[econ('A',[],{2024:undefined,2023:0}),econ('B',[],{2024:NaN,2023:-2})];
ok(run(legacy,'common',2024,'illustrative').yearUsed===2023,'undefined and NaN not counted as common');
ok(run(legacy,'manual',2024,'illustrative').rows.every(r=>r.value===null),'invalid legacy cells normalized');
const legacyNoShared=[econ('A',[],{2023:1}),econ('B',[],{2024:2})];
ok(run(legacyNoShared,'common',2024,'illustrative').rows.every(r=>r.year===null&&r.value===null),'common no period does not substitute latest year');
const formula=[econ('=bad',[rec('=bad',2024,1)]),econ('B',[rec('B',2024,2)])];
ok(comparisonCsv(run(formula),sources).includes(String.fromCharCode(34,39)+'=bad'+String.fromCharCode(34)),'spreadsheet text formula safely escaped');
state.compareIds=['HKG','SGP'];state.compareIndicator='gdp_growth';state.compareDataMode='reported';state.compareYearMode='common';state.compareViewMode='chart';
let page=renderCompareView();
ok(page.includes('切換至教學示範數據')&&!page.includes('教學示範長條圖（不可作正式比較或排名）')&&page.includes('data-comparison-value="null"'),'default UI no disguised demo');
state.compareDataMode='illustrative';page=renderCompareView();
ok(page.includes('教學示範長條圖')&&page.includes('匯出教學示範 CSV')&&page.includes('候選來源')&&page.includes('正式排名已停用'),'demo UI and export consistent');
ok(buildM12MarkdownReport().includes('非觀測來源')&&buildM12MarkdownReport().includes('illustrative'),'report same mode/provenance');
state.compareYearMode='latest';page=renderCompareView();
ok(!page.includes('教學示範長條圖（不可作正式比較或排名）')&&!page.includes('教學示範歷年趨勢'),'latest has no comparison chart');
return {production:'legacy isolated; common/manual/latest tested',synthetic:'period, status, contract, metadata, conflict, source priority, ties, overlap and CSV safety verified',sampleRows:demo.rows.map(r=>({id:r.economy.id,value:r.value,year:r.year,status:r.status})),engineVersion:COMPARISON_ENGINE_VERSION};
`)();
console.log('Comparison regression tests passed.\n'+JSON.stringify(output,null,2));

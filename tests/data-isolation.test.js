const {runSiteTest}=require('./esm-harness');
(async()=>{
// node tests/data-isolation.test.js — status boundary, all primary renderers and exports.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const result=await runSiteTest(`
const assert=(condition,label)=>{if(!condition)throw Error(label);};
const production=getEvidencePublication();
assert(production.valid,'production canonical registry validation');
// Run empty-store regression with explicit fixture, even after true observations are ingested.
testEvidenceCache.value=compileEvidenceBundle({schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}},evidenceContext());
const statuses=['reported','estimate','forecast','illustrative'];
assert(ECONOMY_IDENTITIES.length===13&&ECONOMIES.length===13,'all identities and drafts preserved');
assert(Object.keys(INDICATORS).length===50,'all indicator definitions retained');
assert(ECONOMY_IDENTITIES.every(e=>!('observations' in e)&&!('modules' in e)&&!('sectorMix' in e)&&!('ageStructure' in e)&&!('tagline' in e)),'identity catalogue lacks demo payloads');
assert(Object.values(INDICATORS).every(ind=>!('canExplain' in ind)&&!('cannotExplain' in ind)),'sample explanations stored separately');
assert(observationPartitionIssues().length===0,'official partitions valid');
for(const status of statuses){
 if(!updateState({compareDataMode:status},'test/setup'))throw Error('invalid test state: compareDataMode');if(!updateState({compareSubTab:'data'},'test/setup'))throw Error('invalid test state: compareSubTab');if(!updateState({compareIds:['HKG','SGP','DEU']},'test/setup'))throw Error('invalid test state: compareIds');if(!updateState({compareIndicator:'gdp_growth'},'test/setup'))throw Error('invalid test state: compareIndicator');if(!updateState({compareYearMode:'common'},'test/setup'))throw Error('invalid test state: compareYearMode');if(!updateState({profileTrendIndicator:'gdp_growth'},'test/setup'))throw Error('invalid test state: profileTrendIndicator');
 const demo=status==='illustrative';
 const ec=observationEconomies(status);
 assert(ec.every(e=>demo?'observations' in e&&!('comparisonObservations' in e):'comparisonObservations' in e&&!('observations' in e)&&!('modules' in e)),'partition payload '+status);
 const obs=latestObservation('HKG','gdp_growth',status);
 assert(demo?obs.value===2.5&&obs.status==='illustrative':obs.status==='missing'&&obs.value===null,'mode-specific latest '+status);
 const explore=renderExploreView();
 assert(demo?explore.includes('data-observation-status="illustrative"'):!explore.includes('data-observation-status="illustrative"')&&explore.includes('data-observation-status="missing"'),'explore isolation '+status);
 for(const economy of ECONOMY_IDENTITIES){
  if(!updateState({activeEconomyId:economy.id},'test/setup'))throw Error('invalid test state: activeEconomyId');if(!updateState({activeModuleId:'D01'},'test/setup'))throw Error('invalid test state: activeModuleId');
  const profile=renderProfileView();
  assert(demo?profile.includes('原型示範數據'):profile.includes('data-profile-workspace="'+status+'"')&&!profile.includes('原型示範數據 (illustrative)')&&!profile.includes('三大產業增加值結構（C09'),'profile isolation '+status+' '+economy.id);
  assert(profile.includes(economy.name),'identity preserved');
 }
 const table=renderCompareView(), report=buildM12MarkdownReport(), aligned=getCurrentComparison(), csv=comparisonCsv(aligned,SOURCES);
 assert(demo?table.includes('教學示範長條圖')&&!aligned.rankingAllowed:table.includes('data-comparison-value="null"')&&!table.includes('教學示範長條圖'),'comparison '+status);
 assert(demo?report.startsWith('# 教學示範／非正式')&&aligned.exportKind==='illustrative':report.startsWith('# '+(status==='reported'?'正式資料查閱／缺口':COMPARISON_DATA_MODES[status]+'／缺口'))&&report.includes('不引用教學草稿')&&!report.includes('核心提問')&&aligned.exportKind===(status==='reported'?'diagnostic':status+'_diagnostic'),'report '+status);
 assert(demo?csv.includes('illustrative'):!aligned.rows.some(r=>r.status==='illustrative'),'CSV partition '+status);
 for(const sub of ['institution','timeline']){
  if(!updateState({compareSubTab:sub},'test/setup'))throw Error('invalid test state: compareSubTab');assert(renderCompareView().includes('data-draft-gate="true"')===!demo,'comparison draft gate '+sub+' '+status);
 }
 for(const sub of ['stories','graph','resident','issues','scenario']){
  if(!updateState({labSubTab:sub},'test/setup'))throw Error('invalid test state: labSubTab');assert(renderResearchLabView().includes('data-draft-gate="true"')===!demo,'research gate '+sub+' '+status);
 }
 assert(!updateState({labSubTab:'m12'},'test/invalid'),'invalid tab rejected');
 assert(updateState({labSubTab:'assistant'},'test/setup'),'assistant tab');
 assert(demo||runM12GroundedRetrieval('香港').facts.length===0,'official retrieval never leaks candidate');
 for(const sub of ['glossary','quiz']){
  if(!updateState({learnSubTab:sub},'test/setup'))throw Error('invalid test state: learnSubTab');assert(renderLearnView().includes('data-draft-gate="true"')===!demo,'learn gate '+sub+' '+status);
 }
 if(!updateState({learnSubTab:'coverage'},'test/setup'))throw Error('invalid test state: learnSubTab');assert(renderLearnView().includes('data-coverage-cell='),'coverage metadata stays visible');
}
// Deliberately insert a wrongly partitioned demo and estimate record; nothing gets relabelled.
const ind=INDICATORS.gdp_growth;
const known={economyId:'HKG',indicatorId:ind.id,year:2024,status:'reported',value:123.456};
const estimate={...known,status:'estimate',value:987.654};
const demo={...known,status:'illustrative',value:456};
const partitions={reported:[known,estimate,demo],estimate:[known,estimate],forecast:[]};
const inputs={identities:ECONOMY_IDENTITIES,illustrativeEconomies:ECONOMIES,officialObservations:partitions};
assert(isolateObservationEconomies({...inputs,mode:'reported'})[0].comparisonObservations[ind.id].length===1,'misplaced statuses discarded');
assert(isolateObservationEconomies({...inputs,mode:'estimate'})[0].comparisonObservations[ind.id][0].value===987.654,'estimate only');
assert(isolateObservationEconomies({...inputs,mode:'forecast'})[0].comparisonObservations[ind.id]===undefined,'no fallback for missing forecast');
assert(isolateObservationEconomies({...inputs,mode:'illustrative'})[0].observations[ind.id][2024]===2.5,'official record cannot contaminate demo');
assert(observationPartitionIssues(partitions).length>=3,'invalid, missing metadata, misplaced records detected');
assert(isolateObservationEconomies({...inputs,mode:'invalid'}).length===0,'unknown mode fails closed');
assert(getResearchCoverage().cells.length===1300,'coverage intact');
return {modes:statuses,economies:ECONOMY_IDENTITIES.length,indicators:Object.keys(INDICATORS).length,officialCounts:Object.fromEntries(Object.entries(OFFICIAL_OBSERVATIONS).map(([k,v])=>[k,v.length])),scope:'explore, all profiles, compare, research tabs, knowledge tabs, metadata, report, CSV and invalid partitions'};
`,[],[]);
console.log('Whole-site data isolation tests passed. '+JSON.stringify(result,null,2));

})().catch(error=>{console.error(error);process.exitCode=1;});

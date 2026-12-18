const {runSiteTest}=require('./esm-harness');
(async()=>{
// node tests/research-progress.test.js — data integrity, formulas, status transitions and rendered output.
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const code=require('../scripts/site-manifest').siteTestSource();
if(/coveragePct|overview_ready|11 \/ 11 項已達成|7 \/ 7 項已達成|Phase 3–4 核心已達成|本機原型驗收就緒|Phase 1 概覽已覆蓋/.test(code+'\n'+html))throw Error('Hardcoded completion claims remain');
const result=await runSiteTest(`
const assert=(condition,message)=>{if(!condition)throw Error(message);};
const data=getResearchCoverage();
const p=angleProgress(data.cells);
assert(p.total===data.catalog.length*ECONOMIES.length,'matrix size');
assert(p.withContent===p.applicable-p.not_started,'candidate content formula');
assert(p.reviewRate===progressPercent(p.reviewed,p.applicable),'review formula');
const mixed=angleProgress([{status:'reviewed'},{status:'prototype'},{status:'not_started'},{status:'not_applicable'}]);
assert(mixed.contentRate===200/3&&mixed.reviewRate===100/3,'N/A excluded; reviewed counted as content');
assert(angleProgress([{status:'not_applicable'}]).contentRate===null,'all N/A no division by zero');
const profile=profileResearchProgress('IDN');
assert(profile.modules.reduce((sum,m)=>sum+m.total,0)===profile.total,'primary module no duplicate angles');
assert(profile.withContent===profile.modules.reduce((sum,m)=>sum+m.withContent,0),'module content sums');
const idn=ECONOMIES.find(e=>e.id==='IDN');
const saved=idn.modules.D01;delete idn.modules.D01;testTeachingRefresh();
assert(profileResearchProgress('IDN').moduleEntries===profile.moduleEntries-1,'module availability responds to data');
idn.modules.D01=saved;testTeachingRefresh();
assert(phaseResearchProgress(5).angleTotal===data.catalog.filter(a=>a.phases.includes(5)).length,'phase count not fabricated');
const summary=summarizeAcceptanceRows([{status:'pass'},{status:'pending'},{status:'fail'},{status:'na'}]);
assert(summary.rate===100/3&&!summary.complete&&summary.applicable===3,'only pass in numerator');
assert(!summarizeAcceptanceRows([]).complete&&summarizeAcceptanceRows([]).rate===null,'empty phase cannot be complete');
assert(summarizeAcceptanceRows([{status:'pass'},{status:'na'}]).complete,'all applicable criteria pass');
const review={releaseId:ACCEPTANCE_RELEASE_ID,status:'pass',scope:'scope',reviewer:'reviewer',evidence:'test-ref',reviewedAt:'2026-12-17'};
const gate=acceptanceGate('test','test',()=>acceptancePending('pending'),true);
assert(evaluateAcceptanceCriterion(gate,{}).status==='pending','no approval means pending');
assert(evaluateAcceptanceCriterion(gate,{test:review}).status==='pass','valid release-bound evidence can pass');
assert(evaluateAcceptanceCriterion(gate,{test:{...review,releaseId:'old'}}).status==='pending','stale evidence rejected');
assert(evaluateAcceptanceCriterion(gate,{test:{...review,evidence:''}}).status==='pending','missing evidence rejected');
assert(evaluateAcceptanceCriterion(gate,{test:{...review,status:'na'}}).status==='pending','mandatory gate cannot be waived');
assert(evaluateAcceptanceCriterion({...gate,optional:true},{test:{...review,status:'na'}}).status==='na','optional N/A requires valid evidence');
assert(evaluateAcceptanceCriterion({...gate,check:()=>acceptanceResult('fail','missing')},{test:review}).status==='fail','manual record cannot override objective failure');
assert(evaluateAcceptanceCriterion({...gate,check:()=>{throw Error('test');}},{}).status==='fail','runtime errors fail closed');
const phases=getPhaseAcceptance();
assert(phases.length===5,'five phases');
for(const phase of phases){
  assert(phase.total===phase.rows.length&&phase.pass+phase.fail+phase.pending+phase.na===phase.total,'counts');
  assert(!phase.complete||phase.criteriaComplete&&phase.dependenciesMet,'phase cannot complete without preconditions');
  if(phase.phase>1) assert(phase.dependenciesMet===phases[phase.phase-2].complete,'dependency gate');
  assert(phase.rows.some(r=>r.id==='P'+phase.phase+'-G17'),'section 17 gate');
}
assert(acceptanceMatrixIntegrity().status==='pass','actual matrix validation');
assert(acceptanceDataAlignment().status==='pass','actual missing/year comparison logic');
if(!updateState({learnSubTab:'sources'},'test/setup'))throw Error('invalid test state: learnSubTab');
const page=renderLearnView();
assert((page.match(/data-acceptance-phase=/g)||[]).length===5,'all 5 phases rendered');
assert((page.match(/data-acceptance-id=/g)||[]).length===phases.reduce((n,p)=>n+p.total,0),'all criteria rendered');
assert(!page.includes('11 / 11 項已達成'),'no fixed passing text');
if(!updateState({activeEconomyId:'IDN'},'test/setup'))throw Error('invalid test state: activeEconomyId');if(!updateState({activeModuleId:'D01'},'test/setup'))throw Error('invalid test state: activeModuleId');
const profileHtml=renderProfileView();assert(profileHtml.includes('正式研究覆核')&&profileHtml.includes('候選內容覆蓋')&&profileHtml.includes('模組原型入口'),'profile separates metrics');
return {release:ACCEPTANCE_RELEASE_ID,research:p,profile:{id:'IDN',entries:profile.moduleEntries,total:profile.moduleTotal,withContent:profile.withContent,reviewed:profile.reviewed,applicable:profile.applicable},phases:phases.map(p=>({phase:p.phase,pass:p.pass,pending:p.pending,fail:p.fail,na:p.na,total:p.total,complete:p.complete,detail:p.rows.filter(r=>r.status!=='pending').map(r=>[r.id,r.status,r.detail])}))};
`,[],[]);
console.log('Acceptance regression tests passed.\n'+JSON.stringify(result,null,2));

})().catch(error=>{console.error(error);process.exitCode=1;});

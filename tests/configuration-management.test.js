const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const {createModuleHarness}=require('./esm-harness');
const {read,htmlEntries,reachableModuleGraph}=require('../scripts/site-manifest');
const {build,validateRegistry,verifyPrefix,planRollback,inspectCandidate,moduleBody,parse,revisionPath}=require('../scripts/configuration-management');
const {classify}=require('../scripts/security/classification');
const {immutableChanges}=require('../scripts/security-framework');
const json=v=>JSON.stringify(v,null,2)+'\n';
const hash=s=>createHash('sha256').update(s).digest('hex');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=a=>{assert.ok(a);n++},throws=(f,re)=>{assert.throws(f,re);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++};
 const {FLAGS,SETTINGS,ENVIRONMENTS,validateProfile,validateRevision,profileChanges,runtimeConfiguration,flagEnabled,actionEnabled}=await import('../config/contract.js');
 const {APP_CONFIGURATION}=await import('../data/app-configuration.js');
 const {CONFIGURATION_INDEX}=await import('../data/configuration-index.js');
 const {createConfigurationDraft,mountConfigurationConsole}=await import('../configuration/console.js');
 const b=await build();eq(b.runtime,APP_CONFIGURATION);eq(b.index,CONFIGURATION_INDEX);
 eq(read('data/app-configuration.js'),moduleBody('APP_CONFIGURATION',b.runtime));eq(read('data/configuration-index.js'),moduleBody('CONFIGURATION_INDEX',b.index));
 eq(ENVIRONMENTS,['production','preview','development']);eq(FLAGS.length,4);eq(SETTINGS.length,2);
 const original=b.state.releases[0].profiles.production;eq(original.settings,{coveragePageSize:20,comparisonView:'chart'});ok(Object.values(original.flags).every(Boolean));
 const prod=runtimeConfiguration(APP_CONFIGURATION);eq(prod.status,'valid');ok(Object.isFrozen(prod)&&Object.isFrozen(prod.flags)&&Object.isFrozen(prod.settings));
 for(const f of FLAGS){eq(flagEnabled(prod,f.id),activeFlag(f.id));eq(actionEnabled(prod,f.action),activeFlag(f.id))}
 function activeFlag(id){return !FLAGS.find(f=>f.id===id)?.retired&&b.state.active.profiles.production.flags[id]}
 eq(flagEnabled(prod,'unregistered'),false);ok(actionEnabled(prod,'loadSavedComparisonSet'));ok(actionEnabled(prod,'deleteSavedComparisonSet'));
 const invalids=[null,{}, {...APP_CONFIGURATION,environment:'preview'}, {...APP_CONFIGURATION,revisionSha256:'bad'}, {...APP_CONFIGURATION,flags:{...original.flags,comparisonCsv:'true'}},{...APP_CONFIGURATION,flags:{...original.flags,skipReview:true}},{...APP_CONFIGURATION,settings:{...original.settings,coveragePageSize:21}}];
 for(const bad of invalids){const fallback=runtimeConfiguration(bad);eq(fallback.status,'fallback');eq(fallback.settings,{coveragePageSize:20,comparisonView:'chart'});ok(FLAGS.every(f=>!flagEnabled(fallback,f.id)))}
 for(const p of [{...original,settings:{...original.settings,comparisonView:'bad'}},{...original,flags:{...original.flags,skipApproval:true}},{...original,settings:{...original.settings,source:'external'}},{...original,flags:{}},{...original,flags:{...original.flags,comparisonCsv:1}}])throws(()=>validateProfile(p),/./);
 throws(()=>parse('{"x":1,"x":2}\n'),/canonical/);
 const active=b.state.active,draft=createConfigurationDraft(b.index);
 ok(!draft.edit('unknown','flags','comparisonCsv',false));ok(!draft.edit('production','flags','skipReview',true));ok(!draft.edit('production','settings','coveragePageSize','50'));
 throws(()=>draft.candidate('No effective change allowed'),/差異/);
 const before=draft.profile('production');before.flags.comparisonCsv=false;eq(draft.profile('production').flags.comparisonCsv,active.profiles.production.flags.comparisonCsv);
 ok(!draft.edit('production','flags','comparisonCsv',false));ok(draft.edit('production','flags','savedComparisonCreate',!active.profiles.production.flags.savedComparisonCreate));ok(draft.edit('preview','settings','coveragePageSize',active.profiles.preview.settings.coveragePageSize===100?20:100));
 const candidate=draft.candidate('Regression test candidate only, never deployed.');eq(candidate.revision,active.revision+1);eq(candidate.previousRevision,active.revision);eq(draft.changes().length,2);throws(()=>draft.candidate('tiny'),/理由/);
 const inspected=await inspectCandidate(b.state,candidate);eq(inspected.status,'candidate-only');eq(inspected.changes.length,2);eq(inspected.sha256,hash(json(candidate)));
 await reject(()=>inspectCandidate(b.state,{...candidate,revision:candidate.revision+1}),/前一修訂|follow current/);
 await reject(()=>inspectCandidate(b.state,{...candidate,profiles:active.profiles}),/No effective/);
 const reordered={reason:candidate.reason,...candidate};await reject(()=>inspectCandidate(b.state,reordered),/key order/);
 draft.reset();eq(draft.changes(),[]);
 // Simulate appended revision and rollback as real canonical archives.
 const raw=json(candidate),reg={...b.reg,activeRevision:candidate.revision,revisions:[...b.reg.revisions,{revision:candidate.revision,sha256:hash(raw)}]};
 const fileNames=reg.revisions.map(e=>revisionPath(e.revision).split('/').at(-1));
 const opts={readRelease:p=>p===revisionPath(candidate.revision)?raw:read(p),files:()=>fileNames};
 const next=await validateRegistry(reg,opts);eq(next.active,candidate);eq(next.history.at(-1).changes.length,2);verifyPrefix(b.reg,reg);n++;
 throws(()=>verifyPrefix(b.reg,{...reg,revisions:[{...reg.revisions[0],sha256:'0'.repeat(64)},...reg.revisions.slice(1)]}),/appended/);
 await reject(()=>validateRegistry({...reg,activeRevision:1},opts),/registry/);
 await reject(()=>validateRegistry(reg,{...opts,readRelease:p=>p===revisionPath(candidate.revision)?raw+' ':read(p)}),/digest/);
 await reject(()=>validateRegistry(reg,{...opts,files:()=>[...fileNames,'unknown.json']}),/Unregistered/);
 await reject(()=>planRollback(b.state,active.revision),/earlier/);
 const rollback=await planRollback(next,active.revision);eq(rollback.rollbackTo,active.revision);eq(rollback.profiles,active.profiles);eq(rollback.revision,candidate.revision+1);
 eq((await inspectCandidate(next,rollback)).changes.length,2);
 const rollbackRaw=json(rollback),rollbackReg={...reg,activeRevision:rollback.revision,revisions:[...reg.revisions,{revision:rollback.revision,sha256:hash(rollbackRaw)}]};
 const restored=await validateRegistry(rollbackReg,{readRelease:p=>p===revisionPath(rollback.revision)?rollbackRaw:opts.readRelease(p),files:()=>[...fileNames,revisionPath(rollback.revision).split('/').at(-1)]});eq(restored.active.profiles,active.profiles);eq(restored.history.at(-1).rollbackTo,active.revision);
 const badRollback=structuredClone(rollback);badRollback.profiles.development.settings.coveragePageSize=badRollback.profiles.development.settings.coveragePageSize===20?50:20;
 await reject(()=>inspectCandidate(next,badRollback),/Rollback differs/);
 eq(classify('data/configuration/releases/0001.json'),'public-operations');eq(classify('configuration-output/private.json'),'private-never-commit');
 eq(immutableChanges('M\tdata/configuration/releases/0001.json\nD\tdata/configuration/releases/0002.json\nA\tdata/configuration/releases/0003.json').length,2);
 // Real ESM feature behavior with only the test-only configuration fixture seam.
 const off={...APP_CONFIGURATION,flags:Object.fromEntries(FLAGS.map(f=>[f.id,false])),settings:{coveragePageSize:50,comparisonView:'table'}};
 for(const [fixture,expected] of [[off,'valid'],[{...off,environment:'preview'},'fallback']]){
  const memory=new Map();const h=createModuleHarness({window:{scrollTo(){}},localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}},true,fixture);
  const result=await h.virtual(`
import { appConfiguration } from "../app/core/configuration.js";
import { getState,updateState } from "../app/core/state.js";
import { testToast } from "../app/components/common.js";
import { executeActions,parseActionPayload } from "../app/core/actions.js";
import { renderDataComparison } from "../app/features/compare/data.js";
import { saveCurrentComparisonSet, loadSavedComparisonSet, deleteSavedComparisonSet } from "../app/features/compare/workspace.js";
import { normalizeSavedComparison } from "../app/services/saved-comparison.js";
import { testRender } from "../app/core/router.js";
import { buildM12MarkdownReport } from "../app/services/research-report.js";
import { renderCoverageMatrix } from "../coverage-matrix.js";
import { renderM12Assistant } from "../app/features/research/assistant.js";
import { prepareTeachingGroups } from "../data/repositories/teaching.js";
let messages=[];testToast.value=m=>messages.push(m);
await prepareTeachingGroups(["coverage"]);
const start=getState();
const compare=renderDataComparison(),coverage=renderCoverageMatrix();
updateState({m12SubMode:"report"},"test/report");
const report=renderM12Assistant(),md=buildM12MarkdownReport();
const actionNames=["exportCompareCsv","downloadResearchCoverage","downloadM12Report","saveCurrentComparisonSet"];
const prior=getState().m12Query;
const result=executeActions(JSON.stringify([["patchUiState","m12Query","must not run"],["downloadM12Report"]]));
const direct=[saveCurrentComparisonSet()];
const oldCount=getState().savedComparisons.length;
testRender.value=()=>true;
const existing=normalizeSavedComparison({id:"cmp_existing",ids:["HKG","SGP"],indicator:"gdp_growth",yearMode:"common",dataMode:"reported",manualYear:2023,viewMode:"chart"});
updateState({savedComparisons:[existing]},"test/existing");
const loaded=loadSavedComparisonSet(existing.id);
const deleted=deleteSavedComparisonSet(existing.id);
export const out=JSON.stringify({status:appConfiguration.status,view:start.compareViewMode,size:start.coveragePageSize,mode:start.compareDataMode,
 direct,
 rejected:actionNames.every(a=>parseActionPayload(JSON.stringify([[a]]))===null),
 preserve:getState().m12Query===prior&&result===false,
 controls:[!compare.includes("比較 CSV 匯出已暫停"),compare.includes("暫停新增比較組合"),!coverage.includes("研究覆蓋 CSV 匯出已暫停"),!report.includes("研究報告下載已暫停")],
 payloads:[compare.includes("&quot;exportCompareCsv&quot;"),coverage.includes("&quot;downloadResearchCoverage&quot;"),report.includes("&quot;downloadM12Report&quot;")],
 report:md.length>100,messages:messages.length,saved:oldCount,loaded,deleted,remaining:getState().savedComparisons.length});
`);
  const out=JSON.parse(result.out);eq(out.status,expected);eq(out.view,expected==='valid'?'table':'chart');eq(out.size,expected==='valid'?50:20);eq(out.mode,'reported');eq(out.direct,[false]);ok(out.rejected&&out.preserve&&out.report);eq(out.controls,[true,true,true,true]);eq(out.payloads,[false,false,false]);eq(out.saved,0);eq(out.messages,3);ok(out.loaded&&out.deleted);eq(out.remaining,0);
 }
 // The actual selected production profile is tested independently from the legacy enabled reference.
 const liveHarness=createModuleHarness({},true);
 const actual=await liveHarness.virtual(`
import { appConfiguration, isFeatureEnabled } from "../app/core/configuration.js";
import { getState,updateState } from "../app/core/state.js";
import { parseActionPayload } from "../app/core/actions.js";
import { FLAGS } from "../config/contract.js";
import { renderDataComparison } from "../app/features/compare/data.js";
import { renderCoverageMatrix } from "../coverage-matrix.js";
import { renderM12Assistant } from "../app/features/research/assistant.js";
import { prepareTeachingGroups } from "../data/repositories/teaching.js";
await prepareTeachingGroups(["coverage"]);
const state=getState(),compare=renderDataComparison(),coverage=renderCoverageMatrix();
updateState({m12SubMode:"report"},"test/report");
const report=renderM12Assistant();
export const out=JSON.stringify({status:appConfiguration.status,flags:FLAGS.map(f=>isFeatureEnabled(f.id)),actions:FLAGS.map(f=>!!parseActionPayload(JSON.stringify([[f.action]]))),view:state.compareViewMode,size:state.coveragePageSize,mode:state.compareDataMode,controls:[compare.includes("&quot;exportCompareCsv&quot;"),coverage.includes("&quot;downloadResearchCoverage&quot;"),report.includes("&quot;downloadM12Report&quot;"),compare.includes("&quot;saveCurrentComparisonSet&quot;")]});
`);
 const effective=JSON.parse(actual.out),expectedFlags=FLAGS.map(f=>activeFlag(f.id));eq(effective.status,'valid');eq(effective.flags,expectedFlags);eq(effective.actions,expectedFlags);eq(effective.controls,expectedFlags);eq(effective.view,APP_CONFIGURATION.settings.comparisonView);eq(effective.size,APP_CONFIGURATION.settings.coveragePageSize);eq(effective.mode,'reported');
 // Controller: changing a draft does not change immutable production; file download is explicit.
 class Element{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.checked=false}appendChild(x){this.children.push(x)}replaceChildren(...x){this.children=x}setAttribute(){}addEventListener(e,f){this.events[e]=f}}
 const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)},createElement:()=>new Element()};
 const get=doc.getElementById;get('environment').value='production';let downloaded;
 mountConfigurationConsole(doc,{download:r=>{downloaded=r}});eq(get('change-count').textContent,'0');eq(get('flag-list').children.length,4);ok(get('download-candidate').disabled);
 ok(get('flag-list').children[0].children[2].children[0].disabled);const checkbox=get('flag-list').children[3].children[2].children[0];checkbox.checked=!checkbox.checked;checkbox.events.change();eq(get('change-count').textContent,'1');ok(!get('download-candidate').disabled);
 get('reason').value='Toggle candidate only for test.';get('download-candidate').events.click();eq(downloaded.profiles.production.flags.savedComparisonCreate,!active.profiles.production.flags.savedComparisonCreate);eq(APP_CONFIGURATION.flags.savedComparisonCreate,active.profiles.production.flags.savedComparisonCreate);
 get('environment').value='preview';get('environment').events.change();eq(get('change-count').textContent,'1');get('reset-draft').events.click();eq(get('change-count').textContent,'0');
 const graph=reachableModuleGraph('configuration/console.js'),main=reachableModuleGraph('app/core/bootstrap.js');
 ok(graph.every(f=>/^(configuration\/|config\/contract\.js$|data\/(configuration-index|acceptance-release)\.js$)/.test(f)));ok(main.includes('data/app-configuration.js'));ok(!main.includes('data/configuration-index.js')&&!main.some(f=>f.startsWith('configuration/')));
 eq(htmlEntries(read('configuration.html'))[0].file,'configuration/console.js');ok(read('monitoring.html').includes('./configuration.html'));
 const wf=read('.github/workflows/research-validation.yml');ok(wf.includes('configuration-management.js --verify-history'));ok(wf.includes('configuration-management.test.js'));ok(!wf.includes('contents: write'));
 console.log('Configuration management: '+n+' checks passed (real ESM gating, revision/rollback fixtures, simulated DOM; no live deployment).');
})().catch(e=>{console.error(e);process.exitCode=1});

import { compileEvidenceBundle, evidenceContext } from "../data/evidence-contracts.js";
import { clone, MODES, createMigrationEngine, canonicalJson } from "./engine.js";
import { syntheticBundle } from "./fixture.js";

// Entirely isolated rehearsal, not a registered contract or a production adapter.
// Only the known synthetic dataset and draft records may enter this lab.
const DEMO_SCOPE='synthetic-migration-rehearsal-only';
const V1='1.0.0',V2='2.0.0';
const bad=code=>({valid:false,issues:[{code}]});
const groups=b=>[b.sources,b.citations,b.claims,...MODES.map(m=>b.observations[m])];
function onlySynthetic(b){
 try{
  return b.sources.length===1&&b.sources[0].catalogId==='SYN_DATASET'&&b.sources[0].id==='SRC.TEST.2024.v1'&&
   b.sources[0].url==='https://example.org/synthetic-release'&&groups(b).every(g=>Array.isArray(g)&&g.every(r=>
    typeof r.id==='string'&&/^(?:SRC|OBS|CLM)\.TEST(?:\.|$)|^CIT\.(?:OBS|CLM)\.TEST(?:\.|$)/.test(r.id)&&r.publicationStatus==='draft'&&r.review===null&&r.publishedAt===null));
 }catch{return false;}
}
function demoContext(){
 const c=evidenceContext(),ind=c.indicators.gdp_growth;
 return {...c,catalog:{...c.catalog,SYN_DATASET:{org:'Synthetic publisher, not an institution'}},
  indicators:{...c.indicators,gdp_growth:{...ind,comparisonSeries:[{sourceId:'SYN_DATASET',seriesCode:'TEST_GROWTH',methodologyId:'synthetic_method',scopeKey:'synthetic_scope'}]}}};
}
function rewrite(b,from,to){
 const copy=clone(b);
 if(copy.schemaVersion!==from)throw Error('Unexpected envelope version');
 copy.schemaVersion=to;
 for(const records of groups(copy))for(const r of records){
  if(r.schemaVersion!==from)throw Error('Mixed record schema versions');
  r.schemaVersion=to;
 }
 const renames=from===V1?[['language','sourceLanguage'],['qualityNotes','qualityAnnotations']]:[['sourceLanguage','language'],['qualityAnnotations','qualityNotes']];
 for(const [records,[oldName,newName]] of [[copy.sources,renames[0]],[MODES.flatMap(m=>copy.observations[m]),renames[1]]]){
  for(const r of records){if(!Object.hasOwn(r,oldName)||Object.hasOwn(r,newName))throw Error('Missing or conflicting migration field');r[newName]=r[oldName];delete r[oldName];}
 }
 return copy;
}
function validateV1(b){if(!onlySynthetic(b))return bad('not_synthetic_draft');return compileEvidenceBundle(b,demoContext());}
function validateV2(b){
 if(!onlySynthetic(b))return bad('not_synthetic_draft');
 try{return validateV1(rewrite(b,V2,V1));}catch{return bad('invalid_v2_shape_or_mixed_version');}
}
const syntheticEngine=createMigrationEngine({scope:DEMO_SCOPE,versions:[
 {version:V1,validate:validateV1,normalize:clone},
 {version:V2,validate:validateV2,normalize:b=>rewrite(b,V2,V1)}
],adapters:[
 {id:'demo-rename-fields-v1-v2',from:V1,to:V2,transform:b=>rewrite(b,V1,V2)},
 {id:'demo-restore-fields-v2-v1',from:V2,to:V1,transform:b=>rewrite(b,V2,V1)}
]});
// Exact built-in fixture check for the operator-facing CLI/UI; reusable engine is
// pure, but no external data file is authorized for demonstration execution.
async function rehearsal(scenario='upgrade'){
 const original=syntheticBundle();
 let input=original,target=V2;
 if(scenario==='downgrade'){input=(await syntheticEngine.dryRun(original,V2)).candidate;target=V1;}
 else if(scenario==='identity')target=V1;
 else if(scenario==='mixed-version')input.observations.reported[0].schemaVersion=V2;
 else if(scenario==='broken-reference')input.citations[0].target.id='OBS.TEST.MISSING_LINK';
 else if(scenario!=='upgrade')throw Error('Unknown rehearsal scenario');
 const {candidate,report}=await syntheticEngine.dryRun(input,target);
 return {input,candidate,report:{...report,scenario}};
}
async function verifyRehearsal(){
 const up=await rehearsal(),back=await rehearsal('downgrade');
 if(canonicalJson(up.input)!==canonicalJson(back.candidate)||canonicalJson(up.candidate)!==canonicalJson(back.input)||up.report.semanticSha256!==back.report.semanticSha256)throw Error('Synthetic round trip did not restore exact canonical payload');
 return {up,back};
}
export {DEMO_SCOPE,V1,V2,syntheticEngine,rehearsal,verifyRehearsal};

// Stage 65 draft. Direct import for offline migration rehearsals only.
// The archived v2 schema and validator are pinned. Keep its graph checks on
// the historical subgraph, never feed the new percentage drafts to a v2 lane.
import {
  evidenceJsonSchema as v2Schema, compileEvidenceBundle as compileV2,
  EVIDENCE_CONTRACT_VERSION as V2, evidenceContext, evidenceHttps
} from './evidence-contracts-v2.js';
import { comparisonFinite } from './comparison-engine.js';

const EVIDENCE_CONTRACT_VERSION='3.0.0';
const SOURCE='WDI-2026-12-16-921e25bd81c51a40ec453299';
const ECONOMIES=['IDN','IND','JPN','SGP','ZAF'];
const GDP='NY.GDP.MKTP.CD';
const GDP_ATTRIBUTION='Country official statistics, National Statistical Organizations and/or Central Banks; National Accounts data files, Organisation for Economic Co-operation and Development (OECD); Staff estimates, World Bank (WB)';
const SERVICES_ATTRIBUTION='Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank (WB)';
const RULES=new Map([
  [GDP,{measure:'nominal_gdp_usd_billions',indicator:'gdp_nominal',baseYear:null,
    attribution:GDP_ATTRIBUTION,method:'wdi_na_current_usd',scope:'wdi_domestic_gdp_current_usd',
    rightsKey:'cc5f58b6b40ea9347989c746ea6b8a788f4ba452477da5c7498bf92ab51906b2'}],
  ['NY.GDP.MKTP.KD.ZG',{measure:'real_gdp_growth_percent',indicator:'gdp_growth',baseYear:2015,
    attribution:GDP_ATTRIBUTION,method:'wdi_na_growth_2015',scope:'wdi_domestic_real_gdp_growth',
    rightsKey:'99bcbba4bd361ee11e0608dba68c27910f667f802b1a6c53f80b6f5368735e77'}],
  ['NV.SRV.TOTL.ZS',{measure:'services_share_percent',indicator:'services_share',baseYear:null,
    attribution:SERVICES_ATTRIBUTION,method:'wdi_na_services_share',scope:'wdi_domestic_services_share',
    rightsKey:'2247d9eacee168c01dd185bdfcbd50e9937d4be3d2b7c693bce85080351bd1be'}]
]);
const GDP_RIGHTS_PROOF='385518a6d6deb31fc1f700e481d0f220ef98fd052da6cf0f3cb8d23ea60a88e7';
const referenceMeasureFor=code=>RULES.get(code)?.measure??null;

const SCHEMA=structuredClone(v2Schema());
SCHEMA.title='Global Economy Explorer evidence bundle v3.0.0 (draft)';
SCHEMA.description='Isolated WDI reference measures. Only historical GDP references can be published. Percentage drafts require separate redistribution evidence before activation.';
for(const record of [SCHEMA,...Object.values(SCHEMA.$defs)])
  record.properties.schemaVersion={const:EVIDENCE_CONTRACT_VERSION};
const ref=SCHEMA.$defs.SourcePublishedObservation;
ref.required.push('referenceMeasure');
ref.properties.referenceMeasure={type:'string',enum:[...RULES.values()].map(r=>r.measure)};
SCHEMA.properties.observations.properties.source_published.maxItems=RULES.size*ECONOMIES.length;
function evidenceJsonSchema(){return structuredClone(SCHEMA)}

// The closed v2 shape checker is private. Validate the entire tagged graph
// against the draft schema before separating any records for historical replay.
function evidenceDate(v){
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
  const d=new Date(v+'T00:00:00.000Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===v&&v.slice(0,4)!=='0000';
}
function evidenceShape(value,schema,path='$'){
  const errors=[],err=(p,m)=>errors.push({path:p,message:m});
  function check(v,s,p){
    if(s.$ref){check(v,SCHEMA.$defs[s.$ref.split('/').at(-1)],p);return;}
    if(s.anyOf){if(!s.anyOf.some(option=>evidenceShape(v,option,p).length===0))err(p,'does not match allowed alternatives');return;}
    if(Object.hasOwn(s,'const')&&v!==s.const){err(p,'must equal '+s.const);return;}
    if(s.enum&&!s.enum.includes(v)){err(p,'invalid enum value');return;}
    if(s.type==='null'){if(v!==null)err(p,'must be null');return;}
    if(s.type==='object'){
      if(v===null||typeof v!=='object'||Array.isArray(v)){err(p,'must be an object');return;}
      for(const k of s.required||[])if(!Object.hasOwn(v,k))err(p+'.'+k,'required');
      for(const k of Object.keys(v)){
        if(!Object.hasOwn(s.properties,k)){if(s.additionalProperties===false)err(p+'.'+k,'unknown field');continue;}
        check(v[k],s.properties[k],p+'.'+k);
      }
      return;
    }
    if(s.type==='array'){
      if(!Array.isArray(v)){err(p,'must be an array');return;}
      if(v.length>(s.maxItems??Infinity))err(p,'too many items');
      if(v.length<(s.minItems||0))err(p,'too few items');
      if(s.uniqueItems&&new Set(v.map(x=>JSON.stringify(x))).size!==v.length)err(p,'duplicate items');
      v.forEach((x,i)=>check(x,s.items,p+'['+i+']'));return;
    }
    if(s.type==='string'){
      if(typeof v!=='string'){err(p,'must be a string');return;}
      if(s.minLength&&v.length<s.minLength||s.pattern&&!new RegExp(s.pattern).test(v))err(p,'invalid string');
      if(s.format==='date'&&!evidenceDate(v)||s.format==='uri'&&!evidenceHttps(v))err(p,'invalid '+s.format);
      return;
    }
    if(s.type==='number'||s.type==='integer'){
      if(typeof v!=='number'||!Number.isFinite(v)||s.type==='integer'&&!Number.isSafeInteger(v)){err(p,'must be a finite '+s.type);return;}
      if(s.minimum!==undefined&&v<s.minimum||s.maximum!==undefined&&v>s.maximum||s.exclusiveMinimum!==undefined&&v<=s.exclusiveMinimum)err(p,'number out of range');
      return;
    }
    if(s.type==='boolean'&&typeof v!=='boolean')err(p,'must be boolean');
  }
  check(value,schema,path);return errors;
}

function validateReference(o,c,s,context,issues){
  const check=(ok,field,code,message)=>{if(!ok)issues.push({path:o.id+'.'+field,code,message})};
  const rule=RULES.get(o.seriesCode),indicator=context.indicators[o.indicatorId];
  const suffix=[SOURCE,o.seriesCode,o.economyId,2024].join('.');
  check(rule&&o.referenceMeasure===rule.measure&&o.indicatorId===rule.indicator&&
    o.definitionId===o.indicatorId&&o.scopeKey===rule.scope&&o.methodologyId===rule.method&&
    o.baseYear===rule.baseYear&&o.seasonalAdjustment==='not_applicable'&&o.annualized===null,
    'referenceMeasure','reference_identity','Measure, series, definition and method must agree');
  check(s?.catalogId==='S1'&&s.kind==='dataset'&&s.version===SOURCE&&s.id==='SRC.'+SOURCE&&
    s.publisher==='世界銀行 World Bank'&&s.rights.status==='permitted'&&s.rights.termsUrl==='https://data.worldbank.org/summary-terms-of-use'&&
    s.url==='https://api.worldbank.org/v2/sources/2?format=json'&&s.releaseDate==='2026-12-16'&&
    s.seriesCodes.includes(o.seriesCode)&&o.sourceRef===s.id&&o.id==='OBS.'+suffix,
    'sourceRef','series_ref','Expected the registered WDI dataset and observation identity');
  const url='https://api.worldbank.org/v2/country/'+o.economyId+'/indicator/'+o.seriesCode+'?source=2&date=2024&format=json&footnote=y';
  check(o.citationIds.length===1&&o.citationIds[0]===o.primaryCitationId&&o.primaryCitationId==='CIT.'+suffix&&
    c?.target.kind==='observation'&&c.target.id===o.id&&c.sourceRef===o.sourceRef&&c.role==='supports'&&
    c.locator.kind==='record'&&c.locator.url===url&&c.locator.seriesCode===o.seriesCode&&
    c.locator.economyId===o.economyId&&c.locator.sourceEconomyCode===o.economyId&&
    c.locator.periodStart===o.periodStart&&c.locator.periodEnd===o.periodEnd,
    'primaryCitationId','locator_match','Expected one reciprocal citation for the exact series, economy and period');
  check(rule&&c?.evidenceNote==='World Bank WDI series '+o.seriesCode+'；原始來源：'+rule.attribution+'；原始回應 value='+o.rawValue+'；API obs_status=未明示',
    'primaryCitationId','reference_attribution','Expected the registered original source, raw value and blank-status attribution');
  const fiscal=o.economyId==='IND';
  check(ECONOMIES.includes(o.economyId)&&context.economies.some(e=>e.id===o.economyId)&&o.membershipSetId===null&&
    o.periodNote===(fiscal?'印度國民帳採 4 月至翌年 3 月；WDI 以期內月份較多的曆年標示。':'WDI 年度標籤擬按曆年；待覆核精確期間及例外。')&&
    o.year===2024&&o.periodBasis===(fiscal?'fiscal':'calendar')&&o.periodStart===(fiscal?'2024-04-01':'2024-01-01')&&
    o.periodEnd===(fiscal?'2025-03-31':'2024-12-31')&&o.periodQualification==='reference-period-qualified'&&o.scopeContextSha256!==null,
    'periodQualification','reference_scope','Expected the qualified 2024 national accounts period');
  check(rule&&indicator&&o.frequency===indicator.frequency&&o.priceBasis===indicator.priceBasis&&
    o.unit===indicator.unit&&o.scale===(indicator.scale||indicator.unit)&&o.missingReason===null&&
    Number.isFinite(o.rawValue)&&comparisonFinite(o.value,indicator)&&
    (o.indicatorId!=='services_share'||o.value>=0&&o.value<=100),
    'value','indicator_contract','Expected a finite value within the indicator range and exact unit');
  check(rule&&o.rightsKey===rule.rightsKey,'rightsKey','reference_rights','Expected the registered series rights key');
  if(o.seriesCode===GDP){
    check(o.rawUnit==='美元'&&o.rawScale==='美元'&&o.currency==='USD'&&o.rawValue>=0&&
      o.transformation.kind==='multiply'&&o.transformation.factor===1e-9&&o.rawValue*1e-9===o.value,
      'transformation','conversion','Nominal GDP must convert USD to billions of USD');
    check(o.publicationStatus==='published'&&o.rightsQualification==='exact-redistribution-proof-qualified'&&
      o.rightsProofSha256===GDP_RIGHTS_PROOF,'rightsQualification','reference_rights','Only the historical GDP release can be replayed');
  }else{
    check(o.rawUnit==='%'&&o.rawScale==='%'&&o.unit==='%'&&o.scale==='%'&&o.currency===null&&
      o.transformation.kind==='identity'&&o.transformation.factor===1&&o.rawValue===o.value,
      'transformation','identity','Percentage measures must preserve the original value without scaling');
    check([o,c].every(r=>r?.publicationStatus==='draft'&&r.review===null&&r.publishedAt===null&&r.supersedesId===null)&&
      o.rightsQualification==='redistribution-proof-unresolved'&&o.rightsProofSha256===null,
      'publicationStatus','reference_gate','Percentage records and citations must remain drafts with unresolved redistribution rights');
  }
}

function compileEvidenceBundle(bundle,context){
  const issues=evidenceShape(bundle,SCHEMA).map(e=>({...e,code:'shape'}));
  const empty=()=>({valid:false,issues,observations:{reported:[],estimate:[],forecast:[],source_published:[]},claims:[],sources:[],citations:[]});
  if(issues.length)return empty();
  const {source_published:refs,...legacy}=bundle.observations;
  const citations=new Map(bundle.citations.map(c=>[c.id,c]));
  const ids=new Set();
  for(const r of [...bundle.sources,...bundle.citations,...bundle.claims,...Object.values(bundle.observations).flat()]){
    if(ids.has(r.id))issues.push({path:r.id,code:'duplicate_id',message:'Duplicate record ID'});
    ids.add(r.id);
  }
  if(refs.length&&(bundle.sources.length!==1||bundle.citations.length!==refs.length||bundle.claims.length||Object.values(legacy).some(rs=>rs.length)))
    issues.push({path:'$',code:'reference_isolation',message:'Reference graph must be isolated from formal observations and claims'});
  for(const o of refs)validateReference(o,citations.get(o.primaryCitationId),bundle.sources[0],context,issues);
  if(issues.length)return empty();

  // Only draft-only pairs are omitted. The original v2 compiler checks sources,
  // review dates, rights, citation edges and all historical publication rules.
  const draftCitations=new Set(refs.filter(o=>o.seriesCode!==GDP).map(o=>o.primaryCitationId));
  const previous=r=>({...r,schemaVersion:V2});
  const history=compileV2({schemaVersion:V2,sources:bundle.sources.map(previous),
    citations:bundle.citations.filter(c=>!draftCitations.has(c.id)).map(previous),claims:bundle.claims.map(previous),
    observations:{...Object.fromEntries(Object.entries(legacy).map(([mode,rows])=>[mode,rows.map(previous)])),
      source_published:refs.filter(o=>o.seriesCode===GDP).map(({referenceMeasure,...o})=>previous(o))}},context);
  if(!history.valid)return history;
  const current=r=>({...r,schemaVersion:EVIDENCE_CONTRACT_VERSION});
  const observations=Object.fromEntries(Object.entries(history.observations).map(([mode,rows])=>[mode,rows.map(r=>({
    ...current(r),contractVersion:EVIDENCE_CONTRACT_VERSION,
    ...(mode==='source_published'?{referenceMeasure:referenceMeasureFor(r.seriesCode)}:{})
  }))]));
  return {valid:true,issues,observations,claims:history.claims.map(current),
    sources:history.sources.map(current),citations:history.citations.map(current)};
}

export { EVIDENCE_CONTRACT_VERSION, compileEvidenceBundle, evidenceContext, evidenceJsonSchema, referenceMeasureFor };

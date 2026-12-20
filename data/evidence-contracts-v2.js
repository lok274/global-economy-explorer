import { catalogRepository } from "./repositories/catalog.js";
import { COMPARISON_MEMBERSHIP_SETS, comparisonFinite, comparisonNormalizeObservation } from "./comparison-engine.js";

/* Evidence contracts v2.0.0 (draft registry; not routed) — canonical, JSON-compatible, no external runtime dependencies.
 * Shape definitions are the single source for exported JSON Schema and runtime shape validation.
 * Graph / publication checks are additional; schema success is never source verification. */
const EVIDENCE_CONTRACT_VERSION='2.0.0';
const EVIDENCE_STATES=['planned','draft','reviewed','published','needs_update','retired'];
const EVIDENCE_CLAIM_TYPES=['documented_fact','institutional_rule','reported_experience','source_interpretation','association','supported_mechanism','hypothesis','illustrative_case'];
const evText={type:'string',minLength:1,pattern:'\\S'};
const evId={type:'string',pattern:'^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'};
const evDate={type:'string',format:'date'};
const evUrl={type:'string',format:'uri',pattern:'^https://[^\\s]+$'};
const evNumber={type:'number'};
const evNullable=s=>({anyOf:[s,{type:'null'}]});
const evEnum=(...values)=>({type:'string',enum:values});
const evArray=(items,minItems=0)=>({type:'array',items,minItems,uniqueItems:true});
const evObject=properties=>({type:'object',additionalProperties:false,required:Object.keys(properties),properties});
const evEditorial={
  schemaVersion:{const:EVIDENCE_CONTRACT_VERSION},id:evId,
  publicationStatus:evEnum(...EVIDENCE_STATES),supersedesId:evNullable(evId),
  editor:evText,editedAt:evDate,
  review:evNullable(evObject({reviewer:evText,reviewedAt:evDate,evidenceNote:evText})),
  publishedAt:evNullable(evDate)
};
const EVIDENCE_SCHEMAS={
  Source:evObject({...evEditorial,catalogId:evId,publisher:evText,title:evText,
    kind:evEnum('dataset','report','law','policy','survey','research','archive','methodology','press_release','other'),
    url:evUrl,version:evText,releaseDate:evNullable(evDate),releaseDateReason:evNullable(evText),
    retrievedAt:evDate,scope:evText,language:evText,seriesCodes:evArray(evText),
    rights:evObject({status:evEnum('permitted','restricted','unknown'),termsUrl:evNullable(evUrl),note:evText})}),
  Citation:evObject({...evEditorial,sourceRef:evId,
    target:evObject({kind:evEnum('claim','observation'),id:evId}),
    role:evEnum('supports','context','qualifies','contradicts'),
    locator:evObject({kind:evEnum('series','table','page','article','section','paragraph','record','timestamp','other'),
      reference:evText,url:evNullable(evUrl),seriesCode:evNullable(evText),economyId:evNullable(evId),
      sourceEconomyCode:evNullable(evText),periodStart:evNullable(evDate),periodEnd:evNullable(evDate)}),
    evidenceNote:evText,limitation:evText}),
  Claim:evObject({...evEditorial,workspace:evEnum('formal','illustrative'),claimType:evEnum(...EVIDENCE_CLAIM_TYPES),
    text:evText,economyIds:evArray(evId,1),moduleId:evId,angleIds:evArray(evId),
    scope:evText,periodStart:evNullable(evDate),periodEnd:evNullable(evDate),periodNote:evText,
    citationIds:evArray(evId),observationIds:evArray(evId),
    observationMode:evNullable(evEnum('reported','estimate','forecast','illustrative')),
    limitations:evArray(evText,1),attributedTo:evNullable(evText),
    institution:evNullable(evObject({authority:evText,applicablePopulation:evText,effectiveFrom:evDate,effectiveTo:evNullable(evDate)})),
    survey:evNullable(evObject({population:evText,method:evText,sampleSize:evNullable({type:'integer',minimum:1}),representativenessNote:evText}))}),
  Observation:evObject({...evEditorial,economyId:evId,indicatorId:evId,definitionId:evId,
    status:evEnum('reported','estimate','forecast','illustrative'),year:{type:'integer',minimum:1,maximum:9999},
    periodStart:evNullable(evDate),periodEnd:evNullable(evDate),periodBasis:evEnum('calendar','fiscal','rolling','point_in_time','survey','other'),
    periodNote:evText,frequency:evText,unit:evText,scale:evText,priceBasis:evText,
    currency:evNullable(evText),baseYear:evNullable({type:'integer',minimum:1,maximum:9999}),
    seasonalAdjustment:evEnum('adjusted','unadjusted','not_applicable','unknown'),
    annualized:evNullable({type:'boolean'}),scopeKey:evText,geographyScope:evText,populationScope:evText,
    sectorScope:evText,methodologyId:evText,membershipSetId:evNullable(evId),
    rawValue:evNullable(evNumber),rawUnit:evText,rawScale:evText,value:evNullable(evNumber),
    transformation:evObject({kind:evEnum('identity','multiply'),factor:{type:'number',exclusiveMinimum:0},note:evText}),
    missingReason:evNullable(evText),qualityNotes:evArray(evText),uncertainty:evNullable(evText),
    sourceRef:evNullable(evId),seriesCode:evNullable(evText),citationIds:evArray(evId),primaryCitationId:evNullable(evId)})
};
// Source-published is its own contract, never a synonym for reported.
const REFERENCE_MODE='source_published',REFERENCE_LABEL='來源已刊載・觀測值狀態未標明（不等於實績）';
const refDigest={type:'string',pattern:'^[a-f0-9]{64}$'};
EVIDENCE_SCHEMAS.SourcePublishedObservation=evObject({...EVIDENCE_SCHEMAS.Observation.properties,status:{const:REFERENCE_MODE},
 sourceStatus:{const:''},originalDraftStatus:{const:'reported'},sourceProofSha256:refDigest,rawRecordSha256:refDigest,registeredObservationSha256:refDigest,registeredCitationSha256:refDigest,rightsKey:refDigest,scopeProofKey:refDigest,
 periodQualification:evEnum('reference-period-qualified','reference-period-unresolved','aggregate-membership-unresolved'),
 rightsQualification:evEnum('exact-redistribution-proof-qualified','redistribution-proof-unresolved'),rightsProofSha256:evNullable(refDigest),scopeContextSha256:evNullable(refDigest),
 usage:{const:'reference_only'},classificationLabel:{const:REFERENCE_LABEL}});
const EVIDENCE_BUNDLE_SCHEMA=evObject({
  schemaVersion:{const:EVIDENCE_CONTRACT_VERSION},
  sources:evArray({$ref:'#/$defs/Source'}),citations:evArray({$ref:'#/$defs/Citation'}),
  claims:evArray({$ref:'#/$defs/Claim'}),
  observations:evObject({reported:evArray({$ref:'#/$defs/Observation'}),estimate:evArray({$ref:'#/$defs/Observation'}),forecast:evArray({$ref:'#/$defs/Observation'}),source_published:{...evArray({$ref:'#/$defs/SourcePublishedObservation'}),maxItems:13}})
});
function evidenceJsonSchema(){
  return {$schema:'https://json-schema.org/draft/2020-12/schema',title:'Global Economy Explorer evidence bundle v'+EVIDENCE_CONTRACT_VERSION+' (draft source-published reference lane)',
    description:'Isolated source-published unclassified observations, not actual, estimate or forecast. Draft registry; activation requires a separate policy migration.',
    ...EVIDENCE_BUNDLE_SCHEMA,$defs:EVIDENCE_SCHEMAS};
}
function evidenceDate(v){
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
  const d=new Date(v+'T00:00:00.000Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===v&&v.slice(0,4)!=='0000';
}
function evidenceHttps(v){
  if(typeof v!=='string'||!/^https:\/\/[^\s]+$/.test(v)||/[\\]/.test(v))return false;
  // Accept only a conventional DNS HTTPS hostname; no credentials, whitespace or scheme smuggling.
  const match=/^https:\/\/([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)(?::([0-9]{1,5}))?(?:[/?#]|$)/.exec(v);
  return Boolean(match&&(!match[2]||Number(match[2])>0&&Number(match[2])<=65535));
}
function evidenceShape(value,schema,path='$'){
  const errors=[],err=(p,m)=>errors.push({path:p,message:m});
  function check(v,s,p){
    if(s.$ref){check(v,EVIDENCE_SCHEMAS[s.$ref.split('/').at(-1)],p);return;}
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
function validateEvidenceRecord(kind,record){
  if(!Object.hasOwn(EVIDENCE_SCHEMAS,kind))return [{path:'$',message:'unknown record type'}];
  return evidenceShape(record,EVIDENCE_SCHEMAS[kind]);
}
function evidenceIsPublished(r){return r?.publicationStatus==='published';}
function evidenceIsReviewed(r){return ['reviewed','published'].includes(r?.publicationStatus);}
function evidenceContext(){
  return {catalog:catalogRepository.sourceDirectory(),economies:catalogRepository.listEconomies(),indicators:catalogRepository.indicatorMap(),modules:catalogRepository.listModules(),
    angles:catalogRepository.listResearchAngles(),membershipSets:COMPARISON_MEMBERSHIP_SETS};
}
function evidencePublicationBundle(registry,observations){
  return {schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:registry.sources,citations:registry.citations,claims:registry.claims,observations};
}
function evidenceLocatorText(c){
  const l=c.locator;
  return [l.kind+': '+l.reference,l.seriesCode,l.sourceEconomyCode,l.periodStart&&l.periodEnd?l.periodStart+' 至 '+l.periodEnd:null].filter(Boolean).join(' · ');
}
function compileEvidenceBundle(bundle,context){
  const issues=evidenceShape(bundle,EVIDENCE_BUNDLE_SCHEMA).map(e=>({...e,code:'shape'}));
  const empty=()=>({valid:false,issues,observations:{reported:[],estimate:[],forecast:[],source_published:[]},claims:[],sources:[],citations:[]});
  if(issues.length)return empty();
  const kinds={Source:bundle.sources,Citation:bundle.citations,Claim:bundle.claims,Observation:Object.values(bundle.observations).flat()};
  const maps=Object.fromEntries(Object.entries(kinds).map(([k,rs])=>[k,new Map(rs.map(r=>[r.id,r]))]));
  const add=(r,field,code,message)=>issues.push({path:r.id+'.'+field,code,message});
  const check=(ok,r,field,code,message)=>{if(!ok)add(r,field,code,message);};
  const allIds=new Set();
  for(const [kind,rs] of Object.entries(kinds))for(const r of rs){
    check(!allIds.has(r.id),r,'id','duplicate_id','Duplicate record ID (globally unique required)');
    allIds.add(r.id);
    if(r.review){
      check(r.review.reviewer.trim()!==r.editor.trim(),r,'review','self_review','Reviewer must differ from editor');
      check(r.review.reviewedAt>=r.editedAt,r,'review','review_date','Review predates record edit');
    }
    if(evidenceIsReviewed(r))check(Boolean(r.review),r,'review','review_required','Reviewed/published requires a review record');
    if(evidenceIsPublished(r))check(Boolean(r.publishedAt&&r.review&&r.publishedAt>=r.review.reviewedAt),r,'publishedAt','publish_date','Publication must follow review');
    if(r.supersedesId!==null){
      const prior=maps[kind].get(r.supersedesId);
      check(Boolean(prior&&prior.id!==r.id&&prior.editedAt<=r.editedAt),r,'supersedesId','revision_ref','Superseded record must exist in same entity type and not be newer');
      const seen=new Set([r.id]);let cursor=prior;
      while(cursor){if(seen.has(cursor.id)){add(r,'supersedesId','revision_cycle','Revision chain has a cycle');break;}seen.add(cursor.id);cursor=maps[kind].get(cursor.supersedesId);}
    }
  }
  const sourceKeys=new Set();
  for(const s of bundle.sources){
    check(Object.hasOwn(context.catalog,s.catalogId),s,'catalogId','catalog_ref','Unknown candidate catalogue ID');
    check(s.releaseDate===null?Boolean(s.releaseDateReason):s.releaseDateReason===null,s,'releaseDate','release_date_reason','Unknown release date requires explicit reason; known date requires null reason');
    check(!s.releaseDate||s.retrievedAt>=s.releaseDate,s,'retrievedAt','retrieval_date','Retrieval predates release');
    check(!s.review||s.review.reviewedAt>=s.retrievedAt,s,'review','review_date','Review predates retrieval');
    if(evidenceIsPublished(s))check(s.rights.status==='permitted'&&Boolean(s.rights.termsUrl),s,'rights','rights_gate','Publication requires recorded permitted use and terms URL');
    const key=JSON.stringify([s.catalogId,s.version]);
    if(evidenceIsPublished(s)){check(!sourceKeys.has(key),s,'version','duplicate_source_version','One published source release per catalogue ID/version');sourceKeys.add(key);}
  }
  const ecoIds=new Set(context.economies.map(e=>e.id)),moduleIds=new Set(context.modules.map(m=>m.id)),angleIds=new Set(context.angles.map(a=>a.id));
  function compatiblePeriod(r,start,end,field){
    check((start===null)===(end===null)&&(!start||start<=end),r,field,'period','Periods must be paired and ordered');
  }
  for(const c of bundle.citations){
    const s=maps.Source.get(c.sourceRef);
    const target=maps[c.target.kind==='claim'?'Claim':'Observation'].get(c.target.id);
    check(Boolean(s),c,'sourceRef','source_ref','Citation source release does not exist');
    check(Boolean(target&&target.citationIds.includes(c.id)),c,'target','target_ref','Citation must be referenced back by target');
    compatiblePeriod(c,c.locator.periodStart,c.locator.periodEnd,'locator.period');
    if(c.locator.economyId)check(ecoIds.has(c.locator.economyId),c,'locator.economyId','economy_ref','Unknown locator economy');
    if(evidenceIsPublished(c)){
      check(evidenceIsPublished(s),c,'sourceRef','source_gate','Published citation requires published source');
      check(Boolean(!s||c.publishedAt>=s.publishedAt),c,'publishedAt','publish_order','Citation publication predates source');
      check(Boolean(!s||!c.review||!s.review||c.review.reviewedAt>=s.review.reviewedAt),c,'review','review_order','Citation review predates source review');
    }
  }
  function targetCitations(r,kind){
    const cs=r.citationIds.map(id=>maps.Citation.get(id));
    cs.forEach((c,i)=>check(Boolean(c&&c.target.kind===kind&&c.target.id===r.id),r,'citationIds['+i+']','citation_ref','Missing or misdirected citation'));
    if(evidenceIsPublished(r)){
      check(cs.length>0&&cs.every(evidenceIsPublished),r,'citationIds','citation_gate','Published record needs published citations');
      check(cs.every(c=>!c||r.publishedAt>=c.publishedAt),r,'publishedAt','publish_order','Record publication predates citations');
      check(cs.every(c=>!c||!c.review||!r.review||r.review.reviewedAt>=c.review.reviewedAt),r,'review','review_order','Record review predates citation review');
    }
    return cs.filter(Boolean);
  }
  const naturalKeys=new Set();
  const projections={reported:[],estimate:[],forecast:[],source_published:[]};
  for(const [mode,records] of Object.entries(bundle.observations))for(const o of records){
    check(o.status===mode,o,'status','partition','Status differs from partition; illustrative forbidden in official bundle');
    const ec=context.economies.find(e=>e.id===o.economyId),ind=Object.hasOwn(context.indicators,o.indicatorId)?context.indicators[o.indicatorId]:null;
    check(Boolean(ec),o,'economyId','economy_ref','Unknown economy');
    check(Boolean(ind&&o.definitionId===o.indicatorId),o,'indicatorId','indicator_ref','Unknown / mismatched indicator definition');
    compatiblePeriod(o,o.periodStart,o.periodEnd,'period');
    check(o.periodStart!==null&&o.periodEnd!==null&&o.year>=Number(o.periodStart.slice(0,4))&&o.year<=Number(o.periodEnd.slice(0,4)),o,'year','year_period','Official observation requires actual period and its reference year');
    check(o.value===null?o.rawValue===null&&Boolean(o.missingReason):o.rawValue!==null&&o.missingReason===null,o,'value','null_policy','Missing requires both values null and explicit reason; zero is not missing');
    if(o.transformation.kind==='identity')check(o.transformation.factor===1&&o.rawUnit===o.unit&&o.rawScale===o.scale&&o.rawValue===o.value,o,'transformation','identity','Identity requires equal raw and normalized units/scales/values');
    if(o.transformation.kind==='multiply'&&o.value!==null&&o.rawValue!==null){
      const computed=o.rawValue*o.transformation.factor;
      check(Number.isFinite(computed)&&Math.abs(computed-o.value)<=1e-10*Math.max(1,Math.abs(computed),Math.abs(o.value)),o,'transformation','conversion','Recorded value must equal rawValue × factor (floating point tolerance)');
    }
    if(ind){
      check(o.unit===ind.unit&&o.scale===(ind.scale||ind.unit)&&o.priceBasis===ind.priceBasis&&o.frequency===ind.frequency,o,'unit','indicator_contract','Indicator contract mismatch');
      if(o.value!==null)check(comparisonFinite(o.value,ind),o,'value','value_range','Value violates indicator range or negative-value rule');
    }
    if(ec?.entityType==='regional_aggregate')check(context.membershipSets[o.membershipSetId]?.aggregateId===ec.id,o,'membershipSetId','membership','Regional aggregate requires registered composition');
    else check(o.membershipSetId===null,o,'membershipSetId','membership','Non-aggregate must not claim aggregate composition');
    const s=maps.Source.get(o.sourceRef),cs=targetCitations(o,'observation'),primary=cs.find(c=>c.id===o.primaryCitationId);
    check(Boolean(s&&o.seriesCode&&s.seriesCodes.includes(o.seriesCode)),o,'sourceRef','series_ref','Source release must contain exact series code');
    check(Boolean(primary&&primary.sourceRef===o.sourceRef&&primary.role==='supports'&&['series','table','record'].includes(primary.locator.kind)&&
      primary.locator.seriesCode===o.seriesCode&&primary.locator.economyId===o.economyId&&primary.locator.sourceEconomyCode&&primary.locator.periodStart===o.periodStart&&primary.locator.periodEnd===o.periodEnd),o,'primaryCitationId','locator_match','Primary supporting citation must identify source, series, economy code and exact period');
    if(mode===REFERENCE_MODE){
      check(o.seriesCode==='NY.GDP.MKTP.CD'&&o.year===2024&&o.indicatorId==='gdp_nominal'&&o.sourceStatus===''&&o.originalDraftStatus==='reported'&&o.usage==='reference_only'&&o.classificationLabel===REFERENCE_LABEL&&Number.isFinite(o.rawValue)&&Number.isFinite(o.value)&&o.rawValue*1e-9===o.value&&o.transformation.factor===1e-9&&o.currency==='USD',o,'status','reference_identity','Source-published reference must be an exact numeric WDI GDP pilot reference');
      check(o.periodQualification==='reference-period-qualified'?(o.scopeContextSha256!==null&&o.membershipSetId===null):o.scopeContextSha256===null,o,'periodQualification','reference_scope','Qualified period requires exact scoped evidence; aggregate references remain unresolved');
      check(o.rightsQualification==='exact-redistribution-proof-qualified'?o.rightsProofSha256!==null:o.rightsProofSha256===null,o,'rightsQualification','reference_rights','Qualified rights require proof digest');
      if(evidenceIsPublished(o)){
        check(o.periodQualification==='reference-period-qualified'&&o.rightsQualification==='exact-redistribution-proof-qualified'&&o.membershipSetId===null&&Boolean(s&&evidenceIsPublished(s)&&s.releaseDate&&s.releaseDate>=o.periodEnd),o,'publicationStatus','reference_gate','Published reference requires rights, exact period, dated source and no aggregate');
      }
    }
    if(evidenceIsPublished(o)){
      check(Boolean(s&&evidenceIsPublished(s)&&s.releaseDate),o,'sourceRef','source_gate','Published observation requires a published, dated source release');
      check(o.status!=='reported'||Boolean(s?.releaseDate&&o.periodEnd&&s.releaseDate>=o.periodEnd),o,'periodEnd','reported_period','Reported release cannot precede reference period end');
      check(mode===REFERENCE_MODE||Boolean(ind&&s&&Array.isArray(ind.comparisonSeries)&&ind.comparisonSeries.some(m=>m.sourceId===s.catalogId&&m.seriesCode===o.seriesCode&&m.methodologyId===o.methodologyId&&m.scopeKey===o.scopeKey)),o,'seriesCode','series_mapping','No approved indicator/series/method/scope mapping');
      const key=JSON.stringify([o.sourceRef,o.economyId,o.indicatorId,o.seriesCode,o.periodStart,o.periodEnd,o.scopeKey,o.methodologyId,o.status]);
      check(!naturalKeys.has(key),o,'id','duplicate_observation','Duplicate published observation key');naturalKeys.add(key);
      if(s&&primary){
        const record={...o,observationId:o.id,sourceId:s.catalogId,sourceOrg:s.publisher,sourceVersion:s.version,
          sourceUrl:primary.locator.url||s.url,releaseDate:s.releaseDate,retrievedAt:s.retrievedAt,
          citationLocator:evidenceLocatorText(primary),contractVersion:EVIDENCE_CONTRACT_VERSION,
          sourceTitle:s.title,sourceLandingUrl:s.url,sourceRightsStatus:s.rights.status,sourceRightsTermsUrl:s.rights.termsUrl,sourceRightsNote:s.rights.note,
          citationRole:primary.role,citationLocatorKind:primary.locator.kind,sourceEconomyCode:primary.locator.sourceEconomyCode,
          citationExactUrl:primary.locator.url,citationEvidenceNote:primary.evidenceNote,citationLimitation:primary.limitation};
        // Retain explicit missing reason. A finite official value must also pass existing comparison engine.
        if(ec&&ind&&mode!==REFERENCE_MODE){
          const normalized=comparisonNormalizeObservation(record,ec,ind,context.catalog,context.membershipSets);
          check(normalized.valid,o,'value','comparison_contract',normalized.reason||'Invalid comparison contract');
        }
        projections[mode].push(record);
      }
    }
  }
  for(const c of bundle.claims){
    check(c.workspace==='formal'&&c.claimType!=='illustrative_case'&&c.observationMode!=='illustrative',c,'workspace','claim_partition','Teaching claims must stay outside formal registry');
    check(c.economyIds.every(id=>ecoIds.has(id)),c,'economyIds','economy_ref','Unknown economy');
    check(moduleIds.has(c.moduleId)&&c.angleIds.every(id=>angleIds.has(id)),c,'moduleId','research_ref','Unknown module or research angle');
    compatiblePeriod(c,c.periodStart,c.periodEnd,'period');
    if(c.claimType==='institutional_rule')check(Boolean(c.institution&&(!c.institution.effectiveTo||c.institution.effectiveFrom<=c.institution.effectiveTo)),c,'institution','institution_metadata','Institutional rule requires authority, population and valid effective dates');
    if(c.claimType==='reported_experience')check(Boolean(c.survey),c,'survey','survey_metadata','Experience requires population, method and representation limit');
    if(c.claimType==='source_interpretation')check(Boolean(c.attributedTo),c,'attributedTo','attribution','Interpretation must name its author');
    const cs=targetCitations(c,'claim');
    if(evidenceIsPublished(c)&&c.claimType!=='hypothesis')check(cs.some(x=>x.role==='supports'),c,'citationIds','support_required','Published assertions need supporting citation; context alone is insufficient');
    check(c.observationIds.length?Boolean(c.observationMode):c.observationMode===null,c,'observationMode','claim_mode','Observation references require a single explicit data mode');
    for(const id of c.observationIds){
      const o=maps.Observation.get(id);
      check(Boolean(o&&o.status===c.observationMode&&c.economyIds.includes(o.economyId)),c,'observationIds','observation_ref','Unknown or mismatched observation mode/economy');
      if(evidenceIsPublished(c))check(Boolean(evidenceIsPublished(o)&&o.value!==null),c,'observationIds','observation_gate','Published claim cannot rely on unpublished or missing observations');
    }
  }
  if(issues.length)return empty();
  return {valid:true,issues,observations:projections,claims:bundle.claims.filter(evidenceIsPublished),
    sources:bundle.sources.filter(evidenceIsPublished),citations:bundle.citations.filter(evidenceIsPublished)};
}
function evidenceClaimDetails(c){
  return [c.institution?'主管機關：'+c.institution.authority+'；適用人群：'+c.institution.applicablePopulation+'；生效：'+c.institution.effectiveFrom+' 至 '+(c.institution.effectiveTo||'未指定終止日期'):null,
    c.survey?'調查：'+c.survey.population+'；'+c.survey.method+'；樣本：'+(c.survey.sampleSize??'未提供')+'；'+c.survey.representativenessNote:null,
    c.attributedTo?'具名來源解讀：'+c.attributedTo:null,
    c.observationIds.length?'相關觀測 ID（'+c.observationMode+'）：'+c.observationIds.join('、'):null].filter(Boolean);
}

export { EVIDENCE_CONTRACT_VERSION, compileEvidenceBundle, evidenceClaimDetails, evidenceContext, evidenceHttps, evidenceJsonSchema, evidenceLocatorText, evidencePublicationBundle };

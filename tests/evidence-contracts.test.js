// node tests/evidence-contracts.test.js — shape, graph, publication & output (synthetic fixtures ONLY).
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].at(-1)[1].split('// Static shell bindings')[0];
const code=["data/csv-export.js","data/research-angles.js","data/research-coverage.js","coverage-matrix.js","data/acceptance-release.js","data/acceptance-reviews.js","data/comparison-engine.js","data/research-progress.js","data/catalog.js","data/illustrative-profiles.js","data/illustrative-research.js","data/official-observations.js","data/evidence-registry.js","data/evidence-contracts.js","data/evidence-ui.js","data/observation-repository.js","data/m12-retrieval.js"].map(read).join('\n')+'\n'+inline;
const result=new Function('schemaText',code+`
const assert=(condition,label)=>{if(!condition)throw Error(label);};
let checks=0;
const ok=(condition,label)=>{assert(condition,label);checks++};
const clone=value=>JSON.parse(JSON.stringify(value));
ok(JSON.stringify(evidenceJsonSchema(),null,2)+'\\n'===schemaText,'JSON Schema synchronized with runtime');
const context=evidenceContext(),ind=INDICATORS.gdp_growth;
const sourceCode='SYN_DATASET';
const syntheticIndicator={...ind,comparisonSeries:[{sourceId:sourceCode,seriesCode:'TEST_GROWTH',methodologyId:'synthetic_method',scopeKey:'synthetic_scope'}]};
const ctx={...context,catalog:{...context.catalog,[sourceCode]:{org:'Synthetic publisher, not an institution'}},indicators:{...context.indicators,gdp_growth:syntheticIndicator}};
const editorial=id=>({schemaVersion:EVIDENCE_CONTRACT_VERSION,id,publicationStatus:'published',supersedesId:null,
 editor:'Synthetic Editor',editedAt:'2026-12-14',review:{reviewer:'Synthetic Reviewer',reviewedAt:'2026-12-15',evidenceNote:'Synthetic test only'},publishedAt:'2026-12-16'});
const source={...editorial('SRC.TEST.2024.v1'),catalogId:sourceCode,publisher:'Synthetic publisher (test only)',title:'Synthetic test release',kind:'dataset',
 url:'https://example.org/synthetic-release',version:'synthetic-v1',releaseDate:'2025-01-15',releaseDateReason:null,retrievedAt:'2026-12-14',scope:'Synthetic sample, not real statistics',language:'en',seriesCodes:['TEST_GROWTH'],rights:{status:'permitted',termsUrl:'https://example.org/test-terms',note:'Synthetic fixture only'}};
const observation=(id,economyId,value,status='reported')=>({...editorial(id),economyId,indicatorId:'gdp_growth',definitionId:'gdp_growth',status,year:2024,
 periodStart:'2024-01-01',periodEnd:'2024-12-31',periodBasis:'calendar',periodNote:'Synthetic calendar year',frequency:ind.frequency,unit:ind.unit,scale:ind.scale||ind.unit,priceBasis:ind.priceBasis,
 currency:null,baseYear:null,seasonalAdjustment:'not_applicable',annualized:null,scopeKey:'synthetic_scope',geographyScope:'Synthetic geography',populationScope:'All synthetic people',sectorScope:'Synthetic economy',methodologyId:'synthetic_method',membershipSetId:null,
 rawValue:value,rawUnit:ind.unit,rawScale:ind.scale||ind.unit,value,transformation:{kind:'identity',factor:1,note:'No conversion'},missingReason:value===null?'Synthetic missing reason':null,qualityNotes:['Synthetic test only'],uncertainty:null,
 sourceRef:source.id,seriesCode:'TEST_GROWTH',citationIds:['CIT.'+id],primaryCitationId:'CIT.'+id});
const citation=(o)=>({...editorial('CIT.'+o.id),sourceRef:source.id,target:{kind:'observation',id:o.id},role:'supports',locator:{kind:'series',reference:'Synthetic table cell',url:'https://example.org/test-cell',seriesCode:o.seriesCode,economyId:o.economyId,sourceEconomyCode:'TEST-'+o.economyId,periodStart:o.periodStart,periodEnd:o.periodEnd},evidenceNote:'Synthetic evidence',limitation:'Not real evidence'});
const a=observation('OBS.TEST.HKG','HKG',0),b=observation('OBS.TEST.SGP','SGP',-0.5);
const est=observation('OBS.TEST.EST','HKG',1,'estimate'),fc=observation('OBS.TEST.FC','HKG',2,'forecast');
const claim={...editorial('CLM.TEST'),workspace:'formal',claimType:'documented_fact',text:'Synthetic test claim only, not real-world information',economyIds:['HKG'],moduleId:'D06',angleIds:['D13'],
 scope:'Synthetic geography',periodStart:'2024-01-01',periodEnd:'2024-12-31',periodNote:'Synthetic year',citationIds:['CIT.CLM.TEST'],observationIds:[a.id],observationMode:'reported',limitations:['Synthetic test, not a real claim'],attributedTo:null,institution:null,survey:null};
const claimCit={...editorial('CIT.CLM.TEST'),sourceRef:source.id,target:{kind:'claim',id:claim.id},role:'supports',locator:{kind:'section',reference:'Synthetic test section',url:null,seriesCode:null,economyId:'HKG',sourceEconomyCode:null,periodStart:null,periodEnd:null},evidenceNote:'Synthetic evidence text',limitation:'Not real evidence'};
const good={schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[source],citations:[citation(a),citation(b),citation(est),citation(fc),claimCit],claims:[claim],
 observations:{reported:[a,b],estimate:[est],forecast:[fc]}};
const result=compileEvidenceBundle(good,ctx);
ok(result.valid,JSON.stringify(result.issues));
ok(result.observations.reported.length===2&&result.observations.estimate.length===1&&result.observations.forecast.length===1,'status partitions');
ok(result.observations.reported[0].sourceRef===source.id&&result.observations.reported[0].sourceId===sourceCode&&result.observations.reported[0].sourceVersion===source.version&&result.observations.reported[0].primaryCitationId==='CIT.'+a.id&&result.observations.reported[0].retrievedAt===source.retrievedAt,'exact provenance projected');
ok(result.claims.length===1&&result.citations.length===5,'claims and citations pass');
const scoped=isolateObservationEconomies({mode:'reported',identities:ECONOMY_IDENTITIES,illustrativeEconomies:ECONOMIES,officialObservations:result.observations});
const aligned=compareEconomySeries({economyIds:['HKG','SGP'],indicatorId:'gdp_growth',dataMode:'reported',mode:'common',economies:scoped,indicators:ctx.indicators,sources:ctx.catalog,years:YEARS});
ok(aligned.rankingAllowed&&aligned.rows[0].value===0&&aligned.rows[1].value===-0.5,'valid synthetic zero/negative compatible observation');
ok(aligned.rows[0].observationId===a.id&&aligned.rows[0].sourceRef===source.id&&aligned.rows[0].primaryCitationId==='CIT.'+a.id,'provenance retained in normalized row');
const csv=comparisonCsv(aligned,ctx.catalog);
ok(csv.includes('Observation_ID')&&csv.includes('Primary_Citation_ID')&&csv.includes(a.id)&&csv.includes('Synthetic table cell')&&csv.includes('Raw_Value'),'CSV provenance plus raw value');
ok(comparisonRowSource(aligned.rows[0]).includes('CIT.'+a.id),'UI exact citation');
function reject(label,mutate,code){
 const x=clone(good);mutate(x);const p=compileEvidenceBundle(x,ctx);
 ok(!p.valid&&p.issues.some(i=>i.code===code)&&p.observations.reported.length===0&&p.claims.length===0,label+': '+JSON.stringify(p.issues));
}
reject('required field',x=>delete x.sources[0].retrievedAt,'shape');
reject('invalid calendar date',x=>x.sources[0].releaseDate='2025-02-30','shape');
reject('unsafe URL',x=>x.sources[0].url='https://user@example.org/test','shape');
reject('unknown extra field',x=>x.claims[0].untyped='test','shape');
reject('wrong contract version',x=>x.schemaVersion='2','shape');
reject('unregistered catalogue ID',x=>x.sources[0].catalogId='UNKNOWN','catalog_ref');
reject('self review',x=>x.sources[0].review.reviewer=x.sources[0].editor,'self_review');
reject('stale review',x=>x.sources[0].editedAt='2026-12-17','review_date');
reject('unverified rights',x=>x.sources[0].rights.status='unknown','rights_gate');
reject('draft source',x=>x.sources[0].publicationStatus='draft','source_gate');
reject('unknown source',x=>x.citations[0].sourceRef='UNKNOWN','source_ref');
reject('publication missing review',x=>x.claims[0].review=null,'review_required');
reject('citation not published',x=>x.citations[0].publicationStatus='reviewed','citation_gate');
reject('citation wrong target',x=>x.citations[0].target.id=b.id,'target_ref');
reject('citation wrong series',x=>x.citations[0].locator.seriesCode='OTHER','locator_match');
reject('citation wrong economy',x=>x.citations[0].locator.economyId='SGP','locator_match');
reject('citation wrong period',x=>x.citations[0].locator.periodStart='2024-02-01','locator_match');
reject('source released before reported period end',x=>x.sources[0].releaseDate='2024-11-01','reported_period');
reject('unknown observation',x=>x.claims[0].observationIds=['UNKNOWN'],'observation_ref');
reject('claim wrong observation mode',x=>x.claims[0].observationMode='forecast','observation_ref');
reject('claim wrong economy',x=>x.claims[0].economyIds=['SGP'],'observation_ref');
reject('claim citation context not support',x=>x.citations.at(-1).role='context','support_required');
reject('institution without authority metadata',x=>x.claims[0].claimType='institutional_rule','institution_metadata');
reject('reported experience without survey metadata',x=>x.claims[0].claimType='reported_experience','survey_metadata');
reject('interpretation without author',x=>x.claims[0].claimType='source_interpretation','attribution');
reject('illustrative claim',x=>x.claims[0].workspace='illustrative','claim_partition');
reject('illustrative observation',x=>x.observations.reported[0].status='illustrative','partition');
reject('wrong period',x=>x.observations.reported[0].periodEnd='2023-12-31','period');
reject('invalid missing',x=>x.observations.reported[0].value=null,'null_policy');
reject('wrong transform',x=>x.observations.reported[0].value=12,'identity');
reject('non-approved mapping',x=>x.observations.reported[0].methodologyId='other','series_mapping');
reject('duplicate ID',x=>x.observations.reported.push({...x.observations.reported[0],qualityNotes:[] }),'duplicate_id');
reject('invalid supersession link',x=>x.sources[0].supersedesId='UNKNOWN','revision_ref');
reject('revision cycle',x=>x.sources[0].supersedesId=source.id,'revision_cycle');
reject('invalid source scope',x=>x.sources[0].scope='   ','shape');
const missing=clone(good);missing.claims=[];missing.citations=missing.citations.filter(c=>c.target.kind!=='claim');
Object.assign(missing.observations.reported[0],{rawValue:null,value:null,missingReason:'Synthetic missing'});
const mp=compileEvidenceBundle(missing,ctx);
ok(mp.valid&&mp.observations.reported[0].value===null&&mp.observations.reported[0].missingReason==='Synthetic missing','explicit null preserved');
const draft=clone(good);draft.claims=[];draft.citations=draft.citations.filter(c=>c.target.kind!=='claim');draft.observations.reported[0].publicationStatus='draft';
ok(compileEvidenceBundle(draft,ctx).valid&&compileEvidenceBundle(draft,ctx).observations.reported.length===1,'draft valid but withheld');
const converted=clone(good);Object.assign(converted.observations.reported[1],{rawValue:-5,rawUnit:'synthetic units',rawScale:'synthetic scale',transformation:{kind:'multiply',factor:0.1,note:'Synthetic documented conversion'}});
const cp=compileEvidenceBundle(converted,ctx);
ok(cp.valid&&cp.observations.reported[1].rawValue===-5&&cp.observations.reported[1].value===-0.5,'transformation raw/normalized preserve');
// Full frontend path with canonical synthetic publication, then restore the real registry.
const priorCache=cachedEvidencePublication,priorMapping=ind.comparisonSeries;
SOURCES[sourceCode]=ctx.catalog[sourceCode];ind.comparisonSeries=syntheticIndicator.comparisonSeries;
cachedEvidencePublication=result;
try{
 state.compareIds=['HKG','SGP'];state.compareIndicator='gdp_growth';state.compareDataMode='reported';state.compareYearMode='common';
 ok(latestObservation('HKG','gdp_growth','reported').observationId===a.id,'repository integration selects published observation');
 ok(latestObservation('HKG','gdp_growth','estimate').observationId===est.id,'repository estimate isolated');
 ok(latestObservation('HKG','gdp_growth','forecast').observationId===fc.id,'repository forecast isolated');
 ok(latestObservation('HKG','gdp_growth','illustrative').status==='illustrative','repository demo unchanged');
 ok(getCurrentComparison().rankingAllowed,'actual frontend cross-economy adapter consumes publication');
 ok(renderPublishedClaims('HKG','reported').includes(claim.id)&&!renderPublishedClaims('HKG','estimate').includes(claim.id),'claim rendering bound to observation mode');
 ok(buildM12MarkdownReport().includes(claim.id)&&buildM12MarkdownReport().includes(claimCit.id)&&buildM12MarkdownReport().includes(a.id),'report includes exact claim and observation citations');
}finally{cachedEvidencePublication=priorCache;if(priorMapping===undefined)delete ind.comparisonSeries;else ind.comparisonSeries=priorMapping;delete SOURCES[sourceCode];}
const prod=getEvidencePublication();
ok(prod.valid,'current production bundle structurally valid');
ok(prod.claims.every(c=>c.workspace==='formal')&&Object.values(prod.observations).flat().every(o=>o.status!=='illustrative'),'production cannot publish teaching');
ok(renderEvidenceRegistryStatus().includes('data-evidence-registry="valid"'),'publication registry status UI');
return {checks,contractVersion:EVIDENCE_CONTRACT_VERSION,productionPublished:{sources:prod.sources.length,citations:prod.citations.length,claims:prod.claims.length,observations:Object.values(prod.observations).flat().length},syntheticOnly:true};
`)(read('schemas/evidence-bundle.schema.json'));
console.log('Evidence contract tests passed. '+JSON.stringify(result,null,2));

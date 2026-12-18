const {runSiteTest}=require('./esm-harness');
(async()=>{
// End-to-end contract tests, using a strict quote-aware parser and synthetic canonical evidence only.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),html=read('index.html');
function parseCsv(text){
  if(text[0]!=='\uFEFF')throw Error('Missing UTF-8 BOM');
  let i=1,rows=[],row=[];
  while(i<text.length){
    if(text[i++]!=='"')throw Error('Expected quoted field');
    let field='',closed=false;
    while(i<text.length){const c=text[i++];if(c!=='"'){field+=c;continue;}if(text[i]==='"'){field+='"';i++;continue;}closed=true;break;}
    if(!closed)throw Error('Unclosed field');
    row.push(field);
    if(i===text.length){rows.push(row);break;}
    if(text[i]===','){i++;continue;}
    if(text.slice(i,i+2)!=='\r\n')throw Error('Expected comma or CRLF');
    i+=2;rows.push(row);row=[];
  }
  const header=rows.shift();
  if(!header||new Set(header).size!==header.length||rows.some(r=>r.length!==header.length))throw Error('Malformed table');
  return {header,rows,objects:rows.map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]])))};
}
const report=await runSiteTest(String.raw`
let checks=0;
const ok=(pass,message)=>{checks++;if(!pass)throw Error(message);};
const rejects=(fn,label)=>{let blocked=false;try{fn();}catch(e){blocked=true;}ok(blocked,label);};
const copy=x=>JSON.parse(JSON.stringify(x)), date=new Date('2026-12-18T12:34:56.789Z');
const opts={date};
ok(CSV_EXPORT_SCHEMA_VERSION==='1.0.0','CSV helper schema version');
ok(COMPARISON_ENGINE_VERSION==='2.3','comparison engine version');
const dangerous=['=1+1','+cmd','-1','@SUM(A1)','  =1','\tcmd','\rfoo','\nfoo','\u200B=1','\uFEFF+1','\u202E@SUM(1)','＝1','＋1','－1','＠x'];
const escaped=parseCsv(csvSerialize(['Value'],dangerous.map(x=>[x]))).objects;
ok(escaped.every((row,i)=>row.Value==="'"+dangerous[i]),'spreadsheet formula injection incl whitespace/control/fullwidth');
const roundTrip=parseCsv(csvSerialize(['Text','Value','Boolean','Missing'],[['香港, "資料"\r\n第二行',-5.25,false,null],['雪\n雨',0,true,'null']]));
ok(roundTrip.rows[0][0]==='香港, "資料"\r\n第二行'&&roundTrip.rows[0][1]==='-5.25'&&roundTrip.rows[0][2]==='false'&&roundTrip.rows[0][3]===''&&roundTrip.rows[1][1]==='0'&&roundTrip.rows[1][3]==='null','Unicode/comma/quote/newline, numeric zero/negative and null round trip');
for(const bad of [NaN,Infinity,-Infinity,{},['a'],'bad\u0000text'])rejects(()=>csvSerialize(['Value'],[[bad]]),'reject invalid cell '+String(bad));
rejects(()=>csvSerialize(['A','A'],[[1,2]]),'duplicate header');rejects(()=>csvSerialize(['A'],[[1,2]]),'ragged row');
const prod=getEvidencePublication();ok(prod.valid,'production registry passes');
const ctx=evidenceContext(),ind=INDICATORS.gdp_growth,sourceCode='SYN_CSV';
const syntheticInd={...ind,comparisonSeries:[{sourceId:sourceCode,seriesCode:'CSV_GROWTH',methodologyId:'csv_test',scopeKey:'csv_scope'}]};
const fixtureCtx={...ctx,catalog:{...ctx.catalog,[sourceCode]:{org:'Synthetic, not real'}},indicators:{...ctx.indicators,gdp_growth:syntheticInd}};
const ed=id=>({schemaVersion:EVIDENCE_CONTRACT_VERSION,id,publicationStatus:'published',supersedesId:null,editor:'Test editor',editedAt:'2026-12-14',review:{reviewer:'Test reviewer',reviewedAt:'2026-12-15',evidenceNote:'Synthetic only'},publishedAt:'2026-12-16'});
const src={...ed('SRC.CSV'),catalogId:sourceCode,publisher:'Synthetic publisher',title:'Synthetic report, "revision"',kind:'dataset',url:'https://example.org/test',version:'synthetic-v1',releaseDate:'2025-01-15',releaseDateReason:null,retrievedAt:'2026-12-14',scope:'Synthetic',language:'en',seriesCodes:['CSV_GROWTH'],rights:{status:'permitted',termsUrl:'https://example.org/test-terms',note:'Synthetic only'}};
const obs=(id,economyId,value,status='reported',year=2024)=>({...ed('OBS.CSV.'+id),economyId,indicatorId:'gdp_growth',definitionId:'gdp_growth',status,year,periodStart:year+'-01-01',periodEnd:year+'-12-31',periodBasis:'calendar',periodNote:'Synthetic period',frequency:ind.frequency,unit:ind.unit,scale:ind.scale||ind.unit,priceBasis:ind.priceBasis,currency:null,baseYear:null,seasonalAdjustment:'not_applicable',annualized:null,scopeKey:'csv_scope',geographyScope:'Synthetic geography',populationScope:'Synthetic population',sectorScope:'Synthetic sectors',methodologyId:'csv_test',membershipSetId:null,rawValue:value,rawUnit:ind.unit,rawScale:ind.scale||ind.unit,value,transformation:{kind:'identity',factor:1,note:'Synthetic calculation'},missingReason:value===null?'Source explicitly says missing, "reason"':null,qualityNotes:['Synthetic only','測試逗號, 換行\n備註'],uncertainty:null,sourceRef:src.id,seriesCode:'CSV_GROWTH',citationIds:['CIT.CSV.'+id],primaryCitationId:'CIT.CSV.'+id});
const cit=o=>({...ed(o.primaryCitationId),sourceRef:src.id,target:{kind:'observation',id:o.id},role:'supports',locator:{kind:'table',reference:'Synthetic table, cell 1',url:'https://example.org/cell',seriesCode:o.seriesCode,economyId:o.economyId,sourceEconomyCode:'TEST-'+o.economyId,periodStart:o.periodStart,periodEnd:o.periodEnd},evidenceNote:'=SYNTHETIC, not evidence',limitation:'Synthetic only'});
const a=obs('A','HKG',0),b=obs('B','SGP',-0.123456789),missing=obs('C','DEU',null),est=obs('EST','HKG',2,'estimate'),fc=obs('FC','HKG',3,'forecast');
const bundle={schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[src],citations:[a,b,missing,est,fc].map(cit),claims:[],observations:{reported:[a,b,missing],estimate:[est],forecast:[fc]}};
const publication=compileEvidenceBundle(bundle,fixtureCtx);ok(publication.valid,JSON.stringify(publication.issues));
const compare=(ids,mode='manual',year=2024,dataMode='reported',pub=publication)=>compareEconomySeries({economyIds:ids,indicatorId:'gdp_growth',mode,manualYear:year,dataMode,economies:isolateObservationEconomies({mode:dataMode,identities:ECONOMY_IDENTITIES,illustrativeEconomies:ECONOMIES,officialObservations:pub.observations}),indicators:fixtureCtx.indicators,sources:fixtureCtx.catalog,years:YEARS});
function parsed(result,pub=publication){
 const file=comparisonCsvDocument(result,fixtureCtx.catalog,{date,publication:pub}),p=parseCsv(file.csv);
 ok(p.header.length===COMPARISON_CSV_HEADER.length&&p.rows.length===result.rows.length&&p.objects.every((r,i)=>r.Economy_ID===result.rows[i].economy.id&&r.Row_Number===String(i+1)&&r.Export_Row_Count===String(result.rows.length)&&r.Exported_At_UTC===date.toISOString()&&r.CSV_Schema_Version===CSV_EXPORT_SCHEMA_VERSION),'exact rows/version/time/order');
 return {...file,...p};
}
const reported=compare(['SGP','HKG']);let out=parsed(reported);
ok(out.kind==='reported_comparison'&&out.filename.includes('reported_comparison_gdp_growth_reported_manual_year-2024_SGP-HKG')&&out.filename.endsWith('20261218T123456Z.csv'),'stable filename classification and order');
ok(out.objects[0].Value==='-0.123456789'&&out.objects[1].Value==='0'&&out.objects[0].Raw_Value==='-0.123456789','no display rounding or zero substitution');
ok(out.objects[0].Requested_Year==='2024'&&out.objects[0].Observation_Year==='2024'&&out.objects[0].Period_Start==='2024-01-01'&&out.objects[0].Alignment_Year==='2024','requested vs observation period');
ok(out.objects[0].Source_Release_ID===src.id&&out.objects[0].Primary_Citation_ID===b.primaryCitationId&&out.objects[0].Source_Rights_Status==='permitted'&&out.objects[0].Source_Rights_Terms_URL===src.rights.termsUrl&&out.objects[0].Source_Economy_Code==='TEST-SGP',' exact source, rights, locator');
ok(out.objects[0].Evidence_Registry_Status==='validated_registry'&&out.objects[0].Citation_Evidence_Note.startsWith("'=")&&JSON.parse(out.objects[0].Quality_Notes_JSON)[1].includes('\n'),'registry and safe multiline structured metadata');
ok(out.objects[0].Sample_Rank==='2'&&out.objects[1].Sample_Rank==='1'&&out.objects.every(r=>r.Aggregation_Allowed==='false'),'sample rank only, no totals');
const explicit=compare(['HKG','DEU']);out=parsed(explicit);
ok(out.kind==='diagnostic'&&out.objects[1].Value==='null'&&out.objects[1].Raw_Value==='null'&&out.objects[1].Row_Origin==='explicit_source_null'&&out.objects[1].Data_Status==='missing'&&out.objects[1].Observation_Status==='reported'&&out.objects[1].Observation_ID===missing.id&&out.objects[1].Missing_Reason.includes('Source explicitly'),'explicit source null retains actual provenance without ranking');
ok(explicit.rows[1].periodStart==='2024-01-01'&&comparisonRowSource(explicit.rows[1]).includes('來源明示缺失'),'UI and CSV show same explicit null evidence');
out=parsed(compare(['HKG','SGP'],'manual',1995));
ok(out.kind==='diagnostic'&&out.objects.every(r=>r.Value==='null'&&r.Requested_Year==='1995'&&r.Year_Label==='1995'&&r.Observation_Year===''&&r.Source_ID===''&&r.Observation_ID===''&&r.Metadata_Origin==='indicator_catalogue_hint'&&r.Sample_Rank==='null'),'requested absent year has no invented provenance');
out=parsed(compare(['HKG','SGP'],'latest'));
ok(out.kind==='diagnostic'&&out.objects.every(r=>r.Requested_Year===''&&r.Alignment_Year===''&&r.Comparison_Allowed==='false'&&r.Sample_Rank==='null'&&r.Observation_Year==='2024'),'latest context only, observed year retained');
for(const mode of ['estimate','forecast']){
 out=parsed(compare(['HKG','SGP'],'manual',2024,mode));
 ok(out.kind===mode+'_diagnostic'&&out.objects.every(r=>r.Data_Mode===mode&&r.Sample_Rank==='null')&&out.objects[1].Value==='null','isolated '+mode);
}
out=parsed(compare(['HKG','SGP'],'manual',2024,'illustrative'),undefined);
ok(out.kind==='illustrative'&&out.objects.every(r=>r.Export_Use==='teaching_only_not_official'&&r.Source_ID===''&&r.Source_Release_ID===''&&r.Observation_ID===''&&r.Observation_Year===''&&r.Evidence_Registry_Status==='not_applicable'),'illustrative explicitly separate; no fake source or period');
// Known regional overlap stays a diagnostic even when descriptive comparison is permitted.
const eu={...obs('EU','EUU',3),membershipSetId:'EU27_2020'},de=obs('DE','DEU',4);
const overlapPublication=compileEvidenceBundle({...bundle,citations:[eu,de].map(cit),observations:{reported:[eu,de],estimate:[],forecast:[]}},fixtureCtx);
ok(overlapPublication.valid,'regional synthetic evidence valid');
const overlap=compare(['EUU','DEU'],'manual',2024,'reported',overlapPublication);
out=parsed(overlap,overlapPublication);
ok(out.kind==='diagnostic'&&out.objects.every(r=>r.Sample_Rank==='null'&&JSON.parse(r.Overlap_Diagnostics_JSON).length===1&&r.Aggregation_Allowed==='false'),'overlap diagnostic even with both values');
// Different actual period, same label is not a full comparison file.
const shifted={...b,periodStart:'2024-02-01',periodEnd:'2024-12-31'};
const different=compileEvidenceBundle({...bundle,citations:[a,shifted].map(cit),observations:{reported:[a,shifted],estimate:[],forecast:[]}},fixtureCtx);
ok(different.valid,'synthetic shifted period');
out=parsed(compare(['HKG','SGP'],'manual',2024,'reported',different),different);
ok(out.kind==='diagnostic'&&out.objects.every(r=>r.Comparison_Allowed==='false'&&r.Sample_Rank==='null'),'same label different actual period is diagnostic');
const commonGap=compare(['HKG','SGP'],'common',2024,'reported',different);out=parsed(commonGap,different);
ok(out.objects.every(r=>r.Value==='null'&&r.Requested_Year===''&&r.Observation_Year===''&&r.Missing_Kind==='no_common_compatible_period'),'common-period gap not invented observations');
const bad=copy(reported);bad.rows[0].status='illustrative';rejects(()=>parsed(bad),'reject mixed statuses');
const badYear=copy(reported);badYear.rows[0].year=2023;rejects(()=>parsed(badYear),'reject substituted year');
const badKind=copy(reported);badKind.exportKind='illustrative';rejects(()=>parsed(badKind),'reject wrong filename class');
const badValue=copy(reported);badValue.rows[0].value=4;rejects(()=>parsed(badValue),'reject forged observation/rank');
const badSource=copy(reported);badSource.rows[0].sourceRightsStatus='unknown';rejects(()=>parsed(badSource),'reject unsupported usage rights');
const badScope=copy(reported);badScope.rows[0].geographyScope='Forged';rejects(()=>parsed(badScope),'reject mutated provenance');
const noSource=copy(reported);noSource.rows[0].primaryCitationId=null;rejects(()=>parsed(noSource),'reject missing primary citation');
rejects(()=>parsed(compare(['HKG','HKG'])),'reject blocked result');
const empty=compileEvidenceBundle({schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}},ctx);
testEvidenceCache.value=empty;
let live=alignComparisonSeries(['HKG','SGP'],'gdp_growth','common',2024,'reported');
out=parseCsv(comparisonCsvDocument(live,SOURCES,{date,publication:empty}).csv);
ok(out.objects.every(r=>r.Value==='null'&&r.Export_Kind==='diagnostic'&&r.Candidate_Source_URL&&r.Source_URL===''),'candidate links remain candidate');
testEvidenceCache.value={valid:false,issues:[{message:'synthetic failure'}],observations:{reported:[],estimate:[],forecast:[]},sources:[],citations:[],claims:[]};
live=alignComparisonSeries(['HKG','SGP'],'gdp_growth','manual',2024,'reported');
out=parseCsv(comparisonCsvDocument(live,SOURCES,{date,publication:testEvidenceCache.value}).csv);
ok(out.objects.every(r=>r.Evidence_Registry_Status==='registry_blocked'&&r.Missing_Kind==='registry_blocked'&&r.Value==='null'),'blocked registry exports diagnosis only');
testEvidenceCache.value=empty;
const all=getResearchCoverage().cells,complete=researchCoverageCsvDocument(all,{date}),full=parseCsv(complete.csv);
ok(complete.rowCount===1300&&full.rows.length===all.length&&full.header.length===COVERAGE_CSV_HEADER.length&&full.objects.every(r=>r.Export_Kind==='coverage_index'&&r.Export_Scope==='all'&&r.Is_Statistical_Observation==='false'),'all coverage scope and row count');
ok(full.objects.filter(r=>r.Full_Review_Completed==='true').length===coverageCounts(all).reviewed&&full.objects.some(r=>r.Review_Level==='partial'&&r.Reviewed_Source_Scope==='partial_basic_review'),'partial review not full evidence');
const filters={economy:'IDN',query:'X09'},cells=filterResearchCoverage(filters).matchingCells;
const filtered=researchCoverageCsvDocument(cells,{date,scope:'filtered',filters}),subset=parseCsv(filtered.csv);
ok(subset.rows.length===1&&subset.objects[0].Coverage_Record_ID==='X09:IDN'&&JSON.parse(subset.objects[0].Filters_JSON).economy==='IDN'&&subset.objects[0].Export_Scope==='filtered','filtered export contains every matching cell and filter metadata');
rejects(()=>researchCoverageCsvDocument(all,{date,scope:'filtered',filters}),'reject misleading filtered scope');
rejects(()=>researchCoverageCsvDocument([],{date,scope:'filtered',filters:{query:'not-a-real-angle'}}),'no header-only misleading empty export');
// Exercise both UI download handlers with the same Blob serialization and browser download boundary.
let downloaded=[],toasts=[],activeBlob,link;
const Blob=class {constructor(parts,options){this.parts=parts;this.options=options;}};
const URL={createObjectURL(blob){activeBlob=blob;return 'blob:test';},revokeObjectURL(){}};
const document={getElementById:()=>null,body:{appendChild(){}},createElement:()=>{link={click(){downloaded.push({name:this.download,blob:activeBlob});},remove(){}};return link;}};
const setTimeout=fn=>fn();
Object.assign(globalThis,{document,Blob,URL,setTimeout});
testToast.value=text=>toasts.push(text);
if(!updateState({compareIds:['HKG','SGP']},'test/setup'))throw Error('invalid test state: compareIds');if(!updateState({compareIndicator:'gdp_growth'},'test/setup'))throw Error('invalid test state: compareIndicator');if(!updateState({compareYearMode:'manual'},'test/setup'))throw Error('invalid test state: compareYearMode');if(!updateState({compareManualYear:1995},'test/setup'))throw Error('invalid test state: compareManualYear');if(!updateState({compareDataMode:'reported'},'test/setup'))throw Error('invalid test state: compareDataMode');
ok(exportCompareCsv()&&downloaded.length===1&&downloaded[0].name.includes('diagnostic')&&downloaded[0].blob.options.type==='text/csv;charset=utf-8'&&parseCsv(downloaded[0].blob.parts[0]).objects.length===2&&toasts.at(-1).includes('已開始下載'),'comparison UI downloads exact result: '+toasts.at(-1)+' '+downloaded.length);
if(!updateState({coverageFilters:{economy:'IDN',query:'X09'}},'test/setup'))throw Error('invalid test state: coverageFilters');
ok(downloadResearchCoverage('filtered')&&downloaded.length===2&&downloaded[1].name.includes('coverage-index_filtered')&&parseCsv(downloaded[1].blob.parts[0]).objects.length===1,'coverage UI downloads filtered result');
if(!updateState({coverageFilters:{query:'not-a-real-angle'}},'test/setup'))throw Error('invalid test state: coverageFilters');
ok(downloadResearchCoverage('filtered')===null&&downloaded.length===2,'empty result cannot trigger a download');
return {checks,comparisonColumns:COMPARISON_CSV_HEADER.length,coverageColumns:COVERAGE_CSV_HEADER.length,coverageRows:complete.rowCount,engine:COMPARISON_ENGINE_VERSION,csvVersion:CSV_EXPORT_SCHEMA_VERSION,syntheticOnly:true};
`,["parseCsv","html"],[parseCsv,html]);
console.log('CSV export contract tests passed. '+JSON.stringify(report,null,2));

})().catch(error=>{console.error(error);process.exitCode=1;});

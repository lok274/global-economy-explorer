import { publicationIndex } from "./repositories/publication-index.js";
import { ACCEPTANCE_RELEASE_ID } from "./acceptance-release.js";
import { COMPARISON_DATA_MODES, COMPARISON_ENGINE_VERSION, comparisonDate, comparisonExpectedExportKind, comparisonText, comparisonValidManualYear } from "./comparison-engine.js";

/* Shared CSV contract for M03 comparison and M06 coverage. No network, no external dependencies. */
const CSV_EXPORT_SCHEMA_VERSION='1.0.0';
function csvSafeCell(value){
  if(value===null||value===undefined)return '""';
  if(typeof value==='number'){
    if(!Number.isFinite(value))throw Error('CSV 不允許非有限數值。');
    return '"'+String(Object.is(value,-0)?0:value)+'"';
  }
  if(typeof value==='boolean')return '"'+String(value)+'"';
  if(typeof value!=='string')throw Error('CSV 欄位須為文字、數字、布林值或空值。');
  if(value.includes('\u0000'))throw Error('CSV 文字含不合法 NUL 字元。');
  // Test a normalized copy only: preserve the original text. Include whitespace/control,
  // invisible formatting, and fullwidth formula starters. Numeric negatives are not text.
  const probe=value.normalize('NFKC');
  const danger=/^[\s\p{Cc}\p{Cf}]*[=+\-@]/u.test(probe)||/^[\t\r\n]/.test(value);
  const safe=danger?"'"+value:value;
  return '"'+safe.replace(/"/g,'""')+'"';
}
function csvSerialize(header,rows){
  if(!Array.isArray(header)||!header.length||new Set(header).size!==header.length||header.some(h=>typeof h!=='string'||!/^[A-Za-z][A-Za-z0-9_]*$/.test(h)))throw Error('CSV 欄名無效或重複。');
  if(!Array.isArray(rows)||rows.some(r=>!Array.isArray(r)||r.length!==header.length))throw Error('CSV 欄位數不一致。');
  return '\uFEFF'+[header,...rows].map(r=>r.map(csvSafeCell).join(',')).join('\r\n');
}
function csvTimestamp(date=new Date()){
  if(!(date instanceof Date)||!Number.isFinite(date.valueOf()))throw Error('無效匯出日期。');
  return date.toISOString();
}
function csvReleaseId(){return typeof ACCEPTANCE_RELEASE_ID==='string'?ACCEPTANCE_RELEASE_ID:'unversioned';}
function csvJson(value){return JSON.stringify(value);}
function csvNumericOrNull(value){if(value===null||value===undefined)return 'null';if(typeof value!=='number'||!Number.isFinite(value))throw Error('數值欄不符合 CSV 契約。');return value;}
function csvFilename(parts,date=new Date()){
  const timestamp=csvTimestamp(date).replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const clean=value=>String(value??'unknown').replace(/[^A-Za-z0-9_.-]+/g,'_').replace(/^\.+|\.+$/g,'').slice(0,80)||'unknown';
  return ['gese',...parts.map(clean),'csv-v'+CSV_EXPORT_SCHEMA_VERSION,timestamp].join('_')+'.csv';
}
function downloadCsvFile(csv,filename){
  if(typeof Blob==='undefined'||typeof URL==='undefined'||typeof URL.createObjectURL!=='function'||typeof document==='undefined')throw Error('瀏覽器不支援本機 CSV 下載。');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  try{
    link.href=url;link.download=filename;document.body.appendChild(link);link.click();
  }finally{
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
}

const COMPARISON_CSV_HEADER=Object.freeze([
  'Economy_ID','Economy_Name','Entity_Type','Indicator_ID','Indicator_Name','Unit','Scale','Price_Basis','Frequency','Alignment_Mode','Data_Mode','Year_Label','Period_Start','Period_End','Period_Label','Value','Data_Status','Comparison_Status','Ranking_Allowed','Aggregation_Allowed','Source_ID','Source_Org','Source_URL','Series_Code','Source_Version','Release_Date','Candidate_Source_ID','Candidate_Series_Code','Scope_Key','Geography_Scope','Methodology_ID','Membership_Set','Missing_Reason','Warnings','Export_Kind','Engine_Version','Observation_ID','Source_Release_ID','Primary_Citation_ID','Citation_IDs','Citation_Locator','Retrieved_Date','Raw_Value','Raw_Unit','Raw_Scale','Transformation_Kind','Transformation_Factor','Transformation_Note','Period_Basis','Currency','Base_Year','Seasonal_Adjustment','Annualized','Population_Scope','Sector_Scope','Quality_Notes','Uncertainty','Contract_Version',
  'CSV_Schema_Version','Exported_At_UTC','App_Release_ID','Row_Number','Export_Row_Count','Selected_Economy_IDs_JSON','Requested_Year','Alignment_Year','Observation_Year','Common_Year_Labels_JSON','Has_Common_Compatible_Period','Comparison_Allowed','Valid_Value_Count','Missing_Value_Count','Row_Origin','Observation_Status','Missing_Kind','Metadata_Origin','Sample_Rank','Export_Use','Export_Rule','Overlap_Diagnostics_JSON','Warnings_JSON','Candidate_Source_URL','Candidate_Geography_Note','Evidence_Registry_Status','Citation_IDs_JSON','Quality_Notes_JSON','Observation_Period_Note','Observation_Publication_Status','Observation_Published_At','Observation_Reviewed_At','Source_Title','Source_Landing_URL','Source_Rights_Status','Source_Rights_Terms_URL','Source_Rights_Note','Citation_Role','Citation_Locator_Kind','Source_Economy_Code','Citation_Exact_URL','Citation_Evidence_Note','Citation_Limitation'
]);
function comparisonExportUse(kind){
  return ({reported_comparison:'compatible_reported_comparison',diagnostic:'reported_context_or_gap_only',estimate_diagnostic:'estimate_only_not_reported',forecast_diagnostic:'forecast_only_not_reported',illustrative:'teaching_only_not_official'})[kind];
}
function validateComparisonCsv(result,publication){
  const require=(pass,message)=>{if(!pass)throw Error('CSV 匯出已阻止：'+message);};
  require(result&&Array.isArray(result.rows)&&result.rows.length>=2&&result.rows.length<=4&&result.status!=='blocked','需要 2–4 個有效比較對象。');
  require(Object.hasOwn(COMPARISON_DATA_MODES,result.dataMode)&&['common','manual','latest'].includes(result.mode),'未知資料模式或期間規則。');
  require(result.version===COMPARISON_ENGINE_VERSION&&result.indicator?.id===result.indicatorId,'比較引擎版本或指標不一致。');
  require(Array.isArray(result.overlaps)&&Array.isArray(result.warnings)&&Array.isArray(result.commonYears)&&Array.isArray(result.rankings),'缺少比較診斷。');
  require(new Set(result.rows.map(r=>r.economy?.id)).size===result.rows.length&&result.rows.every(r=>typeof r.economy?.id==='string'&&r.economy.id.length),'對象重複或無效。');
  require(result.exportKind===comparisonExpectedExportKind(result),'匯出類型與比較結果不相符。');
  require(result.aggregationAllowed===false,'禁止直接加總。');
  require(result.mode!=='manual'||comparisonValidManualYear(result.requestedYear)&&result.yearUsed===result.requestedYear,'指定年份不一致。');
  require(result.mode==='manual'||result.requestedYear===null,'非手動模式不可聲稱指定年份。');
  require(result.mode!=='latest'||!result.comparisonAllowed&&!result.rankingAllowed&&result.yearUsed===null,'各自最新不能標示同期間比較。');
  const count=result.rows.filter(r=>r.value!==null).length;
  require(result.validCount===count,'可用數值筆數與結果不一致。');
  require(!result.rankingAllowed||result.exportKind==='reported_comparison','不合資格的排名。');
  require(result.rankingAllowed?result.rankings.length===count&&new Set(result.rankings.map(r=>r.economyId)).size===count:result.rankings.length===0,'排名與允許狀態不一致。');
  const expectedRanks=result.rows.slice().sort((a,b)=>b.value-a.value||a.economy.id.localeCompare(b.economy.id));
  if(result.rankingAllowed)for(const ranking of result.rankings){
    const row=expectedRanks.find(r=>r.economy.id===ranking.economyId);
    require(Boolean(row)&&ranking.value===row.value&&ranking.rank===expectedRanks.findIndex(r=>r.value===row.value)+1,'排名與當前觀測不一致。');
  }
  for(const row of result.rows){
    require(row.dataMode===result.dataMode,'混合資料模式。');
    require(row.value===null||typeof row.value==='number'&&Number.isFinite(row.value),'非有限或非數字的觀測。');
    require(row.value===null?row.status==='missing'&&row.rawValue===null&&typeof row.missingReason==='string'&&row.missingReason.trim().length:row.status===result.dataMode&&row.missingReason===null,'缺失值與資料狀態不一致。');
    require(result.mode!=='manual'||row.year===result.requestedYear,'手動年份不能借用其他年份。');
    require(Array.isArray(row.citationIds)&&Array.isArray(row.qualityNotes),'引用或品質欄格式無效。');
    const hasEvidence=row.rowOrigin==='published_observation'||row.rowOrigin==='explicit_source_null';
    if(result.dataMode==='illustrative'){
      require(!hasEvidence&&(row.value===null?row.rowOrigin==='unavailable'&&row.observationStatus===null:row.rowOrigin==='illustrative_snapshot'&&row.observationStatus==='illustrative'&&row.rawValue===row.value)&&row.observationYear===null&&!row.sourceId&&!row.sourceRef&&!row.observationId&&!row.primaryCitationId&&!row.citationIds.length&&!row.periodStart&&!row.periodEnd,'示範值不得冒認正式來源。');
    }else if(row.value!==null||hasEvidence){
      require(hasEvidence&&row.observationStatus===result.dataMode&&row.observationPublicationStatus==='published'&&
        (row.value===null?row.rowOrigin==='explicit_source_null':row.rowOrigin==='published_observation')&&
        comparisonValidManualYear(row.observationYear)&&row.observationYear===row.year&&comparisonDate(row.periodStart)&&comparisonDate(row.periodEnd)&&row.periodStart<=row.periodEnd&&
        [row.observationId,row.sourceRef,row.sourceId,row.sourceOrg,row.sourceUrl,row.sourceVersion,row.seriesCode,row.primaryCitationId,row.citationLocator,row.sourceRightsTermsUrl,row.sourceEconomyCode,row.contractVersion].every(comparisonText)&&
        row.citationIds.includes(row.primaryCitationId)&&row.sourceRightsStatus==='permitted'&&/^https:\/\/[^\s]+$/i.test(row.sourceRightsTermsUrl)&&
        comparisonDate(row.releaseDate)&&comparisonDate(row.retrievedAt)&&comparisonDate(row.observationPublishedAt)&&comparisonDate(row.observationReviewedAt)&&
        (row.value===null||typeof row.rawValue==='number'&&Number.isFinite(row.rawValue)), '正式狀態觀測缺少發布、來源、原值、權限或精確引證。');
      if(publication!==undefined){
        const actual=publicationIndex(publication).observation(result.dataMode,row.observationId);
        require(Boolean(actual)&&['economyId','indicatorId','status','year','value','rawValue','periodStart','periodEnd','sourceRef','sourceId','sourceVersion','sourceOrg','sourceUrl','seriesCode','primaryCitationId','citationLocator','releaseDate','retrievedAt','sourceRightsStatus','sourceRightsTermsUrl','sourceEconomyCode','sourceTitle','sourceLandingUrl','sourceRightsNote','citationRole','citationLocatorKind','citationExactUrl','citationEvidenceNote','citationLimitation','unit','scale','priceBasis','frequency','rawUnit','rawScale','scopeKey','geographyScope','methodologyId','membershipSetId','currency','baseYear','seasonalAdjustment','annualized','populationScope','sectorScope','periodBasis','uncertainty','publicationStatus','publishedAt','periodNote'].every(k=>{
          const expected=k==='economyId'?row.economy.id:k==='indicatorId'?result.indicatorId:k==='status'?row.observationStatus:k==='publicationStatus'?row.observationPublicationStatus:k==='publishedAt'?row.observationPublishedAt:k==='periodNote'?row.observationPeriodNote:row[k];return actual[k]===expected;
        })&&JSON.stringify(actual.citationIds)===JSON.stringify(row.citationIds)&&JSON.stringify(actual.qualityNotes)===JSON.stringify(row.qualityNotes)&&JSON.stringify(actual.transformation)===JSON.stringify(row.transformation)&&actual.review?.reviewedAt===row.observationReviewedAt,'觀測與當前已發布登記冊不一致。');
      }
    }else{
      require(row.rowOrigin==='unavailable'&&row.value===null&&!row.sourceId&&!row.sourceRef&&!row.observationId&&!row.primaryCitationId&&!row.citationIds.length&&!row.periodStart&&!row.periodEnd,'無觀測的診斷不可標示實際引證。');
    }
  }
  return true;
}
function comparisonCsvRows(result,sources,{date=new Date(),publication}={}){
  validateComparisonCsv(result,publication);
  const timestamp=csvTimestamp(date),selected=result.rows.map(r=>r.economy.id),count=result.validCount;
  const mode=result.dataMode,registry=mode==='illustrative'?'not_applicable':publication===undefined?'projection_only':publication.valid?'validated_registry':'registry_blocked';
  const rows=result.rows.map((r,i)=>{
    const sourced=r.rowOrigin==='published_observation'||r.rowOrigin==='explicit_source_null';
    const origin=sourced?'published_observation':r.rowOrigin==='illustrative_snapshot'?'illustrative_catalogue':'indicator_catalogue_hint';
    const missingKind=r.missingKind==='no_eligible_observation'&&result.mode==='common'&&r.latestHint?'no_common_compatible_period':r.missingKind;
    const rank=result.rankingAllowed?result.rankings.find(x=>x.economyId===r.economy.id)?.rank:null;
    return [r.economy.id,r.economy.name,r.economy.entityTypeLabel||r.economy.entityType,result.indicatorId,result.indicator.name,r.unit,r.scale,r.priceBasis,r.frequency,result.mode,mode,r.year,r.periodStart,r.periodEnd,r.periodLabel,csvNumericOrNull(r.value),r.status,result.status,result.rankingAllowed,result.aggregationAllowed,r.sourceId,r.sourceOrg,r.sourceUrl,r.seriesCode,r.sourceVersion,r.releaseDate,r.targetSourceId,r.targetSeriesCode,r.scopeKey,r.geographyScope,r.methodologyId,r.membershipSetId,r.missingReason,result.warnings.join(' | '),result.exportKind,result.version,r.observationId,r.sourceRef,r.primaryCitationId,r.citationIds.join(' | '),r.citationLocator,r.retrievedAt,csvNumericOrNull(r.rawValue),r.rawUnit,r.rawScale,r.transformation?.kind,r.transformation?.factor,r.transformation?.note,r.periodBasis,r.currency,r.baseYear,r.seasonalAdjustment,r.annualized,r.populationScope,r.sectorScope,r.qualityNotes.join(' | '),r.uncertainty,r.contractVersion,
      CSV_EXPORT_SCHEMA_VERSION,timestamp,csvReleaseId(),i+1,result.rows.length,csvJson(selected),result.requestedYear,result.yearUsed,r.observationYear,csvJson(result.commonYears),result.hasCommonYear,result.comparisonAllowed,count,result.rows.length-count,r.rowOrigin,r.observationStatus,missingKind,origin,csvNumericOrNull(rank),comparisonExportUse(result.exportKind),result.ruleText,csvJson(result.overlaps),csvJson(result.warnings),sources?.[r.targetSourceId]?.url||null,r.economy.scopeNote||null,registry,csvJson(r.citationIds),csvJson(r.qualityNotes),r.observationPeriodNote,r.observationPublicationStatus,r.observationPublishedAt,r.observationReviewedAt,r.sourceTitle,r.sourceLandingUrl,r.sourceRightsStatus,r.sourceRightsTermsUrl,r.sourceRightsNote,r.citationRole,r.citationLocatorKind,r.sourceEconomyCode,r.citationExactUrl,r.citationEvidenceNote,r.citationLimitation];
  });
  return rows;
}
function comparisonCsvDocument(result,sources,{date=new Date(),publication}={}){
  const rows=comparisonCsvRows(result,sources,{date,publication}),selected=result.rows.map(r=>r.economy.id),mode=result.dataMode;
  const period=result.mode==='manual'?'year-'+result.requestedYear:result.mode==='common'?(result.yearUsed?'aligned-'+result.yearUsed:'no-common'):'individual-latest';
  return {csv:csvSerialize(COMPARISON_CSV_HEADER,rows),filename:csvFilename([result.exportKind,result.indicatorId,mode,result.mode,period,selected.join('-')],date),rowCount:rows.length,kind:result.exportKind};
}

// Exact existing CSV table projection, intentionally excluding the two volatile export metadata
// columns. Only the receipt service hashes these strings; they are never imported or rendered.
function comparisonFingerprintMaterial(result,sources,{publication}={}){
  const positions=COMPARISON_CSV_HEADER.map((h,i)=>['Exported_At_UTC','App_Release_ID'].includes(h)?-1:i).filter(i=>i!==-1);
  const header=positions.map(i=>COMPARISON_CSV_HEADER[i]);
  const rows=comparisonCsvRows(result,sources,{date:new Date('2000-01-01T00:00:00.000Z'),publication}).map(row=>positions.map(i=>row[i]));
  return {table:csvSerialize(header,rows),rows:rows.map((row,i)=>({economyId:result.rows[i].economy.id,table:csvSerialize(header,[row])}))};
}

function comparisonCsv(result,sources,options={}){
  return comparisonCsvDocument(result,sources,options).csv;
}

export { COMPARISON_CSV_HEADER, CSV_EXPORT_SCHEMA_VERSION, comparisonCsv, comparisonCsvDocument, comparisonFingerprintMaterial, csvFilename, csvJson, csvNumericOrNull, csvReleaseId, csvSerialize, csvTimestamp, downloadCsvFile };

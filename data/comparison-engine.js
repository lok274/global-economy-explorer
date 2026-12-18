/* Versioned, pure M03 quantitative comparison engine (agent.md §6.1–6.5).
 * Legacy scalar snapshots are explicitly illustrative; target sources are not observation provenance.
 * No imputation, silent conversion, cross-status mixing, automatic aggregation or global ranking.
 */
const COMPARISON_ENGINE_VERSION='2.2';
const COMPARISON_DATA_MODES=Object.freeze({
  reported:'正式已公布統計',estimate:'機構估計',forecast:'預測',illustrative:'教學示範'
});
// EUU represents the fixed EU27_2020 statistical composition (B03), including backcast periods.
// This is a composition set, not a claim each country was an EU member in every historical year.
const COMPARISON_MEMBERSHIP_SETS=Object.freeze({
  EU27_2020:{aggregateId:'EUU',sourceId:'B03',basis:'固定 EU27_2020 成員組成；歷史回算須使用同一組成',
    members:['AUT','BEL','BGR','HRV','CYP','CZE','DNK','EST','FIN','FRA','DEU','GRC','HUN','IRL','ITA','LVA','LTU','LUX','MLT','NLD','POL','PRT','ROU','SVK','SVN','ESP','SWE']}
});
const COMPARISON_NATIONAL_ACCOUNTS=new Set(['gdp_nominal','gdp_pc_ppp','gdp_growth','services_share','household_cons_gdp_pct','gross_savings_gdp_pct']);
const COMPARISON_FISCAL_INDICATORS=new Set(['gov_debt_gdp_pct','tax_revenue_gdp_pct','indirect_tax_share_pct']);
// ISO Gregorian year-label bounds; data availability is a separate question.
function comparisonValidManualYear(year){return Number.isInteger(year)&&year>=1&&year<=9999;}
function comparisonDate(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s;
}
function comparisonText(x){return typeof x==='string'&&x.trim().length>0;}
function comparisonFinite(v,indicator){
  if(typeof v!=='number'||!Number.isFinite(v)||(!indicator.allowNegative&&v<0))return false;
  if(/0[–-]100/.test(indicator.unit)&&v>100)return false;
  if(/0[–-]1(?:\b|[^0-9])/.test(indicator.unit)&&v>1)return false;
  return true;
}
function comparisonSourcePriority(ind,sourceId){
  const ordered=Array.isArray(ind.sourcePriority)?ind.sourcePriority:[ind.sourceId];
  const i=ordered.indexOf(sourceId);return i<0?ordered.length:i;
}
function comparisonLegacyValue(ec,ind,year){
  const raw=ec.observations?.[ind.id]?.[year];
  const reason=ec.missingReasons?.[ind.id+':'+year];
  const valid=comparisonFinite(raw,ind);
  return {economyId:ec.id,indicatorId:ind.id,year,value:valid?raw:null,status:'illustrative',
    reason:valid?null:reason||(raw===null||raw===undefined?'此年沒有原型觀測值。':'原型數值無效（非有限數字或超出指標尺度）。'),
    periodLabel:year+' 年示範標籤（實際起訖未核）',periodStart:null,periodEnd:null,frequency:ind.frequency,
    unit:ind.unit,priceBasis:ind.priceBasis,scale:ind.scale||ind.unit,definitionId:ind.id,scopeKey:null,
    geographyScope:ec.scopeNote||'統計地理範圍待核',sourceId:null,sourceUrl:null,seriesCode:null,sourceVersion:null,
    releaseDate:null,targetSourceId:ind.sourceId||null,targetSeriesCode:ind.seriesCode||null,groupKey:'demo:'+year,sourcePriority:0,rawValue:valid?raw:null};
}
// Structured observations are opt-in, per economy: comparisonObservations[indicatorId] = [...];
// All required fields below are evidence metadata, not synthesized from the indicator's target catalogue.
function comparisonNormalizeObservation(raw,ec,ind,sources,sets){
  if(!raw||typeof raw!=='object')return {valid:false,reason:'觀測記錄格式無效'};
  const status=raw.status;
  if(!['reported','estimate','forecast'].includes(status))return {valid:false,reason:'不屬正式觀測狀態'};
  if(raw.indicatorId!==ind.id||raw.economyId!==ec.id)return {valid:false,reason:'觀測對象或指標識別不一致'};
  if(!comparisonFinite(raw.value,ind))return {valid:false,reason:raw.missingReason||'缺失、非有限數值或尺度無效'};
  if(raw.definitionId!==ind.id||raw.unit!==ind.unit||raw.priceBasis!==ind.priceBasis||raw.frequency!==ind.frequency||raw.scale!==(ind.scale||ind.unit))
    return {valid:false,reason:'指標定義、單位、價格基礎、頻率或尺度不符合契約；不自動轉換'};
  if(!Number.isInteger(raw.year)||!comparisonDate(raw.periodStart)||!comparisonDate(raw.periodEnd)||raw.periodStart>raw.periodEnd||
     raw.year<Number(raw.periodStart.slice(0,4))||raw.year>Number(raw.periodEnd.slice(0,4)))return {valid:false,reason:'未具有效的實際期間及年份標籤'};
  if(!comparisonText(raw.scopeKey)||!comparisonText(raw.geographyScope)||!comparisonText(raw.methodologyId))
    return {valid:false,reason:'缺少統計範圍、母體、地理範圍或方法識別'};
  if(!sources[raw.sourceId]||!comparisonText(raw.seriesCode)||!comparisonText(raw.sourceVersion)||
     !/^https:\/\/[^\s]+$/i.test(raw.sourceUrl||'')||!comparisonDate(raw.releaseDate))
    return {valid:false,reason:'缺少正式來源、系列、版本、發佈日期或可追查網址'};
  if(!Array.isArray(ind.comparisonSeries)||!ind.comparisonSeries.some(s=>s.sourceId===raw.sourceId&&s.seriesCode===raw.seriesCode&&s.methodologyId===raw.methodologyId&&s.scopeKey===raw.scopeKey))
    return {valid:false,reason:'來源系列尚未登記經確認的指標／統計契約映射'};
  if(ec.entityType==='regional_aggregate'&&(!sets[raw.membershipSetId]||sets[raw.membershipSetId].aggregateId!==ec.id))
    return {valid:false,reason:'區域聚合缺少可追查且相容的成員組成'};
  // Use the exact reference period + strict harmonised contract and same source release.
  // The year label is not itself a proof of identical dates.
  const groupKey=JSON.stringify([raw.periodStart,raw.periodEnd,raw.definitionId,raw.unit,raw.scale,raw.priceBasis,
    raw.frequency,raw.scopeKey,raw.methodologyId,raw.sourceId,raw.seriesCode,raw.sourceVersion,raw.sourceRef||null,raw.releaseDate,raw.periodBasis||null,raw.currency??null,raw.baseYear??null,raw.seasonalAdjustment||null,raw.annualized??null,status]);
  return {valid:true,observation:{...raw,periodLabel:raw.periodStart+' 至 '+raw.periodEnd,
    groupKey,sourcePriority:comparisonSourcePriority(ind,raw.sourceId),targetSourceId:ind.sourceId||null,targetSeriesCode:ind.seriesCode||null,
    rawValue:Object.hasOwn(raw,'rawValue')?raw.rawValue:raw.value,reason:null}};
}
function comparisonCandidateOrder(a,b){
  const cmp=(x,y)=>x<y?-1:x>y?1:0;
  return a.sourcePriority-b.sourcePriority || cmp(b.releaseDate||'',a.releaseDate||'') || cmp(b.periodEnd||'',a.periodEnd||'') ||
    cmp(a.groupKey,b.groupKey) || cmp(a.sourceUrl||'',b.sourceUrl||'') || a.value-b.value;
}
function comparisonLatestOrder(a,b){return (b.periodEnd||String(b.year)).localeCompare(a.periodEnd||String(a.year))||b.year-a.year||comparisonCandidateOrder(a,b);}
function comparisonGroupCandidates(records){
  // Two records with identical comparison keys but inconsistent values are ambiguous, never choose arbitrarily.
  const groups=new Map(), bad=new Set();
  for(const r of records){
    const existing=groups.get(r.groupKey);
    if(existing&&existing.value!==r.value){bad.add(r.groupKey);continue;}
    if(!existing||comparisonCandidateOrder(r,existing)<0)groups.set(r.groupKey,r);
  }
  bad.forEach(k=>groups.delete(k));
  return {records:[...groups.values()],conflicts:bad.size};
}
function comparisonBuildSeries(ec,ind,years,mode,sources,sets){
  if(mode==='illustrative'){
    const all=years.map(y=>comparisonLegacyValue(ec,ind,y));
    return {all,records:all.filter(r=>r.value!==null),rejected:0,reasons:[],conflicts:0,otherStatuses:0};
  }
  const raw=ec.comparisonObservations?.[ind.id]||[];
  let reasons=[],records=[],otherStatuses=0;
  for(const item of Array.isArray(raw)?raw:[]){
    if(item?.status!==mode){otherStatuses++;continue;}
    const n=comparisonNormalizeObservation(item,ec,ind,sources,sets);
    if(n.valid)records.push(n.observation);else reasons.push({year:item?.year,reason:n.reason});
  }
  const grouped=comparisonGroupCandidates(records);
  return {all:grouped.records,records:grouped.records,rejected:reasons.length,conflicts:grouped.conflicts,reasons,otherStatuses};
}
function comparisonMissingReason(s,mode,year=null){
  if(mode==='illustrative'){
    if(year!==null)return s.all.find(o=>o.year===year)?.reason||'指定年份沒有原型觀測值。';
    return s.records.length?'沒有所有對象共同的示範年份。':'沒有可用的示範數值。';
  }
  const matches=s.reasons.filter(r=>year===null||r.year===year);
  if(matches.length)return [...new Set(matches.map(r=>r.reason))].join('；');
  if(s.conflicts)return '同一來源版本／口徑有衝突觀測，已排除。';
  if(!s.records.length)return '未有符合'+COMPARISON_DATA_MODES[mode]+'契約的觀測記錄'+(s.otherStatuses?'（其他狀態不會代替）':'')+'。';
  return year!==null?'指定年份沒有合資格觀測記錄。':'沒有共同且口徑相容的觀測期間。';
}
function comparisonRow(ec,observation,missingReason,year,latest,ind,mode){
  const o=observation;
  return {economy:ec,year:o?.year??year??null,value:o?.value??null,missingReason:o?null:missingReason,
    latestHint:latest?latest.periodLabel+'（可切換各自最新查看）':null,
    status:o?.status||'missing',periodLabel:o?.periodLabel||(year?year+' 年（未採用數值）':'—'),
    periodStart:o?.periodStart||null,periodEnd:o?.periodEnd||null,frequency:o?.frequency||ind.frequency,
    unit:o?.unit||ind.unit,priceBasis:o?.priceBasis||ind.priceBasis,scale:o?.scale||ind.scale||ind.unit,
    scopeKey:o?.scopeKey||null,geographyScope:o?.geographyScope||ec.scopeNote||null,methodologyId:o?.methodologyId||null,
    sourceId:o?.sourceId||null,sourceUrl:o?.sourceUrl||null,seriesCode:o?.seriesCode||null,
    sourceVersion:o?.sourceVersion||null,releaseDate:o?.releaseDate||null,membershipSetId:o?.membershipSetId||null,
    targetSourceId:ind.sourceId||null,targetSeriesCode:ind.seriesCode||null,dataMode:mode,
    observationId:o?.observationId||null,sourceRef:o?.sourceRef||null,sourceOrg:o?.sourceOrg||null,primaryCitationId:o?.primaryCitationId||null,citationIds:o?.citationIds||[],citationLocator:o?.citationLocator||null,retrievedAt:o?.retrievedAt||null,contractVersion:o?.contractVersion||null,rawUnit:o?.rawUnit||null,rawScale:o?.rawScale||null,transformation:o?.transformation||null,periodBasis:o?.periodBasis||null,currency:o?.currency??null,baseYear:o?.baseYear??null,seasonalAdjustment:o?.seasonalAdjustment||null,annualized:o?.annualized??null,populationScope:o?.populationScope||null,sectorScope:o?.sectorScope||null,qualityNotes:o?.qualityNotes||[],uncertainty:o?.uncertainty||null,
    groupKey:o?.groupKey||null,rawValue:o?.rawValue??null};
}
function comparisonOverlap(economies,rows,sets,mode){
  const ids=new Set(economies.map(e=>e.id)),found=[];
  for(const ec of economies.filter(e=>e.entityType==='regional_aggregate')){
    const row=rows.find(r=>r.economy.id===ec.id),setId=row?.membershipSetId||(mode==='illustrative'&&ec.id==='EUU'?'EU27_2020':null);
    const set=sets[setId];
    // If no observation has established that aggregate's membership, be conservative.
    if(!set){if(economies.length>1){const expected=Object.values(sets).find(s=>s.aggregateId===ec.id), members=expected?.members.filter(id=>ids.has(id))||[]; found.push({aggregateId:ec.id,unknown:true,memberIds:members,sourceId:expected?.sourceId,description:ec.name+' 的正式觀測組成未確認'+(members.length?'；平台固定組成包含 '+members.map(id=>economies.find(e=>e.id===id)?.name||id).join('、'):'')+'，不可合計或排名。'});}continue;}
    const members=set.members.filter(id=>ids.has(id));
    if(members.length)found.push({aggregateId:ec.id,memberIds:members,sourceId:set.sourceId,description:ec.name+' 含 '+members.map(id=>economies.find(e=>e.id===id)?.name||id).join('、')+'；只可作成員與區域整體對照，禁止重疊加總或同榜排名。'});
  }
  return found;
}
function comparisonDemoWarnings(economies,ind){
  if(economies.length<2)return [];
  const w=[];
  if(COMPARISON_NATIONAL_ACCOUNTS.has(ind.id)&&economies.some(e=>e.id==='IND'))
    w.push('印度國民帳採財政年度（4 月至翌年 3 月；B19/B20），原型年份沒有核實起訖，不能視為同一曆年。');
  if(COMPARISON_FISCAL_INDICATORS.has(ind.id))
    w.push('政府財政資料可能採不同財政年度及政府部門範圍；原型未核實，禁止直接並排長條比較。');
  return w;
}
function compareEconomySeries({economyIds,indicatorId,mode='common',manualYear=null,dataMode='reported',economies,indicators,sources,years,membershipSets=COMPARISON_MEMBERSHIP_SETS}){
  const ind=indicators[indicatorId], base={version:COMPARISON_ENGINE_VERSION,mode,dataMode,indicatorId,yearUsed:null,hasCommonYear:false,
    commonYears:[],comparisonAllowed:false,rankingAllowed:false,aggregationAllowed:false,exportKind:'diagnostic',rows:[],
    warnings:[],overlaps:[],availableYears:[],trendSeries:[],trendAllowed:false,rankings:[],ruleText:'',status:'blocked'};
  if(!ind||!Object.hasOwn(COMPARISON_DATA_MODES,dataMode)||!['common','manual','latest'].includes(mode))
    return {...base,ruleText:'無效指標、資料狀態或對齊模式。'};
  if(!Array.isArray(economyIds)||economyIds.length<2||economyIds.length>4||new Set(economyIds).size!==economyIds.length||economyIds.some(id=>!economies.some(e=>e.id===id)))
    return {...base,ruleText:'請選擇 2–4 個有效且不重複的經濟體；不會忽略錯誤對象或補入其他對象。'};
  const ecs=economyIds.map(id=>economies.find(e=>e.id===id));
  const ys=[...new Set(years.filter(comparisonValidManualYear))].sort((a,b)=>a-b);
  const series=ecs.map(ec=>comparisonBuildSeries(ec,ind,ys,dataMode,sources,membershipSets));
  const availableYears=[...new Set([...ys,...series.flatMap(s=>s.records.map(r=>r.year))])].sort((a,b)=>a-b);
  const latest=series.map(s=>s.records.slice().sort(comparisonLatestOrder)[0]||null);
  const demo=dataMode==='illustrative', blockers=demo?comparisonDemoWarnings(ecs,ind):[];
  const common=series[0].records.filter(r=>series.every(s=>s.records.some(x=>x.groupKey===r.groupKey))).sort(comparisonLatestOrder);
  const commonYears=[...new Set(common.map(r=>r.year))].sort((a,b)=>a-b);
  if(mode==='common'&&!common.length&&!demo&&series.every(s=>s.records.length)){
    const labels=series[0].records.filter(r=>series.every(s=>s.records.some(x=>x.year===r.year)));
    const periods=series[0].records.filter(r=>series.every(s=>s.records.some(x=>x.periodStart===r.periodStart&&x.periodEnd===r.periodEnd)));
    if(!labels.length)blockers.push('各經濟體沒有共同年份標籤。');
    else if(!periods.length)blockers.push('年份標籤相同，但實際觀測起訖期間不相同。');
    else blockers.push('存在同期間觀測，但來源系列／版本、統計母體或方法契約不一致。');
  }
  let chosen=null, candidates=[], rows, yearUsed=null, ruleText='', comparisonAllowed=false, hasCommonYear=false;
  if(mode==='common'){
    chosen=common[0]||null;
    if(chosen){
      yearUsed=chosen.year;
      candidates=series.map(s=>s.records.find(r=>r.groupKey===chosen.groupKey));
      rows=ecs.map((e,i)=>comparisonRow(e,candidates[i],null,yearUsed,latest[i],ind,dataMode));
      hasCommonYear=true;
      comparisonAllowed=!blockers.length;
      ruleText=demo?'最近共同示範年份標籤：'+yearUsed+' 年；非正式相容期間。':'最近共同相容期間：'+chosen.periodLabel+'；已比對口徑及同一來源版本。';
    }else{
      rows=ecs.map((e,i)=>comparisonRow(e,null,comparisonMissingReason(series[i],dataMode),null,latest[i],ind,dataMode));
      ruleText=demo?'沒有共同示範年份。':'沒有共同且口徑相容的期間（可能欠正式觀測或期間、母體、單位、來源版本不一致）。';
      ruleText+='不代入鄰近年份；可切換「各自最新」查閱個別數值。';
    }
  }else if(mode==='manual'){
    if(!comparisonValidManualYear(manualYear)){
      return {...base,availableYears,ruleText:'請輸入 1–9999 的整數年份。'};
    }
    yearUsed=manualYear;
    chosen=common.find(r=>r.year===manualYear&&series.every(s=>s.records.some(x=>x.groupKey===r.groupKey&&x.year===manualYear)))||null;
    candidates=series.map(s=>chosen?s.records.find(r=>r.groupKey===chosen.groupKey):s.records.filter(r=>r.year===manualYear).sort(comparisonCandidateOrder)[0]||null);
    const signatures=new Set(candidates.filter(Boolean).map(r=>r.groupKey));
    hasCommonYear=candidates.every(Boolean)&&signatures.size===1;
    comparisonAllowed=candidates.filter(Boolean).length>=2&&signatures.size===1&&!blockers.length;
    if(signatures.size>1)blockers.push('指定年份內各觀測的實際期間或統計契約不同，只顯示各自紀錄，不直接比較。');
    rows=ecs.map((e,i)=>comparisonRow(e,candidates[i],comparisonMissingReason(series[i],dataMode,manualYear),manualYear,latest[i],ind,dataMode));
    ruleText='嚴格指定 '+manualYear+' 年；缺失保留 null，不以鄰年或零替代。'+(demo?'年份為示範標籤。':'須逐列查看實際起訖期間。');
  }else{
    rows=ecs.map((e,i)=>comparisonRow(e,latest[i],comparisonMissingReason(series[i],dataMode),null,latest[i],ind,dataMode));
    ruleText='各自最新：保留每列實際期間／示範年份，僅作資料查閱，不作同期間比較、長條圖或排名。';
  }
  const overlaps=comparisonOverlap(ecs,rows,membershipSets,dataMode);
  const warnings=[...blockers,...overlaps.map(o=>o.description)];
  const rejected=series.reduce((sum,s)=>sum+s.rejected+s.conflicts,0);
  if(rejected)warnings.push('已排除 '+rejected+' 組無效或衝突的觀測；詳見逐列缺失原因。');
  if(demo)warnings.push('教學示範快照沒有逐筆正式來源、完整日期及覆核版本。候選來源不代表數值來源；不能進入正式排名或統計匯出。');
  if(dataMode==='estimate'||dataMode==='forecast')warnings.push('目前僅顯示'+COMPARISON_DATA_MODES[dataMode]+'；不與已公布統計混合，不作正式排名。');
  const validRows=rows.filter(r=>r.value!==null);
  const rankingAllowed=dataMode==='reported'&&comparisonAllowed&&hasCommonYear&&validRows.length===ecs.length&&overlaps.length===0;
  const rankings=rankingAllowed?validRows.slice().sort((a,b)=>b.value-a.value||a.economy.id.localeCompare(b.economy.id)).map((r,i,all)=>({economyId:r.economy.id,value:r.value,rank:i&&r.value===all[i-1].value?all.findIndex(x=>x.value===r.value)+1:i+1})):[];
  const status=!validRows.length?'no_data':comparisonAllowed?'aligned':'context_only';
  // Current historical line chart accepts annual labels, not dated observations. Restrict it to explicit
  // illustrative mode, never accidentally render raw legacy data in a formal/estimate/forecast view.
  const trendAllowed=demo&&mode!=='latest'&&!blockers.length;
  const trendSeries=trendAllowed?ecs.map((ec,i)=>({economy:ec,colorVar:ec.colorVar,points:ys.map(year=>({year,value:series[i].all.find(o=>o.year===year)?.value??null}))})):[];
  const exportKind=demo?'illustrative':(dataMode==='reported'&&comparisonAllowed&&hasCommonYear&&validRows.length===ecs.length&&!overlaps.some(o=>o.unknown)?'reported_comparison':dataMode==='estimate'||dataMode==='forecast'?dataMode+'_diagnostic':'diagnostic');
  return {...base,mode,dataMode,indicator:ind,yearUsed,hasCommonYear,commonYears,comparisonAllowed,rankingAllowed,rankings,aggregationAllowed:false,
    exportKind,rows,warnings,overlaps,availableYears,trendAllowed,trendSeries,status,ruleText,validCount:validRows.length};
}
function comparisonCsv(result,sources){
  // CSV has an explicit export kind, distinct source vs candidate columns, and same normalized rows as UI.
  const header=['Economy_ID','Economy_Name','Entity_Type','Indicator_ID','Indicator_Name','Unit','Scale','Price_Basis','Frequency','Alignment_Mode','Data_Mode','Year_Label','Period_Start','Period_End','Period_Label','Value','Data_Status','Comparison_Status','Ranking_Allowed','Aggregation_Allowed','Source_ID','Source_Org','Source_URL','Series_Code','Source_Version','Release_Date','Candidate_Source_ID','Candidate_Series_Code','Scope_Key','Geography_Scope','Methodology_ID','Membership_Set','Missing_Reason','Warnings','Export_Kind','Engine_Version','Observation_ID','Source_Release_ID','Primary_Citation_ID','Citation_IDs','Citation_Locator','Retrieved_Date','Raw_Value','Raw_Unit','Raw_Scale','Transformation_Kind','Transformation_Factor','Transformation_Note','Period_Basis','Currency','Base_Year','Seasonal_Adjustment','Annualized','Population_Scope','Sector_Scope','Quality_Notes','Uncertainty','Contract_Version'];
  const rows=result.rows.map(r=>[r.economy.id,r.economy.name,r.economy.entityTypeLabel||r.economy.entityType,result.indicatorId,result.indicator?.name,r.unit,r.scale,r.priceBasis,r.frequency,result.mode,result.dataMode,r.year,r.periodStart,r.periodEnd,r.periodLabel,r.value===null?'null':r.value,r.status,result.status,result.rankingAllowed,result.aggregationAllowed,r.sourceId,r.sourceOrg||(r.sourceId?sources[r.sourceId]?.org:null),r.sourceUrl,r.seriesCode,r.sourceVersion,r.releaseDate,r.targetSourceId,r.targetSeriesCode,r.scopeKey,r.geographyScope,r.methodologyId,r.membershipSetId,r.missingReason,result.warnings.join(' | '),result.exportKind,result.version,r.observationId,r.sourceRef,r.primaryCitationId,r.citationIds.join(' | '),r.citationLocator,r.retrievedAt,r.rawValue,r.rawUnit,r.rawScale,r.transformation?.kind,r.transformation?.factor,r.transformation?.note,r.periodBasis,r.currency,r.baseYear,r.seasonalAdjustment,r.annualized,r.populationScope,r.sectorScope,r.qualityNotes.join(' | '),r.uncertainty,r.contractVersion]);
  // Protect text fields against spreadsheet-formula injection while preserving numeric negatives.
  const esc=v=>{let t=String(v??'');if(typeof v!=='number'&&/^[\s]*[=+\-@]|^[\t\r\n]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
  return '\uFEFF'+[header,...rows].map(r=>r.map(esc).join(',')).join('\r\n');
}

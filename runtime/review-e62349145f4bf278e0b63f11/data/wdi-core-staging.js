import { csvJson, csvNumericOrNull, csvSerialize, csvTimestamp } from "./csv-export.js";

/* WDI read-only staging transformer. NO access to the published evidence registry.
 * The manifest pins raw and metadata bytes; only draft records are generated.
 * Source classification is proposed, not a statement that a human reviewed a cell. */
function wdiRequire(ok,msg){if(!ok)throw new Error('WDI 待覆核批次：'+msg);}
function wdiInputKey(r){return r.countryiso3code+':'+r.date;}
function wdiStats(bundle){
  const rows=Object.values(bundle.observations).flat();
  return {records:rows.length,values:rows.filter(r=>r.value!==null).length,missing:rows.filter(r=>r.value===null).length,
    proposedReported:bundle.observations.reported.length,proposedEstimate:bundle.observations.estimate.length,
    proposedForecast:bundle.observations.forecast.length,sources:bundle.sources.length,citations:bundle.citations.length,claims:bundle.claims.length};
}
function wdiCheckSnapshot(data,series,manifest){
  const [head,rows]=data||[];
  const n=manifest.economyIds.length*(manifest.lastYear-manifest.firstYear+1);
  wdiRequire(head&&head.sourceid==='2'&&head.lastupdated===manifest.sourceLastUpdated&&Number(head.pages)===1&&Number(head.total)===n&&Array.isArray(rows)&&rows.length===n,'API 分頁、資料集、版本或記錄數不符：'+series.code);
  const known=new Set(manifest.economyIds),seen=new Set();
  for(const r of rows){
    const y=Number(r.date),key=wdiInputKey(r);
    wdiRequire(r.indicator?.id===series.code&&known.has(r.countryiso3code)&&Number.isInteger(y)&&y>=manifest.firstYear&&y<=manifest.lastYear&&String(y)===r.date&&!seen.has(key),'系列、經濟體、年份或重複列錯誤：'+key);
    wdiRequire(r.value===null||typeof r.value==='number'&&Number.isFinite(r.value),'無效數值：'+key);
    wdiRequire(typeof r.country?.id==='string'&&typeof r.country?.value==='string'&&typeof r.obs_status==='string','來源原始欄位欠缺：'+key);
    seen.add(key);
  }
  return rows;
}
function buildWdiCoreDraft(manifest,inputs,context){
  wdiRequire(manifest.stagingSchemaVersion==='1.0.0'&&manifest.evidenceSchemaVersion==='1.0.0'&&manifest.publicationStatus==='draft'&&manifest.review===null&&manifest.publishedAt===null,'只接受未覆核草稿');
  wdiRequire(manifest.series.length===5&&new Set(manifest.series.map(s=>s.code)).size===5&&new Set(manifest.economyIds).size===manifest.economyIds.length,'系列或經濟體清單錯誤');
  wdiRequire(inputs.source?.[1]?.[0]?.id==='2'&&inputs.source[1][0].lastupdated===manifest.sourceLastUpdated,'來源元資料版本不符');
  const ids=new Map(context.economies.map(e=>[e.id,e]));
  wdiRequire(manifest.economyIds.every(id=>ids.has(id)),'未知經濟體');
  const editorial=id=>({schemaVersion:'1.0.0',id,publicationStatus:'draft',supersedesId:null,editor:manifest.editor,editedAt:manifest.retrievedAt,review:null,publishedAt:null});
  const source={...editorial('SRC.'+manifest.sourceVersion),catalogId:'S1',publisher:'世界銀行 World Bank',
    title:'World Development Indicators — '+(manifest.etlVersion?'核心統計更新 ':'首批核心統計 ')+manifest.batchId,kind:'dataset',url:manifest.sourceMetadataUrl,
    version:manifest.sourceVersion,releaseDate:manifest.sourceLastUpdated,releaseDateReason:null,retrievedAt:manifest.retrievedAt,
    scope:manifest.firstYear+'–'+manifest.lastYear+' WDI API dataset 2；'+manifest.economyIds.length+' 個研究對象、'+manifest.series.length+' 系列；來源資料庫最後更新日期，不代表每筆原始統計發布日期；原始回應及 SHA-256 保存於 '+manifest.batchId,
    language:'en',seriesCodes:manifest.series.map(x=>x.code),
    rights:{status:'permitted',termsUrl:manifest.sourceTermsUrl,note:manifest.license+'；原始來源歸屬見各引證；匯出標準化 GDP 尺度由美元改為十億美元；正式發布仍待人工核對。'}};
  const bundle={schemaVersion:'1.0.0',sources:[source],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}};
  const report=[];
  for(const s of manifest.series){
    const ind=context.indicators[s.indicatorId],meta=inputs.metadata[s.code]?.[1]?.[0];
    wdiRequire(ind&&ind.seriesCode===s.code&&meta?.id===s.code&&meta.source?.id==='2'&&typeof meta.sourceOrganization==='string','指標或系列元資料不符：'+s.code);
    wdiRequire(s.proposedStatus===(s.code==='SL.UEM.TOTL.ZS'?'estimate':'reported'),'模型估計與擬定歷史統計分區錯誤');
    const rows=wdiCheckSnapshot(inputs.raw[s.code],s,manifest);
    const cross=s.crosscheck?wdiCheckSnapshot(inputs.crosscheck[s.code],s,manifest):null;
    if(cross){
      const other=new Map(cross.map(r=>[wdiInputKey(r),r]));
      wdiRequire(s.crosscheck.matchedRows===rows.length&&rows.every(r=>other.get(wdiInputKey(r))?.value===r.value&&other.get(wdiInputKey(r))?.obs_status===r.obs_status),'第二次查詢數值／狀態不一致：'+s.code);
    }
    for(const r of rows.slice().sort((a,b)=>manifest.economyIds.indexOf(a.countryiso3code)-manifest.economyIds.indexOf(b.countryiso3code)||Number(a.date)-Number(b.date))){
      const economyId=r.countryiso3code,year=Number(r.date),isAggregate=economyId==='EUU',na=['gdp_nominal','gdp_growth','services_share'].includes(s.indicatorId);
      const fiscal=economyId==='IND'&&na;
      const start=year+(fiscal?'-04-01':'-01-01'),end=fiscal?(year+1)+'-03-31':year+'-12-31';
      const periodNote=fiscal?'印度國民帳採 4 月至翌年 3 月；WDI 以期內月份較多的曆年標示。':'WDI 年度標籤擬按曆年；待覆核精確期間及例外。';
      // Empty API status does not prove that the primary observation is an audited actual.
      const qualityNotes=['待人工覆核，不得進入正式比較。','WDI 原始 obs_status：'+(r.obs_status||'空白（未明示逐筆狀態）')];
      if(na)qualityNotes.push('WDI 來源包括國家官方統計、國民帳及世界銀行人員估計；擬 reported，須逐筆確認有否估計成分。');
      if(s.proposedStatus==='estimate')qualityNotes.push('ILOEST 模型估計，非直接實績；不得標為 reported。');
      if(isAggregate)qualityNotes.push('來源 EUU 聚合；27 國組成頁已定位，歷史回算範圍及聚合權重仍須覆核；不得與成員國直接加總。');
      if(r.footnote)qualityNotes.push('來源附註：'+r.footnote);
      if(!cross)qualityNotes.push('第二次 API 數值查詢未完成，保留首個原始回應。');
      const geo=isAggregate?'WDI European Union（EUU），擬固定 EU27_2020；歷史範圍待覆核':r.country.value+'（WDI '+economyId+'）'+(economyId==='CHN'?'；除另註外不含香港、澳門及台灣':'');
      const suffix=manifest.sourceVersion+'.'+s.code+'.'+economyId+'.'+year;
      const obsId='OBS.'+suffix,citId='CIT.'+suffix;
      wdiRequire(r.obs_status===''||r.obs_status==='F'||s.proposedStatus==='estimate','來源狀態未有機器分類政策：'+obsId);
      const value=r.value===null?null:s.factor===1?r.value:r.value*s.factor;
      const obs={...editorial(obsId),economyId,indicatorId:ind.id,definitionId:ind.id,status:s.proposedStatus,year,
        periodStart:start,periodEnd:end,periodBasis:fiscal?'fiscal':'calendar',periodNote,frequency:ind.frequency,unit:ind.unit,scale:ind.scale||ind.unit,priceBasis:ind.priceBasis,
        currency:s.currency,baseYear:s.baseYear,seasonalAdjustment:'not_applicable',annualized:null,scopeKey:s.scopeKey,geographyScope:geo,populationScope:s.populationScope,sectorScope:s.sectorScope,
        methodologyId:s.methodologyId,membershipSetId:isAggregate?'EU27_2020':null,rawValue:r.value,rawUnit:s.rawUnit,rawScale:s.rawUnit,value,
        transformation:{kind:s.factor===1?'identity':'multiply',factor:s.factor,note:s.factor===1?'保留 WDI 原始百分比，不作四捨五入':'美元 × 10⁻⁹ = 十億美元；不改變價格基礎'},
        missingReason:r.value===null?'WDI 原始 API 記錄 value=null；來源未提供數值，原因未再推定。':null,
        qualityNotes,uncertainty:s.proposedStatus==='estimate'?'模型估計；本 API 未提供逐筆置信區間。':na?'來源可能含人員估計並可修訂；逐筆原始狀態未明示。':null,
        sourceRef:source.id,seriesCode:s.code,citationIds:[citId],primaryCitationId:citId};
      const locatorURL='https://api.worldbank.org/v2/country/'+economyId+'/indicator/'+s.code+'?source=2&date='+year+'&format=json&footnote=y';
      const cit={...editorial(citId),sourceRef:source.id,target:{kind:'observation',id:obsId},role:'supports',
        locator:{kind:'record',reference:manifest.batchId+'/'+s.rawPath+' · '+economyId+' ('+r.country.id+') / '+year+' · sha256:'+s.rawSha256,url:locatorURL,seriesCode:s.code,economyId,sourceEconomyCode:economyId,periodStart:start,periodEnd:end},
        evidenceNote:'World Bank WDI series '+s.code+'；原始來源：'+meta.sourceOrganization.replace(/\s+/g,' ')+'；原始回應 value='+(r.value===null?'null':String(r.value))+'；API obs_status='+(r.obs_status||'未明示'),
        limitation:'API URL 會更新；重現本批次須使用已保存原始回應及雜湊。'+periodNote+' '+qualityNotes.join(' ')};
      bundle.observations[s.proposedStatus].push(obs);bundle.citations.push(cit);
    }
    report.push({code:s.code,indicatorId:s.indicatorId,label:s.label,proposedStatus:s.proposedStatus,records:rows.length,values:rows.filter(r=>r.value!==null).length,missing:rows.filter(r=>r.value===null).length,machineRechecked:cross?rows.length:0});
  }
  return {bundle,summary:{...wdiStats(bundle),machineRechecked:report.reduce((n,r)=>n+r.machineRechecked,0),series:report}};
}
const WDI_DRAFT_CSV_HEADER=['Batch_ID','Publication_Status','Proposed_Data_Mode','Not_Approved_For_Formal_Use','Observation_ID','Citation_ID','Economy_ID','Indicator_ID','Series_Code','Year_Label','Proposed_Period_Start','Proposed_Period_End','Proposed_Period_Basis','Raw_Value','Raw_Unit','Normalized_Value','Unit','Transformation_Factor','Missing_Reason','Source_Version','Source_Last_Updated','Retrieved_Date','Citation_URL','Citation_Locator','Quality_Notes_JSON','Source_Rights_Terms_URL','Review_Status','Exported_At_UTC'];
function wdiDraftCsv(bundle,manifest,records,date=new Date()){
  wdiRequire(records.length>0,'沒有符合條件的待覆核列');
  const original=new Map(Object.values(bundle.observations).flat().map(o=>[o.id,o])), citations=new Map(bundle.citations.map(c=>[c.id,c]));
  const source=bundle.sources[0], stamp=csvTimestamp(date);
  return csvSerialize(WDI_DRAFT_CSV_HEADER,records.map(o=>{
    const c=citations.get(o.primaryCitationId);
    wdiRequire(original.get(o.id)===o&&o.publicationStatus==='draft'&&!o.review&&!o.publishedAt&&c?.publicationStatus==='draft','禁止把非草稿或其他資料加入覆核 CSV');
    return [manifest.batchId,'draft',o.status,true,o.id,c.id,o.economyId,o.indicatorId,o.seriesCode,o.year,o.periodStart,o.periodEnd,o.periodBasis,csvNumericOrNull(o.rawValue),o.rawUnit,csvNumericOrNull(o.value),o.unit,o.transformation.factor,o.missingReason,source.version,source.releaseDate,source.retrievedAt,c.locator.url,c.locator.reference,csvJson(o.qualityNotes),source.rights.termsUrl,'pending_human_review',stamp];
  }));
}

export { WDI_DRAFT_CSV_HEADER, buildWdiCoreDraft, wdiCheckSnapshot, wdiDraftCsv, wdiStats };

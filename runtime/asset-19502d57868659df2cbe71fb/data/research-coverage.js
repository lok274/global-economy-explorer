import { readonlySnapshot } from "./repositories/readonly.js";
import { candidateInventory } from "./repositories/teaching.js";
import { researchRepository } from "./repository.js";
import { CSV_EXPORT_SCHEMA_VERSION, csvFilename, csvJson, csvReleaseId, csvSerialize, csvTimestamp } from "./csv-export.js";

/* Coverage index for agent.md v2.0 §2 / §8.3. No observation values are duplicated.
 * Each angle/economy pair is constructed from the existing prototype and explicit review records.
 * A keyword match is a navigation suggestion, not evidence of a verified fact.
 */
const COVERAGE_INDEX_VERSION = '2026-12-17';
const COVERAGE_STATUS = Object.freeze({
  not_started: { label: '未建立專屬記錄', short: '未建', color: 'var(--muted-foreground)', description: '目前索引未辨識角度專屬內容；不代表資料不存在。' },
  overview: { label: '概覽／候選文字', short: '概覽', color: '#5579a6', description: '有原型文字入口或關鍵詞命中；仍須逐項核對。' },
  prototype: { label: '專項原型', short: '原型', color: '#a77520', description: '有相關示範序列、專題卡、事件或制度比較；尚未完成正式覆核。' },
  evidence_pending: { label: '部分證據已查核', short: '待核', color: '#8b65b5', description: '有明確的部分官方查核範圍，但未完成整個角度。' },
  reviewed: { label: '完整覆核', short: '已核', color: 'var(--success)', description: '全角度已完成逐項資料、口徑、來源與適用時點的人工確認。' },
  not_applicable: { label: '不適用', short: 'N/A', color: 'var(--muted-foreground)', description: '已明確記錄不適用原因；不納入完整覆核率分母。' }
});

// Prior basic-information review in commit 86045d3, not a new fact-check of every angle.
const COVERAGE_POLITY_SOURCE = {HKG:'B23',SGP:'B06',JPN:'B08',USA:'B09',CHN:'B11',DEU:'B13',IND:'B14',BRA:'B15',EUU:'B21',IDN:'B01',MEX:'B16',SAU:'B17',ZAF:'B18'};
const COVERAGE_SCOPE_SOURCE = {HKG:['B04','B23','B05'],SGP:['B06','B07'],JPN:['B08'],USA:['B09','B10'],CHN:['B11','B12'],DEU:['B13','B03'],IND:['B14','B20'],BRA:['B15'],EUU:['B02','B03','B21','B22'],IDN:['B01'],MEX:['B16'],SAU:['B17'],ZAF:['B18']};
const COVERAGE_FX_SOURCE = {HKG:['B05'],SGP:['B07'],DEU:['B02'],EUU:['B02']};
const COVERAGE_LOCAL_SOURCE = {HKG:['B23'],USA:['B09'],CHN:['B11'],DEU:['B13'],IND:['B14'],BRA:['B15'],EUU:['B21'],IDN:['B01'],MEX:['B16'],ZAF:['B18']};

function coveragePartialReview(angleId, economyId) {
  let ids, scope, version;
  if (angleId === 'A01' && COVERAGE_SCOPE_SOURCE[economyId]) {
    ids = COVERAGE_SCOPE_SOURCE[economyId]; scope = '已覆核基本身分及主要統計口徑中的部分資料；各系列的實際地理範圍、成員有效期及其他欄位未逐一核實。';
    version = '2026-12-17 基本資料查核；各憲制及統計文件版本見來源';
  } else if (angleId === 'A03') {
    ids = ['S2','S4','B19']; scope = economyId === 'EUU' ? '已確認單一經濟體的兩套分類不直接套用 EU-27；區域所得與發展指標仍適用且待核。' : '已覆核世界銀行收入組別與 IMF 經濟體分類；真實 GNI、GDP（PPP）及 HDI 仍未逐項查核。';
    version = '世界銀行 FY2027／IMF WEO 2026-10';
  } else if (angleId === 'X09' && COVERAGE_POLITY_SOURCE[economyId]) {
    ids = [COVERAGE_POLITY_SOURCE[economyId]]; if (economyId === 'EUU') ids.push('B22');
    scope = '已覆核基本政體／憲制描述；行政、立法、司法與監察實務仍須逐欄補證。';
    version = '2026-12-17 基本政體查核；憲制文件見來源';
  } else if (angleId === 'X10' && COVERAGE_LOCAL_SOURCE[economyId]) {
    ids = COVERAGE_LOCAL_SOURCE[economyId]; scope = '前次已核對部分憲制權力架構；逐級政府權責及實際協作尚未全面覆核。';
    version = '2026-12-17 基本憲制查核';
  } else if (angleId === 'E17' && COVERAGE_FX_SOURCE[economyId]) {
    ids = COVERAGE_FX_SOURCE[economyId]; scope = '已查核核心貨幣／匯率安排（歐元區以 2026-01-01 起組成為準）；缺歷史匯率變動與居民影響證據。';
    version = '2026-12-17 基本貨幣制度查核';
  } else if (angleId === 'A02' && economyId === 'IND') {
    ids = ['B19','B20']; scope = '僅確認印度國民帳按 4 月至翌年 3 月財政年度發表；經濟規模數值與全球份額未核實。';
    version = 'IMF WEO 2026-10／印度 MoSPI FY GDP 發表';
  }
  return ids ? { citationIds: ids, partialReviewedAt: '2026-12-17', reviewer: '前次基本資料查核（AI 輔助）', scope, sourceVersion: version } : null;
}

// Extension point: populate only after a documented angle-specific review or applicability decision.
// Key = `${angleId}:${economyId}`; never infer reviewed/N/A from a module or blank observation.
const COVERAGE_EXPLICIT_DECISIONS = Object.freeze({});

function coverageSourceIds(source) {
  return [...new Set((String(source || '').match(/\b(?:S|B)\d{1,2}\b/g) || []).filter(id => Boolean(researchRepository.catalog.sourceDirectory()[id])))];
}

function coverageCompact(text, max = 128) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0,max) + '…' : clean;
}

function coverageKeywordsMatch(text, angle) {
  const haystack = String(text || '').toLowerCase();
  return angle.keywords.some(term => /^[a-z0-9]+$/i.test(term)
    ? new RegExp(`\\b${term.toLowerCase()}\\b`).test(haystack)
    : haystack.includes(term.toLowerCase()));
}

function coverageEvidenceFor(angle, ec) {
  const refs = [];
  const add = (kind, label, detail, source, extra = {}) => refs.push({kind,label,detail,sourceIds:coverageSourceIds(source),...extra});

  // All numeric series in the original prototype are labelled illustrative. Blank/null is missing, not zero.
  angle.indicatorIds.forEach(indId => {
    const ind = researchRepository.catalog.indicatorMap()[indId]; if (!ind) return;
    const values = ec.observations?.[indId] || {};
    const available = researchRepository.catalog.teachingYears().filter(y => typeof values[y] === 'number' && Number.isFinite(values[y]));
    const missing = researchRepository.catalog.teachingYears().filter(y => !available.includes(y));
    add(available.length ? 'prototype' : 'missing', ind.shortName || ind.name,
      `示範期間：${researchRepository.catalog.teachingYears()[0]}–${researchRepository.catalog.teachingYears()[researchRepository.catalog.teachingYears().length-1]}；可用 ${available.length}/${researchRepository.catalog.teachingYears().length} 年${missing.length ? '；缺失 '+missing.join('、') : ''}。`, ind.sourceId,
      { indicatorId: indId, availableYears: available, missingYears: missing, dataStatus: 'illustrative' });
  });

  // Focused content with an explicit economy key; do not assume global examples apply to all 13.
  if (['B06','X17'].includes(angle.id) && Array.isArray(ec.ageStructure) && ec.ageStructure.length) {
    add('prototype','人口年齡結構圖','檔案現有分齡示範圖；尚未建立個別觀測來源與可比年份。','S6');
  }
  if (angle.id === 'C09' && ec.sectorMix && Object.values(ec.sectorMix).some(v => typeof v === 'number')) {
    add('prototype','三大產業增加值結構','檔案現有產業示範圖；非逐筆已查核的實績。','S1');
  }
  if (angle.id === 'E17' && candidateInventory.read('MONETARY_FX_DATA')[ec.id]) {
    add('prototype','貨幣制度與匯率專題卡','有國別貨幣機制原型；未接入正式匯率時序。','S3');
  }
  if (['A04','J37','X05','X06','X07','X08','X55'].includes(angle.id)) {
    const allEvents = candidateInventory.read('HISTORY_TIMELINES')[ec.id] || [];
    const events = angle.id === 'A04' ? allEvents : allEvents.filter(ev => coverageKeywordsMatch(`${ev.title} ${ev.summary}`,angle));
    if (events.length) add('prototype','歷史時間軸',`${events.length} 筆與此角度相關的原型事件；事件日期及史料仍待核。`,events.map(e => e.source).join(' / '));
  }
  const topicMatches = {
    B07:'education', X33:'education',X34:'education',X35:'education',X37:'healthcare',X42:'housing',H30:'housing',H31:'healthcare'
  };
  const topic = candidateInventory.read('INSTITUTION_COMPARE')[topicMatches[angle.id]];
  if (topic?.entities?.[ec.id]) add('prototype',topic.shortTitle || topic.title,'此經濟體有專屬制度比較原型；不表示資格、法源與有效期已全部查核。', topic.source);

  const layerIds = {G25:'trade',G26:'trade',G27:'trade',J38:'diplomacy',X19:'migration',X49:'diplomacy',X50:'diplomacy',X51:'diplomacy',X52:'education_culture'};
  const layers = candidateInventory.read('GLOBAL_NETWORK_LAYERS').filter(layer => layer.id === layerIds[angle.id]);
  layers.forEach(layer => {
    let links = layer.links.filter(link => link.from === ec.id || link.to === ec.id);
    // G27 needs specifically investment or capital-flow related entries, not mere trade links.
    if (angle.id === 'G27') links = links.filter(link => coverageKeywordsMatch(`${link.label} ${link.note}`,angle));
    if (links.length) add('prototype',layer.name,`${links.length} 筆涉及此經濟體的關係圖原型；連線並非經核實流量。`,layer.source);
  });
  const storyIds = {G26:'smartphone_gvc',H30:'daily_lunch_plate',H31:'aging_care_systems',X37:'aging_care_systems',X38:'aging_care_systems',I36:'daily_lunch_plate'};
  const story = candidateInventory.read('STORIES').find(s => s.id === storyIds[angle.id] && s.linkedEconomies?.some(link => link.id === ec.id));
  if (story) add('prototype',story.shortTitle,'已有明確經濟體連結的教學故事；結構示意與真實數據需分辨。', '');

  // Keyword index of actual text in the angle’s mapped content module(s). No invented content or source.
  [angle.moduleId,...angle.relatedModuleIds].forEach(moduleId => {
    const mod = ec.modules?.[moduleId]; if (!mod) return;
    const modName = researchRepository.catalog.getModule(moduleId)?.name || moduleId;
    const claims = (mod.claims || []).filter(c=>coverageKeywordsMatch(`${c.text} ${c.scope}`,angle));
    if (claims.length) add('overview',`${moduleId} ${modName} · 候選主張`,coverageCompact(claims[0].text), claims.map(c=>c.source).join(' / '), {moduleId,matchCount:claims.length});
    else if (coverageKeywordsMatch(`${mod.question} ${mod.overview}`,angle)) add('overview',`${moduleId} ${modName} · 候選概覽`,coverageCompact(mod.overview || mod.question), '', {moduleId});
  });
  return refs;
}

function buildCoverageCell(angle, ec) {
  const contentRefs = coverageEvidenceFor(angle,ec);
  const partial = coveragePartialReview(angle.id,ec.id);
  const explicit = COVERAGE_EXPLICIT_DECISIONS[`${angle.id}:${ec.id}`];
  const hasProto = contentRefs.some(ref=>ref.kind==='prototype');
  const hasOverview = contentRefs.some(ref=>ref.kind==='overview');
  let status = partial ? 'evidence_pending' : hasProto ? 'prototype' : hasOverview ? 'overview' : 'not_started';
  let citationIds = partial?.citationIds || [], latestReviewedAt = null, reviewer = null;
  let sourceVersion = partial?.sourceVersion || (hasProto ? '原型快照（指標 2019–2024；其他內容視個別入口）' : hasOverview ? '既有概覽，未見已查核版本' : '未建立角度專屬來源版本');
  let missingReason = angle.nextStep;
  if (explicit?.status === 'reviewed' && explicit.latestReviewedAt && explicit.reviewer && explicit.sourceVersion && explicit.citationIds?.length && explicit.citationIds.every(id=>researchRepository.catalog.sourceDirectory()[id])) {
    status='reviewed'; citationIds=[...explicit.citationIds]; latestReviewedAt=explicit.latestReviewedAt; reviewer=explicit.reviewer; sourceVersion=explicit.sourceVersion; missingReason=explicit.missingReason || '';
  } else if (explicit?.status === 'not_applicable' && explicit.missingReason && explicit.latestReviewedAt && explicit.reviewer) {
    status='not_applicable'; citationIds=(explicit.citationIds||[]).filter(id=>researchRepository.catalog.sourceDirectory()[id]); latestReviewedAt=explicit.latestReviewedAt; reviewer=explicit.reviewer; sourceVersion=explicit.sourceVersion||'適用性查核'; missingReason=explicit.missingReason;
  }
  const candidateSourceIds = [...new Set(contentRefs.flatMap(ref=>ref.sourceIds))].filter(id=>!citationIds.includes(id));
  return {angleId:angle.id,economyId:ec.id,status,latestReviewedAt,citationIds,candidateSourceIds,sourceVersion,missingReason,reviewer,partialReviewedAt:partial?.partialReviewedAt||null,partialReviewer:partial?.reviewer||null,partialScope:partial?.scope||null,contentRefs};
}

let cachedResearchCoverage,cachedCoverageCatalog,cachedCoverageInventory;
function getResearchCoverage() {
  const catalog=researchRepository.catalog.listResearchAngles();
  if (!cachedResearchCoverage||cachedCoverageCatalog!==catalog||cachedCoverageInventory!==candidateInventory) {
    const economies=candidateInventory.read('ECONOMIES');
    const cells=Object.freeze(catalog.flatMap(angle=>economies.map(ec=>readonlySnapshot(buildCoverageCell(angle,ec)))));
    const byKey=new Map(),byEconomy=new Map(),byModuleEconomy=new Map(),byStatus=new Map(),angleText=new Map();
    const add=(map,key,row)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(row);};
    const angleModules=new Map(catalog.map(a=>[a.id,a.moduleId]));
    for(const a of catalog)angleText.set(a.id,`${a.id} ${a.name} ${a.groupName} ${a.question} ${a.candidates}`.toLowerCase());
    for(const c of cells){
      byKey.set(`${c.angleId}:${c.economyId}`,c);add(byEconomy,c.economyId,c);
      add(byModuleEconomy,JSON.stringify([c.economyId,angleModules.get(c.angleId)]),c);add(byStatus,c.status,c);
    }
    for(const index of [byEconomy,byModuleEconomy,byStatus])for(const rows of index.values())Object.freeze(rows);
    const empty=Object.freeze([]),reader=map=>Object.freeze({size:map.size,get:key=>map.get(key)});
    cachedResearchCoverage=Object.freeze({catalog,cells,byKey:reader(byKey),
      forEconomy:id=>byEconomy.get(id)||empty,forEconomyModule:(id,module)=>byModuleEconomy.get(JSON.stringify([id,module]))||empty,
      forStatus:status=>byStatus.get(status)||empty,angleMatches:(id,q)=>angleText.get(id)?.includes(q)===true});
    cachedCoverageCatalog=catalog;cachedCoverageInventory=candidateInventory;
  }
  return cachedResearchCoverage;
}

function coverageCounts(cells) {
  const counts=Object.fromEntries(Object.keys(COVERAGE_STATUS).map(id=>[id,0]));
  cells.forEach(c=>{counts[c.status]++;});
  const applicable=cells.length-counts.not_applicable;
  return {...counts,total:cells.length,applicable,reviewRate:applicable?100*counts.reviewed/applicable:null};
}

function coverageSummaryForEconomy(economyId) {
  return coverageCounts(getResearchCoverage().forEconomy(economyId));
}

function filterResearchCoverage(filters) {
  const model=getResearchCoverage(),{catalog,byKey}=model;
  const q=String(filters.query||'').trim().toLowerCase();
  const economies=candidateInventory.read('ECONOMIES').filter(e=>!filters.economy||filters.economy==='all'||e.id===filters.economy);
  const facets=['discipline','group','module','phase'].filter(k=>filters[k]&&filters[k]!=='all').map(k=>researchRepository.catalog.researchAnglesFor(k,k==='phase'?Number(filters[k]):filters[k]));
  const facetSets=facets.map(items=>new Set(items.map(a=>a.id)));
  const selectedAngles=catalog.filter(a=>(!q||model.angleMatches(a.id,q))&&facetSets.every(set=>set.has(a.id)));
  const status=filters.status||'all';
  const matchingKeys=status==='all'?null:new Set(model.forStatus(status).map(c=>c.angleId+':'+c.economyId));
  const rows=selectedAngles.map(angle=>({angle,cells:economies.map(e=>byKey.get(`${angle.id}:${e.id}`))})).filter(row=>!matchingKeys?row.cells.length>0:row.cells.some(cell=>matchingKeys.has(cell.angleId+':'+cell.economyId)));
  const matchingCells=rows.flatMap(row=>row.cells.filter(cell=>status==='all'||cell.status===status));
  return {economies,rows,matchingCells,status,counts:coverageCounts(matchingCells)};
}

const COVERAGE_CSV_HEADER=Object.freeze(['Angle_ID','Angle_Name','Group','Discipline','Primary_Module','Related_Modules','Planning_Phase','Economy_ID','Economy_Name','Status','Status_Label','Core_Question','Candidate_Data','Existing_Content_Refs','Prototype_Missing_Years','Verified_Source_IDs','Candidate_Source_IDs','Verified_Source_URLs','Candidate_Source_URLs','Source_Version','Partial_Reviewed_At','Partial_Review_Scope','Partial_Reviewer','Latest_Full_Review_At','Reviewer','Missing_Reason','Index_Version',
  'CSV_Schema_Version','Exported_At_UTC','App_Release_ID','Export_Kind','Export_Scope','Filters_JSON','Row_Number','Export_Row_Count','Coverage_Record_ID','Applicable','Full_Review_Completed','Review_Level','Reviewed_Source_Scope','Reviewed_Catalog_Source_IDs_JSON','Candidate_Source_IDs_JSON','Prototype_Years_Are_Illustrative','Is_Statistical_Observation','Export_Use']);
function researchCoverageCsvDocument(cells,{scope='all',filters={},date=new Date()}={}){
  if(!['all','filtered'].includes(scope))throw Error('無效覆蓋 CSV 範圍。');
  const model=getResearchCoverage(),byAngle=new Map(model.catalog.map(a=>[a.id,a]));
  const snapshot=scope==='all'?{}:Object.fromEntries(['query','economy','group','discipline','module','phase','status'].map(k=>[k,String(filters[k]??(k==='query'?'':'all'))]));
  const expected=scope==='all'?model.cells:filterResearchCoverage(snapshot).matchingCells;
  const key=c=>c.angleId+':'+c.economyId;
  if(!Array.isArray(cells)||!cells.length||cells.length!==expected.length||cells.some((c,i)=>!c||key(c)!==key(expected[i])))throw Error('覆蓋 CSV 必須與完整索引或實際篩選結果一致。');
  const timestamp=csvTimestamp(date);
  // Export canonical matrix cells, not editable caller payloads; full review scope is distinct from partial catalogue references.
  const rows=expected.map((c,i)=>{
    const a=byAngle.get(c.angleId),ec=researchRepository.catalog.getEconomy(c.economyId);
    const urls=ids=>ids.map(id=>researchRepository.catalog.sourceDirectory()[id]?.url||'').filter(Boolean).join(' | ');
    const reviewLevel=c.status==='reviewed'?'full':c.status==='not_applicable'?'applicability_decision':c.partialReviewedAt?'partial':'unreviewed';
    return [a.id,a.name,a.group,a.discipline,a.moduleId,a.relatedModuleIds.join(' / '),a.phaseLabel,ec.id,ec.name,c.status,COVERAGE_STATUS[c.status].label,a.question,a.candidates,c.contentRefs.map(r=>`${r.label}：${r.detail}`).join(' | '),c.contentRefs.filter(r=>r.missingYears?.length).map(r=>`${r.indicatorId}: ${r.missingYears.join(' ')}`).join(' | '),c.citationIds.join(' / '),c.candidateSourceIds.join(' / '),urls(c.citationIds),urls(c.candidateSourceIds),c.sourceVersion,c.partialReviewedAt,c.partialScope,c.partialReviewer,c.latestReviewedAt,c.reviewer,c.missingReason,COVERAGE_INDEX_VERSION,
      CSV_EXPORT_SCHEMA_VERSION,timestamp,csvReleaseId(),'coverage_index',scope,csvJson(snapshot),i+1,expected.length,key(c),c.status!=='not_applicable',c.status==='reviewed',reviewLevel,c.citationIds.length?reviewLevel==='full'?'full_angle_catalogue_review':reviewLevel==='applicability_decision'?'applicability_only':'partial_basic_review':'no_reviewed_source',csvJson(c.citationIds),csvJson(c.candidateSourceIds),c.contentRefs.some(r=>r.dataStatus==='illustrative'),false,'coverage_tracking_not_observation_or_economy_score'];
  });
  return {csv:csvSerialize(COVERAGE_CSV_HEADER,rows),filename:csvFilename(['coverage-index',scope,COVERAGE_INDEX_VERSION],date),rowCount:rows.length,kind:'coverage_index'};
}
function researchCoverageCSV(cells,options={}){return researchCoverageCsvDocument(cells,options).csv;}

export { COVERAGE_CSV_HEADER, COVERAGE_INDEX_VERSION, COVERAGE_STATUS, coverageCounts, coverageSourceIds, filterResearchCoverage, getResearchCoverage, researchCoverageCSV, researchCoverageCsvDocument };

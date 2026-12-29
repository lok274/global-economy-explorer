import { candidateInventory } from "./repositories/teaching.js";
import { researchRepository } from "./repository.js";
import { actionAttr } from "../app/core/action-markup.js";
import { escapeHtml } from "../app/core/format.js";
import { alignComparisonSeries } from "../app/services/comparison.js";
import { dataCache } from "./repositories/cache-registry.js";
import { isReadonlyData, readonlySnapshot } from "./repositories/readonly.js";
import { ACCEPTANCE_RELEASE_ID } from "./acceptance-release.js";
import { ACCEPTANCE_MANUAL_REVIEWS, PHASE1_PROFILE_REVIEWS } from "./acceptance-reviews.js";
import { comparisonFinite } from "./comparison-engine.js";
import { COMPARISON_CSV_HEADER, CSV_EXPORT_SCHEMA_VERSION, comparisonCsvDocument } from "./csv-export.js";
import { COVERAGE_CSV_HEADER, COVERAGE_STATUS, coverageCounts, coverageSourceIds, getResearchCoverage, researchCoverageCsvDocument } from "./research-coverage.js";

/* Runtime progress and acceptance calculations. Policy (criteria) is fixed; results are not.
 * Automatic checks measure only their stated scope. Human evidence is optional, release-bound,
 * and never inferred from a module, citation candidate, or successful deployment.
 */
const PHASE1_CORE_ANGLES = Object.freeze(['A01','A02','A03','A04','B06','C09','C10','D13','D14','D15','G25','H29','H30','H31','X01','X02','X05','X06','X07','X08','X09','X10','X17','X25','X26','X27','X37','X41','X42']);
const ACCEPTANCE_STATES = Object.freeze({
  pass:{label:'已通過',color:'var(--success)'},
  pending:{label:'待驗證',color:'var(--warning)'},
  fail:{label:'未達標',color:'var(--error)'},
  na:{label:'不適用',color:'var(--muted-foreground)'}
});
function progressPercent(n,d) { return d>0 ? 100*n/d : null; }
function progressFormat(p) { return p===null?'—':p.toFixed(1)+'%'; }
function angleProgress(cells) {
  const c=coverageCounts(cells);
  const withContent=c.overview+c.prototype+c.evidence_pending+c.reviewed;
  return {...c,withContent,contentRate:progressPercent(withContent,c.applicable)};
}
function profileModuleProgress(economyId,moduleId) {
  const model=getResearchCoverage();
  const e=candidateInventory.getById('ECONOMIES',economyId);
  const module=e?.modules?.[moduleId];
  const entry=Boolean(module && (module.overview?.trim() || module.question?.trim() || module.claims?.length));
  return {...angleProgress(model.forEconomyModule(economyId,moduleId)),entry};
}
function profileResearchProgress(economyId) {
  const modules=researchRepository.catalog.listModules().map(m=>({id:m.id,...profileModuleProgress(economyId,m.id)}));
  return {...angleProgress(getResearchCoverage().forEconomy(economyId)),
    modules,moduleEntries:modules.filter(m=>m.entry).length,moduleTotal:modules.length};
}
function phaseResearchProgress(phase) {
  const {catalog,cells}=getResearchCoverage();
  const ids=new Set(catalog.filter(a=>a.phases.includes(phase)).map(a=>a.id));
  return {angleTotal:ids.size,...angleProgress(cells.filter(c=>ids.has(c.angleId)))};
}
function acceptanceResult(status,detail,kind='自動資料／邏輯檢查') {return {status,detail,kind};}
function acceptanceCheck(ok,good,bad) {return acceptanceResult(ok?'pass':'fail',ok?good:bad);}
function acceptancePending(detail) {return acceptanceResult('pending',detail,'人工／端對端驗證');}
function acceptanceCandidate(ok,detail,bad) {return ok?acceptancePending(detail):acceptanceResult('fail',bad,'自動發現缺口');}
function validAcceptanceReview(record,releaseId) {
  return !!record && typeof releaseId==='string' && releaseId.length>0 && record.releaseId===releaseId &&
    ['pass','fail','na'].includes(record.status) &&
    typeof record.reviewer==='string' && !!record.reviewer.trim() &&
    typeof record.scope==='string' && !!record.scope.trim() &&
    typeof record.evidence==='string' && !!record.evidence.trim() &&
    typeof record.reviewedAt==='string' && /^\d{4}-\d{2}-\d{2}$/.test(record.reviewedAt) &&
    Number.isFinite(Date.parse(record.reviewedAt));
}
function getReviewedPhase1Profiles(records=PHASE1_PROFILE_REVIEWS,releaseId=ACCEPTANCE_RELEASE_ID) {
  // Phase 1 permits an explicitly reviewed overview, not necessarily a full in-depth angle.
  // A regional aggregate does not satisfy the minimum of eight individual economies.
  return candidateInventory.read('ECONOMIES').filter(e=>{
    if(e.entityType!=='economy')return false;
    const r=records[e.id];
    if(!validAcceptanceReview(r,releaseId)||r.status!=='pass'||!Array.isArray(r.angleIds)||!PHASE1_CORE_ANGLES.every(id=>r.angleIds.includes(id)))return false;
    return PHASE1_CORE_ANGLES.every(id=>{
      const cell=getResearchCoverage().byKey.get(id+':'+e.id);
      const evidence=r.angleEvidence?.[id];
      return !!cell && (cell.status==='not_applicable' || (cell.status!=='not_started'&&
        typeof evidence?.scope==='string'&&evidence.scope.trim()&&Array.isArray(evidence.citationIds)&&evidence.citationIds.length>0&&evidence.citationIds.every(sourceId=>researchRepository.catalog.sourceDirectory()[sourceId])));
    });
  });
}
function sourceRefsPresent(value) {return coverageSourceIds(value).length>0;}
const auditStore=dataCache.region('audit');
const auditCompare=(ids,indicator,mode,year,dataMode)=>alignComparisonSeries(ids,indicator,mode,year,dataMode,{cache:false});
function acceptanceDataAlignment(){
  const r=researchRepository,c=r.catalog;
  const deps=[candidateInventory.read('ECONOMIES'),c.indicatorMap(),c.sourceDirectory(),c.teachingYears(),
    r.evidence.publication(),r.observations.listEconomies('reported'),r.observations.listEconomies('illustrative')];
  const build=()=>readonlySnapshot(computeAcceptanceDataAlignment());
  if(!deps.every(isReadonlyData))return build();
  // Only the aggregate automatic check is retained; never cache thousands of
  // one-use comparison results or manual review decisions.
  return auditStore.read('alignment',deps,build,['derived','formal','illustrative']);
}
function computeAcceptanceDataAlignment() {
  // Exercise the actual production engine with the explicit legacy demo mode. Also reject
  // formal output or rankings from legacy observations. Every real result uses 2–4 objects.
  let missing=0,cases=0,problems=0;
  const other=e=>candidateInventory.read('ECONOMIES').find(x=>x.id!==e.id);
  for(const e of candidateInventory.read('ECONOMIES')) for(const id of Object.keys(researchRepository.catalog.indicatorMap())) {
    const ids=[e.id,other(e).id];
    for(const year of researchRepository.catalog.teachingYears()) {
      const value=e.observations?.[id]?.[year];
      const result=auditCompare(ids,id,'manual',year,'illustrative');
      const row=result.rows[0];cases++;
      if(value===null||value===undefined){missing++;if(row?.value!==null||!row?.missingReason)problems++;}
      else if(!Number.isFinite(value)||row?.value!==value||row?.year!==year)problems++;
      if(result.rankingAllowed||result.aggregationAllowed)problems++;
    }
    const latest=auditCompare(ids,id,'latest',researchRepository.catalog.teachingYears().at(-1),'illustrative');
    if(latest.rankingAllowed||latest.comparisonAllowed)problems++;
    const formal=auditCompare(ids,id,'common',researchRepository.catalog.teachingYears().at(-1),'reported');
    if(formal.rows.some(r=>r.status==='illustrative')||formal.dataMode!=='reported')problems++;
  }
  for(const sample of [candidateInventory.read('ECONOMIES').slice(0,2),candidateInventory.read('ECONOMIES').slice(0,4),candidateInventory.read('ECONOMIES').filter(e=>['EUU','DEU'].includes(e.id))]){
    if(sample.length<2)continue;
    for(const id of Object.keys(researchRepository.catalog.indicatorMap())){
      const expected=researchRepository.catalog.teachingYears().filter(y=>sample.every(e=>comparisonFinite(e.observations[id]?.[y],researchRepository.catalog.indicatorMap()[id]))).at(-1)??null;
      const r=auditCompare(sample.map(e=>e.id),id,'common',researchRepository.catalog.teachingYears().at(-1),'illustrative');
      cases++;
      if(r.yearUsed!==expected||r.rows.length!==sample.length||r.rankingAllowed||(expected===null&&(r.comparisonAllowed||r.rows.some(row=>row.value!==null||!row.missingReason))))problems++;
    }
  }
  return acceptanceCheck(cases>0&&problems===0,
    cases+' 組手動／共同年份檢查，'+missing+' 筆示範缺失保留 null 並附原因；示範與各自最新禁止排名，正式模式不混入示範。',
    cases+' 組檢查發現 '+problems+' 項不符或沒有測試案例。');
}
function acceptanceMatrixIntegrity() {
  const {catalog,cells,byKey}=getResearchCoverage();
  const modules=new Set(researchRepository.catalog.listModules().map(m=>m.id));
  const ok=modules.size===researchRepository.catalog.listModules().length&&catalog.length===100&&new Set(catalog.map(a=>a.id)).size===catalog.length&&
    catalog.every(a=>modules.has(a.moduleId))&&cells.length===catalog.length*candidateInventory.read('ECONOMIES').length&&byKey.size===cells.length&&
    cells.every(c=>COVERAGE_STATUS[c.status]&&(!['reviewed','not_applicable'].includes(c.status)||(c.latestReviewedAt&&c.reviewer&&(c.status==='not_applicable'?c.missingReason:c.citationIds.length&&c.sourceVersion))));
  return acceptanceCheck(ok,modules.size+' 個模組、'+catalog.length+' 個唯一角度、'+cells.length+' 筆獨立記錄對應有效；未覆核不算完成。','矩陣或研究決策資料完整性不符。');
}
function acceptanceStoryCandidates() {
  return candidateInventory.read('STORIES').filter(s=>s.steps?.length>=2&&s.limitations&&s.steps.every(p=>p.narrative&&sourceRefsPresent(p.sourceCode)));
}
function acceptanceInstitutionCandidates() {
  return Object.values(candidateInventory.read('INSTITUTION_COMPARE')).filter(t=>Object.values(t.entities||{}).length>=2&&['design','eligibility','outcomes'].every(g=>t.fields?.some(f=>f.group===g)));
}
function acceptanceGate(id,label,check,manual=false,optional=false) {return {id,label,check,manual,optional};}
function acceptanceCsvMetadata(){
  try{
    const ids=candidateInventory.read('ECONOMIES').slice(0,2).map(e=>e.id), date=new Date('2026-01-01T00:00:00Z');
    const modes=['reported','estimate','forecast','illustrative'];
    const checks=modes.map(mode=>{
      const result=auditCompare(ids,'gdp_growth','manual',2024,mode);
      const file=comparisonCsvDocument(result,researchRepository.catalog.sourceDirectory(),{date,publication:mode==='illustrative'?undefined:researchRepository.evidence.publication()});
      return file.rowCount===ids.length&&file.csv.startsWith('\uFEFF')&&file.kind===result.exportKind;
    });
    const cells=getResearchCoverage().cells,coverage=researchCoverageCsvDocument(cells,{date});
    const headers=['Requested_Year','Observation_Year','Source_Release_ID','Primary_Citation_ID','Missing_Reason','CSV_Schema_Version'];
    const ok=checks.every(Boolean)&&coverage.rowCount===cells.length&&headers.every(key=>COMPARISON_CSV_HEADER.includes(key))&&['Export_Scope','Review_Level','Is_Statistical_Observation'].every(key=>COVERAGE_CSV_HEADER.includes(key));
    return acceptanceCandidate(ok,'CSV v'+CSV_EXPORT_SCHEMA_VERSION+'：四種資料模式及 '+coverage.rowCount+' 筆覆蓋資料通過執行期結構檢查；仍須保留實際下載、試算表匯入及來源條款覆核證據。','CSV 實際輸出或欄位契約不符合要求。');
  }catch(error){return acceptanceResult('fail','CSV 匯出驗證失敗：'+error.message);}
}

const ACCEPTANCE_PHASES = [
  {phase:1,title:'基礎探索及核心比較',criteria:[
    acceptanceGate('P1-01','至少 8 個已覆核的經濟體檔案',()=>{const r=getReviewedPhase1Profiles();return acceptanceCheck(r.length>=8,r.length+' 個經濟體已有涵蓋核心概覽的有效覆核紀錄。',r.length+' / 8 個；部分查核、候選文字及示範資料不能當作正式檔案覆核。');}),
    acceptanceGate('P1-02','搜尋、篩選及查看檔案',()=>acceptanceCandidate(candidateInventory.read('ECONOMIES').length>0,candidateInventory.read('ECONOMIES').length+' 個研究對象可供檢索；須驗證中文／英文／別名搜尋、篩選與返回狀態。','沒有經濟體資料。'),true),
    acceptanceGate('P1-03','可選取 2–4 個經濟體比較',()=>acceptanceCandidate(candidateInventory.read('ECONOMIES').length>=4,'需測試新增、移除、2–4 個上限、比較結果及返回。','研究對象不足 4 個。'),true),
    acceptanceGate('P1-04','核心數據及居民生活有可用內容',()=>{const ids=new Set(PHASE1_CORE_ANGLES),c=angleProgress(getResearchCoverage().cells.filter(c=>ids.has(c.angleId)));return acceptancePending('核心範圍有 '+c.withContent+' / '+c.applicable+' 個候選入口、'+c.reviewed+' 個深入覆核；須證明核心資料真實可用，不能以示範代替。');},true),
    acceptanceGate('P1-05','已覆核檔案有地理、歷史、政治、社會文化及生活背景',()=>{const n=getReviewedPhase1Profiles().length;return acceptanceCheck(n>=8,n+' 個個別經濟體已有核心概覽覆核。','尚無足夠的正式核心概覽覆核（'+n+' / 8）。');}),
    acceptanceGate('P1-06','D01–D12 目錄與獨立覆蓋資料完整',acceptanceMatrixIntegrity),
    acceptanceGate('P1-07','每個圖表顯示指標、單位、期間、資料狀態及來源入口',()=>acceptancePending('須逐圖抽查及驗證來源抽屜、圖表替代閱讀；有指標定義不足以通過。'),true),
    acceptanceGate('P1-08','缺失與無法比較的情況有說明（年份對齊邏輯）',acceptanceDataAlignment),
    acceptanceGate('P1-09','真實資料與示例資料清楚分離',()=>acceptancePending('全站使用狀態隔離資料庫，候選草稿只在教學工作區；須補完整人工／端對端覆核各頁、匯出、鍵盤及手機，不僅依賴自動測試。'),true),
    acceptanceGate('P1-10','桌面及手機可完成主要流程',()=>acceptancePending('需保存桌面與窄螢幕端對端測試結果。'),true),
    acceptanceGate('P1-11','主要流程可用鍵盤操作',()=>acceptancePending('需完整測試 Tab、Enter/Space、焦點順序與抽屜返回。'),true)
  ]},
  {phase:2,title:'深入內容與制度比較',criteria:[
    acceptanceGate('P2-01','至少一條有來源的社會／制度或歷史故事',()=>{const n=acceptanceStoryCandidates().filter(s=>s.id!=='smartphone_gvc').length;return acceptanceCandidate(n>=1,n+' 篇有來源索引的候選故事；須查對逐項證據、內容及限制。','未找到具備步驟、來源及限制的候選故事。');},true),
    acceptanceGate('P2-02','至少兩個可操作的制度比較專題（含教育）',()=>{const t=acceptanceInstitutionCandidates();return acceptanceCandidate(t.length>=2&&t.some(x=>x.id==='education'),t.length+' 個具資料欄位的專題；須驗證操作、比較口徑及引用。','不足兩個具基本欄位的專題或缺教育專題。');},true),
    acceptanceGate('P2-03','可切換並排歷史時間軸',()=>{const n=Object.values(candidateInventory.read('HISTORY_TIMELINES')).filter(a=>a.length).length;return acceptanceCandidate(n>=2,n+' 個對象具時間軸；須測試並排、事件篩選、來源與日期。','不足兩個對象具時間軸。');},true),
    acceptanceGate('P2-04','制度規定、適用人群、有效時間及實際成效分開',()=>{const t=acceptanceInstitutionCandidates();return acceptanceCandidate(t.length>=2,t.length+' 個專題具分類欄位；仍須逐筆查對法源、日期、成效及適用性。','制度資料分類不足。');},true),
    acceptanceGate('P2-05','事件、概念、圖表及經濟體檔案互相連結',()=>acceptancePending('須逐條驗證雙向導覽連結及返回閱讀狀態。'),true),
    acceptanceGate('P2-06','CSV 匯出保留關鍵中繼資料（已提供）',acceptanceCsvMetadata,true)
  ]},
  {phase:3,title:'全球連繫與議題研究',criteria:[
    acceptanceGate('P3-01','完整全球供應鏈故事',()=>acceptanceCandidate(acceptanceStoryCandidates().some(s=>s.id==='smartphone_gvc'),'智能手機故事有步驟、來源索引及限制；仍須查證內容與互動。','缺全球供應鏈候選故事。'),true),
    acceptanceGate('P3-02','全球關係網絡有可查閱來源及年份',()=>{const n=candidateInventory.read('GLOBAL_NETWORK_LAYERS').filter(l=>l.links?.length&&sourceRefsPresent(l.source)).length;return acceptanceCandidate(n>0,n+' 個具來源索引的圖層；須查核每條連線的資料年份、來源與證據類型。','未找到有來源的網絡圖層。');},true),
    acceptanceGate('P3-03','至少兩個跨地區全球議題',()=>{const n=candidateInventory.read('GLOBAL_ISSUES').filter(i=>new Set(i.affected||[]).size>=2&&i.limit).length;return acceptanceCandidate(n>=2,n+' 個跨對象議題有內容及限制；待查證跨地區證據。','不足兩個跨地區議題。');},true),
    acceptanceGate('P3-04','貿易、外交及移民關係類型的資料層分離',()=>{const ids=new Set(candidateInventory.read('GLOBAL_NETWORK_LAYERS').map(l=>l.id)),es=new Set(candidateInventory.read('ECONOMIES').map(e=>e.id));return acceptanceCheck(['trade','diplomacy','migration'].every(id=>ids.has(id))&&ids.size===candidateInventory.read('GLOBAL_NETWORK_LAYERS').length&&candidateInventory.read('GLOBAL_NETWORK_LAYERS').every(l=>l.links?.length&&l.links.every(e=>es.has(e.from)&&es.has(e.to)&&e.label&&e.type)),ids.size+' 個不同圖層 ID，貿易、外交、移民有各自資料層且連線指向有效經濟體。','所需類型、連線、資料 ID 不符。');}),
    acceptanceGate('P3-05','區域與成員沒有重複加總',()=>acceptancePending('須以 EU-27／德國及其他聚合情境測試圖表、比較、故事與報告。'),true)
  ]},
  {phase:4,title:'互動關聯及探究學習',criteria:[
    acceptanceGate('P4-01','情境控制項改變結果，輸出可追溯至規則及假設',()=>{const n=candidateInventory.read('SCENARIOS').filter(s=>s.assumptions?.length&&s.channels?.length&&s.limits&&['short','medium','long'].every(h=>s.horizonNote?.[h])).length;return acceptanceCandidate(n>0,n+' 個定性情境具前提、傳導及限制；須驗證強度與時間控制實際改變輸出。','沒有具足夠前提的情境。');},true),
    acceptanceGate('P4-02','六種研究視角與居民角色切換改變閱讀及案例',()=>{const n=researchRepository.catalog.listPerspectives().filter(p=>p.id!=='default').length;return acceptanceCandidate(n>=6&&candidateInventory.read('RESIDENT_ROLES').length>=2,n+' 種研究視角、'+candidateInventory.read('RESIDENT_ROLES').length+' 種居民角色已定義；須逐一驗證與居民個案限制。','研究視角或居民角色不足。');},true),
    acceptanceGate('P4-03','共用資料在各視角一致',()=>acceptancePending('須對照視角切換前後同經濟體、指標、年份及來源，並確認關聯圖的假設標示。'),true),
    acceptanceGate('P4-04','學習進度保存方式明確並可恢復',()=>acceptancePending('現有 localStorage 原型；須測試重新載入、重設及不可用時的處理。'),true),
    acceptanceGate('P4-05','帳戶／教師功能權限及存取驗證（如適用）',()=>acceptancePending('網站為本機原型；正式帳戶、分享及權限未驗證。若明確限定不提供此類功能，需記錄範圍決策。'),true,true)
  ]},
  {phase:5,title:'智能及個人化學習（後期選項）',criteria:[
    acceptanceGate('P5-01','代表問題的主要事實與引用可追查',()=>{const n=researchRepository.teaching.sampleQuestions().length;return acceptancePending(n+' 個代表性問題；已接駁正式發布投影及逐筆引證；合成測試非真實查證，須逐問人工驗證。');},true),
    acceptanceGate('P5-02','答案如實處理缺失、版本及比較限制',()=>acceptancePending('已設範圍／年份／資料狀態及缺口規則，須用真實發布資料人工核對；不以來源索引存在作通過。'),true),
    acceptanceGate('P5-03','研究報告保留來源、年份、推論及假設',()=>acceptancePending('已按比較範圍、主題及期間過濾並保留引證角色；須核對真實 Markdown 及每項主張來源。'),true),
    acceptanceGate('P5-04','資料隔離、帳戶及教師功能權限（如適用）',()=>acceptancePending('教師任務目前為本機預覽；尚無正式權限驗收，需確認 Phase 5 交付範圍。'),true,true)
  ]}
];
function summarizeAcceptanceRows(rows) {
  const counts={pass:0,pending:0,fail:0,na:0};
  rows.forEach(r=>{counts[r.status]++;});
  const applicable=rows.length-counts.na;
  return {...counts,total:rows.length,applicable,rate:progressPercent(counts.pass,applicable),
    complete:applicable>0&&counts.pass===applicable};
}
function evaluateAcceptanceCriterion(c, reviews=ACCEPTANCE_MANUAL_REVIEWS,releaseId=ACCEPTANCE_RELEASE_ID) {
  let result;
  try {result=c.check(); if(!result||!ACCEPTANCE_STATES[result.status])throw Error('invalid result');}
  catch(e){result=acceptanceResult('fail','執行檢查時發生錯誤；請檢查測試輸出。');}
  const r=reviews[c.id];
  // An explicit review may resolve a pending criterion, never override an objective failure.
  if(c.manual&&result.status==='pending'&&validAcceptanceReview(r,releaseId)&&(r.status!=='na'||c.optional)) {
    result=acceptanceResult(r.status,r.scope+'；證據：'+r.evidence+'；覆核：'+r.reviewer+'（'+r.reviewedAt+'）','版本綁定人工覆核');
  }
  return {id:c.id,label:c.label,...result};
}
function getPhaseAcceptance() {
  let previousComplete=true;
  return ACCEPTANCE_PHASES.map(p=>{
    const rows=p.criteria.map(c=>evaluateAcceptanceCriterion(c));
    // agent.md §17 gate: every stage must have its real release checklist reviewed.
    rows.push(evaluateAcceptanceCriterion(acceptanceGate('P'+p.phase+'-G17','§17 發布品質與資料一致性覆核',
      ()=>acceptancePending('須核對來源定位、時點、口徑、資料限制、錯誤狀態、替代閱讀及未完成項目；不得以部署成功代替驗收。'),true)));
    const summary=summarizeAcceptanceRows(rows), dependenciesMet=previousComplete;
    const complete=summary.complete&&dependenciesMet;
    previousComplete=complete;
    return {...p,rows,...summary,criteriaComplete:summary.complete,complete,dependenciesMet,research:phaseResearchProgress(p.phase)};
  });
}
function renderProgressBar(n,d,label,color='var(--primary)') {
  const rate=progressPercent(n,d);
  return '<div class="space-y-1"><div class="flex justify-between gap-2 text-xs"><span class="text-[var(--muted-foreground)]">'+escapeHtml(label)+'</span><span class="font-semibold tabular-nums">'+n+' / '+d+' · '+progressFormat(rate)+'</span></div><div role="progressbar" aria-label="'+escapeHtml(label)+'" aria-valuemin="0" aria-valuemax="100" '+(rate===null?'aria-valuetext="不適用"':'aria-valuenow="'+rate.toFixed(1)+'"')+' class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden"><div class="h-full" style="width:'+(rate??0)+'%;background:'+color+'"></div></div></div>';
}
function renderProfileResearchProgress(economyId) {
  const p=profileResearchProgress(economyId);
  return '<div class="space-y-2">'+renderProgressBar(p.moduleEntries,p.moduleTotal,'模組原型入口')+renderProgressBar(p.withContent,p.applicable,'候選內容覆蓋')+renderProgressBar(p.reviewed,p.applicable,'正式研究覆核','var(--success)')+
    '<div class="text-[var(--muted-foreground)]">有入口／示範或部分證據不等於完整覆核；不適用 '+p.not_applicable+' 筆不計入研究分母。</div><button type="button" '+actionAttr(['openEconomyCoverage',economyId])+' class="w-full rounded border border-[var(--border)] bg-[var(--card)] p-2 text-left hover:border-[var(--primary)] cursor-pointer"><span class="font-semibold text-[var(--link)]">研究角度覆蓋 →</span></button></div>';
}
function profileModuleLabel(p) {
  if(p.applicable===0&&p.total>0)return '不適用';
  if(p.applicable>0&&p.reviewed===p.applicable)return '完整覆核 '+p.reviewed+'/'+p.applicable;
  if(p.withContent||p.entry)return '候選 '+p.withContent+'/'+p.applicable+' · 覆核 '+p.reviewed+'/'+p.applicable;
  return '尚無內容';
}
function renderPhaseAcceptance() {
  const phases=getPhaseAcceptance(), all=summarizeAcceptanceRows(phases.flatMap(p=>p.rows)), completed=phases.filter(p=>p.complete).length;
  const research=angleProgress(getResearchCoverage().cells);
  return '<section id="phase-acceptance" aria-labelledby="phase-acceptance-heading" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">'+
    '<div class="flex flex-wrap justify-between gap-2"><div><h2 id="phase-acceptance-heading" class="font-editorial text-xl font-bold">開發階段驗收與完成度（agent.md §13、§17）</h2><p class="text-xs text-[var(--muted-foreground)] mt-1">以獨立研究記錄、即時資料檢查及有證據的覆核決策計算。發布版本 '+escapeHtml(ACCEPTANCE_RELEASE_ID)+'。</p></div><a class="text-xs text-[var(--link)] hover:underline" href="https://github.com/lok274/global-economy-explorer/actions" target="_blank" rel="noopener noreferrer">查看 GitHub Actions 測試紀錄 ↗</a></div>'+
    '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">'+
    [['候選內容覆蓋',research.withContent,research.applicable],['正式研究覆核',research.reviewed,research.applicable],['驗收條件通過',all.pass,all.applicable],['完整驗收階段',completed,phases.length]].map(([label,n,d])=>'<div class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">'+renderProgressBar(n,d,label,label==='正式研究覆核'||label==='驗收條件通過'?'var(--success)':'var(--primary)')+'</div>').join('')+'</div>'+
    '<p class="text-xs text-[var(--muted-foreground)]">待驗證和未達標均不算通過；原型存在、部分來源查核、單次測試或成功部署都不是正式階段驗收。每階段還須通過 §17 及前置階段。規劃角度可以跨階段，不能把各階段筆數相加。</p>'+
    phases.map(p=>'<article class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 sm:p-4 space-y-3" data-acceptance-phase="'+p.phase+'"><div class="flex justify-between gap-2 flex-wrap"><div><h3 class="font-semibold text-sm">Phase '+p.phase+' · '+escapeHtml(p.title)+'</h3><p class="text-xs text-[var(--muted-foreground)] mt-1">'+(p.dependenciesMet?'前置階段：符合':'前置階段尚未正式驗收')+'</p></div><span class="text-xs font-semibold rounded-full border px-2 py-1" style="color:'+(p.complete?'var(--success)':'var(--warning)')+'">'+(p.complete?'階段已驗收':'尚未驗收')+'</span></div>'+
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">'+renderProgressBar(p.pass,p.applicable,'驗收條件通過','var(--success)')+renderProgressBar(p.research.reviewed,p.research.applicable,'規劃角度完整覆核','var(--success)')+'</div>'+
      '<div class="flex flex-wrap gap-3 text-xs">'+Object.entries(ACCEPTANCE_STATES).map(([k,m])=>'<span style="color:'+m.color+'">'+m.label+' '+p[k]+'</span>').join('')+'</div>'+
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">'+p.rows.map(r=>'<div data-acceptance-id="'+r.id+'" data-acceptance-status="'+r.status+'" class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 space-y-1"><div class="flex items-start justify-between gap-2"><span class="font-semibold text-xs">'+escapeHtml(r.label)+'</span><span class="text-xs font-semibold whitespace-nowrap" style="color:'+ACCEPTANCE_STATES[r.status].color+'">'+ACCEPTANCE_STATES[r.status].label+'</span></div><p class="text-xs text-[var(--muted-foreground)]">'+escapeHtml(r.detail)+'</p><div class="text-xs text-[var(--muted-foreground)] font-mono">'+r.id+' · '+escapeHtml(r.kind)+'</div></div>').join('')+'</div></article>').join('')+'</section>';
}

export { acceptanceDataAlignment, acceptanceGate, acceptanceMatrixIntegrity, acceptancePending, acceptanceResult, angleProgress, evaluateAcceptanceCriterion, getPhaseAcceptance, phaseResearchProgress, profileModuleLabel, profileModuleProgress, profileResearchProgress, progressFormat, progressPercent, renderPhaseAcceptance, renderProfileResearchProgress, renderProgressBar, summarizeAcceptanceRows };

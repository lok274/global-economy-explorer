// Stage 35: read-only readiness projections over the pinned, validated WDI quality model.
// Counts are per batch, never summed across overlapping source versions.
import {comparisonGroupKey,COMPARISON_MEMBERSHIP_SETS} from "../data/comparison-engine.js";
const LOCAL_STATUSES=['pending','candidate','confirmedMissing','needsCorrection','rejected','stale'];
const ISSUE_LABELS=Object.freeze({
  recheck:'待第二次 API 查詢',missing:'來源明示缺失',classification:'擬定實績分類待核',estimate:'機構估計（不可轉實績）',
  fiscal:'財政年度口徑',aggregate:'區域聚合及成員',mapping:'缺正式比較映射',pending:'尚未本機覆核',
  candidate:'本機擬核准（未認證）',confirmedMissing:'本機記錄缺失',needsCorrection:'本機待修正',rejected:'本機不建議發布',stale:'本機須重新覆核'
});
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
function readinessRow(model,o,localStatus='pending'){
  const q=model.quality(o.id);
  need(q&&q.observation===o&&LOCAL_STATUSES.includes(localStatus),'準備度資料或本機狀態不符');
  const issues=[...(!q.crosschecked?['recheck']:[]),...(q.missing?['missing']:[]),...(o.status==='reported'?['classification']:[]),
    ...(o.status==='estimate'?['estimate']:[]),...(o.periodBasis==='fiscal'?['fiscal']:[]),...(o.membershipSetId?['aggregate']:[]),...(!q.mapping?['mapping']:[]),localStatus];
  return {id:o.id,economyId:o.economyId,seriesCode:o.seriesCode,year:o.year,proposedStatus:o.status,periodStart:o.periodStart,periodEnd:o.periodEnd,
    periodBasis:o.periodBasis,grade:q.grade,crosschecked:q.crosschecked,missing:q.missing,mapping:q.mapping,localStatus,issues};
}
function buildReleaseReadiness(model,statusOf=()=> 'pending'){
  const records=model.rows.map(o=>readinessRow(model,o,statusOf(o.id)));
  const counts=Object.fromEntries(Object.keys(ISSUE_LABELS).map(k=>[k,records.filter(r=>r.issues.includes(k)).length]));
  const series=model.series.map(s=>{
    const rows=records.filter(r=>r.seriesCode===s.code);
    return {code:s.code,total:rows.length,A:rows.filter(r=>r.grade==='A').length,B:rows.filter(r=>r.grade==='B').length,C:rows.filter(r=>r.grade==='C').length,
      recheck:rows.filter(r=>!r.crosschecked).length,mappingMissing:rows.filter(r=>!r.mapping).length,localCandidate:rows.filter(r=>r.grade==='A'&&r.localStatus==='candidate').length,
      fiscal:rows.filter(r=>r.issues.includes('fiscal')).length,aggregate:rows.filter(r=>r.issues.includes('aggregate')).length};
  });
  return {batchId:model.key.batchId,sourceVersion:model.key.sourceVersion,total:records.length,series,issues:counts,records,identityVerified:false,approvedForFormalUse:false};
}
function matchesReadinessIssue(model,o,localStatus,issue){
  return issue===''||Object.hasOwn(ISSUE_LABELS,issue)&&readinessRow(model,o,localStatus).issues.includes(issue);
}
function previewReleaseReadiness(model,seriesCode,year,statusOf=()=> 'pending'){
  need(model.series.some(s=>s.code===seriesCode)&&Number.isInteger(year)&&model.rows.some(o=>o.year===year),'請選擇已登記指標及年度');
  const candidates=model.rows.filter(o=>o.seriesCode===seriesCode&&o.year===year);
  const records=candidates.map(o=>readinessRow(model,o,statusOf(o.id))),groups=new Map(),source=model.source;
  candidates.forEach((o,i)=>{
    const r=records[i];
    // Structural candidates only. Never synthesize a published record, approval or comparison mapping.
    if(r.grade!=='A')return;
    const key=comparisonGroupKey({...o,sourceId:source.catalogId,sourceVersion:source.version,releaseDate:source.releaseDate});
    if(!groups.has(key))groups.set(key,{periodStart:o.periodStart,periodEnd:o.periodEnd,proposedStatus:o.status,periodBasis:o.periodBasis,records:[],memberships:[]});
    const group=groups.get(key);
    group.records.push(r);
    if(o.membershipSetId)group.memberships.push({economyId:o.economyId,membershipSetId:o.membershipSetId});
  });
  const cohorts=[...groups.values()].map(g=>{
    const overlaps=[],unknownMemberships=[];
    for(const m of g.memberships){
      const set=COMPARISON_MEMBERSHIP_SETS[m.membershipSetId];
      if(!set||set.aggregateId!==m.economyId){unknownMemberships.push(m.economyId);continue}
      const members=set.members.filter(id=>g.records.some(r=>r.economyId===id));
      if(members.length)overlaps.push({aggregateId:m.economyId,memberIds:members});
    }
    const {memberships,...group}=g;
    return {...group,overlaps,unknownMemberships,localCandidateCount:g.records.filter(r=>r.localStatus==='candidate').length,
      potentialSameContract:g.records.length>=2,rankingAuthorized:false,aggregationAuthorized:false};
  });
  return {batchId:model.key.batchId,seriesCode,year,total:records.length,records,cohorts,excluded:records.filter(r=>r.grade!=='A'),
    localCandidateCount:records.filter(r=>r.grade==='A'&&r.localStatus==='candidate').length,potentialHandoffOnly:true,identityVerified:false,approvedForFormalUse:false};
}
export {ISSUE_LABELS,buildReleaseReadiness,matchesReadinessIssue,previewReleaseReadiness};

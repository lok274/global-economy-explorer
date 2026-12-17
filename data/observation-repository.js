/* One status-scoped read boundary for every quantitative consumer.
 * This is data integrity isolation for public static assets, not access control. */
function isolateObservationEconomies({mode,identities,illustrativeEconomies,officialObservations}) {
  if(!Object.hasOwn(COMPARISON_DATA_MODES,mode)) return [];
  if(mode==='illustrative'){
    return identities.map(identity=>{
      const draft=illustrativeEconomies.find(e=>e.id===identity.id);
      return {...identity,observations:draft?.observations||{},missingReasons:draft?.missingReasons||{}};
    });
  }
  const current=Array.isArray(officialObservations[mode])?officialObservations[mode]:[];
  return identities.map(identity=>{
    const comparisonObservations=Object.create(null);
    // A misplaced record is never accepted or relabelled. Metadata validation follows in engine.
    for(const record of current){
      if(!record||record.status!==mode||record.economyId!==identity.id||
         typeof record.indicatorId!=='string'||!Object.hasOwn(INDICATORS,record.indicatorId))continue;
      (comparisonObservations[record.indicatorId] ||= []).push({...record});
    }
    return {...identity,comparisonObservations};
  });
}
function observationEconomies(mode){
  return isolateObservationEconomies({mode,identities:ECONOMY_IDENTITIES,illustrativeEconomies:ECONOMIES,officialObservations:OFFICIAL_OBSERVATIONS});
}
function latestObservation(economyId,indicatorId,mode='reported'){
  const ind=INDICATORS[indicatorId],ec=observationEconomies(mode).find(e=>e.id===economyId);
  if(!ind||!ec)return null;
  const series=comparisonBuildSeries(ec,ind,YEARS,mode,SOURCES,COMPARISON_MEMBERSHIP_SETS);
  const observation=series.records.slice().sort(comparisonLatestOrder)[0]||null;
  return comparisonRow(ec,observation,observation?null:comparisonMissingReason(series,mode),null,null,ind,mode);
}
function isIllustrativeWorkspace(){return state.compareDataMode==='illustrative';}
function workspaceIdentityEconomies(){return isIllustrativeWorkspace()?ECONOMIES:ECONOMY_IDENTITIES;}
function workspaceIndicatorExplanation(ind,kind){
  if(isIllustrativeWorkspace())return (ILLUSTRATIVE_INDICATOR_EXPLANATIONS[ind.id]?.[kind==='can'?'canExplain':'cannotExplain']||'尚待補充教學說明。');
  return kind==='can'?'僅可解讀符合契約的實際觀測；未有資料時不推論。':'不同期間、統計範圍、方法和版本不得混用；候選來源並非觀測證據。';
}
function observationPartitionIssues(partitions=OFFICIAL_OBSERVATIONS){
  const issues=[];
  for(const mode of ['reported','estimate','forecast']){
    if(!Array.isArray(partitions[mode])){issues.push(mode+': partition must be an array');continue;}
    for(const record of partitions[mode]){
      const ec=ECONOMY_IDENTITIES.find(e=>e.id===record?.economyId),ind=INDICATORS[record?.indicatorId];
      if(!record||record.status!==mode||!ec||!ind){issues.push(mode+': misplaced/unknown observation');continue;}
      const checked=comparisonNormalizeObservation(record,ec,ind,SOURCES,COMPARISON_MEMBERSHIP_SETS);
      if(!checked.valid)issues.push(mode+': '+checked.reason);
    }
  }
  for(const key of Object.keys(partitions))if(!['reported','estimate','forecast'].includes(key))issues.push('Unexpected partition: '+key);
  return issues;
}

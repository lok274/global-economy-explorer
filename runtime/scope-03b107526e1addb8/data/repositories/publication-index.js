/* Derived indexes over a validated publication projection. No provider, no
 * promotion, no raw staging data. Private Maps, immutable query lists. */
const PUBLICATION_MODES=Object.freeze(['reported','estimate','forecast']);
const EMPTY=Object.freeze([]);
const cached=new WeakMap();
const add=(index,key,value)=>{const rows=index.get(key);if(rows)rows.push(value);else index.set(key,[value]);};
const freezeBuckets=index=>{for(const rows of index.values())Object.freeze(rows);};
function createPublicationIndex(publication){
  const sources=new Map(),citations=new Map(),claims=new Map(),byMode=new Map();
  if(publication?.valid===true){
    for(const row of publication.sources||[])if(row.publicationStatus==='published'&&!sources.has(row.id))sources.set(row.id,row);
    for(const row of publication.citations||[])if(row.publicationStatus==='published'&&!citations.has(row.id))citations.set(row.id,row);
    for(const row of publication.claims||[])if(row.publicationStatus==='published'&&!claims.has(row.id))claims.set(row.id,row);
    for(const mode of PUBLICATION_MODES){
      const byId=new Map(),byEconomy=new Map(),claimByEconomy=new Map(),orderedClaims=[],claimOrder=new Map();
      for(const row of publication.observations?.[mode]||[]){
        if(!row||row.status!==mode||row.publicationStatus!=='published')continue;
        if(!byId.has(row.observationId))byId.set(row.observationId,row);
        if(!byEconomy.has(row.economyId))byEconomy.set(row.economyId,new Map());
        const byIndicator=byEconomy.get(row.economyId);
        if(!byIndicator.has(row.indicatorId))byIndicator.set(row.indicatorId,{rows:[],years:new Map()});
        const bucket=byIndicator.get(row.indicatorId);bucket.rows.push(row);add(bucket.years,row.year,row);
      }
      for(const byIndicator of byEconomy.values())for(const bucket of byIndicator.values()){Object.freeze(bucket.rows);freezeBuckets(bucket.years);}
      for(const claim of claims.values()){
        if(claim.observationMode&&claim.observationMode!==mode)continue;
        claimOrder.set(claim.id,orderedClaims.length);orderedClaims.push(claim);
        if(!claim.economyIds.length)add(claimByEconomy,null,claim);
        else for(const id of claim.economyIds)add(claimByEconomy,id,claim);
      }
      freezeBuckets(claimByEconomy);Object.freeze(orderedClaims);
      byMode.set(mode,{byId,byEconomy,orderedClaims,claimByEconomy,claimOrder});
    }
  }
  function observationRows(mode,economyId,indicatorId,year){
    const bucket=byMode.get(mode)?.byEconomy.get(economyId)?.get(indicatorId);
    return year===undefined?bucket?.rows||EMPTY:bucket?.years.get(year)||EMPTY;
  }
  function claimRows(mode,economyIds){
    const index=byMode.get(mode);if(!index)return EMPTY;
    if(economyIds===undefined)return index.orderedClaims;
    if(!Array.isArray(economyIds))return EMPTY;
    const ids=new Set(economyIds),hits=new Set(index.claimByEconomy.get(null)||EMPTY);
    for(const id of ids)for(const row of index.claimByEconomy.get(id)||EMPTY)hits.add(row);
    return Object.freeze([...hits].filter(row=>row.economyIds.every(id=>ids.has(id))).sort((a,b)=>index.claimOrder.get(a.id)-index.claimOrder.get(b.id)));
  }
  return Object.freeze({
    source:id=>sources.get(id),citation:id=>citations.get(id),claim:id=>claims.get(id),
    observation:(mode,id)=>byMode.get(mode)?.byId.get(id),
    observations:observationRows,claims:claimRows
  });
}
function publicationIndex(publication){
  if(!publication||typeof publication!=='object')return createPublicationIndex(null);
  // Only production's immutable snapshots are cached. Mutable test/custom
  // projections are rebuilt rather than serving outdated references.
  if(cached.has(publication))return cached.get(publication);
  const lists=[publication.sources,publication.citations,publication.claims,...PUBLICATION_MODES.map(mode=>publication.observations?.[mode])];
  const immutable=Object.isFrozen(publication)&&Object.isFrozen(publication.observations)&&lists.every(rows=>Array.isArray(rows)&&Object.isFrozen(rows)&&rows.every(row=>Object.isFrozen(row)))&&publication.claims.every(c=>Object.isFrozen(c.economyIds));
  if(!immutable)return createPublicationIndex(publication);
  cached.set(publication,createPublicationIndex(publication));
  return cached.get(publication);
}
export { PUBLICATION_MODES, createPublicationIndex, publicationIndex };

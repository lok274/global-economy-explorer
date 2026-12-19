// Read-only A02 research availability, not a publication or comparison gate.
// Exact first-pilot scope; no draft/staging imports, no new observation records.
import { researchRepository } from "../../data/repository.js";
import { publicationIndex, PUBLICATION_MODES } from "../../data/repositories/publication-index.js";
const GDP_RESEARCH_SCOPE=Object.freeze({indicatorId:'gdp_nominal',year:2024,economyIds:Object.freeze(['BRA','CHN','DEU','EUU','HKG','IDN','IND','JPN','MEX','SAU','SGP','USA','ZAF'])});

function gdpResearchAvailability(mode){
  if(!PUBLICATION_MODES.includes(mode))return null;
  const pub=researchRepository.evidence.publication(),index=publicationIndex(pub);
  const {indicatorId,year,economyIds}=GDP_RESEARCH_SCOPE;
  const rows=economyIds.map(id=>{
    const economy=researchRepository.catalog.getEconomy(id);
    const base={id,name:economy?.name||id,entityType:economy?.entityType||null,status:'unavailable',record:null};
    if(!pub?.valid||!economy)return {...base,status:'blocked'};
    const records=index.observations(mode,id,indicatorId,year);
    if(!records.length)return base;
    // Do not choose arbitrarily among multiple published versions/periods/scopes.
    if(records.some(o=>{
      const c=index.citation(o.primaryCitationId),s=index.source(o.sourceRef);
      return !s||!c||c.sourceRef!==s.id||c.target?.kind!=='observation'||c.target?.id!==o.observationId||c.role!=='supports'||
        !o.citationIds?.includes(c.id)||o.status!==mode||o.publicationStatus!=='published'||o.economyId!==id||o.indicatorId!==indicatorId||o.year!==year||
        !(Number.isFinite(o.value)||(o.value===null&&o.missingReason));
    }))return {...base,status:'blocked'};
    if(records.length!==1)return {...base,status:'multiple'};
    const record=records[0];
    return {...base,status:record.value===null?'source-null':'available',record};
  });
  const counts=Object.fromEntries(['available','source-null','unavailable','multiple','blocked'].map(status=>[status,rows.filter(r=>r.status===status).length]));
  return {mode,valid:pub?.valid===true,year,indicatorId,rows,counts,total:rows.length};
}

function gdpResearchQuestions(mode){
  const model=gdpResearchAvailability(mode);
  return model?model.rows.filter(r=>r.status==='available').map(r=>({economyId:r.id,query:r.name+' '+model.year+' 年名義 GDP'})):[];
}
export { GDP_RESEARCH_SCOPE, gdpResearchAvailability, gdpResearchQuestions };

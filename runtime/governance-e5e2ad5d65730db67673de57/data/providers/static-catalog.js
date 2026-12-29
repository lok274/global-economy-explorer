import { BASIC_INFO_REVIEW_DATE, CLAIM_TYPES, CONTENT_MODULES, ECONOMY_IDENTITIES, INDICATORS, PERSPECTIVES, SOURCES, YEARS } from "../catalog.js";
import { RESEARCH_ANGLE_CATALOG } from "../research-angles.js";

import { PUBLICATION_MAPPINGS } from "../publication-state.js";

function readStaticCatalog(){
 const indicators=Object.fromEntries(Object.entries(INDICATORS).map(([id,v])=>[id,{...v,comparisonSeries:[...(v.comparisonSeries||[]),...PUBLICATION_MAPPINGS.filter(m=>m.indicatorId===id).map(({indicatorId,...m})=>m)]}]));
 return { BASIC_INFO_REVIEW_DATE, CLAIM_TYPES, CONTENT_MODULES, ECONOMY_IDENTITIES, INDICATORS:indicators, PERSPECTIVES, SOURCES, YEARS, RESEARCH_ANGLE_CATALOG };}

export { readStaticCatalog };

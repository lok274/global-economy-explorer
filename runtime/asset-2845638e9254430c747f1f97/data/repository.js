import { catalogRepository } from "./repositories/catalog.js";
import { teachingRepository, prepareTeachingGroups } from "./repositories/teaching.js";
import { evidenceRepository } from "./repositories/evidence.js";
import { observationRepository } from "./observation-repository.js";
import { dataCache } from "./repositories/cache-registry.js";

// Application-facing data access facade. No raw dataset and no write/publish API.
const researchRepository=Object.freeze({
  get catalog(){return catalogRepository;},
  get teaching(){return teachingRepository;},
  get evidence(){return evidenceRepository;},
  get observations(){return observationRepository;},
  // Explicit M03 preparation capability. No caller-selected teaching partitions.
  async prepareComparisonData(mode){
    if(!['reported','estimate','forecast','illustrative'].includes(mode))throw Error('未知比較資料模式。');
    if(mode==='illustrative')await prepareTeachingGroups(['overview']);
  },
  cache:Object.freeze({diagnostics:dataCache.diagnostics,invalidate:dataCache.invalidate})
});
export { researchRepository };

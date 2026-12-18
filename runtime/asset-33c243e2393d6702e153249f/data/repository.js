import { catalogRepository } from "./repositories/catalog.js";
import { teachingRepository } from "./repositories/teaching.js";
import { evidenceRepository } from "./repositories/evidence.js";
import { observationRepository } from "./observation-repository.js";
import { dataCache } from "./repositories/cache-registry.js";

// Application-facing data access facade. No raw dataset and no write/publish API.
const researchRepository=Object.freeze({
  get catalog(){return catalogRepository;},
  get teaching(){return teachingRepository;},
  get evidence(){return evidenceRepository;},
  get observations(){return observationRepository;},
  cache:Object.freeze({diagnostics:dataCache.diagnostics,invalidate:dataCache.invalidate})
});
export { researchRepository };

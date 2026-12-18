import { catalogRepository } from "./repositories/catalog.js";
import { teachingRepository } from "./repositories/teaching.js";
import { evidenceRepository } from "./repositories/evidence.js";
import { observationRepository } from "./observation-repository.js";

// Application-facing data access facade. No raw dataset and no write/publish API.
const researchRepository=Object.freeze({
  get catalog(){return catalogRepository;},
  get teaching(){return teachingRepository;},
  get evidence(){return evidenceRepository;},
  get observations(){return observationRepository;}
});
export { researchRepository };

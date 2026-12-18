import { configureRouter } from "./router.js";
import { bindCompareEvents } from "../features/compare/data.js";
import { renderCompareView } from "../features/compare/index.js";
import { bindExploreEvents, renderExploreView } from "../features/explore.js";
import { bindLearnEvents, renderLearnView } from "../features/learn.js";
import { bindProfileEvents, renderProfileView } from "../features/profile/index.js";
import { bindM12Events } from "../features/research/assistant.js";
import { renderResearchLabView } from "../features/research/index.js";
import { bindScenarioEvents } from "../features/research/scenario.js";
import { bindCoverageEvents } from "../../coverage-matrix.js";

/* Composition root: explicitly wires feature renderers and event binders. */
function bindViewEvents(){
  bindExploreEvents();
  bindProfileEvents();
  bindCompareEvents();
  bindScenarioEvents();
  bindM12Events();
  bindCoverageEvents();
  bindLearnEvents();
}

function configureViews(){
  configureRouter({explore:renderExploreView,profile:renderProfileView,compare:renderCompareView,research:renderResearchLabView,learn:renderLearnView},bindViewEvents);
}

export { bindViewEvents, configureViews };

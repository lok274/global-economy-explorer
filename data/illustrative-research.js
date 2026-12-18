/* Compatibility aggregate for offline tests/tools. NEVER import this from the runtime app. */
import { COMPARABILITY_STATUS_META, INSTITUTION_DIMENSION_FILTERS, M09_PLANNED_TOPICS, INSTITUTION_COMPARE } from "./partitions/teaching/institutions.js";
import { HISTORY_TIMELINE_ERAS, HISTORY_TIMELINES } from "./partitions/teaching/history.js";
import { GLOBAL_NETWORK_LAYERS } from "./partitions/teaching/network.js";
import { GLOBAL_ISSUES } from "./partitions/teaching/issues.js";
import { CAUSAL_GRAPHS } from "./partitions/teaching/graphs.js";
import { STORIES } from "./partitions/teaching/stories.js";
import { RESIDENT_ROLES, RESIDENT_MATRIX } from "./partitions/teaching/resident.js";
import { SCENARIOS } from "./partitions/teaching/scenarios.js";
import { CONCEPTS, QUIZ_ITEMS } from "./partitions/teaching/learning.js";

export { CAUSAL_GRAPHS, COMPARABILITY_STATUS_META, CONCEPTS, GLOBAL_ISSUES, GLOBAL_NETWORK_LAYERS, HISTORY_TIMELINES, HISTORY_TIMELINE_ERAS, INSTITUTION_COMPARE, INSTITUTION_DIMENSION_FILTERS, M09_PLANNED_TOPICS, QUIZ_ITEMS, RESIDENT_MATRIX, RESIDENT_ROLES, SCENARIOS, STORIES };

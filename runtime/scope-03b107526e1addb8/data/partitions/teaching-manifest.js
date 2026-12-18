/* Fixed keys and route aliases, no raw data or user-derived module paths. */
const TEACHING_PARTITION_VERSION=1;
const TEACHING_PARTITIONS=Object.freeze({
  "overview":Object.freeze(["ECONOMY_OVERVIEWS", "ILLUSTRATIVE_INDICATOR_EXPLANATIONS"]),
  "profile-text":Object.freeze(["ECONOMIES"]),
  "profile-economic":Object.freeze(["INVISIBLE_LABOR_DATA", "FIRM_ECOLOGY_DATA"]),
  "profile-living":Object.freeze(["MICRO_PPP_DATA", "DEBT_ANATOMY_DATA", "REGIONAL_DIVIDE_DATA", "MIGRATION_TALENT_DATA", "TAX_MIX_DATA"]),
  "profile-resilience":Object.freeze(["CARBON_RESOURCE_DATA", "DIGITAL_INFRA_DATA", "STRATEGIC_CHOKEPOINTS_DATA", "WORK_LIFE_SOLO_DATA", "INSTITUTIONAL_TRUST_DATA", "INTERGEN_WEALTH_DATA"]),
  "profile-future":Object.freeze(["CLIMATE_RESILIENCE_DATA", "HEALTH_SPAN_DATA", "SCIENCE_CAPITAL_DATA", "SKILLS_MISMATCH_DATA", "GENDER_ECONOMY_DATA", "URBAN_MOBILITY_DATA", "SAVINGS_CONSUMPTION_DATA"]),
  "monetary":Object.freeze(["MONETARY_FX_DATA"]),
  "institutions":Object.freeze(["COMPARABILITY_STATUS_META", "INSTITUTION_DIMENSION_FILTERS", "M09_PLANNED_TOPICS", "INSTITUTION_COMPARE"]),
  "history":Object.freeze(["HISTORY_TIMELINE_ERAS", "HISTORY_TIMELINES"]),
  "network":Object.freeze(["GLOBAL_NETWORK_LAYERS"]),
  "issues":Object.freeze(["GLOBAL_ISSUES"]),
  "graphs":Object.freeze(["CAUSAL_GRAPHS"]),
  "stories":Object.freeze(["STORIES"]),
  "resident":Object.freeze(["RESIDENT_ROLES", "RESIDENT_MATRIX"]),
  "scenarios":Object.freeze(["SCENARIOS"]),
  "learning":Object.freeze(["CONCEPTS", "QUIZ_ITEMS"]),
});
const TEACHING_GROUP_ALIASES=Object.freeze({
  profiles:Object.freeze(["overview", "profile-text", "profile-economic", "profile-living", "profile-resilience", "profile-future", "monetary"]),
  research:Object.freeze(["institutions", "history", "network", "issues", "graphs", "stories", "resident", "scenarios", "learning"]),
  coverage:Object.freeze(["overview","profile-text","monetary","institutions","history","network","stories"]),
  audit:Object.freeze(["overview", "profile-text", "profile-economic", "profile-living", "profile-resilience", "profile-future", "monetary", "institutions", "history", "network", "issues", "graphs", "stories", "resident", "scenarios", "learning"])
});
export { TEACHING_GROUP_ALIASES, TEACHING_PARTITIONS, TEACHING_PARTITION_VERSION };

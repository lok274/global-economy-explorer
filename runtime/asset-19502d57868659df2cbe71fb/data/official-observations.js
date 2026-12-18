import { REPORTED_OBSERVATIONS } from "./partitions/published/reported.js";
import { ESTIMATE_OBSERVATIONS } from "./partitions/published/estimate.js";
import { FORECAST_OBSERVATIONS } from "./partitions/published/forecast.js";

/* Physical status partitions. Full evidence bundle is compiled before projection.
 * No promotion of teaching or WDI staging data. */
const OFFICIAL_OBSERVATIONS = Object.freeze({
  reported:REPORTED_OBSERVATIONS,
  estimate:ESTIMATE_OBSERVATIONS,
  forecast:FORECAST_OBSERVATIONS
});
export { OFFICIAL_OBSERVATIONS };

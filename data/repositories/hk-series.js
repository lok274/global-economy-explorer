import { readHKSeries } from "../providers/static-hk-series.js";
import { ownValue, readonlySnapshot } from "./readonly.js";

// Shared by the profile and research assistant, without loading either in Explore.
const series = readonlySnapshot(readHKSeries());
const hkSeries = Object.freeze({
  ids: Object.freeze(Object.keys(series)),
  get: id => ownValue(series,id)
});
export { hkSeries };

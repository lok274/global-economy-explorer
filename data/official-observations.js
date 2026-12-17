/* Only actual source observations with a verified series mapping may be added here.
 * Separate partitions; never promote/convert illustrative records. See docs/data-isolation.md. */
const OFFICIAL_OBSERVATIONS = Object.freeze({
  reported: Object.freeze([]),
  estimate: Object.freeze([]),
  forecast: Object.freeze([])
});

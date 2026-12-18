/* Canonical Observation records (schemaVersion 1.0.0), separate status partitions.
 * Source/Citation/Claim records live in evidence-registry.js. Only published, fully linked
 * records passing compileEvidenceBundle() are projected to the comparison engine.
 * Never promote/convert illustrative records. See docs/evidence-contracts.md. */
const OFFICIAL_OBSERVATIONS = Object.freeze({
  reported: Object.freeze([]),
  estimate: Object.freeze([]),
  forecast: Object.freeze([])
});

export { OFFICIAL_OBSERVATIONS };

// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-9412f9257925afd3e4725135",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "196fc63bc7952657de0c79c8d1754ab4fea738807e81f27f90a490d0f48a013a",
  "counts": {
    "reported": 75,
    "estimate": 0,
    "forecast": 0
  },
  "releasedByBatch": {}
});
const PUBLICATION_MAPPINGS = Object.freeze([
  {
    "indicatorId": "gdp_growth",
    "sourceId": "HK-CSD-GDP",
    "seriesCode": "310-31001/CON/YoY_1dp_%_s",
    "methodologyId": "hk-csd-gdp-chain-volume-yoy",
    "scopeKey": "hkg-domestic-economy"
  },
  {
    "indicatorId": "gdp_nominal_hkd",
    "sourceId": "HK-CSD-GDP",
    "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
    "methodologyId": "hk-csd-gdp-expenditure-current-hkd",
    "scopeKey": "hkg-domestic-economy"
  }
]);
export { PUBLICATION_STATE, PUBLICATION_MAPPINGS };

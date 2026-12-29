// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-d340472a269491aa0f41bc3a",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "62cd12aecf5ceaeee9722155328ca1a50dad850094f7e34f16a42fb6840277f7",
  "counts": {
    "reported": 258,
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
  },
  {
    "indicatorId": "gdp_pc_growth",
    "sourceId": "HK-CSD-GDP",
    "seriesCode": "310-31001/CONPGDP/YoY_1dp_%_s",
    "methodologyId": "hk-csd-gdp-per-capita-chain-volume-yoy",
    "scopeKey": "hkg-domestic-economy"
  },
  {
    "indicatorId": "gdp_pc_nominal_hkd",
    "sourceId": "HK-CSD-GDP",
    "seriesCode": "310-31001/CURPGDP/Raw_hkd_d",
    "methodologyId": "hk-csd-gdp-per-capita-current-hkd",
    "scopeKey": "hkg-domestic-economy"
  }
]);
export { PUBLICATION_STATE, PUBLICATION_MAPPINGS };

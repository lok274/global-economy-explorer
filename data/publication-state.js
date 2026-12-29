// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-8d7f93923cd91735f3d21fb8",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "df59423b60bb9cee2a7d603cdd3a958bc435caf888c51f116d93a2022532c7c3",
  "counts": {
    "reported": 129,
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

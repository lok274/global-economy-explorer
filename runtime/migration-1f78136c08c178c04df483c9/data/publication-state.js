// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-44bfb5c165f770b8514fa4a6",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "6d57189975369e0e70b38fee2073d860d08ab1ec2c61da9f39b51dc2b6ad92b3",
  "counts": {
    "reported": 194,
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
    "indicatorId": "gdp_pc_nominal_hkd",
    "sourceId": "HK-CSD-GDP",
    "seriesCode": "310-31001/CURPGDP/Raw_hkd_d",
    "methodologyId": "hk-csd-gdp-per-capita-current-hkd",
    "scopeKey": "hkg-domestic-economy"
  }
]);
export { PUBLICATION_STATE, PUBLICATION_MAPPINGS };

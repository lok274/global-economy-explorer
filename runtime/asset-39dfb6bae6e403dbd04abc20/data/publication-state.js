// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-26315f82d5c291cac70f8866",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "a2f06067891fed4266dd720246523b86bb98a8ded5d9f7200eb1517a813b8d3c",
  "counts": {
    "reported": 388,
    "estimate": 0,
    "forecast": 0
  },
  "releasedByBatch": {}
});
const PUBLICATION_MAPPINGS = Object.freeze([
 ["gdp_growth","HK-CSD-GDP","310-31001/CON/YoY_1dp_%_s","hk-csd-gdp-chain-volume-yoy","hkg-domestic-economy"],
 ["gdp_nominal_hkd","HK-CSD-GDP","310-31001/CUR/Raw_M_hkd_d","hk-csd-gdp-expenditure-current-hkd","hkg-domestic-economy"],
 ["gdp_pc_growth","HK-CSD-GDP","310-31001/CONPGDP/YoY_1dp_%_s","hk-csd-gdp-per-capita-chain-volume-yoy","hkg-domestic-economy"],
 ["gdp_pc_nominal_hkd","HK-CSD-GDP","310-31001/CURPGDP/Raw_hkd_d","hk-csd-gdp-per-capita-current-hkd","hkg-domestic-economy"],
 ["gdp_pc_real_hkd","HK-CSD-GDP","310-31001/CONPGDP/Raw_hkd_d","hk-csd-gdp-per-capita-chain-volume-hkd","hkg-domestic-economy"],
 ["gdp_real_hkd","HK-CSD-GDP","310-31001/CON/Raw_M_hkd_d","hk-csd-gdp-chain-volume-hkd","hkg-domestic-economy"]
].map(row=>({
 "indicatorId":row[0],
 "sourceId":row[1],
 "seriesCode":row[2],
 "methodologyId":row[3],
 "scopeKey":row[4]
})));
export { PUBLICATION_STATE, PUBLICATION_MAPPINGS };

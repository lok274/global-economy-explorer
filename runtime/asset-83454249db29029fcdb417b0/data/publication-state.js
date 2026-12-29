// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-9b2fd290ec9a2d941fd8921f",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "92520e4d7a5f8e64edf8dc73b522d51d19688cbb2d6dc6818081b17fb0b75140",
  "counts": {
    "reported": 1305,
    "estimate": 0,
    "forecast": 0
  },
  "releasedByBatch": {}
});
const PUBLICATION_MAPPINGS = Object.freeze([
 ["gdp_deflator","HK-CSD-GDP","310-31001/DEF/Index_2024_100","hk-csd-gdp-implicit-price-deflator","hkg-domestic-economy"],
 ["gdp_deflator_yoy","HK-CSD-GDP","310-31001/DEF/YoY_1dp_%_s","hk-csd-gdp-implicit-price-deflator-yoy","hkg-domestic-economy"],
 ["gdp_growth","HK-CSD-GDP","310-31001/CON/YoY_1dp_%_s","hk-csd-gdp-chain-volume-yoy","hkg-domestic-economy"],
 ["gdp_growth_q","HK-CSD-GDP","310-31001/CON/YoY_1dp_%_s/Q","hk-csd-gdp-chain-volume-yoy-quarterly","hkg-domestic-economy"],
 ["gdp_nominal_hkd","HK-CSD-GDP","310-31001/CUR/Raw_M_hkd_d","hk-csd-gdp-expenditure-current-hkd","hkg-domestic-economy"],
 ["gdp_nominal_hkd_q","HK-CSD-GDP","310-31001/CUR/Raw_M_hkd_d/Q","hk-csd-gdp-expenditure-current-hkd-quarterly","hkg-domestic-economy"],
 ["gdp_pc_growth","HK-CSD-GDP","310-31001/CONPGDP/YoY_1dp_%_s","hk-csd-gdp-per-capita-chain-volume-yoy","hkg-domestic-economy"],
 ["gdp_pc_nominal_hkd","HK-CSD-GDP","310-31001/CURPGDP/Raw_hkd_d","hk-csd-gdp-per-capita-current-hkd","hkg-domestic-economy"],
 ["gdp_pc_real_hkd","HK-CSD-GDP","310-31001/CONPGDP/Raw_hkd_d","hk-csd-gdp-per-capita-chain-volume-hkd","hkg-domestic-economy"],
 ["gdp_real_hkd","HK-CSD-GDP","310-31001/CON/Raw_M_hkd_d","hk-csd-gdp-chain-volume-hkd","hkg-domestic-economy"],
 ["gdp_real_hkd_q","HK-CSD-GDP","310-31001/CON/Raw_M_hkd_d/Q","hk-csd-gdp-chain-volume-hkd-quarterly","hkg-domestic-economy"],
 ["gdp_sa_qoq","HK-CSD-GDP","310-31001/SA1/QoQ_1dp_%_s","hk-csd-real-gdp-sa-qoq","hkg-domestic-economy"]
].map(row=>({
 "indicatorId":row[0],
 "sourceId":row[1],
 "seriesCode":row[2],
 "methodologyId":row[3],
 "scopeKey":row[4]
})));
export { PUBLICATION_STATE, PUBLICATION_MAPPINGS };

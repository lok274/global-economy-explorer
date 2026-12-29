// Generated from formal publication ledger; only active metadata, not staging or archives.
const PUBLICATION_STATE = Object.freeze({
  "activeReleaseId": "release-df81a511f342d977b4091c1a",
  "publicationDate": "2026-12-29",
  "kind": "promote",
  "snapshotSha256": "c51cc14ca15d9319d0d21bb15ac945a4bcfe14c7de860a6214566bcfeac01ceb",
  "counts": {
    "reported": 664,
    "estimate": 0,
    "forecast": 0
  },
  "releasedByBatch": {}
});
const PUBLICATION_MAPPINGS = Object.freeze([
 ["gdp_deflator","HK-CSD-GDP","310-31001/DEF/Index_2024_100","hk-csd-gdp-implicit-price-deflator","hkg-domestic-economy"],
 ["gdp_deflator_yoy","HK-CSD-GDP","310-31001/DEF/YoY_1dp_%_s","hk-csd-gdp-implicit-price-deflator-yoy","hkg-domestic-economy"],
 ["gdp_growth","HK-CSD-GDP","310-31001/CON/YoY_1dp_%_s","hk-csd-gdp-chain-volume-yoy","hkg-domestic-economy"],
 ["gdp_nominal_hkd","HK-CSD-GDP","310-31001/CUR/Raw_M_hkd_d","hk-csd-gdp-expenditure-current-hkd","hkg-domestic-economy"],
 ["gdp_pc_growth","HK-CSD-GDP","310-31001/CONPGDP/YoY_1dp_%_s","hk-csd-gdp-per-capita-chain-volume-yoy","hkg-domestic-economy"],
 ["gdp_pc_nominal_hkd","HK-CSD-GDP","310-31001/CURPGDP/Raw_hkd_d","hk-csd-gdp-per-capita-current-hkd","hkg-domestic-economy"],
 ["gdp_pc_real_hkd","HK-CSD-GDP","310-31001/CONPGDP/Raw_hkd_d","hk-csd-gdp-per-capita-chain-volume-hkd","hkg-domestic-economy"],
 ["gdp_real_hkd","HK-CSD-GDP","310-31001/CON/Raw_M_hkd_d","hk-csd-gdp-chain-volume-hkd","hkg-domestic-economy"],
 ["gdp_sa_qoq","HK-CSD-GDP","310-31001/SA1/QoQ_1dp_%_s","hk-csd-real-gdp-sa-qoq","hkg-domestic-economy"]
].map(row=>({
 "indicatorId":row[0],
 "sourceId":row[1],
 "seriesCode":row[2],
 "methodologyId":row[3],
 "scopeKey":row[4]
})));
export { PUBLICATION_STATE, PUBLICATION_MAPPINGS };

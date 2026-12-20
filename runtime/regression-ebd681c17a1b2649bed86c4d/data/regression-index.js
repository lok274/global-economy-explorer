// Generated historical regression inventory; not a test run or approval.
const REGRESSION_INDEX = {
  "schemaVersion": "1.0.0",
  "profile": "data-regression-v1",
  "baselineId": "stage18-wdi-history-v1",
  "baselineSha256": "f258219708178e1f410b80d620b5fa20a708b54b2057783bb3b48b26200a47e2",
  "batches": [
    {
      "id": "WDI-CORE-001",
      "manifestSha256": "a5418722f1bab5781b6fc4f9e4d5b14302fce005138518a3e5f4a705f403a83f",
      "sourceVersion": "WDI-2026-12-16-f9decc75f4436997",
      "rows": 715,
      "missing": 3,
      "zero": 1,
      "crosschecked": 572,
      "grades": {
        "A": 569,
        "B": 143,
        "C": 3
      },
      "normalizedSha256": "eda0697796205f09e474beec481d8b306f3e3a1db40095856f98d36817834e04"
    },
    {
      "id": "WDI-CORE-921E25BD81C51A40EC453299",
      "manifestSha256": "9ad18e3beba9a5fa63fe8194349bef064e7eae1af96e125e1508300cf5a0fcbd",
      "sourceVersion": "WDI-2026-12-16-921e25bd81c51a40ec453299",
      "rows": 715,
      "missing": 3,
      "zero": 1,
      "crosschecked": 715,
      "grades": {
        "A": 712,
        "B": 0,
        "C": 3
      },
      "normalizedSha256": "0a3d514802cb51236417cedc432b3c9dfa212a577730c40ede8f7bbac99660e0"
    }
  ],
  "suites": [
    {
      "id": "history",
      "label": "歷史 WDI 重播及固定指紋"
    },
    {
      "id": "etl",
      "label": "ETL 管線及註冊快照"
    },
    {
      "id": "review",
      "label": "資料品質及覆核"
    },
    {
      "id": "publication",
      "label": "正式發布 ledger 及隔離"
    },
    {
      "id": "isolation",
      "label": "全站正式／教學資料隔離"
    },
    {
      "id": "contract",
      "label": "Evidence 資料契約"
    },
    {
      "id": "schema",
      "label": "Schema 生命週期"
    },
    {
      "id": "migration",
      "label": "版本分流及遷移演練"
    },
    {
      "id": "comparison",
      "label": "跨經濟體比較"
    },
    {
      "id": "retrieval",
      "label": "M12 引證式檢索"
    },
    {
      "id": "csv",
      "label": "CSV 匯出及試算表安全"
    },
    {
      "id": "coverage",
      "label": "研究覆蓋及缺失狀態"
    },
    {
      "id": "repository",
      "label": "資料儲存庫與來源範圍"
    },
    {
      "id": "lineage",
      "label": "資料血緣與來源追溯"
    },
    {
      "id": "metadata",
      "label": "元資料映射與目錄"
    }
  ]
};
export { REGRESSION_INDEX };

// Generated from formal publication ledger. Do not edit manually.
const EVIDENCE_REGISTRY = Object.freeze({
  "sources": [
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "src-hk-csd-gdp-2024-2026-11-13",
      "catalogId": "HK-CSD-GDP",
      "publisher": "香港特別行政區政府統計處",
      "title": "Gross Domestic Product (GDP), implicit price deflator of GDP and per capita GDP",
      "kind": "dataset",
      "url": "https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001",
      "version": "310-31001-2026-11-13",
      "releaseDate": "2026-11-13",
      "releaseDateReason": null,
      "retrievedAt": "2026-12-28",
      "scope": "香港特別行政區 GDP",
      "language": "en",
      "seriesCodes": [
        "310-31001/CUR/Raw_M_hkd_d"
      ],
      "rights": {
        "status": "permitted",
        "termsUrl": "https://www.censtatd.gov.hk/en/page_31.html",
        "note": "來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。只摘錄相關數列及欄位，數值及尺度照錄。"
      }
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "catalogId": "HK-CSD-GDP",
      "publisher": "香港特別行政區政府統計處",
      "title": "Gross Domestic Product (GDP), implicit price deflator of GDP and per capita GDP",
      "kind": "dataset",
      "url": "https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001",
      "version": "310-31001-2026-11-13/CON/2026-12-29T01:04:26+00:00",
      "releaseDate": "2026-11-13",
      "releaseDateReason": null,
      "retrievedAt": "2026-12-29",
      "scope": "香港特別行政區 GDP",
      "language": "en",
      "seriesCodes": [
        "310-31001/CON/YoY_1dp_%_s"
      ],
      "rights": {
        "status": "permitted",
        "termsUrl": "https://www.censtatd.gov.hk/en/page_31.html",
        "note": "來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。只摘錄相關數列及欄位，數值及尺度照錄。"
      }
    }
  ],
  "citations": [
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1961-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1961-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1961 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1961-01-01",
        "periodEnd": "1961-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1962-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1962-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1962 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1962-01-01",
        "periodEnd": "1962-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1963-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1963-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1963 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1963-01-01",
        "periodEnd": "1963-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1964-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1964-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1964 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1964-01-01",
        "periodEnd": "1964-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1965-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1965-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1965 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1965-01-01",
        "periodEnd": "1965-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1966-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1966-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1966 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1966-01-01",
        "periodEnd": "1966-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1967-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1967-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1967 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1967-01-01",
        "periodEnd": "1967-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1968-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1968-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1968 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1968-01-01",
        "periodEnd": "1968-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1969-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1969-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1969 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1969-01-01",
        "periodEnd": "1969-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1970-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1970-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1970 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1970-01-01",
        "periodEnd": "1970-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1971-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1971-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1971 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1971-01-01",
        "periodEnd": "1971-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1972-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1972-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1972 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1972-01-01",
        "periodEnd": "1972-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1973-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1973-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1973 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1973-01-01",
        "periodEnd": "1973-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1974-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1974-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1974 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1974-01-01",
        "periodEnd": "1974-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1975-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1975-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1975 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1975-01-01",
        "periodEnd": "1975-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1976-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1976-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1976 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1976-01-01",
        "periodEnd": "1976-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1977-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1977-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1977 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1977-01-01",
        "periodEnd": "1977-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1978-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1978-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1978 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1978-01-01",
        "periodEnd": "1978-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1979-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1979-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1979 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1979-01-01",
        "periodEnd": "1979-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1980-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1980-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1980 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1980-01-01",
        "periodEnd": "1980-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1981-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1981-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1981 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1981-01-01",
        "periodEnd": "1981-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1982-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1982-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1982 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1982-01-01",
        "periodEnd": "1982-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1983-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1983-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1983 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1983-01-01",
        "periodEnd": "1983-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1984-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1984-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1984 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1984-01-01",
        "periodEnd": "1984-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1985-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1985-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1985 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1985-01-01",
        "periodEnd": "1985-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1986-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1986-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1986 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1986-01-01",
        "periodEnd": "1986-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1987-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1987-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1987 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1987-01-01",
        "periodEnd": "1987-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1988-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1988-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1988 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1988-01-01",
        "periodEnd": "1988-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1989-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1989-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1989 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1989-01-01",
        "periodEnd": "1989-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1990-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1990-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1990 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1990-01-01",
        "periodEnd": "1990-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1991-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1991-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1991 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1991-01-01",
        "periodEnd": "1991-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1992-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1992-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1992 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1992-01-01",
        "periodEnd": "1992-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1993-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1993-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1993 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1993-01-01",
        "periodEnd": "1993-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1994-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1994-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1994 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1994-01-01",
        "periodEnd": "1994-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1995-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1995-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1995 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1995-01-01",
        "periodEnd": "1995-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1996-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1996-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1996 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1996-01-01",
        "periodEnd": "1996-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1997-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1997-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1997 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1997-01-01",
        "periodEnd": "1997-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1998-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1998-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1998 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1998-01-01",
        "periodEnd": "1998-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-1999-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-1999-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，1999 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1999-01-01",
        "periodEnd": "1999-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2000-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2000-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2000 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2000-01-01",
        "periodEnd": "2000-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2001-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2001-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2001 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2001-01-01",
        "periodEnd": "2001-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2002-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2002-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2002 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2002-01-01",
        "periodEnd": "2002-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2003-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2003-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2003 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2003-01-01",
        "periodEnd": "2003-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2004-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2004-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2004 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2004-01-01",
        "periodEnd": "2004-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2005-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2005-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2005 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2005-01-01",
        "periodEnd": "2005-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2006-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2006-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2006 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2006-01-01",
        "periodEnd": "2006-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2007-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2007-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2007 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2007-01-01",
        "periodEnd": "2007-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2008-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2008-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2008 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2008-01-01",
        "periodEnd": "2008-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2009-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2009-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2009 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2009-01-01",
        "periodEnd": "2009-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2010-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2010-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2010 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2010-01-01",
        "periodEnd": "2010-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2011-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2011-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2011 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2011-01-01",
        "periodEnd": "2011-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2012-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2012-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2012 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2012-01-01",
        "periodEnd": "2012-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2013-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2013-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2013 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2013-01-01",
        "periodEnd": "2013-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-gdp-2014-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2014-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2014 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2014-01-01",
        "periodEnd": "2014-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2015-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2015-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2015 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2015-01-01",
        "periodEnd": "2015-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2016-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2016-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2016 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2016-01-01",
        "periodEnd": "2016-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2017-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2017-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2017 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2017-01-01",
        "periodEnd": "2017-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2018-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2018-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2018 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2018-01-01",
        "periodEnd": "2018-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2019-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2019-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2019 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2019-01-01",
        "periodEnd": "2019-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2020-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2020-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2020 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2020-01-01",
        "periodEnd": "2020-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2021-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2021-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2021 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2021-01-01",
        "periodEnd": "2021-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2022-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2022-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2022 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2022-01-01",
        "periodEnd": "2022-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2023-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2023-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2023 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2023-01-01",
        "periodEnd": "2023-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2024-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2024-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2024 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2024-01-01",
        "periodEnd": "2024-12-31"
      },
      "evidenceNote": "政府統計處原表標記 r，代表修訂數字。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-28",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-28",
        "evidenceNote": "離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。"
      },
      "publishedAt": "2026-12-28",
      "id": "cite-hk-csd-gdp-2025-2026-11-13",
      "sourceRef": "src-hk-csd-gdp-2024-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-gdp-2025-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，按當時市價計算的本地生產總值，2025 年，百萬港元",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2025-01-01",
        "periodEnd": "2025-12-31"
      },
      "evidenceNote": "政府統計處原表標記 r，代表修訂數字。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1962-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1962-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1962 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1962-01-01",
        "periodEnd": "1962-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1963-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1963-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1963 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1963-01-01",
        "periodEnd": "1963-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1964-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1964-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1964 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1964-01-01",
        "periodEnd": "1964-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1965-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1965-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1965 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1965-01-01",
        "periodEnd": "1965-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1966-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1966-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1966 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1966-01-01",
        "periodEnd": "1966-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1967-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1967-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1967 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1967-01-01",
        "periodEnd": "1967-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1968-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1968-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1968 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1968-01-01",
        "periodEnd": "1968-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1969-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1969-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1969 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1969-01-01",
        "periodEnd": "1969-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1970-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1970-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1970 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1970-01-01",
        "periodEnd": "1970-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1971-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1971-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1971 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1971-01-01",
        "periodEnd": "1971-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1972-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1972-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1972 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1972-01-01",
        "periodEnd": "1972-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1973-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1973-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1973 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1973-01-01",
        "periodEnd": "1973-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1974-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1974-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1974 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1974-01-01",
        "periodEnd": "1974-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1975-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1975-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1975 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1975-01-01",
        "periodEnd": "1975-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1976-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1976-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1976 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1976-01-01",
        "periodEnd": "1976-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1977-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1977-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1977 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1977-01-01",
        "periodEnd": "1977-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1978-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1978-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1978 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1978-01-01",
        "periodEnd": "1978-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1979-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1979-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1979 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1979-01-01",
        "periodEnd": "1979-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1980-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1980-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1980 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1980-01-01",
        "periodEnd": "1980-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1981-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1981-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1981 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1981-01-01",
        "periodEnd": "1981-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1982-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1982-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1982 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1982-01-01",
        "periodEnd": "1982-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1983-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1983-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1983 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1983-01-01",
        "periodEnd": "1983-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1984-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1984-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1984 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1984-01-01",
        "periodEnd": "1984-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1985-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1985-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1985 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1985-01-01",
        "periodEnd": "1985-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1986-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1986-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1986 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1986-01-01",
        "periodEnd": "1986-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1987-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1987-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1987 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1987-01-01",
        "periodEnd": "1987-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1988-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1988-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1988 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1988-01-01",
        "periodEnd": "1988-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1989-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1989-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1989 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1989-01-01",
        "periodEnd": "1989-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1990-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1990-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1990 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1990-01-01",
        "periodEnd": "1990-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1991-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1991-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1991 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1991-01-01",
        "periodEnd": "1991-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1992-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1992-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1992 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1992-01-01",
        "periodEnd": "1992-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1993-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1993-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1993 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1993-01-01",
        "periodEnd": "1993-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1994-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1994-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1994 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1994-01-01",
        "periodEnd": "1994-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1995-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1995-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1995 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1995-01-01",
        "periodEnd": "1995-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1996-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1996-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1996 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1996-01-01",
        "periodEnd": "1996-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1997-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1997-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1997 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1997-01-01",
        "periodEnd": "1997-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1998-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1998-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1998 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1998-01-01",
        "periodEnd": "1998-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-1999-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-1999-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，1999 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "1999-01-01",
        "periodEnd": "1999-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2000-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2000-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2000 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2000-01-01",
        "periodEnd": "2000-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2001-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2001-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2001 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2001-01-01",
        "periodEnd": "2001-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2002-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2002-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2002 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2002-01-01",
        "periodEnd": "2002-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2003-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2003-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2003 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2003-01-01",
        "periodEnd": "2003-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2004-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2004-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2004 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2004-01-01",
        "periodEnd": "2004-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2005-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2005-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2005 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2005-01-01",
        "periodEnd": "2005-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2006-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2006-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2006 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2006-01-01",
        "periodEnd": "2006-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2007-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2007-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2007 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2007-01-01",
        "periodEnd": "2007-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2008-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2008-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2008 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2008-01-01",
        "periodEnd": "2008-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2009-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2009-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2009 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2009-01-01",
        "periodEnd": "2009-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2010-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2010-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2010 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2010-01-01",
        "periodEnd": "2010-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2011-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2011-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2011 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2011-01-01",
        "periodEnd": "2011-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2012-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2012-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2012 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2012-01-01",
        "periodEnd": "2012-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2013-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2013-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2013 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2013-01-01",
        "periodEnd": "2013-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2014-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2014-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2014 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2014-01-01",
        "periodEnd": "2014-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2015-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2015-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2015 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2015-01-01",
        "periodEnd": "2015-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2016-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2016-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2016 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2016-01-01",
        "periodEnd": "2016-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2017-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2017-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2017 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2017-01-01",
        "periodEnd": "2017-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2018-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2018-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2018 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2018-01-01",
        "periodEnd": "2018-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2019-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2019-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2019 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2019-01-01",
        "periodEnd": "2019-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2020-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2020-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2020 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2020-01-01",
        "periodEnd": "2020-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2021-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2021-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2021 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2021-01-01",
        "periodEnd": "2021-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2022-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2022-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2022 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2022-01-01",
        "periodEnd": "2022-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2023-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2023-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2023 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2023-01-01",
        "periodEnd": "2023-12-31"
      },
      "evidenceNote": "政府統計處原表的修訂標記欄留白。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2024-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2024-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2024 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2024-01-01",
        "periodEnd": "2024-12-31"
      },
      "evidenceNote": "政府統計處原表標記 r，代表修訂數字。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    },
    {
      "schemaVersion": "1.0.0",
      "publicationStatus": "published",
      "supersedesId": null,
      "editor": "香港政府統計處資料匯入程序",
      "editedAt": "2026-12-29",
      "review": {
        "reviewer": "機器核驗規則 hk-csd-gdp-1",
        "reviewedAt": "2026-12-29",
        "evidenceNote": "核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。"
      },
      "publishedAt": "2026-12-29",
      "id": "cite-hk-csd-real-growth-2025-2026-11-13",
      "sourceRef": "src-hk-csd-real-growth-1962-2025-2026-11-13",
      "target": {
        "kind": "observation",
        "id": "obs-hk-csd-real-growth-2025-2026-11-13"
      },
      "role": "supports",
      "locator": {
        "kind": "table",
        "reference": "表 310-31001，實質本地生產總值按年變動率，2025 年，%",
        "url": "https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1",
        "seriesCode": "310-31001/CON/YoY_1dp_%_s",
        "economyId": "HKG",
        "sourceEconomyCode": "Hong Kong",
        "periodStart": "2025-01-01",
        "periodEnd": "2025-12-31"
      },
      "evidenceNote": "政府統計處原表標記 r，代表修訂數字。",
      "limitation": "日後或會按政府統計處更新再修訂。"
    }
  ],
  "claims": []
});
export { EVIDENCE_REGISTRY };

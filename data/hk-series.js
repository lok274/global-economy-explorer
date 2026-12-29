const HK_SERIES = {
  "gdp_growth": {
    "id": "official-gdp-growth",
    "rangeId": "gdp-growth-range",
    "title": "香港實質 GDP 按年增長率",
    "column": "按年增長率",
    "aliases": [
      "實質 GDP 按年變動率",
      "real GDP YoY",
      "real GDP year-on-year growth",
      "實質 GDP 增長",
      "實質 GDP 增長率",
      "實質 GDP 按年增長率",
      "GDP增長率",
      "GDP增长率",
      "GDP增長",
      "GDP增长",
      "經濟增長率",
      "经济增长率",
      "real GDP growth",
      "GDP growth",
      "實質增長率",
      "实际GDP增长率"
    ]
  },
  "gdp_nominal_hkd": {
    "id": "official-gdp-trend",
    "rangeId": "gdp-nominal-range",
    "title": "香港按當時市價計算的 GDP 趨勢",
    "column": "GDP（百萬港元）",
    "aliases": []
  },
  "gdp_nominal_hkd_q": {
    "id": "official-gdp-nominal-quarterly",
    "rangeId": "gdp-nominal-quarterly-range",
    "title": "香港按當時市價計算的季度名義 GDP（港元）",
    "column": "GDP（百萬港元）",
    "adjustment": "unadjusted",
    "basis": "單季金額，未經季節性調整或年率化",
    "aliases": [
      "按當時市價計算的季度名義 GDP",
      "季度本地生產總值（按當時市價計算）",
      "季度名义 GDP",
      "quarterly nominal GDP",
      "quarterly GDP at current prices"
    ],
    "quarterFor": [
      {
        "id": "gdp_nominal_hkd",
        "match": "shortName"
      },
      {
        "id": "gdp_nominal",
        "aliases": [
          "名義 GDP",
          "名义 GDP",
          "nominal GDP"
        ]
      }
    ]
  },
  "gdp_real_hkd": {
    "id": "official-gdp-real",
    "rangeId": "gdp-real-range",
    "title": "香港實質 GDP（以 2024 年環比物量計算）",
    "column": "實質 GDP（百萬港元）",
    "aliases": [
      "實質 GDP",
      "香港實質本地生產總值",
      "環比物量",
      "实际 GDP",
      "real GDP",
      "chained dollar GDP"
    ]
  },
  "gdp_real_hkd_q": {
    "id": "official-gdp-real-quarterly",
    "rangeId": "gdp-real-quarterly-range",
    "title": "香港季度實質 GDP（以 2024 年環比物量計算）",
    "column": "實質 GDP（百萬港元）",
    "adjustment": "unadjusted",
    "basis": "單季金額，未經季節性調整或年率化",
    "note": "1973–1986 年的四季合計與政府公布的年度數值有差異。查閱全年數值時，請使用年度實質 GDP 圖表。",
    "aliases": [
      "季度實質 GDP（港元）",
      "季度實質 GDP（以 2024 年環比物量計算）",
      "季度实际 GDP",
      "quarterly real GDP",
      "quarterly chained dollar GDP"
    ],
    "quarterFor": [
      {
        "id": "gdp_real_hkd",
        "match": "name"
      }
    ]
  },
  "gdp_growth_q": {
    "id": "official-gdp-growth-quarterly",
    "rangeId": "gdp-growth-quarterly-range",
    "title": "香港季度實質 GDP 按年增長率",
    "column": "按年增長率",
    "adjustment": "unadjusted",
    "basis": "與上年同季比較，未經季節性調整或年率化",
    "note": "政府統計處原表將 1973 年四季的按年增長率列為 N.A.，首個可用數值為 1974 年第一季。",
    "aliases": [
      "季度實質 GDP 按年變動率",
      "季度實質 GDP 增長率",
      "季度实际 GDP 同比增长率",
      "quarterly real GDP growth",
      "quarterly real GDP YoY"
    ],
    "quarterFor": [
      {
        "id": "gdp_growth",
        "match": "yearOnYear"
      }
    ]
  },
  "gdp_pc_nominal_hkd": {
    "id": "official-gdp-per-capita",
    "rangeId": "gdp-per-capita-range",
    "title": "香港人均名義 GDP（港元）",
    "column": "人均 GDP（港元）",
    "aliases": [
      "人均名義 GDP",
      "人均名义 GDP",
      "人均 GDP（港元）",
      "nominal GDP per capita (HKD)"
    ]
  },
  "gdp_pc_real_hkd": {
    "id": "official-gdp-per-capita-real",
    "rangeId": "gdp-per-capita-real-range",
    "title": "香港人均實質 GDP（以 2024 年環比物量計算）",
    "column": "人均實質 GDP（港元）",
    "aliases": [
      "人均實質 GDP",
      "人均實質本地生產總值",
      "人均实际 GDP",
      "real GDP per capita",
      "per capita real GDP"
    ]
  },
  "gdp_pc_growth": {
    "id": "official-gdp-per-capita-growth",
    "rangeId": "gdp-per-capita-growth-range",
    "title": "香港人均實質 GDP 按年增長率",
    "column": "人均實質增長率",
    "aliases": [
      "per capita real GDP growth",
      "人均實質 GDP 增長",
      "人均实际 GDP 增长率",
      "人均实际 GDP 同比增长率",
      "real GDP per capita growth",
      "real GDP growth per capita"
    ]
  },
  "gdp_deflator": {
    "id": "official-gdp-deflator",
    "rangeId": "gdp-deflator-range",
    "title": "香港本地生產總值內含平減物價指數（GDP 平減指數）",
    "column": "GDP 平減指數",
    "aliases": [
      "本地生產總值的內含平減物價指數",
      "GDP 內含平減物價指數",
      "GDP 平減物價指數",
      "GDP 平减指数",
      "GDP deflator",
      "implicit price deflator of GDP",
      "GDP implicit price deflator"
    ]
  },
  "gdp_deflator_yoy": {
    "id": "official-gdp-deflator-yoy",
    "rangeId": "gdp-deflator-yoy-range",
    "title": "香港 GDP 平減指數按年變動率",
    "column": "按年變動率",
    "aliases": [
      "本地生產總值內含平減物價指數按年變動率",
      "本地生產總值的內含平減物價指數按年變動率",
      "GDP 平減指數按年變化率",
      "GDP 平減指數增長率",
      "GDP 平减指数同比增长率",
      "GDP deflator growth",
      "GDP deflator inflation",
      "GDP deflator YoY",
      "GDP deflator year-on-year change"
    ]
  },
  "gdp_sa_qoq": {
    "adjustment": "adjusted",
    "basis": "與上一季比較，未經年率化",
    "id": "official-gdp-qoq",
    "rangeId": "gdp-qoq-range",
    "title": "香港經季節性調整的實質 GDP 按季變動率",
    "column": "按季變動率",
    "aliases": [
      "經季節性調整嘅實質 GDP 按季變動率",
      "經季節性調整的實質本地生產總值按季變動率",
      "經季節調整的實質 GDP 按季變動率",
      "實質 GDP 按季變動率",
      "實質 GDP 按季增長率",
      "GDP 按季變動率",
      "GDP 按季增長率",
      "實質 GDP 按季",
      "實質 GDP 季增率",
      "seasonally adjusted real GDP QoQ",
      "real GDP QoQ",
      "GDP QoQ"
    ]
  }
};
export { HK_SERIES };

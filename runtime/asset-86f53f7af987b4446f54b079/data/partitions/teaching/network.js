/* Teaching / candidate data ONLY. No published evidence or official statistics. */
const GLOBAL_NETWORK_LAYERS = [
  {
    "id": "trade",
    "name": "貿易與增加值流",
    "source": "S8 / S9 (WTO & OECD TiVA · 2023–2024 結構參考)",
    "desc": "追蹤中間零件、製成品與服務輸出跨區流向；注意區分「貨物總值」與「國內增加值（DVA）」，且絕不將德國與歐盟聚合重複加總。",
    "links": [
      {
        "from": "USA",
        "to": "CHN",
        "label": "研發與晶片架構 → 總裝",
        "type": "supported_mechanism",
        "note": "無形資本與關鍵半導體輸入組裝集群，最終成品再銷往全球（G26）。"
      },
      {
        "from": "JPN",
        "to": "CHN",
        "label": "精密感測器／材料中間品",
        "type": "documented_fact",
        "note": "日本與德國上游精密元件出口至東亞組裝地，在 TiVA 中還原為外國增加值（FVA）。"
      },
      {
        "from": "CHN",
        "to": "HKG",
        "label": "空運電子轉口與融資服務",
        "type": "documented_fact",
        "note": "香港自由港承擔分揀、冷鏈與貿易融資，計入本地 GDP 的是服務增加值而非貨價本身。"
      },
      {
        "from": "MEX",
        "to": "USA",
        "label": "USMCA 近岸製造出口",
        "type": "documented_fact",
        "note": "墨西哥逾八成貨物出口輸往美國，汽車與電子供應鏈受區域原產地規則約束。"
      },
      {
        "from": "BRA",
        "to": "HKG",
        "label": "急凍肉類與農產品供應鏈",
        "type": "documented_fact",
        "note": "巴西為香港重要急凍牛肉與禽肉來源國，連接南美農業與亞洲都市餐桌（S24）。"
      },
      {
        "from": "SAU",
        "to": "IND",
        "label": "原油能源出口夥伴",
        "type": "documented_fact",
        "note": "中東產油國為南亞及東亞製造與交通部門提供關鍵一次能源。"
      },
      {
        "from": "IDN",
        "to": "SGP",
        "label": "鎳加工品與轉運航道",
        "type": "documented_fact",
        "note": "馬六甲海峽連接印尼下游冶煉產能與新加坡國際航運及區域總部。"
      }
    ]
  },
  {
    "id": "diplomacy",
    "name": "外交與國際組織",
    "source": "S8 / S25 (UN / WTO / G20 / ASEAN / BRICS · 現行架構)",
    "desc": "對照主權國家、區域經濟共同體（EUU）與非主權單獨關稅區（HKG）在多邊機構中的參與身分與邊界。",
    "links": [
      {
        "from": "USA",
        "to": "DEU",
        "label": "G7 / NATO 集體防務盟約",
        "type": "institutional_rule",
        "note": "跨大西洋安全同盟與七國集團協調；同時在產業補貼（IRA）上存在競爭張力。"
      },
      {
        "from": "DEU",
        "to": "EUU",
        "label": "歐盟創始核心成員國（不可重複加總）",
        "type": "institutional_rule",
        "note": "⚠️ 德國為 EU-27 成員國，在貿易與碳規（CBAM）上共用歐盟對外談判框架。"
      },
      {
        "from": "SGP",
        "to": "IDN",
        "label": "ASEAN 東盟核心創始夥伴",
        "type": "institutional_rule",
        "note": "東盟總部設於雅加達，新加坡與印尼透過 RCEP 等架構協調區域經貿開放。"
      },
      {
        "from": "CHN",
        "to": "IND",
        "label": "BRICS / G20 多邊交集與競爭並存",
        "type": "documented_fact",
        "note": "同屬 G20 與 BRICS 成員，同時印度透過 Quad 與 PLI 爭取跨國供應鏈「中國＋1」轉移。"
      },
      {
        "from": "BRA",
        "to": "ZAF",
        "label": "BRICS 南南氣候與發展協調",
        "type": "institutional_rule",
        "note": "金磚國家與全球南方在國際貨幣改革及氣候融資議題上的跨洲協調。"
      },
      {
        "from": "HKG",
        "to": "CHN",
        "label": "「一國兩制」單獨關稅區 WTO 參與",
        "type": "institutional_rule",
        "note": "香港依《基本法》以「中國香港」名義獨立參與 WTO、APEC 與 BIS，不設獨立外交國防。"
      }
    ]
  },
  {
    "id": "migration",
    "name": "移民與勞動力流動",
    "source": "S5 / S6 / S16 (UN DESA / ILOSTAT / 各國簽證法規)",
    "desc": "呈現不同經濟體如何透過工作簽證、外籍家庭傭工制度、積分卡或僑匯網絡調節人口老化與勞動力缺口。",
    "links": [
      {
        "from": "MEX",
        "to": "USA",
        "label": "跨國勞動力與巨額僑匯走廊",
        "type": "documented_fact",
        "note": "在美墨裔每年匯回數百億美元僑匯，成為墨西哥中南部家庭重要收入緩衝。"
      },
      {
        "from": "IND",
        "to": "SAU",
        "label": "南亞技術與建築外勞走廊",
        "type": "documented_fact",
        "note": "沙特與海灣國家私營建築、醫護及服務業高度依賴南亞及東南亞合約外勞。"
      },
      {
        "from": "IDN",
        "to": "HKG",
        "label": "住家外籍家庭傭工照護支柱",
        "type": "institutional_rule",
        "note": "印尼與菲律賓外傭透過標準合約支援香港與新加坡雙職家庭的育兒與高齡照護（M04）。"
      },
      {
        "from": "IND",
        "to": "DEU",
        "label": "技術移民「機會卡」人才流動",
        "type": "institutional_rule",
        "note": "德國放寬《技術移民法》引入機會卡（2024），吸納非歐盟 STEM 與醫療護理專才應對老化缺口。"
      },
      {
        "from": "EUU",
        "to": "DEU",
        "label": "神根與單一市場人員自由流動",
        "type": "institutional_rule",
        "note": "中東歐歐盟公民可在德國免簽證自由就業，紓緩部分製造與護理人手短缺。"
      }
    ]
  },
  {
    "id": "education_culture",
    "name": "教育、科研與文化交流",
    "source": "S18 / S26 (UNESCO / OECD / Erasmus+)",
    "desc": "追蹤高等教育留學、學分互認、雙軌職教輸出與跨國文化創意交流網絡。",
    "links": [
      {
        "from": "SAU",
        "to": "USA",
        "label": "政府公費海外留學獎學金走廊",
        "type": "documented_fact",
        "note": "沙特大規模資助青年赴歐美修讀 STEM 與商科，培養回國後的「2030 願景」專業人才。"
      },
      {
        "from": "CHN",
        "to": "USA",
        "label": "跨太平洋研究與留學生交流",
        "type": "documented_fact",
        "note": "中美研究型大學長期為全球最大規模雙邊科研合作與留學網絡之一，近年受簽證與科研安全審查影響。"
      },
      {
        "from": "EUU",
        "to": "DEU",
        "label": "Erasmus+ 與 ECTS 學分互認區",
        "type": "institutional_rule",
        "note": "歐洲高等教育區讓 27 國大學生與學徒跨境交換並自動互認學分。"
      },
      {
        "from": "HKG",
        "to": "SGP",
        "label": "雙語商埠與亞太高校科研互動",
        "type": "documented_fact",
        "note": "兩地高教均以英語為主要授課與科研語言，吸引區域研究生與學者流動。"
      },
      {
        "from": "JPN",
        "to": "IDN",
        "label": "流行文化輸出與職教技能合作",
        "type": "association",
        "note": "日本動漫文化深植東南亞青年日常，同時企業透過技職培訓輸出精密製造標準。"
      }
    ]
  }
];

/* M11-B Global Issues Explorer (agent.md §13 Phase 3) */

export { GLOBAL_NETWORK_LAYERS };


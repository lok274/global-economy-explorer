/* agent.md v2.0 §2：100 個穩定角度，逐項獨立管理。原型索引及缺口取自 2026-12-17 網站審查，非資料實績。 */
const RESEARCH_ANGLE_CATALOG = [
  {
    "id": "A01",
    "name": "統計範圍與經濟體身分",
    "question": "對象是國家、地區還是多國組成的區域？資料實際涵蓋甚麼？",
    "candidates": "地理範圍、貨幣、統計單位、所屬組織",
    "group": "A",
    "groupName": "基本面：身分、規模與發展歷程",
    "discipline": "economic",
    "moduleId": "D01",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "統計範圍",
      "統計口徑",
      "關稅地區",
      "區域聚合",
      "統計身分"
    ],
    "auditSummary": "13 地經濟體身分卡、主要統計口徑及部分官方查核連結；印尼已更正為單一制",
    "nextStep": "補逐系列統計地理邊界及組織成員有效期"
  },
  {
    "id": "A02",
    "name": "經濟規模與全球位置",
    "question": "市場有多大？在全球經濟中佔甚麼位置？",
    "candidates": "名義 GDP、PPP GDP、全球份額",
    "group": "A",
    "groupName": "基本面：身分、規模與發展歷程",
    "discipline": "economic",
    "moduleId": "D01",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "gdp_nominal"
    ],
    "keywords": [
      "經濟總量",
      "GDP 總量",
      "名義 GDP",
      "全球規模"
    ],
    "auditSummary": "名義 GDP、人均 PPP 示範趨勢",
    "nextStep": "正式名義 GDP、全球份額、匯率及版本"
  },
  {
    "id": "A03",
    "name": "所得水平與發展階段",
    "question": "平均產出及收入水平如何？不同發展指標各反映甚麼？",
    "candidates": "人均 GDP、人均 GNI、收入組別、人類發展指標",
    "group": "A",
    "groupName": "基本面：身分、規模與發展歷程",
    "discipline": "economic",
    "moduleId": "D01",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "gdp_pc_ppp",
      "gdp_pc_nominal_hkd",
      "gdp_pc_real_hkd",
      "gdp_pc_growth"
    ],
    "keywords": [
      "收入組別",
      "人均收入",
      "人均 GNI",
      "收入分類",
      "人均 PPP"
    ],
    "auditSummary": "世界銀行 FY2027、IMF WEO 2026-10 已標示；人均 PPP 仍為示範",
    "nextStep": "正式 GNI、人均 GDP、HDI、來源版本及可比口徑"
  },
  {
    "id": "A04",
    "name": "歷史與發展路徑",
    "question": "哪些歷史條件、制度改革和事件形成今天的結構？",
    "candidates": "工業化、殖民經歷、改革、戰爭、危機、貿易開放時間軸",
    "group": "A",
    "groupName": "基本面：身分、規模與發展歷程",
    "discipline": "economic",
    "moduleId": "D03",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "改革",
      "工業化",
      "殖民",
      "發展歷程"
    ],
    "auditSummary": "每地 4 簡史事件、D03",
    "nextStep": "長時段原始史料、歷史疆界及多元觀點"
  },
  {
    "id": "B05",
    "name": "地理位置與交通條件",
    "question": "港口、陸路、距離及鄰近市場帶來甚麼機會與成本？",
    "candidates": "主要港口、航線、交通網絡、市場距離、物流表現",
    "group": "B",
    "groupName": "地理、人口與基礎條件",
    "discipline": "economic",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "港口",
      "航運",
      "交通網絡",
      "物流",
      "地理位置"
    ],
    "auditSummary": "地圖位置、港口及通訊交通敘述",
    "nextStep": "港口吞吐量、物流時間、運輸成本與範圍"
  },
  {
    "id": "B06",
    "name": "人口結構與人口流動",
    "question": "人口和勞動人口如何變化？老化、移民和外勞有甚麼影響？",
    "candidates": "人口金字塔、生育率、年齡結構、撫養比、淨移民",
    "group": "B",
    "groupName": "地理、人口與基礎條件",
    "discipline": "economic",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "immigrant_share_pct"
    ],
    "keywords": [
      "人口老化",
      "人口結構",
      "生育率",
      "移民",
      "人口流動"
    ],
    "auditSummary": "年齡結構、遷移及勞動示範主題",
    "nextStep": "人口總數、分齡、遷移流量和推算"
  },
  {
    "id": "B07",
    "name": "教育、技能與健康",
    "question": "居民是否具備參與較高生產力工作的能力？",
    "candidates": "教育程度、學習成果、技能培訓、健康與預期壽命",
    "group": "B",
    "groupName": "地理、人口與基礎條件",
    "discipline": "economic",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "tertiary_attainment_25_34_pct",
      "youth_neet_pct",
      "hale_years"
    ],
    "keywords": [
      "技能",
      "職業教育",
      "教育程度",
      "學習成果",
      "健康"
    ],
    "auditSummary": "教育制度、技能錯配、HALE",
    "nextStep": "學習成果、技能及健康指標獨立來源"
  },
  {
    "id": "B08",
    "name": "基礎設施與連接能力",
    "question": "企業和居民能否穩定取得電力、交通、通訊和基本服務？",
    "candidates": "電力可靠性、寬頻、供水、交通及服務可及性",
    "group": "B",
    "groupName": "地理、人口與基礎條件",
    "discipline": "economic",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "electricity_price_kwh"
    ],
    "keywords": [
      "基礎設施",
      "電力",
      "寬頻",
      "供水",
      "公共交通"
    ],
    "auditSummary": "能源、數碼公共基建及交通卡片",
    "nextStep": "電力、網絡、交通覆蓋及可靠性"
  },
  {
    "id": "C09",
    "name": "產業結構",
    "question": "農業、製造業、建築及各類服務業如何創造產出和工作？",
    "candidates": "產業增加值、就業比重、主要產品和服務",
    "group": "C",
    "groupName": "產業與增長動力",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "services_share"
    ],
    "keywords": [
      "產業結構",
      "製造業",
      "服務業",
      "增加值"
    ],
    "auditSummary": "三大產業份額與服務業序列",
    "nextStep": "細分產業產值及就業同口徑長趨勢"
  },
  {
    "id": "C10",
    "name": "需求與增長來源",
    "question": "消費、投資、政府需求及淨出口如何支持經濟活動？",
    "candidates": "GDP 支出構成、各項對實質增長的貢獻",
    "group": "C",
    "groupName": "產業與增長動力",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "household_cons_gdp_pct"
    ],
    "keywords": [
      "內需",
      "消費",
      "投資",
      "淨出口",
      "支出法"
    ],
    "auditSummary": "居民消費及國民儲蓄示範、GDP 概念",
    "nextStep": "支出法四項及增長貢獻、投資與淨出口"
  },
  {
    "id": "C11",
    "name": "生產力與投資效率",
    "question": "每人或每小時能創造多少價值？投資是否有效？",
    "candidates": "每小時產出、資本形成、設備投資、生產力趨勢",
    "group": "C",
    "groupName": "產業與增長動力",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "生產力",
      "全要素",
      "資本形成",
      "投資效率"
    ],
    "auditSummary": "生產力機制與研發支出；無獨立全套比較系列",
    "nextStep": "每小時勞動生產力、TFP、資本形成與效率"
  },
  {
    "id": "C12",
    "name": "企業生態與市場競爭",
    "question": "中小企、大企業、國企、外資及初創有甚麼角色？",
    "candidates": "企業規模、成立與退出、市場集中度、所有權結構",
    "group": "C",
    "groupName": "產業與增長動力",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "sme_employment_pct"
    ],
    "keywords": [
      "中小企",
      "企業競爭",
      "初創",
      "市場集中",
      "國企"
    ],
    "auditSummary": "中小企就業、融資及競爭敘述",
    "nextStep": "企業分母、規模分類、進入退出、集中度"
  },
  {
    "id": "D13",
    "name": "經濟增長與景氣周期",
    "question": "經濟正在擴張、放緩還是收縮？長短期表現有何不同？",
    "candidates": "實質 GDP 增長、人均實質增長、長期趨勢",
    "group": "D",
    "groupName": "景氣與日常經濟運作",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "gdp_growth",
      "gdp_real_hkd"
    ],
    "keywords": [
      "經濟增長",
      "實質增長",
      "景氣",
      "經濟周期"
    ],
    "auditSummary": "2019–2024 GDP 增長示範、時間軸",
    "nextStep": "實績、長期與季度週期、增長來源"
  },
  {
    "id": "D14",
    "name": "通脹、通縮與價格變化",
    "question": "哪些價格在變動？需求、供應或進口成本有甚麼影響？",
    "candidates": "消費物價、食品及能源價格、實質工資",
    "group": "D",
    "groupName": "景氣與日常經濟運作",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "cpi_inflation",
      "gdp_deflator",
      "gdp_deflator_yoy"
    ],
    "keywords": [
      "通脹",
      "通縮",
      "物價",
      "CPI"
    ],
    "auditSummary": "CPI、餐飲故事、電力價格",
    "nextStep": "核心／分項 CPI、工資物價及發布版本"
  },
  {
    "id": "D15",
    "name": "就業與工作質素",
    "question": "居民能否找到合適工作？工時、收入和保障如何？",
    "candidates": "失業率、勞動參與率、就業不足、非正式就業、工時",
    "group": "D",
    "groupName": "景氣與日常經濟運作",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "unemployment",
      "informal_employment_pct",
      "annual_work_hours",
      "female_lfp_pct",
      "youth_neet_pct"
    ],
    "keywords": [
      "失業",
      "就業",
      "工時",
      "勞動力"
    ],
    "auditSummary": "失業、非正式就業、工時及性別",
    "nextStep": "參與率、就業不足、實質薪金及保障分組"
  },
  {
    "id": "D16",
    "name": "家庭消費與儲蓄",
    "question": "家庭有多少收入可用？為何增加儲蓄或減少消費？",
    "candidates": "可支配收入、消費結構、儲蓄率、消費信心",
    "group": "D",
    "groupName": "景氣與日常經濟運作",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "household_cons_gdp_pct",
      "gross_savings_gdp_pct"
    ],
    "keywords": [
      "消費",
      "儲蓄",
      "可支配收入",
      "家庭收入"
    ],
    "auditSummary": "國民儲蓄及居民消費佔 GDP",
    "nextStep": "可支配收入、家庭儲蓄率、收入分位及支出"
  },
  {
    "id": "E17",
    "name": "貨幣與匯率制度",
    "question": "採用甚麼貨幣？匯率如何形成？升貶值影響哪些群體？",
    "candidates": "匯率制度、名義及實質匯率、貨幣使用情況",
    "group": "E",
    "groupName": "貨幣、金融與資產",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "匯率",
      "貨幣制度",
      "聯繫匯率",
      "歐元"
    ],
    "auditSummary": "貨幣口徑及香港、新加坡、歐元區重點制度已補官方來源；未接入匯率序列",
    "nextStep": "補各地官方匯率制度、變更日期及歷史名義／實質匯率"
  },
  {
    "id": "E18",
    "name": "中央銀行與貨幣政策",
    "question": "利率如何影響借貸、消費、投資和物價？",
    "candidates": "政策利率、通脹目標、信貸條件、政策事件",
    "group": "E",
    "groupName": "貨幣、金融與資產",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "policy_rate_pct"
    ],
    "keywords": [
      "央行",
      "中央銀行",
      "政策利率",
      "貨幣政策"
    ],
    "auditSummary": "政策利率、儲備、加息情境",
    "nextStep": "央行逐期利率、差異指標、貨幣傳導證據"
  },
  {
    "id": "E19",
    "name": "金融體系與融資渠道",
    "question": "企業主要如何取得資金？居民能否使用金融服務？",
    "candidates": "銀行信貸、股票與債券市場、金融服務可及性",
    "group": "E",
    "groupName": "貨幣、金融與資產",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "financial_account_pct"
    ],
    "keywords": [
      "融資",
      "金融市場",
      "信貸",
      "金融服務"
    ],
    "auditSummary": "中小企融資、帳戶持有及數碼支付",
    "nextStep": "銀行信貸、資本市場／融資成本、分母"
  },
  {
    "id": "E20",
    "name": "債務、房地產與資產價格",
    "question": "借貸和資產價格的風險集中在哪裏？",
    "candidates": "家庭及企業債務、償債負擔、房價、銀行資產品質",
    "group": "E",
    "groupName": "貨幣、金融與資產",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "household_debt_gdp_pct",
      "corporate_debt_gdp_pct"
    ],
    "keywords": [
      "家庭債務",
      "企業債務",
      "房地產",
      "房價",
      "槓桿"
    ],
    "auditSummary": "三部門債務及租金負擔",
    "nextStep": "資產價格指數、債務期限、幣種與家庭槓桿"
  },
  {
    "id": "F21",
    "name": "制度與治理能力",
    "question": "規則是否清晰、可執行和可預期？市場如何運作？",
    "candidates": "產權、法治、競爭政策、監管、政府效能",
    "group": "F",
    "groupName": "政府、制度與公共財政",
    "discipline": "economic",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "cpi_score",
      "wjp_rule_of_law"
    ],
    "keywords": [
      "治理",
      "廉政",
      "法治",
      "問責"
    ],
    "auditSummary": "法治／清廉示範與制度敘述",
    "nextStep": "官方制度、研究方法、不確定區間、實際執行"
  },
  {
    "id": "F22",
    "name": "稅收與公共服務",
    "question": "政府向誰收稅？居民和企業得到甚麼服務？",
    "candidates": "稅種、稅收結構、公共服務、社會保障",
    "group": "F",
    "groupName": "政府、制度與公共財政",
    "discipline": "economic",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "tax_revenue_gdp_pct",
      "indirect_tax_share_pct"
    ],
    "keywords": [
      "稅制",
      "稅收",
      "公共服務",
      "增值稅"
    ],
    "auditSummary": "稅收/GDP、間接稅與三大制度",
    "nextStep": "收入支出分類、直接間接稅、受益分布"
  },
  {
    "id": "F23",
    "name": "財政收支與政府債務",
    "question": "收入與支出是否持續？利息和到期債務帶來甚麼壓力？",
    "candidates": "赤字、債務、利息支出、到期結構、借貸貨幣",
    "group": "F",
    "groupName": "政府、制度與公共財政",
    "discipline": "economic",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "gov_debt_gdp_pct"
    ],
    "keywords": [
      "財政赤字",
      "政府債務",
      "公共財政",
      "財政儲備"
    ],
    "auditSummary": "政府債務示範、財政問責敘述",
    "nextStep": "財政餘額、利息、債務期限及一般政府口徑"
  },
  {
    "id": "F24",
    "name": "產業與發展政策",
    "question": "政府支持甚麼活動？成本、機會成本及成果如何？",
    "candidates": "補貼、公共投資、研發支持、培訓、政策評估",
    "group": "F",
    "groupName": "政府、制度與公共財政",
    "discipline": "economic",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "產業政策",
      "發展政策",
      "產業升級",
      "產業規劃"
    ],
    "auditSummary": "產業政策與長期願景文字",
    "nextStep": "政策工具、預算、對照組與效果評估"
  },
  {
    "id": "G25",
    "name": "貿易產品與夥伴",
    "question": "主要買賣甚麼？依賴哪些市場和供應來源？",
    "candidates": "貨物與服務貿易、主要夥伴、集中度、關稅",
    "group": "G",
    "groupName": "貿易與全球網絡",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [],
    "keywords": [
      "出口",
      "貿易",
      "進口",
      "貿易夥伴"
    ],
    "auditSummary": "貿易網絡、供應鏈故事、夥伴敘述",
    "nextStep": "貨物／服務貿易時間序列、夥伴與產品份額"
  },
  {
    "id": "G26",
    "name": "全球供應鏈與增加值",
    "question": "組裝、研發、技術、品牌及增加值分別來自哪裏？",
    "candidates": "本地及外國增加值、關鍵投入、上下游關係",
    "group": "G",
    "groupName": "貿易與全球網絡",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [],
    "keywords": [
      "供應鏈",
      "價值鏈",
      "增加值",
      "跨國企業"
    ],
    "auditSummary": "手機 TiVA 示意、全球供應鏈機制",
    "nextStep": "行業級增加值資料、來源年份及交易邊界"
  },
  {
    "id": "G27",
    "name": "跨境投資與資金流",
    "question": "外資為何流入？本地資金往哪裏？不同資金有何特性？",
    "candidates": "直接投資、證券投資、跨境融資、僑匯",
    "group": "G",
    "groupName": "貿易與全球網絡",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [],
    "keywords": [
      "跨境投資",
      "外商投資",
      "外資",
      "FDI",
      "資本流"
    ],
    "auditSummary": "跨國企業、投資及融資描述",
    "nextStep": "FDI、證券與其他投資，流量存量分離"
  },
  {
    "id": "G28",
    "name": "對外收支與資產負債",
    "question": "對外收入支出如何平衡？依靠甚麼融資？",
    "candidates": "經常帳、海外投資收益、國際投資頭寸、儲備、外債",
    "group": "G",
    "groupName": "貿易與全球網絡",
    "discipline": "economic",
    "moduleId": "D06",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [
      "fx_reserves_gdp_pct"
    ],
    "keywords": [
      "經常帳",
      "國際收支",
      "外匯儲備",
      "外債",
      "淨資產"
    ],
    "auditSummary": "外匯儲備、儲蓄與外部失衡機制",
    "nextStep": "國際收支、經常帳、NIIP、外債幣種"
  },
  {
    "id": "H29",
    "name": "收入與財富分配",
    "question": "誰獲得收入和持有資產？平均數能否代表一般居民？",
    "candidates": "收入中位數、收入分組、基尼系數、財富分布",
    "group": "H",
    "groupName": "居民生活、分配與機會",
    "discipline": "economic",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "gini"
    ],
    "keywords": [
      "基尼",
      "收入分配",
      "財富分配",
      "貧富"
    ],
    "auditSummary": "基尼示範及代際財富機制",
    "nextStep": "收入中位數、財富分位、稅前後及母體"
  },
  {
    "id": "H30",
    "name": "生活成本與住屋負擔",
    "question": "收入可以負擔甚麼生活？住屋和其他開支佔多少？",
    "candidates": "租金收入比、住屋成本、消費開支、購買力",
    "group": "H",
    "groupName": "居民生活、分配與機會",
    "discipline": "economic",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "rent_to_median_wage_pct",
      "electricity_price_kwh"
    ],
    "keywords": [
      "住屋負擔",
      "生活成本",
      "房租",
      "租金",
      "購買力"
    ],
    "auditSummary": "城市租金／薪金、電價、餐飲工時",
    "nextStep": "代表城市／家庭支出、租賃品質及期間"
  },
  {
    "id": "H31",
    "name": "貧窮、公共服務與保障",
    "question": "生病、失業或年老時有甚麼保障？服務是否可及？",
    "candidates": "貧窮、教育與醫療可及性、保障覆蓋、人類發展指標",
    "group": "H",
    "groupName": "居民生活、分配與機會",
    "discipline": "economic",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "elderly_pension_coverage_pct",
      "pension_replacement_pct"
    ],
    "keywords": [
      "貧窮",
      "福利",
      "醫療保障",
      "社會保障",
      "社會救助"
    ],
    "auditSummary": "醫療、退休保障、家庭角色",
    "nextStep": "貧窮率、服務實際覆蓋、社保資格及成果"
  },
  {
    "id": "H32",
    "name": "地區差異與社會流動",
    "question": "城鄉、性別、世代和不同背景的人是否有相近機會？",
    "candidates": "地區收入、性別差距、代際流動、青年機會、無酬照顧時間",
    "group": "H",
    "groupName": "居民生活、分配與機會",
    "discipline": "economic",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "regional_gap_ratio"
    ],
    "keywords": [
      "社會流動",
      "地區差異",
      "城鄉",
      "代際",
      "區域差距"
    ],
    "auditSummary": "地區倍數、性別及代際機制",
    "nextStep": "分組、地理區域、代際流動矩陣及群體"
  },
  {
    "id": "I33",
    "name": "科技、創新與數碼化",
    "question": "新技術如何轉化為效率、工作和收入？",
    "candidates": "研發、技術採用、數碼技能、企業創新、AI 應用",
    "group": "I",
    "groupName": "科技、能源與環境",
    "discipline": "economic",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [
      "rd_gdp_pct",
      "basic_research_share_pct",
      "ip_net_receipts_gdp_pct"
    ],
    "keywords": [
      "科研",
      "研發",
      "科技創新",
      "數碼化",
      "創新"
    ],
    "auditSummary": "R&D、基礎研究、IP、數碼公共基建",
    "nextStep": "專利、科研成果、數碼普及與創新產出"
  },
  {
    "id": "I34",
    "name": "能源結構與轉型",
    "question": "能源從哪裏來？成本和供應是否穩定？",
    "candidates": "發電組合、能源進口依賴、價格、電網投資",
    "group": "I",
    "groupName": "科技、能源與環境",
    "discipline": "economic",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [
      "energy_import_dep_pct",
      "electricity_price_kwh"
    ],
    "keywords": [
      "能源結構",
      "能源轉型",
      "發電",
      "電網",
      "能源進口"
    ],
    "auditSummary": "能源依賴、電價及能源結構文字",
    "nextStep": "發電結構、能源強度、價格／供電可靠性"
  },
  {
    "id": "I35",
    "name": "環境成本與氣候影響",
    "question": "經濟活動與環境如何互相影響？",
    "candidates": "排放、污染、能源效率、災害損失、適應投資",
    "group": "I",
    "groupName": "科技、能源與環境",
    "discipline": "economic",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [
      "co2_prod_per_capita",
      "co2_cons_per_capita"
    ],
    "keywords": [
      "碳排",
      "氣候",
      "污染",
      "減排",
      "環境成本"
    ],
    "auditSummary": "生產/消費端 CO₂、災害風險",
    "nextStep": "排放口徑、氣候風險、空氣質素與政策成效"
  },
  {
    "id": "I36",
    "name": "糧食、水與自然資源",
    "question": "基本資源是否充足？資源收入有否轉化為長期能力？",
    "candidates": "糧食供應、水資源、礦產、自然資產、資源出口依賴",
    "group": "I",
    "groupName": "科技、能源與環境",
    "discipline": "economic",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [
      "food_self_sufficiency_pct"
    ],
    "keywords": [
      "糧食",
      "水資源",
      "礦產",
      "食物供應",
      "自然資源"
    ],
    "auditSummary": "糧食自給及食物故事、關鍵資源",
    "nextStep": "水壓力、農產／能源／礦產來源與存量"
  },
  {
    "id": "J37",
    "name": "危機歷史與復原能力",
    "question": "過去遇過甚麼危機？哪些群體何時恢復？",
    "candidates": "金融、貨幣、債務、公共衛生危機前後資料",
    "group": "J",
    "groupName": "危機、韌性與未來選擇",
    "discipline": "economic",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3,
      4
    ],
    "phaseLabel": "Phase 3–4",
    "indicatorIds": [],
    "keywords": [
      "危機",
      "疫情",
      "金融風暴",
      "災害",
      "復原"
    ],
    "auditSummary": "簡短歷史時間軸、危機與轉型文本",
    "nextStep": "危機前後實績、復原速度、分群差異"
  },
  {
    "id": "J38",
    "name": "地緣政治與國際規則",
    "question": "關稅、制裁、協定和國際組織如何改變選擇？",
    "candidates": "政策事件、貿易限制、協定、關鍵依賴",
    "group": "J",
    "groupName": "危機、韌性與未來選擇",
    "discipline": "economic",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3,
      4
    ],
    "phaseLabel": "Phase 3–4",
    "indicatorIds": [],
    "keywords": [
      "地緣",
      "國際規則",
      "貿易協定",
      "關稅",
      "國際組織"
    ],
    "auditSummary": "外交與貿易網絡、國際規則敘述",
    "nextStep": "條約、生效期、關稅及具體政策變化"
  },
  {
    "id": "J39",
    "name": "抵禦衝擊的能力",
    "question": "有多少調整空間？衝擊由誰承擔？",
    "candidates": "財政空間、儲備、供應多樣性、金融穩健程度、社會保障",
    "group": "J",
    "groupName": "危機、韌性與未來選擇",
    "discipline": "economic",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3,
      4
    ],
    "phaseLabel": "Phase 3–4",
    "indicatorIds": [
      "fx_reserves_gdp_pct",
      "gov_debt_gdp_pct",
      "natcat_protection_gap_pct"
    ],
    "keywords": [
      "韌性",
      "風險",
      "供應安全",
      "緩衝",
      "儲備"
    ],
    "auditSummary": "能源、外儲、債務、保險與供應鏈",
    "nextStep": "壓力測試、社會緩衝指標及資料來源"
  },
  {
    "id": "J40",
    "name": "未來情境與發展選擇",
    "question": "不同人口、科技、能源或政策假設下會出現甚麼可能性？",
    "candidates": "情境假設、傳導渠道、時間跨度、敏感度和不確定性",
    "group": "J",
    "groupName": "危機、韌性與未來選擇",
    "discipline": "economic",
    "moduleId": "D12",
    "relatedModuleIds": [],
    "phases": [
      3,
      4
    ],
    "phaseLabel": "Phase 3–4",
    "indicatorIds": [],
    "keywords": [
      "情境",
      "發展願景",
      "未來",
      "轉型",
      "政策取捨"
    ],
    "auditSummary": "4 種定性情境及未來論述",
    "nextStep": "參數化經濟體差異；正式推算與模型分開"
  },
  {
    "id": "X01",
    "name": "地理位置",
    "question": "所在位置如何影響交通、聚落、交流與對外關係？",
    "candidates": "經緯度、沿海／內陸、鄰近地區、戰略位置、距離",
    "group": "K",
    "groupName": "自然地理與環境",
    "discipline": "cross",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "地理位置",
      "地理",
      "海峽",
      "群島",
      "沿海"
    ],
    "auditSummary": "概念地圖和地緣位置文本",
    "nextStep": "可追溯地理圖層、位置與交通資料"
  },
  {
    "id": "X02",
    "name": "地形與自然景觀",
    "question": "地形如何影響人口分布和土地使用？",
    "candidates": "山脈、平原、河流、海岸、島嶼、森林、可使用土地",
    "group": "K",
    "groupName": "自然地理與環境",
    "discipline": "cross",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "地形",
      "山脈",
      "平原",
      "河流",
      "海岸",
      "土地"
    ],
    "auditSummary": "地形與聚落敘述",
    "nextStep": "地形、土地覆蓋及人口密度分布"
  },
  {
    "id": "X03",
    "name": "氣候與自然災害",
    "question": "居民及公共制度如何適應自然環境？",
    "candidates": "氣候帶、降雨、溫度、洪水、乾旱、地震、極端天氣",
    "group": "K",
    "groupName": "自然地理與環境",
    "discipline": "cross",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [
      "natcat_protection_gap_pct"
    ],
    "keywords": [
      "氣候",
      "颱風",
      "地震",
      "洪水",
      "乾旱",
      "災害"
    ],
    "auditSummary": "氣候、災害及保險保護缺口",
    "nextStep": "災害暴露、損失、氣候期別與地區"
  },
  {
    "id": "X04",
    "name": "生態與自然資源",
    "question": "自然條件提供哪些機會，又有甚麼限制？",
    "candidates": "礦產、水、能源、耕地、生物多樣性、自然資產",
    "group": "K",
    "groupName": "自然地理與環境",
    "discipline": "cross",
    "moduleId": "D02",
    "relatedModuleIds": [],
    "phases": [
      1
    ],
    "phaseLabel": "Phase 1",
    "indicatorIds": [],
    "keywords": [
      "自然資源",
      "礦產",
      "生態",
      "水資源",
      "耕地"
    ],
    "auditSummary": "能源、糧食及自然資源敘述",
    "nextStep": "生態多樣性與土地、水資源、資產存量"
  },
  {
    "id": "X05",
    "name": "文明與歷史起源",
    "question": "早期社會和政治共同體如何形成？",
    "candidates": "早期文明、族群形成、國家建立、傳統制度",
    "group": "L",
    "groupName": "歷史與文明發展",
    "discipline": "cross",
    "moduleId": "D03",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "文明",
      "早期",
      "王朝",
      "起源",
      "建國"
    ],
    "auditSummary": "D03 歷史概覽及短時間軸",
    "nextStep": "前現代文明、原始史料、不同史學觀點"
  },
  {
    "id": "X06",
    "name": "殖民與國際交流",
    "question": "跨境交流與殖民經歷如何塑造當代社會？",
    "candidates": "殖民、獨立、移民、語言、文化交流、制度傳承",
    "group": "L",
    "groupName": "歷史與文明發展",
    "discipline": "cross",
    "moduleId": "D03",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "殖民",
      "獨立",
      "交流",
      "移民",
      "通商"
    ],
    "auditSummary": "殖民、交流與制度變遷部分事件",
    "nextStep": "完整事件範圍、當時地域與多方史料"
  },
  {
    "id": "X07",
    "name": "戰爭與重大歷史事件",
    "question": "危機、政治轉變與重建如何影響制度及人民？",
    "candidates": "歷史事件、社會影響、重建、重大改革、集體記憶",
    "group": "L",
    "groupName": "歷史與文明發展",
    "discipline": "cross",
    "moduleId": "D03",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "戰爭",
      "戰後",
      "重建",
      "危機",
      "革命",
      "政權轉型"
    ],
    "auditSummary": "重大歷史轉變與重建部分事件",
    "nextStep": "長期社會影響、史料及歷史空間變化"
  },
  {
    "id": "X08",
    "name": "現代化與制度演變",
    "question": "不同時期的改革如何改變公共生活？",
    "candidates": "工業化、城市化、政治及教育改革、社會制度演變",
    "group": "L",
    "groupName": "歷史與文明發展",
    "discipline": "cross",
    "moduleId": "D03",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "工業化",
      "現代化",
      "改革",
      "制度演變",
      "轉型"
    ],
    "auditSummary": "改革與工業化事件和概覽",
    "nextStep": "改革前後證據、時間線與制度效果"
  },
  {
    "id": "X09",
    "name": "政治體制",
    "question": "權力如何分配及受到監察？",
    "candidates": "憲制、國家元首、行政、立法、司法、權力關係",
    "group": "M",
    "groupName": "政治制度與國家治理",
    "discipline": "cross",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "政治體制",
      "總統制",
      "議會",
      "憲法",
      "君主制",
      "治理"
    ],
    "auditSummary": "13 地憲制／政體基本描述已加來源；部分架構已覆核",
    "nextStep": "補國家元首、行政、立法、司法及權力監察的逐欄法源與生效期"
  },
  {
    "id": "X10",
    "name": "中央與地方治理",
    "question": "不同層級政府如何分工與協調？",
    "candidates": "聯邦或單一制、地方自治、政府架構及權責",
    "group": "M",
    "groupName": "政治制度與國家治理",
    "discipline": "cross",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "聯邦",
      "單一制",
      "地方自治",
      "中央地方",
      "地方政府",
      "各州"
    ],
    "auditSummary": "印尼單一制、地方分權已修正；其他央地分工及 M09 州邦資料為候選入口",
    "nextStep": "逐級管轄範圍、權責流程及實際運作證據"
  },
  {
    "id": "X11",
    "name": "政策制定與民眾參與",
    "question": "公共決策經過甚麼程序？居民如何參與？",
    "candidates": "選舉、諮詢、利益團體、公民參與、政策程序",
    "group": "M",
    "groupName": "政治制度與國家治理",
    "discipline": "cross",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "選舉",
      "諮詢",
      "民眾參與",
      "公民參與",
      "政策程序"
    ],
    "auditSummary": "政治參與及問責敘述",
    "nextStep": "具體公共決策、選舉／參與與資料定義"
  },
  {
    "id": "X12",
    "name": "政府能力與公共行政",
    "question": "政府如何提供服務、執行政策及接受監察？",
    "candidates": "公務員制度、透明度、問責、廉政、公共服務及治理資料",
    "group": "M",
    "groupName": "政治制度與國家治理",
    "discipline": "cross",
    "moduleId": "D04",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "egov_index",
      "cpi_score"
    ],
    "keywords": [
      "公務員",
      "廉政",
      "問責",
      "公共行政",
      "行政效能"
    ],
    "auditSummary": "電子政務、治理及公共財政",
    "nextStep": "行政服務覆蓋、申訴處理及績效"
  },
  {
    "id": "X13",
    "name": "法律體系",
    "question": "法律制度及其歷史來源有何特點？",
    "candidates": "普通法、大陸法、宗教法、混合制度、法律來源",
    "group": "N",
    "groupName": "法律、權利與司法制度",
    "discipline": "cross",
    "moduleId": "D05",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "普通法",
      "成文法",
      "大陸法",
      "宗教法",
      "法律傳統",
      "法律體系"
    ],
    "auditSummary": "法律傳統、基本制度主張",
    "nextStep": "獨立法律制度矩陣、法源與修訂期"
  },
  {
    "id": "X14",
    "name": "司法與執法制度",
    "question": "社會如何處理爭議、保障程序及執行法律？",
    "candidates": "法院架構、司法程序、法律援助、執法、救濟渠道",
    "group": "N",
    "groupName": "法律、權利與司法制度",
    "discipline": "cross",
    "moduleId": "D05",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "wjp_rule_of_law"
    ],
    "keywords": [
      "司法",
      "法院",
      "執法",
      "法律援助",
      "救濟"
    ],
    "auditSummary": "司法救濟、法治示範指標",
    "nextStep": "法院級別、法律援助及程序實績"
  },
  {
    "id": "X15",
    "name": "公民權利與自由",
    "question": "不同權利如何得到規定及保障？",
    "candidates": "私隱、平等、言論、宗教、集會等權利及實踐資料",
    "group": "N",
    "groupName": "法律、權利與司法制度",
    "discipline": "cross",
    "moduleId": "D05",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "權利",
      "自由",
      "平等",
      "私隱",
      "集會"
    ],
    "auditSummary": "公民權利與自由文字",
    "nextStep": "權利的條文、實施資料、多元證據；不排名"
  },
  {
    "id": "X16",
    "name": "身分、公民資格與居留",
    "question": "不同身分人士的資格、權利及義務有何不同？",
    "candidates": "國籍、居留、移民資格、居民身分、權利及義務",
    "group": "N",
    "groupName": "法律、權利與司法制度",
    "discipline": "cross",
    "moduleId": "D05",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "國籍",
      "公民",
      "居民身分",
      "居留",
      "移民資格",
      "永久居民"
    ],
    "auditSummary": "居留、公民、移工敘述；移民制度規劃",
    "nextStep": "細分身分及資格、日期、法源"
  },
  {
    "id": "X17",
    "name": "人口結構與變化",
    "question": "人口規模、年齡及性別結構如何演變？",
    "candidates": "生育、死亡、年齡結構、人口增減與老化",
    "group": "O",
    "groupName": "人口與人口遷移",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [],
    "keywords": [
      "人口老化",
      "生育率",
      "人口結構",
      "年齡結構",
      "高齡"
    ],
    "auditSummary": "年齡結構、人口老化案例",
    "nextStep": "人口總量、出生死亡、性別及長期推算"
  },
  {
    "id": "X18",
    "name": "家庭與婚姻制度",
    "question": "家庭組成、婚姻與跨代照顧如何變化？",
    "candidates": "家庭規模、單人家庭、婚姻、跨代同住、照顧責任",
    "group": "O",
    "groupName": "人口與人口遷移",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [
      "solo_household_pct",
      "unpaid_care_hours"
    ],
    "keywords": [
      "家庭",
      "婚姻",
      "獨居",
      "照顧",
      "住戶"
    ],
    "auditSummary": "單人住戶、照顧、家庭生活角色",
    "nextStep": "家庭型態、婚姻、生育分組和實際福利"
  },
  {
    "id": "X19",
    "name": "移民與人口流動",
    "question": "人口如何跨境或在國內遷移？",
    "candidates": "移民、外勞、人才、難民、內部遷移及人口存量／流量",
    "group": "O",
    "groupName": "人口與人口遷移",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [
      "immigrant_share_pct",
      "remittances_gdp_pct"
    ],
    "keywords": [
      "移民",
      "外籍",
      "跨境勞動",
      "僑匯",
      "外勞"
    ],
    "auditSummary": "移民存量、僑匯、網絡圖層",
    "nextStep": "流量、居民／外籍／出生地定義及時間"
  },
  {
    "id": "X20",
    "name": "人口政策",
    "question": "政府及社會如何應對人口變化？",
    "candidates": "生育支援、移民融入、人才政策、安老與人口規劃",
    "group": "O",
    "groupName": "人口與人口遷移",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      1,
      2,
      3
    ],
    "phaseLabel": "Phase 1–3",
    "indicatorIds": [],
    "keywords": [
      "生育政策",
      "人口政策",
      "移民政策",
      "老化政策",
      "育兒"
    ],
    "auditSummary": "人口政策、移民及老化政策文字",
    "nextStep": "政策對象、目標、成效及替代因素"
  },
  {
    "id": "X21",
    "name": "社會階層",
    "question": "不同社會群體擁有哪些資源與機會？",
    "candidates": "收入、財富、教育、職業及資產群體",
    "group": "P",
    "groupName": "社會結構與社會流動",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "gini"
    ],
    "keywords": [
      "階層",
      "收入分配",
      "不平等",
      "貧富",
      "財富"
    ],
    "auditSummary": "基尼、城鄉與家庭處境、財富機制",
    "nextStep": "階層、職業、教育、收入財富分布"
  },
  {
    "id": "X22",
    "name": "社會流動",
    "question": "家庭背景與個人發展機會如何相連？",
    "candidates": "代際流動、升學、職業、居住與收入機會",
    "group": "P",
    "groupName": "社會結構與社會流動",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "社會流動",
      "代際",
      "教育機會",
      "階層流動"
    ],
    "auditSummary": "區域差距與代際不平等機制",
    "nextStep": "代際流動率、縱向研究及樣本資訊"
  },
  {
    "id": "X23",
    "name": "平等與社會共融",
    "question": "不同群體能否平等參與公共生活？",
    "candidates": "性別、族群、殘疾及少數群體的機會、障礙和可及性",
    "group": "P",
    "groupName": "社會結構與社會流動",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "female_lfp_pct",
      "female_management_pct",
      "unpaid_care_hours"
    ],
    "keywords": [
      "平等",
      "性別",
      "少數族裔",
      "共融",
      "殘疾",
      "弱勢"
    ],
    "auditSummary": "女性參與、教育 SEN 及弱勢制度",
    "nextStep": "族群、殘疾、移民等分組及實際可及性"
  },
  {
    "id": "X24",
    "name": "社區關係與公民社會",
    "question": "家庭、社區及民間組織如何互助？",
    "candidates": "鄰里關係、慈善、非政府組織、義工、社會支援",
    "group": "P",
    "groupName": "社會結構與社會流動",
    "discipline": "cross",
    "moduleId": "D07",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "公民社會",
      "志願",
      "社區",
      "互助",
      "社會資本"
    ],
    "auditSummary": "家庭與社區支援說明",
    "nextStep": "社會資本、志願服務、公民組織調查"
  },
  {
    "id": "X25",
    "name": "民族、語言與身份認同",
    "question": "不同群體如何理解自身及共同身份？",
    "candidates": "語言分布、官方及少數語言、身份認同、多元文化",
    "group": "Q",
    "groupName": "文化、語言與價值觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "民族",
      "語言",
      "身分認同",
      "族群",
      "多語"
    ],
    "auditSummary": "族群、語言與身分文字",
    "nextStep": "人口普查、自我申報、多語及群體差異"
  },
  {
    "id": "X26",
    "name": "社會價值觀",
    "question": "不同群體如何看待個人、家庭、社會及權威？",
    "candidates": "價值觀調查、社會規範、跨代和地區差異",
    "group": "Q",
    "groupName": "文化、語言與價值觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "價值觀",
      "價值取向",
      "倫理",
      "集體主義",
      "個人主義"
    ],
    "auditSummary": "文化與家庭價值敘述",
    "nextStep": "具題目、樣本、年份的價值觀調查"
  },
  {
    "id": "X27",
    "name": "文化藝術與傳統",
    "question": "文化如何透過日常生活及藝術表達？",
    "candidates": "節日、飲食、服裝、文學、電影、音樂、建築及工藝",
    "group": "Q",
    "groupName": "文化、語言與價值觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "藝術",
      "節慶",
      "傳統",
      "文化遺產",
      "文學"
    ],
    "auditSummary": "藝術、節慶、文化遺產文字",
    "nextStep": "文化參與、文化產業、具名原始來源"
  },
  {
    "id": "X28",
    "name": "文化傳承與變遷",
    "question": "傳統、全球交流及流行文化如何互相影響？",
    "candidates": "文化保育、文化交流、跨代變化、創新",
    "group": "Q",
    "groupName": "文化、語言與價值觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "文化傳承",
      "文化變遷",
      "保育",
      "世代",
      "文化融合"
    ],
    "auditSummary": "文化傳承及變遷文字",
    "nextStep": "傳承／政策／世代變化的長期證據"
  },
  {
    "id": "X29",
    "name": "宗教結構",
    "question": "信仰群體與無宗教信仰人士如何分布？",
    "candidates": "宗教人口、地域分布、自我申報與估計口徑",
    "group": "R",
    "groupName": "宗教、哲學與世界觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "宗教",
      "信仰",
      "佛教",
      "基督教",
      "伊斯蘭",
      "印度教"
    ],
    "auditSummary": "信仰結構文字",
    "nextStep": "人口普查與調查、無宗教及多重身分"
  },
  {
    "id": "X30",
    "name": "宗教與公共制度",
    "question": "宗教組織、政府及公共生活如何互動？",
    "candidates": "宗教自由、相關制度、宗教組織與公共服務",
    "group": "R",
    "groupName": "宗教、哲學與世界觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "政教",
      "宗教法",
      "宗教自由",
      "世俗",
      "宗教與"
    ],
    "auditSummary": "政教互動文字",
    "nextStep": "法源、公共制度、不同群體適用與實況"
  },
  {
    "id": "X31",
    "name": "哲學思想與倫理",
    "question": "不同思想傳統如何理解人生及社會責任？",
    "candidates": "哲學、倫理、家庭責任、思想傳承及不同解讀",
    "group": "R",
    "groupName": "宗教、哲學與世界觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "哲學",
      "倫理",
      "儒家",
      "思想",
      "世界觀"
    ],
    "auditSummary": "倫理傳統與思想描述",
    "nextStep": "具名哲學文獻、群體多樣性，避免文化歸因"
  },
  {
    "id": "X32",
    "name": "信仰與日常生活",
    "question": "信仰如何在生活及社區內實踐？",
    "candidates": "飲食、節日、服飾、婚姻、慈善、教育及社區活動",
    "group": "R",
    "groupName": "宗教、哲學與世界觀",
    "discipline": "cross",
    "moduleId": "D08",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "日常生活",
      "宗教儀式",
      "宗教活動",
      "信仰實踐",
      "宗教節日"
    ],
    "auditSummary": "信仰與生活敘述",
    "nextStep": "參與頻率、群體自述、具方法調查"
  },
  {
    "id": "X33",
    "name": "教育制度結構",
    "question": "不同教育階段和升學途徑如何安排？",
    "candidates": "學前、基礎、中學、高等教育、職業教育、義務教育",
    "group": "S",
    "groupName": "教育與知識體系",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "學制",
      "義務教育",
      "教育制度",
      "學齡"
    ],
    "auditSummary": "教育矩陣、學齡視圖、地方切換",
    "nextStep": "補新四地；學制生效/終止期及直接法源"
  },
  {
    "id": "X34",
    "name": "教學理念與評估",
    "question": "課程、教學和評估重視哪些能力？",
    "candidates": "課程、考試、教學方法、學生自主、升學制度、教師培訓",
    "group": "S",
    "groupName": "教育與知識體系",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "課程",
      "考試",
      "評估",
      "教學",
      "分流"
    ],
    "auditSummary": "課程評估、分流、職教比較",
    "nextStep": "課綱、考評原文、教學實況及變革效果"
  },
  {
    "id": "X35",
    "name": "教育公平與共融",
    "question": "不同學習需要及背景的學生如何獲得支援？",
    "candidates": "資源分配、城鄉差距、特殊教育、入學與升學機會",
    "group": "S",
    "groupName": "教育與知識體系",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [],
    "keywords": [
      "教育公平",
      "教育共融",
      "SEN",
      "特殊教育",
      "教育機會"
    ],
    "auditSummary": "共融／SEN 欄及教育議題",
    "nextStep": "SEN 資格、支援強度、教師資源、學習結果"
  },
  {
    "id": "X36",
    "name": "研究與知識創造",
    "question": "社會如何創造、保存和交流知識？",
    "candidates": "大學、科研、學術交流、終身學習及知識傳承",
    "group": "S",
    "groupName": "教育與知識體系",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2
    ],
    "phaseLabel": "Phase 2",
    "indicatorIds": [
      "rd_gdp_pct",
      "basic_research_share_pct",
      "ip_net_receipts_gdp_pct"
    ],
    "keywords": [
      "科研",
      "研發",
      "研究",
      "知識",
      "專利"
    ],
    "auditSummary": "科研投入、IP 淨收支、知識與技能",
    "nextStep": "科研成果、知識開放及跨國合作"
  },
  {
    "id": "X37",
    "name": "醫療與公共衛生",
    "question": "居民如何取得醫療服務及預防疾病？",
    "candidates": "醫療制度、融資、保障、醫療可及性及公共衛生",
    "group": "T",
    "groupName": "醫療、福利與生活質素",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "hale_years"
    ],
    "keywords": [
      "醫療",
      "公共衛生",
      "醫保",
      "健康服務"
    ],
    "auditSummary": "醫療制度矩陣、HALE、長照故事",
    "nextStep": "補四地，等候／自付／實際成效來源"
  },
  {
    "id": "X38",
    "name": "社會福利與保障",
    "question": "不同生命階段及處境可獲得甚麼支援？",
    "candidates": "退休、失業、傷殘、育兒、家庭及長期照顧",
    "group": "T",
    "groupName": "醫療、福利與生活質素",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "pension_replacement_pct",
      "elderly_pension_coverage_pct"
    ],
    "keywords": [
      "福利",
      "社會保障",
      "退休",
      "救助",
      "養老金"
    ],
    "auditSummary": "退休覆蓋、替代率、照顧者及長照",
    "nextStep": "退休、家庭、社保制度矩陣及給付口徑"
  },
  {
    "id": "X39",
    "name": "身心健康",
    "question": "健康狀況及支援如何隨群體與時間變化？",
    "candidates": "預期壽命、健康年數、精神健康、運動及社會支援",
    "group": "T",
    "groupName": "醫療、福利與生活質素",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "hale_years",
      "unhealthy_years_gap"
    ],
    "keywords": [
      "身心健康",
      "心理健康",
      "健康壽命",
      "精神健康"
    ],
    "auditSummary": "HALE／帶病年數及健康環境敘述",
    "nextStep": "心理健康、分齡分群及調查工具"
  },
  {
    "id": "X40",
    "name": "幸福感與生活滿意度",
    "question": "不同居民如何評價自身的生活？",
    "candidates": "生活滿意度調查、社會孤立、工作生活平衡、主觀福祉",
    "group": "T",
    "groupName": "醫療、福利與生活質素",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "生活滿意度",
      "幸福感",
      "主觀幸福"
    ],
    "auditSummary": "概覽及工作生活相關機制；無獨立生活滿意度比較資料",
    "nextStep": "可比生活滿意度調查、樣本及量表"
  },
  {
    "id": "X41",
    "name": "城市化與人口分布",
    "question": "居民分布及城鄉關係如何改變？",
    "candidates": "城市規模、城鄉比例、人口密度、區域發展",
    "group": "U",
    "groupName": "城市、住屋與空間規劃",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "urbanization_pct",
      "regional_gap_ratio"
    ],
    "keywords": [
      "城市化",
      "城鎮化",
      "城市人口",
      "人口分布",
      "城鄉"
    ],
    "auditSummary": "城市化率、區域差距",
    "nextStep": "人口密度、都會範圍、城鄉遷移"
  },
  {
    "id": "X42",
    "name": "住屋制度與土地使用",
    "question": "住屋、土地及公共規劃如何影響居民？",
    "candidates": "公共房屋、私宅、租住制度、土地規劃、資格與負擔",
    "group": "U",
    "groupName": "城市、住屋與空間規劃",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "rent_to_median_wage_pct"
    ],
    "keywords": [
      "住屋",
      "房屋",
      "土地",
      "住房",
      "租住"
    ],
    "auditSummary": "住屋制度矩陣及租負擔",
    "nextStep": "補新四地、房屋供應、租住類型及負擔口徑"
  },
  {
    "id": "X43",
    "name": "交通與通勤模式",
    "question": "居民如何在生活場所之間移動？",
    "candidates": "公共交通、步行、自行車、私家車、通勤時間",
    "group": "U",
    "groupName": "城市、住屋與空間規劃",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [
      "vehicles_per_1000",
      "ev_sales_share_pct"
    ],
    "keywords": [
      "交通",
      "通勤",
      "公交",
      "鐵路",
      "汽車"
    ],
    "auditSummary": "汽車持有、新 EV 及工時購買力",
    "nextStep": "交通制度對照、通勤分組、公交覆蓋"
  },
  {
    "id": "X44",
    "name": "公共空間與城市宜居性",
    "question": "不同居民能否安全及方便地使用城市空間？",
    "candidates": "綠化、休憩、社區設施、無障礙、公共空間及規劃",
    "group": "U",
    "groupName": "城市、住屋與空間規劃",
    "discipline": "cross",
    "moduleId": "D10",
    "relatedModuleIds": [],
    "phases": [
      1,
      2
    ],
    "phaseLabel": "Phase 1–2",
    "indicatorIds": [],
    "keywords": [
      "公共空間",
      "宜居",
      "步行",
      "無障礙",
      "綠地"
    ],
    "auditSummary": "宜居、無障礙及空間敘述",
    "nextStep": "步行、公共空間可達性、不同群體資料"
  },
  {
    "id": "X45",
    "name": "科技普及與數碼生活",
    "question": "不同群體如何使用科技？",
    "candidates": "互聯網、智能手機、電子支付、數碼技能、AI 使用",
    "group": "V",
    "groupName": "科技、資訊與媒體",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2,
      3
    ],
    "phaseLabel": "Phase 2–3",
    "indicatorIds": [
      "financial_account_pct"
    ],
    "keywords": [
      "數碼生活",
      "互聯網",
      "數碼支付",
      "科技普及",
      "網絡"
    ],
    "auditSummary": "金融帳戶／支付及數碼生活",
    "nextStep": "網絡、設備、分齡收入數碼落差"
  },
  {
    "id": "X46",
    "name": "數碼政府與公共服務",
    "question": "數碼服務如何改變居民與政府的互動？",
    "candidates": "電子身分、網上行政、數碼醫療、智慧城市及可及性",
    "group": "V",
    "groupName": "科技、資訊與媒體",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2,
      3
    ],
    "phaseLabel": "Phase 2–3",
    "indicatorIds": [
      "egov_index"
    ],
    "keywords": [
      "數碼政府",
      "電子政務",
      "數碼身分",
      "數碼公共"
    ],
    "auditSummary": "EGDI、數碼身分與政務文本",
    "nextStep": "實際使用率、服務取得及數碼排斥"
  },
  {
    "id": "X47",
    "name": "資訊環境與媒體",
    "question": "居民如何取得資訊、交流及參與公共討論？",
    "candidates": "媒體制度、新聞、社交平台、媒體素養、資訊品質",
    "group": "V",
    "groupName": "科技、資訊與媒體",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [
      "D08"
    ],
    "phases": [
      2,
      3
    ],
    "phaseLabel": "Phase 2–3",
    "indicatorIds": [],
    "keywords": [
      "媒體",
      "資訊環境",
      "新聞",
      "社交平台"
    ],
    "auditSummary": "D08 媒體與資訊敘述及 D09 交叉引用",
    "nextStep": "新聞信任、媒體使用、方法與重複主映射"
  },
  {
    "id": "X48",
    "name": "科技治理與數碼權利",
    "question": "社會如何處理創新、私隱及科技風險？",
    "candidates": "資料保護、數碼監管、AI 倫理、網絡安全、數碼共融",
    "group": "V",
    "groupName": "科技、資訊與媒體",
    "discipline": "cross",
    "moduleId": "D09",
    "relatedModuleIds": [],
    "phases": [
      2,
      3
    ],
    "phaseLabel": "Phase 2–3",
    "indicatorIds": [],
    "keywords": [
      "科技治理",
      "數碼權利",
      "私隱",
      "數據保護",
      "平台監管",
      "人工智能監管"
    ],
    "auditSummary": "平台治理、AI／私隱敘述",
    "nextStep": "法例適用期、權利救濟及直接來源"
  },
  {
    "id": "X49",
    "name": "外交策略與國際地位",
    "question": "不同地方如何建立外交關係及追求發展目標？",
    "candidates": "外交關係、對外政策、國際參與及發展策略",
    "group": "W",
    "groupName": "國際關係與地緣政治",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [],
    "keywords": [
      "外交",
      "國際地位",
      "國際關係",
      "外交策略"
    ],
    "auditSummary": "外交定位、網絡圖層及國際關係文字",
    "nextStep": "官方外交資料、日期、關係粒度"
  },
  {
    "id": "X50",
    "name": "國際組織與區域合作",
    "question": "成員如何透過多邊制度合作？",
    "candidates": "國際組織、區域合作、成員資格、權責、有效期間",
    "group": "W",
    "groupName": "國際關係與地緣政治",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [],
    "keywords": [
      "國際組織",
      "區域合作",
      "東盟",
      "歐盟",
      "WTO",
      "G20",
      "BRICS"
    ],
    "auditSummary": "區域合作、組織／外交圖層",
    "nextStep": "成員有效期間、歷史成員與條約資料"
  },
  {
    "id": "X51",
    "name": "地緣政治與區域關係",
    "question": "地理位置、鄰國關係及國際規則如何影響選擇？",
    "candidates": "鄰國關係、領土爭議、戰略地位、合作與競爭",
    "group": "W",
    "groupName": "國際關係與地緣政治",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [],
    "keywords": [
      "地緣政治",
      "區域關係",
      "地緣",
      "國際競爭"
    ],
    "auditSummary": "地緣與供應鏈、能源及關稅情境",
    "nextStep": "多角度來源、適用範圍、日期"
  },
  {
    "id": "X52",
    "name": "軟實力與國際形象",
    "question": "文化、教育及其他交流如何形成國際連繫？",
    "candidates": "文化傳播、留學、體育、電影、旅遊、國際援助",
    "group": "W",
    "groupName": "國際關係與地緣政治",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [],
    "keywords": [
      "軟實力",
      "國際形象",
      "文化交流",
      "留學",
      "文化外交"
    ],
    "auditSummary": "文化教育交流圖層與敘述",
    "nextStep": "交換學生、文化貿易及調查方法"
  },
  {
    "id": "X53",
    "name": "國防與安全體系",
    "question": "社會如何建立整體安全安排及監察責任？",
    "candidates": "國防政策、支出、國際安全合作、文官監督",
    "group": "X",
    "groupName": "國家安全與社會韌性",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [],
    "keywords": [
      "國防",
      "軍事",
      "國家安全",
      "安全體系"
    ],
    "auditSummary": "公共安全與國防制度敘述",
    "nextStep": "公開制度責任、監督與預算；不列敏感操作細節"
  },
  {
    "id": "X54",
    "name": "公共安全",
    "question": "居民生活面對甚麼公共安全情況及服務？",
    "candidates": "犯罪統計、道路安全、消防與緊急救援服務",
    "group": "X",
    "groupName": "國家安全與社會韌性",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [],
    "keywords": [
      "公共安全",
      "治安",
      "警政",
      "犯罪"
    ],
    "auditSummary": "公共安全文字（不同地區條件）",
    "nextStep": "官方公共安全統計、報案定義及人口分母"
  },
  {
    "id": "X55",
    "name": "災害及公共危機管理",
    "question": "政府及社區如何預備、應對並從危機復原？",
    "candidates": "防災、預警、公共衛生應急、救援和基建抗災",
    "group": "X",
    "groupName": "國家安全與社會韌性",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [
      "natcat_protection_gap_pct",
      "nonlife_insurance_gdp_pct"
    ],
    "keywords": [
      "危機管理",
      "災害管理",
      "防災",
      "救災",
      "應變"
    ],
    "auditSummary": "歷史危機、災害韌性、保險示範",
    "nextStep": "防災制度、應變評估、恢復時間與原始來源"
  },
  {
    "id": "X56",
    "name": "關鍵資源與社會韌性",
    "question": "社會如何維持基本服務及資源供應？",
    "candidates": "糧食、能源、水、醫療物資、通訊及基礎設施保障",
    "group": "X",
    "groupName": "國家安全與社會韌性",
    "discipline": "cross",
    "moduleId": "D11",
    "relatedModuleIds": [],
    "phases": [
      3
    ],
    "phaseLabel": "Phase 3",
    "indicatorIds": [
      "food_self_sufficiency_pct",
      "energy_import_dep_pct"
    ],
    "keywords": [
      "關鍵資源",
      "糧食安全",
      "能源安全",
      "供應安全",
      "韌性"
    ],
    "auditSummary": "糧食能源、自給、關鍵資源圖",
    "nextStep": "供應集中度、醫療水電保障及實績"
  },
  {
    "id": "X57",
    "name": "國家與社會發展願景",
    "question": "社會希望達成甚麼長期目標？",
    "candidates": "發展願景、公共政策目標、優先項目及指標",
    "group": "Y",
    "groupName": "未來發展與社會轉型",
    "discipline": "cross",
    "moduleId": "D12",
    "relatedModuleIds": [],
    "phases": [
      4
    ],
    "phaseLabel": "Phase 4",
    "indicatorIds": [],
    "keywords": [
      "願景",
      "發展計劃",
      "政策目標",
      "2030",
      "長期規劃"
    ],
    "auditSummary": "D12 各地願景、政策目標型文字",
    "nextStep": "政策原文、生效／修訂時間、目標實績分離"
  },
  {
    "id": "X58",
    "name": "科技與工作轉型",
    "question": "科技改變工作後，制度、教育及社會如何調整？",
    "candidates": "AI、自動化、未來職業、技能、教育與工作制度",
    "group": "Y",
    "groupName": "未來發展與社會轉型",
    "discipline": "cross",
    "moduleId": "D12",
    "relatedModuleIds": [],
    "phases": [
      4
    ],
    "phaseLabel": "Phase 4",
    "indicatorIds": [
      "youth_neet_pct"
    ],
    "keywords": [
      "人工智能",
      "AI",
      "自動化",
      "工作轉型",
      "技能錯配"
    ],
    "auditSummary": "AI、技能錯配、科研／工作機制",
    "nextStep": "職業暴露、技能需求及多情境來源"
  },
  {
    "id": "X59",
    "name": "環境與人口轉型",
    "question": "人口與自然環境改變帶來哪些長期選擇？",
    "candidates": "氣候適應、能源轉型、老化、土地與資源限制",
    "group": "Y",
    "groupName": "未來發展與社會轉型",
    "discipline": "cross",
    "moduleId": "D12",
    "relatedModuleIds": [],
    "phases": [
      4
    ],
    "phaseLabel": "Phase 4",
    "indicatorIds": [
      "co2_prod_per_capita",
      "co2_cons_per_capita"
    ],
    "keywords": [
      "老化",
      "能源轉型",
      "人口轉型",
      "環境",
      "氣候"
    ],
    "auditSummary": "人口老化、能源／碳排、氣候情境",
    "nextStep": "官方人口與氣候情境、假設及不確定性"
  },
  {
    "id": "X60",
    "name": "未來情境與政策取捨",
    "question": "不同假設下，哪些發展道路有可能出現？",
    "candidates": "情境假設、政策選項、受影響群體、時間跨度、不確定性",
    "group": "Y",
    "groupName": "未來發展與社會轉型",
    "discipline": "cross",
    "moduleId": "D12",
    "relatedModuleIds": [],
    "phases": [
      4
    ],
    "phaseLabel": "Phase 4",
    "indicatorIds": [],
    "keywords": [
      "未來情境",
      "情境",
      "政策取捨",
      "政策選擇",
      "轉型"
    ],
    "auditSummary": "4 個定性實驗、25 個關聯圖",
    "nextStep": "不同經濟體與角色下的政策取捨、校驗規則"
  }
];

export { RESEARCH_ANGLE_CATALOG };

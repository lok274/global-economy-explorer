/* Teaching / candidate data ONLY. No published evidence or official statistics. */
import { ECONOMY_OVERVIEWS } from "./overview.js";

const seriesByEconomy = Object.fromEntries(ECONOMY_OVERVIEWS.map(ec=>[ec.id,ec.observations]));

const CARBON_RESOURCE_DATA = {
  "HKG": {
    "co2_prod_per_capita": seriesByEconomy["HKG"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["HKG"]["co2_cons_per_capita"],
    "consMissing": "全球多區域投入產出表 (MRIO) 消費端隱含碳核算通常滯後一至兩年發布。",
    "transferRole": "典型「淨碳輸入消費樞紐」：境內無重工業，生產端僅約 4.4 噸，但計入進口食物、消費品、建材與電子產品隱含碳後，消費端高達近 14 噸。",
    "cbamRisk": "直接出口歐盟重工業產品極少，受歐盟 CBAM 直接關稅衝擊微弱；但香港航運與金融業正面臨綠色航運燃料與 ESG 披露標準升級壓力。",
    "waterAndTransition": "逾七成半食水依賴廣東省東江跨境輸水（輔以海水沖廁與將軍澳海水化淡廠）；2050 淨零主要考驗舊樓節能與淘汰剩餘煤電機組後的電價承受力。"
  },
  "SGP": {
    "co2_prod_per_capita": seriesByEconomy["SGP"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["SGP"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後一至兩年。",
    "transferRole": "同時兼具「石化煉油／港口轉運中心」與「高消費進口城市」特徵，計入進口商品隱含碳後消費端碳排約為境內生產端的近兩倍。",
    "cbamRisk": "新加坡已率先開徵東南亞最高碳稅（2024 年升至每噸 25 新元，2030 年擬達 50–80 新元），並透過碳信用與高耗能企業轉型補貼對沖出口競爭力流失。",
    "waterAndTransition": "憑「四大水喉」（進口水、集水區、新生水 NEWater、海水淡化）化解淡水極度匱乏風險；受土地狹小限制太陽能，正推進東南亞跨國海底綠電輸入。"
  },
  "JPN": {
    "co2_prod_per_capita": seriesByEconomy["JPN"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["JPN"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "「淨碳輸入型先進製造國」：消費端人均約 9.5 噸高於生產端約 7.7–8.2 噸，但近年憑汽車與精密設備能效領先持續壓低境內排放。",
    "cbamRisk": "鋼鐵、汽車及化學品出口企業積極佈局氫能煉鋼與低碳認證；2026 年起全面啟動碳排放交易體系 (GX-ETS) 以應對歐盟碳邊境規則。",
    "waterAndTransition": "淡水資源相對充裕但極端暴雨與山地災害頻發；2011 年福島核災後重啟核電機組與離岸風電成為壓低進口 LNG 碳排的關鍵政治經濟難題。"
  },
  "USA": {
    "co2_prod_per_capita": seriesByEconomy["USA"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["USA"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "全球大型經濟體中人均生產與消費碳排均屬最高之列（頁岩氣取代煤電令生產端有所下降，但大屋、私家車與高進口消費令消費端仍逾 16 噸）。",
    "cbamRisk": "聯邦層面未設全國碳稅，改以《通脹削減法》(IRA) 巨額綠能稅務補貼推動轉型；未來能源政策轉向與美歐在 CBAM 認定上的貿易摩擦備受關注。",
    "waterAndTransition": "科羅拉多河流域與加州農業區面臨長期乾旱與地下水枯竭；阿巴拉契亞及懷俄明煤礦社區的「公正轉型」選票深刻左右聯邦氣候政策。"
  },
  "CHN": {
    "co2_prod_per_capita": seriesByEconomy["CHN"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["CHN"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "全球最大「淨碳輸出製造工廠」：約一成境內排放實為歐美日進口消費品隱含碳（生產端 ~8.4 噸 > 消費端 ~7.1 噸），同時正以全球最大規模裝機風電、太陽能與電動車。",
    "cbamRisk": "對歐盟出口鋼鐵、鋁及緊固件直接面對 CBAM 申報與碳價核定壓力，正加速把鋼鐵、水泥、電解鋁納入全國碳排放權交易市場以留在境內徵收碳價。",
    "waterAndTransition": "「南水北調」緩解華北缺水，但西北煤化工業仍具高耗水壓力；平衡「2030 碳達峰／2060 碳中和」與能源保供（煤電調峰）是轉型核心。"
  },
  "DEU": {
    "co2_prod_per_capita": seriesByEconomy["DEU"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["DEU"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "「淨碳輸入型工業出口國」：國內去工業化與再生能源擴張令 2023–2024 年生產端跌破 7 噸，但計入進口中間品後消費端仍高出約 1.2 噸。",
    "cbamRisk": "身為歐盟 CBAM 主要推動國之一，旨在防止本地鋼鐵與化工因高歐盟碳價而「碳洩漏」外移，但中下游機械商擔心進口原料漲價削弱出口優勢。",
    "waterAndTransition": "2022 年來茵河低水位曾阻斷內河貨運；退核同時加速退煤推高工業電價，促使政府設立「氣候與轉型基金」補貼電網與煤區再就業。"
  },
  "IND": {
    "co2_prod_per_capita": seriesByEconomy["IND"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["IND"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "人均碳排僅約全球平均一半，且屬「微幅淨碳輸出國」；但隨工業化與冷氣普及，全國總碳排與煤電需求仍處快速上升軌道。",
    "cbamRisk": "歐盟 CBAM 對印度高煤電依賴的鋼鐵與鋁材出口構成顯著關稅障礙，印度政府已提出抗議並考慮設立本土碳信用市場及反制措施。",
    "waterAndTransition": "全球最嚴峻的地下水超採與季風不穩定農業風險之一；東部產煤邦數百萬煤礦與鐵路依賴就業構成 2070 淨零承諾下最大社會轉型考驗。"
  },
  "BRA": {
    "co2_prod_per_capita": seriesByEconomy["BRA"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["BRA"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "能源化石燃料生產端人均僅 ~2.2 噸（受惠高比例水電與甘蔗乙醇生質燃料），惟「土地利用變化與亞馬遜毀林」未計入純化石燃料口徑卻是主要排放源。",
    "cbamRisk": "受惠水電為主的低碳電力結構，巴西綠鋼與低碳鋁反而可能在 CBAM 下取得相對競爭優勢；真正風險來自歐盟《零毀林法規》(EUDR) 對牛肉大豆出口的追溯要求。",
    "waterAndTransition": "擁有全球最豐富淡水總量，但嚴重乾旱正同時衝擊水力發電與農業收成；打擊非法砍伐亞馬遜雨林需兼顧邊陲社區替代生計。"
  },
  "EUU": {
    "co2_prod_per_capita": seriesByEconomy["EUU"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["EUU"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "「全球最顯著制度化減碳區＋淨碳輸入區」：過去三十年境內排放大幅下降，但計入亞洲進口消費品隱含碳後，消費端仍高出境內生產端約 25%。",
    "cbamRisk": "2026 年全面實施的歐盟 CBAM 旨在把 EU ETS 碳價延伸至進口鋼鐵、鋁、水泥、化肥與電力，正重塑全球貿易與發展中國家談判格局。",
    "waterAndTransition": "地中海沿岸面臨日益嚴重的夏季旱災與山火；歐盟設立「社會氣候基金」補貼東歐及低收入住戶的暖氣與電動車轉型成本。"
  },
  "IDN": {
    "co2_prod_per_capita": seriesByEconomy["IDN"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["IDN"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "人均化石排放雖低於 3 噸，但因近年大力發展「煤電配套鎳礦冶煉」（供應全球電動車電池）及泥炭地森林火災，排放增速偏快。",
    "cbamRisk": "高耗煤的鎳鐵出口與棕櫚油正面對歐盟碳邊境及零毀林規則雙重審視，迫使印尼與 G7 推進「公正能源轉型夥伴計劃 (JETP)」。",
    "waterAndTransition": "爪哇島地面沉降與海平面上升（雅加達淹水危機）成為遷都催化劑；國內大量年輕煤礦就業與低補貼電價令提前退煤資金談判艱難。"
  },
  "MEX": {
    "co2_prod_per_capita": seriesByEconomy["MEX"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["MEX"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "生產與消費端人均碳排接近（約 3.5–3.8 噸），高度融入北美製造供應鏈而能源仍以天然氣與石油為主。",
    "cbamRisk": "隨美國與歐洲車廠推進「近岸綠色供應鏈」，墨西哥北部製造園區是否能取得足夠清潔綠電成為決定外資落地的關鍵門檻。",
    "waterAndTransition": "墨西哥城與北部工業走廊（蒙特雷）近年面臨極端乾旱與「零水日」危機，工業用水與居民飲水爭奪日益白熱化。"
  },
  "SAU": {
    "co2_prod_per_capita": seriesByEconomy["SAU"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["SAU"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "全球人均生產與消費碳排最高國家之一（逾 17 噸）：源自石化煉油、高能耗海水淡化、夏季全年冷氣及能源補貼驅動的運輸耗能（尚未計入出口原油燃燒端排放）。",
    "cbamRisk": "出口石化與化肥面臨歐洲碳邊境審視；政府以「循環碳經濟」及投資低成本沙漠太陽能與藍／綠氫出口作為對沖策略。",
    "waterAndTransition": "幾乎無常年地表河流，高度依賴耗能龐大的海水淡化與不可再生深層地下水農業，水資源與能源轉型高度綁定。"
  },
  "ZAF": {
    "co2_prod_per_capita": seriesByEconomy["ZAF"]["co2_prod_per_capita"],
    "prodMissing": "",
    "co2_cons_per_capita": seriesByEconomy["ZAF"]["co2_cons_per_capita"],
    "consMissing": "MRIO 消費端隱含碳統計滯後發布。",
    "transferRole": "極為典型的「高煤電淨碳輸出國」：人均生產端約 7 噸遠高於消費端約 5.2 噸，因採礦、冶金與煤制油 (Sasol) 排放巨大卻多用於出口或少數工業。",
    "cbamRisk": "對歐盟出口鐵礦、鋁及汽車零件極易受 CBAM 懲罰性碳成本衝擊，正透過「公正能源轉型投資計劃」爭取國際低息融資。",
    "waterAndTransition": "普馬蘭加省產煤區集中數十萬依賴煤炭生計的家庭，如何在停止限電同時淘汰老舊煤電廠而不引發社區失業動盪，是南非最大政治經濟難題。"
  }
};

const DIGITAL_INFRA_DATA = {
  "HKG": {
    "financial_account_pct": seriesByEconomy["HKG"]["financial_account_pct"],
    "finMissing": "世界銀行 Global Findex 約每三年進行基準調查（保留 2021 與 2024 基準），非調查年份維持 null。",
    "egov_index": seriesByEconomy["HKG"]["egov_index"],
    "egovMissing": "聯合國 EGDI 主表僅對主權會員國評分，香港特別行政區未單獨列入排名（保留 null，實際數碼政務以「智方便」及電子報稅等本地指標衡量）。",
    "payRail": "轉數快 (FPS)＋八達通",
    "idSystem": "智方便 (iAM Smart)",
    "paymentNote": "2018 年推出「轉數快 FPS」打通銀行與電子錢包 7×24 即時免費轉帳，搭配滲透率極高的八達通及跨境支付二維碼，惟部分傳統街市小店與的士仍偏好現金。",
    "egovExecution": "電子報稅、差餉繳費及消費券數碼發放（經八達通及四家電子錢包）展現高執行力，「智方便」亦已串接逾三百項政府與公用服務。",
    "inclusionRisk": "高齡長者對智能手機與繁瑣電子驗證的抗拒，以及數碼詐騙／釣魚短訊升溫，成為推動全數碼政務時須保留實體櫃位備援的關鍵考量。"
  },
  "SGP": {
    "financial_account_pct": seriesByEconomy["SGP"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["SGP"]["egov_index"],
    "egovMissing": "聯合國電子政務調查每兩年（偶數年）發布一次，奇數年保留 null。",
    "payRail": "PayNow (即時跨行／跨境二維碼)",
    "idSystem": "Singpass＋MyInfo",
    "paymentNote": "PayNow 以手機號或身分證號即時轉帳並與泰國 PromptPay、馬來西亞 DuitNow 及印度 UPI 跨境互通，小販中心攤檔廣泛採用 SGQR 統一收款碼。",
    "egovExecution": "Singpass 與 MyInfo 實現「一次授權自動填表」，銀行開戶、報稅、組屋申請及 CDC 鄰里購物券數分鐘內全數無紙完成，EGDI 位居全球前三。",
    "inclusionRisk": "對數碼身分高度單一依賴意味著網絡安全與防詐騙攔截（如銀行鎖款「Money Lock」）成為國家級優先事項，政府亦在民眾俱樂部設實體數碼大使協助長者。"
  },
  "JPN": {
    "financial_account_pct": seriesByEconomy["JPN"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["JPN"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "Zengin 銀行網＋PayPay／Suica",
    "idSystem": "My Number 卡 (個人番號)",
    "paymentNote": "金融帳戶持有率近 99%，但民間現金使用習慣根深蒂固，近年才在點數回饋補貼與 PayPay／交通卡推動下把無現金支付比例推升至約四成。",
    "egovExecution": "2021 年成立「數碼廳」廢除上千項「蓋章 (Hanko)」與傳真行政要求，並將健康保險證整合入 My Number 卡，但疫情期間曾暴露中央地方系統割裂與發放補助緩慢。",
    "inclusionRisk": "地方市町村資料庫格式不統一及公眾對個人資料外洩的疑慮，令 My Number 卡推廣與醫院聯網進度屢受政治爭議。"
  },
  "USA": {
    "financial_account_pct": seriesByEconomy["USA"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["USA"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "FedNow (2023)＋Zelle／信用卡",
    "idSystem": "無統一聯邦數碼身分（Login.gov 局部試點）",
    "paymentNote": "擁有全球最強金融科技創新，但日常零售仍高度依賴高抽成 (1.5–3%) 的信用卡網絡與緩慢的 ACH 支票系統；聯儲局遲至 2023 年才推出 FedNow 即時支付。",
    "egovExecution": "出於聯邦分權與對中央集權私隱的忌憚，美國缺乏統一國民數碼身分證（以各州駕照與社安號替代），報稅多仰賴商業報稅軟件。",
    "inclusionRisk": "約 4–5% 低收入及非裔／拉丁裔家庭仍「無銀行帳戶 (Unbanked)」，被迫依賴高收費支票兌現店，同時缺乏全國統一數碼身分增加社福欺詐防範難度。"
  },
  "CHN": {
    "financial_account_pct": seriesByEconomy["CHN"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["CHN"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "網聯／銀聯＋支付寶・微信支付・數字人民幣",
    "idSystem": "居民身分證電子憑證＋政務一網通辦",
    "paymentNote": "行動掃碼支付普及度全球領先，幾乎消滅日常現金與信用卡手續費門檻；近年針對外籍訪客綁定國際信用卡與保留現金拒收罰則作出補強。",
    "egovExecution": "省級「一網通辦」（如浙里辦、粵省事）與「金稅四期」實現極高行政與稅務數碼化，EGDI 近年躍升顯著。",
    "inclusionRisk": "高度集成的超級應用與人臉識別引發數據私隱與演算法安全討論；不熟習智能手機的農村高齡長者在掛號與出行上需「適老化」專線協助。"
  },
  "DEU": {
    "financial_account_pct": seriesByEconomy["DEU"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["DEU"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "SEPA 即時轉帳 (2025 強制)＋Girocard",
    "idSystem": "eID 數碼身分證 (BundID)",
    "paymentNote": "銀行帳戶普及率逾 99%，但歷史上德國消費者高度偏好現金與本土借記卡 (Girocard) 並重視交易私隱；歐盟法規正強制所有銀行提供免費即時轉帳。",
    "egovExecution": "聯邦制分權加上嚴格資料保護文化 (GDPR) 令地方市政廳與外事局長期依賴紙本信件與預約櫃位，近年正透過「線上存取法」追趕無紙化。",
    "inclusionRisk": "嚴格私隱保護保障公民免受過度數據追蹤，但繁複的紙本官僚程序亦成為技術移民與中小企創業者最常抱怨的行政瓶頸。"
  },
  "IND": {
    "financial_account_pct": seriesByEconomy["IND"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["IND"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "UPI 統一支付介面 (零手續費即時)",
    "idSystem": "Aadhaar 生物特徵數碼身分 (India Stack)",
    "paymentNote": "公共數碼基建「彎道超車」典範：由央行支持的 UPI 每月處理逾百億筆零手續費即時轉帳，讓街頭菜販與小店直接脫離現金與信用卡費率。",
    "egovExecution": "結合 Aadhaar 身分＋Jan Dhan 銀行帳戶＋手機 (JAM 鐵三角)，政府得以把糧食與現金補貼直接打入貧戶帳戶，大幅削減傳統中間層貪腐漏損。",
    "inclusionRisk": "EGDI 整體得分仍受農村寬頻與識字率制約；生物特徵驗證失敗導致少數長者無法領糧，以及缺乏獨立數碼監管監督仍是重要爭議。"
  },
  "BRA": {
    "financial_account_pct": seriesByEconomy["BRA"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["BRA"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "Pix 央行即時支付系統 (免費 7×24)",
    "idSystem": "Gov.br 統一數碼政務帳＋CPF 稅號",
    "paymentNote": "巴西央行 2020 年底推出免費即時系統 Pix，短短三年內覆蓋逾 1.5 億成年人（遠超傳統信用卡），大幅壓低傳統銀行高昂轉帳費與非正規現金交易。",
    "egovExecution": "Gov.br 整合逾四千項聯邦公共服務，實現電子簽章、數碼駕照及扶貧津貼申請，數位政務在拉美居於領先位置。",
    "inclusionRisk": "銀行帳戶雖快速普及但家庭消費信貸利率仍極高，且數碼手機劫案伴隨即時轉帳詐騙成為城市治安與監管新課題。"
  },
  "EUU": {
    "financial_account_pct": seriesByEconomy["EUU"]["financial_account_pct"],
    "finMissing": "Global Findex 歐盟加權基準，非調查年份保留 null。",
    "egov_index": seriesByEconomy["EUU"]["egov_index"],
    "egovMissing": "聯合國 EGDI 歐盟成員國平均值僅偶數年彙編，奇數年保留 null。",
    "payRail": "SEPA Instant＋Wero (歐洲自主支付)",
    "idSystem": "eIDAS 2.0 歐盟數碼身分錢包",
    "paymentNote": "歐盟立法強制銀行提供與普通轉帳同價的 SEPA 即時歐元轉帳，並推進「數字歐元」研究以減少對美資信用卡組織的戰略依賴。",
    "egovExecution": "愛沙尼亞與北歐電子政務全球頂尖，而南歐與部分中東歐成員行政數碼化仍較滯後，eIDAS 2.0 旨在讓歐盟居民跨國通用數碼證件。",
    "inclusionRisk": "強調嚴格《通用數據保障條例》(GDPR) 與用戶數據自主權，在便利性與抑制大型平台／國家監控之間設下高門檻。"
  },
  "IDN": {
    "financial_account_pct": seriesByEconomy["IDN"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["IDN"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "QRIS 國家統一二維碼＋BI-FAST",
    "idSystem": "e-KTP 國民電子證＋IKD 數碼身分",
    "paymentNote": "金融帳戶持有率曾僅約五成，近年靠央行統一二維碼 QRIS（打通 GoPay、OVO 與銀行）及 BI-FAST 即時轉帳迅速把數千萬小攤販納入數碼支付。",
    "egovExecution": "推動「單一數據 (Satu Data)」與數碼稅務 Coretax 改革，逐步整合上千個互不相通的中央與地方政府網站。",
    "inclusionRisk": "群島地理導致東部離島寬頻覆蓋與成本遠遜爪哇島，且數碼網貸平台 (Pinjol) 過度放貸引發年輕人債務與詐騙風險。"
  },
  "MEX": {
    "financial_account_pct": seriesByEconomy["MEX"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["MEX"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "SPEI＋CoDi／DiMo 即時轉帳",
    "idSystem": "CURP 人口登記碼＋電子稅務簽章 e.firma",
    "paymentNote": "儘管墨西哥央行早於 2004 年建成 SPEI 即時轉帳並推出 CoDi 二維碼，受龐大非正規經濟與對稅務稽查的戒心影響，民間至今仍高度依賴現金。",
    "egovExecution": "電子發票 (CFDI) 與 e.firma 在企業稅務徵管非常成熟，但一般市民向地方市政辦理牌照與司法文書仍面對較多線下紙本關卡。",
    "inclusionRisk": "約四成半成年人仍無正規銀行帳戶，便利店現金代繳 (OXXO) 與金融科技錢包正成為填補傳統銀行網點不足的重要橋樑。"
  },
  "SAU": {
    "financial_account_pct": seriesByEconomy["SAU"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["SAU"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布（2024 年大幅躍升至全球前十），奇數年保留 null。",
    "payRail": "mada＋Sarie 即時轉帳／Apple Pay",
    "idSystem": "Absher＋Nafath 國家統一認證",
    "paymentNote": "無現金電子支付比例迅速突破七成，街頭小店普遍配備 POS 終端與 Sarie 即時轉帳，外勞薪資亦受強制電子發薪系統 (WPS) 監管以防拖欠。",
    "egovExecution": "透過 Absher 與 Nafath 統一國家認證，公民與合法外籍居民可於手機完成簽證續期、交通罰單、開立公司及電子公證，EGDI 躍居全球領先陣營。",
    "inclusionRisk": "高度集中化的數碼政務平台極大提升行政效率，同時對個人數碼足跡與簽證狀態連動形成極高國家治理穿透力。"
  },
  "ZAF": {
    "financial_account_pct": seriesByEconomy["ZAF"]["financial_account_pct"],
    "finMissing": "Global Findex 非調查年份保留 null。",
    "egov_index": seriesByEconomy["ZAF"]["egov_index"],
    "egovMissing": "聯合國 EGDI 僅偶數年發布，奇數年保留 null。",
    "payRail": "PayShap (2023 即時支付)＋EFT",
    "idSystem": "Smart ID Card（逐步取代舊綠皮身分證）",
    "paymentNote": "受益於社會補助金銀行卡發放，逾八成半成年人擁有帳戶，但基層往往在領薪日立即全數提現；2023 年推出低成本即時支付 PayShap 以替代現金。",
    "egovExecution": "南非稅務局 (SARS eFiling) 與私營銀行基建相當現代化，惟部分政府部門（如內政部簽證、市政賬單）仍受系統故障、停電與積壓困擾。",
    "inclusionRisk": "高昂流動數據資費與頻繁限電 (Load-shedding) 癱瘓基站備用電池，直接削弱偏遠鄉鎮居民穩定使用數碼政務與線上學習的能力。"
  }
};

const STRATEGIC_CHOKEPOINTS_DATA = {
  "HKG": {
    "food_self_sufficiency_pct": seriesByEconomy["HKG"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["HKG"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球頂級國際金融清算、跨境空運貨運（香港國際機場）與自由港轉口節點；零關稅與普通法仲裁吸引跨國貿易商。",
    "importVulnerability": "逾 90% 食物、近 100% 化石燃料及核電、逾七成半食水依賴外部輸入（內地供港鮮活食品／東江水＋全球冷鏈）。",
    "corridorShift": "高度依賴南海及台灣海峽航運安全與粵港澳大灣區陸路通關暢順；極端颱風或地區地緣摩擦對港口空運時效敏感。"
  },
  "SGP": {
    "food_self_sufficiency_pct": seriesByEconomy["SGP"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["SGP"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球關鍵半導體封測與晶圓廠節點（約佔全球成熟製程與設備組裝重要份額）、亞洲原油定價及貨櫃轉運中心。",
    "importVulnerability": "食物與天然氣高度依賴進口（「30·30」2030 年三成糧食自給目標進度具挑戰），且受鄰國電力／活禽出口禁令影響大。",
    "corridorShift": "坐落全球最繁忙海運咽喉「麻六甲海峽」出口，既是其轉口經濟命脈，亦使紅海危機或南海緊張引發港口擁堵與運費飆升。"
  },
  "JPN": {
    "food_self_sufficiency_pct": seriesByEconomy["JPN"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["JPN"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "掌握全球極高市佔率的半導體光阻劑、超高純度氟化氫、CMOS 影像感測器、碳纖維與精密工業機械人核心減速機。",
    "importVulnerability": "熱量糧食自給率僅約 38%（且高度依賴進口飼料與化肥），逾八成半一次能源依賴中東原油與澳洲／卡塔爾 LNG。",
    "corridorShift": "積極配合美歐「去風險」把台積電熊本廠引入九州並補貼 Rapidus 先進製程，同時高度依賴荷姆茲海峽與麻六甲海峽油氣運輸。"
  },
  "USA": {
    "food_self_sufficiency_pct": seriesByEconomy["USA"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["USA"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球唯一同時在「糧食熱量淨出口＋油氣淨出口＋頂尖晶片架構／EDA 軟件＋美元金融結算」四大維度俱備壓倒性自給與籌碼的大國。",
    "importVulnerability": "雖具整體資源自給，但在「稀土精煉、電池正負極材料、成熟製程晶片封裝與部分原料藥」仍高度依賴東亞及中國供應鏈。",
    "corridorShift": "透過《晶片與科學法》及《IRA》強制把電池與半導體產能拉回北美及「友岸」墨西哥／盟國，同時受巴拿馬運河乾旱影響東西岸海運。"
  },
  "CHN": {
    "food_self_sufficiency_pct": seriesByEconomy["CHN"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["CHN"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "主導全球逾七至九成的「稀土冶煉分離、鋰／鈷／石墨電池材料加工、太陽能多晶矽與無人機／造船」關鍵中游產能。",
    "importVulnerability": "口糧小麥稻米自給率逾九成半，但大豆（飼料蛋白）與逾七成原油消費高度依賴海運進口，且高階 EUV 光刻機與航空發動機仍受外部出口管制。",
    "corridorShift": "面對歐美關稅與晶片封鎖，一方面加速半導體國產替代與中俄陸路油氣管道，另一方面透過「出海」在墨西哥、東南亞與匈牙利設廠繞過關稅。"
  },
  "DEU": {
    "food_self_sufficiency_pct": seriesByEconomy["DEU"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["DEU"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "蔡司光學鏡片（全球極紫外光刻機唯一光學系統供應商）、精密數控機床、特種化工與豪華汽車精密傳動部件。",
    "importVulnerability": "2022 年俄烏戰爭瞬間切斷廉價俄國管道天然氣，暴露工業能源高度外依的結構脆弱性；同時電動車電池與稀土原料高度依賴中國市場與供應。",
    "corridorShift": "急建北海 LNG 接收站替代俄氣，並在歐盟《關鍵原材料法》下推動對華「去風險 (De-risking)」，惟德國車企深耕中國市場令政商取捨艱難。"
  },
  "IND": {
    "food_self_sufficiency_pct": seriesByEconomy["IND"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["IND"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球最大仿製藥／疫苗生產基地（「世界藥房」）及跨國企業軟件與研發外包核心；本土小麥稻米具備淨出口盈餘。",
    "importVulnerability": "逾 85% 原油、大量食用油、化肥原料及電子／太陽能／原料藥關鍵中間品 (API) 依賴進口，地緣油價上漲直接衝擊外匯與貿易逆差。",
    "corridorShift": "受惠全球製造「China+1」分散趨勢（手機組裝與半導體封測投資加速落地），同時在俄烏戰爭期間靈活大量採購折價俄油平衡能源賬單。"
  },
  "BRA": {
    "food_self_sufficiency_pct": seriesByEconomy["BRA"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["BRA"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球最大「糧食熱量淨出口國」（大豆、牛肉、禽肉、咖啡與蔗糖出口霸主），且深海鹽下層石油開採令其成為主要淨原油出口國。",
    "importVulnerability": "雖是超級農業大國，卻有逾八成鉀肥與大量氮肥依賴進口（曾受俄烏戰爭化肥斷鏈衝擊），且高階半導體與精密工業設備全靠進口。",
    "corridorShift": "憑藉豐富水力與農業資源在中美歐地緣競爭間保持高度外交自主，同時成為全球糧食與關鍵礦產（鈮、鐵礦、鋰）的多元供應基石。"
  },
  "EUU": {
    "food_self_sufficiency_pct": seriesByEconomy["EUU"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["EUU"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "荷蘭 ASML 極紫外光刻機 (EUV) 全球獨家壟斷、空中巴士民航機、頂尖製藥與最大單一綠色消費標準制定權（「布魯塞爾效應」）。",
    "importVulnerability": "農業糧食整體自給且具出口，但近六成能源與絕大多數電池鋰鎳／稀土／太陽能板組件依賴進口。",
    "corridorShift": "紅海航運受阻直接拉長歐亞貨櫃船繞道好望角的時間與成本；歐盟透過《歐洲晶片法》與對中國電動車反補貼稅重塑工業保護網。"
  },
  "IDN": {
    "food_self_sufficiency_pct": seriesByEconomy["IDN"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["IDN"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "控制全球逾半數「精煉鎳」供應（電動車三元電池核心金屬）、全球最大動力煤出口國與最大棕櫚油出口國。",
    "importVulnerability": "雖大量出口煤炭與原礦，但本身是「精煉成品油淨進口國」且聖嬰現象乾旱年份仍須進口大米與小麥平抑糧價。",
    "corridorShift": "透過禁止原鎳出口的「下游化 (Downstreaming)」政策強迫中韓歐美電池廠赴印尼設廠；因大量使用中資與煤電冶煉，正與美國洽談 IRA 補貼豁免資格。"
  },
  "MEX": {
    "food_self_sufficiency_pct": seriesByEconomy["MEX"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["MEX"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球最重要的北美汽車、航空零件、醫療器械與家電「近岸製造 (Nearshoring)」基地，已超越中國成為美國最大單一貨物進口來源國。",
    "importVulnerability": "雖產原油但國內煉油廠老化導致大量進口美國汽油，且發電高度依賴美國德州管道天然氣，並進口大量美國玉米飼料。",
    "corridorShift": "成為美中貿易戰最大「友岸外包」受惠者，但美墨加協定 (USMCA) 2026 年檢討對中資組裝與原產地規則的審查正急劇收緊。"
  },
  "SAU": {
    "food_self_sufficiency_pct": seriesByEconomy["SAU"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["SAU"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球最大原油出口國與關鍵剩餘產能調節者 (Swing Producer)，直接左右全球能源通脹與石化上游原料定價。",
    "importVulnerability": "沙漠氣候令近八成糧食熱量（特別是穀物與飼料）及製造業機械設備全賴進口；工業與民生水電高度依賴沿岸海水淡化廠。",
    "corridorShift": "同時面對波斯灣「荷姆茲海峽」與西部「紅海曼德海峽」兩大咽喉安全風險，積極建設東西跨國輸油管繞開海上封鎖並投資海外農地。"
  },
  "ZAF": {
    "food_self_sufficiency_pct": seriesByEconomy["ZAF"]["food_self_sufficiency_pct"],
    "foodMissing": "",
    "energy_import_dep_pct": seriesByEconomy["ZAF"]["energy_import_dep_pct"],
    "energyMissing": "",
    "leverageNode": "全球約七至八成「鉑族金屬 (PGMs，用於汽車催化劑與綠氫電解槽)」、鉻與錳礦核心產地，並掌握南大西洋—印度洋交匯的好望角航道。",
    "importVulnerability": "農業與煤炭具出口盈餘，但原油精煉能力退化令成品汽油高度依賴進口，且電力與貨運鐵路 (Transnet) 癱瘓嚴重拖累礦產實際出口量。",
    "corridorShift": "紅海危機迫使亞歐貨輪大量繞道南非好望角，短期提升開普敦／德班補給需求，但港口吊機與堆場效率瓶頸限制了其轉化為長期樞紐紅利。"
  }
};

const WORK_LIFE_SOLO_DATA = {
  "HKG": {
    "annual_work_hours": seriesByEconomy["HKG"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["HKG"]["solo_household_pct"],
    "soloMissing": "香港單人住戶佔比隨五年期人口普查／中期普查發布（2021 年為基準），非普查年份保留 null。",
    "statutoryLeave": "法定年假 7–14 日起（另加公眾／勞工假期逐步增至 17 日）",
    "leaveAndCulture": "雖有 17 天公眾假期且不少白領企業提供 14–20 天年假，但零售飲食與專業服務工時居高不下，暫無「標準工時」或「下班離線權」立法。",
    "commuteAndTimePoverty": "地鐵巴士網絡高效但新界跨區單程常達 45–60 分鐘，疊加高密度狹小居住空間，令「一人放空休息」多轉向咖啡店、健身室或周末北上／短途外遊。",
    "soloEconomy": "一人燒肉／火鍋、納米樓、迷你倉、24 小時自助健身房及「銀髮獨居雙老」社區支援需求迅速膨脹。"
  },
  "SGP": {
    "annual_work_hours": seriesByEconomy["SGP"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["SGP"]["solo_household_pct"],
    "soloMissing": "",
    "statutoryLeave": "《僱傭法》法定年假 7–14 日起（另加 11 日公假）",
    "leaveAndCulture": "在發達經濟體中年平均工時名列前茅，競爭激烈的跨國與本地職場令「加班」普遍；政府 2024 年底推行《勞資政彈性工作安排指引》鼓勵員工申請遙距或彈性工時。",
    "commuteAndTimePoverty": "全島通勤便捷，但雙職家庭在接送子女、補習與高效工作節奏下普遍依賴外傭或小販中心外賣節省煮食時間。",
    "soloEconomy": "35 歲以上單身公民可申請購買組屋 (BTO) 的資格近年放寬至全島地段，帶動單身一人置業與樂齡單身共居社區增長。"
  },
  "JPN": {
    "annual_work_hours": seriesByEconomy["JPN"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["JPN"]["solo_household_pct"],
    "soloMissing": "日本國勢調查每五年進行一次（2020 年單人住戶已達 38%，東京更高逾五成），非調查年份維持 null。",
    "statutoryLeave": "法定年假 10–20 日（2019 年起強制僱主確保員工每年最少放足 5 日）",
    "leaveAndCulture": "平均數被高比例兼職拉低，正社員加班過勞曾極嚴重；2019 年《働き方改革》設定月加班上限及強制放年假 5 日後，有薪假消化率已升至逾六成。",
    "commuteAndTimePoverty": "東京圈單程電車通勤常超 50 分鐘；但全國寬鬆土地建屋令年輕打工仔普遍負擔得起獨立單人公寓（1K / 1DK）。",
    "soloEconomy": "全球最成熟的「おひとりさま（一人樣）經濟」：單人拉麵隔間、一人唱 K、便利店單人份熟食、寵物經濟及「孤獨死」防範社區系統。"
  },
  "USA": {
    "annual_work_hours": seriesByEconomy["USA"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["USA"]["solo_household_pct"],
    "soloMissing": "",
    "statutoryLeave": "聯邦層面唯一「法定零天有薪年假」之發達國家（全憑僱主福利）",
    "leaveAndCulture": "沒有聯邦法定有薪年假、有薪病假或產假，高薪科技與金融業享有豐厚假期與遠距彈性，低薪服務業則往往不敢請假或身兼多職。",
    "commuteAndTimePoverty": "高度依賴私家車長途通勤（不少都會區來回逾 1 小時），疫情後混合辦公 (WFH) 明顯改善了部分白領的睡眠與家庭時間。",
    "soloEconomy": "近三成住戶為單人獨居；美國衛生局曾發出「孤獨流行病」公共衛生警示，同時寵物醫療消費與外送／串流娛樂需求極高。"
  },
  "CHN": {
    "annual_work_hours": seriesByEconomy["CHN"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["CHN"]["solo_household_pct"],
    "soloMissing": "第七次全國人口普查（2020 年）一人戶佔比約 25.4%，非普查年份維持 null。",
    "statutoryLeave": "《職工帶薪年休假條例》5–15 日（依累計工齡計算，另加 11 日法定節假日）",
    "leaveAndCulture": "「996」雖被最高法院明確定性違法，但製造業、互聯網與靈活就業實際周工時仍常達 48 小時以上；2025 年起法定節假日再增 2 天（含除夕與五一）。",
    "commuteAndTimePoverty": "超大城市「睡城」往返核心區地鐵通勤動輒 1 小時以上，下班後即時外賣與拼團網購成為省時日常。",
    "soloEconomy": "「單身經濟」與「悅己消費」蓬勃：迷你電飯煲、一人食自熱鍋、盲盒潮玩、寵物擬人化消費及養老社區迅速成長。"
  },
  "DEU": {
    "annual_work_hours": seriesByEconomy["DEU"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["DEU"]["solo_household_pct"],
    "soloMissing": "",
    "statutoryLeave": "聯邦《休假法》法定最少 20 日（五天制），集體協議普遍達 28–30 日有薪年假",
    "leaveAndCulture": "全球年平均工時最低的工業大國：幾乎所有全職員工享有約 6 週有薪年假，加上高兼職率及嚴格週日商店休市傳統 (Sonntagsruhe)，強烈保障「下班不回覆郵件」文化。",
    "commuteAndTimePoverty": "短工時換取大量家庭、運動社團 (Verein) 與戶外休閒時間；惟近年勞動缺口令政府與商界開始辯論「德國人是否工作時數過少」。",
    "soloEconomy": "逾四成住戶為單人獨居（柏林／慕尼黑更高達五成以上），帶動長期單人租屋權益保護與社區俱樂部文化。"
  },
  "IND": {
    "annual_work_hours": seriesByEconomy["IND"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["IND"]["solo_household_pct"],
    "soloMissing": "印度以多代大家庭同住為主（NFHS / 普查基準單人戶僅約 4–5%），非基準年份保留 null。",
    "statutoryLeave": "《工廠法》及各邦商店法約 12–18 日起（僅覆蓋正規部門，非正規散工無保障）",
    "leaveAndCulture": "正規 IT 白領與非正規零售散工工時皆長，近年科技企業領袖倡議「每週 70 小時」與年輕世代重視心理健康之間的文化衝突成為全國熱議。",
    "commuteAndTimePoverty": "孟買市郊鐵路與班加羅爾嚴重塞車吞噬每日 2–3 小時通勤時間，擠壓睡眠與女性安全外出空間。",
    "soloEconomy": "傳統三代同堂仍佔絕對主流，但一線科技城市青年外漂租屋 (PG 寄宿公寓) 與「10 分鐘極速雜貨配送」正急速普及。"
  },
  "BRA": {
    "annual_work_hours": seriesByEconomy["BRA"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["BRA"]["solo_household_pct"],
    "soloMissing": "",
    "statutoryLeave": "《合併勞動法》(CLT) 法定 30 天連續有薪年假＋三分之一額外休假獎金（正規部門）",
    "leaveAndCulture": "正規合約工享有優厚 30 天帶薪年假與「週工時 44 小時上限」改革討論（國會近年辯論廢除「6×1 做六休一」制）；但四成非正規散工完全無此保障。",
    "commuteAndTimePoverty": "聖保羅與里約邊陲社區基層工人單程巴士通勤常達 90 分鐘，嚴重壓縮睡眠與親子時間。",
    "soloEconomy": "單人住戶比例在過去十年倍增至約 17%（都會區更高），同時巴西擁有全球名列前茅的寵物數量與寵物護理產業。"
  },
  "EUU": {
    "annual_work_hours": seriesByEconomy["EUU"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["EUU"]["solo_household_pct"],
    "soloMissing": "",
    "statutoryLeave": "歐盟《工作時間指令》強制所有成員國最少 4 週（20 日）有薪年假",
    "leaveAndCulture": "整體週工時受法律嚴格封頂（含加班每週平均不超 48 小時），法國、西班牙、比利時等國進一步立法保障員工「下班離線權」，拒絕無償覆訊。",
    "commuteAndTimePoverty": "城市軌道與「15 分鐘生活圈」設計降低部分日常通勤消耗，重視夏季長假與咖啡館社交生活節奏。",
    "soloEconomy": "超過三分之一住戶為單人戶（北歐及德國逾四成），各國正推動「跨代共居」與社區圖書館／咖啡角應對高齡獨居孤獨感。"
  },
  "IDN": {
    "annual_work_hours": seriesByEconomy["IDN"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["IDN"]["solo_household_pct"],
    "soloMissing": "印尼人口普查（2020 年）單人住戶約 8%，多數家庭仍維持多代或核心家庭同住，非普查年份維持 null。",
    "statutoryLeave": "《人力法》規定連續工作滿 12 個月享有 12 日有薪年假（限正規合約）",
    "leaveAndCulture": "正規企業遵守週 40 小時制與宗教節日雙倍花紅 (THR)，但近六成非正規攤販與網約騎士為維持日收常每日工作 10–12 小時。",
    "commuteAndTimePoverty": "大雅加達區惡名昭彰的路面塞車迫使大量上班族騎電單車或凌晨出門，通勤消耗大量體力。",
    "soloEconomy": "整體仍高度依賴緊密的家族與鄰里社群互助 (Gotong Royong)，僅雅加達白領區開始出現單身公寓 (Kos) 與便利外賣生活圈。"
  },
  "MEX": {
    "annual_work_hours": seriesByEconomy["MEX"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["MEX"]["solo_household_pct"],
    "soloMissing": "INEGI 十年期人口普查（2020 年為基準，單人戶約 12%），非普查年份保留 null。",
    "statutoryLeave": "2023 年「體面假期改革」把首年法定年假由全球最低的 6 天倍增至 12 天",
    "leaveAndCulture": "長年高居 OECD 年平均工時榜首（逾 2,200 小時），近年雖將法定年假倍增至 12 天並立法規定「椅凳法」(保障零售店員有權坐下)，週 48 小時工時下調至 40 小時法案仍在拉鋸。",
    "commuteAndTimePoverty": "墨西哥城周邊長途小巴通勤加上低薪迫使許多勞動者兼職，家庭休閒時間被嚴重壓縮。",
    "soloEconomy": "以大家庭聚居為主，但墨西哥城核心區隨年輕專業人士晚婚及遠距外僑湧入，單人公寓需求快速上升。"
  },
  "SAU": {
    "annual_work_hours": seriesByEconomy["SAU"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["SAU"]["solo_household_pct"],
    "soloMissing": "沙地人口普查（2022 年）區分公民大家庭與單身外勞集體宿舍，一般私人單人戶比例低，非普查年份維持 null。",
    "statutoryLeave": "《勞動法》規定服務滿 1 年最少 21 天有薪年假（滿 5 年增至 30 天）",
    "leaveAndCulture": "公營部門與私營外勞工時差異極大：政府機構週 35–40 小時且節慶假期長，私營零售建築與外勞工時則普遍較長，近年正擴大推廣週五六雙休一致性。",
    "commuteAndTimePoverty": "極端沙漠高溫令日間戶外活動受限，購物商場、深夜咖啡廳與家庭聚會常延續至午夜後，形成獨特「夜間生活節奏」。",
    "soloEconomy": "本地公民仍高度維繫家族同住與頻繁家族聚會，單身獨居消費主要集中在利雅得年輕專業人士與外籍專才群體。"
  },
  "ZAF": {
    "annual_work_hours": seriesByEconomy["ZAF"]["annual_work_hours"],
    "hoursMissing": "",
    "solo_household_pct": seriesByEconomy["ZAF"]["solo_household_pct"],
    "soloMissing": "南非人口普查（2022 年）單人住戶約 24.5%（反映外地進城單身打工者），非普查年份維持 null。",
    "statutoryLeave": "《基本僱傭條件法》(BCEA) 規定每年最少 21 天連續曆日（約 15 個工作天）有薪年假",
    "leaveAndCulture": "正規在職者面對高失業環境下對保住職位的焦慮，加班普遍；而龐大失業青年則處於「強制閒暇與缺乏收入」的時間另一端。",
    "commuteAndTimePoverty": "歷史空間隔離導致許多黑人勞工每日往返市郊鄉鎮與城區耗時逾 2 小時，加上傍晚停電打亂煮食與家庭作息。",
    "soloEconomy": "約四分之一住戶為單人戶，其中大量是離鄉赴約翰內斯堡／開普敦礦業或服務業打工的單身勞動者，靠匯款維繫鄉間親屬。"
  }
};

const INSTITUTIONAL_TRUST_DATA = {
  "HKG": {
    "cpi_score": seriesByEconomy["HKG"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["HKG"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "普通法系 · ICAC 反貪 · HKIAC 國際仲裁",
    "antiCorruption": "廉政公署 (ICAC) 獨立向最高行政長官負責並保持「零容忍」日常防貪文化，公私營日常索賄極罕見；但公私合營審批與土地規劃透明度仍是公眾關注焦點。",
    "contractEnforcement": "普通法商業合約執行極高效率，香港國際仲裁中心 (HKIAC) 與高院商業法庭是亞太跨境金融及航運爭議首選；但中小企及一般市民面對高昂律師費與訴訟門檻。",
    "propertyAndPredictability": "《基本法》保障私有產權與資金自由進出，金融監管與聯繫匯率規則高度可預期；近年國安條例與地緣制裁合規要求令部分跨國機構增加內部法務審查成本。"
  },
  "SGP": {
    "cpi_score": seriesByEconomy["SGP"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["SGP"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "普通法系 · CPIB · SIAC 仲裁樞紐",
    "antiCorruption": "貪污調查局 (CPIB) 配備高薪養廉機制與極嚴厲刑罰，長期穩居全球前五名，跨國企業幾乎無需擔憂基層打點成本；不過國企／淡馬錫體系與執政黨高度整合帶來另類集中度討論。",
    "contractEnforcement": "新加坡國際仲裁中心 (SIAC) 與新加坡國際商業法庭 (SICC) 處理東南亞及印太合約糾紛極為迅速，電子訴訟及牌照「一站式」審批摩擦極低。",
    "propertyAndPredictability": "商業產權與知識產權保護屬亞洲標竿，監管政策延續性極強；但在政治言論、集會與媒體空間上的嚴格執法（如 POFMA）亦是法治指數中的結構性張力。"
  },
  "JPN": {
    "cpi_score": seriesByEconomy["JPN"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["JPN"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "大陸法系 · 官僚慣例 · 高合規門檻",
    "antiCorruption": "街頭警政與日常商業完全沒有索賄文化，但政商之間長期存在派閥政治資金回扣與退任高官「下凡 (Amakudari)」到行業協會／大企業的隱性利益紐帶。",
    "contractEnforcement": "民事司法獨立且可信，但商業文化極度重視「事先根回し（幕後共識）」與書面蓋章合規，外資新創在取得特定行業牌照及進行敵意併購時常遇非正式行規阻力。",
    "propertyAndPredictability": "工業設計與專利產權保護嚴密，政策轉向以慢速漸進為主，極少突然沒收或推翻既有合約；近年公司治理改革亦正逐步拆解交叉持股壁壘。"
  },
  "USA": {
    "cpi_score": seriesByEconomy["USA"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["USA"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "普通法系 · 合法遊說 · 高訴訟壁壘",
    "antiCorruption": "聯邦及州層級對直接行賄（含《反海外腐敗法》FCPA）執法極嚴，但最高法院裁決使政治行動委員會 (Super PACs) 合法政治獻金與華府遊說產業高度膨脹，形成「制度化合法遊說」。",
    "contractEnforcement": "知識產權與商業合約在聯邦／特拉華州衡平法院極受保障，但「證據開示 (Discovery)」程序與天價律師費令中小企一旦捲入集體訴訟或專利戰便承受沉重成本。",
    "propertyAndPredictability": "美元資產與私有產權受憲法強力保障，但近年隨政黨輪替在關稅、產業補貼與環保／反壟斷執法上出現較大幅度搖擺，且州級法規高度碎片化。"
  },
  "CHN": {
    "cpi_score": seriesByEconomy["CHN"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["CHN"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "社會主義成文法 · 紀委反腐 · 行政主導",
    "antiCorruption": "十餘年高壓「打虎拍蠅」大幅壓低基層窗口索賄與公款吃喝，但工程招投標、金融授信與地方土地審批仍存在「政商關係網」與執行層級選擇性問責現象。",
    "contractEnforcement": "一般商事糾紛透過智慧法院與電子立案已大幅提速，跨區知識產權專庭亦改善專利維權；惟當涉及地方國企、債務重組或政府拖欠工程款時，民企勝訴後的「執行難」仍存。",
    "propertyAndPredictability": "近年反壟斷、平台監管、教培「雙減」及數據出境新規顯示行政政策調整節奏極快，令外資與民企在評估長期法規可預測性時提高風險溢價。"
  },
  "DEU": {
    "cpi_score": seriesByEconomy["DEU"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["DEU"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "大陸法系 · 權力制衡 · 審批合規拖延",
    "antiCorruption": "聯邦與州法院高度獨立，公務員體系廉潔度高、沒有基層索賄；但近年部分國會議員口罩採購佣金醜聞及汽車／能源巨頭遊說亦暴露政治遊說透明度的補漏空間。",
    "contractEnforcement": "民事與行政司法極度可信，但並非「零摩擦」——環評、建築許可、紙本公文及歐盟／聯邦雙重合規審查動輒耗時數年（如風電與工廠擴建），拖慢資本落地速度。",
    "propertyAndPredictability": "產權、勞工共決制與合約穩定性全球頂尖，企業極少擔心政策朝令夕改；最大痛點在於過度官僚審批與數碼政務落後所帶來的時間成本。"
  },
  "IND": {
    "cpi_score": seriesByEconomy["IND"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["IND"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "普通法系 · 數碼減摩擦 · 司法積壓",
    "antiCorruption": "透過數碼身分 (Aadhaar) 與直接轉帳大幅削減底層福利及牌照經手人「抽水」空間，但在地方市政規劃、海關清關與警政基層仍存在非正式打點摩擦。",
    "contractEnforcement": "最高法院具憲政獨立性，但全國各級法院積壓案件逾 5,000 萬宗，商業合約訴訟動輒拖延 4–7 年，迫使跨國企業盡量將爭議導向新加坡或倫敦仲裁。",
    "propertyAndPredictability": "大型製造業外資可透過邦級單一窗口與生產掛鈎補貼 (PLI) 獲得高層協調保障，但追溯性稅務爭議、土地徵收與跨邦貨物流動法規差異仍考驗企業耐性。"
  },
  "BRA": {
    "cpi_score": seriesByEconomy["BRA"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["BRA"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "大陸法系 · 高訴訟負荷 · Custo Brasil",
    "antiCorruption": "獨立檢察體系與聯邦警察（如過去洗車行動）具強大偵查權，但地方採購、國企合約與國會預算撥款仍受結構性尋租與政治極化爭議困擾。",
    "contractEnforcement": "勞工法庭與稅務法庭極度繁複且偏向繁瑣舉證，形成著名的「巴西成本 (Custo Brasil)」，企業往往須供養龐大內部法務與稅務會計團隊應對連年訴訟。",
    "propertyAndPredictability": "私人產權在城市商業區受保護，但亞馬遜土地產權界定模糊，加上歷屆政府在稅改、利率與國營事業分紅政策上的擺盪，提高長期基建投資風險貼水。"
  },
  "EUU": {
    "cpi_score": seriesByEconomy["EUU"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["EUU"]["wjp_rule_of_law"],
    "wjpMissing": "WJP 法治指數按 27 個成員國分別抽樣（如丹麥 0.90、德國 0.83、匈牙利 0.50），不編製單一歐盟超國家總分。",
    "legalLabel": "超國家條約 ＋ 27 國法系分化",
    "antiCorruption": "歐盟內部呈顯著「北高南低／西高東低」分化：北歐與荷蘭 CPI 穩居 78–90 分，而匈牙利、保加利亞等國僅 41–45 分，歐盟透過歐洲檢察官辦公室 (EPPO) 及資金凍結機制施壓成員國。",
    "contractEnforcement": "歐盟法院 (CJEU) 確保單一市場商品與資本自由流動，但跨國企業面對的是 27 套不同民事訴訟節奏（德國嚴謹緩慢 vs 意大利民事積壓），以及全球最嚴格的 GDPR／AI 法案合規成本。",
    "propertyAndPredictability": "單一市場產權與投資保障極高，碳邊境調整機制 (CBAM) 等法規路線圖提前多年立法公布；不過成員國一票否決與布魯塞爾繁複授權程序亦拖慢產業決策。"
  },
  "IDN": {
    "cpi_score": seriesByEconomy["IDN"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["IDN"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "大陸法系 · 地方分權尋租 · 礦業國族化",
    "antiCorruption": "肅貪委員會 (KPK) 曾屢破大案，但近年職權受修法削弱；地方分權後，省縣層級的採礦許可、土地批文與海關通關仍常見「關係網路」與非正式規費。",
    "contractEnforcement": "本地商業法庭判例一致性較弱且執行緩慢，外資礦業與基建合約通常強制加入新加坡 SIAC 國際仲裁條款以對沖在地司法風險。",
    "propertyAndPredictability": "雅加達透過原鎳出口禁令與本地化加工要求展現強勢資源國族主義——雖成功吸引中韓電池資本落地，卻亦讓外資必須適應隨時調整的貿易與股權比例規則。"
  },
  "MEX": {
    "cpi_score": seriesByEconomy["MEX"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["MEX"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "大陸法系 · 司法改革震盪 · 治安摩擦",
    "antiCorruption": "CPI 跌至 26 分反映基層警政、地方市政審批及部分貨物運輸線面對的「雙重勒索」——既要應付官僚打點，部分地區亦須承受跨國販毒集團的保護費與安全成本。",
    "contractEnforcement": "雖有美墨加協定 (USMCA) 的投資者—國家爭端解決機制為北美製造業保底，但本土商業訴訟與勞動糾紛耗時且執行力不均。",
    "propertyAndPredictability": "2024 年憲法司法改革改為民選法官並取消部分獨立監管機構，引發外資對行政權力制衡弱化的高度觀望，令近岸外包熱潮同時伴隨法制折價。"
  },
  "SAU": {
    "cpi_score": seriesByEconomy["SAU"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["SAU"]["wjp_rule_of_law"],
    "wjpMissing": "World Justice Project 指數於 2019–2024 年間未將沙地阿拉伯納入常規公開評分樣本，故保留 null。",
    "legalLabel": "伊斯蘭法 ＋ 成文商事法典化 · 集權反腐",
    "antiCorruption": "監督與反腐委員會 (Nazaha) 近年高調整肅公部門採購回扣並將政府招標全面電子化，使 CPI 躍升至 59 分；但在高度集權體制下，決策透明度仍取決於王室與主權基金意志。",
    "contractEnforcement": "近年大幅推行《民事交易法》成文化並設立商業專庭及利雅德國際仲裁中心，降低以往因法條未明文而產生的裁量不確定性；外資須注意「區域總部規定 (RHQ)」等強制合規要求。",
    "propertyAndPredictability": "《2030 願景》專案對重點外資給予極高行政綠色通道，但政策指令、稅費或外勞配額（沙化率）調整迅速，對非核心中小企而言法規轉向適應成本較高。"
  },
  "ZAF": {
    "cpi_score": seriesByEconomy["ZAF"]["cpi_score"],
    "cpiMissing": null,
    "wjp_rule_of_law": seriesByEconomy["ZAF"]["wjp_rule_of_law"],
    "wjpMissing": null,
    "legalLabel": "羅馬—荷蘭法 ＋ 普通法 · 憲法法院獨立 · 國家俘獲後遺",
    "antiCorruption": "獨立司法與新聞自由曾揭露嚴重的「國家俘獲 (State Capture)」與國企採購貪腐（如 Eskom 電力與 Transnet 鐵路），目前雖啟動司法追訴，但地方市政貪腐與有組織犯罪仍高企。",
    "contractEnforcement": "約翰內斯堡商業高院與仲裁體系承襲成熟普通法傳統，金融與礦業合約在法庭層面獲得專業審理；惟治安警力不足與地方政府行政癱瘓削弱了裁決落地效率。",
    "propertyAndPredictability": "憲法法院對私人產權與憲政制衡的獨立性仍遠高於多數同級新興市場（WJP 0.57 高於墨、巴、印），是支撐南非債市與礦業長期資本的關鍵制度錨。"
  }
};

const INTERGEN_WEALTH_DATA = {
  "HKG": {
    "pension_replacement_pct": seriesByEconomy["HKG"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["HKG"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "MPF 累積制＋長生津 · 零遺產稅（2006 取消）",
    "pensionModel": "強積金 (MPF) 屬個人帳戶確定供款制，僱主僱員各供 5%（設上限），對中等收入者淨替代率僅約 35%，多數基層長者須靠設入息資產審查的「長者生活津貼」及生果金補底。",
    "inheritanceAndHousing": "2006 年取消遺產稅後，早期上車的戰後嬰兒潮一代把高估值私樓與物業股免稅傳承給下一代，「有無父母幫手俾首期」成為同代青年向上流動的最大分水嶺。",
    "longevityTension": "香港男女預期壽命全球最長（逾 85 歲），MPF 一筆過提取正面對「人還在、錢已花光」的長壽風險，政府年金與逆按揭滲透率仍待擴大。"
  },
  "SGP": {
    "pension_replacement_pct": seriesByEconomy["SGP"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["SGP"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "CPF 強制公積金＋CPF LIFE 年金 · 零遺產稅（2008 取消）",
    "pensionModel": "中央公積金 (CPF) 總供款率高達薪資 37%（隨年齡遞減），並透過 CPF LIFE 強制把退休戶口轉為終身年金；惟大量資金在青壯年先用於償還組屋 (HDB) 房貸，造成「有樓但現金退休金偏緊 (Asset-rich, Cash-poor)」。",
    "inheritanceAndHousing": "2008 年取消遺產稅以鞏固財富管理中心地位；父母協助子女購置 BTO 或轉售組屋很常見，但 HDB 設有 99 年屋契折舊與嚴格轉讓限制，抑制了無止境的世代炒樓。",
    "longevityTension": "政府持續把強迫延遲退休／重僱年齡推高至 63／68 歲並調高 55 歲以上 CPF 供款率，以對沖高速老齡化與單身／少子長者的醫療通脹。"
  },
  "JPN": {
    "pension_replacement_pct": seriesByEconomy["JPN"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["JPN"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "國民年金＋厚生年金 (PAYG) · 最高 55% 遺產稅",
    "pensionModel": "全民覆蓋率近 99%，但「宏觀經濟滑動機制」下實際淨替代率逐步下調至約 37%；正職「厚生年金」與非正式／兼職「國民年金」之間的退休收入差距極大，催生「老後 2,000 萬日圓缺口」焦慮。",
    "inheritanceAndHousing": "日本擁有發達國家中最嚴厲的累進遺產稅（最高 55%），迫使富裕長者透過生前教育／置業免稅贈與或資產重組轉移財富；同時大量遠郊「負動產（空屋）」反成子女繼承負擔。",
    "longevityTension": "在職高齡人口比例冠絕發達大國，逾半數 65–69 歲長者仍在工作；年輕世代普遍擔心在「人口倒金字塔」下自己領取時的替代率將進一步縮水。"
  },
  "USA": {
    "pension_replacement_pct": seriesByEconomy["USA"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["USA"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "Social Security ＋ 401(k) · 聯邦遺產免稅額極高",
    "pensionModel": "公共社會保障 (Social Security) 具累進再分配設計，中低薪者替代率較高；中高產則高度依賴僱主配對的 401(k) 股市帳戶，令退休保障與金融市場牛熊及勞動穩定度高度綁定。",
    "inheritanceAndHousing": "聯邦遺產稅免稅額高達逾 1,300 萬美元（且享有「稅基重估 Step-up in basis」），意味絕大多數富裕家庭的股市與房產增值幾乎免稅傳承，嬰兒潮一代約 80 萬億美元「大財富轉移」正拉大種族與階級鴻溝。",
    "longevityTension": "Social Security 信託基金預計於 2030 年代中期面臨儲備耗盡（除非加稅或延後領取年齡至 69 歲），但任何削減福利或加稅提案在兩黨政治中均屬高度敏感禁區。"
  },
  "CHN": {
    "pension_replacement_pct": seriesByEconomy["CHN"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["CHN"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "城鎮職工 vs 城鄉居民雙軌制 · 暫無遺產稅",
    "pensionModel": "城鎮職工養老金對正規國企／機關退休者替代率可觀，但廣大農民工與農村長者所領的「城鄉居民基礎養老金」每月僅百餘至數百元人民幣，體制內外退休金落差極為懸殊。",
    "inheritanceAndHousing": "目前未開徵遺產稅，改革開放後一二線城市早年購置多套房產的家庭透過「四個老人＋一對父母」合力托舉獨生子女買樓；但近年樓價回調令部分家庭「靠磚頭養老」預期受挫。",
    "longevityTension": "面對 1960 年代嬰兒潮集中退休與部分東北／中西部省份養老基金池赤字，2024 年正式啟動漸進式延遲法定退休年齡（男 63、女 55／58），並推動個人養老金稅優第三支柱。"
  },
  "DEU": {
    "pension_replacement_pct": seriesByEconomy["DEU"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["DEU"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "法定積分制現收現付 (PAYG) · 遺產稅設親屬免稅額",
    "pensionModel": "以強制性積分制現收現付 (GRV) 為絕對核心，覆蓋近全體長者並設「最低 48% 替代率」政治紅線；然而聯邦預算每年須撥出逾千億歐元一般稅收補貼養老金赤字。",
    "inheritanceAndHousing": "德國自有住房率僅約 47%（發達國家最低之一），普通中產較少靠房產繼承致富；不過家族中小企業 (Mittelstand) 與巨頭股權繼承享有大額稅務減免，令德國財富基尼係數在歐元區名列前茅。",
    "longevityTension": "戰後嬰兒潮 (Boomer) 在未來十年集中退休，政府一方面推進「世代資本」主權股票基金對沖 PAYG 壓力，一方面又因選票結構難以大幅延後 67 歲退休年齡或削減既有福利。"
  },
  "IND": {
    "pension_replacement_pct": seriesByEconomy["IND"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["IND"]["elderly_pension_coverage_pct"],
    "covMissing": "印度全國 65+ 養老金覆蓋率依賴定期社會保障與國家樣本調查匯總，2020 及 2022 非基準年保留 null。",
    "regimeBadge": "正規 EPFO/NPS 高替代率 vs 非正規極低覆蓋 · 無遺產稅",
    "pensionModel": "理論替代率逾 52% 僅適用於佔勞動力約 12–15% 的公務員與大型正規企業僱員 (EPFO / NPS)；其餘逾八成非正規勞動者與農村長者多半缺乏足夠養老金，主要靠子女奉養與繼續勞動。",
    "inheritanceAndHousing": "1985 年廢除遺產稅，城市地產、黃金珠寶與家族企業股權直接免稅傳承；在信貸市場未完全下沉的地區，宗族土地與家族生意網絡決定青年創業的初始資本。",
    "longevityTension": "目前仍享有人口紅利（撫養比低），但南方邦（喀拉拉、泰米爾納德）已率先出現老齡化，如何在高非正規就業下擴大「阿塔爾養老金 (APY)」覆蓋率是未來十年財政核心考題。"
  },
  "BRA": {
    "pension_replacement_pct": seriesByEconomy["BRA"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["BRA"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "高替代率 PAYG ＋ 農村非繳費養老金 · 州級遺產稅 4–8%",
    "pensionModel": "巴西把大量聯邦財政用於養老金（佔 GDP 逾 12%，甚至接近部分老齡化歐洲國家），加上普惠的農村非繳費養老金，成功大幅壓低老年貧窮並讓 65+ 覆蓋率達 88%。",
    "inheritanceAndHousing": "各州遺產及贈與稅 (ITCMD) 上限僅 8%（多數州僅 4%），遠低於 OECD 均值，高淨值家庭亦常以離岸或家族控股公司轉移金融與農牧資產。",
    "longevityTension": "2019 年養老金改革將法定最低退休年齡提高至男 65／女 62 歲並微調替代率，但隨人口結構快速老化，高額養老金支出正持續擠壓青年教育、基建與研發預算。"
  },
  "EUU": {
    "pension_replacement_pct": seriesByEconomy["EUU"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["EUU"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "27 國多元混合（PAYG 為主＋北歐荷蘭職業基金）",
    "pensionModel": "歐盟加權平均強制淨替代率逾 61%，是全球老年收入保障最慷慨區域之一；但內部結構分化劇烈——荷蘭／丹麥擁有龐大職業年金基金，而法國、意大利、西班牙高度依賴政府現收現付。",
    "inheritanceAndHousing": "遺產稅由 27 個成員國各自立法（法國最高達 45%、比利時／德國採階梯稅率，瑞典與奧地利則已廢除），跨國繼承偶爾引發稅務居民套利。",
    "longevityTension": "法國調高退休年齡至 64 歲曾引發全國大罷工，反映歐洲「工作與退休契約」的極高政治敏感度；如何在高福利與勞動力萎縮間維持財政可持續性是歐盟長期核心矛盾。"
  },
  "IDN": {
    "pension_replacement_pct": seriesByEconomy["IDN"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["IDN"]["elderly_pension_coverage_pct"],
    "covMissing": "印尼 BPJS 覆蓋率與老年社會保護統計按隔年勞動力／社會經濟調查 (Susenas) 更新，2020 及 2022 年保留 null。",
    "regimeBadge": "正規 BPJS 高名義替代 vs 整體覆蓋僅約兩成 · 無遺產稅",
    "pensionModel": "典型「制度與現實嚴重背離」案例：正規大企業僱員參與 BPJS Ketenagakerjaan 養老金的理論替代率逾 55%，但全國逾六成非正規勞動者未納入，實際領取養老金的長者僅約兩成。",
    "inheritanceAndHousing": "印尼沒有全國性遺產稅（僅轉讓土地房屋時繳納交易稅），城市精英與華商家族資產可完整代際傳承，普通家庭則仰賴「三代同堂」家庭內部照護。",
    "longevityTension": "社會保障網薄弱令中年打工族普遍承受「三明治世代」壓力——同時供養年邁父母與子女教育，難以累積個人金融資產。"
  },
  "MEX": {
    "pension_replacement_pct": seriesByEconomy["MEX"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["MEX"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "Afore 個人帳戶改革 ＋ 普惠老年現金津貼 · 無遺產稅",
    "pensionModel": "1997 年私有化為 Afore 個人帳戶後替代率一度跌破三成；2020 年後透過提高僱主供款比例及 2024 年新增「福利養老金補貼基金」，加上向所有 65+ 居民發放普惠現金津貼，把覆蓋率推升至九成。",
    "inheritanceAndHousing": "墨西哥沒有遺產稅，且非正規就業比例逾五成，大量基層家庭的財富累積形式為自建房產／宅基地而非銀行金融帳戶。",
    "longevityTension": "大幅擴張非繳費型普惠老年津貼雖迅速改善銀髮貧窮，卻令聯邦政府經常性開支剛性上升，壓縮未來應對財政赤字的空間。"
  },
  "SAU": {
    "pension_replacement_pct": seriesByEconomy["SAU"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["SAU"]["elderly_pension_coverage_pct"],
    "covMissing": "沙地 GOSI 養老金涵蓋本國公民，但佔總人口逾四成的外籍勞工多於合約結束離境（僅領遣散費），國際組織不編製統一全人口 65+ 覆蓋率，故保留 null。",
    "regimeBadge": "本國公民 GOSI 高保障（公民／外勞二元）· 無遺產稅",
    "pensionModel": "沙地公民透過 GOSI（私營／公營合併後）享有高達約六成的退休替代率與慷慨醫療福利，但龐大外籍勞工群體並不享有本地長期養老金，退休前多數須返國。",
    "inheritanceAndHousing": "沒有現代遺產稅（財富依伊斯蘭教法規定比例分配給法定繼承人），王室、部族與商界家族的土地與股權在本地世代延續，青年亦享有政府購屋補貼。",
    "longevityTension": "為配合《2030 願景》減輕財政對石油依賴，2024 年沙地正式把新進及年輕公民的法定退休年齡由 60 歲逐步上調至 65 歲並提高供款年限。"
  },
  "ZAF": {
    "pension_replacement_pct": seriesByEconomy["ZAF"]["pension_replacement_pct"],
    "repMissing": null,
    "elderly_pension_coverage_pct": seriesByEconomy["ZAF"]["elderly_pension_coverage_pct"],
    "covMissing": null,
    "regimeBadge": "職業基金 (GEPF/私營) ＋ 普惠老年津貼 · 20–25% 遺產稅",
    "pensionModel": "正式部門職業退休基金（如公務員 GEPF）資產規模佔 GDP 比重極高，同時政府向低收入 60+ 長者發放經資產審查的「老年津貼 (Older Persons Grant)」，覆蓋率逾八成且往往成為整個失業大家庭的現金支柱。",
    "inheritanceAndHousing": "南非徵收 20–25% 遺產稅（設 350 萬蘭特免稅額），但種族隔離時代遺留的土地與金融資產極端不均依然根深蒂固——頂層 10% 人口掌握全國約八成半財富。",
    "longevityTension": "2024 年推行「兩罐制 (Two-Pot)」退休金改革，允許危機中提取部分儲蓄同時鎖死三分之二至退休，試圖在眼前的極高失業困境與長期老年貧窮之間取得平衡。"
  }
};

export { CARBON_RESOURCE_DATA, DIGITAL_INFRA_DATA, STRATEGIC_CHOKEPOINTS_DATA, WORK_LIFE_SOLO_DATA, INSTITUTIONAL_TRUST_DATA, INTERGEN_WEALTH_DATA };


/* Teaching / candidate data ONLY. No published evidence or official statistics. */
import { ECONOMY_OVERVIEWS } from "./overview.js";

const seriesByEconomy = Object.fromEntries(ECONOMY_OVERVIEWS.map(ec=>[ec.id,ec.observations]));

const CLIMATE_RESILIENCE_DATA = {
  "HKG": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["HKG"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["HKG"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "超強颱風＋百年暴雨 · 斜坡／地下蓄洪基建",
    "physicalInfra": "山多平地少且面臨超強颱風與極端暴雨（如 2023 年世紀黑雨）；政府數十年投入斜坡加固、跑馬地地下蓄洪池與海堤標準提升，大幅壓低人命傷亡。",
    "insurancePool": "商業商廈與按揭住宅普遍投保火險及第三者責任，但舊樓水浸地下停車場、村屋及中小企停業損失往往未投保，「保護缺口」約一半仍靠業主與政府緊急基金承擔。",
    "distributionalImpact": "酷熱天氣警告日數破紀錄下，戶外地盤、清潔與外賣騎手承擔中暑與停工無薪風險，而高地勢豪宅與低窪舊區／海旁物業的維修及保險費率正逐步分化。"
  },
  "SGP": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["SGP"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["SGP"]["natcat_protection_gap_pct"],
    "gapMissing": "新加坡無地震與颱風直接登陸且面積極小，單年缺乏穩定公開的「重大天災未投保損失比例」統計序列，故保留 null。",
    "hazardBadge": "海平面上升＋濕球高溫 · 海岸保護基金",
    "physicalInfra": "面對低窪島國海平面上升威脅，已設立千億新元級「海岸與洪水防護基金」，推進填海高程標準提升、濱海堤壩與「海綿城市」水道降溫工程。",
    "insurancePool": "商業產險與區域再保中心（新加坡為亞太巨災債券／再保樞紐）運作極成熟；國內公共基礎設施損失主要透過國家財政與長遠基建基金預先撥備。",
    "distributionalImpact": "赤道常年高濕熱加上城市熱島效應令製冷用電剛性攀升，政府透過「清涼新加坡」立體綠化與強制戶外工作降溫指引保護建築及外勞群體。"
  },
  "JPN": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["JPN"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["JPN"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "地震海嘯＋線狀降水帶 · 官民共保地震險",
    "physicalInfra": "全球最嚴格建築抗震法規與「首都圈外郭放水路（地下神殿）」展現頂尖硬體防災；但近年「線狀降水帶」豪雨與 2024 能登半島地震顯示偏鄉老舊木屋與道路仍脆弱。",
    "insurancePool": "設有「日本地震再保險」官民共保體系（政府承擔特大巨災尾端賠付），把地震＋颱風水災保險覆蓋率拉至約 55–59%，惟人口減少區老屋退保率上升。",
    "distributionalImpact": "極端高溫中暑急救人數與夏季電費雙雙上升，偏鄉獨居長者因節省冷氣費或老屋無抗震加固而成為氣候災害中最脆弱群體。"
  },
  "USA": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["USA"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["USA"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "颶風＋山火＋龍捲風 · 商業保險退保潮",
    "physicalInfra": "物理疆域遼闊但老舊電網（德州寒潮、加州山火輸電線）與沿海防洪基建長年欠賬，僅靠聯邦《基建法》逐步補課。",
    "insurancePool": "全球最大產險市場，保護缺口約 36–40% 為主要大國最低；然而佛州颶風與加州山火令 State Farm 等商業巨頭大幅加價甚至停售新保單，逼使州政府「最後承保人 (FAIR Plan / Citizens)」負債膨脹。",
    "distributionalImpact": "沿海與山火區房屋保費暴漲甚至超越月供，正壓低當地物業估值並引發「無保險屋主 (Going Bare)」現象，而聯邦洪災保險 (NFIP) 亦背負數百億美元累積赤字。"
  },
  "CHN": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["CHN"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["CHN"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "極端暴雨洪水＋熱浪乾旱 · 財政救災兜底",
    "physicalInfra": "南水北調、長江三峽調蓄與「海綿城市」試點具備龐大工程動員力，但 2021 鄭州與 2023 京津冀特大暴雨暴露都市地下管網與蓄滯洪區補償衝突。",
    "insurancePool": "雖大力推廣財政補貼農業保險與省級巨災險試點（河北、四川等），整體天災保險保護缺口仍高達約 86–90%，絕大多數住宅與基建損失由中央／地方政府特別國債救災承擔。",
    "distributionalImpact": "長江流域夏季高溫乾旱曾引發水電銳減與限電（如四川），同時高溫津貼在平台外賣騎手與建築臨時工之間落實度參差。"
  },
  "DEU": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["DEU"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["DEU"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "內陸河谷暴洪＋萊茵河低水位 · 強制洪災險爭議",
    "physicalInfra": "2021 年阿爾河谷 (Ahrtal) 洪災造成逾 300 億歐元損失，敲響內陸山區預警與老舊排水基建警鐘；夏季乾旱亦多次令萊茵河水位過低阻礙工業駁船運輸。",
    "insurancePool": "一般火險覆蓋率極高，但「自然災害附加險 (Elementarschadenversicherung)」僅覆蓋約半數住宅（2021 年大水後缺口高達 71% 須由聯邦 300 億歐元重建基金兜底），現正辯論應否立法強制投保。",
    "distributionalImpact": "傳統北歐式無冷氣住宅與安老院面對夏季 38°C+ 熱浪衝擊時缺乏主動降溫設備，加劇高齡長者熱浪超額死亡風險。"
  },
  "IND": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["IND"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["IND"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "致命熱浪＋季風洪水 · 逾九成損失無保險",
    "physicalInfra": "沿海氣旋預警撤離系統大幅減少死亡率，但德里、孟買與班加羅爾等特大城市同時面臨夏季嚴重缺水與季風期排水癱瘓。",
    "insurancePool": "非壽險保費僅佔 GDP 約 1%，天災保護缺口逾九成；雖設有全國農作物保險計劃 (PMFBY) 與試驗性「極端高溫參數型微保險」，城市貧民窟與小商戶幾乎毫無保險保障。",
    "distributionalImpact": "印度逾八成勞動力在戶外或無冷氣環境工作，45–50°C 熱浪直接摧毀日薪農民、街頭小販與建築工人的工時及健康，並推高夏季蔬菜糧價。"
  },
  "BRA": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["BRA"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["BRA"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "南大河州世紀洪災＋亞馬遜乾旱 · 水電風險",
    "physicalInfra": "高度依賴水力發電（佔電力逾六成）令聖保羅與中西部在極端乾旱年份面臨電價暴漲；2024 年南大河州毀滅性洪災亦暴露老舊堤壩與山坡貧民社區選址脆弱。",
    "insurancePool": "農牧業巨頭普遍投保作物保險，但 2024 年南大河州洪災絕大多數民宅與中小企工廠未買水災險，整體保護缺口逾 83%，由聯邦緊急信貸與預算豁免兜底。",
    "distributionalImpact": "山坡貧民窟 (Favelas) 在暴雨山泥傾瀉中首當其衝，而乾旱推高咖啡、糖與大豆產量波動，同時衝擊小農生計與全球糧價。"
  },
  "EUU": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["EUU"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["EUU"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "地中海熱浪山火＋中歐洪災 · 跨國保險分化",
    "physicalInfra": "荷蘭三角洲工程與北歐排水標準屬世界頂級，但南歐（希臘、西班牙、意大利）夏季 42°C+ 山火乾旱及中東歐河谷洪水正超出舊基建設計極限。",
    "insurancePool": "歐盟整體保護缺口仍逾七成且成員國差異極大：法國設有強制附加費的「自然災害國家擔保基金 (CatNat)」保障極高，而意大利與東歐住宅投保率甚低，歐洲央行與 EIOPA 正研議歐盟層級巨災池。",
    "distributionalImpact": "南歐旅遊與農業區因熱浪和缺水面臨產季錯位，而高保險缺口國家的家庭災後往往須等待歐盟團結基金與本國赤字補貼。"
  },
  "IDN": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["IDN"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["IDN"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "環太平洋地震火山＋雅加達地陷 · 遷都避險",
    "physicalInfra": "雅加達因過度抽取地下水以每年數厘米速度下沉且頻遭海水倒灌，成為推動「巨型海堤」與斥資數百億美元遷都加里曼丹努桑塔拉 (IKN) 的核心物理動因。",
    "insurancePool": "產險佔 GDP 不足 0.7%，天災保護缺口逾九成；政府已建立公共資產巨災保險池 (Pooling Fund Bencana) 覆蓋學校醫院等公物，但民間住宅仍極少投保。",
    "distributionalImpact": "爪哇沿海漁村與非正規住區幾乎無法負擔海堤或異地安置成本，頻繁水浸直接打斷零工通勤並損耗微薄家庭積蓄。"
  },
  "MEX": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["MEX"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["MEX"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "五級颶風＋地震＋極端缺水 · 巨災債券先驅",
    "physicalInfra": "墨西哥城面臨嚴重地下水超採與限水危機，太平洋與加勒比海沿岸（如 2023 年五級颶風奧蒂斯重創阿卡普爾科）亦面臨電網與旅遊基建脆弱問題。",
    "insurancePool": "雖然民間住宅投保率低（保護缺口約 80%），墨西哥卻是全球新興市場發行「世界銀行參數型巨災債券 (Cat Bonds)」的金融先驅，一旦風速或震級達標即自動觸發賠付供政府救災。",
    "distributionalImpact": "北部近岸製造業工業園因缺水與夏季電網負荷上升而須自建蓄水與備用發電，增加製造業合規與營運隱性成本。"
  },
  "SAU": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["SAU"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["SAU"]["natcat_protection_gap_pct"],
    "gapMissing": "沙地阿拉伯少見大規模單年常規氣象／地震保險理賠統計，多數重大突發暴雨或極端高溫基建支出由國家財政直接吸收，國際再保機構不編製年度保護缺口百分比，故保留 null。",
    "hazardBadge": "極端酷熱 50°C＋沙漠突發山洪 · 高耗能空調海水淡化",
    "physicalInfra": "全國高度依賴高耗能海水淡化與夏季全天候空調生存；近年吉達等沿海城市面對罕見沙漠短時特大暴雨山洪，正急補城市雨水排放管網。",
    "insurancePool": "強制汽車第三者險與外勞醫療險支撐非壽險保費，大型能源及巨型基建項目透過國際再保分散風險，一般居民住宅防災則高度依賴國家財政直接兜底。",
    "distributionalImpact": "夏季 50°C 酷熱下實施法定中午戶外停工令，直接考驗建築地盤進度與低薪外籍藍領勞工的健康保障。"
  },
  "ZAF": {
    "nonlife_insurance_gdp_pct": seriesByEconomy["ZAF"]["nonlife_insurance_gdp_pct"],
    "nonlifeMissing": null,
    "natcat_protection_gap_pct": seriesByEconomy["ZAF"]["natcat_protection_gap_pct"],
    "gapMissing": null,
    "hazardBadge": "德班洪災＋「零水日」乾旱 · 基建失修放大災損",
    "physicalInfra": "開普敦曾瀕臨「零水日 (Day Zero)」斷水危機，2022 年夸祖魯—納塔爾省（德班港）洪災更因排水管網長年失修而冲毀貨櫃碼頭與公路，凸顯維護欠賬如何把天災放大為經濟危機。",
    "insurancePool": "擁有非洲最成熟的產險市場（佔 GDP 2.5%）與國有特別風險保險 SASRIA（主責暴動／罷工險），但貧困聚落 (Townships) 毫無洪災險覆蓋，整體天災保護缺口仍逾七成。",
    "distributionalImpact": "停電限水疊加極端暴雨，令正規企業被迫自購發電機與額外保安／產險，而無保險的貧困社區災後只能依賴微薄救災帳篷與臨時援助。"
  }
};

const HEALTH_SPAN_DATA = {
  "HKG": {
    "hale_years": seriesByEconomy["HKG"]["hale_years"],
    "haleMissing": "WHO 全球衛生觀察站 (GHO) 僅為聯合國會員國編製標準化 HALE 序列，香港未單獨列於 WHO 獨立會員國表，故保留 null；本地衛生署及學界推算香港長壽（逾 85 歲）背後仍有約 10–11 年帶病失能期。",
    "unhealthy_years_gap": seriesByEconomy["HKG"]["unhealthy_years_gap"],
    "gapMissing": "因香港缺乏 WHO 獨立會員國標準化 HALE 分母，帶病失能年數差值依規保留 null。",
    "healthBadge": "全球最長壽城市 · 公院輪候與高壓精神負荷",
    "healthVsLongevity": "男女預期壽命冠絕全球，但極高長壽同時意味晚年認知障礙、肌少症與多重慢病管理需求龐大，公營普通科與專科門診長年超負荷。",
    "metabolicAndUrban": "高密度步行交通與港式清淡湯水／少紅肉習慣維持較低心血管病發率，但工時極長、外食高鈉及缺乏運動正推高年輕白領代謝異常。",
    "mentalAndWork": "公立醫院精神科專科門診新症輪候動輒逾年，學生學業焦慮與職場過勞往往迫使中產轉向昂貴私營心理輔導或自行硬撐。"
  },
  "SGP": {
    "hale_years": seriesByEconomy["SGP"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["SGP"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "全球最高 HALE 之一 · 「健康 SG」預防轉型",
    "healthVsLongevity": "醫療開支僅佔 GDP 約 4.5–5% 卻取得全球頂尖 74.2 歲健康壽命；近年推動「健康 SG (Healthier SG)」把資源從醫院手術前移至家庭醫生慢性病篩查。",
    "metabolicAndUrban": "針對小販中心含糖飲料與高鈉醬料推行強制 Nutri-Grade 營養標籤與減糖令，並結合全島無障礙有蓋行人道對抗「銀髮糖尿病」。",
    "mentalAndWork": "高競爭教育與職場壓力下青年精神健康求助率上升，政府正擴大社區心理健康中心 (CREST) 與基層診所心理支援以減少病恥感。"
  },
  "JPN": {
    "hale_years": seriesByEconomy["JPN"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["JPN"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "全民定期體檢 · 逾十年高齡失能照護期",
    "healthVsLongevity": "健康壽命穩居世界前二，歸功於《特定健診（代謝症候群體檢）》強制篩查與極高可及性的全民醫保；但平均仍有約 10.5 年需依賴護理保險或家人照護。",
    "metabolicAndUrban": "成人肥胖率僅約 4–5%（OECD 最低），鐵道步行與傳統和食文化居功至偉，不過高鈉飲食令胃癌與高血壓仍屬主要慢性風險。",
    "mentalAndWork": "「過勞死 (Karoshi)」預防法例與企業壓力測試 (Stress Check) 已納入法規，但青年「蟄居族 (Hikikomori)」與老年孤獨抑鬱仍是深層社會痛點。"
  },
  "USA": {
    "hale_years": seriesByEconomy["USA"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["USA"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "醫療開支 17% GDP vs HALE 倒退 · 絕望死危機",
    "healthVsLongevity": "全球醫療人均開支最高卻出現發達國中罕見的 HALE 下滑（僅約 65.3 歲，帶病生存長達 12.6 年），反映「重昂貴末期治療、輕基層預防與貧富醫療斷層」。",
    "metabolicAndUrban": "汽車導向郊區設計與超加工食品補貼推高成人肥胖率逾四成，造成糖尿病與心血管早發；新興減肥藥 (GLP-1) 進一步推升醫保保費。",
    "mentalAndWork": "類鴉片／芬太尼藥物過量與「絕望死 (Deaths of Despair)」衝擊非大學學歷中年藍領，而精神科網絡內 (In-network) 醫生極度短缺令門診自付費高昂。"
  },
  "CHN": {
    "hale_years": seriesByEconomy["CHN"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["CHN"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "中風與慢病年輕化 · 城鄉健康壽命分化",
    "healthVsLongevity": "過去數十年因婦幼衛生與傳染病控制令壽命躍升，但高鹽飲食、高吸煙率及霧霾遺留令腦卒中（中風）與慢阻肺成為首要失能負擔。",
    "metabolicAndUrban": "都市外賣與含糖茶飲普及正快速推高兒童與青年超重率，同時基層社區慢病長期管理能力仍遠弱於三甲大醫院。",
    "mentalAndWork": "學業內捲與「35 歲職場門檻」焦慮帶動心理諮詢需求急增，但全國註冊精神科醫生密度偏低，多數輕中度抑鬱患者未獲規範就醫。"
  },
  "DEU": {
    "hale_years": seriesByEconomy["DEU"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["DEU"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "法定病假保障強 · 醫院資源充裕但預防偏弱",
    "healthVsLongevity": "德國人均病床與醫療開支在歐洲名列前茅，但因吸煙、飲酒與較弱的基層預防醫學，預期壽命與 HALE（約 70.8 歲）反落後於西班牙、意大利與北歐。",
    "metabolicAndUrban": "完善單車徑與法定年假支撐一定體能活動，但高肉類與啤酒飲食習慣令心血管與骨關節慢性病成為老齡主要開支。",
    "mentalAndWork": "德國擁有全球最慷慨的帶薪病假與心理治療納入法定醫保 (GKV) 制度，因「職業倦怠 (Burnout)」與抑鬱獲批帶薪休養天數連年創新高，直接推高企業缺勤成本。"
  },
  "IND": {
    "hale_years": seriesByEconomy["IND"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["IND"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "「世界糖尿病之都」 · 營養不良與慢病並存",
    "healthVsLongevity": "出現典型「未富先病」雙重負荷：農村仍存在兒童營養不良與空氣污染（PM2.5 減壽數年），城市中產則提前在 40 歲面臨早發性糖尿病與心臟病。",
    "metabolicAndUrban": "南亞人群遺傳易感性加上高碳水精製白米／油炸飲食，令印度成為全球糖尿病人口最多國家之一，長期胰島素與洗腎自付開支把大量家庭拖入貧窮。",
    "mentalAndWork": "心理健康資源極度稀缺（每十萬人精神科醫生不足 1 名），青年失業與考公／升學壓力引發社會高度關注，遠距心理熱線 (Tele-MANAS) 正試圖填補空白。"
  },
  "BRA": {
    "hale_years": seriesByEconomy["BRA"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["BRA"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "暴力創傷折損青年壽命 · SUS 免費慢病藥房",
    "healthVsLongevity": "HALE 僅約 65.4 歲，部分原因是年輕男性承受極高兇殺與交通事故早逝權重，拉低整體健康壽命平均數。",
    "metabolicAndUrban": "超加工含糖食品普及推高城市肥胖與高血壓，而公共衛生系統 (SUS) 透過「人民藥房 (Farmácia Popular)」向居民免費派發高血壓及糖尿病藥，大幅減緩貧困者併發症。",
    "mentalAndWork": "經歷長期經濟停滯與城市治安焦慮，巴西抗焦慮與抗抑鬱藥物處方量在拉美居首，職場倦怠已正式被納入職業工傷類別。"
  },
  "EUU": {
    "hale_years": seriesByEconomy["EUU"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["EUU"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "地中海飲食高 HALE vs 東歐心血管落差",
    "healthVsLongevity": "歐盟整體 HALE 達 71.2 歲，但內部呈顯著東西落差：西班牙、意大利與瑞典均逾 72–73 歲，而保加利亞、羅馬尼亞等國僅約 65–66 歲。",
    "metabolicAndUrban": "食品添加劑監管極嚴（禁部分反式脂肪與高果糖漿）加上緊湊步行歷史城區，令歐盟整體肥胖率顯著低於北美。",
    "mentalAndWork": "歐盟將職場心理健康與「離線權」列為職業安全議程，但高齡失智症照護人力荒正成為西歐各國公共財政最頭痛的長照缺口。"
  },
  "IDN": {
    "hale_years": seriesByEconomy["IDN"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["IDN"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "極高吸煙率＋含糖飲食 · 慢病滲透年輕層",
    "healthVsLongevity": "HALE 僅約 62.9 歲，成人男性吸煙率全球名列前茅加上油炸／含糖飲食，令心臟病、中風與腎衰竭成為 JKN 全民醫保最大開支黑洞。",
    "metabolicAndUrban": "雅加達等擁堵城市缺乏步行公園，電單車通勤加上極便宜的街頭含糖飲料推升中產糖尿病與慢性腎病洗腎需求。",
    "mentalAndWork": "精神健康預算佔公共衛生開支不足 2%，傳統社會對精神疾病仍存較強宗教或病恥感，近年透過 JKN 納入部分基層心理諮詢才逐步改善。"
  },
  "MEX": {
    "hale_years": seriesByEconomy["MEX"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["MEX"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "全球最高汽水消費之一 · 糖稅與黑色警示標籤",
    "healthVsLongevity": "疫情期間 HALE 一度暴跌近 3 歲，核心結構脆弱點在於全國極高的肥胖與 2 型糖尿病患病率，導致腎衰竭與截肢等高成本併發症早發。",
    "metabolicAndUrban": "針對全球最高人均含糖汽水消費，墨西哥率先開徵含糖飲料稅並在食品包裝印上醒目黑色八角形「高糖／高鈉／高熱量」警示標籤。",
    "mentalAndWork": "全球最長工時疊加部分地區治安創傷，令職場壓力立法 (NOM-035) 強制要求企業評估員工心理社會風險，但中小微企執行力度有限。"
  },
  "SAU": {
    "hale_years": seriesByEconomy["SAU"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["SAU"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "沙漠汽車文化 · 代謝病高企與「全民運動」",
    "healthVsLongevity": "醫療硬體設備頂尖且公民免費就醫，但 HALE 僅約 64.9 歲、帶病期逾 10.6 年，主因是極高糖尿病與肥胖率拉低健康壽命。",
    "metabolicAndUrban": "極端高溫令全年多數月份難以戶外步行，高度依賴私家車與室內冷氣生活；政府近年開徵 50% 含糖飲料稅、100% 能量飲品稅並在《2030 願景》興建步行綠化帶。",
    "mentalAndWork": "人口結構極為年輕，針對青年失業焦慮與職場轉型壓力，衛生部門正建立國家精神健康促進中心並擴大數碼心理問診。"
  },
  "ZAF": {
    "hale_years": seriesByEconomy["ZAF"]["hale_years"],
    "haleMissing": null,
    "unhealthy_years_gap": seriesByEconomy["ZAF"]["unhealthy_years_gap"],
    "gapMissing": null,
    "healthBadge": "傳染病與慢病雙重夾擊 · 公私醫療極度懸殊",
    "healthVsLongevity": "HALE 僅約 56.3 歲（13 經濟體最低），反映 HIV／結核病長期負擔與城市高血壓、糖尿病及暴力創傷的疊加衝擊。",
    "metabolicAndUrban": "率先在非洲開徵含糖飲料稅 (Health Promotion Levy)，但貧困社區缺乏新鮮健康食材與安全運動空間，令低收入群體慢病控制極難。",
    "mentalAndWork": "高失業率、停電與治安不安造成極普遍的創傷後壓力與抑鬱，而約八成精神科醫生集中於私營醫療，公院精神健康資源長期捉襟見肘。"
  }
};

const SCIENCE_CAPITAL_DATA = {
  "HKG": {
    "basic_research_share_pct": seriesByEconomy["HKG"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["HKG"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "高教基礎論文極強 · 產學轉化與專利盒",
    "basicScienceBase": "擁有五所全球百強研究型大學，大學研究支出佔全港 R&D 比重極高（約兩成屬基礎科學），在生物醫藥、AI 視覺與納米材料論文引用率名列前茅。",
    "patientCapitalBridge": "缺乏國防工業與本地大型製造基地，過往私人創投偏愛地產金融；近年透過港投公司 (HKIC) 與「產學研 1+ 計劃」補上中試與長期耐性資本。",
    "translationAndLeakage": "典型「論文強、本土量產弱」——初創常在過了種子輪後北上大灣區（深圳／東莞）或轉赴美歐落地生產及上市，香港正推「專利盒」稅務優惠留住 IP 註冊。"
  },
  "SGP": {
    "basic_research_share_pct": seriesByEconomy["SGP"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["SGP"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "A*STAR ＋ RIE2025 · 淡馬錫耐心資本樞紐",
    "basicScienceBase": "透過五年期「研究、創新與企業計劃 (RIE2025)」穩定撥款 250 億新元，由 A*STAR 研究院統籌半導體、量子計算與合成生物學基礎研究。",
    "patientCapitalBridge": "淡馬錫 (Temasek) 與新加坡國立研究基金會 (NRF) 扮演關鍵「耐心資本」角色，既投早期深科技，亦承接跨國藥企與晶圓廠在星設廠的長期基建配對。",
    "translationAndLeakage": "IP 淨收支轉正並持續擴大（佔 GDP +0.45%），反映跨國企業把亞太專利中心設於新加坡，同時嚴格知識產權法制亦吸引區域生物醫藥研發總部駐留。"
  },
  "JPN": {
    "basic_research_share_pct": seriesByEconomy["JPN"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["JPN"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "材料／精密設備專利順差 · 大學經費緊縮隱憂",
    "basicScienceBase": "曾誕生大批諾貝爾科學獎得主，但近二十年國立大學營運費交付金削減令青年學者「任期制短期合約」增加，基礎研究佔比滑落至約 12%（低於美歐）。",
    "patientCapitalBridge": "研發極度集中於大企業內部中央研究所（豐田、索尼、信越化學）而非獨立創投，近年政府以「10 兆日圓大學基金」與 Rapidus 半導體補貼重建國家耐心資本。",
    "translationAndLeakage": "憑半導體光阻劑、精密軸承與工業機器人核心材料，日本 IP 淨收支高達 GDP +0.65%（全球前列），但在軟件平台與生成式 AI 商業化明顯落後。"
  },
  "USA": {
    "basic_research_share_pct": seriesByEconomy["USA"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["USA"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "DARPA 國防採購 ＋ 矽谷 VC · 全球專利收租核心",
    "basicScienceBase": "聯邦政府透過 NIH（生醫）與 NSF（數理）資助全美大學前沿探索，奠定互聯網、mRNA 疫苗與 Transformer 架構等「0 到 1」技術底座。",
    "patientCapitalBridge": "「國防／太空採購 (DARPA / NASA) ＋ 矽谷高風險創投 (VC)」構成全球最強雙引擎：政府在技術極不確定時買單，私營資本在驗證後迅速接棒倍增。",
    "translationAndLeakage": "美國在晶片設計 (EDA)、雲端作業系統與創新藥的全球授權費長期淨流入；不過部分跨國科技巨頭將歐洲與亞太 IP 註冊於愛爾蘭等低稅區，令統計賬面低估實際控制權。"
  },
  "CHN": {
    "basic_research_share_pct": seriesByEconomy["CHN"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["CHN"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "舉國「新型體制」攻關 · 政府引導基金重塑中",
    "basicScienceBase": "研發總額龐大但 93% 集中於試驗開發與工程落地，基礎研究僅約 6.9%；面對關鍵設備與先進製程外部封鎖，近年正強制提高中央財政對基礎科學的撥款。",
    "patientCapitalBridge": "透過國家大基金（半導體）、地方國資「政府引導基金」及政策性銀行提供超大規模耐心資本，成功推動電動車、電池與太陽能實現「1→100」全球規模領先。",
    "translationAndLeakage": "IP 淨收支仍為負值（須向美歐日韓支付大量晶片與工業軟件授權費），但 5G／新能源專利輸出正逐年收窄逆差；地方引導基金亦面臨「過度同質化重複投資」考驗。"
  },
  "DEU": {
    "basic_research_share_pct": seriesByEconomy["DEU"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["DEU"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "馬克斯普朗克＋弗勞恩霍夫雙軌 · 深科技 VC 偏弱",
    "basicScienceBase": "擁有全球典範的雙軌科研架構：馬克斯普朗克學會 (MPG) 主攻純基礎科學，弗勞恩霍夫協會 (Fraunhofer) 專責把大學理論轉化為製造業原型。",
    "patientCapitalBridge": "工業「隱形冠軍 (Mittelstand)」與西門子／博世長期自資研發，但私人風險投資 (VC) 市場規模遠遜美國，令軟體與 AI 獨角獸常被迫赴美融資。",
    "translationAndLeakage": "機械、化工與醫藥專利維持穩健淨順差（佔 GDP +0.45%），但 2024 年後面對電動車與數位化轉型，德國正反思如何加快科研成果商業化速度。"
  },
  "IND": {
    "basic_research_share_pct": seriesByEconomy["IND"]["basic_research_share_pct"],
    "basicMissing": "印度科技部 (DST) 未按 OECD Frascati 標準每年公開拆分全國基礎研究佔 GERD 百分比，故保留 null。",
    "ip_net_receipts_gdp_pct": seriesByEconomy["IND"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "低成本太空 (ISRO) · 跨國研發外包中心 vs 低本土專利",
    "basicScienceBase": "全社會 R&D 佔 GDP 僅約 0.65%（遠低於中美德），且近六成來自中央政府與國防太空部門 (ISRO / DRDO)，私營製造業研發投入偏低。",
    "patientCapitalBridge": "班加羅爾與海得拉巴吸引逾千家跨國企業設立「全球能力中心 (GCC)」，為外資研發關鍵晶片與軟件，但本土風險資本主要流向消費電商而非高風險基礎硬科技。",
    "translationAndLeakage": "受跨國研發中心註冊歸屬影響，印度在國際收支上仍屬知識產權淨進口國（-0.28% GDP）；近年新設「國家研究基金會 (ANRF)」試圖撬動民企配對科研資本。"
  },
  "BRA": {
    "basic_research_share_pct": seriesByEconomy["BRA"]["basic_research_share_pct"],
    "basicMissing": "巴西科技部 (MCTI) 公開統計主要按公共／企業支出來源劃分，未逐年發布符合 Frascati 口徑的基礎研究佔比，故保留 null。",
    "ip_net_receipts_gdp_pct": seriesByEconomy["BRA"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "Embrapa 農科＋深海油氣 · 高息擠壓私人創投",
    "basicScienceBase": "公立大學（如聖保羅大學 USP）與巴西農業研究公司 (Embrapa) 支撐熱帶農業、生質燃料與深海採油等極具特色的應用基礎科學。",
    "patientCapitalBridge": "受長期超過 10–12% 的高基準利率影響，私人創投極難承擔十年回收期的硬科技投資，深科技融資高度依賴巴西國家開發銀行 (BNDES) 與 FINEP 低息信貸。",
    "translationAndLeakage": "除支線航空 (Embraer) 與農業育種外，製造業與資訊科技高度依賴外資專利授權，導致 IP 淨收支長期處於約 -0.26% GDP 逆差。"
  },
  "EUU": {
    "basic_research_share_pct": seriesByEconomy["EUU"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["EUU"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "Horizon Europe ＋ CERN · 「歐洲創新悖論」",
    "basicScienceBase": "歐盟透過「地平線歐洲 (Horizon Europe)」與歐洲研究理事會 (ERC) 維持逾 22% 基礎研究佔比，在粒子物理、量子理論與氣候科學論文產出全球領先。",
    "patientCapitalBridge": "面對「歐洲創新悖論」（基礎研究世界頂級、卻難孕育萬億美元級科技巨頭），歐盟成立歐洲創新理事會 (EIC) 並推動「資本市場聯盟」打通 27 國碎片化創投池。",
    "translationAndLeakage": "歐盟整體為 IP 淨順差區（荷蘭 ASML、德國工業、北歐通訊與藥企），但不少歐洲優秀 AI 與生科初創在 B/C 輪後仍選擇赴美國納斯達克融資或被收購。"
  },
  "IDN": {
    "basic_research_share_pct": seriesByEconomy["IDN"]["basic_research_share_pct"],
    "basicMissing": "印尼國家研究與創新署 (BRIN) 整合各部門預算後未發布連續 Frascati 基礎研究佔比年度序列，故保留 null。",
    "ip_net_receipts_gdp_pct": seriesByEconomy["IDN"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "資源下游加工導向 · R&D 佔 GDP 不足 0.3%",
    "basicScienceBase": "研發投入佔 GDP 僅約 0.25–0.3%（主要依賴國家研究與創新署 BRIN 及公立大學），基礎科學論文與核心專利儲備極為薄弱。",
    "patientCapitalBridge": "為突破「無技術卻有礦產」限制，雅加達選擇以原礦出口禁令倒逼中韓電池巨頭在當地建廠，以市場與資源換取外資技術與工程培訓。",
    "translationAndLeakage": "消費互聯網（如 GoTo）曾吸引大量東南亞創投，但深科技與電池正極材料核心專利仍掌握於外資合作方手中，IP 淨收支維持負值。"
  },
  "MEX": {
    "basic_research_share_pct": seriesByEconomy["MEX"]["basic_research_share_pct"],
    "basicMissing": "墨西哥國家人文科學與技術委員會 (CONAHCYT) 未每年編製基礎研究佔總 GERD 比重，故保留 null。",
    "ip_net_receipts_gdp_pct": seriesByEconomy["MEX"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "北美組裝近岸樞紐 · 本土研發與專利斷層",
    "basicScienceBase": "全社會 R&D 佔 GDP 僅約 0.3% 且近年公共科研經費受財政緊縮影響，大學科研主要集中於國立自治大學 (UNAM) 等少數公立院校。",
    "patientCapitalBridge": "外資在蒙特雷與北部工業走廊投資汽車、醫療器械與航太組裝廠，但幾乎把所有高價值研發設計留在美國密歇根、德州或歐洲總部。",
    "translationAndLeakage": "高度依賴美歐授權圖紙與生產設備，令墨西哥在「全球供應鏈升級」中仍處於低技術授權逆差狀態，面臨從組裝躍升至原創設計的瓶頸。"
  },
  "SAU": {
    "basic_research_share_pct": seriesByEconomy["SAU"]["basic_research_share_pct"],
    "basicMissing": "沙地研發與創新發展管理局 (RDIA) 正建立統一科技統計口徑，2019–2024 年未有連續 Frascati 基礎研究比例序列，故保留 null。",
    "ip_net_receipts_gdp_pct": seriesByEconomy["SAU"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "PIF 主權耐心資本 ＋ KAUST · 以銀彈買時間",
    "basicScienceBase": "透過阿卜杜拉國王科技大學 (KAUST) 與沙地阿美 (Aramco) 巨額捐贈基金，以全球頂薪直接從歐美亞挖角頂尖科學家建立海水淡化、AI 與能源實驗室。",
    "patientCapitalBridge": "坐擁近萬億美元級公共投資基金 (PIF)，是當今全球最龐大的主權「耐心資本」之一，直接向電動車、主權 AI 算力與氫能項目注資並要求本地設研發中心。",
    "translationAndLeakage": "短期內仍須向西方與亞洲企業採購大量晶片、軟件與工程專利（IP 淨收支約 -0.21% GDP），長遠成敗取決於能否把外籍教授的論文轉化為本土私營企業生態。"
  },
  "ZAF": {
    "basic_research_share_pct": seriesByEconomy["ZAF"]["basic_research_share_pct"],
    "basicMissing": null,
    "ip_net_receipts_gdp_pct": seriesByEconomy["ZAF"]["ip_net_receipts_gdp_pct"],
    "ipMissing": null,
    "capitalBadge": "SKA 射電天文與醫學強項 · 停電與人才外流",
    "basicScienceBase": "開普敦大學與金山大學擁有非洲頂尖的傳染病學、基因組學與射電天文（平方公里陣列 SKA 宿主）基礎研究實力，基礎研究佔 R&D 比重高達 23%。",
    "patientCapitalBridge": "全社會 R&D 僅佔 GDP 約 0.6%，停電限電與財政緊縮壓縮了工業開發投資，使高校科研較難在本地找到具備承接能力的製造業夥伴。",
    "translationAndLeakage": "知識產權淨逆差高達 GDP -0.45%（13 經濟體最深），反映消費軟件與工業技術高度依賴進口，且優秀工程師與科研博士持續外流至英美澳。"
  }
};

const SKILLS_MISMATCH_DATA = {
  "HKG": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["HKG"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["HKG"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "高學歷普及 · 建造／護理技工極度短缺",
    "credentialInflation": "專上及副學士擴招令青年大專學歷佔比逼近六成，文科／一般商科畢業生起薪實質增長停滯，「人手一張學士甚至碩士」成為基礎入場門檻。",
    "vocationalShortage": "社會長期重學術輕職專，即使建造業熟練紮鐵／電工、機電維修及安老護理員日薪可觀，青年仍甚少入行，須靠輸入外勞填補缺口。",
    "aiAndTransition": "生成式 AI 正壓縮初級會計、翻譯與文書實習崗位，而 VTC 職業訓練局正力推應用學位與航空／數碼技能認證重塑藍領地位。"
  },
  "SGP": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["SGP"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["SGP"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "SkillsFuture 終身學分 · ITE 理工分流",
    "credentialInflation": "青年大專學歷高達 67.5%（13 經濟體最高），政府近年主動把「技能優先於文憑」納入公務員與大企業招聘改革，淡化純名校學歷光環。",
    "vocationalShortage": "工藝教育學院 (ITE) 與理工學院 (Polytechnics) 緊密對接半導體晶圓廠、海事工程與生物醫藥製造，令青年 NEET 壓低至 3.8%；不過建築與基層服務仍高度依賴外勞。",
    "aiAndTransition": "透過 SkillsFuture 40 歲中年 4,000 新元培訓補助，系統性資助在職白領轉型 AI 數據、綠能審計與先進製造操作。"
  },
  "JPN": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["JPN"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["JPN"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "「新卒一括採用」賣方市場 · 數碼與基層人力雙缺",
    "credentialInflation": "受少子化影響，日本出現發達國中罕見的「大學畢業生賣方市場」（內定率逾 97%），NEET 僅約 4%；但終身僱用遺風令大企業仍偏愛看學校名氣而非具體專業技能。",
    "vocationalShortage": "貨車司機（2024 加班上限問題）、建築技工、便利店與長照護理嚴重短缺，逼使向來保守的日本大幅擴充「特定技能」外勞簽證。",
    "aiAndTransition": "IT 與雲端工程師長期短缺，企業習慣把數位系統外判給多重承建商，令內部數碼轉型與生成式 AI 落地速度受限。"
  },
  "USA": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["USA"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["USA"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "學貸回報分化 · 製造業回流缺電工焊工",
    "credentialInflation": "約半數青年具大專學歷，但數十萬億美元學貸負擔加上部分非 STEM 學位回報不及預期，令「是否值得讀四年制大學」成為美國核心政治辯論，多州已取消州政府職位學士門檻。",
    "vocationalShortage": "《晶片法》與電網升級在亞利桑那、俄亥俄掀起建廠潮，卻面臨資深電工、焊工、暖通技師與半導體設備技術員嚴重斷層，時薪甚至反超部分初級白領。",
    "aiAndTransition": "AI 編程工具正在減少矽谷初級碼農招聘需求，同時社區學院與工會聯合學徒制因遠低於大學的學費而重新吸引年輕人報讀。"
  },
  "CHN": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["CHN"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["CHN"]["youth_neet_pct"],
    "neetMissing": "中國國家統計局目前僅公布城鎮青年調查失業率，未按 ILO 標準發布全國 15–24 歲 NEET（無業無學無訓）比例，故保留 null。",
    "skillsBadge": "千萬級高校畢業生 · 考公內捲 vs 工廠招工難",
    "credentialInflation": "高校連年擴招使年畢業生突破 1,170 萬人，25–34 歲大專佔比躍升至逾五成；大批文科與普通本科生寧願全職考研「考公」或跑外賣，也不願進傳統車間。",
    "vocationalShortage": "製造業面臨結構性矛盾：辦公室文員極度過剩，而精密數控機床、機器人調試、焊工與遠洋船員等高級藍領卻長期高薪難求。",
    "aiAndTransition": "「黑燈工廠」自動化與平台經濟雖吸納靈活就業，但若職教普職分流未能提升工人待遇與社會保障，技能錯配仍將持續。"
  },
  "DEU": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["DEU"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["DEU"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "雙元制學徒 (Dual System) · 熟練技工高薪護城河",
    "credentialInflation": "故意不追求全民讀大學，25–34 歲高教率僅約 38.4%（遠低於港星日），避免盲目學歷通脹並把大量青年導向受工商會 (IHK) 認證的高薪雙元制學徒。",
    "vocationalShortage": "即使擁有頂級職教體系，隨嬰兒潮老師傅退休加上雙元制學徒報讀人數下降，德國仍短缺逾數十萬名熱泵安裝電工、幼教與軟件工程師。",
    "aiAndTransition": "2024 年德國放寬「機會卡 (Chancenkarte)」技術移民計分制，允許非歐盟技工與 IT 人員無須事先獲聘即可入境找工，以緩解技術斷層。"
  },
  "IND": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["IND"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["IND"]["youth_neet_pct"],
    "neetMissing": "印度全國 15–24 歲 NEET 統計依賴定期勞動力調查 (PLFS) 與 ILO 彙編基準年，2020 及 2022 年保留 null。",
    "skillsBadge": "IIT 頂尖工程師 vs 逾兩成青年 NEET 脫節",
    "credentialInflation": "印度理工學院 (IIT) 培養出全球頂尖科技領袖，但大量地方私立工程學院教學質量參差，畢業生因缺乏實戰編碼與溝通能力而面臨「有學位卻不可僱用」困境。",
    "vocationalShortage": "全國僅極少數青年接受過正規職業技能認證，大量農村青年湧入城市卻只能從事低生產力非正規零工；女性勞動參與率偏低更推高全國 NEET 至逾 23%。",
    "aiAndTransition": "傳統 IT 外包業正受生成式 AI 自動化寫碼衝擊，印度政府急需把「印度技能計劃 (Skill India)」對準半導體封測與本地製造業培訓。"
  },
  "BRA": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["BRA"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["BRA"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "SENAI 工業職教 · 高基礎教育輟學與 NEET",
    "credentialInflation": "中上階層享有免費頂尖公立大學，而低收入青年往往只能借貸就讀營利性私立遙距課程，導致學歷含金量兩極分化嚴重。",
    "vocationalShortage": "擁有拉美極具口碑的國家工業培訓局 (SENAI)，但高中階段基礎數理與閱讀能力 (PISA) 偏弱，令青年 NEET 長期高企約兩成。",
    "aiAndTransition": "農業科技與金融科技 (Pix/Nubank) 創造高薪數碼職位，卻難以吸納大量未完成中學數理訓練的都市邊緣青年。"
  },
  "EUU": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["EUU"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["EUU"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "歐洲資格框架互認 · 南歐青年失業 vs 北歐技工荒",
    "credentialInflation": "歐盟 25–34 歲高教率穩步升至近 44%，但內部呈鮮明對比：西班牙、希臘與意大利大批大學畢業生陷入長期臨時合約或外流德國／英國。",
    "vocationalShortage": "「歐洲學徒聯盟」與跨國學分互認 (EQF) 正試圖把德奧雙元制推廣至南歐，以解決全歐盟在綠色能源安裝、建築翻新與長照的百萬級技能缺口。",
    "aiAndTransition": "高勞動保護下企業招聘正規青年員工趨於審慎，反而推高實習轉正難度，歐盟正推動「青年保障 (Youth Guarantee)」提供四個月內培訓或職位對接。"
  },
  "IDN": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["IDN"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["IDN"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "職高 (SMK) 失業悖論 · 外資電池廠依賴外籍技師",
    "credentialInflation": "雖然高教佔比僅約 19%，但印尼職業高中 (SMK) 畢業生失業率反而高於普通高中——主因是學校設備陳舊、課程與現代工廠脫節。",
    "vocationalShortage": "蘇拉威西鎳冶煉與電池工業園急速擴張，本地卻嚴重缺乏高壓電氣、冶金化工工程師，初期不得不從中國大量引進技術骨幹。",
    "aiAndTransition": "政府透過「就業前卡 (Kartu Prakerja)」向數百萬青年發放數碼微課程補貼，試圖把非正規電單車騎手與失業青年轉化為數碼經濟勞動力。"
  },
  "MEX": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["MEX"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["MEX"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "北美製造工程走廊 vs 青年過早流入非正規",
    "credentialInflation": "蒙特雷理工學院 (Tec de Monterrey) 等培養優質工程師服務北美跨國車企，但全國僅約 27.8% 青年具專上學歷，貧富教育落差大。",
    "vocationalShortage": "近岸外包工廠湧入墨西哥北部，迅速搶空當地自動化維護、模具與供應鏈英語人才，而南方農業州青年仍大量處於非正規就業或 NEET 狀態。",
    "aiAndTransition": "若墨西哥欲從單純北美組裝基地升級至電動車與晶片封測研發，必須大幅提升 STEM 留存率與企業聯合學徒規模。"
  },
  "SAU": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["SAU"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["SAU"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "高教率急升（女性突出）· 「沙化」政策與藍領斷層",
    "credentialInflation": "受龐大公費留學與本土大學擴張推動，25–34 歲高教佔比已達 46.5%（且沙地女性大學生比例反超男性），過去青年偏好穩定高薪公務員「鐵飯碗」。",
    "vocationalShortage": "《2030 願景》推出「沙化率 (Nitaqat)」強制私企僱用本國公民，但建築、物流與基層技術藍領仍幾乎全由南亞及東南亞外勞承擔，本國青年較抗拒體力技職。",
    "aiAndTransition": "隨女性勞動參與率近年翻倍拉低 NEET 至 12.8%，沙地正透過數碼學院與旅遊服務培訓把青年導向非石油私營經濟。"
  },
  "ZAF": {
    "tertiary_attainment_25_34_pct": seriesByEconomy["ZAF"]["tertiary_attainment_25_34_pct"],
    "tertMissing": null,
    "youth_neet_pct": seriesByEconomy["ZAF"]["youth_neet_pct"],
    "neetMissing": null,
    "skillsBadge": "逾三成青年 NEET 危機 · 極度兩極化技能斷層",
    "credentialInflation": "僅約 16% 青年完成大專學歷，且大量貧困家庭青年在基礎讀寫算術尚未達標下輟學，令青年 NEET 高達 33.5%（13 經濟體最嚴峻）。",
    "vocationalShortage": "同時出現「數百萬失業青年」與「電網／鐵路／水務極度缺乏持牌工程師及電工」的荒謬並存，反映 TVET 技職學院長期管理不善與高技能人才外流。",
    "aiAndTransition": "在電力不穩與低增長下，正規企業愈發傾向資本密集自動化而非聘用低技能青年，形成結構性失業死結。"
  }
};

const GENDER_ECONOMY_DATA = {
  "HKG": {
    "female_lfp_pct": seriesByEconomy["HKG"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["HKG"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "外傭托育緩衝 · 港交所強制董事會多元化",
    "childcareAndParticipation": "逾 35 萬名外籍家庭傭工以相對可負擔的薪金承接大量育兒與煮食家務，使香港雙職母親能在公共託兒所極度稀缺下維持中高勞動參與。",
    "motherhoodPenalty": "超長工時與「隨時待命」職場文化仍懲罰無外傭支援的低收入母親；港交所自 2024 年底起全面禁止「全男班」上市公司董事會，推動高管性別代表度升至 37.5%。",
    "sheEconomyShift": "香港女性在專業會計、法律與醫療佔比甚高，配合遲婚與單身獨居比例上升，帶動中產女性置業、美妝醫美與獨立退休理財（「她經濟」）快速擴張。"
  },
  "SGP": {
    "female_lfp_pct": seriesByEconomy["SGP"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["SGP"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "61.6% 高女性就業 · 彈性工作安排指引",
    "childcareAndParticipation": "結合政府補貼社區託兒中心、外籍女傭與跨代同住組屋優惠，新加坡女性勞動參與率逾 61%，幾乎拉平婚育前後的離職斷層。",
    "motherhoodPenalty": "2024 年底正式實施《勞資政彈性工作安排原則要求》，賦予員工申請遠距或錯峰工時的法定程序，配合帶薪陪產假倍增至四週以減輕「母親單方育兒罰則」。",
    "sheEconomyShift": "高學歷與高就業率令新加坡女性擁有龐大個人 CPF 與金融投資決策權，但亦伴隨總和生育率跌破 1.0 的深層時間張力。"
  },
  "JPN": {
    "female_lfp_pct": seriesByEconomy["JPN"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["JPN"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "「M 型曲線」改善 vs 管理層僅 14.6% 天花板",
    "childcareAndParticipation": "過去十餘年大幅擴建保育所消滅「待機兒童」，令女性總勞動參與率升至近 55%；但已婚女性稅收配偶扣除門檻（「103 萬／130 萬日圓之壁」）仍誘使主婦刻意限制兼職工時。",
    "motherhoodPenalty": "典型「高就業、低晉升」：女性一旦因育兒離開「綜合職」軌道，復職後往往只能進入低薪非正規兼職，導致管理層佔比僅 14.6%（發達大國最低）。",
    "sheEconomyShift": "單身職業女性「おひとりさま（一人食／一人旅／一人置業）」文化極為成熟，同時成為抵銷男性傳統酒桌消費萎縮的核心零售動力。"
  },
  "USA": {
    "female_lfp_pct": seriesByEconomy["USA"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["USA"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "管理層逾四成 · 高昂私營托兒費與無聯邦帶薪產假",
    "childcareAndParticipation": "美國是 OECD 中唯一未立法強制聯邦帶薪產假的國家，且大城市私營幼兒園年費動輒兩萬美元以上，令大量低中薪母親在育兒期間被迫退出職場。",
    "motherhoodPenalty": "「疫情後遠距／混合辦公」意外成為美國母親福音，把 25–54 歲核心壯年女性就業率推至歷史新高；女性管理層佔比約 41%，但企業高管最高層仍有顯著薪酬差距。",
    "sheEconomyShift": "美國女性碩博比例已反超男性，在醫療、教育、科技消費與家庭財務決策中佔主導地位，「泰勒絲經濟 (Taylor Swift Effect)」更展現強大女性體驗消費號召力。"
  },
  "CHN": {
    "female_lfp_pct": seriesByEconomy["CHN"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["CHN"]["female_management_pct"],
    "mgmtMissing": "中國國家統計局並未按 ILO ISCO-08 國際標準逐年公開全國企業與機構管理職位女性佔比，故保留 null。",
    "genderBadge": "近六成高女性就業 · 隔代帶娃與「隱性生育歧視」",
    "childcareAndParticipation": "承襲「婦女能頂半邊天」歷史基礎，女性勞動參與率長期近六成；惟單位託兒所解體後，都市雙職家庭高度依賴雙方退休父母「隔代帶娃」。",
    "motherhoodPenalty": "近年延長法定產假至 158 天＋卻未由財政全額承擔，反而加劇私企在招聘中對未婚未育女性的隱性歧視（「二孩／三孩履歷審查」）。",
    "sheEconomyShift": "一二線城市高學歷女性掌握消費主導權，推動醫美、寵物、戶外運動與「悅己型消費」逆勢增長，成為內需疲弱下的結構亮點。"
  },
  "DEU": {
    "female_lfp_pct": seriesByEconomy["DEU"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["DEU"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "法定親職假 ＋ 「夫妻合併計稅」高兼職率",
    "childcareAndParticipation": "法定 14 個月父母津貼 (Elterngeld) 與 1 歲以上幼兒園法律入托權保障就業連續性，但前西德地區託兒所午後早放學與「夫妻三五級稅階」強烈誘使母親轉為兼職 (Teilzeit)。",
    "motherhoodPenalty": "德國女性在職比例高但近半數為兼職，令女性總終身收入與養老金積分明顯低於男性，管理層佔比亦停留在約 29.3%（低於美英北歐）。",
    "sheEconomyShift": "近年德國透過「上市巨企監事會 30% 女性配額」與改革稅階討論，試圖把數百萬「非自願兼職」熟練女性工時釋放回缺工嚴重的勞動市場。"
  },
  "IND": {
    "female_lfp_pct": seriesByEconomy["IND"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["IND"]["female_management_pct"],
    "mgmtMissing": "印度全國管理職位女性比例依賴定期勞動力調查 (PLFS) 基準年彙編，2020 及 2022 年保留 null。",
    "genderBadge": "32.8% 極低參與率 · 安全通勤與無酬家務束縛",
    "childcareAndParticipation": "女性受教育率大幅追平男性，但勞動參與率長期僅約三成（近期靠農村自僱回升至 32.8%）；城市缺乏安全公共交通與衛生設施，加上繁重無酬家務，把大量中產女性留在家庭內。",
    "motherhoodPenalty": "印度將帶薪產假延長至 26 週且全額由僱主負擔，短期內反令中小企對聘用年輕女性猶豫；高管層女性僅約 17.8%（多集中於銀行與 IT 外包高層）。",
    "sheEconomyShift": "數億農村女性通過「自助小組 (SHGs)」與 UPI 數碼微貸直接掌控家庭儲蓄，若印度能把女性就業率提升至全球均值，將釋放數萬億美元潛在 GDP。"
  },
  "BRA": {
    "female_lfp_pct": seriesByEconomy["BRA"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["BRA"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "近四成女性管理層 · 疫情家務衝擊與同工同酬法",
    "childcareAndParticipation": "女性受教育程度高於男性且管理層佔比達 39.2%，但在疫情停課期間大量低收入母親因須照料子女而失業，至今復原仍慢於男性。",
    "motherhoodPenalty": "2023 年巴西頒布聯邦《同工同酬透明度法案》，強制百人以上企業公布男女薪資差異報告；非正規家政女工仍佔貧困女性就業極大比重。",
    "sheEconomyShift": "單親媽媽領銜的低收入家庭普遍依賴 Bolsa Família 現金轉移（優先匯入母親帳戶），同時城市中產女性是美容、電商與健康服務主要消費群。"
  },
  "EUU": {
    "female_lfp_pct": seriesByEconomy["EUU"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["EUU"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "「董事會女性 40% 指令」 · 北歐託育 vs 南歐低就業",
    "childcareAndParticipation": "歐盟內部呈鮮明對比：瑞典／荷蘭女性就業極高（託育完善），而意大利／希臘女性勞動參與率僅約四成出頭，拉低歐盟整體均值至 53.1%。",
    "motherhoodPenalty": "歐盟於 2026 年全面落實《歐盟董事會性別平衡指令》（非執行董事至少 40% 女性）及《薪酬透明度指令》，強行以超國家法規打破玻璃天花板。",
    "sheEconomyShift": "高齡化歐洲加上女性壽命較長，令「高齡獨居女性」成為歐盟長照與退休理財市場最關鍵的客戶群。"
  },
  "IDN": {
    "female_lfp_pct": seriesByEconomy["IDN"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["IDN"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "微型商戶主力 · 2024 產假延長至 6 個月",
    "childcareAndParticipation": "女性勞動參與率約 54.2%（遠高於印度），其中極大比例是經營街頭食檔 (Warung)、網店與家庭作坊的微型創業者，靠大家庭互助兼顧育兒。",
    "motherhoodPenalty": "2024 年新通過《母嬰福利法》允許將帶薪產假由 3 個月延長至最多 6 個月，旨在提升城市白領母親留職率，但也引發中小微企對人工成本的討論。",
    "sheEconomyShift": "印尼清真美妝、時尚電商 (TikTok Shop / Shopee) 與數碼微商主要由年輕女性撐起，構成東南亞最活躍的女性數位創業生態之一。"
  },
  "MEX": {
    "female_lfp_pct": seriesByEconomy["MEX"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["MEX"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "46.5% 參與率 · 公共託兒縮減與無酬照顧鴻溝",
    "childcareAndParticipation": "女性勞動參與率僅約 46.5%（OECD 最低之一），主要受限於公共幼兒園補貼縮減及傳統家庭性別分工——女性每日無酬家務工時逾男性的兩倍半。",
    "motherhoodPenalty": "即使 2024 年選出首位女總統且高層管理職女性達 38.8%，基層母親一旦生育便常被迫轉入低薪無社保的非正規街頭零售。",
    "sheEconomyShift": "隨北美近岸製造業擴張與女性受教育年數上升，如何透過恢復國家照顧系統 (Sistema Nacional de Cuidados) 釋放千萬女性勞動力成為核心政策焦點。"
  },
  "SAU": {
    "female_lfp_pct": seriesByEconomy["SAU"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["SAU"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "五年暴升逾 12 個百分點 · 解禁駕車與《2030 願景》",
    "childcareAndParticipation": "自 2018 年解除女性駕車禁令、廢除職場性別隔離與監護人工作許可後，沙地女性勞動參與率從約 22% 狂飆至 35.5%，提前五年突破《2030 願景》原定三成目標。",
    "motherhoodPenalty": "政府推出 Qurrah 託兒補貼與 Wusool 女性通勤交通補貼，專門替中低薪沙地母親掃清外出工作的物理與金錢障礙。",
    "sheEconomyShift": "沙地女性正快速進軍銀行、旅遊、零售與科技業，成為沙地減少依賴外籍勞工並創造本土家庭雙薪消費力（「她經濟」）的最大增量引擎。"
  },
  "ZAF": {
    "female_lfp_pct": seriesByEconomy["ZAF"]["female_lfp_pct"],
    "lfpMissing": null,
    "female_management_pct": seriesByEconomy["ZAF"]["female_management_pct"],
    "mgmtMissing": null,
    "genderBadge": "黑人經濟賦權 (BEE) 晉升 · 治安與單親家庭重擔",
    "childcareAndParticipation": "大量家庭由女性單親支撐（兒童補助 Child Support Grant 多由母親領取），女性參與率約五成，但青年女性失業率仍高達四成以上。",
    "motherhoodPenalty": "受惠《就業公平法》與性別配額監督，正規企業管理層女性佔 34.6%；但基層女性通勤面對高暴力治安風險，限制了夜間與遠郊輪班機會。",
    "sheEconomyShift": "非正式社區互助儲蓄會 (Stokvels) 逾半數由女性主導，是底層家庭應對停電、失業與子女開學費用的關鍵民間金融安全網。"
  }
};

const URBAN_MOBILITY_DATA = {
  "HKG": {
    "vehicles_per_1000": seriesByEconomy["HKG"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["HKG"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "九成公共交通分擔率 · 「鐵路加物業 (R+P)」典範",
    "transitVsCarMode": "全球極少數無須政府經常性營運補貼仍能盈利的地鐵系統：港鐵以「鐵路加物業 (Rail + Property)」擷取沿線地價增值反哺基建，配合雙層巴士與小巴實現近九成公交出行率與極致的「垂直 15 分鐘生活圈」。",
    "congestionAndWallet": "高額首次登記稅、全亞洲最貴車位月租及 2023 年底實施的過海隧道「分時段收費」，把四輪車保有量死鎖在每千人約 108 輛；普通市民搭車開支佔收入比重極低，並獲公共交通費用補貼計劃封頂。",
    "evAndGridBottle": "受「一換一」寬減首次登記稅與高油價推動，新登記私家車 EV 佔比飆破六成半（全球最高城市之一）；最大痛點在於舊式私人屋苑業主立案法團審批慢與變壓器容量限制，令家用充電樁安裝滯後。"
  },
  "SGP": {
    "vehicles_per_1000": seriesByEconomy["SGP"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["SGP"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "擁車證 (COE) 零增長配額 · ERP 2.0 衛星收費",
    "transitVsCarMode": "政府以「45 分鐘城市、20 分鐘市鎮」為規劃硬指標，持續擴建 MRT 地鐵網與有蓋連廊，力爭把高峰期公交分擔率推升至 75% 以上，確保絕大多數組屋居民步行數分鐘即達車站與熟食中心。",
    "congestionAndWallet": "全球最嚴厲的總量管制：私家車零增長配額令一張十年期「擁車證 (COE)」拍賣價動輒突破 10 萬新元（比車價本身更貴），配合 ERP 電子道路收費徹底杜絕曼谷／雅加達式死塞，把私家車變成高收入階層奢侈品。",
    "evAndGridBottle": "隨著電動車早期採用獎勵 (EEAI) 與全島 HDB 停車場快充樁鋪開，2024 年新車 EV 佔比跳升至逾三成（比亞迪等品牌急升），並定下 2030 年停售純燃油新車目標。"
  },
  "JPN": {
    "vehicles_per_1000": seriesByEconomy["JPN"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["JPN"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "三大都市圈極致鐵道 vs 地方 K-Car 汽車剛需 · 混能主導",
    "transitVsCarMode": "呈現強烈「城鄉雙軌」：東京、大阪、名古屋靠私鐵與 JR 高密度準點軌道支撐無車生活（企業普遍報銷員工通勤月票）；但地方縣市鐵路巴士因少子化虧損停駛，每千人逾 630 輛車中大量是維持高齡長者買菜就醫的輕型車 (K-Car)。",
    "congestionAndWallet": "日本實施嚴格「車庫證明法」（買車前必須證明擁有固定泊車位），成功消滅街頭違泊並抑制大都市買車衝動；然而地方高齡駕駛誤踩油門事故頻發與「買物難民」成為高齡化交通難題。",
    "evAndGridBottle": "新車 EV（BEV+PHEV）佔比僅約 3.5%，遠低於中美歐——主因是豐田等本土車企押注無須充電樁的傳統油電混能 (HEV，佔新車逾五成) 與氫能，加上公寓大廈安裝充電樁共識門檻極高。"
  },
  "USA": {
    "vehicles_per_1000": seriesByEconomy["USA"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["USA"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "848 輛／千人汽車霸權 · 無車即難就業的郊區規劃",
    "transitVsCarMode": "除紐約、芝加哥、波士頓等少數老城外，戰後單一用途分區規劃 (Single-use Zoning) 與州際公路網把全美塑造成極端汽車依賴社會，行人與單車空間斷裂，「15 分鐘生活圈」在多數郊區幾乎不存在。",
    "congestionAndWallet": "對底層家庭而言「買車不是選擇而是生存稅」——無私家車幾乎無法跨區上班；近年新舊車價、車貸高息與汽車保費暴漲，使交通成為美國中低收入家庭僅次於住房的第二大沉重開支（紐約曼哈頓擁堵費亦引發激烈政治拉鋸）。",
    "evAndGridBottle": "新車 EV 佔比緩步升至約 10.2%（加州逾兩成半 vs 中西部不足 5%）；雖然《通脹削減法案》提供 7,500 美元稅收抵免，但長途高速公路公用快充樁故障率與兩黨能源政策搖擺限制了普及速度。"
  },
  "CHN": {
    "vehicles_per_1000": seriesByEconomy["CHN"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["CHN"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "全球最大高鐵地鐵網 ＋ 新車新能源滲透率近半",
    "transitVsCarMode": "短短十餘年建成逾 4.5 萬公里高鐵與數十座城市地鐵網，加上數億輛兩輪電動單車（「小電驢」）解決最後一公里，在一二線城市形成高效率「地鐵＋外賣／共享單車」15 分鐘社區生活圈。",
    "congestionAndWallet": "北京、上海、深圳等超大城市長期對燃油車實施搖號或高價拍牌限購，卻對新能源綠牌大開綠燈；同時網約車與公交地鐵票價受政府低價管制（如北京／深圳幾元坐全程），但亦帶來地方公交集團龐大財政補貼壓力。",
    "evAndGridBottle": "依托電池全產業鏈成本優勢與激烈價格戰，2024 年新乘用車新能源（BEV＋PHEV／增程）佔比逼近五成；隨保有量激增，春運高速公路服務區排隊充電與老舊小區電網增容正成為新基建焦點。"
  },
  "DEU": {
    "vehicles_per_1000": seriesByEconomy["DEU"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["DEU"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "Autobahn 汽車工業心臟 vs 49/58 歐元全國公交月票",
    "transitVsCarMode": "柏林、慕尼黑等大城市擁有密集 S-Bahn／U-Bahn 與單車網，但德國中小城鎮分散且為汽車工業大國，每千人仍擁車逾 640 輛，無限速高速公路 (Autobahn) 更是國民文化象徵。",
    "congestionAndWallet": "為應對能源通脹與減碳，聯邦推出革命性「德國月票 (Deutschlandticket，49 歐元、2025 調至 58 歐元)」可無限次搭乘全國所有城市地鐵巴士與區域慢車；惟德國鐵路 (DB) 長年投資不足導致晚點率屢創新高。",
    "evAndGridBottle": "2023 年底聯邦憲法法院預算裁決迫使政府突然取消電動車購車補貼，導致德國新車 EV 銷量佔比由 2022 年 31.4% 倒退至 2024 年約 18.8%，亦令大眾等本土車企陷入電動化轉型陣痛。"
  },
  "IND": {
    "vehicles_per_1000": seriesByEconomy["IND"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["IND"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "低四輪車但兩輪／三輪車海擁堵 · 地鐵急起直追",
    "transitVsCarMode": "四輪車每千人僅約 63 輛，但全國在途兩輪電單車逾 2.2 億輛加上三輪嘟嘟車 (Auto-rickshaw) 與牛車／貨車混行，令班加羅爾、孟買與德里常年位列全球最塞車城市；近年德里、孟買等正高速擴建現代化冷氣地鐵。",
    "congestionAndWallet": "缺乏安全有蓋行人路與可靠接駁巴士，直接限制了城市女性單獨通勤就業意願（部分邦因此推出女性免費搭巴士政策）；中產階層一旦收入達標便傾向買私家車逃離酷熱與霧霾街頭。",
    "evAndGridBottle": "四輪乘用車 EV 佔比僅約 2.4%（受限於車價與充電樁），但印度走出了獨特的「兩輪與三輪電動化先行」路徑——電動三輪人力車 (E-rickshaw) 已佔新銷量逾五成，成為基層零碳出行主力。"
  },
  "BRA": {
    "vehicles_per_1000": seriesByEconomy["BRA"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["BRA"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "BRT 快速公交發源地 · 甘蔗乙醇彈性燃料 vs 電動車起飛",
    "transitVsCarMode": "庫里奇巴首創全球 BRT 快速公交系統，但聖保羅與里約地鐵網絡遠追不上都市擴張，遠郊貧困勞工每日須花 2–3 小時擠巴士通勤，而富裕階層甚至使用全球最密集的城市商務直升機隊避開塞車與劫車風險。",
    "congestionAndWallet": "公交票價在巴西具高度政治爆炸性（2013 年全國大示威即由巴士加價兩毫雷亞爾引爆），正規僱主依法須提供員工「交通津貼券 (Vale-Transporte)」，近年逾百個市鎮更試行零票價免費巴士。",
    "evAndGridBottle": "巴西逾八成汽車採用「甘蔗乙醇／汽油雙燃料 (Flex-fuel)」達成低碳，過去對純電車興趣不大；但 2023–2024 年中國平價電動車大舉進入並宣布在巴伊亞州建廠，推動新車 EV 佔比迅速翻倍至 5.6%。"
  },
  "EUU": {
    "vehicles_per_1000": seriesByEconomy["EUU"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["EUU"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "巴黎「15 分鐘城市」典範 · 2035 禁售燃油車拉鋸",
    "transitVsCarMode": "巴黎、阿姆斯特丹與哥本哈根引領全球「15 分鐘城市」改造——大規模削減市中心車道改建單車高速道與步行街，並配合跨國高鐵替代短途內陸航班；惟東歐與農村地區仍高度依賴二手柴油私家車。",
    "congestionAndWallet": "歐洲普遍徵收極高燃油稅並設立市中心「低排放區 (LEZ / ULEZ)」，限制高污染舊車進城，這雖有效改善空氣質素，卻亦曾在法國引發郊區工薪開車族的「黃背心運動」反彈。",
    "evAndGridBottle": "歐盟立法 2035 年新車零碳排，但北歐／荷比盧（EV 佔比 35–60%+）與南歐／東歐（不足 8%）嚴重分化；2024 年受德國退補貼及對華電動車加徵反補貼關稅影響，全歐 EV 銷量佔比微回至約 21.2%。"
  },
  "IDN": {
    "vehicles_per_1000": seriesByEconomy["IDN"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["IDN"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "1.3 億輛電單車王國 ＋ Gojek/Grab 網約騎手毛細血管",
    "transitVsCarMode": "四輪車每千人僅 91 輛，但全國擁有逾 1.3 億輛電單車；大雅加達地區過去缺乏軌道交通導致毀滅性塞車，近年陸續開通 MRT 地鐵、LRT 輕軌與雅萬高鐵 (Whoosh)，並靠 Gojek/Grab 電單車網約接駁最後一公里。",
    "congestionAndWallet": "長年實施的「國家燃油價格補貼」消耗巨額財政預算且變相鼓勵私人機動車出行，每逢削減油價補貼即觸發通脹與工會抗議，是印尼歷屆政府最敏感的民生帳單。",
    "evAndGridBottle": "憑藉本土鎳礦與電池產業鏈政策，五菱、比亞迪與現代在印尼本地組裝享受增值稅減免，令 2024 年四輪 EV 新車佔比躍升至 5.2%，政府亦同時補貼傳統油車改裝電動電單車。"
  },
  "MEX": {
    "vehicles_per_1000": seriesByEconomy["MEX"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["MEX"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "墨城高空纜車 (Cablebús) ＋ 製造出口電車卻本土慢充",
    "transitVsCarMode": "墨西哥城擁有拉美最繁忙廉價的地鐵（票價僅 5 披索）與 Metrobús，近年更創新興建「高空公共交通纜車 (Cablebús)」越過山坡貧民區直達地鐵站，把邊緣勞工單程通勤由兩小時縮至 40 分鐘。",
    "congestionAndWallet": "北部近岸工業城市（蒙特雷、蒂華納）完全仿照美國德州汽車導向擴張，公交殘缺且塞車嚴重；墨城雖實行車牌尾號限行 (Hoy No Circula)，富裕家庭卻透過買第二輛車規避。",
    "evAndGridBottle": "作為北美汽車組裝重鎮，墨西哥大量生產電動車出口美國，但本土新車 EV 佔比僅 3.4%，主因是國民購買力限制、高速充電走廊不足及國營電力公司 (CFE) 配電網投資緊張。"
  },
  "SAU": {
    "vehicles_per_1000": seriesByEconomy["SAU"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["SAU"]["ev_sales_share_pct"],
    "evMissing": "沙地阿拉伯於 2019–2020 年電動乘用車新登記量極微且未單獨列於 IEA 標準公開百分比序列，故保留 null。",
    "mobilityBadge": "低油價汽車都市 ＋ 女性解禁駕車 · 利雅德地鐵啟用",
    "transitVsCarMode": "沙漠 50°C 酷熱加上歷史低油價與寬闊公路規劃，令利雅德與吉達過去近乎 100% 依賴私家車與冷氣商場；2024 年底斥資逾 220 億美元的無人駕駛「利雅德地鐵」六線網絡正式開通，標誌首都公交歷史轉折。",
    "congestionAndWallet": "2018 年解除女性駕車禁令後，數百萬沙地女性考牌買車或乘搭網約車，直接推動每千人機動車量升至 445 輛並釋放女性就業半徑，但亦加劇首都早晚高峰擠塞。",
    "evAndGridBottle": "國內汽油價格低廉削弱居民換購電車的省錢誘因（2024 年 EV 新車佔比僅約 1.8%），但主權基金 PIF 重金控股 Lucid Motors 並創立本土電車品牌 Ceer，力爭從石油出口國轉型電車製造樞紐。"
  },
  "ZAF": {
    "vehicles_per_1000": seriesByEconomy["ZAF"]["vehicles_per_1000"],
    "vehMissing": null,
    "ev_sales_share_pct": seriesByEconomy["ZAF"]["ev_sales_share_pct"],
    "evMissing": null,
    "mobilityBadge": "種族隔離空間遺留 · 16 座私人小巴 (Minibus Taxi) 命脈",
    "transitVsCarMode": "種族隔離時代故意把黑人聚落 (Townships) 規劃在遠離市中心數十公里外，而國營通勤鐵路 (PRASA) 因電纜被盜與失修大面積停擺，令全國逾七成基層通勤完全依賴非正規私營 16 座小巴 (Minibus Taxis)。",
    "congestionAndWallet": "形成極度累退的「空間貧窮稅」：低收入工人往往須把月薪 25–35% 花在私人小巴車資上，而中上階層則居住在封閉社區並完全自駕出行以避開治安風險（僅約翰內斯堡—比勒陀利亞擁有高速安全鐵路 Gautrain）。",
    "evAndGridBottle": "新車 EV 佔比僅約 0.5%（13 經濟體最低）：長年的 Eskom 停電限電記憶、對進口電動車徵收高達 25% 關稅及高車價抑制本地需求，反逼使南非汽車出口業急推轉型以免失去歐盟零碳市場。"
  }
};

const SAVINGS_CONSUMPTION_DATA = {
  "HKG": {
    "household_cons_gdp_pct": seriesByEconomy["HKG"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["HKG"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "高服務消費佔比 · 樓價財富效應與「北上消費」外流",
    "precautionaryMotive": "香港缺乏全民退休保障與高昂私營醫療費用，加上買樓首期門檻極高，令中產與長者維持厚實的銀行定期存款作為自我保險，2023–2024 年高息定存更吸引資金留駐銀行體系。",
    "imbalanceRole": "居民消費佔 GDP 約三分之二，同時維持逾 27% 總儲蓄與龐大經常帳順差（源自金融與離岸貿易服務淨收入），屬於既能自給投資又持續對外輸出金融資本的開放樞紐。",
    "wealthAndDowngrade": "住宅樓價自高位回調逾兩成產生明顯「負財富效應」，疊加強港元令港人周末大規模「北上深圳／外遊日本」消費，導致本地餐飲零售出現結構性「服務貿易逆差」與性價比轉向。"
  },
  "SGP": {
    "household_cons_gdp_pct": seriesByEconomy["SGP"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["SGP"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "全球最高總儲蓄率之一 (~46%) · 強制 CPF 儲蓄引擎",
    "precautionaryMotive": "中央公積金 (CPF) 把僱主僱員薪資高達 37% 強制轉化為養老、醫療與購屋儲蓄，加上政府長期錄得財政盈餘，使新加坡建立起極高制度性強制儲蓄底座。",
    "imbalanceRole": "居民消費僅佔 GDP 約 31.6%（13 經濟體最低），並非居民貧窮，而是跨國企業利潤留存與龐大淨出口順差撐大了 GDP 分母，並由 GIC／淡馬錫把過剩儲蓄投向全球資產。",
    "wealthAndDowngrade": "面對 2023–2024 年 9% 消費稅 (GST) 上調與生活通脹，政府透過定期派發「社理會鄰里購物券 (CDC Vouchers)」精準托底基層本地消費，減輕通脹對低收入家庭的衝擊。"
  },
  "JPN": {
    "household_cons_gdp_pct": seriesByEconomy["JPN"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["JPN"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "三十年通縮儲蓄慣性 · 企業囤現金與 NISA 活水",
    "precautionaryMotive": "經歷泡沫經濟破裂與老齡化，日本家庭長期把逾千兆日圓金融資產停泊在幾乎零息的現金與銀行存款中，對「老後 2,000 萬日圓缺口」與消費稅上調保持高度防禦心態。",
    "imbalanceRole": "總儲蓄率近三成背後最大推手其實是「無債企業」囤積創紀錄留存利潤並大舉海外併購，令日本雖出現商品貿易逆差卻憑海外投資收益維持穩健經常帳順差。",
    "wealthAndDowngrade": "弱日圓推高輸入性食品能源價格、令實質工資一度連跌兩年，迫使普通家庭轉向平價超市與「百圓店」消費降級；政府遂於 2024 年擴容「新 NISA」免稅投資額度，引導家庭存款轉入股市分享紅利。"
  },
  "USA": {
    "household_cons_gdp_pct": seriesByEconomy["USA"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["USA"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "全球終極消費引擎 (~68% GDP) · 低儲蓄與信用消費",
    "precautionaryMotive": "深厚的信用卡、汽車貸款與「先買後付 (BNPL)」信用文化，加上疫情期間政府直接派錢與固定低息 30 年房貸鎖定，令美國家庭儲蓄率長期處於發達國家低位（國民總儲蓄僅 17.2%）。",
    "imbalanceRole": "美國長期「儲蓄不足、消費超前 (S < I)」，成為吸收中國、德國、日本與新加坡儲蓄過剩的全球最終買家，結構性龐大貿易逆差亦成為跨黨派加徵關稅的根源。",
    "wealthAndDowngrade": "美股 (401k) 與房產持續創高產生強大「正財富效應」，支撐中高收入階層旅遊與服務消費；但低收入家庭在耗盡疫情超額儲蓄後，信用卡拖欠率正逐步攀升。"
  },
  "CHN": {
    "household_cons_gdp_pct": seriesByEconomy["CHN"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["CHN"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "極高儲蓄 (~44%) vs 低居民消費 (~39.6%) · 內需再平衡考題",
    "precautionaryMotive": "城鄉戶籍與社保醫保保障不均、高昂教育培訓與買樓剛需，令中國居民具有全球最強的「預防性儲蓄」傾向；2022 年後收入預期轉弱更引發數十萬億人民幣「超額定存」與提前還房貸潮。",
    "imbalanceRole": "龐大國民儲蓄過去轉化為全球最快的基建、房地產與製造業投資；當房地產投資收縮而居民消費佔比仍停在約 39.6% 時，過剩產能便外溢為創紀錄的商品貿易順差並引發歐美關稅摩擦。",
    "wealthAndDowngrade": "中國家庭約六七成財富集中在房產，樓價調整產生顯著負財富效應，催生「平替／拼多多／性價比」消費降級；政策正透過「以舊換新」家電汽車補貼與完善農村社保嘗試撬動內需。"
  },
  "DEU": {
    "household_cons_gdp_pct": seriesByEconomy["DEU"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["DEU"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "「施瓦本主婦」節儉文化 · 經常帳順差與債務煞車",
    "precautionaryMotive": "即使擁有完善社會保障，德國文化仍極度排斥負債（「債務 Schuld」與「罪過」同字源），家庭偏愛現金與穩健儲蓄，2023–2024 年能源通脹與工業裁員新聞更把家庭儲蓄率推回逾一成。",
    "imbalanceRole": "高企業儲蓄＋聯邦《債務煞車》財政紀律令德國長期錄得佔 GDP 6–8% 的巨額經常帳順差，多年來被歐盟夥伴與美國批評「過度依賴出口、未能以國內消費與投資拉動歐洲」。",
    "wealthAndDowngrade": "超市極度由 Aldi／Lidl 等硬折扣連鎖主導，反映全社會對食品日用品的極致價格敏感度；高通脹後中產家庭率先削減外食與耐用品開支，拖累德國本土零售復甦。"
  },
  "IND": {
    "household_cons_gdp_pct": seriesByEconomy["IND"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["IND"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "六成內需消費 ＋ 三成高儲蓄 · 黃金與樓房儲蓄轉向股市",
    "precautionaryMotive": "在缺乏普惠養老金與醫療自付比例高企的背景下，印度家庭傳統上把儲蓄大量配置於實物黃金首飾（全國家庭藏金量全球第一）與土地房產以對抗通脹與婚嫁風險。",
    "imbalanceRole": "與東亞出口導向不同，印度居民消費高達 GDP 六成，內需是經濟核心壓艙石；同時逾三成的總儲蓄率支撐了龐大國內公路、鐵路與數碼基建投資，令經常帳赤字維持在溫和可控範圍。",
    "wealthAndDowngrade": "近年數千萬城市年輕中產透過手機 App 定投本土共同基金 (SIP) 湧入印度股市，呈現「高端豪宅／SUV 熱銷 vs 基層農村受糧價通脹擠壓」的 K 型消費分化。"
  },
  "BRA": {
    "household_cons_gdp_pct": seriesByEconomy["BRA"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["BRA"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "低儲蓄高消費 (~63.6%) · 免息分期文化與高息陷阱",
    "precautionaryMotive": "歷史惡性通脹記憶養成了「拿到薪水立刻花掉或分期付款 (Parcelamento)」的消費慣性，加上政府財政長期赤字，令國民總儲蓄率僅約 16.2%，嚴重制約本土固定資產投資率。",
    "imbalanceRole": "內需消費龐大但儲蓄不足，意味巴西要為基建與國債融資就必須長期維持極高實質利率吸引外資，間接抬高企業融資門檻與長期潛在增長天花板。",
    "wealthAndDowngrade": "逾七成巴西家庭背負消費分期或信用卡債務（信用卡循環年息曾高逾 400%，2024 年才立法封頂翻倍），政府推出 Desenrola 債務重組計劃以防底層家庭陷入信用破產。"
  },
  "EUU": {
    "household_cons_gdp_pct": seriesByEconomy["EUU"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["EUU"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "高社會福利實物消費 · 儲蓄過剩卻欠統一資本市場",
    "precautionaryMotive": "歐盟居民名義消費佔 GDP 約 52.4%（低於美國 68%），部分原因是醫療、高教與托育大量計入「政府集體消費」而非家庭自付帳單；同時疫情後歐洲家庭儲蓄率仍顯著高於疫前均值。",
    "imbalanceRole": "歐盟整體總儲蓄率達 25.8%，每年產生數千億歐元超額儲蓄，但正如「德拉吉報告」指出，由於歐洲缺乏統一深厚的風險資本市場，大批歐洲儲蓄反被存入低息銀行或流向美國股市。",
    "wealthAndDowngrade": "俄烏能源衝擊後的累計物價上漲令歐洲工薪族購買力受損，旅遊與餐飲體驗消費仍有韌性，但汽車與居家裝修等大宗商品需求明顯降溫。"
  },
  "IDN": {
    "household_cons_gdp_pct": seriesByEconomy["IDN"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["IDN"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "內需消費壓艙石 (~54%) · 疫後「中產縮水」警訊",
    "precautionaryMotive": "由於老年養老金覆蓋率僅約兩成，印尼家庭與宗教社區互助維持逾三成的總儲蓄率，同時極度依賴大宗商品（煤、棕櫚油、鎳）出口順差補充企業留存儲蓄。",
    "imbalanceRole": "超過一半 GDP 來自 2.8 億龐大年輕人口的日常消費（電信、餐飲、電單車與開齋節返鄉經濟），令印尼在過去數年全球貿易放緩下仍能穩守 5% 左右增長。",
    "wealthAndDowngrade": "官方統計顯示 2019–2024 年間部分「新興中產」因正規職位減少與食品通脹回落至「準中產 (Aspiring Middle Class)」，引發當局對內需消費後勁與網貸 (Pinjol) 過度借貸的警覺。"
  },
  "MEX": {
    "household_cons_gdp_pct": seriesByEconomy["MEX"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["MEX"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "僑匯＋最低工資翻倍托舉高消費 (~68.4%) · 低金融儲蓄",
    "precautionaryMotive": "銀行滲透率偏低加上逾半數非正規就業，令基層家庭較少把錢存入銀行體系，而是透過現金、參與鄰里輪會 (Tandas) 或分批買磚瓦自建房屋來儲蓄。",
    "imbalanceRole": "墨西哥居民消費佔 GDP 高達 68.4%（幾乎看齊美國），近年受惠逾 630 億美元旅美僑匯、普惠老年津貼與最低工資連年大幅調升，消費引擎遠強於傳統低迷的本土固定投資。",
    "wealthAndDowngrade": "強勢披索一度令海外僑匯換回的本地購買力縮水，而 2024 年後披索貶值與 10% 高息環境則同時考驗中產分期買車與零售百貨的增長動能。"
  },
  "SAU": {
    "household_cons_gdp_pct": seriesByEconomy["SAU"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["SAU"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "石油盈餘主導國家儲蓄 (~40%) · 公民高消費與娛樂解禁",
    "precautionaryMotive": "在免費醫療教育、免個人入息稅與傳統公務員保障下，沙地本土家庭個人儲蓄率一向極低（曾不足 2%），《2030 願景》遂把提高公民家庭儲蓄率至 10% 列為金融改革目標。",
    "imbalanceRole": "高達約四成的國民總儲蓄率絕大部分來自國營沙地阿美 (Aramco) 原油盈餘與政府財政，並隨國際油價劇烈波動；近年隨巨型基建 (NEOM 等) 投資大增，儲蓄投資盈餘正逐步收窄。",
    "wealthAndDowngrade": "過去沙地富裕家庭每年把數百億美元花在海外旅遊購物；近年開放電影院、音樂節與利雅德季等本土娛樂後，成功把大批消費力留在國內並推動非石油零售強勁增長。"
  },
  "ZAF": {
    "household_cons_gdp_pct": seriesByEconomy["ZAF"]["household_cons_gdp_pct"],
    "consMissing": null,
    "gross_savings_gdp_pct": seriesByEconomy["ZAF"]["gross_savings_gdp_pct"],
    "savMissing": null,
    "savingsBadge": "14.2% 極低國民儲蓄 · 社會補助支撐消費與兩罐提取",
    "precautionaryMotive": "逾三成失業率與高電費糧價令普通家庭幾乎沒有餘錢儲蓄（國民總儲蓄僅 14.2%，13 經濟體最低），唯一亮點是正規部門龐大的職業退休基金池與民間社區儲蓄會 (Stokvels)。",
    "imbalanceRole": "極低國內儲蓄率意味南非投資率長年受限於 15% 左右（遠低於新興市場均值），任何基建擴張皆高度依賴外資買入高息南非國債，令經濟長期陷入低增長循環。",
    "wealthAndDowngrade": "2024 年 9 月啟動「兩罐制 (Two-Pot)」允許在職者提取部分退休金應急，短期內釋放數百億蘭特還債與消費活水，但亦反映底層家庭日常現金流已緊繃至極限。"
  }
};

export { CLIMATE_RESILIENCE_DATA, HEALTH_SPAN_DATA, SCIENCE_CAPITAL_DATA, SKILLS_MISMATCH_DATA, GENDER_ECONOMY_DATA, URBAN_MOBILITY_DATA, SAVINGS_CONSUMPTION_DATA };


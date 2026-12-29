/* Teaching / candidate data ONLY. No published evidence or official statistics. */
import { ECONOMY_OVERVIEWS } from "./overview.js";

const seriesByEconomy = Object.fromEntries(ECONOMY_OVERVIEWS.map(ec=>[ec.id,ec.observations]));

const MICRO_PPP_DATA = {
  "HKG": {
    "electricity_price_kwh": seriesByEconomy["HKG"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["HKG"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "香港市區（以全職中位數月薪約 HK$20,500 換算）",
    "mealMinutes": 28,
    "transitMinutes": 7,
    "elec100Minutes": 76,
    "rentHoursPerMonth": 118,
    "powerMix": "天然氣 (~50%)・核電輸入 (~25%)・煤電及少量再生能源 (~25%)",
    "infraNote": "全球最高效集體軌道與平價光纖寬頻之一，但私樓一房租金消耗逾六成中位數月薪，冷氣電費受進口天然氣燃料費浮動影響。"
  },
  "SGP": {
    "electricity_price_kwh": seriesByEconomy["SGP"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["SGP"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "新加坡全島（以全職居民中位數月薪約 S$5,197 換算）",
    "mealMinutes": 14,
    "transitMinutes": 4,
    "elec100Minutes": 58,
    "rentHoursPerMonth": 95,
    "powerMix": "進口天然氣發電 (~94%)・太陽能與廢棄物發電 (~6%)",
    "infraNote": "小販中心平價熟食與地鐵大幅壓低日常餐飲通勤工時；但私宅與整套租屋租金於 2022–2024 年顯著上升，且電力高度依賴進口液化天然氣。"
  },
  "JPN": {
    "electricity_price_kwh": seriesByEconomy["JPN"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["JPN"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "東京 23 區（以一般受僱者基準時薪換算）",
    "mealMinutes": 26,
    "transitMinutes": 8,
    "elec100Minutes": 98,
    "rentHoursPerMonth": 56,
    "powerMix": "天然氣 (~33%)・煤電 (~31%)・再生能源 (~26%)・核電重啟中 (~10%)",
    "infraNote": "全國統一寬鬆土地分區令東京單人／一房租金遠較其他國際金融都會溫和；但進口化石燃料加上日圓偏弱令家用電費負擔顯著上升。"
  },
  "USA": {
    "electricity_price_kwh": seriesByEconomy["USA"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["USA"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "紐約／三藩市與全美大都會平均基準",
    "mealMinutes": 24,
    "transitMinutes": 6,
    "elec100Minutes": 35,
    "rentHoursPerMonth": 78,
    "powerMix": "天然氣 (~43%)・再生能源 (~22%)・核電 (~18%)・煤電 (~16%)",
    "infraNote": "本土頁岩氣令美國平均電價遠低於歐日，但東西岸大都會租金及私家車保險／油費支出龐大，且州與州之間電價與寬頻收費差距極大。"
  },
  "CHN": {
    "electricity_price_kwh": seriesByEconomy["CHN"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["CHN"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "一線城市（深圳／上海）市區基準估算",
    "mealMinutes": 32,
    "transitMinutes": 8,
    "elec100Minutes": 72,
    "rentHoursPerMonth": 64,
    "powerMix": "煤電 (~58%)・水電／風光再生能源 (~35%)・核電 (~5%)",
    "infraNote": "受政府定價與階梯電價保護，居民電費、高鐵地鐵票價及流動寬頻費在主要經濟體中處極低水平，但一線核心區房租對初入職場青年仍具壓力。"
  },
  "DEU": {
    "electricity_price_kwh": seriesByEconomy["DEU"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["DEU"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "柏林／法蘭克福大都會基準",
    "mealMinutes": 27,
    "transitMinutes": 6,
    "elec100Minutes": 105,
    "rentHoursPerMonth": 65,
    "powerMix": "風電與太陽能等再生能源 (~55%)・煤電 (~23%)・天然氣 (~16%)・核電已於 2023 退場",
    "infraNote": "德國居民電價為全球主要工業國最高之一（含電網擴建與環保稅費），但「德國月票 (Deutschlandticket)」極大壓低跨區通勤成本；大城市新簽租約租金近年急升。"
  },
  "IND": {
    "electricity_price_kwh": seriesByEconomy["IND"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["IND"]["rent_to_median_wage_pct"],
    "rentMissing": "印度城鄉與各邦正規工資中位數差異極大，且大量非正規租務缺乏統一可比統計，故保留 null。",
    "cityBenchmark": "孟買／班加羅爾正規白領基準（非正規部門差距極大）",
    "mealMinutes": 45,
    "transitMinutes": 10,
    "elec100Minutes": 165,
    "rentHoursPerMonth": 82,
    "powerMix": "煤電 (~72%)・水電與風光再生能源 (~22%)・核電與天然氣 (~6%)",
    "infraNote": "全球最平價流動數據上網大幅降低數碼接入門檻；住宅電價受各邦交叉補貼壓低，但夏季酷熱停電風險與城市優質住宅租金對比強烈。"
  },
  "BRA": {
    "electricity_price_kwh": seriesByEconomy["BRA"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["BRA"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "聖保羅都會區基準",
    "mealMinutes": 55,
    "transitMinutes": 18,
    "elec100Minutes": 210,
    "rentHoursPerMonth": 93,
    "powerMix": "水力發電 (~60%)・風電與太陽能 (~26%)・天然氣與生質能 (~14%)",
    "infraNote": "憑藉豐富水力與風光資源，巴西電網屬全球最清潔之一，惟電價附加稅費高且乾旱年份水電短缺會觸發電費附加費；市區通勤巴士成本佔基層收入頗高。"
  },
  "EUU": {
    "electricity_price_kwh": seriesByEconomy["EUU"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["EUU"]["rent_to_median_wage_pct"],
    "rentMissing": "歐盟 27 國首都房租與薪資水平差距過大（如保加利亞 vs 盧森堡／荷蘭），不宜以單一聚合租薪比代表。",
    "cityBenchmark": "歐盟 27 國電價與生活成本加權示意",
    "mealMinutes": 29,
    "transitMinutes": 7,
    "elec100Minutes": 95,
    "rentHoursPerMonth": 62,
    "powerMix": "再生能源 (~44%)・核電 (~23%)・天然氣 (~17%)・煤電 (~12%)",
    "infraNote": "歐盟內部電價受碳交易市場 (ETS) 與 2022 年俄氣供應衝擊影響維持高位，法國核電與北歐水電國則電價相對較低。"
  },
  "IDN": {
    "electricity_price_kwh": seriesByEconomy["IDN"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["IDN"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "雅加達大都會區基準",
    "mealMinutes": 38,
    "transitMinutes": 11,
    "elec100Minutes": 145,
    "rentHoursPerMonth": 79,
    "powerMix": "煤電 (~62%)・天然氣 (~17%)・地熱／水力／再生能源 (~14%)",
    "infraNote": "國營電力公司 PLN 依用電容量分級定價並對低容量住戶提供顯著財政補貼；雅加達交通擠塞令通勤時間成本高企，雅加達地鐵／輕軌仍在擴張中。"
  },
  "MEX": {
    "electricity_price_kwh": seriesByEconomy["MEX"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["MEX"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "墨西哥城大都會區基準",
    "mealMinutes": 52,
    "transitMinutes": 9,
    "elec100Minutes": 175,
    "rentHoursPerMonth": 112,
    "powerMix": "天然氣 (~60%)・再生能源 (~23%)・煤與油 (~13%)・核電 (~4%)",
    "infraNote": "近年數碼遊牧族群與外資近岸製造推高墨西哥城核心區租金，但地鐵單程票價受極大補貼維持低廉；電價高度受進口美國管道天然氣成本牽動。"
  },
  "SAU": {
    "electricity_price_kwh": seriesByEconomy["SAU"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["SAU"]["rent_to_median_wage_pct"],
    "rentMissing": "",
    "cityBenchmark": "利雅得大都會基準（區分本國受僱者與外籍勞工）",
    "mealMinutes": 22,
    "transitMinutes": 6,
    "elec100Minutes": 28,
    "rentHoursPerMonth": 66,
    "powerMix": "天然氣 (~60%)・石油 (~38%)・太陽能等再生能源加速擴建 (~2%)",
    "infraNote": "受政府能源定價補貼，居民基礎電價極低（惟夏季冷氣用電量龐大）；利雅得隨著「2030 願景」吸引跨國總部遷入，近年市區住宅租金快速上升。"
  },
  "ZAF": {
    "electricity_price_kwh": seriesByEconomy["ZAF"]["electricity_price_kwh"],
    "elecMissing": "",
    "rent_to_median_wage_pct": seriesByEconomy["ZAF"]["rent_to_median_wage_pct"],
    "rentMissing": "南非正式受僱者與非正規／失業群體收入斷層極大，全國單一中位數租薪比具誤導性，故保留 null。",
    "cityBenchmark": "約翰內斯堡／開普敦正式受僱者基準",
    "mealMinutes": 46,
    "transitMinutes": 19,
    "elec100Minutes": 160,
    "rentHoursPerMonth": 74,
    "powerMix": "煤電 (~80%)・核電 (~5%)・風光再生能源 (~15%)",
    "infraNote": "近年國營電力 Eskom 電價連年雙位數調升加上限電停電 (Load-shedding)，迫使家庭與商戶自行安裝太陽能與儲能電池；歷史空間隔離亦令基層長途通勤開支沉重。"
  }
};

const DEBT_ANATOMY_DATA = {
  "HKG": {
    "gov_debt_gdp_pct": seriesByEconomy["HKG"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["HKG"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["HKG"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "政府債極低且主要以港元／離岸人民幣發行；跨國企業在港集資發債多為美元及港元。",
    "rateExposure": "住宅按揭逾九成採浮動利率（H 按為主，設鎖息上限），直接受美國聯儲局及香港銀行同業拆息周期牽動。",
    "bufferNote": "外匯基金及銀行體系資本充足率極高；企業債率偏高部分反映跨國公司在港借貸用於境外業務。"
  },
  "SGP": {
    "gov_debt_gdp_pct": seriesByEconomy["SGP"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["SGP"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["SGP"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "政府總債務（含非市場特別國債 SSGS）全數為新元本幣發行，用於配對中央公積金 (CPF) 儲蓄投資而非彌補經常赤字。",
    "rateExposure": "私人住宅按揭多掛鈎 SORA 浮動利率（通常設 2–3 年定息優惠期後轉浮息）；組屋 (HDB) 貸款利率長期穩定於 2.6%。",
    "bufferNote": "憲法禁止淨動用過去儲備，政府淨資產遠高於總債務；AAA 主權評級與龐大外匯儲備提供極強緩衝。"
  },
  "JPN": {
    "gov_debt_gdp_pct": seriesByEconomy["JPN"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["JPN"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["JPN"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "全球最高政府總債務率，但幾乎 100% 為日圓本幣債，且主要由日本央行與國內銀行／保險／家庭儲蓄持有，外債違約風險極低。",
    "rateExposure": "約七成新造住宅按揭為超低息浮動利率（受日本央行多年負利率／超低息支撐）；日銀逐步加息正常化令未來按揭月供與國債付息成本受高度關注。",
    "bufferNote": "日本連續多年維持全球最大對外淨債權國地位及龐大外匯儲備，內部儲蓄形成強力緩衝。"
  },
  "USA": {
    "gov_debt_gdp_pct": seriesByEconomy["USA"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["USA"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["USA"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "全數以世界主要儲備貨幣「美元」發行，享有全球央行及機構投資者對美債的深度需求；惟高財赤與國債利息開支佔比攀升引發中長期財政紀律爭論。",
    "rateExposure": "絕大多數家庭持有「30 年期固定利率按揭」（低息期鎖定約 3–4%），令 2022–2024 年聯儲局大幅加息對既有業主衝擊遠小於浮息國家（反而鎖住二手盤流動）。",
    "bufferNote": "家庭部門自 2008 年金融海嘯後大幅去槓桿，目前債務率顯著低於 2007 年峰值；信用卡與商業地產再融資則為局部壓力點。"
  },
  "CHN": {
    "gov_debt_gdp_pct": seriesByEconomy["CHN"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["CHN"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["CHN"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "絕大部分債務為人民幣本幣內部債務，外債佔比偏低且資本帳具管制緩衝；惟地方政府融資平台 (LGFV) 隱性債務在官方口徑外備受關注。",
    "rateExposure": "個人房貸利率掛鈎 LPR（貸款市場報價利率）並按年重定價，近年隨人行減息及存量房貸利率下調減輕月供壓力。",
    "bufferNote": "高國民儲蓄率（逾 40%）與國有銀行體系支撐內部再融資，但企業債務高度集中於地產與基建國企，去槓桿與通縮預期形成政策取捨。"
  },
  "DEU": {
    "gov_debt_gdp_pct": seriesByEconomy["DEU"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["DEU"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["DEU"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "以歐元計價為主，為歐元區公債市場無風險基準（Bund）；憲法「債務煞車」(Schuldenbremse) 嚴格限制聯邦結構性赤字。",
    "rateExposure": "家庭購屋多採 10–15 年固定利率按揭，且自置居所率較低，加息對家庭消費的直接衝擊相對溫和；但高息迅速凍結了新屋動工與基建投資。",
    "bufferNote": "三部門總槓桿在 G7 中處較低水平，龐大經常帳盈餘提供厚實外部緩衝；過度嚴苛的債務煞車則被批評限制綠色基建與國防投資。"
  },
  "IND": {
    "gov_debt_gdp_pct": seriesByEconomy["IND"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["IND"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["IND"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "聯邦及各邦政府公債絕大多數以印度盧比本幣發行並由國內銀行／保險承接，大幅減低「原罪」外幣主權危機風險。",
    "rateExposure": "家庭債務率基數低但近年無抵押個人消費貸增長迅速；住宅按揭多掛鈎央行回購利率 (Repo Rate) 浮動調整。",
    "bufferNote": "逾 6,000 億美元外匯儲備與高速名義 GDP 增長率有助稀釋政府債務率，惟各邦財政赤字與農業電力補貼仍是結構考驗。"
  },
  "BRA": {
    "gov_debt_gdp_pct": seriesByEconomy["BRA"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["BRA"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["BRA"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "政府債幾乎全數為巴西雷亞爾本幣債，但高比例與基準利率 (Selic) 或通脹掛鈎（浮息債佔比高），令央行加息立即推高政府利息支出。",
    "rateExposure": "高實質利率令信用卡與無抵押消費貸年息極高，雖然家庭債務佔 GDP 僅約 35%，還本付息佔家庭可支配收入比重卻相當沉重。",
    "bufferNote": "龐大外匯儲備與貿易順差穩住外匯債信，但國內財政規則信譽與長期高利率形成持續博弈。"
  },
  "EUU": {
    "gov_debt_gdp_pct": seriesByEconomy["EUU"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["EUU"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["EUU"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "歐元區成員共用歐元，但無單一聯邦財政部兜底（各國國債利差反映本國財政風險，如德國 vs 意大利）；歐盟「下一代歐盟」首度發行共同債券。",
    "rateExposure": "成員國按揭結構分歧極大：德國、法國以長期定息為主，而波羅的海、西班牙及北歐部分成員對歐洲央行浮動利率極為敏感。",
    "bufferNote": "2024 年新版歐盟財政規則恢復對赤字超標成員的漸進減債要求，考驗高負債成員國在國防與綠色轉型下的財政空間。"
  },
  "IDN": {
    "gov_debt_gdp_pct": seriesByEconomy["IDN"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["IDN"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["IDN"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "法例嚴守政府赤字佔 GDP 上限 3% 與債務率上限 60%，近年印尼國內銀行與散戶購買本幣國債比例大幅上升，降低了對外資熱錢的依賴。",
    "rateExposure": "三部門槓桿率均處全球主要經濟體最低區間，金融系統體量尚小（信貸深化空間大），對高息衝擊的系統性耐受度較高。",
    "bufferNote": "部分國營基建企業（BUMN）累積的外幣及工程債務是主要局部風險點，印尼央行仍須在美元走強時動用利率工具穩住印尼盾。"
  },
  "MEX": {
    "gov_debt_gdp_pct": seriesByEconomy["MEX"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["MEX"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["MEX"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "中央政府嚴控外幣債務比重並維持穩健外部儲備，但國營石油公司（Pemex）高達千億美元級別的債務長期依賴政府財政注資。",
    "rateExposure": "家庭債務佔 GDP 僅約 17%（受高息與低銀行覆蓋率限制），正規按揭多採固定利率，反而限制了一般家庭透過低息購屋累積資產的機會。",
    "bufferNote": "龐大海外僑匯（Remittances）與近岸製造外資流入支撐經常帳穩定，惟稅基偏窄限制長期財政擴張。"
  },
  "SAU": {
    "gov_debt_gdp_pct": seriesByEconomy["SAU"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["SAU"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["SAU"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "政府公債率低於三成（兼具里亞爾本幣債與國際美元債），但「2030 願景」龐大基建主要由主權基金（PIF）與國企在政府預算外發債融資。",
    "rateExposure": "沙地里亞爾與美元維持固定掛鈎，利率政策緊隨聯儲局；政府擔保按揭補貼與銀行流動性支持快速提升公民置業率。",
    "bufferNote": "龐大石油儲備與外匯資產提供極高信用緩衝，但當國際油價低於財政平衡油價時，赤字與國企發債需求會迅速擴大。"
  },
  "ZAF": {
    "gov_debt_gdp_pct": seriesByEconomy["ZAF"]["gov_debt_gdp_pct"],
    "govMissing": "",
    "household_debt_gdp_pct": seriesByEconomy["ZAF"]["household_debt_gdp_pct"],
    "hhMissing": "",
    "corporate_debt_gdp_pct": seriesByEconomy["ZAF"]["corporate_debt_gdp_pct"],
    "corpMissing": "",
    "currencyMix": "政府債務近九成為南非蘭特本幣長債，由本地龐大退休基金與金融機構吸收，減輕了短期外債擠兌風險，但推高國內長期債息成本。",
    "rateExposure": "住宅與汽車貸款高度採掛鈎基本利率 (Prime Rate) 的浮動利率；為抑壓通脹與穩住蘭特，高基準利率對中產按揭與政府利息支出構成雙重擠壓。",
    "bufferNote": "國營電力 (Eskom) 與運輸 (Transnet) 債務擔保不斷侵蝕中央財政空間，低增長導致債務率持續爬升。"
  }
};

const REGIONAL_DIVIDE_DATA = {
  "HKG": {
    "urbanization_pct": seriesByEconomy["HKG"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["HKG"]["regional_gap_ratio"],
    "gapMissing": "香港屬單一高密度城市經濟體，不設省／邦級行政區或農業農村腹地，故省邦落差倍數保留 null（區內改以都會分區通勤與住屋對照）。",
    "coreVsPeriphery": "金融與高薪專業服務高度集中於港島中西區及九龍尖沙咀／西九，而多數人口居於新界新市鎮，形成每日跨區長途通勤與「職住分離」。",
    "serviceGap": "全港實行統一公營醫療及 12 年免費教育網，惟新界北、天水圍及離島的專科門診、長者院舍及高增值職位密度低於港九核心區。",
    "fiscalTransfer": "政府透過統一財政預算興建鐵路延伸線、公屋新市鎮（如北部都會區）及社區設施，無須跨省談判但受土地規劃審批速度制約。"
  },
  "SGP": {
    "urbanization_pct": seriesByEconomy["SGP"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["SGP"]["regional_gap_ratio"],
    "gapMissing": "新加坡為 100% 城市化島國，沒有省邦級城鄉二元結構，故省邦產出倍數保留 null。",
    "coreVsPeriphery": "中央商業區與緯壹科技城聚集跨國總部與高薪研發，外圍組屋新鎮（如榜鵝、裕廊）承載多數居住人口，政府積極推動「區域商業中心」分散就業。",
    "serviceGap": "每個新鎮按規劃標準同步配建綜合診療所、學校、小販中心與地鐵站，城內基本公共服務均等化程度極高。",
    "fiscalTransfer": "單一中央政府統一徵稅與配置組屋及基建預算，並透過組屋族群比例配額避免出現單一低收入或單一族裔聚居區。"
  },
  "JPN": {
    "urbanization_pct": seriesByEconomy["JPN"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["JPN"]["regional_gap_ratio"],
    "gapMissing": "2024 年都道府縣縣民經濟計算彙編滯後發布。",
    "coreVsPeriphery": "「東京一極集中」現象顯著：東京圈佔全國近三成人口及更高比例總部產出，而東北、四國及山區縣市面臨青年單向流出與高齡化「地方消滅」壓力。",
    "serviceGap": "基礎義務教育與全民醫保覆蓋均等，但偏遠鄉鎮面臨婦產科／急救醫院縮減、私鐵巴士停駛及零售商店關門問題。",
    "fiscalTransfer": "透過「地方交付稅」及「故鄉納稅 (Furusato Nozei)」將大都會稅收再分配予人口稀少縣市，維持基本道路與醫療運作。"
  },
  "USA": {
    "urbanization_pct": seriesByEconomy["USA"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["USA"]["regional_gap_ratio"],
    "gapMissing": "BEA 各州 GDP 正式修訂版滯後發布（紐約／麻省 vs 密西西比／西維珍尼亞約 2.1–2.2 倍；若計入哥倫比亞特區則更高）。",
    "coreVsPeriphery": "東西岸科技與金融大都會（三藩市、紐約、西雅圖）生產力及房價飆升，與中西部鐵鏽帶製造業城鎮及阿巴拉契亞農村形成強烈經濟與政治極化。",
    "serviceGap": "由於公立學校經費高度依賴地方物業稅，富裕郊區學區與內城貧困區／偏遠農村在師資、寬頻及醫院關閉潮上差距極大。",
    "fiscalTransfer": "聯邦透過 Medicaid、食品券及基建法案向低收入州份轉移資金，但缺乏如德國般的憲法級「聯邦均等化」強制撥款公式。"
  },
  "CHN": {
    "urbanization_pct": seriesByEconomy["CHN"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["CHN"]["regional_gap_ratio"],
    "gapMissing": "",
    "coreVsPeriphery": "東部沿海（京津冀、長三角、珠三角）集中高附加值製造、科創與外貿，而中西部與東北人口持續外流；城鄉居民人均可支配收入仍有逾兩倍差距。",
    "serviceGap": "受「戶籍制度」與地方財政分擔影響，農村戶籍外來務工人員在超大城市落戶、子女高考升學及三甲醫院報銷比例上仍面對門檻。",
    "fiscalTransfer": "中央政府透過大規模一般性財政轉移支付、高鐵電網「村村通」及脫貧攻堅基建投資縮小硬體差距，並推動「農業轉移人口市民化」。"
  },
  "DEU": {
    "urbanization_pct": seriesByEconomy["DEU"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["DEU"]["regional_gap_ratio"],
    "gapMissing": "聯邦與各州統計局 2024 年各邦人均 GDP 彙編滯後發布（不計城市邦漢堡時，南北／東西差距約 1.8–1.9 倍）。",
    "coreVsPeriphery": "呈多中心格局（慕尼黑、法蘭克福、斯圖加特、漢堡、柏林分散各自專精產業），沒有單一過度膨脹首都；惟原東德地區（柏林以外）人均產出與薪資仍落後西部。",
    "serviceGap": "整體鐵路、雙軌職校與法定醫保覆蓋相當均衡，但東部鄉鎮面臨青壯年西移、專科醫生缺口及部分極端政治極化。",
    "fiscalTransfer": "《基本法》明訂「生活條件均等」原則，透過「聯邦財政平衡機制 (Länderfinanzausgleich)」把富裕州稅收自動轉移予財政較弱州份。"
  },
  "IND": {
    "urbanization_pct": seriesByEconomy["IND"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["IND"]["regional_gap_ratio"],
    "gapMissing": "各邦產出 (GSDP) 統一可比彙編一般滯後兩年（西部／南部富裕邦如古吉拉特、卡納塔克、馬哈拉施特拉 vs 北部比哈爾邦差距逾 5–6 倍）。",
    "coreVsPeriphery": "南部及西部沿海邦憑藉 IT 服務、港口與製造業快速工業化並面臨人口轉型，而北方恆河平原人口密集農業邦（比哈爾、北方邦）仍高度依賴農業與勞動力輸出。",
    "serviceGap": "一線科技走廊與農村村莊在雙語私校、三級醫院、衛生設施及穩定電力上落差巨大。",
    "fiscalTransfer": "聯邦「財政委員會」按人口、面積與發展落後程度把 GST 消費稅及所得稅撥款重新分配予較貧窮邦份，近年亦受富裕南部邦爭論「人口控制反而少獲撥款」。"
  },
  "BRA": {
    "urbanization_pct": seriesByEconomy["BRA"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["BRA"]["regional_gap_ratio"],
    "gapMissing": "IBGE 2023–2024 年各州區域帳正式彙編滯後發布（東南部聖保羅 vs 東北部馬拉尼昂等州）。",
    "coreVsPeriphery": "工業、金融與高效農業高度集中於東南部（聖保羅、里約）與南部，而東北部半乾旱區及亞馬遜北部貧窮率顯著偏高；大城市內部亦存在豪宅區與貧民窟 (Favelas) 空間並存。",
    "serviceGap": "東南部公立大學、私營醫療與高速公路網發達，而北部與東北部高度依賴聯邦 SUS 公立醫療與現金津貼 (Bolsa Família)。",
    "fiscalTransfer": "透過聯邦參與基金 (FPE / FPM) 向北部與東北部州份轉移稅收，並設馬瑙斯自由貿易區補貼亞馬遜工業就業。"
  },
  "EUU": {
    "urbanization_pct": seriesByEconomy["EUU"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["EUU"]["regional_gap_ratio"],
    "gapMissing": "Eurostat NUTS-2 區域人均 GDP (PPS) 2024 年彙編滯後一年（西／北歐大都會核心區 vs 東南歐偏遠農業區）。",
    "coreVsPeriphery": "「藍香蕉」工業科技走廊（荷比盧、德國南部、北意）與西歐首都吸納高增值投資，而東歐及南歐部分偏遠地區面臨青年人口西移。",
    "serviceGap": "中東歐成員國加入歐盟後受惠基建升級，但跨國高鐵互通、農村寬頻與醫護人員被西歐高薪挖角仍是痛點。",
    "fiscalTransfer": "歐盟預算約三分之一投入「凝聚基金 (Cohesion Policy)」，專門資助人均 GDP 低於歐盟平均 75% 的落後區域修路、減碳與數碼基建。"
  },
  "IDN": {
    "urbanization_pct": seriesByEconomy["IDN"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["IDN"]["regional_gap_ratio"],
    "gapMissing": "BPS 各省區域 GDP 最新年度滯後發布（雅加達／東加里曼丹礦區 vs 東努沙登加拉等東部島嶼省）。",
    "coreVsPeriphery": "全國逾半人口與經濟產出高度集中於爪哇島（特別是大雅加達圈），而東部諸島（馬魯古、巴布亞、努沙登加拉）面臨航運物流昂貴與工業薄弱。",
    "serviceGap": "爪哇島擁有全國最集中的大學、三級醫院與收費高速公路，東部離島則面對醫護師資短缺與電力燃料運輸加價。",
    "fiscalTransfer": "中央透過地方一般撥款 (DAU) 及遷都新努山塔拉（東加里曼丹）與「海上高速公路」補貼貨運，試圖平衡「爪哇中心主義」。"
  },
  "MEX": {
    "urbanization_pct": seriesByEconomy["MEX"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["MEX"]["regional_gap_ratio"],
    "gapMissing": "INEGI 各州 GDP 彙編滯後一年（新萊昂州／墨西哥城等北部工業都會 vs 南部恰帕斯、格雷羅、瓦哈卡州）。",
    "coreVsPeriphery": "清晰的「南北撕裂」：北部邊境與中部走廊（蒙特雷、瓜達拉哈拉）深度融入北美汽車電子供應鏈，而南部多山原住民州份仍以傳統農牧與非正規旅遊維生。",
    "serviceGap": "北部工業城市擁有較高正規社保 (IMSS) 覆蓋與工科大學，南部農村在雙語教育、治安及自來水醫療設施上嚴重落後。",
    "fiscalTransfer": "近年聯邦政府透過「瑪雅列車」及南部基礎設施撥款試圖拉動南方增長，但私人近岸製造外資仍壓倒性流向電力與鄰近美國優勢更強的北方。"
  },
  "SAU": {
    "urbanization_pct": seriesByEconomy["SAU"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["SAU"]["regional_gap_ratio"],
    "gapMissing": "沙地未定期公布涵蓋全部 13 個行政區的標準化區域人均 GDP 比較數列（且東部油田產區與首都利雅得產出集中度極高），故保留 null。",
    "coreVsPeriphery": "全國經濟與人口高度集中於三大都會軸線：中部首都利雅得（政商總部）、西部吉達／麥加（商貿與朝覲旅遊）及東部省（油氣石化重鎮）。",
    "serviceGap": "三大核心都會區享有頂級現代醫院與大學，而北部與南部邊境沙漠小鎮的私營就業機會高度有限。",
    "fiscalTransfer": "中央集中油氣財政收入並於「2030 願景」下將巨額超大型基建（如紅海旅遊、NEOM）佈局於西北部邊陲以分散區域發展。"
  },
  "ZAF": {
    "urbanization_pct": seriesByEconomy["ZAF"]["urbanization_pct"],
    "urbMissing": "",
    "regional_gap_ratio": seriesByEconomy["ZAF"]["regional_gap_ratio"],
    "gapMissing": "Stats SA 省級 GDP 正式修訂滯後約兩年（豪登省／西開普省 vs 東開普省／林波波省）。",
    "coreVsPeriphery": "經濟產出高度集中於豪登省（約翰內斯堡／比勒陀利亞）與西開普省（開普敦）；且同一城市內部仍殘留歷史空間隔離，基層黑人鄉鎮 (Townships) 遠離核心商業區。",
    "serviceGap": "開普敦與約堡富裕郊區擁有私人醫院與穩定社區微電網，而農村及前家園地區面對嚴重失業、水電中斷與地方市政破產。",
    "fiscalTransfer": "中央透過「公平份額撥款 (Equitable Share)」將全國稅收轉移予貧窮省份與市政當局，惟地方治理貪腐與基建維護失效經常削弱撥款效益。"
  }
};

const MIGRATION_TALENT_DATA = {
  "HKG": {
    "immigrant_share_pct": seriesByEconomy["HKG"]["immigrant_share_pct"],
    "immMissing": "UN DESA 國際移民存量主要以五年基準估算（2020／2024 基準；香港數字含中國內地出生來港定居居民及外籍家庭傭工），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["HKG"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "2022 年底推出「高才通計劃」（TTPS）及優才／專才配額放寬，截至 2024 年已批出逾二十萬宗簽證（多數來自中國內地），旨在迅速補充人口老化與移民潮帶來的專才缺口。",
    "migrantBoundary": "約 35 萬名外籍家庭傭工與輸入建造／院舍外勞受標準合約及「兩星期離境規定」約束，原則上不具申請永久居留權資格，形成明確制度分層。",
    "brainDrainTension": "2020–2023 年本地技術中產移居海外潮與新來港專才補充同時發生；新來港家庭的子女教育插班、粵語融入及住屋租金壓力成為社會討論焦點。"
  },
  "SGP": {
    "immigrant_share_pct": seriesByEconomy["SGP"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（含永久居民 PR、就業準證 EP 及外籍勞工／幫傭，不含已入籍公民），非基準年份維持 null。",
    "remittances_gdp_pct": seriesByEconomy["SGP"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "實行嚴格分級準證制度：頂級人才設 ONE Pass，一般專才 EP 須通過 COMPASS 計分制（考量薪資、學歷及企業本地員工人數比例）。",
    "migrantBoundary": "建築、船廠與家庭幫傭依賴外籍工作準證 (WP)，須繳納外勞稅及遵守配額上限，且不得攜帶家屬或轉為永久居民；2020 年疫情曾暴露外勞宿舍傳染與生活條件議題。",
    "brainDrainTension": "低生育率迫使新加坡長期仰賴移民補充勞動與稅基，但本地選民對交通擁擠、BTO 競爭與職場「本地人優先」的敏感度極高。"
  },
  "JPN": {
    "immigrant_share_pct": seriesByEconomy["JPN"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（日本在留外國人佔比雖處低位但正快速上升），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["JPN"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "設立高度專門職積分制（最快 1 年可獲永住權）及 J-Skip／J-Find 制度吸引科研與創業者，但日語職場門檻與相對歐美偏低的薪酬加上日圓貶值削弱了搶才競爭力。",
    "migrantBoundary": "面對護理、便利店、農業與建築嚴重缺工，日本設立「特定技能」簽證並改革備受批評的「技能實習生」制度為「育成就勞」（容許有限度轉職與帶家屬進階）。",
    "brainDrainTension": "外籍人口仍不足 3%，遠低於歐美，難以單靠移民逆轉人口負增長；同時多語醫療、外籍子女日語教育及地方社區共融配套仍在起步。"
  },
  "USA": {
    "immigrant_share_pct": seriesByEconomy["USA"]["immigrant_share_pct"],
    "immMissing": "UN DESA 國際移民存量基準（約 5,000 萬境外出生人口，全球總量最大），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["USA"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "憑藉頂尖研究型大學吸納全球 STEM 留學生（OPT 實習期＋H-1B 工作簽證抽籤），外來移民長期支撐美國矽谷創業與諾貝爾級科研優勢，惟綠卡排期積壓（特別是印度／中國出生者）長達十餘年。",
    "migrantBoundary": "正規高技術通道狹窄與南部邊境無證移民潮並存，大量無證勞工長期處於農業、餐飲與建築業非正規邊緣，缺乏穩定身分保障。",
    "brainDrainTension": "強大移民淨流入是美國適齡勞動力未如歐日般萎縮的關鍵緩衝，但邊境管制、城市庇護資源及藍領工資衝擊成為全國最尖銳政治議題。"
  },
  "CHN": {
    "immigrant_share_pct": seriesByEconomy["CHN"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（外籍常住人口佔全國 14 億總人口約 0.1%，且境內人口流動主要屬跨省戶籍遷移而非國際移民），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["CHN"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "推出「五星卡」（新版外國人永久居留證）及海外高層次人才引進計劃，重點吸納歸國留學生（「海歸」）及半導體、AI 與高校科研專家。",
    "migrantBoundary": "勞動力空間調劑主要依賴境內逾兩億名跨省「農民工」而非跨國移民；外籍普通基層勞工在境內極為有限。",
    "brainDrainTension": "過去數十年「工程師紅利」伴隨部分高端科研與高淨值家庭移居海外；近年國內產業升級與歐美科研簽證收緊促使不少留學生選擇回流。"
  },
  "DEU": {
    "immigrant_share_pct": seriesByEconomy["DEU"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（含歐盟內部自由流動公民、非歐盟專才及近年烏克蘭／中東難民），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["DEU"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "2024 年實施《技術移民法》改革及「機會卡 (Chancenkarte)」計分制，放寬歐盟藍卡門檻並允許雙重國籍，積極向印度、巴西與東南亞招募工程與護理專才。",
    "migrantBoundary": "歐盟公民享有自由工作與同等待遇；但非歐盟專才與人道難民在學歷認證繁瑣、德語能力要求及外事局行政積壓上面對現實阻礙。",
    "brainDrainTension": "受「德國人口老化」驅動必須每年淨吸納數十萬工作人口，但難民安置住房壓力與部分地區對多元文化整合的焦慮令極右翼政黨支持度上升。"
  },
  "IND": {
    "immigrant_share_pct": seriesByEconomy["IND"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（印度為全球最大海外僑民輸出國而非移民輸入國），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["IND"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "印度是全球高技術人才最大輸出國（北美科技高管、醫生及工程師）與海灣地區建築／服務勞工主要來源地，並設立「海外印度公民證 (OCI)」維繫僑民投資回流。",
    "migrantBoundary": "每年流入逾千億美元僑匯（全球第一，佔 GDP 逾 3%），成為支撐喀拉拉邦等輸出地家庭消費、教育及印度經常帳穩定的重要支柱。",
    "brainDrainTension": "頂尖理工院校（IIT）畢業生長期大量赴美歐發展形成顯著「人才外流」，近年班加羅爾與海得拉巴跨國研發中心 (GCC) 擴張正吸引部分人才回流。"
  },
  "BRA": {
    "immigrant_share_pct": seriesByEconomy["BRA"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（南美區域移民如委內瑞拉人近年有所增加，但整體佔比仍低於 1%），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["BRA"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "近年吸引部分鄰國及數碼遊牧專才，但因葡語門檻、複雜稅制與治安疑慮，並非全球搶才樞紐；反而有不少巴西中產與科技人才移居葡萄牙與美國。",
    "migrantBoundary": "《2017 年移民法》採人道與權利導向框架，賦予合法移民與委內瑞拉難民與本地居民相近的公立醫療 (SUS) 及工作權利。",
    "brainDrainTension": "高學歷青年因國內高實質利率與升遷有限而外流歐洲／北美，構成中長期創新人才流失隱憂。"
  },
  "EUU": {
    "immigrant_share_pct": seriesByEconomy["EUU"]["immigrant_share_pct"],
    "immMissing": "UN DESA / Eurostat 聚合基準（涵蓋歐盟外來移民及部分跨成員國出生居民），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["EUU"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "設有「歐盟藍卡 (EU Blue Card)」統一高技術人才框架，但各成員國稅率、語言與工作機會差距大，專才仍高度集中於西歐與北歐。",
    "migrantBoundary": "歐盟內部單一市場保障成員國公民自由流動與社保可攜性，但亦導致東歐／南歐成員國醫護與工程師向德國／荷蘭單向流失。",
    "brainDrainTension": "外圍成員國承受「內部人才外流＋自身少子化」雙重夾擊，同時歐盟外部邊境庇護制度改革長期引發成員國分歧。"
  },
  "IDN": {
    "immigrant_share_pct": seriesByEconomy["IDN"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（印尼為主要勞動力輸出國而非輸入國），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["IDN"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "對外籍專業人士工作簽證 (KITAS) 設「本地副手知識轉移」與行業限制保護本地白領就業，近年僅有限度向數碼與資源基建專才開放黃金簽證。",
    "migrantBoundary": "數百萬名印尼籍外傭、護理員及建築農林移工於馬來西亞、香港、台灣與中東工作，官方透過 BP2MI 機構加強跨國合約與最低薪資保障。",
    "brainDrainTension": "海外移工匯款是爪哇與東努沙登加拉農村家庭重要現金來源，但「留守家庭」照顧與部分留學海外專才不願回流仍是挑戰。"
  },
  "MEX": {
    "immigrant_share_pct": seriesByEconomy["MEX"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（近年中美洲過境移民與美國遠距辦公僑民增加，但佔比仍約 1%），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["MEX"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "受 USMCA 北美自貿協定框架 (TN 簽證) 便利，大量墨西哥工程師與專才可赴美工作；同時美國科技遠距工作者湧入墨西哥城亦帶動本地消費與「仕紳化」租金爭議。",
    "migrantBoundary": "每年逾 600 億美元的在美墨裔僑匯（佔 GDP 近 4%）是墨西哥城鄉家庭消費與抗貧關鍵緩衝，甚至超越外國直接投資總額。",
    "brainDrainTension": "一方面承擔高技術與青壯勞動力持續北上流失，另一方面須管理中南美洲經墨西哥北上美國的過境移民收容與邊境壓力。"
  },
  "SAU": {
    "immigrant_share_pct": seriesByEconomy["SAU"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（約四成常住人口為外籍移工與家屬，幾乎不開放歸化入籍），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["SAU"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "「2030 願景」設立「高級居留權 (Premium Residency)」吸納高資產投資者、科研人員與跨國高管，配合地區總部遷入利雅得的稅務激勵。",
    "migrantBoundary": "建築、服務與家務高度依賴南亞及東南亞移工；2021 年起改革備受關注的 Kafala 擔保制，容許部分私營外勞合約期滿後較自由轉工或離境，但仍設「沙地化 (Nitaqat)」本國人配額。",
    "brainDrainTension": "在「減少依賴外勞、提升本國青年私營就業」與「大型基建急需數百萬外籍工程與建築人手」之間存在結構性拉鋸。"
  },
  "ZAF": {
    "immigrant_share_pct": seriesByEconomy["ZAF"]["immigrant_share_pct"],
    "immMissing": "UN DESA 基準（吸納津巴布韋、莫桑比克等南部非洲鄰國經濟移民，未含未登記跨境流動），非基準年份保留 null。",
    "remittances_gdp_pct": seriesByEconomy["ZAF"]["remittances_gdp_pct"],
    "remMissing": "",
    "skilledPathway": "面臨嚴重的「高技術人才外流」：醫生、工程師、會計師與 IT 專才因治安、電力危機與就業前景移居英、澳、加；同時本國「緊缺技能簽證」審批長期積壓。",
    "migrantBoundary": "作為南部非洲最大經濟體，非正規零售與農礦業吸納大量鄰國無證移民，引發與本地高失業基層群體之間的競爭摩擦與排外事件。",
    "brainDrainTension": "關鍵專才外流削弱醫療與電網工程維護能力，而排外情緒與繁瑣簽證制度又阻礙急需的外部技術人才補充。"
  }
};

const TAX_MIX_DATA = {
  "HKG": {
    "tax_revenue_gdp_pct": seriesByEconomy["HKG"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["HKG"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":64,"indirect":15,"social":0,"nontax":21},
    "pillarNote": "不設一般銷售稅 (VAT/GST) 與強制社保稅（MPF 屬私人帳戶），政府收入高度依賴利得稅、薪俸稅、印花稅與賣地非稅收入。",
    "redistributionMech": "現金福利轉移佔 GDP 偏低，但透過「公屋租住＋高度補貼公營醫療＋免稅額窄稅基（僅少數高收入者繳高薪俸稅）」達致實物再分配。",
    "complianceNote": "簡單地域來源稅制令徵管成本極低；惟賣地及樓股印花稅高度順周期波動，令疫後連續出現財政赤字與擴闊稅基辯論。"
  },
  "SGP": {
    "tax_revenue_gdp_pct": seriesByEconomy["SGP"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["SGP"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":50,"indirect":24,"social":0,"nontax":26},
    "pillarNote": "低個人及企業所得稅（吸引跨國總部），同時將 GST 消費稅分階段調升至 9%，並以主權投資淨回報貢獻 (NIRC) 作為最大單一收入支柱。",
    "redistributionMech": "不採取歐式高現金普遍福利，而透過高收入者較高邊際稅率與物業稅，補貼「組屋津貼、GST 現金補助券及就業入息補助 (Workfare)」。",
    "complianceNote": "數碼化報稅 (IRAS) 徵管效率全球前列；以個人強制公積金 (CPF) 承擔退休醫療儲蓄，避免政府經常帳稅收壓力。"
  },
  "JPN": {
    "tax_revenue_gdp_pct": seriesByEconomy["JPN"]["tax_revenue_gdp_pct"],
    "taxMissing": "OECD 含社會保障供款之完整一般政府稅收統計通常滯後一年發布。",
    "indirect_tax_share_pct": seriesByEconomy["JPN"]["indirect_tax_share_pct"],
    "indMissing": "2024 年消費稅佔總稅收（含社保）正式比例滯後發布。",
    "pillars": {"direct":36,"indirect":20,"social":40,"nontax":4},
    "pillarNote": "強制社會保險供款（厚生年金、健保與介護保險）佔總財政收入約四成；2019 年消費稅調升至 10%（食品維持 8% 輕減稅率）。",
    "redistributionMech": "日本「市場稅前基尼系數」因高齡無薪退休人口眾多而偏高，但透過養老金與全民醫保再分配後，稅後基尼系數大幅下降至溫和水平。",
    "complianceNote": "受高齡人口醫療長照開支剛性上升推動，稅收仍不足以覆蓋全部支出，長期依賴發行國債填補缺口。"
  },
  "USA": {
    "tax_revenue_gdp_pct": seriesByEconomy["USA"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["USA"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":56,"indirect":16,"social":24,"nontax":4},
    "pillarNote": "在發達經濟體中少數不設聯邦增值稅 (VAT) 的國家，聯邦高度依賴累進個人所得稅與薪資社保稅，州及地方則依賴零售銷售稅與物業稅。",
    "redistributionMech": "個人所得稅累進度其實高於多數歐洲國家（含低收入勞動退稅 EITC），但因缺乏全國普及醫療與免費托育，整體稅後基尼降幅遠小於歐盟。",
    "complianceNote": "複雜的稅務減免條款（Tax Expenditures）與跨州稅制競爭，以及 IRS 徵管資源長期爭論影響富豪資本利得實際稅率。"
  },
  "CHN": {
    "tax_revenue_gdp_pct": seriesByEconomy["CHN"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["CHN"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":28,"indirect":35,"social":25,"nontax":12},
    "pillarNote": "以增值稅 (VAT) 與企業所得稅為財政雙支柱，個人所得稅佔總稅收比重不到一成；地方政府長期高度依賴國有土地出讓金非稅收入。",
    "redistributionMech": "由於直接個稅佔比低且間接增值稅佔比高，傳統稅收本身再分配力度有限，主要依賴「中央轉移支付＋基建＋城鄉醫保補貼」進行區域再分配。",
    "complianceNote": "「金稅四期」電子發票系統大幅提升企業增值稅與社保徵管透明度；疫後減稅降費與土地出讓收入下滑令地方財政承壓。"
  },
  "DEU": {
    "tax_revenue_gdp_pct": seriesByEconomy["DEU"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["DEU"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":33,"indirect":24,"social":39,"nontax":4},
    "pillarNote": "典型歐陸「高稅收＋高社保供款」體制：社保供款佔總財政收入近四成，輔以 19% 標準增值稅（食品書籍 7%）及累進所得稅。",
    "redistributionMech": "透過兒童津貼、失業保險、法定醫療與養老金把稅前約 0.49 的市場基尼系數大幅壓低至稅後約 0.29，再分配效率居全球前列。",
    "complianceNote": "高邊際所得稅＋社保「稅楔 (Tax Wedge)」對單身全職打工仔相當沉重，同時引發中產階層對「多勞少得」邊際激勵的討論。"
  },
  "IND": {
    "tax_revenue_gdp_pct": seriesByEconomy["IND"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["IND"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":45,"indirect":42,"social":4,"nontax":9},
    "pillarNote": "聯邦與各邦合計稅收佔 GDP 不足兩成；2017 年推行全國統一商品及服務稅 (GST) 取代各邦割據關卡，目前直接稅與 GST 幾乎平分秋色。",
    "redistributionMech": "由於龐大非正規部門與農業免稅政策，全國僅極少數人口實際繳納個人所得稅；再分配主要依靠數碼直達的免費糧食配給與現金補貼。",
    "complianceNote": "GST 電子運單與 UPI 數碼交易普及顯著擴大了企業開票合規率，但地方財源仍受農村免稅與補貼制約。"
  },
  "BRA": {
    "tax_revenue_gdp_pct": seriesByEconomy["BRA"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["BRA"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":25,"indirect":39,"social":26,"nontax":10},
    "pillarNote": "在拉美經濟體中稅收佔 GDP 偏高（逾三成，接近 OECD 平均），但近半數來自多層疊加的商品與服務間接稅，全球企業報稅繁複度名列前茅。",
    "redistributionMech": "高比例間接稅令低收入家庭承受較高實質稅負，抵銷了部分現金扶貧計劃 (Bolsa Família) 與公立大學免費的再分配效果。",
    "complianceNote": "2023 年國會通過歷史性間接稅改革法案，將五種聯邦與州消費稅合併為雙軌增值稅 (CBS/IBS) 並過渡實施。"
  },
  "EUU": {
    "tax_revenue_gdp_pct": seriesByEconomy["EUU"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["EUU"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":33,"indirect":25,"social":35,"nontax":7},
    "pillarNote": "全球整體稅負與社會保障覆蓋率最高區域（約佔 GDP 四成），由所得稅、標準增值稅（歐盟規定最低 15%）及社保供款三足鼎立。",
    "redistributionMech": "龐大公共醫療、免費高等教育及養老現金轉移使歐盟成為全球稅後不平等最低的經濟區之一。",
    "complianceNote": "成員國之間仍存在企業所得稅稅率競爭（如愛爾蘭 vs 法德），促使歐盟推動 15% 全球最低企業稅落地。"
  },
  "IDN": {
    "tax_revenue_gdp_pct": seriesByEconomy["IDN"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["IDN"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":38,"indirect":35,"social":5,"nontax":22},
    "pillarNote": "稅收佔 GDP 僅約 11–12%，在大型經濟體中偏低；財政同時依賴煤炭、棕櫚油與鎳礦等自然資源非稅特許權收入。",
    "redistributionMech": "狹窄稅基限制了普及福利擴張，政府主要透過燃料／電力補貼與針對性貧戶現金補助緩和不平等。",
    "complianceNote": "近六成非正規就業加上稅務豁免門檻較高，令政府正積極推動 Coretax 數碼稅務系統並分階段調升增值稅。"
  },
  "MEX": {
    "tax_revenue_gdp_pct": seriesByEconomy["MEX"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["MEX"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":42,"indirect":33,"social":14,"nontax":11},
    "pillarNote": "在 OECD 成員國中稅收佔 GDP 比重最低（約 17–18%，不及 OECD 平均一半），歷史上長期依賴國營石油 Pemex 收入補貼預算。",
    "redistributionMech": "低稅收令公共醫療與基建投資長期不足，近年透過擴大非繳費型全民長者退休金覆蓋基層，但仍難大幅修正高市場基尼系數。",
    "complianceNote": "全面推行電子發票 (CFDI) 有效減少大型企業逃稅，但超過半數非正規就業人口仍處於直接稅與社保徵管之外。"
  },
  "SAU": {
    "tax_revenue_gdp_pct": seriesByEconomy["SAU"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["SAU"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":18,"indirect":21,"social":6,"nontax":55},
    "pillarNote": "典型資源型財政：至今不徵收個人薪俸稅，逾半數國家財政來自石油國企股息與特許權非稅收入；2020 年將 VAT 增值稅大幅調升至 15% 以拓寬非油稅基。",
    "redistributionMech": "透過免個人所得稅、公營醫療教育免費、電水補貼及「公民帳戶」現金補助，把資源租金轉化為本國公民福利。",
    "complianceNote": "ZATCA 電子發票系統迅速落地以確保 15% VAT 徵收，但財政平衡仍高度受國際油價周期牽動。"
  },
  "ZAF": {
    "tax_revenue_gdp_pct": seriesByEconomy["ZAF"]["tax_revenue_gdp_pct"],
    "taxMissing": "",
    "indirect_tax_share_pct": seriesByEconomy["ZAF"]["indirect_tax_share_pct"],
    "indMissing": "",
    "pillars": {"direct":58,"indirect":32,"social":3,"nontax":7},
    "pillarNote": "稅收佔 GDP 約 27%（在非洲與新興市場中極高），且直接個人所得稅與企業稅佔比逾半，15% VAT 為第二大支柱。",
    "redistributionMech": "高度集中的少數正式高薪納稅人與礦業金融企業支撐龐大的社會補助（逾千萬人領取各類兒童／長者／失業補助金），但仍不足以抹平極端歷史不平等。",
    "complianceNote": "南非稅務局 (SARS) 徵管能力曾經受損後正逐步修復，惟高稅負遇上停電與貪腐問題正推高高收入專才外流。"
  }
};

export { MICRO_PPP_DATA, DEBT_ANATOMY_DATA, REGIONAL_DIVIDE_DATA, MIGRATION_TALENT_DATA, TAX_MIX_DATA };


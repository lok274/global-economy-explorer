/* Shared catalogue, reviewed identity fields and candidate indicator definitions.
 * Identity sources are scoped basic reviews, not a review of economic observations. */
const CLAIM_TYPES = {
  documented_fact: { label: '有據事實', en: 'documented_fact', desc: '可由官方統計或公開史料直接支持的記錄' },
  institutional_rule: { label: '制度規定', en: 'institutional_rule', desc: '法律、政策或行政制度的正式條文與資格規定' },
  reported_experience: { label: '經驗／調查', en: 'reported_experience', desc: '具名調查或個案反映的居民實際經驗，附代表性限制' },
  source_interpretation: { label: '來源解讀', en: 'source_interpretation', desc: '特定研究或機構對現象的分析觀點' },
  association: { label: '統計／歷史關聯', en: 'association', desc: '觀察到的相關或同期變化，不等同已證實因果' },
  supported_mechanism: { label: '有研究支持機制', en: 'supported_mechanism', desc: '有多項實證研究支持的傳導渠道，但受制度條件影響' },
  hypothesis: { label: '待驗證假設', en: 'hypothesis', desc: '推論或開放研究問題，仍存較高不確定性' },
  illustrative_case: { label: '教學示例', en: 'illustrative_case', desc: '為說明機制而設的簡化示例，與真實觀測清楚分離' }
};

const BASIC_SOURCE_CYCLE = "按法規／制度或資料版本更新；2026-12-17 覆核";
const SOURCES = Object.fromEntries([
  ["HK-CSD-GDP", "香港特別行政區政府統計處", "本地生產總值（表 310-31001）", "香港本地生產總值及相關序列", "https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001", "季度發布及修訂"],
  ["S1", "世界銀行 World Bank", "World Development Indicators (WDI)", "宏觀經濟、人口、產業、教育及基建跨國統計", "https://datatopics.worldbank.org/world-development-indicators/", "季度／年度修訂"],
  ["S2", "世界銀行 World Bank", "Country and Lending Groups（FY2027）", "按 2025 年 Atlas 方法人均 GNI 劃分收入組別；不以人均 GDP 或 PPP 判定", "https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-group", "每年 7 月更新；2026-12-17 覆核"],
  ["S3", "國際貨幣基金組織 IMF", "World Economic Outlook (WEO)", "GDP 增長、通脹、財政、對外收支實績及預測", "https://data.imf.org/datasets/WEO", "每年 4 月及 10 月"],
  ["S4", "國際貨幣基金組織 IMF", "WEO 分類與方法說明（2026-10；分類名單見 B19）", "人均收入、出口多元化與全球金融體系整合等因素；非以單一數字機械分類", "https://data.imf.org/Datasets/WEO/Frequently-Asked-Questions", "隨 WEO 修訂；2026-12-17 覆核"],
  ["S5", "國際勞工組織 ILO", "ILOSTAT 勞動力統計", "失業率、勞動參與率、就業不足與非正式就業口徑", "https://ilostat.ilo.org/topics/unemployment-and-labour-underutilization/", "季度／年度"],
  ["S6", "聯合國人口司 UN DESA", "World Population Prospects (WPP)", "人口金字塔、生育率、年齡結構與多情境人口推算", "https://population.un.org/wpp/", "每兩年修訂"],
  ["S7", "聯合國開發計劃署 UNDP", "Human Development Reports (HDI / IHDI)", "人類發展指標及其不平等調整版本", "https://hdr.undp.org/data-center/human-development-index", "年度／雙年度"],
  ["S8", "世界貿易組織 WTO", "全球貿易統計與關稅資料庫", "貨物與服務貿易、主要夥伴與市場准入", "https://data.wto.org/", "年度"],
  ["S9", "經濟合作暨發展組織 OECD", "Trade in Value Added (TiVA)", "全球價值鏈、本地與外國增加值分解", "https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html", "不定期修訂"],
  ["S10", "世界銀行 ICP", "International Comparison Program (PPP)", "購買力平價換算方法與跨國生活成本比較限制", "https://www.worldbank.org/en/brief/2021/05/18/vc-uses", "基準年週期"],
  ["S11", "美國經濟分析局 BEA", "國民帳支出法方法說明", "解釋消費、投資、政府開支及進口扣減的會計原理", "https://www.bea.gov/news/blog/2025-06-03/expenditures-approach-measuring-gdp", "方法參考"],
  ["S12", "世界銀行 WGI", "Worldwide Governance Indicators", "治理指標及估計不確定性區間（避免過度解讀微弱差距）", "https://www.worldbank.org/en/publication/worldwide-governance-indicators/documentation", "年度"],
  ["S16", "各地立法機關、憲制文件及政府公報", "官方法例與憲制條文資料庫", "制度法定資格、管轄層級劃分、生效日期與修訂沿革", "https://www.elegislation.gov.hk/", "隨法例修訂"],
  ["S18", "UNESCO / OECD / 各地教育主管部門", "Education at a Glance 及各地教育法規與課程文件", "學制架構、強迫／義務教育年限、雙軌職教、師資與共融支援制度", "https://www.oecd.org/en/publications/education-at-a-glance.html", "年度／依管轄區修訂"],
  ["S20", "WHO / European Observatory / 各地衛生及醫保部門", "Health Systems in Transition 及各地醫療法規與改革文件", "醫療融資模式、法定醫保覆蓋、基層分流、收費封頂與輪候可及性", "https://www.who.int/data/gho", "年度／依管轄區修訂"],
  ["S21", "OECD / ILO / 各地社會保障部門", "Social Protection & Health Financing Statistics", "醫療費用減免安全網、個人自付開支（OOP）結構與長照保障", "https://www.social-protection.org/", "年度／雙年度"],
  ["S22", "UN-Habitat / 各地房屋及規劃部門", "住屋與土地規劃公開法規及統計", "公營房屋、租住保障法例、土地制度及住屋負擔統計", "https://unhabitat.org/", "依管轄區修訂"],
  ["S23", "WIPO / ITU / OECD", "World Intellectual Property Report (Intangible Capital in GVCs)", "全球價值鏈中的研發專利、設計、品牌無形資產與增加值分布研究", "https://www.wipo.int/publications/en/details.jsp?id=4225", "專題研究報告"],
  ["S24", "FAO / 香港環境及生態局 (EEB) / 食安中心", "糧食供應、農產貿易與香港進口食物來源公開文件", "糧食進口依賴度、鮮活與急凍食品供應鏈及氣候產量風險", "https://www.eeb.gov.hk/", "年度／專題更新"],
  ["S25", "International IDEA / WJP / UNDRR / 聯合國條約庫", "全球憲制、司法程序保障、多邊組織與災害韌性公開資料", "法律傳統分類、行政司法救濟、國際組織參與及氣候災害風險框架", "https://www.undrr.org/", "年度／依條約與法規更新"],
  ["S26", "UNESCO / Pew Research Center / Reuters Institute", "文化遺產、宗教多元分布與數碼新聞媒體研究報告", "語言文化保育、宗教人口與政教互動、社交平台資訊消費及媒體信任結構", "https://reutersinstitute.politics.ox.ac.uk/", "年度／專題調查"],
  ["S27", "OECD / 聯合國氣候公約 (UNFCCC) / 各地長期發展藍圖", "Future of Work、AI 勞動轉型、淨零路線圖及長期規劃文件", "政策願景目標、AI 與自動化職業轉型、能源減碳路徑及人口預測不確定性", "https://www.oecd.org/en/topics/future-of-work.html", "年度／依長期政策修訂"],
  ["S28", "UN Women / ILO / OECD Time Use", "無酬照顧時間使用調查及數碼平台勞動規管資料庫", "無酬家務與照顧工時、性別時間落差、非標準合約及數碼平台零工保障條文", "https://ilostat.ilo.org/topics/informality/", "五年期／依專題調查"],
  ["B01", "印尼 BPIP 憲制文件庫", "1945 年印尼共和國憲法", "第 1、4、18 條：單一制、總統行政權與地方自治", "https://jdih.bpip.go.id/common/dokumen/the1945constitutionoftherepublicofindonesiaofficial.pdf"],
  ["B02", "歐洲中央銀行 ECB", "Bulgaria joins the euro area", "2026-01-01：保加利亞加入歐元區，歐元區增至 21 國", "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.en.html"],
  ["B03", "歐盟統計局 Eurostat", "Country codes and protocol order", "EU27_2020 地理代碼及固定成員統計口徑", "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Tutorial%3ACountry_codes_and_protocol_order"],
  ["B04", "香港特別行政區政府", "《基本法》第五章", "第 116 條：單獨關稅地區", "https://www.basiclaw.gov.hk/en/basiclaw/chapter5.html/index.html"],
  ["B05", "香港金融管理局 HKMA", "How does the LERS work?", "聯繫匯率制度及兌換保證", "https://www.hkma.gov.hk/eng/key-functions/money/linked-exchange-rate-system/how-does-the-lers-work"],
  ["B06", "新加坡總檢察署 Singapore Statutes Online", "Constitution of the Republic of Singapore", "第 3 條共和國身分及行政、國會架構", "https://sso.agc.gov.sg/Act/CONS1963?WholeDoc=1"],
  ["B07", "新加坡金融管理局 MAS", "Singapore's Monetary Policy Framework", "S$NEER 一籃子、區間及斜率架構", "https://www.mas.gov.sg/monetary-policy/singapores-monetary-policy-framework"],
  ["B08", "日本參議院", "The Constitution of Japan", "第 1、65–67 條：天皇象徵地位與議會內閣制", "https://www.sangiin.go.jp/eng/law/tcoj/index.htm"],
  ["B09", "美國政府 USA.gov", "Branches of the U.S. government", "聯邦行政、立法與司法分立", "https://www.usa.gov/branches-of-government"],
  ["B10", "美國經濟分析局 BEA", "Geographic coverage of U.S. economic accounts", "國民收入及產品帳與國際交易帳的地理覆蓋差異", "https://www.bea.gov/help/faq/1188"],
  ["B11", "中華人民共和國政府", "Constitution of the People's Republic of China", "第 1、2、3 條及國家機構章：國家性質與人民代表大會制度", "https://english.www.gov.cn/archive/lawsregulations/201911/20/content_WS5ed8856ec6d0b3f0e9499913.html"],
  ["B12", "中國國家統計局 NBS", "2025 年國民經濟和社會發展統計公報", "2025 年公報的統計涵蓋範圍及註釋", "https://www.stats.gov.cn/english/PressRelease/202602/t20260228_1962661.html?mode=light"],
  ["B13", "德國聯邦司法部法例庫", "Basic Law for the Federal Republic of Germany", "第 20、50、63 條：聯邦制度、聯邦參議院與總理選任", "https://www.gesetze-im-internet.de/englisch_gg/englisch_gg.html"],
  ["B14", "印度立法部", "Constitution of India", "第 1 條、中央及各邦立法與行政架構", "https://www.legislative.gov.in/static/uploads/2025/07/359f70a69695affb9d72f8393102bd2e.pdf"],
  ["B15", "巴西總統府法例庫", "Constituição da República Federativa do Brasil", "第 1、76 條：聯邦共和國與總統行政權", "https://www4.planalto.gov.br/legislacao/legis-federal/constituicao"],
  ["B16", "墨西哥眾議院", "Constitución Política de los Estados Unidos Mexicanos", "第 40、80 條：聯邦共和國及總統行政權", "https://www.diputados.gob.mx/sedia/sia/spi/SAPI-ASS-03-25/SAPI-ASS-03.33-25_CPEUM_2024.pdf#page=65"],
  ["B17", "沙特阿拉伯政府", "Government mechanism / Basic Law of Governance", "《基本法》第 5 條：君主制", "https://my.gov.sa/en/content/govmechanism"],
  ["B18", "南非政府", "Constitution of the Republic of South Africa — Chapter 5", "第 83–86 條：總統身分、行政權及國民議會選出機制", "https://www.gov.za/documents/constitution/constitution-republic-south-africa-1996-chapter-5-president-and-national"],
  ["B19", "國際貨幣基金組織 IMF", "World Economic Outlook, October 2026", "統計附錄表 B／C（經濟體分類）、線上附錄表 F（特別報告期間）", "https://www.imf.org/en/Publications/WEO/issues/2026/10/13/world-economic-outlook-october-2026"],
  ["B20", "印度統計及計劃執行部 MoSPI", "GDP estimates FY 2025–26 (5 June 2026)", "印度官方國民帳財政年度發表口徑", "https://www.mospi.gov.in/uploads/latestreleasesfiles/1780656381622-Press%20Note%20on%20GDP%20Estimates%20for%20Q4%202025-26%20and%20PE%20FY%202025-26_F.pdf"],
  ["B21", "EUR-Lex 歐盟法律資料庫", "Treaty on European Union, Article 5", "歐盟權限授權原則", "https://eur-lex.europa.eu/eli/treaty/teu_2016/art_5/oj/eng"],
  ["B22", "歐盟官方網站", "Facts and figures on the European Union", "27 個成員國及歐盟機構架構", "https://european-union.europa.eu/principles-countries-history/facts-and-figures-european-union_en"],
  ["B23", "香港特別行政區政府", "《基本法》第四章", "政治體制：行政長官、行政機關、立法會及司法機關", "https://www.basiclaw.gov.hk/en/basiclaw/chapter4.html"]
].map(([id, org, dataset, scope, url, cycle = BASIC_SOURCE_CYCLE]) =>
  [id, { id, org, dataset, scope, url, cycle }]
));

const CONTENT_MODULES = [
  { id: 'D01', name: '基本概況', angles: ['A01','A02','A03'], phase: 'Phase 1', short: '統計身分、經濟規模與發展分類' },
  { id: 'D02', name: '地理與環境', angles: ['B05','I34','I35','I36','X01','X02','X03','X04'], phase: 'Phase 1', short: '位置、地形、氣候與資源條件' },
  { id: 'D03', name: '歷史與文明', angles: ['A04','X05','X06','X07','X08'], phase: 'Phase 1', short: '歷史轉折、工業化與制度形成' },
  { id: 'D04', name: '政治與治理', angles: ['F21','F22','F23','F24','X09','X10','X11','X12'], phase: 'Phase 1', short: '管治架構、中央地方分工與公共財政' },
  { id: 'D05', name: '法律與權利', angles: ['X13','X14','X15','X16'], phase: 'Phase 2', short: '法律傳統、司法救濟與居留身分' },
  { id: 'D06', name: '經濟與金融', angles: ['C09','C10','C11','C12','D13','D14','D15','D16','E17','E18','E19','E20','G25','G26','G27','G28'], phase: 'Phase 1', short: '產業結構、增長周期、物價、就業與貿易' },
  { id: 'D07', name: '人口與社會', angles: ['B06','H29','H32','X17','X18','X19','X20','X21','X22','X23','X24'], phase: 'Phase 1', short: '年齡結構、老化、收入分配與社會流動' },
  { id: 'D08', name: '文化、宗教與媒體', angles: ['X25','X26','X27','X28','X29','X30','X31','X32','X47'], phase: 'Phase 1–2', short: '語言多元性、信仰傳統與資訊媒體環境' },
  { id: 'D09', name: '教育與科技', angles: ['B07','I33','X33','X34','X35','X36','X45','X46','X47','X48'], phase: 'Phase 2', short: '學制結構、技能培育與數碼生活' },
  { id: 'D10', name: '生活與城市', angles: ['B08','H30','H31','X37','X38','X39','X40','X41','X42','X43','X44'], phase: 'Phase 1', short: '住屋制度、醫療可及性與城市宜居性' },
  { id: 'D11', name: '國際關係與安全', angles: ['J37','J38','J39','X49','X50','X51','X52','X53','X54','X55','X56'], phase: 'Phase 3', short: '外交策略、區域合作與災害韌性' },
  { id: 'D12', name: '未來發展', angles: ['J40','X57','X58','X59','X60'], phase: 'Phase 4', short: '長期願景、AI 轉型與未來情境取捨' }
];

const PERSPECTIVES = [
  { id: 'default', name: '預設完整路徑', question: '從地理與歷史出發，逐步理解制度、經濟、居民生活與全球連繫。', order: ['D01','D02','D03','D04','D05','D07','D08','D06','D09','D10','D11','D12'] },
  { id: 'economist', name: '經濟學家', question: '這個經濟體如何創造與分配價值、應對周期並維持長期生產力？', order: ['D06','D01','D04','D07','D10','D02','D09','D03','D08','D05','D11','D12'] },
  { id: 'historian', name: '歷史學家', question: '哪些歷史條件、制度改革與外部衝擊塑造了今天的社會結構？', order: ['D03','D02','D04','D08','D01','D07','D06','D09','D10','D05','D11','D12'] },
  { id: 'sociologist', name: '社會學家', question: '不同群體如何生活、互動、承受壓力並取得向上流動機會？', order: ['D07','D08','D10','D01','D09','D06','D04','D03','D02','D05','D11','D12'] },
  { id: 'educator', name: '教育工作者', question: '社會如何透過學制、課程、職業教育及共融支援培育下一代？', order: ['D09','D07','D04','D10','D01','D08','D06','D03','D02','D05','D11','D12'] },
  { id: 'political', name: '政治研究者', question: '權力如何分配、公共財政如何運作，以及政策決策如何接受問責？', order: ['D04','D01','D03','D06','D07','D10','D02','D08','D09','D05','D11','D12'] },
  { id: 'resident', name: '普通居民', question: '如果我生活在這裏，住屋、通勤、醫療、工作與家庭開支是怎樣的？', order: ['D10','D07','D06','D09','D08','D01','D04','D02','D03','D05','D11','D12'] }
];

// Candidate statistical definitions and target source mappings; no sample numerical examples.
const INDICATORS = {
  "gdp_nominal": {
    "id": "gdp_nominal",
    "name": "名義 GDP 總量",
    "shortName": "名義 GDP",
    "unit": "十億美元",
    "priceBasis": "現價・市場匯率換算",
    "frequency": "年度",
    "seriesCode": "NY.GDP.MKTP.CD",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 0,
    "definition": "衡量一個經濟體於指定年度內在境內生產的所有最終貨物與服務的市場總值（以當年價格及市場匯率換算成美元）。"
  },
  "gdp_nominal_hkd": {
    "id": "gdp_nominal_hkd",
    "name": "按當時市價計算的本地生產總值（港元）",
    "shortName": "名義 GDP（港元）",
    "unit": "百萬港元",
    "priceBasis": "當時市價",
    "frequency": "年度",
    "seriesCode": "310-31001/CUR/Raw_M_hkd_d",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 0,
    "definition": "香港境內在曆年內生產的最終貨物與服務總值，以當年的市價及港元表示。"
  },
  "gdp_nominal_hkd_q": {
    "id": "gdp_nominal_hkd_q",
    "name": "季度名義 GDP（港元）",
    "shortName": "季度名義 GDP",
    "unit": "百萬港元",
    "priceBasis": "當時市價",
    "frequency": "季度",
    "seriesCode": "310-31001/CUR/Raw_M_hkd_d/Q",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 0,
    "definition": "香港按當時市價計算的單季本地生產總值，未經季節性調整或年率化。"
  },
  "gdp_real_hkd_q": {
    "id": "gdp_real_hkd_q",
    "name": "季度實質 GDP（以環比物量計算）",
    "shortName": "季度實質 GDP",
    "unit": "百萬港元",
    "priceBasis": "環比物量（2024 年參照）",
    "frequency": "季度",
    "seriesCode": "310-31001/CON/Raw_M_hkd_d/Q",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 0,
    "definition": "香港單季實質產出，以 2024 年為參照年，按環比物量計算，未經季節性調整或年率化。"
  },
  "gdp_real_hkd": {
    "id": "gdp_real_hkd",
    "name": "實質 GDP（以環比物量計算）",
    "shortName": "實質 GDP（環比物量）",
    "unit": "百萬港元",
    "priceBasis": "環比物量（2024 年參照）",
    "frequency": "年度",
    "seriesCode": "310-31001/CON/Raw_M_hkd_d",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 0,
    "definition": "以 2024 年為參照年，按環比物量計算香港本地生產總值，剔除價格變動對產出比較的影響。"
  },
  "gdp_pc_nominal_hkd": {
    "id": "gdp_pc_nominal_hkd",
    "name": "人均名義 GDP（港元）",
    "shortName": "人均名義 GDP（港元）",
    "unit": "港元",
    "priceBasis": "當時市價",
    "frequency": "年度",
    "seriesCode": "310-31001/CURPGDP/Raw_hkd_d",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 0,
    "definition": "香港政府統計處按當時市價及人口平均計算的本地生產總值，以每人港元表示。"
  },
  "gdp_pc_real_hkd": {
    "id": "gdp_pc_real_hkd",
    "name": "人均實質 GDP（以環比物量計算）",
    "shortName": "人均實質 GDP（環比物量）",
    "unit": "港元",
    "priceBasis": "環比物量（2024 年參照）",
    "frequency": "年度",
    "seriesCode": "310-31001/CONPGDP/Raw_hkd_d",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 0,
    "definition": "香港政府統計處公布的平均每人實質產出，以 2024 年為參照年，已剔除價格變動的影響。"
  },
  "gdp_pc_growth": {
    "id": "gdp_pc_growth",
    "name": "人均實質 GDP 按年增長率",
    "shortName": "人均實質 GDP 增長率",
    "unit": "%",
    "priceBasis": "不變價格・按年實質變動",
    "frequency": "年度",
    "seriesCode": "310-31001/CONPGDP/YoY_1dp_%_s",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": true,
    "decimals": 1,
    "definition": "香港政府統計處公布的人均實質本地生產總值相對上年的百分比變化，已扣除價格變動。負值代表每人平均實質產出下降。"
  },
  "gdp_pc_ppp": {
    "id": "gdp_pc_ppp",
    "name": "人均 GDP（購買力平價 PPP）",
    "shortName": "人均 GDP (PPP)",
    "unit": "國際元",
    "priceBasis": "購買力平價・現價",
    "frequency": "年度",
    "seriesCode": "NY.GDP.PCAP.PP.CD",
    "sourceId": "S10",
    "allowNegative": false,
    "decimals": 0,
    "definition": "將經濟體總產出按購買力平價（消除各國物價水平差異）調整後，除以總人口得出的平均產出。"
  },
  "gdp_growth_q": {
    "id": "gdp_growth_q",
    "name": "季度實質 GDP 按年增長率",
    "shortName": "季度實質 GDP 按年增長率",
    "unit": "%",
    "priceBasis": "環比物量（2024 年參照）・按年變動",
    "frequency": "季度",
    "seriesCode": "310-31001/CON/YoY_1dp_%_s/Q",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": true,
    "decimals": 1,
    "definition": "香港季度實質 GDP 較上年同季的百分比變動，未經季節性調整或年率化。"
  },
  "gdp_sa_qoq": {
    "id": "gdp_sa_qoq",
    "name": "經季節性調整的實質 GDP 按季變動率",
    "shortName": "實質 GDP 按季變動率（季調）",
    "unit": "%",
    "priceBasis": "環比物量（2024 年參照）・按季變動",
    "frequency": "季度",
    "seriesCode": "310-31001/SA1/QoQ_1dp_%_s",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": true,
    "decimals": 1,
    "definition": "經季節性調整的香港實質 GDP 較上一季的百分比變動，未經年率化。"
  },
  "gdp_growth": {
    "id": "gdp_growth",
    "name": "實質 GDP 增長率",
    "shortName": "實質增長率",
    "unit": "%",
    "priceBasis": "不變價格・按年實質變動",
    "frequency": "年度",
    "seriesCode": "NY.GDP.MKTP.KD.ZG",
    "sourceId": "S3",
    "allowNegative": true,
    "decimals": 1,
    "definition": "扣除價格變動（通脹或通縮）後，經濟體實質產出相對上一年的百分比變化；負值代表經濟收縮。"
  },
  "gdp_deflator": {
    "id": "gdp_deflator",
    "name": "本地生產總值內含平減物價指數",
    "shortName": "GDP 平減指數",
    "unit": "指數（2024 年＝100）",
    "priceBasis": "本地生產總值內含價格",
    "frequency": "年度",
    "seriesCode": "310-31001/DEF/Index_2024_100",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": false,
    "decimals": 1,
    "definition": "反映本地生產的最終貨物及服務整體價格水平，以 2024 年為 100。指數 100.9 表示價格水平較基準年高 0.9%。"
  },
  "gdp_deflator_yoy": {
    "id": "gdp_deflator_yoy",
    "name": "GDP 平減指數按年變動率",
    "shortName": "GDP 平減指數按年變動",
    "unit": "%",
    "priceBasis": "本地生產總值內含價格・按年變動",
    "frequency": "年度",
    "seriesCode": "310-31001/DEF/YoY_1dp_%_s",
    "sourceId": "HK-CSD-GDP",
    "allowNegative": true,
    "decimals": 1,
    "definition": "GDP 平減指數相對上年的百分比變動，反映本地產出的整體價格變化。負值表示價格下降。"
  },
  "cpi_inflation": {
    "id": "cpi_inflation",
    "name": "消費物價通脹率 (CPI)",
    "shortName": "通脹率 (CPI)",
    "unit": "%",
    "priceBasis": "消費物價指數按年變動",
    "frequency": "年度",
    "seriesCode": "FP.CPI.TOTL.ZG",
    "sourceId": "S3",
    "allowNegative": true,
    "decimals": 1,
    "definition": "代表性家庭消費籃子價格的按年變化率。正值代表物價上升，負值代表整體物價下跌（通縮）。"
  },
  "unemployment": {
    "id": "unemployment",
    "name": "失業率（ILO 標準口徑）",
    "shortName": "失業率",
    "unit": "%",
    "priceBasis": "佔總勞動人口百分比",
    "frequency": "年度",
    "seriesCode": "SL.UEM.TOTL.ZS",
    "sourceId": "S5",
    "allowNegative": false,
    "decimals": 1,
    "definition": "在參考期內沒有工作、但可隨時投入工作並積極求職的人口佔總勞動人口的比率。"
  },
  "services_share": {
    "id": "services_share",
    "name": "服務業佔 GDP 比重",
    "shortName": "服務業比重",
    "unit": "%",
    "priceBasis": "產業增加值佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "NV.SRV.TOTL.ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "批發零售、金融、專業服務、運輸、資訊科技、公共服務等第三產業增加值佔整體 GDP 的百分比。"
  },
  "gini": {
    "id": "gini",
    "name": "基尼系數（收入不平等）",
    "shortName": "基尼系數",
    "unit": "0–100 尺度",
    "priceBasis": "世界銀行 0–100 尺度（非 0–1）",
    "frequency": "不定期住戶調查",
    "seriesCode": "SI.POV.GINI",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "衡量居民收入或消費分布偏離完全平均的程度，0 表示完全平均，100 表示極端集中。本平台統一註明採用 0–100 尺度。"
  },
  "informal_employment_pct": {
    "id": "informal_employment_pct",
    "name": "非正規就業佔總就業比重（示範口徑）",
    "shortName": "非正規就業率",
    "unit": "%",
    "priceBasis": "ILO 非正式部門與未納保職位口徑",
    "frequency": "不定期／年度勞動力調查",
    "seriesCode": "EMP_NIFL_SEX_RT",
    "sourceId": "S5",
    "allowNegative": false,
    "decimals": 1,
    "definition": "缺乏正式勞動合約、法定社會保險或受薪假期保障的就業人口佔總就業人數百分比（含無註冊微企自僱與未納保散工）。"
  },
  "unpaid_care_hours": {
    "id": "unpaid_care_hours",
    "name": "女性每日無酬家務與照顧工時（示範口徑）",
    "shortName": "女性無酬照顧工時",
    "unit": "小時／日",
    "priceBasis": "時間使用調查 (Time Use Survey) 基準快照",
    "frequency": "不定期住戶時間使用調查",
    "seriesCode": "SL_DOM_TSPD_FE",
    "sourceId": "S28",
    "allowNegative": false,
    "decimals": 1,
    "definition": "成年女性平均每日投入無酬家務、育兒與長者照顧的時數（不計入 GDP 邊界，但支撐整體勞動力再生產與家庭抗風險）。"
  },
  "sme_employment_pct": {
    "id": "sme_employment_pct",
    "name": "中小企佔私營／總就業比重（示範口徑）",
    "shortName": "中小企就業佔比",
    "unit": "%",
    "priceBasis": "OECD / IFC 中小微企 (MSME) 僱傭口徑",
    "frequency": "年度／不定期企業普查",
    "seriesCode": "OECD_SDBS_SME_EMP",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "僱員人數低於當地中小企法定門檻（常見為 250 人或 50/100 人以下）之企業所吸納的就業人數佔總商業／總就業比重。"
  },
  "rd_gdp_pct": {
    "id": "rd_gdp_pct",
    "name": "研發開支佔 GDP 比重 (R&D %)",
    "shortName": "R&D 佔 GDP",
    "unit": "%",
    "priceBasis": "企業、大學及政府總研發開支 (GERD) 佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "GB.XPD.RSDV.GD.ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 2,
    "definition": "境內所有機構（私營企業、高等教育及政府科研院所）在基礎研究、應用研究與試驗開發的總支出佔 GDP 百分比。"
  },
  "electricity_price_kwh": {
    "id": "electricity_price_kwh",
    "name": "住宅平均電價（示範基準）",
    "shortName": "住宅電價",
    "unit": "美仙／度 (kWh)",
    "priceBasis": "含稅費及燃料調整之住宅終端電價（市場匯率換算）",
    "frequency": "年度",
    "seriesCode": "IEA_RES_ELEC_USD_KWH",
    "sourceId": "S10",
    "allowNegative": false,
    "decimals": 1,
    "definition": "一般家庭每消耗一度電（1 kWh）所支付的終端電價（以美仙計價），同時受發電燃料成本、電網投資、碳稅及政府補貼影響。"
  },
  "rent_to_median_wage_pct": {
    "id": "rent_to_median_wage_pct",
    "name": "主要城市一房月租佔中位數月薪比重（示範基準）",
    "shortName": "一房租薪比",
    "unit": "%",
    "priceBasis": "代表性都會區一房私宅月租 ÷ 全職中位數月薪",
    "frequency": "年度基準估算",
    "seriesCode": "CITY_1BR_RENT_WAGE_PCT",
    "sourceId": "S22",
    "allowNegative": false,
    "decimals": 1,
    "definition": "在該經濟體主要代表性都會區租住一個普通一房私人住宅單位的月租，佔當地全職受僱人士中位數月薪的百分比。"
  },
  "gov_debt_gdp_pct": {
    "id": "gov_debt_gdp_pct",
    "name": "政府總債務佔 GDP 比重（示範口徑）",
    "shortName": "政府公債佔 GDP",
    "unit": "%",
    "priceBasis": "一般政府總債務 (General Government Gross Debt) 佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "GGXWDG_NGDP",
    "sourceId": "S3",
    "allowNegative": false,
    "decimals": 1,
    "definition": "中央、地方及社會保障基金等一般政府部門未償還總債務佔名義 GDP 的百分比。"
  },
  "household_debt_gdp_pct": {
    "id": "household_debt_gdp_pct",
    "name": "家庭部門債務佔 GDP 比重（示範口徑）",
    "shortName": "家庭債務佔 GDP",
    "unit": "%",
    "priceBasis": "住戶及非營利機構未償還貸款（主要為住宅按揭與消費信貸）佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "BIS_HH_DEBT_GDP",
    "sourceId": "S3",
    "allowNegative": false,
    "decimals": 1,
    "definition": "所有住戶未償還的按揭房貸、信用卡、車貸及學生貸款總額佔名義 GDP 的百分比。"
  },
  "corporate_debt_gdp_pct": {
    "id": "corporate_debt_gdp_pct",
    "name": "非金融企業債務佔 GDP 比重（示範口徑）",
    "shortName": "企業債佔 GDP",
    "unit": "%",
    "priceBasis": "非金融企業貸款及債券餘額佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "BIS_NFC_DEBT_GDP",
    "sourceId": "S3",
    "allowNegative": false,
    "decimals": 1,
    "definition": "境內非金融企業部門透過銀行貸款與公司債券籌集的未償還債務總額佔 GDP 百分比。"
  },
  "urbanization_pct": {
    "id": "urbanization_pct",
    "name": "城鎮化率（佔總人口比重）",
    "shortName": "城鎮化率",
    "unit": "%",
    "priceBasis": "聯合國／世界銀行國家城鎮定義人口比率",
    "frequency": "年度",
    "seriesCode": "SP.URB.TOTL.IN.ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "居住於各經濟體官方界定之城鎮或都會區的人口佔總人口百分比。"
  },
  "regional_gap_ratio": {
    "id": "regional_gap_ratio",
    "name": "區域人均產出落差倍數（最富／最貧省邦，示範口徑）",
    "shortName": "區域落差倍數",
    "unit": "倍 (x)",
    "priceBasis": "一級行政區／省邦最高人均 GDP ÷ 最低人均 GDP（剔除微型飛地／首都特區異常值或註明口徑）",
    "frequency": "年度／基準彙編",
    "seriesCode": "OECD_TL2_DISPERSION",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "同一經濟體內部經濟產出最高與最低一級行政區（省／邦／州）之間的人均 GDP 倍數，用於衡量內部空間發展極化程度。"
  },
  "immigrant_share_pct": {
    "id": "immigrant_share_pct",
    "name": "國際移民存量佔總人口比重（示範口徑）",
    "shortName": "國際移民佔比",
    "unit": "%",
    "priceBasis": "UN DESA 國際移民存量（境外出生或非公民居留人口）佔總人口比率",
    "frequency": "五年期基準／年度推算",
    "seriesCode": "SM.POP.TOTL.ZS",
    "sourceId": "S6",
    "allowNegative": false,
    "decimals": 1,
    "definition": "居於該經濟體內的國際移民（依各國口徑為境外出生人口或非公民外籍居留人口，含永久居民、專才及合約移工）佔總人口百分比。"
  },
  "remittances_gdp_pct": {
    "id": "remittances_gdp_pct",
    "name": "個人僑匯流入佔 GDP 比重",
    "shortName": "僑匯佔 GDP",
    "unit": "%",
    "priceBasis": "國際收支平衡表個人匯入款項 (Personal Remittances Received) 佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "BX.TRF.PWKR.DT.GD.ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 2,
    "definition": "海外工作國民及僑民匯回本國家庭的個人轉帳與跨境僱員報酬總額佔本國名義 GDP 的百分比。"
  },
  "tax_revenue_gdp_pct": {
    "id": "tax_revenue_gdp_pct",
    "name": "一般政府稅收（含強制社保）佔 GDP 比重（示範口徑）",
    "shortName": "稅收佔 GDP",
    "unit": "%",
    "priceBasis": "OECD Revenue Statistics / IMF GFS 總稅收及社會保障供款佔 GDP 比率",
    "frequency": "年度",
    "seriesCode": "OECD_REV_TAX_GDP",
    "sourceId": "S3",
    "allowNegative": false,
    "decimals": 1,
    "definition": "中央及地方政府徵收的所得稅、企業稅、消費稅、財產稅及強制性社會保險供款總和佔名義 GDP 的百分比。"
  },
  "indirect_tax_share_pct": {
    "id": "indirect_tax_share_pct",
    "name": "貨物及服務間接稅佔總稅收比重（示範口徑）",
    "shortName": "間接消費稅佔比",
    "unit": "%",
    "priceBasis": "VAT / GST / 關稅及消費稅佔一般政府總稅收（含社保）比率",
    "frequency": "年度",
    "seriesCode": "OECD_REV_5000_SHARE",
    "sourceId": "S3",
    "allowNegative": false,
    "decimals": 1,
    "definition": "增值稅 (VAT)、商品及服務稅 (GST)、營業稅、關稅及煙酒燃油消費稅佔總稅收的百分比。"
  },
  "co2_prod_per_capita": {
    "id": "co2_prod_per_capita",
    "name": "生產端人均二氧化碳排放（示範口徑）",
    "shortName": "生產端人均碳排",
    "unit": "公噸 CO₂／人",
    "priceBasis": "領土生產端化石燃料燃燒與水泥工業排放 ÷ 總人口",
    "frequency": "年度",
    "seriesCode": "GCB_PROD_CO2_PC",
    "sourceId": "S27",
    "allowNegative": false,
    "decimals": 1,
    "definition": "按《聯合國氣候變化綱要公約》領土原則計算：境內發電、製造業、交通及建築產生的直接 CO₂ 排放除以常住人口。"
  },
  "co2_cons_per_capita": {
    "id": "co2_cons_per_capita",
    "name": "消費端人均二氧化碳排放（含隱含碳，示範口徑）",
    "shortName": "消費端人均碳排",
    "unit": "公噸 CO₂／人",
    "priceBasis": "生產端碳排 ＋ 進口商品隱含碳 − 出口商品隱含碳（MRIO 調整）",
    "frequency": "年度（滯後 1–2 年）",
    "seriesCode": "GCB_CONS_CO2_PC",
    "sourceId": "S27",
    "allowNegative": false,
    "decimals": 1,
    "definition": "經多區域投入產出表 (MRIO) 調整貿易隱含碳後，由本地最終居民與政府消費實際引致的全球 CO₂ 排放量（除以總人口）。"
  },
  "financial_account_pct": {
    "id": "financial_account_pct",
    "name": "成年人金融帳戶／移動支付持有率（示範口徑）",
    "shortName": "金融帳戶普及率",
    "unit": "%",
    "priceBasis": "世界銀行 Global Findex (15歲+ 擁有銀行或移動貨幣帳戶比率)",
    "frequency": "每三年基準調查",
    "seriesCode": "FX.OWN.TOTL.ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "15 歲及以上人口中，於正規金融機構（銀行／信用社）或受監管移動貨幣服務擁有個人或聯名帳戶的百分比。"
  },
  "egov_index": {
    "id": "egov_index",
    "name": "聯合國電子政務發展指數 (EGDI，示範口徑)",
    "shortName": "電子政務指數",
    "unit": "0–1 尺度",
    "priceBasis": "UN DESA 線上服務 (OSI)＋電訊基建 (TII)＋人力資本 (HCI) 綜合尺度",
    "frequency": "雙年度 (偶數年)",
    "seriesCode": "UN_EGOV_EGDI",
    "sourceId": "S6",
    "allowNegative": false,
    "decimals": 2,
    "definition": "聯合國經濟和社會事務部每兩年評估一次的公共部門數碼化能力綜合指數（0 至 1，愈接近 1 代表線上政務、數碼身分與寬頻可及性愈高）。"
  },
  "food_self_sufficiency_pct": {
    "id": "food_self_sufficiency_pct",
    "name": "糧食熱量自給率（示範基準）",
    "shortName": "糧食自給率",
    "unit": "%",
    "priceBasis": "本地農產熱量產出 ÷ 境內總糧食熱量消費（>100% 為淨糧食出口國）",
    "frequency": "年度基準",
    "seriesCode": "FAO_CALORIE_SSR",
    "sourceId": "S24",
    "allowNegative": false,
    "decimals": 0,
    "definition": "一個經濟體境內生產的食物總熱量佔本地居民總食物熱量需求的百分比；超過 100% 表示具淨出口盈餘，低於 30% 表示高度依賴進口糧食。"
  },
  "energy_import_dep_pct": {
    "id": "energy_import_dep_pct",
    "name": "能源淨進口依賴度（負值為淨出口）",
    "shortName": "能源淨進口率",
    "unit": "%",
    "priceBasis": "(總能源進口 − 出口) ÷ 總一次能源供應 (TPES)；負值代表淨出口國",
    "frequency": "年度",
    "seriesCode": "EG.IMP.CONS.ZS",
    "sourceId": "S1",
    "allowNegative": true,
    "decimals": 1,
    "definition": "淨進口一次能源（原油、天然氣、煤炭及電力）佔境內總能源消費的百分比；正值越高代表越依賴海外能源輸入，負值代表淨能源出口國。"
  },
  "annual_work_hours": {
    "id": "annual_work_hours",
    "name": "每名就業者年平均實際工時（示範口徑）",
    "shortName": "年平均工時",
    "unit": "小時／年",
    "priceBasis": "全體就業者（含全職與兼職）年度實際工作總時數 ÷ 就業人數",
    "frequency": "年度",
    "seriesCode": "OECD_AV_AN_HRS",
    "sourceId": "S5",
    "allowNegative": false,
    "decimals": 0,
    "definition": "一名就業者於全年實際投入工作的總時數（已扣除法定公眾假期、有薪年假、病假並計入加班工時）。"
  },
  "solo_household_pct": {
    "id": "solo_household_pct",
    "name": "單人獨居住戶佔總住戶比重（示範口徑）",
    "shortName": "單人獨居戶佔比",
    "unit": "%",
    "priceBasis": "人口普查／住戶調查一人住戶佔全體家庭住戶百分比",
    "frequency": "普查／年度基準",
    "seriesCode": "UN_SOLO_HH_PCT",
    "sourceId": "S6",
    "allowNegative": false,
    "decimals": 1,
    "definition": "僅由一名成員組成的住戶（含單身青年、離婚人士與獨居長者）佔所有一般住戶的百分比。"
  },
  "cpi_score": {
    "id": "cpi_score",
    "name": "清廉感知指數（CPI，0–100 分，示範口徑）",
    "shortName": "清廉感知指數 (CPI)",
    "unit": "分 (0–100)",
    "priceBasis": "Transparency International 專家與商界對公部門廉潔度綜合評分",
    "frequency": "年度",
    "seriesCode": "TI_CPI_SCORE",
    "sourceId": "S25",
    "allowNegative": false,
    "decimals": 0,
    "definition": "彙總多項國際機構與商界調查，衡量公部門貪腐感知程度（0 分代表高度貪腐，100 分代表極度廉潔）。"
  },
  "wjp_rule_of_law": {
    "id": "wjp_rule_of_law",
    "name": "世界正義工程法治指數（WJP Rule of Law，0–1 分，示範口徑）",
    "shortName": "WJP 法治指數",
    "unit": "指數 (0–1)",
    "priceBasis": "World Justice Project 綜合權力制約、廉潔、秩序與民事司法執行評分",
    "frequency": "年度（部分經濟體間斷）",
    "seriesCode": "WJP_ROL_INDEX",
    "sourceId": "S25",
    "allowNegative": false,
    "decimals": 2,
    "definition": "透過一般民眾與法律從業者問卷，衡量政府權力受限、無貪腐、基本權利、秩序安全、監管執行及民事／刑事司法效率（0 至 1 分）。"
  },
  "pension_replacement_pct": {
    "id": "pension_replacement_pct",
    "name": "強制性退休金淨替代率（%，示範口徑）",
    "shortName": "退休金淨替代率",
    "unit": "%",
    "priceBasis": "OECD Pensions at a Glance / World Bank 稅後強制性養老金佔退休前淨收入比例（中等收入全職基準）",
    "frequency": "雙年度／年度基準",
    "seriesCode": "OECD_PENSION_NRR",
    "sourceId": "S21",
    "allowNegative": false,
    "decimals": 1,
    "definition": "一名領取平均工資、完整職業生涯均參加強制性公共或職業退休金計劃的勞動者，退休後每月可得稅後養老金佔退休前淨工資的百分比。"
  },
  "elderly_pension_coverage_pct": {
    "id": "elderly_pension_coverage_pct",
    "name": "65 歲以上人口領取養老金覆蓋率（%，示範口徑）",
    "shortName": "65+ 養老金覆蓋率",
    "unit": "%",
    "priceBasis": "ILO World Social Protection 領取至少一項定期養老金（含繳費型與非繳費型津貼）的達齡長者比例",
    "frequency": "雙年度／基準調查（部分年份缺值）",
    "seriesCode": "ILO_PENSION_COV_65",
    "sourceId": "S21",
    "allowNegative": false,
    "decimals": 1,
    "definition": "已達法定退休年齡或 65 歲以上長者中，實際正領取定期公共、職業或社會養老金（含最低生活保障／長者生活津貼）的人口百分比。"
  },
  "policy_rate_pct": {
    "id": "policy_rate_pct",
    "name": "央行基準政策利率（年末，%，示範口徑）",
    "shortName": "央行政策利率",
    "unit": "%",
    "priceBasis": "各經濟體貨幣當局年末目標政策利率（如聯邦基金利率上限、ECB 存款便利、HKMA 基本利率、日本無擔保隔夜拆借）",
    "frequency": "年度（年末基準）",
    "seriesCode": "BIS_POLICY_RATE_EOP",
    "sourceId": "S5",
    "allowNegative": true,
    "decimals": 2,
    "definition": "貨幣當局用於調控短期流動性與錨定市場息口的基準政策利率；聯繫匯率地區（如香港、沙地）隨美元基準利率同步調整。"
  },
  "fx_reserves_gdp_pct": {
    "id": "fx_reserves_gdp_pct",
    "name": "外匯及黃金儲備佔 GDP 比重（%，示範口徑）",
    "shortName": "外匯儲備／GDP",
    "unit": "%",
    "priceBasis": "IMF / World Bank 年末官方總儲備（含黃金與特別提款權 SDR）佔名義 GDP 百分比",
    "frequency": "年度",
    "seriesCode": "WB_FI_RES_TOTL_GDP",
    "sourceId": "S5",
    "allowNegative": false,
    "decimals": 1,
    "definition": "貨幣當局持有的外幣資產、黃金儲備及 IMF 頭寸總和佔當年名義 GDP 的百分比，反映捍衛匯率與應對資本外流的緩衝厚度。"
  },
  "nonlife_insurance_gdp_pct": {
    "id": "nonlife_insurance_gdp_pct",
    "name": "非壽險（產險）保費佔 GDP 比重（%，示範口徑）",
    "shortName": "非壽險保費／GDP",
    "unit": "%",
    "priceBasis": "Swiss Re Sigma 財產、意外、商業及農業非壽險直接保費總額佔名義 GDP 百分比",
    "frequency": "年度",
    "seriesCode": "SWISSRE_NONLIFE_PEN",
    "sourceId": "S25",
    "allowNegative": false,
    "decimals": 2,
    "definition": "衡量一個經濟體透過商業與合作社產險市場分散財產、汽車、健康（部分地區）與自然災害風險的深度。"
  },
  "natcat_protection_gap_pct": {
    "id": "natcat_protection_gap_pct",
    "name": "天災經濟損失未投保「保護缺口」（%，示範口徑）",
    "shortName": "天災未投保缺口",
    "unit": "%",
    "priceBasis": "Swiss Re / UNDRR 重大自然災害直接經濟損失中未獲商業或公共保險賠付的比例",
    "frequency": "年度（無巨災／欠樣本年份保留 null）",
    "seriesCode": "SWISSRE_NATCAT_GAP",
    "sourceId": "S25",
    "allowNegative": false,
    "decimals": 1,
    "definition": "當年自然災害（颱風、洪水、地震、山火、乾旱）直接經濟損失總額中，由政府財政、家庭或企業自行承擔而未獲保險理賠的百分比。"
  },
  "hale_years": {
    "id": "hale_years",
    "name": "健康預期壽命 HALE（歲，示範口徑）",
    "shortName": "健康預期壽命 (HALE)",
    "unit": "歲",
    "priceBasis": "WHO Global Health Observatory 出生時預期能維持完全健康、無嚴重失能及慢性病痛的年數",
    "frequency": "基準更新／年度推算（部分年份缺值）",
    "seriesCode": "WHO_HALE_BIRTH",
    "sourceId": "S21",
    "allowNegative": false,
    "decimals": 1,
    "definition": "扣除各年齡層患病、失能與精神健康損耗權重後，一名新生兒預期可享有的「完全健康壽命」總年數。"
  },
  "unhealthy_years_gap": {
    "id": "unhealthy_years_gap",
    "name": "帶病／失能生存年數（預期壽命 − HALE，年，示範口徑）",
    "shortName": "帶病失能年數",
    "unit": "年",
    "priceBasis": "WHO 出生時總預期壽命 (LE) 減去健康預期壽命 (HALE) 之差值",
    "frequency": "基準更新／年度推算（部分年份缺值）",
    "seriesCode": "WHO_LE_HALE_GAP",
    "sourceId": "S21",
    "allowNegative": false,
    "decimals": 1,
    "definition": "平均每個居民一生中預期需要帶著慢性病、行動不便、認知障礙或精神困擾度過的年數。"
  },
  "basic_research_share_pct": {
    "id": "basic_research_share_pct",
    "name": "基礎研究佔全國 R&D 經費比重（%，示範口徑）",
    "shortName": "基礎研究佔 R&D",
    "unit": "%",
    "priceBasis": "UNESCO UIS / OECD Frascati 基礎研究（純科學探索與未預設商業應用）佔總研發支出 GERD 百分比",
    "frequency": "年度／雙年度基準（部分經濟體間斷）",
    "seriesCode": "OECD_GERD_BASIC_PCT",
    "sourceId": "S23",
    "allowNegative": false,
    "decimals": 1,
    "definition": "全社會研發總開支中，用於探索自然科學、數學與基礎原理（不直接以特定商業產品為目標）的經費佔比。"
  },
  "ip_net_receipts_gdp_pct": {
    "id": "ip_net_receipts_gdp_pct",
    "name": "知識產權使用費淨收支佔 GDP 比重（%，示範口徑）",
    "shortName": "IP 淨收支／GDP",
    "unit": "%",
    "priceBasis": "World Bank / IMF 國際收支「知識產權使用費收入減支出」淨額佔名義 GDP 百分比",
    "frequency": "年度",
    "seriesCode": "WB_BM_GSR_ROYL_NET_GDP",
    "sourceId": "S23",
    "allowNegative": true,
    "decimals": 2,
    "definition": "跨國專利、晶片架構、軟件授權、商標與版權的淨跨境收費；正值代表技術與品牌淨輸出收租國，負值代表技術淨授權進口國。"
  },
  "tertiary_attainment_25_34_pct": {
    "id": "tertiary_attainment_25_34_pct",
    "name": "25–34 歲高等教育（大專以上）學歷佔比（%，示範口徑）",
    "shortName": "25–34 歲高教佔比",
    "unit": "%",
    "priceBasis": "OECD Education at a Glance / UNESCO ISCED 5–8 學歷（副學士、學士、碩博）佔 25–34 歲人口比例",
    "frequency": "年度／普查基準",
    "seriesCode": "OECD_TERTIARY_25_34",
    "sourceId": "S27",
    "allowNegative": false,
    "decimals": 1,
    "definition": "衡量青年壯年人口中完成專上／大學或高等職業文憑的比例，反映高教普及程度與文憑供給量。"
  },
  "youth_neet_pct": {
    "id": "youth_neet_pct",
    "name": "青年 NEET 比例（15–24 歲既無就業亦無就學／培訓，%，示範口徑）",
    "shortName": "青年 NEET 比例",
    "unit": "%",
    "priceBasis": "ILOSTAT 15–24 歲人口中既不在業、亦不在校或接受職業培訓者的百分比",
    "frequency": "年度（部分經濟體未發布保留 null）",
    "seriesCode": "ILO_YOUTH_NEET_PCT",
    "sourceId": "S27",
    "allowNegative": false,
    "decimals": 1,
    "definition": "比傳統「青年失業率」更全面捕捉青年勞動力脫節（含放棄求職者與非正規待業者）的核心指標。"
  },
  "female_lfp_pct": {
    "id": "female_lfp_pct",
    "name": "女性勞動參與率（15 歲以上，%，示範口徑）",
    "shortName": "女性勞動參與率",
    "unit": "%",
    "priceBasis": "ILOSTAT / World Bank 15 歲以上女性人口中正從事或積極尋找有酬工作的比例",
    "frequency": "年度",
    "seriesCode": "ILO_FLFP_15PLUS",
    "sourceId": "S28",
    "allowNegative": false,
    "decimals": 1,
    "definition": "衡量女性進入有酬勞動市場的廣度（含受僱、自僱及非正規有酬勞動，但不計無酬家務與照顧）。"
  },
  "female_management_pct": {
    "id": "female_management_pct",
    "name": "女性擔任管理／高級領導職位佔比（%，示範口徑）",
    "shortName": "女性管理層佔比",
    "unit": "%",
    "priceBasis": "ILOSTAT ISCO-08 第一類（高階行政、企業總監及中層經理）職位中女性所佔百分比",
    "frequency": "年度（部分經濟體未拆細保留 null）",
    "seriesCode": "ILO_FEM_MGMT_PCT",
    "sourceId": "S28",
    "allowNegative": false,
    "decimals": 1,
    "definition": "衡量女性突破職場「玻璃天花板」與育兒職涯懲罰、晉升至企業與機構決策管理層的比例。"
  },
  "vehicles_per_1000": {
    "id": "vehicles_per_1000",
    "name": "每千人四輪機動車保有量（輛／千人，示範口徑）",
    "shortName": "每千人機動車量",
    "unit": "輛／千人",
    "priceBasis": "OICA / IRF / 各地運輸部門登記在途四輪乘用及商用機動車除以常住人口（不含兩輪電單車）",
    "frequency": "年度",
    "seriesCode": "OICA_VEH_PER_1000",
    "sourceId": "S22",
    "allowNegative": false,
    "decimals": 0,
    "definition": "每 1,000 名居民平均擁有的四輪汽車（私家車、貨車及巴士）數量，衡量城市空間對私家車的結構性依賴程度。"
  },
  "ev_sales_share_pct": {
    "id": "ev_sales_share_pct",
    "name": "電動車（BEV＋PHEV）佔新乘用車銷量比重（%，示範口徑）",
    "shortName": "新車 EV 銷量佔比",
    "unit": "%",
    "priceBasis": "IEA Global EV Outlook / 各地汽車工業協會純電動 (BEV) 與插電混能 (PHEV) 佔新登記私家車百分比",
    "frequency": "年度（部分早年未單列保留 null）",
    "seriesCode": "IEA_EV_SALES_SHARE",
    "sourceId": "S27",
    "allowNegative": false,
    "decimals": 1,
    "definition": "當年新售出或首次登記的乘用車中，可外接充電的新能源車（純電車及插電混能車，不含傳統油電混能 HEV）所佔百分比。"
  },
  "household_cons_gdp_pct": {
    "id": "household_cons_gdp_pct",
    "name": "居民最終消費支出佔 GDP 比重（%，示範口徑）",
    "shortName": "居民消費／GDP",
    "unit": "%",
    "priceBasis": "World Bank / IMF 國民經濟核算居民及非營利服務機構最終消費支出佔名義 GDP 百分比",
    "frequency": "年度",
    "seriesCode": "WB_NE_CON_PRVT_ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "衡量一個經濟體的 GDP 中有多少比例來自本地家庭的日常商品與服務消費（含估算自有住房租金）。"
  },
  "gross_savings_gdp_pct": {
    "id": "gross_savings_gdp_pct",
    "name": "國民總儲蓄率佔 GDP 比重（%，示範口徑）",
    "shortName": "國民總儲蓄／GDP",
    "unit": "%",
    "priceBasis": "World Bank 國民總收入減去總消費加淨轉移後的總儲蓄（含家庭、企業留存利潤與政府）佔 GDP 百分比",
    "frequency": "年度",
    "seriesCode": "WB_NY_GNS_ICTR_ZS",
    "sourceId": "S1",
    "allowNegative": false,
    "decimals": 1,
    "definition": "全經濟體未用於當期消費而留存作資本形成或對外淨貸出的資源總和佔 GDP 比例，與投資率之差即為經常帳順逆差（S − I = CA）。"
  }
};

const BASIC_INFO_REVIEW_DATE = '2026-12-17';
const YEARS = [2019, 2020, 2021, 2022, 2023, 2024];


const ECONOMY_IDENTITIES = [
  {
    "id": "HKG",
    "name": "香港",
    "enName": "Hong Kong SAR",
    "aliases": [
      "港",
      "HK",
      "香港特別行政區",
      "Hong Kong"
    ],
    "entityType": "economy",
    "entityTypeLabel": "特別行政區經濟體",
    "politicalSystem": "中華人民共和國香港特別行政區；在《基本法》框架下實行「一國兩制」，以行政長官為首的行政機關與立法會按法定權限運作。",
    "basicSourceIds": [
      "B04",
      "B05",
      "B23",
      "B19",
      "S2",
      "S4"
    ],
    "region": "東亞及東南亞",
    "incomeGroup": "高收入",
    "imfGroup": "先進經濟體",
    "currency": "港元（HKD；聯繫匯率制度，7.75–7.85 港元兌 1 美元的兌換保證）",
    "scopeNote": "中華人民共和國香港特別行政區（HKG）；《基本法》第 116 條訂明香港為單獨關稅地區。跨國統計通常另列香港，使用前須確認系列覆蓋範圍。",
    "fiscalNote": "一般宏觀統計採曆年；政府財政年度為 4 月至翌年 3 月（IMF WEO 統計附錄表 F）。",
    "mapPos": {
      "x": 752,
      "y": 215
    },
    "colorVar": "--chart-1"
  },
  {
    "id": "SGP",
    "name": "新加坡",
    "enName": "Singapore",
    "aliases": [
      "獅城",
      "SG",
      "星洲",
      "Singapore"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權城市國家（共和國）",
    "politicalSystem": "單一制議會共和國；總統為國家元首，內閣向國會負責。",
    "basicSourceIds": [
      "B06",
      "B07",
      "B19",
      "S2",
      "S4"
    ],
    "region": "東亞及東南亞",
    "incomeGroup": "高收入",
    "imfGroup": "先進經濟體",
    "currency": "新加坡元（SGD；以名義有效匯率籃子、波幅區間及斜率管理，非固定掛鈎單一貨幣）",
    "scopeNote": "新加坡共和國（SGP）；人口、就業及人均指標須分辨公民、永久居民與非居民的統計口徑。",
    "fiscalNote": "一般宏觀統計採曆年；政府財政年度為 4 月至翌年 3 月（IMF WEO 統計附錄表 F）。",
    "mapPos": {
      "x": 728,
      "y": 274
    },
    "colorVar": "--chart-2"
  },
  {
    "id": "JPN",
    "name": "日本",
    "enName": "Japan",
    "aliases": [
      "日",
      "JP",
      "Japan",
      "日本國"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（君主立憲制）",
    "politicalSystem": "議會內閣制；依憲法，天皇為國家及國民統合的象徵，內閣向國會負集體責任。",
    "basicSourceIds": [
      "B08",
      "S2",
      "S4",
      "B19"
    ],
    "region": "東亞及東南亞",
    "incomeGroup": "高收入",
    "imfGroup": "先進經濟體",
    "currency": "日圓 (JPY，自由浮動)",
    "scopeNote": "日本國（JPN）；國民經濟核算、人口統計與政府財政期間須分開確認。",
    "fiscalNote": "多數跨國經濟指標採曆年；政府財政年度為 4 月 1 日至翌年 3 月 31 日。",
    "mapPos": {
      "x": 816,
      "y": 175
    },
    "colorVar": "--chart-3"
  },
  {
    "id": "USA",
    "name": "美國",
    "enName": "United States",
    "aliases": [
      "美",
      "US",
      "USA",
      "United States"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（聯邦共和國）",
    "politicalSystem": "聯邦總統制共和國；聯邦行政、立法與司法分立，州政府亦有各自的法定權限。",
    "basicSourceIds": [
      "B09",
      "B10",
      "S2",
      "S4",
      "B19"
    ],
    "region": "美洲",
    "incomeGroup": "高收入",
    "imfGroup": "先進經濟體",
    "currency": "美元 (USD，主要國際儲備貨幣)",
    "scopeNote": "美利堅合眾國（USA）；BEA 國民收入及產品帳主要涵蓋 50 州、哥倫比亞特區及特定海外政府設施，不含波多黎各等屬地；國際交易帳等其他系列的範圍可能不同。",
    "fiscalNote": "宏觀統計採曆年；聯邦政府財政年度為 10 月 1 日至翌年 9 月 30 日。",
    "mapPos": {
      "x": 218,
      "y": 175
    },
    "colorVar": "--chart-4"
  },
  {
    "id": "CHN",
    "name": "中國",
    "enName": "China",
    "aliases": [
      "中國內地",
      "CN",
      "China",
      "中華人民共和國"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（內地統計口徑）",
    "politicalSystem": "中華人民共和國；依憲法為社會主義國家，實行人民代表大會制度及單一制國家架構。",
    "basicSourceIds": [
      "B11",
      "B12",
      "S2",
      "S4",
      "B19"
    ],
    "region": "東亞及東南亞",
    "incomeGroup": "中高收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "人民幣 (CNY，有管理浮動)",
    "scopeNote": "中國（CHN）在本平台指中國內地統計口徑。中國國家統計局 2025 年國民經濟和社會發展統計公報，除特別註明外，不包括香港、澳門及台灣的數據。不同資料庫仍須逐系列確認。",
    "fiscalNote": "一般年度宏觀統計採曆年；各地方與調查系列須核對其定義。",
    "mapPos": {
      "x": 730,
      "y": 178
    },
    "colorVar": "--chart-5"
  },
  {
    "id": "DEU",
    "name": "德國",
    "enName": "Germany",
    "aliases": [
      "德",
      "DE",
      "Germany",
      "德意志聯邦共和國"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（聯邦共和國／歐盟成員）",
    "politicalSystem": "聯邦議會共和國；聯邦議院選出總理，聯邦參議院代表各州參與聯邦立法。",
    "basicSourceIds": [
      "B13",
      "B02",
      "B03",
      "S2",
      "S4",
      "B19"
    ],
    "region": "歐洲",
    "incomeGroup": "高收入",
    "imfGroup": "先進經濟體",
    "currency": "歐元 (EUR，歐元區共同貨幣)",
    "scopeNote": "德意志聯邦共和國（DEU）；16 個聯邦州，屬歐盟與歐元區。不得將德國與含德國的 EU-27 聚合數據重複加總。",
    "fiscalNote": "一般年度宏觀統計採曆年；各資料系列仍須確認期間。",
    "mapPos": {
      "x": 505,
      "y": 138
    },
    "colorVar": "--chart-6"
  },
  {
    "id": "IND",
    "name": "印度",
    "enName": "India",
    "aliases": [
      "印",
      "IN",
      "India"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（聯邦共和國）",
    "politicalSystem": "聯邦議會共和國；憲法第 1 條將印度界定為邦的聯盟，中央與各邦的權限依憲法分配。",
    "basicSourceIds": [
      "B14",
      "B19",
      "B20",
      "S2",
      "S4"
    ],
    "region": "南亞",
    "incomeGroup": "中低收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "印度盧比 (INR)",
    "scopeNote": "印度共和國（IND）；聯邦與邦級統計須區分。國民帳採財政年度（4 月至翌年 3 月），不可直接當作相同曆年比較。",
    "fiscalNote": "印度官方 GDP 及 IMF WEO 國民帳採 4 月至翌年 3 月財政年度；網站 2019–2024 為歷史示範標籤，不能視為已核實的年度實績。",
    "mapPos": {
      "x": 648,
      "y": 226
    },
    "colorVar": "--chart-2"
  },
  {
    "id": "BRA",
    "name": "巴西",
    "enName": "Brazil",
    "aliases": [
      "巴",
      "BR",
      "Brazil"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（聯邦共和國）",
    "politicalSystem": "聯邦總統制共和國；1988 年憲法第 1 條界定巴西為由州、市及聯邦區組成的聯邦共和國。",
    "basicSourceIds": [
      "B15",
      "S2",
      "S4",
      "B19"
    ],
    "region": "美洲",
    "incomeGroup": "中高收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "巴西雷亞爾 (BRL，浮動匯率)",
    "scopeNote": "巴西聯邦共和國（BRA）；全國、各州及市級統計的範圍須分開確認。",
    "fiscalNote": "一般年度宏觀統計採曆年；個別調查及資料系列須確認期間。",
    "mapPos": {
      "x": 334,
      "y": 318
    },
    "colorVar": "--chart-1"
  },
  {
    "id": "EUU",
    "name": "歐盟（27 國聚合）",
    "enName": "European Union (EU-27)",
    "aliases": [
      "EU",
      "歐盟",
      "European Union",
      "EU-27"
    ],
    "entityType": "regional_aggregate",
    "entityTypeLabel": "區域經濟聚合（27 成員國）",
    "politicalSystem": "歐盟是由 27 個主權成員國組成、依條約行使授權權力的區域組織，並非主權國家或單一聯邦政府。",
    "basicSourceIds": [
      "B02",
      "B03",
      "B21",
      "B22"
    ],
    "region": "歐洲",
    "incomeGroup": "不適用（區域聚合）",
    "imfGroup": "不適用（區域聚合）",
    "currency": "歐元（21 個成員國）及 6 種非歐元成員國貨幣（2026-01-01 起）",
    "scopeNote": "EU-27（本平台區域聚合）；Eurostat 的 EU27_2020 指固定的英國脫歐後 27 國組成，與按歷年成員範圍計算的序列有別。各來源須確認組成，不得與成員國（如德國）重複加總。",
    "fiscalNote": "一般年度宏觀統計採曆年；各成員國財政制度與來源期間須個別核對。",
    "mapPos": {
      "x": 486,
      "y": 158
    },
    "colorVar": "--chart-3"
  },
  {
    "id": "IDN",
    "name": "印尼",
    "enName": "Indonesia",
    "aliases": [
      "印度尼西亞",
      "ID",
      "Indonesia",
      "雅加達"
    ],
    "entityType": "economy",
    "entityTypeLabel": "群島單一制共和國（地方分權）",
    "politicalSystem": "單一制總統共和國；《1945 年憲法》第 1 條明定單一制共和國，第 18 條規定省、縣及市的地方自治。地方分權並不構成聯邦制。",
    "basicSourceIds": [
      "B01",
      "S2",
      "S4",
      "B19"
    ],
    "region": "東亞及東南亞",
    "incomeGroup": "中高收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "印尼盾 (IDR)",
    "scopeNote": "印度尼西亞共和國（IDN）；主權群島國家，按憲法設置省、縣及市地方政府；統計須留意群島間及地方行政區差異。",
    "fiscalNote": "一般年度宏觀統計採曆年；個別資料系列須確認期間。",
    "mapPos": {
      "x": 752,
      "y": 292
    },
    "colorVar": "--chart-3"
  },
  {
    "id": "MEX",
    "name": "墨西哥",
    "enName": "Mexico",
    "aliases": [
      "墨",
      "MX",
      "Mexico"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（聯邦共和國）",
    "politicalSystem": "聯邦總統制共和國；憲法第 40 條規定共和、代表、民主、世俗及聯邦制的國家架構。",
    "basicSourceIds": [
      "B16",
      "S2",
      "S4",
      "B19"
    ],
    "region": "美洲",
    "incomeGroup": "中高收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "墨西哥比索 (MXN，浮動匯率)",
    "scopeNote": "墨西哥合眾國（MEX）；31 州及墨西哥城，聯邦與地方統計須區分。",
    "fiscalNote": "一般年度宏觀統計採曆年；個別資料系列須確認期間。",
    "mapPos": {
      "x": 205,
      "y": 215
    },
    "colorVar": "--chart-4"
  },
  {
    "id": "SAU",
    "name": "沙特阿拉伯",
    "enName": "Saudi Arabia",
    "aliases": [
      "沙地阿拉伯",
      "沙烏地阿拉伯",
      "SA",
      "Saudi Arabia",
      "利雅得"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（王國／君主制）",
    "politicalSystem": "君主制；《基本法》第 5 條規定王國的政府體制為君主制。",
    "basicSourceIds": [
      "B17",
      "S2",
      "S4",
      "B19"
    ],
    "region": "中東及北非",
    "incomeGroup": "高收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "沙特里亞爾 (SAR，與美元固定掛鈎 3.75)",
    "scopeNote": "沙特阿拉伯王國（SAU）；人口、就業及居民福利統計需區分沙特公民與非公民。",
    "fiscalNote": "一般年度宏觀統計採曆年；個別政府及調查系列須確認期間。",
    "mapPos": {
      "x": 562,
      "y": 215
    },
    "colorVar": "--chart-5"
  },
  {
    "id": "ZAF",
    "name": "南非",
    "enName": "South Africa",
    "aliases": [
      "ZA",
      "South Africa",
      "約翰內斯堡",
      "開普敦"
    ],
    "entityType": "economy",
    "entityTypeLabel": "主權國家（憲政共和國）",
    "politicalSystem": "憲政共和國；總統由國民議會選出，兼任國家元首及國家行政首長，設國家、省及地方三級政府。",
    "basicSourceIds": [
      "B18",
      "S2",
      "S4",
      "B19"
    ],
    "region": "撒哈拉以南非洲",
    "incomeGroup": "中高收入",
    "imfGroup": "新興市場及發展中經濟體",
    "currency": "南非蘭特 (ZAR，自由浮動匯率)",
    "scopeNote": "南非共和國（ZAF）；全國、9 省及地方行政區的統計與公共服務範圍須區分。",
    "fiscalNote": "政府財政年度為 4 月至翌年 3 月；一般宏觀指標按個別系列期間確認。",
    "mapPos": {
      "x": 525,
      "y": 340
    },
    "colorVar": "--chart-6"
  }
];

export { BASIC_INFO_REVIEW_DATE, CLAIM_TYPES, CONTENT_MODULES, ECONOMY_IDENTITIES, INDICATORS, PERSPECTIVES, SOURCES, YEARS };

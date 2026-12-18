/* Teaching / candidate data ONLY. No published evidence or official statistics. */
import { ECONOMY_OVERVIEWS } from "./overview.js";

const seriesByEconomy = Object.fromEntries(ECONOMY_OVERVIEWS.map(ec=>[ec.id,ec.observations]));

const INVISIBLE_LABOR_DATA = {
  "HKG": {
    "informal_employment_pct": seriesByEconomy["HKG"]["informal_employment_pct"],
    "informalMissing": "香港統計處不按 ILO 發展中經濟體非正式部門口徑編製單一總比率；自僱、散工及外賣平台從業員多反映於《綜合住戶統計調查》分項。",
    "unpaid_care_hours": seriesByEconomy["HKG"]["unpaid_care_hours"],
    "careMissing": "住戶時間使用基準非每年進行，僅 2023 年示範基準快照有值，其餘年份保留 null。",
    "informalStatus": "正規受薪僱員為主體，但餐飲建築散工（炒散）、自僱零工及約 35 萬名外籍家庭傭工構成獨特勞動分層。",
    "gigRule": "平台外賣員與網約車司機大多簽署自僱／承攬合約；法院以普通法六項因素審查「假自僱」，2024 年起政府及立法會就平台工傷保險與強積金涵蓋展開專題檢討。",
    "careNote": "雙職家庭高度依賴住家外籍家庭傭工承擔育兒與長者照顧；未聘請外傭的基層家庭則面對顯著照顧時間擠壓。"
  },
  "SGP": {
    "informal_employment_pct": seriesByEconomy["SGP"]["informal_employment_pct"],
    "informalMissing": "新加坡人力部 (MOM) 分別統計自僱人士及平台工人，不採用 ILO 非正式部門單一總比率口徑。",
    "unpaid_care_hours": seriesByEconomy["SGP"]["unpaid_care_hours"],
    "careMissing": "僅保留 2022 年時間使用示範快照，非調查年份維持 null。",
    "informalStatus": "本地勞動市場高度正規化，平台零工（約 7 萬名電召車及外賣騎士）與外籍家庭幫傭為主要非標準就業群體。",
    "gigRule": "2024 年通過《平台工人法案》（Platform Workers Act，2025 年起實施），正式將平台工人列為獨立類別，強制享有工傷賠償、CPF 公積金供款（30 歲以下強制／年長者可選）及集體代表權。",
    "careNote": "政府提供外籍幫傭稅減免與托兒／長者日間中心津貼，減輕雙職家庭無酬照顧壓力。"
  },
  "JPN": {
    "informal_employment_pct": seriesByEconomy["JPN"]["informal_employment_pct"],
    "informalMissing": "日本總務省主要統計「非正規僱傭」（兼職、派遣、契約社員佔僱員約 36–37%），與 ILO 缺乏合約之非正式部門口徑不同，故此欄保留 null。",
    "unpaid_care_hours": seriesByEconomy["JPN"]["unpaid_care_hours"],
    "careMissing": "日本《社會生活基本調查》每五年進行一次（2021 年為基準），非調查年份維持 null。",
    "informalStatus": "高比例「非正規僱傭」（兼職、派遣與契約工）雖有合約與部分社保，但薪資、花紅及職業培訓遠低於正社員。",
    "gigRule": "2024 年 11 月實施《自由職業者保護法》（特定受託事業者適正化法），規定外判平台及發案方須書面明示報酬、60 天內付款並防止單方面減價與騷擾。",
    "careNote": "根據時間使用調查，女性每日無酬家務與照顧工時為男性的逾四倍；男性育兒假參與率近年上升但仍處追趕階段。"
  },
  "USA": {
    "informal_employment_pct": seriesByEconomy["USA"]["informal_employment_pct"],
    "informalMissing": "美國勞工統計局 (BLS) 採「偶發與替代性工作安排」分類而非 ILO 非正式就業比率，故保留 null。",
    "unpaid_care_hours": seriesByEconomy["USA"]["unpaid_care_hours"],
    "careMissing": "2024 年年度 ATUS 微觀整理尚未納入本示範快照。",
    "informalStatus": "正規僱傭為主，但「隨意僱傭 (at-will)」、多重兼職、平台零工及無證移工在農業／建築／家務服務形成明顯保障斷層。",
    "gigRule": "聯邦勞工部採「經濟實質檢驗」判斷獨立承攬人與僱員身分，而加州 AB5／Prop 22 與紐約市外賣員最低時薪等州／市級規則差異極大。",
    "careNote": "聯邦層面缺乏全國有薪產假與普及平價托兒補貼，高昂托育費用常迫使低中收入家庭成員（多為女性）退出全職職場。"
  },
  "CHN": {
    "informal_employment_pct": seriesByEconomy["CHN"]["informal_employment_pct"],
    "informalMissing": "中國內地官方多使用「靈活就業人員」（含外賣騎手、網約車、電商主播及自由職業，約兩億人次口徑）而非 ILO 統一非正規就業率，故保留 null。",
    "unpaid_care_hours": seriesByEconomy["CHN"]["unpaid_care_hours"],
    "careMissing": "中國時間利用調查非每年發布（僅保留 2018/2019 基準參考）。",
    "informalStatus": "城鎮「靈活就業」規模龐大，涵蓋數千萬外賣騎手、網約車司機與城鄉流動建築工，城鎮職工社保參與門檻與跨省轉移曾為痛點。",
    "gigRule": "2021 年起人社部等八部門推行「新就業形態勞動者」職業傷害保障試點（按單計費參保），針對不完全符合傳統勞動關係的平台工人補齊工傷保障。",
    "careNote": "三代同堂或祖輩（外公外婆／爺爺奶奶）跨代無酬帶娃是支撐雙職父母極高的重要非正式照顧機制。"
  },
  "DEU": {
    "informal_employment_pct": seriesByEconomy["DEU"]["informal_employment_pct"],
    "informalMissing": "德國以法定社保覆蓋與「迷你工作 (Minijob)」追蹤非標準就業，未按 ILO 發展中國家非正式部門口徑編製總率。",
    "unpaid_care_hours": seriesByEconomy["DEU"]["unpaid_care_hours"],
    "careMissing": "德國聯邦統計局每十年進行時間使用調查（2022 年最新基準），其餘年份為 null。",
    "informalStatus": "正規集體談判覆蓋高，但低稅負「迷你工作 (Minijob)」易令部分女性與兼職者長期停留在低工資、低退休金累積軌道。",
    "gigRule": "德國嚴格執法打擊「偽自僱 (Scheinselbständigkeit)」，且隨歐盟《平台工作指令》(2024) 確立僱員身分推定原則與演算法透明度規定，平台須承擔舉證責任。",
    "careNote": "法定父母育兒津貼與長照社保減輕部分負擔，但托兒所師資短缺仍使女性兼職比例遠高於男性。"
  },
  "IND": {
    "informal_employment_pct": seriesByEconomy["IND"]["informal_employment_pct"],
    "informalMissing": "2024 年度定期勞動力調查 (PLFS) 整合報告尚待發布。",
    "unpaid_care_hours": seriesByEconomy["IND"]["unpaid_care_hours"],
    "careMissing": "印度首份全國時間使用調查為 2019 年基準，後續年度尚未重覆發布。",
    "informalStatus": "逾八成半就業人口處於農業、街頭微企與無書面合約散工等非正規部門，缺乏僱主社保與有薪病假。",
    "gigRule": "《2020 年社會保障法典》首次在聯邦法例中明確定義「零工工人 (Gig Workers)」及「平台工人」，並推動全國 e-Shram 非正規勞工登記庫及社會保障基金機制。",
    "careNote": "女性無酬家務與照顧工時極高（約男性的五至六倍），疊加交通安全性與托兒設施不足，導致城鎮女性勞動參與率偏低。"
  },
  "BRA": {
    "informal_employment_pct": seriesByEconomy["BRA"]["informal_employment_pct"],
    "informalMissing": "",
    "unpaid_care_hours": seriesByEconomy["BRA"]["unpaid_care_hours"],
    "careMissing": "PNAD Contínua 家務照顧模組並非每年同步發布完整換算值，缺測年份維持 null。",
    "informalStatus": "約四成勞動力屬「無工作證登記 (sem carteira assinada)」或自僱微企，與受《合併勞動法》(CLT) 嚴格保障的正規部門形成雙軌制。",
    "gigRule": "數百萬網約車與外賣騎手圍繞「最低時薪與強制 INSS 養老供款」展開激烈立法與司法角力；「個體微型企業家 (MEI)」制度提供低稅簡化社保通道。",
    "careNote": "家庭護理與家務工在巴西勞動市場佔比極高，過往多為無合約非正規就業，近年修法逐步要求強制簽約與社保。"
  },
  "EUU": {
    "informal_employment_pct": seriesByEconomy["EUU"]["informal_employment_pct"],
    "informalMissing": "歐盟 27 國成員在非標準合約、自僱與未申報勞動比例上差異甚大（南歐與東歐顯著高於北歐），不宜以單一 ILO 發展中口徑總率概括。",
    "unpaid_care_hours": seriesByEconomy["EUU"]["unpaid_care_hours"],
    "careMissing": "Eurostat 協調時間使用調查 (HETUS) 採多年期基準彙編，僅保留 2021 年聚合基準。",
    "informalStatus": "整體勞動合約與社保覆蓋率高，但南歐青年短期合約與跨國季節性農業／建築散工仍面對保障缺口。",
    "gigRule": "2024 年通過歐盟《平台工作指令》(Platform Work Directive)，要求各成員國建立「法律推定僱傭關係」機制並規範演算法解僱與績效監控。",
    "careNote": "北歐與西歐普遍擁有高公共托育覆蓋率，而南歐與部分中東歐成員仍較依賴家庭長輩無酬協助。"
  },
  "IDN": {
    "informal_employment_pct": seriesByEconomy["IDN"]["informal_employment_pct"],
    "informalMissing": "",
    "unpaid_care_hours": seriesByEconomy["IDN"]["unpaid_care_hours"],
    "careMissing": "僅保留 2022 年專題時間使用估算基準，其餘年份維持 null。",
    "informalStatus": "近六成勞動力集中於農業、街邊小販、家庭作坊及未註冊微企；2020 年疫情期間大量城鎮職工回流非正規與農業部門作為緩衝。",
    "gigRule": "電單車網約平台 (Gojek / Grab) 騎士人數數以百萬計，法律上仍多屬合夥人／自僱身分，透過 BPJS Ketenagakerjaan 自願微額繳費參與工傷與死亡險。",
    "careNote": "女性在家庭無酬照顧與非正式家庭零售攤檔之間雙重承壓，跨島嶼托育設施覆蓋亦不均。"
  },
  "MEX": {
    "informal_employment_pct": seriesByEconomy["MEX"]["informal_employment_pct"],
    "informalMissing": "",
    "unpaid_care_hours": seriesByEconomy["MEX"]["unpaid_care_hours"],
    "careMissing": "墨西哥 INEGI 全國時間使用調查 (ENUT) 每五年發布一次（2019 年為基準），其餘年份保留 null。",
    "informalStatus": "超過半數就業人口處於非正規部門（含未向 IMSS 社保機構登記的企業員工及街頭自僱），導致正規納稅基數狹窄與全民養老覆蓋挑戰。",
    "gigRule": "2024 年底墨西哥推動《聯邦勞動法》平台改革，規定月收入達最低工資門檻的網約車與外賣騎士須納入 IMSS 強制社會保險與工傷保障。",
    "careNote": "女性每日無酬家務與照顧時數為全球最高之列，亦是限制墨西哥女性正式勞動參與率提升的關鍵結構因素。"
  },
  "SAU": {
    "informal_employment_pct": seriesByEconomy["SAU"]["informal_employment_pct"],
    "informalMissing": "沙地阿拉伯勞動統計嚴格區分本國公民（多任職公營或正規大企業）與受簽證擔保制度約束之外籍勞工，未按 ILO 一般非正規部門口徑發布總率。",
    "unpaid_care_hours": seriesByEconomy["SAU"]["unpaid_care_hours"],
    "careMissing": "僅保留 2021 年家庭時間分配估算快照，其餘年份維持 null。",
    "informalStatus": "本國公民主要集中在政府及大型正規企業，建築、零售與家務勞動則高度依賴持有居留簽證（受「沙地化」配額與擔保改革影響）的外籍移工。",
    "gigRule": "外賣與網約配送在近年快速增長，監管要求部分客運／配送平台逐步提高本國公民參與比例並納入電子合約登記系統（Qiwa）。",
    "careNote": "隨女性大學畢業生比例與勞動參與率在「2030 願景」下迅速攀升，家庭無酬照顧正逐步由外籍家務工及擴大中的托兒補貼分擔。"
  },
  "ZAF": {
    "informal_employment_pct": seriesByEconomy["ZAF"]["informal_employment_pct"],
    "informalMissing": "",
    "unpaid_care_hours": seriesByEconomy["ZAF"]["unpaid_care_hours"],
    "careMissing": "時間使用調查基準並非年度發布，僅保留 2021 年示範快照。",
    "informalStatus": "面對逾三成的高顯性失業率，約三成半就業人口依賴小型鄉鎮零售 (spaza shops)、無合約家務工與日薪散工維生。",
    "gigRule": "零工平台從業員多被列為獨立承攬人，未自動納入 UIF 失業保險或法定工傷補償，近年工會與學界持續推動最低保障標準。",
    "careNote": "跨代祖母輩照顧孫輩及社區互助在城鎮周邊極為普遍，但長途高成本通勤與照顧負荷嚴重制約女性求職半徑。"
  }
};

const FIRM_ECOLOGY_DATA = {
  "HKG": {
    "sme_employment_pct": seriesByEconomy["HKG"]["sme_employment_pct"],
    "smeMissing": "2024 年度中小企統計彙編（工貿署：製造業 <100 人、非製造業 <50 人）通常滯後一年發布。",
    "rd_gdp_pct": seriesByEconomy["HKG"]["rd_gdp_pct"],
    "rdMissing": "香港統計處《香港創新活動統計》研發佔 GDP 比率一般滯後一年公布。",
    "firmType": "地產、公用事業、銀行與零售由大型綜合財團主導，同時存在大量貿易、專業服務及餐飲中小企（佔私營就業約 45%）。",
    "financing": "高度依賴上市集資（港交所）與商業銀行物業抵押貸款；本地創科早期風險投資近年由政府創科基金（ITF）與港投公司帶動補位。",
    "competitionRule": "2015 年全面實施《競爭條例》打擊圍標與合謀定價；公司註冊極為便捷（一日成立），但個人破產期（一般 4 年）與高舖租門檻對失敗重啟較為嚴格。"
  },
  "SGP": {
    "sme_employment_pct": seriesByEconomy["SGP"]["sme_employment_pct"],
    "smeMissing": "新加坡統計局 (SingStat) 中小企（年營業額 ≤1 億新元或僱員 ≤200 人）年度報告滯後發布。",
    "rd_gdp_pct": seriesByEconomy["SGP"]["rd_gdp_pct"],
    "rdMissing": "A*STAR 年度全國研發調查報告滯後一年發布。",
    "firmType": "「淡馬錫關聯企業（GLCs）＋跨國亞太總部＋本地中小企」三層結構：跨國企業貢獻高產值，中小企則吸納約七成總就業。",
    "financing": "銀行貸款與政府企業發展局（EnterpriseSG）配對風險分擔貸款並行，並結合區域創投基金與主權資本共同投資深科技。",
    "competitionRule": "《競爭法》由 CCCS 執行；企業清盤與個人債務重組程序透明高效，同時對外資併購關鍵實體設《重要投資審查法》把關。"
  },
  "JPN": {
    "sme_employment_pct": seriesByEconomy["JPN"]["sme_employment_pct"],
    "smeMissing": "日本中小企業廳《經濟普查》及白皮書全行業口徑並非每年同步更新。",
    "rd_gdp_pct": seriesByEconomy["JPN"]["rd_gdp_pct"],
    "rdMissing": "總務省《科學技術研究調查》2024 年數值尚待彙編。",
    "firmType": "大型製造系列集團（Keiretsu，如汽車／精密機械）與大量百年家族中小企（中小企業佔總就業近七成）並存，近年面臨嚴重接班人短缺。",
    "financing": "傳統以主銀行長期關係貸款為主，創投（VC）與獨角獸規模長期偏小；近年東京證交所改革與政府「初創五年計劃」正推動股權融資。",
    "competitionRule": "公正取引委員會嚴查大企業對下包中小企的「優越地位濫用」與單方壓價；個人與企業破產在傳統商業文化下社會污名較重。"
  },
  "USA": {
    "sme_employment_pct": seriesByEconomy["USA"]["sme_employment_pct"],
    "smeMissing": "美國小企業管理局 (SBA) 採 500 人以下口徑（與歐盟 250 人不同），且最新年度全面普查滯後。",
    "rd_gdp_pct": seriesByEconomy["USA"]["rd_gdp_pct"],
    "rdMissing": "NSF 聯邦研發開支統計一般滯後一年。",
    "firmType": "「超級科技巨頭／跨國上市巨企」與全球最活躍「創投初創生態」並存，大型企業（≥500 人）吸納逾半私營就業且利潤集中度持續上升。",
    "financing": "全球最深厚的資本市場（股權、風險投資 VC、私募債權與高收益債），減低創新企業對傳統銀行抵押品的依賴。",
    "competitionRule": "聯邦《破產法》第 11 章（Chapter 11）重組機制高度寬容，「失敗重來」文化濃厚；FTC 與司法部近年重啟對大型科技與醫療併購的反壟斷訴訟。"
  },
  "CHN": {
    "sme_employment_pct": seriesByEconomy["CHN"]["sme_employment_pct"],
    "smeMissing": "中國內地工信部對「中小微企業」按行業設定不同營業額與人數標準，且官方常引用「貢獻八成以上城鎮就業」概數而非 OECD 250 人以下統一年度序列，故保留 null。",
    "rd_gdp_pct": seriesByEconomy["CHN"]["rd_gdp_pct"],
    "rdMissing": "",
    "firmType": "「國有企業（能源、電訊、基建、銀行龍頭）＋大型民營數碼／製造平台＋龐大中小微民企」混合生態，國企掌握上游資源而民企主導出口與就業。",
    "financing": "以國有大型商業銀行間接信貸為主，民企與小微企融資利率與可得性歷史上顯著弱於國企；近年透過科創板、北交所與政府產業引導基金強化硬科技直融。",
    "competitionRule": "2021 年起強化《反壟斷法》對互聯網平台「二選一」與資本無序擴張執法；企業破產重整制度持續完善，惟個人破產制度僅在深圳等少數試點推行。"
  },
  "DEU": {
    "sme_employment_pct": seriesByEconomy["DEU"]["sme_employment_pct"],
    "smeMissing": "Eurostat / Destatis 結構商業統計 (SBS) 最新年度滯後一年發布。",
    "rd_gdp_pct": seriesByEconomy["DEU"]["rd_gdp_pct"],
    "rdMissing": "聯邦研究部 R&D 佔 GDP 正式彙編滯後一年。",
    "firmType": "以「Mittelstand（中型家族隱形冠軍企業）」聞名：大量專精工業機械、光學、化工細分市場的中小企（佔就業近六成）支撐全球出口競爭力。",
    "financing": "依賴地方儲蓄銀行（Sparkassen）、合作銀行（Volksbanken）與復興信貸銀行（KfW）長期低息實業貸款，創投規模相較美國保守。",
    "competitionRule": "聯邦卡特爾局（Bundeskartellamt）為歐洲最嚴格反壟斷機構之一；近年逐步放寬企業重組（StaRUG）與縮短個人破產免責期至 3 年。"
  },
  "IND": {
    "sme_employment_pct": seriesByEconomy["IND"]["sme_employment_pct"],
    "smeMissing": "印度中小微企部 (MSME) 涵蓋大量未註冊非正規微企，缺乏與 OECD 可比的年度正規企業就業比率序列，故保留 null。",
    "rd_gdp_pct": seriesByEconomy["IND"]["rd_gdp_pct"],
    "rdMissing": "UNESCO / DST 印度全口徑 R&D 佔 GDP 統計更新周期較長，2022 年起保留 null。",
    "firmType": "高度兩極化：頂端由多元化家族財團（如 Tata、Reliance、Adani）主導資本密集基建與數碼電訊，底層則是數千萬低生產力家庭微企（缺中間層規模化製造）。",
    "financing": "大型財團受惠於本土股市與私募／主權投資，而中小微企面臨高利率與抵押品審查，近年依賴數位身分與 UPI 流水數據擴大普惠信貸。",
    "competitionRule": "《破產與清盤法典》(IBC, 2016) 大幅改善不良資產處置與企業退場效率，但跨邦商事合規與許可證制度仍考驗中小創業者。"
  },
  "BRA": {
    "sme_employment_pct": seriesByEconomy["BRA"]["sme_employment_pct"],
    "smeMissing": "SEBRAE / IBGE 中小微企正式統計滯後且未含部分無證攤販。",
    "rd_gdp_pct": seriesByEconomy["BRA"]["rd_gdp_pct"],
    "rdMissing": "巴西科技部 (MCTI) 全國研發統計滯後較多，2022 年後保留 null。",
    "firmType": "農業大宗出口商、資源國企（如巴西石油）、大型銀行與數百萬微型服務業商戶並存；稅制與合規成本高企令中小企極難跨過成長門檻。",
    "financing": "長期高實質利率令民間企業融資成本極高，企業高度依賴國家開發銀行（BNDES）政策性信貸與本地大型金融科技公司。",
    "competitionRule": "CADE 反壟斷審查嚴謹；近年透過統一稅制（Simples Nacional）簡化小微企報稅，但勞動與稅務訴訟風險仍是中小企主要負擔。"
  },
  "EUU": {
    "sme_employment_pct": seriesByEconomy["EUU"]["sme_employment_pct"],
    "smeMissing": "Eurostat 27 國商業結構聚合數據滯後一年發布。",
    "rd_gdp_pct": seriesByEconomy["EUU"]["rd_gdp_pct"],
    "rdMissing": "Eurostat 2024 年 GERD 正式彙編尚待發布。",
    "firmType": "中小企（<250 人）吸納歐盟約三分之二私營就業；但成員國間差異顯著，北歐／西歐具深厚科研企業而南歐偏重微型旅遊服務商戶。",
    "financing": "仍以銀行體系為主（佔企業融資約七成），資本市場深度遜於美國，「資本市場聯盟」推進緩慢限制大型歐洲科技巨頭誕生。",
    "competitionRule": "歐盟執委會擁有全球最具影響力的超國家反壟斷與國家補貼審查權，並透過《數碼市場法》(DMA) 預先規管守門人平台。"
  },
  "IDN": {
    "sme_employment_pct": seriesByEconomy["IDN"]["sme_employment_pct"],
    "smeMissing": "印尼中小微企部 (Kemenkop UKM) 統計多以總體就業口徑估計（約 97%，含大量非正式攤販與農戶），與 OECD 正規中小企口徑不可直接並排，故保留 null。",
    "rd_gdp_pct": seriesByEconomy["IDN"]["rd_gdp_pct"],
    "rdMissing": "印尼研發支出佔 GDP 比率非每年發布完整統計，近期保留 null。",
    "firmType": "大型資源／基建國企與華裔／本地大型商業集團掌握上游與金融，同時數千萬家庭式微型攤販 (UMKM) 吸納絕大多數勞動人口。",
    "financing": "微企融資過往極度依賴人民商業信貸 (KUR) 政府貼息貸款與數碼錢包生態，大型科技新創則高度依賴外資創投。",
    "competitionRule": "透過《創造就業綜合法》(Omnibus Law) 簡化營商執照與單人微企設立門檻，但跨島物流成本與法規執行一致性仍具挑戰。"
  },
  "MEX": {
    "sme_employment_pct": seriesByEconomy["MEX"]["sme_employment_pct"],
    "smeMissing": "墨西哥 INEGI《經濟普查》每五年進行一次（2019 與 2024/2023 基準），中間年份保留 null。",
    "rd_gdp_pct": seriesByEconomy["MEX"]["rd_gdp_pct"],
    "rdMissing": "墨西哥 R&D 佔 GDP 統計滯後且近年處低位。",
    "firmType": "跨國北美自由貿易區製造組裝廠（汽車、電子）與電訊／水泥寡頭企業並存，同時底層充斥低生產力微型零售與餐飲店（缺乏「中堅企業」）。",
    "financing": "私營部門銀行信貸佔 GDP 比重在主要經濟體中偏低，高利率與非正規經營令絕大多數小企業難以取得銀行融資。",
    "competitionRule": "聯邦經濟競爭委員會 (COFECE) 過往積極審查電訊與零售寡頭，近年憲政機構重組引發監管獨立性討論。"
  },
  "SAU": {
    "sme_employment_pct": seriesByEconomy["SAU"]["sme_employment_pct"],
    "smeMissing": "沙地中小企局 (Monshaat) 僅公布私營部門分項與註冊家數成長，未發布與 OECD 可比的年度全就業比例序列，故保留 null。",
    "rd_gdp_pct": seriesByEconomy["SAU"]["rd_gdp_pct"],
    "rdMissing": "沙地研發與創新局 (RDIA) 正建立年度口徑，2023 年起保留 null。",
    "firmType": "由全球巨型能源國企（Saudi Aramco）與主權財富基金（PIF）主導戰略產業投資，「2030 願景」積極培育本地中小企與創科生態以減少對油氣依賴。",
    "financing": "主權基金、國家發展基金與中小企銀行 (SME Bank) 提供大量政策性創投資本與擔保，彌補民間風險資本不足。",
    "competitionRule": "2018 年實施新版《破產法》首次引入類似第 11 章的債務重組程序，大幅降低創業與外資進入的退出風險。"
  },
  "ZAF": {
    "sme_employment_pct": seriesByEconomy["ZAF"]["sme_employment_pct"],
    "smeMissing": "南非缺乏每年統一發布的正規＋非正規中小企就業佔比年度序列，故保留 null。",
    "rd_gdp_pct": seriesByEconomy["ZAF"]["rd_gdp_pct"],
    "rdMissing": "南非國家研發調查 (HSRC) 正式彙編滯後約兩年。",
    "firmType": "礦業、銀行、零售超市與電訊高度集中於少數大型上市公司，加上關鍵電力／鐵路國企，中小企在黑人經濟賦權與基建瓶頸下成長受限。",
    "financing": "約翰內斯堡證券交易所與商業銀行體系相當成熟，但資本高度流向成熟藍籌，鄉鎮小型創業者面臨高息與抵押門檻。",
    "competitionRule": "《競爭法》設獨立競爭法庭嚴審價格合謀與併購對公共利益及中小企供應商的影響。"
  }
};

export { INVISIBLE_LABOR_DATA, FIRM_ECOLOGY_DATA };


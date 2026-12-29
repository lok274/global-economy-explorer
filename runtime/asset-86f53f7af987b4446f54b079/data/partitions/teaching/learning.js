/* Teaching / candidate data ONLY. No published evidence or official statistics. */
const CONCEPTS = [
  {
    id: 'gdp_vs_gni',
    term: 'GDP 與 GNI 的分別',
    en: 'GDP vs. GNI',
    summary: 'GDP 按「地理疆界」計算境內生產總值；GNI（國民總收入）則按「居民身分」加上海外淨要素收入，反映本地居民實際獲得的總收入。',
    example: '在跨國企業高度集中的經濟體（如愛爾蘭或部分金融樞紐），外資企業利潤計入當地 GDP，但最終匯回母國，因此 GNI 會低於 GDP。',
    misconception: '常見誤解：把人均 GDP 當成居民平均年薪。事實上人均 GDP 包含企業利潤、折舊與政府間接稅，並不等於家庭可支配薪金。',
    relatedIndicator: 'gdp_pc_ppp',
    source: 'S1 / S2'
  },
  {
    id: 'nominal_vs_ppp',
    term: '市場匯率與購買力平價 (PPP)',
    en: 'Market FX vs. PPP',
    summary: '市場匯率反映貨幣在國際外匯市場的兌換價；PPP（購買力平價）則消除各地物價差異，衡量相同一籃子商品與服務在各地的購買力。',
    example: '一碗麵或一次剪髮在印度與美國的美元標價差距極大；因此印度按 PPP 計算的人均 GDP 遠高於按市場匯率計算的數值。',
    misconception: '常見誤解：以為 PPP 是銀行可兌換的匯率，或用 PPP 衡量國際貿易外債償付能力（償還美元外債須按市場匯率計算）。',
    relatedIndicator: 'gdp_pc_ppp',
    source: 'S10'
  },
  {
    id: 'disinflation_vs_deflation',
    term: '通脹率回落不等於物價下跌',
    en: 'Disinflation vs. Deflation',
    summary: '通脹率由 8% 降至 3% 稱為「通脹放緩（disinflation）」，代表物價仍在上升只是慢了；只有通脹率跌至 0% 以下（負值）才是整體物價下跌（通縮 deflation）。',
    example: '美國 2022 年通脹達 8%，2024 年回落至約 2.9%，但超市食品與租金水平仍顯著高於 2019 年，這解釋了為何居民仍感生活成本高昂。',
    misconception: '常見誤解：看見通脹數字下降便以為日常物價已經回到疫情前。',
    relatedIndicator: 'cpi_inflation',
    source: 'S3'
  },
  {
    id: 'gdp_imports',
    term: 'GDP 支出法中的「減去進口」',
    en: 'Why Imports Are Subtracted in GDP',
    summary: '支出法公式 GDP = C + I + G + (X − M) 中扣減進口（M），純粹是為了剔除已計入消費（C）和投資（I）內的外國生產部分，避免重複計算。',
    example: '若香港居民花 8,000 元購買一部完全在海外生產的手機，消費（C）加 8,000 元、進口（M）亦加 8,000 元，兩者相抵後本地生產 GDP 變動為零（僅本地零售利潤計入 GDP）。',
    misconception: '常見誤解：把「− M」誤解成「進口本身會令經濟變差」。實際上進口原材料、設備與消費品往往提升本地生產力與生活選擇。',
    relatedIndicator: 'gdp_nominal',
    relatedStoryId: 'smartphone_gvc',
    source: 'S11'
  },
  {
    id: 'gross_vs_value_added',
    term: '出口總額與本地增加值 (TiVA)',
    en: 'Gross Exports vs. Value Added',
    summary: '海關統計的出口總額包含進口零件與轉口貨物價值；「本地增加值」則扣除海外投入，只計算本地實際創造的工資、利潤與稅收。',
    example: '一部組裝出口價值 1,000 美元的電子產品，若其中 750 美元是進口晶片與屏幕，組裝地的本地增加值僅為 250 美元。',
    misconception: '常見誤解：直接以雙邊海關貨物貿易順差／逆差斷定誰在供應鏈中賺取最多價值。',
    relatedIndicator: 'services_share',
    relatedStoryId: 'smartphone_gvc',
    source: 'S9 / S23'
  },
  {
    id: 'gini_scale',
    term: '基尼系數的尺度與口徑',
    en: 'Gini Index Scale & Scope',
    summary: '基尼系數用來衡量收入或消費分布不平等，部分機構用 0–1 表示，世界銀行則用 0–100。比較時必須確認量度對象是稅前收入、稅後可支配收入抑或消費支出。',
    example: '印度的跨國基尼系數多基於住戶消費支出調查，而美國及巴西多基於收入口徑，消費分布通常比收入分布平坦，直接排名會造成誤判。',
    misconception: '常見誤解：把缺乏住戶調查年份的 null 填作 0，或將消費口徑與稅前收入口徑放進同一排行榜。',
    relatedIndicator: 'gini',
    source: 'S1'
  },
  {
    id: 'statutory_vs_effective_coverage',
    term: '法定制度覆蓋 vs 實際可及性與自付風險',
    en: 'Statutory Coverage vs. Effective Access & OOP',
    summary: '法律或憲法承諾「免費全民教育／全民醫療」屬於制度規定（institutional_rule），但居民實際能否及時使用服務，還取決於輪候時間、自費藥物比例（OOP）、入學起點差距及公私雙軌分流。',
    example: '巴西憲法確立 SUS 全民零收費公營醫療，但專科輪候促使四分之一中高收入居民另購私保；印度公立醫院雖免費且 PM-JAY 保障底層住院，但日常私營門診買藥自付仍高。',
    misconception: '常見誤解：單憑「有沒有全民免費法例」給各國醫療或教育打「有／無」二元分數，忽略實際執行與群體體驗落差。',
    relatedIndicator: 'gdp_pc_ppp',
    relatedInstitutionTopic: 'healthcare',
    relatedStoryId: 'aging_care_systems',
    source: 'S18 / S20 / S21'
  },
  {
    id: 'jurisdiction_granularity',
    term: '國別統計代碼 vs 制度實際管轄區',
    en: 'Economy ID vs. Institutional Jurisdiction',
    summary: '宏觀 GDP 可按國家彙總，但教育、醫療補助與租務法規往往由聯邦州、邦或地方學區各自立法；超國家組織（如歐盟）則可能僅具跨境協調權而無國內立法權。',
    example: '德國教育主權歸屬 16 個聯邦州（小學有 4 年與 6 年兩種）；美國公立中小學依賴逾萬個地方學區物業稅；歐盟條約明文禁止統一 27 國學制與國內醫保。',
    misconception: '常見誤解：拿單一州份的學制當作全國統一規定，或把「歐盟平均值」當成一套真實存在的「歐盟醫保／學制」。',
    relatedIndicator: 'gdp_nominal',
    relatedInstitutionTopic: 'education',
    source: 'S16 / S18 / S20'
  },
  {
    id: 'tradable_vs_nontradable',
    term: '可貿易商品 vs 本地非貿易服務成本',
    en: 'Tradable Goods vs. Non-Tradable Services',
    summary: '大宗食材、晶片與燃油可跨國運輸套利（可貿易品），全球港口批發價趨近；但店舖租金、廚師理髮師人工與本地物業管理無法進口（非貿易服務），價格由本地土地與工資水平決定。',
    example: '即使國際急凍牛肉批發價下跌或港元升值，香港茶餐廳一碟牛腩飯售價仍難下調，因為地舖租金與本地餐飲人手成本佔了餐價大頭。',
    misconception: '常見誤解：以為匯率升值或上游原材料跌價必然等比例帶動本地零售餐飲減價。',
    relatedIndicator: 'cpi_inflation',
    relatedStoryId: 'daily_lunch_plate',
    source: 'S10 / S24'
  }
];

const QUIZ_ITEMS = [
  {
    id: 'q1',
    question: '某經濟體的消費物價通脹率由去年的 6.5% 下降至今年的 2.5%。這最準確代表甚麼？',
    options: [
      '整體物價水平比去年便宜了 4%',
      '整體物價水平仍在上升，只是上升速度比去年放緩',
      '該經濟體已進入通縮階段',
      '家庭實質工資必定上升了 4%'
    ],
    answer: 1,
    explanation: '通脹率維持正數（2.5%）代表整體消費物價仍較去年上升 2.5%，只是升勢較去年的 6.5% 緩和（稱為通脹放緩 disinflation）。只有通脹率為負數才代表整體物價下跌。',
    conceptId: 'disinflation_vs_deflation'
  },
  {
    id: 'q2',
    question: '若你想在並排比較中同時選取「歐盟（EU-27）」與「德國」，哪一種做法符合嚴謹的資料口徑規則？',
    options: [
      '把歐盟與德國的 GDP 相加，得出歐洲總規模',
      '把歐盟與德國的失業率取簡單平均數',
      '明確標示歐盟屬區域聚合、已包含德國，僅作對照參考且絕不重複加總',
      '把德國當作非歐盟經濟體獨立計算'
    ],
    answer: 2,
    explanation: '依據 agent.md §6.4，區域聚合（歐盟）與成員經濟體（德國）必須有不同類型標記，不得重複加總；比率指標（如失業率、人均 GDP）亦不能用簡單算術平均計算區域總值。',
    conceptId: 'gdp_vs_gni'
  },
  {
    id: 'q3',
    question: '為甚麼 GDP 支出法公式 GDP = C + I + G + (X − M) 要減去進口（M）？',
    options: [
      '因為進口外國商品必定損害本地經濟增長',
      '為了剔除已包含在消費、投資或政府開支內的非本地生產價值，避免高估境內產出',
      '因為海關無法準確記錄出口金額',
      '為了把名義 GDP 換算成購買力平價（PPP）'
    ],
    answer: 1,
    explanation: 'GDP 衡量的是「境內生產」。家庭消費（C）和企業投資（I）都包含購買進口貨品的支出，減去進口（M）純粹是會計上的抵銷項目，並不代表進口本身對經濟有害（參考 BEA [S11]）。',
    conceptId: 'gdp_imports'
  },
  {
    id: 'q4',
    question: '當你在比較 2024 年各國的基尼系數時，發現某些經濟體在該年沒有官方住戶調查數據，平台應如何處理？',
    options: [
      '以 0 代替缺失值，以免圖表出現空白',
      '默默用 2021 年數字填進 2024 年欄位，不告訴使用者',
      '保留為缺失（null）並說明原因，或讓使用者切換至明示年份的「共同年份」／「各自最新資料（不排名）」模式',
      '根據人均 GDP 用模型猜測一個數值補上'
    ],
    answer: 2,
    explanation: '依據 agent.md §6.1 及 §6.3，缺失資料必須保持 null 並交代原因，絕不可寫成 0 或默默替換年份；在「各自最新資料」模式下須明示各國年份且不生成同年排名。',
    conceptId: 'gini_scale'
  },
  {
    id: 'q5',
    question: '在 M09 世界制度比較中對比「德國、巴西、歐盟」的教育與醫療制度時，下列哪項判斷最符合跨學科比較原則？',
    options: [
      '歐盟設有統一的歐盟義務教育年限與歐盟全民醫保基金，可直接取代德國條文',
      '只要法律寫明「全民免費公營醫療」（如巴西 SUS），就代表所有居民均無需輪候且無私保雙軌分化',
      '必須標明德國教育屬 16 聯邦州分權、歐盟在國內學制與醫保屬「管轄不適用（僅設 ECTS/EHIC 跨境協調）」，並將法定條文與輪候／自付等實際體驗分開呈現',
      '可用單一國際測驗平均分或人均醫療開支直接排出三地制度的總體好壞名次'
    ],
    answer: 2,
    explanation: '依據 agent.md §5 M09 及 §6.5，制度比較必須確認實際管轄實體（不能把聯邦州分權或歐盟超國家協調當作單一全國條文），並嚴格分離「制度設計／法律規定」與「實際執行及不同群體體驗」。',
    conceptId: 'statutory_vs_effective_coverage'
  },
  {
    id: 'q6',
    question: '在 M04 智能手機全球供應鏈故事中，為甚麼不能直接拿最終組裝國的海關「貨物出口總額」當作該國賺到的全部經濟價值？',
    options: [
      '因為海關只記錄服務貿易，不記錄電子貨物出口',
      '因為出口總額包含了上游進口的晶片、光學感測器及跨國無形專利設計（外國增加值 FVA），須按 OECD TiVA 增加值口徑拆分才能反映本地實際創造的國內增加值（DVA）',
      '因為轉口樞紐（如香港）的轉口貨值全數等於本地製造業 GDP',
      '因為所有跨國電子產品的利潤都必定由所有參與國平均分配'
    ],
    answer: 1,
    explanation: '依據 agent.md §2 G26 及 OECD TiVA [S9] / WIPO [S23]，海關出口總額按整機全額報關，內含大量進口中間零件及上游無形研發價值；只有扣除海外投入後的「國內增加值（DVA）」才屬於本地創造的 GDP。',
    conceptId: 'gross_vs_value_added'
  }
];

export { CONCEPTS, QUIZ_ITEMS };


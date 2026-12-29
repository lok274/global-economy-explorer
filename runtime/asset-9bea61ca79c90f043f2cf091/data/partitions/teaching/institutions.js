/* Teaching / candidate data ONLY. No published evidence or official statistics. */
const COMPARABILITY_STATUS_META = {
  comparable: {
    label: '單一管轄可比框架',
    shortLabel: '單一管轄框架',
    tone: 'success',
    desc: '該管轄區具備統一法定框架與明確適用範圍，可按共同欄位直接對照制度設計與運作。'
  },
  subnational_variation: {
    label: '聯邦／地方分權差異',
    shortLabel: '州／邦分權差異',
    tone: 'warning',
    desc: '教育、醫療補助或房屋權限分散於州、邦或地方學區；欄位以聯邦共同底線加代表性地方差異呈現，不可視為全國單一條文。'
  },
  definition_differs: {
    label: '分層雙池／改革過渡期',
    shortLabel: '分層／過渡制度',
    tone: 'primary',
    desc: '存在在職與居民雙池、公私雙軌分層或新舊學制過渡，比較時須同時檢視不同子群體適用的規則。'
  },
  no_equivalent: {
    label: '無單一全民等價制度',
    shortLabel: '無全民單一制',
    tone: 'error',
    desc: '不存在覆蓋全體居民的單一法定制度，而是由僱主商業保險、年齡／低收入專項計劃拼合而成，並留有未覆蓋缺口。'
  },
  jurisdiction_inapplicable: {
    label: '超國家協調（無直接管轄權）',
    shortLabel: '管轄地不適用',
    tone: 'muted',
    desc: '該區域組織無權制定成員國國內學制、醫保或租務法規，僅提供跨國資格互認或臨時跨境就醫協調機制。'
  },
  data_missing: {
    label: '地方細項待逐邦核實',
    shortLabel: '部分細項待補',
    tone: 'muted',
    desc: '聯邦層級有原則性計劃，但各邦／市執行條例尚未逐一完成原始公報核對，依規標示限制而不作全國概括。'
  }
};

const INSTITUTION_DIMENSION_FILTERS = [
  { id: 'all', label: '全部比較維度' },
  { id: 'design', label: '制度設計與法源' },
  { id: 'eligibility', label: '適用人群與資格' },
  { id: 'operation', label: '運作機制與服務' },
  { id: 'outcomes', label: '實際成效與比較限制' }
];

const M09_PLANNED_TOPICS = [
  { id: 'retirement', title: '退休制度', phase: 'Phase 2–3', fields: '資格、退休年齡、供款支柱、給付替代率及適用時期' },
  { id: 'transport', title: '交通制度', phase: 'Phase 2–3', fields: '規劃機構、票價補貼、公共交通覆蓋、通勤時間、無障礙標準' },
  { id: 'politics', title: '政治制度', phase: 'Phase 2', fields: '憲制架構、中央地方權責、立法行政關係與公務員問責' },
  { id: 'law', title: '法律制度', phase: 'Phase 2', fields: '法律傳統、法院審級、法律援助資格、程序保障與救濟渠道' },
  { id: 'family', title: '家庭政策', phase: 'Phase 3', fields: '有薪育兒假、托兒名額資格、兒童津貼與跨代照顧支援' },
  { id: 'immigration', title: '移民制度', phase: 'Phase 3', fields: '工作簽證分級、永久居留與國籍條件、人才政策及社會融入' },
  { id: 'environment', title: '環境政策', phase: 'Phase 3', fields: '碳定價／排放交易、再生能源目標、保育法規與適應實績' }
];

const INSTITUTION_COMPARE = {
  education: {
    id: 'education',
    title: '教育制度深度比較（X33–X35 / B07）',
    shortTitle: '教育制度（深化）',
    subtitle: '按學齡、管轄層級與生效期間對照學制、升學評估、雙軌職教、師資與共融支援；不以單一國際測驗分數排名教育制度優劣。',
    angles: ['X33', 'X34', 'X35', 'B07'],
    profileModule: 'D09',
    source: 'S18 / S16',
    presets: [
      { label: '亞洲都會學制與分流改革', ids: ['HKG', 'SGP', 'JPN'], note: '比較香港三三四文憑試、新加坡 2024 全面科目編班與日本九年均等義務教育＋高專' },
      { label: '單一制 vs 聯邦分權與雙軌職教', ids: ['HKG', 'DEU', 'USA', 'BRA'], note: '比較單一管轄、德國 16 州雙軌學徒、美國學區物業稅與巴西聯邦大學配額法' },
      { label: '人口大國擴招與超國家學分協調', ids: ['CHN', 'IND', 'DEU', 'EUU'], note: '觀察中國中考／高考分省錄取、印度 NEP 5+3+3+4 過渡與歐盟無直接學制管轄邊界' }
    ],
    fields: [
      { key: 'governance', label: '管轄層級、法源依據與生效期', group: 'design', claimType: 'institutional_rule', hint: '誰擁有課程與辦學決定權？法例何時生效？' },
      { key: 'structure', label: '學制階段、義務教育與免費範圍', group: 'eligibility', claimType: 'institutional_rule', hint: '「免費教育」與「法定強迫教育」界線是否相同？適用哪些身分？' },
      { key: 'curriculum_eval', label: '課程理念、公開評估與升學選拔', group: 'operation', claimType: 'institutional_rule', hint: '何時進行首次學業分流或高風險公開試？' },
      { key: 'vet', label: '職業專才教育與產業銜接途徑', group: 'operation', claimType: 'institutional_rule', hint: '職教由學校單獨授課還是企業共同培訓？能否銜接學位？' },
      { key: 'teacher', label: '教師資格、培訓與師資分配機制', group: 'operation', claimType: 'institutional_rule', hint: '如何確保不同地區或弱勢學校獲得合資格師資？' },
      { key: 'inclusion', label: '教育公平、弱勢與特殊教育（SEN）支援', group: 'eligibility', claimType: 'institutional_rule', hint: '低收入、少數族裔或特殊需要學生有哪些法定支援與門檻？' },
      { key: 'reality_limits', label: '實際運作觀察、居民體驗與比較限制', group: 'outcomes', claimType: 'reported_experience', hint: '條文之外，補習負擔、升學焦慮與跨區差異在現實中如何表現？' }
    ],
    entities: {
      HKG: {
        economyId: 'HKG',
        name: '香港特別行政區',
        jurisdictionId: 'HKG-EDB',
        jurisdictionName: '香港特區全境（教育局統一框架）',
        comparabilityStatus: 'comparable',
        authority: '香港特別行政區政府教育局（EDB）、考評局（HKEAA）',
        effectivePeriod: '1978 年實施 9 年強迫教育；2008/09 起擴至 12 年公營免費；2009 年 9 月推行「三三四」新高中學制至今',
        pathwayVisual: {
          compulsoryAges: [6, 15],
          compulsoryLabel: '6–15 歲法定強迫（12 年公營中小學免費）',
          milestone: '12 歲升中派位 · 18 歲應考 HKDSE 文憑試／VTC 職專分途',
          stages: [
            { start: 3, end: 6, label: '幼稚園(資助)', kind: 'pre' },
            { start: 6, end: 12, label: '小學 6年', kind: 'pri' },
            { start: 12, end: 15, label: '初中 3年', kind: 'lowsec' },
            { start: 15, end: 18, label: '高中 3年(DSE)', kind: 'upsec' },
            { start: 18, end: 22, label: '學士4年/副學位/職專', kind: 'high' }
          ]
        },
        governance: '單一特別行政區管轄，依《教育條例》（第 279 章）由教育局統一制定課程指引與資助規則；學校分為官立、資助（佔多數）、直資及私立／國際學校。',
        structure: '6 年小學＋3 年初中＋3 年高中＋4 年制學士。6–15 歲（小一至中三）屬法定強迫教育；公營小學及中學提供 12 年免費教育，2017/18 學年起透過「免費優質幼稚園教育計劃」大幅資助半日制非牟利幼稚園。合資格香港居民學童適用公營免費學額。',
        curriculum_eval: '小六經「中學學位分配辦法」（呈分試＋自行分配）升中；高中修讀 4 個核心科及 2–3 個選修科，中六統一應考香港中學文憑試（HKDSE），經大學聯招（JUPAS）競爭八大教資會資助學位。',
        vet: '高中設應用學習（ApL）選修及職專教育文憑（DVE）；中學後由職業訓練局（VTC，含 IVE、THEi 等）提供高級文憑及應用學位，近年政府推動應用科學大學（UAS）提升職專地位。',
        teacher: '公營學校新入職教師須具備學士學位及師資培訓文憑（PGDE 或教育學士），2019/20 學年起公營中小學教師職位全面學位化，按公務員掛鈎總薪級表支薪，不設強制跨校輪調。',
        inclusion: '公營普通學校採「全校參與」三層融合教育模式支援特殊教育需要（SEN）學生，設特殊教育需要統籌主任（SENCO）；為非華語少數族裔學生提供「中國語文課程第二語言學習架構」及津貼。',
        reality_limits: '【實際觀察】國際學生能力評估（PISA）表現長期居前，但受八大資助學士學額比例限制，DSE 升學壓力與私人補習文化盛行；社會觀念仍普遍視職專途徑次於傳統大學。非華語學生銜接主流中文職場及基層學生課外資源差距仍是焦點。',
        citations: [
          { org: '香港特區電子版香港法例', doc: '《教育條例》（第 279 章）入學令與學校註冊條文', year: '現行法例', url: 'https://www.elegislation.gov.hk/hk/cap279' },
          { org: '香港教育局 (EDB)', doc: '新學制（「三三四」高中及高等教育）與免費優質幼稚園教育政策文件', year: '2009 / 2017 生效', url: 'https://www.edb.gov.hk/' },
          { org: '香港教育局融合教育資訊網', doc: '全校參與模式融合教育運作指南及非華語學生教育支援', year: '現行指引', url: 'https://sense.edb.gov.hk/' }
        ]
      },
      SGP: {
        economyId: 'SGP',
        name: '新加坡共和國',
        jurisdictionId: 'SGP-MOE',
        jurisdictionName: '新加坡全國（教育部 MOE 統一管轄）',
        comparabilityStatus: 'comparable',
        authority: '新加坡教育部（MOE）、新加坡考試與評鑑局（SEAB）、SkillsFuture Singapore',
        effectivePeriod: '2003 年實施《強制教育法》；2024 年中一入學屆全面推行「全面科目編班」（Full SBB）；2027 年首屆統一 SEC 考試',
        pathwayVisual: {
          compulsoryAges: [6, 12],
          compulsoryLabel: '6–12 歲法定強制（僅限公民小學；中學近全民就讀）',
          milestone: '12 歲 PSLE 小六會考 → 2024 起取消固定分流，改行 G1/G2/G3 全面科目編班',
          stages: [
            { start: 3, end: 6, label: '學前幼稚園', kind: 'pre' },
            { start: 6, end: 12, label: '小學 6年(PSLE)', kind: 'pri' },
            { start: 12, end: 16, label: '中學 4–5年(Full SBB)', kind: 'lowsec' },
            { start: 16, end: 19, label: '初院JC / 理工Poly / ITE', kind: 'vet' },
            { start: 19, end: 22, label: '自治大學/應用學位', kind: 'high' }
          ]
        },
        governance: '城市國家單一制管轄，由教育部（MOE）直接統籌全國公立學校課程、師資聘任與財政撥款，政策執行與調整一致性極高。',
        structure: '6 年小學＋4–5 年中學＋2 年初級學院（JC）或 3 年理工學院（Polytechnic）或工藝教育學院（ITE）＋大學。依《強制教育法》，法定強迫教育嚴格界定為居於新加坡之「新加坡公民」6 年國家小學教育；學費按公民（近乎免費）、永久居民（PR）與外國學生三級遞增。',
        curriculum_eval: '實行英語為主教學語加母語（華／馬／淡）雙語政策。小六應考全國小六會考（PSLE，2021 起改採積分等級 AL1–AL8）；2024 年中一屆起廢除傳統快捷／普通學術／普通工藝三條固定分流，改按科目能力彈性修讀 G1/G2/G3 程度並混合編班，2027 年起統一應考新加坡—劍橋中學教育證書（SEC）。',
        vet: '職業技術教育地位極為鮮明且資源充裕：理工學院（5 所 Polytechnics）與工藝教育學院（ITE）直接對接精密製造、數碼、醫護與金融產業，畢業生可循在職技能進修（SkillsFuture Work-Study）或成績銜接自治大學學位。',
        teacher: '所有公立學校教師均由教育部統一招募，並於南洋理工大學國立教育學院（NIE）接受受薪職前培訓；設有清晰的「教學軌、領導軌、高級專科軌」三軌職涯晉升及每年在職培訓時數制度。',
        inclusion: '為每位公民學童設立教育儲蓄帳戶（Edusave），低收入家庭可獲教育部經濟援助計劃（MOE FAS）免學雜費及校服餐費補助；2019 年起《強制教育法》擴展涵蓋中重度特殊教育需要公民學童入讀政府資助特教學校（SPED）。',
        reality_limits: '【實際觀察】基礎數理讀寫與職教就業銜接表現突出，但 12 歲 PSLE 仍被家長視為影響升入直通車名校（Integrated Programme）的關鍵分水嶺，課外補習支出高企；Full SBB 能否長遠淡化標籤效應仍待 2027 首屆 SEC 後持續追蹤。此外，公民與非公民學費差距顯著。',
        citations: [
          { org: '新加坡教育部 (MOE)', doc: 'Compulsory Education Act (Cap. 51) & Overview of Compulsory Education', year: '2003 生效 / 2019 擴展', url: 'https://www.moe.gov.sg/primary/compulsory-education/overview' },
          { org: '新加坡教育部 (MOE)', doc: 'Full Subject-Based Banding (Full SBB) Secondary School Experience & SEC', year: '2024 全面推行', url: 'https://www.moe.gov.sg/psle-fsbb/full-subject-based-banding/main' },
          { org: 'SkillsFuture Singapore (SSG)', doc: 'SkillsFuture Credit & Work-Study Pathways Framework', year: '2015 起持續擴展', url: 'https://www.skillsfuture.gov.sg/' }
        ]
      },
      JPN: {
        economyId: 'JPN',
        name: '日本國',
        jurisdictionId: 'JPN-MEXT',
        jurisdictionName: '日本全國基準（文部科學省法規＋都道府縣／市町村執行）',
        comparabilityStatus: 'comparable',
        authority: '文部科學省（MEXT）、都道府縣及市町村教育委員會',
        effectivePeriod: '1947 年《教育基本法》及《學校教育法》（2006 修訂）；2016 起推行 9 年一貫義務教育學校選項；2020 年代逐步擴展高中就學支援金',
        pathwayVisual: {
          compulsoryAges: [6, 15],
          compulsoryLabel: '6–15 歲法定義務教育（公立免學費及免費教科書）',
          milestone: '15 歲高中入學試（或進入五年制高專 KOSEN）· 18 歲大學入學共通測驗',
          stages: [
            { start: 3, end: 6, label: '幼稚園/保育所', kind: 'pre' },
            { start: 6, end: 12, label: '小學校 6年', kind: 'pri' },
            { start: 12, end: 15, label: '中學校 3年', kind: 'lowsec' },
            { start: 15, end: 18, label: '高等學校3年 / 高專5年', kind: 'upsec' },
            { start: 18, end: 22, label: '大學4年/短大/專門學校', kind: 'high' }
          ]
        },
        governance: '中央與地方協作單一制：文部科學省制定全國《學習指導要領》、教科書審定與國庫負擔基準（負擔公立義務教育教職員薪資三分之一），都道府縣負責教師聘任調配，市町村設立及管理公立中小學。',
        structure: '標準 6-3-3-4 學制。6–15 歲（小學 6 年＋初中 3 年）為憲法與《教育基本法》規定的 9 年義務教育，公立免學費並免費發放教科書。高中（15–18 歲）雖非法定強迫，但升學率逾 98%，並透過「高等學校等就學支援金」為多數家庭減免學費（部分都府縣如東京都、大阪府近年取消所得限制擴大免費）。',
        curriculum_eval: '義務教育階段不設留級或公開淘汰試，強調德智體均衡、學校營養午餐（食育）與全校清掃協作；升讀高中須應考都道府縣立或私立入學試，升讀大學則結合「大學入學共通測驗」與各校二次考試／綜合選拔。',
        vet: '除高中專門學科與高中後「專門學校」外，最具特色為 1962 年創立的五年一貫制「高等專門學校（高專，KOSEN，15–20 歲）」，招收初中畢業生直接進行實踐工程教育，深受製造業研發部門重視，畢業亦可插班大學三年級。',
        teacher: '教師須修畢教職課程並通過都道府縣教員採用考試；公立義務教育實施制度化的**定期跨校人事輪調（一般每 3–7 年在同一都道府縣內調校）**，有效防止優質師資長期集中於富裕市區名校。',
        inclusion: '依《義務教育諸學校教科書無償措置法》及就學援助制度支援低收入家庭餐費與學用品；特殊支援教育涵蓋特殊支援學校、校內特殊支援學級及「通級指導」（大班就讀、部分時段抽離輔導）。近年亦增設夜間中學與不登校（拒學）多元化學習支援。',
        reality_limits: '【實際觀察】公立義務教育校際硬件與基本師資均等度在 OECD 中名列前茅，但考取頂尖高中與大學仍高度依賴課外私塾（学習塾）開支；此外，公立教師指導課後部活（社團）導致長期超時工作、少子化引發鄉郊撤校合併，以及「不登校」學童人數上升是當前核心挑戰。',
        citations: [
          { org: '日本文部科學省 (MEXT)', doc: '《教育基本法》及《學校教育法》（e-Gov 法令檢索）', year: '1947 制定 / 現行有效', url: 'https://www.mext.go.jp/en/policy/education/overview/index.htm' },
          { org: '日本文部科學省 (MEXT)', doc: '高等學校等就學支援金制度（高校授業料の実質無償化）官方說明', year: '2020 修訂實施', url: 'https://www.mext.go.jp/a_menu/shotou/mushouka/index.htm' },
          { org: '國立高等專門學校機構 (KOSEN)', doc: 'KOSEN 五年一貫制工程教育制度架構', year: '現行制度', url: 'https://www.kosen-k.go.jp/english/' }
        ]
      },
      DEU: {
        economyId: 'DEU',
        subJurisdictions: [{"id":"baseline","label":"16 聯邦州綜合比較（預設）"},{"id":"de_by","label":"巴伐利亞州（Bayern · 4 年制小學＋三軌分流）","jurisdictionId":"DEU-BY-STMUK","jurisdictionName":"德國巴伐利亞自由州（Kultusministerium Bayern）","authority":"巴伐利亞州教育與文化部（StMUK）","effectivePeriod":"《巴伐利亞教育與教學法》（BayEUG）；G9（9 年制文理中學）於 2025/26 全面恢復首屆畢業","pathwayVisual":{"compulsoryAges":[6,18],"compulsoryLabel":"巴伐利亞 9 年全日制（6–15 歲）＋ 職教至 18 歲","milestone":"10 歲（小四末）按成績單平均分分流至 Mittelschule / Realschule / Gymnasium（G9）","stages":[{"start":3,"end":6,"label":"幼兒園","kind":"pre"},{"start":6,"end":10,"label":"4 年制 Grundschule","kind":"pri"},{"start":10,"end":16,"label":"三軌早期分流","kind":"lowsec"},{"start":16,"end":19,"label":"G9 Abitur / 雙軌職教","kind":"vet"},{"start":19,"end":22,"label":"公立大學（免學費）","kind":"high"}]},"structure":"巴伐利亞是德國**早期嚴格三軌分流**的代表邦：所有學童只共同就讀 **4 年小學（6–10 歲）**，小四結束即依德語、數學及自然社會科（HSU）成績平均分分流至文理中學（Gymnasium，現恢復 9 年制 G9）、實科中學（Realschule）或普通中學（Mittelschule）。","compulsory":"強制全日制義務教育由 6 歲起為期 **9 年**；未升讀全日制高中者須進入職業學校接受雙軌培訓直至年滿 18 歲或完成學徒期。","tracks":"保留清晰「學術 Abitur（G9）」與「雙軌學徒（Ausbildung）」分界；未達標者仍可透過後續職業高中（FOS/BOS）跨軌補考升讀應用科技大學或綜合大學。","equity":"巴伐利亞在全國全州教育評比（IQB）長期名列前茅，青年失業率極低；但 10 歲即由成績決定分流被批評較易放大家庭語言與課外輔導資源差距。","reality":"【邦級實況】企業深度參與雙軌學徒令職專學歷社會認受極高，同時巴伐利亞州在 2018 年起分階段把文理中學由 8 年（G8）改回 9 年（G9）以減輕學業壓縮壓力。","citations":[{"org":"Bayerisches Staatsministerium für Unterricht und Kultus","doc":"Das bayerische Schulsystem — Grundschule (1–4) & G9 im Gymnasium","year":"現行邦法 / 2025 G9","url":"https://www.km.bayern.de/"}]},{"id":"de_be","label":"柏林邦（Berlin · 6 年制小學＋較晚分流）","jurisdictionId":"DEU-BE-SENBJF","jurisdictionName":"德國柏林邦（Senatsverwaltung für Bildung, Jugend und Familie）","authority":"柏林邦教育、青年與家庭事務參議院","effectivePeriod":"2010 年柏林中學結構改革（兩軌制 Integrierte Sekundarschule + Gymnasium）","pathwayVisual":{"compulsoryAges":[6,18],"compulsoryLabel":"柏林 10 年全日制義務教育（6–16 歲）＋ 職教至 18 歲","milestone":"12 歲（小六末）才進入兩軌中學（綜合中學 ISS 或 6 年制 Gymnasium）","stages":[{"start":3,"end":6,"label":"免費 Kita 托幼","kind":"pre"},{"start":6,"end":12,"label":"6 年制 Grundschule","kind":"pri"},{"start":12,"end":16,"label":"ISS 綜合 / 文理兩軌","kind":"lowsec"},{"start":16,"end":19,"label":"Abitur / 雙軌職教","kind":"vet"},{"start":19,"end":22,"label":"公立大學（免學費）","kind":"high"}]},"structure":"柏林打破德國多數邦 4 年小學慣例，實行 **6 年制統一小學（6–12 歲）**延後分流年齡，並於 2010 年把初中合併為「整合綜合中學（ISS）」與「文理中學（Gymnasium）」兩軌，且提供全德最廣泛的國家雙語歐洲學校（SESB）。","compulsory":"全日制義務教育為期 **10 年**（比巴伐利亞多一年），加上後續職業學校義務直至 18 歲；學前托兒所（Kita）除伙食費外全面免費。","tracks":"無論就讀綜合中學（ISS）還是文理中學（Gymnasium），均設通往大學入學資格（Abitur）的通道，僅年限（12 年或 13 年）與選修安排有別。","equity":"延後分流至 12 歲旨在給予新移民及非德語母語學童更多時間適應語言；但大都市貧窮率、校舍修繕積壓與教師人手短缺令柏林的全州基礎能力測驗表現較南部邦份落後。","reality":"【邦級實況】柏林展現了同一聯邦共和國境內「延後分流與全面免費托幼」的另一套政策選擇，證明德國教育不能僅用「10 歲三軌分流」單一模板概括。","citations":[{"org":"Senatsverwaltung für Bildung, Jugend und Familie Berlin","doc":"Berliner Schulgesetz — 6-jährige Grundschule & Integrierte Sekundarschule (ISS)","year":"現行邦法","url":"https://www.berlin.de/sen/bildung/"}]}],
        name: '德國（16 聯邦州分權）',
        jurisdictionId: 'DEU-LAENDER-KMK',
        jurisdictionName: '16 聯邦州教育主權（KMK 協調＋聯邦《職業教育法》）',
        comparabilityStatus: 'subnational_variation',
        authority: '16 個聯邦州教育部、各州文教部長聯席會議（KMK）、聯邦教育與研究部（BMBF，負責企業端職教法規）',
        effectivePeriod: '1949《基本法》確立州文化主權；1969/2020《職業教育法》（BBiG）規範雙軌學徒制',
        pathwayVisual: {
          compulsoryAges: [6, 18],
          compulsoryLabel: '6–18 歲義務教育（9–10 年全日制＋其後職業學校義務）',
          milestone: '多數州 10 歲（柏林／勃蘭登堡 12 歲）小學後分流 · 15/16 歲進入雙軌制帶薪學徒或文理高中 Abitur',
          stages: [
            { start: 3, end: 6, label: '幼兒園 Kita', kind: 'pre' },
            { start: 6, end: 10, label: '小學4年(柏林6年)', kind: 'pri' },
            { start: 10, end: 16, label: '分流中學/綜合中學', kind: 'lowsec' },
            { start: 16, end: 19, label: '雙軌學徒Ausbildung / Abitur', kind: 'vet' },
            { start: 19, end: 22, label: '公立免學費大學/FH', kind: 'high' }
          ]
        },
        governance: '⚠️ 聯邦分權警示：《基本法》賦予 16 個聯邦州「文化與教育主權（Kulturhoheit）」，各州各自制定學校法、學年結構與課程，僅由 KMK 跨州協議維持畢業資格互認；唯獨企業端職業培訓規章由聯邦《職業教育法》（BBiG）統一立法。',
        structure: '6 歲入讀基礎小學（Grundschule）：**14 個聯邦州為 4 年制（6–10 歲），柏林與勃蘭登堡州為 6 年制（6–12 歲）**。義務教育通常涵蓋 9–10 年全日制學校，未繼續全日制高中者須履行非全日制職業學校義務（Berufsschulpflicht）至 18 歲。公立中小學及絕大多數州份公立大學免收學費（巴登—符騰堡州對非歐盟國際生收費除外）。',
        curriculum_eval: '小學畢業時依成績及教師評估建議分流至：文理中學（Gymnasium，修畢考取 Abitur 大學入學資格）、實科中學（Realschule）、主幹中學（Hauptschule）或不分流的綜合中學（Gesamtschule）；各州分流約束力及後期跨軌彈性不同。',
        vet: '全球知名的「雙軌制職業教育（Duale Ausbildung）」：青年與企業簽訂帶薪培訓合約（每週 3–4 天在企業實務訓練，1–2 天在州立職業學校上課），涵蓋逾 320 種國家認可職業，由工商會（IHK）或手工業商會統一考核，並可銜接應用技術大學（FH）。',
        teacher: '教師須完成大學學士＋教育碩士（或國家考試 Staatsexamen）及 1.5–2 年支薪教學實習（Referendariat）；多數聯邦州（柏林近年亦恢復）賦予合格公立教師終身公務員身分（Beamte），待遇穩定但跨州調動程序繁複。',
        inclusion: '低收入大學生與中高職生可按《聯邦教育資助法》（BAföG）領取半數無息貸款、半數助學金的生活補助；近年推動《聯合國殘疾人權利公約》融合教育，但部分州仍保留獨立特殊教育學校（Förderschulen）雙軌並存。',
        reality_limits: '【實際觀察】雙軌職教與免費公立大學大幅壓低青年失業率與學債，但約 10 歲過早分流被 OECD 與國內研究長期指出容易複製家庭社經與移民語言差距；近年亦同時面臨全日制托育／小學師資短缺及部分傳統手工行業學徒招不足的挑戰。',
        citations: [
          { org: '德國各州文教部長聯席會議 (KMK)', doc: 'Basic Structure of the Education System in the Federal Republic of Germany', year: '跨州現行框架', url: 'https://www.kmk.org/kmk/information-in-english.html' },
          { org: '德國聯邦教育與研究部 (BMBF)', doc: 'Vocational Training Act (Berufsbildungsgesetz - BBiG) & Dual VET', year: '2020 現代化修訂', url: 'https://www.bmbf.de/bmbf/en/education/the-german-vocational-training-system/the-german-vocational-training-system_node.html' },
          { org: 'OECD Education Policy Outlook', doc: 'Germany Country Profile: Early Tracking, Dual VET & Sub-national Governance', year: '比較研究參考', url: 'https://www.oecd.org/' }
        ]
      },
      USA: {
        economyId: 'USA',
        subJurisdictions: [{"id":"baseline","label":"聯邦底線＋50 州分權概覽（預設）"},{"id":"us_ca","label":"加州（California · CDE / UC-CSU 公立體系）","jurisdictionId":"USA-CA-CDE","jurisdictionName":"美國加州（California Department of Education ＋ 地方學區）","authority":"加州教育部（CDE）、加州大學系統（UC）與加州州立大學（CSU）","effectivePeriod":"2013 地方控制資助公式（LCFF）；2025–26 全面普及 4 歲免費過渡性幼稚園（UTK）","pathwayVisual":{"compulsoryAges":[6,18],"compulsoryLabel":"加州強制就學 6–18 歲（UTK 4 歲普遍免費入學）","milestone":"18 歲高中畢業；雙語認證印章（Seal of Biliteracy）與「A–G」大學必修軌道","stages":[{"start":3,"end":4,"label":"州立幼兒","kind":"pre"},{"start":4,"end":11,"label":"UTK–小五（K–5）","kind":"pri"},{"start":11,"end":14,"label":"初中 6–8 年級","kind":"lowsec"},{"start":14,"end":18,"label":"高中 9–12 年級","kind":"upsec"},{"start":18,"end":22,"label":"社區學院 / UC・CSU","kind":"high"}]},"structure":"加州採 K–5 小學、6–8 初中、9–12 高中，並於 2025–26 學年全面落實 **4 歲普遍免費過渡性幼稚園（UTK）**，銜接全美規模最大的免費首兩年「加州社區學院承諾計劃（California Promise）」與 UC／CSU 公立大學系統。","compulsory":"加州《教育法》規定 **6 至 18 歲**強制接受全日制教育（除非提前通過高中同等學歷測驗 CHSPE）；公營 K–12 學校及 UTK 全免學費。","tracks":"高中按「A–G」選修要求決定能否直入 UC／CSU 四年制大學，亦設職業技術教育（CTE）與雙語沉浸課程；全州高二／高三實施 CAASPP 統一評核。","equity":"2013 年推行 **LCFF（地方控制資助公式）**，按低收入、英語學習者及寄養兒童比例向學區發放額外州級加權撥款，減輕單靠地方物業稅帶來的資源差距；惟房屋與課外支援成本高企仍加劇城區不均。","reality":"【州級實況】加州在亞裔與拉丁裔雙語教育、社區學院免學費轉學通道上具高度包容性，但學區之間師資空缺、房屋生活成本及高中「A–G」修課完成率存在顯著區域差異。","citations":[{"org":"California Department of Education (CDE)","doc":"Universal PreKindergarten / Transitional Kindergarten (UTK) & Local Control Funding Formula (LCFF)","year":"2025–26 全面實施","url":"https://www.cde.ca.gov/"}]},{"id":"us_tx","label":"德州（Texas · TEA / 零州所得稅學區模式）","jurisdictionId":"USA-TX-TEA","jurisdictionName":"美國德州（Texas Education Agency ＋ 獨立學區 ISD）","authority":"德克薩斯州教育局（TEA）、州教育委員會（SBOE）及逾千個獨立學區（ISD）","effectivePeriod":"2019 HB 3 學校財政重整；STAAR 標準化評核與《德州基本知識與技能》（TEKS）課程","pathwayVisual":{"compulsoryAges":[6,19],"compulsoryLabel":"德州強制就學 6–19 歲（滿 6 歲至年滿 19 歲）","milestone":"STAAR 高中畢業課程結束試（EOC）；前 10% 畢業生自動錄取州立大學規則（UT Austin 為前 6%）","stages":[{"start":3,"end":5,"label":"資格學前班","kind":"pre"},{"start":5,"end":11,"label":"小學 K–5","kind":"pri"},{"start":11,"end":14,"label":"初中 6–8 年級","kind":"lowsec"},{"start":14,"end":18,"label":"高中 9–12（Endorsements）","kind":"upsec"},{"start":18,"end":22,"label":"州立大學 / 職訓","kind":"high"}]},"structure":"德州不設個人州所得稅，公立中小學高度依賴地方物業稅與州級教育基金撥款，由超過一千個「獨立學區（ISD）」直接管理 K–12 學校運作。","compulsory":"德州《教育法》規定 **6 歲至未滿 19 歲**（若就讀高中）須強制入學；全州設 5 項高中畢業「專業方向認證（Endorsements）」，涵蓋 STEM、商業工業、公共服務、藝術人文及跨學科。","tracks":"高中須通過 5 科 STAAR 課程結束（EOC）評核方可畢業；全州公立高中排名**前 10% 畢業生可獲州立大學自動錄取資格**（UT Austin 旗艦校現設為前 6%）。","equity":"透過「財富均等化（Recapture / Robin Hood 機制）」把高物業稅富裕學區部分稅收調撥予基層學區；但無州所得稅下物業稅壓力沉重，且英語學習者與特教資源常引發撥款爭論。","reality":"【州級實況】高人口增長帶動大型郊區學區擴建新校與雙語／CTE 課程，但內城與鄉郊小規模學區面臨教師薪酬競爭力與撥款通脹追趕挑戰。","citations":[{"org":"Texas Education Agency (TEA)","doc":"Texas Compulsory Attendance Law, STAAR End-of-Course & House Bill 3 School Finance","year":"現行州法","url":"https://tea.texas.gov/"}]}],
        name: '美國（50 州與地方學區）',
        jurisdictionId: 'USA-STATE-LOCAL',
        jurisdictionName: '50 州憲法管轄＋逾 13,000 個地方學區（聯邦 ESSA 補充）',
        comparabilityStatus: 'subnational_variation',
        authority: '各州教育廳（State Boards）、地方民選學區委員會（School Districts）、聯邦教育部（僅掌補充補助與民權監督）',
        effectivePeriod: '各州義務教育法（多為 5/6–16/18 歲）；1975/2004《身心障礙者教育法》（IDEA）；2015《每位學生成功法》（ESSA）',
        pathwayVisual: {
          compulsoryAges: [6, 17],
          compulsoryLabel: '約 5/6–16/18 歲（50 州法定起止年齡不一；公立 K–12 免費）',
          milestone: '不設全國統考 · 綜合高中學分制（AP/IB 選修）· 18 歲銜接 2 年制社區學院或 4 年制大學',
          stages: [
            { start: 3, end: 5, label: 'Pre-K(部分州公費)', kind: 'pre' },
            { start: 5, end: 11, label: '小學 K–5', kind: 'pri' },
            { start: 11, end: 14, label: '初中 Middle 6–8', kind: 'lowsec' },
            { start: 14, end: 18, label: '綜合高中 9–12', kind: 'upsec' },
            { start: 18, end: 22, label: '社區學院2年 / 大學4年', kind: 'high' }
          ]
        },
        governance: '⚠️ 高度分權警示：美國聯邦憲法未將教育列為聯邦權力，K–12 課程標準、畢業要求與師資發牌完全由 50 州及地方民選學區決定；聯邦經費通常僅佔公立中小學總收入約一成以下。',
        structure: '普遍採 K–12 結構（1 年幼稚園 Kindergarten＋5 年小學＋3 年初中＋4 年綜合高中），其後銜接 2 年制公立社區學院（Community College）或 4 年制公立州立大學／私立大學。公立 K–12 對學區內所有居住學童免費（不論移民身分，依 1982 Plyler v. Doe 判例），但義務教育結束年齡由各州自訂（16 至 18 歲不等）。',
        curriculum_eval: '無全國統一課程或全國大學入學統考；高中採學分選課制，同校內透過榮譽班及大學先修課程（AP / IB）彈性分層。大學入學多採綜合評估（高中 GPA、課程難度、SAT/ACT〔不少院校改為選交〕、課外活動與自述）。',
        vet: '中學階段把生涯與技術教育（CTE）整合為綜合高中選修學程而非獨立過早分流；高中畢業後主要由遍布各州的公立「社區學院」提供低學費副學士職業技能培訓，並設學分轉入州立四年制大學的「2+2」升學橋樑。',
        teacher: '教師執照由各州獨立核發（跨州任教常需重新認證或依互惠協議轉換），薪酬由各地方學區按當地財政及教師工會集體談判決定，同一州內富裕郊區與城市基層學區起薪與教學設備可有顯著落差。',
        inclusion: '聯邦《每位學生成功法》（ESSA Title I）向高貧困率學校提供補充撥款，並設免費／減價校園午餐；《身心障礙者教育法》（IDEA）賦予每位合資格殘障學童法定權利，由校方與家長共同制定具法律約束力的「個別化教育計劃（IEP）」。高等教育設聯邦 Pell Grant 助學金。',
        reality_limits: '【實際觀察】頂尖研究型大學與社區學院彈性轉軌極具活力，但公立中小學經費高度依賴**地方物業稅（Property Tax）**，導致居住隔離直接轉化為學區資源不均；此外，四年制大學學費高昂與逾萬億美元聯邦學生貸款負擔，是影響美國青年世代資產累積的重大結構問題。',
        citations: [
          { org: '美國聯邦教育部 (U.S. Dept. of Education)', doc: 'Every Student Succeeds Act (ESSA) & Federal Role in Education', year: '2015 立法生效', url: 'https://www.ed.gov/laws-and-policy/laws-preschool-grade-12-education/every-student-succeeds-act-essa' },
          { org: '美國聯邦教育部 (U.S. Dept. of Education)', doc: 'Individuals with Disabilities Education Act (IDEA) - IEP Statutory Rights', year: '2004 修訂現行', url: 'https://sites.ed.gov/idea/' },
          { org: '美國國家教育統計中心 (NCES)', doc: 'State Compulsory School Attendance Laws & Public School Revenue Sources', year: '官方統計彙編', url: 'https://nces.ed.gov/' }
        ]
      },
      CHN: {
        economyId: 'CHN',
        name: '中國內地',
        jurisdictionId: 'CHN-MOE-LOCAL',
        jurisdictionName: '中央立法與課程標準＋省級高考統籌／縣市義務教育管理',
        comparabilityStatus: 'definition_differs',
        authority: '中華人民共和國教育部、各省級教育廳及招生考試院、縣／區級人民政府',
        effectivePeriod: '1986《義務教育法》（2006 修訂全面免學雜費）；2021「雙減」政策；2022 新修訂《職業教育法》生效',
        pathwayVisual: {
          compulsoryAges: [6, 15],
          compulsoryLabel: '6–15 歲九年法定義務教育（公立免學雜費與免費教科書）',
          milestone: '15 歲市級「中考」普職分流 · 18 歲全國「高考」（按分省招生計劃及省分數線錄取）',
          stages: [
            { start: 3, end: 6, label: '幼兒園3年', kind: 'pre' },
            { start: 6, end: 12, label: '小學6年(部分5年)', kind: 'pri' },
            { start: 12, end: 15, label: '初中3年(中考)', kind: 'lowsec' },
            { start: 15, end: 18, label: '普通高中 / 中職3年', kind: 'vet' },
            { start: 18, end: 22, label: '本科4年 / 高職專科3年', kind: 'high' }
          ]
        },
        governance: '單一制中央統籌框架下實行「國務院領導、省級統籌、以縣為主」的義務教育管理體制：教育部統一制定國家課程方案與教材標準，但地方財政實力與省級高教名額分配造成顯著省際與城鄉執行差異。',
        structure: '多數省份採「六三制」（6 年小學＋3 年初中，上海及山東部分地區採「五四制」），構成 6–15 歲九年法定義務教育（免學雜費、免費提供國家課程教科書）。高中階段（15–18 歲，非義務教育、需收學費）分為普通高中與中等職業學校；高等教育分 3 年制高職專科與 4 年制本科。',
        curriculum_eval: '義務教育階段原則採免試就近入學（多與戶籍或房產／居住證積分掛鈎）；初中畢業應考市級統一「中考」，決定升入重點普通高中抑或中職；高三應考全國統一「高考」（近年多省推行「3+1+2」新高考選科），按**各省分省定額計劃及省內分數線**錄取。',
        vet: '擁有全球規模最大的中職與高職專科體系；2022 年 5 月生效的新修訂《職業教育法》明文取消「初中後普職剛性比例限制」表述，改為「因地制宜、職普協調發展」，並擴展「職教高考」及職業本科貫通升學通道。',
        teacher: '實行全國統一中小學教師資格考試（國考）與定期註冊制度；公立學校具「事業編制」教師享有較高職業穩定性，國家設有「特崗教師計劃」及公費師範生制度補充中西部農村師資，但城鄉學校待遇差距仍影響骨幹教師流向。',
        inclusion: '農村義務教育實施營養改善計劃及家庭經濟困難寄宿生生活補助；針對龐大進城務工人員隨遷子女推行「流入地政府和公辦學校為主、以居住證為主要依據」入學政策，惟特大城市公辦學位緊張及異地參加中考／高考仍設社保與居住年限門檻。',
        reality_limits: '【實際觀察】高等教育毛入學率迅速跨越六成、理工科人才規模龐大；但中考分流焦慮與重點大學省際錄取率差異令家庭升學競爭激烈（2021「雙減」嚴控學科類校外培訓後，部分需求轉向非學科或私教），同時青年大學畢業生結構性就業匹配成為近年政策焦點。',
        citations: [
          { org: '全國人大國家法律法規數據庫', doc: '《中華人民共和國義務教育法》（1986 制定／2006 全面修訂）', year: '現行法例', url: 'https://flk.npc.gov.cn/' },
          { org: '中華人民共和國教育部', doc: '《中華人民共和國職業教育法》（2022 年 4 月修訂，5 月 1 日生效）', year: '2022 生效', url: 'http://www.moe.gov.cn/' },
          { org: '中華人民共和國教育部', doc: '全國教育事業發展統計公報及進城務工人員隨遷子女入學政策指引', year: '年度公報', url: 'http://www.moe.gov.cn/jyb_sjzl/' }
        ]
      },
      IND: {
        economyId: 'IND',
        subJurisdictions: [{"id":"baseline","label":"聯邦《RTE》＋28 邦分權概覽（預設）"},{"id":"in_kl","label":"喀拉拉邦（Kerala · 高識字率與公營基層投入）","jurisdictionId":"IN-KL-GED","jurisdictionName":"印度喀拉拉邦（General Education Department, Kerala）","authority":"喀拉拉邦普通教育部與地方自治機構（Panchayats）","effectivePeriod":"數十年持續高公共教育與衛生投資；2016 起「公立教育保護運動（Pothuvidyabhyasa Samrakshana Yajnam）」","structure":"喀拉拉邦長期把教育置於地方公共預算核心，建立密集公營與政府資助（Aided）中小學網絡（以馬拉雅拉姆語及英語雙軌授課），幾乎每個村落均具可及校舍。","equity":"整體識字率逾九成（高居全印首位），女童入學與男女比例顯著優於全國平均；惟高等教育與本地高薪職位有限，大量畢業生仍須赴海灣國家或他邦就業。","reality":"【邦級實況】證明在人均 GDP 尚屬中低水平的地區，持續基層公營學校投資與營養午餐計劃仍能大幅提升基礎讀寫算與性別平權成果。","citations":[{"org":"Government of Kerala — General Education Department","doc":"Public Education Rejuvenation Mission & State School Statistics","year":"現行邦政策","url":"https://education.kerala.gov.in/"}]},{"id":"in_mh","label":"馬哈拉施特拉邦（Maharashtra · 孟買雙軌都會與多元語種）","jurisdictionId":"IN-MH-MED","jurisdictionName":"印度馬哈拉施特拉邦（School Education & Sports Dept.）","authority":"馬哈拉施特拉邦學校教育部（MSBSHSE）與孟買市立學校系統","effectivePeriod":"《2009 免費及義務教育權法》（RTE）邦級實施規則（含私校 25% 弱勢保留學額）","structure":"涵蓋印度金融中心孟買、科技樞紐浦那及廣大內陸農業縣市，並存馬拉地語、英語、印地語及烏爾都語等多種授課語種學校及聯邦 CBSE／ICSE 私立系統。","equity":"都市中產高度流向英語私校，導致市立公立校生源集中於低收入與外來務工家庭；邦政府依《RTE》推行私校 25% 弱勢保留名額補償，但跨階層學費外開支仍存阻力。","reality":"【邦級實況】折射印度工業與金融強邦內部「都會英語私立教育與農村／貧民窟公校」並存的深層教育雙軌現象。","citations":[{"org":"Government of Maharashtra — School Education Department","doc":"RTE 25% Admission Portal & Maharashtra State Board (MSBSHSE) Framework","year":"現行邦法規","url":"https://education.maharashtra.gov.in/"}]}],
        name: '印度（聯邦與各邦共管）',
        jurisdictionId: 'IND-CONCURRENT',
        jurisdictionName: '憲法中央與 28 邦共同管轄（RTE 法定底線＋NEP 2020 各邦過渡）',
        comparabilityStatus: 'definition_differs',
        authority: '印度聯邦教育部、各邦教育廳與邦立考試局（State Boards）、中央中等教育委員會（CBSE）',
        effectivePeriod: '2010-04-01《免費與義務教育兒童權利法》（RTE Act）生效；2020《國家教育政策》（NEP 2020）分階段推行中',
        pathwayVisual: {
          compulsoryAges: [6, 14],
          compulsoryLabel: '6–14 歲法定免費義務教育（RTE Act 1–8 年級）',
          milestone: '傳統 10+2 正向 NEP 5+3+3+4 過渡 · 10 年級及 12 年級全國／各邦會考 · 頂尖院校 JEE/NEET 統考',
          stages: [
            { start: 3, end: 8, label: 'NEP基礎期(3年學前+1-2年級)', kind: 'pre' },
            { start: 8, end: 11, label: '預備期(3-5年級)', kind: 'pri' },
            { start: 11, end: 14, label: '中級期(6-8年級)', kind: 'lowsec' },
            { start: 14, end: 18, label: '中學期(9-12年級)', kind: 'upsec' },
            { start: 18, end: 22, label: '大學3-4年 / IIT / ITI職訓', kind: 'high' }
          ]
        },
        governance: '⚠️ 聯邦共管與過渡提示：1976 年憲法修正案將教育列入中央與邦「共同管轄清單（Concurrent List）」。聯邦制定全國法律底線（RTE）與政策藍圖（NEP 2020），但絕大多數公立學校經費、教學語言與課程落地由 28 個邦政府各自決定，部分邦更對 NEP 三語政策持保留態度。',
        structure: '依 2009《兒童免費與義務教育權利法》（RTE Act），**6–14 歲（1–8 年級）為法定免費義務教育**。學制架構正由沿用多年的「10+2」（10 年級初等／中等會考＋2 年高中）逐步向 NEP 2020 提出的「5+3+3+4」（涵蓋 3–18 歲，把 3–6 歲幼兒保育納入基礎階段課程框架）過渡，各邦進度不一。',
        curriculum_eval: '全國中央委員會（CBSE / CISCE）與各邦考試委員會並行；10 年級與 12 年級公開會考決定升學分科，考取頂尖聯邦院校（如印度理工學院 IIT、國立醫學院）則須參加競爭極度激烈的全國入學試（JEE / NEET / CUET）。',
        vet: '傳統正規職訓由工業培訓學院（ITI）及理工專科學校提供，但因社會長期重文憑輕技職且非正式經濟龐大，正規職訓滲透率偏低；NEP 2020 推動由 6 年級起引入職業體驗實習並建立國家學分框架（NCrF）。',
        teacher: '公立教師須具備教育學位（D.El.Ed / B.Ed）並通過中央或邦級教師資格測驗（CTET / STET）；然而各邦財政差異極大，部分北部人口大邦長期存在正式教師空缺、依賴代課教師及單師多級教學現象。',
        inclusion: '公立及資助學校實施全球最大規模的校園熱食營養午餐計劃（PM POSHAN）以提高入學與留校率；RTE Act 第 12(1)(c) 條強制非少數群體私立學校保留 25% 起始年級名額予弱勢及低收入學童（由政府補貼定額學費）；聯邦高教對表列種姓（SC）、表列部落（ST）、其他落後階層（OBC）及經濟弱勢（EWS）設有憲制保留配額。',
        reality_limits: '【實際觀察】初等教育入學率已近普及且頂尖科技精英享譽全球，但必須區分「入學率（投入）」與「實際讀寫算能力（結果）」——ASER 農村教育獨立抽樣調查長期揭示不少高年級學童未達低年級基礎閱讀水平，也促使大量中低收入家庭轉投收費低廉的私立學校，形成鮮明的公私與邦際分化。',
        citations: [
          { org: '印度聯邦教育部 (Ministry of Education)', doc: 'The Right of Children to Free and Compulsory Education (RTE) Act, 2009', year: '2010-04-01 生效', url: 'https://www.education.gov.in/rte' },
          { org: '印度聯邦教育部 (Ministry of Education)', doc: 'National Education Policy (NEP) 2020 — 5+3+3+4 Curricular Structure', year: '2020 發布推行中', url: 'https://www.education.gov.in/nep/about-nep' },
          { org: 'ASER Centre (Pratham)', doc: 'Annual Status of Education Report (Rural) — Foundational Learning Outcomes', year: '抽樣調查方法參考', url: 'https://asercentre.org/' }
        ]
      },
      BRA: {
        economyId: 'BRA',
        subJurisdictions: [{"id":"baseline","label":"聯邦《LDB》＋州／市三級概覽（預設）"},{"id":"br_sp","label":"聖保羅州（São Paulo · 全國中學基石與 USP 旗艦體系）","jurisdictionId":"BR-SP-SEDUC","jurisdictionName":"巴西聖保羅州（SEDUC-SP ＋ 州立大學 USP/UNICAMP/UNESP）","authority":"聖保羅州教育局（SEDUC-SP）與聖保羅州立大學系統","effectivePeriod":"1989 年起聖保羅州將 ICMS 州增值稅固定比例撥予三所州立公立大學自主運作","structure":"擁有拉美規模最龐大的州立中學網絡及全巴西頂尖免費公立研究型大學（USP、UNICAMP），財政獨立由州稅（ICMS）固定份額保障。","equity":"州立中學近年推動全日制（PEI）與職業技術整合軌道，但大聖保羅都會區公校師資負擔與高收入私立預科學校之間的升學競爭依然顯著。","reality":"【州級實況】顯示經濟核心州份具備穩定稅收供養頂尖免費大學，但基礎公校質素提升仍決定配額制下基層學生的長期保留率。","citations":[{"org":"Secretaria da Educação do Estado de São Paulo (SEDUC-SP)","doc":"Programa Ensino Integral (PEI) & State Higher Education Funding","year":"現行州政策","url":"https://www.educacao.sp.gov.br/"}]},{"id":"br_ce","label":"塞阿拉州（Ceará · 財政激勵與基礎識字改革範例）","jurisdictionId":"BR-CE-SEDUC","jurisdictionName":"巴西塞阿拉州（SEDUC-CE · 州與市級財政掛鈎協作）","authority":"塞阿拉州教育局與轄下 184 個市政府","effectivePeriod":"2007 年起將州稅（ICMS）分予市政府之份額與基礎識字率進步掛鈎（PAIC 計劃）","structure":"位於傳統較貧困的巴西東北部，透過制度設計把原本由「市政府」負責的幼兒及小學階段與州級財政撥款、統一教材和教師培訓緊密掛鈎。","equity":"索布拉爾（Sobral）等市鎮在聯邦基礎教育發展指數（IDEB）由中下游躍居全國最前列，成為發展中國家以財政問責改善公校基礎識字的經典研究案例。","reality":"【州級實況】證明即使在低收入聯邦州份，只要釐清「州支援＋市執行」的財政激勵與評核機制，公校學習成效仍可顯著躍升。","citations":[{"org":"Governo do Estado do Ceará / World Bank","doc":"PAIC — Programa Alfabetização na Idade Certa & ICMS Educacional","year":"2007–現行評估","url":"https://www.seduc.ce.gov.br/"}]}],
        name: '巴西聯邦共和國',
        jurisdictionId: 'BRA-FED-3TIER',
        jurisdictionName: '聯邦《教育方針與基礎法》LDB＋聯邦／州／市三級憲制分工',
        comparabilityStatus: 'subnational_variation',
        authority: '巴西聯邦教育部（MEC）、26 州及聯邦區教育廳、逾 5,500 個市政府教育局',
        effectivePeriod: '1988《聯邦憲法》；1996《國家教育方針與基礎法》（LDB）；2009 憲法修正案擴至 4–17 歲強制；2012/2023《聯邦配額法》',
        pathwayVisual: {
          compulsoryAges: [4, 17],
          compulsoryLabel: '4–17 歲憲法強制免費基礎教育（含學前、九年基礎及三年高中）',
          milestone: '市辦幼小 · 州辦初高中 · 17/18 歲全國 ENEM 統考＋聯邦公立免費大學 50% 公校及族群配額',
          stages: [
            { start: 4, end: 6, label: '強制學前2年', kind: 'pre' },
            { start: 6, end: 11, label: '基礎教育前段5年(市主責)', kind: 'pri' },
            { start: 11, end: 15, label: '基礎教育後段4年(市/州)', kind: 'lowsec' },
            { start: 15, end: 18, label: '高中/技術高中3年(州主責)', kind: 'upsec' },
            { start: 18, end: 22, label: '免費聯邦大學(配額)/私立大學', kind: 'high' }
          ]
        },
        governance: '三級聯邦分工明確：聯邦制定全國共同核心課程（BNCC）並直接營辦頂尖公立聯邦大學與聯邦技術學院；**市政府主要負責幼兒教育與小學，州政府主要負責初中與高中**；透過憲法永久化的「基礎教育維護與發展基金（FUNDEB）」對貧困市州進行稅收再分配補貼。',
        structure: '2009 年憲法第 59 號修正案將**免費強制基礎教育大幅擴展至 4–17 歲**，涵蓋 2 年學前教育（Pré-escola，4–5 歲）、9 年基礎教育（Ensino Fundamental，6–14 歲）及 3 年高中（Ensino Médio，15–17 歲）。公立中小學及公立聯邦／州立大學均完全免收學費。',
        curriculum_eval: '基礎教育依全國共同核心（BNCC）授課；高中畢業生主要透過「全國高中考試（ENEM）」成績，經統一遴選系統（SiSU）申請免費公立大學，或申請私立大學政府獎助學金（ProUni / FIES）。',
        vet: '由兩大支柱構成：聯邦政府直屬的「聯邦教育、科學與技術學院網絡（Rede Federal EPCT）」提供高質素高中與技術整合課程，以及由工商業界薪資附加費資助的「S 系統（如 SENAI 工業學徒培訓、SENAC 商業培訓）」提供實務職訓。',
        teacher: '公立教師須具高等教育師範學歷（Licenciatura）並通過公職公開招考（Concurso Público）；聯邦設有「全國公立基礎教育教師法定最低薪資底線（Piso Salarial Nacional）」，但多數公立中小學仍採半日上下午輪班制，不少教師需跨校兼課。',
        inclusion: '針對歷史上「富裕家庭讀私立中學考入免費公立頂尖大學、基層讀公立中學卻自費讀私立大學」的逆向補貼結構，**2012 年《配額法》（Lei nº 12.711/2012，2023 年第 14.723 號法修訂延續）**強制所有聯邦大學及聯邦技術高中保留 **50% 學額予公立學校畢業生**，並按低收入、非裔／混血／原住民／基隆博拉社群（Quilombolas）及殘疾人士人口比例細分；低收入學童出席率亦與 Bolsa Família 家庭現金津貼掛鈎。',
        reality_limits: '【實際觀察】配額法顯著改變了聯邦大學校園的階層與族群多元面貌，但市州立公立中小學課時偏短（半日制為主）、基礎數理學習落差與高中輟學率（青年提早投入非正式勞動補貼家計）仍是制約底層向上流動的根本瓶頸。',
        citations: [
          { org: '巴西總統府法規庫 (Planalto)', doc: 'Lei nº 9.394/1996 (Lei de Diretrizes e Bases da Educação Nacional - LDB)', year: '1996 制定 / 現行修訂', url: 'https://www.planalto.gov.br/ccivil_03/leis/l9394.htm' },
          { org: '巴西總統府法規庫 (Planalto)', doc: 'Lei nº 12.711/2012 及 Lei nº 14.723/2023（聯邦大學與技術院校配額法修訂）', year: '2012 生效 / 2023 修訂', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14723.htm' },
          { org: '巴西教育部研究機構 (INEP)', doc: 'Censo Escolar & ENEM 教育統計與評估制度文件', year: '年度統計', url: 'https://www.gov.br/inep/' }
        ]
      },
      EUU: {
        economyId: 'EUU',
        name: '歐盟（EU-27 協調層級）',
        jurisdictionId: 'EUU-TFEU-165',
        jurisdictionName: '歐盟超國家支持與協調層級（無成員國國內學制立法權）',
        comparabilityStatus: 'jurisdiction_inapplicable',
        authority: '歐盟執委會教育青年體育文化總署（DG EAC）；實際學制主權完全歸屬 27 個成員國（或成員國內部各州／大區）',
        effectivePeriod: '《歐盟運作條約》（TFEU）第 165–166 條；1987 起 Erasmus（2021–2027 Erasmus+）；1999 起博洛尼亞進程 ECTS',
        pathwayVisual: {
          compulsoryAges: null,
          compulsoryLabel: '管轄不適用：27 成員國各自規定（歐盟條約禁止統一國內學制）',
          milestone: 'K–12 由各成員國主權決定 · 高等教育及職教透過 ECTS 學分與 EQF 八級資歷架構跨境互認',
          stages: [
            { start: 3, end: 18, label: '成員國各自管轄學前至高中（無歐盟統一學制）', kind: 'coord' },
            { start: 18, end: 22, label: 'Erasmus+ 交流 · ECTS 學分互認', kind: 'high' }
          ]
        },
        governance: '⛔ 管轄地不適用說明：依《歐盟運作條約》（TFEU）第 165 及 166 條，教學內容、教育體系組織及文化語言多樣性**完全屬 27 個成員國主權**，條約明文排除歐盟對成員國教育法規進行協調統一（harmonisation）。因此不存在「歐盟統一學制」。',
        structure: '【無等價國內學制】成員國之間差異極大：例如德國多數州 10 歲小學後分流，而芬蘭與瑞典採 7–16 歲九年一貫不分流綜合基礎學校；義務教育年限、開學年齡及大學是否免學費亦由各國自訂。歐盟公民在另一成員國就讀大學時，依歐盟不歧視原則享有與東道國國民相同的學費待遇。',
        curriculum_eval: '無歐盟統一課程或統一入學考試；歐盟僅在「歐洲教育區（European Education Area）」框架下設定跨國共同參考目標（如降低過早離校率、提升數碼與外語能力基準），不替代各國公開試。',
        vet: '透過「哥本哈根進程」、Europass 技能履歷、歐洲職教學分制度及 **歐洲資歷架構（EQF，第 1 至 8 級）**，讓一國取得的學徒或技職資格可對應另一成員國的資歷等級，便利單一市場內技術勞工跨境流動。',
        teacher: '師資培育與聘任完全屬各成員國（或如德國各聯邦州）職權；歐盟透過《專業資格互認指令》（Directive 2005/36/EC）協助持牌教師在符合語言及補償要求下申請於另一成員國執教，並資助 eTwinning 跨國教師進修。',
        inclusion: '透過 Erasmus+ 計劃提供包含弱勢背景及殘障學生的額外跨境交流補助金，並運用歐洲社會基金（ESF+）資助較低收入地區成員國改善校園設施、職業培訓與少數群體（如羅姆人學童）共融項目。',
        reality_limits: '【比較方法限制】研究歐洲教育時，**絕不可用歐盟平均數代替單一國家制度**；亦須分清「歐盟法律機制（如公民同等待遇、EQF）」與「政府間自願合作（如涵蓋 49 國的博洛尼亞進程高等教育區，範圍大於歐盟 27 國）」。',
        citations: [
          { org: '歐盟官方公報 (EUR-Lex)', doc: 'Treaty on the Functioning of the European Union (TFEU), Articles 165 & 166', year: '現行條約', url: 'https://eur-lex.europa.eu/' },
          { org: '歐盟教育資訊網 (Eurydice Network)', doc: 'The Structure of the European Education Systems — National Diagrams & Compulsory Ages', year: '年度跨國對照報告', url: 'https://eurydice.eacea.ec.europa.eu/' },
          { org: '歐盟執委會 (European Commission)', doc: 'European Education Area, Erasmus+ & European Qualifications Framework (EQF)', year: '2021–2027 周期', url: 'https://education.ec.europa.eu/' }
        ]
      }
    }
  },

  healthcare: {
    id: 'healthcare',
    title: '醫療與公共衛生制度深度比較（X37 / H31）',
    shortTitle: '醫療制度（全新深化）',
    subtitle: '嚴格區分「融資與法定保障規則」、「基層轉診與公私營分工」及「輪候時間／個人自付風險等實際體驗」，不從單一開支或壽命指標推論整體品質。',
    angles: ['X37', 'X38', 'X39', 'H31'],
    profileModule: 'D10',
    source: 'S20 / S21 / S16',
    presets: [
      { label: '四大經典醫療融資原型對照', ids: ['HKG', 'SGP', 'DEU', 'USA'], note: '稅收資助公營安全網 vs 3M 強制儲蓄＋大病險 vs 法定社會醫保 (GKV) vs 多元私保拼合' },
      { label: '東亞高齡社會醫保與近期改革', ids: ['HKG', 'SGP', 'JPN', 'CHN'], note: '對照香港 2026 收費改革、新加坡 Healthier SG、日本高額療養費封頂與中國職工／居民雙池' },
      { label: '憲制免費公營 vs 發展中擴面與跨境卡', ids: ['BRA', 'IND', 'DEU', 'EUU'], note: '比較巴西 SUS 全民免費公營、印度 PM-JAY 住院保障（2024 擴至 70+）與歐盟 EHIC 跨境協調' }
    ],
    fields: [
      { key: 'governance', label: '管轄架構、核心法源與近期重大修訂', group: 'design', claimType: 'institutional_rule', hint: '制度由中央、州／邦抑或法定醫保基金會管理？近期有哪些改革生效？' },
      { key: 'financing', label: '核心融資模式與風險分攤結構', group: 'design', claimType: 'institutional_rule', hint: '醫療經費主要來自一般稅收、薪資社會保險、強制個人儲蓄抑或商業保費？' },
      { key: 'eligibility', label: '法定保障人群、身分資格與排除邊界', group: 'eligibility', claimType: 'institutional_rule', hint: '「全民」是否包含外籍居民、非正式勞工或無業家屬？誰會跌出保障網？' },
      { key: 'delivery', label: '基層醫療、專科轉診守門與公私營分工', group: 'operation', claimType: 'institutional_rule', hint: '患者能否直接看專科／大醫院？公營與私營各自承擔門診或住院的哪一部分？' },
      { key: 'copay_safety', label: '個人自付費用（OOP）、封頂機制與弱勢安全網', group: 'eligibility', claimType: 'institutional_rule', hint: '生重病時每月／每年個人自付有否法定上限？赤貧患者如何獲豁免？' },
      { key: 'access_outcomes', label: '服務可及性、輪候表現與居民實際體驗', group: 'outcomes', claimType: 'reported_experience', hint: '法定有保障後，現實中面對的是輪候時間長、自付藥費高抑或保費帳單風險？' },
      { key: 'limits', label: '資料口徑與跨國比較限制', group: 'outcomes', claimType: 'source_interpretation', hint: '閱讀此地醫療數據（如預期壽命、醫療佔 GDP 比重）時最容易產生甚麼誤讀？' }
    ],
    entities: {
      HKG: {
        economyId: 'HKG',
        name: '香港特別行政區',
        jurisdictionId: 'HKG-HHB-HA',
        jurisdictionName: '香港特區全境（醫務衛生局政策＋醫院管理局公營醫院網絡）',
        comparabilityStatus: 'comparable',
        authority: '醫務衛生局（HHB）、醫院管理局（HA，法定公營醫院機構）、衛生署（DH）',
        effectivePeriod: '1990《醫院管理局條例》；2019-04 自願醫保計劃（VHIS）；2022-12《基層醫療健康藍圖》；2026-01-01 公營醫療收費改革生效',
        architectureVisual: {
          archetype: '稅收重度資助公營安全網＋私營雙軌',
          pillars: [
            { name: '一般稅收公營供給', role: '主導安全網（承擔絕大多數住院）', level: 'high' },
            { name: '法定強制社會醫保', role: '不設強制全民醫保供款', level: 'none' },
            { name: '強制個人醫療儲蓄', role: '不設（僅強積金退休儲蓄）', level: 'none' },
            { name: '私營保險／自付雙軌', role: '門診主力＋自願醫保 VHIS 分流', level: 'mid' }
          ],
          gatekeeping: '私家西醫主導基層門診；地區康健中心推動家庭醫生慢性病共治',
          protection: '危殆／危急急症免費＋綜援及低收入醫療費用減免安全網（私營無收費上限）'
        },
        governance: '單一特區管轄，由醫務衛生局制定整體政策，法定機構醫院管理局（HA，依第 113 章成立）統一管理全港 43 間公立醫院及公營門診。近年推進兩大結構改革：2022 年底發表《基層醫療健康藍圖》（成立基層醫療署及十八區地區康健中心），以及 **2026 年 1 月 1 日正式實施公營醫療收費改革**。',
        financing: '不設強制社會醫療保險稅或醫療公積金。公營醫院系統由政府**一般稅收高比例直接資助**（整體資助率長期維持約九成上下）；私營醫療則由個人直接自付（OOP）、僱主團體醫保及獲稅務扣減的個人「自願醫保計劃（VHIS）」共同支付。',
        eligibility: '凡持香港身分證人士及11歲以下香港居民均屬「符合資格人士」，無須事先供款即可按大幅資助收費使用公營醫院服務；外籍家庭傭工亦按符合資格收費並由僱主法定承擔醫療費用。非符合資格旅客則須按收回成本全額收費。',
        delivery: '典型「公私雙軌分工失衡與重整」：基層普通門診約七成由私營西醫及中醫提供（就診便捷）；住院病床日數則約九成集中於醫管局公立醫院（承擔絕大多數重症、急症與複雜手術）。為扭轉「重治療、輕預防」，政府正透過「慢性疾病共同治理先導計劃」資助市民配對私家家庭醫生篩查管理三高。',
        copay_safety: '公營收費低廉但按引導分流原則調整：自 **2026 年 1 月 1 日收費改革起，公立急症室第一、二類（危殆及危急）病人豁免收費**，非危急次緊急類別調整至 400 港元以減少濫用，並優化自費藥物安全網（撒瑪利亞基金、關愛基金）及醫療費用減免機制，加強保障「貧、急、重、危」病人；長者另享每年長者醫療券用於私營基層服務。',
        access_outcomes: '【實際體驗】香港男女預期壽命位居全球最前列，且市民極少因突發急重症在公立醫院無力支付基本住院費而破產；然而公營醫院非緊急專科門診（如骨科、眼科、內科穩定新症）與擇期檢查輪候時間可長達數月乃至逾年，促使具經濟能力者購買私保轉往收費昂貴且透明度不一的私家醫院。',
        limits: '【比較限制】切勿因香港「不設全民強制醫保基金」而誤判為缺乏全民保障——稅收直接資助的公營醫院實質發揮了全民安全網功能（類似英國 NHS 稅收融資邏輯，但基層門診高度私營化）；同時，高預期壽命受飲食、高密度公共交通步行與公共衛生多因素影響，不可單歸功於醫療融資制度。',
        citations: [
          { org: '香港特區醫務衛生局 (HHB)', doc: '《基層醫療健康藍圖》（Primary Healthcare Blueprint）及香港醫療衛生開支統計帳目', year: '2022-12 發布 / 年度更新', url: 'https://www.primaryhealthcare.gov.hk/' },
          { org: '香港醫院管理局 (HA)', doc: '公營醫療收費改革（Public Healthcare Fees and Charges Reform）官方專頁', year: '2026-01-01 正式生效', url: 'https://www.ha.org.hk/goto/newfees&charges/en/' },
          { org: '香港醫務衛生局自願醫保計劃辦事處', doc: '自願醫保計劃（VHIS）標準計劃與靈活計劃規管框架', year: '2019-04 推出', url: 'https://www.vhis.gov.hk/' }
        ]
      },
      SGP: {
        economyId: 'SGP',
        name: '新加坡共和國',
        jurisdictionId: 'SGP-MOH',
        jurisdictionName: '新加坡全國（衛生部 MOH 統籌＋中央公積金局 CPF 醫保核算）',
        comparabilityStatus: 'comparable',
        authority: '新加坡衛生部（MOH）、三大公共醫療集群（SingHealth、NHG、NUHS）、中央公積金局（CPF Board）',
        effectivePeriod: '1984 MediSave；1993 MediFund；2015-11 全民終身 MediShield Life 生效；2023-07 Healthier SG 全國啟動',
        architectureVisual: {
          archetype: 'S + 3M 多層共同承擔（津貼＋強制儲蓄＋全民大病險＋安全網）',
          pillars: [
            { name: '一般稅收分級津貼 (S)', role: '公立醫院重度津貼（最高至 80%）', level: 'high' },
            { name: '全民大病醫保 (MediShield Life)', role: '公民／PR 強制終身大病共保', level: 'high' },
            { name: '強制個人儲蓄 (MediSave)', role: '薪資強制撥入支付共付額與保費', level: 'high' },
            { name: '私營疊加險 (IPs)／外勞醫保', role: '升級私院／A 級病房；外勞另軌', level: 'mid' }
          ],
          gatekeeping: '綜合診療所 Polyclinics＋CHAS 私家診所；2023 Healthier SG 固定家庭醫生',
          protection: 'MediShield Life 賠付上限提升＋MediFund 經入息審核兜底清零無力負擔帳單'
        },
        governance: '全國單一管轄，由衛生部（MOH）統一規劃公立醫院產能、藥物標準津貼清單（SDL / CDL）及保險精算規則；公立醫院雖按公司化集群運作以維持效率，但全數由政府持有並受公共使命約束。**2023 年 7 月起推行「健康新加坡（Healthier SG）」**國家預防醫療戰略。',
        financing: '獨樹一幟的 **「S + 3M」多層融資體系**，強調政府津貼與個人／家庭責任並行：（1）**S（Subsidies）**：稅收為公立醫院 B2/C 級病房及綜合診療所提供高達 50%–80% 依收入分級津貼；（2）**MediSave**：受僱公民與 PR 強制將部分薪資存入個人醫療公積金帳戶；（3）**MediShield Life**：覆蓋全體公民與 PR 的強制基本大病住院及昂貴門診（如癌症清單藥物）保險；（4）**MediFund**：政府設立的最後慈善安全網信託基金。',
        eligibility: '⚠️ 嚴格區分居民身分：MediSave 與 MediShield Life（2015 年起不排除先天或既有疾病、終身覆蓋）適用於**新加坡公民及永久居民（PR）**（公民獲更高政府津貼比例，MediFund 僅限公民）。佔總人口可觀比例的**外籍工作準證持有者不納入 3M**，改由《僱傭外籍勞工法例》強制僱主購買外勞醫療保險，或由專業人士僱主提供商業團體醫保。',
        delivery: '基層門診約八成由私營全科診所（GP，合資格居民可持 CHAS 社保援助卡獲政府門診津貼）提供，約兩成由政府綜合診療所（Polyclinics）提供；住院則約八成集中於公立重組醫院。Healthier SG 鼓勵中老年居民固定登記一名家庭醫生，獲全額資助指定疫苗、健康篩查及慢病管理。',
        copay_safety: '制度刻意保留**共同付款（Co-payment）與免賠額（Deductible）**以抑制過度醫療道德風險（2019 年後新售私營 Integrated Shield Plans 附加險亦禁止「零自付全額賠償」設計）；若公民扣除津貼、MediShield Life 及 MediSave 後仍無力繳付公立帳單，可經醫院社工審核由 MediFund 兜底援助。',
        access_outcomes: '【實際體驗】新加坡以相對溫和的醫療開支佔 GDP 比重達成極高健康指標與公立醫院運作效率；然而規則層級極為精細（如癌症藥物清單 CDL 賠付上限、MediSave 各項提取限額、私營 IP 保費隨年齡急升），不少中產家庭在照顧年長父母慢性病與選擇公私病房時仍感計算複雜與自付壓力。',
        limits: '【比較限制】國際討論常誤把新加坡當成「純靠個人儲蓄無需政府出錢」——事實上第一層政府稅收分級津貼（S）與公立醫院基建撥款佔公共醫療財政極大比重；同時跨國統計若未分開公民／PR 與年輕健康外籍勞工人口結構，容易高估人均成本效率。',
        citations: [
          { org: '新加坡衛生部 (MOH)', doc: 'Healthcare Schemes & Subsidies: MediSave, MediShield Life & MediFund (3M Framework)', year: '2015 MediShield Life / 2024 檢討更新', url: 'https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/' },
          { org: '新加坡衛生部 (MOH)', doc: 'Healthier SG White Paper & National Preventive Care Enrolment', year: '2023-07 正式推行', url: 'https://www.healthiersg.gov.sg/' },
          { org: '新加坡人力部 (MOM)', doc: 'Medical Insurance Requirements for Foreign Work Permit & S Pass Holders', year: '2023–2025 分階段提高保額', url: 'https://www.mom.gov.sg/' }
        ]
      },
      JPN: {
        economyId: 'JPN',
        name: '日本國',
        jurisdictionId: 'JPN-MHLW',
        jurisdictionName: '日本全國統一法規（厚生勞動省公定價格＋職域／市町村／高齡醫保組合）',
        comparabilityStatus: 'comparable',
        authority: '厚生勞動省（MHLW）、中央社會保險醫療協議會（中醫協）、全國健康保險協會／健保組合及各市町村',
        effectivePeriod: '1961 年達成「國民皆保險」；2000 介護保險法；2008 後期高齡者醫療制度；2024-12-02 全面轉向マイナ保険証',
        architectureVisual: {
          archetype: '全民強制社會醫保＋全國統一公定收費表（診療報酬）',
          pillars: [
            { name: '法定社會醫療保險', role: '全民強制納保（職域＋國保＋75+高齡）', level: 'high' },
            { name: '一般稅收公費補貼', role: '重度補貼市町村國保及高齡者醫保池', level: 'high' },
            { name: '強制個人醫療儲蓄', role: '不設（另設 40 歲起強制介護長照保險）', level: 'none' },
            { name: '私營定額補充保險', role: '僅作差額病床／住院日額現金補充', level: 'low' }
          ],
          gatekeeping: '自由就醫（Free Access，無強制家庭醫生轉診，大醫院初診收額外選定療養費）',
          protection: '法定 10%–30% 共付＋「高額療養費制度」按收入封頂每月個人自付上限'
        },
        governance: '全國統一法律框架與價格管制：由厚生勞動省與中醫協每兩年修訂全國適用的**《診療報酬點數表》與藥價基準**（無論公立或私營醫院診所均須按同一公定點數收費，原則禁止同一療程混合保險內外收費）。**2024 年 12 月 2 日起停止新發傳統健康保險證，全面轉向整合個人編號卡之「マイナ保険証（My Number 健保卡）」**。',
        financing: '結合社會保險保費與高額政府稅收補貼的混合社會醫保制：逾三千個按就業與地域劃分的非牟利保險人運作——（1）中小企與大企業受僱者及家屬加入「職域保險（協會健保／健保組合）」，僱主與僱員分擔保費；（2）自僱、非正規及退休至 74 歲者加入市町村「國民健康保險（國保）」；（3）75 歲以上獨立納入「後期高齡者醫療制度」（約五成經費由公費稅收補貼，約四成由現役世代醫保支援金分攤）。',
        eligibility: '真正意義上的**法定居住地全民強制覆蓋**：所有日本國民及合法逗留超過三個月之中長期外國居民（留學生、工作簽證者等）均依法必須加入上述其中一項公的醫療保險，無未受保合法居民缺口；赤貧領取「生活保護」者則由全額稅收醫療扶助涵蓋。',
        delivery: '醫院與診所絕大多數由**私營非牟利醫療法人**經營，但完全納入公共醫保點數體系；最大特徵是「自由就醫（フリーアクセス）」——患者無須經家庭醫生轉診即可前往全國任何診所或專科（惟無介紹信直接前往 200 床以上特定功能大醫院初診需付額外定額費用）。40 歲以上另納入獨立的「介護保險」，將長期護理與急性醫院病床分流。',
        copay_safety: '按年齡與收入設統一窗口共付比例：學齡前兒童與 75 歲以上一般收入長者多為 10%–20%（高收入長者 30%），6–69 歲現役世代統一為 **30%**（不少地方市町村另以地方財政補貼兒童醫療至近乎免費）。最關鍵保障為**「高額療養費制度」**：按收入分級設定每月自付絕對上限（一般收入家庭每月約 8–9 萬日圓封頂），使用マイナ保険証可於醫院櫃檯即時免墊付超額部分。',
        access_outcomes: '【實際體驗】門診就醫極度便利、醫療費用透明可預期且大病致貧風險極低；代價是人均每年門診就診次數與病床平均住院日數遠高於 OECD 平均，加上人口近三成逾 65 歲，令現役年輕世代社保供款（「支援金」）與國庫赤字補貼壓力持續攀升，偏遠縣市亦面臨產科與急診醫師不足。',
        limits: '【比較限制】日本證明「私營醫療機構佔多數」不等於「市場自由定價」——全國統一公定診療報酬才是控費核心；比較醫療資源時亦須留意日本病床統計包含大量療養病床，不能與歐美純急性病床直接等量齊觀。',
        citations: [
          { org: '日本厚生勞動省 (MHLW)', doc: '我が国の医療保険について（職域・国保・後期高齢者医療制度・高額療養費制度）', year: '1961 全民皆保 / 現行制度', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/iryouhoken01/index.html' },
          { org: '日本數碼廳 / 厚生勞動省', doc: 'マイナンバーカードの健康保険証利用（2024年12月2日傳統保險證停發轉換）', year: '2024-12-02 實施', url: 'https://www.digital.go.jp/en/policies/mynumber/faq-insurance-card' },
          { org: 'WHO / European Observatory HiT', doc: 'Japan Health System Review — Universal Coverage, Fee Schedule & Ageing', year: '跨國制度研究', url: 'https://iris.who.int/' }
        ]
      },
      DEU: {
        economyId: 'DEU',
        name: '德國聯邦共和國',
        jurisdictionId: 'DEU-FED-SGB5',
        jurisdictionName: '聯邦《社會法典第五編》（SGB V）統一框架＋自治醫保基金會與各州醫院規劃',
        comparabilityStatus: 'comparable',
        authority: '聯邦衛生部（BMG）、聯邦共同委員會（G-BA，醫保與醫界自治決策核心）、約 95 家法定醫保基金會（Krankenkassen）及 16 州衛生部',
        effectivePeriod: '1883 俾斯麥健保法起源；1989《社會法典第五編》SGB V；2009 全民強制醫保義務；2024-12-12《醫院照護改善法》（KHVVG）生效',
        architectureVisual: {
          archetype: '俾斯麥雙軌強制醫保（九成法定社會醫保 GKV＋一成替代私保 PKV）',
          pillars: [
            { name: '法定社會醫保 (GKV)', role: '約 89% 人口・按薪資比例供款、家庭免費共保', level: 'high' },
            { name: '替代私人醫保 (PKV)', role: '約 11% 高收入／公務員／自僱退出 GKV 改投', level: 'mid' },
            { name: '一般稅收與州政府基建', role: '聯邦衛生基金補貼＋各州負責醫院資本投資', level: 'mid' },
            { name: '強制長期護理險 (SGB XI)', role: '隨 GKV/PKV 同步強制投保分擔失能照護', level: 'high' }
          ],
          gatekeeping: '開業專科與家庭醫生自由就診；門診與住院嚴格分界（KHVVG 正推動改革）',
          protection: 'GKV 門診免共付；處方藥／住院小額共付設年收入 2%（慢病 1%）法定封頂'
        },
        governance: '聯邦立法與「統合自治（Selbstverwaltung）」結合：聯邦《社會法典第五編》（SGB V）統一規定投保義務與基本給付範圍，具體診療給付目錄由醫保協會、醫師公會與醫院協會組成的「聯邦共同委員會（G-BA）」決定；16 個聯邦州則負責州內醫院床位規劃與基建資本撥款。**2024 年 12 月生效、2025–2029 年推行的《醫院照護改善法》（KHVVG）**正重整醫院服務分組與保留經費。',
        financing: '全球歷史最悠久的俾斯麥社會保險模式，但具獨特**「GKV / PKV 雙軌替代」**結構：（1）**法定醫療保險（GKV，覆蓋約 89% 人口）**：依「團結互助原則」按工資固定百分比（基本費率 14.6%＋各基金會附加費率，由僱主與僱員對半分攤）徵收，保費與健康風險無關，無收入配偶與子女享**免費家庭共保**；（2）**替代性私人醫療保險（PKV，約 11% 人口）**：年薪超過法定義務門檻者、公務員（獲政府補助 Beihilfe）及自僱人士可選擇退出 GKV 改投 PKV，保費按個人投保年齡與健康風險精算。',
        eligibility: '自 2009 年起實施**全面法定醫保義務**：所有常住德國居民均必須擁有 GKV 或合規 PKV 保障。尋求庇護者首階段另依《尋求庇護者給付法》由地方政府提供急性醫療，居留滿法定期限後銜接常規體系。',
        delivery: '門診與住院嚴格雙元分離：門診（包括全科及社區開業專科醫生）主要由私營執業醫師協會（KV）合約診所提供，患者原則上可自由預約家庭醫生或社區專科；住院則由公立、非牟利教會／慈善及私營醫院三足鼎立提供。德國人均病床與醫院密度居歐洲高位，KHVVG 改革旨在減少醫院為衝刺病例數（DRG）而過度收治，強化專科集中度。',
        copay_safety: '財務保護極強：GKV 參保人看門診刷電子健保卡**零診金**；處方藥每種僅共付 5–10 歐元，住院每日共付 10 歐元（每年最多計 28 日），且全年所有法定共付總額設有**家庭年總收入 2% 的法定上限（慢性病患者更低至 1%）**，超額即獲豁免。',
        access_outcomes: '【實際體驗】高覆蓋、廣泛給付目錄與極低個人自付（OOP 佔比為發達國最低梯隊）令居民重病財務安全感極高；但社會長期爭論「兩級醫療（Zwei-Klassen-Medizin）」現象——由於 PKV 私保支付給開業醫生的診療費倍數高於 GKV 標準，私保病人在預約熱門專科門診時往往比 GKV 法定醫保病人更快獲安排；高齡化亦持續推高 GKV 附加費率。',
        limits: '【比較限制】分析德國私保（PKV）切勿與香港／英國的「補充型私保」混淆：德國 PKV 是高收入者**完全退出公共社會醫保池**後的替代保障，且年老後難以轉回 GKV，這在社會團結風險池設計上具獨特爭議。',
        citations: [
          { org: '德國聯邦衛生部 (BMG)', doc: 'Statutory Health Insurance (SGB V) & Dual GKV/PKV Financing Architecture', year: '現行法典 / 2025–2026 更新', url: 'https://www.bundesgesundheitsministerium.de/en/' },
          { org: '德國聯邦衛生部 (BMG)', doc: 'Hospital Care Improvement Act (Krankenhausversorgungsverbesserungsgesetz - KHVVG)', year: '2024-12-12 生效（2025–2029 實施）', url: 'https://www.bundesgesundheitsministerium.de/themen/krankenhaus/krankenhausreform' },
          { org: 'WHO / European Observatory HiT', doc: 'Germany Health System Review & 2025 Hospital Reform Policy Analysis', year: '2020 / 2025 分析', url: 'https://eurohealthobservatory.who.int/' }
        ]
      },
      USA: {
        economyId: 'USA',
        subJurisdictions: [{"id":"baseline","label":"聯邦底線＋50 州混合架構（預設）"},{"id":"us_ca_hc","label":"加州（California · 已擴展 Medi-Cal 與州級健保市集）","jurisdictionId":"USA-CA-DHCS","jurisdictionName":"美國加州（Covered California ＋ Medi-Cal 擴展計劃）","authority":"加州衛生保健服務部（DHCS）與 Covered California","effectivePeriod":"2014 ACA Medicaid 擴展；2024 年 1 月起全面擴展 Medi-Cal 至所有年齡合資格低收入無證居民","architectureVisual":{"archetype":"ACA 擴展州模式：聯邦 Medicare ＋ 廣覆蓋州級 Medi-Cal ＋ 州補貼市集","pillars":[{"name":"僱主私營保險","level":"high","role":"約半數在職及眷屬主力，受加州保險法與基本福利規範"},{"name":"Medicare（65歲+）","level":"high","role":"聯邦長者與殘障住院及門診保險"},{"name":"Medi-Cal（擴展至 138% FPL）","level":"high","role":"覆蓋低收入成年人、兒童及 2024 年起全齡低收入無證移民"},{"name":"Covered California 市集","level":"mid","role":"州級額外保費補貼與無保險罰款替代安排，無保率壓低至約 6%–7%"}],"gatekeeping":"多數 Medi-Cal 採管理式醫療（Managed Care），需指定基層家庭醫生轉介專科","protection":"聯邦 ACA 封頂＋州級擴展大幅壓低無保險人口，但高昂醫藥定價與私保自付額仍在"},"eligibility":"加州全面採納 ACA Medicaid 擴展（聯邦貧窮線 **138%** 以下低收入成年人自動合資格），並於 **2024 年起成為全美首個向所有年齡合資格低收入居民（不論移民身分）開放 Medi-Cal** 的州份。","reality":"【州級實況】加州無保險人口比率已降至遠低於全國平均，但 Medi-Cal 診所醫生報銷費率偏低仍常導致專科預約輪候較長與部分診所拒收新症。","citations":[{"org":"California Department of Health Care Services (DHCS)","doc":"Medi-Cal Expansion & Covered California Enrollment Statistics","year":"2024 全面擴展生效","url":"https://www.dhcs.ca.gov/"}]},{"id":"us_tx_hc","label":"德州（Texas · 未擴展 ACA Medicaid 州份對照）","jurisdictionId":"USA-TX-HHSC","jurisdictionName":"美國德州（Texas HHSC · 未採納 ACA Medicaid 擴展）","authority":"德州衛生與公眾服務委員會（HHSC）及聯邦 HealthCare.gov","effectivePeriod":"現行州法維持未採納 ACA 低收入成年人 Medicaid 擴展","architectureVisual":{"archetype":"非擴展州模式：高度依賴僱主私保 ＋ 嚴格限縮州級 Medicaid","pillars":[{"name":"僱主私營保險","level":"high","role":"在職中產與大型企業僱員核心保障來源"},{"name":"Medicare（65歲+）","level":"high","role":"聯邦長者醫保（全美一致）"},{"name":"德州 Medicaid（極嚴格資格）","level":"low","role":"僅涵蓋極低收入兒童、孕婦與殘障人士；一般無子女低收入成年人被排除"},{"name":"無保險覆蓋缺口（全美最高）","level":"warn","role":"形成「Medicaid 覆蓋缺口」，德州無保險人口比率長期居全美最高之列"}],"gatekeeping":"無保險基層居民常因缺乏預防門診而被迫依賴公立醫院急症室或慈善診所","protection":"無保險者面對高昂急性住院帳單與醫療破產風險極高"},"eligibility":"德州屬於少數**尚未採納 ACA Medicaid 擴展**的州份：一般無未成年子女的低收入成年人幾乎無法申請州 Medicaid，同時收入低於聯邦貧窮線 100% 者又不符合聯邦健保市集保費補貼，形成結構性「覆蓋缺口」。","reality":"【州級實況】德州無保險居民比率長期高居全美各州首位，顯示在美國同一國旗與聯邦《ACA》下，州議會的政治選擇直接決定數百萬低收入工作者的醫療安全網有無。","citations":[{"org":"KFF / Texas Health and Human Services Commission","doc":"Status of State Medicaid Expansion Decisions & Texas Uninsured Rate","year":"現行州政策對照","url":"https://www.kff.org/medicaid/issue-brief/status-of-state-medicaid-expansion-decisions-interactive-map/"}]}],
        name: '美國（多元付費拼合體系）',
        jurisdictionId: 'USA-MULTI-PAYER',
        jurisdictionName: '無單一全民醫保（聯邦 Medicare / ACA＋聯邦與 50 州合辦 Medicaid＋商業私保）',
        comparabilityStatus: 'no_equivalent',
        authority: '聯邦衛生及公共服務部（HHS）、聯邦醫療保險與醫療補助服務中心（CMS）、50 州保險監管廳與州 Medicaid 機構',
        effectivePeriod: '1965《社會保障法》增設 Medicare & Medicaid；1986 急診醫療法 EMTALA；2010《平價醫療法案》（ACA，2014 核心生效）',
        architectureVisual: {
          archetype: '無全民單一制：僱主私保＋年齡／低收入分群公保拼合',
          pillars: [
            { name: '僱主／個人商業私保', role: '覆蓋逾半人口（與工作掛鈎＋ACA 交易所）', level: 'high' },
            { name: '聯邦長者醫保 (Medicare)', role: '僅限 65 歲+長者及特定傷殘人士', level: 'mid' },
            { name: '聯邦與州低收入 (Medicaid)', role: '低收入群體（各州擴展門檻不一）', level: 'mid' },
            { name: '未受保及高免賠額風險', role: '約 8% 未受保＋受保者仍面對高額自付', level: 'warn' }
          ],
          gatekeeping: '依保單類型而異：HMO 嚴格限網絡內家庭醫生轉診；PPO 可付高費跨網',
          protection: 'ACA 合規保單設網絡內年度自付上限，但網絡外帳單與高免賠額仍具財務風險'
        },
        governance: '⛔ 無全民等價制度說明：美國是主要高收入經濟體中**唯一不設全民法定醫療保障（Universal Health Coverage）**的國家，醫療體系由多個互不統屬的聯邦專項計劃、50 州合辦計劃與龐大營利／非牟利商業保險市場拼合而成。聯邦 1986 年《急診醫療及分娩法》（EMTALA）僅強制醫院急診室穩定危急病人，但不免除事後高額醫療帳單。',
        financing: '人均醫療支出及佔 GDP 比重（約 17%–18%）高居全球第一，資金來自兩大板塊：（1）**私人融資**：僱主贊助團體商業醫保（獲聯邦稅收免稅優惠，覆蓋約半數人口）及 ACA 個人交易所保單（附聯邦保費稅收抵免）；（2）**公共稅收融資**：聯邦薪資稅與一般稅收資助的 **Medicare**、聯邦與州共同撥款的 **Medicaid / CHIP**，以及退伍軍人事務部（VA）直接醫療體系。',
        eligibility: '資格按**年齡、就業、收入、州份及移民身分高度碎片化**：65 歲以上長者及特定傷殘者入 Medicare；低收入家庭與兒童入 Medicaid / CHIP——但因 2012 最高法院裁決各州可自主決定是否採納 ACA Medicaid 擴展，至今仍有約 10 個州未擴展，令部分低收入成年人跌入「既不符 Medicaid、又難負擔私保」的保障縫隙；無證移民一般被排除於聯邦常規醫保之外。全國仍有約 7%–8% 人口完全無醫保。',
        delivery: '醫院與診所絕大多數為私營（非牟利社區／大學醫院及營利連鎖醫院）且各保險公司自行與醫療機構談判價格（缺乏全國公定收費表，導致行政核保成本與醫療定價極高）。患者可選擇的醫生嚴格受限於所購保單的**合約醫療網絡（In-Network vs. Out-of-Network）**。',
        copay_safety: '即使擁有私人醫保，「受保不足（Underinsured）」現象普遍：許多僱主與 ACA 銅級／銀級保單設有數千美元的**年度免賠額（Deductible，未達門檻前須全額自付）**、比例共付（Co-insurance）及處方藥分級收費。ACA 為合規保單設定網絡內年度自付上限（Out-of-Pocket Maximum），2022《無驚喜帳單法》（No Surprises Act）則限制急診網絡外突襲帳單，但醫療債務仍是美國家庭破產的重要成因。',
        access_outcomes: '【實際體驗】前沿生物醫藥創新、癌症新藥可及速度與頂尖專科手術領先全球，擁有優質僱主保單者就醫體驗迅速；但全美平均預期壽命在發達國中明顯偏低、孕產婦死亡率與可預防慢性病死亡率在州際、收入及族群間差距極為懸殊，轉工或失業同時意味家庭面臨轉換醫保網絡的焦慮。',
        limits: '【比較限制】切勿因「美國沒有全民公保」便以為「美國政府在醫療花費很少」——事實上單計 Medicare 與 Medicaid 等美國公共財政人均醫療支出，已接近甚至高於不少全民醫保發達國家的總支出，癥結在於缺乏單一議價權導致的單價高昂與行政碎片化。',
        citations: [
          { org: '美國聯邦醫療保險與醫療補助服務中心 (CMS)', doc: 'Medicare, Medicaid, CHIP & Affordable Care Act (ACA) Marketplace Overview', year: '1965 / 2010 立法現行', url: 'https://www.cms.gov/' },
          { org: '美國人口普查局 (U.S. Census Bureau)', doc: 'Health Insurance Coverage in the United States Annual Report', year: '年度官方人口調查', url: 'https://www.census.gov/topics/health/health-insurance.html' },
          { org: 'KFF (Kaiser Family Foundation)', doc: 'Status of State Medicaid Expansion Decisions & Employer Health Benefits Survey', year: '跨州政策追蹤參考', url: 'https://www.kff.org/' }
        ]
      },
      CHN: {
        economyId: 'CHN',
        name: '中國內地',
        jurisdictionId: 'CHN-NHSA-LOCAL',
        jurisdictionName: '國家醫療保障局（NHSA）統一政策＋地市／省級統籌醫保雙基金池',
        comparabilityStatus: 'definition_differs',
        authority: '國家醫療保障局（NHSA，2018 組建，掌醫保基金、目錄與集採）、國家衛生健康委員會（NHC，掌醫院與公共衛生）',
        effectivePeriod: '1998 城鎮職工醫保；2016 整合城鄉居民醫保；2018 組建國家醫保局及藥品集採；近年推進門診共濟與跨省異地直接結算',
        architectureVisual: {
          archetype: '雙軌基本社會醫保（城鎮職工強制池＋城鄉居民補貼池）',
          pillars: [
            { name: '城鎮職工基本醫保', role: '正式受僱者強制按薪資繳費（報銷比例較高）', level: 'high' },
            { name: '城鄉居民基本醫保', role: '非就業居民／農村／學生定額繳費＋財政重度補貼', level: 'high' },
            { name: '大病保險與醫療救助', role: '基本醫保後二次報銷＋低保特困兜底', level: 'mid' },
            { name: '目錄外自費與惠民保', role: '醫保目錄外新藥／特需病房自付＋城市商保補充', level: 'mid' }
          ],
          gatekeeping: '制度鼓勵基層首診，但現實中無強制轉診門檻，患者高度湧向城市三甲公立醫院',
          protection: '設起付線、報銷比例與年度封頂線＋大病保險延伸（個人自付比重仍高於西歐日本）'
        },
        governance: '中央頂層設計與地方基金統籌結合：2018 年組建「國家醫療保障局（NHSA）」，結束過往職工醫保、居民醫保與新農合多頭管理，統一掌管《國家基本醫療保險藥品目錄》動態談判、國家組織藥品與高值醫用耗材**集中帶量採購（集採）**及 DRG/DIP 住院支付改革；惟醫保基金仍主要以地市級（逐步邁向省級）為風險統籌單位。',
        financing: '⚠️ 雙池制度差異提示：全國基本醫保覆蓋率穩定在約 **95%**，但分為籌資水平與待遇有別的兩套池子：（1）**城鎮職工基本醫保**：正式就業單位與職工按工資比例強制繳納（設社會統籌基金及個人醫保帳戶）；（2）**城鄉居民基本醫保**：涵蓋農村居民、城鎮非就業居民、兒童及大學生，採「個人年度定額繳費＋各級財政大額按人頭補貼」自願參保模式，人均籌資額顯著低於職工醫保。',
        eligibility: '以戶籍或居住證／就業關係參保：正式勞動合同員工依法納入職工醫保；龐大平台靈活就業人員（如外賣騎手、網約車司機）可選擇以靈活就業身分自費參加職工醫保，或回戶籍地／持居住證在常住地參加城鄉居民醫保。',
        delivery: '公立醫院佔絕對主導地位（特別是城市大型「三級甲等」公立醫院集中最優質專家與設備），基層設有社區衛生服務中心及鄉鎮衛生院／村衛生室。由於未設嚴格強制基層轉診限制，患者普遍傾向直接跨級前往大城市三甲醫院排隊求診，形成「大醫院人滿為患、基層機構使用不足」的虹吸格局。',
        copay_safety: '報銷遵循「三條線＋目錄內外」規則：**起付線**以下自付、起付線至**年度最高支付限額（封頂線）**之間按醫院級別（基層報銷比例高於三甲）及甲乙類藥品目錄按比例報銷，目錄外自費藥耗與超封頂線部分需自付；為防因病返貧，城鄉居民醫保捆綁「大病保險」對高額合規費用作二次報銷，低保特困人口由「醫療救助」資助參保與個人自付部分。近年各地亦興起低保費城市定製商業補充險（「惠民保」）。',
        access_outcomes: '【實際體驗】三甲醫院門診掛號及檢查效率快（常可即日或數日內完成 CT/MRI，與歐美漫長輪候相反）、國家集採與醫保談判大幅降低了常見慢病藥及部分抗癌靶向藥價格；但職工與城鄉居民報銷差距、跨省異地求醫報銷比例折減，以及醫保目錄外創新療法自付費用，仍是重病家庭的主要財務顧慮，城鄉居民年度定額保費連年上調亦偶爾影響部分農村家庭續保意願。',
        limits: '【比較限制】切勿將「95% 基本醫保人口覆蓋率」等同「全國統一報銷比例」——必須區分職工醫保與居民醫保、東部富裕城市與中西部統籌區、以及「政策範圍內報銷比例」與「包含目錄外自費後的實際綜合報銷率」兩組截然不同的統計口徑。',
        citations: [
          { org: '中國國家醫療保障局 (NHSA)', doc: '全國醫療保障事業發展統計公報（職工醫保、城鄉居民醫保及跨省異地就醫數據）', year: '年度官方公報', url: 'https://www.nhsa.gov.cn/' },
          { org: '全國人大國家法律法規數據庫', doc: '《中華人民共和國社會保險法》（基本醫療保險章節）及國務院整合城鄉居民基本醫保意見', year: '2011 / 2016 實施', url: 'https://flk.npc.gov.cn/' },
          { org: '中國國家衛生健康委員會 (NHC)', doc: '中國衛生健康統計年鑑（公立醫院分級診療與個人衛生支出佔比）', year: '年度統計', url: 'http://www.nhc.gov.cn/' }
        ]
      },
      IND: {
        economyId: 'IND',
        subJurisdictions: [{"id":"baseline","label":"聯邦 AB-PMJAY＋28 邦公營體系（預設）"},{"id":"in_tn_hc","label":"泰米爾納德邦（Tamil Nadu · 邦級基層衛生與免費藥網）","jurisdictionId":"IN-TN-HFW","jurisdictionName":"印度泰米爾納德邦（TNMSC 集中採購＋基層衛生中心）","authority":"泰米爾納德邦衛生部與醫療服務公司（TNMSC）","effectivePeriod":"1994 年成立 TNMSC 透明集中採購系統；全邦基層衛生中心網絡","design":"在聯邦 AB-PMJAY 住院保險之外，該邦長期投資由邦政府直接營運的初級衛生中心（PHC）及藥品集中採購機構（TNMSC），確保公營診所免費供應基本藥物。","reality":"【邦級實況】嬰兒死亡率與孕產婦健康指標顯著優於全國平均，公營門診使用率較高，被世衛研究列為發展中地區高性價比公營醫療管理範例。","citations":[{"org":"Tamil Nadu Medical Services Corporation (TNMSC)","doc":"Public Drug Procurement Model & Primary Health Care Network","year":"1994–現行","url":"https://www.tnmsc.tn.gov.in/"}]},{"id":"in_up_hc","label":"北方邦（Uttar Pradesh · 人口大邦公營床位與私營依賴）","jurisdictionId":"IN-UP-MHFW","jurisdictionName":"印度北方邦（逾兩億人口大邦邦級公共衛生系統）","authority":"北方邦衛生與家庭福利部","effectivePeriod":"2018 年起並行推動聯邦 AB-PMJAY 定點私院與邦級地區醫院擴建","design":"雖全面納入聯邦 AB-PMJAY 大病住院券，但龐大農村人口密度下，公營基層診所醫護人員空缺與醫療設備集中於大城市的情況較突出。","reality":"【邦級實況】居民日常門診高度依賴非正規或私營執業醫生，自付門診及購藥開支佔家庭醫療支出比重極高，突顯聯邦大病保險無法單獨替代邦級基層醫療能力。","citations":[{"org":"National Health Authority (India)","doc":"Ayushman Bharat PM-JAY State Implementation & Health Infrastructure Reports","year":"現行評估","url":"https://pmjay.gov.in/"}]}],
        name: '印度（各邦公衛＋聯邦住院險）',
        jurisdictionId: 'IND-STATE-PMJAY',
        jurisdictionName: '28 邦公共衛生管轄＋聯邦 Ayushman Bharat PM-JAY 弱勢及 70+ 長者住院保障',
        comparabilityStatus: 'definition_differs',
        authority: '各邦衛生與家庭福利廳（憲法邦管轄清單）、聯邦衛生與家庭福利部（MoHFW）、國家衛生局（NHA，管理 PM-JAY）',
        effectivePeriod: '2017 國家衛生政策；2018-09 Ayushman Bharat PM-JAY 啟動；2024-09 批准將 PM-JAY 擴展至全體 70 歲及以上長者',
        architectureVisual: {
          archetype: '邦辦免費公營基層＋聯邦目標群體住院公費保障＋高私營門診自付',
          pillars: [
            { name: '邦立公營醫療網絡', role: '理論全民免費／極低收費，但邦際質素參差', level: 'mid' },
            { name: '聯邦 PM-JAY 住院保障', role: '覆蓋底層約 40% 家庭＋2024 起全體 70 歲+長者', level: 'high' },
            { name: '正式部門職工醫保', role: 'ESIC / CGHS 僅覆蓋少數正式受僱與公務員', level: 'low' },
            { name: '家庭個人直接自付 (OOP)', role: '日常私營門診與買藥仍高度依賴家庭現金自付', level: 'warn' }
          ],
          gatekeeping: '公營設初級保健中心（Ayushman Arogya Mandir）三級網，但多數居民直接自費看私營門診',
          protection: 'PM-JAY 合資格戶享每年 ₹50 萬無現金住院保障；非合資格「夾心中間層」缺住院公保'
        },
        governance: '⚠️ 邦際分權與分層提示：依印度憲法第七附表，「公共衛生、醫院與診所」屬**各邦專屬管轄事項（State List）**，南部（如喀拉拉邦、泰米爾納德邦）與北部多邦的公共醫療投入差距極大；聯邦政府則透過中央資助計劃（如國家衛生使命 NHM 及旗艦計劃 **Ayushman Bharat**）設定全國基建與弱勢住院保障框架。',
        financing: '政府公共衛生財政佔 GDP 比重長期偏低（儘管近年逐步提升），形成多層分化融資：（1）稅收資助邦立公立醫院與初級保健網；（2）聯邦與各邦按比例共擔保費的無供款公費住院保障 **AB PM-JAY**；（3）僅覆蓋正規企業員工的僱員國家保險（ESIC）與中央公務員計劃（CGHS）；（4）高收入城市中產購買商業私保；（5）**個人自付開支（Out-of-Pocket, OOP）**雖已較十年前逾六成顯著下降，仍佔全國總醫療支出約四成至近半。',
        eligibility: '不存在單一全民醫保池：任何居民理論上可前往公立醫院免費就診；在定點公私醫院無現金住院保障方面，**AB PM-JAY** 依據社經及種姓普查（SECC）覆蓋全國底層約 40% 弱勢家庭（逾 5.5 億人），並於 **2024 年 9 月獲聯邦內閣批准無條件擴展至全國所有 70 歲及以上長者（不論收入階層）**。惟處於貧困線之上、又未受僱於正規企業的龐大「非正式就業中間階層（Missing Middle）」往往不在聯邦免費住院卡之列（部分邦另設邦級擴面計劃）。',
        delivery: '嚴重的公私二元分化：農村與城市基層設有逾 17 萬間公營「Ayushman Arogya Mandir（原健康與保健中心 HWC）」提供母嬰、疫苗與慢病初篩，但因公立醫院人手短缺與設施擠迫，**全印度逾六至七成日常門診及過半住院服務實際由私營醫療部門（由簡陋單人診所至國際級大型連鎖私立醫院）提供**。',
        copay_safety: 'AB PM-JAY 合資格家庭享有每年每戶高達 **50 萬盧比（₹500,000）的二級及三級住院無現金（Cashless）治療額度**（70 歲以上長者家庭另享專屬額度）；此外聯邦推行「PMBJP 平價仿製藥店（Jan Aushadhi Kendras）」以大幅折扣供應基本藥物。然而，**PM-JAY 主要保住院、不保日常門診與門診長期藥費**，門診買藥恰恰是低收入家庭最頻繁的自付支出來源。',
        access_outcomes: '【實際體驗】疫苗生產、平價學名藥製造及一線都會私立醫院專科水平（甚至吸引國際醫療旅遊）享譽世界，PM-JAY 亦顯著降低了赤貧家庭大手術借貸率；但邦際預期壽命與嬰兒死亡率差距巨大，農村偏遠地區合格西醫短缺，以及私營醫院收費監管不一仍是日常痛點。',
        limits: '【比較限制】閱讀印度醫療數據必須同時拆開**「住院公費保障卡持卡人數」與「日常門診藥費自付風險」**，亦不可用全國單一平均數掩蓋喀拉拉邦（接近中高收入國健康指標）與比哈爾／北方邦之間的巨大邦際鴻溝。',
        citations: [
          { org: '印度國家衛生局 (National Health Authority - NHA)', doc: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY) & 2024 Senior Citizens 70+ Expansion', year: '2018 啟動 / 2024-09 擴展', url: 'https://nha.gov.in/PM-JAY' },
          { org: '印度聯邦衛生與家庭福利部 (MoHFW)', doc: 'National Health Accounts (NHA) Estimates for India — Public vs. Out-of-Pocket Expenditure', year: '官方國民衛生帳目', url: 'https://mohfw.gov.in/' },
          { org: '印度新聞局 (PIB)', doc: 'Cabinet Approves Health Coverage to All Senior Citizens Aged 70 Years and Above under AB PM-JAY', year: '2024-09-11 官方公報', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2053883' }
        ]
      },
      BRA: {
        economyId: 'BRA',
        subJurisdictions: [{"id":"baseline","label":"聯邦 SUS 全民憲法體系＋州／市執行（預設）"},{"id":"br_sp_hc","label":"聖保羅州（São Paulo · 高密度三級醫院與私保雙軌）","jurisdictionId":"BR-SP-SES","jurisdictionName":"巴西聖保羅州（SES-SP 州立 SUS 網絡＋高比例私營醫保）","authority":"聖保羅州衛生廳與聖保羅市政府","effectivePeriod":"1988 年憲法 SUS 框架；聖保羅都會區約逾四成人口另購私營醫保","design":"彙集全拉美最密集的高階心臟、腫瘤專科醫院與大學附屬醫院，既為全國 SUS 轉診重症患者，亦擁有全巴西最高滲透率的僱主與個人私營醫保市場。","reality":"【州級實況】急症與高端專科資源豐富，但公營 SUS 門診與非緊急檢查輪候壓力亦高，「有私保走私院、無私保依賴 SUS」的階級分流在都會區特別明顯。","citations":[{"org":"Secretaria da Saúde do Estado de São Paulo","doc":"SUS Regional Network & ANS Private Health Plan Coverage Data","year":"現行統計","url":"https://www.saude.sp.gov.br/"}]},{"id":"br_ba_hc","label":"巴伊亞州（Bahia · 高度依賴公營 SUS 家庭健康團隊）","jurisdictionId":"BR-BA-SESAB","jurisdictionName":"巴西巴伊亞州（SESAB-BA · 東北部以公營 SUS 為主體）","authority":"巴伊亞州衛生廳與市政家庭健康隊（ESF）","effectivePeriod":"聯邦家庭健康戰略（ESF）上門社區醫生＋基本免費藥房計劃","design":"僅約一成多居民購買私營醫療保險，絕大多數城鄉居民的疫苗、產檢、慢性病管理與住院治療完全依靠公營 SUS 及市政「家庭健康團隊（ESF）」上門服務。","reality":"【州級實況】凸顯 SUS 對東北部低收入人口無可替代的基層安全網價值，但內陸偏遠市鎮常面對專科醫生招聘困難與跨市轉診交通負擔。","citations":[{"org":"Secretaria da Saúde do Estado da Bahia (SESAB)","doc":"Atenção Básica e Estratégia Saúde da Família (SUS Bahia)","year":"現行系統","url":"https://www.saude.ba.gov.br/"}]}],
        name: '巴西聯邦共和國',
        jurisdictionId: 'BRA-SUS-ANS',
        jurisdictionName: '聯邦憲法全民公營「統一醫療系統（SUS）」＋約四分之一私營補充醫保',
        comparabilityStatus: 'comparable',
        authority: '巴西聯邦衛生部（Ministério da Saúde）、26 州及逾 5,500 個市衛生局、國家補充醫療局（ANS，監管私保）',
        effectivePeriod: '1988《聯邦憲法》第 196 條；1990 第 8.080 號《醫療有機法》（SUS 創立）；1994 起擴展家庭健康策略（ESF）',
        architectureVisual: {
          archetype: '憲制全民免費稅收公營系統（SUS）＋自願私營醫保雙軌',
          pillars: [
            { name: '稅收公營統一系統 (SUS)', role: '100% 居民法定免費覆蓋（約 75% 人口唯一依靠）', level: 'high' },
            { name: '法定社會保險供款', role: '不設獨立個人醫保供款門檻（由三級一般稅收撥付）', level: 'none' },
            { name: '私營補充醫保 (ANS監管)', role: '約 25% 中高收入／正式僱員另購私保避開輪候', level: 'high' },
            { name: '門診處方藥個人自付', role: '公營藥房外之零售藥費仍佔家庭自付可觀比重', level: 'mid' }
          ],
          gatekeeping: '社區「家庭健康策略（ESF）」多專業團隊上門與基層衛生站（UBS）守門',
          protection: 'SUS 體系內門診、急診、住院與國家免疫疫苗完全零收費（無入息或供款審查）'
        },
        governance: '全球按人口計規模最大的憲制免費全民公營醫療體系：1988 年民主化《聯邦憲法》第 196 條明文宣告「健康是所有人的權利及國家的義務」，1990 年第 8.080 號法建立**統一醫療系統（Sistema Único de Saúde, SUS）**，實行聯邦、州、市三級分權共治，並依法在各級設立由居民代表佔半數的「衛生委員會」參與公共監督，憲法亦規定三級政府稅收須撥付法定最低比例予公共衛生。',
        financing: '呈現鮮明的**「全民公營稅收框架，但總醫療開支私營佔比過半」**結構悖論：SUS 完全由聯邦、州、市三級政府一般稅收與社會貢獻稅融資，使用時完全免費；然而巴西整體醫療開支（約佔 GDP 9%–10%）中，公共財政僅佔約四成多，其餘逾半來自約四分之一人口購買的私營醫療保險保費（企業與個人可獲所得稅扣減）及家庭零售買藥自付。',
        eligibility: '最徹底的**無條件普遍資格（Universal Access）**：不論是否繳納社保、不論貧富、**不論國籍或居留身分（包括境內外國人、移民及旅客急診）**，凡在巴西境內均可免費使用 SUS 服務，不設任何入息審查或保費資格門檻。',
        delivery: 'SUS 的基石是備受 WHO 推崇的社區基層模式——**「家庭健康策略（Estratégia Saúde da Família, ESF）」**：由醫生、護士、助理與扎根鄰里的「社區衛生員（ACS）」組成跨專業團隊，負責指定轄區數千名居民的定期家訪、慢病追蹤、產檢與轉診；急重症及住院則由公立醫院及與 SUS 簽約的非牟利慈善醫院（Santa Casa）承擔。與此同時，中高收入階層與正式大企業員工普遍透過私營醫保使用獨立的私立醫院與專科網絡。',
        copay_safety: '在 SUS 院內接受的一切門診、化驗、手術、器官移植、全國免疫計劃疫苗及愛滋病／罕見病專項藥物均為**完全零自付（Zero Co-payment）**，並設有「人民藥房計劃（Farmácia Popular）」免費或高折扣供應高血壓、糖尿病及哮喘常用藥；但當公營藥房缺貨或居民為節省輪候而自費求診買藥時，藥費仍構成低收入家庭主要的個人自付負擔。',
        access_outcomes: '【實際體驗】ESF 社區團隊與全國疫苗網在降低嬰兒死亡率及控制傳染病上成效卓著，甚至連購買私保的富人亦依賴 SUS 進行疫苗接種、高複雜度器官移植與公共衛生防疫；然而在公共經費人均受限及亞馬遜內陸至貧困郊區醫生分布不均下，SUS 專科門診、影像檢查與擇期手術輪候時間冗長，形成公私兩套平行世界的體驗落差，甚至衍生大量公民入稟法院引用憲法健康權要求政府支付昂貴新藥的「醫療司法化（Judicialização da saúde）」現象。',
        limits: '【比較限制】巴西是理解**「憲制免費全民承諾 ≠ 無雙軌分化」**的經典案例：若只看法律條文會以為全民享均等免費服務，若只看私營開支佔比逾半又會忽略 SUS 為底層四分之三人口提供的關鍵生存安全網，兩面必須並置解讀。',
        citations: [
          { org: '巴西總統府法規庫 (Planalto)', doc: '1988《巴西聯邦憲法》第 196–200 條及 Lei nº 8.080/1990 (Lei Orgânica da Saúde - SUS)', year: '1988 / 1990 生效現行', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8080.htm' },
          { org: '巴西聯邦衛生部 (Ministério da Saúde)', doc: 'Estratégia Saúde da Família (ESF) & Farmácia Popular 官方制度說明', year: '現行國家基層策略', url: 'https://www.gov.br/saude/' },
          { org: '巴西國家補充醫療局 (ANS)', doc: 'Dados Gerais do Setor de Saúde Suplementar（私營醫療保險覆蓋人口統計）', year: '季度官方統計', url: 'https://www.gov.br/ans/' }
        ]
      },
      EUU: {
        economyId: 'EUU',
        name: '歐盟（EU-27 跨境協調層級）',
        jurisdictionId: 'EUU-TFEU-168',
        jurisdictionName: '歐盟跨境醫療與藥品監管協調層級（無成員國醫保融資管轄權）',
        comparabilityStatus: 'jurisdiction_inapplicable',
        authority: '歐盟執委會衛生與食品安全總署（DG SANTE）、歐洲藥品管理局（EMA）、歐洲疾病預防控制中心（ECDC）；國內醫保完全屬 27 成員國主權',
        effectivePeriod: '《歐盟運作條約》第 168(7) 條；2004 社保協調條例（EC 883/2004 - EHIC）；2011《跨境醫療指令》（2011/24/EU）',
        architectureVisual: {
          archetype: '管轄不適用：無歐盟統一醫保，僅設跨境就醫協調與共同藥監',
          pillars: [
            { name: '成員國各自融資主權', role: '27 國自訂稅收制（北歐／南歐）或社保制（德／法／荷）', level: 'high' },
            { name: '歐洲健康保險卡 (EHIC)', role: '臨時跨境旅遊／公幹求學按東道國公營條件就醫', level: 'mid' },
            { name: '計劃性跨境就醫指令', role: '符合條件可赴他國治療並按母國標準申請報銷', level: 'low' },
            { name: '歐盟共同藥監 (EMA)', role: '集中審批創新藥品上市許可（定價與報銷仍歸各國）', level: 'high' }
          ],
          gatekeeping: '由各成員國自行規定（例如荷蘭／丹麥嚴格全科守門 vs 德國自由看開業專科）',
          protection: '無歐盟統一共付額；EHIC 持卡人須支付東道國公營體系規定的相同病人共付費'
        },
        governance: '⛔ 管轄地不適用說明：依《歐盟運作條約》（TFEU）第 168(7) 條，歐盟行動必須充分尊重**成員國制定衛生政策、組織及提供醫療服務與分配醫療財政資源的主權責任**。歐盟不存在單一衛生預算池或「歐盟全民醫保」。',
        financing: '【無歐盟統一融資模式】27 個成員國涵蓋兩大截然不同的融資傳統：以德國、法國、奧地利、荷蘭為代表的**法定社會醫療保險制（SHI）**，以及以丹麥、瑞典、西班牙、意大利為代表的**一般稅收國民保健服務制（NHS 型）**；東歐與南歐部分成員國的個人自付開支（OOP）佔比亦顯著高於西歐及北歐。',
        eligibility: '居民的基本醫療保障資格完全取決於其受僱或合法居留的**具體成員國國內法**；歐盟層級的社保協調條例（EC No 883/2004）確保歐盟公民跨國工作、派駐或退休移居另一成員國時，只受單一成員國社保法規管轄，不會雙重繳費或失去醫保銜接。',
        delivery: '歐盟層級提供兩項直接影響居民流動的跨境機制：（1）**歐洲健康保險卡（EHIC）**：讓一國參保人在其他歐盟／歐洲經濟區國家短期旅遊、留學或出差期間突發患病時，按東道國公營參保人同等條件與收費獲得醫療必要服務；（2）**《跨境醫療病人權利指令》（2011/24/EU）**：容許患者在特定條件（如國內過度延誤須事先授權）下主動赴另一成員國接受計劃性治療，回母國按母國收費上限報銷。另設有歐洲罕見病參考網絡（ERNs）跨國會診。',
        copay_safety: '⚠️ 常見誤解澄清：**EHIC 不等於「全歐免費醫療卡」**！若東道國公營制度本身向當地居民收取門診費或住院日費（如法國或德國的定額共付），持 EHIC 就醫者同樣須支付該筆共付額，且 EHIC 不涵蓋私人醫療旅遊或緊急醫療專機遣返費用。藥品方面，雖然歐洲藥品管理局（EMA）統一審批新藥安全性與上市許可，但**藥價談判與是否納入公費報銷完全由各成員國自行決定**，導致新藥實際可及時間在德國與部分東歐國家之間仍有數月乃至數年差距。',
        access_outcomes: '【實際觀察】歐盟跨境協調極大便利了單一市場人員流動，2025 年起逐步落實的「歐洲健康數據空間（EHDS）」亦正推動跨境電子處方與病歷互通；但實際醫療輪候時間、醫護薪酬流失（東歐醫護流向西歐高薪國）與人均醫療資源仍呈現顯著成員國間差距。',
        limits: '【比較限制】切勿將「歐盟 27 國平均醫療指標」當作單一制度的表現；比較制度機制時，必須選取具體成員國（如德國），並僅在討論跨國流動與藥品監管時引用歐盟層級框架。',
        citations: [
          { org: '歐盟官方公報 (EUR-Lex)', doc: 'Treaty on the Functioning of the European Union (TFEU) Art. 168(7) & Directive 2011/24/EU on Cross-Border Healthcare', year: '2011 指令現行', url: 'https://health.ec.europa.eu/cross-border-healthcare/overview_en' },
          { org: '歐盟執委會就業與社會事務總署', doc: 'European Health Insurance Card (EHIC) — Regulation (EC) No 883/2004 Social Security Coordination', year: '現行跨境協調規則', url: 'https://ec.europa.eu/social/main.jsp?catId=559' },
          { org: 'OECD / European Observatory', doc: 'State of Health in the EU: Companion Report & Country Health Profiles', year: '雙年度跨國比較報告', url: 'https://health.ec.europa.eu/state-health-eu/overview_en' }
        ]
      }
    }
  },

  housing: {
    id: 'housing',
    title: '住屋制度與空間規劃比較（X42 / H30）',
    shortTitle: '住屋制度',
    subtitle: '區分土地產權制度、公共／資助房屋覆蓋對象、私人租務法律保障與不同群體的實際居住負擔。',
    angles: ['X42', 'H30', 'X41'],
    profileModule: 'D10',
    source: 'S22 / S16',
    presets: [
      { label: '公屋安全網 vs 組屋置業 vs 租務保障', ids: ['HKG', 'SGP', 'DEU', 'JPN'], note: '比較香港租住公屋、新加坡 99 年組屋、德國無限期租約與日本彈性分區供應' },
      { label: '高自置資產化 vs 大國城市化與超國家邊界', ids: ['HKG', 'CHN', 'USA', 'EUU'], note: '觀察住宅商品化、30 年定息按揭／租金券與歐盟無統一房屋管轄權' }
    ],
    fields: [
      { key: 'jurisdiction', label: '管轄層級與土地產權制度基礎', group: 'design', claimType: 'institutional_rule', hint: '土地歸國家批租抑或私人永久業權？規劃權在中央還是地方市政？' },
      { key: 'publicModel', label: '公共／資助房屋供給模式', group: 'design', claimType: 'institutional_rule', hint: '政府直接興建租住公屋、資助出售房屋抑或發放租屋代金券？' },
      { key: 'eligibility', label: '適用資格、身分門檻與覆蓋比例', group: 'eligibility', claimType: 'institutional_rule', hint: '公共房屋只保底層安全網抑或涵蓋主流中產？外來人口有否資格？' },
      { key: 'rental', label: '私人租住市場規範與租客法律保障', group: 'operation', claimType: 'institutional_rule', hint: '租約有否續租保障或租金漲幅管制？' },
      { key: 'reality', label: '實際運作觀察、群體分化與比較限制', group: 'outcomes', claimType: 'reported_experience', hint: '有房產家庭、輪候戶與新遷入年輕租客面對怎樣的現實落差？' }
    ],
    entities: {
      HKG: {
        economyId: 'HKG',
        name: '香港特別行政區',
        jurisdictionId: 'HKG-HB-HA',
        jurisdictionName: '香港特區全境（房屋局／房屋委員會統一管轄）',
        comparabilityStatus: 'comparable',
        authority: '香港特區房屋局、香港房屋委員會（HA）、香港房屋協會',
        effectivePeriod: '1950s 公屋發展；1978 居者有其屋計劃；2022《業主與租客（綜合）條例》第 IVA 部劏房租管生效',
        jurisdiction: '香港特別行政區全境（除聖約翰座堂外土地均屬國家所有、由特區政府按有年期批租地契管理及拍賣批地）。',
        publicModel: '以低租金「公共租住房屋（公屋）」作基層安全網核心，輔以折扣價「居者有其屋（居屋）」及綠置居等資助出售房屋；近年增設過渡性房屋及簡約公屋應對短期輪候缺口。',
        eligibility: '公屋設嚴格入息及資產上限並須符合居港年期規定，約四成半人口居於各類公營房屋（約三成租住公屋、約一成半資助出售）；非長者一人申請者採配額及計分制，輪候期顯著較家庭長。',
        rental: '一般私人住宅租金與續約由市場自由議定（常見「一年死約、一年生約」）；2022 年 1 月生效的第 IVA 部僅針對「分間單位（劏房）」實施「2+2」年續租權及續租加幅不逾 10% 上限（政府並正推進「簡樸房」取締劣質劏房立法）。',
        reality: '【實際觀察】私人樓價與租金相對收入比例長期居全球高位，成功上樓公屋戶、已供滿私樓業主與處於公屋門檻之上卻難負擔私樓的「夾心階層」／劏房輪候戶之間，可支配生活空間差距極大。',
        citations: [
          { org: '香港房屋委員會 (HA)', doc: '公屋申請資格、入息資產限額及一般申請者平均輪候時間統計', year: '季度更新', url: 'https://www.housingauthority.gov.hk/' },
          { org: '香港差餉物業估價署', doc: '《業主與租客（綜合）條例》（第 7 章）第 IVA 部「分間單位」租務管制', year: '2022-01-22 生效', url: 'https://www.rvd.gov.hk/' }
        ]
      },
      SGP: {
        economyId: 'SGP',
        name: '新加坡共和國',
        jurisdictionId: 'SGP-MND-HDB',
        jurisdictionName: '新加坡全國（國家發展部 MND 與建屋發展局 HDB 統一規劃）',
        comparabilityStatus: 'comparable',
        authority: '新加坡國家發展部（MND）、建屋發展局（HDB）、市區重建局（URA）',
        effectivePeriod: '1960 成立 HDB；1966《土地徵用法》；1989 族群融合政策 EIP；2024 起新組屋改採 Standard / Plus / Prime 三級地段分類',
        jurisdiction: '新加坡全國（國有土地佔絕大多數，配合 1966《土地徵用法》賦予政府強大公共建設徵地與整體規劃能力）。',
        publicModel: '以**「資助出售 99 年地契預購組屋（BTO）」**為絕對主體，直接與中央公積金（CPF 普通戶頭）打通支付首期與每月按揭，另按收入提供額外購屋津貼；2024 年 10 月起新推組屋按地段優越度劃為 Standard、Plus、Prime 三級，優越地段享更高補貼但設 10 年最低居住年限及轉售津貼回收。',
        eligibility: '覆蓋近**八成新加坡公民及永久居民（PR）人口**（自置率近九成）。新建 BTO 組屋嚴格優先面向公民核心家庭（至少一公民＋一公民／PR，設家庭月入上限），單身公民須年滿 35 歲方可申購二房式靈活組屋；外籍工作人士被排除於公營組屋置業之外。',
        rental: '公營高津貼租賃組屋僅佔極少數作赤貧安全網；私人住宅及組屋整套／房間出租市場不設租金管制，外籍專業人士及留學生高度承擔私人租務市場周期波動。',
        reality: '【實際觀察】廣泛置業令絕大多數公民家庭分享城市資產增值並穩定居住成本，同時組屋實施「族群融合配額（EIP）」防止單一族群聚居；長期考題在於早期組屋 99 年地契隨屋齡縮短的折舊效應、熱門 BTO 建造等候期，以及單身與非典型家庭的置業年齡門檻。',
        citations: [
          { org: '新加坡建屋發展局 (HDB)', doc: 'Public Housing — A Singapore Icon, Eligibility & Standard/Plus/Prime Framework', year: '1960 創立 / 2024 新分類生效', url: 'https://www.hdb.gov.sg/' }
        ]
      },
      JPN: {
        economyId: 'JPN',
        name: '日本國',
        jurisdictionId: 'JPN-MLIT-LOCAL',
        jurisdictionName: '全國統一《都市計畫法》與《借地借家法》＋都道府縣／市町村公營住宅',
        comparabilityStatus: 'comparable',
        authority: '國土交通省（MLIT）、都市再生機構（UR）、都道府縣及市町村政府',
        effectivePeriod: '1951《公營住宅法》；1968《都市計畫法》12 種用途地域；1992《借地借家法》（2000 增設定期借家）',
        jurisdiction: '全國統一土地私人永久所有權與國土交通省《都市計畫法》框架（地方政府無權像歐美社區般隨意凍結符合全國分區容積率的新建住宅審批）。',
        publicModel: '地方政府低收入「公營住宅」及半官方「UR 都市機構」無禮金租住住宅合計僅佔全國住房存量少數（不足一成），制度核心依靠**包容性的全國土地用途分區（容許大多數商業與混合區興建各類公寓）與軌道沿線高密度私營住宅供應**維持可負擔性。',
        eligibility: '市町村公營住宅設嚴格低收入門檻（高齡、障がい及育兒家庭優先抽籤）；UR 租賃住宅面向中堅所得層免禮金免仲介費；一般私人買賣與租賃對外國居民無國籍置業限制。',
        rental: '《借地借家法》對標準「普通借家契約」賦予極強續租保障——租約期滿除非房東具備嚴格法定「正當事由」並通常支付搬遷補償，否則不可單方面拒租或強行大幅加租；惟入住初期普遍需支付押金、不退還「禮金」、仲介費及租金保證公司費用。',
        reality: '【實際觀察】東京圈持續新建供應令其市區租金升幅長期較紐約、倫敦、香港溫和，房屋多被視為折舊消費品而非只升不跌的投機品；但另一極端是全國人口萎縮導致地方城鎮以至郊區出現逾九百萬戶**空屋（空き家）**，外籍人士在私營租屋市場亦偶爾遭遇房東拒租困難。',
        citations: [
          { org: '日本國土交通省 (MLIT)', doc: '《都市計畫法》、《公營住宅法》及住宅・土地統計調査（空き家統計）', year: '每五年大型統計 / 現行法例', url: 'https://www.mlit.go.jp/jutakukentiku/house/index.html' }
        ]
      },
      DEU: {
        economyId: 'DEU',
        subJurisdictions: [{"id":"baseline","label":"聯邦《民法典》＋各邦／城市差異（預設）"},{"id":"de_be_hs","label":"柏林邦（Berlin · 嚴格租金煞車與公有住宅回購辯論）","jurisdictionId":"DEU-BE-SENSTADT","jurisdictionName":"德國柏林邦（聯邦租金煞車 Mietpreisbremse ＋ 邦屬公營房企）","authority":"柏林邦城市發展與建設參議院及六大邦屬住宅公司","effectivePeriod":"2015 起實施聯邦租金煞車；2021 聯邦憲法法院推翻柏林單方「租金凍漲法 Mietendeckel」","jurisdiction":"柏林自置居所率不足兩成，絕大多數市民長期租屋；六家邦屬公營住宅公司持有數十萬套可負擔單位，並曾於 2021 年公投通過呼籲回購大型私營房企物業。","rental":"柏林全境列為「住房緊缺市場」，適用聯邦租金煞車（新簽租約租金原則不得高於當地標準參考租金 Mietspiegel 10%）；惟新建築豁免該上限。","reality":"【邦級實況】2021 年聯邦憲法法院裁定柏林無權繞過聯邦立法單方凍漲租金，突顯聯邦與邦在租務立法權限的界線；現有長租戶受高度保護，但新遷入青年面對一屋難求與「黑市轉租」壓力。","citations":[{"org":"Senatsverwaltung für Stadtentwicklung, Bauen und Wohnen Berlin","doc":"Berliner Mietspiegel & Federal Constitutional Court Ruling on Mietendeckel","year":"2021 裁決 / 現行","url":"https://www.berlin.de/sen/stadtentwicklung/"}]},{"id":"de_by_hs","label":"巴伐利亞／慕尼黑（Bayern · 高薪流入與高地價壓力）","jurisdictionId":"DEU-BY-STMB","jurisdictionName":"德國巴伐利亞州／慕尼黑（全德最高樓價與租金都會區）","authority":"巴伐利亞州住屋建設部及慕尼黑市政府（SoBoN 開發貢獻規則）","effectivePeriod":"慕尼黑「社會公正土地利用（SoBoN）」強制新盤撥出可負擔住房比例","jurisdiction":"受汽車、保險與跨國科技歐洲總部聚集帶動，慕尼黑長期是全德國樓價與新簽租約租金最高的城市。","rental":"雖同樣適用聯邦長租保障與租金煞車，但當地基準租金（Mietspiegel）本身已處全德最高水平，且新興建成本壓抑私營開發供應。","reality":"【邦級實況】慕尼黑透過 SoBoN 規定私人發展商取得改劃批准時須承擔一定比例社會住房與基建成本，但高收入科技人才與普通公僕／護理員之間的居住距離仍在拉大。","citations":[{"org":"Landeshauptstadt München / Bayerisches StMB","doc":"Sozialgerechte Bodennutzung (SoBoN) & Wohnungsmarktbericht München","year":"現行市政政策","url":"https://stadt.muenchen.de/"}]}],
        name: '德國聯邦共和國',
        jurisdictionId: 'DEU-BGB-STATES',
        jurisdictionName: '聯邦《民法典》統一租務保障＋16 聯邦州社會房屋資助與市政規劃',
        comparabilityStatus: 'subnational_variation',
        authority: '聯邦住房、城市發展與建設部（BMWSB）、聯邦司法部（民法租務）、16 聯邦州及市政府',
        effectivePeriod: '《德國民法典》（BGB）住宅租賃章；2006 聯邦制改革將社會房屋權移交各州；2015 起實施《租金煞車法》（Mietpreisbremse，已延長）',
        jurisdiction: '聯邦與州分工：私人租約權利與租金限制由**聯邦《民法典》（BGB）全國統一規範**，而社會資助房屋（Sozialwohnungen）補貼規則與土地審批由 16 聯邦州及各市政府執行。',
        publicModel: '不採大規模永久公有公屋，而是由政府向私營、市政房屋公司或非牟利房屋合作社（Wohnungsbaugenossenschaften）提供低息貸款補貼，換取在約 15–30 年綁定期內以受控低租金租予持資格證者；綁定期滿後單位即轉回自由市場（導致社會房屋總存量較三十年前大幅萎縮）。',
        eligibility: '低收入家庭可向市政府申請「居住資格證（Wohnberechtigungsschein, WBS）」租住社會房屋，或申領按收入與租金計算的聯邦／州共同**住房津貼（Wohngeld，2023 年大幅擴面）**。全德超過半數家庭長期租屋居住（自置率約 47%，為歐盟最低之一），租屋屬跨階層常態。',
        rental: '極強的現有租客保護：住宅租約**預設為無限期（Unbefristet）**，業主除少數法定事由（如直系親屬自住或租客嚴重欠租）外不得終止租約；存量租約三年內加租不得超過當地「租金鏡報（Mietspiegel）」基準且上限為 20%（緊張地區 15%）；各州指定的住房緊張城市另適用「租金煞車（Mietpreisbremse）」限制新簽租約起租價。',
        reality: '【實際觀察】持有十數年舊租約的居民享有極高居住穩定度與低廉租金，但近年建築成本上升、高息與人口湧入令柏林、慕尼黑、法蘭克福等大城市新屋落成嚴重滯後，造成**「舊租客不敢搬家（鎖定效應）、年輕人與新移民極難在市場租到合規新單位」**的雙層分化。',
        citations: [
          { org: '德國聯邦住房、城市發展與建設部 (BMWSB)', doc: 'Tenancy Law (BGB §§ 535 ff.), Mietpreisbremse & Wohngeld-Plus Reform', year: '2015 / 2023 修訂現行', url: 'https://www.bmwsb.bund.de/' }
        ]
      },
      USA: {
        economyId: 'USA',
        subJurisdictions: [{"id":"baseline","label":"聯邦稅惠＋地方分區與租務差異（預設）"},{"id":"us_ca_hs","label":"加州（California · 全州 AB 1482 租管＋嚴格分區法例）","jurisdictionId":"USA-CA-HCD","jurisdictionName":"美國加州（全州租務保護法 AB 1482 ＋ 州級住房配額 RHNA）","authority":"加州住房與社區發展部（HCD）及各市政府規劃局","effectivePeriod":"2020 年起《租戶保護法》（AB 1482）生效至 2030 年；SB 9 容許單戶地塊拆建","jurisdiction":"加州受地方「鄰避主義（NIMBY）」及《加州環境質量法》（CEQA）長期制約高密度建屋審批，近年州議會立法強制各市達成建屋配額（RHNA）。","rental":"2020 年生效的 **AB 1482** 為樓齡逾 15 年的大多數出租住宅設定全州年度加租上限（**5%＋當地 CPI，封頂 10%**）並要求「正當理由驅逐」；三藩市與洛杉磯更設更嚴格市級租管。","reality":"【州級實況】雖然設有租客保護與附屬住宅（ADU）鬆綁，極高的土地及建築合規成本令加州成為全美住房負擔最沉重及無家者比例最高的州份之一。","citations":[{"org":"California Dept. of Housing and Community Development (HCD)","doc":"Tenant Protection Act (AB 1482) & Regional Housing Needs Allocation (RHNA)","year":"2020–2030 現行法規","url":"https://www.hcd.ca.gov/"}]},{"id":"us_tx_hs","label":"德州侯斯頓（Houston, TX · 無傳統用途分區＋高彈性供應）","jurisdictionId":"USA-TX-HOU","jurisdictionName":"美國德州侯斯頓市（無傳統用途分區法例＋私人契約制約）","authority":"侯斯頓市政府規劃部門與德州《財產法典》","effectivePeriod":"全美唯一長期不設傳統土地用途分區（Zoning）的百萬人口級都會；1998 縮減最小地塊面積門檻","jurisdiction":"侯斯頓市政府不設傳統歐美式「單一用途土地分區」，開發商只要符合道路與排水規範即可靈活於市區加密興建連排屋（Townhomes）與公寓（部分富裕社區另靠私法契據限制）。","rental":"德州法律**明文禁止地方市政府實施住宅租金管制**，業主與租客合約高度市場化，驅逐程序較加州及紐約迅速。","reality":"【城市實況】極高建屋彈性令侯斯頓與達拉斯在大量跨州人口湧入期間仍維持較加州顯著為低的房價收入比；代價則是城市攤大餅式擴張、對私家車通勤高度依賴及洪泛區排水風險。","citations":[{"org":"City of Houston Planning & Development / Texas Property Code","doc":"Chapter 42 Subdivision Regulations & Texas Preemption of Local Rent Control","year":"現行市州法規","url":"https://www.houstontx.gov/planning/"}]}],
        name: '美國（聯邦金融支持＋州／市分區）',
        jurisdictionId: 'USA-HUD-LOCAL',
        jurisdictionName: '聯邦按揭金融與 Section 8 租金券＋各州租務法與地方市政分區（Zoning）',
        comparabilityStatus: 'subnational_variation',
        authority: '聯邦住房與城市發展部（HUD）、Fannie Mae / Freddie Mac 按揭機構、50 州議會及數萬個地方市政府規劃委員會',
        effectivePeriod: '1937《住房法》；1968《公平住房法》；1974 Section 8 住房選擇代金券；1986 低收入住房稅收抵免（LIHTC）',
        jurisdiction: '⚠️ 地方分權核心：土地用途分區（Zoning，如大量郊區只准建獨立單戶住宅 Single-Family Zoning）與租務法規完全由**各州及地方市政府**掌控；聯邦主要透過按揭二級市場與稅收／代金券介入。',
        publicModel: '直接由地方房屋局營運的傳統公屋存量極少；主要依靠（1）向私營開發商提供**低收入住房稅收抵免（LIHTC）**興建可負擔出租屋；（2）向低收入家庭發放 **Section 8 住房選擇代金券（Housing Choice Vouchers）**到私人市場租屋；（3）對中產置業提供全球罕見的政府支持 **30 年固定利率按揭**及按揭利息稅務扣減。',
        eligibility: '約六成五家庭自置居所；聯邦 Section 8 租金券雖面向極低收入家庭，但因屬非強制預算撥款（非人人有份之法定權利 entitlement），全國合資格申請者中僅約四分之一能實際領券，多地輪候名單長達數年甚至關閉申請。',
        rental: '各州差異極端懸殊：多數州不設租金管制（甚至立法禁止城市設租管）且驅逐欠租程序迅速；少數州或城市（如紐約市租金穩定公寓、加州 AB 1482 年度加幅上限、俄勒岡州）則設有租金增幅限制與正當理由驅逐保護。',
        reality: '【實際觀察】在疫情前低息期鎖定 3% 以下 30 年定息按揭的業主不受後期加息衝擊，但高息與嚴格單戶住宅分區限制嚴重冰封二手換樓供應，令首次置業青年與無房屋代金券的低收入租客承受沉重租金收入比壓力，大城市無家者（Homelessness）問題亦與高昂居住成本密切交織。',
        citations: [
          { org: '美國聯邦住房與城市發展部 (HUD)', doc: 'Housing Choice Vouchers (Section 8) & Low-Income Housing Tax Credit (LIHTC)', year: '現行聯邦項目', url: 'https://www.hud.gov/' }
        ]
      },
      CHN: {
        economyId: 'CHN',
        name: '中國內地',
        jurisdictionId: 'CHN-MOHURD-CITY',
        jurisdictionName: '國有城鎮建設用地批租＋住房公積金與城市保障性住房體系',
        comparabilityStatus: 'definition_differs',
        authority: '住房和城鄉建設部（MOHURD）、自然資源部、各城市人民政府及住房公積金管理中心',
        effectivePeriod: '1998 城鎮住房商品化改革（停止福利分房）；1999《住房公積金管理條例》；2023–2024 推進「保障＋市場」配售／配租保障房新雙軌',
        jurisdiction: '憲法與《民法典》確立城鄉土地雙軌制：**城市土地屬於國家所有**（住宅建設用地使用權一般出讓 70 年，期滿依《民法典》第 359 條自動續期），農村宅基地屬於農民集體所有（不得自由向城鎮居民買賣）。',
        publicModel: '1998 年全面商品化後形成以商品房市場為主、多類保障房為輔的結構：正式職工與僱主按薪資比例繳存**「住房公積金」**享低息按揭貸款；地方政府提供公共租賃住房（公租房）、保障性租賃住房（保租房，面向新市民與青年人）及近年推動封閉管理、不得流入商品房市場炒作的「配售型保障性住房」。',
        eligibility: '城鎮家庭自有住房率處於高位（普遍逾八成），但住房公積金主要覆蓋機關事業單位、國企與正規大中型私企職工，龐大進城農民工與靈活就業群體覆蓋率較低；一線城市早期曾設嚴格戶籍／社保限購令（近年多數城市已大幅放寬或取消）。',
        rental: '大城市私人租賃市場以個人房東散租及長租公寓機構為主，標準租約多為一年期，整體租客長期續租穩定度與學區入學權益（常出現「租購不同權」，即租戶子女入讀熱門公辦學校順位後於業主）弱於自置業主。',
        reality: '【實際觀察】過去二十年房產曾是城鎮家庭最核心的財富載體與地方政府土地出讓收入來源；2021 年後房地產市場進入深度供求調整，一線核心區高樓價租金比與三四線城市高庫存分化顯著，政策重心轉向「保交樓」、收購存量商品房作保障房及減輕按揭存量利率負擔。',
        citations: [
          { org: '中國住房和城鄉建設部 (MOHURD)', doc: '《住房公積金管理條例》及規劃建設保障性住房政策體系文件', year: '1999 / 2023–2024 政策更新', url: 'https://www.mohurd.gov.cn/' }
        ]
      },
      IND: {
        economyId: 'IND',
        subJurisdictions: [{"id":"baseline","label":"聯邦 PMAY＋各邦 RERA 與租務法（預設）"},{"id":"in_mh_hs","label":"馬哈拉施特拉邦／孟買（MahaRERA 與老舊 Pagdi 租管重建）","jurisdictionId":"IN-MH-HOUSING","jurisdictionName":"印度馬哈拉施特拉邦（MahaRERA ＋ MHADA ＋ 貧民窟重建局 SRA）","authority":"馬哈拉施特拉邦房屋監管局（MahaRERA）及孟買貧民窟重建局（SRA）","effectivePeriod":"2017 MahaRERA 生效；1999 馬哈拉施特拉邦租務管制法","jurisdiction":"孟買受三面環海狹長半島地形與低容積率歷史限制，樓價居全印首位，逾四成都市人口居於各類非正規或半正規聚落。","rental":"並存兩套極端市場：1940–90 年代保留的 **《Pagdi》低租金凍結保障系統**令舊樓業主無力維修而陳舊；新簽私人租約則流行 11 個月「許可使用協議（Leave and License）」及高額押金。","reality":"【邦級實況】SRA 嘗試以容積率獎勵換取發展商原區興建免費高層單位安置貧民窟住戶，但實際進度常受產權核實與通風採光設計爭議影響。","citations":[{"org":"Maharashtra Real Estate Regulatory Authority (MahaRERA)","doc":"MahaRERA Project Registration & Mumbai Slum Rehabilitation Authority (SRA)","year":"2017–現行","url":"https://maharera.maharashtra.gov.in/"}]},{"id":"in_ka_hs","label":"卡納塔克邦／班加羅爾（科技外包園區擴張與租務市場化）","jurisdictionId":"IN-KA-RERA","jurisdictionName":"印度卡納塔克邦（Karnataka RERA · 班加羅爾科技走廊住屋）","authority":"卡納塔克邦房屋監管局（K-RERA）及班加羅爾發展局（BDA）","effectivePeriod":"2017 K-RERA 實施；2021 年後參考聯邦《示範租賃法》討論租押金標準化","jurisdiction":"隨全球資訊科技與研發中心進駐，班加羅爾過去二十年迅速向東南部外圍擴張，形成大量封閉式大型私人屋苑（Gated Communities）與自備供水／發電設施。","rental":"班加羅爾私人住宅租金在跨邦青年工程師流入下近年快速上漲，市場慣例要求高達 **6 至 10 個月租金作為無息押金**，加重初入職場青年現金流壓力。","reality":"【邦級實況】私人社區內部基建現代化程度高，但城市外圍公共排水、地鐵接駁與地下水超採問題常成為暴雨積水與乾季缺水的瓶頸。","citations":[{"org":"Karnataka Real Estate Regulatory Authority (K-RERA)","doc":"Karnataka RERA Portal & Bengaluru Urban Housing Trends","year":"現行邦法規","url":"https://rera.karnataka.gov.in/"}]}],
        name: '印度（聯邦資助＋各邦土地市政）',
        jurisdictionId: 'IND-MOHUA-STATES',
        jurisdictionName: '各邦土地與城市管轄＋聯邦 PMAY 城鄉安居補助與 RERA 預售監管',
        comparabilityStatus: 'data_missing',
        authority: '各邦城市發展與稅務土地廳、聯邦住房與城市事務部（MoHUA）、農村發展部',
        effectivePeriod: '2015 啟動總理安居計劃（PMAY-Urban / Gramin，2024 批准 PMAY 2.0 延續）；2016《房地產監管與發展法》（RERA）',
        jurisdiction: '⚠️ 部分地方細項待補提示：土地、租務管制與市政規劃屬**各邦管轄事項**；聯邦制定《房地產監管法》（RERA）保障期房買家及發放 PMAY 建屋補助，但 28 邦各自的舊租管法改革進度尚未在本原型逐邦完成公報核實。',
        publicModel: '不採大規模政府長期持有出租公屋，而是透過聯邦旗艦**「總理安居計劃（Pradhan Mantri Awas Yojana, PMAY）」**向農村無房／危房戶及城市經濟弱勢群體（EWS/LIG）提供自建房屋現金補助、按揭利息補貼及貧民窟原地重建公私合營項目。',
        eligibility: 'PMAY 嚴格針對低收入與無自有磚瓦房（Pucca house）家庭，並規定受資助新建房屋產權原則上須登記於家庭女性成員名下（或夫妻共同名義）以強化女性資產保障。',
        rental: '許多大城市仍殘留殖民及獨立初期極嚴苛的舊《租金管制法》（凍結數十年前租金），反而導致業主寧願空置單位也不願正式出租；聯邦於 2021 發布《示範租賃法（Model Tenancy Act）》鼓勵簽訂書面合約與平衡雙方權益，但各邦採納立法進度不一，低收入外來民工大量棲身於非正規租賃聚落。',
        reality: '【實際觀察與資料限制】PMAY 大幅改善了農村基礎磚瓦房、廁所與電力覆蓋；但在孟買、德里等超大都會區，過低的法定容積率（FSI）上限、高昂正規地價與龐大進城人口，令大比例城市居民仍居於非正規聚落（Slums / Bastis）。本原型尚未接入各邦市政層級住屋負擔統一統計，故標記為地方細項待補。',
        citations: [
          { org: '印度聯邦住房與城市事務部 (MoHUA)', doc: 'Pradhan Mantri Awas Yojana - Urban (PMAY-U 2.0) & Model Tenancy Act', year: '2015 / 2021 / 2024 更新', url: 'https://pmay-urban.gov.in/' }
        ]
      },
      BRA: {
        economyId: 'BRA',
        subJurisdictions: [{"id":"baseline","label":"聯邦 MCMV＋城市《都市規約》（預設）"},{"id":"br_sp_hs","label":"聖保羅市（São Paulo · 社會住房與 ZEIS 土地劃區）","jurisdictionId":"BR-SP-SEHAB","jurisdictionName":"巴西聖保羅市（《戰略總體規劃》ZEIS 特別社會利益區）","authority":"聖保羅市住房局（SEHAB）與聯邦儲蓄銀行（Caixa）","effectivePeriod":"2014 年（2023 修訂）《聖保羅戰略總體規劃》（PDE）確立市中心 ZEIS 配額","jurisdiction":"聖保羅市利用聯邦《都市規約》在軌道交通沿線劃設「特別社會利益區（ZEIS）」，強制開發商把高比例新建面積撥作低收入社會住房（HIS），並推動貧民窟原地水電道路正規化。","reality":"【城市實況】核心地段公共交通沿線成功建成部分可負擔新盤，但近年亦有審計報告指出部分標榜 HIS 的小單位在監管漏洞下被高收入投資者購入出租。","citations":[{"org":"Prefeitura de São Paulo — Plano Diretor Estratégico","doc":"ZEIS — Zonas Especiais de Interesse Social & Habitação de Interesse Social","year":"2014 / 2023 修訂","url":"https://gestaourbana.prefeitura.sp.gov.br/"}]},{"id":"br_rj_hs","label":"里約熱內盧（Rio de Janeiro · 山坡聚落與產權正規化）","jurisdictionId":"BR-RJ-SMH","jurisdictionName":"巴西里約熱內盧（Favela-Bairro 原地升級＋山坡安全治理）","authority":"里約熱內盧市政府及里約州政府住房部門","effectivePeriod":"1990s Favela-Bairro 社區升級模式延續至聯邦城市產權正規化法（Reurb）","jurisdiction":"里約受陡峭花崗岩山體與海岸地形切割，大量低收入居民自 20 世紀初於鄰近就業中心的山坡興建非正規聚落（Favelas），以換取更短通勤距離。","reality":"【城市實況】不同於郊區新建廉租屋（常因遠離市區工作與治安問題導致空置或轉售），山坡社區的長期治理重心在於地質防災加固、給排水與產權登記（Reurb），以及平衡社區治安與公共服務進入。","citations":[{"org":"Prefeitura do Rio de Janeiro / UN-Habitat","doc":"Urban Upgrading, Land Tenure Regularization (Reurb) & Favela Infrastructure","year":"現行政策與評估","url":"https://www.rio.rj.gov.br/"}]}],
        name: '巴西聯邦共和國',
        jurisdictionId: 'BRA-MCID-MUNICIPAL',
        jurisdictionName: '聯邦《城市章程》與「我的家我的生活」計劃＋市政府城市總體規劃',
        comparabilityStatus: 'subnational_variation',
        authority: '聯邦城市部（Ministério das Cidades）、聯邦儲蓄銀行（Caixa，執行資助按揭）、逾 5,500 個市政府',
        effectivePeriod: '1988《聯邦憲法》財產社會功能原則；1991《租賃法》（Lei do Inquilinato）；2001《城市章程》；2009 / 2023 重啟 Minha Casa, Minha Vida',
        jurisdiction: '1988 憲法與 2001《城市章程（Estatuto da Cidade）》規定城市土地必須履行「社會功能」，賦予市政府對閒置投機土地徵收累進物業稅及對長期非正規聚落進行產權正規化（REURB）的法律工具。',
        publicModel: '核心為聯邦大型資助置業計劃**「我的家、我的生活（Minha Casa, Minha Vida, MCMV，2023 年重啟擴充）」**，結合財政預算與工齡保障基金（FGTS），按家庭月入分級（Faixa 1 至 3）提供高達九成以上的購屋本金補貼或低息按揭，由私營建築商興建出售予低收入家庭。',
        eligibility: 'MCMV 第一級（Faixa 1）專門面向極低收入城鄉家庭（獲最高政府直接補貼，女性戶主及領取 Bolsa Família 家庭優先）；中低收入級別則享低於市場高利率的 FGTS 優惠按揭。',
        rental: '聯邦《租賃法》（Lei nº 8.245/1991）允許租金自由議定（不設硬性租金上限，惟每年調整須掛鈎通脹指數如 IPCA，禁止外幣計價），標準住宅租約常見 30 個月以便利租約期滿收回；低收入租客在正規市場常面臨要求保人或昂貴租賃保險的高門檻。',
        reality: '【實際觀察】MCMV 交付了數以百萬計住宅單位，但早期為壓低地價常選址於遠離就業中心的城市最外圍，造成漫長通勤與公共設施滯後；同時聖保羅、里約等大都會核心區高昂居住成本，令大量勞工家庭長期居於自建山坡或邊緣非正規社區（Favelas），近年政策轉向「原地基礎設施升級與地契正規化」而非強拆。',
        citations: [
          { org: '巴西聯邦城市部 / 總統府法規庫', doc: 'Lei nº 10.257/2001 (Estatuto da Cidade) & Lei nº 14.620/2023 (Novo Minha Casa, Minha Vida)', year: '2001 / 2023 修訂生效', url: 'https://www.gov.br/cidades/' }
        ]
      },
      EUU: {
        economyId: 'EUU',
        name: '歐盟（EU-27 區域層級）',
        jurisdictionId: 'EUU-NO-HOUSING-COMP',
        jurisdictionName: '歐盟超國家層級（條約無直接房屋或租務立法管轄權）',
        comparabilityStatus: 'jurisdiction_inapplicable',
        authority: '27 個成員國政府及各城市政府擁有完整住屋主權；歐盟僅涉建築能效指令、國家援助豁免及歐洲投資銀行（EIB）綠色融資',
        effectivePeriod: 'TFEU 條約無專屬住房立法權；2024 修訂《建築能源性能指令》（EPBD）；2024 歐盟執委會首設可負擔住房專責委員協調',
        jurisdiction: '⛔ 管轄地不適用說明：歐盟基礎條約並未賦予歐盟制定成員國住屋政策、社會房屋資格或私人租務管制的立法權，相關制度完全屬 27 個成員國及地方市政府職責。',
        publicModel: '【無歐盟統一公屋制度】區內模式南轅北轍：例如奧地利維也納擁有覆蓋廣泛中產的市政公屋與有限利潤房屋協會、荷蘭擁有龐大社會房屋法人，而羅馬尼亞等東歐成員國自置率逾九成、公營租住房屋極少。歐盟層級僅透過「一般經濟利益服務（SGEI）」國家援助規則，容許成員國補貼社會房屋而不違反單一市場競爭法。',
        eligibility: '不設歐盟層級公屋申請資格；歐盟公民行使自由流動權移居另一成員國工作時，依平等對待原則可按東道國當地條件申請住房市場服務，但無工作經濟不活躍者初期申領東道國社會救助受居留指令限制。',
        rental: '歐盟不規範國內長租合約或租金管制（由德國嚴格租管至部分成員國完全自由市場並存）；僅透過單一數碼市場法規（如 2024《短期住宿租賃數據收集與共享條例》）協助各市政府監管 Airbnb 等旅遊短租平台對本地房源的影響。',
        reality: '【比較限制】歐盟統計局（Eurostat）「住房成本過重率」雖提供跨國統計對照，但背後受各國自置無按揭比例（如東歐與南歐世代傳承自住房比例高，但青年獨立搬出年齡極晚）與建築翻新《建築能源性能指令》（EPBD）綠色改造成本深刻影響，必須回到具體國家與城市層級分析。',
        citations: [
          { org: '歐盟統計局 / 歐盟執委會', doc: 'Housing in Europe Statistics (Eurostat) & EU Short-Term Rental Regulation (EU) 2024/1028', year: '2024 條例與年度統計', url: 'https://ec.europa.eu/eurostat/web/interactive-publications/housing-2024' }
        ]
      }
    }
  }
};

/* M10 Side-by-Side Historical Timeline Data Layer (agent.md §5 M10, §13 Phase 2, A04 / X05–X08) */

export { COMPARABILITY_STATUS_META, INSTITUTION_DIMENSION_FILTERS, M09_PLANNED_TOPICS, INSTITUTION_COMPARE };


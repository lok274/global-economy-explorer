/* Teaching workspace only: candidate institutional, historical, story and scenario material.
 * Source IDs in this file are research leads; they do not certify observation provenance. */
/* ============================================================================
   M09 WORLD INSTITUTIONAL COMPARISON DATA LAYER (agent.md §5 M09, §6.5, §7)
   Separates Economy ID from Jurisdiction, Statutory Rule from Actual Reality,
   and handles sub-national variation, non-equivalent multi-payer systems,
   and supranational non-jurisdiction transparently.
   ============================================================================ */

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
const HISTORY_TIMELINE_ERAS = [
  {
    "id": "pre1945",
    "label": "1945 年前：近代轉折與制度奠基"
  },
  {
    "id": "1945_1979",
    "label": "1945–1979：戰後重建、獨立建制與工業起步"
  },
  {
    "id": "1980_1999",
    "label": "1980–1999：改革開放、金融化與區域一體化"
  },
  {
    "id": "2000_plus",
    "label": "2000–2020s：全球化重組、危機與轉型"
  }
];

const HISTORY_TIMELINES = {
  "HKG": [
    {
      "year": "1841–1842",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "確立自由港與普通法商埠地位",
      "summary": "免徵一般進口關稅的自由港安排與普通法商業合約體系逐步形成，為後來轉口貿易與國際金融奠定制度起點。",
      "source": "S16",
      "module": "D03"
    },
    {
      "year": "1953 / 1974",
      "era": "1945_1979",
      "category": "社會福利",
      "claimType": "documented_fact",
      "title": "石硤尾大火促成公屋起步與廉政公署（ICAC）成立",
      "summary": "戰後人口激增推動 1954 年徙置屋邨與 1973 年居屋／公屋整合；1974 年成立廉政公署大幅提升公共行政廉潔與營商信任。",
      "source": "S16 / S22",
      "module": "D10",
      "relatedStoryId": "daily_lunch_plate"
    },
    {
      "year": "1983 / 1997",
      "era": "1980_1999",
      "category": "產業貿易",
      "claimType": "institutional_rule",
      "title": "聯繫匯率制確立、工廠北移與回歸實施「一國兩制」",
      "summary": "1983 年港元與美元掛鈎（7.8）；內地改革開放後製造業北移，香港轉型為金融與轉口樞紐；1997 年依《基本法》維持單獨關稅區與普通法。",
      "source": "S3 / S16",
      "module": "D06",
      "relatedConceptId": "gross_vs_value_added"
    },
    {
      "year": "2009 / 2023",
      "era": "2000_plus",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "三三四新高中學制與社區照顧服務券恆常化",
      "summary": "2009 年統一中學六年＋大學四年結構；面對人口老化逾兩成，2023 年將長者社區照顧服務券（CCSV）恆常化。",
      "source": "S18 / S21",
      "module": "D09",
      "relatedStoryId": "aging_care_systems"
    }
  ],
  "SGP": [
    {
      "year": "1819 / 1955",
      "era": "pre1945",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "馬六甲海峽轉口港與中央公積金（CPF）創立",
      "summary": "憑藉天然深水良港成為東南亞航運樞紐；1955 年設立中央公積金制度，後來演化為結合退休、住屋與醫療的核心個人儲蓄支柱。",
      "source": "S21 / S22",
      "module": "D03"
    },
    {
      "year": "1960 / 1965",
      "era": "1945_1979",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "成立建屋發展局（HDB）與獨立後出口導向工業化",
      "summary": "1965 年獨立後迅速吸引跨國電子製造業設廠，並以國有徵地與預購組屋讓公民廣泛自置居所，穩定社會與勞動力。",
      "source": "S1 / S22",
      "module": "D04"
    },
    {
      "year": "1981 / 1989",
      "era": "1980_1999",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "S$NEER 匯率管理機制與組屋族群融合政策（EIP）",
      "summary": "MAS 以新元匯率籃子應對輸入性通脹；1989 年起對組屋區實施族群比例上限，將社會共融嵌入公共房屋制度。",
      "source": "S3 / S22",
      "module": "D08"
    },
    {
      "year": "2015–2024",
      "era": "2000_plus",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "終身健保、CareShield Life 與組屋三級地段新制",
      "summary": "強化大病與重度失能強制互助保險（2020 CareShield Life），並於 2024 年推行 Standard / Plus / Prime 組屋分類與全面科目編班。",
      "source": "S18 / S20",
      "module": "D10",
      "relatedStoryId": "aging_care_systems"
    }
  ],
  "JPN": [
    {
      "year": "1868–1900s",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "明治維新工業化與引入歐陸成文法典",
      "summary": "迅速建立現代銀行、鐵路、義務教育與以德國為藍本的民商法典，成為亞洲最早完成工業化的經濟體。",
      "source": "S16 / S18",
      "module": "D03"
    },
    {
      "year": "1947 / 1961",
      "era": "1945_1979",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "《日本國憲法》與國民皆保險、皆年金制度建立",
      "summary": "戰後和平憲法確立政教分離與議會內閣制；1961 年實現全民社會醫療保險與國民年金覆蓋，支撐戰後高速增長期。",
      "source": "S16 / S20",
      "module": "D10"
    },
    {
      "year": "1985–1991",
      "era": "1980_1999",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "《廣場協議》日圓升值與資產泡沫破裂",
      "summary": "1985 年後日圓大幅升值促使製造業海外設廠；1990 年代初地產股市泡沫破裂，開啟長期低通脹與通縮心理陰影。",
      "source": "S3",
      "module": "D06",
      "relatedConceptId": "disinflation_vs_deflation"
    },
    {
      "year": "2000 / 2011",
      "era": "2000_plus",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "開辦獨立《介護保險》與東日本大地震重塑供應鏈",
      "summary": "2000 年率先以實物社會保險回應超高齡照護；2011 年強震引發全球汽車晶片斷鏈並推動能源結構轉折。",
      "source": "S9 / S20",
      "module": "D11",
      "relatedStoryId": "aging_care_systems"
    }
  ],
  "USA": [
    {
      "year": "1789 / 1935",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "聯邦憲法權力分立與羅斯福新政《社會保障法》",
      "summary": "確立聯邦與州政府雙軌分權及最高法院違憲審查；1930s 大蕭條催生聯邦退休金與失業保險基礎。",
      "source": "S16",
      "module": "D04"
    },
    {
      "year": "1944 / 1965",
      "era": "1945_1979",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "佈雷頓森林美元地位與創立 Medicare / Medicaid",
      "summary": "二戰後確立美元核心儲備貨幣與多邊貿易框架；1965 年立法為長者（Medicare）與低收入者（Medicaid）設立公共醫保。",
      "source": "S3 / S20",
      "module": "D10"
    },
    {
      "year": "1980s–1994",
      "era": "1980_1999",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "科技金融全球化與北美自由貿易協定（NAFTA）",
      "summary": "金融自由化、資訊科技革命與製造業跨國佈局推動高增長，同時拉大沿海科技都會與傳統「鐵鏽帶」地區分化。",
      "source": "S1 / S8",
      "module": "D06",
      "relatedStoryId": "smartphone_gvc"
    },
    {
      "year": "2010 / 2022",
      "era": "2000_plus",
      "category": "產業貿易",
      "claimType": "institutional_rule",
      "title": "《平價醫療法案》（ACA）與晶片／清潔能源產業回流法案",
      "summary": "2010 年 ACA 規範私保不得拒保既往病史並擴展各州 Medicaid（州際選擇分化）；2022 年後《晶片法》與通脹大加息重塑全球供應鏈與資本成本。",
      "source": "S3 / S20",
      "module": "D11"
    }
  ],
  "CHN": [
    {
      "year": "1949–1950s",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "建立集中計劃體制與城鄉戶籍登記架構",
      "summary": "1949 年後整合全國工業基礎設施與基礎掃盲醫療，並形成以農業支撐重工業的城鄉二元戶籍管理框架。",
      "source": "S1 / S6",
      "module": "D03"
    },
    {
      "year": "1978",
      "era": "1945_1979",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "十一屆三中全會啟動改革開放與經濟特區",
      "summary": "農村家庭聯產承包責任制與沿海特區吸引外資，釋放巨大農業與輕工業生產力，開啟數十年高速增長。",
      "source": "S1",
      "module": "D03"
    },
    {
      "year": "1994 / 2001",
      "era": "1980_1999",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "分稅制改革、住房商品化與 2001 年加入 WTO",
      "summary": "1994 年分稅制重塑央地財權；2001 年加入世貿組織使中國成為全球最大製造業與電子總裝中心（DVA 逐步升級）。",
      "source": "S8 / S9",
      "module": "D06",
      "relatedStoryId": "smartphone_gvc"
    },
    {
      "year": "2016–2024",
      "era": "2000_plus",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "人口見頂老齡化、房地產調整與新能源產業躍升",
      "summary": "城鎮房地產調整觸發地方化債與內需提振考題，同時光伏、電池與電動車產能躍居全球前列並面對美歐關稅限制。",
      "source": "S3 / S6",
      "module": "D12"
    }
  ],
  "DEU": [
    {
      "year": "1883 / 1900",
      "era": "pre1945",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "俾斯麥社會保險體系與《德國民法典》（BGB）",
      "summary": "1883 年創立全球首個法定強制疾病與工傷社會保險；1900 年施行的民法典奠定歐陸成文法典嚴謹傳統。",
      "source": "S16 / S20",
      "module": "D05"
    },
    {
      "year": "1949 / 1957",
      "era": "1945_1979",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "《基本法》社會市場經濟與歐洲煤鋼／經濟共同體",
      "summary": "戰後西德結合市場競爭、勞資共決與社會保障創造經濟奇蹟，並作為核心創始國推動歐洲一體化。",
      "source": "S1 / S16",
      "module": "D03"
    },
    {
      "year": "1990 / 1995",
      "era": "1980_1999",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "兩德統一財政轉移與開辦 SGB XI 長照社保",
      "summary": "1990 年統一促成大規模東西部基建轉移；1995 年設立獨立長期照顧社會保險（實物與現金雙選制）。",
      "source": "S1 / S20",
      "module": "D10",
      "relatedStoryId": "aging_care_systems"
    },
    {
      "year": "2009 / 2022",
      "era": "2000_plus",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "「債務煞車」入憲與 2022 年俄烏能源「時代轉折」",
      "summary": "2009 年限制聯邦結構性赤字；2022 年終止俄管道氣進口並加速 LNG 接收站與綠能轉型，同時引入機會卡吸引技工。",
      "source": "S3 / S16",
      "module": "D11"
    }
  ],
  "IND": [
    {
      "year": "1947–1950",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "獨立建國與頒布《印度憲法》聯邦民主體制",
      "summary": "建立聯邦議會民主、多語邦份架構及保護弱勢的保留配額原則，初期奉行五年計劃與進口替代許可證體制。",
      "source": "S16",
      "module": "D03"
    },
    {
      "year": "1950s–1970s",
      "era": "1945_1979",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "設立印度理工學院（IIT）與農業「綠色革命」",
      "summary": "投資精英工程高等教育奠定日後資訊服務人才基礎；1960s 末綠色革命提升小麥稻米產量減少飢荒風險。",
      "source": "S1 / S18",
      "module": "D09"
    },
    {
      "year": "1991",
      "era": "1980_1999",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "國際收支危機觸發經濟自由化開放",
      "summary": "大幅削減進口關稅與許可證管制，釋放私營企業活力並結合英語高等教育推動軟件及商業外包服務起飛。",
      "source": "S1 / S8",
      "module": "D06"
    },
    {
      "year": "2009 / 2017–24",
      "era": "2000_plus",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "免費義務教育權法（RTE）、統一 GST 與 UPI 數碼基建",
      "summary": "2009 年確立 6–14 歲免費教育權利；2017 年整合全國間接稅（GST）及 Aadhaar/UPI 支付，並以 PLI 吸引手機等製造業設廠。",
      "source": "S1 / S18",
      "module": "D04",
      "relatedStoryId": "smartphone_gvc"
    }
  ],
  "BRA": [
    {
      "year": "1888 / 1930s",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "較晚廢除奴隸制遺緒與瓦加斯時期國家工業化",
      "summary": "數百年種植園歷史留下深層土地財富集中；1930s 起由國家推動鋼鐵石化進口替代工業化與城市勞工法。",
      "source": "S1 / S22",
      "module": "D03"
    },
    {
      "year": "1960–1970s",
      "era": "1945_1979",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "水電大型基建、巴西航空工業與高速城市化",
      "summary": "興建大型水電站奠定清潔電力優勢並快速推進農村人口進城，同時累積高外債與惡性通脹伏線。",
      "source": "S1",
      "module": "D02"
    },
    {
      "year": "1988 / 1994",
      "era": "1980_1999",
      "category": "社會福利",
      "claimType": "institutional_rule",
      "title": "民主《聯邦憲法》確立免費 SUS 醫療與「雷亞爾計劃」抗通脹",
      "summary": "1988 年憲法將健康確立為公民權並催生全民公營醫療 SUS；1994 年雷亞爾計劃成功終結惡性高通脹。",
      "source": "S3 / S20",
      "module": "D10"
    },
    {
      "year": "2003 / 2023",
      "era": "2000_plus",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "Bolsa Família 條件轉移、大學平權配額與間接稅改革",
      "summary": "條件現金補貼與 2012 年聯邦大學配額法改善減貧與入學多元；2020 Pix 即時支付普及，2023 年通過歷史性增值稅整合修憲。",
      "source": "S1 / S18",
      "module": "D04"
    }
  ],
  "IDN": [
    {
      "year": "1945",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "宣佈獨立並確立「建國五原則（Pancasila）」與統一印尼語",
      "summary": "在多元宗教與數百族群群島上建立非单一國教的多元共和原則，並以共同語凝聚跨島教育與行政溝通。",
      "source": "S16",
      "module": "D08"
    },
    {
      "year": "1966–1970s",
      "era": "1945_1979",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "石油收入投資基層小學（SD Inpres）與農業自給",
      "summary": "利用石油出口收入興建數萬間鄉村小學與普及基礎衛生站，顯著提升初等教育覆蓋率。",
      "source": "S18",
      "module": "D09"
    },
    {
      "year": "1997–1999",
      "era": "1980_1999",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "亞洲金融風暴引發民主改革與大規模地方分權",
      "summary": "1998 年危機促成憲政改革、成立獨立央行與地方縣市分權，並設定嚴格財政赤字紀律支撐長期穩定。",
      "source": "S3 / S16",
      "module": "D03"
    },
    {
      "year": "2014 / 2020",
      "era": "2000_plus",
      "category": "產業貿易",
      "claimType": "institutional_rule",
      "title": "全民醫保 BPJS 上線與禁止原鎳出口「下游化」戰略",
      "summary": "2014 年整合全民醫保覆蓋逾兩億人；2020 年起禁止原鎳礦石出口以吸引電池冶煉投資並於 2023 年重返中高收入組別。",
      "source": "S2 / S8",
      "module": "D04"
    }
  ],
  "MEX": [
    {
      "year": "1917",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "頒布革命《1917 年憲法》確立世俗教育與土地資源國有原則",
      "summary": "奠定嚴格政教分離、農村集體土地（Ejido）與日後石油國有化（Pemex）的現代憲制基礎。",
      "source": "S16",
      "module": "D08"
    },
    {
      "year": "1940–1970s",
      "era": "1945_1979",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "「墨西哥奇蹟」進口替代工業化與高速城市化",
      "summary": "製造業快速成長並設立國營職工社保（IMSS）與住房基金（Infonavit），但 1970s 末油價與外債依賴累積風險。",
      "source": "S1 / S22",
      "module": "D10"
    },
    {
      "year": "1982 / 1994",
      "era": "1980_1999",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "拉美債務危機轉向開放與 1994 年 NAFTA 生效",
      "summary": "告別高關稅保護並深度融入北美汽車電子供應鏈，北部出口工廠大增而南部農村轉型壓力加劇。",
      "source": "S8",
      "module": "D06"
    },
    {
      "year": "2019–2024",
      "era": "2000_plus",
      "category": "產業貿易",
      "claimType": "institutional_rule",
      "title": "USMCA 生效、勞動司法改革與「近岸外包」加速",
      "summary": "2019–20 年推行獨立勞工法院及 USMCA 原產地新規，大幅調高最低工資並受惠對美供應鏈轉移，惟水電與治安瓶頸浮現。",
      "source": "S8 / S16",
      "module": "D11"
    }
  ],
  "SAU": [
    {
      "year": "1932 / 1938",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "統一建國與東部發現商業石油儲量",
      "summary": "統一阿拉伯半島建立沙特王國，1938 年發現龐大低成本原油儲量徹底改寫國家財政與地緣地位。",
      "source": "S1",
      "module": "D03"
    },
    {
      "year": "1973–1979",
      "era": "1945_1979",
      "category": "產業貿易",
      "claimType": "documented_fact",
      "title": "石油國有化與油元福利契約及外勞引入潮",
      "summary": "油價飆升帶來龐大財政盈餘，支持公民免費教育醫療基建與大量南亞及阿拉伯外籍勞工湧入私營部門。",
      "source": "S1 / S5",
      "module": "D07"
    },
    {
      "year": "1986",
      "era": "1980_1999",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "里亞爾固定掛鈎美元與波斯灣能源投資穩定",
      "summary": "确立 3.75 SAR/USD 固定匯率錨定輸入通脹預期，並持續擴建石化下游加工與海水化淡基建。",
      "source": "S3",
      "module": "D04"
    },
    {
      "year": "2016–2024",
      "era": "2000_plus",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "啟動「2030 願景」、女性職場開放與引入 15% VAT",
      "summary": "開放女性駕車與娛樂旅遊業令女性就業倍增，同步開徵消費增值稅、推進《民事交易法》法典化與開通利雅得地鐵。",
      "source": "S3 / S16",
      "module": "D12"
    }
  ],
  "ZAF": [
    {
      "year": "1913 / 1948",
      "era": "pre1945",
      "category": "制度轉折",
      "claimType": "documented_fact",
      "title": "《土地法》剝奪多數人口土地權與種族隔離制度化",
      "summary": "人為劃分種族居住區與壓抑教育機會的殖民與隔離法例，造成持續至今的極端空間隔離與資產不平等。",
      "source": "S1 / S22",
      "module": "D03"
    },
    {
      "year": "1960s–1970s",
      "era": "1945_1979",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "孤立制裁下發展煤電重工業與金鉑礦業",
      "summary": "憑藉豐富礦產建立非洲最大證券與金融體系，同時形成高度依賴國營燃煤電廠（Eskom）的能源結構。",
      "source": "S1",
      "module": "D02"
    },
    {
      "year": "1994 / 1996",
      "era": "1980_1999",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "終結種族隔離、民主選舉與頒布 1996 年進步《憲法》",
      "summary": "確立獨立憲法法院與住屋醫療等社會經濟權利，推出 RDP 免費公營住房與廣泛現金社會救助安全網。",
      "source": "S16 / S22",
      "module": "D05"
    },
    {
      "year": "2008–2024",
      "era": "2000_plus",
      "category": "外部衝擊",
      "claimType": "documented_fact",
      "title": "長期輪流限電危機、JETP 氣候融資與 2024 民族團結政府",
      "summary": "國企老化與腐敗導致逾三成高失業率；2021 年簽署 85 億美元公正能源轉型融資並開放私營電力投資，2024 年組成多黨聯合政府。",
      "source": "S3 / S27",
      "module": "D12"
    }
  ],
  "EUU": [
    {
      "year": "1951 / 1957",
      "era": "1945_1979",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "《巴黎條約》煤鋼共同體與《羅馬條約》歐洲經濟共同體",
      "summary": "戰後六國透過把煤鋼能源置於共同監管之下化解衝突，啟動歐洲跨國單一市場與共同農業政策。",
      "source": "S16",
      "module": "D03"
    },
    {
      "year": "1993 / 1999",
      "era": "1980_1999",
      "category": "產業貿易",
      "claimType": "institutional_rule",
      "title": "單一市場四大自由流動與歐元區誕生",
      "summary": "實現貨物、服務、資本與人員跨境自由流動，並在多數成員國啟用共同貨幣歐元與歐洲央行（ECB）。",
      "source": "S3 / S8",
      "module": "D06"
    },
    {
      "year": "2004 / 2018",
      "era": "2000_plus",
      "category": "制度轉折",
      "claimType": "institutional_rule",
      "title": "大規模東擴與 GDPR 奠定全球數碼私隱標準",
      "summary": "納入中東歐成員擴大單一市場；2018 年實施《通用資料保護條例》（GDPR）展現跨國監管「布魯塞爾效應」。",
      "source": "S12 / S16",
      "module": "D05"
    },
    {
      "year": "2020–2024",
      "era": "2000_plus",
      "category": "外部衝擊",
      "claimType": "institutional_rule",
      "title": "英國脫歐（27 國邊界重算）、共同復甦債券與 AI／CBAM 立法",
      "summary": "2020 年英國脫歐後統計口徑統一回算 27 國；疫情推出 NextGenerationEU 共同債券，並通過《歐洲氣候法》、CBAM、DSA 與《AI 法案》。",
      "source": "S1 / S16",
      "module": "D11"
    }
  ]
};

/* M10 Global Relationship Network Layers (agent.md §13 Phase 3) */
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
const GLOBAL_ISSUES = [
  {
    "id": "issue_aging",
    "title": "01 · 全球人口老化與照護赤字",
    "angles": "B06 / X17 / X38 / H32",
    "urgency": "高收入與東亞經濟體已進入深水區；拉美與中國正高速追近",
    "summary": "生育率長期低於更替水平與預期壽命延長同時發生，令醫療與長期照顧需求急升，而傳統依賴「家庭女性無酬照顧」的模式難以為繼。各國在提高退休年齡、開徵獨立長照社保（日本、德國）、引進住家外傭（香港、新加坡）或投資自動化（日本）之間作出不同制度選擇。",
    "affected": [
      "JPN",
      "DEU",
      "HKG",
      "SGP",
      "CHN"
    ],
    "links": [
      {
        "label": "M04 長照主題故事",
        "actions": [["openStory",'aging_care_systems']]
      },
      {
        "label": "M07 人口老化關聯圖",
        "actions": [["selectCausalGraph",'aging'],["setView",'research',{labSubTab:'graph'}]]
      },
      {
        "label": "M09 醫療融資比較",
        "actions": [["setView",'compare',{compareSubTab:'institution',institutionTopic:'healthcare'}]]
      }
    ],
    "limit": "撒哈拉以南非洲（如南非）與南亞（如印度）仍面對「青年失業與基礎就業不足」而非高齡化赤字，不可把東亞歐洲議題誤當作全球唯一人口難題。"
  },
  {
    "id": "issue_edu_equity",
    "title": "02 · 教育公平、分流時點與 AI 時代技能錯配",
    "angles": "X33–X36 / X58 / X21",
    "urgency": "跨國共同考題：入學率上升後，學習質素與階層流動反成瓶頸",
    "summary": "多數經濟體已普及中小學入學，但「起點公平」依然嚴峻：地方物業稅學區差異（美國）、10 歲早期分流（巴伐利亞）、公開試與補習軍備競賽（東亞）、私校與公校兩極化（印度、巴西、南非）均直接影響青年能否把握 AI 與綠能轉型的高技能職位。",
    "affected": [
      "USA",
      "DEU",
      "HKG",
      "IND",
      "BRA",
      "ZAF"
    ],
    "links": [
      {
        "label": "M09 世界教育制度比較",
        "actions": [["setView",'compare',{compareSubTab:'institution',institutionTopic:'education'}]]
      },
      {
        "label": "M07 AI 轉型關聯圖",
        "actions": [["selectCausalGraph",'ai_labor_media'],["setView",'research',{labSubTab:'graph'}]]
      },
      {
        "label": "查看南非 D09 檔案",
        "actions": [["openEconomyProfile",'ZAF','D09']]
      }
    ],
    "limit": "學業測試分數（如 PISA）無法單獨衡量學生的創造力、心理健康或職業專才就業滿意度。"
  },
  {
    "id": "issue_climate_energy",
    "title": "03 · 氣候變化、能源轉型與「公正轉型」融資鴻溝",
    "angles": "I34–I36 / X04 / X55 / X59",
    "urgency": "極端熱浪、洪災與減碳貿易壁壘（CBAM）正即時重塑成本與外交",
    "summary": "氣候危機同時帶來「物理災害衝擊」（雅加達沉降、開普敦乾旱、巴西南大河州洪災、印度熱浪、香港暴雨）與「轉型規則衝擊」（歐盟 CBAM 碳關稅與零毀林法規）。發展中產煤／資源大國（印尼、南非、印度、巴西）與高消費進口國之間，正圍繞減碳融資應以贈款抑或貸款形式提供展開激烈博弈。",
    "affected": [
      "EUU",
      "DEU",
      "IDN",
      "ZAF",
      "BRA",
      "SAU"
    ],
    "links": [
      {
        "label": "M07 能源與供應鏈關聯圖",
        "actions": [["selectCausalGraph",'energy_supply_chain'],["setView",'research',{labSubTab:'graph'}]]
      },
      {
        "label": "M05 能源價格衝擊實驗室",
        "actions": [["setView",'research',{labSubTab:'scenario',scenarioId:'energy_shock'}]]
      },
      {
        "label": "查看歐盟 D11 檔案",
        "actions": [["openEconomyProfile",'EUU','D11']]
      }
    ],
    "limit": "各國淨零年份承諾（2045 / 2050 / 2060 / 2070）屬政策願景，實際減排軌跡視電網投資、技術成本與政治更替而定。"
  },
  {
    "id": "issue_gvc_resilience",
    "title": "04 · 全球供應鏈重組、關稅防禦與城市生活成本",
    "angles": "G25–G28 / X50 / H30",
    "urgency": "「效率優先」轉向「安全與韌性優先」推高跨國企業與消費者成本",
    "summary": "地緣關稅、出口管制與「友岸／近岸外包」正促使製造業向印度（PLI）與墨西哥（USMCA）分散；但上游無形研發、精密零件與關鍵礦產加工仍高度跨國互賴。同時，對食物與能源高度依賴進口的城市（香港、新加坡），更須靠自由港多來源採購與匯率機制緩衝外部輸入通脹。",
    "affected": [
      "USA",
      "CHN",
      "IND",
      "MEX",
      "HKG",
      "SGP"
    ],
    "links": [
      {
        "label": "M04 手機供應鏈故事",
        "actions": [["openStory",'smartphone_gvc']]
      },
      {
        "label": "M04 茶餐廳一餐飯故事",
        "actions": [["openStory",'daily_lunch_plate']]
      },
      {
        "label": "M10 全球貿易網絡圖層",
        "actions": [["setView",'compare',{compareSubTab:'timeline',timelineViewMode:'network'}]]
      }
    ],
    "limit": "供應鏈分散初期往往拉長物流鏈路與雙重資本開支，短期未必降低對上游核心技術的依賴。"
  }
];

/* M07 Cross-Domain Causal / Relationship Graphs (agent.md §5 M07, §4 V04) */
const CAUSAL_GRAPHS = [
  {
    id: 'aging',
    shortTitle: '01 · 人口老化與社會制度',
    angleBadge: 'B06 / X17 / X38',
    title: '跨面向關聯分析 01：人口老化（B06 / X17）如何牽動五個內容模組？',
    subtitle: '點擊任意節點或連線查看關係類型、證據條件與時間滯後。系統嚴格區分「統計關聯」、「有研究支持機制」與「待驗證假設」，不把概念連線當作確定因果或虛構數值。',
    relatedStoryId: 'aging_care_systems',
    relatedStoryLabel: '閱讀 M04「四地長期照顧制度」故事',
    relatedM09Topic: 'healthcare',
    relatedM09Label: '對照 M09 醫療制度',
    nodes: [
      { id: 'aging', label: '人口結構老化', module: 'D07 人口與社會', targetModule: 'D07', angle: 'B06 / X17', x: 350, y: 175, color: '--chart-1', desc: '低生育率與預期壽命延長共同推高 65 歲以上人口比例與撫養比。香港、日本、德國與新加坡均處於不同速度的老化階段。', economies: ['JPN', 'HKG', 'DEU', 'SGP'] },
      { id: 'labor', label: '勞動供應與生產力', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D15 / C11', x: 130, y: 75, color: '--chart-2', desc: '適齡工作人口縮減可能收緊勞動力供應，同時推動企業提高自動化投資、延後退休或引入外來勞動力。', economies: ['JPN', 'DEU', 'SGP'] },
      { id: 'fiscal', label: '公共財政與退休開支', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X38', x: 575, y: 75, color: '--chart-4', desc: '在職納稅人口比例下降而退休金與醫療津貼開支上升，對隨收隨付制退休金及狹窄稅基構成中長期財政壓力。', economies: ['JPN', 'HKG', 'DEU'] },
      { id: 'health', label: '醫療與長期照顧需求', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X37 / X39', x: 585, y: 275, color: '--chart-5', desc: '慢性病管理與失能長期照顧需求增加，考驗醫護與護理人手、醫院輪候及社區居家安老配套。', economies: ['JPN', 'HKG', 'SGP'] },
      { id: 'family', label: '家庭結構與無酬照顧', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X18 / H32', x: 350, y: 315, color: '--chart-3', desc: '家庭規模縮小與單人長者住戶增加，令跨代照顧責任集中於更少成年子女（往往對女性勞動參與造成較大擠壓）。', economies: ['HKG', 'JPN', 'CHN'] },
      { id: 'urban', label: '城市無障礙與空間規劃', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X42 / X44', x: 120, y: 275, color: '--chart-6', desc: '舊區樓宇無障礙改裝、步程可達的社區診所與公共交通設計，直接決定長者能否維持獨立社區生活。', economies: ['JPN', 'HKG', 'SGP'] }
    ],
    edges: [
      { id: 'e1', from: 'aging', to: 'labor', type: 'supported_mechanism', label: '勞動人數收縮', lag: '中長期（10–20 年）', desc: '勞動年齡人口佔比下降直接減少傳統勞動力供給；但實質經濟影響受退休年齡、女性勞動參與率與自動化投資調節。', reverse: '企業若因人手短缺加快資本深化與技能培訓，單位工時生產力可能上升，部分抵銷人數減少。', limit: '不可直接由勞動人數下降線性推算 GDP 必然收縮。' },
      { id: 'e2', from: 'aging', to: 'fiscal', type: 'supported_mechanism', label: '財政收支剪刀差', lag: '中長期（5–25 年）', desc: '醫療、安老與退休給付隨長者比例擴大，而薪俸稅與社保供款基數增長放緩。', reverse: '具充裕主權儲備或強制儲蓄公積金（如新加坡 CPF）的經濟體，財政傳導模式與純稅收現收現付制不同。', limit: '實際壓力取決於退休制度設計、利率環境及經濟增長率，不能一概而論。' },
      { id: 'e3', from: 'aging', to: 'health', type: 'supported_mechanism', label: '醫療與長照負荷', lag: '持續累積', desc: '高齡化推動慢性病及長期護理需求，令醫療融資與護理人手成為跨國共同瓶頸。', reverse: '若「健康預期壽命」同步延長（而非單純壽命延長），人均醫療開支升幅可獲一定緩和。', limit: '不同經濟體的醫療制度設計（如日本介護保險 vs 私營照護）會顯著改變家庭自付比例。' },
      { id: 'e4', from: 'aging', to: 'family', type: 'association', label: '無酬照顧壓力', lag: '即時至中期', desc: '人口老化與少子化同時出現，令「獨居長者」及「在職照顧者」比例上升。', reverse: '缺乏托兒與安老公共支援，本身亦可能反過來壓抑年輕世代的生育意欲。', limit: '無酬家庭照顧時間在各國統計覆蓋不一，且跨文化家庭同住規範差異大。' },
      { id: 'e5', from: 'aging', to: 'urban', type: 'hypothesis', label: '空間與無障礙轉型', lag: '長期（10–30 年）', desc: '假設：超高齡社會將迫使城市減少以私家車為主的擴張，轉向緊湊型社區醫療與無障礙公共交通配置。', reverse: '財政緊張的地方城鎮可能無力翻新舊區基建，反而加速年輕人外流與社區空洞化。', limit: '屬政策選擇與規劃假設，並非自然自動發生的結果。' },
      { id: 'e6', from: 'family', to: 'labor', type: 'supported_mechanism', label: '照顧擠壓就業', lag: '短期至中期', desc: '當社區長期照顧服務不足或昂貴時，部分家庭成員（統計上以中年女性居多）被迫縮減工時或離職照顧長者。', reverse: '完善日間暫託與社區照顧服務可釋放照顧者的勞動參與。', limit: '影響幅度因各國性別分工規範、工時彈性與外籍家務工制度（如香港、新加坡）而異。' }
    ]
  },
  {
    id: 'housing_mobility',
    shortTitle: '02 · 住屋成本與社會流動',
    angleBadge: 'H30 / X42 / X21',
    title: '跨面向關聯分析 02：住屋制度與土地財政如何影響生活成本、生育與跨代流動？',
    subtitle: '串連土地分區（D10）、地方土地財政（D04）、非貿易服務成本（D06）與人口生育及代際分化（D07）。',
    relatedStoryId: 'daily_lunch_plate',
    relatedStoryLabel: '閱讀 M04「茶餐廳一餐飯與舖租」故事',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M09 住屋制度',
    nodes: [
      { id: 'land_policy', label: '土地分區與住屋制度', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X41–X43', x: 350, y: 75, color: '--chart-1', desc: '土地供應彈性、公營房屋覆蓋（如新加坡組屋、香港公屋）與租務管制（如德國柏林）直接決定城市住宅與商舖的長期供給成本。', economies: ['HKG', 'SGP', 'DEU', 'JPN'] },
      { id: 'local_fiscal', label: '地方土地與物業稅財政', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F22 / X10', x: 585, y: 120, color: '--chart-4', desc: '當地方政府依賴賣地收入、印花稅或地方物業稅支撐基建與學校開支時，高地價與既有業主利益容易形成結構性鎖定。', economies: ['HKG', 'CHN', 'USA'] },
      { id: 'nontradable', label: '商舖租金與服務物價', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D14 / H30', x: 580, y: 275, color: '--chart-3', desc: '商舖與倉庫租金屬於「本地非貿易服務成本」，會透過街角餐飲、零售與診所收費傳導至整體生活成本（PPP 落差）。', economies: ['HKG', 'SGP', 'USA'] },
      { id: 'disposable', label: '住戶可支配收入擠壓', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / H31', x: 350, y: 205, color: '--chart-2', desc: '租金或按揭供款佔收入比例過高，會直接壓縮家庭在教育、醫療預防與日常消費的剩餘空間（Housing Cost Overburden）。', economies: ['HKG', 'USA', 'DEU'] },
      { id: 'fertility', label: '延後成家與生育意欲', module: 'D07 人口與社會', targetModule: 'D07', angle: 'B06 / X18', x: 125, y: 275, color: '--chart-5', desc: '狹小居住空間與高昂置業首期門檻常與青年延遲結婚及低生育率同期出現，加劇長遠人口老化。', economies: ['HKG', 'JPN', 'SGP', 'CHN'] },
      { id: 'wealth_gap', label: '代際物業財富分化', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X21', x: 125, y: 120, color: '--chart-6', desc: '是否持有早年購入或繼承的住宅資產，令相同薪資收入的青年在置業與退休安全感上出現顯著代際起點差距。', economies: ['HKG', 'SGP', 'CHN', 'BRA'] }
    ],
    edges: [
      { id: 'he1', from: 'land_policy', to: 'disposable', type: 'supported_mechanism', label: '居住負擔傳導', lag: '中期（2–10 年）', desc: '嚴格限制容積率或審批緩慢的都會區，在就業人口湧入時會出現租金與樓價急升，擠壓租戶可支配收入。', reverse: '日本全國統一寬鬆分區或新加坡高覆蓋組屋體系可有效壓低中低收入住戶的居住支出比重。', limit: '單純增加遠郊土地供應若缺乏軌道通勤配合，仍無法緩解核心就業區居住壓力。' },
      { id: 'he2', from: 'local_fiscal', to: 'land_policy', type: 'supported_mechanism', label: '土地財政激勵', lag: '持續制度循環', desc: '依賴賣地或地產稅收的地方政府在財赤壓力下較難主動壓低地價，甚至可能限制高密度公營租屋比例。', reverse: '擴大一般稅基（如消費稅或多元化直接稅）可減低公共預算對地價周期的依賴。', limit: '不同城市土地所有權（國有批租 vs 私人永久業權）使財政傳導途徑各異。' },
      { id: 'he3', from: 'land_policy', to: 'nontradable', type: 'supported_mechanism', label: '非貿易成本推升', lag: '短期至中期', desc: '高商業地價與舖租直接推高餐飲、托兒及社區服務定價，解釋為何即使免關稅進口食材便宜，市區餐牌仍昂貴。', reverse: '街市公營熟食中心（如新加坡小販中心、香港熟食街市）可提供部分低租金緩衝。', limit: '人工短缺與電力成本同樣推高服務業價格，不可全部歸因於租金。' },
      { id: 'he4', from: 'disposable', to: 'fertility', type: 'association', label: '空間與育兒制約', lag: '中期（3–10 年）', desc: '多項跨城市研究觀察到居住成本高企、居住面積狹小與生育率下降呈現顯著統計關聯。', reverse: '提高現金育兒津貼但不同步改善住屋與托兒可及性，對推升生育率效果往往有限。', limit: '生育率受文化觀念、女性職場平等與教育競爭等多重因素影響，不等於單一住屋因果。' },
      { id: 'he5', from: 'disposable', to: 'wealth_gap', type: 'supported_mechanism', label: '租購資產分流', lag: '長期（10–30 年）', desc: '高樓價門檻令無家庭資助的青年長期停留在私營租務市場，錯過資產增值累積並拉大跨代財富基尼差距。', reverse: '若樓市進入長期下行周期（如日本 1990s 後或近年部分調整市場），高槓桿置業者亦承擔負資產風險。', limit: '不同經濟體的住宅折舊速度與租客保障強度會改變「租不如買」的長期回報。' },
      { id: 'he6', from: 'wealth_gap', to: 'local_fiscal', type: 'hypothesis', label: '業主選民政治偏好', lag: '政治周期（4–10 年）', desc: '假設：自置居所業主佔選民多數的社區，較傾向支持維護物業估值與限制鄰近高密度開發的規劃政策。', reverse: '當無殼青年與租客比例跨越臨界點時，租金管制與增建社會住房的政治訴求會迅速上升。', limit: '屬政治經濟學假設，視各國選舉制度與地方規劃權限而定。' }
    ]
  },
  {
    id: 'energy_supply_chain',
    shortTitle: '03 · 能源轉型與供應鏈安全',
    angleBadge: 'I34 / G26 / X53',
    title: '跨面向關聯分析 03：地緣能源衝擊、碳規則與跨國供應鏈如何重塑產業與物價？',
    subtitle: '連接自然能源稟賦（D02）、貿易與製造（D06）、氣候與貿易防禦規則（D11）及家庭生活衝擊（D10）。',
    relatedStoryId: 'smartphone_gvc',
    relatedStoryLabel: '閱讀 M04「手機全球價值鏈」故事',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '在 M05 模擬能源衝擊',
    nodes: [
      { id: 'energy_mix', label: '能源稟賦與進口依賴', module: 'D02 地理與環境', targetModule: 'D02', angle: 'I34 / X04', x: 130, y: 110, color: '--chart-1', desc: '頁岩油氣自給（美國）、水電主導（巴西）與高度依賴海運／管道進口化石燃料（德國、日本、香港、新加坡）決定衝擊起點。', economies: ['USA', 'DEU', 'JPN', 'BRA'] },
      { id: 'cbam_rule', label: '碳定價與 CBAM 貿易規則', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'X50 / X55', x: 350, y: 75, color: '--chart-4', desc: '歐盟碳排放交易（EU ETS）與碳邊境調整機制（CBAM）把碳排放直接轉化為跨境製造商的合規成本。', economies: ['EUU', 'DEU', 'CHN', 'IND'] },
      { id: 'ind_cost', label: '工業電價與輸入性通脹', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D14 / C09', x: 350, y: 205, color: '--chart-3', desc: '能源與航運成本上升會先推高化工、鋼鐵、冷鏈物流與製造業出廠價，再經商品鏈傳導至 CPI。', economies: ['DEU', 'SGP', 'HKG', 'JPN'] },
      { id: 'gvc_shift', label: '跨國供應鏈「去風險」重組', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'G26 / X51', x: 580, y: 110, color: '--chart-2', desc: '地緣關稅與能源成本促使跨國企業分散終端組裝（如「中國＋1」轉向印度或東南亞），但上游精密零件與研發仍高度集中。', economies: ['CHN', 'IND', 'USA', 'SGP'] },
      { id: 'green_skills', label: '綠能投資與職專技能轉型', module: 'D12 未來發展', targetModule: 'D12', angle: 'X58 / X59', x: 580, y: 275, color: '--chart-5', desc: '電動車、特高壓電網、熱泵與光伏製造創造新興技術職位，同時令傳統燃油車及化石能源從業員面臨轉職壓力。', economies: ['CHN', 'DEU', 'USA', 'BRA'] },
      { id: 'hh_bill', label: '家庭電費交通與財政補貼', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H31 / F23', x: 130, y: 275, color: '--chart-6', desc: '電費、燃氣與食物運輸加價對低收入家庭衝擊最大（能源開支佔比高），迫使政府在財政補貼與碳價訊號間權衡。', economies: ['DEU', 'EUU', 'HKG', 'IND'] }
    ],
    edges: [
      { id: 'ee1', from: 'energy_mix', to: 'ind_cost', type: 'supported_mechanism', label: '能源價格傳導', lag: '短期（1–12 個月）', desc: '化石燃料淨進口經濟體遭遇管道斷供或油氣飆升時，工業電價與航運附加費會迅速推升本地生產成本。', reverse: '具備高比例水電、核能或國內頁岩油氣的經濟體（如巴西、美國）受國際氣價波動的衝擊相對較小。', limit: '長期購氣合約與政府電價管制會延遲但無法消除財政或企業端的真實成本。' },
      { id: 'ee2', from: 'cbam_rule', to: 'gvc_shift', type: 'supported_mechanism', label: '綠色合規門檻', lag: '中期（2–8 年）', desc: '進口市場實施碳邊境稅與零毀林溯源法規，迫使出口商投資綠電或將高碳排上游工序設於清潔能源充沛地區。', reverse: '發展中出口國可能視之為綠色貿易壁壘，加快建立本地碳市場以留住碳稅收入。', limit: 'CBAM 初期僅覆蓋鋼鐵、鋁、水泥等少數高碳行業，對下游電子產品的間接影響仍在演變。' },
      { id: 'ee3', from: 'ind_cost', to: 'gvc_shift', type: 'association', label: '高耗能產能外移', lag: '中期（3–10 年）', desc: '2022 年後歐洲工業氣價持續高於北美與亞洲，同期觀察到部分歐洲化工企業縮減本土產能並擴大海外投資。', reverse: '若歐盟電網擴建與綠氫成本下降，高增值精密製造仍可能憑人才與知識產權集群留存本土。', limit: '投資選址同時受市場鄰近度、法規確定性與補貼影響，非單純電價決定。' },
      { id: 'ee4', from: 'energy_mix', to: 'hh_bill', type: 'supported_mechanism', label: '基層生活成本衝擊', lag: '短期（1–6 個月）', desc: '燃料費與冷鏈運輸上升直接推高家庭水電煤氣與進口食品價格，具有明顯累退分配效應。', reverse: '政府可透過針對性電費補貼券或社會轉移保護低收入戶，同時保留高用量價格訊號。', limit: '普遍性凍價補貼財政代價極高且會削弱節約能源誘因。' },
      { id: 'ee5', from: 'gvc_shift', to: 'green_skills', type: 'supported_mechanism', label: '產業與技能重配', lag: '中期（3–15 年）', desc: '產業向電動化、儲能與分散式製造轉移，需要雙軌職教與工程師隊伍同步更新課程與認證標準。', reverse: '缺乏本地技術工人的地區即使提供鉅額建廠補貼，亦常因良率與工程延誤拖慢投產。', limit: '地區性衰退工業城鎮的失業工人往往難以在短時間內跨區轉入高技術綠能崗位。' },
      { id: 'ee6', from: 'cbam_rule', to: 'hh_bill', type: 'hypothesis', label: '減碳轉嫁與政治反彈', lag: '中長期（3–10 年）', desc: '假設：若碳定價成本直接傳導至家庭取暖與燃油價格而缺乏足夠回饋補貼，可能引發跨階層政治反彈並放慢減碳進度。', reverse: '將部分碳稅收入設計為按人頭均分的「氣候紅利（Climate Dividend）」可讓低收入家庭淨受益。', limit: '屬公共財政設計與社會接受度假設，各國實施效果仍在驗證中。' }
    ]
  },
  {
    id: 'ai_labor_media',
    shortTitle: '04 · AI 轉型與數碼公共空間',
    angleBadge: 'X45–X48 / X58',
    title: '跨面向關聯分析 04：生成式 AI、技能教育與數碼平台治理如何重塑工作與輿論？',
    subtitle: '連接科技轉型（D12）、勞動收入分配（D06/D07）、教育培育（D09）及媒體與數碼權利（D08/D05）。',
    relatedM09Topic: 'education',
    relatedM09Label: '對照 M09 教育體系',
    relatedScenarioId: 'rate_hike',
    relatedScenarioLabel: '前往 M05 情境實驗室',
    nodes: [
      { id: 'ai_adopt', label: '生成式 AI 與自動化投資', module: 'D12 未來發展', targetModule: 'D12', angle: 'X58 / X45', x: 350, y: 75, color: '--chart-1', desc: '算力基建、企業軟體滲透與機械人部署正在同時改變知識型文書工作與體力作業流程。', economies: ['USA', 'CHN', 'SGP', 'JPN'] },
      { id: 'job_mix', label: '白領與技術崗位重組', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D15 / C11', x: 580, y: 120, color: '--chart-2', desc: '高服務業經濟體的初級翻譯、客服、程式編寫與金融分析面臨工序重塑；高齡缺工經濟體則多用於填補人力缺口。', economies: ['HKG', 'USA', 'IND', 'JPN'] },
      { id: 'edu_reskill', label: '學制課程與終身再培訓', module: 'D09 教育與科技', targetModule: 'D09', angle: 'X34 / X36', x: 580, y: 275, color: '--chart-3', desc: '大學評核、職業專才教育及終身學習帳戶（如新加坡 SkillsFuture）決定勞動力能否從被替代崗位轉向人機協作崗位。', economies: ['SGP', 'DEU', 'HKG', 'USA'] },
      { id: 'media_algo', label: '演算法平台與新聞信任', module: 'D08 文化、宗教與媒體', targetModule: 'D08', angle: 'X47', x: 130, y: 120, color: '--chart-4', desc: '社交媒體推薦演算法與 AI 合成內容降低了製假成本，影響選舉、公共衛生討論與新聞媒體公信力。', economies: ['USA', 'BRA', 'IND', 'HKG'] },
      { id: 'digital_law', label: '數碼權利、私隱與 AI 立法', module: 'D05 法律與權利', targetModule: 'D05', angle: 'X48 / X14', x: 130, y: 275, color: '--chart-5', desc: '歐盟《AI 法案》與《DSA》、新加坡《POFMA》及各地私隱法規代表不同「創新促進 vs 風險管控」的制度取捨。', economies: ['EUU', 'DEU', 'SGP', 'CHN'] },
      { id: 'inequality', label: '技能溢價與數碼鴻溝', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X45', x: 350, y: 235, color: '--chart-6', desc: '掌握 AI 工具與資本者生產力倍增，但缺乏數碼素養的長者與基層勞動者可能面臨工資議價力下降與無障礙障礙。', economies: ['USA', 'IND', 'CHN', 'HKG'] }
    ],
    edges: [
      { id: 'ae1', from: 'ai_adopt', to: 'job_mix', type: 'supported_mechanism', label: '任務自動化重配', lag: '短期至中期（1–5 年）', desc: 'AI 主要先替代職位內可標準化的認知或行政「任務（Tasks）」，進而壓縮初級入門職位需求或改變技能組合。', reverse: '人口嚴重萎縮的經濟體（如日本）因缺工嚴重，自動化較多發揮「補充而非排擠」人力作用。', limit: '企業採用速度受監管、數據安全與改造成本制約，實質失業幅度尚難一概而論。' },
      { id: 'ae2', from: 'job_mix', to: 'edu_reskill', type: 'supported_mechanism', label: '技能錯配倒逼教改', lag: '中期（3–10 年）', desc: '當傳統紙筆記憶與基礎編碼優勢下降，教育制度須轉向跨學科批判閱讀、數據查核與實務技能認證。', reverse: '若課程更新與企業認證脫節，文憑通脹與青年學歷錯配可能加劇。', limit: '在職成年人再培訓往往受長工時與家庭照顧負擔限制，參與率不及在校學生。' },
      { id: 'ae3', from: 'ai_adopt', to: 'media_algo', type: 'association', label: '合成內容與分眾極化', lag: '即時至短期', desc: '低成本生成圖文影音與個人化推薦演算法同步擴散，與傳統新聞信任度下降及社群極化同期出現。', reverse: '強大公共廣播（如德國 ARD/ZDF）與獨立事實查核網絡有助維持跨群體公共資訊底線。', limit: '技術工具既可用於製造誤導，亦可用於輔助多語翻譯與無障礙閱讀，效果取決於治理環境。' },
      { id: 'ae4', from: 'media_algo', to: 'digital_law', type: 'supported_mechanism', label: '平台問責立法回應', lag: '中期（2–6 年）', desc: '演算法系統性風險與數據私隱爭議促使政府立法要求平台公開透明度、標註 AI 生成內容並承擔審核責任。', reverse: '過度嚴苛或定義模糊的內容法規，亦可能引發對言論空間寒蟬效應及中小創新企業合規負擔的批評。', limit: '跨國監管碎片化令企業在不同司法管轄區面臨截然不同的合規要求。' },
      { id: 'ae5', from: 'job_mix', to: 'inequality', type: 'hypothesis', label: '資本與頂尖技能集中', lag: '中長期（5–15 年）', desc: '假設：若 AI 生產力紅利主要流向算力擁有者與頂尖研發人才，可能拉大資本回報與一般勞動工資之間的差距。', reverse: '若開源模型大幅降低中小企與發展中國家的使用門檻，AI 亦可能縮小部分語言與專業服務的知識差距。', limit: '屬經濟學界正在激烈實證檢驗中的前瞻性假設，目前尚無單一定論。' },
      { id: 'ae6', from: 'edu_reskill', to: 'inequality', type: 'supported_mechanism', label: '普惠技能緩衝差距', lag: '中長期（5–15 年）', desc: '具補貼與雇主認可的在職轉型培訓及基礎數碼無障礙支援，可協助中低技能者分享生產力提升。', reverse: '若優質 AI 素養教育僅集中於高收費私校或精英大學，教育本身反而可能強化跨代不平等。', limit: '須配合勞工議價制度與社會安全網，不能把所有結構失業責任推給個人「終身學習」。' }
    ]
  },
  {
    id: 'invisible_labor',
    shortTitle: '05 · 隱形勞動、零工與照顧網',
    angleBadge: 'D15 / H32 / X18 / X38',
    title: '跨面向關聯分析 05：非正規就業、平台零工與無酬照顧如何影響真實民生？',
    subtitle: '串連勞動契約與社保（D06/D05）、性別無酬照顧工時（D07）、托育長照可及性（D10）與狹窄稅基財政（D04）。',
    relatedM09Topic: 'healthcare',
    relatedM09Label: '對照 M09 醫療與保障',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '前往 M05 情境實驗室',
    nodes: [
      { id: 'informal_work', label: '非正規與散工就業', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D15 / H32', x: 130, y: 120, color: '--chart-1', desc: '缺乏正式書面合約、社保或最低工資保障的自僱、散工與非正式部門勞動力，在發展中經濟體可佔總就業一半以上。', economies: ['IND', 'IDN', 'MEX', 'BRA'] },
      { id: 'gig_contract', label: '平台演算法與合約定性', module: 'D05 法律與權利', targetModule: 'D05', angle: 'X13 / X15', x: 350, y: 75, color: '--chart-2', desc: '外賣與網約平台將從業者定性為「獨立承攬人」、「第三類平台工人」抑或「僱員」，直接決定工傷保險、最低時薪與退休供款歸屬。', economies: ['SGP', 'DEU', 'HKG', 'USA'] },
      { id: 'unpaid_care', label: '家庭無酬照顧與時間貧窮', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X18 / H32', x: 580, y: 120, color: '--chart-3', desc: '不計入 GDP 邊界的育兒、家務與高齡長照工時，在全球各地普遍由女性承擔 3–6 倍份額，壓縮個人休息與全職就業空間。', economies: ['MEX', 'IND', 'JPN', 'HKG'] },
      { id: 'care_infra', label: '托育、長照與外傭制度', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X38 / X39', x: 580, y: 275, color: '--chart-4', desc: '公營幼兒園、法定長照保險（德國／日本）或住家外傭制度（香港／新加坡），決定家庭無酬照顧能否轉化為有酬或受保障服務。', economies: ['DEU', 'JPN', 'SGP', 'HKG'] },
      { id: 'fiscal_base', label: '社保供款與財政稅基狹窄', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X10', x: 130, y: 275, color: '--chart-5', desc: '當大量勞動處於未登記非正規部門時，薪俸稅與社會保險覆蓋面縮小，限制政府投資公共醫療與教育的能力。', economies: ['MEX', 'IND', 'IDN', 'BRA'] },
      { id: 'resilience', label: '家庭抗風險與退休保障', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X21', x: 350, y: 235, color: '--chart-6', desc: '長期無合約零工或中斷職涯的全職照顧者在遭遇工傷、病患或年老時，容易跌入「缺乏個人退休金與儲蓄」的脆弱群體。', economies: ['ZAF', 'HKG', 'JPN', 'USA'] }
    ],
    edges: [
      { id: 'ie1', from: 'informal_work', to: 'fiscal_base', type: 'supported_mechanism', label: '稅基與社保納保斷層', lag: '長期結構循環', desc: '高非正規就業率令企業與個人逃離薪俸稅及強制社保供款體系，迫使政府依賴間接稅（如增值稅）或縮減公共服務。', reverse: '簡化微企登記與微額社保通道（如巴西 MEI）可逐步把部分散工納入正規安全網。', limit: '若正規僱傭的社保與合規稅負過高，反而可能把中小企推向非正規經營。' },
      { id: 'ie2', from: 'gig_contract', to: 'resilience', type: 'supported_mechanism', label: '風險個人化轉移', lag: '即時至中長期', desc: '若平台工人被歸類為純自僱承攬人，交通事故工傷、車輛折舊與斷單空窗期風險全由個人承擔；新法（如新加坡 2024 法案）則強制平台共擔工傷與 CPF。', reverse: '強制納入僱員社保可能提高每單配送費或收緊平台靈活接單名額，須在保障與就業彈性間取捨。', limit: '兼職賺外快者與全職單一收入依賴者對彈性與強制供款的偏好不同。' },
      { id: 'ie3', from: 'unpaid_care', to: 'resilience', type: 'supported_mechanism', label: '職涯中斷與養老懲罰', lag: '中長期（10–30 年）', desc: '退出全職職場照顧幼兒或父母的成員，在現行多數以受薪供款為基礎的退休制度下，面臨明顯的「照顧者退休金折損」。', reverse: '德國長照保險為合資格照顧者代繳退休金供款，能有效緩和晚年貧窮風險。', limit: '無酬照顧時間統計在各國調查周期與定義不一，難以直接折算單一貨幣數值。' },
      { id: 'ie4', from: 'care_infra', to: 'unpaid_care', type: 'supported_mechanism', label: '公共服務釋放工時', lag: '中期（2–8 年）', desc: '可負擔的全日制托兒所與社區日間長照中心，能直接縮減家庭無酬照顧時數並提升女性正式勞動參與率。', reverse: '缺乏公共服務時，高收入家庭轉向市場聘用家務工，基層家庭則只能由女性或長輩承擔。', limit: '文化規範與通勤時間亦影響女性在托育普及後能否進入高質量全職職位。' },
      { id: 'ie5', from: 'informal_work', to: 'resilience', type: 'association', label: '危機緩衝 vs 保障脆弱', lag: '經濟周期同步', desc: '在景氣衰退或疫情衝擊時，非正規街頭零工常作為失業人士的臨時「吸收海綿」，但同時缺乏失業救濟與儲蓄緩衝。', reverse: '當正規製造或服務業復甦時，部分非正規從業員會重新回流至有合約崗位。', limit: '單看低顯性失業率容易低估發展中經濟體就業不穩定的真實規模。' },
      { id: 'ie6', from: 'fiscal_base', to: 'care_infra', type: 'hypothesis', label: '財政約束公共托老投資', lag: '中長期（5–15 年）', desc: '假設：納稅與社保基數狹窄的經濟體較難建立普惠公共長照與托育體系，進而令家庭無酬照顧維持高位，形成自我強化循環。', reverse: '透過專款專用稅收或社區合作社試點，仍可優先改善最脆弱群體的日間喘息支援。', limit: '屬發展經濟學與福利制度交界的核心假設，具體成效取決於行政執行力。' }
    ]
  },
  {
    id: 'firm_ecology',
    shortTitle: '06 · 企業生態、融資與競爭創新',
    angleBadge: 'C09 / C11 / X14 / X34',
    title: '跨面向關聯分析 06：企業規模結構、融資渠道與反壟斷法如何塑造經濟活力？',
    subtitle: '串連資本市場與企業生態（D06）、反壟斷與破產保護（D05）、技職科研培育（D09）及工資財富分配（D07）。',
    relatedM09Topic: 'education',
    relatedM09Label: '對照 M09 教育與職教體系',
    relatedScenarioId: 'rate_hike',
    relatedScenarioLabel: '前往 M05 加息情境實驗室',
    nodes: [
      { id: 'capital_mix', label: '銀行信貸 vs 創投股權融資', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E17 / C11', x: 130, y: 120, color: '--chart-1', desc: '經濟體是以商業銀行物業抵押信貸為主（如香港、德國地方銀行），抑或深厚的創投（VC）與股權資本市場為主（如美國）。', economies: ['USA', 'DEU', 'HKG', 'CHN'] },
      { id: 'firm_structure', label: '國企・財團・隱形冠軍結構', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C09 / C12', x: 350, y: 75, color: '--chart-2', desc: '誰主導生產與定價：大型國企、跨國科技巨頭、多元化家族財團，還是深耕工業細分市場的中小企（Mittelstand）。', economies: ['DEU', 'SGP', 'IND', 'SAU'] },
      { id: 'antitrust_bankruptcy', label: '反壟斷執法與破產重整法', module: 'D05 法律與權利', targetModule: 'D05', angle: 'X13 / X14', x: 580, y: 120, color: '--chart-3', desc: '競爭法對平台二選一／圍標的制約，以及《破產法》對失敗創業者容許重組再出發的寬容度（如美國 Chapter 11）。', economies: ['USA', 'EUU', 'HKG', 'DEU'] },
      { id: 'talent_rd', label: '雙軌技職與研發投入 (R&D)', module: 'D09 教育與科技', targetModule: 'D09', angle: 'X34 / X45', x: 580, y: 275, color: '--chart-4', desc: '大學科研轉化、企業內部長期培訓與雙軌學徒制，決定中小企能否建立難以複製的專精技術壁壘。', economies: ['DEU', 'JPN', 'USA', 'CHN'] },
      { id: 'rent_barrier', label: '商業租金與合規進入門檻', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X42', x: 130, y: 275, color: '--chart-5', desc: '高昂地舖租金、電力物流基建瓶頸或繁複跨州牌照審批，往往令利潤微薄的新創小商戶在起步期即遭淘汰。', economies: ['HKG', 'BRA', 'MEX', 'ZAF'] },
      { id: 'wage_distribution', label: '市場集中度與工資議價', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X21', x: 350, y: 235, color: '--chart-6', desc: '當少數巨企掌握極高市場與僱主買方壟斷力（Monopsony）時，利潤較易集中於資本股東而非流向一般僱員薪資。', economies: ['USA', 'IND', 'MEX', 'HKG'] }
    ],
    edges: [
      { id: 'fe1', from: 'capital_mix', to: 'firm_structure', type: 'supported_mechanism', label: '融資偏好塑造企業形態', lag: '中長期（5–20 年）', desc: '依賴物業或機器抵押的銀行體系天然有利於重資產財團或成熟實業；而深厚的 VC 股權市場則能承擔高失敗率，孵化輕資產科技獨角獸。', reverse: '缺乏股權直融渠道時，極具創意的無形資產初創在成長期往往被迫提早賣盤給外資巨頭。', limit: '政府產業基金若缺乏市場化退場機制，亦可能出現資本錯配。' },
      { id: 'fe2', from: 'antitrust_bankruptcy', to: 'firm_structure', type: 'supported_mechanism', label: '進入與退出門檻調節', lag: '中期（2–10 年）', desc: '寬容的破產重組程序降低創業者的個人毀滅性風險；有力度的反壟斷執法防止在位巨頭透過掠奪定價或「殺手併購」扼殺新創。', reverse: '過度嚴苛的合規與審批審查若缺乏配套豁免，反而可能只有大企業有法務資源負擔合規成本。', limit: '條文寫在法典上不等於日常執法效率，須視法院與監管機構資源。' },
      { id: 'fe3', from: 'talent_rd', to: 'firm_structure', type: 'supported_mechanism', label: '技術護城河支撐中小企', lag: '長期（10–30 年）', desc: '德國雙軌制學徒與日本精密工藝傳承，讓數百人規模的中小企得以在全球供應鏈佔據不可替代的利基環節。', reverse: '當高齡社長面臨接班斷層且青年傾向湧向金融或大平台時，傳統製造中小企生態可能萎縮。', limit: '高 R&D 佔比在部分國家主要集中在少數大型跨國企業內部，未必平均擴散至中小企。' },
      { id: 'fe4', from: 'rent_barrier', to: 'firm_structure', type: 'association', label: '固定成本擠出街坊小店', lag: '短期至中期', desc: '商業地租高企的城市（如高密度金融樞紐）常見大型連鎖品牌取代獨立小店，降低街區業態多樣性。', reverse: '公營街市熟食中心或政府科技園補貼租金可為初創與小商戶提供部分緩衝空間。', limit: '電子商務興起亦同時改變了實體舖租與線上平台抽成之間的成本結構。' },
      { id: 'fe5', from: 'firm_structure', to: 'wage_distribution', type: 'supported_mechanism', label: '市場集中度影響勞動份額', lag: '中期（3–15 年）', desc: '寡頭企業雖然有時能支付高於微型作坊的工資（大企業薪資溢價），但過度市場集中會削弱跨廠跳槽議價能力並推高消費者物價。', reverse: '具強大工會或集體談判協議的大企業往往能提供更穩定的職業培訓與福利。', limit: '生產力差距與市場壟斷力對工資的影響在學術實證上須分開拆解。' },
      { id: 'fe6', from: 'capital_mix', to: 'rent_barrier', type: 'hypothesis', label: '地產信貸循環鎖定資本', lag: '長期（10–25 年）', desc: '假設：當銀行系統長期將高比例信貸配置予物業抵押而非實體研發或中小企現金流貸款時，地價租金推升會進一步擠壓創新創業利潤空間。', reverse: '金融科技數據授信與知識產權質押貸款有助逐步降低對磚頭抵押的依賴。', limit: '屬宏觀金融結構假設，實際傳導受利率周期與監管資本適足率影響。' }
    ]
  },
  {
    id: 'micro_ppp',
    shortTitle: '07 · 微觀購買力、能源與生活成本',
    angleBadge: 'D14 / H30 / I34 / X42',
    title: '跨面向關聯分析 07：能源組合、城市地租與基建定價如何決定「工時購買力」？',
    subtitle: '串連發電能源稟賦（D02）、公用事業補貼財政（D04）、非貿易服務定價（D06）、城市交通住屋（D10）與居民購買力（D07）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M09 住屋制度',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '前往 M05 能源衝擊實驗室',
    nodes: [
      { id: 'energy_mix', label: '能源稟賦與發電組合', module: 'D02 地理與環境', targetModule: 'D02', angle: 'I34 / X04', x: 130, y: 120, color: '--chart-1', desc: '經濟體擁有本土頁岩氣／水電／煤礦（如美國、巴西、中國），抑或高度依賴進口天然氣與核電輸入（如新加坡、香港、日本）。', economies: ['USA', 'BRA', 'SGP', 'DEU'] },
      { id: 'utility_subsidy', label: '電價碳稅與公用事業補貼', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X10', x: 350, y: 75, color: '--chart-2', desc: '政府是否以財政補貼壓低電費及軌道票價（如沙地、印尼、中國階梯電價），抑或透過碳稅與電網附加費反映環保轉型成本（如德國）。', economies: ['SAU', 'IDN', 'CHN', 'DEU'] },
      { id: 'nontradable_rent', label: '商業地租與本地非貿易人工', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D14 / C09', x: 580, y: 120, color: '--chart-3', desc: '街角簡餐、剪髮與門診的售價主要由不可跨國進口的舖租與服務業人工決定（解釋高收入與發展中城市的 PPP 落差）。', economies: ['HKG', 'USA', 'SGP', 'IND'] },
      { id: 'transit_housing', label: '公共軌道與住屋供給彈性', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X42', x: 580, y: 275, color: '--chart-4', desc: '高密度集體運輸與寬鬆分區或組屋／公屋覆蓋率，決定單程通勤工時與一房月租佔月薪比重。', economies: ['HKG', 'JPN', 'SGP', 'MEX'] },
      { id: 'grid_reliability', label: '電網穩定與私營替代成本', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X44 / X54', x: 130, y: 275, color: '--chart-5', desc: '當公共電網老化或限電停電（如南非）及集體運輸不足（如雅加達塞車、美國依賴私家車）時，家庭須額外自費購置發電機、太陽能或私家車。', economies: ['ZAF', 'IDN', 'USA', 'IND'] },
      { id: 'worktime_ppp', label: '居民工時實質購買力', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / D14', x: 350, y: 235, color: '--chart-6', desc: '中位數時薪扣除必要住屋、電費與通勤工時後，真正留給儲蓄、教育與休閒的「自由可支配工時」。', economies: ['SGP', 'JPN', 'HKG', 'BRA'] }
    ],
    edges: [
      { id: 'mp1', from: 'energy_mix', to: 'utility_subsidy', type: 'supported_mechanism', label: '發電成本傳導至電價政策', lag: '即時至中期', desc: '高度依賴進口液化天然氣或啟動碳定價的經濟體電價基準較高，迫使政府在財政補貼與讓消費者承擔綠色轉型電費之間作取捨。', reverse: '本土豐富水電或低成本太陽能／核能長遠有助壓低批發電價波動。', limit: '發電燃料成本只佔終端電價一部分，輸配電網投資與稅費同樣關鍵。' },
      { id: 'mp2', from: 'utility_subsidy', to: 'worktime_ppp', type: 'supported_mechanism', label: '基建定價緩衝日常工時', lag: '即時生效', desc: '平價地鐵、階梯補貼電費與低價小販熟食中心能讓低中收入者在較少工作分鐘內滿足基本出行與溫飽。', reverse: '長期無差別能源補貼（如部分產油國）容易誘發過度耗能並加劇政府財政剛性負擔。', limit: '財政補貼往往須配合高稅收或資源收入，並非所有發展中經濟體都能長期維持。' },
      { id: 'mp3', from: 'nontradable_rent', to: 'worktime_ppp', type: 'supported_mechanism', label: '舖租人工推高簡餐工時', lag: '中期（1–5 年）', desc: '即使零關稅進口食材便宜，高昂商業地租仍會推高市區餐飲售價，令「吃一頓街邊簡餐」所需工作分鐘數顯著高於有公營熟食中心機制的城市。', reverse: '高生產力帶動的高時薪若跑贏舖租升幅，則簡餐所需工作分鐘數仍可保持低位。', limit: '外賣平台抽成與餐飲業人力短缺亦會改變餐牌定價。' },
      { id: 'mp4', from: 'transit_housing', to: 'worktime_ppp', type: 'supported_mechanism', label: '租薪比吞噬可支配工時', lag: '中長期（2–10 年）', desc: '當都會區一房私宅月租高達中位數月薪六成以上（每月逾 110 小時工時）時，青年即使名義時薪高，實質儲蓄空間仍嚴重受擠壓。', reverse: '日本寬鬆分區或德國租務保障搭配高密度軌道，可把一房租薪比壓低至三至四成左右。', limit: '未計入合資格家庭入住公屋或組屋後的實質減壓效應。' },
      { id: 'mp5', from: 'grid_reliability', to: 'worktime_ppp', type: 'association', label: '隱藏私營替代開支', lag: '持續累積', desc: '表面電價或油價不高，但若停電迫使自裝太陽能儲能（南非）或缺乏地鐵迫使養私家車（美國多數城市），家庭隱性基建支出其實極為龐大。', reverse: '投資可靠公共電網與集體軌道能同時節省整個社會的重複設備開支。', limit: '地理面積與人口密度差異令低密度國家難以全境複製密集軌道。' },
      { id: 'mp6', from: 'utility_subsidy', to: 'grid_reliability', type: 'hypothesis', label: '低電價壓抑電網投資', lag: '中長期（5–15 年）', desc: '假設：若政府長期將終端電價凍結在低於發電及維護成本的水平，且財政無法及時填補虧損，國營電力公司將缺乏資金維護電網並誘發限電危機。', reverse: '改採「針對低收入住戶精準電費現金券」，同時讓電價反映成本，有助兼顧電網投資與基層保障。', limit: '屬公用事業改革中的經典權衡假設，實際結果取決於國企管治與監管透明度。' }
    ]
  },
  {
    id: 'debt_resilience',
    shortTitle: '08 · 債務結構、加息與金融韌性',
    angleBadge: 'E17 / E18 / F23 / H30',
    title: '跨面向關聯分析 08：三部門債務結構如何決定經濟體面對「加息與匯率衝擊」的韌性？',
    subtitle: '串連貨幣與利率周期（D06）、主權貨幣與財政空間（D04）、按揭浮息 vs 定息（D10）及家庭消費擠壓（D07）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M09 住屋制度',
    relatedScenarioId: 'rate_hike',
    relatedScenarioLabel: '前往 M05 加息情境實驗室',
    nodes: [
      { id: 'policy_rate', label: '全球利率與匯率周期', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E17 / E18', x: 130, y: 120, color: '--chart-1', desc: '聯儲局加息或強美元周期透過聯繫匯率（如香港、沙地）或資本外流壓力直接傳導至各地借貸利率。', economies: ['USA', 'HKG', 'SAU', 'ZAF'] },
      { id: 'currency_debt', label: '本幣債 vs 外幣債結構', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / E19', x: 350, y: 75, color: '--chart-2', desc: '能否以本國貨幣向國內儲蓄者舉債（如日本、美國、印度），抑或須承擔美元外債的匯率錯配風險。', economies: ['JPN', 'USA', 'IND', 'BRA'] },
      { id: 'mortgage_terms', label: '家庭按揭浮息 vs 定息', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X42', x: 580, y: 120, color: '--chart-3', desc: '美國 30 年期固定利率按揭鎖定舊業主供款，而香港 H 按、新加坡 SORA 與南非浮息按揭令家庭立即承受加息。', economies: ['HKG', 'USA', 'SGP', 'JPN'] },
      { id: 'corp_leverage', label: '企業債與國企再融資', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C11 / E17', x: 580, y: 275, color: '--chart-4', desc: '地產開發商、商業地產與國營基建企業（如中國 LGFV、墨西哥 Pemex、南非 Eskom）在高息環境下的展期與付息壓力。', economies: ['CHN', 'MEX', 'ZAF', 'HKG'] },
      { id: 'savings_buffer', label: '國民儲蓄與外匯儲備緩衝', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'F23 / G27', x: 130, y: 275, color: '--chart-5', desc: '龐大外匯儲備、經常帳順差與高內部儲蓄率（如新加坡、日本、中國、德國），能吸納高債務而不致觸發外部擠兌。', economies: ['SGP', 'JPN', 'DEU', 'CHN'] },
      { id: 'consumption_drag', label: '利息擠壓與內需消費轉弱', module: 'D07 人口與社會', targetModule: 'D07', angle: 'D14 / H29', x: 350, y: 235, color: '--chart-6', desc: '當家庭可支配收入與政府預算被高額利息支出吞噬時，日常消費、公共投資與社會福利擴張均會受阻。', economies: ['BRA', 'HKG', 'ZAF', 'USA'] }
    ],
    edges: [
      { id: 'dr1', from: 'policy_rate', to: 'mortgage_terms', type: 'supported_mechanism', label: '利率傳導速度分化', lag: '即時至 1 年', desc: '在浮動利率按揭主導的市場，加息於數月內直接推高月供；而在長期定息市場，既有業主受保護，反而是新買家與換樓流動性凍結。', reverse: '當央行減息時，浮息按揭家庭亦能較快受惠於月供回落。', limit: '實際衝擊視乎家庭儲蓄厚薄與按揭成數上限（LTV）監管。' },
      { id: 'dr2', from: 'mortgage_terms', to: 'consumption_drag', type: 'supported_mechanism', label: '月供擠壓家庭消費', lag: '短期至中期（1–3 年）', desc: '浮息按揭加上高家庭債務率（>80% GDP）會迫使中產家庭削減餐飲、旅遊及非必要消費以優先供樓。', reverse: '低家庭債務率經濟體（如印尼、墨西哥 <20% GDP）加息對消費的按揭傳導極微，但高息仍抑制消費信貸。', limit: '租客群體雖無按揭壓力，但可能間接面對業主轉嫁利息而推高的租金。' },
      { id: 'dr3', from: 'currency_debt', to: 'savings_buffer', type: 'supported_mechanism', label: '本幣發行免除匯率擠兌', lag: '持續結構保護', desc: '只要債務以本幣發行並由國內機構持有（如日本 250% 政府債），政府不會因外匯枯竭而被迫技術性違約，但仍受本幣貶值與通脹約束。', reverse: '高度依賴外資持有本幣債或美元債的新興市場，在強美元周期須大幅加息保匯率。', limit: '國內儲蓄吸納能力並非無限，高財赤長期仍會推高國內無風險利率。' },
      { id: 'dr4', from: 'corp_leverage', to: 'consumption_drag', type: 'supported_mechanism', label: '企業減債與投資收縮', lag: '中期（2–6 年）', desc: '高槓桿企業為應對到期再融資成本上升，會率先凍結招聘、削減資本開支並延後加薪，進而拖累整體就業與家庭收入。', reverse: '在國際金融樞紐，企業債率偏高若對應跨國集團海外資產，未必直接衝擊本地就業。', limit: '國營企業債務往往最終轉化為政府或有財政負擔，模糊了企業債與政府債邊界。' },
      { id: 'dr5', from: 'savings_buffer', to: 'policy_rate', type: 'association', label: '厚實儲備穩定匯率預期', lag: '危機時期顯著', desc: '具充裕外匯儲備與經常帳盈餘的經濟體在聯儲局加息期間貨幣貶值幅度較可控，無須為保匯率而過度損害內需。', reverse: '雙赤字（財政＋經常帳赤字）經濟體往往被迫輸入更嚴厲的緊縮政策。', limit: '聯繫匯率制經濟體即使儲備極豐厚，仍須依制度同步跟隨錨定貨幣利率。' },
      { id: 'dr6', from: 'consumption_drag', to: 'currency_debt', type: 'hypothesis', label: '低增長推高債務滾雪球', lag: '長期（5–15 年）', desc: '假設：當名義 GDP 增長率長期低於政府債務平均利率（r > g）且消費投資疲弱時，即使維持基本財政平衡，債務佔 GDP 比率仍會自動攀升。', reverse: '透過結構改革提升生產力或溫和名義增長（g > r），能自然稀釋存量債務比率。', limit: '屬宏觀債務動態學核心條件，利率與增長預期隨時隨外部衝擊逆轉。' }
    ]
  },
  {
    id: 'regional_divide',
    shortTitle: '09 · 空間極化、城鄉落差與財政轉移',
    angleBadge: 'B05 / F22 / H29 / X42',
    title: '跨面向關聯分析 09：都會集聚效應如何拉大區域落差，又如何靠財政轉移平衡？',
    subtitle: '串連地理與集聚經濟（D02）、核心都會住屋擠壓（D10）、青年流出與地方老化（D07）及中央地方財政轉移（D04）。',
    relatedM09Topic: 'education',
    relatedM09Label: '對照 M09 州／邦教育與財政分權',
    relatedScenarioId: 'housing_mobility',
    relatedScenarioLabel: '返回 M07 住屋流動圖譜',
    nodes: [
      { id: 'agglomeration', label: '都會圈集聚與高薪服務業', module: 'D02 地理與環境', targetModule: 'D02', angle: 'B05 / C09', x: 130, y: 120, color: '--chart-1', desc: '港口、大學科研與高增值服務業天然向沿海或首都圈集聚（如東京圈、上海、紐約、雅加達），形成強大生產力溢價。', economies: ['JPN', 'CHN', 'USA', 'IDN'] },
      { id: 'youth_outflow', label: '青年流出與地方人口空洞化', module: 'D07 人口與社會', targetModule: 'D07', angle: 'B06 / X17', x: 350, y: 75, color: '--chart-2', desc: '邊陲省邦與農村青壯年單向遷往一線都會區求學及就業，留守鄉鎮高齡化急劇惡化並面臨醫院與學校縮減。', economies: ['JPN', 'CHN', 'DEU', 'BRA'] },
      { id: 'service_asymmetry', label: '醫療・學區・基建落差', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X33 / X37', x: 580, y: 120, color: '--chart-3', desc: '地方財政稅基萎縮或物業稅分區差異（如美國學區制、印度農村、印尼離島），令偏遠地區在專科醫療與寬頻基建落後。', economies: ['USA', 'IND', 'IDN', 'MEX'] },
      { id: 'metro_overcrowd', label: '超級都會住屋與通勤擠壓', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X42', x: 130, y: 275, color: '--chart-4', desc: '人口過度湧入單一都會核心區推高地價租金、拉長跨區通勤時間（如新界往港九），並可能反過來壓抑青年生育率。', economies: ['HKG', 'JPN', 'USA', 'MEX'] },
      { id: 'fiscal_equalization', label: '中央轉移支付與聯邦平衡', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F22 / X10', x: 580, y: 275, color: '--chart-5', desc: '德國聯邦財政平衡、歐盟凝聚基金、日本地方交付稅與中國轉移支付，試圖把核心區稅收回流補貼邊陲公共服務。', economies: ['DEU', 'EUU', 'JPN', 'CHN'] },
      { id: 'social_polarization', label: '區域機會不均與政治極化', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X21', x: 350, y: 235, color: '--chart-6', desc: '「被遺忘的內陸城鎮」與「國際化沿海大都會」之間在工資、資產增值與文化認同上的斷層，經常演變為重大政治張力。', economies: ['USA', 'DEU', 'BRA', 'ZAF'] }
    ],
    edges: [
      { id: 'rd1', from: 'agglomeration', to: 'youth_outflow', type: 'supported_mechanism', label: '高薪崗位虹吸效應', lag: '持續跨代累積', desc: '大都會提供更多專業職位與文化選擇，持續吸引外省大學畢業生與農村青壯年流入。', reverse: '遠距辦公普及與二線城市高鐵直達，近年略為緩和部分白領對超級都會的單向依賴。', limit: '製造業與實體服務業仍高度依賴線下集聚，無法完全靠遠距解決。' },
      { id: 'rd2', from: 'youth_outflow', to: 'service_asymmetry', type: 'supported_mechanism', label: '稅基萎縮與服務撤退', lag: '中期（5–15 年）', desc: '人口與納稅人減少令地方診所、巴士線及中小學難以維持規模經濟，進一步迫使剩餘家庭遷離。', reverse: '強制義務教育統一中央撥款或流動醫療車有助守住基層服務底線。', limit: '在人口總量萎縮的經濟體（如日本），部分極偏遠聚落仍難避免合併重組。' },
      { id: 'rd3', from: 'agglomeration', to: 'metro_overcrowd', type: 'supported_mechanism', label: '居住成本與空間擠迫', lag: '短期至中期', desc: '就業高度集中而周邊住宅與軌道擴建滯後時，打工仔須以高租金或漫長跨區通勤換取都會工作機會。', reverse: '多中心城市群規劃（如德國多核心城市、新加坡區域商業中心）可分散核心區土地壓力。', limit: '單一城市經濟體（如香港）受境內土地規劃限制，空間分散主要依賴新界新市鎮或區域融合。' },
      { id: 'rd4', from: 'fiscal_equalization', to: 'service_asymmetry', type: 'supported_mechanism', label: '轉移支付托底基建醫療', lag: '年度至中期', desc: '制度化聯邦或中央財政轉移能確保邊陲地區仍保有相近的學校、公路與基礎醫療可及性。', reverse: '若地方行政腐敗或只重短期派錢而缺乏生產力投資，轉移支付可能形成長期依賴。', limit: '富裕省邦選民對「長期補貼外省」的反彈（如美國、德國或印度南北邦爭議）構成政治約束。' },
      { id: 'rd5', from: 'service_asymmetry', to: 'social_polarization', type: 'association', label: '起點機會分化積累不滿', lag: '長期（10–25 年）', desc: '出生於不同地區的兒童在教育品質、寬頻與首份工作機會上的巨大落差，容易固化社會階層並激化對核心菁英的政治不信任。', reverse: '高鐵與平價流動網絡普及有助縮小部分資訊與商品獲取鴻溝。', limit: '選舉與媒體制度不同，會影響區域不滿轉化為具體政策改革或民粹動員的方式。' },
      { id: 'rd6', from: 'metro_overcrowd', to: 'fiscal_equalization', type: 'hypothesis', label: '核心區承壓挑戰補貼意願', lag: '政治周期（4–10 年）', desc: '假設：當超級都會自身面臨高房租、舊基建老化與預算吃緊時，核心都會選民對中央大規模財政轉移至外省的政治支持度會下降。', reverse: '若能證明邊陲地區基建與綠能發展（如風電、糧食、水源）同樣支撐都會區安全，則有助重建跨區共識。', limit: '屬空間政治經濟學假設，高度受聯邦與單一制憲制結構影響。' }
    ]
  },
  {
    id: 'migration_talent',
    shortTitle: '10 · 跨國移民、人口緩衝與社會張力',
    angleBadge: 'B06 / X15 / X36 / F23',
    title: '跨面向關聯分析 10：跨國人才與移工流動如何補充人口，又如何重塑權利與政治？',
    subtitle: '串連人口缺口（D07）、居留簽證與權利分層（D05）、科研創新與僑匯（D06/D09）、住屋語言融合（D10/D08）與政治反彈（D04）。',
    relatedM09Topic: 'healthcare',
    relatedM09Label: '對照 M09 醫療人手與居民資格',
    relatedScenarioId: 'aging',
    relatedScenarioLabel: '對照 M07 人口老化圖譜',
    nodes: [
      { id: 'demo_gap', label: '少子老化與勞動力缺口', module: 'D07 人口與社會', targetModule: 'D07', angle: 'B06 / X17', x: 130, y: 120, color: '--chart-1', desc: '低生育率導致護理、建造、餐飲及 STEM 科研崗位長期缺人（如日本、德國、新加坡、香港）。', economies: ['JPN', 'DEU', 'SGP', 'HKG'] },
      { id: 'visa_tiers', label: '簽證分級與居留權利邊界', module: 'D05 法律與權利', targetModule: 'D05', angle: 'X15 / X16', x: 350, y: 75, color: '--chart-2', desc: '高才／藍卡專才可攜家屬與轉永居，而基層外勞／外傭多受合約綁定僱主與禁止歸化規則約束（如港新外傭、沙地 Kafala）。', economies: ['SGP', 'HKG', 'SAU', 'DEU'] },
      { id: 'innovation_remit', label: '創新溢價 vs 輸出國僑匯', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C11 / G28', x: 580, y: 120, color: '--chart-3', desc: '輸入國憑留學生與移民維持創科活力（美國）；輸出國則面臨高技術外流（南非、印度）同時收穫龐大僑匯支撐消費（墨西哥、印度）。', economies: ['USA', 'IND', 'MEX', 'ZAF'] },
      { id: 'integration_cost', label: '住屋・學校與語言融合壓力', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X25', x: 580, y: 275, color: '--chart-4', desc: '人口快速淨流入考驗大都會租屋供應、雙語學校學額及跨文化社區互動（如德國德語門檻、香港高才子女插班）。', economies: ['DEU', 'HKG', 'SGP', 'USA'] },
      { id: 'welfare_tax', label: '社保供款與公共財政淨效應', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X38', x: 130, y: 275, color: '--chart-5', desc: '青壯年技術移民在職繳稅並支撐現收現付養老基金；同時公眾亦關注低收入移民或難民家庭對公共福利的短期財政負荷。', economies: ['DEU', 'USA', 'SGP', 'EUU'] },
      { id: 'policy_backlash', label: '本地工資焦慮與政治週期', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F21 / X28', x: 350, y: 235, color: '--chart-6', desc: '當住屋昂貴或經濟放緩時，選民對工作競爭與文化認同變遷的焦慮容易觸發收緊移民配額的政治轉向。', economies: ['USA', 'DEU', 'SGP', 'ZAF'] }
    ],
    edges: [
      { id: 'mt1', from: 'demo_gap', to: 'visa_tiers', type: 'supported_mechanism', label: '缺工倒逼簽證政策鬆綁', lag: '中期（2–8 年）', desc: '當本土退休人數持續大於新增青年勞動者時，即使傳統低移民國家（如日本、德國）亦被迫設立「特定技能」或「機會卡」引入外援。', reverse: '企業若優先大幅投資自動化與 AI，可減輕部分體力與初級行政崗位的對外勞依賴。', limit: '長者護理與家務照顧等高度面對面服務極難被機器完全替代。' },
      { id: 'mt2', from: 'visa_tiers', to: 'innovation_remit', type: 'supported_mechanism', label: '人才磁吸與雙向流動', lag: '中長期（5–15 年）', desc: '具清晰永居預期與開放科研生態的經濟體能長期留住外國留學生創業；反之，母國治安或薪酬落差大則加劇「人才外流」並依賴僑匯回流。', reverse: '隨著母國設立跨國研發中心（如印度班加羅爾），過往單向「Brain Drain」正逐步轉為「Brain Circulation（人才環流）」。', limit: '地緣政治審查與簽證積壓會顯著改變跨國學者的去留選擇。' },
      { id: 'mt3', from: 'demo_gap', to: 'welfare_tax', type: 'supported_mechanism', label: '在職移民支撐養老稅基', lag: '中期至長期', desc: '青壯年技術移民在納稅高峰期進入勞動市場，可短期改善撫養比與公共退休金現金流。', reverse: '若移民在職期間享受低薪或非正規就業，待其年老退休後同樣需要公共醫療與安老安全網。', limit: '淨財政效應高度取決於移民受教育程度、就業率及是否攜帶受養家屬。' },
      { id: 'mt4', from: 'visa_tiers', to: 'integration_cost', type: 'association', label: '快速流入擠壓住屋學額', lag: '即時至 3 年', desc: '若短時間內大量專才或難民湧入單一都會核心區，而建屋與學校師資未能同步擴容，會推高私宅租金並引發社區資源競爭感。', reverse: '將簽證與區域城鎮綁定或同步擴建組屋／公共教育，有助分散大都會集中壓力。', limit: '房價與租金上升往往同時受利率與土地供應制約，不能全部歸咎於新移民。' },
      { id: 'mt5', from: 'integration_cost', to: 'policy_backlash', type: 'supported_mechanism', label: '生活壓力轉化為限額訴求', lag: '選舉周期（2–5 年）', desc: '住屋負擔、語言隔閡及對「本地人就業機會被分薄」的體感，經常促使政府提高就業準證門檻或收緊外勞配額（如新加坡 COMPASS、歐美邊境辯論）。', reverse: '清晰的「本地培訓優先＋反歧視與語言融入投資」能較好維持社會對開放人才政策的共識。', limit: '媒體敘事與政黨動員往往放大少數治安或福利個案，與實際宏觀統計存在認知落差。' },
      { id: 'mt6', from: 'policy_backlash', to: 'demo_gap', type: 'hypothesis', label: '嚴格關門加劇長期缺工', lag: '長期（5–20 年）', desc: '假設：若高齡化經濟體因政治反彈而大幅削減各類移民與移工通道，同時生育率未能回升，將面臨護理人手斷層與企業外移風險。', reverse: '亦可能倒逼企業提高本地基層工資並改善勞動條件，吸引本國非活躍人口重返職場。', limit: '屬人口政治經濟學的長期兩難假設，各國在開放度與社會凝聚力間不斷重新校準。' }
    ]
  },
  {
    id: 'tax_redistribution',
    shortTitle: '11 · 稅制結構、再分配與公共服務',
    angleBadge: 'F23 / F24 / H29 / X10',
    title: '跨面向關聯分析 11：稅收支柱、非正規稅基與「現金 vs 實物」再分配如何運作？',
    subtitle: '串連稅收結構（D04）、非正規經濟侵蝕稅基（D06）、實物公屋醫療 vs 現金福利（D10）及貧富差距修正（D07）。',
    relatedM09Topic: 'healthcare',
    relatedM09Label: '對照 M09 醫療融資模式',
    relatedScenarioId: 'rate_hike',
    relatedScenarioLabel: '前往 M05 情境實驗室',
    nodes: [
      { id: 'tax_pillars', label: '直接稅 vs 間接稅 vs 非稅支柱', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X10', x: 130, y: 120, color: '--chart-1', desc: '所得／利得稅、增值稅 (VAT/GST)、強制社保供款與賣地／資源非稅收入的組合比例。', economies: ['DEU', 'HKG', 'SAU', 'BRA'] },
      { id: 'informal_erosion', label: '非正規部門與電子徵管', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D15 / F24', x: 350, y: 75, color: '--chart-2', desc: '高比例無合約散工令直接個稅覆蓋極窄（如印度、墨西哥、印尼）；電子發票 (CFDI/金稅/ZATCA) 則正擴大徵管能力。', economies: ['IND', 'MEX', 'CHN', 'IDN'] },
      { id: 'in_kind_vs_cash', label: '現金福利 vs 實物公屋醫療', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X37', x: 580, y: 120, color: '--chart-3', desc: '歐洲透過高稅高現金轉移（失業金、育兒津貼），港新則以低直接稅搭配公營房屋、組屋與公營醫療實物補貼。', economies: ['DEU', 'EUU', 'HKG', 'SGP'] },
      { id: 'asset_cycle', label: '土地與大宗商品財政周期', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F22 / X42', x: 130, y: 275, color: '--chart-4', desc: '依賴賣地、印花稅（香港、中國地方）或油氣股息（沙地、墨西哥）的財政在資產下跌或油價回落時易出現結構赤字。', economies: ['HKG', 'CHN', 'SAU', 'MEX'] },
      { id: 'tax_competition', label: '低稅搶才與企業稅務競爭', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'G27 / C11', x: 580, y: 275, color: '--chart-5', desc: '小型開放樞紐以低企業利得稅與免資本利得稅吸引跨國總部及資金（如新加坡、香港），同時面臨 OECD 15% 全球最低稅調整。', economies: ['SGP', 'HKG', 'USA', 'EUU'] },
      { id: 'post_tax_gini', label: '稅後可支配基尼系數修正', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X21', x: 350, y: 235, color: '--chart-6', desc: '「市場稅前收入差距」經過所得稅累進徵收與現金／醫療教育轉移後，居民實質可支配生活水平的改善幅度。', economies: ['DEU', 'JPN', 'USA', 'BRA'] }
    ],
    edges: [
      { id: 'tr1', from: 'informal_erosion', to: 'tax_pillars', type: 'supported_mechanism', label: '窄稅基迫使依賴間接稅', lag: '長期結構限制', desc: '當逾半數就業在非正規部門時，政府難以徵收個人所得稅，被迫依賴 VAT/GST 或關稅等間接消費稅籌集財政。', reverse: '數碼支付與電子發票普及有助把微型商戶納入正規稅網，逐步降低對單一間接稅的依賴。', limit: '過度提高直接稅與社保費率若缺乏相應公共服務回報，反而會刺激逃稅與非正規化。' },
      { id: 'tr2', from: 'tax_pillars', to: 'post_tax_gini', type: 'supported_mechanism', label: '累進直接稅 vs 累退消費稅', lag: '年度預算同步', desc: '高比例累進所得稅配現金福利（德國）能大幅壓低稅後基尼系數；反之高比例無豁免間接消費稅（巴西）可能加重低收入家庭實質稅負。', reverse: '對基本食品減免 VAT 或向低收入發放 GST 補助券（如新加坡）可有效抵銷消費稅累退性。', limit: '單看「基尼系數」本身常遺漏免稅或低稅實物公共服務（公屋、免費公立醫療）的平等化價值。' },
      { id: 'tr3', from: 'in_kind_vs_cash', to: 'post_tax_gini', type: 'supported_mechanism', label: '實物安全網隱性縮小落差', lag: '持續跨代累積', desc: '即使現金福利佔 GDP 不高，廣泛的津貼組屋／公屋、公立學校與低收費公營醫院能大幅保障基層家庭免於因病致貧或高租流離。', reverse: '若實物公營房屋或專科醫療輪候期過長，夾心與新進基層家庭仍須自費轉往昂貴私營市場。', limit: '實物補貼難以直接換算進國際通用的「稅後現金可支配收入基尼」統計中。' },
      { id: 'tr4', from: 'asset_cycle', to: 'in_kind_vs_cash', type: 'supported_mechanism', label: '順周期收入衝擊福利空間', lag: '經濟周期（2–5 年）', desc: '在樓市交投萎縮或油價下跌年份，依賴賣地／印花稅或能源非稅收入的政府會面臨財赤壓力，迫使檢討基建進度或補貼力度。', reverse: '建立主權儲備基金（如新加坡 NIRC 制度或挪威模式）可平滑資源或資產周期波動。', limit: '主權基金需長年累積盈餘，高負債發展中經濟體短期難以複製。' },
      { id: 'tr5', from: 'tax_competition', to: 'tax_pillars', type: 'association', label: '資本流動約束企業稅率上限', lag: '中長期制度演化', desc: '高流動性跨國企業與高淨值人才促使開放經濟體壓低名義企業稅率，轉而依靠不動產稅、本地消費稅或個人薪資稅填補財政。', reverse: '全球最低企業稅 (Pillar Two, 15%) 實施後，單純靠極低稅率搶跨國總部的空間收窄，轉向比拼基建與科研生態。', limit: '大型內需經濟體（如美國、歐盟）對企業稅的議價能力高於小型城市樞紐。' },
      { id: 'tr6', from: 'tax_pillars', to: 'tax_competition', type: 'hypothesis', label: '高稅楔推高人才外流誘因', lag: '中長期（5–15 年）', desc: '假設：若高稅負（所得稅＋社保稅楔）持續上升而公共服務效能（如基建、治安、醫療輪候）未見相應改善，高技術專才與企業遷往低稅樞紐的誘因會顯著上升。', reverse: '若高稅收能穩定換取頂級免費教育、育兒與安全感（如北歐／德國部分城市），多數中產仍願意留居納稅。', limit: '屬財政政治學假設，人口遷移同時受語言、家庭與簽證壁壘影響。' }
    ]
  },
  {
    id: 'carbon_transition',
    shortTitle: '12 · 全球碳轉嫁、資源與公正轉型',
    angleBadge: 'I35 / I36 / G26 / X59',
    title: '跨面向關聯分析 12：生產 vs 消費端碳排落差如何牽動 CBAM、資源安全與公正轉型？',
    subtitle: '串連碳足跡轉嫁（D02）、跨國製造價值鏈（D06）、歐盟 CBAM 與氣候外交（D11）、淡水風險（D02）及煤區就業轉型（D07/D12）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 能源與生活成本',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '前往 M05 能源衝擊實驗室',
    nodes: [
      { id: 'carbon_transfer', label: '生產端 vs 消費端隱含碳', module: 'D02 地理與環境', targetModule: 'D02', angle: 'I35 / G26', x: 130, y: 120, color: '--chart-1', desc: '服務業消費樞紐把高碳製造工序外包至發展中工廠，形成境內減碳但消費端隱含碳仍高企的落差（如港、新、歐美 vs 中、印、南非）。', economies: ['HKG', 'EUU', 'CHN', 'ZAF'] },
      { id: 'cbam_trade', label: '碳邊境調整 (CBAM) 與綠鋼', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'J38 / X53', x: 350, y: 75, color: '--chart-2', desc: '歐盟 2026 年全面徵收 CBAM 進口碳關稅，迫使鋼鐵、鋁及電池出口國建立國內碳定價或加速綠電轉型。', economies: ['EUU', 'CHN', 'IND', 'ZAF'] },
      { id: 'water_climate', label: '淡水資源與極端氣候實體風險', module: 'D02 地理與環境', targetModule: 'D02', angle: 'I36 / X04', x: 580, y: 120, color: '--chart-3', desc: '乾旱影響水電與農業（巴西、美國西南）、地下水枯竭（印度、墨西哥）及跨境供水或海水淡化依賴（香港、沙地、新加坡）。', economies: ['IND', 'BRA', 'SAU', 'HKG'] },
      { id: 'green_capex', label: '電網儲能與綠能資本開支', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'I34 / X57', x: 130, y: 275, color: '--chart-4', desc: '從煤電／氣電轉向高比例風光太陽能需要龐大輸電網升級與儲能投資（如中國特高壓電網、德國轉型基金、美國 IRA 補貼）。', economies: ['CHN', 'DEU', 'USA', 'IDN'] },
      { id: 'just_transition', label: '煤區就業與電價分配代價', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X59 / H29', x: 580, y: 275, color: '--chart-5', desc: '提前關閉煤電廠與高碳工廠直接衝擊煤區工人家庭（如印度東部、南非普馬蘭加、印尼），而環保稅費推高電價則擠壓基層。', economies: ['ZAF', 'IND', 'IDN', 'DEU'] },
      { id: 'climate_politics', label: '淨零路徑與國際談判張力', module: 'D12 未來發展', targetModule: 'D12', angle: 'X59 / J40', x: 350, y: 235, color: '--chart-6', desc: '歷史累計排放責任、綠色技術轉讓及國際減碳融資 (JETP) 承諾是否兌現，決定各國落實 2050–2070 淨零的速度。', economies: ['IND', 'IDN', 'EUU', 'USA'] }
    ],
    edges: [
      { id: 'ct1', from: 'carbon_transfer', to: 'cbam_trade', type: 'supported_mechanism', label: '防範碳洩漏催生碳關稅', lag: '中期（3–8 年）', desc: '高碳價地區為防止本地重工業搬往無碳稅國家並把產品免碳價回銷，遂透過 CBAM 對進口商品加徵等額碳費。', reverse: '被徵收國為免把稅款交給歐盟，反而加速建立本國碳排放交易市場 (如中國、印度)。', limit: '中小出口商面對複雜碳足跡盤查與認證合規成本，可能被逐出歐盟市場。' },
      { id: 'ct2', from: 'cbam_trade', to: 'just_transition', type: 'supported_mechanism', label: '高碳出口業面臨失業衝擊', lag: '中期（2–10 年）', desc: '依賴煤電冶煉的鋁、鋼鐵與鎳鐵出口區（如南非、印尼、印度部分邦）若失去價格優勢，將面臨工廠減產與工人失業壓力。', reverse: '具備豐富水電或低成本綠能的地區（如巴西水電鋁）反而獲得綠色溢價與新投資。', limit: '具體就業衝擊取決於企業能否轉向其他無碳邊境門檻的區域市場。' },
      { id: 'ct3', from: 'green_capex', to: 'just_transition', type: 'supported_mechanism', label: '轉型成本推高短期電價', lag: '短期至中期', desc: '電網擴建、備用調峰電源與碳定價在過渡期容易推高終端電價（如德國），令低收入家庭暖氣／冷氣開支上升。', reverse: '一旦太陽能／風電＋儲能規模經濟成熟且配合精準低收入電費補貼，邊際發電成本可顯著下降。', limit: '不同經濟體的能源補貼財政空間決定電價衝擊是否轉嫁給居民。' },
      { id: 'ct4', from: 'water_climate', to: 'green_capex', type: 'association', label: '極端旱澇考驗能源與食水基建', lag: '即時至長期', desc: '嚴重乾旱同時削弱水力發電（巴西、中國西南）及內河航運（德國），迫使加速建設跨流域調水、海水淡化與多元化儲能電網。', reverse: '海水淡化與空調降溫本身又會推高電力需求，形成「水—能耦合 (Water-Energy Nexus)」正反饋。', limit: '不同流域水文變異極大，難以用單一氣候模型精確預測年度發電缺口。' },
      { id: 'ct5', from: 'just_transition', to: 'climate_politics', type: 'supported_mechanism', label: '分配公平左右減碳政治支持', lag: '選舉／政策周期', desc: '若轉型政策缺乏煤區再培訓與基層電費補貼，選民反彈會迅速削弱政府推進退煤與碳稅的政治資本。', reverse: '具透明度且優先照顧受衝擊社區的「公正轉型基金」有助維持跨黨派氣候共識。', limit: '既得化石燃料利益集團遊說與公眾生活成本焦慮常同時發酵。' },
      { id: 'ct6', from: 'climate_politics', to: 'carbon_transfer', type: 'hypothesis', label: '南北融資缺口延緩全球減碳', lag: '長期（10–30 年）', desc: '假設：若已開發消費國未能兌現對發展中製造國的優惠綠能融資與技術轉讓，全球供應鏈隱含碳只會在區域間轉移而難快速總量下降。', reverse: '若中國與歐美持續壓低太陽能、電池及綠氫設備全球成本，技術擴散速度可能快於傳統外交談判。', limit: '屬全球氣候治理核心假設，高度受大國地緣經貿合作或脫鈎走向影響。' }
    ]
  },
  {
    id: 'digital_dpi',
    shortTitle: '13 · 數碼公共基建、金融普惠與國家能力',
    angleBadge: 'I33 / X46 / X48 / F24',
    title: '跨面向關聯分析 13：即時支付與數碼身分（DPI）如何重塑國家執行力與金融普惠？',
    subtitle: '串連數碼公共基建（D09）、微企融資與交易成本（D06）、福利直達與稅務徵管（D04）、長者數碼鴻溝（D07）及私隱法規（D05）。',
    relatedM09Topic: 'education',
    relatedM09Label: '對照 M09 教育與數碼素養',
    relatedScenarioId: 'ai_work_media',
    relatedScenarioLabel: '對照 M07 AI 與數碼轉型圖譜',
    nodes: [
      { id: 'dpi_stack', label: '公共即時支付與數碼身分', module: 'D09 教育與科技', targetModule: 'D09', angle: 'X45 / X46', x: 130, y: 120, color: '--chart-1', desc: '央行或政府主導的開放即時轉帳網絡（UPI、Pix、FPS、PayNow）與統一數碼身分（Singpass、Aadhaar、智方便）。', economies: ['IND', 'BRA', 'SGP', 'HKG'] },
      { id: 'merchant_credit', label: '微企降本與交易數據授信', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C11 / D15', x: 350, y: 75, color: '--chart-2', desc: '零／低手續費掃碼收款把街頭攤販納入正規帳務軌跡，銀行與金融科技得以根據真實流水批出小額經營貸款。', economies: ['IND', 'BRA', 'IDN', 'CHN'] },
      { id: 'direct_welfare', label: '福利直達防漏與電子徵稅', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F24 / X12', x: 580, y: 120, color: '--chart-3', desc: '數碼身分綁定銀行帳戶令現金補助直接發放予受助人（減少中間層貪腐），並以電子發票擴大增值稅徵管。', economies: ['IND', 'SGP', 'SAU', 'MEX'] },
      { id: 'legacy_friction', label: '紙本印章與信用卡費率摩擦', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F21 / X10', x: 130, y: 275, color: '--chart-4', desc: '聯邦系統割裂或紙本傳真遺留（如美國缺統一數碼身分且信用卡抽成高、德國／日本行政數碼化轉型陣痛）增加交易摩擦。', economies: ['USA', 'DEU', 'JPN', 'MEX'] },
      { id: 'elderly_divide', label: '高齡數碼排斥與離線備援', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X46 / B06', x: 580, y: 275, color: '--chart-5', desc: '當醫院掛號、出行與銀行全面數碼化時，缺乏智能手機或受網絡詐騙威脅的長者與偏遠地區居民容易被邊緣化。', economies: ['HKG', 'JPN', 'CHN', 'ZAF'] },
      { id: 'privacy_cyber', label: '私隱監控邊界與網安韌性', module: 'D05 法律與權利', targetModule: 'D05', angle: 'X48 / X14', x: 350, y: 235, color: '--chart-6', desc: '高度集中化數碼政務雖提升效率，亦考驗個人資料保護（如歐盟 GDPR）、斷網停電備援及防範即時轉帳詐騙的能力。', economies: ['EUU', 'DEU', 'SAU', 'SGP'] }
    ],
    edges: [
      { id: 'dp1', from: 'dpi_stack', to: 'merchant_credit', type: 'supported_mechanism', label: '壓低支付摩擦納入微企', lag: '短期至中期（1–5 年）', desc: '免費公共即時支付（如印度 UPI、巴西 Pix）取代高抽成卡組織，讓原本只收現金的非正規小店迅速開戶並累積信用紀錄。', reverse: '在信用卡回饋極豐厚或高度重視匿名現金的市場（如美國、德國），居民轉用央行即時支付的誘因相對較低。', limit: '銀行帳戶普及不等於所有商戶願意完全申報現金流水。' },
      { id: 'dp2', from: 'dpi_stack', to: 'direct_welfare', type: 'supported_mechanism', label: '縮短行政鏈路減少漏損', lag: '即時至 3 年', desc: '統一數碼身分搭配銀行帳戶讓政府在疫情或通脹期間能幾天內把現金券／補助精準送達合資格居民手中。', reverse: '若底層戶籍或身分資料庫本身不準確，數碼自動化反而會系統性把邊緣群體排除在福利名單之外。', limit: '高效數碼行政執行力須配合透明申訴與線下人工覆核機制。' },
      { id: 'dp3', from: 'legacy_friction', to: 'dpi_stack', type: 'association', label: '舊制度包袱與彎道超車', lag: '制度演化路徑', desc: '缺乏成熟信用卡網的發展中經濟體反而沒有既得利益包袱，更容易直接建成零費率公共即時支付；發達國家則受舊系統與聯邦分權牽制。', reverse: '部分先進城市經濟體（如新加坡、香港）憑高度集中的城市治理亦能迅速完成跨銀行標準統一。', limit: '技術標準成功還須視商戶與市民對政府及銀行體系的信任度（如墨西哥雖有 SPEI 仍偏愛現金）。' },
      { id: 'dp4', from: 'dpi_stack', to: 'elderly_divide', type: 'supported_mechanism', label: '全數碼化擠壓無網群體', lag: '即時顯現', desc: '停電限電（南非）、昂貴流動數據或全手機驗證流程，會令偏遠農村居民與高齡長者在就醫、購物及領薪時遭遇新障礙。', reverse: '立法禁止商戶拒收現金、保留社區數碼大使與實體櫃位能有效緩和排斥。', limit: '維持「線上＋實體雙軌」本身亦需要額外財政與人力成本。' },
      { id: 'dp5', from: 'dpi_stack', to: 'privacy_cyber', type: 'supported_mechanism', label: '單點集中放大網安與監控風險', lag: '持續風險治理', desc: '把醫療、稅務、銀行與身分證高度打通後，一旦發生數據外洩或電訊中斷，影響範圍將遠大於分散式紙本系統。', reverse: '採用聯邦式授權設計（如 MyInfo 每次徵求同意）與「Money Lock」防詐鎖款可大幅提高安全性。', limit: '效率與私隱邊界在不同政治文化中有截然不同的社會容忍度。' },
      { id: 'dp6', from: 'privacy_cyber', to: 'direct_welfare', type: 'hypothesis', label: '信任度決定數碼參與深度', lag: '中長期（5–15 年）', desc: '假設：若公眾對政府數據安全與反詐騙保障建立高度信任，數碼政務與電子稅務合規率將自我強化；反之若頻發外洩或強制監控爭議，將觸發民眾退回現金交易。', reverse: '強而有力的獨立資料專員公署與公開透明演算法審計有助重建數位信任。', limit: '屬數位治理政治學假設，視各國法治問責與媒體監督環境而定。' }
    ]
  },
  {
    id: 'strategic_chokepoints',
    shortTitle: '14 · 戰略供應鏈瓶頸與資源安全',
    angleBadge: 'G26 / I36 / J38 / X53',
    title: '跨面向關聯分析 14：糧食能源自給率與科技礦產咽喉如何重塑全球供應鏈？',
    subtitle: '串連資源自給稟賦（D02）、關鍵科技與礦產節點（D06）、海運咽喉與出口管制（D11）、友岸近岸投資（D06）及民生糧價物價（D10）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 能源與生活成本',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '前往 M05 能源衝擊實驗室',
    nodes: [
      { id: 'food_energy', label: '糧食與能源自給稟賦', module: 'D02 地理與環境', targetModule: 'D02', angle: 'I34 / I36', x: 130, y: 120, color: '--chart-1', desc: '熱量淨出口＋能源淨出口大國（美國、巴西）vs 高度依賴進口糧食能源的經濟體（香港、新加坡、日本、沙地糧食）。', economies: ['USA', 'BRA', 'HKG', 'JPN'] },
      { id: 'tech_mineral_node', label: '不可替代科技與礦產節點', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'G26 / X53', x: 350, y: 75, color: '--chart-2', desc: '荷蘭 ASML、美國 EDA、日本光阻劑、中國稀土電池加工與印尼精煉鎳等高度集中的中上游環節。', economies: ['EUU', 'JPN', 'CHN', 'IDN'] },
      { id: 'maritime_sanction', label: '海運咽喉與出口管制武器化', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'J38 / X52', x: 580, y: 120, color: '--chart-3', desc: '麻六甲、紅海曼德海峽、荷姆茲海峽與巴拿馬運河風險，疊加晶片設備或關鍵原礦的雙邊出口管制。', economies: ['SGP', 'SAU', 'ZAF', 'USA'] },
      { id: 'nearshoring_shift', label: '友岸外包與「China+1」重組', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'G26 / G28', x: 580, y: 275, color: '--chart-4', desc: '跨國企業把部分組裝與電池供應鏈分散至墨西哥（北美近岸）、印度及東南亞，兼顧關稅規避與備份韌性。', economies: ['MEX', 'IND', 'IDN', 'CHN'] },
      { id: 'subsidy_race', label: '產業補貼與國產替代競賽', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X57', x: 130, y: 275, color: '--chart-5', desc: '美國《晶片法》與 IRA、歐盟《關鍵原材料法》及各國本土化補貼，以龐大財政資金換取供應鏈安全冗餘。', economies: ['USA', 'EUU', 'JPN', 'CHN'] },
      { id: 'price_buffer', label: '輸入通脹與戰略儲備緩衝', module: 'D10 生活與城市', targetModule: 'D10', angle: 'D14 / X54', x: 350, y: 235, color: '--chart-6', desc: '海運繞道好望角推高運費、化肥中斷推高糧價時，政府須動用原油儲備、冷鏈多產地採購或財政補貼穩住民生。', economies: ['HKG', 'SGP', 'IND', 'DEU'] }
    ],
    edges: [
      { id: 'sc1', from: 'tech_mineral_node', to: 'maritime_sanction', type: 'supported_mechanism', label: '咽喉節點成為地緣籌碼', lag: '即時至中期', desc: '當單一經濟體掌握全球七成以上關鍵材料或獨家光刻設備時，技術與貿易節點容易被轉化為外交與國安管制工具。', reverse: '雙邊高度互相依賴（你卡我晶片、我卡你稀土或市場）有時亦形成「相互確保威懾」的制衡。', limit: '單邊出口管制往往同時損害本國設備商的營收與研發現金流。' },
      { id: 'sc2', from: 'maritime_sanction', to: 'nearshoring_shift', type: 'supported_mechanism', label: '地緣摩擦驅動供應鏈分散', lag: '中期（2–8 年）', desc: '高關稅、制裁清單與紅海航道風險迫使製造商放棄純粹「最低成本單一產地 (Just-in-Time)」，轉向「Just-in-Case」多節點備份。', reverse: '多節點分散與近岸設廠往往伴隨重複資本開支，推高全球商品長期基礎成本。', limit: '不少「China+1」新廠的中游零件與設備仍高度來自原供應地，形成「間接延長而非完全脫鈎」。' },
      { id: 'sc3', from: 'maritime_sanction', to: 'subsidy_race', type: 'supported_mechanism', label: '斷鏈焦慮催生產業政策回歸', lag: '政策周期（2–10 年）', desc: '各國政府不再完全信任自由市場自動配置戰略物資，紛紛以巨額稅務補貼與關稅壁壘扶植本土半導體與電池產能。', reverse: '財政能力較弱的新興經濟體難以負擔同等規模補貼，面臨被大國產業政策邊緣化的風險。', limit: '過度補貼可能引致全球特定行業產能過剩與貿易報復。' },
      { id: 'sc4', from: 'food_energy', to: 'price_buffer', type: 'supported_mechanism', label: '自給稟賦決定輸入衝擊斜率', lag: '即時至 1 年', desc: '糧食與能源均淨出口的大國（美國、巴西）在外部斷鏈時主要面對價格波動而非實物斷供；高進口依賴城市（港、新、日）則高度考驗多產地儲備。', reverse: '零關稅自由港（香港、新加坡）雖無本地農業，卻能迅速從全球價格最低產地靈活切換採購來源。', limit: '即使糧食自給率高（如印度、巴西），若化肥或成品油依賴進口，農產品生產成本仍受外部衝擊。' },
      { id: 'sc5', from: 'nearshoring_shift', to: 'food_energy', type: 'association', label: '近岸工業推高當地水電負荷', lag: '中期（3–10 年）', desc: '外資製造集群快速湧入新節點（如墨西哥北部、印度及印尼鎳加工區），會急劇拉升當地工業綠電、管道天然氣與工業用水需求。', reverse: '外資訂單亦帶來投資電網與港口現代化的稅收與融資動力。', limit: '若新東道主電力或治安基建無法跟上，近岸外包紅利將受限。' },
      { id: 'sc6', from: 'subsidy_race', to: 'price_buffer', type: 'hypothesis', label: '安全冗餘推高全球綠色通脹', lag: '長期（5–15 年）', desc: '假設：當全球同時築起高關稅、本土化比例限制與多重冗餘供應鏈時，太陽能、電動車與消費電子的全球平均價格跌幅可能放緩，由消費者與納稅人共同承擔安全溢價。', reverse: '若各國競爭催生出更高能效與替代材料技術（如無稀土馬達、鈉離子電池），長遠反而可能打破舊有瓶頸。', limit: '屬地緣經濟學核心長期假設，取決於大國競爭與技術突破的相對速度。' }
    ]
  },
  {
    id: 'work_life_solo',
    shortTitle: '15 · 長工時、單身獨居化與孤獨經濟',
    angleBadge: 'H30 / H32 / B06 / X40',
    title: '跨面向關聯分析 15：超長工時與高通勤成本如何擠壓生育、睡眠並催生孤獨經濟？',
    subtitle: '串連工時制度與離線權（D07）、居住距離與通勤時間（D10）、睡眠與休閒時間貧窮（D10）、單身獨居住戶化（D08/D10）、孤獨與陪伴消費（D08）及長期勞動力再生產（D03）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 住屋與生活成本',
    relatedScenarioId: 'aging',
    relatedScenarioLabel: '前往 M05 高齡少子實驗室',
    nodes: [
      { id: 'work_culture', label: '工時制度與離線權邊界', module: 'D07 勞動與人力資本', targetModule: 'D07', angle: 'H30 / H31', x: 130, y: 120, color: '--chart-1', desc: '德國／歐盟 1,330–1,570 小時年工時與法定離線權 vs 東亞／新興市場 1,950–2,250+ 小時與「隨時在線」文化。', economies: ['DEU', 'EUU', 'HKG', 'MEX'] },
      { id: 'commute_squeeze', label: '都市通勤與居住半徑拉長', module: 'D10 生活與城市', targetModule: 'D10', angle: 'D14 / B06', x: 350, y: 75, color: '--chart-2', desc: '高房價迫使打工族外移至遠郊或跨區通勤（雅加達、聖保羅、東京、香港），每日再耗去 1.5–3 小時。', economies: ['IDN', 'BRA', 'JPN', 'HKG'] },
      { id: 'time_poverty', label: '睡眠剝奪與休閒時間貧窮', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H32 / X40', x: 580, y: 120, color: '--chart-3', desc: '工時＋通勤＋無償家務擠壓睡眠與社交時間，令高薪城市白領「有錢買外賣、沒時間煮飯或談戀愛」。', economies: ['HKG', 'SGP', 'CHN', 'IND'] },
      { id: 'solo_households', label: '單人獨居住戶比例攀升', module: 'D03 人口與社會結構', targetModule: 'D03', angle: 'B06 / B07', x: 580, y: 275, color: '--chart-4', desc: '德國（41%）、歐盟（36%）、日本（38%）與美國（29%）高企，香港／新加坡亦隨遲婚與高齡化持續上升。', economies: ['DEU', 'JPN', 'EUU', 'USA'] },
      { id: 'solo_consumption', label: '一人經濟與陪伴型消費興起', module: 'D08 文化、宗教與媒體', targetModule: 'D08', angle: 'H32 / E17', x: 130, y: 275, color: '--chart-5', desc: '一人份便利店／外賣、微型住宅、寵物經濟、AI 伴侶與付費社群取代傳統家庭互助與免費鄰里社交。', economies: ['JPN', 'CHN', 'USA', 'SGP'] },
      { id: 'fertility_health', label: '婚姻推遲、少子化與心理負荷', module: 'D03 人口與社會結構', targetModule: 'D03', angle: 'B07 / X40', x: 350, y: 235, color: '--chart-6', desc: '極端時間貧窮加上托育與居住成本，壓低生育意願並推高孤獨感、慢性焦慮與老後獨居照護壓力。', economies: ['HKG', 'SGP', 'JPN', 'DEU'] }
    ],
    edges: [
      { id: 'wl1', from: 'work_culture', to: 'time_poverty', type: 'supported_mechanism', label: '超長工時直接擠壓休息時間', lag: '即時顯現', desc: '當實際年工時突破 2,000 小時並伴隨下班後即時通訊待命，勞動者即使名義薪資不低，仍陷入嚴重的「時間貧窮」。', reverse: '德國、荷蘭與部分歐盟國家透過四天／彈性工時與高薪資效率，證明短工時亦可維持高勞動生產率。', limit: '部分低時薪或非正規勞動者縮短工時後面臨收入不足，不得不兼職多份零工。' },
      { id: 'wl2', from: 'commute_squeeze', to: 'time_poverty', type: 'supported_mechanism', label: '空間錯配放大每日時間損耗', lag: '即時至中期', desc: '核心區高租金將工薪族推向衛星城鎮，塞車或長途軌道通勤每天吞噬 2 小時以上，進一步壓縮睡眠與親子互動。', reverse: '高速地鐵網絡（香港、新加坡、東京）與遠距／混合辦公（美國、歐盟）可部分抵銷通勤損耗。', limit: '前線服務業、餐飲、護理與製造業工人無法享受遠距辦公紅利。' },
      { id: 'wl3', from: 'time_poverty', to: 'solo_households', type: 'association', label: '時間貧窮推遲婚育與組建家庭', lag: '中期（3–10 年）', desc: '缺乏下班後社交與休息時間，加上居住空間狹小，促使年輕一代延後甚至放棄傳統同居／婚姻模式。', reverse: '在高房租壓力下（如香港、倫敦、紐約），部分年輕人亦被迫與室友或原生家庭同住，暫時壓低統計上的「獨居」比例。', limit: '高獨居率在歐洲亦反映高齡長者壽命延長與獨立養老能力較強，並非單一負面指標。' },
      { id: 'wl4', from: 'solo_households', to: 'solo_consumption', type: 'supported_mechanism', label: '家庭單位縮小重塑消費與住宅', lag: '中期（2–8 年）', desc: '獨居住戶擴張推動零售業全面轉向小包裝、即食餐飲、一人卡拉 OK／烤肉、微型家電與寵物及情感陪伴產業。', reverse: '一人份消費的單位包裝垃圾、人均水電與碳排放往往顯著高於多人口家庭。', limit: '孤獨經濟產值上升在 GDP 上表現為消費增長，卻未必等於主觀幸福感提升。' },
      { id: 'wl5', from: 'time_poverty', to: 'fertility_health', type: 'supported_mechanism', label: '慢性過勞拖累生育與心理健康', lag: '中長期（5–15 年）', desc: '長期睡眠不足與高壓節奏令家庭育兒時間成本極高，並增加抑鬱、心血管疾病與老後「無依獨居」風險。', reverse: '配套充足的公共托育、帶薪育兒假與彈性工時能顯著緩解育兒對女性職涯與時間的擠壓。', limit: '文化性別分工不均（女性仍承擔多數無償家務）往往會放大長工時對生育率的負面衝擊。' },
      { id: 'wl6', from: 'solo_consumption', to: 'fertility_health', type: 'hypothesis', label: '商業陪伴能否替代真實社會連結？', lag: '長期（10–20 年）', desc: '假設：當演算法娛樂、外賣與 AI 陪伴高度滿足獨居者的日常便利與即時情緒需求時，社會對跨代際社區互助與組建家庭的內在動力可能進一步弱化。', reverse: '社區食堂、共居公寓（Co-living）與長者互助社團等新社會設計正嘗試在獨居時代重建低門檻連結。', limit: '屬數位社會學長期假設，取決於各國公共空間規劃與數位平台治理。' }
    ]
  },
  {
    id: 'rule_of_law_trust',
    shortTitle: '16 · 制度信任、產權保護與經濟效率',
    angleBadge: 'X13 / X14 / F24 / E19',
    title: '跨面向關聯分析 16：法治信任、反貪機制與合約執行摩擦如何決定長期投資與中小企成本？',
    subtitle: '串連權力制約與反貪機構（D04）、民事司法與合約執行（D05）、關係尋租與合規拖延（D06）、長期研發與外資信心（D06/D09）、中小企生存成本（D06）及社會信任與資本外流（D07/D11）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 制度與市場規範',
    relatedScenarioId: 'fiscal',
    relatedScenarioLabel: '前往 M05 財政與制度衝擊',
    nodes: [
      { id: 'checks_anticorrupt', label: '權力制約與獨立反貪機構', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F21 / F24', x: 130, y: 120, color: '--chart-1', desc: '新加坡 CPIB、香港 ICAC 與北歐／德國獨立司法把顯性索賄壓至極低；而美國合法遊說與部分新興市場地方尋租則呈現不同制度摩擦。', economies: ['SGP', 'HKG', 'DEU', 'USA'] },
      { id: 'contract_courts', label: '商業法庭效率與國際仲裁', module: 'D05 法律與權利', targetModule: 'D05', angle: 'X13 / X14', x: 350, y: 75, color: '--chart-2', desc: 'HKIAC／SIAC 等高效仲裁與電子商業專庭 vs 印度 5,000 萬宗積壓案件及巴西「巴西成本」勞工稅務訴訟。', economies: ['HKG', 'SGP', 'IND', 'BRA'] },
      { id: 'rent_vs_redtape', label: '關係打點成本 vs 合法合規拖延', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E19 / X14', x: 580, y: 120, color: '--chart-3', desc: '低廉潔區須承擔非正式打點與海關抽水（墨、印、印尼），高法治區亦可能面對德國式環評／紙本審批拖延或美國天價律師費。', economies: ['MEX', 'IDN', 'DEU', 'USA'] },
      { id: 'longterm_capex', label: '外資承諾與長期研發／產權信心', module: 'D09 教育與科技', targetModule: 'D09', angle: 'I33 / G27', x: 580, y: 275, color: '--chart-4', desc: '知識產權保護與監管可預測性（不任意追溯稅務或急轉彎）決定企業是否敢投放十年回收期的晶圓廠與研發中心。', economies: ['USA', 'DEU', 'SGP', 'CHN'] },
      { id: 'sme_survival', label: '中小企融資與營運合規門檻', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E18 / E19', x: 130, y: 275, color: '--chart-5', desc: '大企業可聘請華府遊說團、大型律所或設離岸仲裁條款對沖風險，中小企卻最受訴訟門檻與基層執法任意性擠壓。', economies: ['USA', 'BRA', 'IND', 'HKG'] },
      { id: 'trust_capital_flow', label: '社會制度信任與資本／人才留存', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X15 / X52', x: 350, y: 235, color: '--chart-6', desc: '當合約可預期且稅款轉換為透明公共服務，居民納稅意願與本土資本留存高；反之則觸發離岸避險與高技能人才外流。', economies: ['SGP', 'DEU', 'ZAF', 'MEX'] }
    ],
    edges: [
      { id: 'rl1', from: 'checks_anticorrupt', to: 'rent_vs_redtape', type: 'supported_mechanism', label: '反貪執法壓低基層顯性尋租', lag: '中期（2–5 年）', desc: '獨立調查機構配合電子政務招標（如沙地 Nazaha 招標電子化、印度 Aadhaar、星港防貪網），能顯著減少基層窗口索賄。', reverse: '單靠高壓反腐而缺乏透明預審與新聞監督，有時會令基層官員「不作為避責（怠政）」，反而拖慢審批。', limit: 'CPI 等指標難以量度「合法政治獻金與旋轉門」對產業政策的隱性傾斜。' },
      { id: 'rl2', from: 'contract_courts', to: 'longterm_capex', type: 'supported_mechanism', label: '合約可執行性決定風險溢價', lag: '中期（3–10 年）', desc: '司法獨立、判決執行迅速且外資匯出受保障時，長期基建與研發投資的折現率明顯較低，無需依賴短期高回報補貼。', reverse: '部分行政主導或資源國族主義經濟體雖司法獨立度較弱，仍可透過主權基金補貼或特區綠色通道吸引特定大項目。', limit: '特區式綠色通道往往只惠及頂尖外資巨頭，未能改善整體經濟的普通合約環境。' },
      { id: 'rl3', from: 'rent_vs_redtape', to: 'sme_survival', type: 'supported_mechanism', label: '摩擦成本對中小企呈累退效應', lag: '即時顯現', desc: '無論是墨西哥的治安與打點保護費、巴西繁瑣稅務訴訟，還是美國高額法律發現程序與德國漫長環評，固定合規成本都令小企業比巨頭更脆弱。', reverse: '標準化簡易商業登記、小額錢債審裁處與「一站式」電子牌照可大幅釋放中小微企活力。', limit: '在非正規經濟佔比高的國家，過高正規合規門檻反而會把小商戶推向地下經營。' },
      { id: 'rl4', from: 'longterm_capex', to: 'trust_capital_flow', type: 'association', label: '制度錨定吸引全球資金與總部', lag: '中長期（5–15 年）', desc: '清晰的普通法／大陸法產權紀錄加上低腐敗感知，令香港、新加坡與法蘭克福／紐約長期成為區域財資中心與家族辦公室聚集地。', reverse: '若地緣政治制裁、突發監管轉向或憲制司法獨立爭議升溫，資產管理與區域總部會迅速分散至備份司法管轄區。', limit: '金融樞紐的成功同時依賴稅率、語言及時區優勢，不能單獨歸因於法治。' },
      { id: 'rl5', from: 'sme_survival', to: 'trust_capital_flow', type: 'supported_mechanism', label: '公平競爭感塑造納稅與留存意願', lag: '世代與制度周期', desc: '當創業者相信「靠產品創新而非靠關係批文」能獲得公平回報時，社會整體對法治與稅制的服從度與創新活力顯著提升。', reverse: '若市場長期由政商裙帶壟斷（如南非「國家俘獲」後遺），高技能青年與儲蓄便會傾向移民或轉往美元資產避險。', limit: '主觀公平感亦受貧富差距與住房可負擔程度交互影響。' },
      { id: 'rl6', from: 'rent_vs_redtape', to: 'checks_anticorrupt', type: 'hypothesis', label: '過度程序繁瑣會否反過來催生尋租？', lag: '長期制度演化', desc: '假設：當審批條文過於繁複且互相矛盾（即使初衷是防弊與環保），經辦人員的自由裁量空間反而擴大，在低薪行政體系更容易滋生「花錢買快證」的非正式仲介經濟。', reverse: '透過公開審批時限承諾（Service Pledge）與自動化合規審查，可在不放鬆安全與環保標準下消滅尋租縫隙。', limit: '屬制度經濟學假設，須視具體部門的人力編制與透明監督程度而定。' }
    ]
  },
  {
    id: 'intergen_wealth',
    shortTitle: '17 · 世代財富轉移、退休金與繼承鴻溝',
    angleBadge: 'B06 / X22 / X57 / F23',
    title: '跨面向關聯分析 17：退休金體制、零遺產稅與高房價如何放大「靠父幹」代際不平等？',
    subtitle: '串連少子高齡撫養比（D07）、退休金累積制 vs 現收現付（D04/D07）、房產增值與父母資助（D10）、遺產稅制差異（D04/D06）、青年置業與努力回報感（D07/D10）及延遲退休政治張力（D12）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 住屋與社會保障',
    relatedScenarioId: 'aging',
    relatedScenarioLabel: '前往 M05 高齡少子實驗室',
    nodes: [
      { id: 'aging_dependency', label: '少子高齡化與老年撫養比攀升', module: 'D07 人口與社會', targetModule: 'D07', angle: 'B06 / B07', x: 130, y: 120, color: '--chart-1', desc: '戰後嬰兒潮集中退休疊加超長預期壽命（港、日逾 84 歲），在職繳費人口對退休領取人口比例急劇下降。', economies: ['JPN', 'DEU', 'HKG', 'EUU'] },
      { id: 'pension_design', label: '公積金累積制 vs 現收現付財政', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X22', x: 350, y: 75, color: '--chart-2', desc: '港星個人帳戶（風險自負、易被房貸／低收益稀釋）vs 德歐巴西高替代率 PAYG（財政赤字擠壓青年預算）vs 印印尼低覆蓋缺口。', economies: ['HKG', 'SGP', 'DEU', 'IDN'] },
      { id: 'housing_parental_bank', label: '房價長期增值與「父母銀行」資助', module: 'D10 生活與城市', targetModule: 'D10', angle: 'D14 / X37', x: 580, y: 120, color: '--chart-3', desc: '早年上車世代累積巨額物業淨值並免稅資助子女首期，將上一代的房產紅利直接複製到下一代起跑線。', economies: ['HKG', 'CHN', 'USA', 'SGP'] },
      { id: 'inheritance_tax_gap', label: '遺產稅有無與家族財富集中', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'F23 / X21', x: 580, y: 275, color: '--chart-4', desc: '港、星、中、印、墨無遺產稅（美國免稅額極高）vs 日本最高 55% 累進遺產稅；無遺產稅雖利財富管理中心，卻強化跨代財富鎖定。', economies: ['HKG', 'USA', 'JPN', 'ZAF'] },
      { id: 'youth_mobility_gap', label: '同代階級固化與「無父幹」焦慮', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X18 / X22', x: 130, y: 275, color: '--chart-5', desc: '當資本利得與繼承資產遠超工資儲蓄速度，純靠薪資打拼的青年即使高學歷亦難追近有物業繼承的同輩。', economies: ['HKG', 'USA', 'BRA', 'ZAF'] },
      { id: 'retire_age_contract', label: '延遲退休、銀髮再就業與世代契約', module: 'D12 未來發展', targetModule: 'D12', angle: 'X57 / X60', x: 350, y: 235, color: '--chart-6', desc: '德國、法國、中國、沙地與新加坡相繼調高退休／重僱年齡，平衡財政與長壽風險，同時考驗跨世代選票與勞動力承接。', economies: ['EUU', 'CHN', 'SAU', 'SGP'] }
    ],
    edges: [
      { id: 'iw1', from: 'aging_dependency', to: 'pension_design', type: 'supported_mechanism', label: '人口倒金字塔壓縮 PAYG 替代率', lag: '中期至長期（5–20 年）', desc: '勞動人口萎縮直接動搖現收現付養老金池的收支平衡，迫使政府在「提高在職者供款稅率」、「動用一般稅收補貼」或「降低未來替代率」之間三選一。', reverse: '個人累積制（MPF／401k）表面不產生政府赤字，卻把市場波動與長壽耗盡風險完全轉嫁給個人。', limit: '部分新興市場（印度、印尼）雖仍年輕，但非正規就業佔比過高令多數勞動者根本未進入正規養老體系。' },
      { id: 'iw2', from: 'housing_parental_bank', to: 'youth_mobility_gap', type: 'supported_mechanism', label: '首期門檻把上代房產轉化為同代分化', lag: '即時至世代傳導', desc: '當房價遠超工資中位數十倍以上，「能否獲得父母資助首期」決定青年在 30 歲能否鎖定居住成本並參與資產增值，未獲資助者則長期承受高租金抽血。', reverse: '高比例公營租屋／折價組屋（新加坡 BTO、維也納社宅）或德國低自有率穩定租約可有效緩衝「無父幹」差距。', limit: '若一線城市樓價進入長期下行調整（如部分日本遠郊「負動產」或中國部分二三線），繼承物業反而可能帶來維修與稅負包袱。' },
      { id: 'iw3', from: 'inheritance_tax_gap', to: 'youth_mobility_gap', type: 'association', label: '零遺產稅加速跨代資產雪球效應', lag: '世代周期（15–30 年）', desc: '在零遺產稅或超高免稅額制度下，嬰兒潮世代的股市、家族企業與收租物業幾乎無損耗地傳給下一代，強化「出生抽籤」對終身財富的決定權。', reverse: '高遺產稅經濟體（如日本）雖能抑制部分極端財富世襲，亦可能引發富裕階層移民或提前避稅籌劃。', limit: '小規模開放金融中心（香港、新加坡）取消遺產稅往往出於吸引全球家族辦公室與離岸資本的策略考量。' },
      { id: 'iw4', from: 'pension_design', to: 'retire_age_contract', type: 'supported_mechanism', label: '替代率不足或赤字逼出延遲退休', lag: '政策周期（3–10 年）', desc: '當強制退休金難以單獨應付 25–30 年退休生活（香港、日本）或公共基金池瀕臨赤字（法國、中國、巴西），政府與長者雙雙被迫把工作年限延後至 65–70 歲。', reverse: '自動化與身體負荷較低的知識型職位讓部分高技能長者能更體面地延後退休；體力勞動者則在延遲退休中承受更大健康損耗。', limit: '若企業年齡歧視嚴重或缺乏高齡再培訓，延遲法定領取年齡只會製造更多「退而不休卻找不到體面工作」的銀髮零工。' },
      { id: 'iw5', from: 'retire_age_contract', to: 'youth_mobility_gap', type: 'association', label: '高齡留任與供款壓力重塑世代張力', lag: '中期（3–15 年）', desc: '在職年輕人既要承擔更高的養老金／社保供款與財政稅負，又在部分傳統論資排輩職場中面臨高齡前輩延遲晉升騰位，加劇世代剝奪感。', reverse: '透過彈性兼職退休與師徒制經驗傳承，可在不阻塞青年晉升通道下善用銀髮人力資本。', limit: '在勞動力極度短缺的經濟體（日本、德國），高齡留任反而填補了青年人手不足的缺口。' },
      { id: 'iw6', from: 'youth_mobility_gap', to: 'aging_dependency', type: 'hypothesis', label: '奮鬥回報感下降反過來壓低生育意願', lag: '長期世代反饋（10–25 年）', desc: '假設：當年輕一代感到「個人努力遠不如家庭繼承」且須同時背負高房租與父母養老壓力時，晚婚、不婚與低生育率將進一步自我強化，令下一輪撫養比更加惡化。', reverse: '普惠托育、可負擔青年住宅與擴大非繳費型基礎養老金，有助減輕「三明治世代」對組建家庭的恐懼。', limit: '屬人口社會學長期反饋假設，受文化價值觀與女性職場平權進程共同調節。' }
    ]
  },
  {
    id: 'monetary_sovereignty',
    shortTitle: '18 · 貨幣主權、匯率制度與美元周期',
    angleBadge: 'G27 / J38 / E20 / X50',
    title: '跨面向關聯分析 18：聯儲局息口潮汐與不可能三角如何傳導至各國利率、匯率與民生？',
    subtitle: '串連美元全球定價周期（D11）、匯率與資本帳制度選擇（D06）、輸入性高息或本幣貶值衝擊（D06）、外匯儲備與外債防線（D06/D11）、家庭按揭與進口物價（D10）及多邊結算探索（D11）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 息口與住屋負擔',
    relatedScenarioId: 'rate_hike',
    relatedScenarioLabel: '前往 M05 全球加息實驗室',
    nodes: [
      { id: 'dollar_tide', label: '聯儲局利率與全球美元潮汐', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'J38 / G27', x: 130, y: 120, color: '--chart-1', desc: '美國作為核心儲備貨幣國依本土通脹設定息口，2022–2024 年升至 5.5% 吸引全球資本回流美債。', economies: ['USA', 'EUU', 'JPN', 'ZAF'] },
      { id: 'trilemma_choice', label: '不可能三角與匯率制度取捨', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E20 / G27', x: 350, y: 75, color: '--chart-2', desc: '聯繫匯率（港、沙）放棄利率獨立；日、巴、墨自由浮動；中、印以資本帳與外儲干預換取有限自主。', economies: ['HKG', 'SAU', 'CHN', 'SGP'] },
      { id: 'rate_or_fx_shock', label: '被迫同步高息 vs 本幣貶值通脹', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D14 / E20', x: 580, y: 120, color: '--chart-3', desc: '固定匯率國輸入美息（港 5.75%）；低息浮動國承受劇貶（日圓 150–160）；新興市場被迫維持 6–12% 高息保匯率。', economies: ['HKG', 'JPN', 'BRA', 'MEX'] },
      { id: 'reserve_mismatch', label: '外匯儲備厚度與貨幣錯配防線', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'G28 / X53', x: 580, y: 275, color: '--chart-4', desc: '香港外儲佔 GDP 逾 105%、新加坡逾七成、印度七千億美元 vs 本幣發債國（美歐巴西）低外幣外債錯配。', economies: ['HKG', 'SGP', 'IND', 'BRA'] },
      { id: 'household_squeeze', label: '按揭供款、能源糧價與實質工資', module: 'D10 生活與城市', targetModule: 'D10', angle: 'D14 / X37', x: 130, y: 275, color: '--chart-5', desc: '聯繫匯率區業主承受 P 按／H 按供款急升；貶值區居民面對進口能源、iPhone 與留學費用暴漲。', economies: ['HKG', 'JPN', 'ZAF', 'IDN'] },
      { id: 'settlement_multipolar', label: '本幣互換與多極結算基建探索', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'J39 / X52', x: 350, y: 235, color: '--chart-6', desc: 'CIPS、mBridge 央行數碼貨幣橋、黃金增持與大宗商品本幣結算，試圖減輕對單一美元通道的脆弱性。', economies: ['CHN', 'SAU', 'IND', 'HKG'] }
    ],
    edges: [
      { id: 'ms1', from: 'dollar_tide', to: 'rate_or_fx_shock', type: 'supported_mechanism', label: '美息急升迫使各國在息口或匯率埋單', lag: '即時至 1 年', desc: '只要資本可在國際流動，聯儲局收緊流動性便會透過利差套利傳導至全球：不願讓本幣貶值的經濟體必須跟著加息，不願加息者（如日本）則由匯率劇貶吸收衝擊。', reverse: '實施嚴格資本帳管理（如中國）或具備超大內需與本幣債市的經濟體可保留較高逆周期減息空間。', limit: '資本管制往往伴隨跨境融資與企業對外投資效率的摩擦成本。' },
      { id: 'ms2', from: 'trilemma_choice', to: 'rate_or_fx_shock', type: 'supported_mechanism', label: '制度設計決定衝擊由利率抑或匯率承受', lag: '結構性傳導', desc: '香港、沙地選擇固定匯率，等於把調控權交給聯儲局；新加坡以 S$NEER 升值對沖進口通脹；歐元區德國則須接受統一 ECB 利率。', reverse: '不同制度並無絕對優劣，取決於經濟體是否高度依賴轉口貿易、大宗商品定價或本土內需。', limit: '當聯繫匯率經濟體與美國經濟周期長期錯位時，固定匯率會放大本地資產價格周期波動。' },
      { id: 'ms3', from: 'rate_or_fx_shock', to: 'household_squeeze', type: 'supported_mechanism', label: '金融息匯波動直接滲透家庭帳單', lag: '即時至 6 個月', desc: '香港浮息按揭業主與中小企直接承受高息抽血；日本與南非居民則在超市能源、電子產品與海外旅遊中感受本幣購買力縮水。', reverse: '高外儲與政府電價／糧食補貼（如印尼、沙地）可在短期內替家庭擋住部分進口通脹。', limit: '長期財政補貼往往消耗政府預算，最終仍須透過稅收或債務償還。' },
      { id: 'ms4', from: 'reserve_mismatch', to: 'trilemma_choice', type: 'supported_mechanism', label: '外儲彈藥與本幣發債決定匯率可信度', lag: '危機時即時顯現', desc: '聯繫匯率與有管理浮動必須依賴龐大外匯儲備（港、星、印、中）震懾投機空頭；而巴西等新興市場因國債多為本幣計價，抗貶值能力已遠勝 1990 年代。', reverse: '美國與歐元區發行全球儲備貨幣且擁有央行互換線，外儲佔 GDP 僅 3–7% 亦無外幣擠兌風險。', limit: '即使外儲充足，若持續財政赤字或經常帳逆差，高儲備亦可能迅速消耗。' },
      { id: 'ms5', from: 'household_squeeze', to: 'settlement_multipolar', type: 'association', label: '強美元痛感推動區域本幣結算合作', lag: '中期（3–10 年）', desc: '能源與糧食進口國在強美元周期承受雙重匯率加價壓力，促使中東、東南亞及金磚成員國更積極探討雙邊本幣結算與央行數碼貨幣橋。', reverse: '美元在深厚美債市場、法制確定性與貿易計價慣性上的網絡效應極強，短期內難以被單一貨幣取代。', limit: '許多雙邊本幣貿易結算仍面臨順差方累積非自由兌換貨幣後難以再投資的瓶頸。' },
      { id: 'ms6', from: 'settlement_multipolar', to: 'dollar_tide', type: 'hypothesis', label: '多極儲備能否削弱單一美元潮汐外溢？', lag: '長期（10–25 年）', desc: '假設：隨着黃金儲備佔比回升、歐元與人民幣跨境結算基建擴展，全球各國對單一美元流動性周期的敏感度可能逐步分散，邁向多極貨幣錨時代。', reverse: '只要美國財政赤字與美元美債仍是全球最深厚的無風險抵押品池，每次全球避險危機反而會再度強化美元霸權。', limit: '屬國際金融體系長期演化假設，取決於各主要經濟體資本帳開放度與地緣信任。' }
    ]
  },
  {
    id: 'climate_resilience',
    shortTitle: '19 · 極端氣候災害、物理韌性與保險缺口',
    angleBadge: 'X03 / X04 / X54 / D14',
    title: '跨面向關聯分析 19：極端天氣頻發下，誰透過基建、保險定價或政府赤字為災害埋單？',
    subtitle: '串連極端氣候災害暴露（D02）、防洪抗旱與降溫基建（D02/D10）、商業產險退保與巨災定價（D06）、未投保保護缺口與財政兜底（D04/D06）、戶外勞動與樓價折讓（D10）及氣候財政空間擠壓（D12）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 住屋與城市韌性',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '前往 M05 能源與氣候衝擊',
    nodes: [
      { id: 'climate_hazards', label: '極端天氣與物理災害頻發', module: 'D02 地理與環境', targetModule: 'D02', angle: 'X03 / X04', x: 130, y: 120, color: '--chart-1', desc: '超強颱風暴雨、45–50°C 致命熱浪、萊茵河／亞馬遜乾旱、山火及沿海海平面與地陷風險。', economies: ['IND', 'USA', 'IDN', 'HKG'] },
      { id: 'physical_adaptation', label: '防洪海堤、抗震與都市降溫基建', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X04 / X54', x: 350, y: 75, color: '--chart-2', desc: '香港斜坡與地下蓄洪池、新加坡千億海岸基金、日本地下神殿 vs 南非維護欠賬與印度排水缺口。', economies: ['SGP', 'HKG', 'JPN', 'ZAF'] },
      { id: 'insurance_retreat', label: '商業產險保費飆升與退保潮', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E19 / X54', x: 580, y: 120, color: '--chart-3', desc: '當百年一遇變為十年一遇，精算模型失效觸發佛州／加州停售新保單，或德國／歐盟保費急漲。', economies: ['USA', 'DEU', 'EUU', 'JPN'] },
      { id: 'protection_gap', label: '未投保保護缺口與政府最後承保人', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X55', x: 580, y: 275, color: '--chart-4', desc: '中國、印度、印尼、巴西逾 83–91% 天災損失無保險覆蓋，災後重建完全壓在中央／州級財政與巨災債券上。', economies: ['IND', 'IDN', 'CHN', 'MEX'] },
      { id: 'labor_asset_hit', label: '戶外勞動中暑與高危地段樓價折讓', module: 'D10 生活與城市', targetModule: 'D10', angle: 'H30 / X37', x: 130, y: 275, color: '--chart-5', desc: '熱浪直接削減日薪零工與農民工時；無法投保的沿海／低窪／山火區物業面臨按揭難批與資產貶值。', economies: ['IND', 'USA', 'BRA', 'HKG'] },
      { id: 'fiscal_transition_squeeze', label: '救災舉債擠壓減碳與發展預算', module: 'D12 未來發展', targetModule: 'D12', angle: 'X57 / X58', x: 350, y: 235, color: '--chart-6', desc: '反覆出現的災後緊急重建支出消耗財政空間，令各國更難同時資助電網脫碳、公共醫療與養老金。', economies: ['USA', 'BRA', 'DEU', 'ZAF'] }
    ],
    edges: [
      { id: 'cr1', from: 'climate_hazards', to: 'insurance_retreat', type: 'supported_mechanism', label: '巨災頻率重估打破精算分散假設', lag: '即時至 3 年', desc: '當同一區域連年發生山火、暴洪或五級颶風，再保公司調高保費甚至撤出市場，迫使州政府接手高風險保單。', reverse: '透過官民共保巨災池（如日本地震險、法國 CatNat）或參數型巨災債券（墨西哥）可維持基本承保能力。', limit: '若保費長期受政治壓低而低於精算風險，公共巨災池最終仍面臨破產或財政注資。' },
      { id: 'cr2', from: 'physical_adaptation', to: 'protection_gap', type: 'supported_mechanism', label: '前期硬體防災決定災後損失規模', lag: '長期基建周期', desc: '每投入 1 元於高標準蓄洪池、海堤、地下電纜與抗震建築，往往可減少數元災後重建支出，並讓物業維持可投保資格。', reverse: '若地方財政長年忽視維修（如南非排水與電網），中等強度暴雨亦能演變為摧毀港口的系統性災難。', limit: '早期防洪工程可能帶來「堤壩安全錯覺」，誘發更多高價值開發進駐原本不宜居住的低窪 floodplain。' },
      { id: 'cr3', from: 'insurance_retreat', to: 'labor_asset_hit', type: 'supported_mechanism', label: '無保險物業直接衝擊按揭與樓價', lag: '中期（1–5 年）', desc: '銀行發放按揭通常強制要求物業購買產險；一旦商業保費過高或拒保，沿海與山火區業主被迫成為「無保險戶」或拋售折價。', reverse: '高地勢、排水完善與配備主動降溫／綠建標準的社區反而出現「氣候韌性溢價」。', limit: '在產險滲透率本就極低的發展中經濟體，樓價較少透過保單定價傳導，而是直接體現為實體毀損。' },
      { id: 'cr4', from: 'climate_hazards', to: 'labor_asset_hit', type: 'supported_mechanism', label: '極端濕球高溫直接中斷戶外生計', lag: '即時顯現', desc: '45–50°C 熱浪令建築地盤、外賣配送、清潔及農業勞動無法在日間安全作業，且非正規零工在強制停工時沒有帶薪保障。', reverse: '強制高溫津貼、夜間錯峰施工及微保險（如印度熱浪參數保險）正試圖補上基層勞動保障網。', limit: '中小承包商在酷熱日停工時亦面對工期違約罰款與現金流壓力。' },
      { id: 'cr5', from: 'protection_gap', to: 'fiscal_transition_squeeze', type: 'association', label: '巨額保護缺口最終轉化為隱性主權負債', lag: '災後 1–5 年', desc: '當逾八成災損無保險覆蓋，政府基於人道與選票壓力必須發放救災補貼並動用特別國債重建道路電網，推高公共債務。', reverse: '提前把部分風險證券化轉移至全球再保與資本市場（如世銀 Cat Bonds），可平滑主權財政突發衝擊。', limit: '財政能力極弱的低收入地區往往連購買參數型巨災債券的保費亦難以負擔。' },
      { id: 'cr6', from: 'fiscal_transition_squeeze', to: 'physical_adaptation', type: 'hypothesis', label: '「只救災不防範」會否陷入氣候貧窮陷阱？', lag: '長期（10–20 年）', desc: '假設：若政府大部分資源被動消耗於修復反覆被毀的舊基建與補貼最後承保人赤字，便會擠壓主動適應基建（遷建、海綿城市、電網升級）投資，形成「越災越窮、越窮越脆弱」惡性循環。', reverse: '將災後重建資金強制與「Build Back Better（更高防災標準重建）」掛鈎可打破這循環。', limit: '屬氣候財政學長期假設，取決於政治周期是否願意為十年後的防災政績承擔當下稅負。' }
    ]
  },
  {
    id: 'health_span_burden',
    shortTitle: '20 · 健康壽命落差、慢性病與心理健康成本',
    angleBadge: 'X39 / X40 / H30 / B06',
    title: '跨面向關聯分析 20：飲食環境、職場過勞與「重治輕防」如何拉闊健康壽命落差？',
    subtitle: '串連都市步行與超加工飲食環境（D10）、代謝慢性病早發（D10）、醫療重治療輕預防結構（D04/D10）、帶病失能年數與長照負荷（D07）、職場精神健康損耗（D06/D07）及醫保財政與銀髮生產力（D12）。',
    relatedM09Topic: 'healthcare',
    relatedM09Label: '對照 M09 醫療保障比較',
    relatedScenarioId: 'aging',
    relatedScenarioLabel: '前往 M05 高齡少子實驗室',
    nodes: [
      { id: 'food_urban_design', label: '都市步行設計與超加工飲食環境', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X39 / X40', x: 130, y: 120, color: '--chart-1', desc: '日本／歐洲緊湊鐵道步行＋低糖鹽規範 vs 美國／沙地汽車依賴與墨西哥高含糖飲料消費。', economies: ['JPN', 'USA', 'MEX', 'SAU'] },
      { id: 'chronic_metabolic', label: '糖尿病、高血壓與早發性慢病', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X39 / X41', x: 350, y: 75, color: '--chart-2', desc: '肥胖與 2 型糖尿病、腦中風及慢性腎病把大量壯年勞動力提前推入長期服藥與併發症風險。', economies: ['IND', 'MEX', 'USA', 'IDN'] },
      { id: 'curative_vs_preventive', label: '「重末端手術、輕基層預防」醫療結構', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / X39', x: 580, y: 120, color: '--chart-3', desc: '美國醫療開支佔 GDP 17% 卻 HALE 偏低 vs 新加坡「健康 SG」與日本強制代謝健診前移資源。', economies: ['USA', 'SGP', 'JPN', 'DEU'] },
      { id: 'unhealthy_gap_care', label: '帶病失能年數與家庭長照負荷', module: 'D07 人口與社會', targetModule: 'D07', angle: 'B06 / H32', x: 580, y: 275, color: '--chart-4', desc: '先進長壽經濟體普遍面臨 9.5–12.6 年帶病生存期，失智症與行動不便直接消耗無酬照顧工時。', economies: ['JPN', 'DEU', 'USA', 'HKG'] },
      { id: 'mental_burnout', label: '職場過勞、焦慮抑鬱與藥物依賴', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H30 / X40', x: 130, y: 275, color: '--chart-5', desc: '高競爭工時與低精神科可及性（港／印輪候與缺口）vs 德國帶薪職業倦怠病假及美國絕望死危機。', economies: ['HKG', 'DEU', 'USA', 'ZAF'] },
      { id: 'fiscal_productivity_drag', label: '醫保財政黑洞與銀髮勞動力折損', module: 'D12 未來發展', targetModule: 'D12', angle: 'X57 / X60', x: 350, y: 235, color: '--chart-6', desc: '慢性病與精神健康缺勤一方面推高醫保／護理支出，另一方面削弱各國賴以應對少子化的延遲退休潛力。', economies: ['DEU', 'IDN', 'JPN', 'USA'] }
    ],
    edges: [
      { id: 'hs1', from: 'food_urban_design', to: 'chronic_metabolic', type: 'supported_mechanism', label: '環境與糖鹽誘因塑造慢病基線', lag: '中期（5–15 年）', desc: '汽車導向郊區、廉價高果糖玉米糖漿與街頭含糖飲料，在缺乏強制營養警示或糖稅時會系統性推高肥胖與糖尿病率。', reverse: '墨西哥糖稅、新加坡 Nutri-Grade 標籤與日本步行鐵道環境顯著壓低代謝病擴散速度。', limit: '遺傳易感性（如南亞人群）與空氣污染（PM2.5）亦會獨立放大心血管與糖尿病風險。' },
      { id: 'hs2', from: 'curative_vs_preventive', to: 'unhealthy_gap_care', type: 'supported_mechanism', label: '缺乏基層篩查放大晚年失能期', lag: '中長期（10–25 年）', desc: '若醫療資源過度集中於醫院急症與昂貴專科手術而非早期高血壓／糖尿病／癌症篩查，患者雖能「帶病延命」，卻付出更長的失能照護代價。', reverse: '全民定期健診（日本）與社區家庭醫生綁定（新加坡 Healthier SG）能以較低財政成本延長健康壽命。', limit: '基層預防醫學見效需時十年以上，往往與短期選舉財政周期錯位。' },
      { id: 'hs3', from: 'chronic_metabolic', to: 'unhealthy_gap_care', type: 'supported_mechanism', label: '早發慢病拉長一生帶病生存總年數', lag: '生命週期傳導', desc: '當 2 型糖尿病與高血壓在 40 歲而非 65 歲發病，患者進入 70 歲後的腎衰竭、視力受損與中風失能機率倍增。', reverse: '免費基礎慢病藥物派發（如巴西人民藥房）能以極低邊際成本大幅減少昂貴併發症。', limit: '在非正規就業與貧困社區，即使藥物免費，患者仍可能因無法請假複診而中斷治療。' },
      { id: 'hs4', from: 'mental_burnout', to: 'fiscal_productivity_drag', type: 'supported_mechanism', label: '精神健康損耗轉化為缺勤與早期退場', lag: '即時至 5 年', desc: '職業倦怠、重度抑鬱與焦慮不僅導致企業「在職缺勤 (Presenteeism)」及長期病假（德國），更令大批勞動者在 50 歲前退出勞動市場。', reverse: '把心理治療納入基層醫保、縮減超長工時與建立數碼心理熱線（印度 Tele-MANAS）有助及早介入。', limit: '在社會病恥感高的地區，精神健康問題常被隱瞞或轉化為軀體疼痛就診，統計上容易被低估。' },
      { id: 'hs5', from: 'unhealthy_gap_care', to: 'fiscal_productivity_drag', type: 'association', label: '長照與洗腎開支擠壓青年與科研預算', lag: '長期財政壓力', desc: '帶病失能期每延長一年，公共醫保、長期照顧基金與子女家庭「為照顧父母而辭職」的雙重機會成本便急劇上升。', reverse: '居家無障礙改造、預防肌少症與社區日間照顧中心可延後長者入住高成本安老院的時間。', limit: '單身獨居長者比例攀升（見圖 15）正逐步削弱「靠子女無酬照顧」的傳統緩衝。' },
      { id: 'hs6', from: 'curative_vs_preventive', to: 'mental_burnout', type: 'hypothesis', label: '延遲退休若缺健康壽命支撐會否反增過勞？', lag: '長期（10–20 年）', desc: '假設：各國為應對養老金赤字紛紛把退休年齡推高至 65–70 歲，但若 HALE 未能同步延長（如僅 60–65 歲），強制高齡在職將使帶病藍領與基層服務人員承受更嚴重的身心耗竭。', reverse: '唯有配合「健康壽命延長＋職場減負荷設計」，延遲退休才能真正轉化為經濟紅利。', limit: '屬人口與衛生經濟學長期假設，取決於未來醫療科技（如減肥與慢病新藥）的普惠價格。' }
    ]
  },
  {
    id: 'science_patient_capital',
    shortTitle: '21 · 基礎科研、國防外溢與主權耐心資本',
    angleBadge: 'I33 / G25 / J38 / X48',
    title: '跨面向關聯分析 21：為何基礎論文強未必等於深科技商業霸權？誰在為「0→1→100」提供耐心資本？',
    subtitle: '串連大學與基礎科學撥款（D09）、國防太空採購外溢（D11）、主權基金與政府引導基金（D06）、產學轉化「死亡之谷」（D09/D06）、全球專利收租權（D06/D11）及高端人才磁吸（D07/D12）。',
    relatedM09Topic: 'education',
    relatedM09Label: '對照 M09 高教與研發制度',
    relatedScenarioId: 'ai_shock',
    relatedScenarioLabel: '前往 M05 AI 轉型實驗室',
    nodes: [
      { id: 'basic_science_pool', label: '大學與國家實驗室基礎科學（0→1）', module: 'D09 教育與科技', targetModule: 'D09', angle: 'I33 / X35', x: 130, y: 120, color: '--chart-1', desc: '美國 NIH/NSF、歐盟 ERC、德國馬克斯普朗克與香港高教研究佔比高 vs 中國正從 ~6.9% 追趕及印墨低 R&D。', economies: ['USA', 'EUU', 'HKG', 'ZAF'] },
      { id: 'defense_procurement', label: '國防／太空採購與長期技術訂單', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'J38 / X52', x: 350, y: 75, color: '--chart-2', desc: 'DARPA／NASA（美國）、ISRO（印度）與軍民融合訂單替未成熟硬科技提供首個穩定買家。', economies: ['USA', 'CHN', 'IND', 'EUU'] },
      { id: 'patient_capital', label: '主權基金、大基金與高風險創投（1→100）', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E18 / G27', x: 580, y: 120, color: '--chart-3', desc: '矽谷 VC＋納斯達克、新加坡淡馬錫、沙地 PIF 及中國政府引導基金承受十年不盈利周期。', economies: ['USA', 'SGP', 'SAU', 'CHN'] },
      { id: 'valley_of_death', label: '產學中試與商業化「死亡之谷」', module: 'D09 教育與科技', targetModule: 'D09', angle: 'I33 / E19', x: 580, y: 275, color: '--chart-4', desc: '「歐洲創新悖論」與香港困境：論文極強卻缺本地製造中試與後期 VC，初創常赴美或北上大灣區量產。', economies: ['EUU', 'HKG', 'DEU', 'ZAF'] },
      { id: 'ip_monopoly_rent', label: '全球知識產權收租與標準霸權', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'G25 / G26', x: 130, y: 275, color: '--chart-5', desc: '美國晶片／AI、日本精密材料與德國工業設備長期錄得 IP 淨順差，新興市場則付高額授權費。', economies: ['JPN', 'DEU', 'USA', 'SGP'] },
      { id: 'talent_flywheel', label: '頂尖科學家磁吸與財政回饋飛輪', module: 'D12 未來發展', targetModule: 'D12', angle: 'X23 / X57', x: 350, y: 235, color: '--chart-6', desc: '專利稅收與高薪職位反哺大學實驗室並吸引全球博士留任，反之則發生如南非／歐洲後期人才外流。', economies: ['USA', 'SGP', 'SAU', 'ZAF'] }
    ],
    edges: [
      { id: 'sp1', from: 'basic_science_pool', to: 'valley_of_death', type: 'supported_mechanism', label: '基礎論文不等於自動商業產品', lag: '中期（3–10 年）', desc: '大學教授以論文引用與終身教職為考核，與市場量產良率之間存在巨大鴻溝；缺乏弗勞恩霍夫式中試機構便會卡在實驗室。', reverse: '新加坡 A*STAR 與德國 Fraunhofer 專責把大學原型打磨至工廠可接手的工業級標準。', limit: '過度要求大學教授短線創收亦可能削弱無人區純基礎科學探索。' },
      { id: 'sp2', from: 'defense_procurement', to: 'patient_capital', type: 'supported_mechanism', label: '國家戰略採購替私營資本分攤首輪風險', lag: '長周期（5–15 年）', desc: '早期積體電路、GPS 與商用火箭均靠國防部或太空署天價首單養活初創，待成本降至民用門檻後再由矽谷 VC 接棒規模化。', reverse: '缺乏大型國防與製造生態的小型城市（香港、新加坡）須改以主權基金直投及跨境中試園區替代。', limit: '高度依賴行政補貼與採購若缺乏淘汰機制，易產生尋租與產能過剩。' },
      { id: 'sp3', from: 'patient_capital', to: 'ip_monopoly_rent', type: 'supported_mechanism', label: '耐心資本把原型推向全球標準壟斷', lag: '長期（8–20 年）', desc: '半導體光刻機、作業系統與創新藥往往須連續燒錢十年以上才能築起專利護城河，一旦成功即在國際收支形成持續 IP 淨流入。', reverse: '高利率環境（如巴西 12%）或碎片化資本市場（歐盟 27 國）會令私人創投過早撤退。', limit: '部分跨國巨頭透過愛爾蘭／新加坡「專利盒」進行稅務籌劃，會令統計上的 IP 淨收支偏離實際研發地。' },
      { id: 'sp4', from: 'valley_of_death', to: 'talent_flywheel', type: 'association', label: '轉化斷層觸發初創與博士後期外流', lag: '中期（2–8 年）', desc: '當歐盟、香港或南非初創在 B/C 輪找不到足夠深科技資本與本地產業鏈時，創辦人往往把總部與核心專利遷往美國納斯達克或深圳／新加坡。', reverse: '設立香港 HKIC、歐洲 EIC 與中國科創板等專項上市／投資通道正試圖把後期估值留在本地。', limit: '資本流動同時受地緣政治審查與雙邊投資限制影響。' },
      { id: 'sp5', from: 'ip_monopoly_rent', to: 'basic_science_pool', type: 'supported_mechanism', label: '科技巨頭捐贈與稅基反哺下一代科學', lag: '世代循環', desc: '掌握全球專利與平台利潤的經濟體擁有充沛稅收與校友捐贈基金（如史丹福／MIT），持續資助下一輪基礎科學突破。', reverse: '若科技巨頭過度壟斷並以高薪吸乾大學 AI 教授（如部分矽谷現象），反而可能短期掏空高校公共研究梯隊。', limit: '在資源型經濟體（如沙地 PIF），資金來源是石油盈餘而非既有專利收租，屬「以資源換未來科技」。' },
      { id: 'sp6', from: 'defense_procurement', to: 'ip_monopoly_rent', type: 'hypothesis', label: '地緣科技脫鈎會否割裂全球專利池？', lag: '長期（10–25 年）', desc: '假設：當出口管制與軍民兩用審查收緊，中美歐各自的晶片架構、AI 基礎模型與工業標準可能走向「平行專利生態」，令原本單一全球市場的研發攤薄效應減半，推高全人類創新成本。', reverse: '開源架構（如 RISC-V 與開源權重模型）正成為繞過單一專利封鎖與降低重複研發的新力量。', limit: '屬地緣科技經濟學長期假設，取決於大國管制邊界與開源社群韌性。' }
    ]
  },
  {
    id: 'skills_mismatch',
    shortTitle: '22 · 學歷通脹、職業技工荒與技能錯配',
    angleBadge: 'B07 / X35 / H29 / X59',
    title: '跨面向關聯分析 22：大學擴招、職教斷層與 AI 衝擊如何同時製造「白領過剩」與「技工荒」？',
    subtitle: '串連文憑主義與高教擴招（D09）、雙元制職教分流（D09/D04）、白領學歷貶值與青年 NEET（D07）、藍領技工與護理斷層（D06/D10）、AI 擠壓初級白領（D09/D12）及產業落地與薪資重塑（D06/D07）。',
    relatedM09Topic: 'education',
    relatedM09Label: '對照 M09 學制與職教比較',
    relatedScenarioId: 'ai_shock',
    relatedScenarioLabel: '前往 M05 AI 轉型實驗室',
    nodes: [
      { id: 'credential_expansion', label: '大學擴招與「萬般皆下品」文憑主義', module: 'D09 教育與科技', targetModule: 'D09', angle: 'B07 / X35', x: 130, y: 120, color: '--chart-1', desc: '新加坡 67.5%、日本 66%、香港 58.6%、中國 52% 青年高教率推高「人手一學士」門檻。', economies: ['HKG', 'CHN', 'USA', 'SGP'] },
      { id: 'vocational_track', label: '雙元學徒制與工會／行會認證', module: 'D09 教育與科技', targetModule: 'D09', angle: 'X35 / X36', x: 350, y: 75, color: '--chart-2', desc: '德國 IHK 雙元制與新加坡 ITE 把部分高中生導向高薪技術職涯 vs 印尼職高脫節與南非 TVET 崩壞。', economies: ['DEU', 'SGP', 'IDN', 'ZAF'] },
      { id: 'white_collar_glut', label: '白領起薪停滯、考公內捲與青年 NEET', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H29 / X20', x: 580, y: 120, color: '--chart-3', desc: '一般文商科畢業生起薪跑輸通脹，誘發考公考研／學貸焦慮，南非／印度／巴西青年 NEET 逾 20–33%。', economies: ['CHN', 'USA', 'ZAF', 'IND'] },
      { id: 'blue_collar_shortage', label: '電工、焊工、護理與技術員嚴重斷層', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'H29 / H30', x: 580, y: 275, color: '--chart-4', desc: '美歐晶片廠／綠電熱泵缺安裝技工，港日建造／護理／司機極缺而不得不輸入外勞。', economies: ['USA', 'DEU', 'HKG', 'JPN'] },
      { id: 'ai_entry_squeeze', label: '生成式 AI 擠壓初級白領與外包寫碼', module: 'D12 未來發展', targetModule: 'D12', angle: 'X59 / X48', x: 130, y: 275, color: '--chart-5', desc: '初級會計、翻譯、文案與印度 IT 外包寫碼正被 AI 工具自動化，削弱傳統「白領階梯第一級」。', economies: ['USA', 'IND', 'HKG', 'SGP'] },
      { id: 'wage_industrial_repricing', label: '藍領時薪重估與製造業回流瓶頸', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'D14 / G26', x: 350, y: 235, color: '--chart-6', desc: '缺乏持牌技工拖慢建廠與減碳電網落地，同時推高熟練技工時薪反超初級大學生，重塑社會職業聲望。', economies: ['USA', 'DEU', 'MEX', 'IDN'] }
    ],
    edges: [
      { id: 'sm1', from: 'credential_expansion', to: 'white_collar_glut', type: 'supported_mechanism', label: '學位供給增速遠超白領管理崗位', lag: '中期（4–10 年）', desc: '當大學畢業生從 15% 擴至 55% 以上而產業未能同步創造同等比例高增值白領職位，學位便從「篩選信號」淪為「防禦性入場券」。', reverse: '美國多州與新加坡政府取消公務員學士學位門檻，嘗試改以實作能力測試招聘。', limit: '東亞與中東家長的傳統面子與婚戀市場偏好仍強烈維持文憑溢價信仰。' },
      { id: 'sm2', from: 'vocational_track', to: 'blue_collar_shortage', type: 'supported_mechanism', label: '職教品質與社會保障決定藍領供給', lag: '教育週期（3–8 年）', desc: '德國以行會認證、帶薪學徒與高技工福利把青年 NEET 壓在 7%；反之若職高設備落後（印尼）或藍領勞保薄弱（部分新興市場），青年便逃離工廠。', reverse: '即使德國亦受少子化與年輕人偏好彈性辦公室工作影響，仍出現綠電與幼教技工缺口。', limit: '職教分流若過早鎖死 15 歲學生向上流動通道，容易引發家長抗拒（如中國普職分流爭議）。' },
      { id: 'sm3', from: 'ai_entry_squeeze', to: 'white_collar_glut', type: 'supported_mechanism', label: 'AI 率先自動化常規文書與初級編程', lag: '即時至 5 年', desc: '過去大學生可憑「熟練 Excel、寫簡報與初級代碼」在職場邊做邊學，如今 AI 工具大幅削減這類初級職位編制，令無經驗應屆生更難入行。', reverse: '能善用 AI 提升決策與跨領域整合的高階畢業生，其生產力溢價反而大幅拉開。', limit: '各行業對 AI 的真實裁員替代速度仍受法規合規與企業內部流程惰性調節。' },
      { id: 'sm4', from: 'blue_collar_shortage', to: 'wage_industrial_repricing', type: 'supported_mechanism', label: '技術工人稀缺推高實體基建與建廠成本', lag: '即時至中期', desc: '《晶片法》建廠延期、德國熱泵安裝排期半年與香港建造業高日薪，均顯示「實體世界動手能力」已成為比寫 PPT 更稀缺的瓶頸資源。', reverse: '高時薪與工會學徒制正吸引部分背負學貸的美國青年轉投電工與精密製造。', limit: '體力勞動的高工傷風險與中年體能衰退，仍是青年對藍領職涯猶豫的現實障礙。' },
      { id: 'sm5', from: 'wage_industrial_repricing', to: 'credential_expansion', type: 'association', label: '藍領加薪倒逼教育投資回報重估', lag: '中期（5–15 年）', desc: '當資深電工／冷氣技師／護士收入穩定高於普通文科碩士且免背學貸，家庭對「四年制非頂尖大學」的投資意願開始動搖。', reverse: '在沒有最低工資保障與職業尊嚴的地區（靠低薪外勞壓價），藍領薪資難以自然重估。', limit: '社會階層文化慣性往往落後於市場薪資變化十年以上。' },
      { id: 'sm6', from: 'ai_entry_squeeze', to: 'vocational_track', type: 'hypothesis', label: 'AI 時代「抗自動化」實體技能會否翻身？', lag: '長期（10–20 年）', desc: '假設：未來十年「在螢幕前處理標準化資訊」的白領比「在非結構化物理現場施工、護理長者、維修精密設備」的技工更容易被 AI 替代，促使各國把教育投資從純學術大學重新轉向人機協作技職學院。', reverse: '若人形機器人與具身智能 (Embodied AI) 在物理靈巧度取得突破，藍領護城河亦可能在更遠未來面臨衝擊。', limit: '屬未來勞動經濟學核心假設，取決於具身機器人成本曲線與老齡護理剛性需求。' }
    ]
  },
  {
    id: 'gender_she_economy',
    shortTitle: '23 · 性別勞動參與、育兒罰則與她經濟',
    angleBadge: 'H32 / X24 / X27 / B06',
    title: '跨面向關聯分析 23：托育制度、稅制與長工時如何塑造女性職涯天花板並重塑「她經濟」？',
    subtitle: '串連性別教育與文化規範（D08）、托育／外傭與稅制激勵（D04/D10）、育兒職涯懲罰與 M 型離職（D07）、女性管理層與董事會配額（D06/D07）、「她經濟」獨立消費（D06/D08）及生育率與潛在 GDP（D12）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M07 家庭與生活結構',
    relatedScenarioId: 'aging',
    relatedScenarioLabel: '前往 M05 高齡少子實驗室',
    nodes: [
      { id: 'gender_norms_edu', label: '女性高教普及與職場文化規範', module: 'D08 文化、宗教與媒體', targetModule: 'D08', angle: 'X27 / B07', x: 130, y: 120, color: '--chart-1', desc: '中美歐港女性大學率反超男性、沙地解禁駕車與工作許可推動參與率暴升 vs 印度交通與文化束縛。', economies: ['SAU', 'USA', 'IND', 'CHN'] },
      { id: 'childcare_tax_infra', label: '公共託兒、外傭緩衝與夫妻稅制', module: 'D04 政治與治理', targetModule: 'D04', angle: 'H32 / F23', x: 350, y: 75, color: '--chart-2', desc: '港星外傭、北歐平價公托、中國隔代帶娃 vs 美國高昂私營幼園與德日「夫妻扣稅門檻」誘發兼職。', economies: ['HKG', 'SGP', 'DEU', 'USA'] },
      { id: 'motherhood_penalty', label: '育兒職涯懲罰與「M 型」中斷', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H30 / H32', x: 580, y: 120, color: '--chart-3', desc: '當長工時與無彈性加班遇上「全職母親期待」，女性往往在 30–40 歲晉升黃金期轉入低薪兼職或非正規。', economies: ['JPN', 'DEU', 'MEX', 'CHN'] },
      { id: 'glass_ceiling_quota', label: '女性管理層佔比與董事會配額', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E19 / X24', x: 580, y: 275, color: '--chart-4', desc: '日本管理層僅 14.6%、印度 17.8% vs 歐盟 40% 董事會指令、港交所禁全男班與美巴 39–41%。', economies: ['JPN', 'EUU', 'HKG', 'USA'] },
      { id: 'she_economy_rise', label: '獨立財務決策與「她經濟」消費崛起', module: 'D08 文化、宗教與媒體', targetModule: 'D08', angle: 'D14 / E17', x: 130, y: 275, color: '--chart-5', desc: '擁有獨立薪資與資產的高學歷女性主導單身置業、寵物、健康醫美、理財及印尼清真電商微創業。', economies: ['HKG', 'JPN', 'CHN', 'IDN'] },
      { id: 'gdp_fertility_tradeoff', label: '潛在 GDP 釋放 vs 婚育時間擠壓', module: 'D12 未來發展', targetModule: 'D12', angle: 'B06 / X57', x: 350, y: 235, color: '--chart-6', desc: '釋放印度／沙地／日德女性全職工時可大幅拉動 GDP，但若男性未分擔無酬家務，女性更傾向不婚少子。', economies: ['IND', 'SAU', 'SGP', 'DEU'] }
    ],
    edges: [
      { id: 'ge1', from: 'gender_norms_edu', to: 'motherhood_penalty', type: 'association', label: '教育平權快於家庭無酬分工改變', lag: '世代轉型期', desc: '女性大學入學率與職場抱負早已追平甚至超越男性，但多數社會的家務與育兒責任仍主要由女性承擔，製造「職場＋家庭雙重班次」張力。', reverse: '北歐與新加坡把強制／不可轉讓陪產假延長至數週以上，直接培養父親共同育兒習慣。', limit: '在缺乏安全夜歸交通與基層託兒的地區，僅提升學歷難以自動轉化為高就業率（如印度）。' },
      { id: 'ge2', from: 'childcare_tax_infra', to: 'motherhood_penalty', type: 'supported_mechanism', label: '託兒成本與稅階邊界決定母親留職率', lag: '即時至 3 年', desc: '當託兒費用接近母親淨工資（美國部分城市）或夫妻合併稅階懲罰第二份收入（德國、日本 130 萬日圓之壁），理性家庭往往選擇由母親減工時或離職。', reverse: '香港／新加坡透過引入外籍家庭傭工以低市場成本外包家務，讓高薪女性得以維持全職高管職涯。', limit: '過長帶薪產假若全由私企僱主買單（而非社會保險共擔），反而會加劇企業隱性招聘歧視（中國、印度）。' },
      { id: 'ge3', from: 'motherhood_penalty', to: 'glass_ceiling_quota', type: 'supported_mechanism', label: '職涯中斷直接拉低高管晉升梯隊', lag: '中期（5–15 年）', desc: '企業高管往往要求 30–40 歲階段無間斷出差與超長工時；育兒中斷或轉兼職令大批優秀女性被篩出核心晉升名單。', reverse: '歐盟 40% 董事會指令與港交所禁止「全男班」等監管強制，搭配疫情後遠距彈性工時，正加速打開高管通道。', limit: '董事會配額有時僅惠及少數頂層精英女性，未必能同步改善基層女工的時薪與合約保障。' },
      { id: 'ge4', from: 'glass_ceiling_quota', to: 'she_economy_rise', type: 'supported_mechanism', label: '女性自主收入重塑住宅與消費市場', lag: '中期（3–10 年）', desc: '隨女性管理層與專業人士比例上升，女性從傳統「家庭採購員」轉為獨立資產持有人，推動小戶型住宅、女性保險與個人體驗消費擴張。', reverse: '部分地區女性仍面臨離婚或單身後的養老金累積較男性少（因曾兼職或斷供）的晚年財務風險。', limit: '「她經濟」在行銷上有時被消費主義包裝，掩蓋了底層單親母親與非正規家政女工的經濟壓力。' },
      { id: 'ge5', from: 'gender_norms_edu', to: 'gdp_fertility_tradeoff', type: 'supported_mechanism', label: '女性入場直接擴充勞動力與內需', lag: '短期至中期（1–8 年）', desc: '沙地五年內把女性參與率從 22% 推至 35.5%，為經濟注入龐大本土白領與雙薪家庭消費力；印度與墨西哥則仍握有巨大的性別紅利未釋放。', reverse: '若經濟增長停滯缺乏新職位，女性湧入勞動市場短期內可能表現為失業率統計上升（如南非）。', limit: '非正規女性家務與農村勞動若僅被統計口徑重新登記，並非真正的生產力跳躍。' },
      { id: 'ge6', from: 'motherhood_penalty', to: 'gdp_fertility_tradeoff', type: 'hypothesis', label: '高育兒罰則會否把女性推向「罷生」均衡？', lag: '長期世代均衡（10–25 年）', desc: '假設：當高學歷女性深刻意識到「生育一次即意味著大幅降薪、喪失晉升與獨扛家務」時，社會便會出現理性延遲或放棄生育，令港、星、日、中陷入超低生育率均衡。', reverse: '唯有同時降低企業單方產假成本、提供平價託兒並推動職場去「超長工時化」，才能兼得高女性就業與較穩定的生育率。', limit: '屬家庭經濟學與人口學核心假設，受住屋成本與教育軍備競賽共同放大。' }
    ]
  },
  {
    id: 'urban_mobility_ev',
    shortTitle: '24 · 城市交通模式、私家車依賴與電動化轉型',
    angleBadge: 'B08 / X41 / I35 / X58',
    title: '跨面向關聯分析 24：城市空間規劃與擁車門檻如何決定家庭出行帳單、塞車時間稅與電動化瓶頸？',
    subtitle: '串連土地分區與空間密度（D02/D10）、軌道 TOD 融資與公交網絡（D10/D04）、擁堵定價與養車剛性開支（D10/D06）、通勤時間稅與就業半徑（D07/D10）、電動車滲透與配電網負荷（D02/D06）及交通減碳與製造業洗牌（D06/D12）。',
    relatedM09Topic: 'housing',
    relatedM09Label: '對照 M09 住屋與城市規劃',
    relatedScenarioId: 'energy_shock',
    relatedScenarioLabel: '前往 M05 能源與油價衝擊',
    nodes: [
      { id: 'zoning_density', label: '都市分區密度與「15 分鐘生活圈」', module: 'D02 地理與環境', targetModule: 'D02', angle: 'B05 / B08', x: 130, y: 120, color: '--chart-1', desc: '港星東京混合用途高密度與巴黎單車步行改造 vs 美國郊區單一用途分區（848 輛／千人）及南非種族隔離遠郊遺留。', economies: ['HKG', 'USA', 'EUU', 'ZAF'] },
      { id: 'tod_transit_net', label: '軌道 TOD 融資與公交／兩輪毛細血管', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X41 / F23', x: 350, y: 75, color: '--chart-2', desc: '港鐵「鐵路加物業」自負盈虧、中國高鐵地鐵網與墨城高空纜車 vs 印尼／印度兩億電單車海及南非私人 16 座小巴。', economies: ['HKG', 'CHN', 'IDN', 'MEX'] },
      { id: 'car_curb_wallet', label: '擁車證／燃油稅門檻 vs 養車生存稅', module: 'D04 政治與治理', targetModule: 'D04', angle: 'F23 / D14', x: 580, y: 120, color: '--chart-3', desc: '新加坡十萬新元 COE＋ERP、日本車庫證明、德國 49/58 歐全國月票 vs 美國無車難上班的車貸保費重擔與印尼油價補貼。', economies: ['SGP', 'JPN', 'DEU', 'USA'] },
      { id: 'commute_radius_tax', label: '塞車時間稅、安全通勤與就業半徑', module: 'D07 人口與社會', targetModule: 'D07', angle: 'H30 / X24', x: 580, y: 275, color: '--chart-4', desc: '雅加達／班加羅爾／聖保羅每日 2–3 小時塞車耗損生產力；缺乏安全公交直接壓抑印度女性就業，而沙地解禁女駕則釋放勞動力。', economies: ['IND', 'BRA', 'SAU', 'IDN'] },
      { id: 'ev_charging_grid', label: '電動車滲透、充電屋苑與配電網瓶頸', module: 'D02 地理與環境', targetModule: 'D02', angle: 'I35 / X58', x: 130, y: 275, color: '--chart-5', desc: '香港新車 EV 逾 66%、中國近 48% 考驗舊屋苑變壓器與高速快充 vs 日本押注混能 HEV（EV 僅 3.5%）及南非停電阻礙。', economies: ['HKG', 'CHN', 'JPN', 'ZAF'] },
      { id: 'auto_carbon_shift', label: '空氣污染減緩與全球車企版圖洗牌', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C10 / G26', x: 350, y: 235, color: '--chart-6', desc: '電動化改善高密度都市路邊空氣並帶動電池供應鏈（中、印尼），同時衝擊德日美傳統內燃機就業與燃油稅基。', economies: ['CHN', 'DEU', 'IDN', 'EUU'] }
    ],
    edges: [
      { id: 'um1', from: 'zoning_density', to: 'tod_transit_net', type: 'supported_mechanism', label: '居住密度決定軌道交通能否養活自己', lag: '長期基建周期（10–30 年）', desc: '高容積率混合開發讓地鐵站半徑 500 米匯聚足夠全天候客流與物業租金（如香港、東京、新加坡）；低密度蔓延郊區則令巴士地鐵班次稀疏、長期虧損。', reverse: '新建高鐵地鐵與高空纜車（中國、墨城、利雅德地鐵）亦能反過來引導人口向站點聚集。', limit: '在人口萎縮的日本地方縣市，昔日鐵道網因客流跌破門檻正陸續停駛轉回輕型汽車。' },
      { id: 'um2', from: 'tod_transit_net', to: 'car_curb_wallet', type: 'supported_mechanism', label: '可靠公交讓私家車從「生存剛需」變「可選品」', lag: '結構性民生差異', desc: '當居民無車亦能準時上班就醫（港、星、歐），政府才有政治空間徵收高昂擁車證與燃油稅；反之在無公交替代的郊區（美、法外圍），加燃油稅或擁堵費極易引爆民怨。', reverse: '德國推出平價全國月票 (Deutschlandticket) 直接減輕跨區通勤族帳單，嘗試把車主拉回鐵路。', limit: '若鐵路準點率惡化（如德鐵 DB 維修欠賬）或治安不佳（南非 PRASA），中產仍會逃回私家車。' },
      { id: 'um3', from: 'tod_transit_net', to: 'commute_radius_tax', type: 'supported_mechanism', label: '通勤速度與安全性直接劃定有效勞動市場', lag: '即時至中期', desc: '快速安全的大眾運輸把城市變成「一小時統一就業池」；反之缺乏安全行人道與夜班車會把女性與遠郊貧民鎖死在低薪非正規社區內（印度、南非、巴西）。', reverse: '兩輪電單車與網約騎手（Gojek/Grab）在東南亞與南亞充當了填補公交空白的民間彈性基建。', limit: '兩輪車海混行同時伴隨極高的道路交通事故傷亡與醫療社會成本。' },
      { id: 'um4', from: 'car_curb_wallet', to: 'ev_charging_grid', type: 'supported_mechanism', label: '稅費豁免與油電價差驅動新車電動化', lag: '政策周期（2–6 年）', desc: '香港「一換一」免首次登記稅、中國綠牌免限購與歐洲碳排罰款迅速推高 EV 銷量；一旦德國突然撤銷購車補貼或如沙地般汽油極便宜，EV 滲透便明顯放緩。', reverse: '電池成本持續下跌正令平價電動車在新興市場（巴西、印尼、泰國）逐步擺脫單純補貼依賴。', limit: '高密度大廈城市（香港、東京）無私人車庫，舊樓業主法團與配電變壓器升級成為比車價更硬的瓶頸。' },
      { id: 'um5', from: 'ev_charging_grid', to: 'auto_carbon_shift', type: 'supported_mechanism', label: '車隊電動化重塑路邊空氣、電網與車企競爭', lag: '中長期（5–15 年）', desc: '電動巴士、電動三輪車（印度）與私家車消除都市街道尾氣並壓低石油進口依賴，同時把汽車核心附加值從引擎變速箱轉向電池與智能座艙，衝擊德日傳統汽車供應鏈。', reverse: '若發電端仍高度依賴燃煤或限電（南非、印尼、印度部分邦），純電車的實際全週期減碳幅度會受電網碳強度制約。', limit: '燃油車退場亦會侵蝕政府龐大的燃油稅收入，迫使各國研議改按行駛里程收稅。' },
      { id: 'um6', from: 'ev_charging_grid', to: 'zoning_density', type: 'hypothesis', label: '自動駕駛與電動車會否反而誘發新一輪郊區蔓延？', lag: '長期（10–25 年）', desc: '假設：若只把燃油私家車換成「更安靜、每公里電費極低且具備自動駕駛輔助的電動私家車」而不限制車道空間，零邊際出行成本反而可能鼓勵居民搬往更遠郊區並加劇城市塞車（「電動車塞車仍是塞車」）。', reverse: '唯有將「電動化」與「公共交通優先／共享微出行／15 分鐘緊湊社區」同步推進，才能真正釋放城市公共空間。', limit: '屬城市交通經濟學長期假設（傑文斯悖論在出行領域的延伸），取決於道路定價與土地規劃法規。' }
    ]
  },
  {
    id: 'savings_consumption_imbalance',
    shortTitle: '25 · 居民消費、預防性儲蓄與全球貿易失衡',
    angleBadge: 'C11 / D14 / G27 / X22',
    title: '跨面向關聯分析 25：為何部分經濟體「拼命存錢」而另一端「超前消費」？儲蓄失衡如何引爆關稅摩擦？',
    subtitle: '串連社保與預防性儲蓄動機（D07）、國民總儲蓄與企業留存（D06）、消費信貸與高息約束（D06）、樓市股市財富效應（D06/D10）、內需不足與跨境消費外流（D06/D10）及全球經常帳失衡與貿易保護（D11）。',
    relatedM09Topic: 'healthcare',
    relatedM09Label: '對照 M09 醫療與養老安全網',
    relatedScenarioId: 'rate_hike',
    relatedScenarioLabel: '前往 M05 息口與內需衝擊',
    nodes: [
      { id: 'precautionary_net', label: '社保覆蓋、買樓首期與預防性儲蓄', module: 'D07 人口與社會', targetModule: 'D07', angle: 'X22 / X39', x: 130, y: 120, color: '--chart-1', desc: '城鄉醫保養老落差（中、印、印尼）、香港無全民退保與新加坡強制 CPF，共同塑造高儲蓄動機。', economies: ['CHN', 'SGP', 'IND', 'HKG'] },
      { id: 'national_savings_pool', label: '國民總儲蓄率與企業未分配利潤', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C11 / E18', x: 350, y: 75, color: '--chart-2', desc: '新加坡 46%、中國 44%、沙地 40%、德國／日本近三成 vs 美國 17%、巴西 16%、南非僅 14%。', economies: ['SGP', 'CHN', 'DEU', 'USA'] },
      { id: 'credit_consumption', label: '信用卡、分期文化與消費傾向', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'E20 / D14', x: 580, y: 120, color: '--chart-3', desc: '美國 BNPL／信用卡支撐 68% 消費佔比、巴西免息分期與墨西哥僑匯 vs 德國厭惡負債文化。', economies: ['USA', 'BRA', 'MEX', 'DEU'] },
      { id: 'wealth_effect_shift', label: '樓價股市財富效應與消費降級', module: 'D10 生活與城市', targetModule: 'D10', angle: 'X37 / D14', x: 580, y: 275, color: '--chart-4', desc: '美股 401k 創高托舉中產消費 vs 中港樓價回調引發「性價比消費」與港人北上／赴日消費外流。', economies: ['USA', 'HKG', 'CHN', 'JPN'] },
      { id: 'domestic_demand_drag', label: '內需不足、通縮預期與投資率受限', module: 'D06 經濟與金融', targetModule: 'D06', angle: 'C11 / C12', x: 130, y: 275, color: '--chart-5', desc: '高儲蓄國易出現「內需偏弱、產能過剩、物價低迷」（中、日、德）；低儲蓄國則因儲蓄不足而被高息鎖死投資（巴、南非）。', economies: ['CHN', 'JPN', 'ZAF', 'BRA'] },
      { id: 'global_ca_tariffs', label: '全球經常帳順逆差與關稅貿易戰', module: 'D11 國際關係與安全', targetModule: 'D11', angle: 'G27 / J38', x: 350, y: 235, color: '--chart-6', desc: '依 S − I = CA 恆等式，儲蓄過剩國輸出商品與資本給美國，長期結構性貿易失衡終轉化為關稅壁壘與匯率博弈。', economies: ['USA', 'CHN', 'DEU', 'EUU'] }
    ],
    edges: [
      { id: 'sc1', from: 'precautionary_net', to: 'national_savings_pool', type: 'supported_mechanism', label: '安全網缺口或強制供款推高儲蓄底座', lag: '世代與制度結構', desc: '當居民擔心看病、養老或失業無底線保障（中、印、印尼），或政府以強制公積金鎖定工資（新加坡 CPF），家庭自然壓抑當期消費以積累防禦資產。', reverse: '歐盟透過完善公共醫保與高教把部分家庭開支轉由「政府集體消費」承擔，但歐盟家庭疫後仍保有偏高現金儲蓄。', limit: '儲蓄率亦受文化記憶深刻影響（如德國厭惡債務、巴西因歷史惡性通脹而寧願即時花掉）。' },
      { id: 'sc2', from: 'credit_consumption', to: 'wealth_effect_shift', type: 'supported_mechanism', label: '信用槓桿與資產價格互相放大消費波動', lag: '即時至中期', desc: '在房市股市上升期，美國與中產家庭透過淨值增加與低息信用擴大旅遊與耐用品開支；一旦加息或樓價下跌，負財富效應與還債壓力迅速觸發消費降級。', reverse: '固定利率 30 年房貸（美國）讓既有業主免受加息衝擊，反而保護了這批家庭的消費現金流。', limit: '低收入家庭多無股票與自置房產，資產價格上漲往往拉大 K 型消費分化而非普惠底層。' },
      { id: 'sc3', from: 'national_savings_pool', to: 'domestic_demand_drag', type: 'supported_mechanism', label: '儲蓄過高與過低各自製造結構困境', lag: '中長期（3–15 年）', desc: '高儲蓄國（中、德、日）在基建飽和後容易面對國內消費不足與通縮壓力；相反低儲蓄國（南非 14%、巴西 16%）缺乏本土資本形成，被迫靠雙位數高息吸引外資。', reverse: '印度成功把逾三成儲蓄率與六成居民消費結合，透過手機定投基金與基建投資維持較均衡的內需驅動。', limit: '單純靠「發消費券」或「以舊換新」能短期拉動耐用品，但若未改善長期收入預期與社保，效果容易提前透支。' },
      { id: 'sc4', from: 'wealth_effect_shift', to: 'domestic_demand_drag', type: 'association', label: '匯率與性價比落差引發跨境消費外流', lag: '即時顯現', desc: '當本地租金與人工推高餐飲服務定價，強匯率地區居民（如強港元下的港人北上深圳與外遊日本）會用腳投票把消費力轉移至境外，令本地零售業雪上加霜。', reverse: '沙地透過解禁本地娛樂與大型盛事，成功把過往外流歐美杜拜的百億美元消費力拉回國內。', limit: '跨境消費外流對本地商戶是打擊，對普通居民而言卻等同獲得實質生活成本減壓。' },
      { id: 'sc5', from: 'national_savings_pool', to: 'global_ca_tariffs', type: 'supported_mechanism', label: 'S − I = CA：儲蓄過剩必然外溢為貿易順差', lag: '宏觀會計恆等', desc: '當中國、德國、日本與新加坡生產的總價值遠高於本國消費與投資總和，多餘儲蓄必然透過商品順差與購買美債／海外股權輸出至儲蓄不足的美國。', reverse: '美國憑全球儲備貨幣地位長期以低成本吸收全球過剩儲蓄，享受了數十年廉價進口商品與金融繁榮。', limit: '單靠雙邊關稅無法消滅美國整體貿易逆差——只要美國總儲蓄（含聯邦財政赤字）不升，逆差只會轉移至墨西哥、越南等第三方。' },
      { id: 'sc6', from: 'global_ca_tariffs', to: 'precautionary_net', type: 'hypothesis', label: '全球貿易保護會否倒逼順差國轉向「福利型內需」？', lag: '長期（10–20 年）', desc: '假設：當歐美築起高關稅壁壘限制過剩產能出口，高儲蓄順差國（如中國、德國）將被迫進行深度財政再分配——大幅提高農村養老金、縮小醫保缺口並減輕工薪稅負，以真正釋放居民預防性儲蓄。', reverse: '若經濟轉型陣痛期引發失業擔憂，家庭反而可能因為不確定性上升而進一步提高儲蓄率（儲蓄悖論）。', limit: '屬宏觀經濟再平衡核心長期假設，取決於各國財政體制改革的政治決心。' }
    ]
  }
];
const CAUSAL_GRAPH = CAUSAL_GRAPHS[0];
/* ============================================================================
   M04 THEMATIC STORIES DATA LAYER (agent.md §5 M04, §7 Story, §13 Phase 2–3)
   Each story includes: core question, stakeholder roles (V05), step-by-step
   transmission path, explicit visual nature label (data vs schematic),
   linked economies & concepts, traceable citations, limitations & reflections.
   ============================================================================ */

const STORIES = [
  {
    id: 'smartphone_gvc',
    shortTitle: '01 · 智能手機全球供應鏈與增加值',
    categoryBadge: '全球供應鏈與增加值（G25–G26 / C09–C10）',
    title: '一部智能手機的全球價值旅程：為何「出口總額」不等於「本地賺到的收入」？',
    question: '當海關紀錄顯示一部整機離岸價數百美元的智能手機由亞洲工廠出貨至歐美或經香港轉口時，價值究竟在哪些地方創造？為甚麼 GDP 支出法公式一定要「減去進口」？',
    summary: '現代跨國生產早已不是「一國製造、一國購買」。一部旗艦智能手機串連了美國的晶片架構與軟件生態、日本與德國的精密光學及感測元件、新加坡的晶圓封測與區域調度、中國內地與印度的龐大組裝製造集群，以及香港的自由港空運轉口與門市零售。單看傳統海關「出口總額」會把進口零件重複計算，唯有切換至 OECD「貿易增加值（TiVA）」視角，才能看清各地真正留存的工資、研發回報與服務收入。',
    visualType: 'tiva_toggle',
    visualNatureBadge: '關係與概念分解示意（illustrative_case · 依據 WIPO 2017 第 4 章及 OECD TiVA 方法架構繪製，非單一商業型號機密帳目）',
    linkedEconomies: [
      { id: 'USA', module: 'D06', role: '晶片架構、OS 生態與品牌無形資本' },
      { id: 'JPN', module: 'D06', role: 'CMOS 影像感測器與精密電子材料' },
      { id: 'DEU', module: 'D06', role: '精密光學技術、MEMS 感測與測試設備' },
      { id: 'SGP', module: 'D06', role: '半導體封測製造與亞太供應鏈總部' },
      { id: 'CHN', module: 'D06', role: '超大規模總裝集群與中游零件升級' },
      { id: 'IND', module: 'D06', role: '新興終端組裝分散節點（PLI 激勵）' },
      { id: 'HKG', module: 'D06', role: '自由港空運轉口樞紐與終端零售服務' }
    ],
    linkedConcepts: ['gross_vs_value_added', 'gdp_imports', 'gdp_vs_gni'],
    linkedM09Topic: 'education',
    roles: [
      {
        id: 'brand_rd',
        name: '無晶圓廠研發與品牌商',
        benefit: '掌握系統晶片指令集、作業系統生態、工業設計專利與全球定價權，無須自建龐大組裝廠即可擷取最高比例的無形資本回報。',
        cost: '須持續投入巨額前期研發（R&D），並承擔跨國知識產權保護、地緣關稅限制與單一供應鏈斷鏈風險。',
        dilemma: '把組裝分散至多個國家可分散關稅風險，但短期內難以複製成熟製造集群的良率、模具配套速度與工程師密度。'
      },
      {
        id: 'assembly_worker',
        name: '組裝廠企業與技術工人',
        benefit: '創造數十萬計製造業與工程技術職位，並帶動本地電池、機殼、螢幕與包裝等中游配套供應商共同升級（提高國內增加值 DVA）。',
        cost: '純終端代工組裝環節毛利率薄、資本設備折舊快，且訂單高度受全球消費電子景氣周期與外圍需求放緩牽動。',
        dilemma: '工資與環保標準提升後，低附加值工序面臨外移壓力，必須靠職業教育與研發投入向高附加值零組件攀升。'
      },
      {
        id: 'hub_retail',
        name: '香港轉口物流與門市零售商',
        benefit: '憑藉免關稅自由港、高頻率國際空運網絡與貿易融資服務賺取物流、保險及本地門市零售毛利（全數計入本地服務業 GDP）。',
        cost: '承受高昂倉庫與商舖租金及外圍高息周期下的存貨融資成本；若產地改為直航或地緣貿易限制收緊，轉口貨量易受衝擊。',
        dilemma: '海關轉口貨值雖高達數千億港元，但真正留存本地的是「貿易及物流服務增加值」，必須不斷提升高價值冷鏈與供應鏈管理能力。'
      },
      {
        id: 'stat_economist',
        name: '海關與國民帳統計研究者',
        benefit: '透過結合海關貨物統計與跨國投入產出表（OECD ICIO / TiVA），能還原真實的跨國生產依賴與各地實際收入創造。',
        cost: '跨國企業內部轉撥定價、知識產權授權費跨境歸屬（GDP vs GNI 差異）令精確追蹤無形資產增加值極具方法挑戰。',
        dilemma: '公眾與政策辯論常直接引用雙邊海關貿易順差／逆差作政治判斷，容易忽略出口背後的龐大外國零件投入（FVA）。'
      }
    ],
    steps: [
      {
        title: '無形資本起點：研發、晶片架構與品牌設計',
        locationTag: '美國（USA）及跨國研發網絡',
        claimType: 'source_interpretation',
        narrative: '一部手機在進入任何工廠前，最核心的價值往往已在實驗室與設計室誕生：包括核心處理器架構設計、作業系統與應用商店生態、通訊專利授權及全球品牌行銷。世界知識產權組織（WIPO）專題研究指出，在高端智能手機全球價值鏈中，**專利、軟件、設計與品牌等「無形資本（Intangible Capital）」擷取的價值份額遠高於單純的物理組裝工序**。',
        evidenceTitle: '研究證據與方法說明',
        evidenceText: 'WIPO《World Intellectual Property Report 2017》第 4 章以智能手機為核心案例，證實無形資產回報在跨國電子價值鏈中佔主導地位；這部分收入在國民帳中反映為研發服務、知識產權使用費與企業營業盈餘。',
        sourceCode: 'S23 / S9',
        economyJump: { id: 'USA', module: 'D06', label: '查看美國 D06 經濟與金融檔案' },
        conceptJump: { id: 'gdp_vs_gni', label: '概念：GDP 與跨國企業收益 GNI' }
      },
      {
        title: '精密中間品跨境：光學、感測器與高階晶圓製造',
        locationTag: '日本（JPN）・德國（DEU）・新加坡（SGP）',
        claimType: 'documented_fact',
        narrative: '手機內部數百個高精密度零件來自不同工業強國的隱形冠軍：例如**日本**供應高階 CMOS 影像感測器、微型電容與光阻材料；**德國**提供精密光學鏡頭技術、微機電（MEMS）動作感測器與自動化測試設備；**新加坡**及東亞晶圓重鎮負責部分高階半導體晶片製造、封裝測試與亞太零件調度。這些零件作為「中間投入品」出口至總裝地。',
        evidenceTitle: '統計口徑關鍵（前向價值鏈參與）',
        evidenceText: '在傳統雙邊海關統計中，日本或德國把感測器賣給亞洲組裝廠，並不會出現在「日／德對美國手機出口」帳上；但在 OECD TiVA 統計中，這些零件價值會被追蹤並還原為日本、德國與新加坡在最終消費品中的「外國增加值貢獻」。',
        sourceCode: 'S9 / S8',
        economyJump: { id: 'JPN', module: 'D06', label: '查看日本 D06 製造業與經濟檔案' },
        conceptJump: { id: 'gross_vs_value_added', label: '概念：出口總額 vs 本地增加值' }
      },
      {
        title: '總裝集群與中游升級：外國增加值（FVA）與國內增加值（DVA）',
        locationTag: '中國內地（CHN）・印度（IND）',
        claimType: 'supported_mechanism',
        narrative: '當數百種跨國零件匯集至**中國內地**（如珠三角、鄭州等地）或近年快速擴張的**印度**（如泰米爾納德邦）大型工廠進行精密總裝並整機出口時，**海關按整機離岸全額記錄為組裝國的「貨物出口總額」**。然而，組裝國真正賺取的 GDP 僅限於扣除進口晶片零件後的**「國內增加值（DVA）」**。值得注意的是，中國內地過去二十年透過培育本地螢幕、電池、聲學與精密結構件供應商，顯著提升了電子出口中的本地增加值比重；而新興組裝地初期往往仍高度依賴進口成套零件。',
        evidenceTitle: '避免誤讀貿易順差（agent.md §2 G26）',
        evidenceText: 'OECD TiVA 以 EXGR_DVA（出口中的國內增加值）與 EXGR_FVA（出口中的外國增加值）區分兩者：不可直接由海關出口總金額推論組裝地賺取了整部手機的全部收入，亦不可忽略製造集群在中游配套升級後的實質技術累積。',
        sourceCode: 'S9',
        economyJump: { id: 'CHN', module: 'D06', label: '查看中國 D06 製造與結構轉型' },
        conceptJump: { id: 'gross_vs_value_added', label: '概念：深入理解 TiVA 增加值' }
      },
      {
        title: '自由港空運轉口：為何香港外貿總額可逾 GDP 數倍？',
        locationTag: '香港（HKG）・新加坡（SGP）',
        claimType: 'documented_fact',
        narrative: '大批高單價電子產品及零件在珠三角與全球市場往返時，常經由**香港國際機場與貨櫃碼頭**進行清關、分揀、空運拼箱、貿易融資與保險安排，再轉口運往全球（**轉口貿易 Re-exports**）。在海關統計上，香港同時錄得龐大貨物進口與轉口出口；但計入香港本地 GDP 的並非那批手機的製造貨價，而是香港物流、空運、銀行信用狀與商貿專業人員所創造的**「貿易及物流服務增加值」**。',
        evidenceTitle: '統計邊界提示（agent.md §6.2）',
        evidenceText: '分析香港與新加坡這類轉口樞紐時，必須嚴格分開「貨物轉口總值」與「本地服務輸出／貿易毛利增加值」，這正是為何兩地貿易總額常超過本地 GDP 的兩至三倍。',
        sourceCode: 'S8 / S1',
        economyJump: { id: 'HKG', module: 'D06', label: '查看香港 D06 服務業與貿易檔案' }
      },
      {
        title: '門市刷卡成交：解開 GDP 公式「減去進口（− M）」的迷思',
        locationTag: '香港／美國終端零售門市（BEA [S11] 國民帳原理）',
        claimType: 'institutional_rule',
        narrative: '最後，一位香港市民走進商場門市，刷卡 8,000 港元買下這部進口手機（假設進口到岸批發價為 6,800 元，本地代理物流、商場租金與門市服務毛利為 1,200 元）。在香港 GDP 支出法 `GDP = C + I + G + (X − M)` 中：**私人消費（C）增加 8,000 元，同時貨物進口（M）扣減 6,800 元，兩者相抵後香港本地 GDP 淨增加 1,200 元**——剛好等於本地零售與物流服務創造的價值！',
        evidenceTitle: '核心國民帳規則（agent.md §2 C10 / BEA [S11]）',
        evidenceText: '美國經濟分析局（BEA）明確指出：支出法扣減進口（− M）純粹是會計上的「剔除外國生產抵銷項」，因為家庭消費（C）與企業設備投資（I）已包含了購買進口貨的金額；絕不可把公式中的減號誤寫成「進口本身令本地經濟變差」！',
        sourceCode: 'S11',
        economyJump: { id: 'HKG', module: 'D01', label: '返回香港 D01 基本概況' },
        conceptJump: { id: 'gdp_imports', label: '概念：為何 GDP 公式要減去進口？' }
      }
    ],
    citations: [
      { org: 'WIPO 世界知識產權組織', doc: 'World Intellectual Property Report 2017: Intangible Capital in Global Value Chains (Chapter 4: Smartphones)', year: '2017 專題報告', url: 'https://www.wipo.int/publications/en/details.jsp?id=4225' },
      { org: 'OECD 經濟合作暨發展組織', doc: 'Trade in Value Added (TiVA) Principal Indicators — Domestic (EXGR_DVA) & Foreign Value Added in Gross Exports', year: '2023 / 2025 版', url: 'https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html' },
      { org: '美國經濟分析局 (BEA)', doc: 'The Expenditures Approach to Measuring GDP (How Imports Are Accounted For in GDP)', year: '2025 方法說明', url: 'https://www.bea.gov/news/blog/2025-06-03/expenditures-approach-measuring-gdp' }
    ],
    limitations: '不同品牌、不同世代手機的零件產地與利潤分配差異甚大，且跨國企業常透過低稅管轄區進行知識產權授權與轉撥定價，因此任何單一手機拆解研究均不能直接套用為整個電子產業的固定常數；正式宏觀比較應以 OECD TiVA 行業級投入產出數據為準。',
    reflections: [
      '如果某消費大國對最終組裝地加徵高額雙邊關稅，這項關稅成本會如何沿供應鏈影響上游日／德零件商、組裝廠工人與本國消費者？',
      '一個經濟體若想由「終端組裝」邁向更高本地增加值，在教育制度（M09）與科研基礎設施上需要哪些長期配合？'
    ]
  },

  {
    id: 'aging_care_systems',
    shortTitle: '02 · 人口老化與四地長期照顧制度',
    categoryBadge: '跨國社會制度與家庭責任（X37–X38 / B06 / H32）',
    title: '當父母步入八十歲：四種社會制度如何分擔「長期照顧」的帳單與時間？',
    question: '當高齡長者因中風或認知障礙失去部分自理能力，急性醫院治療結束之後，日本、德國、新加坡與香港如何透過不同制度組合分攤照護費用與日常人力？誰在承擔看不見的「無酬照顧成本」？',
    summary: '比較高齡化社會不能只看「醫院看病貴不貴（急性醫療 X37）」，真正改變無數家庭人生軌跡的往往是長達數年乃至十餘年的「長期照顧（Long-Term Care, X38）」。本故事串連人口結構（D07）、醫療福利制度（D10 / M09）、公共財政（D04）與勞動參與（D06），對照「獨立長照社會保險（日本、德國）」、「強制重度失能險＋家庭外傭協作（新加坡）」與「稅收資助輪候＋社區照顧服務券＋外傭／家屬（香港）」四種真實制度選擇。',
    visualType: 'care_matrix',
    visualNatureBadge: '跨國法定制度架構與家庭責任分攤對照示意（依據四地現行法規與官方服務指南整理，不作優劣總分排名）',
    linkedEconomies: [
      { id: 'JPN', module: 'D10', role: '2000 年《介護保險法》實物居家與日間照護體系' },
      { id: 'DEU', module: 'D10', role: '1995 年《社會法典第十一編》長照社保（服務／現金津貼雙選）' },
      { id: 'SGP', module: 'D10', role: '2020 年 CareShield Life 強制失能險＋外傭稅減免與社區津貼' },
      { id: 'HKG', module: 'D10', role: '稅收資助院舍輪候＋2023 恆常化長者社區照顧服務券（CCSV）' }
    ],
    linkedConcepts: ['statutory_vs_effective_coverage', 'jurisdiction_granularity'],
    linkedM09Topic: 'healthcare',
    linkedGraphNode: 'aging',
    roles: [
      {
        id: 'working_carer',
        name: '在職夾心照顧者（成年子女）',
        benefit: '若有可預期、步程可達的日間照顧中心與上門沐浴復康服務，能保留全職工作與自身退休儲蓄累積。',
        cost: '當資助宿位輪候漫長或私營院舍高昂時，往往需耗盡積蓄，或由家庭成員（統計上以中年女性比例最高）減工時甚至辭職照顧。',
        dilemma: '「親自照顧才算孝順」的傳統文化期望與高昂都市生活成本正面碰撞，在職照顧者身心俱疲卻常不在正式經濟統計之內。'
      },
      {
        id: 'frail_senior',
        name: '需要日常照護的長者',
        benefit: '居家無障礙改裝、社區日間中心與樂齡輔助科技有助留在熟悉社區「居家安老」，維持尊嚴與社交連繫。',
        cost: '若社區支援不足而被迫過早入住質素參差的院舍，或長期滯留急性醫院病床，身心健康與生活滿意度均受打擊。',
        dilemma: '希望不成為子女財務與時間負擔，但在認知障礙或重度失能階段需要全天候安全看顧。'
      },
      {
        id: 'care_worker',
        name: '前線護理員與外籍家務工',
        benefit: '高齡化帶來龐大且穩定的照護服務就業需求，部分地區逐步提升專業認證與薪酬補貼。',
        cost: '院舍與上門護理工作體力與情緒負荷極重、工時長而薪酬普遍低於其他技術行業；住家外籍家務工則面對休息空間與專業醫護訓練不足的壓力。',
        dilemma: '本土年輕勞動力入行意願偏低，各高齡經濟體均面對嚴峻的專業護理人手荒。'
      },
      {
        id: 'fiscal_planner',
        name: '公共財政與社保規劃者',
        benefit: '建立社區居家安老與預防復康體系，遠比讓長者反覆因跌倒或併發症入住昂貴急性公立醫院更具成本效益。',
        cost: '65 歲以上（尤其 80 歲以上超高齡）人口急增，令長照社保費率或一般稅收安老開支呈剛性上升。',
        dilemma: '提高現役年輕人社保供款／稅率會加重工作世代負擔；提高長者自付門檻則可能令基層失能長者跌出安全網。'
      }
    ],
    steps: [
      {
        title: '出院那一刻的考題：急性醫療（X37）與長期照顧（X38）的邊界',
        locationTag: '跨國共同起點（醫院出院規劃）',
        claimType: 'documented_fact',
        narrative: '79 歲的陳伯因中風送入公立急性醫院，在醫療保障（M09 醫療制度）支援下度過生命危險。但兩星期後病情穩定，右半身活動受限、需要他人協助沐浴、如廁與服藥——**急性醫院不能長期充當安老院**（否則會擠佔急症病床，即日本曾稱的「社會性住院」）。此刻起，問題由「醫生怎樣治病」轉變為長達數年的**「每天 24 小時誰來照顧、費用由誰分擔」**。',
        evidenceTitle: '概念區分（agent.md §2 T X37–X38）',
        evidenceText: '跨國制度比較必須把「急性醫療保險」與「失能長期照顧保障」分開檢視：全民醫保覆蓋手術與藥物，並不自動等同覆蓋出院後的長期居家看顧或安老院宿位。',
        sourceCode: 'S20 / S21',
        economyJump: { id: 'HKG', module: 'D10', label: '查看香港 D10 醫療與生活檔案' },
        conceptJump: { id: 'statutory_vs_effective_coverage', label: '概念：法定覆蓋 vs 實際可及性' }
      },
      {
        title: '獨立長照社會保險路徑：日本「實物服務」與德國「服務／現金雙選」',
        locationTag: '日本（JPN）・德國（DEU）',
        claimType: 'institutional_rule',
        narrative: '為避免單靠稅收或壓垮家庭，**德國（1995 年《社會法典第十一編》SGB XI）**與**日本（2000 年《介護保險法》）**先後在醫療保險之外創立獨立的**強制長期照顧社會保險**。在日本，40 歲以上居民強制供款，長者經市町村統一評估為「要支援 1–2」或「要介護 1–5」等級後，由介護支援專門員制定計劃，按 **10%–30% 共付率使用上門護理、日間中心或無障礙輔具租賃（只給服務、不發家屬現金，旨在真正把家庭女性從照護勞動解放出來）**；德國則允許失能者選擇由專業機構上門服務，或領取金額較低的**「家庭照護現金津貼（Pflegegeld）」**交由親屬照顧。',
        evidenceTitle: '制度設計分水嶺（實物給付 vs 現金津貼）',
        evidenceText: '德國現金津貼尊重家庭自主並減輕保險基金支出，但研究亦指出現金津貼較易令低收入家庭女性留在家中承擔照護；日本純實物服務促進了龐大社區日照產業，但近年正面對介護人手極度短缺與保費上調壓力。',
        sourceCode: 'S20 / S21',
        economyJump: { id: 'JPN', module: 'D07', label: '查看日本 D07 超高齡人口結構' }
      },
      {
        title: '強制失能現金險＋家庭與外傭配套：新加坡的多層組合',
        locationTag: '新加坡（SGP）',
        claimType: 'institutional_rule',
        narrative: '**新加坡**未採用歐日現收現付長照薪資稅，而是在 2020 年推出強制終身重度失能保險 **CareShield Life**（1980 年或以後出生之公民及 PR 年滿 30 歲自動納保，保費可由個人 MediSave 支付）：當受保人無法獨立完成 6 項日常起居活動（ADLs）中的至少 3 項時，可按月領取**現金賠付**自由支付居家看護、日間中心或幫傭開支；政府同時透過護聯中心（AIC）提供經入息審核的居家照護津貼（Home Caregiving Grant）、組屋樂齡無障礙改裝（EASE）及**外籍家庭傭工稅減免（FDW Levy Concession）**。',
        evidenceTitle: '資格與預先儲蓄特徵',
        evidenceText: 'CareShield Life 採年輕世代預先累積儲備（Pre-funded）精算邏輯，避免未來少子化世代獨力支撐龐大退休群體；但重度失能理賠門檻（3 項 ADLs）較嚴格，輕中度失能仍高度仰賴家庭儲蓄與針對性財政津貼。',
        sourceCode: 'S20 / S21',
        economyJump: { id: 'SGP', module: 'D10', label: '查看新加坡 D10 生活與保障檔案' }
      },
      {
        title: '稅收安全網、社區照顧服務券與外傭支柱：香港的現實權衡',
        locationTag: '香港（HKG）',
        claimType: 'institutional_rule',
        narrative: '**香港**不設強制長照保險供款，公營安老支援完全由政府**一般稅收**資助。長者經社會福利署「安老服務統一評估機制」評定為身體機能中度或嚴重缺損後，可輪候資助安老宿位或社區照顧服務；惟資助護理安老宿位輪候期往往以年計。為推動「居家安老為本、院舍照顧為後援」，政府於 **2023 年 9 月將「長者社區照顧服務券計劃（CCSV）」恆常化**（採「錢跟人走」及按家庭負擔能力 5%–40% 共同付款原則，讓長者自選認可日間中心、上門復康及租借樂齡科技產品，名額於 2026/27 年度擴至 16,000 張）。在雙職中產家庭中，聘用住家**外籍家庭傭工**則成為實際承托居家長者看顧的重要民間支柱。',
        evidenceTitle: '官方政策依據（香港社會福利署）',
        evidenceText: '香港社署於 2023 年 9 月 1 日將長者社區照顧服務券（CCSV）恆常化並擴展至輔助科技產品租借；同時政府發放長者生活津貼與高齡津貼，但未符公屋或高額資助門檻、又請不起私院與專職看護的「夾心家庭」照顧壓力依然突出。',
        sourceCode: 'S21',
        economyJump: { id: 'HKG', module: 'D07', label: '查看香港 D07 人口老化與社會檔案' }
      },
      {
        title: '看不見的宏觀傳導：無酬家庭照顧如何影響勞動市場與性別差距？',
        locationTag: '跨面向傳導（D07 家庭 → D06 勞動市場 → D04 公共財政）',
        claimType: 'supported_mechanism',
        narrative: '把四地放回宏觀經濟視角：當正式社區照護昂貴或輪候過久時，照護成本並不會憑空消失，而是轉化為家屬的**「無酬照顧勞動（Unpaid Care Work）」**。由於無酬家務與照顧不經過市場交易，**完全不會計入 GDP**；相反，當一位 50 歲在職女兒因照顧失能父母而被迫辭職時，勞動參與率（D15）、薪俸稅基（F22）與她個人的強積金／退休金累積同步受損。這正是為何長照制度不只是福利開支，更是維持高齡社會勞動力與跨代韌性的經濟基礎設施！',
        evidenceTitle: '跨模組關聯驗證（連通 M07 關聯圖）',
        evidenceText: '國際勞工組織（ILO）與 OECD 多項研究證實，可負擔的正式社區長照服務與50–64歲女性勞動參與率呈顯著正向機制關聯；評估安老政策時必須同時衡量公共財政支出與釋放家庭勞動力的社會效益。',
        sourceCode: 'S5 / S21',
        economyJump: { id: 'DEU', module: 'D07', label: '查看德國 D07 人口與社會檔案' }
      }
    ],
    citations: [
      { org: '香港特別行政區社會福利署 (SWD)', doc: '長者社區照顧服務券計劃（CCSV，2023年9月1日恆常化及擴展安排）與安老服務統一評估機制', year: '2023 恆常化 / 2026 更新', url: 'https://www.swd.gov.hk/en/pubsvc/elderly/cat_commcare/psccsv/' },
      { org: '日本厚生勞動省 (MHLW) / 德國聯邦衛生部 (BMG)', doc: '日本《介護保險法》（Long-Term Care Insurance）及德國《社會法典第十一編》（SGB XI Pflegeversicherung）官方制度概覽', year: '2000 / 1995 立法現行', url: 'https://www.mhlw.go.jp/english/policy/care-welfare/care-welfare-elderly/index.html' },
      { org: '新加坡衛生部 (MOH) / 護聯中心 (AIC)', doc: 'CareShield Life Long-Term Care Insurance & Home Caregiving Support Framework', year: '2020 生效現行', url: 'https://www.careshieldlife.gov.sg/' }
    ],
    limitations: '四地家庭同住比例、住宅面積（香港居住空間狹小限制大型居家輔具擺放，新加坡與香港有住家外傭簽證制度而日本與德國無同類低門檻住家外傭安排）及文化觀念差異極大，不能單憑有否獨立長照保險稅斷定長者實際生活幸福感。',
    reflections: [
      '「發放現金津貼讓家人自行照顧或請外傭」與「直接提供專業日間中心及上門復康服務」，兩者對長者復康品質及女性就業各有甚麼利弊？',
      '在香港這類簡單低稅制經濟體，若不開徵獨立長照社保稅，共同付款式的「社區照顧服務券（錢跟人走）」需要具備哪些供應條件才能真正縮短輪候痛點？'
    ]
  },

  {
    id: 'daily_lunch_plate',
    shortTitle: '03 · 茶餐廳一餐飯的全球與本地帳單',
    categoryBadge: '日常食物、匯率與生活成本（E17 / D14 / I36 / H30）',
    title: '香港茶餐廳一碟牛腩飯的全球帳單：氣候、聯繫匯率與舖租如何決定你的午餐價？',
    question: '在一個超過九成食物依賴進口的城市，街角一碟午餐的定價包含了哪些跨國供應鏈與本地制度因素？為甚麼國際食材批發價回落或通脹率下降時，茶餐廳餐牌卻幾乎從不減價？',
    summary: '每天午飯時間的一碟柱侯牛腩飯加凍檸茶，其實是一場濃縮的全球宏觀經濟課：食材橫跨中國內地鮮活供港物流、巴西冷凍肉類航運與東南亞稻米產區；結算經過港元與美元掛鈎的聯繫匯率制；而最終端上餐桌的標價，卻有大半由無法跨國進口的「本地非貿易服務成本」（商舖租金、廚房樓面人工與能源牌照）決定。透過這碟飯，你可以一次過打通貿易依賴、輸入性通脹、匯率傳導與購買力平價（PPP）四大核心概念。',
    visualType: 'food_transmission',
    visualNatureBadge: '進口食物來源為香港官方統計事實（documented_fact）；門市成本結構比例為教學概念示意（illustrative_case）',
    linkedEconomies: [
      { id: 'HKG', module: 'D10', role: '逾九成食物進口依賴、聯繫匯率與高密度店舖租金成本' },
      { id: 'CHN', module: 'D02', role: '供港鮮活蔬菜、鮮肉與跨境冷鏈陸路樞紐' },
      { id: 'BRA', module: 'D02', role: '全球主要冰鮮及急凍牛肉／禽肉出口農業大國' },
      { id: 'USA', module: 'D06', role: '聯儲局利率與美元匯率基準（透過聯繫匯率傳導至港元）' }
    ],
    linkedConcepts: ['nominal_vs_ppp', 'disinflation_vs_deflation', 'tradable_vs_nontradable'],
    linkedM09Topic: 'housing',
    roles: [
      {
        id: 'diner_family',
        name: '上班族與基層家庭食客',
        benefit: '受惠於香港零關稅自由港與多元全球採購網絡，一年四季均能買到世界各地食材，供應極少完全中斷。',
        cost: '外出用膳與食品開支佔低收入家庭消費籃子權重顯著高於富裕家庭，餐牌每次加價 2–3 元均直接侵蝕實質可支配收入。',
        dilemma: '統計公布整體 CPI 通脹率僅約 1.7%–2%，但日常體感的午飯與租金開支卻似乎「只升不跌」。'
      },
      {
        id: 'cafe_owner',
        name: '街角茶餐廳小商戶東主',
        benefit: '港元強勢時進口急凍肉類與食油批發價相對穩定，高翻枱率維持穩定現金流。',
        cost: '同時面對剛性商舖續租加幅、洗碗與廚師長期缺人推高時薪、電費煤氣成本，以及高息環境下的營運借貸成本。',
        dilemma: '即使某季進口凍肉批發價下跌一成，只要舖租與人工上升，餐牌便無法減價；但加價太快又怕流失街坊熟客（菜單成本與價格僵固性）。'
      },
      {
        id: 'cold_chain_importer',
        name: '跨國食品進口與冷鏈物流商',
        benefit: '香港免徵食品進口關稅且清關檢疫高效，可靈活在巴西、美國、澳洲及內地等不同產區之間轉換採購來源分散風險。',
        cost: '遠洋冷凍貨櫃受國際油價、紅海／巴拿馬運河航道受阻及凍倉電費波動影響極大，亦須嚴格符合食安中心衛生證明規範。',
        dilemma: '單一產地若突發動物疫症（如禽流感局部暫停進口）或極端乾旱，須即時以較高現貨價從替代產地補貨。'
      },
      {
        id: 'agro_ecologist',
        name: '農業出口國與環境研究者',
        benefit: '亞洲高密度城市的龐大肉類與農產需求，為巴西等農業出口國創造可觀外匯收入與農業現代化動力。',
        cost: '畜牧與大豆飼料擴張若缺乏嚴格森林監管，可能加劇亞馬遜與塞拉多生態區的砍伐與碳排放壓力（D02 環境成本）。',
        dilemma: '如何在保障發展中國家農牧生計、維持全球平價糧食供應與落實零毀林可追溯供應鏈之間取得平衡？'
      }
    ],
    steps: [
      {
        title: '餐碟裏的全球地圖：逾九成進口依賴下的多元採購網',
        locationTag: '香港（HKG）← 中國內地（CHN）・巴西（BRA）・東南亞',
        claimType: 'documented_fact',
        narrative: '受限於山多平地少的高度城市化地理條件，**香港超過 90% 的食物供應依賴進口**。根據香港環境及生態局與立法會研究資料，不同品類呈現清晰地理分工：保鮮期短的**鮮活蔬菜與鮮活豬牛逾九成由中國內地穩定供港**；耐儲運的**冰鮮及急凍牛肉與禽肉，南美農業大國巴西長期位居香港最主要進口來源國前列**；絲苗白米主要進口自泰國與越南。自由港零關稅政策讓香港得以靠「多來源採購」維持糧食供應韌性。',
        evidenceTitle: '官方統計與制度依據',
        evidenceText: '香港環境及生態局公開資料顯示本港逾九成食物為進口；食物安全中心（CFS）按《公眾衛生及市政條例》對肉類及禽類實施來源地官方衛生證明書制度，當個別產區爆發疫症時按區域精準暫停並由其他產地補位。',
        sourceCode: 'S24 / S8',
        economyJump: { id: 'BRA', module: 'D02', label: '查看巴西 D02 農業資源與雨林權衡' }
      },
      {
        title: '上游氣候與能源傳導：南美乾旱與油價如何變成「輸入性通脹」？',
        locationTag: '原產地氣候（X03）→ 遠洋冷鏈海運（B05 / I34）',
        claimType: 'supported_mechanism',
        narrative: '假設某年極端天氣導致南美牧場乾旱、大豆飼料減產，同時國際能源價格急升推高遠洋冷凍貨櫃（Reefer）燃油附加費——即使香港本地經濟沒有過熱，進口商拿到的凍肉到岸價（CIF）亦會上漲。這種由海外供應端與運輸成本推升本地物價的現象，在宏觀經濟學中稱為**「輸入性成本推動通脹（Imported Cost-Push Inflation）」**。',
        evidenceTitle: '跨主題連繫（連通 M05 能源價格衝擊情境）',
        evidenceText: '能源與糧食高度依賴進口的城市經濟體（香港、新加坡）及島國（日本），面對全球大宗商品與航運衝擊時，食品與公用事業 CPI 子項往往最先反映壓力。',
        sourceCode: 'S3 / S24',
        economyJump: { id: 'HKG', module: 'D02', label: '查看香港 D02 地理與港口條件' }
      },
      {
        title: '聯繫匯率制的雙面刃：強港元買平貨 vs 高利率加劇經營壓力',
        locationTag: '美國聯儲局（USA）⇄ 港元聯繫匯率（HKG · E17/E18）',
        claimType: 'supported_mechanism',
        narrative: '貨物到港結算時，匯率制度登場！香港實行港元與美元掛鈎（7.75–7.85）的**聯繫匯率制**。當美國聯儲局加息令美元走強，而巴西雷亞爾、日圓或東南亞貨幣相對美元貶值時，**港元兌這些產地貨幣同步升值，反而幫香港進口商抵銷了部分海外食材漲價（匯率緩衝效應）**；但硬幣的另一面是，香港利率須跟隨美息上調，直接加重了有按揭貸款的茶餐廳業主與中小商戶的利息負擔！',
        evidenceTitle: '貨幣制度取捨（agent.md §2 E17–E18）',
        evidenceText: '對比日本（浮動匯率）：2022–2024 年日圓大幅貶值疊加國際能源糧食上漲，令日本進口食品成本急升；香港則因聯繫匯率壓低了輸入通脹升幅，卻承受了高實質利率對本地資產與內需的緊縮壓力。',
        sourceCode: 'S3',
        economyJump: { id: 'JPN', module: 'D01', label: '對比日本 D01 日圓貶值與購買力效應' },
        conceptJump: { id: 'nominal_vs_ppp', label: '概念：市場匯率 vs 購買力平價 PPP' }
      },
      {
        title: '最後一哩定價：可貿易食材 vs 本地「非貿易服務成本」與價格僵固',
        locationTag: '香港街角茶餐廳（C09 / H30 / D14）',
        claimType: 'supported_mechanism',
        narrative: '為甚麼國際牛肉或小麥價格回落、甚至新聞報道整體通脹率由 2.5% 降至 1.7% 時，58 元的牛腩飯卻不會減回 52 元？關鍵在於拆開兩類成本：（1）**可貿易商品（Tradables，如凍肉、白米）**只佔一碟茶餐廳熟食售價的一小部分；（2）絕大部分售價支付的是**不可跨國進口的「本地非貿易服務成本（Non-tradables）」——香港高昂的地舖租金、廚師樓面薪金、洗碗工短缺與冷氣電力**。此外，通脹率降至 +1.7% 只代表「整體物價升幅放緩（Disinflation）」，並非物價下跌（Deflation）！',
        evidenceTitle: '打通 PPP 與通脹體感落差（agent.md §2 D14 / §6.2）',
        evidenceText: '這正是世界銀行購買力平價（PPP [S10]）的核心原理：同一塊進口凍牛肉在各地港口美元批發價相近，但端上香港、紐約、東京或孟買餐廳後的售價天差地遠，差距主要反映各地本地工資與土地租金水平。',
        sourceCode: 'S10 / S3',
        economyJump: { id: 'HKG', module: 'D10', label: '查看香港 D10 住屋土地與生活成本' },
        conceptJump: { id: 'tradable_vs_nontradable', label: '概念：可貿易品 vs 本地非貿易服務成本' }
      }
    ],
    citations: [
      { org: '香港特區環境及生態局 (EEB) / 食物安全中心 (CFS)', doc: '香港食物供應常見問題（逾九成進口食物來源分布）及進口肉類與禽類衛生管制', year: '官方公開資料', url: 'https://www.cfs.gov.hk/english/import/import_ifc.html' },
      { org: '香港立法會秘書處資料研究組', doc: 'Fact Sheet: Brazilian Meat and Meat Products in Hong Kong Food Supply', year: '專題研究簡報', url: 'https://www.legco.gov.hk/research-publications/english/1718fs05-brazilian-meat-and-meat-products-20180307-e.pdf' },
      { org: '世界銀行 International Comparison Program (ICP)', doc: 'Purchasing Power Parities (PPP) — Tradable Goods vs. Non-Tradable Services Price Levels', year: '方法說明 [S10]', url: 'https://www.worldbank.org/en/brief/2021/05/18/vc-uses' }
    ],
    limitations: '不同餐飲業態（快餐連鎖集團集中採購、街坊茶餐廳與高級餐廳）的食材、租金與人工佔比各異，故事中的成本分層僅作定性機制說明，不可當作全港餐飲業的單一固定會計比率。',
    reflections: [
      '當港元隨美元走強令許多港人北上或赴日旅遊消費時，為何本地餐飲與零售商戶難以單靠「食材進口變便宜」來拉近兩地餐飲價差？',
      '高度依賴全球進口糧食的城市，除了維持零關稅與多產地採購外，還需要哪些冷鏈儲備與食安檢測制度來應對極端氣候或航道中斷？'
    ]
  }
];

/* M11-A Resident Role Explorer (agent.md §5 M11-A) */
const RESIDENT_ROLES = [
  { id: 'student', name: '學生', icon: '學', focus: '學制、升學途徑、學習支援與生涯起點' },
  { id: 'teacher', name: '教師', icon: '師', focus: '專業資格、工作量、課程自主與退休保障' },
  { id: 'worker', name: '一般工作者', icon: '工', focus: '就業保障、工時、稅負、通勤與技能更新' },
  { id: 'family', name: '有子女家庭', icon: '家', focus: '住屋負擔、育兒照顧、教育開支與工作生活平衡' },
  { id: 'retiree', name: '退休人士', icon: '退', focus: '退休保障、醫療長照、無障礙出行與社區參與' },
  { id: 'gig_worker', name: '平台外賣員／零工', icon: '送', focus: '合約定性、演算法派單、工傷保險與社保覆蓋' },
  { id: 'caregiver', name: '全職家庭照顧者', icon: '護', focus: '無酬照顧工時、暫託喘息支援、津貼與重返職場' },
  { id: 'founder', name: '中小企主／創業者', icon: '創', focus: '公司設立、銀行／創投融資、商業租金與破產重啟成本' }
];

const RESIDENT_MATRIX = {
  HKG: {
    student: { rule: '可享 12 年免費公營中小學教育；高中以 HKDSE 升學，並可選擇應用學習或 VTC 職業專才課程。', context: '公共交通學生半價優惠減低通勤成本；同時公開試競爭、課外補習與資助大學學額競爭是常見日常壓力。', caveat: '國際學校學生、基層公屋學生及非華語少數族裔學生的實際學習資源差異甚大。' },
    teacher: { rule: '官立及資助學校教師採統一薪級表與學位化職級，須持教育文憑等專業資格，並受強積金或公積金覆蓋。', context: '面對生源隨低生育率縮減、融合教育（SEN）支援需求增加與行政合規工作量上升。', caveat: '常額教師與合約教師在工作穩定性及晉升條件上存在明顯分別。' },
    worker: { rule: '低薪俸稅率、法定最低工資及強制性公積金（MPF）為基本制度框架，一般無全民法定失業保險。', context: '高效率地鐵與巴士網絡支援密集通勤；長工時與私人住屋租金是年輕上班族最常見的財務權衡。', caveat: '金融專業人士、零售飲食基層與零工平台從業員的收入與保障落差極大。' },
    family: { rule: '符合入息及資產上限的家庭可申請公屋或居屋；公營母嬰健康院與學券／免費幼稚園計劃提供基礎支援。', context: '雙職家庭常面對托兒名額緊張，不少中產家庭聘用外籍家庭傭工協助育兒與家務，同時承擔高居住成本。', caveat: '是否擁有自置居所或公屋單位，對家庭可支配收入的影響遠大於單看名義薪金。' },
    retiree: { rule: '退休保障由強積金、個人儲蓄及針對長者的長者生活津貼／高齡津貼組成；2 元乘車優惠與公營醫療安全網支援日常出行與就醫。', context: '公營專科及資助安老院舍輪候時間長，令「居家安老」與社區支援成為重要實際需求。', caveat: '已供滿物業或居於公屋的長者，與居於私人租住單位的基層長者處境截然不同。' },
    gig_worker: { rule: '大多與外賣或網約平台簽署「自僱承攬人」協議，原則上不受《僱傭條例》有薪假、最低工資或僱主 MPF 供款保障；僅部分平台自願購買團體意外險。', context: '電單車手、單車手及「步兵」按單計酬，收入受演算法評分與繁忙時段獎金影響；日曬雨淋與交通事故風險高，近年工傷賠償與「假自僱」爭議備受關注。', caveat: '全職依賴平台維生者與兼職賺取外快者，對工傷與斷單風險的承受力截然不同。' },
    caregiver: { rule: '合資格低收入照顧者可申請關愛基金「護老者／殘疾人士照顧者津貼」（恆常化後設入息審查）及社區暫託服務。', context: '資助安老院舍與日間護理輪候期長，許多中年照顧者被迫離職全職照顧，同時面對「以老護老」壓力，且無酬照顧年份不計入強積金累積。', caveat: '有能力聘用外籍家庭傭工的中產家庭，與須獨力全天候照顧的基層單身照顧者處境差距甚大。' },
    founder: { rule: '電子註冊有限公司流程極快且利得稅首 200 萬港元稅率僅 8.25%；銀行融資設政府「中小企融資擔保計劃」，並受《競爭條例》保障免遭圍標排擠。', context: '開辦貿易或網店門檻低，但實體商戶面對極高地舖租金、人手短缺及銀行開戶 KYC 審查；失敗後個人破產期一般為四年，東山再起成本較高。', caveat: '輕資產跨境貿易／數碼服務創業者與重租金的餐飲零售小店，承受的現金流風險截然不同。' }
  },
  SGP: {
    student: { rule: '公民享有高度津貼的公立中小學教育；2024 年起中學全面採行科目編班，並銜接初院、理工學院或工藝教育學院。', context: '雙語政策與多元升學階梯清晰，但小六會考與補習文化仍構成顯著學業競爭感。', caveat: '公民、永久居民與外籍學生在學費津貼與入學分配上適用不同規則。' },
    teacher: { rule: '教師多由新加坡教育部直接聘任及培訓（NIE），設有教學、領導與專科三條清晰的職業發展軌道。', context: '獲系統性在職專業培訓支援，但同時承擔課外活動（CCA）指導與高教學表現期望。', caveat: '制度化晉升架構與工作強度因學校類型及資歷階段而異。' },
    worker: { rule: '公民與永久居民須與僱主共同向中央公積金（CPF）供款，涵蓋住屋、醫療（MediSave）與退休三大帳戶，並可運用 SkillsFuture 培訓補助。', context: '低個人所得稅與高度數碼化政府服務帶來便利，同時須適應外來專業人才競爭與高生活物價。', caveat: '外籍工作準證持有者不納入 CPF 體系，其醫療與住屋開支結構與本地居民不同。' },
    family: { rule: '合資格公民夫妻可申請津貼預購組屋（BTO）並運用 CPF 供款；政府提供嬰兒花紅、有薪育兒假與學前教育津貼。', context: '雙職家庭普遍仰賴託兒中心、祖輩支援或外籍幫傭，兼顧高效都市通勤與子女教育規劃。', caveat: '申請熱門地段 BTO 組屋的抽籤輪候時間會影響結婚與置業節奏。' },
    retiree: { rule: '透過 CPF LIFE 終身入息計劃提供基本月領退休金，並輔以 MediShield Life 全民大病醫保及建國／立國一代醫療補助。', context: '樂齡友好社區設施與無障礙組屋規劃完善，部分長者選擇繼續兼職工作以維持社交與收入。', caveat: 'CPF 帳戶累積金額受過往工作連續性與早年用於購屋的提取比例影響。' },
    gig_worker: { rule: '依據 2024 年《平台工人法案》（2025 年起實施），外賣員與網約車司機被列為獨立法定類別，享有與僱員看齊的強制工傷賠償保險、CPF 供款（30 歲以下強制，年長者可選）及法定代表工會談判權。', context: '高密度組屋區與炎熱氣候下的外賣配送依賴彈性接單；新法逐步補齊過往無強制退休與買樓 CPF 供款的斷層，但平台與工人均須分擔供款成本。', caveat: '非公民或永久居民之外籍人士一般不具申請成為本地網約或平台送遞員的資格。' },
    caregiver: { rule: '政府透過「護老者津貼」（Caregivers Training Grant）、居家護理補貼（HCG）與外籍家庭幫傭稅務減免支援照顧者；配偶或子女亦可自願向照顧者的 CPF 帳戶填補儲蓄。', context: '多數中產家庭透過聘用住家幫傭及鄰里樂齡中心協作分擔照顧，但獨居無幫傭之長者配偶仍面對顯著體力與情緒負荷。', caveat: '部分津貼與外傭徵費減免與家庭人均月入審查掛鈎。' },
    founder: { rule: '初創公司首三年享有大幅度利得稅豁免，並可申請 EnterpriseSG 數碼化津貼（PSG）與政府風險分擔貸款；同時須嚴格遵守本地與外籍員工配額（Dependency Ratio Ceiling）。', context: '數碼政務與知識產權執法極具效率，吸引區域科技初創落戶；但本地市場規模小，中小企須早早出海並面對高租金及本地人手招聘成本。', caveat: '深科技研發初創（獲主權及創投基金支持）與傳統服務業小商戶在融資待遇上差距明顯。' }
  },
  DEU: {
    student: { rule: '公立中小學及大多數公立大學免收學費；可選擇升讀大學或進入帶薪「雙軌制職業教育（Ausbildung）」。', context: '制度視學徒訓練為受尊重的專業起點，減輕青年學債壓力；但各聯邦州小學後較早分流影響升學軌道。', caveat: '德國 16 個聯邦州學制細節不一，移民家庭子女在語言過渡階段面對額外挑戰。' },
    teacher: { rule: '多數州份的公立教師具公務員身分（Beamte），享有高工作穩定性與專屬退休金，須完成大學師範及實習考核。', context: '近年多個聯邦州面臨教師短缺與多元語言班級教學挑戰，數碼教學設施推進速度各地不一。', caveat: '個別聯邦州對教師是否授與公務員身分及薪酬標準有所不同。' },
    worker: { rule: '強制參與法定醫療、退休、失業及長照社會保險，由僱主與僱員分擔；享有較長法定年假及勞資委員會保障。', context: '薪俸稅與社保扣減比例較高，換取較強的失業緩衝與工作生活平衡；大城市租屋與通勤時間近年上升。', caveat: '大企業受集體談判協議覆蓋的員工，與部分低薪服務業兼職工人在工資與福利上差距明顯。' },
    family: { rule: '享有每月兒童津貼（Kindergeld）、長達 14 個月的父母育兒津貼（Elterngeld）及法定幼兒園名額權利。', context: '法律保障父母育兒假與彈性工時，但實務上多地仍面對幼兒園（Kita）師資短缺導致的輪候或縮短開放時間。', caveat: '東西部地區在全日制托兒覆蓋歷史習慣上仍有明顯差異。' },
    retiree: { rule: '以法定現收現付退休金為主體，並強制納入法定醫療及長期護理保險（Pflegeversicherung）。', context: '法定退休年齡正逐步延至 67 歲；高齡化令退休金替代率承壓，愈來愈多退休者需配合企業或私人退休儲蓄。', caveat: '長期租客若退休後收入下降且需更換住處，可能面對大城市新租金壓力。' },
    gig_worker: { rule: '德國勞動法嚴格限制「偽自僱」（Scheinselbständigkeit）：多數大型餐飲外送平台在德國直接以定期或兼職僱傭合約聘用騎手，納入最低工資、法定醫保、失業與工傷保險。', context: '依賴單車與電動單車在城市配送；受僱員身分保護同時，部分外包車隊仍存在短期合約續簽與演算法績效壓力，並受歐盟《平台工作指令》進一步規範。', caveat: '跨語言新移民學生與持臨時工作簽證者較集中於外包車隊，維權資訊門檻較高。' },
    caregiver: { rule: '在德國法定長照保險（Pflegeversicherung）下，家庭照顧者可選擇領取「現金護理津貼」（Pflegegeld）或實物上門服務，並由長照保險代為繳納部分法定退休金供款及提供每年最多數週的喘息暫託補助。', context: '制度承認無酬照顧對退休權益的貢獻，但若完全退出職場多年，重返高薪全職職位仍具挑戰。', caveat: '津貼金額取決於聯邦醫療鑑定機構核定的失能等級（Pflegegrad 1–5）。' },
    founder: { rule: '可透過地方儲蓄銀行（Sparkassen）與復興信貸銀行（KfW）取得長期低息實業貸款，並受嚴格反壟斷法保護免遭大企業掠奪定價；個人破產免責期已縮短至 3 年。', context: '德國 Mittelstand 家族中小企受雙軌制學徒技工支援，能在精密製造領域深耕數十年；但紙本行政審批、高能源成本與較保守的早期創投文化是主要掣肘。', caveat: '柏林科技創投圈的快節奏融資模式，與巴登-符騰堡州傳統工業家族企業生態截然不同。' }
  },
  JPN: {
    student: { rule: '9 年免費公立義務教育，基礎學校資源配置在地區間相對均衡，並重視校內清掃、午餐與社團協作。', context: '入學考試與私塾補習文化仍普遍，少子化令部分大學招生競爭放緩但頂尖校依然激烈。', caveat: '大都會與人口稀少地方縣市在課外學習選擇及高等教育可及性上差距顯著。' },
    teacher: { rule: '公立中小學教師由地方教育委員會聘任並定期跨校輪調，確保不同地區學校獲得相近師資。', context: '教師同時負責教學、學生活動與課後社團指導，長期超時工作已成為全國教育改革焦點。', caveat: '近年當局推動社團指導社區外判，但各地落實進度不一。' },
    worker: { rule: '享有全民健康保險、厚生年金及僱傭保險；傳統大企業重視內部培訓與穩定僱傭，近年勞動力短缺促使名義工資回升。', context: '大都市準時密集的軌道通勤與職場加班文化正逐步改革；日圓貶值推高進口能源與食品開支。', caveat: '正社員（正規僱傭）與非正規僱傭在獎金、退休金與職業培訓上存在顯著制度落差。' },
    family: { rule: '享有兒童津貼、部分地方政府提供的兒童醫療免費補助及擴展中的育兒假制度。', context: '東京等大城市租住空間雖偏緊湊但相較收入負擔仍算溫和；雙職家庭仍面對托兒與男性請育兒假文化磨合。', caveat: '不同都道府縣與市町村提供的育兒財政補助差異很大。' },
    retiree: { rule: '覆蓋國民年金／厚生年金、全民醫保及法定介護保險，按失能評估獲得上門或日間照護補助。', context: '許多 65–74 歲長者仍健康活躍並選擇繼續兼職工作；同時獨居長者與「老老介護」成為社區核心議題。', caveat: '大城市公共交通便利度與地方鄉鎮需依賴私家車的出行限制形成強烈對比。' },
    gig_worker: { rule: '外賣員與自由接案者原則上屬「個人事業主」（自僱），不納入企業厚生年金或僱傭失業保險，須自行參加國民健康保險與國民年金；2021 年起開放特定外送員自費加入勞災保險「特別加入」制度，2024 年並實施《自由職業者保護法》規範合約透明度與付款期限。', context: '彈性接單吸引不少副業上班族、學生與部分正職轉職者，但極端天氣與單價演算法波動令全職從業者收入不穩。', caveat: '近年部分城市工會正爭取將平台騎士納入集體談判對象。' },
    caregiver: { rule: '法定「介護休業」提供最長合計 93 天的有薪／僱傭保險給付假期（67% 薪資替代），並搭配「介護保險」日間照護與短期住宿分擔日常照顧。', context: '雖然有介護保險支援，但高齡「老老介護」與「商務照顧離職」（每年數萬人因照顧父母離職）仍是日本社會重大結構挑戰。', caveat: '非正規僱傭員工申請長期介護休業與重返原職的保障遠弱於大企業正社員。' },
    founder: { rule: '日本政策金融公庫提供無抵押低息創業貸款，並設《下請法》防止大型母廠拖欠或壓榨中小零件供應商；政府近年推行「初創五年計劃」鼓勵風險投資。', context: '技術底蘊深厚的地方中小企業正面臨高齡社長無子嗣接班的「事業承繼」危機；同時大企業終身僱傭觀念減弱，開始吸引更多年輕人投入科技創業。', caveat: '商業失敗連帶個人保證（個人擔保）的傳統銀行慣例雖在改革中，仍對創業者構成心理門檻。' }
  }
};

/* M05 Qualitative Scenario Lab (agent.md §5 M05 — strictly transparent qualitative rules) */
const SCENARIOS = [
  {
    id: 'energy_shock',
    title: '全球能源價格顯著上升',
    category: '能源與物價傳導',
    assumptions: [
      '國際原油與天然氣基準價格在短時間內大幅上漲並維持至少 2–4 個季度。',
      '政府短期內未完全以無上限財政補貼鎖定終端能源價格。'
    ],
    channels: [
      '輸入成本傳導：能源淨進口經濟體（如日本、德國、新加坡、香港）電費、交通與物流成本率先上升。',
      '二次通脹效應：企業逐步將運輸與製造能源成本轉嫁至食品與日用品價格。',
      '貨幣政策兩難：央行在抑壓通脹（加息）與避免經濟衰退（維持寬鬆）之間面臨取捨。'
    ],
    winners: '能源淨出口經濟體（如美國頁岩油氣產區、部分資源國）、能源生產企業、加快轉型受惠的再生能源與節能設備供應商。',
    losers: '能源密集型製造業（如德國化工／金屬）、交通物流業、能源與食品佔開支比重較高的低收入家庭。',
    horizonNote: {
      short: '短期（1 年內）：直接反映於輸入物價、CPI 飆升、貿易逆差擴大及家庭實質購買力受壓。',
      medium: '中期（1–3 年）：引發工資追趕談判、央行利率收緊、企業縮減高耗能產線投資。',
      long: '長期（5 年以上）：推動能源來源多元化、加速電網與再生能源轉型，部分高耗能產業可能永久外移。'
    },
    limits: '本定性模型不預測具體油價或 GDP 百分點變動；實際衝擊幅度高度取決於各經濟體能源自給率、發電組合（水電／核電／天然氣比例）及匯率制度。'
  },
  {
    id: 'rate_hike',
    title: '主要央行進入加息周期',
    category: '貨幣政策與資產負債',
    assumptions: [
      '主要央行（特別是美國聯儲局）為應對通脹持續上調政策利率並維持高息一段時期。',
      '借貸成本上升透過商業銀行信貸與債券殖利率傳導至實體經濟。'
    ],
    channels: [
      '償債負擔上升：浮息按揭家庭、高槓桿企業及需要再融資的政府面臨更高利息開支。',
      '資產重估：無風險利率上升壓抑樓價、長久期股票與商業地產估值。',
      '跨境外溢：採聯繫匯率（如香港）或依賴美元融資的新興經濟體被動承受緊縮或匯率貶值壓力。'
    ],
    winners: '持有大量現金存款的淨儲蓄家庭（特別是無債退休人士）、淨息差擴闊且壞帳可控的銀行、較低負債的現金充裕企業。',
    losers: '浮息樓宇按揭借款人、高負債房地產開發商與初創企業、以外幣借貸且外匯儲備薄弱的經濟體。',
    horizonNote: {
      short: '短期（1 年內）：金融市場估值調整、新造按揭與企業發債成本即時上升、匯率波動擴大。',
      medium: '中期（1–3 年）：固定利率債務陸續到期再融資，消費與企業資本開支放緩，勞動市場降溫。',
      long: '長期（5 年以上）：高利率淘汰低回報高槓桿項目，但若持續過久亦可能壓抑綠色轉型與基建投資。'
    },
    limits: '傳導速度受各地按揭結構（如美國多為 30 年定息 vs 香港多為浮息）與財政赤字力度影響極大，不能套用單一公式。'
  },
  {
    id: 'export_slowdown',
    title: '主要貿易夥伴出口需求放緩',
    category: '貿易與全球供應鏈',
    assumptions: [
      '歐美或亞洲主要終端消費市場需求減弱，或關稅與貿易限制擴大導致跨國訂單縮減。',
      '跨國供應鏈透過中間品採購把衝擊由組裝地傳導至上游零組件與物流樞紐。'
    ],
    channels: [
      '訂單與產能利用率下降：出口導向製造業與轉口航運業（如德國、中國、新加坡、香港）率先面對出貨量放緩。',
      '增加值差異：出口總額跌幅不等於本地 GDP 跌幅，須視乎本地增加值佔比與進口中間品同步減少幅度。',
      '就業與投資外溢：出口部門加班費及招聘減少，進一步透過家庭收入傳導至本地零售與餐飲。'
    ],
    winners: '若衝擊源於關稅重組，部分替代供應鏈節點與內需防禦型公共服務行業相對具韌性。',
    losers: '外貿依存度高的製造業聚落、航運港口與貿易融資服務業、出口工廠中小企與相關技術工人。',
    horizonNote: {
      short: '短期（1 年內）：出口量、港口吞吐量及製造業採購經理指數（PMI）轉弱，庫存積壓。',
      medium: '中期（1–3 年）：企業縮減設備投資，政府傾向推出內需刺激、保就業津貼或開拓新興市場。',
      long: '長期（5 年以上）：加速區域供應鏈多元分散，倒逼經濟體提升本地消費佔比與技術附加值。'
    },
    limits: '須依 OECD TiVA 增加值概念評估真實衝擊；單看海關進出口總額會高估高轉口經濟體的本地產出波動。'
  },
  {
    id: 'rapid_aging',
    title: '勞動人口加速老化與收縮',
    category: '人口與跨學科轉型',
    assumptions: [
      '總和生育率持續低於更替水平，且大型戰後出生世代陸續退出勞動市場。',
      '短期內沒有出現足以完全抵銷自然萎縮的淨移民規模。'
    ],
    channels: [
      '勞動市場緊絀：護理、建築、運輸及基層服務率先面對長期人手短缺，推高部分行業名義工資。',
      '財政與保障重配：醫療與安老開支佔公共預算比例上升，擠壓教育、基建或減稅空間。',
      '消費結構轉變：耐用品與首次置業需求放緩，醫療保健、銀髮服務與自動化科技需求擴張。'
    ],
    winners: '醫療保健、長照科技與自動化設備行業；在緊絀勞動市場中具稀缺技能的在職及延遲退休工作者。',
    losers: '依賴年輕人流量的地方零售與過疏城鎮、人手高度密集且難以自動化的中小企、承擔無酬家庭照顧的中年夾心世代。',
    horizonNote: {
      short: '短期（1 年內）：人口變動屬緩慢變量，短期主要表現為特定護理與服務行業招聘困難。',
      medium: '中期（1–3 年）：退休潮令企業經驗傳承斷層，政策圍繞延後退休、外勞配額與托兒支援展開辯論。',
      long: '長期（5 年以上）：深刻重塑稅基、城鄉空間分布（空屋與基建收縮）及退休保障可持續性。'
    },
    limits: '人口推算具高度情境敏感度（聯合國 WPP 提供高／中／低生育率及移民情境），絕非不可改變的宿命。'
  }
];

/* M06 Concepts & Interactive Quiz (agent.md §5 M06 & §6.2) */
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

export { CAUSAL_GRAPHS, COMPARABILITY_STATUS_META, CONCEPTS, GLOBAL_ISSUES, GLOBAL_NETWORK_LAYERS, HISTORY_TIMELINES, HISTORY_TIMELINE_ERAS, INSTITUTION_COMPARE, INSTITUTION_DIMENSION_FILTERS, M09_PLANNED_TOPICS, QUIZ_ITEMS, RESIDENT_MATRIX, RESIDENT_ROLES, SCENARIOS, STORIES };

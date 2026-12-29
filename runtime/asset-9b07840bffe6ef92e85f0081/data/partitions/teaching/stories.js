/* Teaching / candidate data ONLY. No published evidence or official statistics. */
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

export { STORIES };


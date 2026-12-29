/* Teaching / candidate data ONLY. No published evidence or official statistics. */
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

export { CAUSAL_GRAPHS };


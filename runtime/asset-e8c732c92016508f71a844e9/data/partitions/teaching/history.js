/* Teaching / candidate data ONLY. No published evidence or official statistics. */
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

export { HISTORY_TIMELINE_ERAS, HISTORY_TIMELINES };


/* Teaching / candidate data ONLY. No published evidence or official statistics. */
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

export { GLOBAL_ISSUES };


/* UI query presets and illustrative care models. Not published research evidence. */
const M12_SAMPLE_QUESTIONS = [
  '香港 2024 年實質 GDP 增長率',
  '比較印尼與印度 2024 年失業率',
  '為何出口總額不等於本地賺到的收入？',
  '比較德國柏林與巴伐利亞學制分流差異',
  '為何沙特與南非部分年份基尼系數顯示為 null？',
  '聯繫匯率如何影響香港茶餐廳一餐飯與生活成本？',
  '歐盟（EU-27）與德國為何不能在比較中重複加總？'
];

const STORY_CARE_MODELS = [
      {
        code: 'JPN',
        name: '日本 · 獨立介護社會保險',
        law: '2000 年《介護保險法》',
        finance: '40 歲+強制供款（保費＋公費各半）＋使用者 10%–30% 共付',
        delivery: '純實物服務給付（上門護理、日照中心、輔具租賃），不發家屬現金津貼',
        familyRole: '明確以「照護社會化」減輕家庭媳婦／女兒無酬重擔；無低門檻住家外傭簽證',
        tension: '超高齡化令介護人手極度短缺，保費隨每三年精算周期持續上調',
        accent: 'var(--chart-1)'
      },
      {
        code: 'DEU',
        name: '德國 · 長照社保雙選制',
        law: '1995 年《社會法典第十一編》SGB XI',
        finance: '全民隨醫保強制繳納長照社保費（僱主僱員分攤，無子女者費率略高）',
        delivery: '依 1–5 級失能評估，可自選「專業機構實物服務」或金額較低的「家庭照護現金津貼」',
        familyRole: '多數居家失能者領取現金津貼由親屬照顧，部分家庭聘用東歐跨境照護人員',
        tension: '現金津貼賦予家庭彈性，但較易令低收入家庭女性減少正式勞動市場參與',
        accent: 'var(--chart-2)'
      },
      {
        code: 'SGP',
        name: '新加坡 · 強制失能險＋家庭外傭配套',
        law: '2020 年 CareShield Life ＋ AIC 社區津貼',
        finance: '30 歲起強制預先儲備保費（可由個人 MediSave 扣繳）＋針對性一般稅收津貼',
        delivery: '重度失能（6 項 ADLs 缺損 ≥3 項）按月發放現金賠付；輔以居家照護津貼與組屋改裝',
        familyRole: '家庭與住家外籍家務工（享外傭稅減免 FDW Levy Concession）為日常看顧主力',
        tension: '預先儲蓄避免跨代透支，但 3 項 ADLs 理賠門檻較高，輕中度失能仍靠家庭積蓄',
        accent: 'var(--chart-3)'
      },
      {
        code: 'HKG',
        name: '香港 · 稅收安全網＋社區券＋外傭',
        law: '一般稅收資助＋2023 恆常化社區券（CCSV）',
        finance: '不設長照社保稅；全由政府一般稅收資助＋CCSV 按家庭負擔能力 5%–40% 共付',
        delivery: '統一評估後輪候資助院舍／日間服務；CCSV「錢跟人走」自選日間中心、上門復康與樂齡科技租借',
        familyRole: '雙職家庭高度仰賴住家外籍家庭傭工；基層家庭則由配偶或成年子女無酬承擔',
        tension: '資助護理宿位輪候以年計，未符公屋／低收入門檻的「夾心家庭」財務與時間壓力突出',
        accent: 'var(--chart-4)'
      }
    ];

export { M12_SAMPLE_QUESTIONS, STORY_CARE_MODELS };

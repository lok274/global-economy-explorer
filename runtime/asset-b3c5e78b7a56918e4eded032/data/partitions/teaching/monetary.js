/* Teaching / candidate data ONLY. No published evidence or official statistics. */
import { ECONOMY_OVERVIEWS } from "./overview.js";

const seriesByEconomy = Object.fromEntries(ECONOMY_OVERVIEWS.map(ec=>[ec.id,ec.observations]));

const MONETARY_FX_DATA = {
  "HKG": {
    "policy_rate_pct": seriesByEconomy["HKG"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["HKG"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "聯繫匯率 (7.75–7.85) · 資本自由 · 放棄貨幣獨立",
    "trilemmaChoice": "在「蒙代爾不可能三角」中堅定選擇「固定匯率＋資本完全自由流動」，主動放棄獨立利率政策；金管局 (HKMA) 基本利率緊貼聯儲局貼現窗。",
    "dollarCycleImpact": "2022–2024 年聯儲局暴力加息時，香港即使本地經濟復甦偏慢亦須同步承受高息，壓抑樓市估值與中小企融資；同時港元隨美元走強削弱訪港旅客及出口價格競爭力。",
    "reserveAndBuffer": "外匯儲備高達 GDP 逾 105%（約 4,200 億美元級別），為基礎貨幣提供逾 1.7 倍美元支持，亦透過 mBridge 與離岸人民幣樞紐拓寬多幣種結算。"
  },
  "SGP": {
    "policy_rate_pct": seriesByEconomy["SGP"]["policy_rate_pct"],
    "rateMissing": "新加坡金管局 (MAS) 不以基準政策利率作為主要工具，而是透過調整「新元名義有效匯率 (S$NEER)」政策區間斜率與寬度管理通脹，故政策利率保留 null。",
    "fx_reserves_gdp_pct": seriesByEconomy["SGP"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "BBC 匯率區間錨定 (S$NEER) · 資本自由 · 進口物價導向",
    "trilemmaChoice": "全球罕見以「匯率一籃子區間斜率」而非基準利率作貨幣工具：極度開放的轉口城市經濟體放棄利率自主權，把匯率升貶直接用來緩衝進口通脹。",
    "dollarCycleImpact": "2022–2023 年全球通脹飆升時，MAS 連續五次收緊 S$NEER 升值斜率，令新元兌亞洲鄰幣大幅走強，成功壓低進口食品與能源價格，代價是本地市場利率跟隨美息走高。",
    "reserveAndBuffer": "官方外匯儲備逾 GDP 七成（加上將超額外儲轉撥淡馬錫／GIC 管理主權財富），完全覆蓋短期外債並鞏固 AAA 避險港地位。"
  },
  "JPN": {
    "policy_rate_pct": seriesByEconomy["JPN"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["JPN"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "自由浮動 · 資本自由 · 貨幣獨立（日圓套息中心）",
    "trilemmaChoice": "選擇「資本自由＋貨幣政策獨立」，為消化龐大政府債務並走出通縮，日本央行維持負利率至 2024 年 3 月才結束，任由匯率承擔美日息差的全部調整壓力。",
    "dollarCycleImpact": "美日利差擴闊至逾 5 厘令日圓兌美元跌至 150–160 關口，雖造就豐田等出口跨國巨頭創紀錄日圓利潤與入境旅遊爆發，卻推高進口能源糧食價格、壓縮本土實質工資。",
    "reserveAndBuffer": "持有全球第二大外匯儲備（約 1.2 萬億美元，佔 GDP 三成），財務省多次在 152–160 區間進場干預阻貶；同時日圓仍是全球最大套息交易融資貨幣，一旦急升即引發全球股市去槓桿震盪。"
  },
  "USA": {
    "policy_rate_pct": seriesByEconomy["USA"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["USA"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "全球核心儲備貨幣 · 自由浮動 · 貨幣完全獨立",
    "trilemmaChoice": "作為全球定價與結算中心，聯儲局完全依據美國本土就業與核心通脹設定利率，向全球輸出「美元潮汐」而無須擔心自身外匯儲備耗盡。",
    "dollarCycleImpact": "2022–2024 年聯儲局將利率急升至 5.50% 上限，吸引全球資本回流美債並推高美元指數，變相把美國國內通脹壓力向新興市場與聯繫匯率地區「輸出」；強美元亦抑制美國製造業出口競爭力。",
    "reserveAndBuffer": "外匯儲備僅佔 GDP 約 2.9%（以黃金及 SDR 為主），因為聯儲局本身就是美元最終貸款人，並透過中央銀行美元互換額度 (Swap Lines) 控制全球離岸美元流動性。"
  },
  "CHN": {
    "policy_rate_pct": seriesByEconomy["CHN"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["CHN"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "有管理浮動 · 資本帳嚴格管理 · 獨立減息空間",
    "trilemmaChoice": "在不可能三角中保留「貨幣政策獨立＋相對穩定匯率」，代價是維持較嚴格的個人與企業跨境資本帳管制（如每年個人換匯 5 萬美元額度）。",
    "dollarCycleImpact": "當美息升破 5% 時，人行仍能逆向多次下調 1 年期 LPR 至 3.10% 以托底地產與內需；不過中美利差倒掛仍令人民幣承受貶值與離岸流動性收緊壓力，需要中間價逆周期因子穩盤。",
    "reserveAndBuffer": "持有逾 3.2 萬億美元全球最大外匯儲備（佔 GDP 近兩成），並積極推動人民幣跨境支付系統 (CIPS)、大宗商品人民幣計價及增持黃金儲備，降低單一美元結算風險。"
  },
  "DEU": {
    "policy_rate_pct": seriesByEconomy["DEU"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["DEU"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "歐元區共用貨幣 · 放棄國別貨幣主權 · 歷史黃金儲備",
    "trilemmaChoice": "德國加入歐元區等同永久放棄馬克匯率貶值／升值調節與獨立央行的權力，必須把歐元區 21 國（2026-01-01 起）共同的 ECB 存款便利利率套用於自身經濟周期。",
    "dollarCycleImpact": "過去德國長期受惠「比馬克更弱的歐元」助長出口順差；但在 2023–2024 年德國陷入製造業衰退時，ECB 為壓抑歐元區整體通脹維持 3–4% 高息，令德國建築與設備投資承受過緊利率約束。",
    "reserveAndBuffer": "德國央行持有僅次於美國的全球第二大官方黃金儲備（逾 3,350 噸，拉高總儲備佔 GDP 至約 7.6%），對外匯危機防禦則由整個歐元體系共同承擔。"
  },
  "IND": {
    "policy_rate_pct": seriesByEconomy["IND"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["IND"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "有管理浮動 · 漸進資本開放 · 外儲高築護城河",
    "trilemmaChoice": "吸取 2013 年「削減恐慌 (Taper Tantrum)」教訓，印度儲備銀行 (RBI) 採取「可控盧比緩貶＋積極買賣美元平滑波動＋有限度資本帳管理」的務實平衡。",
    "dollarCycleImpact": "即使在聯儲局高息期間，盧比波動率維持在主要新興市場最低之一（約 83–85 兌一美元）；不過政策利率維持 6.50% 以保衛實質息差並對抗季風糧價通脹。",
    "reserveAndBuffer": "外匯儲備衝破 6,500–7,000 億美元（佔 GDP 約 16.5%，覆蓋近一年進口），加上 2024 年納入摩根大通新興債券指數吸引被動外資，大幅降低外部融資斷鏈風險。"
  },
  "BRA": {
    "policy_rate_pct": seriesByEconomy["BRA"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["BRA"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "自由浮動 · 獨立強硬央行 · 超高實質利率防線",
    "trilemmaChoice": "選擇「自由浮動＋資本流動＋高度獨立的巴西央行 (BCB)」，但受歷史惡性通脹記憶與財政赤字影響，必須靠極高實質利率才能穩住里奧匯率。",
    "dollarCycleImpact": "巴西於 2021 年領先聯儲局一年啟動激進加息至 13.75%，2024 年因財政赤字憂慮再度重啟加息至 12.25%；超高息雖成功維持貿易順差與套息回報，卻大幅推高政府內債利息負擔並擠壓企業借貸。",
    "reserveAndBuffer": "擁有約 3,300–3,500 億美元外匯儲備（佔 GDP 逾 15%），且政府與企業債務絕大部分以本幣雷亞爾計價，令巴西即便在匯率急貶時亦不易重演 1990 年代外債違約危機。"
  },
  "EUU": {
    "policy_rate_pct": seriesByEconomy["EUU"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["EUU"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "全球第二大儲備貨幣 · 歐元區＋非歐元成員國並存",
    "trilemmaChoice": "歐元區 21 國（2026-01-01 起）共享貨幣政策與浮動歐元匯率，但波蘭、匈牙利、瑞典等 6 個非歐元成員國仍保留各自央行與匯率波動空間。",
    "dollarCycleImpact": "2022 年俄烏能源衝擊疊加美歐息差一度令歐元跌破 1 算平價，推高以美元計價的液化天然氣進口帳單；ECB 隨後果斷加息至 4.00% 才穩住歐元，代價是歐元區內南北成員國債息分化。",
    "reserveAndBuffer": "歐元佔全球外匯儲備約兩成，ECB 與聯儲局擁有常設無限額貨幣互換線，因此無須囤積龐大美元儲備（歐盟加權儲備佔 GDP 僅約 6.8%，主要為各國黃金頭寸）。"
  },
  "IDN": {
    "policy_rate_pct": seriesByEconomy["IDN"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["IDN"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "有管理浮動 · DHE 外匯留存新規 · 重視「三重干預」",
    "trilemmaChoice": "維持開放資本帳以吸引外資債券與鎳業投資，同時透過印尼央行 (BI)「三重干預」（即期、國內無本金交割遠期 DNDF、國債市場）抑制印尼盾急貶。",
    "dollarCycleImpact": "即使印尼本地 CPI 通脹僅 2–3%，BI 仍於 2024 年被迫維持 6.00% 高息以防止美印息差收窄觸發外資拋售國債並推升進口燃油與糧食補貼成本。",
    "reserveAndBuffer": "外匯儲備約 1,500 億美元（佔 GDP 11%），並立法強制要求天然資源出口商把至少三成外匯收益留在國內銀行至少三個月，強迫補充在岸美元流動性。"
  },
  "MEX": {
    "policy_rate_pct": seriesByEconomy["MEX"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["MEX"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "完全自由浮動 · 高息「超級披索」 · 北美貿易整合",
    "trilemmaChoice": "拉美少數實行高度自由浮動＋完全開放資本帳＋獨立央行 (Banxico) 的經濟體，墨西哥披索成為全球交易最活躍的新興市場流動性代表貨幣。",
    "dollarCycleImpact": "2022–2023 年 Banxico 把利率維持在比美國高約 600 基點的 11.25%，加上僑匯與近岸設廠美元流入，一度催生逆勢升值的「超級披索」；然而高息亦壓抑本土中小企擴張。",
    "reserveAndBuffer": "外匯儲備逾 2,200 億美元（佔 GDP 約 12.6%），並持有 IMF 靈活信貸額度 (FCL) 作額外防線；但 2024 年司法改革與關稅威脅曾迅速觸發披索急跌逾 15%。"
  },
  "SAU": {
    "policy_rate_pct": seriesByEconomy["SAU"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["SAU"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "固定美元聯繫匯率 (3.75 里亞爾) · 石油美元錨",
    "trilemmaChoice": "自 1986 年起將里亞爾固定掛鈎 3.75 兌 1 美元，以換取原油出口收入穩定與金融可信度，沙地央行 (SAMA) 回購利率原則上隨聯儲局同步上落。",
    "dollarCycleImpact": "聯儲局加息令沙地非石油私營企業與房貸承受較高融資成本，同時推動主權財富基金 (PIF) 擴大海外發債與本土流動性管理；不過油價高企時經常帳順差可直接支撐經濟。",
    "reserveAndBuffer": "外匯儲備逾 4,300 億美元（佔 GDP 約四成），加上 PIF 龐大主權資產，使聯繫匯率具備極強抗衝擊能力；近年亦探討部分非西方原油貿易試水多幣種結算，但短期仍以美元為主。"
  },
  "ZAF": {
    "policy_rate_pct": seriesByEconomy["ZAF"]["policy_rate_pct"],
    "rateMissing": null,
    "fx_reserves_gdp_pct": seriesByEconomy["ZAF"]["fx_reserves_gdp_pct"],
    "resMissing": null,
    "regimeBadge": "自由浮動 · 獨立儲備銀行 (SARB) · 經常帳避險風向標",
    "trilemmaChoice": "實行自由浮動匯率＋高度獨立的南非儲備銀行 (SARB) 通脹目標制，輔以對本國機構投資者的海外資產比例上限管理資本外流速度。",
    "dollarCycleImpact": "蘭特作為全球高貝塔 (High-Beta) 商品貨幣，每逢美息高企或國內停電惡化即出現劇烈貶值，迫使 SARB 維持 7.75–8.25% 高息以壓抑輸入性燃料與糧食通脹，壓抑本已疲弱的經濟增長。",
    "reserveAndBuffer": "官方儲備約 630 億美元（佔 GDP 約 16%），且多數國債以本土蘭特計價並由本地退休基金承接，減輕外幣主權違約風險，卻令政府借貸成本長期高企。"
  }
};

export { MONETARY_FX_DATA };


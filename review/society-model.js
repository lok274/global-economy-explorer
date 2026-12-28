// Each lens supplies a question and a measurable context. The latter cannot identify a policy effect.
import {INDICATORS,ECONOMIES} from './simple-query.js';
import {comparable} from './trend-model.js';
import {value,growth,inflation} from './benchmark-model.js';

export const lenses={
 148:{
  title:'企業集團、壟斷與經濟權力',examples:['KOR','JPN','VNM','IRL'],
  question:'出口和產值增加，供應商及員工能否分享到收益？',
  mechanism:'先分開家族控制、交叉持股和買家集中。長約能穩定訂單，也可能提高轉換客戶的成本。比較同業不同客戶集中度的分判商，查實收單價、付款期及工資。',
  limits:'工業包括建造業。產值與就業比重的比值只能描述產業結構。判斷壟斷還要界定市場、核對企業市佔、最終控制人和新企業進入成本。',
  indicators:['NV.IND.TOTL.ZS','SL.IND.EMPL.ZS','NV.IND.MANF.ZS','NE.EXP.GNFS.ZS'],
  calculation:'工業增加值佔 GDP 比重 ÷ 工業就業佔比',unit:'倍',derive:(a,b)=>b>0?a/b:null
 },
 149:{
  title:'房地產、土地制度與住屋負擔',examples:['HKG','CHN','SGP','GBR'],
  question:'土地何時變成可入住的房屋？租戶、準買家和供款人如何分擔成本？',
  mechanism:'由土地批出、動工、竣工追到入伙。若首期靠家庭資助，收入相近的青年也可能在不同年齡置業。另按租住類別核對租金、面積和輪候時間。',
  limits:'私人信貸包括企業貸款，固定資本形成亦包含設備。兩者都不是樓價或住屋負擔指數。請另查同區成交、住戶收入及按揭條件。',
  indicators:['FS.AST.PRVT.GD.ZS','NE.GDI.FTOT.ZS','NE.CON.PRVT.ZS','SP.URB.TOTL.IN.ZS']
 },
 150:{
  title:'貧富差距、財富集中與階級流動',examples:['USA','NAM','NPL','ZAF'],
  question:'人均產出增加時，收入分布和跨代機會也有改善嗎？',
  mechanism:'工資是流量，物業、存款扣除負債後才是淨財富。比較相同年齡的租戶和業主，分開遺產、首期資助與勞動收入，再按父母收入分組追蹤子女成年後的收入位置。',
  limits:'堅尼系數可按收入或消費計算，並不量度財富集中或代際流動。各地貧窮線有別，僅看同一地區的變動，先核對調查方法。',
  indicators:['SI.POV.GINI','NY.GDP.PCAP.KD','SI.POV.NAHC','SL.EMP.VULN.ZS'],
  policyIndicator:'NY.GDP.PCAP.KD',
  calculation:'同年對照堅尼系數與實質人均 GDP'
 },
 151:{
  title:'教育競爭與跨代不平等',examples:['FIN','HUN','BGD','LAO'],
  question:'離開小學後，家庭背景會否影響繼續升學的機會？',
  mechanism:'從學位分配、交通、補習費和家庭照顧責任入手。按父母教育程度和同一入學年份追蹤升班、離校及考試成績，再看學費支援是否改善低收入組的出席率。',
  limits:'同年的小學及初中完成率並非同一屆學生，差值不是輟學率。毛入學率可超過 100%。學歷擴張亦不保證就業或收入流動。',
  indicators:['SE.PRM.CMPT.ZS','SE.SEC.CMPT.LO.ZS','SE.TER.ENRR','SE.XPD.TOTL.GD.ZS'],
  policyIndicator:'SE.TER.ENRR',
  calculation:'小學完成率 − 初中完成率',unit:'個百分點',derive:(a,b)=>a-b
 },
 152:{
  title:'少子化、婚姻與家庭結構',examples:['KOR','ITA','CAN','IND'],
  question:'推遲成家、照顧長者和生育決定如何互相影響？',
  mechanism:'一方退出職場可減少眼前的照顧費，亦可能損失年資和退休保障。按出生世代、初婚年齡、婚姻狀況、育兒假資格和托兒名額，分開追蹤首胎與再生育。',
  limits:'自然增減不包括淨遷移。總和生育率按當年各年齡生育率合成，不能據此推定一代人最終的子女數，更不能代替婚姻登記。',
  indicators:['SP.DYN.CBRT.IN','SP.DYN.CDRT.IN','SP.DYN.TFRT.IN','SP.POP.65UP.TO.ZS','SL.TLF.CACT.FE.ZS'],
  calculation:'粗出生率 − 粗死亡率',unit:'人／每千人口',derive:(a,b)=>a-b
 },
 153:{
  title:'勞工權益、工時與就業分層',examples:['ESP','QAT','MAC','KHM'],
  question:'失業下降後，哪些人仍面對短工時、欠薪或無保障的工作？',
  mechanism:'分開僱員、自僱、無酬家屬及外判工人。工時上限可減少過勞，也可能令依靠加班的家庭月入減少。應同時查實際工時、時薪、實收月薪及執法覆蓋。',
  limits:'整體勞動人口包括青年。脆弱就業是按就業身份劃分，不等於遭受侵權。非正規僱用、非正式工作及短期合約也不能互換。',
  indicators:['SL.UEM.1524.ZS','SL.UEM.TOTL.ZS','SL.EMP.VULN.ZS','SL.EMP.WORK.ZS','SL.UEM.TOTL.FE.ZS','SL.UEM.TOTL.MA.ZS'],
  calculation:'青年失業率 − 整體失業率',unit:'個百分點',derive:(a,b)=>a-b
 },
 154:{
  title:'政商關係與公共資源分配',examples:['NOR','TLS','KWT','NGA'],
  question:'誰取得公共合約，誰真正享用得到公共服務？',
  mechanism:'由預算、招標、投標家數、最終受益人到交付成果逐步核對。單一投標可能反映偏遠市場或技術門檻。比較同類合約的競投率、單價、延誤及服務覆蓋，再檢查利益申報。',
  limits:'教育和醫療開支的統計範圍可不同。支出比重不代表服務質素，不能用來指控任何企業或官員。合約關係需採購紀錄和審計文件支持。',
  indicators:['SE.XPD.TOTL.GD.ZS','SH.XPD.GHED.GD.ZS','GC.TAX.TOTL.GD.ZS','SH.XPD.OOPC.CH.ZS'],
  calculation:'同年對照政府教育與醫療開支佔 GDP 比重'
 }
};

export {comparable};
export const deltaUnit=k=>INDICATORS[k][1]==='%'?'個百分點':INDICATORS[k][1]==='指數'?'點':INDICATORS[k][1];

// Fixed-term, fully amortising monthly instalment. Principal and result share a unit.
function instalment(principal,rate,term){
 const r=rate/1200,n=term*12;
 return principal*(r?r/-Math.expm1(-n*Math.log1p(r)):1/n);
}

// Model input is expressed in years of gross income, percentage points and years.
// No currency, personal income, market rate or local law is assumed.
export function housing({multiple,deposit,rate,term,saving}){
 if(![multiple,deposit,rate,term,saving].every(Number.isFinite)||
    multiple<0.01||multiple>100||deposit<0||deposit>100||rate<0||rate>30||
    !Number.isInteger(term)||term<1||term>50||saving<0||saving>100)return null;
 const upfront=multiple*deposit/100,loan=multiple*(100-deposit)/100;
 const monthly=instalment(loan,rate,term);
 const years=upfront===0?0:saving?upfront*100/saving:null;
 if(!Number.isFinite(monthly*1200)||years!==null&&!Number.isFinite(years))return null;
 return {upfront,years,share:monthly*1200};
}

export function windowYears(a,b,min,max){
 if(![a,b,min,max].every(Number.isInteger)||a<min||a>=b||b>max||b-a>=40)return [];
 return Array.from({length:b-a+1},(_,i)=>a+i);
}

// The observation year is distinct from the publication year. The published
// values and primary sources stay in the article rows, never in WDI series.
export const caseEvidence={
 SGP:{
  kind:'span',previous:2023,year:2024,period:'10 月至 2024 年 4 月',measure:'選樓考慮因素',
  population:'受訪的 1,661 名 21 至 54 歲從未結婚的新加坡公民，登記為組屋居住者，不含業主或公開市場租戶',
  base:'各項均以該類居住者為分母，加權估算。可選多項，比例不能相加。',
  location:'建屋發展局專刊二，PDF 第 38、224 頁及第 235 頁表 6.7',
  mechanism:'可選地區增加，或讓照顧者找到既近父母又能負擔的單位。',
  limit:'調查在放寬選址前已結束。選樓意向不能證明新政策縮短了照顧路程。'
 },
 VNM:{
  kind:'waves',previous:2009,year:2023,period:'及 2023 年',measure:'全球價值鏈聯繫率',
  population:'世銀越南企業調查涵蓋的企業，按行業、規模及地區分層',
  base:'以當輪或相應規模組的企業為分母。外資持股逾 10%、採用外國授權技術、出口佔銷售至少 10% 或有進口（僅製造業），符合一項便計入。',
  location:'世銀《Viet Nam 2045》PDF 第 13、14 頁圖 S.2 及第 66 頁第 62 段',
  mechanism:'認證費用若大致固定，訂單較少的小廠平均每件產品要分攤更高成本。',
  limit:'這個比例涵蓋多種聯繫，不能量度跨國企業向本地小廠採購的金額。'
 },
 HKG:{
  year:2024,period:'全年',measure:'住宅售價及租金變幅',
  population:'香港私人住宅市場的售價及租金指數',
  base:'分別與上年末的售價和租金指數比較，採用金管局當期公布值。',
  location:'2025 年 3 月報告第 4.5 節，PDF 第 38 頁',
  mechanism:'買家若因貸款成本推遲置業，租住需求可能增加，令準買家和續租戶面對不同壓力。',
  limit:'市場指數沒有追蹤同一戶的租約或供款。年末變幅也不能用兩個全年平均指數重算。'
 },
 CHN:{
  year:2025,period:'全年',measure:'開發投資及銷售面積變幅',
  population:'全國有房地產開發經營活動的法人單位，商品房包括非住宅',
  base:'投資額及新建商品房合約建築面積，各自與經修訂的 2024 年可比總量比較。',
  location:'國家統計局 2026 年 1 月 19 日發布，表 1 及附注 1、2、6',
  mechanism:'預售減少可能拖慢資金回籠，承建商或要等候更久才收到工程款。',
  limit:'銷售面積減少不代表樓價按同一幅度下跌。判斷買家能否收樓，還要查原定交付日期及實際竣工紀錄。'
 },
 JPN:{
  year:2025,period:'4 至 9 月',measure:'成本轉嫁率',
  population:'受訪中小企等，每家最多填報三個主要客戶的交易情況',
  base:'以每項成本的增加額為分母，計算能反映在交易價格的比例。毋須轉嫁的回答不計。',
  location:'9 月輪跟進調查，PDF 第 2 頁列範圍，第 9 頁列分項',
  mechanism:'若大客戶不肯調高採購價，供應商可能先削減利潤，繼而縮小加薪空間。',
  limit:'50.0% 衡量轉嫁了多少新增勞務費。它不能告訴我們多少企業成功加價、工人加薪多少，或企業系列是否造成差異。'
 },
 KOR:{
  year:2025,period:'8 月',measure:'非正規僱員比例',
  population:'韓國全體受薪僱員，涵蓋各種企業規模和年齡層',
  base:'非正規僱員人數除以全體受薪僱員人數。官方數字保留一位小數，與 OECD 的整數約值相符。',
  location:'韓國就業形態補充調查首項結果及 OECD 第 5 章第 144 頁',
  mechanism:'訂單若有波動，部分供應商可能用短期合約調節人手，令僱員較難預算家庭開支。',
  limit:'8 月的比例不能當作全年平均、財閥內部比例或青年失業率。2019 年調查有改動，跨期比較須另核對口徑。'
 }
};

export function evidencePeriod({previous,year,period}){
 return (previous??year)+' 年'+(/^\d/.test(period)?' ':'')+period;
}

// One survey may span two calendar years. Separate waves refer only to the
// named years, even when the selected series has data throughout the gap.
function evidenceYears({kind,previous,year}){
 if(kind==='span')return Array.from({length:year-previous+1},(_,i)=>previous+i);
 return kind==='waves'?[previous,year]:[year];
}

// Only match the chosen economy's column in the validated comparison.
// An absent row is outside the window. A present row may lack a value.
export function evidenceMatch(code,rows,i){
 if(!Object.hasOwn(caseEvidence,code))return {kind:'unknown',points:[]};
 const entry=caseEvidence[code];
 const points=evidenceYears(entry).map(year=>{
  const row=rows.find(r=>r.year===year);
  const v=row?.values[i];
  const status=!row?'outside':Number.isFinite(v)?'available':'missing';
  return {year,status,value:status==='available'?v:null};
 });
 return {kind:entry.kind??'single',points};
}

// The article compares different measures. A shared WDI series is a separate
// question, even when it has the same unit or includes both observation years.
export function evidenceScope(codes,years){
 const known=codes.filter(c=>Object.hasOwn(caseEvidence,c));
 const parts=known.map(c=>{
  const entry=caseEvidence[c];
  return ECONOMIES[c]+'的'+entry.measure+'（'+evidencePeriod(entry)+'）';
 });
 const lines=[];
 if(parts.length===2){
  const differentYear=caseEvidence[known[0]].year!==caseEvidence[known[1]].year;
  lines.push(parts.join('與')+(differentYear?'的年份不同':'的統計期不同')+'，對象和分母也不同，不能把個案百分比相減或排名。');
 }else if(parts.length===1){
  const other=codes.find(c=>c!==known[0]);
  lines.push(parts[0]+'只描述該地。'+ECONOMIES[other]+'的口徑須另查原文。');
 }else lines.push('兩地個案須分別核對統計期、對象及分母。');
 if(years){
  const outside=[];
  for(const c of known){
   for(const y of evidenceYears(caseEvidence[c]))if(!years.includes(y))outside.push(ECONOMIES[c]+' '+y+' 年');
  }
  if(outside.length)lines.push('選期未涵蓋'+outside.join('、')+'的個案證據。');
 }
 return lines.join('');
}

const finite=Number.isFinite;
function change(x,y){
 return finite(x)&&finite(y)&&finite(y-x)?y-x:null;
}
function endpoints(series){
 const first=series[0],last=series.at(-1);
 return {first,last,deltas:first.values.map((v,i)=>change(v,last.values[i]))};
}

// Never pick a different "latest" year per economy. Endpoints remain the requested
// years even if a complete pair can only be found inside the interval.
export function compareSeries(dates,k,codes){
 const initial=dates[0];
 if(!initial||dates.length<2||!dates.every((d,i)=>d.year===initial.year+i&&
   d.version===initial.version&&d.uis===initial.uis)||!Object.hasOwn(INDICATORS,k)||
   codes.length!==2||!codes.every(c=>Object.hasOwn(ECONOMIES,c))||codes[0]===codes[1])throw Error('比較範圍無效');
 const rows=dates.map(d=>({year:d.year,values:codes.map(code=>value(d,k,code))}));
 const common=rows.filter(r=>r.values.every(finite));
 const edges=endpoints(rows);
 let contrast=comparable(k)&&!codes.includes('EUU')?change(edges.deltas[1],edges.deltas[0]):null;
 // Equal decimal changes can differ by a few binary rounding units after subtraction.
 if(contrast!==null){
  const scale=Math.max(...edges.first.values.map(Math.abs),...edges.last.values.map(Math.abs));
  if(Math.abs(contrast)<=4*Number.EPSILON*scale)contrast=0;
 }
 return {...edges,rows,common,contrast};
}

// Input rows come from compareSeries: consecutive years from one snapshot.
// A gap ends a run, including when matching values exist on both sides.
export function periodStudy(rows){
 let run=0,length=0,end=0;
 for(const [i,r] of rows.entries()){
  run=r.values.every(finite)?run+1:0;
  if(run>=length){length=run;end=i}
 }
 const best=length>=2?rows.slice(end+1-length,end+1):[];
 const windows=[rows,...[3,5,10].filter(n=>n<rows.length).map(n=>rows.slice(-n))]
  .map(series=>({...endpoints(series),n:series.length,common:series.filter(r=>r.values.every(finite)).length}));
 const reversed=[0,1].map(i=>windows.some(w=>w.deltas[i]>0)&&windows.some(w=>w.deltas[i]<0));
 return {best,windows,reversed};
}

// Rank changes in a common decimal unit. For example 2 → 1.9 and
// 1.9 → 1.8 are equal drops even though binary subtraction differs.
// Keep the original numbers for display and all other calculations.
function decimalUnits(rows,i){
 const parts=rows.map(r=>{
  const x=r.values[i];
  if(!finite(x))return null;
  const [text,exponent=0]=String(x).split('e');
  const [whole,fraction='']=text.split('.');
  return {digits:BigInt(whole+fraction),places:fraction.length-Number(exponent)};
 });
 const scale=Math.max(0,...parts.map(p=>p?.places??0));
 return parts.map(p=>p&&p.digits*10n**BigInt(scale-p.places));
}

// Only strict two-year rises followed by two falls (or vice versa).
// Display the most recent tied maximum absolute move. Never bridge gaps.
export function turningPoints(rows,i){
 const turns=[];
 const units=decimalUnits(rows,i);
 let largest,maximum=0n,run=0,previous=0;
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  const d=b.year===a.year+1?change(a.values[i],b.values[i]):null;
  if(!d){run=previous=0;continue}
  const magnitude=d>0?units[j]-units[j-1]:units[j-1]-units[j];
  if(magnitude>=maximum){maximum=magnitude;largest={year:b.year,d}}
  const sign=Math.sign(d);
  if(Math.sign(run)!==sign){previous=run;run=0}
  run+=sign;
  if(Math.abs(run)===2&&Math.abs(previous)>=2){
   const r=rows[j-2];
   turns.push({year:r.year,peak:sign<0,value:r.values[i]});
  }
 }
 return {largest,turns};
}

export const welfareKeys=[growth,'NY.GDP.PCAP.KD.ZG','SL.UEM.TOTL.ZS',inflation];
export function welfareRows(dates,code){
 return dates.map((date,i)=>{
  const values=welfareKeys.map(k=>value(date,k,code));
  const prior=dates[i-1];
  const signals=values.slice(1).map((x,j)=>{
   if(!finite(values[0])||!finite(x))return null;
   if(!j)return values[0]>0&&x<=0;
   const base=prior?.year===date.year-1?value(prior,welfareKeys[j+1],code):null;
   return finite(base)?values[0]>0&&x>base:null;
  });
  return {year:date.year,values,signals};
 });
}

// Scores are deliberately not constructed. Both inputs must exist for both
// economies in the same year. Each result can be traced to its component pair.
export function pairedContext(dates,lens,codes){
 if(!lens.calculation)return null;
 const [a,b]=lens.indicators,rows=[];
 for(const d of dates){
  const inputs=codes.map(c=>[value(d,a,c),value(d,b,c)]);
  if(!inputs.every(pair=>pair.every(finite)))continue;
  const results=lens.derive?inputs.map(pair=>lens.derive(...pair)):null;
  if(results&&!results.every(finite))continue;
  rows.push({year:d.year,inputs,values:results});
 }
 return rows;
}

// Symmetric two-year means use complete windows only. The intervention year
// itself is excluded. These are descriptive differences, not treatment effects.
export function policyWindow(dates,k,{year,code}){
 const years=[year-2,year-1,year+1,year+2];
 const values=years.map(y=>{
  const d=dates.find(row=>row.year===y);
  return d?value(d,k,code):null;
 });
 const missing=years.filter((_,i)=>!finite(values[i]));
 if(missing.length)return {years,values,missing};
 const [a,b,c,d]=values,before=a/2+b/2,after=c/2+d/2;
 return {years,values,missing,before,after,delta:change(before,after)};
}

// Independent illustrations in nominal HKD. No survey medians or user records
// feed the examples. Each shock changes one input at the same point in time.
export const shocks={
 price:{label:'樓價下跌',unit:'%',start:10,max:50},
 rate:{label:'按揭年利率上升',unit:'個百分點',start:1,max:10},
 wage:{label:'工資上升',unit:'%',start:5,max:50}
};
export function householdImpact(kind,amount){
 if(typeof kind!=='string'||!Object.hasOwn(shocks,kind)||!finite(amount)||
    amount<0||amount>shocks[kind].max||Number(amount.toFixed(2))!==amount)return null;
 const price=6000000,debt=4800000,rate=3,term=20;
 const basisPoints=Math.round(amount*100);
 const market=kind==='price'?price*(10000-basisPoints)/10000:price;
 const interest=kind==='rate'?rate+amount:rate;

 function budget(income,before,after){
  const next=kind==='wage'?income*(10000+basisPoints)/10000:income;
  return {income,next,before,after,share:before/income*100,newShare:after/next*100};
 }
 // New buyers finance 70% of the new price. Repricing a home does not
 // change existing principal. Keep rents fixed until lease/rent review.
 return {
  buyer:{...budget(50000,instalment(price*.7,rate,term),instalment(market*.7,interest,term)),
   deposit:price*.3,newDeposit:market*.3},
  owner:{...budget(50000,instalment(debt,rate,term),instalment(debt,interest,term)),
   equity:price-debt,newEquity:market-debt},
  tenant:budget(40000,14000,14000),
  public:budget(20000,2500,2500)
 };
}

// All measures below are shares. Align every cell to the same two economies
// and the same years before describing any structural difference.
export const structures=[
 ['產業與出口',['NV.IND.MANF.ZS','NE.EXP.GNFS.ZS','SL.IND.EMPL.ZS'],
  '產值、就業和出口的分母各異。製造業佔比無法顯示個別企業的控制權。'],
 ['住屋與資金',['FS.AST.PRVT.GD.ZS','NE.GDI.FTOT.ZS','NE.CON.PRVT.ZS'],
  '私人信貸包含企業貸款。這些比例只反映資金用途的背景，判斷住屋負擔另需家庭租金和收入。'],
 ['人口與照顧',['SP.POP.0014.TO.ZS','SP.POP.65UP.TO.ZS','SL.TLF.CACT.FE.ZS'],
  '勞動參與取決於就學、就業機會和照顧安排。同期變化不能確定因果。'],
 ['青年與就業',['SL.UEM.1524.ZS','SL.UEM.TOTL.ZS','SL.EMP.VULN.ZS'],
  '青年已計入整體勞動人口。失業率不涵蓋退出勞動市場的青年。'],
 ['醫療與公共開支',['SH.XPD.GHED.GD.ZS','SH.XPD.CHEX.GD.ZS','SH.XPD.OOPC.CH.ZS'],
  '自付比例的分母為醫療開支。每戶負擔還取決於服務使用量及保障範圍。']
];
export function compareStructure(dates,codes,theme){
 if(!Number.isInteger(theme)||!structures[theme])throw Error('結構主題無效');
 const keys=structures[theme][1];
 const series=keys.map(k=>compareSeries(dates,k,codes).rows);
 const common=dates.filter((_,i)=>series.every(rows=>rows[i].values.every(finite)));
 const first=common[0],last=common.at(-1);
 function point(d,k){
  const values=codes.map(c=>value(d,k,c));
  return {values,gap:codes.includes('EUU')?null:change(values[1],values[0])};
 }
 const rows=last?keys.map(k=>{
  const start=point(first,k),end=point(last,k);
  return {k,start,end,shift:first===last?null:change(start.gap,end.gap)};
 }):[];
 return {common,first,last,rows};
}

export const cpi='FP.CPI.TOTL',gniPPP='NY.GNP.PCAP.PP.CD';
// Compare changes within each economy. Never treat two CPI levels as a
// price-level ratio across currencies. Use only the requested endpoints.
export function livingCosts(dates,codes){
 const {rows,first,last}=compareSeries(dates,cpi,codes);
 const ppp=compareSeries(dates,gniPPP,codes).common.at(-1);
 const series=codes.map((code,i)=>{
  const base=first.values[i];
  const trend=rows.map(({year,values})=>{
   const x=values[i],v=x/base*100;
   return {year,value:base>0&&x>0&&finite(v)&&v>0?v:null};
  });
  return {code,base,end:last.values[i],trend};
 });
 return {series,ppp};
}
export function budgetAtPrices(base,end,expense,growth){
 if(![base,end,expense,growth].every(finite)||base<=0||end<=0||
    expense<=0||expense>1e9||growth< -100||growth>500||
    [expense,growth].some(x=>Number(x.toFixed(2))!==x))return null;
 const ratio=end/base;
 const cost=expense*ratio,price=(ratio-1)*100,power=(100+growth)/ratio-100;
 if(!(cost>0)||![cost,price,power].every(finite))return null;
 return {cost,price,power:Math.abs(power)<1e-10?0:power};
}

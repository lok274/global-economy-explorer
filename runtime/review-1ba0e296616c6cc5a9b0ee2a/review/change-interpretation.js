import {changeFor,latestPair,observed,ratioChange,markComparisonYears} from './change-model.js';
import {comparisonDOM} from './comparison-ui.js';
import {INDICATORS} from './simple-query.js';
import {labourChange,renderLabour} from './labour-change.js';

const delta=([start,end])=>end-start;
const sum=values=>values.reduce((a,b)=>a+b,0);
const ageNames=['0–14 歲','15–64 歲','65 歲及以上'];
const valid=(code,row,kind)=>observed(row)&&(
 code==='SP.POP.TOTL'?row.value>0:
 (kind==='labour'||/^SP\.POP\.\d/.test(code))?row.value>=0&&row.value<=100:
 code==='SP.POP.GROW'||row.value>=0);

export async function changeSeries(indicator,results,read){
 const {codes}=changeFor(indicator);
 // Check the entire chart first. Its failed series can be the last operand.
 for(const code of codes){
  const result=results.get(code);
  if(result?.status==='rejected')throw result.reason;
 }
 return Promise.all(codes.map(async code=>results.has(code)?results.get(code).value:read(code)));
}

function income([published,gdp,pop]){
 const {start,end,numerator,denominator}=ratioChange(gdp,pop);
 return {published,start,end,numerator,denominator,residual:delta(published)-(end-start)};
}
function trade([exports,imports,reported]){
 const balance=exports.map((x,i)=>x-imports[i]);
 const volume=exports.map((x,i)=>x+imports[i]);
 return {exports,imports,reported,balance,volume,fromExports:delta(exports),fromImports:-delta(imports)};
}
function people([totals,young,working,older,growth],span){
 const groups=[young,working,older].map(shares=>{
  const counts=shares.map((v,i)=>v*totals[i]/100);
  return {shares,counts};
 });
 const change=delta(totals),residual=change-sum(groups.map(g=>delta(g.counts)));
 const annual=100*Math.expm1(Math.log(totals[1]/totals[0])/span);
 return {totals,change,annual,percent:100*change/totals[0],groups,growth,residual};
}
export function interpret(indicator,series,custom){
 const option=changeFor(indicator),base=series[0];
 if(!option||!base||series.length!==option.codes.length||series.some((s,i)=>
  s.indicator!==option.codes[i]||s.economy!==base.economy||s.first!==base.first||s.last!==base.last||
  s.snapshot!==base.snapshot||s.updated!==base.updated))return {error:'資料版本或查詢範圍不同，請重新載入後再試。'};
 const {kind,unit,topic}=option;
 const rows=series.map(s=>new Map(s.rows.filter(row=>row.year>=s.first&&row.year<=s.last&&valid(s.indicator,row,kind)).map(row=>[row.year,row.value])));
 const shared=[...rows[0].keys()].filter(y=>rows.every(r=>r.has(y)));
 const years=custom||latestPair(shared);
 if(!years)return {error:'範圍內沒有連續兩年具備所有資料。可擴大年份範圍，或自訂兩個有數據的年份。'};
 if(years.length!==2||!years.every(Number.isInteger)||years[0]>=years[1])return {error:'請按先後選兩個不同的年份，才能比較變化。'};
 const missing=[];
 for(const y of years){
  rows.forEach((r,i)=>{if(!r.has(y))missing.push(y+' 年'+INDICATORS[option.codes[i]][0])});
 }
 if(missing.length)return {error:'缺少可比較數值或屬預測年份。'+missing.join('、')+'。'};
 const values=rows.map(r=>years.map(y=>r.get(y)));
 const data=kind==='labour'?labourChange(topic,values,option.codes.indexOf(indicator)):
  {income,trade,people}[kind](values,years[1]-years[0]);
 return {kind,unit,years,values,data};
}

const pretty=new Intl.NumberFormat('zh-HK',{maximumFractionDigits:2});
const signed=new Intl.NumberFormat('zh-HK',{maximumFractionDigits:2,signDisplay:'exceptZero'});
function format(n,sign=false){
 if(n!==0&&Math.abs(n)<0.005)return (n<0?'−':sign?'+':'')+Number(Math.abs(n).toPrecision(3));
 return (sign?signed:pretty).format(n);
}
const pair=(values,unit)=>values.map(v=>format(v)+unit).join(' → ');
const change=(n,unit)=>format(n,true)+(unit==='%'?'':' ')+unit;
const pp='個百分點';

export function renderChange(host,{indicator,series,years,plot,reset}){
 const {html,source,btn}=comparisonDOM(host.ownerDocument);
 const result=interpret(indicator,series,years);
 const {data:d,kind,unit,error}=result;
 const note=t=>html('p',t,'trend-note');
 function restore(){
  if(!years)return;
  const button=btn('explorer-change-reset','返回自動比較');
  button.addEventListener('click',()=>reset(null));
  host.append(button);
 }
 host.replaceChildren();
 markComparisonYears(plot,result.years);
 if(error){host.append(note(error));restore();return}
 const [first,last]=result.years;
 const headline=html('div','','explorer-metric');
 const list=html('ul','','rd-contributions');
 function summary(title,value,description){
  headline.append(html('span',title),html('strong',value),html('p',description));
 }
 function line(label,value){
  const item=html('li',label+' · ');item.append(html('b',value));list.append(item);
 }
 host.append(html('h3',first+' → '+last+' 年'),note((years?'按自訂起訖年比較':'選取資料齊全的最近連續兩年')+'，排除 F 預測值。'),headline,list);
 if(kind==='labour'){
  renderLabour(d,{summary,line,note:t=>host.append(note(t))});
 }else if(kind==='income'){
  const u=unit+'／人';
  summary('人均 GDP 變化（WDI）',change(delta(d.published),u),pair(d.published,''));
  line('GDP 總額貢獻',change(d.numerator,u));
  line('人口貢獻',change(d.denominator,u));
  line('重算變化',change(d.end-d.start,u));
  const gap=Math.abs(d.residual)<1e-8?0:d.residual;
  host.append(note('人均 GDP ＝ GDP 總額 ÷ 總人口。分別先換總額和先換人口，再將兩種次序的各項貢獻取平均。'),
   note(gap===0?'重算結果與 WDI 公布的變化一致。':'WDI 公布變化減去重算變化為 '+change(gap,u)+'，可能涉及口徑或捨入差異。'));
 }else if(kind==='trade'){
  const share=unit==='佔 GDP 比重';
  const scale=!share&&Math.max(...d.volume)>=1e8?1e8:1;
  const u=share?pp:scale>1?'億美元':unit;
  const amount=n=>change(n/scale,u);
  const suffix=share?'%':' '+u;
  const state=x=>x>0?'順差':x<0?'逆差':'平衡';
  summary('貨物及服務貿易差額變化'+(share?'（佔 GDP 比重）':''),amount(delta(d.balance)),
   d.balance.map(x=>state(x)+' '+format(Math.abs(x)/scale)+suffix).join(' → '));
  line('出口變化',amount(d.fromExports));
  line('進口變化',amount(delta(d.imports)));
  line('進口對差額的貢獻',amount(d.fromImports));
  line('進出口總額變化',amount(delta(d.volume)));
  if(d.reported)line('WDI 公布貿易佔比變化',change(delta(d.reported),pp));
  host.append(note('差額＝出口減進口。進口增加會令差額減少。總額則是出口加進口。'+(share?'各項均以當年 GDP 為分母。':'金額以現價美元計算。')));
 }else{
  summary('總人口增減',change(d.change,'人'),pair(d.totals,' 人')+'，期內增幅 '+change(d.percent,'%'));
  line('期內年均複合增長率',change(d.annual,'%'));
  if(d.growth){
   line('年度人口增長率',pair(d.growth,'%'));
   line('增長率變化',change(delta(d.growth),pp));
   host.append(note('WDI 年度增長率按該年與上年年中人口的自然對數差計算。期內增幅及年均複合增長率則按起訖人口計算。'));
  }
  const ages=html('div');
  d.groups.forEach(({shares,counts},i)=>{
   const card=html('p','','explorer-metric');
   card.append(html('b',ageNames[i]+' · '+change(delta(shares),pp)),html('br'),html('span',pair(shares,'%')+'，人數約變動 '+change(Math.round(delta(counts)),'人')));
   ages.append(card);
  });
  const rounded=sum(d.groups.map(g=>Math.round(delta(g.counts))));
  host.append(ages,note('分組人數以總人口乘年齡佔比估算。總人口變化減去三組顯示值為 '+change(d.change-rounded,'人')+'，可受捨入和統計口徑影響。'));
 }
 const details=html('details','','explorer-settings');
 details.append(html('summary','查看原值及來源'),note('世界銀行 WDI · 更新 '+(series[0].updated||'日期未提供')+
  (series[0].snapshot?' · 快照 '+series[0].snapshot.slice(0,12):'')));
 series.forEach((s,i)=>{
  const [name,measure]=INDICATORS[s.indicator],p=html('p');
  const link=source(s);link.textContent=name+' ↗';
  p.append(link,html('br'),html('span',result.values[i].join(' → ')+' '+measure));
  details.append(p);
 });
 host.append(note('以上是算術拆解，不能單憑數值判斷成因。顯示值經捨入。'),details);
 restore();
}

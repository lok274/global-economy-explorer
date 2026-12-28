// WDI supplies percentages, so changes and contributions are in percentage points.
const delta=([a,b])=>b-a;
const labels={
 employment:['就業人口比率','勞動參與率','整體失業率'],
 youth:['青年失業率','整體失業率'],
 gender:['女性失業率','男性失業率'],
 sector:['農業','工業','服務業'],
 status:['受薪工作者','脆弱就業']
};

export function labourChange(topic,values,selected){
 const rates=values.map((pair,i)=>({label:labels[topic][i],pair,change:delta(pair)}));
 const result={topic,rates,selected};
 if(topic==='employment'){
  const [published,p,u]=values;
  // Split the interaction evenly by averaging the two possible orders.
  const calculated=p.map((v,i)=>v*(1-u[i]/100));
  const participation=delta(p)*(1-(u[0]+u[1])/200);
  const unemployment=-delta(u)*(p[0]+p[1])/200;
  return {...result,calculated,participation,unemployment,residual:delta(published)-delta(calculated)};
 }
 if(topic==='youth'||topic==='gender'){
  const gap=values[0].map((v,i)=>v-values[1][i]);
  return {...result,gap,signedChange:delta(gap),widthChange:delta(gap.map(Math.abs))};
 }
 if(topic==='sector'){
  const totals=[0,1].map(i=>values.reduce((sum,pair)=>sum+pair[i],0));
  return {...result,totals};
 }
 // Paid and vulnerable employment are separate measures, not complements.
 return result;
}

const number=new Intl.NumberFormat('zh-HK',{maximumFractionDigits:3});
const precise=new Intl.NumberFormat('zh-HK',{maximumFractionDigits:6});
function display(value,signed=false,detail=false){
 const n=Math.abs(value)<1e-10?0:value;
 const digits=detail||Math.abs(n)<0.005?precise:number;
 const text=n!==0&&Math.abs(n)<0.000001?Math.abs(n).toPrecision(3):digits.format(Math.abs(n));
 return (n<0?'-':signed&&n>0?'+':'')+text;
}
const points=(v,detail=false)=>display(v,true,detail)+' 個百分點';
const pair=(values,detail=false)=>values.map(v=>display(v,false,detail)+'%').join(' → ');

export function renderLabour(data,{summary,line,note}){
 const {topic,rates,selected}=data;
 const showRate=r=>line(r.label,pair(r.pair)+'（'+points(r.change)+'）');
 if(topic==='employment'){
  const [employment,participation,unemployment]=rates;
  summary('就業人口比率變化',points(employment.change),pair(employment.pair));
  line('勞動參與率貢獻',points(data.participation));
  line('失業率貢獻',points(data.unemployment));
  line('勞動參與率',pair(participation.pair));
  line('整體失業率',pair(unemployment.pair));
  line('重算變化',points(delta(data.calculated),true));
  line('公布變化減重算變化',points(data.residual,true));
  note('就業人口比率＝勞動參與率 ×（1 − 失業率）。以 15 歲及以上人口為基礎，將兩種計算次序的貢獻取平均。公布值與重算值可能有捨入差異。');
 }else if(topic==='youth'||topic==='gender'){
  const youth=topic==='youth',width=data.widthChange;
  const direction=Math.abs(width)<1e-10?'不變':(width>0?'擴大 ':'收窄 ')+display(Math.abs(width))+' 個百分點';
  const order=youth?'青年減整體':'女性減男性';
  summary((youth?'青年與整體':'男女')+'失業率差距',direction,
   order+'（百分點）'+data.gap.map(v=>display(v,true)).join(' → '));
  rates.forEach(showRate);
  line(order+'的變化',points(data.signedChange));
  note(youth?'青年指 15 至 24 歲的勞動人口。整體失業率也包括青年。':'女性和男性失業率分別以該組的勞動人口為分母。');
  note('差距按絕對值比較。帶正負號的差額表示哪一組失業率較高。');
 }else{
  const focus=rates[selected];
  summary(focus.label+'佔總就業比重變化',points(focus.change),pair(focus.pair));
  rates.forEach((rate,i)=>{if(i!==selected)showRate(rate)});
  if(topic==='sector'){
   line('三個產業合計',pair(data.totals,true));
   note('按原值加總，保留與 100% 的差異。比重上升不一定代表就業人數增加。');
  }else{
   note('脆弱就業包括自營工作者（沒有僱員）及無酬家庭從業員。兩項比重各以總就業人數為分母，不必合計為 100%。');
  }
 }
 note('以上比率採用國際勞工組織（ILO）模型估計。');
}

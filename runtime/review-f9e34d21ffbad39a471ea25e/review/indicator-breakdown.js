import {comparisonBar} from './chart-presentation.js';
import {comparisonDOM} from './comparison-ui.js';
import {commonYears} from './indicator-model.js';
import {INDICATORS} from './simple-query.js';

const groups=[
 ['population-structure','人口年齡結構','各組佔同年總人口的比例。',[
  ['SP.POP.0014.TO.ZS','0–14 歲'],['SP.POP.1564.TO.ZS','15–64 歲'],['SP.POP.65UP.TO.ZS','65 歲及以上']]],
 ['trade-flows','貨物及服務進出口','以當年美元比較同年兩項流量。所選年份共用同一刻度。',[
  ['NE.EXP.GNFS.CD','出口'],['NE.IMP.GNFS.CD','進口']],'美元'],
 ['unemployment-by-sex','女性與男性失業率','各比率以該組勞動人口為分母，屬 ILO 模型估計。',[
  ['SL.UEM.TOTL.FE.ZS','女性'],['SL.UEM.TOTL.MA.ZS','男性']]],
 ['employment-sectors','按產業劃分的就業','各組佔同年總就業的比例，屬 ILO 模型估計。',[
  ['SL.AGR.EMPL.ZS','農業'],['SL.IND.EMPL.ZS','工業'],['SL.SRV.EMPL.ZS','服務業']]],
 ['gdp-sectors','按產業劃分的 GDP 增加值','各組以 GDP 為分母。三組合計可能與 GDP 有差額。',[
  ['NV.AGR.TOTL.ZS','農林漁業'],['NV.IND.TOTL.ZS','工業（包括建造業）'],['NV.SRV.TOTL.ZS','服務業']]],
 ['basic-services','基本飲用水及衛生設施','各比率表示同年使用該服務的人口佔比。',[
  ['SH.H2O.BASW.ZS','基本飲用水'],['SH.STA.BASS.ZS','基本衛生設施']]],
 ['immunization','兒童疫苗接種率','以 12–23 個月兒童為分母，分別顯示兩種疫苗的覆蓋率。',[
  ['SH.IMM.IDPT','白喉、百日咳、破傷風'],['SH.IMM.MEAS','麻疹']]],
 ['land-use','農業用地及森林面積','各比率以土地面積為分母。兩項分類各自呈現。',[
  ['AG.LND.AGRI.ZS','農業用地'],['AG.LND.FRST.ZS','森林面積']]]
];
const shares=[
 'SP.URB.TOTL.IN.ZS','SP.POP.TOTL.FE.ZS','IT.NET.USER.ZS','EG.ELC.ACCS.ZS','EG.ELC.ACCS.RU.ZS',
 'EG.FEC.RNEW.ZS','EG.ELC.RNEW.ZS','EG.ELC.FOSL.ZS','SE.ADT.LITR.ZS','SH.XPD.OOPC.CH.ZS',
 'SL.UEM.TOTL.ZS','SL.UEM.1524.ZS','SL.TLF.CACT.ZS','SL.TLF.CACT.FE.ZS','SL.EMP.TOTL.SP.ZS',
 'SL.EMP.WORK.ZS','SL.EMP.VULN.ZS'
];
const byIndicator=new Map();
for(const [id,title,description,bands,unit='%'] of groups){
 const presentation={id,title,description,bands,unit,codes:bands.map(([code])=>code)};
 for(const code of presentation.codes)byIndicator.set(code,presentation);
}
for(const code of shares){
 const [title]=INDICATORS[code];
 byIndicator.set(code,{id:'indicator-share',title,description:'所選年份的比率。',bands:[[code,title]],unit:'%',codes:[code]});
}
export const breakdownFor=code=>byIndicator.get(code);
const number=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:2});
const PART_COLORS=['#155868','#946031','#526b85'];
const STACKED=new Set(['population-structure','employment-sectors']);

export function renderIndicatorBreakdown(host,presentation,series){
 const {html,svg,select,source}=comparisonDOM(host.ownerDocument);
 const {id,description,bands,unit}=presentation;
 const percent=unit==='%',byCode=new Map(series.map(result=>[result.indicator,result]));
 const validSeries=series.map(result=>({...result,rows:result.rows.filter(row=>Number.isFinite(row.value)&&row.value>=0&&(!percent||row.value<=100))}));
 const years=commonYears(validSeries).reverse();
 if(!years.length){
  host.replaceChildren(html('p',series.length>1?'所選範圍沒有各組皆具可繪製數值的共同非 F 年份。':'所選範圍沒有可繪製的非 F 數值。'));
  return;
 }
 const maximum=percent?100:Math.max(1,...validSeries.flatMap(result=>result.rows.filter(row=>years.includes(row.year)).map(row=>row.value)));
 const year=select(id+'-year',series.length>1?'共同年份':'查看年份',years.map(value=>[String(value),value+' 年']));
 year.s.value=String(years[0]);
 const list=html('ul'),sources=html('details'),note=html('p','','trend-note'),graphic=html('div'),suffix=percent?'%':' '+unit;
 sources.append(html('summary','圖表原始來源'));
 for(const [code,label] of bands){
  const row=html('p',label+' · ');
  row.append(source(byCode.get(code)));sources.append(row);
 }
 host.replaceChildren(year.l,note,graphic,list,sources);
 function draw(){
  const values=bands.map(([code])=>byCode.get(code).rows.find(row=>row.year===Number(year.s.value)).value);
  const stacked=STACKED.has(id)&&Math.abs(values.reduce((total,value)=>total+value,0)-100)<0.05;
  const scale=stacked?'堆疊長條全長為 100%。':percent?'每列長條以 100% 為滿格。':'刻度為 0 至 '+number.format(maximum)+suffix+'。';
  note.textContent=description+scale;
  graphic.replaceChildren();
  if(stacked){
   const graph=svg('svg',{viewBox:'0 0 100 8','aria-hidden':'true'});
   let left=0;
   values.forEach((value,index)=>{
    graph.append(svg('rect',{x:left,y:0,width:value,height:8,fill:PART_COLORS[index],stroke:'#fff','stroke-width':.4}));
    left+=value;
   });
   graphic.append(graph);
  }
  list.replaceChildren(...bands.map(([,label],index)=>{
   const value=values[index];
   const item=html('li'),text=html('strong',label+' · '+number.format(value)+suffix);
   text.title=String(value)+suffix;
   item.append(text);
   if(stacked)item.style.color=PART_COLORS[index];
   else item.append(comparisonBar(svg,0,value/maximum,{width:260,isZero:value===0}));
   return item;
  }));
 }
 year.s.addEventListener('change',draw);
 draw();
}

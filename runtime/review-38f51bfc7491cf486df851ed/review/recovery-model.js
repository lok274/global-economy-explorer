import {membersFor,value} from './benchmark-model.js';

export const metrics=['NY.GDP.MKTP.KD','NY.GDP.PCAP.KD','SL.UEM.TOTL.ZS','SL.EMP.TOTL.SP.ZS'];
export const events=[[1996,'亞洲金融風暴'],[2007,'全球金融危機'],[2019,'新冠疫情']];
export const rate=k=>k===metrics[2]||k===metrics[3];
const direction=k=>k===metrics[2]?-1:1;
export const valid=(v,k)=>Number.isFinite(v)&&(rate(k)?v>=0&&v<=100:v>0);
// Individual rates have up to three decimals. Remove subtraction noise before ranking.
const change=(v,b,k,code)=>rate(k)?(code==='EUU'?v-b:Number((v-b).toFixed(12))):(v/b-1)*100;
function check(series,k){
 const a=series[0];
 if(!metrics.includes(k)||series.length<2||!Number.isInteger(a.year)||
  !series.every((d,i)=>d.year===a.year+i&&d.version===a.version&&d.uis===a.uis))throw Error('時段或版本不符');
}

export function assess(series,k,code){
 check(series,k);
 const levels=series.map(d=>value(d,k,code));
 if(levels.some(v=>!valid(v,k)))return null;
 const start=levels[0],dir=direction(k);
 let worst=0,worstYear=series[0].year,drop=0,dropYear=null;
 let onset=null,recovered=null,second=null,relapse=null,rebound=false;
 const points=[];
 for(const [i,v] of levels.entries()){
  const year=series[i].year,base=change(v,start,k,code),annual=i?change(v,levels[i-1],k,code):null;
  if(!Number.isFinite(base)||i&&!Number.isFinite(annual))return null;
  points.push({year,raw:v,base,annual,value:rate(k)?v:v/start*100});
  if(dir*base<dir*worst){worst=base;worstYear=year}
  if(i&&dir*annual<dir*drop){drop=annual;dropYear=year}
  const adverse=dir*(v-start)<0;
  if(onset===null){
   if(adverse)onset=year;
   continue;
  }
  if(recovered===null&&!adverse)recovered=year;
  if(recovered!==null&&adverse&&relapse===null)relapse=year;
  if(dir*annual>0)rebound=true;
  if(rebound&&dir*annual<0&&second===null)second=year;
 }
 return {code,points,shock:onset===series[1].year,change:points[1].base,worstYear,worst,dropYear,drop,
  onset,recovered,years:recovered===null?null:recovered-onset,second,relapse,below:dir*(levels.at(-1)-start)<0};
}

// The baseline determines peers. Ranking and recovery use different denominators.
export function compareRecovery(series,k,c,mode='global'){
 check(series,k);
 const members=membersFor(series[0],c,mode),rows=[],missing=[];
 for(const code of members){
  const p=assess(series,k,code);
  if(p)rows.push(p);else missing.push(code);
 }
 rows.sort((a,b)=>direction(k)*(b.change-a.change)||a.code.localeCompare(b.code,'en'));
 rows.forEach((r,i)=>{r.rank=rows.length<2?null:r.change===rows[i-1]?.change?rows[i-1].rank:i+1});
 return {members,rows,missing,impacted:rows.filter(r=>r.shock),own:rows.find(r=>r.code===c)??assess(series,k,c)};
}

export function distribution(series,impacted){
 return [...series.slice(2).map(d=>d.year),null].map(year=>({
  year,codes:impacted.filter(p=>p.recovered===year).map(p=>p.code)
 })).filter(g=>g.codes.length);
}

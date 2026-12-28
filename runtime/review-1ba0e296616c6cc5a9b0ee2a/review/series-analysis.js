// Always analyse the selected series itself, even if a related series is unavailable.
import {INDICATOR_GROUPS,INDICATORS,statusLabel} from './simple-query.js';
import {comparisonDOM} from './comparison-ui.js';
import {observed} from './change-model.js';

const fmt=new Intl.NumberFormat('zh-HK',{maximumSignificantDigits:8});
const num=n=>Math.abs(n)>0&&Math.abs(n)<1e-5?n.toExponential(3):fmt.format(n);
const sign=n=>(n>0?'+':'')+num(n);
const unitOf=k=>INDICATORS[k][1];
const difference=k=>unitOf(k)==='%'?'個百分點':unitOf(k)==='指數'?'點':unitOf(k);
function citation(s,ui){
 if(s.last-s.first<40)return ui.source(s);
 const a=ui.html('a');
 a.href='https://data.worldbank.org/indicator/'+s.indicator;
 a.target='_blank';a.rel='noopener noreferrer';
 return a;
}
const median=a=>(a[(a.length-1)>>1].value+a[a.length>>1].value)/2;

export function analyse(s,exact=false){
 const {indicator:k,first,last}=s;
 const rows=s.rows.filter(r=>r.year>=first&&r.year<=last&&observed(r));
 const a=rows[0],b=rows.at(-1),n=rows.length;
 const out={rows,a,b,n,expected:last-first+1};
 if(n<2)return out;
 const order=[...rows].sort((l,r)=>l.value-r.value);
 const steps=[];
 for(let i=1;i<n;i++){
  const r=rows[i],p=rows[i-1];
  if(r.year===p.year+1)steps.push({year:r.year,d:r.value-p.value});
 }
 const up=steps.filter(x=>x.d>0).length,down=steps.filter(x=>x.d<0).length;
 const move=steps.reduce((best,r)=>!best||Math.abs(r.d)>Math.abs(best.d)?r:best,null);
 const span=b.year-a.year;
 Object.assign(out,{low:order[0],high:order.at(-1),median:median(order),steps,up,down,move,span});
 if(exact&&(a.year!==first||b.year!==last))return out;
 out.delta=b.value-a.value;
 out.annual=out.delta/span;
 // A rate, index score, signed balance or nonpositive base is not a growth multiple.
 if(unitOf(k)!=='%'&&k!=='SI.POV.GINI'&&!/^(BN\.|BX\.KLT)/.test(k)&&rows.every(r=>r.value>0)){
  const ratio=b.value/a.value;
  out.relative=100*(ratio-1);
  out.compound=100*Math.expm1(Math.log(ratio)/span);
 }
 return out;
}

const cpi='FP.CPI.TOTL',inflation=cpi+'.ZG',deflator='NY.GDP.DEFL.KD.ZG';
export const prices=[cpi,inflation,deflator];

export function money(a,b,amount){
 if(![a,b,amount].every(v=>Number.isFinite(v)&&v>0))return null;
 const cost=amount*(b/a),power=amount*(a/b);
 return cost>0&&power>0&&Number.isFinite(cost)&&Number.isFinite(power)?{cost,power}:null;
}

function priceView(box,series,exact,ui){
 const {html}=ui;
 const [index,rate,gdp]=series;
 const {a,b,relative,compound}=analyse(index,exact);
 const note=t=>box.append(html('p',t,'trend-note'));
 box.append(html('h4','通脹與購買力'));
 if(relative!==undefined){
  const label=html('label',a.year+' 年金額（本地貨幣）'),input=html('input'),result=html('p');
  input.type='number';input.id='cpi-amount';input.step='any';input.value='10000';
  result.setAttribute('aria-live','polite');
  const amount=v=>v<0.005?num(v):v.toFixed(2);
  function update(){
   const m=money(a.value,b.value,input.valueAsNumber);
   result.textContent=m?b.year+' 年需 '+amount(m.cost)+' 才有相同購買力。同一筆錢在 '+b.year+' 年相當於 '+a.year+' 年的 '+amount(m.power)+'。':'請輸入有效正數金額。';
  }
  input.addEventListener('input',update);update();label.append(input);
  note(a.year+' → '+b.year+' 年物價累計 '+sign(relative)+'%，年均 '+sign(compound)+'%。固定金額購買力 '+sign(100*(a.value/b.value-1))+'%。');
  box.append(label,result);
 }else note('缺少兩個可用的正數 CPI 端點，無法換算金額。');
 const rates=rate.rows.filter(observed),falls=rates.filter(r=>r.value<0);
 const other=new Map(gdp.rows.filter(observed).map(r=>[r.year,r.value]));
 const same=rates.filter(r=>other.has(r.year)).at(-1);
 if(same)note(same.year+' 年消費物價通脹率 '+num(same.value)+'%，GDP 平減指數通脹率 '+num(other.get(same.year))+'%，前者減後者 '+sign(same.value-other.get(same.year))+' 個百分點。');
 if(rates.length)note('按年通脹率有值 '+rates.length+' 年，通縮 '+falls.length+' 年。'+falls.map(r=>r.year+' 年 '+num(r.value)+'%').join('、'));
 note('CPI 反映整體消費物價。金額按同一經濟體的指數比例換算，不能比較各地物價水平。');
 for(const s of series){
  const link=citation(s,ui);link.textContent=INDICATORS[s.indicator][0]+' ↗';box.append(link,html('br'));
 }
}

export function showSeries(host,s,exact){
 const ui=comparisonDOM(host.ownerDocument),{html,source}=ui;
 const k=s.indicator,[name,unit]=INDICATORS[k],d=analyse(s,exact);
 const {n,a,b,low,high,steps,move,delta}=d;
 const point=r=>r.year+' 年 '+num(r.value)+' '+unit;
 const change=v=>sign(v)+' '+difference(k);
 const note=t=>host.append(html('p',t,'trend-note'));
 host.setAttribute('data-series-analysis',k);
 host.append(html('h3','歷年走勢 · '+name));
 const forecasts=s.rows.filter(r=>r.status==='F').length;
 note(s.first+'–'+s.last+' 年 · 有值 '+n+' / '+d.expected+' 年，排除 '+forecasts+' 個預測值。缺年不補零。');
 if(!n)note('這段期間沒有可用數據。');
 else if(n===1)note('僅有 '+point(a)+'，不足以判斷趨勢。');
 else{
  if(delta===undefined)note('指定的起訖年缺值，沒有改用其他年份計算。');
  else{
   const card=html('div','','explorer-metric');
   card.append(html('span',a.year+' → '+b.year+' 年淨變化'),html('strong',change(delta)),html('p',point(a)+' → '+point(b)));
   host.append(card);
   note(d.relative===undefined?'每年平均變化 '+change(d.annual)+'。':'累計變化 '+sign(d.relative)+'%，年均複合變化 '+sign(d.compound)+'%。');
  }
  if(delta!==undefined&&k.endsWith('.KD.ZG')&&n===d.span+1){
   const growth=d.rows.slice(1).reduce((v,r)=>v*(1+r.value/100),1);
   note('把起點之後的按年變化率逐年複合，'+(k===deflator?'GDP 平減指數累計變化 ':'期內實質累計增長 ')+sign(100*(growth-1))+'%。');
  }
  const recent=steps.at(-1);
  if(recent?.year===b.year)note('最近按年變化 '+change(recent.d)+'。'+(delta*recent.d<0?'最近一年與期內的變化方向相反。':''));
  note('低位 '+point(low)+'，高位 '+point(high)+'。中位數 '+num(d.median)+' '+unit+'，末筆較中位數 '+change(b.value-d.median)+'。');
  note(move?'相連年份中，上升 '+d.up+' 次、下跌 '+d.down+' 次、持平 '+(steps.length-d.up-d.down)+' 次。最大單年變動在 '+move.year+' 年，為 '+change(move.d)+'。':'沒有相連年份，無法計算按年變化。');
 }
 if(k==='GB.XPD.RSDV.GD.ZS'&&d.rows.some(r=>r.value>100))note('有研發比重超過 100%，請核對原始來源。');
 if(k.endsWith('.ENRR'))note('毛入學率包含不同年齡學生，可能高於 100%。');
 if(name.includes('現價'))note('現價金額受價格等因素影響，不能當作實質增長。');
 const link=citation(s,ui);link.textContent='世界銀行 WDI · '+(s.updated||'原始資料')+' ↗';host.append(link);
 for(const r of d.rows.filter(x=>x.supplement))host.append(html('br'),source(s,r),html('span',r.year+' 年 · '+statusLabel(r)));
}

// Fixed subtraction order regardless of which indicator opens the comparison.
const pairs=[
 'FR.INR.LEND FR.INR.DPST','SP.DYN.CBRT.IN SP.DYN.CDRT.IN',
 'TX.VAL.MRCH.CD.WT TM.VAL.MRCH.CD.WT','NY.GNP.MKTP.CD NY.GDP.MKTP.CD',
 'NY.GDP.MKTP.KD.ZG NY.GDP.PCAP.KD.ZG','NE.GDI.TOTL.ZS NE.GDI.FTOT.ZS',
 'NY.GNS.ICTR.ZS NE.GDI.TOTL.ZS','NV.IND.TOTL.ZS NV.IND.MANF.ZS',
 'EG.ELC.ACCS.ZS EG.ELC.ACCS.RU.ZS','EG.ELC.RNEW.ZS EG.ELC.FOSL.ZS',
 'SE.PRM.ENRR SE.SEC.ENRR','SE.SEC.ENRR SE.TER.ENRR',
 'SE.PRM.CMPT.ZS SE.SEC.CMPT.LO.ZS','SH.IMM.IDPT SH.IMM.MEAS',
 'SH.STA.BASS.ZS SH.H2O.BASW.ZS','SL.TLF.CACT.FE.ZS SL.TLF.CACT.ZS',
 'SH.DYN.MORT SP.DYN.IMRT.IN','NE.CON.PRVT.ZS NE.CON.GOVT.ZS'
].map(p=>p.split(' '));

function matched(ref,s){
 if(ref.economy!==s.economy||ref.snapshot!==s.snapshot||ref.updated!==s.updated)throw Error('資料版本不同');
 return s;
}

// Honour the existing 40-year query bound, without sending new requests to WDI.
export async function history(s,query){
 const end=Number(s.fetchedAt.slice(0,4)),rows=[];
 for(let first=1960;first<=end;first+=40){
  const part=await query(s.indicator,first,Math.min(first+39,end));
  rows.push(...matched(s,part).rows);
 }
 return {...s,first:1960,last:end,rows};
}

export async function renderSeries(host,s,query,exact){
 const ui=comparisonDOM(host.ownerDocument),box=ui.html('div');
 host.append(box);
 let full=false;
 async function draw(){
  const read=async k=>{
   const t=k===s.indicator?s:matched(s,await query(k));
   return full?history(t,query):t;
  };
  const primary=full?await read(s.indicator):s;
  const period=exact&&!full;
  box.replaceChildren();
  if(primary.rows.some(r=>r.supplementUnavailable))box.append(ui.html('p','UNESCO UIS 補充暫未能核實，以下只列可確認的數值。'));
  if(full)box.append(ui.html('p','以下採用完整歷年，其他圖表及專題維持所選期間。'));
  showSeries(box,primary,period);
  for(const codes of pairs.filter(p=>p.includes(s.indicator))){
   const other=codes.find(k=>k!==s.indicator);
   try{
    const ref=await read(other);
    const right=new Map(ref.rows.filter(observed).map(r=>[r.year,r.value]));
    const rows=primary.rows.filter(r=>observed(r)&&right.has(r.year));
    const a=rows[0],b=rows.at(-1);
    if(!b||period&&(a.year!==s.first||b.year!==s.last))continue;
    const gap=r=>(r.value-right.get(r.year))*(codes[0]===other?-1:1);
    const link=citation(ref,ui);link.textContent=' 對照來源 ↗';
    const p=ui.html('p',codes.map(unit=>INDICATORS[unit][0]).join(' 減 ')+'，'+b.year+' 年為 '+sign(gap(b))+' '+difference(other)+
     (a===b?'':'，較 '+a.year+' 年變化 '+sign(gap(b)-gap(a))+' '+difference(other))+'。','trend-note');
    p.append(link);box.append(p);
   }catch{box.append(ui.html('p','配對資料暫不可用。'))}
  }
  if(prices.includes(s.indicator)){
   try{
    const related=await Promise.all(prices.map(k=>k===s.indicator?primary:read(k)));
    priceView(box,related,period,ui);
   }catch{box.append(ui.html('p','配對資料暫不可用，可重新展開。'))}
  }
 }
 await draw();
 if(!s.snapshot)return;
 const toggle=ui.btn('series-all','完整歷年分析');
 toggle.onclick=async()=>{
  toggle.disabled=true;
  full=!full;
  try{
   await draw();
   toggle.textContent=full?'返回所選期間':'完整歷年分析';
  }catch{full=!full;toggle.textContent='載入失敗，重試'}
  toggle.disabled=false;
 };
 host.append(toggle);
}

export async function catalogue(host,s,query,exact,choose){
 const {html}=comparisonDOM(host.ownerDocument);
 const groups=[],total=[0,0,0];
 for(const [title,items] of INDICATOR_GROUPS){
  const section=html('details','','explorer-settings');
  section.append(html('summary',title+' · '+Object.keys(items).length));
  for(const [code,[label]] of Object.entries(items)){
   const data=code===s.indicator?s:matched(s,await query(code));
   const {n,a,b,delta}=analyse(data,exact);
   total[Math.min(2,n)]++;
   const button=html('button',label,'outline');
   button.type='button';button.dataset.indicator=code;button.onclick=()=>choose(code);
   const row=html('p');
   row.append(button,html('br'),html('span',n?b.year+' 年 '+num(b.value)+' '+unitOf(code)+
    (delta===undefined?' · '+n+' 年有值':' · 自 '+a.year+' 年 '+sign(delta)+' '+difference(code)):'期間無資料'));
   section.append(row);
  }
  groups.push(section);
 }
 host.replaceChildren(html('p',s.first+'–'+s.last+' 年 · 兩筆以上 '+total[2]+'、單筆 '+total[1]+'、無值 '+total[0]+'。點選指標查看變化，亦可再選「完整歷年分析」。'),...groups);
}

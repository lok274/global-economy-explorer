import {ECONOMIES,INDICATORS,RD_STATUSES} from './simple-query.js';
import {RD_INDICATOR,rdPath} from './rd-supplement.js';
import {comparisonDOM,renderTrendPlot} from './comparison-ui.js';
import {openAnnual} from './benchmark.js';
import {countries,value} from './benchmark-model.js';
import {periodStudy,turningPoints,welfareKeys,welfareRows,structures,compareStructure,budgetAtPrices,cpi,gniPPP,livingCosts,windowYears,deltaUnit,comparable,compareSeries,pairedContext,policyWindow,evidenceScope,evidenceMatch,evidencePeriod,caseEvidence} from './society-model.js';

const fmt=new Intl.NumberFormat('zh-HK',{maximumSignificantDigits:7});
const num=x=>Number.isFinite(x)?fmt.format(x):'—';
const delta=(x,unit)=>Number.isFinite(x)?(x>0?'+':'')+num(x)+' '+unit:'資料不足';
const label=k=>INDICATORS[k][0];
const unit=k=>INDICATORS[k][1];
const name=c=>ECONOMIES[c];

async function collect(read,years,signal,progress){
 let next=0,done=0;
 const dates=[];
 async function worker(){
  while(!signal.aborted&&next<years.length){
   const i=next++;
   dates[i]=await read(years[i],signal);
   if(signal.aborted)return;
   progress.textContent='正在讀取年度資料 '+(++done)+' / '+years.length;
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 return dates;
}

export async function mountComparison(host,{c,context,policy,preset,guide,record,indicators,signal,snapshot}){
 const s=snapshot();
 if(!s?.snapshot)throw Error('沒有快照');
 const {index,read}=await openAnnual(host,s,signal);
 if(signal.aborted)return;
 const {html,select,btn,source}=comparisonDOM(host.ownerDocument);
 const min=index.first,max=index.last-1;
 const note=t=>html('p',t),heading=t=>html('h4',t);
 function block(id,cls=''){
  const el=html('div','',cls);el.id='soc-'+id;return el;
 }
 function details(id,title){
  const e=html('details');e.id='soc-'+id;e.append(html('summary',title));return e;
 }
 const options=Array.from({length:max-min+1},(_,i)=>[String(max-i),(max-i)+' 年']);
 const candidates=countries.filter(x=>x!==c);
 const peer=select('soc-peer','與'+name(c)+'比較',candidates.map(x=>[x,name(x)+' · '+x]));
 const other=policy?.find(p=>p.code!==c)?.code;
 peer.s.value=guide?.peer??other??({KOR:'JPN',JPN:'KOR',CHN:'HKG',HKG:'CHN'}[c]??candidates[0]);
 const metric=select('soc-indicator','比較指標',[...new Set([...indicators,...Object.keys(INDICATORS)])]
  .map(k=>[k,(indicators.includes(k)?'本題 · ':'')+label(k)]));
 metric.s.value=guide?.indicator??((preset&&context.policyIndicator)||indicators[0]);
 const from=select('soc-first','起年',options.slice(1)),to=select('soc-last','終年',options.slice(0,-1));
 const run=btn('soc-run','比較所選年期');
 from.s.value=String(preset?Math.max(min,Math.min(...policy.map(p=>p.year))-2):Math.max(min,max-10));
 to.s.value=String(preset?Math.min(max,Math.max(...policy.map(p=>p.year))+2):max);
 const fields=block('choices','explorer-fields'),status=note(''),out=block('results');
 const scope=block('compare-scope','soc-scope');
 scope.setAttribute('aria-live','polite');
 status.setAttribute('role','status');fields.append(peer.l,metric.l,from.l,to.l);
 host.replaceChildren(note('最多 40 年，僅列快照擷取年前已完結的年份。原值缺漏及預測均不補入。'),fields,scope,run,status,out);
 function raw(d,k,code){
  const a=source({economy:code,indicator:k,first:d.year,last:d.year});
  a.textContent='WDI';
  if(k===RD_INDICATOR&&d.supplements[code]){
   a.href='./'+rdPath(index.uis);a.textContent='UIS '+RD_STATUSES[d.supplements[code]];
  }
  return a;
 }
 function period(dates,k,codes,result,original,focus){
  const {rows,common}=result;
  const {best,windows,reversed}=periodStudy(rows);
  const span=list=>list[0].year+'–'+list.at(-1).year;
  const panel=details('period','智能選期與比較可靠性 · 共同覆蓋 '+Number((100*common.length/rows.length).toFixed(1))+'%');
  const timeline=block('timeline');
  panel.append(note('每格代表一年。覆蓋率只計兩地同年均有值的比例，不能保證統計口徑相同。'),timeline);
  for(const {year,values} of rows){
   const missing=codes.filter((_,i)=>values[i]===null);
   const cell=html('span',year+' 年','gap'+missing.length);
   cell.append(html('b',!missing.length?'兩地齊備':missing.length===2?'兩地缺值':name(missing[0])+'缺值'));
   timeline.append(cell);
  }
  const suggest=best.length>0&&best.length<rows.length;
  const target=original||(suggest?dates.slice(best[0].year-rows[0].year,best.at(-1).year-rows[0].year+1):null);
  if(!best.length)panel.append(note('未有連續兩個共同年份，無法推薦完整時段。'));
  else if(suggest){
   const proposed=compareSeries(target,k,codes);
   panel.append(note('建議 '+span(best)+' 年，兩地連續 '+best.length+' 年有值，並列時取最近一段。'),
    note('建議期內變化 · '+codes.map((code,i)=>name(code)+' '+delta(proposed.deltas[i],deltaUnit(k))).join(' ／ ')),
    note('按建議年期核對個案 · '+evidenceScope(codes,best.map(r=>r.year))));
  }else panel.append(note('整段選期已有連續共同數據。'));
  if(target){
   const button=btn(original?'soc-restore':'soc-suggest',(original?'還原原選期':'套用建議年期')+' · '+span(target));
   const current=active.signal;
   button.onclick=()=>{
    if(signal.aborted||current.aborted)return;
    from.s.value=String(target[0].year);to.s.value=String(target.at(-1).year);
    reset();
    active=new AbortController();
    present(target,k,codes,original?null:dates,true);
   };
   panel.append(button);
  }
  const sensitivity=block('sensitivity');
  sensitivity.append(heading('選期敏感度 · 各地首尾變化'),
   note('近 3、5、10 年從所選終年起倒數，含首尾。只列選期內能容納的時段，同期只列一次。缺少端點時不計該地變化。'));
  for(const {first,last,deltas,n,common:count} of windows){
   const line=html('div','','soc-row');
   line.append(html('b',first.year+'–'+last.year+' 年 · 共同 '+count+'/'+n+' 年'));
   codes.forEach((code,i)=>line.append(html('span',name(code)+' '+delta(deltas[i],deltaUnit(k)))));
   sensitivity.append(line);
  }
  codes.forEach((code,i)=>{
   if(reversed[i])sensitivity.append(note(name(code)+'的變化方向隨選期反轉。請核對各期起點及中間缺值。'));
  });
  panel.append(sensitivity);out.append(panel);
  if(focus){panel.open=true;panel.firstChild.focus()}
 }
 function turning(panel,rows,k,codes){
  panel.append(note('連升兩年後連跌兩年為高點，反向為低點。最大變動按相鄰年份差的絕對值選取，同幅取最近一次。缺值會中斷判斷。'));
  codes.forEach((code,i)=>{
   const {turns,largest}=turningPoints(rows,i);
   panel.append(heading(name(code)+' · '+label(k)),note(largest?
    '最大按年變動 '+(largest.year-1)+'–'+largest.year+' 年 · '+delta(largest.d,deltaUnit(k)):'沒有可確認的非零按年變動。'));
   panel.append(note(turns.length?turns.map(t=>t.year+' 年'+(t.peak?'高點 ':'低點 ')+num(t.value)+' '+unit(k)).join('、'):'未找到符合條件的轉折。'));
  });
  panel.append(note('轉折只描述所選指標。請在逐年原值及來源核對，不能據此斷定發生結構改變。'));
 }
 // A pending toggle from a replaced comparison must not build old content.
 function deferred(id,title,build){
  const panel=details(id,title),current=active.signal;
  panel.ontoggle=()=>{
   if(!panel.open||signal.aborted||current.aborted)return;
   panel.ontoggle=null;
   build(panel);
  };
  return panel;
 }
 function crosscheck(panel,dates,k,codes,rows){
  const grid=block('checks');
  panel.append(note('依個案統計期查閱當年的經濟背景。即使年份相同，也不能據此判斷因果或直接比較個案比率。'),grid);
  const states={available:'同年有背景數據',missing:'選期內缺值',outside:'選期外'};
  codes.forEach((code,i)=>{
   const {kind,points}=evidenceMatch(code,rows,i);
   const entry=caseEvidence[code],card=block('check-'+code,'soc-card');
   card.append(heading(name(code)+(entry?' · '+entry.measure:'')));
   if(kind==='unknown')card.append(note('個案統計期未確定，請查閱原文。'));
   else{
    const type=kind==='span'?'跨年調查':kind==='waves'?'兩輪調查':'統計期';
    card.append(note(type+' · '+evidencePeriod(entry)));
    if(kind==='span')card.append(note('同一次調查橫跨兩年，以下分列兩年的經濟背景。'));
    if(kind==='waves')card.append(note('個案只列兩次調查的結果，不推算中間各年。'));
   }
   for(const {year,status,value:v} of points){
    const row=html('div','','soc-row');
    row.append(html('b',year+' 年 · '+states[status],status));
    if(status!=='outside'){
     const link=raw(dates.find(d=>d.year===year),k,code);
     link.setAttribute('aria-label',name(code)+' · '+year+' 年 · '+label(k)+' · '+link.textContent);
     const line=html('span',(status==='available'?String(v)+' '+unit(k):'無觀測值')+' · ');
     line.append(link);row.append(html('div','背景指標 · '+label(k)),line);
    }
    card.append(row);
   }
   const origin=details('origin-'+code,name(code)+' · 個案原文與解讀');
   origin.append(record(code,true));
   card.append(origin);grid.append(card);
  });
 }
 function welfare(panel,dates,codes){
  const labels=['人均實質 GDP 無增長','失業率上升','通脹率上升'];
  panel.append(note('按各地實質 GDP 正增長的年份，查看人均增長及就業、物價壓力。失業率及通脹率與上年比較，首年不作這兩項比較，遇缺值不跨年推算。'));
  for(const code of codes){
   const rows=welfareRows(dates,code),positive=rows.filter(r=>r.values[0]>0);
   const card=html('div','','soc-card');
   card.append(heading(name(code)+' · 實質 GDP 正增長 '+positive.length+' 年'),
    note('全期 '+rows.length+' 年，增長率缺值 '+rows.filter(r=>r.values[0]===null).length+' 年。'));
   labels.forEach((title,i)=>{
    const usable=positive.filter(r=>r.signals[i]!==null);
    const years=usable.filter(r=>r.signals[i]).map(r=>r.year);
    card.append(note(title+' · '+(usable.length?years.length+' / '+usable.length+' 個可核對年份'+
     (years.length?'（'+years.join('、')+'）':''):'沒有可核對年份')));
   });
   const breakdown=deferred('living-'+code,name(code)+' · 核對逐年數值及來源',annual=>{
    for(const key of welfareKeys){
     const link=source({economy:code,indicator:key,first:dates[0].year,last:dates.at(-1).year});
     link.textContent=label(key)+' ↗';
     link.setAttribute('aria-label',name(code)+' · '+label(key)+' · WDI 原始來源');
     const row=html('div');row.append(link);annual.append(row);
    }
    for(const r of rows){
     const line=html('div','','soc-row');
     line.append(html('b',r.year+' 年'));
     r.values.forEach((v,i)=>line.append(html('span',['實質 GDP 增長','實質人均增長','失業率','通脹率'][i]+' '+(v===null?'缺值':num(v)+'%'))));
     annual.append(line);
    }
   });
   card.append(breakdown);panel.append(card);
  }
  panel.append(note('三項情況可以同時出現。失業率為 ILO 模型估計，通脹率上升也可能是通縮收窄。這些宏觀變化不能代表個別家庭的收入、支出或生活質素。'));
 }
 function comparison(dates,k,codes,original,focus){
  const result=compareSeries(dates,k,codes);
  const {first,last,rows,common,deltas,contrast}=result;
  const box=block('summary','soc-card'),tail=common.at(-1);
  box.append(heading(label(k)+' · '+unit(k)),note('兩地同年均有值 '+common.length+' / '+rows.length+' 年'));
  const coverage=block('coverage');
  if(common.length===rows.length)coverage.textContent='兩地在選期內每年都有觀測值。';
  else for(const [i,code] of codes.entries()){
   const missing=rows.filter(row=>row.values[i]===null).map(row=>row.year);
   if(!missing.length)continue;
   const sample=missing.length===rows.length?'整段選期':missing.slice(0,3).join('、')+(missing.length>3?' 等年份':' 年');
   coverage.append(note(name(code)+'缺值 '+missing.length+' 年（'+sample+'），不以零代替。'));
  }
  box.append(coverage);
  if(tail)box.append(note('最近共同年份 '+tail.year+' 年 · '+codes.map((x,i)=>name(x)+' '+num(tail.values[i])).join(' ／ ')));
  else box.append(note('沒有共同年份，不能比較同年水平。'));
  for(const [i,code] of codes.entries()){
   box.append(note(name(code)+' · '+first.year+' 年 '+num(first.values[i])+' → '+last.year+' 年 '+num(last.values[i])+
    ' · 變化 '+delta(deltas[i],deltaUnit(k))));
  }
  if(!comparable(k))box.append(note('收入或消費調查及國家貧窮線口徑可能不同。請分開閱讀各地變化，不計跨地差值。'));
  else if(Number.isFinite(contrast))box.append(note('兩地變化之差（'+name(codes[0])+' 減 '+name(codes[1])+'）'+delta(contrast,deltaUnit(k))+'。不能由此判定政策效果。'));
  if(codes.includes('EUU'))box.append(note('歐盟合計只供對照，可能包括另一比較對象。'));
  if(deltas.some(v=>v===null))box.append(note('起年或終年缺值時不計該地變化，不以鄰近年份代替。'));
  out.append(box);
  period(dates,k,codes,result,original,focus);
  out.append(
   deferred('crosscheck','個案年份與指標對照 · '+first.year+'–'+last.year,panel=>crosscheck(panel,dates,k,codes,rows)),
   deferred('turns','轉折與最大按年變動',panel=>turning(panel,rows,k,codes)),
   deferred('welfare','經濟增長與民生指標的背離',panel=>welfare(panel,dates,codes))
  );
  const plot=block('plot','explorer-plot');
  renderTrendPlot(plot,codes.map((code,i)=>({r:{economy:code,indicator:k},label:name(code),i,
   rows:rows.map(({year,values},j)=>{
    const status=k===RD_INDICATOR&&dates[j].supplements[code];
    return {year,value:values[i],supplement:status?{status}:undefined};
   })})),
   {first:first.year,last:last.year,unit:unit(k),format:num,small:true});
  out.append(plot,note('實線為'+name(codes[0])+'，虛線為'+name(codes[1])+'。缺值處不連線。'));
  const annual=details('annual','逐年原值及來源 · '+k);
  const list=html('div','','bench-list');
  for(const [i,d]of dates.entries()){
   const row=html('div','','soc-row');row.append(html('b',d.year+' 年'));
   for(const [j,code]of codes.entries()){
    const v=rows[i].values[j],cell=html('div',name(code)+' '+(v===null?'無觀測':String(v))+' ');
    cell.append(raw(d,k,code));row.append(cell);
   }
   list.append(row);
  }
  annual.append(list);out.append(annual);
 }
 function contextRows(dates,codes){
  out.append(heading('本題各項數據 · 最近共同年份'));
  for(const key of indicators){
   const row=html('div','','soc-row');
   const d=dates.findLast(y=>codes.every(code=>Number.isFinite(value(y,key,code))));
   const b=btn('soc-pick-'+indicators.indexOf(key),label(key));
   b.setAttribute('aria-pressed',String(key===metric.s.value));
   b.onclick=()=>{metric.s.value=key;run.focus();return render()};
   row.append(b,html('span',d?d.year+' 年 · '+codes.map(code=>name(code)+' '+num(value(d,key,code))+' '+unit(key)).join(' ／ '):'此段期間沒有共同年份'));
   out.append(row);
  }
  if(!context?.calculation)return;
  const rows=pairedContext(dates,context,codes),key=context.indicators;
  const box=block('joint','soc-card');
  box.append(heading(context.calculation));
  if(!rows.length)box.append(note('沒有兩地兩項均可用的共同年份。'));
  for(const r of [rows[0],rows.at(-1)].filter((r,i,a)=>r&&a.indexOf(r)===i)){
   const d=dates.find(y=>y.year===r.year);
   for(const [i,code] of codes.entries()){
    const line=html('div',r.year+' 年 · '+name(code)+' · '+(r.values?num(r.values[i])+' '+context.unit:''));
    for(const j of [0,1]){
     const item=html('div',label(key[j])+' '+num(r.inputs[i][j])+' '+unit(key[j])+' ');
     item.append(raw(d,key[j],code));line.append(item);
    }
    box.append(line);
   }
  }
  box.append(note('有 '+rows.length+' 個共同年份。只列最早及最近可用年，分母為零不計比值。'),note(context.limits));
  out.append(box);
 }
 function policyRows(dates,k,codes){
  if(!policy)return;
  const entries=policy.filter(p=>codes.includes(p.code));
  if(!entries.length)return;
  const box=block('windows','soc-card');
  box.append(heading('實施前後的背景變化 · '+label(k)),note('以個別政策起始年為中心，略過當年，比較前兩年與後兩年的算術平均。地區試行與全國數據的範圍不同。'));
  if(context.policyIndicator===k)box.append(note('這項指標可補充當地背景，不能直接量度政策對受助家庭或學生的影響。'));
  for(const entry of entries){
   const {year,code}=entry;
   const w=policyWindow(dates,k,entry);
   box.append(html('b',name(code)+' · '+year+' 年 · '+entry.title));
   box.append(note(w.missing.length?'選期未涵蓋或缺值 '+w.missing.join('、')+' 年，未計算。':
    (year-2)+'–'+(year-1)+' 年 '+num(w.before)+' → '+(year+1)+'–'+(year+2)+' 年 '+num(w.after)+' · 變化 '+delta(w.delta,deltaUnit(k))));
  }
  box.append(note('兩地可能在不同年份起步。這些變化亦受經濟周期、人口和其他措施影響，不能取代政策評估。'));
  out.append(box);
 }
 // Secondary views consume only the selected years, already validated by
 // openAnnual. Keep scenario assumptions in this panel, never in a URL.
 let theme=0,expense='10000',income='10',showStructure=false,showCosts=false;
 function studies(dates,codes){
  const choice=select('soc-theme','結構主題',structures.map(([title],i)=>[String(i),title]));
  choice.s.value=String(theme);
  const structure=details('structure','兩地結構比較 · 同年看三項指標');
  const result=block('structure-result');
  result.setAttribute('aria-live','polite');
  function describe(){
   theme=Number(choice.s.value);
   const {common,first,last,rows}=compareStructure(dates,codes,theme);
   result.replaceChildren(note(structures[theme][2]));
   if(!rows.length){
    result.append(note('沒有兩地三項指標齊備的年份。請改選主題或擴闊年期。'));return;
   }
   const pair=codes.map(name);
   result.append(note('兩地三項都有值的年份共 '+common.length+' 年。'+
    (first===last?'只列該年，無法計算變化。':'列最早及最近共同年份。')+
    (codes.includes('EUU')?'歐盟合計只作背景，略去差值。':'差距按'+pair[0]+'減'+pair[1]+'計算。')));
   for(const {k,start,end,shift} of rows){
    const card=html('div','','soc-card');
    card.append(heading(label(k)));
    for(const d of first===last?[last]:[first,last]){
     const {values,gap}=d===last?end:start;
     const line=html('div','','soc-row');
     line.append(html('b',d.year+' 年'+(gap===null?'':' · 差距 '+delta(gap,'個百分點'))));
     codes.forEach((code,i)=>{
      const cell=html('div',pair[i]+' '+num(values[i])+'% ');
      cell.append(raw(d,k,code));line.append(cell);
     });
     card.append(line);
    }
    if(shift!==null)card.append(note('差距變化 '+delta(shift,'個百分點')));
    result.append(card);
   }
  }
  choice.s.onchange=describe;
  const selectors=block('topics','explorer-fields');
  selectors.append(choice.l);structure.append(selectors,result);
  structure.ontoggle=()=>{
   showStructure=structure.open;
   if(showStructure&&!result.firstChild)describe();
  };
  structure.open=showStructure;
  const costs=details('living','家庭生活成本與購買力 · 試算');
  let built=false;
  costs.ontoggle=()=>{
   showCosts=costs.open;
   if(showCosts&&!built){living(costs,dates,codes);built=true}
  };
  costs.open=showCosts;
  out.append(structure,costs);
 }
 function living(panel,dates,codes){
  const {series,ppp}=livingCosts(dates,codes);
  const start=dates[0],end=dates.at(-1);
  const fields=block('budget','explorer-fields'),results=block('purchasing');
  function field(id,title,initial,min,max){
   const label=html('label',title),input=html('input');
   input.type='number';input.step='0.01';input.min=String(min);input.max=String(max);
   input.id='soc-'+id;input.value=initial;
   label.setAttribute('for',input.id);label.append(input);fields.append(label);
   return input;
  }
  const cost=field('expense','起年月支出（各地本幣）',expense,.01,1e9);
  const pay=field('income','全期名義收入變幅（%）',income,-100,500);
  const reset=btn('soc-budget-reset','重設試算');
  results.setAttribute('role','status');
  function update(){
   expense=cost.value;income=pay.value;
   for(const input of [cost,pay]){
    const x=input.valueAsNumber;
    input.setAttribute('aria-invalid',String(!(x>=+input.min&&x<=+input.max&&Number(x.toFixed(2))===x)));
   }
   if([cost,pay].some(input=>input.getAttribute('aria-invalid')==='true')){
    results.replaceChildren(note('月支出須為 0.01 至 10 億，收入變幅須為 −100% 至 500%，最多兩位小數。'));return;
   }
   results.replaceChildren();
   for(const {code,base,end} of series){
    const card=html('div','','soc-card');
    const b=budgetAtPrices(base,end,cost.valueAsNumber,pay.valueAsNumber);
    card.append(heading(name(code)));
    if(b)card.append(html('strong','實質購買力變化 '+delta(b.power,'%')),
     note('維持相同消費的月支出約 '+num(b.cost)+' 本幣，物價累計變化 '+delta(b.price,'%')+'。'));
    else card.append(note('起訖年消費物價指數缺失或無效，無法試算。'));
    results.append(card);
   }
  }
  cost.oninput=pay.oninput=update;
  reset.onclick=()=>{cost.value='10000';pay.value='10';update()};
  panel.append(note(start.year+'–'+end.year+' 年 · 假設兩地各有一戶，沿用各自消費模式。數額用各地貨幣表示，不能直接比較金額。輸入只供試算，不會儲存。'),
   fields,reset,results);
  update();
  const plot=block('prices','explorer-plot');
  renderTrendPlot(plot,series.map(({code,trend},i)=>({r:{economy:code,indicator:cpi},label:name(code),i,rows:trend})),
   {first:start.year,last:end.year,unit:'起年 = 100',format:num,small:true});
  panel.append(heading('本地消費物價走勢 · 起年 = 100'),plot,
   note('實線為'+name(codes[0])+'，虛線為'+name(codes[1])+'。只比較各地變化幅度，不能用指數高低判斷哪裏較昂貴。'));
  const methods=details('cost-basis','核對公式、原值及來源');
  methods.append(note('物價倍數 = 終年 CPI ÷ 起年 CPI。月支出乘以此倍數。購買力變化 =（1 ＋ 名義收入累計變幅）÷ 物價倍數 − 1。個別家庭的租金和消費組合可能與平均水平不同。'));
  for(const {code,base,end:last} of series){
   const row=html('div',name(code)+' · CPI '+num(base)+' → '+num(last)+' ');
   row.append(source({economy:code,indicator:cpi,first:start.year,last:end.year}));
   methods.append(row);
  }
  panel.append(methods,heading('同年收入背景 · 人均 GNI（購買力平價）'));
  if(ppp)codes.forEach((code,i)=>{
   const line=note(name(code)+' · '+ppp.year+' 年 '+num(ppp.values[i])+' 現價國際元／人 ');
   line.append(source({economy:code,indicator:gniPPP,first:ppp.year,last:ppp.year}));
   panel.append(line);
  });
  else panel.append(note('所選期間沒有共同收入年份。'));
  panel.append(note('取兩地最近的共同年份。這是全體人均國民收入，不能當作家庭可支配收入，也不代入試算。'));
 }
 let active;
 function reset(){
  active?.abort();out.replaceChildren();
  const years=windowYears(Number(from.s.value),Number(to.s.value),min,max);
  if(!years.length){
   scope.hidden=true;scope.textContent='';
   status.textContent='終年須晚於起年，連同起訖年份不可超過 40 年。';
   return years;
  }
  scope.hidden=false;
  const k=metric.s.value;
  scope.textContent=evidenceScope([c,peer.s.value],years)+'所選的「'+label(k)+'」'+
   (comparable(k)?'只用來比較同年背景。':'須分開看各地變化，不計兩地之差。');
  status.textContent='請按「比較所選年期」更新。';
  return years;
 }
 function present(dates,k,codes,original,focus){
  studies(dates,codes);comparison(dates,k,codes,original,focus);
  policyRows(dates,k,codes);contextRows(dates,codes);
  status.textContent=focus?'已套用 '+dates[0].year+'–'+dates.at(-1).year+' 年。':'';
 }
 async function render(){
  const years=reset();
  if(!years.length)return;
  const k=metric.s.value,codes=[c,peer.s.value];
  active=new AbortController();
  const task=AbortSignal.any([signal,active.signal]);
  status.textContent='正在準備年度資料…';
  try{
   const dates=await collect(read,years,task,status);
   if(task.aborted)return;
   present(dates,k,codes);
  }catch{
   if(task.aborted)return;
   active.abort();
   const retry=btn('soc-retry','重試年度數據');retry.onclick=render;
   out.replaceChildren(retry);status.textContent='年度資料未能通過讀取或版本檢查，已清除舊結果。若快照已更新，請重新載入頁面。';
  }
 }
 from.s.onchange=to.s.onchange=reset;
 metric.s.onchange=peer.s.onchange=run.onclick=render;
 await render();
}

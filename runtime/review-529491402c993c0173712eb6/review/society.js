import {ECONOMIES,ECONOMY_GROUPS,INDICATORS,normalize,searchKey,matches} from './simple-query.js';
import {REGIONS} from './economy-map-model.js';
import {comparisonDOM} from './comparison-ui.js';
import {asia} from './society-asia.js';
import {america} from './society-america.js';
import {europe} from './society-europe.js';
import {africa} from './society-africa.js';
import {features} from './society-features.js';
import {lenses,housing} from './society-model.js';
import {policies} from './society-policies.js';

export const articles={...asia,...europe,...america,...africa};
const codes=Object.keys(ECONOMIES),name=c=>ECONOMIES[c]+' · '+c;
const aliases={HKG:'高樓價 樓價 Hong Kong',KOR:'韓國 財閥 財佛 chaebol',CHN:'中國大陸 房地產 房地产',JPN:'日本財團 財閥 系列 keiretsu zaibatsu'};
const topics=[...new Set(codes.map(c=>articles[c][0]))];
const keys=new Map(codes.map(c=>{
 const [topic,title,evidence,why,test]=articles[c];
 return [c,searchKey(c,ECONOMIES[c],[aliases[c],topic,title,evidence,why,test].join(' '))];
}));

export function findArticles(text,region,topic){
 const q=normalize(text);
 return codes.filter(c=>(!region||REGIONS[c]===region)&&(!topic||articles[c][0]===topic)&&(!q||matches(keys.get(c),q)));
}

export function mountSociety(host,origin,stop,snapshot){
 const {html,select,btn}=comparisonDOM(host.ownerDocument),note=t=>html('p',t);
 function block(id,cls=''){
  const e=html('div','',cls);e.id='soc-'+id;return e;
 }
 function details(id,label){
  const e=html('details');e.id='soc-'+id;e.append(html('summary',label));return e;
 }
 function link(label,url){
  const u=new URL(url);
  if(u.protocol!=='https:'||u.username||u.password)throw Error('來源網址無效');
  const a=html('a',label+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;
 }
 const query=html('input'),label=html('label','搜尋經濟體或本地議題');
 query.id='soc-search';query.type='search';query.maxLength=80;query.placeholder='例：財閥、租金、輪班';label.append(query);
 const region=select('soc-region','地區',[['','全部地區'],...ECONOMY_GROUPS.map(([r])=>[r,r])]);
 const topic=select('soc-topic','主題',[['','全部主題'],...topics.map(t=>[t,t])]);
 const area=select('soc-economy','選讀經濟體',[]);
 const lens=select('soc-lens','分析角度',[['147','本地個案與背景指標'],...Object.entries(lenses).map(([id,v])=>[id,v.title])]);
 const fields=block('filters','explorer-fields'),shortcuts=block('shortcuts','explorer-actions');
 const clear=btn('soc-clear','返回原選經濟體'),count=note('');
 count.setAttribute('role','status');
 for(const [c,f] of Object.entries(features)){
  const b=btn('soc-'+c,f.title);b.onclick=()=>jump(c,'147');shortcuts.append(b);
 }
 shortcuts.append(clear);fields.append(label,region.l,topic.l,area.l,lens.l);
 const body=block('body'),intro=block('intro'),reading=block('case'),analysis=block('analysis');
 const compare=details('compare','逐年數據及跨地比較'),target=block('target');
 compare.append(target);
 body.append(intro,reading,analysis,compare);
 host.replaceChildren(note('選讀 169 個經濟體及歐盟合計。此處的選擇只影響本面板。'),shortcuts,fields,count,body);
 let c=origin,active,preset;
 const cache={};
 function cancel(){
  active?.abort();target.replaceChildren();
 }
 async function open(){
  cancel();
  if(!compare.open||stop.aborted||!c)return;
  active=new AbortController();
  const signal=AbortSignal.any([stop,active.signal]);
  const slot=block('comparison');
  target.replaceChildren(slot);slot.append(note('正在讀取比較工具…'));
  try{
   const {mountComparison}=await import('./society-comparison.js');
   if(signal.aborted)return;
   const stage=lens.s.value,context=lenses[stage];
   await mountComparison(slot,{c,stage,context,policy:policies[stage],preset,
    indicators:context?.indicators??articles[c][5],signal,stop,cache,snapshot});
  }catch{
   if(signal.aborted)return;
   const retry=btn('soc-retry','重試數據比較');retry.onclick=open;
   slot.replaceChildren(note('暫未能讀取相符的數據快照，仍可查閱議題及來源。'),retry);
  }
 }
 compare.ontoggle=open;
 function jump(code,stage,pair=false){
  query.value=region.s.value=topic.s.value='';lens.s.value=stage;
  filter(code,pair);
  if(pair&&!compare.open)compare.open=true;
 }
 function filter(prefer=c,pair=false){
  const list=findArticles(query.value,region.s.value,topic.s.value);
  count.textContent='符合 '+list.length+' / '+codes.length+' 篇'+(list.length?'':'，請調整搜尋或篩選條件。');
  const choices=list.map(code=>{const row=html('option',name(code));row.value=code;return row});
  area.s.replaceChildren(...choices);
  c=list.includes(prefer)?prefer:list[0];
  lens.s.disabled=area.s.disabled=!c;body.hidden=!c;
  if(!c){
   cancel();compare.open=false;intro.replaceChildren();reading.replaceChildren();analysis.replaceChildren();return;
  }
  area.s.value=c;
  render(pair);
 }
 function render(pair=false){
  const stage=lens.s.value,context=lenses[stage];
  preset=pair;
  const [category,title,evidence,why,test,metrics,source,url]=articles[c];
  intro.replaceChildren(html('h3',name(c)),note(REGIONS[c]+' · '+category+(c==='EUU'?' · 只作區域背景':'')+' · '+(context?.title??'本地個案')));
  reading.replaceChildren(html('h4',title));
  const fact=block('evidence','soc-card');
  fact.append(html('b','來源記錄'),note(evidence),link(source,url));
  reading.append(fact,html('b','可能影響誰？'),note(why),html('b','還有哪些解釋？怎樣驗證？'),note(test));
  const f=features[c];
  if(f){
   const essay=details('deep','深入閱讀 · '+f.title);
   essay.append(note(f.lead));
   for(const [heading,text,ref,by] of f.sections){
    essay.append(html('h4',heading),note(text));
    if(ref)essay.append(link(by,ref));
   }
   essay.append(html('b','甚麼結果會改變判斷？'),note(f.test));reading.append(essay);
  }
  analysis.replaceChildren();
  if(context)renderLens(stage,context);
  const list=context?.indicators??metrics;
  analysis.append(html('h4','可核對的背景指標'),note(list.map(k=>INDICATORS[k][0]).join('、')),
   note('背景數據不等於直接證據。展開下方比較才讀取數據，歷史調查不代表現況。'));
  return open();
 }
 function renderLens(stage,context){
  const line=block('examples','explorer-actions');
  for(const code of context.examples){
   const b=btn('soc-example-'+code,ECONOMIES[code]);
   b.onclick=()=>jump(code,stage);line.append(b);
  }
  analysis.append(html('h3',context.title),html('h4',context.question),note(context.mechanism),note(context.limits),
   html('b','延伸個案'),line);
  if(stage==='149')analysis.append(calculator());
  const panel=details('policy','比較兩項政策的制度與成效'),entries=policies[stage];
  for(const {code,year,title,policy,observed,limit,source,url} of entries){
   const card=html('div','','soc-card');
   card.append(html('h4',ECONOMIES[code]+' · '+year+' 年 · '+title),note(policy),
    html('b','有何記錄？'),note(observed),html('b','證據限制'),note(limit),link(source,url));panel.append(card);
  }
  panel.append(note('先分辨政策實施、涵蓋人數及研究估計。兩地制度、實施範圍與成效量度可以不同，不按數字大小評定政策優劣。'));
  const use=btn('soc-use-pair','比較'+entries.map(r=>ECONOMIES[r.code]).join('與')+'的政策前後數據');
  use.onclick=()=>{
   jump(entries[0].code,stage,true);
   compare.firstChild.focus();
  };
  panel.append(use);analysis.append(panel);
 }
 function calculator(){
  const panel=details('housing','試算住屋負擔'),fields=block('assumptions','explorer-fields'),numbers={},result=block('cost','soc-card');
  result.setAttribute('role','status');
  function update(){
   const x=housing(Object.fromEntries(Object.entries(numbers).map(([k,input])=>[k,input.valueAsNumber])));
   const num=v=>Number(v.toFixed(2));
   result.textContent=x?'首期相當於 '+num(x.upfront)+' 年收入。'+
    (x.years===null?'沒有儲蓄便無法累積首期。':'從零儲起需 '+num(x.years)+' 年。')+
    '每月供款佔每月總收入 '+num(x.share)+'%。':'請在標示範圍內填寫有效數字，還款年期須為整數。';
  }
  for(const [k,title,start,min,max] of [
   ['multiple','樓價／年收入（倍）',13,0.01,100],['deposit','首期佔樓價（%）',30,0,100],
   ['rate','按揭年利率（%）',3,0,30],['term','還款期（年）',20,1,50],['saving','年儲蓄率（%）',20,0,100]]){
   const label=html('label',title+' '+min+'–'+max),input=html('input');
   input.id='soc-'+k;input.type='number';input.min=min;input.max=max;input.step=k==='term'?'1':'any';
   input.value=String(start);input.oninput=update;numbers[k]=input;label.append(input);fields.append(label);
  }
  panel.append(note('假設例子。固定收入、樓價與年利率，採等額月供。未計交易費用、投資回報或資助。只在本機計算，不儲存輸入。'),fields,result);
  update();return panel;
 }
 clear.onclick=()=>jump(origin,'147');
 query.oninput=region.s.onchange=topic.s.onchange=()=>filter();
 area.s.onchange=()=>{c=area.s.value;return render()};
 lens.s.onchange=()=>render();
 lens.s.value='147';filter();
}

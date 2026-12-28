import {ECONOMIES,ECONOMY_GROUPS,INDICATORS,normalize,searchKey,matches} from './simple-query.js';
import {REGIONS} from './economy-map-model.js';
import {comparisonDOM} from './comparison-ui.js';
import {asia} from './society-asia.js';
import {america} from './society-america.js';
import {europe} from './society-europe.js';
import {africa} from './society-africa.js';
import {features,guides,hkHouseholds,hkDeciles,hkSources,japanSummary} from './society-features.js';
import {lenses,housing,shocks,householdImpact,caseEvidence,evidenceScope,evidencePeriod} from './society-model.js';
import {policies} from './society-policies.js';

export const articles={...asia,...europe,...america,...africa};
// Render references from the article bundle without contacting publishers.
const additionalSources={
 JPN:["日本《2026 年版中小企業白書》第 1 部第 36 頁，圖 1-1-36","https://www.chusho.meti.go.jp/pamflet/hakusyo/2026/PDF/chusho/03Hakusyo_part1_web.pdf#page=36"],
 KOR:["韓國統計部門《2025 年 8 月就業形態補充調查》原值 38.2%","https://mods.go.kr/board.es?act=view&bid=11735&list_no=439078&mainXml=Y&mid=a20101000000"]
};
const codes=Object.keys(ECONOMIES),name=c=>ECONOMIES[c]+' · '+c;
const aliases={HKG:'高樓價 樓價 Hong Kong 家庭經濟影響分析 住戶 準買家 供款戶 私人租戶 公屋 租金 按揭',KOR:'韓國 財閥 財佛 chaebol',CHN:'中國大陸 房地產 房地产',JPN:'日本財團 財閥 系列 keiretsu zaibatsu'};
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
 function citation(code){
  const row=articles[code],primary=link(row[6],row[7]);
  const other=additionalSources[code];
  if(!other)return primary;
  const group=html('div'),second=note('另一官方來源 · ');
  second.append(link(...other));group.append(primary,second);
  if(code==='JPN')group.append(summaryLink());
  return group;
 }
 function summaryLink(){
  const row=note('PDF 未能開啟時，可在 11 月 28 日的條目直接閱讀數值。');
  row.append(link(...japanSummary));
  return row;
 }
 function record(code,explain=false){
  const entry=caseEvidence[code],observed=articles[code][2];
  const group=html('div');
  if(entry){
   group.className='soc-basis';
   const list=html('dl');
   for(const [label,text] of [
    ['統計期',evidencePeriod(entry)],['涵蓋對象',entry.population],
    ['計算基準',entry.base],['原文位置',entry.location]
   ])list.append(html('dt',label),html('dd',text));
   group.append(html('b',name(code)+' · 研究證據'),note(observed),list);
  }else group.append(html('b','來源記錄'),note(observed));
  group.append(citation(code));
  if(explain){
   group.append(html('h4','可能機制'),note(entry?.mechanism??articles[code][3]),
    html('h4',entry?'研究限制':'還要核對甚麼？'),note(entry?.limit??articles[code][4]));
  }
  return group;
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
 const compare=details('compare','逐年數據及跨地比較 · 結構與購買力'),target=block('target');
 compare.append(target);
 body.append(intro,reading,analysis,compare);
 host.replaceChildren(note('選讀 169 個經濟體及歐盟合計。此處的選擇只影響本面板。'),shortcuts,fields,count,body);
 let c=origin,active,preset,guide;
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
   await mountComparison(slot,{c,stage,context,policy:policies[stage],preset,guide,record,
    indicators:context?.indicators??articles[c][5],signal,snapshot});
  }catch{
   if(signal.aborted)return;
   const retry=btn('soc-retry','重試數據比較');retry.onclick=open;
   slot.replaceChildren(note('暫未能讀取相符的數據快照，仍可查閱議題及來源。若快照已更新，請重新載入頁面。'),retry);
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
  preset=pair;guide=undefined;
  const [category,title,,why,test,metrics]=articles[c];
  intro.replaceChildren(html('h3',name(c)),note(REGIONS[c]+' · '+category+(c==='EUU'?' · 只作區域背景':'')+' · '+(context?.title??'本地個案')));
  reading.replaceChildren(html('h4',title));
  const fact=block('evidence','soc-card');
  fact.append(record(c));
  reading.append(fact,html('b','可能影響誰？'),note(why),html('b','還有哪些解釋？怎樣驗證？'),note(test));
  const f=features[c];
  if(f){
   const essay=details('deep','深入閱讀 · '+f.title);
   const entry=caseEvidence[c];
   essay.append(note(f.lead),html('h4','可能機制'),note(entry.mechanism),
    html('h4','研究限制'),note(entry.limit));
   for(const [heading,text,ref,by] of f.sections){
    essay.append(html('h4',heading),note(text));
    if(ref)essay.append(link(by,ref));
   }
   if(c==='JPN')essay.append(summaryLink());
   essay.append(html('b','甚麼結果會改變判斷？'),note(f.test));reading.append(essay);
  }
  if(stage==='147')reading.append(research(category,metrics));
  analysis.replaceChildren();
  if(c==='HKG'&&(stage==='147'||stage==='149'))analysis.append(households());
  if(context)renderLens(stage,context);
  const list=context?.indicators??metrics;
  analysis.append(html('h4','可核對的背景指標'),note(list.map(k=>INDICATORS[k][0]).join('、')),
   note('背景數據不等於直接證據。展開下方比較才讀取數據，歷史調查不代表現況。'));
  return open();
 }
 function research(category,metrics){
  const panel=details('guide','同題研究 · 選問題，對讀兩地個案');
  const [partner,questions={}]=guides[c]??[];
  const peers=codes.filter(x=>x!==c&&x!=='EUU'&&articles[x][0]===category);
  const study=select('soc-guide-topic',partner?'研究問題':'研究指標',
   metrics.map(k=>[k,questions[k]?.[0]??INDICATORS[k][0]]));
  const peer=select('soc-guide-peer','同一主題的個案',peers.map(x=>[x,name(x)]));
  peer.s.value=partner??peers.find(x=>articles[x][5].some(k=>metrics.includes(k)))??peers[0];
  const fields=block('guide-fields','explorer-fields'),card=block('guide-reading','soc-card');
  const focus=note(''),scope=block('guide-scope','soc-scope');
  focus.setAttribute('role','status');
  scope.setAttribute('aria-live','polite');
  const apply=btn('soc-guide-run','套用兩地和指標，查看逐年比較');
  fields.append(study.l,peer.l);
  function preview(){
   const code=peer.s.value,key=study.s.value,[title,unit]=INDICATORS[key];
   const [,question,,,test]=articles[code];
   focus.textContent=ECONOMIES[c]+'與'+ECONOMIES[code]+' · '+title+'（'+unit+'）';
   scope.textContent=evidenceScope([c,code]);
   card.replaceChildren(html('h4',questions[key]?.[0]??articles[c][1]),
    note(questions[key]?.[1]??'對照兩地相同年份的變化，再檢查調查涵蓋的人群與政策實施時間。'),
    record(c),html('h4',name(code)+' · '+question),
    record(code),html('b','如何核對另一個案？'),note(test));
  }
  apply.onclick=()=>{
   guide={peer:peer.s.value,indicator:study.s.value};
   const task=compare.open?open():undefined;
   compare.open=true;compare.firstChild.focus();
   return task;
  };
  study.s.onchange=peer.s.onchange=preview;
  panel.append(fields,focus,scope,card,note('WDI 只供核對背景，不能證明因果。套用時會重設比較年期。'),apply);
  preview();return panel;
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
 function households(){
  const panel=details('households','家庭經濟影響分析 · 香港四類住戶');
  const money=n=>Math.round(n).toLocaleString('zh-HK')+' 元';
  const refs=(...keys)=>{
   const list=html('div','','explorer-actions');
   for(const key of keys)list.append(link(...hkSources[key]));
   return list;
  };
  panel.append(html('h3','樓價下跌，住屋負擔就會減輕嗎？'),
   note('2023 至 2024 年，全港私人住宅售價指數由 337.4 跌至 298.7，租金指數卻由 181.1 升至 190.5。兩者均為全年、所有類別，1999 年為 100。售價不計一手交易。個別租約未必跟隨市場。'),
   refs('price','rent'));
  const record=details('records','四類住戶的官方資料與限制');
  for(const g of hkHouseholds)record.append(html('h4',g.title),note(g.fact),refs(...g.refs));
  record.append(html('h4','哪些資料只能按房屋類型查閱？'),
   note('2021 年普查中，公營租住房屋住戶月入中位數為 18,500 港元，室內樓面面積中位數為 32 平方米。私人永久性房屋住戶相應為 37,470 港元及 47 平方米，按實用面積計。兩種面積定義不同，不宜相減。'),
   note('私人永久性房屋涵蓋業主和租戶，不能把整組收入和面積套在個別組別。準買家也可能是租戶。以上資料沒有追蹤同一批家庭。'),
   refs('income','area','terms'));
  const distribution=details('distribution','收入不同，住屋開支佔比相差多少？');
  const table=html('table'),head=html('tr'),rows=html('tbody');
  table.append(html('caption','2021 年 6 月 · 每月金額及佔住戶收入比率的中位數'));
  for(const title of ['收入組別','月租','按揭及借貸還款']){
   const th=html('th',title);th.scope='col';head.append(th);
  }
  const top=html('thead');top.append(head);table.append(top,rows);
  hkDeciles.forEach(([rent,rentShare,loan,loanShare],i)=>{
   const row=html('tr'),group=html('th','第 '+(i+1)+' 組');
   group.scope='row';row.append(group);
   for(const [amount,share] of [[rent,rentShare],[loan,loanShare]]){
    const cell=html('td');
    cell.append(html('strong',share.toFixed(1)+'%'),html('small',money(amount)));
    row.append(cell);
   }
   rows.append(row);
  });
  distribution.append(note('全港家庭住戶按月入由低至高分為十等份，不包括船艇住戶。第 1 組的租金佔比中位數為 54.6%，第 8 組為 7.5%，第 10 組回升至 15.6%。若要解釋差距，還須核對各組的公私營房屋比例和居住面積。'),
   note('各組分別統計租戶及供款戶，沒有再按公私營房屋細分。金額以港元計。'),table,
   note('月入中位數包括零收入戶。租金及供款中位數剔除零付款戶，比率再剔除零收入戶。租金包括差餉、地租和管理費，供款則不包括。比率取自逐戶計算，不能用兩個中位數相除。'),
   refs('deciles','terms'));
  panel.append(record,distribution,html('h3','試算同一變化對四戶的影響'),
   note('以下為四個假設的香港兩人家庭，金額以港元計。只改一項條件，比較變化前後的即時負擔。數字只在本機計算，不會儲存。'));
  const fields=block('household-fields','explorer-fields');
  const shock=select('soc-shock','經濟變化',Object.entries(shocks).map(([k,v])=>[k,v.label]));
  const amount=html('input'),label=html('label'),caption=html('span');
  amount.type='number';amount.id='soc-magnitude';amount.min='0';amount.step='0.01';
  label.append(caption,amount);fields.append(shock.l,label);
  const reset=btn('soc-household-reset','重設試算'),status=note(''),result=block('impact');
  status.setAttribute('role','status');
  status.id='soc-impact-status';amount.setAttribute('aria-describedby',status.id);
  panel.append(fields,reset,status,
   note('兩個置業例子的原樓價均為 600 萬元，年息 3%，按 20 年等額月供。租金固定，收入全來自工資。未計稅費、資助和其他開支。金額顯示至元，比率顯示至小數後兩位。'),result);
  function update(){
   const kind=shock.s.value,change=amount.valueAsNumber,model=householdImpact(kind,change);
   result.replaceChildren();
   amount.setAttribute('aria-invalid',String(!model));
   if(!model){
    status.textContent='請填寫 0 至 '+amount.max+' 之間的數字，最多兩位小數。';return;
   }
   const {label,unit}=shocks[kind];
   const {buyer,owner,tenant,public:prh}=model;
   const summary={
    price:'首期少付 '+money(buyer.deposit-buyer.newDeposit)+'，原業主的物業淨值減少 '+money(owner.equity-owner.newEquity)+'。',
    rate:'年息由 3% 變為 '+Number((3+change).toFixed(2))+'%，現有供款戶每月多付 '+money(owner.after-owner.before)+'。',
    wage:'私人租戶每月多收 '+money(tenant.next-tenant.income)+'，公屋住戶多收 '+money(prh.next-prh.income)+'。'
   };
   status.textContent=change?'假設'+label+' '+change+unit+'。'+summary[kind]:'幅度為零，四戶均維持原有負擔。';
   const pair=(a,b,format=money)=>a===b?format(a)+'（不變）':format(a)+' → '+format(b);
   const percent=n=>n.toFixed(2)+'%';
   for(const group of hkHouseholds){
    const {id,title}=group,row=model[id],card=block('impact-'+id,'soc-card');
    const cost=id==='buyer'?'購入後月供':id==='owner'?'現有月供':'月租';
    card.append(html('h4',title),html('strong',cost+'佔月入 '+pair(row.share,row.newShare,percent)),
     note('月入 '+pair(row.income,row.next)),note(cost+' '+pair(row.before,row.after)));
    if(id==='buyer')card.append(note('三成首期 '+pair(row.deposit,row.newDeposit)));
    if(id==='owner')card.append(note('欠款 480 萬元。物業淨值 '+pair(row.equity,row.newEquity)+(row.newEquity<0?'（負資產）':'')));
    card.append(note(change===0?'沒有改變假設。':group[kind]));result.append(card);
   }
  }
  function preset(){
   const {start,max,unit}=shocks[shock.s.value];
   caption.textContent='幅度（'+unit+'，0–'+max+'）';
   amount.max=String(max);amount.value=String(start);update();
  }
  amount.oninput=update;shock.s.onchange=preset;
  reset.onclick=()=>{shock.s.value='price';preset()};
  preset();return panel;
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

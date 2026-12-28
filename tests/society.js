const assert=require('node:assert/strict');

module.exports=async function testSociety(){
 const {articles,mountSociety,findArticles}=await import('../review/society.js');
 const {features,hkHouseholds,hkDeciles,hkSources,japanSummary}=await import('../review/society-features.js');
 const {periodStudy,turningPoints,welfareKeys,welfareRows,lenses,housing,householdImpact,shocks,windowYears,compareSeries,pairedContext,policyWindow,deltaUnit,caseEvidence,evidenceScope,evidencePeriod,evidenceMatch}=await import('../review/society-model.js');
 const {policies}=await import('../review/society-policies.js');
 const {countries,individual,indicators,growth,inflation}=await import('../review/benchmark-model.js');
 const {REGIONS}=await import('../review/economy-map-model.js');
 function secure(url){
  const u=new URL(url);assert.equal(u.protocol,'https:');assert(!u.username&&!u.password);
 }
 assert.deepEqual(Object.keys(articles).sort(),[...countries].sort());
 assert.equal(countries.length,170);
 assert.equal(new Set(Object.values(articles).map(row=>row[0])).size,10);
 for(const [code,[topic,title,fact,why,test,keys,source,url]] of Object.entries(articles)){
  assert([topic,title,fact,why,test,source].every(v=>typeof v==='string'&&v.trim()));
  assert.equal(new Set(keys).size,3);assert(keys.every(k=>indicators.includes(k)));secure(url);
  assert(findArticles(code,REGIONS[code],topic).includes(code));
 }
 assert.deepEqual(Object.keys(features).sort(),['CHN','HKG','JPN','KOR','SGP','VNM']);
 assert.deepEqual(Object.keys(caseEvidence).sort(),Object.keys(features).sort());
 const published={
  SGP:['2023 年 10 月至 2024 年 4 月','34.4%','54.7%'],
  VNM:['2009 年及 2023 年','35%','18%','12%','62%'],
  JPN:['2025 年 4 至 9 月','50.0%','55.0%','48.9%'],
  KOR:['2025 年 8 月','856.8 萬','38.2%','約 38%'],
  HKG:['2024 年全年','7.1%','3.4%'],
  CHN:['2025 年全年','82,788 億','17.2%','88,101 萬','8.7%']
 };
 for(const [code,[date,...numbers]] of Object.entries(published)){
  const entry=caseEvidence[code];
  assert.equal(evidencePeriod(entry),date);
  for(const key of ['measure','population','base','location','mechanism','limit'])assert(entry[key].trim());
  for(const v of numbers)assert(articles[code][2].includes(v));
 }
 secure(japanSummary[1]);
 assert.equal(japanSummary[1],'https://j-net21.smrj.go.jp/report/corona/index.html#:~:text='+encodeURIComponent('価格交渉促進月間（2025年9月）'));
 assert.notEqual(new URL(japanSummary[1]).hostname,new URL(articles.JPN[7]).hostname);
 for(const [a,b] of [['JPN','KOR'],['HKG','CHN']]){
  for(const pair of [[a,b],[b,a]]){
   const aligned=evidenceScope(pair,[2024,2025]);
   assert.match(aligned,a==='JPN'?/統計期不同/:/年份不同/);
   assert.match(aligned,/分母.*不能.*相減或排名/);
   assert(!aligned.includes('未涵蓋'));
   assert.match(evidenceScope(pair,[2023,2024]),/未涵蓋.*2025/);
  }
 }
 assert.match(evidenceScope(['IRL','JPN']),/愛爾蘭的口徑須另查/);
 assert(!evidenceScope(['IRL','USA'],[2010,2011]).includes('未涵蓋'));
 assert.match(evidenceScope(['VNM','SGP'],[2023,2024]),/未涵蓋越南 2009 年的/);
 assert.match(evidenceScope(['SGP','HKG'],[2024,2025]),/未涵蓋新加坡 2023 年的/);
 assert.match(evidenceScope(['SGP','VNM'],[2010,2011]),/新加坡 2023 年、新加坡 2024 年、越南 2009 年、越南 2023 年/);
 assert.match(caseEvidence.SGP.population,/1,661/);
 assert.match(caseEvidence.SGP.location,/表 6.7/);assert.match(caseEvidence.VNM.location,/圖 S.2/);
 assert(!evidenceScope(['SGP','VNM'],[2009,2023,2024]).includes('未涵蓋'));
 // One survey can span two years. Separate waves do not cover intervening years.
 {
  const rows=Array.from({length:17},(_,i)=>({year:2009+i,values:[i,-i-1]}));
  rows[14].values=[0,null];rows[16].values=[null,7.123456789];
  const point=(year,status,value=null)=>({year,status,value});
  const single=p=>({kind:'single',points:[p]});
  assert.deepEqual(evidenceMatch('JPN',rows,0),single(point(2025,'missing')));
  assert.deepEqual(evidenceMatch('KOR',rows,1),single(point(2025,'available',7.123456789)));
  assert.deepEqual(evidenceMatch('HKG',rows,0),single(point(2024,'available',15)));
  assert.deepEqual(evidenceMatch('CHN',rows.slice(0,-1),1),single(point(2025,'outside')));
  assert.deepEqual(evidenceMatch('SGP',rows,0),{kind:'span',points:[point(2023,'available',0),point(2024,'available',15)]});
  assert.deepEqual(evidenceMatch('SGP',rows.slice(-2),1),{kind:'span',points:[point(2023,'outside'),point(2024,'available',-16)]});
  assert.deepEqual(evidenceMatch('VNM',rows,1),{kind:'waves',points:[point(2009,'available',-1),point(2023,'missing')]});
  assert.deepEqual(evidenceMatch('VNM',rows.slice(1,-3),0),{kind:'waves',points:[point(2009,'outside'),point(2023,'outside')]});
  for(const c of countries)if(!Object.hasOwn(caseEvidence,c))assert.deepEqual(evidenceMatch(c,rows,0),{kind:'unknown',points:[]});
 }
 for(const f of Object.values(features)){
  assert(f.lead&&f.test&&f.title);assert.equal(f.sections.length,4);
  for(const [title,body,url,by] of f.sections){assert(title&&body);if(url){secure(url);assert(by)}}
 }
 for(const [q,c] of [['財佛','KOR'],['keiretsu','JPN'],['房地產','CHN'],['高樓價','HKG']])assert(findArticles(q).includes(c));
 assert.equal(Object.keys(lenses).length,7);
 for(const [id,l] of Object.entries(lenses)){
  assert(l.examples.every(c=>individual.includes(c)));
  assert(l.indicators.every(k=>indicators.includes(k)));
  if(l.policyIndicator)assert(l.indicators.includes(l.policyIndicator));
  assert.equal(policies[id].length,2);
  assert.notEqual(policies[id][0].code,policies[id][1].code);
  for(const p of policies[id]){
   assert(individual.includes(p.code)&&Number.isInteger(p.year));
   assert(p.title&&p.policy&&p.observed&&p.limit&&p.source);secure(p.url);
  }
 }
 // Separate directly published medians from the example households.
 assert.deepEqual(hkHouseholds.map(g=>g.id),['buyer','owner','tenant','public']);
 assert.deepEqual(Object.keys(shocks),['price','rate','wage']);
 for(const group of hkHouseholds){
  assert(group.fact&&group.refs.length&&Object.keys(shocks).every(k=>group[k]));
  for(const key of group.refs)assert(hkSources[key]);
 }
 for(const [title,url] of Object.values(hkSources)){
  secure(url);assert(title);
  assert(['www.censtatd.gov.hk','www.hkma.gov.hk','www.rvd.gov.hk','www.info.gov.hk'].includes(new URL(url).hostname));
 }
 assert.equal(new URL(hkSources.deciles[1]).hash,'#page=234');
 assert.equal(hkDeciles.length,10);
 assert.deepEqual(hkDeciles[0],[2030,54.6,4670,73.4]);
 assert.deepEqual(hkDeciles[7],[3930,7.5,12000,22.2]);
 assert.deepEqual(hkDeciles[9],[22000,15.6,19000,13.4]);
 for(const row of hkDeciles)assert(row.length===4&&row.every(n=>Number.isFinite(n)&&n>0));
 for(const [kind,config] of Object.entries(shocks)){
  for(const bad of [null,undefined,'',false,'5',NaN,Infinity,-1,.001,config.max+.01])
   assert.equal(householdImpact(kind,bad),null);
  for(const n of [0,.01,config.start,config.max]){
   const scenario=householdImpact(kind,n);
   for(const x of Object.values(scenario)){
    assert(Object.values(x).every(Number.isFinite));
    if(!n){assert.equal(x.share,x.newShare);assert.equal(x.before,x.after)}
   }
  }
 }
 for(const key of ['constructor','__proto__','rent',['price']])assert.equal(householdImpact(key,1),null);
 const drop=householdImpact('price',10);
 assert.equal(drop.buyer.newDeposit,1620000);
 assert.equal(drop.owner.newEquity,600000);
 assert.equal(drop.owner.after,drop.owner.before);
 assert(Math.abs(drop.buyer.after/drop.buyer.before-.9)<1e-10);
 assert.equal(householdImpact('price',20).owner.newEquity,0);
 assert.equal(householdImpact('price',20.01).owner.newEquity,-600);
 const rise=householdImpact('rate',1);
 const payment=4800000*(.04/12)/(1-(1+.04/12)**-240);
 assert(Math.abs(rise.owner.after-payment)<1e-6);
 assert(rise.buyer.after>rise.buyer.before);
 assert.equal(rise.buyer.newDeposit,rise.buyer.deposit);
 assert.equal(rise.owner.newEquity,rise.owner.equity);
 for(const x of [drop.tenant,drop.public,rise.tenant,rise.public])assert.equal(x.newShare,x.share);
 const wages=householdImpact('wage',5);
 for(const x of Object.values(wages)){
  assert.equal(x.before,x.after);
  assert(Math.abs(x.newShare-x.share/1.05)<1e-9);
 }
 assert.equal(wages.tenant.next-wages.tenant.income,2000);
 assert.equal(wages.public.next-wages.public.income,1000);
 const example={multiple:10,deposit:20,rate:0,term:20,saving:25};
 assert.deepEqual(housing(example),{upfront:2,years:8,share:40});
 assert.equal(housing({...example,saving:0}).years,null);
 assert.equal(housing({...example,saving:0,deposit:0}).years,0);
 assert.equal(housing({...example,deposit:100,rate:3}).share,0);
 assert(Math.abs(housing({...example,rate:3}).share-53.2414)<0.001);
 for(const invalid of [{rate:-1},{saving:1e-308},{multiple:0},{deposit:101},{term:1.5},{saving:NaN}])
  assert.equal(housing({...example,...invalid}),null);
 assert.equal(windowYears(1986,2025,1960,2025).length,40);
 for(const [a,b] of [[1985,2025],[2025,2025],[2025,2026],[1959,1963],[2012,2000],[2011.5,2020]])
  assert.deepEqual(windowYears(a,b,1960,2025),[]);
 const keys={version:'a'.repeat(64),uis:'b'.repeat(64),schema:1};
 const data=Array.from({length:67},(_,i)=>({...keys,year:1960+i,supplements:{},
  values:Object.fromEntries(indicators.map(k=>[k,countries.map(()=>null)]))}));
 const dates=data.slice(-6,-1),pair=['HKG','CHN'],k='SL.UEM.TOTL.ZS';
 const put=(key,code,values)=>values.forEach((v,i)=>{dates[i].values[key][countries.indexOf(code)]=v});
 put(k,'HKG',[0,4,91,6,10]);put(k,'CHN',[3,4,null,4,5]);
 put(k,'SGP',[null,4,1,2,0]);put(k,'EUU',[1,1,1,1,2]);
 assert.equal(deltaUnit(k),'個百分點');
 // The latest run wins a tie. Test every common-year mask through 11 years
 // against a brute-force interval search, including genuine zero observations.
 {
  const rows=values=>values.map((x,i)=>({year:2015+i,values:[x,0]}));
  for(let mask=0;mask<2048;mask++){
   const series=rows(Array.from({length:11},(_,i)=>mask&(1<<i)?0:null));
   let expected=[];
   for(let i=0;i<series.length;i++)for(let j=i+2;j<=series.length;j++){
    const part=series.slice(i,j);
    if(part.length>=expected.length&&part.every(r=>r.values[0]!==null))expected=part;
   }
   assert.deepEqual(periodStudy(series).best,expected);
  }
  const a=periodStudy(rows([10,0,1,1,1,1,1,1,2,1,3]));
  assert.deepEqual(a.windows.map(w=>w.n),[11,3,5,10]);
  assert.deepEqual(a.windows.map(w=>w.deltas[0]),[-7,1,2,3]);
  assert.deepEqual(a.reversed,[true,false]);
  assert.deepEqual(periodStudy(rows([null,0,null])).windows.map(w=>w.deltas),[[null,0]]);
  assert.deepEqual(periodStudy(rows([1,0,0])).reversed,[false,false]);
  assert.equal(periodStudy(rows([1,2,3,4,5])).windows.length,2);
  const trend=values=>turningPoints(rows(values),0);
  assert.deepEqual(trend([1,3,5,3,1,3,5]),{
   largest:{year:2021,d:2},turns:[{year:2017,peak:true,value:5},{year:2019,peak:false,value:1}]});
  for(const v of [[1,2,3,3,2,1],[1,2,3,null,2,1],[0,1,2,1],[1,1,1,1,1]])
   assert.deepEqual(trend(v).turns,[]);
  assert(!trend([null,4,null,900,900]).largest);
  // Japan SP.DYN.IMRT.IN, 2016–2019. Both drops have magnitude 0.1.
  assert.equal(trend([2,2,1.9,1.9,1.8]).largest.year,2019);
  assert.equal(trend([2,1.9,1.9,1.8000000000000003]).largest.year,2016);
  assert.equal(trend([-1e-8,0,1e-8]).largest.year,2017);
  assert.equal(trend([2e21,1.9e21,1.8e21]).largest.year,2017);
  assert(!turningPoints(rows([1,4,9,1]).filter((r,i)=>i===0||i===2),0).largest);
  const inputs=[[2,2,0,2,2],[1,0,-1,null,-1],[2,3,5,null,7],[-3,-2,null,3,1]];
  const subset=dates.map((d,i)=>({...d,values:Object.fromEntries(welfareKeys.map((key,j)=>
   [key,countries.map(c=>c==='HKG'?inputs[j][i]:null)]))}));
  assert.deepEqual(welfareRows(subset,'HKG').map(x=>x.signals),[
   [false,null,null],[true,true,true],[false,false,null],[null,null,null],[true,null,false]]);
  assert.deepEqual(welfareRows([subset[0],subset[4]],'HKG')[1].signals,[true,null,null]);
  assert.deepEqual(welfareRows(subset,'CHN')[0].signals,[null,null,null]);
 }
 const result=compareSeries(dates,k,pair);
 assert.deepEqual(result.deltas,[10,2]);assert.equal(result.common.length,4);assert.equal(result.contrast,8);
 assert.equal(compareSeries(dates,k,['HKG','EUU']).contrast,null);
 assert.deepEqual(compareSeries(dates,k,['HKG','SGP']).deltas,[10,null]);
 for(const key of ['SI.POV.NAHC','SI.POV.GINI']){
  put(key,'HKG',[20,18,17,16,15]);put(key,'CHN',[27,26,25,24,23]);
  assert.equal(compareSeries(dates,key,pair).contrast,null);
 }
 put(k,'BOL',[1.2,1,1,1,1.1]);put(k,'COG',[9.3,9,9,9,9.2]);
 assert.equal(compareSeries(dates,k,['BOL','COG']).contrast,0);
 put(k,'COG',[9.3,9,9,9,9.20000001]);
 assert(compareSeries(dates,k,['BOL','COG']).contrast<0);
 assert.throws(()=>compareSeries(dates,k,['CHN','CHN']));
 assert.throws(()=>compareSeries(dates,'bad',pair));
 for(const bad of [[],[dates[0]],[dates[0],dates[2]],dates.slice().reverse(),
  [dates[0],{...dates[1],uis:'new'}],[dates[0],{...dates[1],version:'different'}]])
  assert.throws(()=>compareSeries(bad,k,pair));
 assert.deepEqual(policyWindow(dates,k,{year:2023,code:'HKG'}),{
  years:[2021,2022,2024,2025],values:[0,4,6,10],missing:[],before:2,after:8,delta:6});
 const gap=policyWindow(dates,k,{year:2023,code:'SGP'});
 assert.deepEqual(gap.missing,[2021]);assert(!('delta' in gap));
 for(const [id,lens] of Object.entries(lenses)){
  if(id==='149'){assert.equal(pairedContext(dates,lens,pair),null);continue}
  const [a,b]=lens.indicators;
  put(a,'HKG',[9,0]);put(a,'CHN',[6,1]);put(b,'HKG',[3,0]);put(b,'CHN',[2,null]);
  const rows=pairedContext(dates.slice(0,2),lens,pair);
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].values,id==='148'?[3,3]:['150','154'].includes(id)?null:[6,4]);
  if(id==='148'){
   put(b,'HKG',[0]);assert.deepEqual(pairedContext(dates.slice(0,1),lens,pair),[]);
  }
 }

 // Structures must use the same observations across ALL columns. Do not mix
 // asynchronous "latest" values or compute a national gap against an aggregate.
 const {structures,compareStructure,livingCosts,budgetAtPrices,cpi,gniPPP}=await import('../review/society-model.js');
 for(const [,group] of structures){
  assert.equal(new Set(group).size,3);
  for(const id of group)assert.equal(deltaUnit(id),'個百分點');
 }
 const shape=dates.map(d=>({...d,values:{...d.values}}));
 for(const key of structures[0][1]){
  shape.forEach((d,i)=>{
   const a=d.values[key]=countries.map(()=>null);
   for(const [code,v] of [['HKG',10+2*i],['CHN',10+i],['EUU',5]])a[countries.indexOf(code)]=v;
  });
 }
 shape[4].values[structures[0][1][1]][countries.indexOf('HKG')]=null;
 const aligned=compareStructure(shape,pair,0);
 assert.equal(aligned.last.year,2024);assert.equal(aligned.common.length,4);
 assert.equal(aligned.rows[0].start.gap,0);assert.equal(aligned.rows[0].shift,3);
 assert.equal(compareStructure(shape,pair.slice().reverse(),0).rows[0].shift,-3);
 assert.equal(compareStructure(shape.slice(-2),pair,0).rows[0].shift,null);
 assert.equal(compareStructure(shape,['HKG','EUU'],0).rows[0].end.gap,null);
 assert.throws(()=>compareStructure(shape,pair,99));
 assert.throws(()=>compareStructure(shape,[pair[0],pair[0]],0));

 put(cpi,'HKG',[100,null,110,115,120]);put(cpi,'CHN',[50,45,45,45,45]);
 put(gniPPP,'HKG',[0,5,null,80,null]);put(gniPPP,'CHN',[4,3,null,25,32]);
 const {series,ppp}=livingCosts(dates,pair);
 assert.deepEqual(ppp,{year:2024,values:[80,25]});
 assert.equal(series[0].trend[1].value,null);
 assert.equal(series[1].trend.at(-1).value,90);
 assert.deepEqual(budgetAtPrices(100,100,8000,0),{cost:8000,price:0,power:0});
 assert.equal(budgetAtPrices(100,120,8000,20).power,0);
 assert.equal(budgetAtPrices(50,45,8000,-100).power,-100);
 const r=budgetAtPrices(100,120,8000,10);
 assert.equal(r.cost,9600);assert(Math.abs(r.power+100/12)<1e-10);
 assert.equal(budgetAtPrices(100,80,100,0).power,25);
 for(const bad of [[0,90,1,0],[null,10,1,0],[10,null,1,0],[1,0,1,0],[1,2,0,0],[1,2,1e10,0],
  [1,2,1,-101],[1,2,1,501],[1,2,1,.001],[1,1,1.001,2],[1,2,1,Infinity],[1,2,NaN,0]])
  assert.equal(budgetAtPrices(...bad),null);
 assert.equal(livingCosts(dates,['HKG','SGP']).ppp,undefined);
 assert.throws(()=>livingCosts([dates[0],dates[2]],pair));
 console.log('Stages 162–163: aligned structure panels, gaps, GNI, indexed CPI, inflation, deflation and household sensitivity passed.');
 // Exercise the real demand-loaded UI against a synthetic, version-locked snapshot.
 // The lens fixtures above reuse these keys. Pin the UI's zero and single gap.
 put(k,'HKG',[0,4,91,6,10]);put(k,'CHN',[3,4,null,4,5]);
 put('SI.POV.GINI','HKG',[20,18,17,16,15]);put('SI.POV.GINI','CHN',[27,26,25,24,23]);
 const rd='GB.XPD.RSDV.GD.ZS';
 put(rd,'HKG',[0,1,2,3,4]);dates[1].supplements.HKG='estimated';
 put(rd,'SGP',[null,null,0,1,null]);dates[3].supplements.SGP='estimated';
 const manufacturing='NV.IND.MANF.ZS';
 for(const d of data)if(d.year>=2015&&d.year<=2025){
  d.values[manufacturing][countries.indexOf('KOR')]=7.123456789;
  d.values[manufacturing][countries.indexOf('JPN')]=d.year===2025?null:11;
 }
 const index={...keys,economies:countries,indicators,first:1960,last:2026,years:{},growth:{},inflation:{}};
 for(const d of data){
  index.years[d.year]=indicators.map(key=>individual.filter(code=>d.values[key][countries.indexOf(code)]!==null).length);
  index.growth[d.year]=d.values[growth];index.inflation[d.year]=d.values[inflation];
 }
 const s={snapshot:keys.version,uis:keys.uis,fetchedAt:'2026-12-20T00:00:00.000Z'};
 const doc={baseURI:'https://example.invalid/app/',createElementNS(ns,tag){return this.createElement(tag)},
  createElement(tag){return {tag,ownerDocument:doc,children:[],dataset:{},attributes:{},value:'',
   get firstChild(){return this.children[0]},get valueAsNumber(){return this.value===''?NaN:Number(this.value)},
   getAttribute(k){return this.attributes[k]},setAttribute(k,v){this.attributes[k]=v},addEventListener(){},focus(){},
   append(...nodes){if(tag==='select'&&!this.children.length)this.value=nodes[0].value;this.children.push(...nodes)},
   replaceChildren(...nodes){this.children=nodes},
   nodes(){return [this,...this.children.flatMap(x=>x.nodes())]}}}};
 const host=doc.createElement('div'),get=id=>host.nodes().find(x=>x.id==='soc-'+id);
 const text=id=>get(id).nodes().map(x=>x.textContent).join(' ');
 const choose=async(id,v)=>{const field=get(id);field.value=v;await field.onchange()};
 const toggle=async open=>{const panel=get('compare');panel.open=open;await panel.ontoggle()};
 const calls=[],ctl=new AbortController(),saved=globalThis.fetch;
 let corrupt=2020,ready=false,hold,cancel,release;
 try{
  globalThis.fetch=async(url,options)=>{
   assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
   const file=url.pathname.split('/').pop();calls.push(file);
   if(file==='index.json')return Response.json(index);
   const year=parseInt(file,10),d=data[year-1960];
   if(hold===year){
    cancel=options.signal;
    return new Promise(resolve=>{release=()=>resolve(Response.json(d))});
   }
   return Response.json(year===corrupt?{...d,version:'bad'}:d);
  };
  mountSociety(host,'HKG',ctl.signal,()=>ready?s:null);
  assert(get('deep'));assert.equal(get('economy').children.length,170);
  assert(get('households')&&findArticles('準買家').includes('HKG'));
  assert.equal(get('distribution').nodes().filter(n=>n.tag==='td').length,20);
  assert.match(text('distribution'),/54\.6%/);
  const originalFacts=text('records'),originalResult=text('impact');
  for(const [title,url] of Object.values(hkSources)){
   const a=get('households').nodes().find(node=>node.href===url&&node.textContent.includes(title));
   assert(a&&a.rel==='noopener noreferrer'&&a.target==='_blank');
  }
  function magnitude(v){get('magnitude').value=v;get('magnitude').oninput()}
  assert.equal(get('impact').children.length,4);
  assert.match(text('impact-buyer'),/1,620,000/);
  magnitude('20.01');assert.match(text('impact-owner'),/-600 元（負資產）/);
  magnitude('20');assert.match(text('impact-owner'),/→ 0 元/);
  await choose('shock','rate');
  assert.equal(get('magnitude').value,'1');assert.match(text('impact-status'),/4%/);
  for(const v of ['','11','0.001','-1']){
   magnitude(v);assert.equal(get('impact').children.length,0);
   assert.equal(get('magnitude').attributes['aria-invalid'],'true');
  }
  magnitude('0');assert.match(text('impact-status'),/幅度為零/);
  assert.equal(get('magnitude').attributes['aria-invalid'],'false');
  await choose('shock','wage');assert.match(text('impact-tenant'),/42,000/);
  assert.equal(text('records'),originalFacts);
  get('household-reset').onclick();assert.equal(text('impact'),originalResult);
  await choose('lens','150');assert(!get('households'));
  await choose('lens','149');assert(get('households')&&get('housing'));
  await choose('economy','KOR');assert(!get('households')&&get('housing'));
  await choose('economy','HKG');assert.equal(text('impact'),originalResult);
  assert.equal(calls.length,0);
  get('search').value='財佛';assert(get('households'));get('search').oninput();assert.equal(get('economy').value,'KOR');assert(!get('households'));
  get('search').value='no-such-article';get('search').oninput();assert(get('body').hidden);assert(!get('households'));
  get('clear').onclick();assert.equal(get('economy').value,'HKG');
  await choose('lens','149');assert.match(text('cost'),/19.5 年/);
  get('saving').value='0';get('saving').oninput();assert.match(text('cost'),/無法累積/);
  assert.equal(calls.length,0);
  await toggle(true);assert(get('retry')&&get('case'));assert.equal(calls.length,0);
  ready=true;await get('retry').onclick();
  assert(get('retry')&&!get('summary')&&get('households'));assert.equal(calls[0],'index.json');
  corrupt=null;await get('retry').onclick();
  assert(get('summary')&&get('plot'));assert.equal(get('indicator').children.length,112);
  assert.equal(get('annual').nodes().filter(x=>x.tag==='a').length,22);
  assert(!calls.includes('2026.json'));assert.equal(get('last').value,'2025');
  const count=calls.length;
  // Re-use the current window, even on missing data. Only explicit input
  // changes may update the local examples; they never trigger a request.
  {
   const open=id=>{const p=get(id);p.open=true;p.ontoggle()};
   assert(!get('purchasing'));
   open('structure');open('living');
   assert.match(text('structure-result'),/沒有兩地三項/);
   assert.match(text('purchasing'),/無法試算/);
   await choose('peer','CHN');await choose('first','2021');await get('run').onclick();
   open('living');
   assert.match(text('purchasing'),/12,000/);
   assert.match(text('living'),/2024 年 80/);
   assert(get('prices').nodes().some(x=>x.tag==='svg'));
   assert.equal(get('cost-basis').nodes().filter(x=>x.tag==='a').length,2);
   const field=get('income');
   field.value='';field.oninput();assert.equal(field.attributes['aria-invalid'],'true');
   assert.doesNotMatch(text('purchasing'),/12,000/);
   field.value='20';field.oninput();assert.match(text('purchasing'),/購買力變化 0 %/);
   get('budget-reset').onclick();assert.equal(field.value,'10');
   assert.equal(calls.length,count);
   await choose('first','2015');await get('run').onclick();
  }
  // The same page already loaded 2015–25 for society. These three panels
  // should reuse the validated index and every year, even after map navigation.
  const {mountBenchmark}=await import('../review/benchmark.js');
  const rank=doc.createElement('div'),panel=id=>rank.nodes().find(x=>x.id===id);
  doc.baseURI+='?economy=HKG';
  await mountBenchmark(rank,{...s,economy:'HKG',indicator:growth,last:2025},true,ctl.signal);
  for(const id of ['bench-evolution','bench-recovery']){
   const box=panel(id);box.open=true;await box.ontoggle();
  }
  assert(panel('evo-results')&&panel('rec-summary'));
  assert(!panel('evo-retry')&&!panel('rec-retry'));
  assert.equal(calls.length,count);
  await choose('shock','wage');assert(get('summary'));assert.equal(calls.length,count);
  await choose('indicator',rd);
  assert.equal(get('plot').nodes().filter(e=>e.attributes['data-source']==='uis').length,1);
  assert.match(text('plot'),/UNESCO UIS 補充 · 估計/);
  const uis=get('annual').nodes().find(e=>e.textContent==='UIS 估計');
  assert.equal(uis.href,'./wdi-supplements/rd-'+keys.uis+'.json');
  await choose('indicator',k);assert.match(text('summary'),/起年或終年缺值/);
  // Distinguish gaps, complete windows, zeroes and absent case years.
  assert.match(text('coverage'),/香港缺值 6 年（2015、2016、2017 等年份）/);
  assert.match(text('coverage'),/中國內地缺值 7 年（2015、2016、2017 等年份）/);
  assert(!text('coverage').includes('2018'));
  await choose('first','2021');
  assert(!get('summary')&&!get('coverage'));
  assert.match(text('compare-scope'),/年份不同/);
  await get('run').onclick();
  assert.match(text('coverage'),/中國內地缺值 1 年（2023 年）/);
  assert(!text('coverage').includes('香港缺值'));
  {
   const open=id=>{const p=get(id);p.open=true;p.ontoggle()};
   assert.equal(get('timeline').children.length,5);
   assert.deepEqual(get('timeline').children.map(x=>x.className),['gap0','gap0','gap1','gap0','gap0']);
   assert(text('timeline').includes('中國內地缺值'));
   assert.match(text('period'),/80%/);
   assert.match(text('suggest'),/2024–2025/);
   assert.match(text('period'),/建議期內變化 · 香港 [+]4 個百分點 ／ 中國內地 [+]1 個百分點/);
   assert(!get('restore'));
   assert.match(text('sensitivity'),/2023–2025/);
   assert(!get('living-HKG'));
   open('turns');open('welfare');
   assert.match(text('turns'),/2022–2023 年 · [+]87 個百分點/);assert(!text('turns').includes('高點 91'));
   const empty=code=>!get('living-'+code).nodes().some(n=>n.href||n.className==='soc-row');
   assert(empty('HKG')&&empty('CHN'));
   open('living-HKG');assert(empty('CHN'));open('living-CHN');
   assert.equal(get('welfare').nodes().filter(n=>n.href).length,8);
   assert(get('living-HKG').nodes().filter(n=>n.href).every(n=>n.attributes['aria-label'].startsWith('香港 · ')));
   assert.equal(get('living-HKG').nodes().filter(n=>n.className==='soc-row').length,5);
   const stale=get('suggest');
   const pendingCheck=get('crosscheck');
   stale.onclick();
   pendingCheck.open=true;pendingCheck.ontoggle();
   assert(!pendingCheck.nodes().some(n=>n.id==='soc-checks'));
   assert.equal(get('first').value,'2024');assert.equal(get('last').value,'2025');
   assert(get('period').open&&get('restore')&&!get('suggest'));
   assert.equal(get('annual').nodes().filter(x=>x.tag==='a').length,4);
   get('restore').onclick();assert.equal(get('first').value,'2021');
   assert(!get('restore')&&get('suggest'));
   await choose('first','2020');
   assert(!get('period')&&!get('welfare')&&!get('turns'));
   stale.onclick();assert.equal(get('first').value,'2020');
   await choose('first','2021');await get('run').onclick();
   assert.equal(calls.length,count);
  }
  await choose('indicator','SI.POV.GINI');
  assert.match(text('coverage'),/每年都有觀測值/);
  assert.match(text('compare-scope'),/不計兩地之差/);
  assert(!text('summary').includes('兩地變化之差'));
  await choose('last','2024');
  assert(!get('coverage'));assert.match(text('compare-scope'),/未涵蓋中國內地 2025/);
  await choose('last','2025');await choose('indicator',k);
  assert(!text('compare-scope').includes('未涵蓋'));
  await choose('peer','JPN');
  assert.match(text('coverage'),/日本缺值 5 年（整段選期）/);
  assert(!text('compare-scope').includes('中國內地'));
  await choose('peer','CHN');
  assert.equal(calls.length,count);
  await choose('first','1960');await get('run').onclick();
  assert(!get('summary'));assert.equal(calls.length,count);
  assert(get('compare-scope').hidden);assert.equal(text('compare-scope'),'');
  await toggle(false);
  // Stage 161. Preview both citations without requesting annual data or resetting inputs.
  {
   const {guides}=await import('../review/society-features.js');
   assert.deepEqual(Object.keys(guides).sort(),['CHN','HKG','JPN','KOR','SGP','VNM']);
   const before=calls.length;
   await choose('lens','147');
   const locators={
    JPN:['https://www.chusho.meti.go.jp/keiei/torihiki/follow-up/dl/202509/result_01.pdf#page=9','https://www.chusho.meti.go.jp/pamflet/hakusyo/2026/PDF/chusho/03Hakusyo_part1_web.pdf#page=36','圖 1-1-36'],
    KOR:['https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/11/exploring-korea-s-fertility-work-and-family-policy-trends_1fe07ba5/1155864e-en.pdf#page=146','https://mods.go.kr/board.es?act=view&bid=11735&list_no=439078&mainXml=Y&mid=a20101000000','38.2%']
   };
   function expected(code){
    const primary=new URL(articles[code][7]).href;
    if(!locators[code])return [primary];
    const [url,other]=locators[code];
    assert.equal(primary,url);secure(other);
    return code==='JPN'?[primary,other,japanSummary[1]]:[primary,other];
   }
   function checkLinks(id,codes){
    const cards=get(id).nodes().filter(n=>n.className==='soc-basis');
    assert.equal(cards.length,codes.filter(c=>caseEvidence[c]).length);
    for(const code of codes)if(caseEvidence[code]){
     const entry=caseEvidence[code];
     for(const v of [articles[code][2],evidencePeriod(entry),entry.population,entry.base,entry.location])assert(text(id).includes(v));
    }
    const links=get(id).nodes().filter(n=>n.href);
    assert.deepEqual(links.map(n=>n.href),codes.flatMap(expected));
    for(const a of links){
     assert.equal(a.target,'_blank');assert.equal(a.rel,'noopener noreferrer');
    }
    for(const c of codes)if(locators[c]){
     assert(text(id).includes(articles[c][6]));
     assert(text(id).includes(locators[c][2]));
    }
   }
   for(const code of countries){
    await choose('economy',code);
    const peer=get('guide-peer').value,keys=articles[code][5];
    assert.notEqual(peer,code);assert.notEqual(peer,'EUU');
    assert.equal(articles[code][0],articles[peer][0]);
    assert.deepEqual(get('guide-topic').children.map(e=>e.value),keys);
    checkLinks('evidence',[code]);
    checkLinks('guide-reading',[code,peer]);
    assert.equal(text('guide-scope'),evidenceScope([code,peer]));
    if(caseEvidence[code]){
     assert(text('deep').includes(caseEvidence[code].mechanism));
     assert(text('deep').includes(caseEvidence[code].limit));
     assert.equal(get('deep').nodes().filter(n=>n.href===japanSummary[1]).length,code==='JPN'?1:0);
    }
    if(!guides[code])continue;
    const [partner,questions]=guides[code];
    assert.equal(peer,partner);assert.deepEqual(Object.keys(questions),keys);
    for(const key of keys){
     await choose('guide-topic',key);
     checkLinks('guide-reading',[code,partner]);
     for(const line of questions[key])assert(line&&text('guide-reading').includes(line));
    }
   }
   await choose('economy','JPN');await choose('guide-peer','VNM');
   checkLinks('guide-reading',['JPN','VNM']);
   assert.match(text('guide-scope'),/越南的全球價值鏈聯繫率/);assert(!text('guide-scope').includes('南韓'));
   await choose('economy','KOR');
   assert(get('deep').nodes().some(a=>a.href==='https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/11/exploring-korea-s-fertility-work-and-family-policy-trends_1fe07ba5/1155864e-en.pdf#page=145'));
   assert.equal(calls.length,before);
   await choose('economy','HKG');await choose('shock','wage');
   const impact=text('impact');
   await choose('guide-topic',inflation);await choose('guide-peer','SGP');
   assert(text('guide-reading').includes(articles.SGP[2]));
   assert.equal(calls.length,before);
   get('guide-run').onclick();assert(get('compare').open);await toggle(true);
   assert.equal(get('peer').value,'SGP');assert.equal(get('indicator').value,inflation);
   await choose('guide-topic','FS.AST.PRVT.GD.ZS');
   assert.equal(get('indicator').value,inflation);
   await get('guide-run').onclick();
   assert.equal(get('indicator').value,'FS.AST.PRVT.GD.ZS');
   assert.equal(text('impact'),impact);assert.equal(calls.length,before);
   // Stage 171. The original article and the selected annual series have
   // independent dates and sources, even for the same economy and year.
   const {querySpec,INDICATORS}=await import('../review/simple-query.js');
   function crosscheck(){
    const p=get('crosscheck');
    assert.equal(p.tag,'details');
    const codes=[get('economy').value,get('peer').value];
    for(const code of codes)assert(!get('check-'+code)&&!get('origin-'+code));
    p.open=true;p.ontoggle();
    for(const code of codes){
     const id='origin-'+code,entry=caseEvidence[code];
     assert.equal(get(id).tag,'details');checkLinks(id,[code]);
     assert(text(id).includes(articles[code][2]));
     for(const v of [entry?.mechanism??articles[code][3],entry?.limit??articles[code][4]])assert(text(id).includes(v));
    }
    assert.equal(calls.length,before);
   }
   function check(code,labels,years){
    const id='check-'+code,origin=get('origin-'+code).nodes();
    for(const word of labels)assert(text(id).includes(word),code+' '+word);
    const links=get(id).nodes().filter(n=>n.href&&!origin.includes(n));
    for(const a of links)assert(a.attributes['aria-label'].includes(a.textContent)&&a.rel==='noopener noreferrer');
    if(years.length)assert(text(id).includes('背景指標 · '+INDICATORS[get('indicator').value][0]));
    assert.deepEqual(links.map(a=>a.href),years.map(y=>typeof y==='string'?y:
     querySpec({economy:code,indicator:get('indicator').value,from:y,to:y}).url));
   }
   crosscheck();
   check('HKG',['2024','選期內缺值'],[2024]);
   check('SGP',['跨年調查','2023','2024'],[2023,2024]);
   await choose('indicator',rd);crosscheck();
   check('SGP',['同年有背景數據','UIS 估計'],[2023,uis.href]);
   assert.match(text('check-SGP'),/\b0\b/);
   await choose('peer','VNM');crosscheck();
   assert(!get('origin-SGP'));
   check('VNM',['兩輪調查','2009','選期外','2023','選期內缺值'],[2023]);
   await choose('peer','IRL');crosscheck();
   check('IRL',['個案統計期未確定'],[]);
   await choose('peer','CHN');crosscheck();
   check('CHN',['2025','選期內缺值'],[2025]);
   await choose('economy','KOR');
   assert.equal(get('peer').value,'JPN');assert.equal(get('indicator').value,articles.KOR[5][0]);
   assert.match(text('compare-scope'),/統計期不同/);
   assert.equal(get('indicator').value,manufacturing);
   function check2025(){
    crosscheck();
    check('KOR',['同年有背景數據','7.123456789'],[2025]);
    check('JPN',['選期內缺值'],[2025]);
    assert(!text('check-JPN').includes('同年有背景數據'));
   }
   check2025();
   assert.match(text('suggest'),/2015–2024/);
   get('suggest').onclick();crosscheck();
   for(const code of ['KOR','JPN']){
    check(code,['選期外','2025'],[]);
    assert.doesNotMatch(text('check-'+code),/選期內缺值|同年有背景數據/);
   }
   get('restore').onclick();check2025();
   await choose('last','2024');
   assert(!get('crosscheck')&&!get('origin-KOR')&&!get('check-JPN'));
   assert.match(text('compare-scope'),/未涵蓋南韓 2025 年、日本 2025 年/);
   assert(!get('summary'));assert.equal(calls.length,before);
   await toggle(false);await choose('lens','149');assert(!get('guide'));
  }

  for(const [id,list] of Object.entries(policies)){
   await choose('lens',id);assert(get('policy'));
   get('use-pair').onclick();await toggle(true);
   assert.equal(get('economy').value,list[0].code);assert.equal(get('peer').value,list[1].code);
   assert.equal(get('indicator').value,lenses[id].policyIndicator??lenses[id].indicators[0]);
   assert.equal(get('first').value,String(Math.min(...list.map(x=>x.year))-2));
   assert.equal(get('last').value,String(Math.max(...list.map(x=>x.year))+2));
   assert.equal(Boolean(get('joint')),id!=='149');
   for(const p of list)assert(text('windows').includes(p.title));
   await get('pick-0').onclick();assert.equal(get('indicator').value,lenses[id].indicators[0]);
   await toggle(false);
  }
  assert.equal(calls.filter(x=>x==='index.json').length,1);
  await toggle(true);hold=1960;
  await choose('first','1960');await choose('last','1961');
  const pending=get('run').onclick();assert(cancel&&!cancel.aborted);
  await toggle(false);assert(cancel.aborted);release();await pending;assert(!get('summary'));
 }finally{ctl.abort();globalThis.fetch=saved}
 console.log('Stage 171 passed: case dates, missing and zero values, original sources, UIS, lazy details and apply/restore without extra reads.');
 console.log('Stages 166–169 passed: 2048 period masks, sensitivity, turns, welfare, apply/restore and six sourced case studies.');
 console.log('Stage 165 passed: evidence cards, J-Net21, paired scope and year warnings, no stale coverage or extra reads.');
 console.log('Stage 156 passed: HK households, income deciles, cited evidence, isolated price, rate and pay scenarios.');
 console.log('Stages 147–155 passed: 170 readings, 6 features, 7 lenses, housing scenarios, 14 policies, matched years, provenance, retry and cancellation.');
};

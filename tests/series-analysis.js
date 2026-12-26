const assert=require('node:assert/strict');

module.exports=async function testSeries(){
 const {analyse,money,history,renderSeries,catalogue,prices}=await import('../review/series-analysis.js');
 const {INDICATORS,ECONOMIES}=await import('../review/simple-query.js');
 const {ageStructure}=await import('../review/population-pyramid.js');
 const [cpi,inflation,deflator]=prices;
 const gdp='NY.GDP.MKTP.CD',growth='NY.GDP.MKTP.KD.ZG',rd='GB.XPD.RSDV.GD.ZS';
 const series=(indicator,values,first=2020)=>({
  indicator,economy:'HKG',snapshot:'one',fetchedAt:'2026-12-24T00:00:00Z',updated:'2026-12-16',
  first,last:first+values.length-1,rows:values.map((value,i)=>({year:first+i,value,returned:true}))
 });
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
 assert.equal(Object.keys(ECONOMIES).length,170);
 assert.equal(Object.keys(INDICATORS).length,112);
 for(const economy of Object.keys(ECONOMIES)){
  for(const indicator of Object.keys(INDICATORS)){
   const s={...series(indicator,[100,null,121]),economy};
   const d=analyse(s,true);
   assert.equal(d.delta,21);
   assert.equal(d.median,110.5);
   assert.equal(d.annual,10.5);
   assert.deepEqual(d.steps,[]);
   if(INDICATORS[indicator][1]==='%'||['SI.POV.GINI','BN.CAB.XOKA.CD','BX.KLT.DINV.CD.WD'].includes(indicator)){
    assert.equal(d.compound,undefined);
   }else near(d.compound,10);
  }
 }
 const s=series(gdp,[null,100,0,-1,-1,50,900,3,Infinity,null]);
 s.rows[6].status='F';
 s.rows[7].returned=false;
 const d=analyse(s);
 assert.deepEqual([d.n,d.low.year,d.high.year,d.median,d.delta,d.up,d.down],[5,2023,2021,0,-50,1,2]);
 assert.equal(d.compound,undefined);
 assert.deepEqual(d.move,{year:2022,d:-100});
 assert.equal(analyse(s,true).delta,undefined);
 assert.equal(analyse(series(cpi,[null,0])).n,1);
 assert.equal(analyse(series(cpi,[null,null])).n,0);
 assert.deepEqual(money(100,125,10000),{cost:12500,power:8000});
 assert.deepEqual(money(125,100,10000),{cost:8000,power:12500});
 for(const x of [NaN,null,0,-1,Infinity,Number.MIN_VALUE])assert.equal(money(1,10,x),null);
 const parts=[];
 const all=await history(s,(code,first,last)=>{
  parts.push([code,first,last]);
  return series(code,Array(last-first+1).fill(1),first);
 });
 assert.deepEqual(parts,[[gdp,1960,1999],[gdp,2000,2026]]);
 assert.equal(analyse(all).n,67);
 for(const mismatch of [{economy:'CAN'},{updated:'older'},{snapshot:'different'}]){
  await assert.rejects(history(s,()=>({...s,...mismatch})),/版本/);
 }
 // Independent DOM stand-in covers labels and event handlers without loading the app.
 const doc={createElement(tag){
  return {tag,ownerDocument:doc,children:[],dataset:{},get valueAsNumber(){return Number(this.value)},
   setAttribute(key,value){this[key]=value},addEventListener(key,f){this['on'+key]=f},
   append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
   text(){return this.textContent+this.children.map(x=>x.text()).join(' ')},
   nodes(){return [this,...this.children.flatMap(x=>x.nodes())]}
  };
 }};
 const host=doc.createElement('div');
 const draw=async(code,values,read=k=>series(k,[1,-1,2]),exact=false)=>{
  host.replaceChildren();
  await renderSeries(host,series(code,values),read,exact);
  return host.text();
 };
 assert.match(await draw(growth,[7,20,-10]),/實質累計增長 \+8%/);
 assert.doesNotMatch(await draw(growth,[7,null,5]),/實質累計增長/);
 const price=await draw(deflator,[7,20,-10],k=>series(k,k===cpi?[100,99,125]:[3,-1,2]));
 assert.match(price,/平減指數累計變化 \+8%/);
 assert.doesNotMatch(price,/實質累計增長/);
 assert.match(price,/通縮 1 年/);
 assert.match(price,/12500.00.*8000.00/);
 const amount=host.nodes().find(e=>e.id==='cpi-amount');
 amount.value='0';amount.oninput();
 assert.match(host.text(),/有效正數/);
 assert.match(await draw(cpi,[1,1e12]),/1.000e-8/);
 assert.match(await draw(inflation,[1,2,3],k=>series(k,[null,100,110]),true),/無法換算/);
 assert.match(await draw(rd,[101,99]),/核對原始來源/);
 assert.match(await draw('BX.KLT.DINV.CD.WD',[0,7]),/現價金額/);
 const lend='FR.INR.LEND',deposit='FR.INR.DPST';
 for(const code of [lend,deposit]){
  const read=k=>series(k,k===lend?[4,7,8]:[1,2,null]);
  const text=await draw(code,read(code).rows.map(r=>r.value),read);
  assert.match(text,/2021 年為 \+5 個百分點，較 2020 年變化 \+2 個百分點/);
 }
 const unavailable=await draw(lend,[1,2,4],()=>{throw Error()});
 assert.match(unavailable,/配對資料暫不可用/);
 assert.match(unavailable,/\+3 個百分點/);
 let selected;
 await catalogue(host,series(gdp,[1,2]),k=>series(k,[null,k===rd?null:0]),false,k=>selected=k);
 assert.match(host.text(),/兩筆以上 1、單筆 110、無值 1/);
 const buttons=host.nodes().filter(e=>e.tag==='button');
 assert.deepEqual(buttons.map(b=>b.dataset.indicator),Object.keys(INDICATORS));
 buttons.find(e=>e.dataset.indicator===rd).onclick();
 assert.equal(selected,rd);
 // Male/female values alternate, age bins are five years wide through 100+.
 const cells=Array(42).fill(0);
 assert.equal(ageStructure(cells).ratio,null);
 cells[5]=20;cells[6]=30;cells[25]=50;cells[26]=8;cells[41]=12;
 assert.deepEqual(ageStructure(cells),{young:20,work:80,older:20,total:120,ratio:50});
 console.log('Stage 143: 170 × 112 catalogue, precise years, gaps, prices, paired series and age structure passed.');
};

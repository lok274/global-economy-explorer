// Synthetic values in isolated ESM contexts. No release, network, browser storage or file writes.
const assert=require('node:assert/strict');
const {createModuleHarness}=require('./esm-harness');

const statusLabel='來源已刊載・觀測值狀態未標明（不等於實績）';
const sourceVersion='WDI-2026-12-16-921e25bd81c51a40ec453299';
const gdpSource='Country official statistics, National Statistical Organizations and/or Central Banks;\nNational Accounts data files, Organisation for Economic Co-operation and Development (OECD);\nStaff estimates, World Bank (WB)';
const servicesSource='Country official statistics, National Statistical Offices (NSOs);\nNational Accounts data files, Central Banks;\nStaff estimates, World Bank (WB)';
const series=[
 ['NY.GDP.MKTP.CD','nominal_gdp_usd_billions','十億美元',125.125,gdpSource,'名義 GDP（現價）'],
 ['NY.GDP.MKTP.KD.ZG','real_gdp_growth_percent','%',-3.2512345,gdpSource,'實質 GDP 按年增長率'],
 ['NV.SRV.TOTL.ZS','services_share_percent','%',65.5,servicesSource,'服務業增加值佔 GDP 比重']
];
function fixture(){
 const rows=series.flatMap(([seriesCode,referenceMeasure,unit,value,attribution])=>['IDN','IND','JPN','SGP','ZAF'].map(economyId=>{
  const fiscal=economyId==='IND';
  return {id:['OBS',sourceVersion,seriesCode,economyId,2024].join('.'),economyId,seriesCode,referenceMeasure,value,unit,
   periodStart:fiscal?'2024-04-01':'2024-01-01',periodEnd:fiscal?'2025-03-31':'2024-12-31',periodBasis:fiscal?'fiscal':'calendar',
   label:statusLabel,sourceVersion,sourceUrl:'https://api.worldbank.org/v2/country/'+economyId+'/indicator/'+seriesCode+'?source=2&date=2024&format=json&footnote=y',
   license:'CC BY-4.0',licenseUrl:'https://datacatalog.worldbank.org/public-licenses#cc-by',attribution,
   transformation:unit==='%'?'保留 WDI 原始百分比，不作四捨五入':'美元 × 10⁻⁹ = 十億美元；不改變價格基礎'};
 }));
 return {schemaVersion:'3.0.0',activeId:'REF.'+'a'.repeat(32),transactions:2,rows};
}

class Element{
 constructor(tag){
  this.tag=tag;this.children=[];this.textContent='';this.style={};this.classList={toggle(){},add(){}};
 }
 append(...items){this.children.push(...items)}
 replaceChildren(...items){this.children=items}
 setAttribute(){}
 addEventListener(){}
}
const flatten=node=>[node,...node.children.flatMap(flatten)];
const text=node=>flatten(node).map(n=>n.textContent).filter(Boolean).join(' ');
async function render(ref){
 const nodes=new Map(),events={},requests=[],location={hash:'#overview'};
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Element('div'));return nodes.get(id)};
 const app=createModuleHarness({Node:Element,location,window:{addEventListener:(k,f)=>{events[k]=f}},
  document:{getElementById:get,createElement:t=>new Element(t),querySelectorAll:()=>[]},fetch:url=>requests.push(url)});
 await app.load('governance/console.js');
 assert.doesNotMatch(text(get('global-notice')),/治理控制台已封鎖/);
 assert.equal(app.cache.has('governance/reference-view.js'),false);
 assert.equal(app.cache.has('data/reference-publication.js'),false);
 // Replace only this VM's in-memory projection after checking the cold overview.
 const data=await app.load('data/reference-publication.js');
 Object.assign(data.REFERENCE_PUBLICATION,structuredClone(ref));
 location.hash='#publication';events.hashchange();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(app.cache.has('governance/reference-view.js'),true);
 assert.deepEqual(requests,[]);
 return get('reference-publication');
}

(async()=>{
 const {referenceView,LABEL}=await import('../governance/reference-view.js');
 assert.equal(LABEL,statusLabel);
 const input=fixture(),output=referenceView(input);
 assert.deepEqual(input,fixture());
 assert.equal(output.valid,true);
 assert.equal(output.rows.length,15);
 assert.equal(output.activeId,input.activeId);
 assert.equal(output.transactions,2);
 assert.deepEqual(output.rows.filter(r=>r.periodLabel==='財政年度').map(r=>r.economyId),['IND','IND','IND']);
 assert.deepEqual(output.rows.map(r=>r.id),input.rows.map(r=>r.id));
 assert.equal(referenceView({...input,rows:input.rows.toReversed()}).valid,true);
 const panel=await render(input),elements=flatten(panel);
 assert.match(text(panel),/15 筆/);
 assert.ok(text(panel).includes(statusLabel));
 assert.deepEqual(elements.filter(e=>e.tag==='th').map(text),['經濟體','指標','數值及單位','精確統計期間','來源與授權']);
 const records=elements.find(e=>e.tag==='tbody').children;
 assert.equal(records.length,15);
 for(const [i,row] of records.entries()){
  const r=input.rows[i],cells=row.children;
  assert.ok(text(cells[0]).includes(r.economyId));
  assert.equal(text(cells[1]),series[Math.floor(i/5)][5]+' '+r.seriesCode);
  assert.equal(text(cells[2]),String(r.value)+(r.unit==='%'?'%':' 十億美元'));
  assert.equal(text(cells[3]),r.periodStart+' — '+r.periodEnd+' · '+(r.economyId==='IND'?'財政年度':'曆年'));
  assert.ok(text(cells[4]).includes(r.attribution)&&text(cells[4]).includes(r.transformation));
  const links=flatten(cells[4]).filter(n=>n.tag==='a');
  assert.deepEqual(links.map(a=>a.href),[r.sourceUrl,r.licenseUrl,'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets']);
  assert.ok(links.every(a=>a.rel==='noopener noreferrer'));
 }
 assert.equal(elements.some(n=>n.tag==='button'||n.download),false);

 const empty={schemaVersion:'2.0.0',transactions:0,activeId:null,rows:[]};
 const legacy={...empty,transactions:1,activeId:'REF.'+'b'.repeat(32),rows:input.rows.slice(0,5).map(({seriesCode,referenceMeasure,...r})=>r)};
 assert.equal(referenceView(empty).valid,true);
 assert.equal(referenceView({...legacy,transactions:3,rows:[]}).valid,true);
 assert.match(text(await render(empty)),/目前沒有已發布的參考數據/);
 assert.equal(referenceView(legacy).rows.length,5);
 assert.match(text(await render(legacy)),/名義 GDP（現價） NY.GDP.MKTP.CD 125.125 十億美元/);
 assert.equal(referenceView({...legacy,rows:input.rows.slice(0,5)}).valid,false);

 const invalid=[
  x=>x.rows.pop(),x=>x.rows.push(x.rows[0]),x=>x.rows[14]=x.rows[9],x=>x.rows[1]=null,
  x=>x.rows=[],x=>x.rows=null,x=>x.schemaVersion='2.0.0',x=>x.schemaVersion='3.1.0',
  x=>x.activeId=null,x=>x.activeId='REF.short',x=>x.transactions=1,x=>x.transactions=2.5,x=>x.transactions=101,
  x=>x.extra=true,x=>x.rows[0].extra=true,x=>delete x.rows[0].seriesCode,x=>delete x.rows[0].referenceMeasure,
  x=>x.rows[2].economyId='EUU',x=>x.rows[0].economyId=['IDN'],x=>x.rows[0].seriesCode='other',
  x=>x.rows[5].referenceMeasure=x.rows[10].referenceMeasure,x=>x.rows[3].unit='%',x=>x.rows[8].unit='十億美元',
  x=>x.rows[0].value=-1,x=>x.rows[5].value=-101,x=>x.rows[10].value=-1,x=>x.rows[10].value=100.1,
  x=>x.rows[5].value=Infinity,x=>x.rows[10].value=NaN,x=>x.rows[5].value='1',x=>x.rows[5].value=null,
  x=>x.rows[6].periodBasis='calendar',x=>x.rows[11].periodStart='2024-01-01',x=>x.rows[7].periodEnd='2023-12-31',
  x=>x.rows[5].label='實績',x=>x.rows[9].id=x.rows[4].id,x=>x.rows[2].id+='x',x=>x.rows[2].sourceVersion+='x',
  x=>x.rows[5].sourceUrl=x.rows[10].sourceUrl,x=>x.rows[8].sourceUrl+='&date=2023',x=>x.rows[11].license='CC0',
  x=>x.rows[0].licenseUrl='https://example.invalid',x=>x.rows[10].attribution=x.rows[0].attribution,
  x=>x.rows[0].attribution=x.rows[0].attribution.replaceAll('\n',' '),x=>x.rows[10].transformation=x.rows[0].transformation
 ];
 for(const mutate of invalid){
  const broken=fixture();mutate(broken);
  assert.deepEqual(referenceView(broken),{valid:false,rows:[],activeId:null,transactions:0},String(mutate));
 }
 const blocked=fixture();blocked.rows[14].sourceUrl='https://example.invalid';
 assert.equal(text(await render(blocked)),'參考資料格式異常，已封鎖。');
 console.log('Stage 65 reference UI passed for 0, 5 and 15 rows, lazy rendering and '+invalid.length+' malformed projections.');
})().catch(error=>{console.error(error);process.exitCode=1});

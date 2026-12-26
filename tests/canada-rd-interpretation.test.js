const assert=require('node:assert/strict');

(async()=>{
 const {decomposeRdShare,RD_TABLES,rdPair}=await import('../review/rd-interpretation.js');
 const result=decomposeRdShare(2024,2025);
 assert.deepEqual(result.rd,[59324,59659]);
 assert.deepEqual(result.gdp,[3109092,3247208]);
 const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} should equal ${expected}`);
 near(result.start,1.90808120184);
 near(result.end,1.83723986884);
 near(result.rdFirst,1.91885605186);
 near(result.gdpFirst,1.82692331381);
 near(result.rdPoints,0.01054570252);
 near(result.gdpPoints,-0.08138703553);
 near(result.rdPoints+result.gdpPoints,result.end-result.start);
 assert.deepEqual(decomposeRdShare(2023,2025),{missing:['2023 年的研發支出及 GDP']});
 assert.deepEqual(decomposeRdShare(2023,2026),{missing:['2023 年的研發支出及 GDP','2026 年的研發支出及 GDP']});
 const controls={
  HKG:[2018,2025,1.12260,1.12877],CHN:[2021,2025,2.69473,2.80254],
  KAZ:[2018,2025,0.16070,0.16383],AZE:[2018,2025,0.20749,0.23220],
  SGP:[2018,2024,2.01707,1.96283],DEU:[2023,2024,3.10247,3.12427],MDA:[2024,2025,0.21582,0.23354]
 };
 const {changeFor,latestPair,ratioChange,RD_ECONOMIES}=await import('../review/change-model.js');
 const {interpret}=await import('../review/change-interpretation.js');
 const {INDICATORS,ECONOMIES}=await import('../review/simple-query.js');
 // Published Eurostat PC_GDP, independently of the derived contribution values.
 const euro={"ESP": [1.4, 1.5, 1.5, 1.5],
  "FIN": [2.99, 3.09, 3.22, 3.32],
  "FRA": [2.22, 2.17, 2.18, 2.19],
  "ITA": [1.37, 1.37, 1.4, 1.37],
  "POL": [1.44, 1.56, 1.4, 1.5],
  "PRT": [1.69, 1.68, 1.72, 1.81],
  "CZE": [1.89, 1.82, 1.82, 1.85],
  "SVN": [2.1, 2.13, 2.13, 2.37],
  "EST": [1.76, 1.84, 1.98, 2.08],
  "GRC": [1.48, 1.5, 1.52, 1.63],
  "ROU": [0.47, 0.52, 0.46, 0.52],
  "SVK": [0.98, 1.03, 0.97, 1.05],
  "LVA": [0.81, 0.82, 0.93, 1],
  "SWE": [3.5, 3.64, 3.53]};
 assert.deepEqual(Object.keys(RD_TABLES).sort(),['CAN',...Object.keys(controls),...Object.keys(euro)].sort());
 assert.deepEqual([...RD_ECONOMIES].sort(),Object.keys(RD_TABLES).sort());
 for(const [code,percent] of Object.entries(euro)){
  const t=RD_TABLES[code];
  assert.equal(Object.keys(t.rows).length,percent.length);
  percent.forEach((value,i)=>{
   const [r,g]=t.rows[2022+i];near(+((r/g)*100).toFixed(2),value);
  });
 }
 assert.equal(RD_TABLES.MUS,undefined);
 assert.equal(RD_TABLES.SWE.rows[2025],undefined);
 assert.deepEqual(RD_TABLES.MDA.rows[2024],[699.1,323932]);
 assert.deepEqual(RD_TABLES.MDA.rows[2025].slice(0,2),[825.6,353521]);
 for(const [code,t] of Object.entries(RD_TABLES)){
  assert.ok(ECONOMIES[code]);
  assert.ok(t.defaults.every(y=>t.rows[y]));
  assert.ok(t.sources.every(([,link])=>new URL(link).protocol==='https:'));
  for(const first of Object.keys(t.rows).map(Number))for(const last of Object.keys(t.rows).map(Number)){
   if(first>=last)continue;
   const c=decomposeRdShare(first,last,code);
   near(c.rdPoints+c.gdpPoints,c.end-c.start);
   near(c.rdPoints,50*(c.rd[1]-c.rd[0])*(1/c.gdp[0]+1/c.gdp[1]));
  }
 }
 const obs=(year,value,status='')=>({year,value,status,returned:true});
 assert.deepEqual(rdPair(RD_TABLES.HKG,{rows:[obs(2023,1),obs(2024,2),obs(2025,3,'F')]}),[2023,2024]);
 assert.deepEqual(rdPair(RD_TABLES.HKG,{rows:[obs(2023,1),obs(2024,2),obs(2025,0),obs(2026,4)]}),[2024,2025]);
 assert.equal(rdPair(RD_TABLES.HKG,{rows:[obs(2023,1),obs(2024,null),obs(2025,3)]}),null);
 assert.equal(latestPair([2020,2022]),null);
 assert.deepEqual(latestPair([2022,2024,2021,2018]),[2021,2022]);
 assert.throws(()=>ratioChange([1,2],[0,1]));

 for(const [code,[from,to,oldValue,newValue]] of Object.entries(controls)){
  const {rows,sources,defaults}=RD_TABLES[code];
  assert.deepEqual(Object.keys(rows).map(Number),Array.from({length:to-from+1},(_,i)=>from+i));
  assert.ok(defaults.every(year=>rows[year]));
  assert.ok(sources.every(([label,url])=>label.includes('2026')&&new URL(url).protocol==='https:'));
  for(let first=from;first<to;first++)for(let last=first+1;last<=to;last++){
   const pair=decomposeRdShare(first,last,code);
   assert.ok([...pair.rd,...pair.gdp].every(v=>Number.isFinite(v)&&v>0));
   near(pair.rdPoints+pair.gdpPoints,pair.end-pair.start);
  }
  const recent=decomposeRdShare(to-1,to,code);
  near(Number(recent.start.toFixed(5)),oldValue);
  near(Number(recent.end.toFixed(5)),newValue);
  assert.equal(decomposeRdShare(from-1,to,code).missing.length,1);
 }
 assert.equal(decomposeRdShare(2024,2025,'GBR').missing.length,2);
 const pc='NY.GDP.PCAP.CD',exp='NE.EXP.GNFS.CD',population='SP.POP.GROW';
 const sample=(key,inputs)=>changeFor(key).codes.map((indicator,i)=>({
  economy:'HKG',indicator,first:2022,last:2025,updated:'2026-12-16',snapshot:'a',
  rows:inputs[i].map((v,j)=>obs(2022+j,v))
 }));
 const registered=Object.keys(INDICATORS).filter(changeFor);
 assert.equal(registered.length,13);
 for(const key of registered)assert.ok(changeFor(key).codes.every(code=>INDICATORS[code]));
 const g=sample(pc,[[10,12.5,null,21],[100,144,40,200],[10,12,10,10]]);
 const a=interpret(pc,g);
 assert.deepEqual(a.years,[2022,2023]);near(a.data.residual,0.5);
 near(a.data.numerator,44*(1/10+1/12)/2);
 near(a.data.numerator+a.data.denominator,2);
 assert.match(interpret(pc,g,[2022,2024]).error,/2024/);
 assert.match(interpret(pc,g,[2022,2022]).error,/不同/);
 near(interpret(pc,g,[2022,2025]).data.end,20);
 g[1].snapshot='b';assert.match(interpret(pc,g).error,/版本/);g[1].snapshot='a';
 g[1].economy='MDA';assert.ok(interpret(pc,g).error);g[1].economy='HKG';
 g[2].rows[1].value=0;assert.ok(interpret(pc,g).error);
 g[2].rows[1]=obs(2023,10,'F');assert.ok(interpret(pc,g).error);
 const trade=interpret(exp,sample(exp,[[40,80],[50,60]])).data;
 assert.deepEqual(trade.balance,[-10,20]);near(trade.fromExports+trade.fromImports,30);
 assert.deepEqual(trade.volume,[90,140]);
 const share='NE.TRD.GNFS.ZS';
 const t=interpret(share,sample(share,[[110,125],[100,90],[210,215]])).data;
 assert.deepEqual(t.balance,[10,35]);near(t.fromImports,10);
 const pop=sample(population,[[1000,1100],[20,18],[70,70],[10,12],[-1,0]]);
 const demo=interpret(population,pop).data;
 near(demo.annual,10);near(demo.change,100);near(demo.percent,10);near(demo.residual,0);
 assert.deepEqual(demo.growth,[-1,0]);assert.deepEqual(demo.groups[2].counts,[100,132]);
 const twoYears=sample('SP.POP.TOTL',[[1000,null,1210],[10,null,10],[80,null,80],[10,null,10]]);
 near(interpret('SP.POP.TOTL',twoYears,[2022,2024]).data.annual,10);
 assert.ok(interpret('SP.POP.TOTL',twoYears).error);
 pop[1].rows[0].value=100.1;assert.ok(interpret(population,pop).error);
 console.log('Stages 135–141: 22 R&D tables, 13 indicators, arithmetic, common years, flags and missing inputs passed.');
})().catch(error=>{console.error(error);process.exitCode=1});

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
 const {interpret,changeSeries}=await import('../review/change-interpretation.js');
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
 assert.equal(registered.filter(code=>changeFor(code).kind!=='labour').length,13);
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

 // Stage 142 uses this same CI entry. Check the inputs independently of registration.
 const employment='SL.EMP.TOTL.SP.ZS',participation='SL.TLF.CACT.ZS',unemployment='SL.UEM.TOTL.ZS';
 const youth='SL.UEM.1524.ZS',female='SL.UEM.TOTL.FE.ZS',male='SL.UEM.TOTL.MA.ZS';
 const sectors=['SL.AGR.EMPL.ZS','SL.IND.EMPL.ZS','SL.SRV.EMPL.ZS'];
 const paid='SL.EMP.WORK.ZS',vulnerable='SL.EMP.VULN.ZS';
 const jobs=[employment,participation,unemployment];
 // A rejected chart operand must be detected before starting any extra reads.
 const loaded=new Map(),reads=[];
 const fetchExtra=async code=>{reads.push(code);return code};
 loaded.set(unemployment,{status:'rejected',reason:Error('offline')});
 await assert.rejects(changeSeries(unemployment,loaded,fetchExtra),/offline/);
 assert.deepEqual(reads,[]);
 loaded.set(unemployment,{status:'fulfilled',value:unemployment});
 assert.deepEqual(await changeSeries(unemployment,loaded,fetchExtra),jobs);
 assert.deepEqual(reads,[employment,participation]);
 await assert.rejects(changeSeries(unemployment,loaded,code=>{
  if(code===participation)throw Error('sync');
  return Promise.reject(Error('async'));
 }),/sync|async/);
 const topics={employment:jobs,youth:[youth,unemployment],gender:[female,male],sector:sectors,status:[paid,vulnerable]};
 const entries=registered.filter(code=>changeFor(code).kind==='labour');
 assert.deepEqual(entries.sort(),[...new Set(Object.values(topics).flat())].sort());
 assert.equal(entries.length,11);
 for(const key of entries){
  const {topic,codes}=changeFor(key);
  assert.deepEqual(codes,topics[topic]);
  const inputs=sample(key,codes.map(()=>[0,100,null,10]));
  const automatic=interpret(key,inputs);
  assert.deepEqual(automatic.years,[2022,2023]);
  assert.equal(automatic.data.selected,codes.indexOf(key));
  near(automatic.data.rates[automatic.data.selected].change,100);
  assert.deepEqual(interpret(key,inputs,[2022,2025]).years,[2022,2025]);
  assert.match(interpret(key,inputs,[2022,2024]).error,/2024/);
  assert.ok(interpret(key,inputs,[2025,2022]).error);
  assert.ok(interpret(key,inputs,[2023,2023]).error);
  for(const invalid of [{value:-0.001},{value:100.1},{value:NaN},{status:'F'},{returned:false}]){
   const altered=structuredClone(inputs);
   Object.assign(altered.at(-1).rows[1],invalid);
   assert.ok(interpret(key,altered).error);
   assert.ok(interpret(key,altered,[2022,2023]).error);
  }
  for(const invalid of [{economy:'CAN'},{updated:'2026-12-15'},{snapshot:'b'},{last:2024},{indicator:'other'}]){
   const altered=structuredClone(inputs);
   Object.assign(altered[0],invalid);
   assert.match(interpret(key,altered).error,/版本/);
  }
 }
 const evaluate=(key,values)=>interpret(key,sample(key,values)).data;
 // Hong Kong, 2024 and 2025. Both contributions use the same two years.
 const hk=jobs.map((_,i)=>[null,null,...[[55.139,54.778],[56.838,56.356],[2.988,2.799]][i]]);
 for(const code of jobs){
  const result=evaluate(code,hk);
  assert.equal(result.topic,'employment');
  near(result.participation,-0.46805333);
  near(result.unemployment,0.10696833);
  near(result.residual,0.000085);
  near(result.participation+result.unemployment+result.residual,-0.361);
  near(result.calculated[0],55.13968056);
 }
 const reverse=evaluate(employment,hk.map(values=>values.slice(2).reverse()));
 near(reverse.participation,0.46805333);near(reverse.unemployment,-0.10696833);
 const zero=evaluate(employment,[[0,100],[0,100],[100,0]]);
 near(zero.participation,50);near(zero.unemployment,50);
 const young=evaluate(youth,[[9.507,8.958],[2.988,2.799]]);
 near(young.gap[1],6.159);near(young.widthChange,-0.36);
 near(evaluate(youth,[[0,1],[0,0]]).widthChange,1);
 const gender=evaluate(male,[[2.37,2.275],[3.636,3.349]]);
 near(gender.gap[0],-1.266);near(gender.signedChange,0.192);near(gender.widthChange,-0.192);
 const flip=evaluate(female,[[4,8],[6,5]]);
 assert.deepEqual(flip.gap,[-2,3]);near(flip.widthChange,1);near(flip.signedChange,5);
 const structure=evaluate(sectors[1],[[0.186011,0.182377],[14,14.1],[85.8,85.7]]);
 near(structure.totals[0],99.986011);near(structure.rates[0].change,-0.003634);
 const status=evaluate(vulnerable,[[92,92.2],[5.7,5.6]]);
 near(status.rates[0].change,0.2);near(status.rates[1].change,-0.1);
 await require('./series-analysis.js')();
 await require('./benchmark-model.js')();
 await require('./evolution.js')();
 await require('./recovery.js')();
 await require('./society.js')();
 await require('./benchmark-build.js')();
 console.log('Stages 135–142: 22 R&D tables, 13 economic and 11 labour indicators, contributions, gaps, common years and missing inputs passed.');
})().catch(error=>{console.error(error);process.exitCode=1});

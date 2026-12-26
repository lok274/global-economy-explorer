const assert=require('node:assert/strict');

(async()=>{
 const {decomposeRdShare,RD_TABLES}=await import('../review/rd-interpretation.js');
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
  SGP:[2018,2024,2.01707,1.96283],DEU:[2023,2024,3.10247,3.12427]
 };
 assert.deepEqual(Object.keys(RD_TABLES).sort(),['CAN',...Object.keys(controls)].sort());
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
 console.log('Canada R&D interpretation: pinned inputs, both calculation orders, reconciled percentage-point contributions and missing years verified.');
})().catch(error=>{console.error(error);process.exitCode=1});

const assert=require('node:assert/strict');

(async()=>{
 const {decomposeRdShare}=await import('../review/canada-rd-interpretation.js');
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
 console.log('Canada R&D interpretation: pinned inputs, both calculation orders, reconciled percentage-point contributions and missing years verified.');
})().catch(error=>{console.error(error);process.exitCode=1});

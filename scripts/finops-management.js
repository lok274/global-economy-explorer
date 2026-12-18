// Offline cost scenario tool. No external pricing lookup, billing API, account access or deployment.
const fs=require('node:fs');
function safeFile(path,max){if(typeof path!=='string')throw Error('Missing JSON input');const st=fs.statSync(path);if(!st.isFile()||st.size<1||st.size>max)throw Error('JSON input beyond limit');const b=fs.readFileSync(path);if(b.length!==st.size)throw Error('Input changed while reading');return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b))}
async function main(){
 const [op,a,b,...rest]=process.argv.slice(2),{MAX_BYTES,fixture,validateInput}=await import('../finops/policy.js'),{createAssessment,validateAssessment}=await import('../finops/engine.js');if(rest.length)throw Error('Unexpected arguments');
 if(op==='--verify-policy'&&!a&&!b){validateInput(fixture);const r=await createAssessment(fixture);await validateAssessment(r);console.log('FinOps policy verified; immutable baseline and synthetic tariff only');return}
 if(op==='--fixture'&&a&&!b){console.log(JSON.stringify(await createAssessment(fixture,safeFile(a,MAX_BYTES)),null,2));return}
 if(op==='--assess'&&a){console.log(JSON.stringify(await createAssessment(safeFile(a,MAX_BYTES),b?safeFile(b,MAX_BYTES):null),null,2));return}
 if(op==='--verify-assessment'&&a&&!b){const r=await validateAssessment(safeFile(a,MAX_BYTES));console.log('Assessment integrity verified (not a bill): '+r.assessmentSha256);return}
 throw Error('Use --verify-policy | --fixture PERFORMANCE_JSON | --assess SCENARIO_JSON [PERFORMANCE_JSON] | --verify-assessment ASSESSMENT_JSON')
}
if(require.main===module)main().catch(e=>{console.error('FinOps rejected: '+e.message);process.exitCode=1});

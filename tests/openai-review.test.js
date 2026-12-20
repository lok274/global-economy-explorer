const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const a=require('../scripts/publication/ai-review'),q=require('../scripts/publication/ai-queue'),o=require('../scripts/publication/openai-review'),runner=require('../scripts/wdi-openai-review');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++},throws=(f,re)=>{assert.throws(f,re);n++};
(async()=>{
 const paths=['data/publication-ledger.json','scripts/publication/ai-review-trust.json','scripts/publication/ai-queue.js','scripts/publication/ai-review.js','scripts/publication/observation-status.js'],before=paths.map(p=>fs.readFileSync(p));
 const {task}=await a.buildTask(),baseSha='a'.repeat(40),model=o.MODEL,apiKey='fixture-openai-credential-not-real',githubToken='fixture-github-credential-not-real',clock=()=>new Date('2026-12-20T10:00:00.000Z');
 const signal=new AbortController().signal,agentId='fixture-openai-reviewer',ctx={repository:q.REPO,baseSha,task,signal};
 const sourceUrl=task.source.sourceMetadataUrl,metaUrl=task.source.series[0].metadataUrl,searchUrl='https://data.worldbank.org/indicator/NY.GDP.MKTP.CD';
 const obj=crypto.generateKeyPairSync('ed25519'),registry={policy:a.POLICY,agents:[{id:agentId,provider:'OpenAI',model,enabled:true,publicKey:obj.publicKey.export({type:'spki',format:'pem'})}]};
 const j=q.job({baseSha,task,registry,agentId});
 const env={OPENAI_REVIEW_ENABLED:'true',OPENAI_REVIEW_BASE_SHA:baseSha,OPENAI_API_KEY:apiKey,OPENAI_REVIEW_MODEL:model,OPENAI_REVIEW_SIGNING_KEY:obj.privateKey.export({type:'pkcs8',format:'pem'}),AI_QUEUE_GITHUB_TOKEN:githubToken};
 eq(runner.config(env,j).model,model);
 for(const patch of [{OPENAI_REVIEW_ENABLED:'false'},{OPENAI_REVIEW_BASE_SHA:'b'.repeat(40)},{OPENAI_API_KEY:''},{OPENAI_REVIEW_MODEL:'gpt-other'},{OPENAI_REVIEW_SIGNING_KEY:crypto.generateKeyPairSync('ed25519').privateKey.export({type:'pkcs8',format:'pem'})}])throws(()=>runner.config({...env,...patch},j),/Disabled|credential|enrolled|match/);
 let used=false;await reject(()=>runner.run({createRef:async()=>{used=true}},j,{...env,OPENAI_REVIEW_ENABLED:'false'}),/Disabled/);ok(!used);
 const check=(reference=searchUrl)=>({outcome:'pass',reference,note:'Synthetic test fixture reasoning; not real research evidence.'});
 const checks=(arr,reference)=>Object.fromEntries(arr.map(x=>[x.id,check(reference)]));
 function decision(){return {source:checks(task.checks.source,sourceUrl),rows:task.rows.map(r=>({observationId:r.observationId,checks:checks(task.checks.row,r.citation.url),statusEvidence:{classification:'unspecified',locator:'',excerpt:''}}))}}
 const excerpt=r=>['SYNTHETIC fixture only; release',task.source.sourceVersionDate,'economy',r.economyId,'series',r.seriesCode,'year',r.year,'raw',r.primary.value,'USD status: reported'].join(' ');
 function response(v,status='completed'){return {object:'response',id:'resp_fixture_test',model,status,error:null,incomplete_details:null,output:[{type:'web_search_call',status:'completed',action:{sources:[{url:searchUrl},{url:'https://example.com/injected'}]}},{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text:JSON.stringify(v)}]}]}}
 function transport(v=decision(),opts={}){
  const calls=[];
  const fetcher=async(url,init)=>{
   calls.push({url,init});if(url===o.API){
    eq(init.redirect,'error');eq(init.headers.Authorization,'Bearer '+apiKey);const body=JSON.parse(init.body);
    eq(body.model,model);eq(body.store,false);eq(body.background,false);eq(body.max_output_tokens,o.MAX_OUTPUT_TOKENS);eq(body.max_tool_calls,o.MAX_TOOL_CALLS);
    eq(body.tools[0].filters.allowed_domains,['worldbank.org']);eq(body.text.format.strict,true);ok(!init.body.includes(apiKey)&&!init.body.includes(githubToken));
    const input=JSON.parse(body.input);eq(input.task.taskSha256,task.taskSha256);eq(input.liveOfficialJson.length,15);
    return new Response(JSON.stringify(opts.apiResponse||response(v)),{status:opts.httpStatus??200,headers:{'content-type':'application/json'}});
   }
   ok(o.allowedUrl(url));ok(!init.headers.Authorization);eq(init.redirect,'error');
   let payload;
   if(url===sourceUrl)payload=[{},[{id:'2',code:'WDI',lastupdated:opts.changedVersion?'2027-01-01':task.source.sourceVersionDate}]];
   else if(url===metaUrl)payload=[{},[{id:'NY.GDP.MKTP.CD'}]];
   else if(url===searchUrl)return new Response(opts.statusText||'Synthetic generic source with no row status.',{headers:{'content-type':'text/plain'}});
   else{
    const r=task.rows.find(x=>x.citation.url===url);ok(r);
    payload=[{sourceid:'2',lastupdated:opts.changedVersion?'2027-01-01':task.source.sourceVersionDate},[{countryiso3code:r.economyId,indicator:{id:r.seriesCode},date:String(r.year),value:r.primary.value,obs_status:r.primary.obsStatus}]];
   }
   return new Response(JSON.stringify(payload),{headers:{'content-type':'application/json'}});
  };return {fetcher,calls};
 }
 async function execute(v,opts){const t=transport(v,opts);const packet=await o.review(ctx,{apiKey,model,fetcher:t.fetcher,clock,secrets:[githubToken]});return {packet,calls:t.calls}}
 const r=await execute();eq(r.calls.filter(x=>x.url===o.API).length,1);eq(r.packet.agent,{provider:'OpenAI',model,runId:'resp_fixture_test'});eq(r.packet.rows.length,13);
 ok(r.packet.rows.every(x=>x.checks.status.outcome==='uncertain'));eq((await a.validateAiPacket(q.encode(r.packet),clock())).report.counts,{candidate:0,needsCorrection:13,rejected:0});
 const rev=await execute(decision(),{changedVersion:true});eq(rev.packet.source.sourceIdentity.outcome,'uncertain');ok(rev.packet.rows.every(x=>x.checks.rawRecord.outcome==='uncertain'&&x.checks.citation.outcome==='uncertain'));
 const badRef=decision();badRef.rows[0].checks.period.reference='https://data.worldbank.org/unseen';eq((await execute(badRef)).packet.rows[0].checks.period.outcome,'uncertain');
 const invented=decision();invented.rows[0].checks.status.reference=searchUrl;invented.rows[0].statusEvidence={classification:'reported',locator:'Synthetic fixture',excerpt:excerpt(task.rows[0])};
 eq((await execute(invented)).packet.rows[0].checks.status.outcome,'uncertain');
 const proven=await execute(invented,{statusText:excerpt(task.rows[0])});eq(proven.packet.rows[0].checks.status.outcome,'pass');ok(proven.packet.rows.slice(1).every(x=>x.checks.status.outcome==='uncertain'));
 const estimate=structuredClone(invented);estimate.rows[0].statusEvidence.classification='estimated';estimate.rows[0].statusEvidence.excerpt=excerpt(task.rows[0]).replace('reported','estimated');eq((await execute(estimate,{statusText:estimate.rows[0].statusEvidence.excerpt})).packet.rows[0].checks.status.outcome,'fail');
 const missing=decision();missing.rows.pop();await reject(()=>execute(missing),/coverage/);
 const duplicate=decision();duplicate.rows[0]=duplicate.rows[1];await reject(()=>execute(duplicate),/observation/);
 const secret=decision();secret.rows[0].checks.period.note='Do not print secret: '+apiKey;await reject(()=>execute(secret),/Credential/);
 await reject(()=>execute(decision(),{httpStatus:429}),/did not succeed/);
 await reject(()=>execute(decision(),{apiResponse:response(decision(),'incomplete')}),/incomplete/);
 const refusal=response(decision());refusal.output[1].content=[{type:'refusal',refusal:'fixture'}];await reject(()=>execute(decision(),{apiResponse:refusal}),/refused/);
 const giant=response(decision());giant.padding='x'.repeat(2*1024*1024);await reject(()=>execute(decision(),{apiResponse:giant}),/oversized/);
 throws(()=>o.request(task,baseSha,[{body:'x'.repeat(192*1024)}],model,[]),/budget/);
 const wrong=response(decision());wrong.model='other-model';await reject(()=>execute(decision(),{apiResponse:wrong}),/model/);
 const tools=response(decision());tools.output.push({type:'function_call'});await reject(()=>execute(decision(),{apiResponse:tools}),/executable/);
 ok(!o.allowedUrl('https://worldbank.org.evil.test/'));ok(!o.allowedUrl(Object.assign(new URL('https://data.worldbank.org/'),{username:'fixture',password:'fixture'}).href));ok(!o.allowedUrl('https://data.worldbank.org:81/'));ok(o.allowedUrl(searchUrl));
 const aborted=new AbortController();aborted.abort();await reject(()=>o.review({...ctx,signal:aborted.signal},{apiKey,model,fetcher:()=>{throw Error('should not call')},clock}),/aborted/);
 // Real queue orchestration, synthetic model packet and fake create-only refs.
 const refs=new Map(),records=new Map();let calls=0;
 const io={assertBase:async x=>eq(x,baseSha),ref:async b=>refs.get(b)||null,createRef:async(b,sha)=>{const created=!refs.has(b);if(created)refs.set(b,sha);return{created,sha:refs.get(b)}},record:async b=>records.get(b)||null,createRecord:async(b,p,bytes,parent)=>{ok(parent===baseSha);const created=!records.has(b);if(created)records.set(b,q.parse(bytes));return{created,sha:baseSha}}};
 const result=await runner.run(io,j,env,async()=>{calls++;return {...r.packet,completedAtUtc:new Date().toISOString()}});
 eq(result.state,'blocked');eq(result.counts,{candidate:0,needsCorrection:13,rejected:0});eq(calls,1);ok(!result.publicationAllowed&&!result.independenceVerified);
 eq((await runner.run(io,j,env,async()=>{calls++;throw Error('must not retry blocked')})).state,'blocked');eq(calls,1);
 eq(records.get(q.names(j).result).packet,null);
 paths.forEach((p,i)=>eq(fs.readFileSync(p),before[i]));
 console.log('Stage 53F OpenAI review: '+n+' checks passed; synthetic transport/key/document only, no live API or publication.');
})().catch(e=>{console.error(e);process.exitCode=1});

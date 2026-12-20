const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {querySpec,parseResult,fetchQuery,statusLabel,periodYears,mountSimpleQuery,ECONOMIES,INDICATORS,ECONOMY_GROUPS,INDICATOR_GROUPS}=await import('../review/simple-query.js');
 const now=()=>new Date('2026-12-20T00:00:00Z'),input={economy:'HKG',indicator:'NY.GDP.MKTP.CD',from:'2022',to:'2025'},spec=querySpec(input,now());
 assert.equal(new URL(spec.url).origin,'https://api.worldbank.org');assert.equal(new URL(spec.url).searchParams.get('source'),'2');
 assert.deepEqual(periodYears('5',now()),{from:'2021',to:'2025'});assert.deepEqual(periodYears('10',now()),{from:'2016',to:'2025'});assert.throws(()=>periodYears('bad',now()));
 assert.equal(Object.keys(ECONOMIES).length,66);assert.equal(Object.keys(INDICATORS).length,35);
 assert.deepEqual(Object.keys(ECONOMY_GROUPS.at(-1)[1]),['EUU']);assert.equal(Object.keys(ECONOMIES).filter(x=>x!=='EUU').length,65);
 for(const [groups,lookup] of [[ECONOMY_GROUPS,ECONOMIES],[INDICATOR_GROUPS,INDICATORS]]){
  const codes=groups.flatMap(([,items])=>Object.keys(items));assert.equal(new Set(codes).size,codes.length);assert.deepEqual(codes,Object.keys(lookup));assert.ok(Object.isFrozen(groups)&&Object.isFrozen(lookup));
 }
 for(const code of ['HKG','SGP','JPN','USA','CHN','DEU','IND','BRA','EUU','IDN','MEX','SAU','ZAF'])assert.ok(Object.hasOwn(ECONOMIES,code));
 for(const code of ['NY.GDP.MKTP.CD','NY.GDP.MKTP.KD.ZG','FP.CPI.TOTL.ZG','NV.SRV.TOTL.ZS','SL.UEM.TOTL.ZS'])assert.ok(Object.hasOwn(INDICATORS,code));
 for(const economy of Object.keys(ECONOMIES))for(const indicator of Object.keys(INDICATORS)){
  const {url}=querySpec({...input,economy,indicator},now()),u=new URL(url);
  assert.equal(u.origin,'https://api.worldbank.org');assert.equal(u.pathname,'/v2/country/'+economy+'/indicator/'+indicator);
  assert.equal(u.searchParams.get('source'),'2');assert.equal(u.searchParams.get('date'),'2022:2025');
 }
 assert.equal(INDICATORS['NY.GDP.PCAP.PP.CD'][1],'國際元／人');assert.equal(INDICATORS['NY.GDP.MKTP.PP.CD'][1],'國際元');
 assert.equal(INDICATORS['SP.POP.TOTL'][1],'人');assert.equal(INDICATORS['SP.DYN.LE00.IN'][1],'年');assert.equal(INDICATORS['SP.DYN.TFRT.IN'][1],'每名女性子女數');
 assert.match(INDICATORS['GC.DOD.TOTL.GD.ZS'][0],/中央政府/);assert.match(INDICATORS['SL.EMP.TOTL.SP.ZS'][0],/ILO/);
 assert.ok(fs.statSync('review/simple-query.js').size+fs.statSync('wdi-review.js').size<=12000);
 for(const patch of [{economy:'https://other.invalid'},{economy:'__proto__'},{economy:'ZZZ'},{indicator:'constructor'},{indicator:'UNKNOWN'},{indicator:'../bad'},{from:'1959'},{to:'2027'},{from:'2026'},{from:'1960'},{from:'2022.0'}])assert.throws(()=>querySpec({...input,...patch},now()));
 const makeRow=(date,value,obs_status='',footnote='')=>({indicator:{id:input.indicator},countryiso3code:input.economy,date,value,obs_status,footnote});
 const payload=[{sourceid:'2',page:1,pages:1,total:3,lastupdated:'2026-12-16'},[makeRow('2025',null),makeRow('2022',0),makeRow('2024',1.23,'F','<b>plain</b>')]];
 const parsed=parseResult(payload,spec);
 const empty=parseResult([{page:0,pages:0,per_page:0,total:0,sourceid:null,lastupdated:null},null],spec);assert.equal(empty.rows.length,4);assert.ok(empty.rows.every(r=>r.value===null&&!r.returned));
 assert.deepEqual(parsed.rows.map(x=>x.year),[2022,2023,2024,2025]);assert.deepEqual(parsed.rows.map(x=>x.value),[0,null,1.23,null]);
 assert.equal(parsed.rows[1].returned,false);assert.equal(parsed.rows[3].returned,true);assert.match(statusLabel(parsed.rows[2]),/預測/);assert.match(statusLabel(parsed.rows[0]),/未標明/);
 for(const corrupt of [p=>p[0].sourceid='3',p=>p[0].pages=2,p=>p[0].total=2,p=>p[1][0].countryiso3code='USA',p=>p[1][0].indicator.id='bad',p=>p[1][0].date='2022',p=>p[1][0].value='0',p=>p[1][0].date='2021',p=>p[1][0].obs_status=null]){
   const copy=structuredClone(payload);corrupt(copy);assert.throws(()=>parseResult(copy,spec));
 }
 let calls=0;
 const fetched=await fetchQuery(input,{now,fetcher:async(url,opts)=>{calls++;assert.equal(url,spec.url);assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');assert.equal(opts.referrerPolicy,'no-referrer');assert.equal(opts.method,'GET');return new Response(JSON.stringify(payload))}});
 assert.equal(calls,1);assert.equal(fetched.fetchedAt,now().toISOString());assert.deepEqual(fetched.rows,parsed.rows);
 await assert.rejects(()=>fetchQuery(input,{now,fetcher:async()=>new Response('',{status:503})}),/503/);
 await assert.rejects(()=>fetchQuery(input,{now,fetcher:async()=>new Response('invalid')}),/JSON/);
 await assert.rejects(()=>fetchQuery(input,{now,fetcher:async()=>new Response('x'.repeat(600000))}),/過大/);
 class El{
  constructor(){this.children=[];this.value='';this.disabled=false;this.hidden=true;this.textContent='';this.attributes={};this.events={};}
  append(x){this.children.push(x)}replaceChildren(x){this.children=x.children||[x]}setAttribute(k,v){this.attributes[k]=v}addEventListener(k,v){this.events[k]=v}
 }
 const els=new Map(),doc={getElementById:id=>{if(!els.has(id))els.set(id,new El());return els.get(id)},createElement:()=>new El(),createDocumentFragment:()=>new El()};
 const get=id=>doc.getElementById(id);let fail=false,queryCount=0,expected=input,result=fetched;
 mountSimpleQuery(doc,{now,query:async(input)=>{queryCount++;assert.deepEqual(input,expected);if(fail)throw Error('failure');return result}});
 assert.equal(queryCount,0,'no network before click');
 for(const [id,groups] of [['query-economy',ECONOMY_GROUPS],['query-indicator',INDICATOR_GROUPS]]){
  assert.deepEqual(get(id).children.map(g=>g.label),groups.map(([label])=>label));
  assert.deepEqual(get(id).children.flatMap(g=>g.children.map(o=>o.value)),groups.flatMap(([,items])=>Object.keys(items)));
 }
 assert.equal(get('query-economy').value,'HKG');assert.equal(get('query-indicator').value,'NY.GDP.MKTP.CD');assert.equal(get('query-custom').hidden,true);assert.equal(get('query-from').value,'2021');get('query-period').value='10';get('query-period').events.change();assert.equal(get('query-from').value,'2016');get('query-period').value='custom';get('query-period').events.change();assert.equal(get('query-custom').hidden,false);get('query-from').value='2022';get('query-to').value='2025';
 await get('query-run').events.click();assert.equal(queryCount,1);assert.equal(get('query-result').hidden,false);assert.equal(get('query-rows').children[0].children[1].textContent,'0');assert.equal(get('query-rows').children[2].children[4].textContent,'<b>plain</b>');
 const old=get('query-rows').children;fail=true;await get('query-run').events.click();assert.equal(get('query-rows').children,old);assert.match(get('query-status').textContent,/上一次成功/);
 fail=false;expected={...input,economy:'KEN',indicator:'BN.CAB.XOKA.GD.ZS'};
 result=await fetchQuery(expected,{now,fetcher:async(url,opts)=>{assert.equal(opts.method,'GET');assert.equal(url,querySpec(expected,now()).url);return new Response(JSON.stringify([{sourceid:'2',page:1,pages:1,total:2,lastupdated:'2026-12-16'},[{...makeRow('2022',-3.125),countryiso3code:'KEN',indicator:{id:expected.indicator}},{...makeRow('2023',null),countryiso3code:'KEN',indicator:{id:expected.indicator}}]]))}});
 get('query-economy').value=expected.economy;get('query-indicator').value=expected.indicator;
 await get('query-run').events.click();assert.equal(queryCount,3);assert.match(get('query-title').textContent,/肯尼亞.*經常帳/);assert.equal(get('query-rows').children[0].children[1].textContent,'-3.125');assert.equal(get('query-rows').children[0].children[2].textContent,'%');assert.equal(get('query-rows').children[1].children[1].textContent,'—');assert.equal(get('query-source').href,result.url);
 assert.equal(get('query-run').disabled,false);assert.equal(get('query-result').attributes['aria-busy'],'false');
 const {reachableModuleGraph}=require('../scripts/site-manifest');
 assert.ok(reachableModuleGraph('wdi-review.js').includes('review/simple-query.js'));assert.ok(!require('../scripts/site-manifest').moduleGraph('wdi-review.js').includes('review/legacy-review.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/simple-query.js'));
 const html=fs.readFileSync('wdi-review.html','utf8');assert.ok(html.includes('id="legacy-review" hidden'));assert.ok(!html.split('id="legacy-review"')[0].includes(' download'));assert.ok(html.includes("connect-src 'self' https://api.worldbank.org;"));assert.match(fs.readFileSync('index.html','utf8'),/wdi-review\.html\?query=1#simple-query/);
 console.log('Simple WDI query passed: bounded source, exact rows, zero/null/missing, malformed responses, source links, no auto-fetch, last-success UI, isolated graph.');
})().catch(e=>{console.error(e);process.exitCode=1});

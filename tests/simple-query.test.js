const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {querySpec,fetchQuery,statusLabel,periodYears,searchKey,matches,ECONOMIES,INDICATORS,ECONOMY_GROUPS,INDICATOR_GROUPS}=await import('../review/simple-query.js');
 const {mountSimpleQuery}=await import('../runtime/review-05e8b64b45b914459c3dd033/review/simple-query.js');
 const {parseResult,readQuery,failureLabel,retryableGateway}=await import('../review/query-transport.js');
 const now=()=>new Date('2026-12-20T00:00:00Z'),input={economy:'HKG',indicator:'NY.GDP.MKTP.CD',from:'2022',to:'2025'},spec=querySpec(input,now());
 assert.equal(new URL(spec.url).origin,'https://api.worldbank.org');assert.equal(new URL(spec.url).searchParams.get('source'),'2');
 assert.deepEqual(periodYears('5',now()),{from:'2021',to:'2025'});assert.deepEqual(periodYears('10',now()),{from:'2016',to:'2025'});assert.deepEqual(periodYears('20',now()),{from:'2006',to:'2025'});assert.deepEqual(periodYears('latest',now()),{from:'1987',to:'2026'});assert.deepEqual(periodYears('latest',new Date('1980-01-01T00:00:00Z')),{from:'1960',to:'1980'});assert.throws(()=>periodYears('bad',now()));assert.deepEqual(periodYears('latest-nf',now()),periodYears('latest',now()));assert.deepEqual(periodYears('latest-nf',new Date('1980-01-01T00:00:00Z')),{from:'1960',to:'1980'});assert.throws(()=>periodYears('latest-invalid',now()));
 assert.equal(Object.keys(ECONOMIES).length,170);assert.equal(Object.keys(INDICATORS).length,112);
 assert.deepEqual(Object.keys(ECONOMY_GROUPS.at(-1)[1]),['EUU']);assert.equal(Object.keys(ECONOMIES).filter(x=>x!=='EUU').length,169);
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
 // Stage 111: preserve the immutable Stage 110 entries, order, wording and units.
 const {createHash}=require('node:crypto'),{gzipSync}=require('node:zlib');
 const catalogDigest=createHash('sha256').update(JSON.stringify([ECONOMY_GROUPS,INDICATOR_GROUPS])).digest('hex');
 assert.equal(catalogDigest,'7e174c116b48863128d6c6638c52bc11be6a051112f215c59a330f5aa749cb47');
 const legacy=await import('../runtime/review-8ecbd02fecabaa48998ddf9b/review/simple-query.js');
 for(const [current,previous] of [[ECONOMIES,legacy.ECONOMIES],[INDICATORS,legacy.INDICATORS]])assert.deepEqual(Object.fromEntries(Object.entries(current).filter(([id])=>Object.hasOwn(previous,id))),Object.fromEntries(Object.entries(previous)));
 for(const [groups,lookup,indicator] of [[ECONOMY_GROUPS,ECONOMIES,false],[INDICATOR_GROUPS,INDICATORS,true]]){
  assert.equal(Object.getPrototypeOf(lookup),null);assert.ok(Object.isFrozen(lookup)&&Object.isFrozen(groups));
  for(const group of groups){
   assert.ok(Object.isFrozen(group)&&Object.isFrozen(group[1]));
   for(const [code,value] of Object.entries(group[1])){
    assert.match(code,indicator?/^[A-Z0-9]+(?:\.[A-Z0-9]+)+$/:/^[A-Z]{3}$/);
    assert.equal(lookup[code],value);
    if(indicator){assert.ok(Array.isArray(value)&&Object.isFrozen(value)&&value.length===2&&value.every(v=>typeof v==='string'&&v.length>0))}
    else assert.ok(typeof value==='string'&&value.length>0);
   }
  }
 }
 const initialPayload=['review/simple-query.js','wdi-review.js'].map(p=>fs.readFileSync(p));
 assert.ok(initialPayload.reduce((n,b)=>n+b.length,0)<=24000,'Bound expanded two-module raw payload');
 assert.ok(initialPayload.reduce((n,b)=>n+gzipSync(b,{level:6}).length,0)<=11500,'Bound expanded two-module gzip estimate');

 for(const patch of [{economy:'https://other.invalid'},{economy:'__proto__'},{economy:'ZZZ'},{indicator:'constructor'},{indicator:'UNKNOWN'},{indicator:'../bad'},{from:'1959'},{to:'2027'},{from:'2026'},{from:'1960'},{from:'2022.0'}])assert.throws(()=>querySpec({...input,...patch},now()));
 assert.equal(INDICATORS['SE.SEC.ENRR'][1],'%');assert.match(INDICATORS['SE.SEC.ENRR'][0],/毛入學/);
 assert.equal(INDICATORS['NY.GDP.MKTP.KD'][1],'2015 年不變美元');
 assert.equal(INDICATORS['SH.DYN.MORT'][1],'每千名活產嬰兒');
 for(const code of ['FJI','LAO','CIV','RWA','ECU','PNG'])assert.ok(ECONOMIES[code]);
 await assert.rejects(()=>readQuery({economy:'ZZZ',indicator:input.indicator,first:2022,last:2025,url:'https://other.invalid'},{now,fetcher:()=>assert.fail('invalid spec reached network')}));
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
  constructor(tag='',doc){this.tag=tag;this.ownerDocument=doc;this.children=[];this.value='';this.disabled=false;this.hidden=true;this.textContent='';this.attributes={};this.events={};}
  append(...xs){this.children.push(...xs)}after(...xs){const register=e=>{if(e.id)this.ownerDocument.register?.(e);e.children.forEach(register)};xs.forEach(register)}replaceChildren(...xs){this.children=xs.flatMap(x=>x.tag==='fragment'?x.children:[x])}setAttribute(k,v){this.attributes[k]=v}getAttribute(k){return this.attributes[k]??null}focus(){this.ownerDocument.activeElement=this}addEventListener(k,v){this.events[k]=v}dispatchEvent(e){this.events[e.type]?.(e)}
 }
 let optionCreations=0,groupCreations=0,svgCreations=0;
 const els=new Map(),doc={register:e=>els.set(e.id,e),getElementById:id=>{if(!els.has(id))els.set(id,new El('',doc));return els.get(id)},createElement:tag=>{if(tag==='option')optionCreations++;if(tag==='optgroup')groupCreations++;return new El(tag,doc)},createElementNS:(ns,tag)=>{assert.equal(ns,'http://www.w3.org/2000/svg');svgCreations++;return new El(tag,doc)},createDocumentFragment:()=>new El('fragment',doc)};
 const {renderChart}=await import('../review/query-chart.js');const get=id=>doc.getElementById(id);let fail=false,chartFail=false,chartCalls=0,queryCount=0,expected=input,result=fetched,delayed=null;
 mountSimpleQuery(doc,{now,loadChart:()=>{chartCalls++;return chartFail?Promise.reject(Error('offline chunk')):delayed||Promise.resolve({renderChart})},query:async(input)=>{queryCount++;assert.deepEqual(input,expected);if(fail)throw Error('failure');return result}});
 assert.equal(queryCount,0,'no network before click');assert.equal(chartCalls,0,'no chart module before success');
 for(const [id,groups] of [['query-economy',ECONOMY_GROUPS],['query-indicator',INDICATOR_GROUPS]]){
  assert.deepEqual(get(id).children.map(g=>g.label),groups.map(([label])=>label));
  assert.deepEqual(get(id).children.flatMap(g=>g.children.map(o=>o.value)),groups.flatMap(([,items])=>Object.keys(items)));
 }
 // Search is local, case/full-width insensitive, and never starts a query.
 const es=get('query-economy-search'),is=get('query-indicator-search');
 const eco=get('query-economy'),ind=get('query-indicator');
 const originalOptions=eco.children.flatMap(g=>g.children),originalIndicatorGroups=ind.children;
 const initialCreations=[optionCreations,groupCreations];
 assert.deepEqual(initialCreations,[284,ECONOMY_GROUPS.length+INDICATOR_GROUPS.length]);
 const normalize=String.prototype.normalize,keys=new Set([...Object.keys(ECONOMIES),...Object.keys(INDICATORS)]);let catalogNormalizations=0;
 String.prototype.normalize=function(form){if(keys.has(String(this).split(' ')[0])&&String(this).includes(' '))catalogNormalizations++;return normalize.call(this,form)};
 try{
  es.value='FJI';es.events.input();
  const filtered=eco.children,filteredOptions=filtered[0].children,placeholder=filtered.at(-1);
  assert.equal(filteredOptions[0],originalOptions.find(o=>o.value==='FJI'));
  assert.equal(eco.value,'');assert.equal(get('query-run').disabled,true);
  for(const q of [' ＦＪＩ ','斐濟','Fiji']){es.value=q;es.events.input();assert.equal(eco.children,filtered);assert.equal(filtered[0].children,filteredOptions)}
  eco.value='FJI';eco.events.input();es.events.input();assert.equal(eco.value,'FJI');assert.equal(eco.children.length,1);assert.equal(get('query-run').disabled,false);
  es.value='no-match';es.events.input();const empty=eco.children;assert.equal(empty[0],placeholder);assert.equal(placeholder.textContent,'沒有符合選項');
  es.value='other-no-match';es.events.input();assert.equal(eco.children,empty);
  es.value='';es.events.input();assert.equal(eco.value,'HKG');assert.deepEqual(eco.children.flatMap(g=>g.children),originalOptions);
  assert.equal(ind.children,originalIndicatorGroups);
  assert.equal(catalogNormalizations,Object.keys(ECONOMIES).length);
 // All 282 selectors remain discoverable by code and complete localized name; no source read.
 for(const [search,select,lookup] of [[es,get('query-economy'),ECONOMIES],[is,get('query-indicator'),INDICATORS]]){
  for(const [code,value] of Object.entries(lookup)){
   for(const q of [code.toLowerCase(),Array.isArray(value)?value[0]:value]){
    search.value=q;search.events.input();
    assert.ok(select.children.flatMap(g=>g.children).some(o=>o.value===code),q+' must find '+code);
   }
  }
  search.value='';search.events.input();
 }
 }finally{String.prototype.normalize=normalize}
 assert.equal(catalogNormalizations,282,'each row is normalized at most once');
 assert.deepEqual([optionCreations,groupCreations],initialCreations,'no additional option/optgroup allocations across all searches');
 assert.equal(queryCount,0);assert.equal(chartCalls,0);
 for(const [search,select,query,code] of [[es,eco,'Macau','MAC'],[es,eco,'Russia','RUS'],[es,eco,'South Korea','KOR'],[is,ind,'renewable electricity output','EG.ELC.RNEW.ZS'],[is,ind,'教育','SE.PRM.ENRR']]){
  search.value=query;search.events.input();assert.ok(select.children.flatMap(g=>g.children).some(o=>o.value===code));search.value='';search.events.input();
 }
 assert.equal(queryCount,0);
 get('query-economy').value='HKG';get('query-indicator').value='NY.GDP.MKTP.CD';get('query-economy').events.input();
 es.value='ＦＪＩ';es.events.input();assert.equal(get('query-economy').children[0].children[0].value,'FJI');assert.equal(get('query-run').disabled,true);
 get('query-economy').value='FJI';get('query-economy').events.input();assert.equal(get('query-run').disabled,false);
 is.value='基本飲用水';is.events.input();assert.equal(get('query-indicator').children[0].children[0].value,'SH.H2O.BASW.ZS');assert.equal(get('query-run').disabled,true);
 is.value='no-match';is.events.input();assert.equal(get('query-indicator').children[0].textContent,'沒有符合選項');
 await get('query-run').events.click();assert.equal(queryCount,0);
 es.value='';es.events.input();is.value='';is.events.input();get('query-economy').value='HKG';get('query-indicator').value='NY.GDP.MKTP.CD';get('query-economy').events.input();assert.equal(get('query-run').disabled,false);assert.equal(queryCount,0);
 assert.equal(get('query-economy').value,'HKG');assert.equal(get('query-indicator').value,'NY.GDP.MKTP.CD');assert.equal(get('query-custom').hidden,true);assert.equal(get('query-from').value,'2021');get('query-period').value='10';get('query-period').events.change();assert.equal(get('query-from').value,'2016');get('query-period').value='custom';get('query-period').events.change();assert.equal(get('query-custom').hidden,false);get('query-from').value='2022';get('query-to').value='2025';
 await get('query-run').events.click();assert.equal(queryCount,1);assert.equal(get('query-result').hidden,false);assert.match(get('query-status').textContent,/來源缺值 1 年；未回傳 1 年；最新有值年份：2024/);assert.equal(get('query-rows').children[0].children[1].textContent,'0');assert.equal(get('query-rows').children[2].children[4].textContent,'<b>plain</b>');assert.equal(chartCalls,1);assert.equal(get('query-chart').hidden,false);
 // Stage 125: row filters are view-only, not a new query or change to the result.
 const filter=get('query-table-filter'),filterRows=()=>get('query-rows').children.map(r=>r.children.map(c=>c.textContent)),fullRows=filterRows(),fullStatus=get('query-status').textContent,fullSource=get('query-source-date').textContent,fullChart=get('query-chart').children,rawRows=JSON.stringify(result.rows);
 const filterBy=value=>{filter.value=value;filter.onchange();return filterRows()};
 assert.equal(get('query-table-options').hidden,false);assert.equal(filter.value,'all');assert.match(get('query-table-filter-status').textContent,/4 \/ 4 年/);
 for(const [key,years] of [['non-f',['2022']],['forecast',['2024']],['missing',['2025']],['unreturned',['2023']],['all',['2022','2023','2024','2025']]]){
  assert.deepEqual(filterBy(key).map(r=>r[0]),years);assert.match(get('query-table-filter-status').textContent,new RegExp(years.length+' / 4 年'));
 }
 assert.deepEqual(filterRows(),fullRows);assert.equal(queryCount,1);assert.equal(chartCalls,1);assert.equal(get('query-chart').children,fullChart);assert.equal(get('query-status').textContent,fullStatus);assert.equal(get('query-source-date').textContent,fullSource);assert.equal(JSON.stringify(result.rows),rawRows);
 assert.equal(filterBy('forecast')[0][4],'<b>plain</b>');assert.equal(filterBy('non-f')[0][1],'0');
 const old=get('query-rows').children;fail=true;await get('query-run').events.click();assert.equal(get('query-rows').children,old);assert.equal(filter.value,'non-f');assert.match(get('query-status').textContent,/上一次成功/);assert.equal(chartCalls,1);assert.equal(get('query-chart').hidden,false);
 fail=false;expected={...input,economy:'KEN',indicator:'BN.CAB.XOKA.GD.ZS'};
 result=await fetchQuery(expected,{now,fetcher:async(url,opts)=>{assert.equal(opts.method,'GET');assert.equal(url,querySpec(expected,now()).url);return new Response(JSON.stringify([{sourceid:'2',page:1,pages:1,total:2,lastupdated:'2026-12-16'},[{...makeRow('2022',-3.125),countryiso3code:'KEN',indicator:{id:expected.indicator}},{...makeRow('2023',null),countryiso3code:'KEN',indicator:{id:expected.indicator}}]]))}});
 get('query-economy').value=expected.economy;get('query-indicator').value=expected.indicator;
 await get('query-run').events.click();assert.equal(queryCount,3);assert.match(get('query-title').textContent,/肯尼亞.*經常帳/);assert.equal(get('query-rows').children[0].children[1].textContent,'-3.125');assert.equal(get('query-rows').children[0].children[2].textContent,'%');assert.equal(get('query-rows').children[1].children[1].textContent,'—');assert.equal(get('query-source').href,result.url);
 assert.equal(filter.value,'all');assert.equal(get('query-table-options').hidden,false);
 assert.equal(filterBy('non-f')[0][1],'-3.125');assert.deepEqual(filterBy('forecast'),[]);assert.match(get('query-table-filter-status').textContent,/沒有年份/);assert.equal(queryCount,3);assert.deepEqual(filterBy('all').map(r=>r[0]),['2022','2023','2024','2025']);
 // Latest mode: one bounded GET, current UTC year included, never fill missing years.
 get('query-period').value='latest';get('query-period').events.input();get('query-period').events.change();
 assert.equal(queryCount,3);assert.match(get('query-status').textContent,/選項已變更/);assert.equal(get('query-custom').hidden,true);
 assert.equal(get('query-from').value,'1987');assert.equal(get('query-to').value,'2026');
 expected={...expected,from:'1987',to:'2026'};
 const latestRows=[
  {...makeRow('2026',null),countryiso3code:expected.economy,indicator:{id:expected.indicator}},
  {...makeRow('2020',-10),countryiso3code:expected.economy,indicator:{id:expected.indicator}},
  {...makeRow('2024',0,'F','來源註記'),countryiso3code:expected.economy,indicator:{id:expected.indicator}}
 ];
 let gets=0;
 const latestFetch=rows=>fetchQuery(expected,{now,fetcher:async(url,opts)=>{gets++;assert.equal(opts.method,'GET');assert.equal(url,querySpec(expected,now()).url);return new Response(JSON.stringify([{sourceid:'2',page:1,pages:1,total:rows.length,lastupdated:'2026-12-16'},rows]))}});
 result=await latestFetch(latestRows);
 await get('query-run').events.click();assert.equal(queryCount,4);assert.equal(gets,1);
 assert.equal(get('query-table-options').hidden,true);assert.equal(filter.onchange,null);assert.equal(get('query-table-filter-status').textContent,'');
 assert.equal(get('query-rows').children.length,1);assert.deepEqual(get('query-rows').children[0].children.map(c=>c.textContent),['2024','0','%','來源標示 F（預測）','來源註記']);
 assert.match(get('query-status').textContent,/2 \/ 40 年有值數據.*最新有值/);assert.match(get('query-title').textContent,/1987–2026/);assert.match(get('query-source').href,/date=1987:2026/);assert.equal(get('query-chart').hidden,false);assert.equal(get('query-chart').children[0].children[1].textContent,'0 %');assert.match(get('query-chart').children[0].children[2].textContent,/預測/);
 // A more recent negative value is valid; no observations yields no fabricated result.
 result=await latestFetch([...latestRows,{...makeRow('2025',-1.5),countryiso3code:expected.economy,indicator:{id:expected.indicator}}]);
 await get('query-run').events.click();assert.equal(get('query-rows').children[0].children[0].textContent,'2025');assert.equal(get('query-rows').children[0].children[1].textContent,'-1.5');
 result=await latestFetch([latestRows[0]]);await get('query-run').events.click();assert.equal(get('query-rows').children.length,0);assert.match(get('query-status').textContent,/0 \/ 40 年有值數據.*範圍內無有值年份/);assert.equal(get('query-chart').hidden,true);
 assert.equal(get('query-run').disabled,false);assert.equal(get('query-result').attributes['aria-busy'],'false');
 get('query-period').value='5';get('query-period').events.input();get('query-period').events.change();assert.equal(queryCount,6);assert.match(get('query-status').textContent,/上一次查詢/);
 expected={...expected,from:'2021',to:'2025'};result=await latestFetch([{...makeRow('2024',0),countryiso3code:expected.economy,indicator:{id:expected.indicator}}]);await get('query-run').events.click();assert.equal(get('query-rows').children.length,5);assert.equal(queryCount,7);assert.equal(gets,4);
 // Chart failure cannot change the raw result or classify the query as failed.
 chartFail=true;await get('query-run').events.click();await Promise.resolve();assert.equal(get('query-chart').hidden,false);assert.match(get('query-chart').textContent,/圖表未能載入/);assert.equal(get('query-rows').children.length,5);assert.match(get('query-status').textContent,/已讀取/);chartFail=false;
 // Deferred chunk from an earlier result cannot overwrite a newer result.
 let resolveOld;delayed=new Promise(resolve=>{resolveOld=resolve});result=await latestFetch([{...makeRow('2024',12),countryiso3code:expected.economy,indicator:{id:expected.indicator}}]);await get('query-run').events.click();
 delayed=null;result=await latestFetch([{...makeRow('2025',42),countryiso3code:expected.economy,indicator:{id:expected.indicator}}]);await get('query-run').events.click();assert.equal(get('query-chart').children[0].children[1].textContent,'42 %');resolveOld({renderChart});await Promise.resolve();assert.equal(get('query-chart').children[0].children[1].textContent,'42 %');

 // Stage 103: opt-in non-F latest, same bounded GET, exact signed/zero values and source metadata.
 const beforeNF=queryCount,getsNF=gets;
 get('query-period').value='latest-nf';get('query-period').events.input();get('query-period').events.change();
 assert.equal(queryCount,beforeNF);assert.match(get('query-status').textContent,/上一次查詢/);assert.equal(get('query-from').value,'1987');assert.equal(get('query-to').value,'2026');
 expected={...expected,from:'1987',to:'2026'};
 result=await latestFetch(latestRows);const originalRows=JSON.stringify(result.rows);await get('query-run').events.click();
 assert.equal(queryCount,beforeNF+1);assert.equal(gets,getsNF+1);assert.equal(JSON.stringify(result.rows),originalRows);
 assert.deepEqual(get('query-rows').children[0].children.map(c=>c.textContent),['2020','-10','%','來源未標明狀態','—']);
 assert.equal(get('query-chart').children[0].children[1].textContent,'-10 %');assert.match(get('query-chart').children[0].children[0].textContent,/最新非 F 有值：2020/);
 assert.match(get('query-status').textContent,/1 \/ 40 年非 F 有值數據.*最新非 F 有值/);assert.equal(get('query-source').href,result.url);
 result=await latestFetch([...latestRows,{...makeRow('2023',0,'','實際原始註記'),countryiso3code:expected.economy,indicator:{id:expected.indicator}}]);await get('query-run').events.click();
 assert.equal(get('query-rows').children.length,1);assert.deepEqual(get('query-rows').children[0].children.map(c=>c.textContent),['2023','0','%','來源未標明狀態','實際原始註記']);assert.equal(get('query-chart').children[0].children[1].textContent,'0 %');
 const chartBeforeNF=chartCalls;result=await latestFetch([latestRows[0],latestRows[2]]);await get('query-run').events.click();
 assert.equal(get('query-rows').children.length,0);assert.equal(get('query-chart').hidden,true);assert.equal(chartCalls,chartBeforeNF);assert.match(get('query-status').textContent,/0 \/ 40 年非 F 有值數據.*無非 F 有值年份/);
 get('query-period').value='latest';get('query-period').events.input();get('query-period').events.change();assert.equal(queryCount,beforeNF+3);
 await get('query-run').events.click();assert.equal(queryCount,beforeNF+4);assert.equal(get('query-rows').children[0].children[0].textContent,'2024');assert.match(get('query-chart').children[0].children[2].textContent,/預測/);

 // Stage 104: deferred result renderer must not load before a valid explicit query.
 const renderer=await import('../review/query-result.js');
 assert.deepEqual(renderer.eligibleRows(parsed.rows,'latest-nf').map(r=>r.year),[2022]);
 assert.deepEqual(renderer.eligibleRows(parsed.rows,'latest').map(r=>r.year),[2022,2024]);
 const lazyEls=new Map(),lazyDoc={register:e=>lazyEls.set(e.id,e),getElementById(id){if(!lazyEls.has(id))lazyEls.set(id,new El('',lazyDoc));return lazyEls.get(id)},createElement:tag=>new El(tag,lazyDoc),createElementNS:(ns,tag)=>new El(tag,lazyDoc)};
 const lazy=id=>lazyDoc.getElementById(id);let loadCalls=0,sourceCalls=0,failRenderer=true,resolveRenderer;
 mountSimpleQuery(lazyDoc,{now,loadResult:()=>{loadCalls++;return failRenderer?Promise.reject(Error('renderer unavailable')):new Promise(resolve=>{resolveRenderer=resolve})},loadChart:()=>Promise.resolve({renderChart}),query:async q=>{sourceCalls++;assert.deepEqual(q,input);return fetched}});
 assert.equal(loadCalls,0);assert.equal(sourceCalls,0);
 lazy('query-indicator-search').value='no-match';lazy('query-indicator-search').events.input();await lazy('query-run').events.click();assert.equal(loadCalls,0);assert.equal(sourceCalls,0);
 lazy('query-indicator-search').value='';lazy('query-indicator-search').events.input();lazy('query-indicator').value=input.indicator;lazy('query-indicator').events.input();
 lazy('query-period').value='custom';lazy('query-period').events.change();lazy('query-from').value=input.from;lazy('query-to').value=input.to;
 await lazy('query-run').events.click();assert.equal(loadCalls,1);assert.equal(sourceCalls,0);assert.equal(lazy('query-run').disabled,false);assert.equal(lazy('query-result').attributes['aria-busy'],'false');
 failRenderer=false;const pendingResult=lazy('query-run').events.click();await Promise.resolve();assert.equal(loadCalls,2);assert.equal(sourceCalls,0);assert.equal(lazy('query-run').disabled,true);
 await lazy('query-run').events.click();assert.equal(loadCalls,2);assert.equal(sourceCalls,0);
 resolveRenderer(renderer);await pendingResult;assert.equal(sourceCalls,1);assert.equal(lazy('query-result').hidden,false);assert.equal(lazy('query-rows').children[0].children[1].textContent,'0');assert.equal(lazy('query-source').href,fetched.url);assert.equal(lazy('query-chart').hidden,false);
 const preserved=lazy('query-rows').children;failRenderer=true;await lazy('query-run').events.click();
 assert.equal(loadCalls,3);assert.equal(sourceCalls,1);assert.equal(lazy('query-rows').children,preserved);assert.equal(lazy('query-chart').hidden,false);assert.match(lazy('query-status').textContent,/上一次成功查詢/);
 // Stage 120: exact in-flight coalescing, bounded reuse, refresh, failures and expiration.
 {
 const {queryCache}=await import('../review/query-automation.js');
 assert.deepEqual(periodYears('smart',now()),{from:'2017',to:'2026'});
 let clock=now().getTime(),reads=0,finishRead;
 const cache=queryCache(q=>{reads++;return new Promise(resolve=>finishRead=()=>resolve({...fetched,...querySpec(q,new Date(clock)),fetchedAt:new Date(clock).toISOString()}))},()=>new Date(clock));
 const p1=cache(input,true),p2=cache(input,true);assert.equal(p1,p2);await Promise.resolve();assert.equal(reads,1);finishRead();const cached=await p1;
 clock+=59999;assert.equal(await cache(input,true),cached);assert.equal(reads,1);
 const fresh=cache(input,false);await Promise.resolve();assert.equal(reads,2);finishRead();assert.notEqual((await fresh).fetchedAt,cached.fetchedAt);
 clock+=300000;const expired=cache(input,true);await Promise.resolve();assert.equal(reads,3);finishRead();await expired;
 let errors=0;const badCache=queryCache(async()=>{errors++;throw Error('503')},now);
 await assert.rejects(badCache(input,true));await assert.rejects(badCache(input,true));assert.equal(errors,2);
 assert.throws(()=>cache({...input,economy:'INVALID'},true));
 const mismatch=queryCache(async()=>({...fetched,economy:'USA'}),now);await assert.rejects(mismatch(input,true),/範圍不符/);
 let bounded=0;const many=queryCache(async q=>{bounded++;return {...fetched,...querySpec(q,now())}},now);
 const codes=Object.keys(ECONOMIES).slice(0,33);for(const economy of codes)await many({...input,economy},true);
 await many({...input,economy:codes[0]},true);assert.equal(bounded,34,'cache bounded to 32 exact entries');
 }
 // Stage 122 — only real transport gateway failures enable one primary retry.
 {
 const {primaryController}=await import('../review/query-automation.js');
 const failure=async(status,headers={})=>{try{await fetchQuery(input,{now,fetcher:async()=>new Response('untrusted response',{status,headers})})}catch(e){return e}assert.fail('expected failure')};
 const gateway=await failure(503),limited=await failure(429),asked=await failure(503,{'Retry-After':'120'});
 for(const status of [502,503,504])assert.equal(retryableGateway(await failure(status)),true);
 for(const status of [400,401,403,404,429,500,501])assert.equal(retryableGateway(await failure(status)),false);
 assert.equal(retryableGateway(asked),false);assert.equal(retryableGateway(Error(gateway.message)),false);
 assert.equal(failureLabel(limited),'HTTP 429');assert.equal(failureLabel(new DOMException('secret','TimeoutError')),'逾時／中止');assert.equal(failureLabel(new TypeError('secret')),'連線／讀取失敗');assert.equal(failureLabel(Error('來源回應錯誤')),'來源驗證失敗');assert.equal(failureLabel(Error('secret')),'查詢失敗');
 const nodes=new Map(),d={visibilityState:'visible',getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El('',d));return nodes.get(id)}},at=id=>d.getElementById(id);
 const controls=['economy','indicator','period','from','to','economy-search','indicator-search','run'].map(id=>at('query-'+id));
 [controls[0].value,controls[1].value,controls[2].value,controls[3].value,controls[4].value]=[input.economy,input.indicator,'custom',input.from,input.to];
 const auto=at('query-auto');auto.checked=true;let queue=[],count=0,paused=0,rendered=0,afterPause;
 const run=primaryController({doc:d,controls,auto,valid:()=>true,applyPeriod:()=>assert.fail('custom'),query:async q=>{count++;assert.deepEqual(q,input);const next=queue.shift();if(next instanceof Error)throw next;return next},now,loadResult:async()=>({renderResult:()=>{rendered++;return {count:0,unit:'USD'}}}),loadChart:()=>assert.fail('empty chart'),pause:async()=>{paused++;afterPause?.()}});
 queue=[gateway,fetched];await run(false);assert.equal(count,2);assert.equal(paused,1);assert.equal(rendered,1);assert.match(at('query-status').textContent,/一次重試後讀取成功/);
 const scope=at('query-result').getAttribute('data-query-scope');
 queue=[gateway,gateway];await run(false);assert.equal(count,4);assert.equal(paused,2);assert.equal(rendered,1);assert.match(at('query-status').textContent,/HTTP 503.*上一次成功查詢/);assert.equal(at('query-result').getAttribute('data-query-scope'),scope);
 for(const e of [limited,asked,new DOMException('private','TimeoutError'),new TypeError('private'),Error('來源回應不符'),Error(gateway.message)]){
  const n=count;queue=[e];await run(false);assert.equal(count,n+1);assert.equal(paused,2);assert.equal(rendered,1);assert.ok(!at('query-status').textContent.includes('private'));assert.match(at('query-status').textContent,/上一次成功查詢/);
 }
 afterPause=()=>{d.visibilityState='hidden'};queue=[gateway,fetched];const before=count;await run(false);assert.equal(count,before+1);assert.equal(paused,3);assert.equal(rendered,1);assert.equal(controls[7].disabled,false);assert.equal(at('query-result').getAttribute('aria-busy'),'false');d.visibilityState='visible';
 afterPause=()=>{auto.checked=false};queue=[gateway,fetched];await run(true);assert.equal(count,before+2);assert.equal(paused,4);assert.equal(rendered,1);
 auto.checked=true;afterPause=undefined;queue=[fetched];await run(false);assert.equal(count,before+3);assert.equal(rendered,2);assert.equal(paused,4);assert.equal(at('query-result').hidden,false);
 }
 // Functional chart geometry: gaps, forecasts, signed and constant values, one-point summary.
 const chart=new El('div',doc),mk=(year,value,status='')=>({year,value,status});
 const trend={economy:'HKG',indicator:'NY.GDP.MKTP.CD',first:2019,last:2025,rows:[mk(2019,-2),mk(2020,0),mk(2021,null),mk(2022,4),mk(2023,5,'F'),mk(2024,-1),mk(2025,3)]};
 const flatten=e=>[e,...e.children.flatMap(flatten)],nodes=(tag,cls)=>flatten(chart).filter(e=>e.tag===tag&&(!cls||e.attributes.class===cls));
 renderChart(chart,trend,'%');assert.equal(chart.hidden,false);assert.equal(nodes('svg')[0].attributes.role,'img');assert.equal(nodes('circle').length,6);assert.equal(nodes('circle','query-forecast').length,1);assert.equal(nodes('line','query-trend').length,2);assert.equal(nodes('line','query-zero').length,1);assert.ok(nodes('line').every(e=>e.attributes.stroke&&Number(e.attributes['stroke-width'])>0));assert.equal(nodes('circle','query-forecast')[0].attributes.fill,'#fff');assert.equal(nodes('circle','query-forecast')[0].attributes.stroke,'#176c76');assert.ok(!nodes('circle').some(e=>e.attributes['data-year']==='2021'));assert.ok(nodes('title').some(e=>e.textContent==='2020 年：0 %'));
 const finite=()=>{for(const el of [...nodes('circle'),...nodes('line')])for(const [k,v] of Object.entries(el.attributes))if(/^(cx|cy|r|x1|y1|x2|y2)$/.test(k))assert.ok(Number.isFinite(Number(v)),k+': '+v)};
 // Stage 126: graph window, zero-baseline columns and synchronized year inspection.
 const control=id=>flatten(chart).find(e=>e.id===id),choose=(id,value)=>{const s=control(id);s.value=String(value);s.events.change()};
 const sourceRows=JSON.stringify(trend.rows);
 const interactive={...trend,rows:trend.rows.map(r=>({...r,returned:r.year!==2021}))};
 renderChart(chart,interactive,'%',false,{query:()=>assert.fail('Chart controls must not request data')});
 const columnMarks=()=>nodes('rect','query-column'),bar=year=>columnMarks().find(e=>e.attributes['data-year']===String(year)).attributes;
 assert.equal(control('trend-chart-type').value,'auto');assert.equal(columnMarks().length,0);
 const {trendChart}=await import('../review/chart-presentation.js');
 const isolated=[{rows:[mk(1986,4),mk(2024,0),mk(2025,9,'F')]}];
 assert.equal(trendChart('auto',isolated,1986,2025).columns,true,'disconnected values should use columns even in a long window');
 assert.equal(trendChart('line',isolated,1986,2025).columns,false);
 assert.equal(trendChart('auto',[{rows:[mk(2024,0),mk(2025,4)]}],1986,2025).columns,false);
 choose('trend-view-from',2021);choose('trend-view-to',2023);
 assert.deepEqual(columnMarks().map(e=>e.attributes['data-year']),['2022','2023']);
 choose('trend-chart-type','line');assert.equal(columnMarks().length,0);assert.equal(nodes('line','query-trend').length,0);
 choose('trend-chart-type','auto');assert.equal(columnMarks().length,2);
 choose('trend-view-from',2022);choose('trend-view-to',2022);assert.equal(columnMarks().length,1);
 control('trend-view-reset').events.click();assert.equal(columnMarks().length,0);
 choose('trend-chart-type','columns');
 assert.equal(columnMarks().length,6);assert.equal(nodes('line','query-trend').length,0);
 const zero=Number(nodes('line','query-zero')[0].attributes.y1);
 assert.equal(Number(bar(2019).y),zero);assert.ok(Number(bar(2022).y)<zero);
 assert.equal(Number(bar(2020).height),2);assert.equal(bar(2023)['stroke-dasharray'],'3 2');
 assert.ok(!columnMarks().some(e=>e.attributes['data-year']==='2021'));
 choose('trend-view-from',2020);choose('trend-view-to',2023);
 assert.deepEqual(control('trend-year').children.map(e=>e.value),['2020','2021','2022','2023']);
 const graph=nodes('svg')[0],highlight=nodes('rect','query-year-highlight')[0],oldX=highlight.attributes.x;
 const gapTarget=nodes('rect','query-year-target').find(e=>e.attributes['data-inspect-year']==='2021');
 choose('trend-year',2023);gapTarget.events.pointerenter({pointerType:'touch'});assert.equal(control('trend-year').value,'2023');
 gapTarget.events.click();assert.equal(control('trend-year').value,'2021');assert.notEqual(highlight.attributes.x,oldX);
 assert.equal(nodes('svg')[0],graph);assert.ok(flatten(chart).some(e=>e.textContent.includes('API 未回傳')));
 assert.ok(flatten(chart).some(e=>e.textContent.includes('本年可繪製 0 / 1')));
 choose('trend-year',2020);choose('trend-mode','growth');assert.match(flatten(chart).find(e=>e.className==='trend-detail').children[1].children[0].textContent,/2 百分點/);
 choose('trend-view-from',2024);assert.equal(control('trend-view-to').value,'2024');assert.equal(control('trend-year').value,'2024');
 control('trend-view-reset').events.click();assert.equal(control('trend-view-from').value,'2019');assert.equal(control('trend-view-to').value,'2025');assert.equal(control('trend-year').value,'2024');
 assert.equal(JSON.stringify(interactive.rows.map(({returned,...r})=>r)),sourceRows);
 assert.equal(control('trend-chart-type').value,'columns');
 // Stage 127: endpoint changes use the chart window and original observations.
 const periodPanel=()=>control('trend-period-change');
 const periodTableRows=()=>flatten(periodPanel()).find(e=>e.tag==='tbody')?.children??[];
 const showPeriod=()=>{periodPanel().open=true;periodPanel().events.toggle()};
 assert.equal(periodTableRows().length,0);showPeriod();
 assert.deepEqual(periodTableRows()[0].children.slice(2).map(e=>e.textContent),['+5','-2','3']);
 choose('trend-view-from',2021);choose('trend-view-to',2023);
 assert.equal(periodTableRows()[0].children[1].children.length,0);
 assert.deepEqual(periodTableRows()[0].children.slice(2).map(e=>e.textContent),['—（首年或末年缺值／預測）','—（API 未回傳觀測）','5（來源標示 F（預測））']);
 choose('trend-view-to',2022);
 assert.match(periodTableRows()[0].children[2].textContent,/缺值/);
 choose('trend-view-from',2022);
 assert.equal(periodTableRows().length,0);assert.ok(flatten(periodPanel()).some(e=>e.textContent.includes('兩個不同')));
 {
  const samples={HKG:120,USA:80,JPN:100,SGP:5},base={...trend,first:2020,last:2021};
  const makeSeries=economy=>({...base,economy,rows:[mk(2020,100),mk(2021,samples[economy],economy==='SGP'?'F':'')].map(r=>({...r,returned:true}))});
  let reads=0;
  renderChart(chart,makeSeries('HKG'),'美元',false,{query:async({economy})=>{reads++;return makeSeries(economy)}});
  for(const [i,economy] of ['USA','JPN','SGP'].entries())choose('trend-economy-'+(i+1),economy);
  await control('trend-compare-run').events.click();
  showPeriod();assert.equal(reads,3);
  const rows=periodTableRows();
  assert.deepEqual(rows.map(row=>row.children[2].textContent),['+20','-20','0','—（首年或末年缺值／預測）']);
  const measures=rows.slice(0,3).map(row=>row.children[1].children[0].children.map(e=>e.attributes));
  assert.equal(Number(measures[0][1].x),Number(measures[0][0].x1));
  assert.ok(Number(measures[1][1].x)<Number(measures[1][0].x1));
  assert.equal(Number(measures[2][1].width),2);
  control('trend-series-0').events.click();
  assert.deepEqual(periodTableRows()[0].children[1].children[0].children.map(e=>e.attributes),measures[1]);
  choose('trend-mode','growth');assert.deepEqual(periodTableRows().map(row=>row.children[2].textContent),['-20','0','—（首年或末年缺值／預測）']);
  assert.equal(reads,3,'Period changes and visibility operate on read results only');
 }
 finite();renderChart(chart,{first:2020,last:2021,rows:[mk(2020,0),mk(2021,0)]},'人');finite();assert.equal(nodes('circle')[0].attributes.cy,nodes('circle')[1].attributes.cy);assert.equal(nodes('line','query-trend').length,1);
 renderChart(chart,{first:2020,last:2021,rows:[mk(2020,-Number.MAX_VALUE),mk(2021,Number.MAX_VALUE)]},'美元');finite();
 renderChart(chart,trend,'%',true);assert.equal(nodes('svg').length,0);assert.match(chart.children[0].children[0].textContent,/2025/);assert.equal(chart.children[0].children[1].textContent,'3 %');
 renderChart(chart,{first:2020,last:2021,rows:[mk(2020,null),mk(2021,null)]},'人');assert.equal(chart.hidden,true);assert.equal(chart.children.length,0);
 // Stage 62: derived trends are bounded by the exact selected interval.
 const {projectRows,trendUnit,comparisonCodes,fetchComparisons,summarizeCoverage}=await import('../review/trend-model.js');
 const level=[mk(2019,100),mk(2020,120),mk(2021,null),mk(2022,150),mk(2023,0),mk(2024,3,'F'),mk(2025,6)];
 const growth=projectRows(level,'growth','美元',2019);
 assert.equal(growth[0].value,null);assert.ok(Math.abs(growth[1].value-20)<1e-8);assert.equal(growth[3].value,null);assert.equal(growth[4].value,-100);assert.equal(growth[5].value,null);assert.equal(growth[6].value,100);assert.equal(growth[6].status,'F');
 const idx=projectRows(level,'index','美元',2019);assert.deepEqual(idx.map(r=>r.value),[100,120,null,150,0,3,6]);assert.equal(idx[5].status,'F');
 assert.ok(projectRows(level,'index','美元',2018).every(r=>r.value===null));assert.ok(projectRows([mk(2019,0),mk(2020,10)],'index','美元',2019).every(r=>r.value===null));assert.ok(projectRows([mk(2019,5,'F'),mk(2020,10)],'index','美元',2019).every(r=>r.value===null));
 assert.deepEqual(projectRows([mk(2019,-2),mk(2020,0),mk(2021,3)],'growth','%',2019).map(r=>r.value),[null,2,3]);assert.equal(trendUnit('growth','%'),'百分點');assert.throws(()=>projectRows(level,'index','%',2019));
 assert.equal(projectRows([mk(2019,Number.MIN_VALUE),mk(2020,Number.MAX_VALUE)],'growth','美元',2019)[1].value,null);
 assert.equal(projectRows([mk(2019,1),mk(2020,-1)],'growth','美元',2019)[1].value,null);
 assert.deepEqual(comparisonCodes('HKG',['USA','JPN','SGP','GBR']),['USA','JPN','SGP','GBR']);
 for(const codes of [['HKG'],['USA','USA'],['ZZZ'],['__proto__'],['USA','JPN','SGP','GBR','DEU']])assert.throws(()=>comparisonCodes('HKG',codes));
 // Stage 63: coverage partitions the selected years, excluding F from extrema.
 const cover=summarizeCoverage([{...mk(2019,100),returned:true},mk(2020,150),mk(2021,null),{...mk(2022,null),returned:false},mk(2023,900,'F'),mk(2024,150),mk(2025,0)],'美元',2019,2025);
 assert.deepEqual([cover.total,cover.nonForecast,cover.forecast,cover.missing,cover.notReturned],[7,4,1,1,1]);
 assert.deepEqual([cover.earliest.year,cover.latest.year,cover.min.year,cover.max.year,cover.change],[2019,2025,2025,2020,-100]);
 assert.equal(cover.max.value,150);assert.equal(cover.latest.value,0);
 const emptyCoverage=summarizeCoverage([mk(2019,null),{...mk(2020,null),returned:false},mk(2021,99,'F')],'美元',2019,2022);
 assert.deepEqual([emptyCoverage.nonForecast,emptyCoverage.forecast,emptyCoverage.missing,emptyCoverage.notReturned,emptyCoverage.earliest,emptyCoverage.latest,emptyCoverage.min,emptyCoverage.max,emptyCoverage.change],[0,1,1,2,null,null,null,null,null]);
 assert.match(emptyCoverage.reason,/缺值／預測/);
 assert.equal(summarizeCoverage([mk(2019,-2),mk(2020,3)],'%',2019,2020).change,5);
 assert.equal(summarizeCoverage([mk(2019,5,'F'),mk(2020,6)],'美元',2019,2020).change,null);
 assert.equal(summarizeCoverage([mk(2019,5),mk(2020,6,'F')],'美元',2019,2020).change,null);
 assert.equal(summarizeCoverage([mk(2019,0),mk(2020,5)],'美元',2019,2020).change,null);
 assert.equal(summarizeCoverage([mk(2019,5),mk(2020,-1)],'美元',2019,2020).change,null);
 assert.equal(summarizeCoverage([mk(2019,Number.MIN_VALUE),mk(2020,Number.MAX_VALUE)],'美元',2019,2020).change,null);
 assert.equal(summarizeCoverage([mk(2019,-Number.MAX_VALUE),mk(2020,Number.MAX_VALUE)],'%',2019,2020).change,null);
 assert.equal(summarizeCoverage([mk(2019,0)],'%',2019,2019).change,null);
 const primary={...trend,rows:level.map(r=>({...r,returned:true,footnote:''})),url:'fixture',fetchedAt:'2026-12-20T00:00:00Z'};
 let compareCalls=[];
 let japanRecovered=false,trendDelay=null;const alternate=async input=>{compareCalls.push(input);if(input.economy==='JPN'&&trendDelay)return trendDelay;if(input.economy==='JPN'&&!japanRecovered)throw Error('source unavailable');return {...primary,economy:input.economy,rows:level.map(r=>({...r,value:r.value===null?null:r.value*2,returned:true,footnote:''}))}};
 const partial=await fetchComparisons(primary,['USA','JPN'],alternate);assert.equal(partial.results.length,1);assert.deepEqual(partial.failed,['JPN']);assert.deepEqual(compareCalls.map(x=>x.economy),['USA','JPN']);assert.ok(compareCalls.every(x=>x.indicator===primary.indicator&&x.from==='2019'&&x.to==='2025'));
 const mismatched=await fetchComparisons(primary,['USA'],async()=>primary);assert.deepEqual(mismatched.failed,['USA']);assert.equal(mismatched.results.length,0);
 for(const wrong of [{indicator:'SP.POP.TOTL'},{first:2020},{last:2024}])assert.deepEqual((await fetchComparisons(primary,['USA'],async()=>({...primary,economy:'USA',...wrong}))).failed,['USA']);
 await assert.rejects(()=>fetchComparisons(primary,['SP.POP.TOTL'],()=>assert.fail('indicator must not be accepted as economy')));
 compareCalls=[];await assert.rejects(()=>fetchComparisons(primary,['USA','USA'],alternate));assert.equal(compareCalls.length,0);
 renderChart(chart,primary,'美元',false,{query:alternate});
 const byId=id=>flatten(chart).find(e=>e.id===id);
 const insightRows=()=>flatten(flatten(chart).find(e=>e.tag==='table'&&e.attributes['aria-label']?.startsWith('趨勢摘要'))).filter(e=>e.tag==='tr').slice(1).map(e=>e.children.map(c=>c.textContent));
 const initialInsight=insightRows();assert.deepEqual(initialInsight,[['香港','5 / 7','1','1','0','100（2019）','6（2025）','0（2023）','150（2022）','-94 %']]);

 assert.equal(compareCalls.length,0);assert.equal(byId('trend-common-year').hidden,true);assert.equal(byId('trend-common-year').disabled,true);assert.equal(byId('trend-compare-run').disabled,true);assert.equal(byId('trend-compare-retry').hidden,true);assert.equal(byId('trend-mode').value,'raw');
 byId('trend-mode').value='growth';byId('trend-mode').events.change();assert.equal(compareCalls.length,0);assert.deepEqual(insightRows(),initialInsight);assert.ok(nodes('title').some(e=>e.textContent.includes('2025 年：100 %')));
 byId('trend-mode').value='index';byId('trend-mode').events.change();assert.ok(nodes('title').some(e=>e.textContent.includes('2019 年：100 指數')));
 byId('trend-mode').value='raw';byId('trend-mode').events.change();
 byId('trend-economy-1').value='USA';byId('trend-economy-1').events.change();byId('trend-economy-2').value='USA';byId('trend-economy-2').events.change();assert.equal(byId('trend-compare-run').disabled,true);assert.equal(compareCalls.length,0);
 byId('trend-economy-2').value='JPN';byId('trend-economy-2').events.change();assert.equal(byId('trend-compare-run').disabled,false);
 await byId('trend-compare-run').events.click();assert.equal(compareCalls.length,2);assert.equal(nodes('circle').length,12);assert.equal(byId('trend-series-1').textContent,'2. 美國');assert.ok(flatten(chart).some(e=>e.textContent.includes('查詢失敗：日本')));assert.equal(byId('trend-common-year').disabled,true);byId('trend-common-year').events.click();assert.equal(compareCalls.length,2);
 assert.equal(insightRows().length,2);assert.deepEqual(insightRows()[1],['美國','5 / 7','1','1','0','200（2019）','12（2025）','0（2023）','300（2022）','-94 %']);assert.ok(flatten(chart).some(e=>e.textContent==='美國 · 探索資料原始數值'));assert.ok(flatten(chart).some(e=>typeof e.href==='string'&&e.href.includes('/country/USA/indicator/')));
 byId('trend-series-1').events.click();assert.equal(nodes('circle').length,6);assert.deepEqual(insightRows(),initialInsight);byId('trend-series-1').events.click();assert.equal(nodes('circle').length,12);assert.equal(insightRows().length,2);
 byId('trend-year').value='2020';byId('trend-year').events.change();assert.ok(flatten(chart).some(e=>e.textContent==='2020 年'));assert.ok(flatten(chart).some(e=>e.textContent.includes('美國：240')));
 assert.ok(nodes('line','query-trend').some(e=>e.attributes.stroke==='#ba5a22'));assert.ok(nodes('line','query-trend').some(e=>e.attributes['stroke-dasharray']==='8 4'));assert.equal(compareCalls.length,2);
 // Stage 68: compare retry retains accepted rows, selected order, legend/mode and per-source fetch time.
 const trendSources=()=>flatten(chart).find(e=>e.className==='trend-sources');
 const usaBefore=JSON.stringify(flatten(trendSources().children[0]).map(e=>e.textContent));
 assert.equal(byId('trend-compare-retry').hidden,false);await byId('trend-compare-retry').events.click();assert.equal(compareCalls.length,3);assert.equal(compareCalls.at(-1).economy,'JPN');assert.equal(byId('trend-compare-retry').hidden,false);assert.equal(JSON.stringify(flatten(trendSources().children[0]).map(e=>e.textContent)),usaBefore);
 let finishJapan;trendDelay=new Promise(resolve=>{finishJapan=resolve});
 const retryTrend=byId('trend-compare-retry').events.click();assert.equal(compareCalls.length,4);assert.equal(byId('trend-compare-retry').disabled,true);await byId('trend-compare-retry').events.click();await byId('trend-compare-run').events.click();assert.equal(compareCalls.length,4);
 finishJapan({...primary,economy:'JPN',fetchedAt:'2026-12-20T00:01:00Z'});await retryTrend;trendDelay=null;japanRecovered=true;
 assert.equal(byId('trend-compare-retry').hidden,true);assert.equal(byId('trend-compare-retry').disabled,true);assert.deepEqual(insightRows().map(r=>r[0]),['香港','美國','日本']);
 assert.equal(JSON.stringify(flatten(trendSources().children[0]).map(e=>e.textContent)),usaBefore);
 assert.ok(flatten(trendSources()).some(e=>e.textContent.includes('00:01:00Z')));assert.equal(byId('trend-common-year').disabled,false);assert.match(byId('trend-common-year').textContent,/2025/);assert.equal(byId('trend-year').value,'2020');await byId('trend-compare-retry').events.click();assert.equal(compareCalls.length,4);
 choose('trend-chart-type','columns');choose('trend-view-from',2023);choose('trend-view-to',2023);
 assert.equal(new Set(columnMarks().map(e=>e.attributes.x)).size,3);assert.equal(columnMarks().length,3);
 byId('trend-series-1').events.click();assert.equal(columnMarks().length,2);byId('trend-series-1').events.click();
 byId('trend-common-year').events.click();assert.equal(byId('trend-year').value,'2025');assert.equal(byId('trend-view-from').value,'2019');assert.equal(compareCalls.length,4);
 choose('trend-chart-type','line');
 // Full explicit rerun may refresh every selected series; changing selection removes retry eligibility.
 japanRecovered=false;await byId('trend-compare-run').events.click();assert.equal(compareCalls.length,6);assert.equal(byId('trend-compare-retry').hidden,false);
 byId('trend-economy-2').value='';byId('trend-economy-2').events.change();assert.equal(byId('trend-compare-retry').hidden,true);await byId('trend-compare-retry').events.click();assert.equal(compareCalls.length,6);
 byId('trend-compare-clear').events.click();assert.equal(byId('trend-common-year').hidden,true);assert.equal(byId('trend-common-year').disabled,true);assert.equal(nodes('circle').length,6);assert.deepEqual(insightRows(),initialInsight);assert.equal(byId('trend-compare-run').disabled,true);assert.equal(byId('trend-compare-retry').disabled,true);
 // Superseded comparison must never overwrite a later primary result.
 let finish;renderChart(chart,primary,'美元',false,{query:()=>new Promise(r=>finish=r)});byId('trend-economy-1').value='USA';byId('trend-economy-1').events.change();const waiting=byId('trend-compare-run').events.click();renderChart(chart,{...primary,economy:'GBR'},'美元');finish({...primary,economy:'USA'});await waiting;assert.equal(byId('trend-series-0').textContent,'1. 英國');assert.equal(byId('trend-series-1'),undefined);
 renderChart(chart,primary,'%',false);assert.ok(!byId('trend-mode').children.some(e=>e.value==='index'));
 // Stage 109: 5 x 40 years; count original row traversals rather than wall-clock timings.
 {
  const counts={maps:0,finds:0},codes=['HKG','USA','JPN','SGP','GBR'];let reads=0,generation=0,failJapan=false;
  const tracked=code=>{
   const i=codes.indexOf(code),rows=Array.from({length:40},(_,j)=>Object.freeze({...mk(1986+j,100*(i+1)+j+(i?generation*1000:0),code==='JPN'&&j===39&&!generation?'F':''),returned:true}));
   for(const [method,key] of [['map','maps'],['find','finds']])Object.defineProperty(rows,method,{value(...args){counts[key]++;return Array.prototype[method].apply(this,args)}});
   return Object.freeze({...primary,economy:code,first:1986,last:2025,rows:Object.freeze(rows)});
  };
  const initial=tracked('HKG'),read=async({economy})=>{reads++;if(failJapan&&economy==='JPN')throw Error('offline');return tracked(economy)};
  renderChart(chart,initial,'美元',false,{query:read});assert.deepEqual(counts,{maps:2,finds:1});
  for(const [i,code] of codes.slice(1).entries()){byId('trend-economy-'+(i+1)).value=code;byId('trend-economy-'+(i+1)).events.change()}
  await byId('trend-compare-run').events.click();assert.equal(reads,4);assert.equal(nodes('circle').length,200);assert.match(byId('trend-common-year').textContent,/2024/);
  const afterRead={...counts},rawSummary=insightRows();
  for(let y=1986;y<=2025;y++){
   byId('trend-year').value=String(y);byId('trend-year').events.change();
   const dot=nodes('circle').find(e=>e.attributes['data-year']===String(y));dot.events.pointerenter();dot.events.click();
   assert.ok(flatten(chart).some(e=>e.textContent===y+' 年'));
   assert.ok(flatten(chart).some(e=>e.textContent.includes('美國：'+(200+y-1986)+' 美元')));
  }
  assert.deepEqual(counts,afterRead,'120 year/point interactions must not traverse original rows again');
  for(let i=0;i<5;i++)byId('trend-series-'+i).events.click();
  assert.equal(nodes('circle').length,0);assert.equal(byId('trend-common-year').disabled,false);
  byId('trend-common-year').events.click();assert.equal(byId('trend-year').value,'2024');
  for(let i=0;i<5;i++)byId('trend-series-'+i).events.click();
  assert.deepEqual(counts,afterRead,'visibility and common-year jump must reuse projection, coverage and intersection');assert.deepEqual(insightRows(),rawSummary);
  for(const mode of ['growth','index','raw']){
   const before={...counts};byId('trend-mode').value=mode;byId('trend-mode').events.change();
   assert.deepEqual(counts,{maps:before.maps+5,finds:before.finds+5},'one projection per series, no raw-summary or common-year recalculation');
   byId('trend-year').value='2020';byId('trend-year').events.change();
   assert.deepEqual(counts,{maps:before.maps+5,finds:before.finds+5});
   assert.deepEqual(insightRows(),rawSummary);
  }
  assert.equal(reads,4,'display changes never request data');
  generation++;failJapan=true;await byId('trend-compare-run').events.click();
  assert.equal(reads,8);assert.equal(byId('trend-common-year').disabled,true);assert.equal(nodes('circle').length,160);
  assert.ok(flatten(chart).some(e=>e.textContent.includes('美國：1234 美元')));
  failJapan=false;await byId('trend-compare-retry').events.click();assert.equal(reads,9);assert.equal(nodes('circle').length,200);assert.match(byId('trend-common-year').textContent,/2025/);
  byId('trend-common-year').events.click();assert.ok(flatten(chart).some(e=>e.textContent.includes('日本：1339 美元')));
  byId('trend-compare-clear').events.click();assert.equal(byId('trend-common-year').disabled,true);assert.equal(nodes('circle').length,40);assert.equal(insightRows().length,1);
  renderChart(chart,tracked('GBR'),'美元',false,{query:read});assert.equal(nodes('circle').length,40);assert.equal(byId('trend-series-0').textContent,'1. 英國');assert.equal(reads,9);
 }
 // Stage 64: indicator selection uses the existing whitelist and bounded same-economy scope.
 const {THEMES,indicatorCodes,themeCodes,fetchIndicators,commonYears,indexProjection}=await import('../review/indicator-model.js');
 const GDP='NY.GDP.MKTP.CD',PC='NY.GDP.PCAP.CD',POP='SP.POP.TOTL',RATE='NY.GDP.MKTP.KD.ZG';
 for(const [k] of Object.entries(THEMES)){const selected=themeCodes(GDP,k);assert.ok(selected.length<=4);assert.ok(!selected.includes(GDP));assert.deepEqual(indicatorCodes(GDP,selected),selected)}
 for(const codes of [[GDP],[PC,PC],['ZZZ'],['__proto__'],[PC,POP,RATE,'SP.POP.GROW','SP.URB.TOTL.IN.ZS']])assert.throws(()=>indicatorCodes(GDP,codes));
 const indPrimary={...primary,indicator:GDP,rows:[mk(2019,10),mk(2020,12),mk(2021,null),mk(2022,14),mk(2023,15,'F'),mk(2024,16),mk(2025,18)].map(r=>({...r,returned:true,footnote:''}))};
 const indResults={
  [PC]:{...indPrimary,indicator:PC,rows:indPrimary.rows.map(r=>({...r,value:r.value===null?null:r.value*2}))},
  [POP]:{...indPrimary,indicator:POP,rows:indPrimary.rows.map(r=>({...r,value:r.year===2024?null:100+r.year-2019,status:''}))},
  [RATE]:{...indPrimary,indicator:RATE,rows:indPrimary.rows.map(r=>({...r,value:r.year===2022?null:2,status:''}))}
 };
 let reads=[],indicatorDelay=null;const indQuery=async input=>{reads.push(input);if(input.indicator==='SP.POP.GROW'&&indicatorDelay)return indicatorDelay;if(!indResults[input.indicator])throw Error('fixture unavailable');return indResults[input.indicator]};
 assert.deepEqual(commonYears([indPrimary,indResults[PC],indResults[POP],indResults[RATE]]),[2019,2020,2025]);
 assert.deepEqual(commonYears([indPrimary,{...indResults[PC],rows:indResults[PC].rows.map(r=>({...r,status:'F'}))}]),[]);
 assert.throws(()=>commonYears([indPrimary,{...indResults[PC],economy:'USA'}]));
 // Stage 102: same-indicator intersection must exclude missing/not-returned/F, not zero or negative values.
 const sparse={...primary,economy:'USA',rows:[mk(2019,-4),mk(2020,12),mk(2021,7),mk(2022,null),mk(2023,-3),mk(2024,8),{...mk(2025,99),returned:false}]};
 assert.deepEqual(commonYears([primary,sparse],true),[2019,2020,2023]);
 assert.throws(()=>commonYears([primary,{...sparse,indicator:PC}],true));
 assert.throws(()=>commonYears([primary,{...sparse,last:2024}],true));
 assert.deepEqual(commonYears([primary,{...sparse,rows:sparse.rows.map(r=>({...r,status:'F'}))}],true),[]);
 let sharedReads=0,allForecast=false;
 const sharedQuery=async()=>{sharedReads++;return allForecast?{...sparse,rows:sparse.rows.map(r=>({...r,status:'F'}))}:sparse};
 renderChart(chart,primary,'美元',false,{query:sharedQuery});
 byId('trend-economy-1').value='USA';byId('trend-economy-1').events.change();
 assert.equal(byId('trend-common-year').disabled,true);assert.equal(sharedReads,0);
 await byId('trend-compare-run').events.click();assert.match(byId('trend-common-year').textContent,/2023/);assert.equal(byId('trend-common-year').disabled,false);
 byId('trend-mode').value='index';byId('trend-mode').events.change();
 byId('trend-common-year').events.click();assert.equal(byId('trend-year').value,'2023');assert.equal(byId('trend-mode').value,'raw');
 assert.ok(flatten(chart).some(e=>e.textContent==='香港：0 美元'));assert.ok(flatten(chart).some(e=>e.textContent==='美國：-3 美元'));
 byId('trend-series-1').events.click();assert.match(byId('trend-common-year').textContent,/2023/);assert.equal(sharedReads,1);
 allForecast=true;await byId('trend-compare-run').events.click();assert.equal(byId('trend-common-year').disabled,true);assert.match(byId('trend-common-year').textContent,/無共同/);assert.equal(sharedReads,2);
 byId('trend-economy-1').value='JPN';byId('trend-economy-1').events.change();assert.equal(byId('trend-common-year').disabled,true);assert.match(byId('trend-common-year').textContent,/先完成/);assert.equal(sharedReads,2);

 const indices=indexProjection([indPrimary,indResults[PC],indResults[RATE]],2019);assert.deepEqual(indices.included.map(r=>r.indicator),[GDP,PC]);assert.equal(indices.included[1].rows[0].value,100);assert.equal(indices.included[1].rows[4].status,'F');assert.equal(indices.excluded[0].indicator,RATE);
 assert.equal(indexProjection([{...indPrimary,rows:indPrimary.rows.map(r=>({...r,value:r.year===2019?0:r.value}))}],2019).included.length,0);
 const indPartial=await fetchIndicators(indPrimary,[PC,'SP.POP.GROW'],indQuery);assert.deepEqual(indPartial.results.map(r=>r.indicator),[PC]);assert.deepEqual(indPartial.failed,['SP.POP.GROW']);assert.ok(reads.every(r=>r.economy==='HKG'&&r.from==='2019'&&r.to==='2025'));
 assert.deepEqual((await fetchIndicators(indPrimary,[PC],async()=>({...indResults[PC],economy:'USA'}))).failed,[PC]);
 for(const wrong of [{indicator:POP},{first:2020},{last:2024}])assert.deepEqual((await fetchIndicators(indPrimary,[PC],async()=>({...indResults[PC],...wrong}))).failed,[PC]);
 await assert.rejects(()=>fetchIndicators(indPrimary,['USA'],()=>assert.fail('economy must not be accepted as indicator')));
 reads=[];await assert.rejects(()=>fetchIndicators(indPrimary,[PC,PC],indQuery));assert.equal(reads.length,0);
 renderChart(chart,indPrimary,'美元',false,{query:indQuery});
 assert.equal(byId('indicator-compare-run').disabled,true);assert.equal(reads.length,0);assert.equal(byId('indicator-compare-retry').hidden,true);
 byId('indicator-theme').value='growth';byId('indicator-theme').events.change();assert.equal(reads.length,0);assert.equal(byId('indicator-extra-1').value,RATE);
 byId('indicator-extra-1').value=PC;byId('indicator-extra-1').events.change();assert.equal(byId('indicator-compare-run').disabled,true);
 byId('indicator-extra-2').value=POP;byId('indicator-extra-2').events.change();byId('indicator-extra-3').value=RATE;byId('indicator-extra-3').events.change();
 assert.equal(byId('indicator-compare-run').disabled,false);await byId('indicator-compare-run').events.click();assert.equal(reads.length,3);assert.equal(byId('indicator-year').value,'2025');
 const indPlots=()=>flatten(chart).find(e=>e.className==='indicator-plots'),indOut=()=>flatten(chart).find(e=>e.className==='indicator-out');
 const indTable=()=>flatten(indOut()).find(e=>e.tag==='table'&&e.attributes['aria-label']?.includes('共同指標'));
 assert.equal(flatten(indPlots()).filter(e=>e.tag==='svg').length,4);
 const yearMarks=panel=>flatten(panel).filter(e=>e.attributes.class==='query-year-highlight');
 const yearTarget=(panel,year)=>flatten(panel).find(e=>e.attributes['data-inspect-year']===String(year));
 const activeYear=()=>yearMarks(indPlots()).map(e=>e.attributes['data-selected-year']);
 const values=()=>flatten(indOut()).find(e=>e.id==='indicator-trend-values');
 assert.deepEqual(activeYear(),Array(4).fill('2025'));
 yearTarget(indPlots(),2023).events.pointerenter({pointerType:'touch'});
 assert.equal(byId('indicator-trend-year').value,'2025');
 yearTarget(indPlots(),2023).events.click();
 assert.equal(byId('indicator-trend-year').value,'2023');
 assert.deepEqual(activeYear(),Array(4).fill('2023'));
 assert.ok(flatten(values()).some(e=>e.textContent.includes('F（預測）')));
 byId('indicator-trend-year').value='2020';byId('indicator-trend-year').events.change();
 assert.deepEqual(activeYear(),Array(4).fill('2020'));
 assert.ok(flatten(values()).some(e=>e.textContent.includes('24 美元／人')));
 assert.equal(reads.length,3);
 byId('indicator-chart-type').value='columns';byId('indicator-chart-type').events.change();
 assert.equal(flatten(indPlots()).filter(e=>e.attributes['aria-label']?.includes('從零起算')).length,4);
 byId('indicator-year').value='2020';byId('indicator-year').events.change();assert.ok(flatten(indTable()).some(e=>e.textContent==='24'));assert.ok(flatten(indTable()).some(e=>e.textContent==='美元／人'));
 byId('indicator-mode').value='index';byId('indicator-mode').events.change();assert.equal(flatten(indPlots()).filter(e=>e.tag==='svg').length,1);assert.ok(flatten(indPlots()).some(e=>e.textContent.includes('百分比指標不轉為基準指數')));assert.equal(reads.length,3);
 assert.ok(flatten(indPlots()).some(e=>e.attributes.class==='query-column'&&e.attributes['data-indicator']===PC));
 assert.deepEqual(activeYear(),['2020']);
 assert.ok(flatten(values()).some(e=>e.textContent.includes('指數 120')));
 byId('indicator-compare-clear').events.click();assert.equal(indOut().children.length,0);
 // A partial failure does not masquerade as a complete common-year comparison.
 byId('indicator-extra-1').value=PC;byId('indicator-extra-1').events.change();byId('indicator-extra-2').value='SP.POP.GROW';byId('indicator-extra-2').events.change();await byId('indicator-compare-run').events.click();
 assert.equal(byId('indicator-year'),undefined);assert.ok(flatten(indOut()).some(e=>e.textContent.includes('完整共同年份比較不可用')));assert.equal(flatten(indPlots()).filter(e=>e.tag==='svg').length,2);
 // Failed-first selection restores original ordering and only completes common-year analysis after all succeed.
 const popGrowth='SP.POP.GROW';byId('indicator-extra-1').value=popGrowth;byId('indicator-extra-1').events.change();byId('indicator-extra-2').value=PC;byId('indicator-extra-2').events.change();
 await byId('indicator-compare-run').events.click();const beforeRead=reads.length;
 const coverageRows=()=>flatten(flatten(indOut()).find(e=>e.tag==='table'&&e.attributes['aria-label']==='多指標覆蓋及原始來源')).filter(e=>e.tag==='tr').slice(1).map(r=>r.children.map(c=>c.textContent));
 const pcBefore=coverageRows()[1];assert.equal(byId('indicator-compare-retry').hidden,false);assert.equal(byId('indicator-year'),undefined);
 byId('indicator-mode').value='index';byId('indicator-mode').events.change();await byId('indicator-compare-retry').events.click();assert.equal(reads.length,beforeRead+1);assert.equal(reads.at(-1).indicator,popGrowth);assert.equal(byId('indicator-year'),undefined);assert.deepEqual(coverageRows()[1],pcBefore);assert.equal(byId('indicator-mode').value,'index');
 let finishIndicator;indicatorDelay=new Promise(resolve=>{finishIndicator=resolve});const iretry=byId('indicator-compare-retry').events.click();assert.equal(byId('indicator-compare-retry').disabled,true);await byId('indicator-compare-retry').events.click();await byId('indicator-compare-run').events.click();assert.equal(reads.length,beforeRead+2);
 finishIndicator({...indResults[RATE],indicator:popGrowth,fetchedAt:'2026-12-20T00:02:00Z'});await iretry;indicatorDelay=null;
 assert.equal(reads.at(-1).indicator,popGrowth);assert.equal(byId('indicator-compare-retry').hidden,true);assert.equal(byId('indicator-year').value,'2025');assert.equal(byId('indicator-mode').value,'index');assert.equal(coverageRows()[1][7],'2026-12-20T00:02:00Z');assert.deepEqual(coverageRows()[2],pcBefore);
 await byId('indicator-compare-retry').events.click();assert.equal(reads.length,beforeRead+2);
 await byId('indicator-compare-run').events.click();assert.equal(byId('indicator-compare-retry').hidden,false);byId('indicator-theme').value='growth';byId('indicator-theme').events.change();assert.equal(byId('indicator-compare-retry').hidden,true);assert.equal(indOut().children.length,0);

 let resolveInd;renderChart(chart,indPrimary,'美元',false,{query:()=>new Promise(r=>resolveInd=r)});byId('indicator-extra-1').value=PC;byId('indicator-extra-1').events.change();const pendingInd=byId('indicator-compare-run').events.click();
 renderChart(chart,{...indPrimary,economy:'USA'},'美元',false);resolveInd(indResults[PC]);await pendingInd;assert.equal(indOut().children.length,0);
 // Stage 105: two independently active panels share implementation, not state.
 const {comparisonDOM,plotScale}=await import('../review/comparison-ui.js');
 const canonicalSource=comparisonDOM(doc).source({...indPrimary,url:'https://other.invalid'});
 assert.equal(canonicalSource.href,querySpec({economy:'HKG',indicator:GDP,from:'2019',to:'2025'}).url);
 assert.equal(canonicalSource.target,'_blank');assert.equal(canonicalSource.rel,'noopener noreferrer');
 assert.throws(()=>comparisonDOM(doc).source({...indPrimary,indicator:'../untrusted'}));
 const extreme=plotScale([-Number.MAX_VALUE,Number.MAX_VALUE],2019,2025,105,580,16,150);
 assert.deepEqual([extreme.x(2019),extreme.x(2025),extreme.y(-Number.MAX_VALUE),extreme.y(Number.MAX_VALUE)],[105,580,150,16]);
 assert.ok(extreme.ticks.every(v=>Number.isFinite(extreme.y(v))));
 const constant=plotScale([0,0],2025,2025,105,580,16,150);assert.equal(constant.x(2025),105);assert.equal(constant.y(0),83);
 const close=plotScale([1000000,1000001],2019,2025,105,580,16,150);assert.deepEqual(close.labels,close.ticks.map(String));
 let resolveEconomy,rejectIndicator,combinedReads=[];
 renderChart(chart,indPrimary,'美元',false,{query:input=>{
  combinedReads.push(input);
  if(input.economy==='USA')return new Promise(resolve=>resolveEconomy=resolve);
  if(combinedReads.length===2)return new Promise((_,reject)=>rejectIndicator=reject);
  return Promise.resolve(indResults[PC]);
 }});
 byId('trend-economy-1').value='USA';byId('trend-economy-1').events.change();
 byId('indicator-extra-1').value=PC;byId('indicator-extra-1').events.change();assert.equal(combinedReads.length,0);
 const economyPending=byId('trend-compare-run').events.click();
 assert.equal(byId('trend-compare-run').disabled,true);assert.equal(byId('indicator-compare-run').disabled,false);
 const indicatorPending=byId('indicator-compare-run').events.click();
 assert.deepEqual(combinedReads.map(r=>[r.economy,r.indicator]),[['USA',GDP],['HKG',PC]]);
 await byId('trend-compare-run').events.click();await byId('indicator-compare-run').events.click();
 assert.equal(combinedReads.length,2);rejectIndicator(Error('source unavailable'));await indicatorPending;
 assert.equal(byId('indicator-compare-retry').hidden,false);assert.equal(byId('trend-compare-retry').hidden,true);
 assert.equal(byId('trend-compare-run').disabled,true);resolveEconomy({...indPrimary,economy:'USA'});await economyPending;
 assert.equal(byId('trend-common-year').disabled,false);assert.equal(byId('indicator-year'),undefined);
 await byId('indicator-compare-retry').events.click();assert.equal(combinedReads.length,3);assert.equal(combinedReads.at(-1).indicator,PC);
 assert.equal(byId('indicator-year').value,'2025');assert.equal(byId('trend-common-year').disabled,false);
 byId('indicator-compare-clear').events.click();assert.equal(indOut().children.length,0);assert.equal(byId('trend-common-year').disabled,false);
 byId('trend-compare-clear').events.click();assert.equal(byId('trend-common-year').hidden,true);assert.equal(combinedReads.length,3);

 // Stage 65: verified geography, bounded map sample, no automatic API access.
 const {LAND,LOCATIONS}=await import('../review/economy-map-data.js');
 const {REGIONS,project,mapChoices,mapSpec,fetchMap,mapState,sampleScale,snapshotBars}=await import('../review/economy-map-model.js');
 const oldMap=await import('../runtime/review-8ecbd02fecabaa48998ddf9b/review/economy-map-data.js');assert.equal(LAND,oldMap.LAND);for(const [code,value] of Object.entries(oldMap.LOCATIONS))assert.deepEqual(LOCATIONS[code],value);
 assert.equal(Object.keys(LOCATIONS).length,169);assert.deepEqual(Object.keys(LOCATIONS).sort(),Object.keys(ECONOMIES).filter(c=>c!=='EUU').sort());
 assert.ok(/^M[-0-9, lZM]+Z$/.test(LAND));assert.ok(LAND.length>10000);assert.deepEqual(LOCATIONS.HKG.slice(0,2),[114.109,22.396]);assert.equal(LOCATIONS.EUU,undefined);
 for(const [lon,lat] of Object.values(LOCATIONS)){const [x,y]=project(lon,lat);assert.ok(x>=0&&x<=720&&y>=0&&y<=360)}
 // Stage 108: exact ordered discovery parity for every catalog code, name and city.
 const expectedMapKeys=Object.fromEntries(Object.keys(ECONOMIES).map(c=>[c,searchKey(c,ECONOMIES[c],LOCATIONS[c]?.[2])]));
 const legacyMapChoices=(region,q)=>Object.keys(ECONOMIES).filter(c=>(!region||REGIONS[c]===region)&&(!q.trim()||(Object.hasOwn(ECONOMIES,q.trim().toUpperCase())?c===q.trim().toUpperCase():q.trim().normalize('NFKC').toLowerCase().split(/\s+/).every(token=>expectedMapKeys[c].includes(token)))));
 const mapNormalize=String.prototype.normalize,mapKeys=new Set(Object.keys(ECONOMIES));let mapKeyCalls=0;
 String.prototype.normalize=function(form){if(mapKeys.has(String(this).split(' ')[0])&&String(this).includes(' '))mapKeyCalls++;return mapNormalize.call(this,form)};
 try{
  assert.deepEqual(mapChoices(''),Object.keys(ECONOMIES));assert.equal(mapKeyCalls,0);
  for(const [c,name] of Object.entries(ECONOMIES)){
   for(const q of [c.toLowerCase(),name,LOCATIONS[c]?.[2]].filter(Boolean))assert.deepEqual(mapChoices('',q),legacyMapChoices('',q),q);
   assert.deepEqual(mapChoices(REGIONS[c],c),legacyMapChoices(REGIONS[c],c));
  }
  assert.equal(mapKeyCalls,170);
  assert.deepEqual(mapChoices('',' ＦＪＩ '),['FJI']);assert.deepEqual(mapChoices('','Ｗａｓｈｉｎｇｔｏｎ Ｄ．Ｃ．'),['USA']);
 }finally{String.prototype.normalize=mapNormalize}
 assert.deepEqual(mapChoices('','hong kong'),['HKG']);assert.deepEqual(mapChoices('',' HKG '),['HKG']);assert.deepEqual(mapChoices('','Washington D.C.'),['USA']);
 assert.deepEqual(mapChoices('','Suva'),['FJI']);assert.deepEqual(mapChoices('','盧旺達'),['RWA']);assert.ok(mapChoices(REGIONS.HKG).includes('HKG'));assert.ok(!mapChoices(REGIONS.HKG).includes('USA'));
 const mapFixture=(economy,value,status='',returned=true)=>({economy,indicator:GDP,first:2025,last:2025,rows:[{year:2025,value,status,returned,footnote:''}],updated:'2025-12-01',fetchedAt:'2026-12-20T00:00:00Z'});
 const mapRows={HKG:mapFixture('HKG',0),USA:mapFixture('USA',20),JPN:mapFixture('JPN',30,'F'),SGP:mapFixture('SGP',null),GBR:mapFixture('GBR',null,'',false)};
 for(const ids of [[],['EUU'],['HKG','HKG'],['ZZZ'],['HKG','USA','JPN','SGP','GBR','CHN']])assert.throws(()=>mapSpec(GDP,'2025',ids,now()));
 assert.throws(()=>mapSpec('ZZZ','2025',['HKG'],now()));assert.throws(()=>mapSpec(GDP,'2027',['HKG'],now()));
 let mapReads=[],mapWait=null;const mapQuery=async input=>{mapReads.push(input);if(input.economy==='CHN'&&mapWait)return mapWait;if(!mapRows[input.economy])throw Error('offline');return mapRows[input.economy]};
 const sample=await fetchMap(GDP,'2025',['HKG','USA','JPN','SGP','GBR'],mapQuery,now());assert.equal(sample.results.length,5);assert.deepEqual(sample.results.map(mapState),['value','value','forecast','missing','unreturned']);assert.ok(mapReads.every(p=>p.indicator===GDP&&p.from==='2025'&&p.to==='2025'));
 assert.deepEqual(sample.errors,{});
 const failureCases={HKG:Error('來源暫不可用（HTTP 503）。'),USA:new DOMException('private detail','TimeoutError'),JPN:Error('來源回應格式或分頁不符。'),SGP:TypeError('network'),GBR:Error('<script>raw detail</script>')};
 const rejected=await fetchMap(GDP,'2025',Object.keys(failureCases),async p=>{throw failureCases[p.economy]},now());
 assert.deepEqual(rejected.failed,Object.keys(failureCases));assert.deepEqual(rejected.results,[]);assert.deepEqual(rejected.errors,{HKG:'HTTP 503',USA:'逾時／中止',JPN:'來源驗證失敗',SGP:'連線／讀取失敗',GBR:'查詢失敗'});
 assert.deepEqual((await fetchMap(GDP,'2025',['HKG'],async()=>mapRows.USA,now())).errors,{HKG:'來源驗證失敗'});
 const scale=sampleScale(sample.results);assert.deepEqual([scale.lo,scale.hi,scale.ratio(0),scale.ratio(20)],[0,20,0,1]);assert.equal(sampleScale([mapRows.JPN]).lo,null);assert.equal(sampleScale([mapRows.HKG]).ratio(0),.5);
 assert.equal(sampleScale([mapFixture('HKG',-Number.MAX_VALUE),mapFixture('USA',Number.MAX_VALUE)]).ratio(0),.5);
 // Stage 66: common zero baseline, source states and exact values in selection order.
 const bars=snapshotBars(['JPN','HKG','USA','SGP','GBR'],sample.results);
 assert.deepEqual([bars.min,bars.max,bars.zero,bars.count],[0,20,0,2]);
 assert.deepEqual(bars.rows.map(r=>[r.code,r.state,r.value,r.end]),[['JPN','forecast',30,null],['HKG','value',0,0],['USA','value',20,1],['SGP','missing',null,null],['GBR','unreturned',null,null]]);
 const mixed=snapshotBars(['HKG','USA','CHN'],[mapFixture('USA',Number.MAX_VALUE),mapFixture('HKG',-Number.MAX_VALUE)],['CHN']);
 assert.deepEqual([mixed.min,mixed.max,mixed.zero,mixed.count],[-Number.MAX_VALUE,Number.MAX_VALUE,.5,2]);
 assert.deepEqual(mixed.rows.map(r=>[r.code,r.state,r.end]),[['HKG','value',0],['USA','value',1],['CHN','failed',null]]);
 const negative=snapshotBars(['HKG','USA'],[mapFixture('HKG',-2),mapFixture('USA',-4)]);
 assert.deepEqual([negative.min,negative.max,negative.zero,negative.rows[0].end,negative.rows[1].end],[-4,0,1,.5,0]);
 const zeros=snapshotBars(['HKG'],[mapRows.HKG]);assert.deepEqual([zeros.min,zeros.max,zeros.zero,zeros.rows[0].end],[0,0,.5,.5]);
 const noBars=snapshotBars(['JPN','SGP','GBR','CHN','AUS'],[mapRows.JPN,mapRows.SGP,mapRows.GBR],['CHN']);
 assert.deepEqual([noBars.min,noBars.max,noBars.zero,noBars.count],[null,null,null,0]);assert.ok(noBars.rows.every(r=>r.end===null));assert.deepEqual(noBars.rows.map(r=>r.state),['forecast','missing','unreturned','failed','unqueried']);
 assert.deepEqual((await fetchMap(GDP,'2025',['HKG','CHN'],mapQuery,now())).failed,['CHN']);assert.deepEqual((await fetchMap(GDP,'2025',['HKG'],async()=>mapRows.USA,now())).failed,['HKG']);
 mapReads=[];await assert.rejects(()=>fetchMap(GDP,'2025',['HKG','HKG'],mapQuery,now()));assert.equal(mapReads.length,0);
 const {mountEconomyMap}=await import('../review/economy-map.js');const mapHost=new El('div',doc),mid=id=>flatten(mapHost).find(e=>e.id===id),markers=()=>flatten(mapHost).filter(e=>e.attributes['data-map-code']);
 get('query-economy').value='HKG';get('query-indicator').value=GDP;
 mountEconomyMap(mapHost,{query:mapQuery,now});assert.equal(markers().length,169);assert.equal(mapReads.length,0);assert.equal(mid('map-retry').hidden,true);
 // Persistent map geometry, list nodes, and live keyboard navigation over filtered dots.
 const originalMap=flatten(mapHost).find(e=>e.tag==='svg'),originalLand=flatten(originalMap).find(e=>e.tag==='path'),originalDots=new Map(markers().map(e=>[e.attributes['data-map-code'],e]));
 const originalMapOptions=[...mid('map-economy').children],allocations=[optionCreations,svgCreations];
 const mapSearch=q=>{mid('map-search').value=q;mid('map-search').events.input()};
 mapSearch('USA');const filteredLayer=originalMap.children[2].children,filteredOptions=mid('map-economy').children;
 assert.equal(markers()[0],originalDots.get('USA'));assert.equal(filteredOptions[0],originalMapOptions.find(o=>o.value==='USA'));
 for(const q of [' ＵＳＡ ','Washington D.C.']){mapSearch(q);assert.equal(originalMap.children[2].children,filteredLayer);assert.equal(mid('map-economy').children,filteredOptions)}
 mid('map-focus-region').events.click();assert.notEqual(originalMap.attributes.viewBox,'0 0 720 360');mapSearch('USA');assert.equal(originalMap.attributes.viewBox,'0 0 720 360');assert.equal(originalMap.children[2].children,filteredLayer);
 mapSearch('not-a-place');assert.equal(markers().length,0);assert.equal(mid('map-apply').disabled,true);const emptyLayer=originalMap.children[2].children;mapSearch('another-no-match');assert.equal(originalMap.children[2].children,emptyLayer);
 mapSearch('EUU');assert.equal(markers().length,0);assert.equal(mid('map-economy').value,'EUU');assert.equal(mid('map-add').disabled,true);
 mapSearch('');assert.equal(mid('map-economy').value,'EUU');assert.equal(markers()[0].attributes.tabindex,'0');
 mid('map-economy').value='HKG';mid('map-economy').events.change();
 mid('map-region').value=REGIONS.HKG;mid('map-region').events.change();
 const keyEvent=key=>({key,preventDefault(){}});
 originalDots.get('HKG').events.keydown(keyEvent('ArrowRight'));assert.equal(mid('map-economy').value,'CHN');assert.equal(doc.activeElement,originalDots.get('CHN'));assert.equal(originalDots.get('CHN').attributes['aria-pressed'],'true');
 originalDots.get('CHN').events.keydown(keyEvent('ArrowLeft'));assert.equal(mid('map-economy').value,'HKG');assert.equal(doc.activeElement,originalDots.get('HKG'));
 mid('map-region').value='';mid('map-region').events.change();
 assert.equal(flatten(mapHost).find(e=>e.tag==='svg'),originalMap);assert.equal(flatten(originalMap).find(e=>e.tag==='path'),originalLand);
 assert.ok(markers().every(e=>e===originalDots.get(e.attributes['data-map-code'])));assert.ok(mid('map-economy').children.every((e,i)=>e===originalMapOptions[i]));
 assert.deepEqual([optionCreations,svgCreations],allocations);assert.equal(mapReads.length,0);

 mid('map-region').value=REGIONS.HKG;mid('map-region').events.change();assert.equal(markers().length,mapChoices(REGIONS.HKG).length);mid('map-focus-region').events.click();assert.ok(flatten(mapHost).find(e=>e.tag==='svg').attributes.viewBox!=='0 0 720 360');mid('map-world-view').events.click();assert.equal(flatten(mapHost).find(e=>e.tag==='svg').attributes.viewBox,'0 0 720 360');
 mid('map-region').value='';mid('map-region').events.change();mid('map-search').value='USA';mid('map-search').events.input();assert.equal(markers().length,1);assert.equal(mid('map-economy').value,'USA');mid('map-add').events.click();assert.equal(mapReads.length,0);
 mid('map-search').value='';mid('map-search').events.input();mid('map-economy').value='EUU';mid('map-economy').events.change();assert.equal(mid('map-add').disabled,true);assert.equal(mapReads.length,0);
 await mid('map-run').events.click();assert.equal(mapReads.length,2);assert.equal(flatten(mapHost).find(e=>e.tag==='svg'),originalMap);assert.equal(markers().find(e=>e.attributes['data-map-code']==='USA'),originalDots.get('USA'));assert.equal(markers().find(e=>e.attributes['data-map-code']==='USA').attributes['data-map-state'],'value');assert.ok(flatten(mapHost).some(e=>e.textContent==='20'));assert.equal(markers().find(e=>e.attributes['data-map-code']==='JPN').attributes['data-map-state'],'unqueried');
 const snapshot=()=>flatten(mapHost).find(e=>e.className?.includes('map-snapshot')),snapshotRows=()=>flatten(snapshot()).filter(e=>e.attributes['data-snapshot-code']);
 assert.deepEqual(snapshotRows().map(e=>e.attributes['data-snapshot-code']),['HKG','USA']);
 assert.equal(flatten(snapshot()).filter(e=>e.attributes['data-snapshot-zero']).length,1);assert.equal(flatten(snapshot()).filter(e=>e.attributes['data-snapshot-bar']).length,1);
 assert.ok(flatten(snapshot()).some(e=>e.textContent==='0'));assert.ok(flatten(snapshot()).some(e=>e.textContent==='20'));
 mid('map-year').value='2024';mid('map-year').events.input();assert.equal(snapshot(),undefined);assert.equal(markers().find(e=>e.attributes['data-map-code']==='USA').attributes['data-map-state'],'unqueried');assert.equal(mapReads.length,2);
 mid('map-year').value='2025';mid('map-year').events.change();mid('map-economy').value='JPN';mid('map-economy').events.change();mid('map-add').events.click();mid('map-economy').value='CHN';mid('map-economy').events.change();mid('map-add').events.click();
 mid('map-economy').value='SGP';mid('map-economy').events.change();mid('map-add').events.click();
 await mid('map-run').events.click();assert.equal(mapReads.length,7);assert.deepEqual(snapshotRows().map(e=>e.attributes['data-snapshot-state']),['value','value','forecast','failed','missing']);
 assert.equal(flatten(snapshot()).filter(e=>e.attributes['data-snapshot-bar']).length,1);assert.ok(flatten(snapshot()).some(e=>e.textContent==='30'));assert.ok(flatten(snapshot()).some(e=>e.textContent==='查詢失敗'));
 // Stage 67: retry only failures, no overlapping requests, preserve data and per-row timestamps.
 const retained=()=>snapshotRows().filter(e=>e.attributes['data-snapshot-code']!=='CHN').map(e=>e.children.slice(2,8).map(c=>c.textContent));
 const beforeRetry=retained();assert.equal(mid('map-retry').hidden,false);assert.equal(mid('map-retry').disabled,false);
 await mid('map-retry').events.click();assert.equal(mapReads.length,8);assert.equal(mapReads[7].economy,'CHN');assert.deepEqual(retained(),beforeRetry);assert.equal(mid('map-retry').hidden,false);
 let finishRetry;mapWait=new Promise(resolve=>{finishRetry=resolve});
 const pending=mid('map-retry').events.click();assert.equal(mapReads.length,9);assert.equal(mid('map-retry').disabled,true);assert.deepEqual(retained(),beforeRetry);
 await mid('map-retry').events.click();await mid('map-run').events.click();assert.equal(mapReads.length,9);
 finishRetry({...mapFixture('CHN',10),fetchedAt:'2026-12-20T00:01:00Z'});await pending;mapWait=null;
 assert.equal(mapReads[8].economy,'CHN');assert.equal(mapReads[8].from,'2025');assert.deepEqual(retained(),beforeRetry);assert.deepEqual(snapshotRows().map(e=>e.attributes['data-snapshot-state']),['value','value','forecast','value','missing']);
 assert.equal(snapshotRows()[3].children[3].textContent,'10');assert.match(snapshotRows()[3].children[7].textContent,/00:01:00Z/);assert.equal(mid('map-retry').hidden,true);assert.equal(mid('map-retry').disabled,true);
 await mid('map-retry').events.click();assert.equal(mapReads.length,9);
 await mid('map-run').events.click();assert.equal(mapReads.length,14);assert.equal(mid('map-retry').hidden,false);
 mid('map-indicator').events.change();assert.equal(snapshot(),undefined);assert.equal(mid('map-retry').hidden,true);await mid('map-retry').events.click();assert.equal(mapReads.length,14);
 mid('map-clear').events.click();assert.equal(mid('map-run').disabled,true);assert.equal(mid('map-retry').disabled,true);assert.equal(mapReads.length,14);
 // Stage 112: whole-group smart comparison, explicit reuse / refresh and local-only presets.
 const stageReads=[],read=async x=>{stageReads.push(x);return {...primary, economy:x.economy,indicator:x.indicator,fetchedAt:'read-'+stageReads.length,rows:primary.rows.map(r=>({...r,value:r.value===null?null:r.value*(x.economy==='USA'?2:3)}))}};
 renderChart(chart,primary,'美元',false,{query:read});
 const set=(id,v)=>{const e=byId(id);e.value=v;e.events.change()};
 set('trend-economy-1','USA');await byId('trend-compare-run').events.click();
 const smartRows=()=>flatten(flatten(chart).find(e=>e.tag==='table'&&e.attributes['aria-label']?.includes('全組智能比較'))).filter(e=>e.tag==='tr').slice(1).map(e=>e.children.map(c=>c.textContent));
 assert.deepEqual(smartRows().map(r=>r.slice(0,2)),[['美國','12'],['香港','6']]);assert.equal(byId('trend-smart-year').value,'2025');
 set('trend-smart-year','2022');assert.deepEqual(smartRows().map(r=>r.slice(0,2)),[['美國','300'],['香港','150']]);set('trend-smart-sort','economy');assert.equal(smartRows().length,2);
 const smartBefore=smartRows();byId('trend-series-1').events.click();assert.deepEqual(smartRows(),smartBefore);assert.equal(stageReads.length,1);
 set('trend-economy-2','JPN');assert.equal(byId('trend-smart-year'),undefined);assert.equal(byId('trend-compare-reuse').hidden,false);await byId('trend-compare-reuse').events.click();
 assert.deepEqual(stageReads.map(r=>r.economy),['USA','JPN']);assert.ok(flatten(trendSources()).some(e=>e.textContent.includes('read-1')));assert.equal(smartRows().length,3);
 set('trend-smart-sort','value');assert.deepEqual(smartRows().map(r=>r.slice(0,2)),[['日本','18'],['美國','12'],['香港','6']]);
 await byId('trend-compare-reuse').events.click();assert.equal(stageReads.length,2);await byId('trend-compare-run').events.click();assert.equal(stageReads.length,4);
 set('indicator-extra-1','SP.POP.TOTL');await byId('indicator-compare-run').events.click();assert.equal(stageReads.length,5);await byId('indicator-compare-reuse').events.click();assert.equal(stageReads.length,5);
 const {validatePreset,parsePresets,mountFavorites}=await import('../review/query-favorites.js');
 const preset={economy:'HKG',indicator:primary.indicator,period:'custom',from:'2019',to:'2025',comparisons:['USA','JPN'],indicators:['SP.POP.TOTL']};
 assert.deepEqual(validatePreset(preset,now()),preset);assert.deepEqual(parsePresets(JSON.stringify([preset]),now()),[preset]);
 for(const bad of [{...preset,values:[1]},{...preset,economy:['HKG']},{...preset,comparisons:['USA','USA']},{...preset,indicators:['BAD']},{...preset,period:'latest'},{...preset,to:'2099'},{...preset,comparisons:[['USA']]}])assert.throws(()=>validatePreset(bad,now()));
 assert.throws(()=>parsePresets(JSON.stringify([preset,preset]),now()));assert.throws(()=>parsePresets(' '.repeat(8193),now()));
 els.set('query-chart',chart);for(const [id,val] of Object.entries(preset).filter(([k])=>!['comparisons','indicators'].includes(k)))get('query-'+id).value=val;
 for(const id of ['trend-economy-1','trend-economy-2','trend-economy-3','trend-economy-4','indicator-extra-1','indicator-extra-2','indicator-extra-3','indicator-extra-4'])els.set(id,byId(id));
 let stored=null,writes=0;const favoriteHost=new El('div',doc),storage=()=>({getItem:()=>stored,setItem:(_,v)=>{stored=v;writes++}}),fav=id=>flatten(favoriteHost).find(e=>e.id==='query-favorite-'+id);
 mountFavorites(favoriteHost,{storage,now});assert.equal(writes,0);fav('save').events.click();assert.deepEqual(JSON.parse(stored),[preset]);assert.equal(writes,1);
 fav('save').events.click();assert.equal(writes,1);fav('apply').events.click();assert.equal(stageReads.length,5);assert.match(chart.getAttribute('data-compare-preset'),/USA\|JPN\|;\|SP.POP.TOTL$/);
 renderChart(chart,primary,'美元',false,{query:read});assert.equal(byId('trend-economy-1').value,'USA');assert.equal(byId('indicator-extra-1').value,'SP.POP.TOTL');assert.equal(stageReads.length,5);assert.equal(byId('trend-compare-reuse').hidden,true);
 fav('remove').events.click();assert.equal(stored,'[]');stored='not-json';mountFavorites(favoriteHost,{storage,now});assert.equal(fav('save').disabled,true);fav('save').events.click();assert.equal(stored,'not-json');
 // Stage 123: canonical, bounded, selection-only deep links, independent of storage.
 {
  const {encodeQueryLink,parseQueryLink,linkUrl,restoreQueryLink}=await import('../review/query-link.js');
  const hash=encodeQueryLink(preset,now()),url=linkUrl(preset,'https://example.test/project/wdi-review.html?archive=1#simple-query',now());
  assert.deepEqual(parseQueryLink(hash,now()),preset);assert.equal(url,'https://example.test/project/wdi-review.html'+hash);
  for(const bad of ['#simple-query','#wdi-query-v1=%zz','#wdi-query-v1='+'x'.repeat(1024),hash.replace('HKG','ZZZ'),hash.replace('USA','JPN'),hash+'x',hash.replace('%7B','%7b'),'#wdi-query-v1='+encodeURIComponent(JSON.stringify({...preset,value:1})),'#wdi-query-v1='+encodeURIComponent(JSON.stringify(preset).replace('"economy":"HKG"','"economy":"USA","economy":"HKG"'))])assert.throws(()=>parseQueryLink(bad,now()));
  const map=new Map(),d={getElementById(id){if(!map.has(id))map.set(id,new El('',d));return map.get(id)},createElement:tag=>new El(tag,d)},e=id=>d.getElementById(id);
  e('query-auto').checked=true;e('query-economy').value='JPN';e('query-result').hidden=true;
  let automatic=0,edits=0;
  for(const k of ['economy','indicator','period','from','to'])e('query-'+k).events.input=()=>{edits++;if(e('query-auto').checked)automatic++};
  assert.equal(restoreQueryLink(d,hash.replace('HKG','ZZZ'),now()),false);assert.equal(e('query-economy').value,'JPN');assert.equal(edits,0);
  e('query-economy').disabled=true;assert.equal(restoreQueryLink(d,hash,now()),false);assert.equal(edits,0);e('query-economy').disabled=false;
  assert.equal(restoreQueryLink(d,hash,now()),true);assert.equal(automatic,0);assert.equal(edits,5);assert.equal(e('query-auto').checked,true);
  for(const k of ['economy','indicator','period','from','to'])assert.equal(e('query-'+k).value,preset[k]);
  assert.match(e('query-chart').getAttribute('data-compare-preset'),/USA\|JPN\|;\|SP.POP.TOTL$/);
  const h=new El('div',d),f=id=>flatten(h).find(x=>x.id==='query-favorite-'+id),before=writes;
  mountFavorites(h,{storage,now,location:()=>url});f('link').events.click();assert.equal(f('link-url').value,url);assert.equal(f('link-url').readOnly,true);assert.equal(writes,before);assert.equal(stored,'not-json');
  const rolling={...preset,period:'smart'};
  assert.equal(restoreQueryLink(d,encodeQueryLink(rolling,now()),new Date('2027-01-01')),true);
  assert.equal(e('query-from').value,'2018');assert.equal(e('query-to').value,'2027');assert.equal(automatic,0);
 }
 // Stage 124 — value-bearing successful primary selections, bounded page memory, explicit restore.
 {
  const {rememberRecent,recentQueries,recentKey,clearRecent}=await import('../review/query-history.js');
  const {primaryController}=await import('../review/query-automation.js');
  const map=new Map(),d={visibilityState:'visible',getElementById(id){if(!map.has(id))map.set(id,new El('',d));return map.get(id)},createElement:tag=>new El(tag,d)},e=id=>d.getElementById(id);
  const controls=['economy','indicator','period','from','to','economy-search','indicator-search','run'].map(id=>e('query-'+id));
  for(const k of ['economy','indicator','period','from','to'])e('query-'+k).value=preset[k];
  const auto=e('query-auto');auto.checked=true;let reads=0,count=1,fail=false,automatic=0;
  const run=primaryController({doc:d,controls,auto,valid:()=>true,applyPeriod:()=>assert.fail('custom'),query:async q=>{reads++;if(fail)throw Error('unavailable');return {...fetched,economy:q.economy,indicator:q.indicator,first:Number(q.from),last:Number(q.to)}},now,loadResult:async()=>({renderResult:()=>({count,unit:'USD'})}),loadChart:async()=>({renderChart(){}})});
  assert.deepEqual(recentQueries(d),[]);await run(false);
  const hkg={economy:'HKG',indicator:preset.indicator,period:'custom',from:'2019',to:'2025'};
  assert.deepEqual(recentQueries(d),[hkg]);assert.equal(Object.isFrozen(recentQueries(d)[0]),true);
  e('query-economy').value='USA';fail=true;await run(false);assert.deepEqual(recentQueries(d),[hkg]);
  fail=false;count=0;await run(false);assert.deepEqual(recentQueries(d),[hkg]);
  count=1;await run(false);assert.deepEqual(recentQueries(d).map(p=>p.economy),['USA','HKG']);
  for(const code of ['CHN','JPN','SGP','IND','GBR','DEU','FRA','IDN','BRA'])rememberRecent(d,{...hkg,economy:code,rows:[{'value':123}]},'custom');
  assert.deepEqual(recentQueries(d).map(p=>p.economy),['BRA','IDN','FRA','DEU','GBR','IND','SGP','JPN']);assert.equal(recentQueries(d).every(p=>Object.keys(p).length===5),true);
  const other={};assert.deepEqual(recentQueries(other),[]);rememberRecent(other,hkg,'custom');assert.equal(recentQueries(d).length,8);
  rememberRecent(d,hkg,'custom');rememberRecent(d,{...hkg,economy:'BRA'},'custom');assert.equal(recentQueries(d).length,8);assert.equal(recentQueries(d)[0].economy,'BRA');assert.equal(new Set(recentQueries(d).map(recentKey)).size,8);
  const host=new El('div',d),r=id=>flatten(host).find(x=>x.id==='query-recent-'+id),before=reads;
  mountFavorites(host,{storage:()=>{throw Error('storage denied')},now});
  assert.equal(r('list').children.length,8);r('list').value=recentKey(hkg);
  for(const k of ['economy','indicator','period','from','to'])e('query-'+k).events.input=()=>{if(auto.checked)automatic++};
  e('query-economy').disabled=true;r('apply').events.click();assert.equal(e('query-economy').value,'USA');assert.match(r('status').textContent,/查詢進行中/);e('query-economy').disabled=false;
  r('apply').events.click();assert.equal(e('query-economy').value,'HKG');assert.equal(auto.checked,true);assert.equal(automatic,0);assert.equal(reads,before);
  assert.equal(e('query-chart').getAttribute('data-compare-preset'),'HKG|'+preset.indicator+'|2019|2025|;');assert.match(r('status').textContent,/已還原/);
  r('clear').events.click();assert.deepEqual(recentQueries(d),[]);assert.equal(r('apply').disabled,true);assert.equal(e('query-economy').value,'HKG');assert.equal(reads,before);assert.equal(recentQueries(other).length,1);
  rememberRecent(d,hkg,'custom');assert.equal(r('list').children.length,1);clearRecent(other);assert.equal(recentQueries(other).length,0);
 }
 // Stage 121: visible-return refresh, exact selection, cooldown, and conflict-safe replacement.
 {
  let t=now().getTime(),events=0,visibility,raw=JSON.stringify([preset]),savedWrites=0;
  const map=new Map(),d={visibilityState:'visible',getElementById(id){if(!map.has(id))map.set(id,new El('',d));return map.get(id)},createElement:tag=>new El(tag,d),addEventListener(name,fn){assert.equal(name,'visibilitychange');visibility=fn}};
  const e=id=>d.getElementById(id),h=new El('div',d),f=id=>flatten(h).find(x=>x.id==='query-favorite-'+id);
  for(const k of ['economy','indicator','period','from','to'])e('query-'+k).value=preset[k];
  e('query-economy').events.input=()=>events++;e('query-auto').checked=true;e('query-chart').hidden=false;e('query-chart').setAttribute('data-comparison-scope','HKG|'+preset.indicator+'|2019|2025');
  e('trend-economy-1').value='USA';e('trend-economy-2').value='JPN';e('indicator-extra-1').value='SP.POP.TOTL';
  const marker=JSON.stringify([{economy:preset.economy,indicator:preset.indicator,from:preset.from,to:preset.to},preset.period]);e('query-result').setAttribute('data-query-scope',marker);
  mountFavorites(h,{now:()=>new Date(t),storage:()=>({getItem:()=>raw,setItem:(_,v)=>{savedWrites++;raw=v}})});
  const returnTab=()=>{d.visibilityState='hidden';visibility();d.visibilityState='visible';visibility()};
  assert.equal(events,0);f('apply').events.click();assert.equal(events,1);t+=16*60000;returnTab();assert.equal(events,1,'opt in required');
  f('refresh').checked=true;f('refresh').events.change();d.visibilityState='hidden';visibility();assert.equal(events,1,'no hidden reads');
  d.visibilityState='visible';visibility();assert.equal(events,2);assert.match(f('status').textContent,/已返回分頁/);returnTab();assert.equal(events,2,'cooldown');
  t+=16*60000;e('query-auto').checked=false;returnTab();assert.equal(events,2,'manual setting respected');
  e('query-auto').checked=true;e('trend-economy-1').disabled=true;returnTab();assert.equal(events,2,'busy comparison respected');
  e('trend-economy-1').disabled=false;e('trend-economy-1').value='CHN';returnTab();assert.equal(events,2,'edited comparison never overwritten');
  f('replace').events.click();assert.deepEqual(JSON.parse(raw)[0].comparisons,['CHN','JPN']);assert.equal(savedWrites,1);
  f('apply').events.click();t+=16*60000;e('query-result').setAttribute('data-query-scope','old');returnTab();assert.equal(events,3,'stale result scope rejected');
  e('query-result').setAttribute('data-query-scope',marker);f('apply').events.click();t+=16*60000;raw=JSON.stringify([]);returnTab();assert.equal(events,4,'external deletion rejected');f('replace').events.click();assert.equal(raw,'[]');assert.equal(savedWrites,1,'external edit preserved');
 }
 // Stage 113: bounded whole-theme reads, shared comparison logic and partial results.
 const {THEMATIC,snapshotSpec,readSnapshot,snapshotRows:economySnapshotRows,mountSnapshot}=await import('../review/economy-snapshot.js');
 for(const theme of Object.keys(THEMATIC)){const s=snapshotSpec({economy:'HKG',theme,from:'2019',to:'2025'},now());assert.ok(s.codes.length>=2&&s.codes.length<=5)}
 const shot=snapshotSpec({economy:'HKG',theme:'overview',from:'2019',to:'2025'},now());
 for(const patch of [{economy:'BAD'},{theme:'__proto__'},{from:'1959'},{to:'2099'}])assert.throws(()=>snapshotSpec({...shot,from:'2019',to:'2025',...patch},now()));
 let shotReads=[],shotFail=true,holdShot=null;
 const shotQuery=async x=>{shotReads.push(x);if(holdShot)await holdShot;if(x.indicator===shot.codes[0]&&shotFail)throw Error('source refused');
  return {...primary,economy:x.economy,indicator:x.indicator,fetchedAt:'source-'+shotReads.length,rows:primary.rows.map(r=>({...r,value:r.year===2025&&x.indicator===shot.codes[1]?null:r.value}))}};
 await assert.rejects(()=>readSnapshot(shot,['BAD'],shotQuery));await assert.rejects(()=>readSnapshot(shot,[shot.codes[0],shot.codes[0]],shotQuery));assert.equal(shotReads.length,0);
 const batch=await readSnapshot(shot,shot.codes,shotQuery);assert.equal(shotReads.length,5);assert.deepEqual(batch.failed,[shot.codes[0]]);assert.equal(batch.results.length,4);
 const partialModel=economySnapshotRows(shot,batch.results,batch.failed);assert.deepEqual(partialModel.years,[]);assert.equal(partialModel.rows[0].failed,true);assert.equal(partialModel.rows[0].point,null);assert.equal(partialModel.rows[1].point.year,2023);assert.equal(partialModel.rows[1].point.value,0);
 shotFail=false;const recovered=await readSnapshot(shot,batch.failed,shotQuery);assert.equal(shotReads.length,6);const full=economySnapshotRows(shot,[...batch.results,...recovered.results],[]);
 assert.equal(full.selected,2023);assert.equal(full.rows.length,5);assert.ok(full.rows.every(r=>r.point.value===0&&r.point.year===2023));assert.deepEqual(economySnapshotRows(shot,[...batch.results,...recovered.results],[],2019).rows.map(r=>r.point.year),[2019,2019,2019,2019,2019]);
 const mismatchedShot=await readSnapshot(shot,shot.codes,async x=>({...primary,economy:'USA',indicator:x.indicator}));assert.deepEqual(mismatchedShot.failed,shot.codes);
 const noCommon=[...batch.results,...recovered.results].map((r,i)=>i===0?{...r,rows:r.rows.map(p=>({...p,value:null}))}:r);
 assert.equal(economySnapshotRows(shot,noCommon,[]).years.length,0);
 // UI reads only on explicit click, retry only failure, switching scope rejects stale in-flight work.
 get('query-economy').value='HKG';get('query-from').value='2019';get('query-to').value='2025';const snapHost=new El('div',doc),sb=id=>flatten(snapHost).find(e=>e.id==='snapshot-'+id),sr=()=>flatten(snapHost).filter(e=>e.attributes['data-snapshot-indicator']);
 shotReads=[];shotFail=true;mountSnapshot(snapHost,{query:shotQuery,now});assert.equal(shotReads.length,0);
 await sb('run').events.click();assert.equal(shotReads.length,5);assert.equal(sr().length,5);assert.equal(sr()[0].children[3].textContent,'讀取失敗');assert.equal(sb('year'),undefined);assert.equal(sb('retry').hidden,false);
 const kept=JSON.stringify(flatten(sr()[1]).map(e=>e.textContent));shotFail=false;await sb('retry').events.click();assert.equal(shotReads.length,6);assert.equal(sb('year').value,'2023');assert.equal(sb('retry').hidden,true);assert.ok(flatten(sr()[1]).some(e=>e.textContent.includes('source-2')));assert.ok(kept.includes('source-2'));
 sb('year').value='2019';sb('year').events.change();assert.equal(shotReads.length,6);assert.ok(sr().every(r=>r.children[3].textContent.startsWith('2019')));
 sb('theme').value='health';sb('theme').events.change();assert.equal(sr().length,0);assert.equal(shotReads.length,6);
 let releaseShot;holdShot=new Promise(r=>releaseShot=r);const pendingShot=sb('run').events.click();assert.equal(shotReads.length,11);
 await sb('run').events.click();assert.equal(shotReads.length,11);get('query-economy').value='USA';get('query-economy').events.input();releaseShot();await pendingShot;holdShot=null;assert.equal(sr().length,0);assert.equal(sb('retry').hidden,true);
 await sb('run').events.click();assert.equal(shotReads.length,16);assert.ok(shotReads.slice(-5).every(r=>r.economy==='USA'));assert.equal(sr().length,5);sb('clear').events.click();assert.equal(sr().length,0);assert.equal(shotReads.length,16);
 // Stage 114: bounded economy x indicator grid, shared years, exact signed bars, cache and stale isolation.
 const {crossSpec,readCross,crossRows,mountCrossSnapshot}=await import('../review/cross-snapshot.js');
 const crossInput={economy:'HKG',others:['USA','JPN'],theme:'overview',codes:THEMATIC.overview[1].slice(0,4),from:'2019',to:'2025'},cs=crossSpec(crossInput,now());
 assert.equal(cs.pairs.length,12);
 for(const patch of [{others:[]},{others:['HKG']},{others:['USA','USA']},{others:['USA','JPN','CHN']},{others:['BAD']},{codes:['BAD','SP.POP.TOTL']},{codes:['SP.POP.TOTL','SP.POP.TOTL']},{codes:THEMATIC.overview[1]},{codes:['SP.POP.TOTL']},{theme:'__proto__'},{from:'1959'}])assert.throws(()=>crossSpec({...crossInput,...patch},now()));
 let crossReads=[],crossFail=true,crossHold=null;
 const crossQuery=async x=>{crossReads.push(x);if(crossHold)await crossHold;if(crossFail&&x.economy==='USA'&&x.indicator===cs.codes[1])throw Error('source refused');
  return {...primary,economy:x.economy,indicator:x.indicator,fetchedAt:'cross-'+crossReads.length,rows:primary.rows.map(r=>({...r,value:r.year===2025&&x.indicator===cs.codes[1]&&x.economy==='JPN'?null:r.value===null?null:x.economy==='USA'?-r.value:r.value}))}};
 await assert.rejects(()=>readCross(cs,['BAD'],crossQuery));await assert.rejects(()=>readCross(cs,[cs.pairs[0],cs.pairs[0]],crossQuery));assert.equal(crossReads.length,0);
 const crossPartial=await readCross(cs,cs.pairs,crossQuery);assert.equal(crossReads.length,12);assert.deepEqual(crossPartial.failed,['USA|'+cs.codes[1]]);assert.equal(crossPartial.results.length,11);
 const pc=crossRows(cs,crossPartial.results,crossPartial.failed);assert.equal(pc.years.length,0);assert.equal(pc.rows[0].sameYear,2025);assert.ok(pc.rows[0].scale);assert.equal(pc.rows[1].sameYear,undefined);assert.equal(pc.rows[1].scale,null);assert.equal(pc.rows[1].cells[1].failed,true);assert.equal(pc.rows[1].cells[1].point,null);
 crossFail=false;const recoveredCross=await readCross(cs,crossPartial.failed,crossQuery);assert.equal(crossReads.length,13);const fullCross=[...crossPartial.results,...recoveredCross.results],crossMatrix=crossRows(cs,fullCross,[]);
 assert.equal(crossMatrix.selected,2023);assert.ok(crossMatrix.rows.every(r=>r.sameYear===2023&&r.cells.every(c=>c.point.value===0)));assert.ok(crossMatrix.rows.every(r=>r.scale.zero===.5));
 const signedCross=crossRows(cs,fullCross,[],2019);assert.deepEqual(signedCross.rows[0].cells.map(c=>c.point.value),[100,-100,100]);assert.deepEqual([signedCross.rows[0].scale.zero,signedCross.rows[0].scale.ratio(-100),signedCross.rows[0].scale.ratio(100)],[.5,0,1]);
 const different=fullCross.map(r=>r.indicator===cs.codes[1]?{...r,rows:r.rows.map(p=>({...p,value:p.year===2020?1:null}))}:r.indicator===cs.codes[0]?{...r,rows:r.rows.map(p=>({...p,value:p.year===2019?1:null}))}:r);
 const crossFallback=crossRows(cs,different,[]);assert.equal(crossFallback.years.length,0);assert.equal(crossFallback.rows[0].sameYear,2019);assert.equal(crossFallback.rows[1].sameYear,2020);
 const mismatchedCross=await readCross(cs,[cs.pairs[0]],async x=>({...primary,economy:'JPN',indicator:x.indicator}));assert.deepEqual(mismatchedCross.failed,[cs.pairs[0]]);
 assert.deepEqual(await readCross(cs,[],crossQuery),{results:[],failed:[]});assert.equal(crossReads.length,13);
 get('query-economy').value='HKG';get('query-from').value='2019';get('query-to').value='2025';const crossHost=new El('div',doc),cb=id=>flatten(crossHost).find(e=>e.id==='cross-snapshot-'+id),cr=()=>flatten(crossHost).filter(e=>e.attributes['data-cross-indicator']);
 crossReads=[];crossFail=true;mountCrossSnapshot(crossHost,{query:crossQuery,now});assert.equal(cb('run').disabled,true);assert.equal(crossReads.length,0);
 const chooseCross=(id,v)=>{cb(id).value=v;cb(id).events.change()};
 chooseCross('economy-1','USA');assert.equal(cb('run').disabled,false);await cb('run').events.click();assert.equal(crossReads.length,8);assert.equal(cr().length,4);assert.equal(cb('retry').hidden,false);assert.equal(cb('year'),undefined);
 // Stage 115: inspect the current result without any transport calls, including partial resolution.
 const {crossTrendContext,showCrossTrend}=await import('../review/cross-trend.js');
 const trendButton=code=>flatten(crossHost).find(e=>e.id==='cross-trend-'+code),drill=id=>flatten(crossHost).find(e=>e.id==='cross-trend'+(id?'-'+id:''));
 trendButton(cs.codes[1]).events.click();assert.equal(crossReads.length,8);assert.equal(drill('').hidden,false);assert.ok(flatten(drill('')).some(e=>e.textContent.includes('不作全組共同基準')));assert.equal(drill('from'),undefined);
 drill('close').events.click();assert.equal(drill('').hidden,true);assert.equal(crossReads.length,8);
 const context=crossTrendContext(cs,fullCross,[],cs.codes[0]);assert.equal(context.available.length,3);assert.equal(context.bases.length,0);assert.ok(context.years.includes(2023));
 const positive=fullCross.map(r=>({...r,rows:r.rows.map(p=>({...p,value:p.value===null?null:Math.abs(p.value)}))}));
 const ctxPositive=crossTrendContext(cs,positive,[],cs.codes[0]);assert.ok(ctxPositive.bases.includes(2019));assert.ok(!ctxPositive.bases.includes(2023));assert.equal(crossTrendContext(cs,positive,[],cs.codes[2]).bases.length,0);
 assert.deepEqual(crossTrendContext(cs,crossPartial.results,crossPartial.failed,cs.codes[1]).years,[]);
 const drillHost=new El('div',doc);showCrossTrend(drillHost,cs,positive,[],cs.codes[0]);const dt=id=>flatten(drillHost).find(e=>e.id==='cross-trend-'+id);
 dt('mode').value='index';dt('mode').events.change();assert.ok(flatten(drillHost).some(e=>e.tag==='circle'&&e.attributes['data-year']==='2019'&&e.children[0].textContent.includes('100')));
 dt('mode').value='growth';dt('mode').events.change();dt('year').value='2020';dt('year').events.change();assert.ok(flatten(drillHost).some(e=>e.textContent.includes('原值')));
 dt('from').value=dt('to').value;dt('from').events.change();assert.ok(flatten(drillHost).some(e=>e.textContent==='結束年須晚於起始年。'));assert.equal(crossReads.length,8);
 // Stage 116: signed gaps, absolute-distance change, honest pairwise eligibility and zero new reads.
 const {gapRows,gapChange,gapUnit}=await import('../review/economic-gap.js');
 const gref={economy:'HKG',indicator:cs.codes[0],first:2019,last:2025,rows:[mk(2019,10),mk(2020,0),mk(2021,-2),mk(2022,10,'F'),mk(2023,100),mk(2024,null),mk(2025,10)]};
 const gpeer={...gref,economy:'USA',rows:[mk(2019,20),mk(2020,4),mk(2021,-1),mk(2022,12),mk(2023,95),{...mk(2024,12),returned:false},mk(2025,2)]};
 const frozenGap=JSON.stringify([gref,gpeer]),graw=gapRows(gref,gpeer,'美元'),grel=gapRows(gref,gpeer,'美元','relative');
 assert.deepEqual(graw.map(p=>p.value),[10,4,1,null,-5,null,-8]);assert.deepEqual(grel.map(p=>p.value),[100,null,null,null,-5.000000000000004,null,-80]);
 assert.equal(gapUnit('absolute','%'),'百分點');assert.equal(gapUnit('relative','美元'),'%');assert.throws(()=>gapRows(gref,gpeer,'%','relative'));assert.throws(()=>gapRows(gref,{...gpeer,indicator:'SP.POP.TOTL'},'美元'));assert.throws(()=>gapRows(gref,gref,'美元'));
 assert.deepEqual(gapChange(graw,2019,2023),{firstGap:10,lastGap:-5,change:-5,direction:'收窄',crossed:true});assert.equal(gapChange(graw,2023,2025).direction,'擴大');assert.equal(gapChange(graw,2019,2022).reason,'期間端點無可比較差距');assert.ok(gapChange(graw,2025,2019).reason);
 assert.equal(gapChange([{year:1,value:4},{year:2,value:-4}],1,2).direction,'不變');
 const peerZero={...gpeer,rows:gpeer.rows.map(p=>p.year===2019?{...p,value:0}:p)};assert.equal(gapRows(gref,peerZero,'美元','relative')[0].value,-100);
 const extremeGap={...gref,rows:[mk(2019,-Number.MAX_VALUE)]},opposite={...gpeer,rows:[mk(2019,Number.MAX_VALUE)]};assert.equal(gapRows(extremeGap,opposite,'美元')[0].value,null);assert.match(gapRows(extremeGap,opposite,'美元')[0].reason,/有限/);
 assert.equal(JSON.stringify([gref,gpeer]),frozenGap);
 // The gap panel is nested, on-demand and local, including failed/empty/single-year handling.
 const gd=id=>flatten(drillHost).find(e=>e.id===id);
 showCrossTrend(drillHost,cs,positive,[],cs.codes[0]);let gap=gd('economic-gap');assert.ok(gap);assert.equal(gd('gap-reference'),undefined);gap.open=true;gap.events.toggle();assert.ok(gd('gap-reference'));assert.equal(gd('gap-reference').value,'HKG');assert.equal(gd('gap-mode').value,'absolute');
 gd('gap-reference').value='USA';gd('gap-reference').events.change();assert.equal(gd('gap-reference').value,'USA');
 gd('gap-mode').value='relative';gd('gap-mode').events.change();gd('gap-year').value='2023';gd('gap-year').events.change();assert.ok(flatten(gap).some(e=>e.textContent.includes('相對差距需要基準正值')));
 gd('gap-from').value=gd('gap-to').value;gd('gap-from').events.change();assert.ok(flatten(gap).some(e=>e.textContent==='結束年須晚於起始年。'));
 yearTarget(gap,2019).events.click();assert.equal(gd('gap-year').value,'2019');
 assert.equal(yearMarks(gap)[0].attributes['data-selected-year'],'2019');
 gap.open=false;gap.events.toggle();assert.equal(gd('gap-mode'),undefined);
 showCrossTrend(drillHost,cs,positive,[],cs.codes[2]);gap=gd('economic-gap');gap.open=true;gap.events.toggle();assert.ok(!gd('gap-mode').children.some(o=>o.value==='relative'));assert.ok(flatten(gap).some(e=>e.textContent.includes('百分點')));
 showCrossTrend(drillHost,cs,crossPartial.results,crossPartial.failed,cs.codes[1]);gap=gd('economic-gap');assert.ok(flatten(gap).some(e=>e.textContent.includes('全組讀取成功')));assert.equal(gd('gap-reference'),undefined);assert.equal(crossReads.length,8);
 // Stage 117: fixed member samples, official aggregate isolation, complete-case means/ranges.
 const {economyGrouping,groupProjection}=await import('../review/regional-groups.js');
 const regionPlan=economyGrouping(['HKG','USA','JPN']);assert.equal(regionPlan.length,2);assert.deepEqual(regionPlan[0].members,['HKG','JPN']);assert.deepEqual(regionPlan[1].members,['USA']);
 assert.equal(economyGrouping(['HKG','USA','JPN'],'type').length,1);const officialPlan=economyGrouping(['HKG','DEU','EUU'],'type');assert.deepEqual(officialPlan.map(g=>[g.aggregate,g.members]),[[false,['HKG','DEU']],[true,['EUU']]]);
 for(const bad of [['HKG','HKG'],['BAD','USA'],['HKG'],['HKG','USA','JPN','EUU']])assert.throws(()=>economyGrouping(bad));assert.throws(()=>economyGrouping(['HKG','USA'],'unknown'));
 const jp={...gref,economy:'JPN',rows:[mk(2019,30),mk(2020,0),mk(2021,2),mk(2022,8),mk(2023,20),mk(2024,8),mk(2025,14)]},groupSource=[gref,gpeer,jp],groupBefore=JSON.stringify(groupSource),grouped=groupProjection(cs,groupSource,cs.codes[0]);
 const asia=grouped.series[0],america=grouped.series[1];assert.deepEqual(asia.rows.map(p=>p.value),[20,0,0,null,60,null,12]);assert.deepEqual([asia.rows[0].min,asia.rows[0].max,asia.rows[0].count,asia.rows[0].total],[10,30,2,2]);assert.equal(america.rows[3].value,12);assert.equal(asia.rows[3].count,1);assert.ok(!grouped.common.includes(2022));
 assert.deepEqual(groupProjection(cs,[gref,gpeer],cs.codes[0]).common,[]);assert.ok(groupProjection(cs,[gref,gpeer],cs.codes[0]).series[0].rows.every(p=>p.value===null));assert.equal(groupProjection(cs,[gref,gpeer],cs.codes[0]).series[1].rows[0].value,20);
 assert.equal(groupProjection(cs,groupSource,cs.codes[0],'type').series[0].rows[0].value,20);
 const groupedSpec={...cs,economies:['HKG','JPN','EUU']},eu={...gref,economy:'EUU',rows:gref.rows.map(p=>({...p,value:p.year===2019?999:p.value}))};
 const officialGroups=groupProjection(groupedSpec,[gref,jp,eu],cs.codes[0],'type');assert.deepEqual(officialGroups.series.map(g=>g.rows[0].value),[20,999]);assert.equal(officialGroups.series[1].rows[0].min,null);assert.equal(officialGroups.series[1].rows[3].value,null);
 const big=[{...gref,rows:[mk(2019,Number.MAX_VALUE)]},{...jp,rows:[mk(2019,Number.MAX_VALUE)]},{...gpeer,rows:[mk(2019,-Number.MAX_VALUE)]}];assert.equal(groupProjection(cs,big,cs.codes[0]).series[0].rows[0].value,Number.MAX_VALUE);assert.ok(Number.isFinite(groupProjection(cs,big,cs.codes[0],'type').series[0].rows[0].value));
 assert.throws(()=>groupProjection(cs,[gref,gref],cs.codes[0]));assert.throws(()=>groupProjection(cs,[{...gref,indicator:'SP.POP.TOTL'}],cs.codes[0]));assert.equal(JSON.stringify(groupSource),groupBefore);
 // Existing cross-snapshot selectors now use the exact existing catalog optgroups.
 for(const id of ['economy-1','economy-2']){const groups=cb(id).children.slice(1);assert.deepEqual(groups.map(g=>g.label),ECONOMY_GROUPS.map(([l])=>l));assert.deepEqual(groups.flatMap(g=>g.children.map(o=>o.value)),Object.keys(ECONOMIES))}
 showCrossTrend(drillHost,cs,groupSource,[],cs.codes[0]);let regional=gd('regional-groups');assert.ok(regional);assert.equal(gd('regional-group-mode'),undefined);regional.open=true;regional.events.toggle();assert.equal(gd('regional-group-mode').value,'region');gd('regional-group-year').value='2019';gd('regional-group-year').events.change();assert.ok(flatten(regional).some(e=>e.textContent.includes('樣本平均 20 美元')));
 gd('regional-group-mode').value='type';gd('regional-group-mode').events.change();assert.ok(flatten(regional).some(e=>e.textContent==='只有一個分組，不作跨組比較。'));gd('regional-group-year').value='2022';gd('regional-group-year').events.change();assert.ok(flatten(regional).some(e=>e.textContent.includes('固定樣本不完整')));
 yearTarget(regional,2024).events.click();assert.equal(gd('regional-group-year').value,'2024');
 assert.equal(yearMarks(regional)[0].attributes['data-selected-year'],'2024');
 regional.open=false;regional.events.toggle();assert.equal(gd('regional-group-mode'),undefined);
 showCrossTrend(drillHost,groupedSpec,[gref,jp,eu],[],cs.codes[0]);regional=gd('regional-groups');regional.open=true;regional.events.toggle();gd('regional-group-mode').value='type';gd('regional-group-mode').events.change();gd('regional-group-year').value='2019';gd('regional-group-year').events.change();assert.ok(flatten(regional).some(e=>e.textContent==='官方聚合原值：999 美元'));assert.equal(crossReads.length,8);
 // Stage 119: exact competition ranks, fixed samples, aggregate exclusion, rank-only axis.
 const {rankProjection}=await import('../review/historical-rank.js');
 const rp=rankProjection(cs,groupSource,cs.codes[0]),rpa=rankProjection(cs,groupSource,cs.codes[0],'ascending');
 const ranks=(m,y)=>m.rows.find(p=>p.year===y).points.map(p=>p.value);
 assert.deepEqual(ranks(rp,2019),[3,2,1]);assert.deepEqual(ranks(rpa,2019),[1,2,3]);assert.deepEqual(ranks(rp,2020),[2,1,2]);assert.deepEqual(ranks(rpa,2020),[1,3,1]);assert.deepEqual(ranks(rp,2021),[3,2,1]);
 for(const y of [2022,2024])assert.deepEqual(ranks(rp,y),[null,null,null]);
 assert.equal(rankProjection(cs,[gref,gpeer],cs.codes[0]).years.length,0);assert.deepEqual(rankProjection(groupedSpec,[gref,jp,eu],cs.codes[0]).excluded,['EUU']);assert.deepEqual(ranks(rankProjection(groupedSpec,[gref,jp,eu],cs.codes[0]),2019),[2,1]);
 const pairAggregate={...cs,economies:['HKG','EUU']};assert.equal(rankProjection(pairAggregate,[gref,eu],cs.codes[0]).years.length,0);
 const allEqual=groupSource.map(r=>({...r,rows:[mk(2019,0)]}));assert.deepEqual(ranks(rankProjection(cs,allEqual,cs.codes[0]),2019),[1,1,1]);
 const extremeRank=groupSource.map((r,i)=>({...r,rows:[mk(2019,[-Number.MAX_VALUE,0,Number.MAX_VALUE][i])]}));assert.deepEqual(ranks(rankProjection(cs,extremeRank,cs.codes[0]),2019),[3,2,1]);
 for(const bad of [[gref,gref], [{...gref,first:2020}],[{...gref,indicator:'SP.POP.TOTL'}]])assert.throws(()=>rankProjection(cs,bad,cs.codes[0]));assert.throws(()=>rankProjection(cs,groupSource,cs.codes[0],'bad'));
 assert.equal(JSON.stringify(groupSource),groupBefore);
 showCrossTrend(drillHost,cs,groupSource,[],cs.codes[0]);let rankBox=gd('historical-rank');assert.ok(rankBox);assert.equal(gd('historical-rank-mode'),undefined);rankBox.open=true;rankBox.events.toggle();gd('historical-rank-year').value='2019';gd('historical-rank-year').events.change();
 const rankDot=(e,y)=>flatten(rankBox).find(n=>n.tag==='circle'&&n.attributes['data-economy']===e&&n.attributes['data-year']===String(y));
 assert.ok(+rankDot('JPN',2019).attributes.cy<+rankDot('HKG',2019).attributes.cy);assert.ok(flatten(rankBox).some(e=>e.textContent.includes('香港：第 3 名；原值 10 美元')));
 gd('historical-rank-year').value='2020';gd('historical-rank-year').events.change();assert.ok(flatten(rankBox).some(e=>e.textContent.includes('香港：第 2 名（並列）')&&e.textContent.includes('較上年上移 1 位')));
 gd('historical-rank-year').value='2022';gd('historical-rank-year').events.change();assert.equal(rankDot('HKG',2022),undefined);assert.ok(flatten(rankBox).some(e=>e.textContent.includes('固定樣本不完整')));
 assert.equal(yearMarks(rankBox)[0].attributes['data-selected-year'],'2022');
 yearTarget(rankBox,2024).events.click();assert.equal(gd('historical-rank-year').value,'2024');
 assert.equal(rankDot('HKG',2024),undefined);
 gd('historical-rank-year').value='2023';gd('historical-rank-year').events.change();assert.ok(!flatten(rankBox).some(e=>e.textContent.includes('較上年')));
 gd('historical-rank-mode').value='ascending';gd('historical-rank-mode').events.change();assert.ok(+rankDot('HKG',2019).attributes.cy<+rankDot('JPN',2019).attributes.cy);
 rankBox.open=false;rankBox.events.toggle();assert.equal(gd('historical-rank-mode'),undefined);
 showCrossTrend(drillHost,groupedSpec,[gref,jp,eu],[],cs.codes[0]);rankBox=gd('historical-rank');rankBox.open=true;rankBox.events.toggle();assert.ok(gd('historical-rank-status').textContent.includes('排除官方聚合：歐盟'));assert.equal(rankDot('EUU',2019),undefined);assert.equal(crossReads.length,8);
 // Stage 118: same-economy paired years, bounded Pearson and local-only interactions.
 const {pairedRelationship,pearson,mountIndicatorRelationship}=await import('../review/indicator-relationship.js');
 const pairY={...gref,indicator:cs.codes[1],rows:[mk(2019,20),mk(2020,0),mk(2021,-4),mk(2022,20),mk(2023,200),{...mk(2024,2),returned:false},mk(2025,20)]};
 const pairBefore=JSON.stringify([gref,pairY]),pm=pairedRelationship(cs,[gref,pairY],[],'HKG',cs.codes[0],cs.codes[1]);
 assert.deepEqual(pm.points.map(p=>[p.year,p.x,p.y]),[[2019,10,20],[2020,0,0],[2021,-2,-4],[2023,100,200],[2025,10,20]]);assert.ok(Math.abs(pm.r-1)<1e-12);assert.equal(JSON.stringify([gref,pairY]),pairBefore);
 assert.ok(Math.abs(pearson([{x:-1,y:1},{x:0,y:0},{x:1,y:-1}]).r+1)<1e-12);
 assert.equal(pearson([{x:1,y:2},{x:2,y:3}]).r,null);assert.equal(pearson([{x:1,y:2},{x:1,y:3},{x:1,y:4}]).r,null);
 assert.ok(Math.abs(pearson([{x:-Number.MAX_VALUE,y:-Number.MIN_VALUE},{x:0,y:0},{x:Number.MAX_VALUE,y:Number.MIN_VALUE}]).r-1)<1e-12);
 assert.equal(pairedRelationship(cs,[gref,pairY],['HKG|'+cs.codes[1]],'HKG',cs.codes[0],cs.codes[1]).points.length,0);
 assert.equal(pairedRelationship(cs,[gref],[],'HKG',cs.codes[0],cs.codes[1]).r,null);
 for(const codes of [[cs.codes[0],cs.codes[0]],[cs.codes[0],'BAD']])assert.throws(()=>pairedRelationship(cs,[gref,pairY],[],'HKG',...codes));
 assert.throws(()=>pairedRelationship(cs,[gref,gref,pairY],[],'HKG',cs.codes[0],cs.codes[1]));assert.throws(()=>pairedRelationship(cs,[gref,{...pairY,last:2024}],[],'HKG',cs.codes[0],cs.codes[1]));
 const ph=new El('div',doc),pd=id=>flatten(ph).find(e=>e.id===id);const stopPair=mountIndicatorRelationship(ph,{spec:cs,results:[gref,pairY],failed:[]});
 assert.equal(pd('relationship-x'),undefined);pd('indicator-relationship').open=true;pd('indicator-relationship').events.toggle();assert.ok(pd('relationship-stat').textContent.includes('Pearson r = 1'));assert.equal(flatten(ph).filter(e=>e.attributes['data-paired-year']).length,5);
 pd('relationship-year').value='2022';pd('relationship-year').events.change();assert.ok(flatten(ph).some(e=>e.textContent.includes('不納入配對')));assert.ok(flatten(ph).some(e=>e.textContent.includes('預測')));
 pd('relationship-y').value=cs.codes[0];pd('relationship-y').events.change();assert.ok(pd('relationship-stat').textContent.includes('兩個不同指標'));assert.equal(flatten(ph).filter(e=>e.attributes['data-paired-year']).length,0);
 pd('relationship-y').value=cs.codes[1];pd('relationship-y').events.change();assert.equal(flatten(ph).filter(e=>e.attributes['data-paired-year']).length,5);
 pd('relationship-economy').value='USA';pd('relationship-economy').events.change();assert.ok(pd('relationship-stat').textContent.includes('讀取未完成'));stopPair();assert.equal(pd('relationship-x'),undefined);
 const rel=id=>flatten(crossHost).find(e=>e.id===id);
 assert.ok(rel('indicator-relationship'));assert.equal(rel('relationship-x'),undefined);rel('indicator-relationship').open=true;rel('indicator-relationship').events.toggle();rel('relationship-economy').value='USA';rel('relationship-economy').events.change();assert.ok(rel('relationship-stat').textContent.includes('讀取未完成'));assert.equal(crossReads.length,8);
 const retainedCross=flatten(cr()[0].children[1]).find(e=>e.textContent.includes('擷取（UTC）')).textContent;
 crossFail=false;await cb('retry').events.click();assert.equal(rel('relationship-x'),undefined);assert.equal(crossReads.length,9);assert.equal(cb('year').value,'2025');assert.equal(cb('retry').hidden,true);assert.equal(flatten(cr()[0].children[1]).find(e=>e.textContent.includes('擷取（UTC）')).textContent,retainedCross);
 trendButton(cs.codes[0]).events.click();assert.equal(drill('').hidden,false);assert.ok(flatten(drill('')).some(e=>e.tag==='svg'));assert.equal(crossReads.length,9);
 chooseCross('year','2023');assert.equal(crossReads.length,9);assert.ok(flatten(crossHost).some(e=>e.attributes['data-cross-zero']==='true'));
 rel('indicator-relationship').open=true;rel('indicator-relationship').events.toggle();assert.ok(rel('relationship-stat'));chooseCross('economy-2','JPN');assert.equal(rel('indicator-relationship'),undefined);assert.equal(cr().length,0);assert.equal(drill(''),undefined);assert.equal(cb('reuse').hidden,false);await cb('reuse').events.click();assert.equal(crossReads.length,13);assert.ok(crossReads.slice(-4).every(x=>x.economy==='JPN'));assert.equal(cb('year').value,'2023');
 await cb('reuse').events.click();assert.equal(crossReads.length,13);await cb('run').events.click();assert.equal(crossReads.length,25);
 let releaseCross;crossHold=new Promise(r=>releaseCross=r);const waitingCross=cb('run').events.click();assert.equal(crossReads.length,37);await cb('run').events.click();assert.equal(crossReads.length,37);
 get('query-from').value='2020';get('query-from').events.input();releaseCross();await waitingCross;crossHold=null;assert.equal(cr().length,0);assert.equal(cb('retry').hidden,true);assert.equal(cb('reuse').hidden,true);assert.equal(cb('clear').disabled,true);
 // Explorer selections, comparison sources and recovery of the optional UIS supplement.
 {
  const {mountExplorer}=await import('../review/map-explorer.js');
  const {uisSource}=await import('../review/simple-query.js');
  class ExplorerEl extends El{
   get lastChild(){return this.children.at(-1)}
   style={};
   removeAttribute(k){delete this.attributes[k]}
   contains(node){return flatten(this).includes(node)}
   getBoundingClientRect(){return {width:320,height:160}}
   querySelector(cls){return flatten(this).find(e=>e.className===cls.slice(1))}
  }
  const ids=new Map(),location={href:'https://example.invalid/wdi-review.html?economy=HKG&view=1#map'};
  const view={location,history:{state:{v:1},replaceState(state,_,url){assert.equal(state,this.state);location.href=url.href}}};
  const make=tag=>new ExplorerEl(tag,d),d={defaultView:view,createElement:make,createElementNS:(_,tag)=>make(tag),
   createTextNode:text=>Object.assign(make('text'),{textContent:text}),register:e=>ids.set(e.id,e),
   getElementById(id){if(!ids.has(id))ids.set(id,make('div'));return ids.get(id)}};
  const el=id=>d.getElementById(id),child=(root,id)=>flatten(el(root)).find(e=>e.id===id);
  const field=id=>child('explorer-controls','explorer-'+id),select=(e,value)=>{e.value=value;e.events.change()};
  const rd='GB.XPD.RSDV.GD.ZS',sourceVersion='20261207-ffe9f8e4',supplement={sourceVersion,status:'provisional',release:'2026-11-24'};
  let calls=0,attempt=0;
  async function query(input){
   calls++;const s=querySpec(input,now()),uis=s.economy==='CAN'&&s.indicator===rd;
   if(uis&&++attempt===2)throw Error('offline');
   const rows=[mk(2024,1.25),uis&&attempt>=3?{...mk(2025,1.5),supplement}:mk(2025,null),mk(2026,null)];
   return {...s,rows:rows.filter(p=>p.year<=s.last),supplementUnavailable:uis&&attempt===1};
  }
  mountExplorer(d,{initialEconomy:'HKG',now,query});await Promise.resolve();
  field('add').events.click();select(child('explorer-map','map-economy'),'CAN');field('add').events.click();
  assert.equal(location.href,'https://example.invalid/wdi-review.html?economy=CAN&view=1#map');
  const search=field('indicator-search'),indicator=field('indicator');
  search.value='研發';search.events.input();
  assert.equal(calls,0);assert.equal(indicator.value,'NY.GDP.MKTP.KD.ZG');
  assert.match(indicator.children.find(e=>e.value===indicator.value).textContent,/目前.*實質 GDP/);
  select(indicator,rd);assert.equal(indicator.children.length,1);
  await new Promise(resolve=>setTimeout(resolve,220));
  const retry=field('retry'),latest=()=>el('explorer-metrics').children[0].children[1].title;
  assert.match(el('explorer-status').textContent,/UNESCO UIS 補充未能載入，暫列 WDI 原值/);
  assert.equal(retry.hidden,false);assert.equal(latest(),'1.25');
  retry.events.click();assert.equal(latest(),'1.25');await new Promise(setImmediate);
  assert.equal(retry.hidden,false);assert.equal(latest(),'1.25');
  retry.events.click();await new Promise(setImmediate);
  assert.equal(attempt,3);assert.equal(retry.hidden,true);assert.equal(latest(),'1.5');
  assert.doesNotMatch(el('explorer-status').textContent,/未能載入/);
  assert.ok(flatten(el('explorer-trend')).some(e=>e.attributes['data-source']==='uis'));
  await el('explorer-compare').events.click();
  assert.equal(child('query-chart','trend-year').value,'2024');
  const links=flatten(el('query-chart').querySelector('.trend-sources')).filter(e=>e.tag==='a');
  assert.equal(links.length,2);assert.match(links[0].href,/worldbank.org.*CAN/);
  assert.equal(links[1].href,uisSource(sourceVersion));assert.equal(links[1].rel,'noopener noreferrer');
  select(field('period'),'5');await field('raw').events.click();
  assert.equal(child('query-chart','trend-year').value,'2025');
 }
 const {reachableModuleGraph}=require('../scripts/site-manifest');
 const coldGraph=require('../scripts/site-manifest').moduleGraph('wdi-review.js');assert.equal(coldGraph.length,2);assert.ok(!coldGraph.includes('review/query-result.js'));assert.ok(reachableModuleGraph('wdi-review.js').includes('review/query-result.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/query-result.js'));
 assert.ok(reachableModuleGraph('wdi-review.js').includes('review/simple-query.js'));assert.ok(reachableModuleGraph('wdi-review.js').includes('review/query-chart.js'));assert.ok(reachableModuleGraph('wdi-review.js').includes('review/trend-model.js'));assert.ok(reachableModuleGraph('wdi-review.js').includes('review/indicator-model.js'));assert.ok(reachableModuleGraph('wdi-review.js').includes('review/indicator-comparison.js'));for(const f of ['economy-map.js','economy-map-model.js','economy-map-data.js'])assert.ok(reachableModuleGraph('wdi-review.js').includes('review/'+f));assert.ok(!require('../scripts/site-manifest').moduleGraph('wdi-review.js').includes('review/trend-model.js'));assert.ok(!require('../scripts/site-manifest').moduleGraph('wdi-review.js').includes('review/query-chart.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/query-chart.js'));assert.ok(!require('../scripts/site-manifest').moduleGraph('wdi-review.js').includes('review/legacy-review.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/simple-query.js'));
 const comparisonModule='review/comparison-ui.js',comparisonFiles=['review/query-chart.js','review/indicator-comparison.js',comparisonModule];
 const chartPresentation='review/chart-presentation.js';
 assert.ok(reachableModuleGraph('wdi-review.js').includes(chartPresentation)&&!coldGraph.includes(chartPresentation));
 assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes(chartPresentation));
 assert.ok(fs.statSync(chartPresentation).size<=1500,'Stage 128 bounded shared chart presentation');
 assert.ok(!coldGraph.includes('review/historical-rank.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/historical-rank.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/historical-rank.js'));assert.ok(fs.statSync('review/historical-rank.js').size<=6200);assert.ok(!coldGraph.includes('review/indicator-relationship.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/indicator-relationship.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/indicator-relationship.js'));assert.ok(fs.statSync('review/indicator-relationship.js').size<=8000);assert.ok(!coldGraph.includes('review/regional-groups.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/regional-groups.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/regional-groups.js'));assert.ok(fs.statSync('review/regional-groups.js').size<=7200);assert.ok(!coldGraph.includes('review/economic-gap.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/economic-gap.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/economic-gap.js'));assert.ok(fs.statSync('review/economic-gap.js').size<=7200);assert.ok(!coldGraph.includes('review/cross-trend.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/cross-trend.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/cross-trend.js'));assert.ok(fs.statSync('review/cross-trend.js').size<=7000);assert.ok(!coldGraph.includes('review/cross-snapshot.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/cross-snapshot.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/cross-snapshot.js'));assert.ok(fs.statSync('review/cross-snapshot.js').size<=12000);assert.ok(!coldGraph.includes('review/economy-snapshot.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/economy-snapshot.js'));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes('review/economy-snapshot.js'));assert.ok(fs.statSync('review/economy-snapshot.js').size<=11000);for(const [path,limit] of [['review/query-link.js',2500],['review/query-preset.js',4000],['review/query-history.js',1200]]){assert.ok(!coldGraph.includes(path));assert.ok(!reachableModuleGraph('wdi-review.js').includes(path));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes(path));assert.ok(fs.statSync(path).size<=limit)}assert.ok(!coldGraph.includes('review/query-favorites.js'));assert.ok(!reachableModuleGraph('wdi-review.js').includes('review/query-favorites.js'));assert.ok(fs.statSync('review/query-favorites.js').size<=9000);assert.ok(!coldGraph.includes(comparisonModule));assert.ok(!require('../scripts/site-manifest').moduleGraph('review/query-result.js').includes(comparisonModule));
 assert.ok(reachableModuleGraph('wdi-review.js').includes(comparisonModule));assert.ok(!reachableModuleGraph('app/core/bootstrap.js').includes(comparisonModule));
 assert.ok(comparisonFiles.reduce((sum,p)=>sum+fs.statSync(p).size,0)<=35500,'Bounded deferred comparison payload including linked year inspection');
 const periodModule='review/period-change-chart.js';
 assert.ok(reachableModuleGraph('wdi-review.js').includes(periodModule)&&!coldGraph.includes(periodModule));
 assert.ok(fs.statSync(periodModule).size<=3500,'Stage 127 bounded deferred chart payload');
 const html=fs.readFileSync('wdi-review.html','utf8');const prefix=html.match(/src="\.\/(runtime\/review-[a-f0-9]{24}\/)wdi-review\.js"/)[1];assert.ok(html.includes('href="./'+prefix+'wdi-review.css"'));assert.deepEqual(fs.readFileSync(prefix+'wdi-review.css'),fs.readFileSync('wdi-review.css'));assert.ok(!html.includes('id="simple-query"'));assert.ok(html.includes('id="explorer-profile-link"'));assert.ok(html.includes('id="query-chart" hidden'));assert.ok(html.includes('id="legacy-review" hidden'));assert.ok(!html.split('id="legacy-review"')[0].includes(' download'));assert.ok(html.includes("connect-src 'self' https://api.worldbank.org;"));assert.doesNotMatch(fs.readFileSync('index.html','utf8'),/wdi-review\.html\?query=1/);
 console.log('Simple WDI query passed: bounded source, exact rows, zero/null/missing, malformed responses, source links, no auto-fetch, last-success UI, lazy chart, gap/forecast/zero geometry, stale chunk rejection, isolated graph, bounded optional comparisons, annual growth/percentage points, shared-base index, stale comparison isolation, raw trend summary, exact coverage partition, bounded indicator themes, common non-F years, independent-axis/index comparison, offline geography, bounded map sample, filtering and data-state isolation, zero-based same-year snapshot bars, forecast and failed rows, exact values and stale snapshot removal, safe failure classification, bounded failure-only retry, preserved values and timestamps, comparison-only recovery, common-year completion and duplicate request rejection.');
})().catch(e=>{console.error(e);process.exitCode=1});

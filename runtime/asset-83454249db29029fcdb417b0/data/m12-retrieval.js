import { researchRepository } from "./repository.js";
import { COMPARISON_DATA_MODES, COMPARISON_MEMBERSHIP_SETS, comparisonBuildSeries } from "./comparison-engine.js";
import { evidenceClaimDetails, evidenceHttps } from "./evidence-contracts.js";
import { publicationIndex } from "./repositories/publication-index.js";

/* M12: deterministic, scope-constrained retrieval. Only the validated publication
 * projection can supply formal evidence; the directory and teaching corpus cannot. */
const M12_RETRIEVAL_VERSION='1.0.0';
const M12_LIMIT=16;
const M12_ECONOMY_ALIASES={
 HKG:['中國香港','中国香港','中国香港特别行政区','香港特别行政区','Hong Kong SAR, China'],
 CHN:['中国','中国内地','中华人民共和国','Mainland China'],
 IDN:['印度尼西亚'],USA:['美国','United States of America'],DEU:['德国'],SGP:['新加坡'],
 EUU:['欧盟','欧盟27国','歐盟27國','EU27','European Union (27)'],JPN:['日本国'],
 SAU:['沙特','沙地','沙烏地','沙特阿拉伯'],BRA:['巴西'],ZAF:['南非'],IND:['印度'],MEX:['墨西哥']
};
const M12_LOCAL_NAMES={USA:['紐約','纽约','加州','加利福尼亞','California','New York','Texas','德州','華盛頓州','Washington state'],CHN:['北京','上海','深圳','廣東','广东','Beijing','Shanghai','Shenzhen','Guangdong'],JPN:['東京','东京','大阪','Tokyo','Osaka'],IND:['孟買','孟买','德里','Mumbai','Delhi'],BRA:['聖保羅','圣保罗','São Paulo','Sao Paulo'],MEX:['墨西哥城','Mexico City'],DEU:['柏林','巴伐利亞','巴伐利亚','柏林州','Berlin','Bavaria'],IDN:['雅加達','雅加达','Jakarta'],SAU:['利雅得','Riyadh'],ZAF:['約翰內斯堡','约翰内斯堡','開普敦','开普敦','Johannesburg','Cape Town']};
const M12_INDICATOR_ALIASES={
 gdp_nominal_hkd_q:['按當時市價計算的季度名義 GDP','季度本地生產總值（按當時市價計算）','季度名义 GDP','quarterly nominal GDP','quarterly GDP at current prices'],
 gdp_nominal:['名義GDP','名义GDP','GDP總量','GDP总量','nominal GDP','GDP (current US$)'],
 gdp_pc_nominal_hkd:['人均名義 GDP','人均名义 GDP','人均 GDP（港元）','nominal GDP per capita (HKD)'],
 gdp_pc_real_hkd:['人均實質 GDP','人均實質本地生產總值','人均实际 GDP','real GDP per capita','per capita real GDP'],
 gdp_pc_growth:['per capita real GDP growth','人均實質 GDP 增長','人均实际 GDP 增长率','人均实际 GDP 同比增长率','real GDP per capita growth','real GDP growth per capita'],
 gdp_growth_q:['季度實質 GDP 按年變動率','季度實質 GDP 增長率','季度实际 GDP 同比增长率','quarterly real GDP growth','quarterly real GDP YoY'],
 gdp_real_hkd_q:['季度實質 GDP（港元）','季度實質 GDP（以 2024 年環比物量計算）','季度实际 GDP','quarterly real GDP','quarterly chained dollar GDP'],
 gdp_real_hkd:['實質 GDP','香港實質本地生產總值','環比物量','实际 GDP','real GDP','chained dollar GDP'],
 gdp_sa_qoq:['經季節性調整嘅實質 GDP 按季變動率','經季節性調整的實質本地生產總值按季變動率','經季節調整的實質 GDP 按季變動率','實質 GDP 按季變動率','實質 GDP 按季增長率','GDP 按季變動率','GDP 按季增長率','實質 GDP 按季','實質 GDP 季增率','seasonally adjusted real GDP QoQ','real GDP QoQ','GDP QoQ'],
 gdp_growth:['實質 GDP 按年變動率','real GDP YoY','real GDP year-on-year growth','實質 GDP 增長','實質 GDP 增長率','實質 GDP 按年增長率','GDP增長率','GDP增长率','GDP增長','GDP增长','經濟增長率','经济增长率','real GDP growth','GDP growth','實質增長率','实际GDP增长率'],
 gdp_pc_ppp:['人均 GDP PPP','PPP人均GDP','人均GDP（購買力平價）','GDP per capita PPP','PPP GDP per capita'],
 gdp_deflator:['本地生產總值的內含平減物價指數','GDP 內含平減物價指數','GDP 平減物價指數','GDP 平减指数','GDP deflator','implicit price deflator of GDP','GDP implicit price deflator'],
 gdp_deflator_yoy:['本地生產總值內含平減物價指數按年變動率','本地生產總值的內含平減物價指數按年變動率','GDP 平減指數按年變化率','GDP 平減指數增長率','GDP 平减指数同比增长率','GDP deflator growth','GDP deflator inflation','GDP deflator YoY','GDP deflator year-on-year change'],
 cpi_inflation:['通脹率','通膨率','通胀率','通脹','通膨','通胀','inflation rate','CPI inflation','inflation','消費物價通脹'],
 unemployment:['失業率','失业率','unemployment rate','unemployment'],
 services_share:['服務業佔GDP比重','服务业占GDP比重','服務業比重','服务业比重','services share','services value added','services % of GDP'],
 gini:['基尼係數','基尼系数','基尼','Gini coefficient','Gini index','Gini']
};
const M12_CONCEPT_ALIASES={
 gross_vs_value_added:['出口總額','出口总额','本地增加值','增加值','本地賺到的收入','gross exports','value added'],
 gdp_imports:['扣減進口','減去進口','减去进口','支出法','imports are subtracted'],
 gini_scale:['基尼','Gini','收入不平等'],
 jurisdiction_granularity:['重複加總','重复加总','制度管轄區','聯邦州','联邦州','統計口徑'],
 nominal_vs_ppp:['購買力平價','购买力平价','聯繫匯率','联系汇率','PPP'],
 tradable_vs_nontradable:['聯繫匯率','联系汇率','茶餐廳','茶餐厅','可貿易品','不可貿易品']
};
const M12_STORY_ALIASES={smartphone_gvc:['手機','手机','出口總額','本地增加值','smartphone'],aging_care_systems:['長照','长照','高齡化','老化','long-term care'],daily_lunch_plate:['茶餐廳','茶餐厅','聯繫匯率','联系汇率','生活成本']};
const M12_ROLES={supports:'支持',qualifies:'限定／補充',contradicts:'反對／矛盾',context:'背景（非支持引證）'};
const m12Norm=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const m12EscapeRe=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function m12Spans(raw,alias,shortCode=false){
 const a=m12Norm(alias),q=m12Norm(raw);
 if(!a||(/^[\p{Script=Han}]$/u.test(a)&&q!==a))return [];
 // Short ISO aliases are case-sensitive in sentences; avoid "in", "us", "id".
 if(shortCode&&/^[a-z]{2}$/.test(a)&&q!==a&&!new RegExp('(?:^|[^A-Za-z0-9])'+a.toUpperCase()+'(?:$|[^A-Za-z0-9])').test(String(raw).normalize('NFKC')))return [];
 const pattern=a.split(' ').map(m12EscapeRe).join('\\s*');
 const left=/^[a-z0-9]/.test(a)?'(?<![a-z0-9_])':'',right=/[a-z0-9]$/.test(a)?'(?![a-z0-9_])':'';
 return [...q.matchAll(new RegExp(left+pattern+right,'gu'))].map(m=>({start:m.index,end:m.index+m[0].length,alias}));
}
function m12Resolve(raw,groups,shortCode=false){
 const spans=groups.flatMap(g=>[...new Set(g.aliases.filter(Boolean))].flatMap(a=>m12Spans(raw,a,shortCode).map(s=>({...s,id:g.id,local:g.local||false}))));
 const accepted=[];
 for(const s of spans.sort((a,b)=>(b.end-b.start)-(a.end-a.start)||a.start-b.start||String(a.id).localeCompare(String(b.id)))){
   if(!accepted.some(x=>x.start<s.end&&s.start<x.end))accepted.push(s);
 }
 return accepted.sort((a,b)=>a.start-b.start);
}
const m12Unique=xs=>[...new Set(xs)];
const m12Contains=(text,aliases)=>aliases.some(x=>m12Spans(text,x).length);
function m12Intent(raw){
 const q=m12Norm(raw),problems=[];
 const econMatches=m12Resolve(raw,researchRepository.catalog.listEconomies().flatMap(e=>[
  {id:e.id,aliases:[e.id,e.name,e.enName,...e.aliases.filter(a=>!m12Contains(a,M12_LOCAL_NAMES[e.id]||[])),...(M12_ECONOMY_ALIASES[e.id]||[])]},
  {id:e.id,aliases:M12_LOCAL_NAMES[e.id]||[],local:true}
 ]),true);
 const economyIds=m12Unique(econMatches.map(x=>x.id));
 const localNames=m12Unique(econMatches.filter(x=>x.local).map(x=>x.alias));
 const indicators=researchRepository.catalog.indicatorMap();
 const indMatches=m12Resolve(raw,Object.values(indicators).map(i=>({id:i.id,aliases:[i.id,i.name,i.shortName,i.seriesCode,...(M12_INDICATOR_ALIASES[i.id]||[])]})));
 const quarterTokens=[...q.matchAll(/(?<![a-z])q\s*([1-4])(?!\d)|第\s*([一二三四1-4])\s*季/g)];
 // An explicit Hong Kong quarter disambiguates GDP amounts and real growth.
 if(quarterTokens.length&&economyIds.length===1&&economyIds[0]==='HKG'&&!/年度|annual|美元|usd/.test(q)){
  for(const hit of indMatches){
   if(hit.id==='gdp_growth'&&/按年|同比|year.on.year|yoy/i.test(hit.alias))hit.id='gdp_growth_q';
   if(hit.id==='gdp_real_hkd'&&!['gdp_real_hkd',indicators.gdp_real_hkd.seriesCode].includes(hit.alias))hit.id='gdp_real_hkd_q';
   if((hit.id==='gdp_nominal_hkd'&&hit.alias===indicators.gdp_nominal_hkd.shortName)||(hit.id==='gdp_nominal'&&/^(名義\s*GDP|名义\s*GDP|nominal GDP)$/i.test(hit.alias)))hit.id='gdp_nominal_hkd_q';
  }
 }
 const indicatorIds=m12Unique(indMatches.map(x=>x.id));
 const angleIds=researchRepository.catalog.listResearchAngles().filter(a=>m12Contains(raw,[a.id,a.name,...a.keywords])||a.indicatorIds.some(i=>indicatorIds.includes(i))).map(a=>a.id);
 const years=m12Unique([...q.matchAll(/(?<!\d)(?:18|19|20|21)\d{2}(?!\d)/g)].map(m=>Number(m[0])));
 for(const m of q.matchAll(/((?:18|19|20|21)\d{2})\s*年?\s*(?:至|到|[-–—~～]|to)\s*((?:18|19|20|21)\d{2})/g)){
  const from=+m[1],to=+m[2];
  if(to<from||to-from>19)problems.push('年份範圍須按先後排列，且一次最多 20 年。');
  else for(let y=from;y<=to;y++)years.push(y);
 }
 const requestedYears=m12Unique(years).sort((a,b)=>a-b);
 if(requestedYears.length>20)problems.push('一次最多檢索 20 個指定年份。');
 if(/今年|去年|上年|前年|明年|本年|this year|last year|next year/i.test(q))problems.push('請以四位數明確指定年份，避免相對日期歧義。');
 const quarterly=indicatorIds.length>0&&indicatorIds.every(id=>indicators[id].frequency==='季度');
 let quarter=null;
 if(/(?:19|20)\d{2}\s*[-/]\s*\d{1,2}(?!\d)|(?:19|20)\d{2}\s*年\s*\d{1,2}\s*月|月度/.test(q))
  problems.push('不能用年度或季度資料回答月度問題。');
 if(/第\s*[一二三四\d]+\s*季|(?<![a-z])q\s*\d/.test(q)){
  if(!quarterly)problems.push('請選擇季度指標，例如經季節性調整的實質 GDP 按季變動率。');
  else if(quarterTokens.length!==1||requestedYears.length!==1)problems.push('請指定一個年份和季度，例如 2026Q3。');
  else {
   const token=quarterTokens[0][1]||quarterTokens[0][2];
   quarter=Number(token)||'一二三四'.indexOf(token)+1;
  }
 }
 if(!quarterly&&/quarter|季度/.test(q))problems.push('請選擇季度指標，不能用年度資料代替。');
 const unboundIndicator=indMatches.slice().sort((a,b)=>b.start-a.start).reduce((r,x)=>r.slice(0,x.start)+' '.repeat(x.end-x.start)+r.slice(x.end),q);
 if(m12Contains(unboundIndicator,['GDP','人均GDP','人均 GDP','cpi','PPP'])&&!/支出法|進口|进口|購買力|购买力|分別|區別|区别|定義|定义|definition|what is/i.test(q))
  problems.push('請指定指標口徑，例如名義 GDP、實質 GDP 增長率、人均 GDP（PPP），或消費物價通脹率／清廉感知指數。');
 const conceptual=/為何|为何|點解|如何|怎樣|怎样|解釋|解释|何謂|何谓|原因|定義|定义|機制|机制|差異|差异|分別|區別|区别|why|how|explain|definition|what is/i.test(q);
 const numeric=indicatorIds.length>0&&(!conceptual||requestedYears.length>0||/數值|数值|多少|幾多|最新|各自|比較|比较|compare|latest|null|缺失/.test(q));
 const individualLatest=/各自最新|分別最新|分别最新|respective latest|each latest/.test(q);
 const current=/現時|目前|最新|當前|当前|現在|现在|current|latest|today/.test(q);
 // Leftover words can identify an exact claim phrase; generic instructions aren't evidence.
 const removed=[...econMatches,...indMatches].sort((a,b)=>b.start-a.start);
 let residue=q;
 for(const r of removed)residue=residue.slice(0,r.start)+' '.repeat(r.end-r.start)+residue.slice(r.end);
 residue=residue.replace(/(?:18|19|20|21)\d{2}\s*年?/g,' ').replace(/比較|比较|請問|请问|請|请|為何|为何|如何|怎樣|怎样|何謂|何谓|多少|資料|数据|數據|研究|最新|各自|現時|目前|什麼|什么|的|與|和|及|是|\b(?:compare|what|why|how|is|the|of|in|and|latest|data|for|please)\b/gi,' ');
 const terms=m12Unique(residue.split(/[\s\p{P}\p{S}]+/u).filter(x=>x.length>=2&&!/^(null|missing|估計|估计|預測|预测|正式|reported|forecast|estimate|illustrative|示範|示范|教學)$/.test(x)));
 if(indicatorIds.some(id=>['gdp_nominal_hkd_q','gdp_real_hkd_q','gdp_growth_q'].includes(id))&&/經季節性調整|经季节性调整|季調|季调/i.test(q.replace(/未經季節性調整|未經季調/g,'')))problems.push('此季度 GDP 指標只有未經季節性調整的數據。');
 if(numeric&&/青年|青少年|女性|男性|女工|男工|農村|农村|都市|城市|核心\s*cpi|核心通脹|核心通胀|經季節調整|季節調整|季节调整|\b(?:youth|female|male|rural|urban|core inflation|seasonally adjusted)\b/.test(unboundIndicator))problems.push('問題指定了額外人群、地區或調整口徑；目前命中的總體指標不足以回答，請選擇完整指標名稱／系列代碼。');
 if(numeric&&!economyIds.length)problems.push('請明確指定經濟體；不會以預設比較組合替代。');
 if(numeric&&/省份|州份|聯邦州|联邦州|行政區|行政区|地區級|地区级|\b(?:province|state-level|city-level|subnational)\b/.test(residue)&&!localNames.length)problems.push('問題涉及地方統計範圍，請指定管轄區；不可代入全國數據。');
 if(numeric&&economyIds.length<2&&/比較|比较|\b(?:compare|versus|vs)\b/.test(q)&&indicatorIds.length<2&&requestedYears.length<2)problems.push('比較問題需明確指定至少兩個已識別經濟體、指標或年份；請核對研究對象。');
 if(numeric&&economyIds.length>1&&!requestedYears.length&&!individualLatest)problems.push('跨經濟體數值檢索請指定共同年份，或明寫「各自最新」（不同年份不可直接比較）。');
 if(economyIds.length*indicatorIds.length*Math.max(1,requestedYears.length)>120)problems.push('查詢範圍過大：一次最多 120 個經濟體 × 指標 × 年份組合。');
 return {economyIds,indicatorIds,angleIds,years:requestedYears,quarter,localNames,terms,numeric,conceptual,individualLatest,current,problems};
}
function m12Citations(record,kind,p){
 if(!p.valid||!record||record.publicationStatus!=='published'||!Array.isArray(record.citationIds)||!record.citationIds.length)return null;
 const id=kind==='observation'?record.observationId:record.id;
 const index=publicationIndex(p);
 const refs=record.citationIds.map(cid=>{
  const c=index.citation(cid);
  if(!c||c.target.kind!==kind||c.target.id!==id||!Object.hasOwn(M12_ROLES,c.role)||!c.locator?.reference)return null;
  const s=index.source(c.sourceRef);
  if(s?.rights?.status!=='permitted')return null;
  if(!s||!evidenceHttps(s.url)||!evidenceHttps(c.locator.url||s.url))return null;
  return {citation:c,source:s,url:c.locator.url||s.url,exactLink:!!c.locator.url};
 });
 if(refs.some(x=>!x))return null;
 if(kind==='observation'&&!refs.some(({citation:c,source:s})=>c.id===record.primaryCitationId&&c.role==='supports'&&s.id===record.sourceRef&&c.locator.seriesCode===record.seriesCode&&c.locator.economyId===record.economyId&&c.locator.periodStart===record.periodStart&&c.locator.periodEnd===record.periodEnd))return null;
 if(kind==='claim'&&record.claimType!=='hypothesis'&&!refs.some(x=>x.citation.role==='supports'))return null;
 return refs;
}
function m12PeriodMatches(c,years){
 return !years.length||(c.periodStart&&c.periodEnd&&years.some(y=>c.periodStart<=y+'-12-31'&&c.periodEnd>=y+'-01-01'));
}
function m12ClaimFrame(c,p){
 const refs=m12Citations(c,'claim',p);if(!refs)return null;
 return {id:c.id,kind:'claim',claimType:c.claimType,text:c.text,economyIds:c.economyIds,scope:c.scope,
  period:c.periodStart?c.periodStart+' 至 '+c.periodEnd:'未指定日期：'+c.periodNote,periodStart:c.periodStart,periodEnd:c.periodEnd,details:[...evidenceClaimDetails(c),'覆核：'+c.review.reviewer+' / '+c.review.reviewedAt+'；發布 '+c.publishedAt],
  limitations:c.limitations,citations:refs};
}
function m12ObservationFrame(o,p){
 const refs=m12Citations(o,'observation',p);if(!refs)return null;
 const ind=researchRepository.catalog.indicatorMap()[o.indicatorId],name=researchRepository.catalog.getEconomy(o.economyId)?.name||o.economyId;
 return {id:o.observationId,kind:'observation',claimType:'documented_fact',economyIds:[o.economyId],scope:o.geographyScope+'；'+o.scopeKey,
  text:name+' · '+ind.name+'：'+(o.value===null?'缺失（null）':String(o.value)+' '+o.unit),
  period:(o.frequency==='季度'?o.year+'Q'+Number(o.periodEnd.slice(5,7))/3+' · ':'')+o.periodStart+' 至 '+o.periodEnd+'（'+o.periodBasis+'）',details:['資料狀態：'+COMPARISON_DATA_MODES[o.status]+'；'+o.seriesCode+'；'+o.methodologyId,'原始值：'+(o.rawValue===null?'null':o.rawValue)+' '+o.rawUnit+'；價格基準：'+o.priceBasis],
  limitations:[...(o.qualityNotes||[]),o.missingReason||'',o.uncertainty?('不確定性：'+JSON.stringify(o.uncertainty)):''].filter(Boolean),citations:refs};
}
function m12ClaimScore(c,intent){
 if(intent.economyIds.length&&(!c.economyIds.length||!c.economyIds.every(id=>intent.economyIds.includes(id))))return 0;
 if(!m12PeriodMatches(c,intent.years))return 0;
 if(intent.localNames.length&&!m12Contains(c.text+' '+c.scope,intent.localNames))return 0;
 const matches=c.angleIds.filter(a=>intent.angleIds.includes(a)).length;
 const phrase=intent.terms.filter(t=>m12Contains(c.text+' '+c.scope,[t])).length;
 // Angles and phrases are relevance signals, never citations or causal inference.
 return matches*3+phrase*5;
}
function m12Candidates(intent,extra=[]){
 return {sources:m12Unique([...intent.indicatorIds.map(id=>researchRepository.catalog.indicatorMap()[id].sourceId),...extra]).map(id=>researchRepository.catalog.sourceDirectory()[id]).filter(Boolean),
  angles:researchRepository.catalog.listResearchAngles().filter(a=>intent.angleIds.includes(a.id)).map(a=>({id:a.id,name:a.name,direction:a.candidates}))};
}
function m12TeachingFacts(intent,raw,mode){
 const facts=[],extra=[];
 // A teaching narrative without an explicit period/scope cannot answer a dated/local question.
 if(!intent.years.length&&!intent.localNames.length){
  for(const c of researchRepository.teaching.read('CONCEPTS',mode)){
   if(!m12Contains(raw,[c.term,c.en,...(M12_CONCEPT_ALIASES[c.id]||[])]))continue;
   if(intent.economyIds.length)continue; // general methodology is not a country-specific answer
   facts.push({id:c.id,kind:'teaching',claimType:'illustrative_case',text:c.term+'：'+c.summary,economyIds:[],scope:'一般概念教學，並非特定經濟體證據',period:'未指定',details:[],limitations:[c.misconception],citations:[]});
   extra.push(...c.source.split('/').map(s=>s.trim()));
  }
  for(const st of researchRepository.teaching.read('STORIES',mode)){
   if(!m12Contains(raw,[st.title,st.shortTitle,...(M12_STORY_ALIASES[st.id]||[])]))continue;
   if(intent.economyIds.length)continue; // cross-country teaching story cannot serve as a scoped fact
   facts.push({id:st.id,kind:'teaching',claimType:'illustrative_case',text:st.shortTitle+'：'+st.summary,economyIds:[],scope:'跨地區教學故事，非正式觀測',period:'未指定',details:[],limitations:[st.limitations],citations:[]});
   extra.push(...st.steps.flatMap(s=>String(s.sourceCode||'').split('/').map(x=>x.trim())));
  }
 }
 return {facts,extra};
}
function runM12GroundedRetrieval(rawQuery,mode='reported'){
 const query=String(rawQuery??'').trim(),intent=m12Intent(query.slice(0,400)),illustrative=mode==='illustrative';
 const ret={query,mode,intent,status:'empty',facts:[],sources:[],candidates:{sources:[],angles:[]},gaps:[],caveats:[],totalMatches:0,
  matchedEconomies:researchRepository.catalog.listEconomies().filter(e=>intent.economyIds.includes(e.id)),matchedConcepts:[],matchedStories:[]};
 const note=x=>ret.caveats.push(x);
 if(!query){ret.status='idle';note('輸入經濟體、指標口徑及年份，或具體研究概念。');return ret;}
 if(query.length>400)intent.problems.push('問題最多 400 字；請縮短或分拆。');
 if(!Object.hasOwn(COMPARISON_DATA_MODES,mode))intent.problems.push('無效資料模式。');
 const mentions=[['illustrative',/教學示範|教学示范|示範數據|示范数据|illustrative/],['forecast',/預測|预测|\bforecast\b|projection/],['estimate',/機構估計|机构估计|\bestimate\b/],['reported',/已公布|已公佈|實績|实绩|\breported\b/]].filter(([,re])=>re.test(m12Norm(query))).map(([m])=>m);
 if(mentions.some(m=>m!==mode))intent.problems.push('問題所指資料狀態與目前模式不一致，請選擇相應資料模式或改寫問題；不會自動混合。');
 ret.candidates=m12Candidates(intent);
 if(intent.problems.length){ret.status='clarify';ret.caveats=intent.problems;return ret;}
 if(intent.conceptual)note('檢索只摘錄有關條目及其主張類型，不自動綜合因果結論；相關角度不等於證實問題中的假設。');
 if(intent.current)note('「最新」只指此資料庫內最新合資格期間；不是即時查證，亦不保證現行制度仍有效。');
 if(intent.localNames.length)note('已識別地方管轄區；不會以全國觀測替代地方數據。');
 if(intent.economyIds.includes('EUU')&&intent.economyIds.includes('DEU'))note('歐盟聚合與德國成員存在重疊，不可加總。');
 if(illustrative)note('教學示範／非正式：任何示例數字、敘事及候選目錄均不是已發布證據。');
 else note('只檢索所選模式的已發布證據；不引用教學草稿、基本資料候選目錄或待覆核 WDI。');
 const pub=illustrative?null:researchRepository.evidence.publication();
 if(!illustrative&&!pub.valid){ret.status='blocked';note('正式證據契約未通過驗證；整批停止檢索。');return ret;}
 let facts=[],extras=[];
 if(intent.numeric&&!intent.localNames.length){
  for(const eid of intent.economyIds)for(const iid of intent.indicatorIds){
   const name=researchRepository.catalog.getEconomy(eid)?.name||eid,ind=researchRepository.catalog.indicatorMap()[iid];
   let rows=illustrative?comparisonBuildSeries(researchRepository.observations.getEconomy(eid,mode),ind,researchRepository.catalog.teachingYears(),mode,researchRepository.catalog.sourceDirectory(),COMPARISON_MEMBERSHIP_SETS).all:
    (intent.years.length?intent.years.flatMap(year=>researchRepository.evidence.findObservations(mode,eid,iid,year)):researchRepository.evidence.findObservations(mode,eid,iid));
   if(!illustrative)rows=rows.filter(o=>m12Citations(o,'observation',pub));
   if(ind.frequency==='季度'){
    if(intent.quarter)rows=rows.filter(o=>Number(o.periodEnd?.slice(5,7))===intent.quarter*3);
    if(!intent.years.length&&rows.length){
     const latest=rows.map(o=>o.periodEnd).sort().at(-1);
     rows=rows.filter(o=>o.periodEnd===latest);
    }
   }
   const byYear=new Map();for(const row of rows){if(!byYear.has(row.year))byYear.set(row.year,[]);byYear.get(row.year).push(row);}
   const years=intent.years.length?intent.years:rows.length?[Math.max(...byYear.keys())]:[null];
   for(const year of years){
    const matched=(year===null?[]:byYear.get(year)||[]).slice().sort((a,b)=>String(b.periodEnd).localeCompare(String(a.periodEnd))||String(a.observationId||'').localeCompare(String(b.observationId||'')));
    if(!matched.length){ret.gaps.push(name+' · '+ind.name+' · '+(year??'未有合資格年份')+(intent.quarter?'Q'+intent.quarter:'')+'：未有符合範圍的'+(illustrative?'教學紀錄':'已發布觀測')+'，不補值或改用其他年份。');continue;}
    if(matched.length>1)note(name+' · '+ind.name+' '+year+' 有多筆紀錄；分別列示，不自動挑選版本或合併。');
    for(const o of matched){
     const f=illustrative?{id:'DEMO.'+eid+'.'+iid+'.'+year,kind:'teaching',claimType:'illustrative_case',economyIds:[eid],scope:'教學示範（非正式）',period:String(year),text:name+' · '+ind.name+'：'+(o.value===null?'缺失（null）':o.value+' '+ind.unit),details:[],limitations:['示範數值不具正式引證。',o.reason||''].filter(Boolean),citations:[]}:m12ObservationFrame(o,pub);
     if(f){facts.push(f);if(o.value===null)ret.gaps.push(name+' · '+ind.name+' '+year+'：'+(illustrative?'教學記錄缺失':'來源標記缺失')+'（null），不視為零。');}
    }
   }
  }
  if(intent.economyIds.length>1)note('以下逐筆列出觀測，不作排名或因果判斷；若期間、地理、方法或版本不同，請使用 M03 比較規則核對可比性。');
 } else if(intent.numeric&&intent.localNames.length)ret.gaps.push('地方範圍沒有可直接替代的全國年度觀測。');
 if(illustrative){const demo=m12TeachingFacts(intent,query,mode);facts.push(...demo.facts);extras=demo.extra;}
 else if(!intent.numeric||intent.conceptual){
  const claims=publicationIndex(pub).claims(mode,intent.economyIds.length?intent.economyIds:undefined).filter(c=>c.workspace==='formal')
   .map(c=>({c,score:m12ClaimScore(c,intent)})).filter(x=>x.score>0)
   .sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id));
  facts.push(...claims.map(x=>m12ClaimFrame(x.c,pub)).filter(Boolean));
  if(intent.conceptual&&claims.length){
   for(const y of intent.years)if(!facts.some(f=>f.kind==='claim'&&m12PeriodMatches(f,[y])))ret.gaps.push('未有涵蓋 '+y+' 年的相符主張。');
   for(const local of intent.localNames)if(!facts.some(f=>f.kind==='claim'&&m12Contains(f.text+' '+f.scope,[local])))ret.gaps.push('未有涵蓋 '+local+' 的相符地方主張。');
  }
  if(intent.conceptual&&!facts.some(f=>f.kind==='claim'))ret.gaps.push('未有直接符合問題主題、地理及日期的已發布 Claim；觀測本身不證明因果或制度解釋。');
 }
 if(intent.economyIds.length&&facts.length){
  const represented=new Set(facts.flatMap(f=>f.economyIds));
  const absent=intent.economyIds.filter(id=>!represented.has(id));
  if(absent.length)ret.gaps.push('尚缺問題中的對象：'+absent.join('、')+'；不把其他經濟體證據套用於此。');
 }
 ret.totalMatches=facts.length;ret.facts=facts.slice(0,M12_LIMIT);
 ret.sources=[...new Map(ret.facts.flatMap(f=>f.citations.map(c=>[c.source.id,c.source]))).values()];
 ret.candidates=m12Candidates(intent,extras);
 if(facts.length>M12_LIMIT)note('共 '+facts.length+' 筆符合，現列首 '+M12_LIMIT+' 筆；請分拆問題查閱其餘。參考來源索引僅對應已展示結果。');
 if(!facts.length){ret.status='empty';note('未找到直接符合的'+(illustrative?'教學條目':'已發布證據')+'；不生成無引證答案。');}
 else ret.status=ret.gaps.length||facts.length>M12_LIMIT?'partial':'matched';
 ret.caveats=m12Unique(ret.caveats);ret.gaps=m12Unique(ret.gaps);
 return ret;
}
function m12ReportClaims(ids,mode,theme,aligned){
 const p=researchRepository.evidence.publication();if(!p.valid)return [];
 const modules={macro_gvc:['D01','D06','D11'],institutions:['D04','D09','D10'],future_aging:['D07','D12']}[theme]||[];
 const years=aligned.mode==='manual'&&Number.isInteger(aligned.requestedYear)?[aligned.requestedYear]:m12Unique(aligned.rows.filter(r=>Number.isInteger(r.year)).map(r=>r.year));
 return researchRepository.evidence.listClaims(ids,mode).filter(c=>modules.includes(c.moduleId)&&m12PeriodMatches(c,years)&&m12Citations(c,'claim',p));
}

export { M12_RETRIEVAL_VERSION, M12_ROLES, m12Citations, m12ClaimFrame, m12ReportClaims, runM12GroundedRetrieval };

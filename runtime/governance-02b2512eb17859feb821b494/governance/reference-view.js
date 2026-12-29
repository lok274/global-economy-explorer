import {REFERENCE_PUBLICATION} from '../data/reference-publication.js';
// Small reference-only reader. Never imported by comparison, rankings, CSV, M12 or claims.
const LABEL='來源已刊載・觀測值狀態未標明（不等於實績）';
const NAMES=Object.freeze({IDN:'印尼',IND:'印度',JPN:'日本',SGP:'新加坡',ZAF:'南非'});
const SOURCE='WDI-2026-12-16-921e25bd81c51a40ec453299';
const GDP='NY.GDP.MKTP.CD';
const nationalAccounts='Country official statistics, National Statistical Organizations and/or Central Banks;\nNational Accounts data files, Organisation for Economic Co-operation and Development (OECD);\nStaff estimates, World Bank (WB)';
const services='Country official statistics, National Statistical Offices (NSOs);\nNational Accounts data files, Central Banks;\nStaff estimates, World Bank (WB)';
const percentage='保留 WDI 原始百分比，不作四捨五入';
const SERIES=new Map([
 [GDP,{measure:'nominal_gdp_usd_billions',name:'名義 GDP（現價）',unit:'十億美元',range:x=>x>=0,attribution:nationalAccounts,transformation:'美元 × 10⁻⁹ = 十億美元；不改變價格基礎'}],
 ['NY.GDP.MKTP.KD.ZG',{measure:'real_gdp_growth_percent',name:'實質 GDP 按年增長率',unit:'%',range:x=>x>=-100,attribution:nationalAccounts,transformation:percentage}],
 ['NV.SRV.TOTL.ZS',{measure:'services_share_percent',name:'服務業增加值佔 GDP 比重',unit:'%',range:x=>x>=0&&x<=100,attribution:services,transformation:percentage}]
]);
const keys=['id','economyId','value','unit','periodStart','periodEnd','periodBasis','label','sourceVersion','sourceUrl','license','licenseUrl','attribution','transformation'];
const seriesKeys=[...keys,'seriesCode','referenceMeasure'];
const exact=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
const idOk=x=>typeof x==='string'&&/^REF\.[a-f0-9]{32}$/.test(x);
function referenceView(ref){
 const fail={valid:false,rows:[],activeId:null,transactions:0};
 if(!exact(ref,['schemaVersion','activeId','transactions','rows'])||!Array.isArray(ref.rows))return fail;
 const multi=ref.schemaVersion==='3.0.0';
 if(multi?ref.rows.length!==15:ref.schemaVersion!=='2.0.0'||![0,5].includes(ref.rows.length))return fail;
 if(!Number.isSafeInteger(ref.transactions)||ref.transactions<(multi?2:0)||ref.transactions>100||
    (ref.transactions===0?ref.activeId!==null||ref.rows.length!==0:!idOk(ref.activeId)))return fail;

 // Exact cardinality and unique, source-bound IDs require the entire economy × series set.
 const unique=new Set(),rows=[];
 for(const r of ref.rows){
  if(!exact(r,multi?seriesKeys:keys)||typeof r.economyId!=='string'||!Object.hasOwn(NAMES,r.economyId))return fail;
  const seriesCode=multi?r.seriesCode:GDP,series=SERIES.get(seriesCode),fiscal=r.economyId==='IND';
  if(!series||(multi&&r.referenceMeasure!==series.measure)||!Number.isFinite(r.value)||!series.range(r.value)||r.unit!==series.unit||r.label!==LABEL)return fail;
  if(r.periodBasis!==(fiscal?'fiscal':'calendar')||r.periodStart!==(fiscal?'2024-04-01':'2024-01-01')||r.periodEnd!==(fiscal?'2025-03-31':'2024-12-31'))return fail;
  if(r.sourceVersion!==SOURCE||r.id!=='OBS.'+SOURCE+'.'+seriesCode+'.'+r.economyId+'.2024'||unique.has(r.id)||
     r.sourceUrl!=='https://api.worldbank.org/v2/country/'+r.economyId+'/indicator/'+seriesCode+'?source=2&date=2024&format=json&footnote=y'||
     r.license!=='CC BY-4.0'||r.licenseUrl!=='https://datacatalog.worldbank.org/public-licenses#cc-by'||
     r.attribution!==series.attribution||r.transformation!==series.transformation)return fail;
  unique.add(r.id);
  rows.push({...r,seriesCode,indicatorName:series.name,valueLabel:String(r.value)+(r.unit==='%'?'':' ')+r.unit,
   economyName:NAMES[r.economyId],periodLabel:fiscal?'財政年度':'曆年'});
 }
 return {valid:true,activeId:ref.activeId,transactions:ref.transactions,rows};
}
const loadReferenceView=()=>referenceView(REFERENCE_PUBLICATION);
export {referenceView,loadReferenceView,LABEL};

import {REFERENCE_PUBLICATION} from '../data/reference-publication.js';
// Small reference-only reader. Never imported by comparison, rankings, CSV, M12 or claims.
const LABEL='來源已刊載・觀測值狀態未標明（不等於實績）';
const NAMES=Object.freeze({IDN:'印尼',IND:'印度',JPN:'日本',SGP:'新加坡',ZAF:'南非'});
const keys=['id','economyId','value','unit','periodStart','periodEnd','periodBasis','label','sourceVersion','sourceUrl','license','licenseUrl','attribution','transformation'].sort().join('|');
const idOk=x=>typeof x==='string'&&/^REF\.[a-f0-9]{32}$/.test(x);
const maxText=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;
function referenceView(ref){
 const fail={valid:false,rows:[],activeId:null,transactions:0};
 if(!ref||Object.keys(ref).sort().join('|')!=='activeId|rows|schemaVersion|transactions'||ref.schemaVersion!=='2.0.0'||!Number.isSafeInteger(ref.transactions)||ref.transactions<0||ref.transactions>100||!Array.isArray(ref.rows)||![0,5].includes(ref.rows.length)||(ref.transactions===0?ref.activeId!==null||ref.rows.length!==0:!idOk(ref.activeId)))return fail;
 const unique=new Set();
 for(const r of ref.rows){
  if(!r||Object.keys(r).sort().join('|')!==keys||!Object.hasOwn(NAMES,r.economyId)||unique.has(r.economyId)||!maxText(r.id,200)||!r.id.includes('.'+r.economyId+'.')||!Number.isFinite(r.value)||r.value<0||r.unit!=='十億美元'||r.label!==LABEL||r.periodBasis!==(r.economyId==='IND'?'fiscal':'calendar')||r.periodStart!==(r.economyId==='IND'?'2024-04-01':'2024-01-01')||r.periodEnd!==(r.economyId==='IND'?'2025-03-31':'2024-12-31')||r.sourceUrl!=='https://api.worldbank.org/v2/country/'+r.economyId+'/indicator/NY.GDP.MKTP.CD?source=2&date=2024&format=json&footnote=y'||r.license!=='CC BY-4.0'||r.licenseUrl!=='https://datacatalog.worldbank.org/public-licenses#cc-by'||!maxText(r.attribution,2000)||!maxText(r.sourceVersion,120)||!maxText(r.transformation,300))return fail;
  unique.add(r.economyId);
 }
 return {valid:true,activeId:ref.activeId,transactions:ref.transactions,rows:ref.rows.map(r=>({...r,economyName:NAMES[r.economyId],periodLabel:r.periodBasis==='fiscal'?'財政年度':'曆年'}))};
}
const loadReferenceView=()=>referenceView(REFERENCE_PUBLICATION);
export {referenceView,loadReferenceView,LABEL};

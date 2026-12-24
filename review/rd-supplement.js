import {ECONOMIES,RD_STATUSES} from './simple-query.js';
import {validDate,validVersion} from './wdi-snapshot.js';
import {digest,exact,need} from './portable-json.js';

const RD_INDICATOR='GB.XPD.RSDV.GD.ZS';
const UIS_URL='https://api.uis.unesco.org/api/public/data/indicators?indicator=EXPGDP.TOT&start=2020&end=2025&geoUnitType=NATIONAL&footnotes=true';
const RD_LIMIT=64*1024;
const rdPath=version=>`wdi-supplements/rd-${version}.json`;
const rdValue=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100;
const validUISVersion=value=>typeof value==='string'&&/^\d{8}-[a-f0-9]{8}$/.test(value);
const uisSource=version=>UIS_URL+'&version='+encodeURIComponent(version);

function validRDIndex(index){
 return exact(index,['version','economies'])&&validVersion(index.version)&&Array.isArray(index.economies)&&
  index.economies.length>0&&index.economies.length<=Object.keys(ECONOMIES).length&&
  index.economies.every((code,i)=>Object.hasOwn(ECONOMIES,code)&&(!i||index.economies[i-1]<code));
}

async function validateRDSupplement(payload,index,wdi){
 need(validRDIndex(index)&&exact(payload,['schema','wdiVersion','release','sourceVersion','rows'])&&payload.schema===1&&
  payload.wdiVersion===wdi.version&&validDate(payload.release)&&validUISVersion(payload.sourceVersion)&&
  exact(payload.rows,index.economies),'UIS 補充快照的版本或涵蓋不符');
 for(const rows of Object.values(payload.rows)){
  need(Array.isArray(rows)&&rows.length>0&&rows.length<=wdi.last-wdi.first+1,'UIS 補充快照的年份不符');
  let previous=wdi.first-1;
  for(const row of rows){
   need(Array.isArray(row)&&row.length===3,'UIS 補充資料格式不符');
   const [year,value,status]=row;
   need(Number.isSafeInteger(year)&&year>previous&&year<=wdi.last&&rdValue(value)&&
    Object.hasOwn(RD_STATUSES,status),'UIS 補充資料的觀測不符');
   previous=year;
  }
 }
 need(await digest(payload)===index.version,'UIS 補充快照的內容指紋不符');
 return payload;
}

export {RD_INDICATOR,RD_LIMIT,rdPath,rdValue,uisSource,validUISVersion,validRDIndex,validateRDSupplement};

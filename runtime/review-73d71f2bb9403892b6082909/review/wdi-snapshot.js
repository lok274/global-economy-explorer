import {ECONOMIES,INDICATORS} from './simple-query.js';

const CORE=['SP.POP.TOTL','NY.GDP.PCAP.CD','NY.GDP.MKTP.KD.ZG'];
const REST=Object.keys(INDICATORS).filter(code=>!CORE.includes(code)).sort();
const GROUPS=Object.freeze([Object.freeze(CORE),...Array.from({length:Math.ceil(REST.length/16)},(_,i)=>Object.freeze(REST.slice(i*16,i*16+16)))]);
const GROUP_BY_INDICATOR=new Map(GROUPS.flatMap((group,i)=>group.map(code=>[code,i])));
const SNAPSHOT_SCHEMA=1, FIRST_YEAR=1960, MAX_SHARD_BYTES=2*1024*1024;
const validVersion=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const validTime=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
const need=(ok,message)=>{if(!ok)throw Error('來源快照驗證失敗：'+message)};
const object=value=>value&&typeof value==='object'&&!Array.isArray(value);

function validateMetadata(m){
 need(object(m)&&m.schema===SNAPSHOT_SCHEMA&&validVersion(m.version)&&validDate(m.updated)&&validTime(m.fetchedAt)&&
  m.first===FIRST_YEAR&&m.last===new Date(m.fetchedAt).getUTCFullYear()&&m.last>=m.first&&
  m.updated<=m.fetchedAt.slice(0,10)&&m.economies===Object.keys(ECONOMIES).length&&m.indicators===Object.keys(INDICATORS).length,'版本或覆蓋範圍');
 return m;
}

function validateShard(shard,m,economy,group){
 const codes=GROUPS[group];
 need(object(shard)&&shard.version===m.version&&Object.hasOwn(ECONOMIES,economy)&&shard.economy===economy&&
  codes&&shard.group===group&&object(shard.series)&&Object.keys(shard.series).length===codes.length,'分片身分');
 for(const code of codes){
  const rows=Object.hasOwn(shard.series,code)&&shard.series[code];
  need(Array.isArray(rows)&&rows.length<=m.last-m.first+1,'指標或年份範圍');
  let previous=m.first-1;
  for(const row of rows){
   need(Array.isArray(row)&&row.length===4,'觀測格式');
   const [year,value,status,note]=row;
   need(Number.isSafeInteger(year)&&year>previous&&year<=m.last&&
    (value===null||typeof value==='number'&&Number.isFinite(value))&&typeof status==='string'&&status.length<=32&&
    typeof note==='string'&&note.length<=2000,'觀測欄位');
   previous=year;
  }
 }
 return shard;
}

export {FIRST_YEAR,SNAPSHOT_SCHEMA,MAX_SHARD_BYTES,GROUPS,GROUP_BY_INDICATOR,validVersion,validDate,validateMetadata,validateShard};

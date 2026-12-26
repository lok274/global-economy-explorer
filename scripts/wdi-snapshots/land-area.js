import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {LOCATIONS} from '../../review/economy-map-data.js';
import {GROUP_BY_INDICATOR} from '../../review/wdi-snapshot.js';

const INDICATOR='AG.LND.TOTL.K2';

// Build a small, same-year map resource from the already verified Pages cache.
export async function writeLandArea(cache,pointer,out){
 const economies=Object.keys(LOCATIONS).sort(),years={};
 const filename=String(GROUP_BY_INDICATOR.get(INDICATOR))+'.json';
 for(const [index,code] of economies.entries()){
  const shard=JSON.parse(await readFile(path.join(cache,pointer.version,code,filename),'utf8'));
  for(const [year,value,status] of shard.series[INDICATOR]){
   if(!Number.isFinite(value)||value<0||status==='F')continue;
   (years[year]??=Array(economies.length).fill(null))[index]=value;
  }
 }
 if(!Object.keys(years).length)throw Error('Land area map has no usable observations');
 const payload=JSON.stringify({
  version:pointer.version,updated:pointer.updated,economies,years
 })+'\n';
 const bytes=Buffer.byteLength(payload);
 if(bytes>256*1024)throw Error('Land area map exceeds its size limit');
 await writeFile(path.join(out,'wdi-land-area.json'),payload);
 return bytes;
}

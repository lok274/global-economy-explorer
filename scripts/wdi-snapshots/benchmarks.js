import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {ECONOMIES,INDICATORS} from '../../review/simple-query.js';
import {GROUPS,validateMetadata,validateShard} from '../../review/wdi-snapshot.js';
import {RD_INDICATOR,rdPath,validRDIndex,validateRDSupplement} from '../../review/rd-supplement.js';
import {need} from '../../review/portable-json.js';

const FILE_LIMIT=1024*1024,TOTAL_LIMIT=32*FILE_LIMIT;
const economies=Object.keys(ECONOMIES),indicators=Object.keys(INDICATORS);

// Transpose the verified cache once at build time. Keep the published observation
// order tied to the catalog, including EUU for display but not for peer counts.
export async function writeBenchmarks(cache,pointer,out,rdIndex){
 const {version,first,last}=validateMetadata(pointer);
 const identity={schema:1,version,uis:rdIndex?.version??'none'};
 let supplement;
 if(rdIndex!=null){
  need(validRDIndex(rdIndex),'Invalid benchmark UIS index');
  const body=JSON.parse(await readFile(path.join(out,rdPath(rdIndex.version)),'utf8'));
  supplement=await validateRDSupplement(body,rdIndex,pointer);
 }
 // Even single-digit values and their separators require two bytes per cell.
 need((last-first+1)*economies.length*indicators.length*2<=TOTAL_LIMIT,'Benchmark range exceeds its size limit');
 const annual={};
 for(let year=first;year<=last;year++){
  const values=Object.fromEntries(indicators.map(code=>[code,Array(economies.length).fill(null)]));
  annual[year]={...identity,year,values,supplements:{}};
 }
 for(const [i,economy] of economies.entries()){
  for(const group of GROUPS.keys()){
   const file=path.join(cache,version,economy,group+'.json');
   const {series}=validateShard(JSON.parse(await readFile(file,'utf8')),pointer,economy,group);
   for(const [code,rows] of Object.entries(series)){
    for(const [year,value,status] of rows){
     if(value!==null&&status!=='F')annual[year].values[code][i]=value;
    }
    if(code!==RD_INDICATOR)continue;
    for(const [year,value,status] of supplement?.rows[economy]??[]){
     // Match the single-series reader. A numeric forecast is excluded but
     // still occupies its WDI slot, so it must not become a UIS observation.
     if(rows.some(([y,v])=>year===y&&v!==null))continue;
     annual[year].values[code][i]=value;
     annual[year].supplements[economy]=status;
    }
   }
  }
 }
 const dir=path.join(out,'wdi-benchmarks',version,identity.uis);
 await mkdir(dir,{recursive:true});
 let bytes=0;
 async function publish(name,data){
  const body=JSON.stringify(data)+'\n',size=Buffer.byteLength(body);
  need(size<=FILE_LIMIT&&(bytes+size)<=TOTAL_LIMIT,'Benchmark output exceeds its size limit');
  await writeFile(path.join(dir,name+'.json'),body,{flag:'wx'});
  bytes+=size;
 }
 const index={...identity,first,last,economies,indicators,years:{},growth:{},inflation:{}};
 for(const data of Object.values(annual)){
  const {year,values}=data;
  index.years[year]=indicators.map(code=>values[code].filter((v,i)=>v!==null&&economies[i]!=='EUU').length);
  index.growth[year]=values['NY.GDP.MKTP.KD.ZG'];
  index.inflation[year]=values['FP.CPI.TOTL.ZG'];
  await publish(year,data);
 }
 await publish('index',index);
 return bytes;
}

import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {ECONOMIES,RD_STATUSES} from '../../review/simple-query.js';
import {GROUP_BY_INDICATOR,validDate,validVersion,validateShard} from '../../review/wdi-snapshot.js';
import {RD_INDICATOR,RD_LIMIT,rdPath,rdValue,validUISVersion,validateRDSupplement} from '../../review/rd-supplement.js';
import {digest,need} from '../../review/portable-json.js';

async function publishResearchDevelopment(audit,cache,wdi,out){
 need(audit?.schema===1&&audit.indicator==='EXPGDP.TOT'&&validDate(audit.release)&&validUISVersion(audit.sourceVersion)&&validVersion(audit.sourceSha256)&&
  Array.isArray(audit.candidates),'Invalid reviewed UIS evidence');
 const group=GROUP_BY_INDICATOR.get(RD_INDICATOR),shards=new Map(),seen=new Set(),rows=Object.create(null);
 for(const item of audit.candidates){
  const {economy,year,value,status,decision,uisNotes,evidence}=item;
  const key=`${economy}/${year}`;
  need(Object.hasOwn(ECONOMIES,economy)&&Number.isSafeInteger(year)&&year>=wdi.first&&rdValue(value)&&
   !seen.has(key)&&['include','hold'].includes(decision),'Invalid or duplicate UIS candidate');
  seen.add(key);
  if(decision==='hold'||year>wdi.last)continue;
  need(Object.hasOwn(RD_STATUSES,status)&&Array.isArray(uisNotes)&&
   uisNotes.every(note=>!['Under Coverage','Change'].includes(note.type))&&
   Array.isArray(evidence)&&evidence.length>0&&evidence.every(entry=>rdValue(entry.value)&&
    entry.usable===true&&Math.abs(entry.value-value)<=0.05),
   'Approved UIS candidate lacks comparable evidence');
  if(!shards.has(economy)){
   const body=JSON.parse(await readFile(path.join(cache,wdi.version,economy,`${group}.json`),'utf8'));
   shards.set(economy,validateShard(body,wdi,economy,group).series[RD_INDICATOR]);
  }
  if(shards.get(economy).some(row=>row[0]===year&&row[1]!==null))continue;
  (rows[economy]??=[]).push([year,value,status]);
 }
 const economies=Object.keys(rows).sort();
 if(!economies.length)return {bytes:0};
 const canonical=Object.fromEntries(economies.map(code=>[code,rows[code].sort((a,b)=>a[0]-b[0])]));
 const payload={schema:1,wdiVersion:wdi.version,release:audit.release,sourceVersion:audit.sourceVersion,rows:canonical};
 const index={version:await digest(payload),economies};
 await validateRDSupplement(payload,index,wdi);
 const body=JSON.stringify(payload)+'\n';
 const bytes=Buffer.byteLength(body);
 need(bytes<=RD_LIMIT,'UIS supplement exceeds the public size limit');
 const file=path.join(out,rdPath(index.version));
 await mkdir(path.dirname(file),{recursive:true});
 await writeFile(file,body,{flag:'wx'});
 return {index,bytes,observations:Object.values(rows).flat().length};
}

export {publishResearchDevelopment};

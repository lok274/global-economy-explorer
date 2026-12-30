// Independent, content-addressed observations and registry blocks. The input
// is canonical JSON. Never align a citation with a row by array position.
const {createHash}=require('node:crypto');
const json=JSON.stringify;
const size=x=>Buffer.byteLength(json(x));
const target=2*1024*1024;
const supported=key=>key==='reported'||key==='evidence';
const digest=value=>createHash('sha256').update(json(value)).digest('hex');

// The order below keeps growing lists of sources in the last block, so
// extending the history need not invalidate earlier citation blocks.
function tables(key,value){
 if(key==='reported')return [value.REPORTED_OBSERVATIONS];
 const {citations,sources,claims}=value.EVIDENCE_REGISTRY;
 return [citations,sources,claims];
}
function split(key,value){
 const lists=tables(key,value),blocks=[];
 const empty=()=>lists.map(()=>[]);
 let part=empty(),used=0;
 function flush(){blocks.push(wrap(key,part));part=empty();used=0}
 for(const [i,rows] of lists.entries()){
  for(let start=0;start<rows.length;){
   let end=start+1;
   while(end<rows.length&&rows[end].sourceRef===rows[start].sourceRef)end++;
   // Keep contiguous source runs together where possible. Oversized runs
   // are split at record boundaries. No sorting, deduplication or joins.
   if(used&&used+size(rows.slice(start,end))>target)flush();
   while(start<end){
    const row=rows[start++],n=size(row)+1;
    if(used&&used+n>target)flush();
    part[i].push(row);used+=n;
   }
  }
 }
 if(used||!blocks.length)flush();
 check(blocks.length<=16&&blocks.reduce((n,b)=>n+size(b),0)<=33554432);
 return blocks;
}
function column(values){
 const dictionary=new Map();
 for(const v of values)if(!dictionary.has(v))dictionary.set(v,dictionary.size);
 if(dictionary.size===1)return values[0];
 const indexed=[[...dictionary.keys()],values.map(v=>dictionary.get(v))];
 return size(indexed)<size(values)?indexed:values;
}
function packRows(rows){
 const groups=[];
 for(const row of rows){
  check(row&&typeof row==='object'&&!Array.isArray(row));
  const keys=Object.keys(row),shape=json(keys);
  let group=groups.at(-1);
  if(!group||group.shape!==shape){
   group={shape,keys,years:[],columns:keys.map(()=>[])};
   groups.push(group);
  }
  const y=row.year??Number(row.locator?.periodStart?.slice?.(0,4));
  const year=Number.isInteger(y)&&y>=1000&&y<=9999?y:0;
  group.years.push(year);
  for(let i=0;i<keys.length;i++){
   const literal=json(row[keys[i]]);
   // Raw control characters cannot appear in a JSON literal. Existing
   // escaped strings (including "\u0001") therefore survive verbatim.
   group.columns[i].push(year?literal.replaceAll(String(year),'\u0001'):literal);
  }
 }
 return groups.map(g=>[g.keys,g.years,g.columns.map(column)]);
}
function pack(key,data){return tables(key,data).map(packRows)}

// Shared by Node and the generated, dependency-free browser reader below.
function check(ok){if(!ok)throw Error('Invalid or oversized series block')}
function wrap(key,parts){
 return key==='reported'?{REPORTED_OBSERVATIONS:parts[0]}:
  {EVIDENCE_REGISTRY:{sources:parts[1],citations:parts[0],claims:parts[2]}};
}
function unpack(key,groups,remaining=8388608){
 const encoder=new TextEncoder(),bytes=s=>encoder.encode(s).length;
 check(Array.isArray(groups)&&groups.length===(key==='reported'?1:3));
 const parts=groups.map(()=>[]);
 let left=Math.min(8388608,remaining)-bytes(JSON.stringify(wrap(key,parts)));
 for(const [i,table] of groups.entries()){
  check(Array.isArray(table));
  for(const group of table){
   check(Array.isArray(group)&&group.length===3);
   const [keys,years,columns]=group;
   check(Array.isArray(keys)&&keys.every(k=>typeof k==='string')&&new Set(keys).size===keys.length);
   check(Array.isArray(columns)&&keys.length===columns.length&&Array.isArray(years)&&years.length>0);
   const overhead=bytes(JSON.stringify(keys))+keys.length;
   check(overhead*years.length<=left);
   const cells=columns.map(col=>{
    const fixed=typeof col==='string',indexed=Array.isArray(col)&&Array.isArray(col[0]);
    const values=fixed?[col]:indexed?col[0]:col;
    check(Array.isArray(values)&&values.length>0&&values.length<=years.length);
    if(indexed)check(col.length===2&&Array.isArray(col[1])&&col[1].length===years.length);
    else check(fixed||values.length===years.length);
    const lengths=values.map(text=>{
     check(typeof text==='string');
     // Four ASCII digits replace one reserved byte. Account for expansion
     // before allocating any copies of repeated strings or nested records.
     let length=bytes(text);
     for(let at=text.indexOf('\u0001');at!==-1;at=text.indexOf('\u0001',at+1))length+=3;
     return length;
    });
    return n=>{
     const j=fixed?0:indexed?col[1][n]:n;
     check(Number.isInteger(j)&&j>=0&&j<values.length);
     left-=lengths[j];check(left>=0);
     const t=values[j],y=years[n];
     check(y||!t.includes('\u0001'));
     return JSON.parse(y?t.replaceAll('\u0001',String(y)):t);
    };
   });
   for(let n=0;n<years.length;n++){
    const y=years[n];
    check(y===0||Number.isInteger(y)&&y>=1000&&y<=9999);
    left-=overhead+(parts[i].length?1:0);check(left>=0);
    parts[i].push(Object.fromEntries(keys.map((k,j)=>[k,cells[j](n)])));
   }
  }
 }
 check(left>=0);
 return wrap(key,parts);
}
function combine(key,parts){
 return wrap(key,key==='reported'?[parts.flatMap(p=>p.REPORTED_OBSERVATIONS)]:
  ['citations','sources','claims'].map(k=>parts.flatMap(p=>p.EVIDENCE_REGISTRY[k])));
}
async function readSeries(key){
 const prefix=key+'-',slots=document.documentElement.dataset.series.split(' ').filter(x=>x.startsWith(prefix));
 if(slots.length!==1)throw Error('Series ID');
 const ids=slots[0].slice(prefix.length).split('.');
 if(ids.length<2||ids.length>17||ids.some(id=>!/^[a-f0-9]{64}$/.test(id)))throw Error('Series ID');
 const expected=ids.shift();
 check(new Set(ids).size===ids.length);
 const encode=v=>new TextEncoder().encode(JSON.stringify(v));
 const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
 async function bytes(stream,max){
  return new Response(stream.pipeThrough(new TransformStream({transform(b,c){
   if((max-=b.length)<0)throw Error('Size');
   c.enqueue(b);
  }}))).arrayBuffer();
 }
 const parse=b=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
 async function get(id){
  const response=await fetch('./series/'+id+'.json',{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Series unavailable');
  const b=await bytes(response.body,4194304);
  if(await hash(b)!==id)throw Error('Digest');
  const envelope=parse(b);
  if(!Array.isArray(envelope)||envelope.length!==2||envelope[0]!==key+'-v2'||typeof envelope[1]!=='string')throw Error('Slot');
  const s=envelope[1];
  const raw=new Response(Uint8Array.from(atob(s),x=>x.charCodeAt(0))).body.pipeThrough(new DecompressionStream('gzip'));
  return parse(await bytes(raw,8388608));
 }
 const parts=[];
 let remaining=33554432;
 for(let i=0;i<ids.length;i+=2){
  const batch=await Promise.all(ids.slice(i,i+2).map(get));
  for(const data of batch){
   const part=unpack(key,data,remaining);
   remaining-=encode(part).length;check(remaining>=0);
   parts.push(part);
  }
 }
 const result=combine(key,parts);
 if(await hash(encode(result))!==expected)throw Error('Series content mismatch');
 return result;
}
function adapter({key,fields}){
 const name=fields[0];
 const reader=[check,wrap,unpack,combine,readSeries].map(fn=>fn.toString().replaceAll('\r\n','\n')).join('\n');
 return Buffer.from(reader+'\nconst '+name+'=Object.freeze((await readSeries("'+key+'")).'+name+');\nexport { '+name+' };\n');
}
module.exports={supported,split,pack,unpack,combine,digest,adapter};

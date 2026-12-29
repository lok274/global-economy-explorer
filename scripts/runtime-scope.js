// The acceptance ID is still calculated over the full source by acceptance-release.js.
// Only the browser's copy of that generated module is projected to the HTML-bound ID.
// Keep this adapter dependency-free and smaller than the old literal module.
const SCOPE_FILE='data/acceptance-release.js';
const PAGE_SCOPE_MODULE=Buffer.from('const s=document.documentElement.dataset.releaseScope;if(!/^scope-[a-f0-9]{16}(?![\\s\\S])/.test(s))throw Error("Scope");export{s as ACCEPTANCE_RELEASE_ID};\n');
const validScope=s=>typeof s==='string'&&s.length===22&&/^scope-[a-f0-9]{16}$/.test(s);
const need=(ok,msg)=>{if(!ok)throw Error('Runtime scope: '+msg)};
function pageTag(html){
 const tags=[...html.matchAll(/<html\b[^>]*>/gi)];
 need(tags.length===1,'expected exactly one HTML root');
 const tag=tags[0][0],uses=[...html.matchAll(/\bdata-release-scope\b/gi)],attrs=[...tag.matchAll(/ data-release-scope="(scope-[a-f0-9]{16})"/g)];
 need(uses.length===attrs.length&&attrs.length<=1,'duplicate, noncanonical or misplaced page scope');
 return {tag,scope:attrs[0]?.[1]??null,attribute:attrs[0]?.[0]??''};
}
function readPageScope(html){return pageTag(html).scope}
function normalizePageScope(html){
 const {tag,attribute}=pageTag(html);
 return attribute?html.replace(tag,tag.replace(attribute,'')):html;
}
function bindPageScope(html,scope){
 need(validScope(scope),'invalid acceptance scope');
 const stripped=normalizePageScope(html),{tag}=pageTag(stripped);
 return stripped.replace(tag,tag.slice(0,-1)+' data-release-scope="'+scope+'">');
}
// Share field names across rows only when every record uses the same key
// order. Keep the plain JSON projection for small or heterogeneous catalogs.
function uniformRows(records){
 const literal=rows=>'[\n'+rows.map(row=>' '+JSON.stringify(row)).join(',\n')+'\n]';
 const plain=literal(records);
 if(records.length<2||!records.every(row=>row&&typeof row==='object'&&!Array.isArray(row)))return plain;
 const fields=Object.keys(records[0]),schema=JSON.stringify(fields);
 if(!records.every(row=>JSON.stringify(Object.keys(row))===schema))return plain;
 // Keys and values are JSON literals. Only the column offsets are generated.
 const columns=fields.map((key,i)=>' '+JSON.stringify(key)+':row['+i+']');
 const packed=literal(records.map(Object.values))+'.map(row=>({\n'+columns.join(',\n')+'\n}))';
 return Buffer.byteLength(packed)<Buffer.byteLength(plain)?packed:plain;
}
// Share the same lossless angle catalogue encoding in every browser copy.
function compactAngleCatalog(bytes){
 const source=bytes.toString('utf8');
 const match=/^const RESEARCH_ANGLE_CATALOG = (\[[\s\S]*\]);$/m.exec(source);
 need(match&&Buffer.from(source).equals(bytes),'unexpected angle catalog module');
 const records=JSON.parse(match[1]);
 // Only short phase, indicator and keyword lists use single-line JSON.
 const canonical=JSON.stringify(records,null,2);
 const inline=canonical.replace(/"phases": \[\n([\d,\s]+)\]/g,(_,items)=>'"phases": ['+items.trim().split(/,\s*/).join(', ')+']');
 const shortLists=inline.replace(/"indicatorIds": (\[\n(?: +"[a-z0-9_]+",?\n)+ +\])/g,
  (_,list)=>'"indicatorIds": '+JSON.stringify(JSON.parse(list)).replaceAll('","','", "'));
 const shortKeywords=shortLists.replace(/"keywords": (\[\n(?: +"[^"\\\n]+",?\n)+ +\])/g,
  (_,list)=>'"keywords": ['+JSON.parse(list).map(k=>JSON.stringify(k)).join(', ')+']');
 const input=match[1].replace(/\r\n/g,'\n');
 need(input===canonical||input===inline||input===shortLists||input===shortKeywords,'expected canonical angle catalog JSON');
 const compact=records.length>=50&&records.every(row=>row&&typeof row.id==='string')
  ? packRecordRuns(records) : uniformRows(records);
 const start=match.index+match[0].indexOf('[');
 return Buffer.from(source.slice(0,start)+compact+source.slice(start+match[1].length));
}
// Compact only the nominated canonical JSON literals in browser copies.
function compactJsonLiterals(bytes,names){
 const source=bytes.toString('utf8');
 need(Buffer.from(source).equals(bytes),'invalid UTF-8 data module');
 const seen=new Set();
 const declaration=new RegExp('^(export )?const ('+names.join('|')+') = ([\\s\\S]*?);$','gm');
 const output=source.replace(declaration,(_,prefix='',name,json)=>{
  const records=JSON.parse(json);
  need(!seen.has(name)&&JSON.stringify(records,null,2)===json,'expected canonical '+name);
  seen.add(name);
  if(name==='RECORDS'){
   need(prefix&&Array.isArray(records)&&!json.includes('"__proto__":'),'invalid metadata records');
   const simple=uniformRows(records);
   const packed=packRecordRuns(records);
   return 'export const RECORDS = '+(Buffer.byteLength(packed)<Buffer.byteLength(simple)?packed:simple)+';';
  }
  need(!prefix,'unexpected exported declaration');
  if(name==='INDICATORS'){
   const rows=Object.values(records);
   const keys=Object.keys(records);
   need(rows.every((r,i)=>r.id===keys[i]),'indicator ID mismatch');
   return 'const INDICATORS = Object.fromEntries('+uniformRows(rows)+'.map(r=>[r.id,r]));';
  }
  if(name==='ECONOMY_IDENTITIES')return 'const ECONOMY_IDENTITIES = '+uniformRows(records)+';';
  if(name==='GOVERNANCE_INDEX'){
   const fields=Object.entries(records).map(([key,value])=>{
    let encoded=JSON.stringify(value);
    if(key==='releases')encoded='releases';
    if(key==='events')encoded=packEvents(value,records.releases);
    if(key==='batches')encoded=packBatches(value);
    return JSON.stringify(key)+':'+encoded;
   });
   const packed='((releases)=>({'+fields.join(',')+'}))('+packReleases(records.releases)+')';
   return 'const '+name+' = '+packed+';';
  }
  return 'const '+name+' = '+JSON.stringify(records)+';';
 });
 need(seen.size===names.length,'incomplete data module');
 return Buffer.from(output);
}
// Events repeat their reference as an ID prefix. Keep all other IDs intact.
function packEvents(events,releases){
 const original=packRecordRuns(events);
 if(!events.every(e=>typeof e.reference==='string'&&e.id.startsWith(e.reference+':')))return original;
 // Ledger events can point to the already encoded release IDs by position.
 const ids=new Map(releases.map((r,i)=>[r.id,i]));
 const suffixes=events.map(e=>({...e,id:e.id.slice(e.reference.length),reference:ids.get(e.reference)??e.reference}));
 const compact=packRecordRuns(suffixes)+'.map(e=>{const r=typeof e.reference==="number"?releases[e.reference].id:e.reference;return {...e,id:r+e.id,reference:r}})';
 return Buffer.byteLength(compact)<Buffer.byteLength(original)?compact:original;
}
// Equal-width batches can share the column definitions of their series.
function packBatches(batches){
 const original=packRecordRuns(batches);
 const width=batches[0]?.series?.length;
 if(!width||!batches.every(b=>Array.isArray(b.series)&&b.series.length===width))return original;
 const series=batches.flatMap(b=>b.series);
 const headers=batches.map(batch=>({...batch,series:null}));
 const compact='((rows,n)=>'+packRecordRuns(headers)+
   '.map((b,i)=>({...b,series:rows.slice(i*n,(i+1)*n)})))('+packRecordRuns(series)+','+width+')';
 return Buffer.byteLength(compact)<Buffer.byteLength(original)?compact:original;
}
// The detail path repeats the release ID and a digest prefix. Rebuild it
// only when every path and field matches the canonical release layout.
function packReleases(releases){
 const original=packRecordRuns(releases);
 const prefix='data/governance/releases/';
 const canonical=releases.every(({id,detail})=>{
  if(typeof detail?.sha256!=='string')return false;
  const path=prefix+id+'-'+detail.sha256.slice(0,16)+'.json';
  return JSON.stringify(detail)===JSON.stringify({path,sha256:detail.sha256});
 });
 if(!canonical)return original;
 const linked=releases.every((r,i)=>r.previousReleaseId===(i?releases[i-1].id:null));
 const rows=releases.map(row=>({...row,previousReleaseId:linked?null:row.previousReleaseId,detail:row.detail.sha256}));
 const previous=linked?'previousReleaseId:i?a[i-1].id:null,':'';
 // Hex digests dominate long release lists. Encode only complete lowercase
 // digest columns and restore the original strings before building any paths.
 const plain=packRecordRuns(rows);
 const encoded='((hex)=>'+packRecordRuns(rows,true)+')(s=>Array.from(atob(s),c=>c.charCodeAt(0).toString(16).padStart(2,"0")).join(""))';
 const body=Buffer.byteLength(encoded)<Buffer.byteLength(plain)?encoded:plain;
 const compact=body+'.map((r,i,a)=>({...r,'+previous+'detail:{path:'+JSON.stringify(prefix)+'+r.id+"-"+r.detail.slice(0,16)+".json",sha256:r.detail}}))';
 return Buffer.byteLength(compact)<Buffer.byteLength(original)?compact:original;
}
// Keep a single literal for shared fields in each run of annual observations
// or citations. Each map call creates fresh objects, including nested locators.
function packRecordRuns(records,packDigests=false){
 const runs=[];
 for(const record of records){
  // Historical additions may share a source but have different review dates.
  const prior=runs.at(-1)?.[0];
  if(!prior||prior.sourceRef!==record.sourceRef||prior.publishedAt!==record.publishedAt)runs.push([]);
  runs.at(-1).push(record);
 }
 const groups=runs.map(rows=>{
  // For large series, factor the same year out of IDs, dates and locators.
  // Keep the earlier encoding for smaller, already published snapshots.
  const years=rows.map(row=>String(row.year??row.locator?.periodStart?.slice(0,4)));
  const shareYears=records.length>150&&years.every(year=>/^\d{4}$/.test(year));
  // Quarterly identifiers, locators and dates repeat the same four suffixes.
  // Only share them after checking every value, including the partial last year.
  const quarterly=shareYears&&new Set(years).size<years.length&&rows.every(row=>row.frequency==='季度'||row.locator?.periodStart);
  const values=years.map((year,i)=>quarterly?[year,i%4]:shareYears?[year]:[]);
  function field(column){
   const first=column[0],literal=JSON.stringify(first);
   if(column.every(value=>JSON.stringify(value)===literal))return literal;
   if(shareYears){
    if(column.every((value,i)=>value===Number(years[i])))return 'Number(row[0])';
    if(column.every(value=>Array.isArray(value)&&value.length===1)){
     return '['+field(column.map(value=>value[0]))+']';
    }
    if(typeof first==='string'&&first.includes(years[0])){
     if(quarterly&&rows.length>=8){
      const patterns=column.slice(0,4).map((text,i)=>typeof text==='string'?text.split(years[i]):[]);
      if(patterns.every(parts=>parts.length===2)&&column.every((text,i)=>text===patterns[i%4].join(years[i]))){
       const side=n=>{
        const parts=patterns.map(parts=>parts[n]);
        return parts.every(part=>part===parts[0])?JSON.stringify(parts[0]):JSON.stringify(parts)+'[row[1]]';
       };
       return side(0)+'+row[0]+'+side(1);
      }
     }
     const parts=first.split(years[0]);
     if(column.every((value,i)=>value===parts.join(years[i]))){
      return parts.map(part=>JSON.stringify(part)).join('+row[0]+');
     }
    }
   }
   if(first&&typeof first==='object'&&!Array.isArray(first)){
    const keys=Object.keys(first);
    if(column.every(value=>value&&JSON.stringify(Object.keys(value))===JSON.stringify(keys))){
     return '{'+keys.map(key=>JSON.stringify(key)+':'+field(column.map(value=>value[key]))).join(',')+'}';
    }
   }
   const index=values[0].length;
   if(packDigests&&column.every(value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value))){
    column.forEach((value,i)=>values[i].push(Buffer.from(value,'hex').toString('base64')));
    return 'hex(row['+index+'])';
   }
   // Most annual rows carry the same revision note. Share repeated strings
   // only when the lookup and indices together are smaller than the literals.
   if(column.every(value=>typeof value==='string')){
    const dictionary=new Map();
    for(const value of column)if(!dictionary.has(value))dictionary.set(value,dictionary.size);
    const indices=column.map(value=>dictionary.get(value));
    const lookup=JSON.stringify([...dictionary.keys()])+'[row['+index+']]';
    if(Buffer.byteLength(lookup+JSON.stringify(indices))<Buffer.byteLength(JSON.stringify(column))){
     indices.forEach((value,i)=>values[i].push(value));
     return lookup;
    }
   }
   column.forEach((value,i)=>values[i].push(value));
   return 'row['+index+']';
  }
  const shape=field(rows);
  const packed=JSON.stringify(values)+'.map(row=>('+shape+'))';
  const plain=JSON.stringify(rows);
  return Buffer.byteLength(packed)<Buffer.byteLength(plain)?packed:plain;
 });
 return '['+groups.map(group=>'...'+group).join(',')+']';
}
const PACKED_PUBLICATION = '// Packed annual series\n';
function compactPublication(bytes,name){
 const source=bytes.toString('utf8');
 const prefix='const '+name+' = Object.freeze(';
 const start=source.indexOf(prefix),end=source.lastIndexOf(');');
 need(start>=0&&end>start&&Buffer.from(source).equals(bytes),'unexpected publication module');
 // New large publications already use this representation on disk. Their
 // complete bytes are regenerated and checked by the ledger replay gate.
 if(source.startsWith(PACKED_PUBLICATION))return bytes.subarray(PACKED_PUBLICATION.length);
 const json=source.slice(start+prefix.length,end);
 const data=JSON.parse(json);
 need(JSON.stringify(data,null,2)===json&&!json.includes('"__proto__":'),'expected canonical publication JSON');
 const packed=name==='REPORTED_OBSERVATIONS'?packRecordRuns(data):
  '{"sources":'+JSON.stringify(data.sources)+',"citations":'+packRecordRuns(data.citations)+',"claims":'+JSON.stringify(data.claims)+'}';
 return Buffer.from(source.slice(0,start+prefix.length)+packed+source.slice(end));
}
// Only the governance console reads the release summary without the series
// mappings. Keep that copy independent of the growing indicator catalogue.
function governanceState(bytes){
 const source=bytes.toString('utf8');
 const match=/^const PUBLICATION_STATE = Object\.freeze\((\{[\s\S]*?\})\);$/m.exec(source);
 need(match&&Buffer.from(source).equals(bytes),'unexpected publication state');
 const state=JSON.parse(match[1]);
 need(JSON.stringify(state,null,2)===match[1],'expected canonical publication state');
 return Buffer.from('const PUBLICATION_STATE = Object.freeze('+JSON.stringify(state)+');\nexport { PUBLICATION_STATE };\n');
}
function projectRuntimeFile(file,bytes,kind){
 // Remove indentation in browser copies of teaching partitions only. Leave
 // template literals and continued strings intact by skipping the whole file.
 if(kind==='asset'&&file.startsWith('data/partitions/teaching/')&&file.endsWith('.js')){
  const source=bytes.toString('utf8');
  if(!Buffer.from(source).equals(bytes)||source.includes('`')||/\\[\r\n]/.test(source))return bytes;
  return Buffer.from(source.replace(/^ +/gm,''));
 }
 if(kind==='governance'&&file==='data/publication-state.js')return governanceState(bytes);
 if(kind==='asset'&&file==='data/partitions/published/reported.js')return compactPublication(bytes,'REPORTED_OBSERVATIONS');
 if(kind==='asset'&&file==='data/evidence-registry.js')return compactPublication(bytes,'EVIDENCE_REGISTRY');
 if(['asset','review','governance','migration'].includes(kind)&&file==='data/catalog.js')return compactJsonLiterals(bytes,['INDICATORS','ECONOMY_IDENTITIES']);
 if(kind==='metadata'&&file.startsWith('data/metadata/'))return compactJsonLiterals(bytes,['RECORDS']);
 if(kind==='lineage'&&file==='data/lineage-index.js')return compactJsonLiterals(bytes,['LINEAGE_INDEX']);
 if(kind==='security'&&file==='data/security-integrity.js')return compactJsonLiterals(bytes,['SECURITY_INTEGRITY']);
 if(kind==='governance'&&file==='data/governance-index.js')return compactJsonLiterals(bytes,['GOVERNANCE_INDEX']);
 if(file===SCOPE_FILE)return Buffer.from(PAGE_SCOPE_MODULE);
 if(file==='data/research-angles.js')return compactAngleCatalog(bytes);
 return bytes;
}
function verifyScopeBinding(html,sourceScope,runtimeBytes,sourceBytes,{bound,primary=false}){
 need(validScope(sourceScope),'invalid package source scope');
 const actual=readPageScope(html);
 if(bound){
  need(actual===sourceScope,'page scope differs from package acceptance scope');
  if(primary||runtimeBytes!==undefined)need(Buffer.isBuffer(runtimeBytes)&&runtimeBytes.equals(PAGE_SCOPE_MODULE),'page-bound runtime adapter mismatch');
 }else{
  need(actual===null,'unexpected page scope in legacy package');
  if(primary)need(Buffer.isBuffer(runtimeBytes)&&runtimeBytes.equals(sourceBytes),'legacy runtime acceptance scope differs from source');
  else if(runtimeBytes!==undefined)need(!runtimeBytes.equals(PAGE_SCOPE_MODULE),'page-bound adapter without page scope');
 }
}
module.exports={SCOPE_FILE,PAGE_SCOPE_MODULE,validScope,readPageScope,normalizePageScope,bindPageScope,PACKED_PUBLICATION,compactPublication,uniformRows,projectRuntimeFile,verifyScopeBinding};

// Stage 57. Live official source candidates, bound to Stage 56 registered evidence.
// No captured report, successful network call, or metadata string can grant publication authority.
const path=require('node:path'),{root,hash}=require('./pipeline'),{requireOk:ok}=require('../review/packet');
const quality=require('./machine-quality'),resolver=require('./source-evidence-resolution'),etl=require('../etl/wdi'),transport=require('./source-acquisition-transport');
const {POLICY}=transport;
const eq=(a,b)=>hash(a)===hash(b);
const unique=a=>[...new Set(a)].sort();
const counts=a=>Object.fromEntries(unique(a).map(k=>[k,a.filter(v=>v===k).length]));
const exact=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const api='https://api.worldbank.org/v2/sources/2/';
const docs=Object.freeze({
 terms:'https://data.worldbank.org/summary-terms-of-use',
 restricted:'https://data.worldbank.org/restricted-data',
 datasetTerms:'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets',
 dataLicenses:'https://datacatalog.worldbank.org/public-licenses',
 periods:'https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe',
 india:'https://databank.worldbank.org/metadataglossary/world-development-indicators/country/IND',
 eu:'https://data.worldbank.org/indicator/NY.GDP.MKTP.CD?locations=EU',
 ilo:'https://ilostat.ilo.org/databases/iloest/description/'
});
async function context(selection){
 ok(['pilot','all'].includes(selection),'Use pilot or all');
 const resolution=await resolver.report(selection),{listWdiBatches}=await import('../../data/repositories/staging.js'),entry=listWdiBatches().at(-1);
 ok(entry.id===resolution.batchId&&entry.manifestSha256===resolution.manifestSha256,'Registered selection changed');
 const manifest=quality.pinned(path.join(root,'data/imports',entry.folder),'manifest.json',entry.manifestSha256);
 const codes=unique(resolution.rows.map(r=>r.seriesCode)),countries=unique(resolution.rows.map(r=>r.economyId));
 ok(codes.length<=5&&countries.length<=13&&codes.every(c=>/^[A-Z0-9.]{1,40}$/.test(c))&&countries.every(c=>/^[A-Z]{3}$/.test(c)),'Unexpected acquisition selection');
 const req=etl.requests(manifest.firstYear,manifest.lastYear),requests=[];
 const fixed=(id,file,digest,expected)=>{const url=req.find(r=>r.file===file)?.url;ok(url===expected&&/^[a-f0-9]{64}$/.test(digest),'Unregistered source endpoint or hash');requests.push({id,kind:'json',url,expectedSha256:digest})};
 const json=(id,url)=>requests.push({id,kind:'json',url,expectedSha256:null});
 const doc=(id,url)=>requests.push({id,kind:'document',url,expectedSha256:null});
 const joined=countries.map(c=>c.toLowerCase()).join(';');
 fixed('source-before',manifest.sourceMetadataPath,manifest.sourceMetadataSha256,manifest.sourceMetadataUrl);
 for(const code of codes){
  const s=manifest.series.find(s=>s.code===code);ok(s?.crosscheck,'Missing second registered source');
  fixed('raw:'+code,s.rawPath,s.rawSha256,s.rawUrl);
  fixed('second:'+code,s.crosscheck.path,s.crosscheck.sha256,s.crosscheck.url);
  fixed('indicator:'+code,s.metadataPath,s.metadataSha256,s.metadataUrl);
  json('series:'+code,api+'series/'+code+'/metadata?format=json');
  json('country-series:'+code,api+'country/'+joined+'/series/'+code+'/metadata?format=json');
  doc('license:'+code,'https://data.worldbank.org/indicator/'+code);
 }
 json('country',api+'country/'+joined+'/metadata?format=json');
 doc('terms',docs.terms);doc('restricted',docs.restricted);doc('dataset-terms',docs.datasetTerms);doc('data-licenses',docs.dataLicenses);doc('periods',docs.periods);
 if(countries.includes('IND'))doc('india',docs.india);
 if(countries.includes('EUU'))doc('eu',docs.eu);
 if(codes.includes('SL.UEM.TOTL.ZS'))doc('ilo',docs.ilo);
 fixed('source-after','metadata/source-after.json',manifest.sourceMetadataAfterSha256,manifest.sourceMetadataUrl);
 ok(requests.length<=POLICY.maxRequests,'Too many acquisition requests');
 const body={kind:'gese-source-acquisition-plan',format:1,policy:POLICY.id,limits:POLICY,selection,batchId:entry.id,manifestSha256:entry.manifestSha256,
  sourceVersion:manifest.sourceVersion,sourceLastUpdated:manifest.sourceLastUpdated,resolutionSha256:resolution.reportSha256,requests,publicationAllowed:false};
 return {plan:{...body,planSha256:hash(body)},resolution,manifest};
}
async function plan(selection){return (await context(selection)).plan}
function metadataFields(doc,concept,variable){
 // Documented World Bank Metadata API JSON object. Other shapes remain unbound.
 if(!doc||doc.page!==1||doc.pages!==1||!Array.isArray(doc.source)||doc.source.length!==1||doc.source[0]?.id!=='2'||!Array.isArray(doc.source[0].concept))return [];
 const concepts=doc.source[0].concept.map((c,i)=>({c,i})).filter(x=>x.c?.id===concept);
 if(concepts.length!==1||!Array.isArray(concepts[0].c.variable))return [];
 const {c,i}=concepts[0];const matches=c.variable.map((v,j)=>({v,j})).filter(x=>x.v?.id===variable);
 if(matches.length!==1||!Array.isArray(matches[0].v.metatype)||matches[0].v.metatype.length>128)return [];
 const {v,j}=matches[0],fields=v.metatype;
 if(new Set(fields.map(f=>f?.id)).size!==fields.length||!fields.every(f=>f&&typeof f.id==='string'&&f.id.length>0&&f.id.length<=128&&typeof f.value==='string'&&f.value.length<=65536))return [];
 return fields.map((f,k)=>({metatype:f.id,valueSha256:hash(f.value),jsonPointer:'/source/0/concept/'+i+'/variable/'+j+'/metatype/'+k+'/value'})).filter((_,k)=>fields[k].value.trim()!=='');
}
function binding(ctx,captures){
 const {plan,resolution,manifest}=ctx;
 ok(Array.isArray(captures)&&captures.length===plan.requests.length,'Incomplete capture coverage');
 let total=0;const byId=new Map(),endpoints=[];
 for(let i=0;i<plan.requests.length;i++){
  const req=plan.requests[i],c=captures[i],payload=transport.decode(req,c);total+=c.byteLength;ok(total<=POLICY.maxTotalBytes,'Capture aggregate exceeds policy');
  const state=c.code!=='OK'?'unavailable':req.expectedSha256===null?'current-unpinned-document':req.expectedSha256===c.sha256?'exact-frozen-bytes':'frozen-bytes-differ';
  const endpoint={id:req.id,code:c.code,httpStatus:c.httpStatus,attempts:c.attempts,byteLength:c.byteLength,sha256:c.sha256,expectedSha256:req.expectedSha256,state};
  endpoints.push(endpoint);byId.set(req.id,{...endpoint,doc:payload?.doc??null});
 }
 const get=id=>byId.get(id),match=id=>get(id)?.state==='exact-frozen-bytes';
 const anchorMatch=match('source-before')&&match('source-after');
 const version=anchorMatch?'exact-frozen-anchors':get('source-before').code==='OK'&&get('source-after').code==='OK'?'source-version-or-bytes-differ':'source-version-unconfirmed';
 const metadataRegistry=new Map();
 const rows=resolution.rows.map(r=>{
  const code=r.seriesCode,raw=get('raw:'+code),second=get('second:'+code),indicator=get('indicator:'+code);
  const record=(endpoint,expected)=>{
   if(endpoint?.code!=='OK')return null;
   try{const {record,pointer}=quality.uniqueRecord(endpoint.doc,{code},{economyId:r.economyId,year:r.year,id:r.id},manifest);const sha=hash(record);
    return {recordSha256:sha,expectedSha256:expected,match:sha===expected,jsonPointer:pointer,sourceStatus:record.obs_status};
   }catch{return null}
  };
  const primary=record(raw,r.rawRecordSha256),cross=record(second,r.secondRecordSha256);
  const exactFrozenBinding=anchorMatch&&match('raw:'+code)&&match('second:'+code)&&match('indicator:'+code)&&primary?.match===true&&cross?.match===true;
  const metadataCandidates=[];
  for(const [id,concept,variable] of [['series:'+code,'Series',code],['country','Country',r.economyId],['country-series:'+code,'Country-Series',r.economyId+'~'+code]]){
   const ep=get(id);if(ep?.code!=='OK')continue;
   const key=id+'|'+concept+'|'+variable;
   if(!metadataRegistry.has(key)){const fields=metadataFields(ep.doc,concept,variable);metadataRegistry.set(key,fields.length?{id:key,endpoint:id,sha256:ep.sha256,concept,variable,fields,provenance:'current-metadata-not-versioned-row-proof'}:null)}
   if(metadataRegistry.get(key))metadataCandidates.push(key);
  }
  const documentCandidates=['terms','restricted','dataset-terms','data-licenses','periods','license:'+code,...(r.economyId==='IND'?['india']:[]),...(r.economyId==='EUU'?['eu']:[]),...(code==='SL.UEM.TOTL.ZS'?['ilo']:[])].filter(id=>get(id)?.code==='OK').map(id=>({endpoint:id,sha256:get(id).sha256,provenance:'current-document-not-versioned-permission-or-scope-proof'}));
  return {id:r.id,economyId:r.economyId,year:r.year,seriesCode:code,rawRecord:primary,secondRecord:cross,indicatorMetadataSha256:indicator?.sha256??null,
   exactFrozenBinding,bindingState:exactFrozenBinding?'exact-frozen-row-replayed':'not-bound-to-frozen-row',classification:r.classification,sourceStatus:r.sourceStatus,
   rightsKey:r.rightsKey,scopeKey:r.scopeKey,metadataCandidates,documentCandidates,requirements:r.requirements,blockers:r.blockers,eligible:r.eligible};
 });
 const metadataEvidence=[...metadataRegistry.values()].filter(Boolean).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 for(const endpoint of endpoints){
  if(endpoint.id==='country'||endpoint.id.startsWith('series:')||endpoint.id.startsWith('country-series:')){
   endpoint.matchedMetadataVariables=metadataEvidence.filter(x=>x.endpoint===endpoint.id).length;
   endpoint.semanticState=endpoint.code!=='OK'?'unavailable':endpoint.matchedMetadataVariables>0?'exact-variable-context-candidate':'no-exact-variable-metadata';
  }
 }
 const summary={selected:rows.length,endpoints:endpoints.length,successfulEndpoints:endpoints.filter(e=>e.code==='OK').length,
  exactFrozenEndpoints:endpoints.filter(e=>e.state==='exact-frozen-bytes').length,exactFrozenRows:rows.filter(r=>r.exactFrozenBinding).length,
  rowsWithMetadataCandidates:rows.filter(r=>r.metadataCandidates.length>0).length,rowsWithDocumentCandidates:rows.filter(r=>r.documentCandidates.length>0).length,
  eligible:rows.filter(r=>r.eligible).length,newRightsProofs:0,newScopeProofs:0,newRowClassifications:0,capturedBytes:total};
 return {version,summary,endpointCodes:counts(endpoints.map(e=>e.code)),endpoints,metadataRegistry:metadataEvidence,rows,publicationAllowed:false,deploymentAllowed:false};
}
function build(ctx,captures,capturedAtUtc){
 ok(typeof capturedAtUtc==='string'&&Number.isFinite(Date.parse(capturedAtUtc))&&new Date(capturedAtUtc).toISOString()===capturedAtUtc,'Invalid capture timestamp');
 const body={kind:'gese-source-acquisition-bundle',format:1,plan:ctx.plan,capturedAtUtc,provenance:'local-https-capture-offline-replay-is-not-origin-authentication',
  captures,binding:binding(ctx,captures),publicationAllowed:false,deploymentAllowed:false};
 return {...body,bundleSha256:hash(body)};
}
async function acquire(selection,opts={}){
 const ctx=await context(selection),capturedAtUtc=new Date().toISOString(),captures=await transport.capture(ctx.plan.requests,opts);
 return build(ctx,captures,capturedAtUtc);
}
async function verify(value){
 ok(exact(value,['kind','format','plan','capturedAtUtc','provenance','captures','binding','publicationAllowed','deploymentAllowed','bundleSha256'])&&value.kind==='gese-source-acquisition-bundle'&&value.format===1&&['pilot','all'].includes(value.plan?.selection),'Invalid source acquisition bundle');
 const ctx=await context(value.plan.selection);ok(eq(value.plan,ctx.plan),'Acquisition plan stale or tampered');
 const rebuilt=build(ctx,value.captures,value.capturedAtUtc);ok(eq(value,rebuilt),'Acquisition bundle tampered or incomplete');return rebuilt;
}
module.exports={plan,acquire,verify,metadataFields};

// Verify source bytes + canonical draft generation before any stage UI is deployed.
// No network calls, no publication, no mutation of OFFICIAL_OBSERVATIONS.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'data/imports/wdi-core-001');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const assert=(condition,label)=>{if(!condition)throw Error(label)};
const readPinned=(name,expected)=>{
  assert(typeof name==='string'&&/^(?:(?:metadata|crosscheck)\/)?[A-Za-z0-9.]+\.json$/.test(name)&&!name.includes('..'),'unsafe snapshot path');
  const b=fs.readFileSync(path.join(dir,name));assert(sha(b)===expected,'SHA-256 mismatch: '+name);return JSON.parse(b);
};
const inputs={source:readPinned(manifest.sourceMetadataPath,manifest.sourceMetadataSha256),raw:{},metadata:{},crosscheck:{}};
for(const s of manifest.series){
  inputs.raw[s.code]=readPinned(s.rawPath,s.rawSha256);
  inputs.metadata[s.code]=readPinned(s.metadataPath,s.metadataSha256);
  if(s.crosscheck)inputs.crosscheck[s.code]=readPinned(s.crosscheck.path,s.crosscheck.sha256);
}
assert(manifest.sourceVersion==='WDI-'+manifest.sourceLastUpdated+'-'+sha(manifest.series.map(s=>s.rawSha256).join('')).slice(0,16),'version hash mismatch');
(async()=>{
const {evidenceContext,compileEvidenceBundle}=await import('../data/evidence-contracts.js');
const {registeredEvidenceBundle}=await import('../data/repositories/evidence.js');
const {buildWdiCoreDraft,wdiDraftCsv}=await import('../data/wdi-core-staging.js');
const result=(()=>{
const ctx=evidenceContext(), stage=buildWdiCoreDraft(manifest,inputs,ctx), b=stage.bundle;
const p=compileEvidenceBundle(b,ctx);
assert(p.valid,JSON.stringify(p.issues.slice(0,12)));
assert(p.sources.length===0&&p.citations.length===0&&p.claims.length===0&&Object.values(p.observations).flat().length===0,'draft must not project as published');
const registered=registeredEvidenceBundle(),live=compileEvidenceBundle(registered,ctx);
assert(live.valid&&![...registered.sources,...registered.citations,...registered.claims,...Object.values(registered.observations).flat()].some(x=>x.id.includes(manifest.sourceVersion)),'staged records leaked into production registry');
const rows=Object.values(b.observations).flat(),citations=new Map(b.citations.map(c=>[c.id,c]));
const unique=new Set(rows.map(o=>o.id));assert(unique.size===rows.length&&b.citations.length===rows.length,'one-to-one citation');
assert(rows.every(o=>o.publicationStatus==='draft'&&o.review===null&&o.publishedAt===null&&citations.get(o.primaryCitationId)?.target.id===o.id),'draft links and review state');
assert(rows.length===manifest.economyIds.length*(manifest.lastYear-manifest.firstYear+1)*manifest.series.length,'complete requested grid');
assert(rows.filter(o=>o.status==='estimate').every(o=>o.seriesCode==='SL.UEM.TOTL.ZS'),'ILO modeled estimate segregation');
assert(rows.filter(o=>o.economyId==='IND'&&['gdp_nominal','gdp_growth','services_share'].includes(o.indicatorId)).every(o=>o.periodBasis==='fiscal'&&o.periodStart===o.year+'-04-01'&&o.periodEnd===(o.year+1)+'-03-31'),'India fiscal period');
assert(rows.filter(o=>o.economyId==='EUU').every(o=>o.membershipSetId==='EU27_2020'),'EU staging membership flag');
assert(rows.filter(o=>o.indicatorId==='gdp_nominal').every(o=>o.value===null||o.value===o.rawValue*1e-9),'GDP exact scale conversion');
assert(rows.filter(o=>o.value===null).every(o=>o.rawValue===null&&o.missingReason),'explicit null');
assert(rows.some(o=>o.value===0)&&rows.some(o=>o.value<0),'zero and negative values retained');
assert(rows.every(o=>o.indicatorId!=='unemployment'||o.value===null||o.value>=0&&o.value<=100),'ILO percentage range');
const csv=wdiDraftCsv(b,manifest,rows,new Date('2026-12-18T00:00:00Z'));
assert(csv.charCodeAt(0)===0xfeff&&csv.includes('"Publication_Status"')&&csv.includes('"draft"')&&csv.includes('"pending_human_review"')&&csv.includes('"null"'),'CSV draft marker, encoding and null');
let invalid=false;try{wdiDraftCsv(b,manifest,[{...rows[0],publicationStatus:'published'}]);}catch{invalid=true}assert(invalid,'CSV refuses fabricated published row');
const tampered=JSON.parse(JSON.stringify(inputs));tampered.raw[manifest.series[0].code][1][0].date='1900';
invalid=false;try{buildWdiCoreDraft(manifest,tampered,ctx)}catch{invalid=true}assert(invalid,'malformed raw snapshot rejected');
return {stage,csv};
})();
const summary=result.stage.summary;
// Persist distinct canonical files (same shared Source across self-contained bundles).
const targets={};
for(const s of manifest.series){
  const draft=result.stage.bundle,rows=Object.values(draft.observations).flat().filter(o=>o.seriesCode===s.code),ids=new Set(rows.map(o=>o.id));
  const bundle={schemaVersion:draft.schemaVersion,sources:draft.sources,citations:draft.citations.filter(c=>ids.has(c.target.id)),claims:[],observations:{reported:rows.filter(o=>o.status==='reported'),estimate:rows.filter(o=>o.status==='estimate'),forecast:[]}};
  targets['drafts/'+s.code+'.json']=JSON.stringify(bundle)+'\n';
}
targets['summary.json']=JSON.stringify({batchId:manifest.batchId,sourceVersion:manifest.sourceVersion,publicationStatus:'draft',review:null,...summary,drafts:Object.entries(targets).map(([file,data])=>({path:file,sha256:sha(data)}))},null,2)+'\n';
for(const [file,data] of Object.entries(targets)){
  const dest=path.join(dir,file);
  if(process.argv.includes('--write')){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data);}
  else assert(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===data,'generated draft differs: '+file+' (run --write after a deliberately reviewed version change)');
}
console.log('WDI staging validation passed: '+JSON.stringify({batchId:manifest.batchId,sourceVersion:manifest.sourceVersion,...summary},null,2));

})().catch(error=>{console.error(error);process.exitCode=1;});

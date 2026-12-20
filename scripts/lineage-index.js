// Deterministic, read-only provenance projection. Existing verified WDI and ledger contracts remain authoritative.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,readModel,requireOk:ok}=require('./review/packet'),etl=require('./etl/wdi'),p=require('./publication/pipeline');
const read=rel=>fs.readFileSync(path.join(root,rel)),json=x=>JSON.stringify(x)+'\n';
const POLICY='lineage-explorer-1',target='data/lineage-index.js';
const key=(code,economy,year)=>[code,economy,year].join('|');
function pin(rel){const bytes=read(rel);return {path:rel,sha256:sha256(bytes),bytes:bytes.length}}
function rawIndex(raw,code){
 ok(Array.isArray(raw)&&Array.isArray(raw[1]),'Malformed WDI response');
 const map=new Map();
 raw[1].forEach((r,i)=>{const k=key(code,r.countryiso3code,Number(r.date));ok(r.indicator.id===code&&!map.has(k),'Raw row identity collision');map.set(k,{row:r,index:i})});
 return map;
}
function history(state){
 const current=new Set(p.rows(state.bundle).map(o=>o.id)),trail=Object.create(null),releases=[];
 for(const t of state.ledger.transactions){
  const plan=t.plan,prev=state.history.get(plan.previousReleaseId),next=state.history.get(t.id);
  ok(prev&&next,'Missing replayed lineage snapshot');
  const before=new Set(p.rows(prev).map(o=>o.id)),after=new Set(p.rows(next).map(o=>o.id));
  const add=(id,action,other=null)=>{(trail[id]??=[]).push({releaseId:t.id,action,other})};
  for(const id of after)if(!before.has(id))add(id,plan.kind==='rollback'?'restored':'published',plan.changes?.find(c=>c.id===id)?.replaces??null);
  for(const id of before)if(!after.has(id))add(id,plan.kind==='rollback'?'removed_by_rollback':'superseded',plan.changes?.find(c=>c.replaces===id)?.id??null);
  releases.push({id:t.id,kind:plan.kind,date:plan.publicationDate,previousReleaseId:plan.previousReleaseId,targetReleaseId:plan.targetReleaseId??null,planSha256:t.planSha256,snapshotSha256:plan.snapshotSha256,batchId:plan.batchId??null,packetSha256:plan.packetSha256??null,review:plan.review?(false?{kind:'ai',pr:plan.review.pullRequest,signerId:plan.review.signer.signerId,headSha:plan.review.headSha,login:plan.review.reviewerLogin,approvedAt:plan.review.reviewedAt}:{pr:plan.review.pullRequest,reviewId:plan.review.reviewId,headSha:plan.review.headSha,login:plan.review.reviewerLogin,approvedAt:plan.review.approvedAt}):null,authorization:t.authorization.kind==='machine-quality-policy'?{kind:'machine',login:'Deterministic machine quality policy',authorizedAt:t.authorization.authorizedAt,auditSha256:t.authorization.auditSha256}:t.authorization.kind==='configured-ai-policy'?{kind:'ai',pr:t.authorization.prNumber,login:'Configured AI policy: '+t.authorization.signerId,authorizedAt:t.authorization.authorizedAt}:{pr:t.authorization.prNumber,commentId:t.authorization.commentId,login:t.authorization.login,authorizedAt:t.authorization.authorizedAt}});
 }
 return {current,trail,releases};
}
function rowProjection({o,q,raw,cross,s,manifest,revision}){
 const r=raw.row,c=cross?.row,k=key(s.code,o.economyId,o.year),suffix=manifest.sourceVersion+'.'+s.code+'.'+o.economyId+'.'+o.year;
 ok(r&&o.id==='OBS.'+suffix&&q.citation.id==='CIT.'+suffix&&q.citation.target.id===o.id&&q.citation.sourceRef===o.sourceRef,'Observation/citation mismatch '+k);
 ok(r.countryiso3code===o.economyId&&Number(r.date)===o.year&&r.value===o.rawValue&&(r.value===null?null:r.value*s.factor)===o.value,'Raw to normalized mismatch '+k);
 ok(q.crosschecked===Boolean(c)&&(!c||c.value===r.value&&c.obs_status===r.obs_status&&c.countryiso3code===r.countryiso3code&&c.date===r.date),'Crosscheck mismatch '+k);
 const ref=manifest.batchId+'/'+s.rawPath+' · '+o.economyId+' ('+r.country.id+') / '+o.year+' · sha256:'+s.rawSha256, url='https://api.worldbank.org/v2/country/'+o.economyId+'/indicator/'+s.code+'?source=2&date='+o.year+'&format=json&footnote=y';
 ok(q.citation.locator.reference===ref&&q.citation.locator.url===url&&q.citation.locator.periodStart===o.periodStart&&q.citation.locator.periodEnd===o.periodEnd,'Citation locator mismatch '+k);
 return [o.economyId,o.year,raw.index,cross?.index??null,o.rawValue,o.value,r.country.id,r.obs_status,r.footnote??'',o.periodStart,o.periodEnd,o.periodBasis,o.membershipSetId,q.grade,revision??null];
}
async function build(){
 const state=await p.verifyReleaseGate(),entries=await etl.catalog();await etl.verifyRegistered(entries);
 const h=history(state),{GOVERNANCE_INDEX:g}=await import('../data/governance-index.js');
 ok(g.ledgerSha256===p.hash(state.ledger)&&g.activeReleaseId===state.activeId,'Governance ledger mismatch');
 const batches=[],files={},allIds=new Set(),models=new Map(),activeClaimRefs=Object.create(null);
 for(const e of entries)models.set(e.id,await readModel(e.id));
 for(const cl of state.bundle.claims)for(const id of cl.observationIds??[])(activeClaimRefs[id]??=[]).push({id:cl.id,citationIds:cl.citationIds});
 for(const e of entries){
  const {manifest}=etl.getRegistered(e),model=models.get(e.id),base='data/imports/'+e.folder+'/',gb=g.batches.find(b=>b.id===e.id);
  ok(gb&&gb.manifestSha256===e.manifestSha256,'Governance batch mismatch');
  let diff=null,changes=new Map(),prior=new Map();
  if(manifest.etlVersion){
   diff=JSON.parse(read(base+'changes.json'));
   ok(models.has(diff.baseline),'Missing ETL baseline');
   for(const o of models.get(diff.baseline).rows)prior.set(key(o.seriesCode,o.economyId,o.year),o);
   for(const c of diff.changes){const k=key(c.series,c.economy,c.year);ok(!changes.has(k),'Duplicate revision key');changes.set(k,c)}
  }
  const series=[];
  for(const s of manifest.series){
   const rows=model.rows.filter(o=>o.seriesCode===s.code),raw=rawIndex(JSON.parse(read(base+s.rawPath)),s.code),cross=s.crosscheck?rawIndex(JSON.parse(read(base+s.crosscheck.path)),s.code):new Map();
   const meta=JSON.parse(read(base+s.metadataPath))[1][0],first=rows[0],lifecycle=Object.create(null);
   const projected=rows.map(o=>{
    const k=key(s.code,o.economyId,o.year),old=prior.get(k),change=changes.get(k);
    const revision=diff?{kind:change?.kind??'unchanged',priorId:old?.id??null,previousRaw:old?.rawValue??null,previousValue:old?.value??null}:null;
    if(diff)ok(revision.kind==='added'?!old:Boolean(old),'ETL revision baseline row mismatch');
    if(diff&&revision.kind==='unchanged')ok(old.rawValue===o.rawValue,'Unchanged revision value differs');
    ok(!allIds.has(o.id),'Duplicate versioned observation id');allIds.add(o.id);
    const t=h.trail[o.id]??[],signals=gb.signals[o.id]??[],claims=activeClaimRefs[o.id]??[];
    if(t.length||signals.length||claims.length)lifecycle[o.id]={state:h.current.has(o.id)?'active':t.length?'historical':'draft',trail:t,signals,claims};
    return rowProjection({o,q:model.quality(o.id),raw:raw.get(k),cross:cross.get(k),s,manifest,revision});
   });
   const body=json({schemaVersion:'1.0.0',policyVersion:POLICY,batchId:e.id,sourceVersion:model.source.version,seriesCode:s.code,rows:projected});
   const digest=sha256(body),rel='data/lineage/'+e.folder+'-'+s.code+'-'+digest.slice(0,16)+'.json';
   ok(Buffer.byteLength(body)<=2*1024*1024,'Lineage shard too large; partition first');files[rel]=body;
   series.push({code:s.code,indicatorId:s.indicatorId,label:s.label,unit:first.unit,rawUnit:s.rawUnit,factor:s.factor,mode:s.proposedStatus,methodologyId:s.methodologyId,scopeKey:s.scopeKey,priceBasis:first.priceBasis,populationScope:s.populationScope,sectorScope:s.sectorScope,sourceOrganization:meta.sourceOrganization,indicatorUrl:s.indicatorUrl,raw:pin(base+s.rawPath),metadata:pin(base+s.metadataPath),crosscheck:s.crosscheck?pin(base+s.crosscheck.path):null,draft:pin(base+'drafts/'+s.code+'.json'),counts:model.series.find(q=>q.code===s.code),shard:{path:rel,sha256:digest,bytes:Buffer.byteLength(body)},lifecycle});
  }
  batches.push({id:e.id,folder:e.folder,source:model.source,manifest:pin(base+'manifest.json'),sourceMetadata:pin(base+manifest.sourceMetadataPath),retrievedAtUtc:model.retrievedAtUtc,economies:manifest.economyIds,firstYear:manifest.firstYear,lastYear:manifest.lastYear,counts:model.counts,series,revision:diff?{baseline:diff.baseline,counts:diff.counts,metadataChanges:diff.metadataChanges.length,file:pin(base+'changes.json')}:null,activeCount:gb.activeIds.length,historicalCount:gb.historicalIds.length});
 }
 ok([...h.current,...Object.keys(h.trail)].every(id=>allIds.has(id)),'Publication lineage contains unregistered observation');
 const index={schemaVersion:'1.0.0',policyVersion:POLICY,scope:'registered WDI snapshots and locally replayed publication ledger; teaching excluded',totals:{batches:batches.length,series:batches.reduce((n,b)=>n+b.series.length,0),observations:allIds.size,citations:allIds.size,sources:new Set(batches.map(b=>b.source.id)).size,missing:batches.reduce((n,b)=>n+b.counts.missing,0),crosschecked:batches.reduce((n,b)=>n+b.counts.crosschecked,0),active:h.current.size,claims:state.bundle.claims.length,transactions:h.releases.length,submissions:g.submissions.length},activeReleaseId:state.activeId,ledger:pin('data/publication-ledger.json'),releases:h.releases,batches};
 const body='// Generated lineage index; read-only. No live authority claim.\nconst LINEAGE_INDEX = '+JSON.stringify(index,null,2)+';\nexport { LINEAGE_INDEX };\n';
 ok(Buffer.byteLength(body)<=8*1024*1024,'Lineage index too large; partition lifecycle');
 files[target]=body;return {index,files};
}
async function main(){const mode=process.argv[2];ok(['--write','--verify'].includes(mode)&&process.argv.length===3,'Use --write or --verify');const {index,files}=await build();for(const [rel,body] of Object.entries(files)){const full=path.join(root,rel);if(mode==='--write'&&(!fs.existsSync(full)||rel===target)){fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,body)}else ok(fs.existsSync(full)&&read(rel).toString('utf8')===body,'Stale or modified lineage projection '+rel)}console.log('Lineage verified: '+index.totals.observations+' versioned observations, '+index.totals.citations+' citations, '+index.totals.series+' partitions, '+index.totals.transactions+' locally replayed transactions. No live authority claim.')}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={build,history,rawIndex,rowProjection,key,POLICY};

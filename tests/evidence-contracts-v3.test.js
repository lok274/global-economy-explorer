// Offline contract fixtures. Only the existing five-row publication is replayed.
// Synthetic context digests exercise shape and graph checks, never eligibility.
const assert=require('node:assert/strict');
const {read}=require('../scripts/site-manifest');
const {verifyGate}=require('../scripts/publication/reference-engine');
const {registered}=require('../scripts/publication/machine-engine');
const {referenceRecord}=require('../scripts/publication/source-published-policy');
const {hash}=require('../scripts/publication/pipeline');
const rules=require('../scripts/publication/series-policy-registry.json');

(async()=>{
  const v2=await import('../data/evidence-contracts-v2.js');
  const snapshot=JSON.stringify(v2.evidenceJsonSchema());
  const {EVIDENCE_CONTRACT_VERSION:version,compileEvidenceBundle,evidenceContext,evidenceJsonSchema,referenceMeasureFor}=await import('../data/evidence-contracts-v3.js');
  const {compileVersionedEvidence}=await import('../data/evidence-active-router.js');
  const context=evidenceContext(),compile=b=>compileEvidenceBundle(b,context);
  assert.equal(version,'3.0.0');
  assert.equal(referenceMeasureFor('FP.CPI.TOTL.ZG'),null);
  const schema=evidenceJsonSchema();
  assert.equal(JSON.stringify(schema,null,2)+'\n',read('schemas/contracts/evidence-bundle/3.0.0.schema.json'));
  assert.equal(schema.properties.observations.properties.source_published.maxItems,15);
  const ref=schema.$defs.SourcePublishedObservation;
  assert.deepEqual(ref.properties.referenceMeasure.enum,['nominal_gdp_usd_billions','real_gdp_growth_percent','services_share_percent']);
  ref.required.pop();
  assert(evidenceJsonSchema().$defs.SourcePublishedObservation.required.includes('referenceMeasure'));
  assert.equal(JSON.stringify(v2.evidenceJsonSchema()),snapshot);

  const {bundle:original}=await verifyGate();
  const bundle=structuredClone(original),refs=bundle.observations.source_published;
  for(const r of [bundle,...bundle.sources,...bundle.citations,...refs])r.schemaVersion=version;
  for(const o of refs)o.referenceMeasure=referenceMeasureFor(o.seriesCode);
  assert.equal(compile(bundle).valid,true);
  const {evidence,audit}=await registered(rules.batchId,'all');
  const audits=new Map(audit.rows.map(row=>[row.id,row]));
  for(const draft of evidence.drafts){
    const {year,seriesCode,economyId}=draft.observation;
    if(year!==2024||!Object.hasOwn(rules.nationalAccounts,economyId)||rules.series[seriesCode].referenceRule!=='reference-preview')continue;
    const decision={...audits.get(draft.id),periodState:'reference-period-qualified',scopeContextSha256:hash(['fixture-period',draft.id]),
      rightsState:'redistribution-proof-unresolved',rightsProofSha256:null};
    const o=referenceRecord(draft,null,decision,hash(['fixture-source',draft.id]));
    refs.push({...o,schemaVersion:version,referenceMeasure:referenceMeasureFor(seriesCode)});
    bundle.citations.push({...draft.citation,schemaVersion:version});
  }
  assert.equal(refs.length,15);
  assert(refs.some(o=>o.indicatorId==='gdp_growth'&&o.value<0));
  const legacy=structuredClone(require('../examples/evidence-bundle.synthetic.json'));
  legacy.observations.source_published=[];
  for(const r of [legacy,...legacy.sources,...legacy.citations,...legacy.claims,...legacy.observations.reported])r.schemaVersion=version;
  assert(compileEvidenceBundle(legacy,{...context,catalog:{[legacy.sources[0].catalogId]:{}}}).valid);
  const before=hash(bundle),result=compile(bundle);
  assert(result.valid,JSON.stringify(result.issues));
  assert.equal(hash(bundle),before);
  assert.deepEqual(result.observations.source_published.map(o=>o.id),original.observations.source_published.map(o=>o.id));
  assert(result.observations.source_published.every(o=>o.referenceMeasure==='nominal_gdp_usd_billions'&&o.contractVersion===version&&o.schemaVersion===version));
  assert.equal(result.citations.length,5);
  assert.equal(result.sources.length,1);
  for(const mode of ['reported','estimate','forecast'])assert.deepEqual(result.observations[mode],[]);
  assert.deepEqual(result.claims,[]);
  assert(!compileVersionedEvidence(bundle,context).valid);
  assert(!v2.compileEvidenceBundle(bundle,context).valid);
  assert(v2.compileEvidenceBundle(original,context).valid);

  function trial(indicator,edit,expected=false){
    const b=structuredClone(bundle),rows=b.observations.source_published;
    const o=rows.find(o=>o.indicatorId===indicator&&o.economyId==='IND');
    const c=b.citations.find(c=>c.id===o.primaryCitationId);
    edit(o,c,b);
    const actual=compile(b);
    assert.equal(actual.valid,expected,edit.toString()+' '+JSON.stringify(actual.issues));
    if(!expected){
      assert(actual.issues.length>0);
      assert.deepEqual(actual.observations,{reported:[],estimate:[],forecast:[],source_published:[]});
      assert.deepEqual([...actual.sources,...actual.citations,...actual.claims],[]);
    }
  }
  for(const edit of [
    o=>delete o.referenceMeasure,
    o=>o.referenceMeasure='services_share_percent',
    o=>o.schemaVersion='2.0.0',
    o=>o.seriesCode='FP.CPI.TOTL.ZG',
    o=>o.definitionId='gdp_nominal',
    o=>o.year=2025,
    o=>o.sourceStatus='F',
    o=>o.originalDraftStatus='estimate',
    o=>o.usage='reported',
    o=>o.classificationLabel='實績',
    o=>o.currency='USD',
    o=>o.rawUnit='美元',
    o=>o.scale='十億美元',
    o=>o.priceBasis='現價',
    o=>o.transformation.factor=0.01,
    o=>o.transformation.kind='multiply',
    o=>o.rawValue+=0.01,
    o=>o.value=o.rawValue=Infinity,
    o=>o.value=o.rawValue=null,
    o=>o.methodologyId='wdi_na_current_usd',
    o=>o.baseYear=null,
    o=>o.scopeKey='wdi_domestic_services_share',
    o=>o.periodBasis='calendar',
    o=>o.periodNote='unverified period',
    o=>o.status='reported',
    (o,c)=>o.periodEnd=c.locator.periodEnd='2024-12-31',
    o=>o.periodQualification='aggregate-membership-unresolved',
    o=>o.scopeContextSha256=null,
    o=>o.membershipSetId='EUU',
    o=>o.rightsKey=refs[0].rightsKey,
    o=>o.rightsProofSha256=refs[0].rightsProofSha256,
    o=>o.registeredCitationSha256='',
    (o,c)=>c.locator.sourceEconomyCode='IDN',
    (o,c)=>c.locator.url='https://example.com/',
    (o,c)=>c.evidenceNote='Missing attribution',
    (o,c,b)=>b.sources[0].publisher='Unknown publisher',
    (o,c,b)=>b.sources[0].rights.termsUrl='https://example.com/',
    (o,c,b)=>b.claims.push({...legacy.claims[0],observationIds:[o.id]}),
    (o,c,b)=>b.observations.reported.push(legacy.observations.reported[0]),
    (o,c)=>c.target.id=refs[0].id,
    (o,c)=>c.publicationStatus='published',
    (o,c)=>o.review=c.review=refs[0].review,
    (o,c,b)=>b.sources[0].version='unregistered',
    (o,c,b)=>b.citations.splice(b.citations.indexOf(c),1),
    (o,c,b)=>b.observations.source_published.push({...o,id:'excess'}),
    (o,c,b)=>b.observations.reported.push({...o,status:'reported'}),
    (o,c,b)=>{
      for(const r of [...b.observations.source_published,...b.citations]){
        if(r.publicationStatus!=='draft')continue;
        r.publicationStatus='published';r.publishedAt=refs[0].publishedAt;r.review=refs[0].review;
        if(r.status==='source_published'){
          r.rightsQualification='exact-redistribution-proof-qualified';
          r.rightsProofSha256=refs[0].rightsProofSha256;
        }
      }
    }
  ])trial('gdp_growth',edit);
  const withValue=n=>(o,c)=>{
    c.evidenceNote=c.evidenceNote.replace('value='+o.rawValue,'value='+n);
    o.rawValue=o.value=n;
  };
  trial('gdp_growth',withValue(-1.25),true);
  for(const n of [0,100,-1,101])trial('services_share',withValue(n),n>=0&&n<=100);
  // The pinned v2 compiler rejects missing historical review and publication order violations.
  trial('gdp_nominal',o=>o.review=null);
  trial('gdp_nominal',(o,c)=>c.publishedAt='2024-01-01');
  trial('gdp_nominal',o=>o.transformation.factor=1);
  trial('gdp_nominal',o=>o.rightsProofSha256=hash('unregistered rights'));
  trial('gdp_nominal',o=>{o.rawValue=-1;o.value=-1e-9});
  console.log('Draft v3 validated 15 references, projected only 5 historical GDP rows and rejected invalid graph and rights changes.');
})().catch(e=>{console.error(e);process.exitCode=1});

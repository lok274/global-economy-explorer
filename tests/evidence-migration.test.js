const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {verify,executeDemo,restoreDemo}=require('../scripts/evidence-migration');
const {root,read,htmlEntries,reachableModuleGraph}=require('../scripts/site-manifest');
const {classify}=require('../scripts/security/classification'),{PAGES}=require('../scripts/security-framework');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(fn,re)=>{assert.throws(fn,re);n++},reject=async(fn,re)=>{await assert.rejects(fn,re);n++};
 const {compileVersionedEvidence,READABLE_EVIDENCE_VERSIONS,ACTIVE_EVIDENCE_RUNTIME_VERSION}=await import('../data/evidence-version-router.js');
 const {evidenceContext,compileEvidenceBundle}=await import('../data/evidence-contracts.js');
 const {rehearsal,verifyRehearsal,syntheticEngine}=await import('../migration/demo.js');
 const {syntheticBundle}=await import('../migration/fixture.js');
 const {canonicalJson,clone,digest,parseInput,createMigrationEngine,LIMIT_BYTES}=await import('../migration/engine.js');
 const {inspectBytes}=await import('../migration/inspection.js');
 const enc=x=>new TextEncoder().encode(x),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 eq((await verify()).registeredVersions,['1.0.0','2.0.0']);eq(READABLE_EVIDENCE_VERSIONS,['1.0.0']);eq(ACTIVE_EVIDENCE_RUNTIME_VERSION,'1.0.0');
 const empty={schemaVersion:'1.0.0',sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}};
 const context=evidenceContext();eq(compileVersionedEvidence(empty,context),compileEvidenceBundle(empty,context));
 for(const input of [null,[],{},'1.0.0',{...empty,schemaVersion:'2.0.0'},{...empty,schemaVersion:'__proto__'},Object.create({schemaVersion:'1.0.0'})]){
  const p=compileVersionedEvidence(input,context);eq(p.valid,false);eq(p.issues[0].code,'unsupported_contract_version');eq(p.observations.reported,[]);
 }
 const {createEvidenceRepository,evidenceRepository}=await import('../data/repositories/evidence.js');
 eq(createEvidenceRepository(()=>({...empty,schemaVersion:'2.0.0'}),context).publication().valid,false);eq(evidenceRepository.publication().valid,true);
 const {readModel}=require('../scripts/review/packet');
 const {listWdiBatches}=await import('../data/repositories/staging.js');
 for(const b of listWdiBatches()){const model=await readModel(b.id);eq(model.rows.length,715);ok(model.rows.every(o=>o.schemaVersion==='1.0.0'&&o.publicationStatus==='draft'));}
 const {up,back}=await verifyRehearsal();
 eq(up.report.status,'passed');eq(up.report.fromVersion,'1.0.0');eq(up.report.toVersion,'2.0.0');eq(up.report.scope,'synthetic-migration-rehearsal-only');eq(up.report.before,up.report.after);
 eq(up.report.before.observations,{reported:{records:2,zero:1,missing:1},estimate:{records:1,zero:0,missing:0},forecast:{records:1,zero:0,missing:0}});
 eq(up.report.before.sources,1);eq(up.report.before.citations,5);eq(up.report.before.claims,1);
 ok(up.report.inputSha256!==up.report.outputSha256);eq(up.report.inputSha256,await digest(up.input));eq(up.report.outputSha256,await digest(up.candidate));eq(up.report.semanticSha256,back.report.semanticSha256);
 eq(up.candidate.sources[0].sourceLanguage,up.input.sources[0].language);ok(!Object.hasOwn(up.candidate.sources[0],'language'));
 for(const m of ['reported','estimate','forecast'])for(const [i,o] of up.candidate.observations[m].entries()){eq(o.schemaVersion,'2.0.0');eq(o.qualityAnnotations,up.input.observations[m][i].qualityNotes);ok(!Object.hasOwn(o,'qualityNotes'));eq(o.value,up.input.observations[m][i].value);eq(o.citationIds,up.input.observations[m][i].citationIds);}
 eq(canonicalJson(back.candidate),canonicalJson(up.input));eq(canonicalJson(up.candidate),canonicalJson(back.input));
 eq(compileVersionedEvidence(up.candidate,context).valid,false);eq(compileVersionedEvidence(up.input,context).valid,false); // synthetic catalogue never registered
 const same=await rehearsal('identity');eq(same.report.steps.length,0);eq(same.report.inputSha256,same.report.outputSha256);
 await reject(()=>rehearsal('mixed-version'),/rejected/);await reject(()=>rehearsal('broken-reference'),/rejected/);await reject(()=>rehearsal('random'),/Unknown/);
 const bad=syntheticBundle();bad.sources[0].publicationStatus='published';await reject(()=>syntheticEngine.dryRun(bad,'2.0.0'),/not_synthetic_draft/);
 const conflict=clone(up.candidate);conflict.sources[0].language='en';await reject(()=>syntheticEngine.dryRun(conflict,'1.0.0'),/invalid_v2_shape/);
 const wrong=clone(up.candidate);wrong.observations.reported[0].qualityAnnotations=4;await reject(()=>syntheticEngine.dryRun(wrong,'1.0.0'),/rejected/);
 const dangling=syntheticBundle();dangling.claims[0].observationIds=['OBS.TEST.NOT_FOUND'];await reject(()=>syntheticEngine.dryRun(dangling,'2.0.0'),/rejected/);
 await reject(()=>syntheticEngine.dryRun(up.input,'3.0.0'),/Unsupported/);await reject(()=>syntheticEngine.dryRun(up.input,'v2'),/valid source/);
 eq(syntheticEngine.plan('1.0.0','2.0.0'),[{id:'demo-rename-fields-v1-v2',from:'1.0.0',to:'2.0.0'}]);
 const simpleVersions=['1.0.0','2.0.0','3.0.0','4.0.0'].map(version=>({version,validate:b=>({valid:b.schemaVersion===version}),normalize:b=>({...b,schemaVersion:'1.0.0'})}));
 const adapter=(from,to,fn=b=>({...b,schemaVersion:to}))=>({id:'x-'+from+'-'+to,from,to,transform:fn});
 const mult=createMigrationEngine({versions:simpleVersions,scope:'test-only',adapters:[adapter('1.0.0','2.0.0'),adapter('2.0.0','3.0.0')]});
 eq((await mult.dryRun(empty,'3.0.0')).report.steps.length,2);await reject(()=>mult.dryRun(empty,'4.0.0'),/No registered/);
 const ambiguous=createMigrationEngine({versions:simpleVersions,scope:'test-only',adapters:[adapter('1.0.0','2.0.0'),adapter('1.0.0','3.0.0'),adapter('2.0.0','4.0.0'),adapter('3.0.0','4.0.0')]});
 throws(()=>ambiguous.plan('1.0.0','4.0.0'),/Ambiguous/);
 const changed=createMigrationEngine({versions:simpleVersions,scope:'test-only',adapters:[adapter('1.0.0','2.0.0',b=>({...b,schemaVersion:'2.0.0',observations:{...b.observations,reported:[]}}))]});
 // Use actual synthetic rows in the generic engine to prove valid-shaped content loss is rejected.
 await reject(()=>changed.dryRun(up.input,'2.0.0'),/changed evidence semantics/);
 const coercion=createMigrationEngine({versions:simpleVersions,scope:'test-only',adapters:[adapter('1.0.0','2.0.0',b=>{b.schemaVersion='2.0.0';b.observations.reported[1].value=0;b.observations.reported[1].rawValue=0;return b})]});
 await reject(()=>coercion.dryRun(up.input,'2.0.0'),/changed evidence semantics/);eq(up.input.observations.reported[1].value,null);
 throws(()=>createMigrationEngine({versions:simpleVersions,scope:'test',adapters:[adapter('1.0.0','2.0.0'),adapter('1.0.0','2.0.0')]}),/Invalid adapter|Duplicate/);
 throws(()=>canonicalJson({x:NaN}),/Non-finite/);throws(()=>canonicalJson({x:undefined}),/JSON/);
 throws(()=>parseInput('{"a":1,"a":2}'),/Duplicate/);throws(()=>parseInput('{"a":1,"\\u0061":2}'),/Duplicate/);
 throws(()=>parseInput('{"__proto__":{}}'),/Unsafe/);throws(()=>parseInput('['.repeat(45)+']'.repeat(45)),/complexity/);
 throws(()=>canonicalJson(new Array(1)),/Sparse/);let readGetter=false;const getter={get x(){readGetter=true;return 1}};
 throws(()=>canonicalJson(getter),/Accessor/);eq(readGetter,false);
 const array=[1];Object.defineProperty(array,'0',{get(){readGetter=true;return 1},enumerable:true});throws(()=>canonicalJson(array),/accessor/i);eq(readGetter,false);
 eq(canonicalJson({b:1,a:[null,0,-2]}),'{"a":[null,0,-2],"b":1}');
 const inspected=await inspectBytes(enc(JSON.stringify(empty)));eq(inspected.status,'valid');eq(inspected.counts.sources,0);eq(inspected.notPublication,true);
 eq(inspected.byteSha256,hash(Buffer.from(JSON.stringify(empty))));eq((await inspectBytes(enc(JSON.stringify(up.candidate)))).status,'blocked');
 eq((await inspectBytes(enc('{"schemaVersion":"1.0.0","schemaVersion":"2.0.0"}'))).issues[0].code,'invalid_json_or_limits');eq((await inspectBytes(Uint8Array.from([255]))).status,'blocked');
 await reject(()=>inspectBytes(new Uint8Array(LIMIT_BYTES+1)),/4 MiB/);
 // Actual file writes to disposable outside-repo directories, no production writes.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'migration-rehearsal-test-'));
 try{
  const run=path.join(tmp,'run'),restored=path.join(tmp,'restored');
  const res=await executeDemo('upgrade',run);eq(res.manifest.scope,'synthetic-migration-rehearsal-only');eq(fs.readdirSync(run).sort(),['READY','candidate.json','manifest.json','original.json','report.json']);
  const before=fs.readFileSync(path.join(run,'original.json')),candidate=fs.readFileSync(path.join(run,'candidate.json'));
  const rec=await restoreDemo(run,restored);eq(rec.restoredSha256,hash(before));eq(fs.readFileSync(path.join(restored,'restored-original.json')),before);
  eq(fs.readFileSync(path.join(run,'original.json')),before);eq(fs.readFileSync(path.join(run,'candidate.json')),candidate);
  await reject(()=>executeDemo('upgrade',run),/EEXIST/);await reject(()=>restoreDemo(run,restored),/EEXIST/);
  await reject(()=>executeDemo('upgrade',path.join(root,'should-not-exist')),/outside/);ok(!fs.existsSync(path.join(root,'should-not-exist')));
  await reject(()=>executeDemo('real',path.join(tmp,'bad')),/explicit/);
  fs.appendFileSync(path.join(run,'candidate.json'),' ');await reject(()=>restoreDemo(run,path.join(tmp,'tampered')),/Artifact mismatch/);ok(!fs.existsSync(path.join(tmp,'tampered')));
  fs.writeFileSync(path.join(run,'candidate.json'),candidate);fs.unlinkSync(path.join(run,'READY'));await reject(()=>restoreDemo(run,path.join(tmp,'partial')),/Missing/);
  const down=path.join(tmp,'down');await executeDemo('downgrade',down);await restoreDemo(down,path.join(tmp,'downrestore'));
  const outsideOriginal=fs.readFileSync(path.join(down,'original.json'));fs.unlinkSync(path.join(down,'original.json'));const fake=path.join(tmp,'fake');fs.writeFileSync(fake,outsideOriginal);fs.symlinkSync(fake,path.join(down,'original.json'));await reject(()=>restoreDemo(down,path.join(tmp,'symlink')),/symlink/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
 eq(htmlEntries(read('migration.html'))[0].file,'migration/console.js');ok(PAGES.includes('migration.html'));eq(classify('data/evidence-version-router.js'),'public-contract');eq(classify('migration-output/run/original.json'),'private-never-commit');
 const graph=reachableModuleGraph('migration/console.js');ok(graph.includes('migration/demo.js'));ok(graph.every(f=>! /partitions\/|evidence-registry|official-observations|wdi-core-staging|\/imports\//.test(f)));
 for(const entry of ['app/core/bootstrap.js','wdi-review.js','governance/console.js','contracts/console.js','monitoring/console.js','security/console.js','lineage/console.js','metadata/console.js'])ok(!reachableModuleGraph(entry).some(x=>x.startsWith('migration/')));
 // Minimal DOM controller harness; no claim of visual browser validation.
 class FakeNode{constructor(tag='div'){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.hidden=false;this.value='';this.files=[];this.disabled=false;}
  append(...a){this.children.push(...a);} replaceChildren(...a){this.children=a;} addEventListener(k,fn){this.handlers[k]=fn;} async fire(k){await this.handlers[k]?.();} click(){return this.fire('click');}}
 const dom=new Map([...read('migration.html').matchAll(/<([a-z]+)[^>]*? id="([^"]+)"[^>]*>/g)].map(m=>[m[2],new FakeNode(m[1])]));
 global.document={getElementById:k=>dom.get(k),createElement:t=>new FakeNode(t)};await import('../migration/console.js');
 const get=k=>dom.get(k),txt=e=>e.textContent+' '+e.children.map(txt).join(' ');
 eq(get('active-version').textContent,'1.0.0');eq(get('route-list').children.length,2);
 get('scenario').value='upgrade';await get('dry-run').fire('click');eq(get('run-result').hidden,false);ok(txt(get('run-result')).includes('語意保持一致'));ok(!get('export-rehearsal').hidden);
 get('scenario').value='mixed-version';await get('scenario').fire('change');await get('dry-run').fire('click');ok(txt(get('run-result')).includes('封鎖'));ok(!txt(get('run-result')).includes('語意保持一致'));
 await get('reset-run').fire('click');eq(get('run-result').hidden,true);
 const data=enc(JSON.stringify(empty));get('bundle-file').files=[{size:data.length,arrayBuffer:async()=>data.buffer}];await get('inspect').fire('click');eq(get('inspect-result').hidden,false);ok(txt(get('inspect-result')).includes('通過現行版本'));
 get('bundle-file').files=[{size:LIMIT_BYTES+1}];await get('inspect').fire('click');ok(get('inspect-result').hidden);ok(get('inspect-status').textContent.includes('4 MiB'));
 console.log('Evidence migration: '+n+' assertions passed; real v1 router, synthetic bidirectional migration and exact isolated restoration only.');
})().catch(e=>{console.error(e.stack);process.exitCode=1});

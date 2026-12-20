const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),m=require('../scripts/publication/machine-engine'),q=require('../scripts/publication/machine-quality'),rules=require('../scripts/publication/machine-policy'),io=require('../scripts/publication/private-candidate');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++},throws=(f,r)=>{assert.throws(f,r);n++};
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const pilot=await m.audit('pilot'),all=await m.audit('all');
 eq(pilot.counts,{selected:13,eligible:0,blocked:13,missing:0,unspecified:13,reported:0,estimate:0,forecast:0});
 eq(all.counts,{selected:715,eligible:0,blocked:715,missing:3,unspecified:712,reported:0,estimate:0,forecast:0});
 eq(pilot,await m.audit('pilot'));
 eq(['','A','E','f',' F','F'].map(x=>rules.classify(0,x)),['unspecified','unspecified','unspecified','unspecified','unspecified','forecast']);eq(rules.classify(null,'F'),'missing');eq(rules.classify(Infinity,'F'),'unspecified');
 const spec={kind:'promote',scope:'pilot',baseSha:'a'.repeat(40),publicationDate:'2026-12-18',targetReleaseId:null};
 const blocked=await m.prepare(spec);eq(blocked.status,'blocked');eq(blocked.transaction,null);eq(blocked.files,{});eq(await m.verify(blocked),blocked);
 const edited=structuredClone(blocked);edited.audit.rows[0].eligible=true;edited.candidateSha256=p.hash(edited);await reject(()=>m.verify(edited),/tampered/);
 await reject(()=>m.prepare({...spec,baseSha:'x'}),/base SHA/);
 await reject(()=>m.prepare({...spec,publicationDate:'2026-02-30'}),/date/);
 await reject(()=>m.prepare({...spec,scope:'anything'}),/scope/);
 await reject(()=>m.prepare({...spec,kind:'rollback',scope:null,targetReleaseId:null}),/rollback target/);
 await reject(()=>p.replay({schemaVersion:'1.0.0',transactions:[{plan:{policy:'wdi-publication-1'}}]}),/retired/i);
 // Synthetic positive fixture ONLY in memory. The original registered raw evidence is not altered.
 const e=structuredClone(await q.registeredEvidence(pilot.batchId,[pilot.rows.find(r=>r.id.includes('.USA.')).id]));
 const r=e.rows[0],d=e.drafts[0];r.primary.obsStatus='F';r.second.obsStatus='F';r.machine.footnoteStatus='match';r.observationSha256=p.hash(d.observation);
 const k=rules.keysFor(e,r,d),proof={documentUrl:'https://data.worldbank.org/summary-terms-of-use',documentSha256:p.hash('synthetic only'),evidenceNote:'Synthetic fixture only'};
 const mock={...rules.RULES,rights:[{...proof,key:k.rightsKey,redistribution:'permitted'}],scope:[{...proof,key:k.scopeKey,exactPeriodAndScope:true}]};
 const a=m.auditEvidence(e,mock);eq(a.counts.eligible,1);eq(a.rows[0].classification,'forecast');
 const plan=await m.promote(m.genesis(),e,a,spec.baseSha,spec.publicationDate),next=m.append(m.genesis(),plan);
 eq(p.counts(next.bundle),{reported:0,estimate:0,forecast:1});eq(plan.transaction.authorization.kind,'machine-quality-policy');eq(plan.transaction.packetBase64,null);
 ok(next.bundle.observations.forecast[0].review.reviewer.startsWith('Machine quality policy'));
 ok(p.generated(next)['data/partitions/published/forecast.js'].includes(d.id));
 await reject(()=>p.replay(next.ledger),/Incomplete machine eligibility|reconstruction/);
 await reject(()=>m.promote(next,e,a,spec.baseSha,spec.publicationDate),/already active/);
 const restore=await m.rollback(next,null,'b'.repeat(40),spec.publicationDate),restored=m.append(next,restore);
 eq(p.counts(restored.bundle),{reported:0,estimate:0,forecast:0});eq(restored.history.size,3);eq(restore.transaction.plan.targetReleaseId,null);eq(p.hash(restored.bundle),p.hash(state.bundle));
 await reject(()=>m.rollback(next,next.activeId,spec.baseSha,spec.publicationDate),/rollback target/);
 const unqualified=m.auditEvidence(e,rules.RULES);eq(unqualified.counts.eligible,0);
 await reject(()=>m.promote(m.genesis(),e,unqualified,spec.baseSha,spec.publicationDate),/Incomplete/);
 for(const test of [
  x=>x.rows[0].machine.secondValueAndStatusMatch=false,
  x=>x.rows[0].machine.footnoteStatus='different',
  x=>{x.rows[0].machine.footnoteStatus='not-independently-returned';x.rows[0].primary.footnote='unverified note'},
  x=>x.rows[0].machine.exactRawRow=false,
  x=>x.sourceMetadataAfterSha256=null,
  x=>x.drafts[0].grade='B',
  x=>x.rows[0].primary.obsStatus='E',
  x=>x.drafts[0].observation.periodBasis='fiscal',
  x=>x.drafts[0].observation.membershipSetId='aggregate'
 ]){const bad=structuredClone(e);test(bad);eq(m.auditEvidence(bad,mock).counts.eligible,0)}
 const g=require('../scripts/governance-index');const projection=g.projection(next,[{entry:{id:e.batchId,folder:'fixture',manifestSha256:e.manifestSha256},manifest:{series:[{code:d.observation.seriesCode,label:'fixture'}],economyIds:['USA']},model:{rows:[d.observation],key:{sourceVersion:e.sourceVersion},source:e.source,series:[{code:d.observation.seriesCode}],retrievedAtUtc:e.retrievedAtUtc,counts:{}},revision:null}],[]);
 eq(projection.snapshot.releases[0].authorization.kind,'machine');eq(projection.snapshot.releases[0].review,null);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage55-'));
 try{
  const output=path.join(dir,'candidate.json');io.write(output,blocked);eq(io.read(output),blocked);throws(()=>io.write(output,blocked),/EEXIST/);
  const dest=path.join(dir,'symlink.json');fs.symlinkSync(output,dest);throws(()=>io.read(dest),/symlink|Invalid|ELOOP/);throws(()=>io.write(dest,blocked),/EEXIST/);
  throws(()=>io.write(path.join(p.root,'candidate.json'),blocked),/outside/);
  const cli=spawnSync(process.execPath,['scripts/wdi-publication.js','engine-verify',output],{cwd:p.root,encoding:'utf8'});eq(cli.status,0);eq(JSON.parse(cli.stdout).status,'blocked');
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 55 machine publication engine: '+n+' checks passed; actual batch fully blocked, synthetic forecast promotion and rollback, no formal writes.');
})().catch(e=>{console.error(e);process.exitCode=1});

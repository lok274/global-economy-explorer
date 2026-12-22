const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {verifyIndex,renderIndex,gitRecords}=require('../scripts/change-management'),{classify}=require('../scripts/security/classification'),{isImmutable}=require('../scripts/security-framework'),{htmlEntries,read,reachableModuleGraph}=require('../scripts/site-manifest');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(f,p)=>{assert.throws(f,p);n++},reject=async(f,p)=>{await assert.rejects(f,p);n++};
 const {createReport,computeImpact,validateReport,immutable}=await import('../changes/impact.js'),{planReference,incidentReference,append,replay,seal,validateJournal,verifyPrefix,MAX_BYTES}=await import('../changes/journal.js'),{mountChangeConsole,loadJSON}=await import('../changes/console.js');
 const index=await verifyIndex();eq(index.pages.length,18);ok(index.edges.some(([from,ds])=>from==='changes/console.js'&&ds.includes('changes/journal.js')));
 const rec=(path,status='M')=>({path,status});
 // The compact generated representation must reconstruct exactly the logical index,
 // including every edge and owner. No new maintenance allowlist is kept by hand.
 const {IMPACT_INDEX}=await import('../changes/impact-index.js'),{scopeFiles}=require('../scripts/acceptance-release'),{mayPublish}=require('../scripts/security/classification');
 eq(IMPACT_INDEX,index);ok(renderIndex(index).length<JSON.stringify(index).length);
 throws(()=>renderIndex({...index,edges:[['unknown-endpoint.js',[]]]}),/endpoint missing/);
 const known=new Map(index.files.map(([p,...row])=>[p,row]));
 for(const p of scopeFiles().filter(p=>(/^(?:docs|scripts|tests)\//.test(p)||/^\.github\/workflows\/[a-z0-9-]+\.yml$/.test(p))&&mayPublish(p)))ok(known.has(p));
 eq(new Set(index.files.map(r=>r[0])).size,index.files.length);
 const allChecks=['tests','rollback','security','data','deployment','affected-pages'];
 // Stage 91's three real false unknowns become known without lowering script/test gates.
 const stage91=await createReport(['docs/accessibility-management.md','scripts/browser-quality.js','tests/accessibility-management.test.js'].map(p=>rec(p)));
 eq(stage91.impact.unknownPaths,[]);eq(stage91.impact.risk,'high');eq(stage91.impact.requiredChecks,allChecks);eq(stage91.impact.affectedPages,index.pages);
 const guide=await createReport([rec('docs/accessibility-management.md')]);eq(guide.impact.risk,'low');eq(guide.impact.affectedPages,[]);eq(guide.impact.requiredChecks,['tests','rollback']);
 for(const p of ['scripts/browser-quality.js','tests/accessibility-management.test.js','docs/runtime-retention.json','.github/workflows/research-validation.yml']){
  const r=await createReport([rec(p)]);eq(r.impact.unknownPaths,[]);eq(r.impact.risk,'high');eq(r.impact.requiredChecks,allChecks);eq(r.impact.affectedPages,index.pages);
 }
 for(const p of ['docs/not-in-scope.md','scripts/not-in-scope.js','tests/not-in-scope.test.js','.github/workflows/not-in-scope.yml']){
  const r=await createReport([rec(p,'A')]);eq(r.impact.unknownPaths,[p]);eq(r.impact.risk,'high');eq(r.impact.requiredChecks,allChecks);eq(r.impact.affectedPages,index.pages);
 }
 for(const p of ['docs/accessibility-management.md','scripts/browser-quality.js','tests/accessibility-management.test.js']){
  const r=await createReport([rec(p,'D')]);eq(r.impact.unknownPaths,[p]);eq(r.impact.requiredChecks,allChecks);eq(r.impact.affectedPages,index.pages);
 }
 for(const status of ['M','D']){
  const p='runtime/changes-'+'a'.repeat(24)+'/changes/console.js',r=await createReport([rec(p,status)]);eq(r.impact.protectedChanges,[p]);eq(r.impact.risk,'high');
 }
 eq(await validateReport(stage91),stage91);
 const low=await createReport([rec('docs/change-management.md')]);eq(low.impact.risk,'low');eq(low.impact.affectedPages,[]);
 const med=await createReport([rec('changes.css')]);eq(med.impact.risk,'medium');eq(med.impact.affectedPages,['changes.html']);
 const shared=await createReport([rec('incidents/journal.js')]);eq(shared.impact.risk,'high');ok(shared.impact.affectedPages.includes('changes.html'));ok(shared.impact.affectedPages.includes('incidents.html'));
 const high=await createReport([rec('data/acceptance-release.js')]);eq(high.impact.risk,'high');ok(high.impact.requiredChecks.includes('security'));ok(high.impact.requiredChecks.includes('data'));
 const unknown=await createReport([rec('app/unknown.js','D')]);eq(unknown.impact.affectedPages,index.pages);eq(unknown.impact.unknownPaths,['app/unknown.js']);ok(unknown.impact.requiredChecks.includes('data'));ok(unknown.impact.requiredChecks.includes('deployment'));
 const blocked=await createReport([rec('data/imports/example/manifest.json')]);eq(blocked.impact.protectedChanges,['data/imports/example/manifest.json']);await reject(()=>planReference(blocked),/受保護/);
 const runtime=await createReport([rec('runtime/changes-'+'a'.repeat(24)+'/changes/console.js','A')]);eq(runtime.impact.protectedChanges,[]);eq(runtime.impact.affectedPages,['changes.html']);
 for(const f of ['runtime/example/file.js','schemas/contracts/evidence-bundle/x.json','data/lineage/x.json','docs/change-management.md','data/configuration/releases/x.json'])eq(immutable(f),isImmutable(f));
 throws(()=>computeImpact([rec('../private.json')]),/路徑/);throws(()=>computeImpact([rec('change-output/impact.json')]),/路徑/);throws(()=>computeImpact([rec('docs/change-workspace.json')]),/路徑/);throws(()=>computeImpact([rec('changes.css'),rec('changes.css')]),/路徑/);
 eq(await validateReport(med),med);await reject(()=>validateReport({...med,scope:'scope-'+'0'.repeat(16)}),/不一致/);await reject(()=>validateReport({...med,impact:{...med.impact,risk:'low'}}),/不一致/);
 const plan=await planReference(high),lp=await planReference(low);
 const ts='2026-01-01T00:00:00.000Z',id='CHG-0001',newChange={title:'Synthetic change',requester:'fixture-op',kind:'emergency',reason:'Fixture urgency'};
 let events=[];const add=(t,d)=>{events=append(events,t,d,ts);return replay(events)[0]},bad=(t,d,p)=>throws(()=>append(events,t,d,ts),p);
 eq(add('create',newChange).status,'draft');bad('submit',{id},/缺少/);bad('implement',{id,note:'skip'},/尚未/);
 const draft={id,reference:plan,testPlan:'Run fixed profile',rollbackPlan:'Forward recovery rehearsal',window:'Fixture UTC window',incident:null};
 eq(add('plan',draft).revision,1);eq(add('submit',{id}).status,'review');bad('review',{id,reviewer:'FIXTURE-OP',decision:'approve',note:'self'},/獨立/);
 eq(add('review',{id,reviewer:'fixture-review',decision:'reject',note:'Review rejected'}).status,'rejected');eq(add('plan',draft).revision,2);add('submit',{id});eq(add('review',{id,reviewer:'fixture-review',decision:'approve',note:'Reviewed'}).status,'approved');
 bad('plan',draft,/草稿/);bad('precheck',{id,checks:{tests:'pass'},note:'partial'},/所有/);const pass=Object.fromEntries(plan.requiredChecks.map(k=>[k,'pass']));
 eq(add('precheck',{id,checks:pass,note:'Observed precheck'}).status,'ready');eq(add('implement',{id,note:'Recorded implementation only'}).status,'implemented');bad('close',{id,note:'skip'},/未完成/);
 eq(add('postcheck',{id,checks:{...pass,tests:'fail'},note:'Regression failed'}).status,'rollback-required');bad('cancel',{id,note:'skip'},/不可取消/);bad('close',{id,note:'skip'},/未完成/);
 eq(add('rollback',{id,note:'Forward repair recorded'}).status,'rollback-recorded');bad('close',{id,note:'skip'},/未完成/);eq(add('verify-rollback',{id,note:'Verified recovery'}).status,'recovered');eq(add('close',{id,note:'Emergency retrospective'}).status,'closed');
 const journal=await seal(events);eq((await validateJournal(journal))[0].status,'closed');await reject(()=>validateJournal({...journal,sha256:'0'.repeat(64)}),/指紋/);verifyPrefix(events.slice(0,2),events);throws(()=>verifyPrefix(events,events.slice(0,2)),/覆寫/);
 let standard=append([],'create',{...newChange,kind:'standard'},ts);throws(()=>append(standard,'plan',draft,ts),/低風險/);standard=append(standard,'plan',{...draft,reference:lp},ts);standard=append(standard,'submit',{id},ts);standard=append(standard,'review',{id,reviewer:'fixture-review',decision:'approve',note:'Reviewed'},ts);standard=append(standard,'precheck',{id,checks:{tests:'fail',rollback:'pass'},note:'Failed'},ts);eq(replay(standard)[0].status,'rejected');
 const incident=await import('../incidents/journal.js'),inc=await incident.seal(incident.appendEvent([],'incident.create',{title:'Fixture incident',summary:'Synthetic',service:'website',owner:'fixture',impact:1,urgency:1,detectedAt:ts},ts));eq(await incidentReference(inc,'INC-0001'),{id:'INC-0001',journalSha256:inc.sha256});await reject(()=>incidentReference(inc,'INC-9999'),/不存在/);
 // Real git fixture verifies statuses, clean exact checkout, protected and private classification.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'change-git-')),git=(...args)=>execFileSync('git',args,{cwd:tmp,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 try{git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');fs.writeFileSync(path.join(tmp,'README.md'),'old');fs.writeFileSync(path.join(tmp,'agent.md'),'old');git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
 fs.writeFileSync(path.join(tmp,'README.md'),'new');fs.unlinkSync(path.join(tmp,'agent.md'));fs.writeFileSync(path.join(tmp,'changes.css'),'new');git('add','-A');git('commit','-qm','head');const head=git('rev-parse','HEAD');eq(gitRecords(base,head,{cwd:tmp}),[rec('README.md'),rec('agent.md','D'),rec('changes.css','A')]);eq((await createReport(gitRecords(base,head,{cwd:tmp}),{origin:'git-diff',baseCommit:base,headCommit:head})).headCommit,head);throws(()=>gitRecords('HEAD',head,{cwd:tmp}),/full/);
 fs.writeFileSync(path.join(tmp,'README.md'),'dirty');throws(()=>gitRecords(base,head,{cwd:tmp}),/clean/);git('restore','README.md');fs.writeFileSync(path.join(tmp,'change-workspace.json'),'{}');git('add','.');git('commit','-qm','private');throws(()=>gitRecords(head,git('rev-parse','HEAD'),{cwd:tmp}),/unclassified/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 eq(classify('change-output/impact.json'),'private-never-commit');eq(classify('docs/change-workspace-test.json'),'private-never-commit');eq(classify('changes.html'),'public-code');
 // Simulated DOM: report analysis, form mutation, journal export/import and stale rejection.
 class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[];this.dataset={}}append(...e){this.children.push(...e);if(!this.value&&e[0]?.value)this.value=e[0].value}replaceChildren(...x){this.children=x;this.value=x[0]?.value||''}addEventListener(e,f){this.events[e]=f}reset(){}}
 const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},createElement:()=>new El()},get=doc.getElementById;let downloaded;
 const ui=mountChangeConsole(doc,{confirm:()=>true,download:(name,obj)=>{downloaded={name,obj}}});eq(get('count').textContent,'0');get('paths').value='M changes.css';await get('analyze').events.click();eq(get('risk').textContent,'中');get('title').value='Fixture';get('requester').value='fixture';get('kind').value='normal';get('reason').value='Test';await get('create-form').events.submit({preventDefault(){}});eq(ui.state().length,1);await get('export').events.click();eq(downloaded.name,'change-workspace.json');
 get('journal-file').files=[new Blob([JSON.stringify(journal)])];await get('import').events.click();ok(get('workspace-status').textContent.includes('禁止'));await get('clear').events.click();eq(ui.state().length,0);await get('import').events.click();eq(ui.state()[0].status,'closed');await reject(()=>loadJSON(new Blob(['x'.repeat(MAX_BYTES+1)]),MAX_BYTES),/大小/);
 eq(htmlEntries(read('changes.html'))[0].file,'changes/console.js');ok(!reachableModuleGraph('app/core/bootstrap.js').some(f=>f.startsWith('changes/')));ok(read('.github/workflows/research-validation.yml').includes('--analyze-git'));
 console.log('Change management: '+n+' checks passed; static graph, actual Git diff, risk, review and rollback gates, private journal, incident reference and simulated DOM.');
})().catch(e=>{console.error(e);process.exitCode=1});

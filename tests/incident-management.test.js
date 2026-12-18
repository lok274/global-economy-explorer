const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{webcrypto,createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest'),{classify}=require('../scripts/security/classification'),{verifyPolicy}=require('../scripts/incident-management');
const json=x=>JSON.stringify(x,null,2)+'\n',hash=s=>createHash('sha256').update(s).digest('hex');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=a=>{assert.ok(a);n++},throws=(f,p)=>{assert.throws(f,p);n++},reject=async(f,p)=>{await assert.rejects(f,p);n++};
 const {POLICY,priority,MATRIX,MAX_BYTES}=await import('../incidents/policy.js'),{appendEvent,replay,seal,validateJournal,verifyPrefix,responseMetrics}=await import('../incidents/journal.js'),{monitoringReferences,recoveryReferences}=await import('../incidents/evidence.js'),{mountIncidentConsole,readLocal}=await import('../incidents/console.js'),{CRITICAL,assessment}=await import('../recovery/policy.js'),digest=webcrypto.subtle;
 eq((await verifyPolicy()).policy,POLICY);for(let i=1;i<=4;i++)for(let j=1;j<=4;j++)eq(priority(i,j),MATRIX[i-1][j-1]);throws(()=>priority(0,1),/1–4/);throws(()=>priority(1,'2'),/1–4/);
 const T='2026-01-01T00:00:00.000Z',at=m=>new Date(Date.parse(T)+m*60000).toISOString();
 let events=[];const append=(type,data,minute)=>{events=appendEvent(events,type,data,at(minute));return replay(events)},first={title:'Synthetic website incident',summary:'Isolated fixture only',service:'website',owner:'fixture-operator',impact:1,urgency:1,detectedAt:T},problem={title:'Synthetic root cause',summary:'Fixture only',owner:'fixture-owner'};
 throws(()=>appendEvent([],'incident.create',{...first,detectedAt:at(1)},T),/不合法/);
 throws(()=>appendEvent([],'incident.create',{...first,service:'bad'},T),/不合法/);
 throws(()=>appendEvent([],'incident.create',{...first,secret:'unexpected'},T),/欄位/);
 let s=append('incident.create',first,0);const ix=s.incidents[0].id;eq(ix,'INC-0001');eq(s.incidents[0].priority,'P1');eq(s.incidents[0].status,'open');
 const before=await seal(events,{digest});
 throws(()=>appendEvent(events,'incident.resolve',{id:ix,note:'synthetic'},at(1)),/確認/);
 throws(()=>appendEvent(events,'incident.ack',{id:'INC-9999',note:'fixture'},at(1)),/找不到/);
 s=append('incident.ack',{id:ix,note:'fixture acknowledged'},10);eq(s.incidents[0].ackAt,at(10));
 s=append('incident.triage',{id:ix,owner:'fixture-operator',impact:4,urgency:4,note:'reassessed'},12);eq(s.incidents[0].priority,'P4');eq(s.incidents[0].highestPriority,'P1');
 s=append('incident.mitigate',{id:ix,note:'local mitigation'},20);eq(s.incidents[0].status,'mitigated');
 s=append('incident.resolve',{id:ix,note:'fixture resolved'},30);eq(s.incidents[0].status,'resolved');throws(()=>appendEvent(events,'incident.close',{id:ix,note:'skip'},at(31)),/P1\/P2/);
 s=append('problem.create',problem,32);const px=s.problems[0].id;
 s=append('problem.link',{id:px,incidentId:ix,note:'fixture correlation'},33);eq(s.incidents[0].problemId,px);throws(()=>appendEvent(events,'problem.link',{id:px,incidentId:ix,note:'duplicate'},at(34)),/未連結/);
 throws(()=>appendEvent(events,'problem.close',{id:px,note:'skip'},at(34)),/根本原因/);
 s=append('problem.rca',{id:px,cause:'Fixture configuration mismatch',note:'Synthetic check result'},35);
 s=append('action.add',{id:px,title:'Improve fixture',owner:'fixture-owner',dueAt:at(100)},36);const ax=s.actions[0].id;
 throws(()=>appendEvent(events,'action.verify',{id:ax,note:'skip'},at(37)),/先提供/);
 throws(()=>appendEvent(events,'problem.close',{id:px,note:'skip'},at(37)),/改善/);
 s=append('action.done',{id:ax,note:'Fixture improvement completed'},38);
 s=append('action.verify',{id:ax,note:'Fixture verified'},39);eq(s.actions[0].status,'verified');
 s=append('problem.close',{id:px,note:'All fixture gates met'},40);eq(s.problems[0].status,'closed');
 s=append('incident.close',{id:ix,note:'Fixture closed'},41);eq(s.incidents[0].status,'closed');
 let metrics=responseMetrics(s,at(42));eq(metrics.active,0);eq(metrics.rows[0].targetPriority,'P1');eq(metrics.rows[0].ack.result,'within-target');eq(metrics.rows[0].resolve.minutes,30);
 throws(()=>appendEvent(events,'incident.reopen',{id:ix,note:'again'},at(43)),/重開相關問題/);
 s=append('problem.reopen',{id:px,note:'Synthetic recurrence'},43);eq(s.problems[0].rca,null);ok(!s.actions[0].currentCycle);
 s=append('incident.reopen',{id:ix,note:'New fixture symptom'},44);eq(s.incidents[0].resolvedAt,null);eq(s.incidents[0].ackAt,at(10));
 s=append('incident.resolve',{id:ix,note:'Second fixture resolution'},250);
 s=append('problem.rca',{id:px,cause:'Revised fixture RCA',note:'Synthetic report'},251);
 throws(()=>appendEvent(events,'problem.close',{id:px,note:'old evidence'},at(252)),/改善/);
 s=append('action.add',{id:px,title:'New cycle verification',owner:'fixture-owner',dueAt:at(255)},252);const a2=s.actions.at(-1).id;
 eq(responseMetrics(s,at(256)).overdueActions,1);eq(responseMetrics(s,at(256)).rows[0].resolve.result,'outside-target');
 throws(()=>appendEvent(events,'action.done',{id:ax,note:'old'},at(253)),/舊週期/);
 s=append('action.done',{id:a2,note:'New cycle done'},253);s=append('action.verify',{id:a2,note:'New cycle checked'},254);s=append('problem.close',{id:px,note:'RCA and new action checked'},255);s=append('incident.close',{id:ix,note:'Fixture closed again'},256);
 // Normalized monitor inputs, never trust alert aggregate or pull in sensitive detail.
 const monitor={schemaVersion:'1.0.0',policyVersion:'observability-1.0.0',origin:'workflow',commit:'a'.repeat(40),runId:42,attempt:1,startedAt:T,completedAt:at(5),checks:[{id:'pipeline.fixture',group:'pipeline',label:'Synthetic',status:'fail',detail:'synthetic private marker',value:null,target:null},{id:'source.fixture',group:'source',label:'Synthetic',status:'unknown',detail:'fixture',value:null,target:null},{id:'pass.fixture',group:'pipeline',label:'Pass',status:'pass',detail:'fixture',value:1,target:1}],alerts:[{id:'FAKE',severity:'critical'}],status:'pass'};
 const refs=await monitoringReferences(monitor,{digest});eq(refs.length,2);eq(refs[0].key,'MON:pipeline.fixture');eq(refs[0].status,'fail');ok(!JSON.stringify(refs).includes('private marker'));eq(await monitoringReferences({...monitor,alerts:[]},{digest}),refs);
 await reject(()=>monitoringReferences({...monitor,checks:[...monitor.checks,monitor.checks[0]]},{digest}),/重複/);
 s=append('incident.create',{...first,title:'Another synthetic incident',impact:4,urgency:4,detectedAt:at(257)},257);const ix2=s.incidents.at(-1).id;
 s=append('evidence.attach',{id:ix2,reference:refs[0],note:'Manual fixture association'},258);eq(s.incidents.at(-1).evidence.length,1);
 throws(()=>appendEvent(events,'evidence.attach',{id:ix2,reference:refs[0],note:'duplicate'},at(259)),/已登記/);
 throws(()=>appendEvent(events,'evidence.attach',{id:ix2,reference:{...refs[1],observedAt:at(999)},note:'future'},at(259)),/時間/);
 // Stage 21 actual format: paired manifest/report fixture with recomputed digest, no production claim.
 const files=CRITICAL.slice().sort().map(p=>({path:p,bytes:1,sha256:hash(p),mode:'100644',gitBlob:null}));
 const body={schemaVersion:'1.0.0',policyVersion:'continuity-v1',scope:'scope-'+'a'.repeat(16),sourceCommit:null,captureKind:'unbound-local',createdAt:T,files,totalBytes:files.length,payloadSha256:hash(JSON.stringify(files))};
 const m={...body,snapshotId:'snapshot-'+hash(JSON.stringify(body))},r={schemaVersion:'1.0.0',policyVersion:'continuity-v1',snapshotId:m.snapshotId,sourceCommit:null,scope:m.scope,startedAt:at(1),completedAt:at(2),status:'verified-isolated-restore',filesVerified:files.length,bytesVerified:m.totalBytes,assessment:assessment(T,at(1),1234)};
 const rec=await recoveryReferences(m,r,{digest});eq(rec.length,1);eq(rec[0].status,'reference-only');eq(rec[0].key,'RECOVERY:rehearsal');
 const late={...r,startedAt:at(1500),completedAt:at(1600),assessment:assessment(T,at(1500),3600001)};const lateRefs=await recoveryReferences(m,late,{digest});eq(lateRefs.length,3);eq(lateRefs[1].status,'outside-target');eq(lateRefs[2].status,'outside-target');
 await reject(()=>recoveryReferences(m,{...r,snapshotId:'snapshot-'+'0'.repeat(64)},{digest}),/match/);
 s=append('evidence.attach',{id:ix2,reference:rec[0],note:'Local drill reference'},259);eq(s.incidents.at(-1).evidence.length,2);
 // Sealed journal, prefix and CLI actual local verification. No private text printed.
 const journal=await seal(events,{digest});eq(await validateJournal(journal,{digest}),s);eq(verifyPrefix(before,journal),true);
 const altered=structuredClone(journal);altered.events[0].data.title='Changed';await reject(()=>validateJournal(altered,{digest}),/SHA-256/);throws(()=>verifyPrefix(journal,before),/非追加式/);
 const truncated=events.slice();truncated[1]={...truncated[1],seq:99};throws(()=>replay(truncated),/序列/);throws(()=>appendEvent(events,'incident.ack',{id:ix2,note:'bad time'},at(2)),/時間/);
 throws(()=>replay(Array.from({length:1001},()=>events[0])),/數超限/);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-incident-test-'));
 try{const a=path.join(temp,'earlier.json'),b=path.join(temp,'incident-workspace-private.json');fs.writeFileSync(a,json(before));fs.writeFileSync(b,json(journal));const cli=(...args)=>JSON.parse(execFileSync(process.execPath,['scripts/incident-management.js',...args],{cwd:root,encoding:'utf8'}));const vr=cli('--verify',b);eq(vr.events,events.length);ok(!JSON.stringify(vr).includes('fixture-operator'));eq(cli('--verify-history',a,b).status,'append-only-prefix-verified');const mr=path.join(temp,'monitor.json');fs.writeFileSync(mr,json(monitor));eq(cli('--monitor',mr).references,refs);const mf=path.join(temp,'manifest.json'),rf=path.join(temp,'report.json');fs.writeFileSync(mf,json(m));fs.writeFileSync(rf,json(r));eq(cli('--recovery',mf,rf).references,rec)}
 finally{fs.rmSync(temp,{recursive:true,force:true})}
 eq(classify('incident-output/private.json'),'private-never-commit');eq(classify('docs/incident-workspace-private.json'),'private-never-commit');eq(classify('incidents.html'),'public-code');
 // Simulated DOM round-trip, append-only import, explicit export and validation failure.
 class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[]}appendChild(e){this.children.push(e)}replaceChildren(...x){this.children=x}addEventListener(e,f){this.events[e]=f}}
 const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},createElement:()=>new El()},get=doc.getElementById;
 let downloaded=null;mountIncidentConsole(doc,{digest,clock:()=>at(300),download:(blob,name)=>{downloaded={blob,name}},confirmReset:()=>true});eq(get('count-active').textContent,'0');
 get('workspace-file').files=[new Blob([json(journal)])];await get('import').events.click();eq(get('event-count').textContent,String(events.length));eq(get('incident-list').children.length,2);
 get('workspace-file').files=[new Blob([json(before)])];await get('import').events.click();ok(get('journal-feedback').textContent.includes('拒絕'));eq(get('event-count').textContent,String(events.length));
 get('operation').value='incident.ack';get('operation').events.change();get('target').value=ix2;get('note').value='Synthetic acknowledged in DOM';get('operation-form').events.submit({preventDefault(){}});eq(get('event-count').textContent,String(events.length+1));
 await get('export').events.click();eq(downloaded.name,'incident-workspace-private.json');const exported=JSON.parse(await downloaded.blob.text());eq((await validateJournal(exported,{digest})).eventCount,events.length+1);
 get('monitor-file').files=[new Blob([json(monitor)])];await get('load-monitor').events.click();ok(get('signal-feedback').textContent.includes('2 個'));
 get('clear').events.click();eq(get('event-count').textContent,'0');await reject(()=>readLocal(new Blob(['x'.repeat(MAX_BYTES+1)]),MAX_BYTES),/大小/);
 const graph=reachableModuleGraph('incidents/console.js');ok(graph.every(f=>f.startsWith('incidents/')||['data/acceptance-release.js','monitoring/rules.js','recovery/contract.js','recovery/policy.js'].includes(f)));ok(!reachableModuleGraph('app/core/bootstrap.js').some(f=>f.startsWith('incidents/')));
 eq(htmlEntries(read('incidents.html'))[0].file,'incidents/console.js');const wf=read('.github/workflows/research-validation.yml');ok(wf.includes('tests/incident-management.test.js'));ok(!wf.includes('incident-workspace-private.json'));ok(!wf.includes('issues: write'));
 console.log('Incident management: '+n+' checks passed; lifecycle, priority, RCA, reopening, evidence dedup, journal replay and prefix, CLI and simulated DOM; no live incidents or remote writes.');
})().catch(e=>{console.error(e);process.exitCode=1});

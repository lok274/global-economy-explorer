const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
(async()=>{
 const service=await import('../app/services/workspace-backup.js');
 const {createWorkspaceBackup:create,parseWorkspaceBackup:parse,planWorkspaceImport:plan,MAX_BACKUP_BYTES}=service;
 const {normalizeSavedComparison:normalize}=await import('../app/services/saved-comparison.js');
 const {appEnvironment}=await import('../config/environment.js');
 const {classify}=require('../scripts/security/classification.js');
 const {payloadPath}=await import('../release/policy.js');
 const {LOCAL_STORAGE_KEY,loadLocalWorkspace,saveLocalWorkspace,captureWorkspaceImport:capture,commitWorkspaceImport:commit}=await import('../app/core/storage.js');
 const {getState,updateState}=await import('../app/core/state.js');
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=a=>{assert.ok(a);n++},reject=async(fn,re)=>{await assert.rejects(fn,re);n++},throws=(fn,re)=>{assert.throws(fn,re);n++};
 const row=(id,ids=['HKG','SGP'],yearMode='common',manualYear=2023)=>normalize({id,ids,indicator:'gdp_growth',dataMode:'reported',viewMode:'chart',yearMode,manualYear});
 const first=row('first'),second=row('second',['HKG','DEU']);
 const current={savedComparisons:[first],studyNotes:'原有私人筆記',quizAnswers:{q1:1}};
 const incoming={savedComparisons:[second,row('same')],studyNotes:'備份筆記 <script>alert(1)</script>',quizAnswers:{q1:2,q2:0}};
 const date='2026-12-18T00:00:00.000Z',opts={environment:appEnvironment,createdAt:date};
 const file=await create(incoming,service.WORKSPACE_FIELDS,opts);
 const backup=await parse(file);eq(backup.createdAt,date);eq(backup.environment,appEnvironment);ok(!Object.hasOwn(backup.sections.savedComparisons[0],'label'));
 eq(await create(incoming,service.WORKSPACE_FIELDS,opts),file);
 const selected=await parse(await create(current,['savedComparisons'],opts));eq(Object.keys(selected.sections),['savedComparisons']);ok(!JSON.stringify(selected).includes(current.studyNotes));
 await reject(()=>create(current,[],opts),/選取/);
 await reject(()=>parse(file,{environment:appEnvironment==='production'?'preview':'production'}),/環境不同/);
 await reject(()=>parse(file.replace('備份筆記','修改筆記')),/SHA-256/);
 await reject(()=>parse(file.replace('"schemaVersion": 1','"schemaVersion": 2')),/版本/);
 await reject(()=>parse(file.trim()),/標準格式/);
 await reject(()=>parse(file.replace('"schemaVersion": 1','"schemaVersion": 1, "schemaVersion": 1')),/標準格式/);
 await reject(()=>parse('x'.repeat(MAX_BACKUP_BYTES+1)),/2 MiB/);
 await reject(()=>parse('{'),/JSON/);
 const signed=change=>{const {sha256,...body}=JSON.parse(file);change(body);return JSON.stringify({...body,sha256:createHash('sha256').update(JSON.stringify(body)).digest('hex')},null,2)+'\n'};
 for(const [mutate,pattern] of [
  [b=>b.sections.publication={release:'fake'},/欄位/],
  [b=>b.sections.savedComparisons[0].label='fake',/格式/],
  [b=>b.sections.savedComparisons[0].ids=['HKG','FAKE'],/格式/],
  [b=>b.sections.savedComparisons[0].dataMode='unsupported',/格式/],
  [b=>b.sections.savedComparisons[0].manualYear=10000,/格式/],
  [b=>b.sections.savedComparisons.push(b.sections.savedComparisons[0]),/重複/],
  [b=>b.sections.quizAnswers=JSON.parse('{"__proto__":1}'),/小測/],
  [b=>b.sections.quizAnswers={q1:-1},/小測/],
  [b=>b.createdAt='2026-02-31T00:00:00.000Z',/時間/],
 ])await reject(()=>parse(signed(mutate)),pattern);
 const merged=plan(current,backup);eq(merged.next.savedComparisons,[first,second]);eq(merged.next.studyNotes,current.studyNotes);eq(merged.next.quizAnswers,{q1:1,q2:0});ok(merged.summary.some(s=>s.includes('略過')));ok(merged.summary.some(s=>s.includes('衝突')));eq(current.savedComparisons,[first]);
 const replaced=plan(current,backup,'replace');eq(replaced.next,incoming);
 const notesOnly=await parse(await create({...current,studyNotes:''},['studyNotes'],opts));eq(plan(current,notesOnly).next,current);eq(plan(current,notesOnly,'replace').next,{...current,studyNotes:''});eq(plan({...current,studyNotes:''},backup).next.studyNotes,incoming.studyNotes);
 const idCollision=await parse(await create({...current,savedComparisons:[row('first',['HKG','DEU'])]},['savedComparisons'],opts));throws(()=>plan(current,idCollision),/ID 衝突/);
 throws(()=>plan(current,backup,'merge',{allowComparisonChanges:false}),/未啟用/);eq(plan(current,notesOnly,'replace',{allowComparisonChanges:false}).next.savedComparisons,[first]);
 const six={...current,savedComparisons:Array.from({length:6},(_,i)=>row('six'+i,['HKG','SGP'],'manual',2000+i))};throws(()=>plan(six,backup),/超過 6/);
 const big=await parse(await create({...current,studyNotes:'a'.repeat(1024*1024)},['studyNotes'],opts));throws(()=>plan({...current,studyNotes:''},big),/1 MiB/);
 eq(classify('docs/gese-workspace-backup-v1.json'),'private-never-commit');eq(payloadPath('docs/gese-workspace-backup-v1.json'),false);
 // Test real storage integration; no browser profile, network or production data.
 const map=new Map();let writes=0,deny=false;
 global.localStorage={getItem:k=>map.get(k)??null,setItem(k,v){if(deny)throw Error('quota');writes++;map.set(k,v)},removeItem:k=>map.delete(k)};
 const unrelated='unrelated-private-key';map.set(unrelated,'unchanged');
 if(appEnvironment!=='production')map.set('gese_phase4_workspace_v1','production sentinel');
 loadLocalWorkspace();const start=capture();eq(start.current,{savedComparisons:[],studyNotes:'',quizAnswers:{}});
 const restore=plan(start.current,await parse(await create(incoming,['studyNotes','quizAnswers'],opts)));
 eq(writes,0);eq(map.has(LOCAL_STORAGE_KEY),false);
 deny=true;throws(()=>commit(start,restore.next),/未變更/);eq(getState().studyNotes,'');eq(writes,0);deny=false;
 commit(start,restore.next);eq(writes,1);eq(getState().studyNotes,incoming.studyNotes);eq(JSON.parse(map.get(LOCAL_STORAGE_KEY)).quizAnswers,incoming.quizAnswers);eq(map.get(unrelated),'unchanged');
 if(appEnvironment!=='production')eq(map.get('gese_phase4_workspace_v1'),'production sentinel');
 throws(()=>commit(start,restore.next),/預覽後/);eq(writes,1);
 const stale=capture();updateState({studyNotes:'new draft'});throws(()=>commit(stale,restore.next),/預覽後/);eq(writes,1);
 ok(saveLocalWorkspace());const tab=capture();map.set(LOCAL_STORAGE_KEY,'{"otherTab":true}');throws(()=>commit(tab,restore.next),/其他分頁/);eq(writes,2);eq(map.get(LOCAL_STORAGE_KEY),'{"otherTab":true}');
 console.log('Workspace backup & portability: '+n+' checks passed (roundtrip, privacy, schema/hash, merge/replace, environment, stale preview, capacity, quota and storage isolation).');
})().catch(e=>{console.error(e);process.exitCode=1});

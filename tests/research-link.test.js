const assert=require('node:assert/strict');
(async()=>{
 const s=await import('../app/services/research-link.js');
 const {appEnvironment}=await import('../config/environment.js');
 const {validateStateFields}=await import('../app/core/state-contract.js');
 const {getState,updateState}=await import('../app/core/state.js');
 const {moduleGraph,reachableModuleGraph}=require('../scripts/site-manifest');
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},reject=(fn,re)=>{assert.throws(fn,re);n++};
 const query={ids:['HKG','SGP','DEU'],indicator:'gdp_growth',dataMode:'reported',yearMode:'manual',manualYear:2023,viewMode:'table'};
 const ref=s.currentResearchReference(),hash=s.createResearchFragment(query),url=s.createResearchUrl('https://example.invalid/global-economy-explorer/?private=secret#old',query);
 eq(new URL(url).pathname,'/global-economy-explorer/');eq(new URL(url).search,'');eq(new URL(url).hash,hash);ok(!url.includes('secret'));eq(s.parseResearchLink(url).query,query);eq(s.parseResearchLink(hash).reference,ref);eq(s.parseResearchLink(hash).differences,[]);eq(s.createResearchFragment(query),hash);
 eq(s.parseResearchLink('  '+url+'  ').query,query);
 const target=s.parseResearchLink('https://different.example/index.html'+hash);eq(target.query,query);
 const patch=s.researchNavigationPatch(target);eq(patch.compareSubTab,'data');eq(patch.compareIds,query.ids);eq(patch.compareDataMode,'reported');eq(patch.compareManualYear,2023);eq(validateStateFields(patch),null);
 // A share descriptor never contains private state, settings, values, persistence keys or evidence.
 ok(updateState({studyNotes:'PRIVATE NOTE',quizAnswers:{secretQ:1}}));
 const raw=s.createResearchFragment(s.comparisonQuery(getState()));
 ok(!decodeURIComponent(raw).includes('PRIVATE NOTE'));ok(!decodeURIComponent(raw).includes('secretQ'));ok(!decodeURIComponent(raw).includes('savedComparisons'));
 for(const q of [{...query,ids:['HKG']},{...query,ids:['HKG','HKG']},{...query,ids:['HKG','FAKE']},{...query,ids:['HKG','SGP','DEU','CHN','JPN']},{...query,indicator:'not_found'},{...query,dataMode:'staging'},{...query,yearMode:'other'},{...query,manualYear:10000},{...query,manualYear:'2023'},{...query,viewMode:'script'},{...query,label:'fake'},{...query,note:'PRIVATE'}])reject(()=>s.createResearchFragment(q),/條件/);
 for(const [field,value] of [['scope','scope-0000000000000000'],['engine','9.9'],['release','release-'+'a'.repeat(24)],['snapshotSha256','b'.repeat(64)]]){
  const p=s.parseResearchLink(s.createResearchFragment(query,{reference:{...ref,[field]:value}}));eq(p.differences,[field]);reject(()=>s.researchNavigationPatch(p),/版本不同/);eq(s.researchNavigationPatch(p,{acceptVersionDifference:true}),patch);
 }
 const mismatch=s.createResearchFragment(query,{environment:appEnvironment==='production'?'preview':'production'});
 reject(()=>s.parseResearchLink(mismatch),/環境不同/);
 reject(()=>s.createResearchFragment(query,{environment:'invalid'}),/版本或環境/);
 for(const [field,val] of [['scope','fake'],['engine','<script>'],['release','wrong'],['snapshotSha256','bad']])reject(()=>s.createResearchFragment(query,{reference:{...ref,[field]:val}}),/版本參考/);
 const mutate=fn=>{const body=JSON.parse(decodeURIComponent(hash.slice(s.RESEARCH_LINK_PREFIX.length)));const changed=fn(body)||body;return s.RESEARCH_LINK_PREFIX+encodeURIComponent(JSON.stringify(changed))};
 reject(()=>s.parseResearchLink(hash.replace('v1=','v2=')),/版本/);reject(()=>s.parseResearchLink(s.RESEARCH_LINK_PREFIX+'%ZZ'),/編碼/);
 reject(()=>s.parseResearchLink(mutate(b=>({...b,secret:'private'}))),/版本或環境/);
 reject(()=>s.parseResearchLink(s.RESEARCH_LINK_PREFIX+encodeURIComponent(decodeURIComponent(hash.slice(s.RESEARCH_LINK_PREFIX.length)).replace('"version":1','"version":1,"version":1'))),/重複欄位/);
 reject(()=>s.parseResearchLink(mutate(b=>({...b,query:{...b.query,ids:['HKG','SGP','SGP']}}))),/條件/);
 const credentialed=new URL('https://example.invalid/');credentialed.username='synthetic-user';credentialed.password='synthetic-test-value';credentialed.hash=hash;reject(()=>s.parseResearchLink(credentialed.href),/帳戶資料/);
 reject(()=>s.parseResearchLink('javascript:'+hash),/HTTP/);
 reject(()=>s.parseResearchLink('https://example.invalid/?secret=x'+hash),/查詢參數/);
 reject(()=>s.parseResearchLink('x'.repeat(s.MAX_RESEARCH_LINK_LENGTH+1)),/過長/);
 reject(()=>s.createResearchUrl('file:///tmp/private.html',query),/HTTP/);
 reject(()=>s.parseResearchLink('#other-anchor'),/版本/);
 ok(!s.isResearchLinkFragment('#other-anchor'));ok(s.isResearchLinkFragment(hash));
 // Non-reported modes are explicit descriptor values; no auto-switch or local workspace mutation.
 for(const dataMode of ['illustrative','estimate','forecast']){const p=s.parseResearchLink(s.createResearchFragment({...query,dataMode}));eq(s.researchNavigationPatch(p).compareDataMode,dataMode)}
 eq(getState().studyNotes,'PRIVATE NOTE');eq(getState().quizAnswers,{secretQ:1});eq(getState().savedComparisons,[]);
 ok(!moduleGraph('app/core/bootstrap.js').includes('app/services/research-link.js'));ok(reachableModuleGraph('app/core/bootstrap.js').includes('app/services/research-link.js'));
 console.log('Research query sharing & reproducibility: '+n+' checks passed (canonical links, version mismatch, mode/environment isolation, tamper rejection, privacy, lazy graph).');
})().catch(e=>{console.error(e);process.exitCode=1});

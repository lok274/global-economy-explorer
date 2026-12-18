// Exercise the real native module graph and every primary view/state; no synthetic data changes.
const assert=require('node:assert/strict');
(async()=>{
 const [{getState,updateState},{ECONOMY_IDENTITIES,CONTENT_MODULES},{STORIES,CAUSAL_GRAPHS,GLOBAL_ISSUES},{parseActionPayload},
  {renderExploreView},{renderProfileView},{renderCompareView},{renderResearchLabView},{renderLearnView}]=await Promise.all([
  import('../app/core/state.js'),import('../data/catalog.js'),import('../data/illustrative-research.js'),import('../app/core/actions.js'),
  import('../app/features/explore.js'),import('../app/features/profile/index.js'),import('../app/features/compare/index.js'),import('../app/features/research/index.js'),import('../app/features/learn.js')
 ]);
 const {loadFeature}=await import('../app/core/feature-loader.js');
 const {prepareTeachingGroups}=await import('../data/repositories/teaching.js');
 await prepareTeachingGroups(['profiles','research']);
 await Promise.all(['explore','profile','compare','compareData','compareHistory','compareInstitutions','compareWorkspace','research','assistant','graph','residentIssues','scenario','stories','report','learn','coverage'].map(loadFeature));
 const renderers={explore:renderExploreView,profile:renderProfileView,compare:renderCompareView,research:renderResearchLabView,learn:renderLearnView};
 const cases=[];
 for(const mode of ['reported','estimate','forecast','illustrative']){
  cases.push({view:'explore',compareDataMode:mode});
  for(const e of ECONOMY_IDENTITIES)for(const m of CONTENT_MODULES)cases.push({view:'profile',compareDataMode:mode,activeEconomyId:e.id,activeModuleId:m.id});
  for(const compareSubTab of ['data','institution','timeline'])cases.push({view:'compare',compareDataMode:mode,compareSubTab});
  for(const labSubTab of ['stories','graph','resident','issues','scenario','assistant'])cases.push({view:'research',compareDataMode:mode,labSubTab});
  for(const learnSubTab of ['glossary','quiz','sources','coverage'])cases.push({view:'learn',compareDataMode:mode,learnSubTab});
 }
 for(const story of STORIES)for(let i=0;i<(story.steps?.length||1);i++)cases.push({view:'research',compareDataMode:'illustrative',labSubTab:'stories',activeStoryId:story.id,activeStoryStep:i});
 for(const g of CAUSAL_GRAPHS)cases.push({view:'research',compareDataMode:'illustrative',labSubTab:'graph',activeGraphId:g.id,selectedGraphItem:{kind:'node',id:g.nodes[0].id}});
 for(const iss of GLOBAL_ISSUES)cases.push({view:'research',compareDataMode:'illustrative',labSubTab:'issues',activeGlobalIssueId:iss.id});
 for(const institutionTopic of ['education','healthcare','housing'])cases.push({view:'compare',compareDataMode:'illustrative',compareSubTab:'institution',institutionTopic});
 for(const m12SubMode of ['qa','report','teacher'])cases.push({view:'research',compareDataMode:'illustrative',labSubTab:'assistant',m12SubMode});
 const {routeLoad,...defaults}=structuredClone(getState());
 const decode=s=>s.replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
 let count=0;const actions=new Set();
 for(const test of cases){
  assert.ok(updateState({...structuredClone(defaults),...test},'test/render'),JSON.stringify(test));
  const html=renderers[getState().view]();
  assert.ok(html.length>100,'nonempty renderer: '+JSON.stringify(test));
  assert.ok(!/\bon(?:click|change|keydown|input|submit)=["']/.test(html),'no inline handlers: '+JSON.stringify(test));
  for(const [,change,payload] of html.matchAll(/data-(change-)?action="([^"]+)"/g)){
   const commands=parseActionPayload(decode(payload),Boolean(change));
   assert.ok(commands,'invalid action in '+JSON.stringify(test)+': '+payload);
   for(const command of commands)actions.add(command[0]);count++;
  }
 }
 console.log('Native rendering/action contracts passed. '+JSON.stringify({renderCases:cases.length,renderedActionAttributes:count,distinctActions:actions.size},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});

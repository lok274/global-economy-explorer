const {runSiteTest}=require('./esm-harness');
(async()=>{
// M12 regression: synthetic evidence only, plus production isolation.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const result=await runSiteTest(`
const assert=(condition,label)=>{if(!condition)throw Error(label);};
let checks=0;
const ok=(condition,label)=>{assert(condition,label);checks++};
const clone=value=>JSON.parse(JSON.stringify(value));

const context=evidenceContext(),ind=INDICATORS.gdp_growth;
const sourceCode='SYN_DATASET';
const syntheticIndicator={...ind,comparisonSeries:[{sourceId:sourceCode,seriesCode:'TEST_GROWTH',methodologyId:'synthetic_method',scopeKey:'synthetic_scope'}]};
const ctx={...context,catalog:{...context.catalog,[sourceCode]:{org:'Synthetic publisher, not an institution'}},indicators:{...context.indicators,gdp_growth:syntheticIndicator}};
const editorial=id=>({schemaVersion:EVIDENCE_CONTRACT_VERSION,id,publicationStatus:'published',supersedesId:null,
 editor:'Synthetic Editor',editedAt:'2026-12-14',review:{reviewer:'Synthetic Reviewer',reviewedAt:'2026-12-15',evidenceNote:'Synthetic test only'},publishedAt:'2026-12-16'});
const source={...editorial('SRC.TEST.2024.v1'),catalogId:sourceCode,publisher:'Synthetic publisher (test only)',title:'Synthetic test release',kind:'dataset',
 url:'https://example.org/synthetic-release',version:'synthetic-v1',releaseDate:'2025-01-15',releaseDateReason:null,retrievedAt:'2026-12-14',scope:'Synthetic sample, not real statistics',language:'en',seriesCodes:['TEST_GROWTH'],rights:{status:'permitted',termsUrl:'https://example.org/test-terms',note:'Synthetic fixture only'}};
const observation=(id,economyId,value,status='reported')=>({...editorial(id),economyId,indicatorId:'gdp_growth',definitionId:'gdp_growth',status,year:2024,
 periodStart:'2024-01-01',periodEnd:'2024-12-31',periodBasis:'calendar',periodNote:'Synthetic calendar year',frequency:ind.frequency,unit:ind.unit,scale:ind.scale||ind.unit,priceBasis:ind.priceBasis,
 currency:null,baseYear:null,seasonalAdjustment:'not_applicable',annualized:null,scopeKey:'synthetic_scope',geographyScope:'Synthetic geography',populationScope:'All synthetic people',sectorScope:'Synthetic economy',methodologyId:'synthetic_method',membershipSetId:null,
 rawValue:value,rawUnit:ind.unit,rawScale:ind.scale||ind.unit,value,transformation:{kind:'identity',factor:1,note:'No conversion'},missingReason:value===null?'Synthetic missing reason':null,qualityNotes:['Synthetic test only'],uncertainty:null,
 sourceRef:source.id,seriesCode:'TEST_GROWTH',citationIds:['CIT.'+id],primaryCitationId:'CIT.'+id});
const citation=(o)=>({...editorial('CIT.'+o.id),sourceRef:source.id,target:{kind:'observation',id:o.id},role:'supports',locator:{kind:'series',reference:'Synthetic table cell',url:'https://example.org/test-cell',seriesCode:o.seriesCode,economyId:o.economyId,sourceEconomyCode:'TEST-'+o.economyId,periodStart:o.periodStart,periodEnd:o.periodEnd},evidenceNote:'Synthetic evidence',limitation:'Not real evidence'});
const a=observation('OBS.TEST.HKG','HKG',0),b=observation('OBS.TEST.SGP','SGP',-0.5);
const est=observation('OBS.TEST.EST','HKG',1,'estimate'),fc=observation('OBS.TEST.FC','HKG',2,'forecast');
const claim={...editorial('CLM.TEST'),workspace:'formal',claimType:'documented_fact',text:'Synthetic test claim about export logistics and port infrastructure only, not real-world information',economyIds:['HKG'],moduleId:'D06',angleIds:['D13'],
 scope:'Synthetic geography',periodStart:'2024-01-01',periodEnd:'2024-12-31',periodNote:'Synthetic year',citationIds:['CIT.CLM.TEST'],observationIds:[a.id],observationMode:'reported',limitations:['Synthetic test, not a real claim'],attributedTo:null,institution:null,survey:null};
const claimCit={...editorial('CIT.CLM.TEST'),sourceRef:source.id,target:{kind:'claim',id:claim.id},role:'supports',locator:{kind:'section',reference:'Synthetic test section',url:null,seriesCode:null,economyId:'HKG',sourceEconomyCode:null,periodStart:null,periodEnd:null},evidenceNote:'Synthetic evidence text',limitation:'Not real evidence'};
const contextCit={...claimCit,id:'CIT.CLM.CONTEXT',role:'context',evidenceNote:'<script>synthetic</script>'};
const contraCit={...claimCit,id:'CIT.CLM.CONTRA',role:'contradicts',evidenceNote:'Synthetic contradictory evidence'};
claim.citationIds.push(contextCit.id,contraCit.id);
const good={schemaVersion:EVIDENCE_CONTRACT_VERSION,sources:[source],citations:[citation(a),citation(b),citation(est),citation(fc),claimCit,contextCit,contraCit],claims:[claim],
 observations:{reported:[a,b],estimate:[est],forecast:[fc]}};
const result=compileEvidenceBundle(good,ctx);

ok(result.valid,JSON.stringify(result.issues));
const r=(q,mode='reported')=>runM12GroundedRetrieval(q,mode);
const ids=(q)=>r(q).intent.economyIds.join(',');
const indIds=(q)=>r(q).intent.indicatorIds.join(',');
const prod=getEvidencePublication();
ok(prod.valid&&prod.sources.every(s=>s.publicationStatus==='published')&&Object.values(prod.observations).flat().every(o=>o.publicationStatus==='published'),'production publication is valid and excludes drafts');
const emptyPublication={valid:true,issues:[],sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}};
testEvidenceCache.value=emptyPublication;
ok(r('香港 2024 GDP growth').facts.length===0&&r('香港 2024 GDP growth').sources.length===0,'production cannot use staging or demo');
ok(r('香港 2024 GDP growth').candidates.sources.length>0,'candidate separate from citation');
ok(r('   ').status==='idle','empty input');
ok(r('港口物流').intent.economyIds.length===0,'single-character 港 not matched inside 港口');
ok(r('business industry in the US').intent.economyIds.join(',')==='USA','word boundaries/case-sensitive shorts');
ok(ids('business industry inform us')==='','English short aliases not embedded or lowercase words');
ok(ids('印度尼西亚 2024')==='IDN'&&ids('印度尼西亞及印度')==='IDN,IND','longest economy alias and multiple distinct objects');
ok(ids('中國香港 Hong Kong SAR, China')==='HKG','Hong Kong not misclassified as China');
ok(ids('EU-27 與德國')==='EUU,DEU','aggregate and member distinguished');
ok(indIds('名義 GDP 與 GDP growth')==='gdp_nominal,gdp_growth','indicators resolved independently');
ok(indIds('香港人均名義 GDP（港元）')==='gdp_pc_nominal_hkd'&&indIds('香港人均 GDP PPP')==='gdp_pc_ppp','per capita current HKD and PPP are distinct');
ok(indIds('香港人均實質 GDP（以環比物量計算）')==='gdp_pc_real_hkd'&&indIds('real GDP per capita')==='gdp_pc_real_hkd','chained GDP amount per person');
ok(indIds('per capita real GDP growth')==='gdp_pc_growth','real growth per person stays distinct from amount');
ok(['香港 GDP 平減指數','本地生產總值內含平減物價指數','implicit price deflator of GDP'].every(q=>indIds(q)==='gdp_deflator'),'annual GDP deflator');
ok(['香港 GDP 平減指數按年變動率','本地生產總值內含平減物價指數按年變動率','GDP deflator YoY'].every(q=>indIds(q)==='gdp_deflator_yoy'),'annual percentage change of the GDP deflator');
ok(indIds('GDP 平減指數、GDP 平減指數按年變動率及 CPI inflation')==='gdp_deflator,gdp_deflator_yoy,cpi_inflation','index, annual change and consumer inflation remain distinct');
ok(indIds('GDP deflator and CPI inflation')==='gdp_deflator,cpi_inflation','GDP deflator and CPI remain separate');
ok(indIds('香港人均實質 GDP 按年增長率')==='gdp_pc_growth'&&indIds('real GDP per capita growth')==='gdp_pc_growth','per capita real growth is distinct from aggregate GDP growth');
ok(indIds('香港實質 GDP（以環比物量計算）')==='gdp_real_hkd'&&indIds('real GDP')==='gdp_real_hkd','annual chained value');
ok(indIds('香港實質 GDP 按年增長率')==='gdp_growth'&&indIds('real GDP growth')==='gdp_growth','growth remains distinct from the level');
ok(indIds('實質GDP增長率')==='gdp_growth'&&indIds('CPI inflation')==='cpi_inflation','indicator spelling');
ok(r('香港 GDP').status==='clarify'&&r('香港 2024 人均 GDP').status==='clarify','GDP ambiguity');
ok(r('香港 2024 名義 GDP 及人均 GDP').status==='clarify','partially ambiguous indicators');
ok(r('香港 2024 GDP growth').intent.years[0]===2024,'absolute year');
ok(r('香港 2019–2024 GDP growth').intent.years.join(',')==='2019,2020,2021,2022,2023,2024','inclusive year range');
ok(r('香港 2024–2020 GDP growth').status==='clarify','reversed years');
ok(r('香港 1900–2024 GDP growth').status==='clarify','range limit');
ok(r('香港 2024-05 GDP growth').status==='clarify','month not annual');
ok(r('香港 去年 GDP growth').status==='clarify','relative dates');
ok(r('GDP growth 2024').status==='clarify','no implicit economy');
ok(r('香港與新加坡 GDP growth').status==='clarify','no silent mixed periods');
ok(r('比較德國及法國 2024 GDP growth').status==='clarify','compare with unresolved second economy needs clarification');
ok(r('香港 2024 GDP growth forecast').status==='clarify','no auto switch');
ok(r('美國紐約 2024 失業率').facts.length===0&&r('美國紐約 2024 失業率').intent.localNames.length===1,'local scope');
ok(r('香港 2024 青年失業率').status==='clarify','population filter not silently broadened');
ok(r('香港 1995 GDP growth','illustrative').facts.length===0,'out of demo range no fallback');
ok(r('香港 2024 GDP growth','illustrative').facts[0].claimType==='illustrative_case'&&r('香港 2024 GDP growth','illustrative').sources.length===0,'demo isolated');
ok(r('為何出口總額不等於本地賺到的收入？','illustrative').facts.length>0&&r('為何出口總額不等於本地賺到的收入？','illustrative').facts.every(f=>!f.citations.length),'demo concept no formal cites');
ok(r('比較美國紐約州','illustrative').facts.every(f=>!f.text.includes('德國聯邦教育')),'old stray state match removed');
const priorCache=prod,priorMapping=ind.comparisonSeries;
SOURCES[sourceCode]=ctx.catalog[sourceCode];ind.comparisonSeries=syntheticIndicator.comparisonSeries;
testCatalogRefresh();testEvidenceCache.value=result;
try{
 let x=r('香港 2024 GDP growth');
 ok(x.status==='matched'&&x.facts.length===1&&x.facts[0].id===a.id&&x.facts[0].text.includes('：0 '),'exact published observation incl zero');
 ok(x.sources.length===1&&x.sources[0].id===source.id&&x.facts[0].citations[0].citation.id==='CIT.'+a.id,'per observation source and citation');
 ok(x.facts[0].citations[0].url==='https://example.org/test-cell'&&x.facts[0].citations[0].exactLink,'exact source locator link');
 ok(r('香港 2023 GDP growth').facts.length===0,'no substitution');
 ok(r('香港 2024–2025 GDP growth').status==='partial'&&r('香港 2024–2025 GDP growth').gaps.some(g=>g.includes('2025')),'partial time coverage');
 ok(r('香港及新加坡 2024 GDP growth').facts.length===2,'explicit comparable period retrieval');
 ok(r('香港及日本 2024 GDP growth').status==='partial'&&r('香港及日本 2024 GDP growth').gaps.some(g=>g.includes('日本')),'missing economy gap');
 ok(r('香港 2024 GDP growth','estimate').facts[0].id===est.id&&r('香港 2024 GDP growth','forecast').facts[0].id===fc.id,'status separation');
 ok(r('香港 新加坡 各自最新 GDP growth').facts.length===2,'explicit respective latest');
 x=r('香港 2024 export logistics');
 ok(x.facts.length===1&&x.facts[0].id===claim.id&&x.facts[0].citations.length===3,'matching claim with all citation roles');
 ok(x.facts[0].citations.some(x=>x.citation.role==='context')&&x.facts[0].citations.some(x=>x.citation.role==='contradicts'),'roles not flattened');
 ok(x.facts[0].citations.every(x=>!x.exactLink&&x.url===source.url),'landing document distinguished from locator URL');
 ok(r('新加坡 2024 export logistics').facts.length===0&&r('香港 2023 export logistics').facts.length===0,'claim economy and period scoped');
 ok(r('香港 2024 unrelated dinosaur').facts.length===0,'economy alone insufficient for relevance');
 ok(r('香港 2024 export logistics','estimate').facts.length===0,'claim linked observation mode enforced');
 ok(r('香港 2024 export logistics','illustrative').facts.every(f=>f.id!==claim.id),'formal claim not in demo');
 if(!updateState({compareDataMode:'reported'},'test/setup'))throw Error('invalid test state: compareDataMode');if(!updateState({labSubTab:'assistant'},'test/setup'))throw Error('invalid test state: labSubTab');if(!updateState({m12Query:'香港 2024 export logistics'},'test/setup'))throw Error('invalid test state: m12Query');if(!updateState({m12SubMode:'qa'},'test/setup'))throw Error('invalid test state: m12SubMode');
 let html=renderResearchLabView();
 ok(html.includes('data-m12-result="'+claim.id+'"')&&html.includes('背景（非支持引證）')&&html.includes('反對／矛盾')&&html.includes('原始文件，須按定位欄查找'),'formal UI accessible and citation roles visible');
 ok(html.includes('&lt;script&gt;synthetic&lt;/script&gt;')&&!html.includes('<script>synthetic</script>'),'escape untrusted evidence');
 if(!updateState({m12SubMode:'teacher'},'test/setup'))throw Error('invalid test state: m12SubMode');
 ok(renderResearchLabView().includes('m12-query-input')&&!renderResearchLabView().includes('teacher-title-input'),'teacher function unavailable formally');
 if(!updateState({compareIds:['HKG','SGP']},'test/setup'))throw Error('invalid test state: compareIds');if(!updateState({compareIndicator:'gdp_growth'},'test/setup'))throw Error('invalid test state: compareIndicator');if(!updateState({compareYearMode:'manual'},'test/setup'))throw Error('invalid test state: compareYearMode');if(!updateState({compareManualYear:2024},'test/setup'))throw Error('invalid test state: compareManualYear');
 if(!updateState({reportTheme:'macro_gvc'},'test/setup'))throw Error('invalid test state: reportTheme');let md=buildM12MarkdownReport();
 ok(md.includes(claim.id)&&md.includes(contextCit.id)&&md.includes(contraCit.id)&&md.includes('擷取 '+source.retrievedAt)&&md.includes('候選研究來源（非本報告引證）'),'report scope/role and provenance');
 if(!updateState({reportTheme:'institutions'},'test/setup'))throw Error('invalid test state: reportTheme');ok(!buildM12MarkdownReport().includes(claim.id),'report theme scope');
 if(!updateState({reportTheme:'macro_gvc'},'test/setup'))throw Error('invalid test state: reportTheme');if(!updateState({compareManualYear:2023},'test/setup'))throw Error('invalid test state: compareManualYear');ok(!buildM12MarkdownReport().includes(claim.id),'report period scope');
 // Separate synthetic null while preserving primary supporting citation.
 const nullBundle=clone(good);nullBundle.claims=[];nullBundle.citations=nullBundle.citations.filter(c=>c.target.kind!=='claim');
 Object.assign(nullBundle.observations.reported[0],{rawValue:null,value:null,missingReason:'Synthetic explicit null'});
 testEvidenceCache.value=compileEvidenceBundle(nullBundle,ctx);
 x=r('香港 2024 GDP growth');
 ok(x.status==='partial'&&x.facts[0].text.includes('null')&&x.facts[0].citations.length===1&&x.gaps.length,'source-declared null retains citation, not zero');
 // Corrupt projection to exercise fail-closed guard independently of graph validator.
 testEvidenceCache.value={...result,citations:result.citations.filter(c=>c.id!=='CIT.'+a.id)};
 ok(r('香港 2024 GDP growth').facts.length===0,'missing exact citation withheld');
 testEvidenceCache.value={...result,valid:false};
 ok(r('香港 2024 GDP growth').status==='blocked'&&r('香港 2024 GDP growth').facts.length===0,'invalid batch fails closed');
}finally{testEvidenceCache.value=priorCache;if(priorMapping===undefined)delete ind.comparisonSeries;else ind.comparisonSeries=priorMapping;delete SOURCES[sourceCode];testCatalogRefresh();}
return {checks,version:M12_RETRIEVAL_VERSION,syntheticOnly:true,currentPublishedSources:prod.sources.length};
`,["schemaText"],[read('schemas/evidence-bundle.schema.json')]);
console.log('M12 scoped retrieval & citation tests passed. '+JSON.stringify(result,null,2));

})().catch(error=>{console.error(error);process.exitCode=1;});

// Contract governance only. Never writes observations, release ledger or review packets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,read}=require('./site-manifest');
const REGISTRY='schemas/contracts/registry.json',ACTIVE_SCHEMA='schemas/evidence-bundle.schema.json',VALIDATOR='data/evidence-contracts.js',INDEX='data/contract-index.js';
const POLICY='contract-lifecycle-1',ID='evidence-bundle',sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
const hashFile=p=>sha(fs.readFileSync(path.join(root,p))),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const ensure=(x,m)=>{if(!x)throw Error(m)};
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...keys].sort().join('|');
const note=x=>typeof x==='string'&&x.trim().length>=15&&x.length<=1600;
const VKEYS=['version','previousVersion','schemaPath','schemaSha256','validatorSha256','change','migration','rollback','consumerPlan'];
const EKEYS=['version','to','reference'];
const RKEYS=['registryVersion','policyVersion','contractId','versions','events'];
// These are impact inventory only, not new schemas or claims of coverage by the compatibility gate.
const REFERENCES=[
 {id:'wdi-import',label:'WDI 擷取與原始快照',kind:'code-defined / manifest',authority:['scripts/etl/wdi.js','data/wdi-core-staging.js','docs/wdi-core-import.md'],consumers:['待覆核區','ETL','血緣']},
 {id:'quality-review',label:'人工覆核封包',kind:'code-defined',authority:['data/quality-review.js','scripts/review/packet.js','docs/quality-review-workflow.md'],consumers:['覆核頁','GitHub 核驗','正式發布']},
 {id:'publication-ledger',label:'正式發布交易鏈',kind:'code-defined',authority:['data/publication-ledger.json','scripts/publication/pipeline.js','docs/publication-pipeline.md'],consumers:['正式資料','血緣','治理']},
 {id:'comparison',label:'統計比較口徑與正規化',kind:'code-defined',authority:['data/comparison-engine.js','docs/comparison-engine.md'],consumers:['M03','M12','正式匯出']},
 {id:'csv-export',label:'CSV 欄位與安全匯出',kind:'code-defined',authority:['data/csv-export.js','docs/csv-export.md'],consumers:['M03','M06']},
 {id:'metadata',label:'元資料目錄',kind:'generated projection',authority:['scripts/metadata-catalog.js','data/metadata-index.js','docs/metadata-catalog.md'],consumers:['元資料目錄']},
 {id:'lineage',label:'血緣索引',kind:'generated projection',authority:['scripts/lineage-index.js','data/lineage-index.js','docs/lineage-provenance.md'],consumers:['資料血緣','元資料目錄']},
 {id:'monitoring',label:'監控報告',kind:'code-defined',authority:['monitoring/rules.js','docs/observability-monitoring.md'],consumers:['監控控制台']}
];
const CONSUMERS=[
 {label:'v3 多指標參考資料草稿',path:'data/evidence-contracts-v3.js',test:'tests/evidence-contracts-v3.test.js'},
 {label:'v2 參考資料發布與重播',path:'scripts/publication/reference-engine.js',test:'tests/reference-engine.test.js'},
 {label:'v1 歷史版本分流與遷移演練',path:'data/evidence-version-router.js',test:'tests/evidence-migration.test.js'},
 {label:'正式證據與資料讀取',path:'data/evidence-contracts.js',test:'tests/evidence-contracts.test.js'},
 {label:'WDI 待覆核及 ETL',path:'data/wdi-core-staging.js',test:'tests/etl-pipeline.test.js'},
 {label:'人工覆核封包及原始證據',path:'data/quality-review.js',test:'tests/quality-review.test.js'},
 {label:'正式發布及交易鏈重播',path:'scripts/publication/pipeline.js',test:'tests/publication-pipeline.test.js'},
 {label:'比較及統計匯出',path:'data/comparison-engine.js',test:'tests/comparison-engine.test.js'},
 {label:'M12 檢索及引用',path:'data/m12-retrieval.js',test:'tests/m12-retrieval.test.js'},
 {label:'血緣與元資料',path:'scripts/lineage-index.js',test:'tests/lineage.test.js'},
 {label:'元資料目錄',path:'scripts/metadata-catalog.js',test:'tests/metadata-catalog.test.js'},
 {label:'CSV 匯出契約',path:'data/csv-export.js',test:'tests/csv-export.test.js'}
];
async function validateRegistry(reg,{readSchema=p=>read(p),canonical=read(ACTIVE_SCHEMA),validatorSha=null}={}){
 const {version,compareVersion,validateSchema,compareSchemas}=await import('../contracts/compatibility.js');
 ensure(exact(reg,RKEYS)&&reg.registryVersion==='1.0.0'&&reg.policyVersion===POLICY&&reg.contractId===ID,'Invalid contract registry header');
 ensure(Array.isArray(reg.versions)&&reg.versions.length>0&&reg.versions.length<=30&&Array.isArray(reg.events)&&reg.events.length>0&&reg.events.length<=150,'Registry size or shape invalid');
 const by=new Map(),schemas=new Map(),diffs=new Map(),raws=new Map();
 for(const [i,v] of reg.versions.entries()){
  ensure(exact(v,VKEYS)&&version(v.version)&&!by.has(v.version)&&v.schemaPath==='schemas/contracts/'+ID+'/'+v.version+'.schema.json'&&hex(v.schemaSha256)&&hex(v.validatorSha256)&&[v.change,v.migration,v.rollback,v.consumerPlan].every(note),'Invalid version descriptor');
  ensure(i===0?v.version==='1.0.0'&&v.previousVersion===null:by.has(v.previousVersion)&&compareVersion(reg.versions[i-1].version,v.version)<0,'Version order or predecessor invalid');
  const bytes=readSchema(v.schemaPath);ensure(typeof bytes==='string'&&Buffer.byteLength(bytes)<=262144&&sha(bytes)===v.schemaSha256,'Schema digest mismatch: '+v.version);
  const schema=JSON.parse(bytes);validateSchema(schema,v.version);by.set(v.version,v);schemas.set(v.version,schema);raws.set(v.version,bytes);
  if(i>0){const d=compareSchemas(schemas.get(v.previousVersion),schema,v.previousVersion,v.version);ensure(d.passesPolicy,'Schema evolution policy blocked '+v.version+' (requires '+d.requiredBump+'; unknown diagnostics: '+d.unknown+')');diffs.set(v.version,d);}
 }
 const states=new Map();let active=null,lastActive=null;
 for(const [i,e] of reg.events.entries()){
  ensure(exact(e,EKEYS)&&by.has(e.version)&&note(e.reference),'Invalid lifecycle event');
  const old=states.get(e.version);
  if(i===0){ensure(e.version==='1.0.0'&&e.to==='active','First event must adopt existing baseline');active=e.version;lastActive=e.version;}
  else if(e.to==='draft'){ensure(!old&&active&&by.get(e.version).previousVersion===active,'Draft must reference active predecessor');}
  else if(e.to==='active'){ensure(old==='draft'&&active===null&&by.get(e.version).previousVersion===lastActive,'Activate only a draft replacing the last active version');active=e.version;lastActive=e.version;}
  else if(e.to==='deprecated'){ensure(old==='active'&&active===e.version,'Only active can be deprecated');active=null;}
  else if(e.to==='retired'){ensure(old==='deprecated','Only deprecated can retire');}
  else if(e.to==='withdrawn'){ensure(old==='draft','Only draft can be withdrawn');}
  else throw Error('Unknown lifecycle state');
  states.set(e.version,e.to);
 }
 ensure(states.size===by.size&&active!==null&&[...states.values()].filter(x=>x==='active').length===1,'Every version must have a lifecycle state and exactly one active');
 ensure(raws.get(active)===canonical,'Active schema must byte-match canonical generated schema; stage a new version before changing it');
 const validators={'1.0.0':VALIDATOR,'2.0.0':'data/evidence-contracts-v2.js','3.0.0':'data/evidence-contracts-v3.js'};
 if(validatorSha===null){for(const v of reg.versions)ensure(validators[v.version]&&hashFile(validators[v.version])===v.validatorSha256,'Pinned validator mismatch: '+v.version);validatorSha=hashFile(validators[active]);}
 ensure(by.get(active).validatorSha256===validatorSha,'Runtime validator changed without an active contract version update');
 return {active,states,schemas,diffs};
}
function verifyPrefix(old,current){
 ensure(exact(old,RKEYS)&&old.registryVersion===current.registryVersion&&old.policyVersion===current.policyVersion&&old.contractId===current.contractId,'Registry policy/history replaced; requires explicit policy upgrade');
 for(const k of ['versions','events'])ensure(Array.isArray(old[k])&&current[k].length>=old[k].length&&JSON.stringify(current[k].slice(0,old[k].length))===JSON.stringify(old[k]),'Append-only registry history violated: '+k);
 const oldStates=new Map(old.events.map(e=>[e.version,e.to]));
 for(const e of current.events.slice(old.events.length)){
  if(e.to==='active')ensure(oldStates.get(e.version)==='draft','Activation requires draft registered in prior checked-in revision');
  if(e.to==='retired')ensure(oldStates.get(e.version)==='deprecated','Retirement requires prior checked-in deprecation');
 }
 return true;
}
// Emit unchanged schema subtrees once. Only the generated browser index uses
// sharing. The archived JSON, compatibility comparisons and digests stay exact.
function schemaLiteral(value,previous,ref){
 const raw=JSON.stringify(value);
 if(!value||!previous||typeof value!=='object'||typeof previous!=='object'||Array.isArray(value)||Array.isArray(previous))return raw;
 // Spreading the preceding object is lossless only if its keys remain an ordered prefix.
 const keys=Object.keys(value);
 if(!Object.keys(previous).every((k,i)=>keys[i]===k))return raw;
 const fields=['...'+ref];
 for(const key of keys){
  if(Object.hasOwn(previous,key)&&JSON.stringify(value[key])===JSON.stringify(previous[key]))continue;
  const name=JSON.stringify(key);
  fields.push(name+':'+schemaLiteral(value[key],previous[key],ref+'['+name+']'));
 }
 const compact='{'+fields.join(',')+'}';
 return compact.length<raw.length?compact:raw;
}
function browserIndex(index){
 const lines=['// Generated contract metadata; never approval, migration or data publication.'];
 const versions=index.versions.map((v,i)=>{
  const prior=index.versions[i-1]?.schema;
  lines.push('const schema'+i+' = '+schemaLiteral(v.schema,prior,'schema'+(i-1))+';');
  return {...v,schema:null};
 });
 lines.push('const CONTRACT_INDEX = '+JSON.stringify({...index,versions})+';');
 // Clone once per version so a consumer editing a sample cannot alter another version.
 versions.forEach((_,i)=>lines.push('CONTRACT_INDEX.versions['+i+'].schema = structuredClone(schema'+i+');'));
 return lines.join('\n')+'\nexport { CONTRACT_INDEX };\n';
}
async function build(){
 const reg=JSON.parse(read(REGISTRY)),v=await validateRegistry(reg);
 for(const c of CONSUMERS)for(const p of [c.path,c.test])ensure(fs.existsSync(path.join(root,p)),'Missing impacted consumer: '+p);
 for(const r of REFERENCES)for(const p of r.authority)ensure(fs.existsSync(path.join(root,p)),'Missing contract inventory authority: '+p);
 const registered=new Set(reg.versions.map(x=>path.basename(x.schemaPath)));
 ensure(fs.readdirSync(path.join(root,'schemas/contracts/evidence-bundle')).every(n=>registered.has(n)),'Unregistered version archive');
 const index={schemaVersion:'1.0.0',policyVersion:POLICY,scope:'public-contract-metadata-only',registrySha256:hashFile(REGISTRY),contractId:ID,activeVersion:v.active,
  versions:reg.versions.map(x=>({...x,status:v.states.get(x.version),schema:v.schemas.get(x.version),compatibility:v.diffs.get(x.version)||null})),
  events:reg.events,consumers:CONSUMERS,references:REFERENCES,limits:['Only canonical evidence bundle and its four evidence record definitions are registered.','Shape diagnostics cannot prove statistical semantics, cross-record rules, historical migrations or human approval.','Code-defined references are inventory only; existing independent gates remain authoritative.']};
 return {index,body:browserIndex(index)};
}
async function verifyHistory(prior){
 ensure(/^[a-f0-9]{40}$/.test(prior||''),'Verified prior commit SHA required');
 const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
 git(['cat-file','-e',prior+'^{commit}']);
 const current=JSON.parse(read(REGISTRY));await validateRegistry(current);
 const paths=git(['ls-tree','-r','--name-only',prior,'schemas/contracts/']).split('\n');
 if(!paths.includes(REGISTRY)){
  // First introduction must contain exactly the existing evidence version; no manufactured earlier history.
  ensure(current.versions.length===1&&current.events.length===1&&current.versions[0].version==='1.0.0','Invalid initial registry adoption');
  ensure(git(['show',prior+':'+ACTIVE_SCHEMA])===read(ACTIVE_SCHEMA)&&sha(git(['show',prior+':'+VALIDATOR]))===hashFile(VALIDATOR),'Initial registry must adopt unmodified existing evidence contract');
 }else{
  const old=JSON.parse(git(['show',prior+':'+REGISTRY]));verifyPrefix(old,current);
  for(const v of old.versions)ensure(git(['show',prior+':'+v.schemaPath])===read(v.schemaPath),'Archived contract changed: '+v.version);
 }
 console.log('Append-only contract history verified against '+prior.slice(0,12));
}
async function main(){
 const [mode,...args]=process.argv.slice(2);
 if(mode==='--verify-history'&&args.length===1)return verifyHistory(args[0]);
 if(mode==='--compare'&&args.length===3){
  const [oldVersion,newVersion,file]=args,reg=JSON.parse(read(REGISTRY)),v=await validateRegistry(reg);
  ensure(v.schemas.has(oldVersion),'Unknown registered baseline');
  const stat=fs.statSync(file);ensure(stat.isFile()&&stat.size<=262144,'Candidate must be a local JSON file <= 256 KiB');
  const {compareSchemas}=await import('../contracts/compatibility.js');
  const bytes=fs.readFileSync(file);
  const diff=compareSchemas(v.schemas.get(oldVersion),JSON.parse(bytes.toString('utf8')),oldVersion,newVersion);
  console.log(json({...diff,baselineSha256:reg.versions.find(x=>x.version===oldVersion).schemaSha256,candidateSha256:sha(bytes),notApproval:true}));if(!diff.passesPolicy)process.exitCode=1;return;
 }
 ensure(['--write','--verify'].includes(mode)&&!args.length,'Use --write | --verify | --verify-history PRIOR_SHA | --compare OLD_VERSION NEW_VERSION FILE');
 const out=await build();
 if(mode==='--write')fs.writeFileSync(path.join(root,INDEX),out.body);
 else ensure(read(INDEX)===out.body,'Stale contract index; regenerate acceptance release');
 console.log('Contract lifecycle verified: '+out.index.contractId+' v'+out.index.activeVersion+'; '+out.index.versions.length+' archived version(s); '+out.index.references.length+' reference-only contracts.');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={build,validateRegistry,verifyPrefix,verifyHistory,REGISTRY,INDEX};

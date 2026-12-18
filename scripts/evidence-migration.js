// Node-only operator utility. Actual inspection is read-only. Execution and
// restore are deliberately restricted to the exact built-in synthetic scenario;
// no write path to the repository, production ledger, ETL or network.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {root,read}=require('./site-manifest');
const {validateRegistry}=require('./contract-lifecycle');
const REPO=fs.realpathSync(root),LIMIT=4*1024*1024;
const ok=(v,m)=>{if(!v)throw Error(m)},json=v=>JSON.stringify(v,null,2)+'\n',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bytes=v=>Buffer.from(json(v),'utf8');
const beneath=(base,p)=>{const r=path.relative(base,p);return r===''||(!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r))};
function outside(p){
 const target=path.resolve(p),parent=fs.realpathSync(path.dirname(target)),actual=path.join(parent,path.basename(target));
 ok(!beneath(REPO,actual),'Output/restore directory must be outside the repository');
 return actual;
}
function readBounded(file,limit=LIMIT){
 const st=fs.lstatSync(file);ok(st.isFile()&&!st.isSymbolicLink()&&st.size<=limit,'Expected bounded regular file, not a symlink');return fs.readFileSync(file);
}
function writeNewDir(dir,artifacts){
 const dest=outside(dir);fs.mkdirSync(dest,{mode:0o700});
 // READY is written last. A partial failure is not a usable backup.
 try{
  for(const [name,b] of Object.entries(artifacts)){ok(/^[A-Za-z0-9.-]+$/.test(name)&&name!=='..'&&name!=='.','Unsafe artifact name');fs.writeFileSync(path.join(dest,name),b,{flag:'wx',mode:0o600});}
  return dest;
 }catch(e){throw Error('Incomplete artifact directory; never use without READY: '+e.message);}
}
async function artifactSet(scenario){
 ok(['upgrade','downgrade'].includes(scenario),'Execution requires an explicit upgrade or downgrade synthetic scenario');
 const {rehearsal}=await import('../migration/demo.js');
 const run=await rehearsal(scenario);
 const files={'original.json':bytes(run.input),'candidate.json':bytes(run.candidate),'report.json':bytes(run.report)};
 const manifest={schemaVersion:'1.0.0',policyVersion:run.report.policyVersion,scope:run.report.scope,scenario,notApproval:true,notPublication:true,files:Object.fromEntries(Object.entries(files).map(([k,b])=>[k,{sha256:sha(b),bytes:b.length}]))};
 const receipt=bytes(manifest);
 return {manifest,files:{...files,'manifest.json':receipt,'READY':Buffer.from(sha(receipt)+'\n')}};
}
async function executeDemo(scenario,dest){const run=await artifactSet(scenario);return {directory:writeNewDir(dest,run.files),manifest:run.manifest};}
async function restoreDemo(sourceDir,dest){
 const source=outside(sourceDir);const st=fs.lstatSync(source);
 ok(st.isDirectory()&&!st.isSymbolicLink()&&fs.realpathSync(source)===source,'Expected an isolated regular artifact directory');
 const manifest=readBounded(path.join(source,'manifest.json'),262144);const received=JSON.parse(manifest.toString('utf8'));
 const expected=await artifactSet(received.scenario);
 const names=fs.readdirSync(source).sort();
 ok(JSON.stringify(names)===JSON.stringify(Object.keys(expected.files).sort()),'Missing or extra artifact; cannot restore');
 for(const [name,b] of Object.entries(expected.files)){
  const actual=readBounded(path.join(source,name));
  ok(actual.equals(b),'Artifact mismatch: '+name);
 }
 // Exact match to reproducible built-in scenario, not a self-reported manifest.
 // Never alter original/candidate artifacts; restore bytes into a new directory.
 const receipt=bytes({schemaVersion:'1.0.0',policyVersion:expected.manifest.policyVersion,scope:'synthetic-restore-only',scenario:received.scenario,restoredSha256:sha(expected.files['original.json']),verifiedExecutionManifestSha256:sha(manifest),notApproval:true,notPublication:true});
 return {directory:writeNewDir(dest,{'restored-original.json':expected.files['original.json'],'restore-report.json':receipt,'READY':Buffer.from(sha(receipt)+'\n')}),restoredSha256:sha(expected.files['original.json'])};
}
async function verify(){
 const {ACTIVE_EVIDENCE_RUNTIME_VERSION,READABLE_EVIDENCE_VERSIONS,compileVersionedEvidence}=await import('../data/evidence-version-router.js');
 const {EVIDENCE_CONTRACT_VERSION,evidenceContext,evidenceJsonSchema}=await import('../data/evidence-contracts.js');
 const registry=JSON.parse(read('schemas/contracts/registry.json')),state=await validateRegistry(registry);
 const expected=[...state.states].filter(([,status])=>['active','deprecated'].includes(status)).map(([v])=>v).sort();
 ok(state.active===ACTIVE_EVIDENCE_RUNTIME_VERSION&&state.active===EVIDENCE_CONTRACT_VERSION&&JSON.stringify(expected)===JSON.stringify([...READABLE_EVIDENCE_VERSIONS].sort()),'Executable readers do not match the registered active/deprecated versions');
 ok(json(evidenceJsonSchema())===read('schemas/evidence-bundle.schema.json'),'Canonical schema changed');
 const empty={schemaVersion:state.active,sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}};
 ok(compileVersionedEvidence(empty,evidenceContext()).valid,'Active reader failed empty bundle');
 const {verifyRehearsal,V2}=await import('../migration/demo.js');ok(!READABLE_EVIDENCE_VERSIONS.includes(V2),'Synthetic reader leaked into registered runtime');
 const result=await verifyRehearsal();
 ok(!compileVersionedEvidence(result.up.candidate,evidenceContext()).valid,'Synthetic candidate leaked into real reader');
 return {registeredVersions:expected,active:state.active,syntheticRoundTrip:true,semanticSha256:result.up.report.semanticSha256};
}
async function main(){
 const [flag,...args]=process.argv.slice(2);
 if(flag==='--verify'&&!args.length){console.log(json(await verify()));return;}
 if(flag==='--inspect'&&args.length===1){const {inspectBytes}=await import('../migration/inspection.js');const r=await inspectBytes(new Uint8Array(readBounded(args[0])));console.log(json(r));if(r.status!=='valid')process.exitCode=1;return;}
 if(flag==='--dry-run'&&args.length===1){const {rehearsal}=await import('../migration/demo.js');console.log(json((await rehearsal(args[0])).report));return;}
 if(flag==='--execute-demo'&&args.length===2){console.log(json(await executeDemo(args[0],args[1])));return;}
 if(flag==='--restore-demo'&&args.length===2){console.log(json(await restoreDemo(args[0],args[1])));return;}
 throw Error('Use --verify | --inspect FILE | --dry-run SCENARIO | --execute-demo upgrade|downgrade NEW_DIR | --restore-demo RUN_DIR NEW_DIR');
}
if(require.main===module)main().catch(e=>{console.error('Migration blocked: '+e.message);process.exitCode=1;});
module.exports={verify,executeDemo,restoreDemo};

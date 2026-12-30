// Deterministic public-data inventory + fail-closed preflight. No credential logging or repo writes except explicit generated summaries.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,read,htmlEntries}=require('./site-manifest');
const {classify,mayPublish,validPath,PRIVATE_DIRS,CLASSIFICATIONS}=require('./security/classification');
const {credentialSignals,createPublicTextScanner}=require('./security/credential-check');
const {ACCESS_MATRIX}=require('./security/access');
const {snapshotPagesPolicy,WDI_PAGES_WORKFLOW,WDI_PAGES_ACTIONS}=require('../security/review-retirement.js');
const POLICY='security-framework-1.0.0';
const PAGES=['index.html','wdi-review.html','governance.html','monitoring.html','security.html','lineage.html','metadata.html','contracts.html','migration.html','regression.html','configuration.html','release.html','recovery.html','incidents.html','changes.html','services.html','performance.html','finops.html'];
// Verified v4 tag resolutions in their upstream repositories. Changing pins requires reviewed policy update.
const ACTIONS=Object.freeze({'actions/checkout':'11d5960a326750d5838078e36cf38b85af677262','actions/setup-node':'49933ea5288caeca8642d1e84afbd3f7d6820020','actions/upload-artifact':'ea165f8d65b6e75b540449e92b4886f43607fa02',...WDI_PAGES_ACTIONS});
const INTEGRITY='data/security-integrity.js',INDEX='data/security-index.js',SUMMARY='security/integrity-summary.js';
const HASH_EXCLUSIONS=new Set([INDEX,INTEGRITY,'data/acceptance-release.js','data/acceptance-reviews.js']);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const raw=p=>fs.readFileSync(path.join(root,p));
function csp(page){return ["default-src 'self'","script-src 'self'","style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","font-src 'self'","connect-src 'self'"+(page==='monitoring.html'?' https://api.github.com':page==='wdi-review.html'?' https://api.worldbank.org':''),"object-src 'none'","base-uri 'none'","form-action 'none'","frame-src 'none'","worker-src 'none'","manifest-src 'none'"].join('; ')}
function walk(dir='',base=root){
 const files=[];
 for(const e of fs.readdirSync(path.join(base,dir),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  const f=path.posix.join(dir,e.name);
  // Scratch fallback excludes only local output directories from discovery; real git scan checks even ignored-but-tracked files.
  if(e.isDirectory()){if(!PRIVATE_DIRS.has(e.name.toLowerCase())&&e.name!=='.git')files.push(...walk(f,base))}
  else files.push(f);
 }
 return files;
}
function repoFiles({base=root,preferGit=true}={}){
 if(preferGit&&fs.existsSync(path.join(base,'.git'))){
  const list=(...args)=>execFileSync('git',['ls-files','-z',...args],{cwd:base,maxBuffer:16*1024*1024,encoding:'utf8'}).split('\0').filter(Boolean);
  // Include locally materialized immutable URLs even when ignored by Git.
  return [...new Set([...list('--cached','--others','--exclude-standard'),...list('--others','--','runtime/')])].sort();
 }
 return walk('',base).sort();
}
function safeRead(base,f){
 if(!validPath(f))throw Error('blocked-path');
 const p=path.resolve(base,f),st=fs.lstatSync(p);
 if(!st.isFile()||st.isSymbolicLink()||fs.realpathSync(p)!==p)throw Error('not-regular-file');
 if(st.size>32*1024*1024)throw Error('file-size-limit');
 return fs.readFileSync(p);
}
const textFile=f=>/\.(?:js|json|md|html|css|yml|csv|txt)$/.test(f)||['.gitattributes','.gitignore','.nojekyll'].includes(f)||
 /^scripts\/wpp-snapshots\/(?:collect|collect-test)\.py$/.test(f);
function scanPublicTree({base=root,files=repoFiles({base}),contents=null}={}){
 const findings=[],counts=Object.create(null),scanText=createPublicTextScanner();
 const issue=(file,rule)=>findings.push({file:credentialSignals(file).length?'(redacted credential-shaped path)':file,rule});
 for(const f of files){
  if(credentialSignals(f).length){issue(f,'credential-shaped-filename');continue}
  const group=classify(f);counts[group]=(counts[group]||0)+1;
  if(!mayPublish(f)){issue(validPath(f)?f:'(invalid path)',group);continue}
  if(!textFile(f)){issue(f,'unreviewed-file-type');continue}
  let text,rules;
  try{const bytes=contents===null?safeRead(base,f):contents.get(f);({text,rules}=scanText(bytes,f.startsWith('runtime/')))}
  catch{issue(f,'unreadable-nontext-or-oversized');continue}
  for(const rule of rules)issue(f,rule);
  // Review notes may be JSON escaped. Historical ledger stores original packets in base64.
  if(f==='data/publication-ledger.json'||/^review-submissions\/.*\.json$/.test(f)){
   try{
    const obj=JSON.parse(text);
    const packets=f==='data/publication-ledger.json'?obj.transactions.filter(t=>t.packetBase64!==null).map(t=>{const b=Buffer.from(t.packetBase64,'base64');if(b.length>4*1024*1024)throw Error('size');return JSON.parse(b.toString('utf8'))}):[obj];
    for(const p of packets){
     for(const e of Array.isArray(p.events)?p.events:[])if(typeof e.note==='string')for(const rule of credentialSignals(e.note))issue(f,'decoded-'+rule);
     if(p.kind==='gese-ai-review-response')for(const checks of [p.source,...(Array.isArray(p.rows)?p.rows.map(r=>r.checks):[])])for(const c of Object.values(checks||{}))for(const field of [c?.note,c?.reference])if(typeof field==='string')for(const rule of credentialSignals(field))issue(f,'decoded-'+rule);
    }
   }catch{issue(f,'invalid-public-review-or-ledger-json')}
  }
 }
 const unique=[...new Map(findings.map(x=>[x.file+'\0'+x.rule,x])).values()].sort((a,b)=>a.file.localeCompare(b.file)||a.rule.localeCompare(b.rule));
 return {files:files.length,counts,findings:unique};
}
const PAGES_DEPLOY_JOB=[
 '  deploy:',
 '    needs: build',
 "    if: needs.build.outputs.publish == 'true'",
 '    runs-on: ubuntu-latest',
 '    permissions:',
 '      pages: write',
 '      id-token: write',
 '    environment:',
 '      name: github-pages',
 '      url: ${{ steps.pages.outputs.page_url }}',
 '    steps:',
 '      - name: Deploy the verified artifact',
 '        id: pages',
 '        uses: actions/deploy-pages@'+WDI_PAGES_ACTIONS['actions/deploy-pages']+' # v4'
].join('\n');
const PAGES_BUILD_GUARD=[
 'jobs:',
 '  build:',
 '    if: >-',
 "      github.repository == 'lok274/global-economy-explorer' && github.ref == 'refs/heads/gh-pages' &&",
 "      (github.event_name == 'workflow_dispatch' || vars.WDI_PAGES_ACTIVE == 'true') &&",
 "      (github.event_name != 'workflow_run' ||",
 "       (github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.event == 'push' &&",
 "        github.event.workflow_run.head_branch == 'gh-pages' && github.event.workflow_run.head_repository.full_name == github.repository))"
].join('\n');
function checkWorkflows(files=repoFiles(),reader=read){
 const paths=files.filter(p=>/^\.github\/workflows\/.*\.yml$/.test(p)),findings=[],uses=[];
 for(const f of paths){
  const text=reader(f),fail=rule=>findings.push({file:f,rule});
  let readOnly=text;
  if(f===WDI_PAGES_WORKFLOW){
   const split=text.indexOf('\n  deploy:');
   if(split<0||text.slice(split+1).trimEnd()!==PAGES_DEPLOY_JOB)fail('pages-deploy-job-not-bounded');
   else readOnly=text.slice(0,split);
   if(!readOnly.includes('\n'+PAGES_BUILD_GUARD+'\n')||/^  pull_request\s*:/m.test(readOnly))fail('pages-source-not-trusted');
  }
  if(!/^permissions:\s*\n(?:  [a-z-]+: read\s*\n)+/m.test(readOnly)||/^\s*permissions:\s*(?:write-all|read-all|\{)/m.test(readOnly)||/^\s*[a-z-]+:\s*['"]?write(?:-all)?['"]?\s*(?:#.*)?$/m.test(readOnly))fail('workflow-permissions-not-explicit-read-only');
  if(/\bpull_request_target\s*:/.test(text))fail('privileged-pr-trigger');
  const lines=text.split('\n');
  for(let i=0;i<lines.length;i++){
   const m=lines[i].match(/^\s*-?\s*uses:\s*([^\s#]+)(?:\s+#.*)?$/);
   if(!m){if(/^\s*(?:-\s*)?uses\s*:/.test(lines[i]))fail('unrecognized-action-reference');continue;}
   const [action,ref]=m[1].split('@');uses.push({file:f,action,ref:ref||''});
   if(!Object.hasOwn(ACTIONS,action)||ref!==ACTIONS[action]||!(/^[0-9a-f]{40}$/).test(ref||''))fail('action-not-approved-full-sha');
   if(Object.hasOwn(WDI_PAGES_ACTIONS,action)&&(f!==WDI_PAGES_WORKFLOW||action==='actions/deploy-pages'&&readOnly.includes(m[1])))fail('pages-action-outside-approved-job');
   if(action==='actions/checkout'){
    const step=[];for(let j=i+1;j<lines.length&&!/^\s*-\s/.test(lines[j]);j++)step.push(lines[j]);
    if(!step.some(l=>/^\s*persist-credentials:\s*false\s*$/.test(l)))fail('checkout-retains-token');
   }
  }
 }
 if(!paths.length)findings.push({file:'.github/workflows',rule:'no-workflows'});
 return {files:paths.length,uses,findings};
}
function checkPages(){
 const findings=[];
 for(const f of PAGES){
  const text=read(f),expected='<meta http-equiv="Content-Security-Policy" content="'+csp(f)+'">';
  if(!text.includes(expected)||text.indexOf(expected)>text.search(/<(?:script|link)\b/i))findings.push({file:f,rule:'csp-missing-or-misordered'});
  if(!text.includes('<meta name="referrer" content="no-referrer">'))findings.push({file:f,rule:'referrer-policy'});
  if(/<[A-Za-z][^>]*\s+on[a-z]+\s*=/i.test(text))findings.push({file:f,rule:'inline-event-handler'});
  if(/\b(?:src|href)\s*=\s*["']\s*javascript:/i.test(text))findings.push({file:f,rule:'javascript-url'});
  try{htmlEntries(text)}catch{findings.push({file:f,rule:'invalid-script-entry'})}
 }
 return findings;
}
function isImmutable(p){
 if(p.startsWith('series/'))return true;
 if(p.startsWith('scripts/runtime-deltas/'))return true;
 return /^(?:runtime\/|schemas\/contracts\/evidence-bundle\/|data\/imports\/|scripts\/publication\/sources\/|data\/governance\/releases\/|data\/lineage\/|review-submissions\/[^/]+\.json$|data\/monitoring\/coverage-anchor\.json$|data\/regression\/baseline-[a-z0-9-]+\.json$|data\/configuration\/releases\/|performance\/baseline(?:-v[0-9]+)?\.js$)/.test(p);
}
function immutableChanges(diff){
 return diff.split('\n').filter(Boolean).map(line=>line.split('\t')).filter(([status,...paths])=>status!=='A'&&paths.some(isImmutable)).map(([status,...paths])=>({status,paths:paths.filter(isImmutable)}));
}
function verifyHistory(prior,{base=root}={}){
 if(!/^[a-f0-9]{40}$/.test(prior||''))throw Error('Verified prior commit SHA required');
 const diff=execFileSync('git',['diff','--name-status','--no-renames',prior,'HEAD'],{cwd:base,encoding:'utf8',maxBuffer:16*1024*1024});
 const changes=immutableChanges(diff);
 // Existing runtime URLs and standalone delta packs remain immutable.
 // A volume can grow only by preserving its entire previous byte prefix.
 require('./runtime-volumes').verifyHistory(prior,base);
 if(changes.length)throw Error('Immutable history violation: '+changes.map(x=>x.status+' '+x.paths.map(p=>credentialSignals(p).length?'(redacted path)':p).join(', ')).join('; '));
 return true;
}
function build(){
 // Versioned integrity metadata binds exact working data bytes but excludes self-referential generated tokens.
 // Review submission is not inventoried here because review-only PRs are unmerged; scanned separately.
 const files=walk('data').concat(walk('schemas')).sort().filter(p=>!HASH_EXCLUSIONS.has(p));
 const records=files.map(p=>{
  const group=classify(p);if(credentialSignals(p).length)throw Error('Credential-shaped inventory path rejected');if(!mayPublish(p))throw Error('Unclassified integrity member: '+p);
  const bytes=safeRead(root,p);return {path:p,group,sha256:sha(bytes),bytes:bytes.length};
 });
 if(records.length>4000||records.reduce((n,r)=>n+r.bytes,0)>128*1024*1024)throw Error('Integrity inventory exceeds current bounds; partition before publication');
 const groups=Object.create(null);
 for(const r of records){const g=groups[r.group]??={count:0,bytes:0};g.count++;g.bytes+=r.bytes}
 const inventory={schemaVersion:'1.0.0',policyVersion:POLICY,records};
 const manifestSha256=sha(json(inventory));
 const workflows=checkWorkflows(),pages=checkPages();
 if(workflows.findings.length||pages.length)throw Error('Security policy checks failed: '+JSON.stringify([...workflows.findings,...pages]));
 const index={schemaVersion:'1.0.0',policyVersion:POLICY,access:ACCESS_MATRIX,classifications:CLASSIFICATIONS,integrity:{manifestSha256,total:records.length,bytes:records.reduce((n,r)=>n+r.bytes,0),groups},workflows:{count:workflows.files,uses:workflows.uses.length,pins:ACTIONS},pages:PAGES.map(page=>({page,policy:csp(page)})),limits:{branchProtection:'not-verified-or-changed',headers:'meta-csp-only',history:'append-only CI comparison',credentialScan:'heuristic-current-checked-tree',backup:'local-manual-tested-mechanism'}};
 // Preserve the previously published policy file byte-for-byte. Only aggregate integrity
 // statistics are regenerated. Changes to roles, pins or CSP require independent policy review.
 const baseline=JSON.parse(read(INDEX).split('const SECURITY_INDEX = ')[1].split(';\nexport { SECURITY_INDEX };')[0]);
 const {integrity:oldIntegrity,...oldPolicy}=baseline,{integrity:currentIntegrity,...currentPolicy}=index;
 // Explicit owner-authorized retirement: only the two removed read-only workflows.
 const expected=['.github/workflows/data-observability.yml','.github/workflows/research-validation.yml','.github/workflows/wdi-etl.yml',WDI_PAGES_WORKFLOW];
 const actual=walk().filter(f=>/^\.github\/workflows\/.*\.ya?ml$/.test(f)).sort();
 if(json(index.access)!==json(oldPolicy.access)||json(index.classifications)!==json(oldPolicy.classifications))throw Error('Original security access and classification policy differs from baseline.');
 const revised=snapshotPagesPolicy(oldPolicy);
 // The exact owner-authorized role labels retire identities; no grants or pins change.
 index.access=revised.access;index.classifications=revised.classifications;currentPolicy.access=revised.access;currentPolicy.classifications=revised.classifications;
 if(json(actual)!==json(expected)||json(revised)!==json(currentPolicy))throw Error('Security policy differs from the reviewed workflow projection.');
 return {inventory,index,files:{[INTEGRITY]:'// Generated exact data file fingerprints. No raw contents.\nconst SECURITY_INTEGRITY = '+json(inventory).trimEnd()+';\nexport { SECURITY_INTEGRITY };\n',[SUMMARY]:'// Generated public aggregate counts and digest only; no access policies, file paths or identity information.\nconst INTEGRITY_SUMMARY = '+json(currentIntegrity).trimEnd()+';\nexport { INTEGRITY_SUMMARY };\n'}};
}
function main(){
 const [mode,...args]=process.argv.slice(2);
 if(mode==='--verify-history'){if(args.length!==1)throw Error('Provide prior SHA');verifyHistory(args[0]);console.log('Immutable data, review packet and runtime history verified.');return}
 if(!['--write','--verify','--scan'].includes(mode)||args.length)throw Error('Use --write | --verify | --scan | --verify-history PRIOR_SHA');
 if(mode!=='--scan'){
  const result=build();
  for(const [file,body] of Object.entries(result.files)){if(mode==='--write')fs.writeFileSync(path.join(root,file),body);else if(read(file)!==body)throw Error('Stale security projection '+file+'; regenerate acceptance release')}
  console.log('Security integrity manifest verified: '+result.index.integrity.total+' source data/schema files; '+result.index.workflows.count+' workflows; '+result.index.pages.length+' page policies.');
 }
 const r=scanPublicTree();
 if(r.findings.length){for(const f of r.findings)console.error('SECURITY '+f.rule+' '+f.file);throw Error('Public tree security preflight rejected '+r.findings.length+' signal(s); matched values intentionally omitted')}
 console.log('Public tree preflight: '+r.files+' files; no high-confidence credential shapes or blocked paths detected. This is not comprehensive DLP.');
}
if(require.main===module)try{main()}catch(e){console.error(e.message);process.exitCode=1}
module.exports={POLICY,PAGES,ACTIONS,csp,repoFiles,scanPublicTree,checkWorkflows,checkPages,isImmutable,immutableChanges,verifyHistory,build};

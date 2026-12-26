// Strict static checks, optional actual-browser evidence against verified preview package.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),{read}=require('./site-manifest'),{auditPages}=require('./accessibility-audit'),{verifyPackage}=require('./release-management'),{browserSmoke,validateStartup}=require('./browser-quality');
const sha=x=>createHash('sha256').update(x).digest('hex');
async function main(){
 const [op,dir,flag,...rest]=process.argv.slice(2),{PAGES}=await import('../release/policy.js');if(rest.length)throw Error('Too many arguments');
 if(op==='--verify-static'&&!dir){const results=auditPages(PAGES,read),fail=results.filter(x=>!x.passed);console.log('Accessibility static shell checks: '+results.flatMap(x=>x.checks).filter(c=>c.passed).length+'/'+results.flatMap(x=>x.checks).length);if(fail.length){console.error(JSON.stringify(fail));process.exitCode=1}return}
 if(op==='--assess'&&dir&&(!flag||flag==='--browser-required')){
  const manifest=await verifyPackage(dir);if(manifest.environment!=='preview')throw Error('Only an isolated verified preview package is accepted');
  const staticPages=auditPages(PAGES,p=>fs.readFileSync(path.join(dir,'site',p),'utf8')),staticStatus=staticPages.every(p=>p.passed)?'pass':'fail';
  const browser=staticStatus==='pass'?await browserSmoke(dir,manifest):{status:'not-run',reason:'static-gate-failed',browser:null,startup:[],viewports:[],checks:[]};
  validateStartup(browser);
  if(browser.status==='not-run'&&staticStatus==='pass'){
   console.error('Browser not-run ('+browser.reason+'), '+browser.startup.length+' launch attempts. Recheck the same verified preview with --browser-required on a sandbox-capable Chromium host.');
  }
  const report={schemaVersion:'1.0.0',policyVersion:'frontend-quality-v1',kind:'accessibility-browser-quality',sourceScope:manifest.sourceScope,sourceCommit:manifest.sourceCommit,packageId:manifest.packageId,staticStatus,staticPages,browser,conformance:'not-assessed',coverage:'static-shell-and-bounded-browser-smoke-only'};
  console.log(JSON.stringify({...report,reportSha256:sha(JSON.stringify(report))},null,2));
  if(staticStatus==='fail'||browser.status==='fail'||flag==='--browser-required'&&browser.status!=='pass')process.exitCode=1;return
 }
 throw Error('Use --verify-static | --assess VERIFIED_PREVIEW_DIR [--browser-required]')
}
if(require.main===module)main().catch(e=>{console.error('Frontend quality rejected: '+e.message);process.exitCode=1})

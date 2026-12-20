// Stage 53E: local-only status evidence sidecar. Do NOT change the frozen WDI
// rows, Stage 53B task/packet identities, or the publication policy.
const crypto=require('node:crypto');
const a=require('./ai-review'),{hash}=require('./pipeline');
const {sha256,requireOk:ok}=require('../review/packet');
const {assertPublicText}=require('../security/credential-check');
const POLICY='wdi-observation-status-1',MAX=1024*1024,DOC_MAX=128*1024,DOC_TOTAL=640*1024,MAX_DOCS=26;
const MODES=['reported','estimated','forecast','unspecified','missing'];
const POSITIVE=MODES.slice(0,3);
const keys=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
const dig=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const utc=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const text=(v,min,max)=>typeof v==='string'&&v.trim()===v&&v.length>=min&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
const encode=v=>Buffer.from(JSON.stringify(v,null,2)+'\n');
function parse(bytes,max=MAX){
 ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=max,'Status evidence exceeds local bound');
 let v;try{v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('Invalid status evidence JSON')}
 ok(encode(v).equals(bytes),'Status evidence must be canonical JSON with no duplicate keys');return v;
}
function publicUrl(s){
 if(!text(s,12,500))return false;
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&(u.hostname==='worldbank.org'||u.hostname.endsWith('.worldbank.org'))}catch{return false}
}
function classifyRaw(row){
 // WDI Indicators JSON is not an asserted SDMX codebook. Never map an
 // unknown flag (including A/E/F) without row-specific provider evidence.
 if(!row.second||row.primary.value!==row.second.value||row.primary.obsStatus!==row.second.obsStatus)return {classification:'unspecified',reason:'second-retrieval-missing-or-conflict'};
 if(row.primary.value===null)return {classification:'missing',reason:'source-null'};
 if(row.primary.obsStatus==='')return {classification:'unspecified',reason:'blank-source-status'};
 return {classification:'unspecified',reason:'unresolved-provider-flag'};
}
async function buildTask(){
 const {task}=await a.buildTask();
 ok(task.rows.length===13,'Exact 13-record pilot required');
 const body={kind:'gese-observation-status-task',policy:POLICY,batchId:task.batchId,manifestSha256:task.manifestSha256,aiTaskSha256:task.taskSha256,sourceVersion:task.sourceVersion,sourceVersionDate:task.source.sourceVersionDate,retrievedAtUtc:task.retrievedAtUtc,sourceOrganization:task.source.series[0].sourceOrganization,indicatorUrl:task.source.series[0].indicatorUrl,
 rows:task.rows.map(r=>({observationId:r.observationId,observationSha256:r.observationSha256,primaryRecordSha256:r.primary.recordSha256,primaryPath:r.primary.path,primaryFileSha256:r.primary.sha256,primaryJsonPointer:r.primary.jsonPointer,economyId:r.economyId,sourceCountryCode:r.primary.sourceCountryCode,sourceCountryName:r.primary.sourceCountryName,seriesCode:r.seriesCode,year:r.year,rawValue:r.primary.value,normalizedValue:r.normalized.value,rawUnit:r.normalized.rawUnit,currency:r.normalized.currency,periodBasis:r.scope.periodBasis,periodStart:r.scope.periodStart,periodEnd:r.scope.periodEnd,proposedMode:r.proposedMode,rawStatus:r.primary.obsStatus,secondStatus:r.second?.obsStatus??null,rawFootnote:r.primary.footnote,sourceUrl:r.citation.url,baseline:classifyRaw(r)})),
 requirements:['Use actual row-specific World Bank documentary evidence tied to the exact frozen release, economy, indicator, period and raw USD value. Generic series/source lists, a blank raw flag, value agreement, a past year or current live revision are not sufficient.','Store evidence locally, including exact source text and literal excerpt; never upload this bundle. A signed assertion is not proof of the source text authenticity, semantic correctness or independent execution.','Use unspecified when there is insufficient or contradictory evidence. Do not reclassify staged rows or change data. No publication authority.']};
 return {...body,statusTaskSha256:hash(body)};
}
function template(task){
 return {kind:'gese-observation-status-response',policy:POLICY,statusTaskSha256:task.statusTaskSha256,agent:{provider:'',model:'',runId:''},completedAtUtc:'',documents:[],rows:task.rows.map(r=>({observationId:r.observationId,observationSha256:r.observationSha256,primaryRecordSha256:r.primaryRecordSha256,classification:r.baseline.classification,basis:r.baseline.classification==='missing'?'source-null':'insufficient-evidence',evidence:[],note:'No row-specific documentary evidence has yet been established.'}))};
}
function reportCounts(rows){return Object.fromEntries(MODES.map(k=>[k,rows.filter(x=>x.classification===k).length]))}
function audit(task){
 const rows=task.rows.map(r=>({observationId:r.observationId,economyId:r.economyId,rawStatus:r.rawStatus,proposedMode:r.proposedMode,classification:r.baseline.classification,reason:r.baseline.reason}));
 return {policy:POLICY,statusTaskSha256:task.statusTaskSha256,aiTaskSha256:task.aiTaskSha256,counts:reportCounts(rows),rows,publicationAllowed:false,sourceAuthenticityVerified:false,independenceVerified:false};
}
function makeDocument(url,body,retrievedAtUtc){
 ok(publicUrl(url)&&Buffer.isBuffer(body)&&body.length>0&&body.length<=DOC_MAX&&utc(retrievedAtUtc),'Invalid official source capture');
 let content;try{content=new TextDecoder('utf-8',{fatal:true}).decode(body)}catch{throw Error('Capture must be UTF-8 text')}
 ok(!content.includes('\0')&&Buffer.from(content).equals(body),'Capture must be exact UTF-8 text without BOM');assertPublicText(content);assertPublicText(url);
 return {url,retrievedAtUtc,sha256:sha256(body),text:content};
}
async function capture(url,{fetcher=fetch,clock=()=>new Date()}={}){
 ok(publicUrl(url),'Only public World Bank HTTPS documents accepted');
 let response;try{response=await fetcher(url,{redirect:'error',headers:{Accept:'application/json,text/plain,text/html,application/xml,text/xml'},signal:AbortSignal.timeout(30000)})}catch{throw Error('Source capture unavailable; keep status unspecified')}
 ok(response.ok&&response.body,'Source capture failed; keep status unspecified');
 const type=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
 ok(['application/json','text/plain','text/html','application/xml','text/xml','application/xhtml+xml'].includes(type),'Unsupported document format; retain unspecified');
 const reader=response.body.getReader(),parts=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;ok(n<=DOC_MAX,'Official document exceeds capture bound');parts.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}
 return makeDocument(url,Buffer.concat(parts),clock().toISOString());
}
// Text matching is conservative scope/shape validation, not proof that the
// document is authentic or that the excerpt is semantically true.
const escape=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function token(s,v){return new RegExp('(?:^|[^A-Za-z0-9_.-])'+escape(v)+'(?=$|[^A-Za-z0-9_.-])','i').test(s)}
const classMap={reported:'reported',observed:'reported',actual:'reported',estimate:'estimated',estimated:'estimated',forecast:'forecast',projected:'forecast'};
function explicitClass(excerpt){
 const m=[...excerpt.matchAll(/(?:^|[^A-Za-z0-9_-])(?:observation[\s_-]*status|data[\s_-]*status|obs_status|classification|status)\s*["']?\s*[:=]\s*["']?([A-Za-z][A-Za-z_-]*)\b/gi)];
 const values=new Set(m.map(x=>classMap[x[1].toLowerCase()]||'unspecified'));
 // A generic status legend or multi-class passage cannot settle a row.
 return values.size===1?[...values][0]:null;
}
function validateExcerpt(e,r,task,docs){
 ok(keys(e,['documentSha256','classification','locator','excerpt'])&&dig(e.documentSha256)&&POSITIVE.includes(e.classification)&&text(e.locator,3,240)&&text(e.excerpt,30,1200),'Invalid row-specific evidence');
 const d=docs.get(e.documentSha256);ok(d&&d.text.includes(e.excerpt),'Evidence excerpt is not in captured official document');
 const s=e.excerpt;
 ok(token(s,r.economyId)&&token(s,r.seriesCode)&&token(s,String(r.year))&&token(s,task.sourceVersionDate)&&token(s,String(r.rawValue))&&token(s,r.currency),'Evidence must anchor exact economy, series, year, frozen version date, raw value and currency');
 ok(explicitClass(s)===e.classification,'Document excerpt lacks one matching explicit status marker');
 assertPublicText(e.locator);assertPublicText(s);
 return d;
}
function signBytes(v){return Buffer.from('GESE observation status v1\0'+hash(v))}
function sign(v,signerId,key){
 ok(!Object.hasOwn(v,'signature')&&key?.asymmetricKeyType==='ed25519','Unsigned status response and Ed25519 key required');
 return {...v,signature:{signerId,value:crypto.sign(null,signBytes(v),key).toString('base64')}};
}
function signature(v,registry){
 const {signature:s,...body}=v;
 ok(keys(s,['signerId','value'])&&typeof s.value==='string'&&/^[A-Za-z0-9+/]{86}==$/.test(s.value),'Invalid status signature');
 const entry=registry.agents.find(x=>x.id===s.signerId);
 ok(entry?.enabled&&entry.provider===v.agent.provider&&entry.model===v.agent.model,'Status signer not currently registered/enabled for this model');
 ok(crypto.verify(null,signBytes(body),crypto.createPublicKey(entry.publicKey),Buffer.from(s.value,'base64')),'Invalid status signature');
 return {id:entry.id,publicKeySha256:sha256(crypto.createPublicKey(entry.publicKey).export({type:'spki',format:'der'}))};
}
async function verify(bytes,now=new Date(),{registry=a.loadTrust(),requireSigned=true}={}){
 const task=await buildTask(),v=parse(bytes);
 ok(keys(v,['kind','policy','statusTaskSha256','agent','completedAtUtc','documents','rows',...(Object.hasOwn(v||{},'signature')?['signature']:[])])&&v.kind==='gese-observation-status-response'&&v.policy===POLICY&&v.statusTaskSha256===task.statusTaskSha256,'Wrong or stale status task');
 ok(keys(v.agent,['provider','model','runId'])&&Object.values(v.agent).every(s=>text(s,1,100)&&/^[A-Za-z0-9][A-Za-z0-9 ._:/+@-]*$/.test(s))&&utc(v.completedAtUtc)&&Date.parse(v.completedAtUtc)>=Date.parse(task.retrievedAtUtc)&&Date.parse(v.completedAtUtc)<=+now,'Invalid status reviewer identity or time');
 const signer=Object.hasOwn(v,'signature')?signature(v,registry):null;ok(!requireSigned||signer,'Status resolution requires registered signer');
 ok(Array.isArray(v.documents)&&v.documents.length<=MAX_DOCS&&Array.isArray(v.rows)&&v.rows.length===13,'Invalid status evidence coverage');
 const docs=new Map(),used=new Set(),seen=new Set();let total=0;
 for(const d of v.documents){
  ok(keys(d,['url','retrievedAtUtc','sha256','text'])&&publicUrl(d.url)&&dig(d.sha256)&&typeof d.text==='string'&&utc(d.retrievedAtUtc)&&Date.parse(d.retrievedAtUtc)>=Date.parse(task.retrievedAtUtc)&&Date.parse(d.retrievedAtUtc)<=Date.parse(v.completedAtUtc)&&!docs.has(d.sha256),'Invalid/duplicate or stale captured document');
  const raw=Buffer.from(d.text);total+=raw.length;ok(raw.length>0&&raw.length<=DOC_MAX&&total<=DOC_TOTAL&&sha256(raw)===d.sha256&&new TextDecoder('utf-8',{fatal:true}).decode(raw)===d.text&&!d.text.includes('\0'),'Captured document SHA-256 or bounds mismatch');
  assertPublicText(d.text);assertPublicText(d.url);docs.set(d.sha256,d);
 }
 const rows=[];
 for(const r of v.rows){
  ok(keys(r,['observationId','observationSha256','primaryRecordSha256','classification','basis','evidence','note'])&&!seen.has(r.observationId)&&MODES.includes(r.classification)&&text(r.note,20,400)&&Array.isArray(r.evidence)&&r.evidence.length<=2,'Invalid or duplicate status row');seen.add(r.observationId);
  const expected=task.rows.find(x=>x.observationId===r.observationId);
  ok(expected&&expected.observationSha256===r.observationSha256&&expected.primaryRecordSha256===r.primaryRecordSha256,'Status row not bound to frozen observation');
  assertPublicText(r.note);
  const refs=r.evidence.map(e=>{const d=validateExcerpt(e,expected,task,docs);used.add(e.documentSha256);return {classification:e.classification,documentSha256:e.documentSha256,url:d.url}});
  ok(new Set(refs.map(x=>x.documentSha256)).size===refs.length,'Duplicate documentary evidence');
  if(expected.baseline.classification==='missing')ok(r.classification==='missing'&&r.basis==='source-null'&&!refs.length,'Missing source cannot acquire a classified value');
  else if(POSITIVE.includes(r.classification)){
   ok(expected.rawValue!==null&&expected.baseline.reason!=='second-retrieval-missing-or-conflict'&&r.basis==='row-specific-status'&&refs.length>0&&refs.every(x=>x.classification===r.classification),'Classification needs consistent evidence tied to exact row');
  }else{
   ok(r.classification==='unspecified','Non-null source cannot be classified as missing');
   ok(r.basis==='insufficient-evidence'&&!refs.length||r.basis==='conflicting-evidence'&&refs.length===2&&refs[0].classification!==refs[1].classification,'Unresolved status requires explicit insufficient or conflicting evidence');
  }
  rows.push({observationId:r.observationId,economyId:expected.economyId,rawStatus:expected.rawStatus,proposedMode:expected.proposedMode,classification:r.classification,basis:r.basis,references:refs,note:r.note});
 }
 ok(used.size===docs.size,'Unreferenced captured documents not allowed');
 const counts=reportCounts(rows);
 return {packet:v,task,rows,signer,report:{policy:POLICY,statusTaskSha256:task.statusTaskSha256,aiTaskSha256:task.aiTaskSha256,packetSha256:sha256(bytes),counts,signerVerified:Boolean(signer),allReportedAssertions:Boolean(signer)&&counts.reported===13,sourceAuthenticityVerified:false,semanticEvidenceVerified:false,agentIdentityVerified:false,independenceVerified:false,publicationAllowed:false}};
}
function suggestedChecks(valid){
 ok(valid.signer,'Signed status response required for handoff');
 return {kind:'gese-observation-status-handoff',policy:POLICY,statusTaskSha256:valid.task.statusTaskSha256,aiTaskSha256:valid.task.aiTaskSha256,packetSha256:valid.report.packetSha256,publicationAllowed:false,
  rows:valid.rows.map(r=>{
   const matches=r.classification==='reported'&&r.proposedMode==='reported'||r.classification==='estimated'&&r.proposedMode==='estimate'||r.classification==='forecast'&&r.proposedMode==='forecast';
   const ref=r.references[0];const outcome=r.classification==='unspecified'?'uncertain':matches?'pass':'fail';
   const note=(r.classification==='unspecified'?'Unresolved status: ':matches?'Signed row-specific status assertion; independently assess source context: ':'Classification does not match staged proposed mode: ')+r.note+(ref?' [document SHA-256 '+ref.documentSha256+']':'');
   return {observationId:r.observationId,classification:r.classification,suggestedStatusCheck:{outcome,reference:ref?.url||'',note}};
  }),warning:'Suggestions only. Agent must independently assess source authenticity, semantics and all original Stage 53B checks; this does not approve, sign or publish a Stage 53B packet.'};
}
module.exports={POLICY,MAX,DOC_MAX,MODES,encode,parse,publicUrl,classifyRaw,buildTask,template,audit,makeDocument,capture,explicitClass,sign,verify,suggestedChecks};

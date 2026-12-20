const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {read,htmlEntries,reachableModuleGraph}=require('../scripts/site-manifest');
const {build,validateRegistry,verifyPrefix}=require('../scripts/contract-lifecycle');
const {classify}=require('../scripts/security/classification'),{PAGES,isImmutable}=require('../scripts/security-framework');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},throws=(fn,r)=>{assert.throws(fn,r);n++},reject=async(fn,r)=>{await assert.rejects(fn,r);n++};
 const {compareSchemas,validateSchema,compareVersion}=await import('../contracts/compatibility.js');
 const {CONTRACT_INDEX:I}=await import('../data/contract-index.js');
 const oldBytes=read('schemas/contracts/evidence-bundle/1.0.0.schema.json'),old=JSON.parse(oldBytes),liveRegistry=JSON.parse(read('schemas/contracts/registry.json')),reg={...liveRegistry,versions:liveRegistry.versions.slice(0,1),events:liveRegistry.events.slice(0,1)};
 const base=reg.versions[0];eq(read(base.schemaPath),oldBytes);eq(base.schemaSha256,hash(oldBytes));eq(I,(await build()).index);
 eq(I.activeVersion,'2.0.0');eq(I.versions.length,3);eq(I.versions[0].status,'deprecated');eq(I.versions[1].version,'2.0.0');eq(I.versions[1].status,'active');eq(verifyPrefix({...liveRegistry,events:liveRegistry.events.slice(0,2)},liveRegistry),true);throws(()=>verifyPrefix(reg,liveRegistry),/prior checked-in/);eq(I.references.length,8);eq(I.registrySha256,hash(read('schemas/contracts/registry.json')));
 for(const [i,v] of I.versions.entries()){
  eq(json(v.schema),read(v.schemaPath));eq(hash(json(v.schema)),v.schemaSha256);
  if(i)ok(v.schema.$defs.Observation.properties.id!==I.versions[i-1].schema.$defs.Observation.properties.id);
 }
 eq(I.versions[2].version,'3.0.0');eq(I.versions[2].status,'draft');eq(I.versions[2].compatibility.requiredBump,'major');
 eq(verifyPrefix({...liveRegistry,versions:liveRegistry.versions.slice(0,-1),events:liveRegistry.events.slice(0,-1)},liveRegistry),true);
 eq(validateSchema(old,'1.0.0'),true);
 const next=(v='1.0.1')=>{const s=structuredClone(old);for(const o of [s,...Object.values(s.$defs)])o.properties.schemaVersion.const=v;s.title='candidate '+v;return s};
 const diff=(f,v='2.0.0')=>{const s=next(v);f(s);return compareSchemas(old,s,'1.0.0',v)};
 let d=diff(()=>{},'1.0.1');eq(d.backward.status,'compatible');eq(d.forward.status,'compatible');eq(d.requiredBump,'patch');eq(d.wireCompatible,false);eq(d.passesPolicy,true);
 d=diff(s=>{s.$defs.Source.properties.extra={type:'string'}},'1.1.0');eq(d.backward.status,'compatible');eq(d.forward.status,'incompatible');eq(d.requiredBump,'major');eq(d.passesPolicy,false);
 d=diff(s=>{s.$defs.Source.properties.extra={type:'string'};s.$defs.Source.required.push('extra')});eq(d.backward.status,'incompatible');eq(d.forward.status,'incompatible');ok(d.passesPolicy);
 d=diff(s=>{delete s.$defs.Source.properties.language;s.$defs.Source.required=s.$defs.Source.required.filter(k=>k!=='language')});ok(d.backward.issues.some(x=>x.code==='unknown-field'));ok(d.forward.issues.some(x=>x.code==='required'));
 d=diff(s=>{s.$defs.Observation.properties.rawValue={type:'number'}});ok(d.backward.issues.some(x=>x.code==='null-rejected'));eq(d.forward.status,'compatible');
 d=diff(s=>{s.$defs.Observation.properties.year.maximum=2025});ok(d.backward.issues.some(x=>x.code==='maximum'));
 d=diff(s=>{s.$defs.Observation.properties.transformation.properties.factor.exclusiveMinimum=1});ok(d.backward.issues.some(x=>x.code==='minimum'));
 d=diff(s=>{s.$defs.Observation.properties.status.enum.push('new-mode')},'1.1.0');eq(d.backward.status,'compatible');eq(d.forward.status,'incompatible');eq(d.passesPolicy,false);
 d=diff(s=>{s.$defs.Observation.properties.year={type:'string'}});ok(d.backward.issues.some(x=>x.code==='type'));ok(d.forward.issues.some(x=>x.code==='type'));
 d=diff(s=>{s.$defs.Observation.properties.year={type:'number',minimum:1,maximum:9999}});eq(d.backward.status,'compatible');eq(d.forward.status,'incompatible');
 d=diff(s=>{s.$defs.Observation.properties.qualityNotes.uniqueItems=false});ok(d.forward.issues.some(x=>x.code==='unique-items'));
 d=diff(s=>{s.$defs.Source.properties.publisher.pattern='^ABC$'});ok(d.unknown);eq(d.passesPolicy,false);
 d=diff(s=>{s.$defs.Source.properties.retrievedAt.format='uri'});ok(d.unknown);eq(d.passesPolicy,false);
 for(const f of [s=>{s.$defs.Source.properties.language.oneOf=[]},s=>{s.properties.sources.items.$ref='https://example.invalid/schema'},s=>{s.$defs.Source.properties.loop={$ref:'#/$defs/Source'}},s=>{s.$defs.Source.additionalProperties=true},s=>{s.$defs.Source.properties.schemaVersion.const='1.0.0'},s=>{s.$defs.Source.required.push('notDefined')}])throws(()=>diff(f),/Unsupported|unsupported|reference|reject unknown|schemaVersion|invalid object/);
 throws(()=>compareVersion('1.01.0','2.0.0'),/SemVer/);throws(()=>compareSchemas(old,old,'1.0.0','1.0.0'),/increase/);
 const proposal=next('1.0.1'),candidateBytes=json(proposal),draft={...base,version:'1.0.1',previousVersion:'1.0.0',schemaPath:'schemas/contracts/evidence-bundle/1.0.1.schema.json',schemaSha256:hash(candidateBytes),validatorSha256:'f'.repeat(64),change:'Synthetic test fixture, not a real change.',migration:'Synthetic migration plan for regression tests.',rollback:'Preserve original bytes and revert test fixture.',consumerPlan:'Run every affected regression test in isolation.'};
 const staged=structuredClone(reg);staged.versions.push(draft);staged.events.push({version:draft.version,to:'draft',reference:'Synthetic draft fixture only.'});
 const schema=p=>p===draft.schemaPath?candidateBytes:read(p);
 const activeOptions={readSchema:schema,canonical:oldBytes,validatorSha:base.validatorSha256};
 eq((await validateRegistry(staged,activeOptions)).states.get('1.0.1'),'draft');eq(verifyPrefix(reg,staged),true);
 await reject(()=>validateRegistry(staged,{...activeOptions,validatorSha:'0'.repeat(64)}),/validator changed/);
 await reject(()=>validateRegistry(staged,{...activeOptions,canonical:candidateBytes}),/byte-match/);
 await reject(()=>validateRegistry(staged,{...activeOptions,readSchema:p=>schema(p)+' '}),/digest mismatch/);
 const activated=structuredClone(staged);activated.events.push({version:'1.0.0',to:'deprecated',reference:'Synthetic deprecation from test fixture.'},{version:'1.0.1',to:'active',reference:'Synthetic activation from test fixture.'});
 eq((await validateRegistry(activated,{readSchema:schema,canonical:candidateBytes,validatorSha:draft.validatorSha256})).active,'1.0.1');
 eq(verifyPrefix(staged,activated),true);throws(()=>verifyPrefix(reg,activated),/prior checked-in/);
 const retired=structuredClone(activated);retired.events.push({version:'1.0.0',to:'retired',reference:'Synthetic retirement from test fixture.'});eq(verifyPrefix(activated,retired),true);throws(()=>verifyPrefix(staged,retired),/Retirement/);
 const rewritten=structuredClone(staged);rewritten.versions[0].change='Rewritten history should be rejected.';throws(()=>verifyPrefix(reg,rewritten),/Append-only/);
 const deleted=structuredClone(staged);deleted.events.shift();throws(()=>verifyPrefix(reg,deleted),/Append-only/);
 const malformed=structuredClone(staged);malformed.versions[1].schemaPath='../not-safe';await reject(()=>validateRegistry(malformed,activeOptions),/descriptor/);
 const activationWithoutDeprecation=structuredClone(staged);activationWithoutDeprecation.events.push(activated.events.at(-1));await reject(()=>validateRegistry(activationWithoutDeprecation,activeOptions),/Activate only/);
 const withdrawn=structuredClone(staged);withdrawn.events.push({version:'1.0.1',to:'withdrawn',reference:'Withdrawn synthetic draft in tests.'});eq((await validateRegistry(withdrawn,activeOptions)).states.get('1.0.1'),'withdrawn');
 eq(htmlEntries(read('contracts.html'))[0].file,'contracts/console.js');ok(PAGES.includes('contracts.html'));eq(classify('data/contract-index.js'),'public-operations');eq(classify(base.schemaPath),'public-contract');ok(isImmutable(base.schemaPath));
 const graph=reachableModuleGraph('contracts/console.js');ok(graph.every(p=>! /partitions\/|evidence-registry|official-observations|wdi-core-staging|\/imports\//.test(p)));ok(!reachableModuleGraph('app/core/bootstrap.js').some(p=>p.startsWith('contracts/')||p.includes('contract-index')));
 // Minimal DOM harness exercises controller bindings without claiming actual browser rendering.
 class FakeNode{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.handlers={};this.attributes={};this.textContent='';this.hidden=false;this.value='';this.files=[];}
  append(...a){this.children.push(...a);}
  replaceChildren(...a){this.children=a;if(this.tagName==='SELECT')this.value=a[0]?.value??'';}
  setAttribute(k,v){this.attributes[k]=v;}
  removeAttribute(k){delete this.attributes[k];}
  addEventListener(k,fn){this.handlers[k]=fn;}
  async fire(k){await this.handlers[k]?.();}
  click(){return this.fire('click');}
 }
 const html=read('contracts.html'),nodes=new Map([...html.matchAll(/<([a-z]+)[^>]*? id="([^"]+)"[^>]*>/g)].map(m=>[m[2],new FakeNode(m[1])]));
 const nav=new Map(['registry','compare','dependencies','lifecycle'].map(k=>[k,new FakeNode('a')]));
 global.Node=FakeNode;global.document={getElementById:k=>nodes.get(k),createElement:t=>new FakeNode(t),querySelector:q=>nav.get(q.match(/data-view="([^"]+)"/)?.[1])};
 global.location={hash:''};const wh={};global.window={addEventListener:(k,f)=>wh[k]=f};
 await import('../contracts/console.js');
 const get=id=>nodes.get(id),txt=e=>e.textContent+' '+e.children.map(txt).join(' ');
 eq(get('versions').children.length,3);eq(get('fields').children.length,5);
 get('record-kind').value='Observation';await get('record-kind').fire('change');ok(get('fields').children.length>25);
 location.hash='#compare';wh.hashchange();eq(get('registry').hidden,true);eq(get('compare').hidden,false);
 await get('sample').fire('click');eq(get('result').hidden,false);ok(txt(get('result-meta')).includes('major'));ok(txt(get('result-meta')).includes('通過'));
 await get('reset').fire('click');eq(get('result').hidden,true);
 get('baseline').value='1.0.0';const candidate=next('1.1.0');candidate.$defs.Source.properties.extra={type:'string'};
 const typed=new TextEncoder().encode(JSON.stringify(candidate));get('new-version').value='1.1.0';get('candidate').files=[{size:typed.length,arrayBuffer:async()=>typed.buffer}];
 await get('check').fire('click');eq(get('result').hidden,false);ok(txt(get('result-meta')).includes('封鎖'));
 get('candidate').files=[{size:300000}];await get('check').fire('click');ok(get('result').hidden);ok(get('check-feedback').textContent.includes('256'));
 location.hash='#dependencies';wh.hashchange();eq(get('dependencies').hidden,false);eq(get('consumers').children.length,I.consumers.length);
 location.hash='#lifecycle';wh.hashchange();ok(!get('lifecycle').hidden);eq(nav.get('lifecycle').attributes['aria-current'],'page');
 console.log('Contract lifecycle: '+n+' assertions passed; v3 draft, v2 active, v1 archived, no data migration or promotion.');
})().catch(e=>{console.error(e.stack);process.exitCode=1});

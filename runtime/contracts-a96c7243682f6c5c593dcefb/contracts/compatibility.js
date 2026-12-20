// Deliberately bounded JSON Schema 2020-12 subset used by the evidence generator.
// No remote refs, evaluation of user regex, network, or claims of general schema containment.
const DIALECT='https://json-schema.org/draft/2020-12/schema';
const VERSION=/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const version=v=>typeof v==='string'&&VERSION.test(v);
const parts=v=>v.split('.').map(Number);
const compareVersion=(a,b)=>{if(!version(a)||!version(b))throw Error('Invalid SemVer');const x=parts(a),y=parts(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]};
const bump=(a,b)=>{if(compareVersion(a,b)>=0)throw Error('Candidate version must increase');const x=parts(a),y=parts(b);return y[0]>x[0]?'major':y[1]>x[1]?'minor':'patch'};
const order=['patch','minor','major'];
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':obj(v)?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const same=(a,b)=>canon(a)===canon(b);
const pathKey=(p,k)=>p+'/'+String(k).replaceAll('~','~0').replaceAll('/','~1');
const annotations=new Set(['title','description','$comment']);
const dangerous=new Set(['__proto__','constructor','prototype']);
const types=new Set(['object','array','string','number','integer','boolean','null']);
const keys=(x,allowed,p)=>{for(const k of Object.keys(x))if(!allowed.has(k)&&!annotations.has(k))throw Error('Unsupported keyword '+pathKey(p,k));};
function validateSchema(schema,v){
 if(!version(v)||!obj(schema)||schema.$schema!==DIALECT||!obj(schema.$defs))throw Error('Expected JSON Schema 2020-12, $defs and declared SemVer');
 if(JSON.stringify(schema).length>262144)throw Error('Schema exceeds 256 KiB character bound');
 let nodes=0;
 const fail=(p,m)=>{throw Error(p+': '+m)};
 const strings=(x,p)=>{if(!Array.isArray(x)||x.some(y=>typeof y!=='string'||dangerous.has(y)||y.length>256)||new Set(x).size!==x.length)fail(p,'expected unique safe strings');};
 const visit=(s,p,stack=[],depth=0,root=false)=>{
  if(!obj(s)||++nodes>12000||depth>40)fail(p,'invalid schema or complexity limit');
  for(const k of annotations)if(Object.hasOwn(s,k)&&(typeof s[k]!=='string'||s[k].length>4000))fail(p,'invalid annotation');
  const extra=root?['$schema','$defs']:[];
  if(Object.hasOwn(s,'$ref')){
   keys(s,new Set(['$ref',...extra]),p);
   const m=typeof s.$ref==='string'&&/^#\/\$defs\/([A-Za-z][A-Za-z0-9_-]{0,63})$/.exec(s.$ref);
   if(!m||!Object.hasOwn(schema.$defs,m[1])||stack.includes(m[1]))fail(p,'external, unresolved or recursive reference');
   visit(schema.$defs[m[1]],p,[...stack,m[1]],depth+1);return;
  }
  if(Object.hasOwn(s,'anyOf')){
   keys(s,new Set(['anyOf',...extra]),p);
   if(!Array.isArray(s.anyOf)||s.anyOf.length!==2||s.anyOf.filter(x=>obj(x)&&x.type==='null'&&Object.keys(x).every(k=>k==='type'||annotations.has(k))).length!==1)fail(p,'only explicit nullable unions supported');
   for(const [i,child] of s.anyOf.entries())visit(child,pathKey(p,i),stack,depth+1);return;
  }
  if(Object.hasOwn(s,'const')){
   keys(s,new Set(['const',...extra]),p);
   if(typeof s.const!=='string'||s.const.length>256)fail(p,'only string const supported');
   return;
  }
  if(!types.has(s.type))fail(p,'unsupported or absent type');
  const allowed=new Set(['type',...extra]);
  if(s.type==='object'){
   for(const k of ['properties','required','additionalProperties'])allowed.add(k);
   if(!obj(s.properties)||s.additionalProperties!==false)fail(p,'objects must explicitly reject unknown fields');
   strings(s.required,p+'/required');
   if(Object.keys(s.properties).some(k=>dangerous.has(k)||!k||k.length>128)||s.required.some(k=>!Object.hasOwn(s.properties,k)))fail(p,'invalid object fields');
   for(const [k,child] of Object.entries(s.properties))visit(child,pathKey(p,k),stack,depth+1);
  }else if(s.type==='array'){
   for(const k of ['items','minItems','maxItems','uniqueItems'])allowed.add(k);
   visit(s.items,p+'/*',stack,depth+1);
   for(const k of ['minItems','maxItems'])if(Object.hasOwn(s,k)&&(!Number.isSafeInteger(s[k])||s[k]<0))fail(p,'invalid '+k);
   if((s.minItems??0)>(s.maxItems??Infinity)||Object.hasOwn(s,'uniqueItems')&&typeof s.uniqueItems!=='boolean')fail(p,'invalid array constraints');
  }else if(s.type==='string'){
   for(const k of ['minLength','maxLength','pattern','format','enum'])allowed.add(k);
   for(const k of ['minLength','maxLength'])if(Object.hasOwn(s,k)&&(!Number.isSafeInteger(s[k])||s[k]<0))fail(p,'invalid '+k);
   if((s.minLength??0)>(s.maxLength??Infinity))fail(p,'invalid string bounds');
   if(Object.hasOwn(s,'enum')){strings(s.enum,p+'/enum');if(!s.enum.length)fail(p,'empty enum');}
   if(Object.hasOwn(s,'format')&&!['date','uri'].includes(s.format))fail(p,'unsupported format');
   if(Object.hasOwn(s,'pattern')&&(typeof s.pattern!=='string'||s.pattern.length>256))fail(p,'invalid pattern');
   // Do not execute unfamiliar patterns. Pattern/format edits are manual/unknown.
  }else if(s.type==='number'||s.type==='integer'){
   for(const k of ['minimum','maximum','exclusiveMinimum','exclusiveMaximum'])allowed.add(k);
   for(const k of ['minimum','maximum','exclusiveMinimum','exclusiveMaximum'])if(Object.hasOwn(s,k)&&!Number.isFinite(s[k]))fail(p,'invalid '+k);
   const lower=Math.max(s.minimum??-Infinity,s.exclusiveMinimum??-Infinity),upper=Math.min(s.maximum??Infinity,s.exclusiveMaximum??Infinity);
   if(lower>upper||lower===upper&&(s.exclusiveMinimum===lower||s.exclusiveMaximum===upper))fail(p,'empty numeric interval');
  }
  keys(s,allowed,p);
 };
 if(Object.keys(schema.$defs).length>64||Object.keys(schema.$defs).some(k=>! /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(k)||dangerous.has(k)))throw Error('Invalid definitions');
 visit(schema,'#',[],0,true);
 for(const [name,s] of Object.entries(schema.$defs))visit(s,'#/$defs/'+name,[name]);
 // Current versioned bundle and each named evidence record use required literal tags.
 for(const [name,s] of [['bundle',schema],...Object.entries(schema.$defs)]){
  if(s.type!=='object'||!s.required?.includes('schemaVersion')||s.properties?.schemaVersion?.const!==v)fail(name,'required schemaVersion const must equal '+v);
 }
 return true;
}
function comparable(schema){
 function clean(s,p,versioned=false,versionTag=false){
  if(s.$ref)return clean(schema.$defs[s.$ref.split('/').at(-1)],p,true);
  if(s.anyOf){const inner=s.anyOf.find(x=>x.type!=='null');return {nullable:true,inner:clean(inner,p)};}
  if(Object.hasOwn(s,'const'))return {type:'string',enum:[versionTag?'[version-tag]':s.const]};
  const result={type:s.type};
  for(const k of ['enum','pattern','format','minimum','maximum','exclusiveMinimum','exclusiveMaximum','minLength','maxLength','minItems','maxItems','uniqueItems'])if(Object.hasOwn(s,k))result[k]=k==='enum'?[...s[k]].sort():s[k];
  if(s.type==='object'){result.required=[...s.required].sort();result.properties=Object.fromEntries(Object.entries(s.properties).map(([k,v])=>[k,clean(v,pathKey(p,k),false,versioned&&k==='schemaVersion')]));}
  if(s.type==='array')result.items=clean(s.items,p+'/*');
  return result;
 }
 return {bundle:clean(schema,'#',true),definitions:Object.fromEntries(Object.entries(schema.$defs).map(([k,v])=>[k,clean(v,'#/$defs/'+k,true)]))};
}
// A directional result is a policy diagnostic, not a proof about every JSON Schema.
// "incompatible" means at least one structural constraint can reject the writer;
 // if semantics interact (patterns, formats or mixed enum constraints), require review.
function directional(writer,reader){
 const issues=[];
 const add=(p,code,detail,severity='incompatible')=>{if(issues.length<2000)issues.push({path:p,code,detail,severity});};
 const range=(a,b,p,min,max,defaultMin,defaultMax)=>{
  if((a[min]??defaultMin)<(b[min]??defaultMin))add(p,min,'Reader narrows the lower bound');
  if((a[max]??defaultMax)>(b[max]??defaultMax))add(p,max,'Reader narrows the upper bound');
 };
 function walk(a,b,p){
  if(same(a,b))return;
  if(a.nullable||b.nullable){
   if(a.nullable&&!b.nullable)add(p,'null-rejected','Writer permits null; reader does not');
   walk(a.nullable?a.inner:a,b.nullable?b.inner:b,p);return;
  }
  if(a.type!==b.type&&!(a.type==='integer'&&b.type==='number')){add(p,'type','Reader type '+b.type+' does not accept writer type '+a.type);return;}
  if(a.type==='object'){
   for(const k of b.required)if(!a.required.includes(k))add(pathKey(p,k),'required','Reader requires a field the writer need not supply');
   for(const [k,s] of Object.entries(a.properties)){
    if(!Object.hasOwn(b.properties,k))add(pathKey(p,k),'unknown-field','Reader rejects a field the writer may supply');
    else walk(s,b.properties[k],pathKey(p,k));
   }
  }else if(a.type==='array'){
   range(a,b,p,'minItems','maxItems',0,Infinity);
   if(b.uniqueItems&&!a.uniqueItems)add(p,'unique-items','Reader newly requires unique items');
   walk(a.items,b.items,p+'/*');
  }else if(a.type==='string'){
   if(b.enum&&(!a.enum||a.enum.some(x=>!b.enum.includes(x))))add(p,'enum','Reader restricts the writer values');
   range(a,b,p,'minLength','maxLength',0,Infinity);
   if(b.pattern&&b.pattern!==a.pattern)add(p,'pattern','Changed or newly restricted pattern; manual analysis required','unknown');
   if(b.format&&b.format!==a.format)add(p,'format','Changed or newly restricted format; manual analysis required','unknown');
  }else if(a.type==='number'||a.type==='integer'){
   const low=s=>Math.max(s.minimum??-Infinity,s.exclusiveMinimum??-Infinity);
   const high=s=>Math.min(s.maximum??Infinity,s.exclusiveMaximum??Infinity);
   if(low(a)<low(b)||low(a)===low(b)&&b.exclusiveMinimum===low(b)&&a.exclusiveMinimum!==low(a))add(p,'minimum','Reader narrows the numeric lower bound');
   if(high(a)>high(b)||high(a)===high(b)&&b.exclusiveMaximum===high(b)&&a.exclusiveMaximum!==high(a))add(p,'maximum','Reader narrows the numeric upper bound');
  }
 }
 walk(writer.bundle,reader.bundle,'#');
 for(const k of Object.keys(writer.definitions))if(Object.hasOwn(reader.definitions,k))walk(writer.definitions[k],reader.definitions[k],'#/$defs/'+k);
 return {status:issues.some(x=>x.severity==='incompatible')?'incompatible':issues.length?'unknown':'compatible',issues};
}
function compareSchemas(oldSchema,newSchema,oldVersion,newVersion){
 validateSchema(oldSchema,oldVersion);validateSchema(newSchema,newVersion);
 const actualBump=bump(oldVersion,newVersion),oldPayload=comparable(oldSchema),newPayload=comparable(newSchema);
 const backward=directional(oldPayload,newPayload),forward=directional(newPayload,oldPayload);
 // Compare named contracts even if no longer reachable through the bundle.
 const oldNames=Object.keys(oldSchema.$defs).sort(),newNames=Object.keys(newSchema.$defs).sort();
 if(!same(oldNames,newNames)){
  const item={path:'#/$defs',code:'definition-set',detail:'Named contract set changed; explicit consumer review required',severity:'incompatible'};
  backward.issues.push(item);forward.issues.push(item);backward.status=forward.status='incompatible';
 }
 const hasUnknown=[...backward.issues,...forward.issues].some(i=>i.severity==='unknown');
 const structuralBreak=[backward.status,forward.status].includes('incompatible');
 const requiredBump=structuralBreak?'major':same(oldPayload,newPayload)&&same(oldNames,newNames)?'patch':'minor';
 return {from:oldVersion,to:newVersion,backward,forward,wireCompatible:false,wireReason:'Required literal schemaVersion changes; old and new records need explicit version routing.',requiredBump,actualBump,unknown:hasUnknown,passesPolicy:!hasUnknown&&order.indexOf(actualBump)>=order.indexOf(requiredBump),scope:'structural-evidence-subset-only'};
}
export {DIALECT,version,compareVersion,bump,validateSchema,compareSchemas};

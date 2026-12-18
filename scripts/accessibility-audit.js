// Narrow, dependency-free static source checker for the project's explicit HTML shell conventions.
// Not a general HTML parser, accessibility tree evaluator, or conformance certification.
const voidTags=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
function parseShell(html){
 need(typeof html==='string'&&Buffer.byteLength(html)<=1024*1024,'HTML size limit');
 const tags=[],stack=[],token=/<(?:!--[\s\S]*?-->|![^>]*|\/?[A-Za-z][A-Za-z0-9:-]*(?:[^<>'"]|"[^"]*"|'[^']*')*)>/g;
 let pos=0;
 for(const m of html.matchAll(token)){
  const content=html.slice(pos,m.index);if(content.trim())for(const n of stack)n.text+=content;pos=m.index+m[0].length;
  const raw=m[0];if(/^<!/.test(raw))continue;
  const head=raw.match(/^<(\/?)([A-Za-z][A-Za-z0-9:-]*)/),name=head[2].toLowerCase();
  if(head[1]){const at=stack.map(n=>n.name).lastIndexOf(name);if(at>=0)stack.length=at;continue}
  const attr=Object.create(null),rest=raw.slice(head[0].length,-1).replace(/\/\s*$/,'');
  const re=/\s+([A-Za-z_:][A-Za-z0-9_:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/gy;let i=0;
  while(i<rest.length){if(!rest.slice(i).trim())break;re.lastIndex=i;const a=re.exec(rest);need(a,'Unsupported HTML attribute syntax');const key=a[1].toLowerCase();need(!Object.hasOwn(attr,key),'Duplicate HTML attribute');attr[key]=a[2]??a[3]??a[4]??'';i=re.lastIndex}
  const node={name,attr,text:'',parents:[...stack],children:[]};if(stack.length)stack.at(-1).children.push(node);tags.push(node);if(!voidTags.has(name)&&!raw.endsWith('/>'))stack.push(node);
 }
 return tags;
}
const has=(n,k)=>Object.hasOwn(n.attr,k),a=(n,k)=>n.attr[k],desc=(n,k)=>n.parents.some(x=>x.name===k),clean=s=>String(s??'').replace(/&(?:nbsp|#160);/gi,' ').trim();
function visible(n){return ![n,...n.parents].some(x=>has(x,'hidden')||has(x,'inert')||a(x,'aria-hidden')==='true')}
function focusable(n){return visible(n)&&!has(n,'disabled')&&a(n,'tabindex')!=='-1'&&((n.name==='a'&&has(n,'href'))||['button','select','textarea','summary'].includes(n.name)||n.name==='input'&&a(n,'type')!=='hidden'||has(n,'tabindex'))}
function auditPage(page,html){
 const t=parseShell(html),ids=new Map(),dupes=[];for(const n of t.filter(n=>has(n,'id'))){const id=a(n,'id');if(!id||ids.has(id))dupes.push(id);ids.set(id,n)}
 const entries=[],check=(id,issues)=>entries.push({id,passed:issues.length===0,issues:issues.slice(0,30)});
 const nodes=name=>t.filter(n=>n.name===name),mains=nodes('main'),main=mains[0],title=nodes('title'),lang=nodes('html'),viewport=nodes('meta').find(n=>a(n,'name')==='viewport'),headings=nodes('h1').filter(n=>desc(n,'main'));
 check('document-language',lang.length===1&&/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(a(lang[0],'lang')||'')?[]:['html-lang']);
 check('document-title',title.length===1&&clean(title[0].text)?[]:['title']);
 const vp=a(viewport??{attr:{}},'content')||'',scale=vp.match(/(?:^|,)\s*maximum-scale\s*=\s*([0-9.]+)/i);
 check('zoom-permitted',/width\s*=\s*device-width/i.test(vp)&&!/(?:user-scalable\s*=\s*(?:no|0))\b/i.test(vp)&&(!scale||Number(scale[1])>=2)?[]:['viewport']);
 check('main-landmark',mains.length===1&&main&&a(main,'id')&&a(main,'tabindex')==='-1'&&!has(main,'role')?[]:['main']);
 const first=t.find(n=>desc(n,'body')&&focusable(n));
 check('keyboard-bypass',first?.name==='a'&&a(first,'href')==='#'+a(main??{attr:{}},'id')&&clean(first.text)?[]:['first-focusable-skip']);
 check('main-heading',headings.length===1&&clean(headings[0].text)?[]:['main-h1']);
 check('unique-ids',dupes.map(()=> 'duplicate-id'));
 const refs=[];for(const n of t){for(const k of ['aria-labelledby','aria-describedby','aria-controls'])if(has(n,k)&&(!clean(a(n,k))||a(n,k).split(/\s+/).some(id=>!ids.has(id))))refs.push(k);if(n.name==='label'&&has(n,'for')&&!ids.has(a(n,'for')))refs.push('label-for')}
 check('reference-integrity',refs);
 const named=n=>clean(a(n,'aria-label'))||clean(a(n,'aria-labelledby'))&&a(n,'aria-labelledby').split(/\s+/).every(id=>ids.has(id)&&clean(ids.get(id).text))||clean(n.text);
 const unlabeled=t.filter(n=>['input','select','textarea'].includes(n.name)&&a(n,'type')!=='hidden'&&!clean(a(n,'aria-label'))&&!(clean(a(n,'aria-labelledby'))&&a(n,'aria-labelledby').split(/\s+/).every(id=>ids.has(id)&&clean(ids.get(id).text)))&&!n.parents.some(p=>p.name==='label'&&clean(p.text))&&!nodes('label').some(l=>has(l,'for')&&a(l,'for')===a(n,'id')&&clean(l.text))).map(n=>n.name);
 check('form-labels',unlabeled);
 const unnamed=t.filter(n=>n.name==='button'||n.name==='a'&&has(n,'href')).filter(n=>!named(n)&&!n.children.some(c=>c.name==='img'&&clean(a(c,'alt')))).map(n=>n.name);
 check('control-names',unnamed);
 check('image-alternatives',nodes('img').filter(n=>!has(n,'alt')).map(()=> 'img'));
 check('keyboard-order',t.filter(n=>has(n,'tabindex')&&(!/^-?\d+$/.test(a(n,'tabindex'))||Number(a(n,'tabindex'))>0)).map(()=> 'tabindex'));
 // App uses native navigation buttons with aria-current, not incomplete ARIA tabs.
 check('tab-semantics',t.filter(n=>a(n,'role')==='tab'&&!n.parents.some(p=>a(p,'role')==='tablist')).map(()=> 'orphan-tab'));
 return {page,checks:entries,passed:entries.every(x=>x.passed)};
}
function auditPages(pages,read){return pages.map(page=>auditPage(page,read(page)))}
module.exports={parseShell,auditPage,auditPages};

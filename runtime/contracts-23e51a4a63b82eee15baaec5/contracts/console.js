import { CONTRACT_INDEX } from "../data/contract-index.js";
import { compareSchemas, version } from "./compatibility.js";

const $=id=>document.getElementById(id);
const I=CONTRACT_INDEX;
const statuses={active:'使用中',draft:'候選',deprecated:'已標記棄用',retired:'停用',withdrawn:'撤回'};
const statusColors={active:'green',draft:'amber',deprecated:'amber',retired:'neutral',withdrawn:'neutral'};
const diagnostics={compatible:'結構相容',incompatible:'結構不相容',unknown:'需人工分析'};
const el=(tag,val,cls)=>{const n=document.createElement(tag);if(val!==undefined)n.textContent=String(val);if(cls)n.className=cls;return n};
function fill(node,children){node.replaceChildren(...children)}
function metric(label,value,sub,cls){const n=el('div',undefined,'metric '+(cls||''));n.append(el('span',label),el('strong',value),el('small',sub));return n;}
function row(cells){const tr=el('tr');for(const cell of cells){const td=el('td');if(cell instanceof Node)td.append(cell);else td.textContent=String(cell);tr.append(td)}return tr;}
function chip(v){return el('span',statuses[v], 'chip '+statusColors[v]);}
function definition(k,v){return [el('dt',k),el('dd',v)];}
function option(v,t=v){const o=el('option',t);o.value=v;return o;}
function details(s){
 if(s.$ref)return s.$ref;
 if(s.anyOf)return s.anyOf.map(details).join(' | ');
 if(Object.hasOwn(s,'const'))return 'const: '+s.const;
 const a=[s.type];for(const k of ['enum','minimum','maximum','exclusiveMinimum','exclusiveMaximum','minLength','maxLength','minItems','maxItems','uniqueItems','format','pattern'])if(Object.hasOwn(s,k))a.push(k+': '+(Array.isArray(s[k])?s[k].join(', '):s[k]));
 if(s.type==='array')a.push('items: '+details(s.items));if(s.type==='object')a.push('closed object');
 return a.join(' · ');
}
let selected=I.versions.find(v=>v.version===I.activeVersion),lastReport=null,running=0;
function showFields(){const schema=$('record-kind').value==='bundle'?selected.schema:selected.schema.$defs[$('record-kind').value];fill($('fields'),Object.entries(schema.properties).map(([k,s])=>row([k,schema.required.includes(k)?'必填':'選填',details(s)])));}
function selectVersion(v){selected=v;$('detail-title').textContent='版本 '+v.version;$('detail-status').textContent=statuses[v.status];$('schema-download').href='./'+v.schemaPath;
 const c=v.compatibility;
 fill($('version-meta'),[[ 'SHA-256',v.schemaSha256],['驗證器 SHA-256',v.validatorSha256],['封存檔案',v.schemaPath],['變更',v.change],['遷移',v.migration],['回復',v.rollback],['消費者計劃',v.consumerPlan],['相容性',c?diagnostics[c.backward.status]+' / '+diagnostics[c.forward.status]+'；'+c.requiredBump:'初始既有契約，沒有前一版本']].flatMap(([k,val])=>definition(k,val)));
 fill($('record-kind'),[option('bundle','Evidence Bundle'),...Object.keys(v.schema.$defs).map(k=>option(k))]);showFields();}
function renderRegistry(){
 const current=I.versions.filter(v=>v.status==='active').length;
 $('policy').textContent=I.policyVersion;
 fill($('metrics'),[metric('現行版本',I.activeVersion,'Evidence Bundle','green'),metric('已登記版本',I.versions.length,'保留完整 Schema 歷史'),metric('待審候選',I.versions.filter(v=>v.status==='draft').length,'已提交候選，不等於人工批准'),metric('管理中契約',current,'四類記錄共用一個契約版本')]);
 fill($('versions'),I.versions.map(v=>{const button=el('button','查看','btn secondary');button.type='button';button.addEventListener('click',()=>selectVersion(v));return row([v.version,chip(v.status),v.previousVersion||'—',v.compatibility?v.compatibility.requiredBump+' · '+(v.compatibility.passesPolicy?'符合結構政策':'未通過'):'既有基線',button])}));
 fill($('events'),I.events.map((e,i)=>{const item=el('div',undefined,'event');item.append(el('time','#'+(i+1)),el('div',e.version+' · '+e.reference),chip(e.to));return item}));
 selectVersion(selected);
 fill($('baseline'),I.versions.map(v=>option(v.version,v.version+' · '+statuses[v.status])));$('baseline').value=I.activeVersion;
 fill($('consumers'),I.consumers.map(c=>row([c.label,el('code',c.path),el('code',c.test)])));
 fill($('references'),I.references.map(r=>{const n=el('div',undefined,'reference-item');n.append(el('h3',r.label),el('p',r.kind+' · '+r.consumers.join('、')),...r.authority.map(p=>el('code',p)));return n}));
}
function clearResult(){lastReport=null;$('result').hidden=true;$('check-feedback').textContent='';}
function report(schema,newVersion,sample,candidateSha256){
 const old=I.versions.find(v=>v.version===$('baseline').value);
 if(!old||!version(newVersion))throw Error('請輸入有效的新 SemVer，例如 2.0.0。');
 const d=compareSchemas(old.schema,schema,old.version,newVersion);
 lastReport={...d,baselineSha256:old.schemaSha256,candidateSha256,syntheticExample:sample,scope:'local-structural-diagnostic-only',notApproval:true};
 fill($('result-meta'),[metric('向後相容（新讀舊）',diagnostics[d.backward.status],old.version+' → '+newVersion),metric('向前相容（舊讀新）',diagnostics[d.forward.status],newVersion+' → '+old.version),metric('最低版本變更',d.unknown?'待人工分析':d.requiredBump,'實際：'+d.actualBump),metric('結構政策',d.passesPolicy?'通過':'封鎖','不代表批准或可發布',d.passesPolicy?'green':'amber')]);
 $('wire-note').textContent='封包版本不直接相容：schemaVersion const 改變；必須有明確舊版本路由。';
 $('result-note').textContent=(sample?'合成測試示範，非正式版本。':'本機候選，未登記。')+' '+(d.unknown?'存在未知限制，不能通過。':'仍須驗證驗證器語意、統計口徑、歷史資料、遷移、回滾及消費者測試。');
 const rows=[...d.backward.issues.map(x=>row(['新讀舊',x.path,x.code,x.detail])),...d.forward.issues.map(x=>row(['舊讀新',x.path,x.code,x.detail]))];
 fill($('diffs'),rows.length?rows:[row(['—','—','未發現受支援的結構差異','仍需版本路由及人工核查'])]);$('result').hidden=false;
}
async function digest(bytes){if(!globalThis.crypto?.subtle)return null;const hash=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');}
function error(e,run){if(run!==running)return;clearResult();$('check-feedback').textContent='檢查封鎖：'+String(e.message).slice(0,450);}
$('check').addEventListener('click',async()=>{const run=++running;clearResult();try{const file=$('candidate').files[0],v=$('new-version').value.trim();if(!file||file.size>262144)throw Error('請選擇不超過 256 KiB 的 JSON 文件。');const bytes=await file.arrayBuffer(),parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),h=await digest(bytes);if(run===running)report(parsed,v,false,h);}catch(e){error(e,run);}});
$('sample').addEventListener('click',async()=>{const run=++running;clearResult();try{const old=I.versions.find(v=>v.version===$('baseline').value),s=structuredClone(old.schema),v=(Number(old.version.split('.')[0])+1)+'.0.0';for(const o of [s,...Object.values(s.$defs)])o.properties.schemaVersion.const=v;delete s.$defs.Source.properties.language;s.$defs.Source.required=s.$defs.Source.required.filter(k=>k!=='language');$('new-version').value=v;const h=await digest(new TextEncoder().encode(JSON.stringify(s)));if(run===running)report(s,v,true,h);}catch(e){error(e,run);}});
$('reset').addEventListener('click',()=>{running++;$('candidate').value='';$('new-version').value='';$('baseline').value=I.activeVersion;clearResult()});
for(const id of ['baseline','new-version','candidate'])$(id).addEventListener('change',()=>{running++;clearResult()});
$('record-kind').addEventListener('change',showFields);
$('export-result').addEventListener('click',()=>{if(!lastReport)return;const url=URL.createObjectURL(new Blob([JSON.stringify(lastReport,null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=url;a.download='contract-diagnostic-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
function route(){const routes=['registry','compare','dependencies','lifecycle'],raw=location.hash.slice(1),view=routes.includes(raw)?raw:'registry';for(const r of routes){$(r).hidden=r!==view;const a=document.querySelector('[data-view="'+r+'"]');if(r===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}}
window.addEventListener('hashchange',route);renderRegistry();route();

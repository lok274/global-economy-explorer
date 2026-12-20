import { CONFIGURATION_INDEX } from "../data/configuration-index.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { ENVIRONMENTS, FLAGS, SETTINGS, validateRevision, validateProfile, profileChanges } from "../config/contract.js";

// Drafts are local only; the generated public production snapshot is never changed by the console.
function createConfigurationDraft(index){
 const original=Object.fromEntries(ENVIRONMENTS.map(e=>[e,validateProfile(index.profiles[e])]));
 let draft=structuredClone(original);
 const changes=()=>ENVIRONMENTS.flatMap(e=>profileChanges(original[e],draft[e]).map(c=>({environment:e,...c})));
 function edit(environment,kind,id,value){
  if(!ENVIRONMENTS.includes(environment)||!['flags','settings'].includes(kind)||!Object.hasOwn(draft[environment][kind],id))return false;
  if(kind==='flags'&&FLAGS.some(f=>f.id===id&&f.retired))return false;
  const next=structuredClone(draft[environment]);next[kind][id]=value;
  try{draft[environment]=validateProfile(next);return true}catch{return false}
 }
 return Object.freeze({profile:e=>ENVIRONMENTS.includes(e)?structuredClone(draft[e]):null,edit,changes,reset:()=>{draft=structuredClone(original)},candidate(reason){
  if(!changes().length)throw Error('尚未有設定差異');
  return validateRevision({schemaVersion:'1.0.0',revision:index.activeRevision+1,previousRevision:index.activeRevision,rollbackTo:null,reason,profiles:draft});
 }});
}
function mountConfigurationConsole(doc,{download=saveCandidate}={}){
 const get=id=>doc.getElementById(id),draft=createConfigurationDraft(CONFIGURATION_INDEX);
 const text=(id,value)=>{get(id).textContent=String(value)};
 const label=e=>({production:'正式 Production',preview:'預覽 Preview',development:'開發 Development'})[e];
 const node=(tag,value)=>{const el=doc.createElement(tag);if(value!==undefined)el.textContent=String(value);return el};
 const row=values=>{const tr=node('tr');for(const v of values)tr.appendChild(node('td',v));return tr};
 const changeText=v=>typeof v==='boolean'?(v?'啟用':'停用'):String(v);
 function selected(){const e=get('environment').value;return ENVIRONMENTS.includes(e)?e:'production'}
 function showDiff(){
  const changes=draft.changes();
  text('change-count',changes.length);get('download-candidate').disabled=!changes.length;
  get('diff-list').replaceChildren(...changes.map(c=>row([label(c.environment),[...FLAGS,...SETTINGS].find(f=>f.id===c.id)?.label||c.id,changeText(c.before),changeText(c.after)])));
  get('no-diff').hidden=changes.length!==0;
 }
 function render(){
  const e=selected(),p=draft.profile(e),flagRows=FLAGS.map(f=>{
   const tr=node('tr');const title=node('td');title.appendChild(node('strong',f.label));title.appendChild(node('small',f.description));tr.appendChild(title);
   tr.appendChild(node('td',f.retired?'已退役（歷史欄位）':changeText(CONFIGURATION_INDEX.profiles[e].flags[f.id])));
   const td=node('td'),input=node('input');input.type='checkbox';input.checked=!f.retired&&p.flags[f.id];input.disabled=Boolean(f.retired);input.setAttribute('aria-label',f.label+' 預演開關');
   input.addEventListener('change',()=>{draft.edit(e,'flags',f.id,input.checked);showDiff()});td.appendChild(input);tr.appendChild(td);return tr;
  });
  get('flag-list').replaceChildren(...flagRows);
  get('setting-list').replaceChildren(...SETTINGS.map(s=>{
   const tr=node('tr');tr.appendChild(node('td',s.label));tr.appendChild(node('td',CONFIGURATION_INDEX.profiles[e].settings[s.id]));
   const td=node('td'),select=node('select');select.setAttribute('aria-label',s.label+' 預演值');
   for(const v of s.values){const option=node('option',v);option.value=String(v);select.appendChild(option)}
   select.value=String(p.settings[s.id]);select.addEventListener('change',()=>{draft.edit(e,'settings',s.id,s.values.find(v=>String(v)===select.value));showDiff()});td.appendChild(select);tr.appendChild(td);return tr;
  }));
  showDiff();
 }
 text('release',ACCEPTANCE_RELEASE_ID);text('revision',CONFIGURATION_INDEX.activeRevision);text('digest',CONFIGURATION_INDEX.activeDigest);
 text('enabled-count',FLAGS.filter(f=>!f.retired&&CONFIGURATION_INDEX.profiles.production.flags[f.id]).length+' / '+FLAGS.filter(f=>!f.retired).length);
 get('history-list').replaceChildren(...CONFIGURATION_INDEX.history.slice().reverse().map(h=>row([h.revision,h.reason,h.rollbackTo===null?'—':h.rollbackTo,h.changes.length,h.sha256])));
 get('environment').addEventListener('change',render);
 get('reset-draft').addEventListener('click',()=>{draft.reset();get('reason').value='';text('feedback','已清除本機預演變更。');render()});
 get('download-candidate').addEventListener('click',()=>{try{const candidate=draft.candidate(get('reason').value.trim());download(candidate);text('feedback','已要求下載候選 JSON；沒有啟用或提交設定。請依手冊使用 CLI 檢查及獨立 PR。')}catch(e){text('feedback','無法產生候選：'+e.message)}});
 render();
}
function saveCandidate(candidate){
 const blob=new Blob([JSON.stringify(candidate,null,2)+'\n'],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download='configuration-candidate-'+String(candidate.revision).padStart(4,'0')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
if(typeof document!=='undefined')mountConfigurationConsole(document);
export { createConfigurationDraft, mountConfigurationConsole };

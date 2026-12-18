import { SECURITY_INDEX } from "../data/security-index.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { verifyInventory,verifyRecord } from "./integrity.js";
const index=SECURITY_INDEX,$=id=>document.getElementById(id),fmt=n=>typeof n==='number'?n.toLocaleString('en-US'):String(n);
const views={overview:['資料安全總覽','查閱資料分類、實際權限邊界及完整性驗證。'],access:['存取角色及信任邊界','角色規則對照真實 GitHub 授權；不冒充前端登入。'],classification:['資料分類與機密保護','公開資料、發布狀態及禁止提交資料分開。'],integrity:['資料完整性驗證','按需驗證已發布網站根目錄的資料檔案。'],workflows:['工作流與供應鏈','固定上游版本、最低權限及不保留 checkout 憑證。'],browser:['瀏覽器安全與本機資料','CSP 限制與本機工作區資訊。'],recovery:['備份與安全事件','外部隔離備份、復原與事件處理。']};
const groups=Object.fromEntries(index.classifications.map(([id,label])=>[id,label]));
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=fmt(text);if(cls)n.className=cls;return n}
function group(cls,...nodes){const n=el('div',undefined,cls);n.append(...nodes);return n}
function chip(text,tone='neutral'){return el('span',text,'chip '+tone)}
function metric(label,value,detail,tone=''){return group('metric '+tone,el('span',label),el('strong',value),el('small',detail))}
function kv(label,value){return group('kv-row',el('span',label),el('strong',value))}
function controls(items){return group('',...items.map(([name,detail,status,tone])=>group('control-row',group('',el('strong',name),el('small',detail)),chip(status,tone))))}
function table(headers,rows,empty='沒有相關記錄'){
 if(!rows.length)return group('empty',el('span',empty));
 const t=el('table'),head=el('thead'),hr=el('tr');for(const h of headers){const th=el('th',h);th.scope='col';hr.append(th)}head.append(hr);
 const body=el('tbody');for(const row of rows){const tr=el('tr');for(const x of row){const td=el('td');if(x instanceof Node)td.append(x);else td.textContent=fmt(x);tr.append(td)}body.append(tr)}t.append(head,body);return group('table-wrap',t);
}
function render(){
 $('version').textContent=index.policyVersion+' · '+ACCEPTANCE_RELEASE_ID;
 $('metrics').replaceChildren(metric('可驗證資料檔案',index.integrity.total,'清單固定 SHA-256'),metric('應用入口 CSP',index.pages.length,'meta policy'),metric('受規範工作流',index.workflows.count,'唯讀 GitHub Actions'),metric('固定上游 Actions',Object.keys(index.workflows.pins).length,index.workflows.uses+' 次使用'));
 $('controls').replaceChildren(controls([
 ['資料用途及禁止公開分類','公開路徑政策、高信心秘密形狀預檢','已建立','green'],
 ['獨立覆核與發布授權','共用 Node 端權限檢查；既有身分與獨立性核驗不放寬','已建立','green'],
 ['歷史快照防改寫','CI 比較先前版本與當前版本','已建立','green'],
 ['供應鏈與工作流最小權限','固定 action commit SHA；不保留 checkout 憑證','已建立','green'],
 ['本機資料大小限制','解析前限制，保留本機資料清除操作','已建立','green']
 ]));
 $('limitations').replaceChildren(controls([
 ['網站／儲存庫可公開讀取','無伺服器私人資料 ACL','公開','amber'],
 ['GitHub 分支保護／2FA','未核驗或改動 live Settings','待核驗','neutral'],
 ['HTTP 標頭／嵌入防護','meta CSP 並非完整 HTTP response headers','有限','amber'],
 ['秘密掃描與完整安全審查','啟發式預檢，不是完整 DLP 或滲透測試','有限','amber'],
 ['外部備份副本','本機工具可用，未證明已完成正式備份','待執行','neutral']
 ]));
 $('overview-integrity').replaceChildren(kv('固定清單 SHA-256',index.integrity.manifestSha256),kv('納入的資料位元組',index.integrity.bytes),kv('資料分區',Object.keys(index.integrity.groups).length));
 $('access-table').replaceChildren(table(['角色','權威來源','可讀範圍','允許操作／限制'],index.access.map(x=>[x.actor,x.authority,x.scope,x.operation])));
 $('classification-table').replaceChildren(table(['分類','狀態','公開／存取政策'],index.classifications.map(([id,name,desc])=>[name,chip(id.startsWith('public-')?'公開':'禁止／待分類',id.startsWith('public-')?'neutral':'amber'),desc])));
 $('manifest-summary').replaceChildren(kv('清單 SHA-256',index.integrity.manifestSha256),table(['分區','檔案數','位元組'],Object.entries(index.integrity.groups).map(([key,x])=>[groups[key]||key,x.count,x.bytes])));
 const select=$('verify-group');
 for(const [key,g] of Object.entries(index.integrity.groups)){const opt=el('option',(groups[key]||key)+' · '+g.count+' 檔案');opt.value=key;select.append(opt)}
 if(Object.hasOwn(index.integrity.groups,'public-formal'))select.value='public-formal';
 $('workflow-details').replaceChildren(kv('已驗證工作流數量',index.workflows.count),kv('Action 使用次數',index.workflows.uses),table(['Action','上游固定 commit SHA'],Object.entries(index.workflows.pins).map(([k,v])=>[k,el('span',v,'mono')])));
 $('csp-list').replaceChildren(...index.pages.map(({page,policy})=>group('stage',el('strong',page),el('div',policy,'csp-box'))));
}
function route(){const active=Object.hasOwn(views,location.hash.slice(1))?location.hash.slice(1):'overview';for(const p of document.querySelectorAll('.view'))p.hidden=p.id!==active;for(const a of document.querySelectorAll('[data-view]')){if(a.dataset.view===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}$('page-title').textContent=views[active][0];$('page-description').textContent=views[active][1]}
let controller=null,generation=0;
function resultRows(rows){
 const pass=rows.filter(x=>x.status==='pass').length,fail=rows.filter(x=>x.status==='fail').length,unknown=rows.length-pass-fail;
 $('verify-results').replaceChildren(group('security-metrics',metric('一致',pass,'SHA-256 相符','green'),metric('不符',fail,'須調查',fail?'amber':''),metric('未驗證',unknown,'未取得結果','muted')),table(['檔案','狀態','驗證結果'],rows.map(x=>[el('span',x.path,'mono'),chip(x.status==='pass'?'一致':x.status==='fail'?'不符':'未驗證',x.status==='pass'?'green':x.status==='fail'?'red':'neutral'),x.detail])));
}
async function start(){
 const seq=++generation,abort=new AbortController();controller=abort;
 $('verify-start').disabled=true;$('verify-cancel').disabled=false;$('verify-group').disabled=true;$('verify-results').replaceChildren();
 const category=$('verify-group').value,rows=[];let selected=[];
 try{
  $('verify-progress').textContent='正在按需載入並驗證完整性清單…';
  const {SECURITY_INTEGRITY}=await import("../data/security-integrity.js");
  const records=await verifyInventory(SECURITY_INTEGRITY,index);
  selected=records.filter(r=>r.group===category);
  if(!selected.length)throw Error('資料分區無檔案');
  const base=new URL('./',location.href).href;
  for(const r of selected){
   if(abort.signal.aborted||seq!==generation)break;
   const result=await verifyRecord(r,{base,signal:abort.signal});if(seq!==generation)return;
   rows.push(result);$('verify-progress').textContent='已驗證／嘗試 '+rows.length+' / '+selected.length+' 個檔案…';resultRows(rows);
  }
  if(seq===generation){
   const failed=rows.some(x=>x.status==='fail'),unknown=rows.some(x=>x.status==='unknown'),done=rows.length===selected.length&&!abort.signal.aborted;
   $('verify-progress').textContent=!done?'已停止：'+rows.length+' / '+selected.length+' 個已嘗試。':failed?'完成：有檔案與固定清單不符，請先核對版本及可信 commit。':unknown?'完成：有結果未能驗證。':'完成：全部 '+selected.length+' 個選定檔案與清單一致（不是數據真確性或授權證明）。';
  }
 }catch(e){if(seq===generation)$('verify-progress').textContent='未能驗證：'+e.message}
 finally{if(seq===generation){controller=null;$('verify-start').disabled=false;$('verify-cancel').disabled=true;$('verify-group').disabled=false}}
}
function localSummary(){
 try{
  const storage=globalThis.localStorage,rows=[];
  for(let i=0;i<storage.length;i++){
   const key=storage.key(i);
   // Only names under this project's exact namespaces; never render keys or values (may contain user identifiers).
   let scope=null;
   if(key==='gese_theme')scope='主題偏好';
   else if(key==='gese_phase4_workspace_v1')scope='研究工作區';
   else if(/^gese\.review\.[a-z0-9.-]+\.[a-f0-9]{64}$/.test(key||''))scope='覆核草稿';
   if(!scope)continue;
   const bytes=new TextEncoder().encode(storage.getItem(key)||'').length;
   const entry=rows.find(r=>r.scope===scope);if(entry){entry.keys++;entry.bytes+=bytes}else rows.push({scope,keys:1,bytes});
  }
  $('storage-result').replaceChildren(table(['用途','鍵數量','位元組'],rows.map(x=>[x.scope,x.keys,x.bytes]),'此瀏覽器沒有對應的本機工作區鍵。'));
 }catch{$('storage-result').textContent='瀏覽器儲存不可查閱；沒有修改任何資料。'}
}
$('verify-start').addEventListener('click',start);$('verify-cancel').addEventListener('click',()=>controller?.abort());$('storage-check').addEventListener('click',localSummary);
render();route();window.addEventListener('hashchange',route);

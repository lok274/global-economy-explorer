import { ACTIVE_EVIDENCE_RUNTIME_VERSION, READABLE_EVIDENCE_VERSIONS } from "../data/evidence-version-router.js";
import { inspectBytes } from "./inspection.js";
import { LIMIT_BYTES } from "./engine.js";
import { rehearsal } from "./demo.js";
const $=id=>document.getElementById(id);
const el=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=String(value);return e;};
function table(headers,rows){
 const wrap=el('div');wrap.className='table-wrap';const t=el('table'),head=el('thead'),hr=el('tr'),body=el('tbody');
 for(const h of headers)hr.append(el('th',h));head.append(hr);t.append(head);
 for(const row of rows){const r=el('tr');for(const cell of row)r.append(el('td',cell));body.append(r);}t.append(body);wrap.append(t);return wrap;
}
function hashRows(pairs){
 const d=el('div');d.className='migration-digest';
 for(const [k,v] of pairs){d.append(el('span',k),el('code',v??'—'));}return d;
}
function countsTable(before,after){
 const rows=[['Source',before.sources,after.sources],['Citation',before.citations,after.citations],['Claim',before.claims,after.claims]];
 for(const mode of ['reported','estimate','forecast'])for(const [key,label] of [['records','觀測'],['missing','缺失'],['zero','零值']])rows.push([mode+' / '+label,before.observations[mode][key],after.observations[mode][key]]);
 return table(['實體 / 指標','原始','目標'],rows);
}
function reportNode(r,kind){
 const container=el('div');container.className='migration-result';
 const passed=r.status==='passed'||r.status==='valid',message=el('div',kind==='inspection'?(passed?'通過現行版本驗證（不表示已批准）':'資料封包未通過版本 / 契約驗證'):(passed?'預演通過：結構與完整語意保持一致':'預演封鎖'));
 message.className='migration-notice'+(passed?'':' blocked');container.append(message);
 if(kind==='inspection'){
  container.append(table(['版本','可讀版本','檔案大小'],[[r.declaredVersion??'未辨識',r.readableVersions.join(', '),r.bytes+' bytes']]),hashRows([['原始 bytes SHA-256',r.byteSha256],['Canonical SHA-256',r.canonicalSha256]]));
  if(r.counts){const c=r.counts;container.append(table(['實體 / 模式','數量'],[['Source',c.sources],['Citation',c.citations],['Claim',c.claims],...Object.entries(c.observations).map(([m,x])=>[m,x.records+' 筆；缺失 '+x.missing+'；零值 '+x.zero]) ]));}
  if(r.issues.length)container.append(table(['問題代碼','數量'],r.issues.map(x=>[x.code,x.count])));
 }else if(passed){
  container.append(table(['來源版本','目標版本','語意相等'],[[r.fromVersion,r.toVersion,r.checks.semanticEqual?'是':'否']]),countsTable(r.before,r.after),hashRows([['來源 SHA-256',r.inputSha256],['目標 SHA-256',r.outputSha256],['共同語意 SHA-256',r.semanticSha256]]));
  if(r.steps.length)container.append(table(['Adapter','來源','目標','驗證'],r.steps.map(x=>[x.adapterId,x.from,x.to,x.validated?'通過':'封鎖'])));else container.append(el('p','同版本，不執行轉換。'));
 }else container.append(el('p',r.reason));
 return container;
}
function download(obj,name){const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
let inspection=null,lastRun=null,inspectToken=0,runToken=0;
function clearInspection(){inspectToken++;inspection=null;$('inspect-result').replaceChildren();$('inspect-result').hidden=true;$('export-inspection').hidden=true;$('inspect-status').textContent='';$('inspect').disabled=false;}
function clearRun(){runToken++;lastRun=null;$('run-result').replaceChildren();$('run-result').hidden=true;$('export-rehearsal').hidden=true;$('run-status').textContent='';$('dry-run').disabled=false;}
$('active-version').textContent=ACTIVE_EVIDENCE_RUNTIME_VERSION;$('route-count').textContent=String(READABLE_EVIDENCE_VERSIONS.length);
for(const [v,environment,policy] of [...READABLE_EVIDENCE_VERSIONS.map(v=>[v,'歷史登記','讀取及契約驗證']),['2.0.0','合成演練','非真實 v2 契約；本頁不讀取真實 v2']]){
 const r=el('tr');for(const t of [v,environment,policy])r.append(el('td',t));$('route-list').append(r);
}
$('bundle-file').addEventListener('change',clearInspection);
$('inspect').addEventListener('click',async()=>{
 clearInspection();const token=inspectToken;
 const file=$('bundle-file').files?.[0];
 if(!file||file.size>LIMIT_BYTES){$('inspect-status').textContent='請選擇不超過 4 MiB 的 JSON 文件。';return;}
 $('inspect').disabled=true;$('inspect-status').textContent='驗證中…';
 try{
  const r=await inspectBytes(new Uint8Array(await file.arrayBuffer()));if(token!==inspectToken)return;
  inspection=r;$('inspect-result').replaceChildren(reportNode(r,'inspection'));$('inspect-result').hidden=false;$('export-inspection').hidden=false;$('inspect-status').textContent='只讀檢查完成。';
 }catch{if(token===inspectToken)$('inspect-status').textContent='檢查失敗：無法安全讀取或計算完整性指紋。';}
 finally{if(token===inspectToken)$('inspect').disabled=false;}
});
$('export-inspection').addEventListener('click',()=>{if(inspection)download(inspection,'evidence-inspection.json');});
$('scenario').addEventListener('change',clearRun);$('reset-run').addEventListener('click',clearRun);
$('dry-run').addEventListener('click',async()=>{
 clearRun();const token=runToken,scenario=$('scenario').value;$('dry-run').disabled=true;$('run-status').textContent='預演中…';
 try{
  const {report}=await rehearsal(scenario);if(token!==runToken)return;lastRun=report;$('run-status').textContent='預演完成，沒有寫入資料。';
 }catch(e){
  if(token!==runToken)return;lastRun={schemaVersion:'1.0.0',policyVersion:'evidence-migration-1',scope:'synthetic-migration-rehearsal-only',scenario,status:'blocked',reason:e.message,notApproval:true,notPublication:true};$('run-status').textContent='預演已封鎖，沒有候選輸出。';
 }finally{if(token===runToken)$('dry-run').disabled=false;}
 if(token===runToken&&lastRun){$('run-result').replaceChildren(reportNode(lastRun,'rehearsal'));$('run-result').hidden=false;$('export-rehearsal').hidden=false;}
});
$('export-rehearsal').addEventListener('click',()=>{if(lastRun)download(lastRun,'synthetic-migration-report.json');});

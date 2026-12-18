import { csvFilename, downloadCsvFile } from "./data/csv-export.js";
import { compileEvidenceBundle, evidenceContext } from "./data/evidence-contracts.js";
import { buildWdiCoreDraft, wdiDraftCsv } from "./data/wdi-core-staging.js";

/* Public read-only staging view; no write or publication capability. */
(() => {
const $=id=>document.getElementById(id);
const base='data/imports/wdi-core-001/';
let manifest,stage,bundle,rows=[],filtered=[],page=0,context,citationMap;
const pageSize=25;
const text=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;};
const link=(label,url,download=false)=>{const a=text('a',label);a.href=url;if(download)a.download='';else{a.target='_blank';a.rel='noopener noreferrer';}return a;};
const sep=()=>document.createTextNode(' · ');
const dateSpan=o=>o.periodStart+' 至 '+o.periodEnd;
const statusLabel=s=>s==='estimate'?'擬：機構估計':'擬：已公布歷史';
const fmt=v=>v===null?'null':String(v);
async function pinned(file,expected){
  if(!/^(?:(?:metadata|crosscheck)\/)?[A-Za-z0-9.]+\.json$/.test(file)||file.includes('..'))throw Error('來源快照路徑不合法。');
  const res=await fetch(base+file,{cache:'no-store'});if(!res.ok)throw Error('不能讀取 '+file);
  const bytes=await res.arrayBuffer();
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(hash!==expected)throw Error('SHA-256 不符：'+file);
  return JSON.parse(new TextDecoder().decode(bytes));
}
function setOptions(id,options){for(const [value,label] of options){const e=text('option',label);e.value=value;$(id).appendChild(e);}}
function addCell(tr,value,cls){const cell=text('td',value,cls);tr.appendChild(cell);return cell;}
function econ(id){return context.economies.find(e=>e.id===id)?.name||id;}
function series(code){return manifest.series.find(s=>s.code===code);}
function showDetail(o){
  const c=citationMap.get(o.primaryCitationId),s=bundle.sources[0],d=$('detail-fields');d.replaceChildren();
  const field=(name,value)=>{d.append(text('dt',name));const dd=text('dd','');if(value instanceof Node)dd.append(value);else dd.textContent=value;d.append(dd);};
  field('Observation ID',o.id);field('Citation ID',c.id);field('發布狀態','draft · 未覆核／未發布');field('覆核者','未有核准記錄');
  field('原始數值',fmt(o.rawValue)+' '+o.rawUnit);field('標準值',fmt(o.value)+' '+o.unit);field('轉換',o.transformation.note);
  field('期間（擬定）',dateSpan(o)+' · '+o.periodNote);field('口徑',o.geographyScope+'；'+o.populationScope+'；'+o.sectorScope);
  field('來源版本',s.version+' · 資料庫更新 '+s.releaseDate+' · 擷取 '+s.retrievedAt);
  field('精確來源',link('官方 API 記錄（可能更新）',c.locator.url));field('鎖定原始快照',link(series(o.seriesCode).rawPath,base+series(o.seriesCode).rawPath,true));field('引證定位',c.locator.reference);
  field('來源說明',c.evidenceNote);field('缺失原因',o.missingReason||'—');field('限制／待覆核',c.limitation);
  field('授權',link(s.rights.note,s.rights.termsUrl));$('record-detail').hidden=false;$('record-detail').focus();
}
function renderRows(){
  const t=$('observations');t.replaceChildren();const count=filtered.length, pages=Math.max(1,Math.ceil(count/pageSize));
  page=Math.min(Math.max(0,page),pages-1);
  for(const o of filtered.slice(page*pageSize,(page+1)*pageSize)){
    const tr=document.createElement('tr');const e=addCell(tr,econ(o.economyId));e.append(text('small',o.economyId));
    const i=addCell(tr,series(o.seriesCode).label);i.append(text('small',o.seriesCode));
    const y=addCell(tr,String(o.year));y.append(text('small',dateSpan(o)+(o.periodBasis==='fiscal'?' · 財政年':'')));
    addCell(tr,fmt(o.rawValue)+' '+o.rawUnit,'number'+(o.rawValue===null?' missing':''));
    addCell(tr,fmt(o.value)+' '+o.unit,'number'+(o.value===null?' missing':''));
    const mode=addCell(tr,'');mode.append(text('span',statusLabel(o.status),'mode '+o.status));
    const evi=addCell(tr,'');const btn=text('button','詳情','outline');btn.type='button';btn.addEventListener('click',()=>showDetail(o));evi.append(btn,sep(),link('官方 API',citationMap.get(o.primaryCitationId).locator.url));t.append(tr);
  }
  if(!count){const tr=document.createElement('tr');const td=text('td','沒有符合篩選條件的記錄。');td.colSpan=7;tr.append(td);t.append(tr);}
  $('result-count').textContent='符合條件 '+count.toLocaleString('en-US')+' / '+rows.length.toLocaleString('en-US')+' 筆';
  $('page-info').textContent='第 '+(page+1)+' / '+pages+' 頁 · '+(count?Math.min(count,page*pageSize+1)+'–'+Math.min(count,(page+1)*pageSize):'0')+' 筆';
  $('prev').disabled=page===0;$('next').disabled=page>=pages-1;$('csv-filter').disabled=count===0;
}
function applyFilters(){const e=$('filter-economy').value,s=$('filter-series').value,y=$('filter-year').value,v=$('filter-value').value;filtered=rows.filter(o=>(!e||e===o.economyId)&&(!s||s===o.seriesCode)&&(!y||Number(y)===o.year)&&(!v||(v==='missing')===(o.value===null)));page=0;$('record-detail').hidden=true;renderRows();}
function downloadCSV(records,scope){try{const date=new Date();downloadCsvFile(wdiDraftCsv(bundle,manifest,records,date),csvFilename(['draft-review',manifest.batchId,scope],date));$('export-feedback').textContent='已觸發 '+records.length+' 筆待覆核 CSV 下載（非正式比較資料）。';}catch(e){$('export-feedback').textContent=e.message;}}
function downloadBundle(){const blob=new Blob([JSON.stringify(bundle,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='gese_'+manifest.batchId+'_draft-evidence.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$('export-feedback').textContent='已觸發完整草稿資料契約 JSON 下載。';}
function initReview(){
  $('stat-total').textContent=stage.summary.records.toLocaleString('en-US');$('stat-valid').textContent=stage.summary.values.toLocaleString('en-US');$('stat-missing').textContent='來源缺失 '+stage.summary.missing+' 筆';$('stat-recheck').textContent=stage.summary.machineRechecked+' / '+stage.summary.records;
  $('stat-scope').textContent=manifest.economyIds.length+' 個對象 · '+manifest.series.length+' 指標 · '+manifest.firstYear+'–'+manifest.lastYear;
  $('source-version').textContent=manifest.batchId+' · '+manifest.sourceVersion+' · WDI 更新 '+manifest.sourceLastUpdated+' · 擷取 '+manifest.retrievedAt;
  $('manifest-link').href=base+'manifest.json';
  for(const s of stage.summary.series){const tr=document.createElement('tr'),conf=series(s.code);const i=addCell(tr,s.label);i.append(text('small',s.code));addCell(tr,statusLabel(s.proposedStatus));addCell(tr,String(s.records),'number');addCell(tr,String(s.values),'number');addCell(tr,String(s.missing),'number');addCell(tr,s.machineRechecked?s.machineRechecked+' 筆吻合':'待第二次查詢');
    const l=addCell(tr,'');l.append(link('官方指標',conf.indicatorUrl),sep(),link('原始 JSON',base+conf.rawPath,true),sep(),link('契約草稿',base+'drafts/'+conf.code+'.json',true),sep(),link('元資料',base+conf.metadataPath,true));$('series-summary').append(tr);}
  setOptions('filter-economy',manifest.economyIds.map(id=>[id,econ(id)+' ('+id+')']));setOptions('filter-series',manifest.series.map(s=>[s.code,s.label]));setOptions('filter-year',Array.from({length:manifest.lastYear-manifest.firstYear+1},(_,i)=>{const y=String(manifest.lastYear-i);return [y,y]}));
  for(const n of manifest.reviewLimitations)$('limitations').append(text('li',n));
  $('terms-link').href=manifest.sourceTermsUrl;$('period-link').href=manifest.periodPolicyUrl;$('india-link').href=manifest.indiaMetadataUrl;$('eu-link').href=manifest.euMembershipEvidenceUrl;
  for(const id of ['filter-economy','filter-series','filter-year','filter-value'])$(id).addEventListener('change',applyFilters);
  $('reset').addEventListener('click',()=>{for(const id of ['filter-economy','filter-series','filter-year','filter-value'])$(id).value='';applyFilters();});
  $('prev').addEventListener('click',()=>{page--;renderRows();});$('next').addEventListener('click',()=>{page++;renderRows();});
  $('csv-filter').addEventListener('click',()=>downloadCSV(filtered,'filtered'));$('csv-all').addEventListener('click',()=>downloadCSV(rows,'all'));$('json-all').addEventListener('click',downloadBundle);$('close-detail').addEventListener('click',()=>{$('record-detail').hidden=true;$('result-count').scrollIntoView({block:'nearest'});});
  $('review-content').hidden=false;$('load-status').textContent='原始快照、SHA-256、資料契約及可取得的第二次 API 數值檢查均通過。未完成的獨立人工覆核及 ILO 第二次查詢仍列為待辦。';applyFilters();
}
async function main(){
  try{
    if(!globalThis.crypto?.subtle)throw Error('需要 HTTPS 安全環境驗證 SHA-256。');
    const res=await fetch(base+'manifest.json',{cache:'no-store'});if(!res.ok)throw Error('不能讀取待覆核批次 manifest。');manifest=await res.json();
    const inputs={source:await pinned(manifest.sourceMetadataPath,manifest.sourceMetadataSha256),raw:{},metadata:{},crosscheck:{}};
    await Promise.all(manifest.series.map(async s=>{const [raw,meta,cross]=await Promise.all([pinned(s.rawPath,s.rawSha256),pinned(s.metadataPath,s.metadataSha256),s.crosscheck?pinned(s.crosscheck.path,s.crosscheck.sha256):Promise.resolve(null)]);inputs.raw[s.code]=raw;inputs.metadata[s.code]=meta;if(cross)inputs.crosscheck[s.code]=cross;}));
    context=evidenceContext();stage=buildWdiCoreDraft(manifest,inputs,context);bundle=stage.bundle;
    const validation=compileEvidenceBundle(bundle,context);if(!validation.valid||Object.values(validation.observations).flat().length)throw Error('草稿資料契約不合格或誤進發布投影。');
    rows=Object.values(bundle.observations).flat();citationMap=new Map(bundle.citations.map(c=>[c.id,c]));initReview();
  }catch(err){$('load-status').textContent='待覆核資料已封鎖：'+String(err.message||err);$('review-content').hidden=true;}
}
main();
})();

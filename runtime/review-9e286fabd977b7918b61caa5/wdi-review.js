import { createFindingsReconciliationPanel } from "./review/findings-reconciliation-panel.js";
import { createFindingsPanel } from "./review/findings-panel.js";
import { ISSUE_LABELS,matchesReadinessIssue } from "./review/readiness-model.js";
import { createWorklistAuditPanel } from "./review/worklist-audit-panel.js";
import { createReviewPlanPanel } from "./review/plan-panel.js";
import { createReadinessPanel } from "./review/release-readiness.js";
import { PUBLICATION_STATE } from "./data/publication-state.js";
import { csvFilename, downloadCsvFile } from "./data/csv-export.js";
import { createStagingRepositoryForBatch, listWdiBatches } from "./data/repositories/staging.js";
import { createQualityReviewModel } from "./data/quality-review.js";
import { createReviewWorkspace } from "./review/workspace.js";
import { wdiDraftCsv } from "./data/wdi-core-staging.js";

/* Public immutable staging view with local untrusted review packets; no publication capability. */
(() => {
const $=id=>document.getElementById(id);
const WDI_BATCHES=listWdiBatches();
const requested=new URLSearchParams(location.search).get('batch');
const selected=requested||WDI_BATCHES.at(-1).id;
let stagingRepository,base;
for(const batch of WDI_BATCHES.slice().reverse()){
  const opt=document.createElement('option');opt.value=batch.id;opt.textContent=batch.id;$('batch-select').append(opt);
}
$('batch-select').value=selected;
$('batch-select').addEventListener('change',()=>{
  const url=new URL(location.href);url.searchParams.set('batch',$('batch-select').value);location.assign(url.href);
});
let manifest,stage,bundle,rows=[],filtered=[],page=0,context,citationMap,qualityModel,reviewWorkspace,readinessPanel,planPanel,selectedDetailId;
const pageSize=25;
const text=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;};
const link=(label,url,download=false)=>{const a=text('a',label);a.href=url;if(download)a.download='';else{a.target='_blank';a.rel='noopener noreferrer';}return a;};
const sep=()=>document.createTextNode(' · ');
const dateSpan=o=>o.periodStart+' 至 '+o.periodEnd;
const statusLabel=s=>s==='estimate'?'擬：機構估計':'擬：已公布歷史';
const fmt=v=>v===null?'null':String(v);
function setOptions(id,options){for(const [value,label] of options){const e=text('option',label);e.value=value;$(id).appendChild(e);}}
function addCell(tr,value,cls){const cell=text('td',value,cls);tr.appendChild(cell);return cell;}
function econ(id){return context.economies.find(e=>e.id===id)?.name||id;}
function series(code){return manifest.series.find(s=>s.code===code);}
function showDetail(o){
  selectedDetailId=o.id;
  const c=citationMap.get(o.primaryCitationId),s=bundle.sources[0],d=$('detail-fields');d.replaceChildren();
  const field=(name,value)=>{d.append(text('dt',name));const dd=text('dd','');if(value instanceof Node)dd.append(value);else dd.textContent=value;d.append(dd);};
  field('Observation ID',o.id);field('Citation ID',c.id);field('資料血緣',link('開啟指定觀測的完整血緣 ↗','./lineage.html?batch='+encodeURIComponent(manifest.batchId)+'&observation='+encodeURIComponent(o.id)+'#explore'));field('快照狀態','draft · 原始待覆核快照（不代表目前正式版本）');field('覆核者','此原始快照不包含正式覆核結果');
  field('原始數值',fmt(o.rawValue)+' '+o.rawUnit);field('標準值',fmt(o.value)+' '+o.unit);field('轉換',o.transformation.note);
  field('期間（擬定）',dateSpan(o)+' · '+o.periodNote);field('口徑',o.geographyScope+'；'+o.populationScope+'；'+o.sectorScope);
  field('來源版本',s.version+' · 資料庫更新 '+s.releaseDate+' · 擷取 '+s.retrievedAt);
  field('精確來源',link('官方 API 記錄（可能更新）',c.locator.url));field('鎖定原始快照',link(series(o.seriesCode).rawPath,base+series(o.seriesCode).rawPath,true));field('引證定位',c.locator.reference);
  field('來源說明',c.evidenceNote);field('缺失原因',o.missingReason||'—');field('限制／待覆核',c.limitation);
  field('授權',link(s.rights.note,s.rights.termsUrl));reviewWorkspace.openRow(o.id);$('record-detail').hidden=false;$('record-detail').focus();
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
    const q=qualityModel.quality(o.id),qc=addCell(tr,'');qc.append(text('span',q.grade,'quality-pill grade-'+q.grade.toLowerCase()));addCell(tr,reviewWorkspace.statusLabel(o.id));
    const evi=addCell(tr,'');const btn=text('button','詳情及覆核','outline');btn.type='button';btn.addEventListener('click',()=>showDetail(o));evi.append(btn,sep(),link('官方 API',citationMap.get(o.primaryCitationId).locator.url));t.append(tr);
  }
  if(!count){const tr=document.createElement('tr');const td=text('td','沒有符合篩選條件的記錄。');td.colSpan=9;tr.append(td);t.append(tr);}
  $('result-count').textContent='符合條件 '+count.toLocaleString('en-US')+' / '+rows.length.toLocaleString('en-US')+' 筆';
  $('page-info').textContent='第 '+(page+1)+' / '+pages+' 頁 · '+(count?Math.min(count,page*pageSize+1)+'–'+Math.min(count,(page+1)*pageSize):'0')+' 筆';
  $('prev').disabled=page===0;$('next').disabled=page>=pages-1;$('csv-filter').disabled=count===0;
}
function applyFilters(keepDetail=false){const e=$('filter-economy').value,s=$('filter-series').value,y=$('filter-year').value,v=$('filter-value').value,q=$('filter-quality').value,r=$('filter-review').value,problem=$('filter-readiness').value;
filtered=rows.filter(o=>(!e||e===o.economyId)&&(!s||s===o.seriesCode)&&(!y||Number(y)===o.year)&&(!v||(v==='missing')===(o.value===null))&&(!q||qualityModel.quality(o.id).grade===q)&&(!r||reviewWorkspace.status(o.id)===r)&&matchesReadinessIssue(qualityModel,o,reviewWorkspace.status(o.id),problem));if(!keepDetail){page=0;$('record-detail').hidden=true;reviewWorkspace.closeRow();selectedDetailId=null}renderRows();planPanel?.setFiltered(filtered);}
function downloadCSV(records,scope){try{const date=new Date();downloadCsvFile(wdiDraftCsv(bundle,manifest,records,date),csvFilename(['draft-review',manifest.batchId,scope],date));$('export-feedback').textContent='已觸發 '+records.length+' 筆待覆核 CSV 下載（非正式比較資料）。';}catch(e){$('export-feedback').textContent=e.message;}}
function downloadBundle(){const blob=new Blob([JSON.stringify(bundle,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='gese_'+manifest.batchId+'_draft-evidence.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$('export-feedback').textContent='已觸發完整草稿資料契約 JSON 下載。';}
function initReview(){
  $('stat-published').textContent=String(PUBLICATION_STATE.releasedByBatch[manifest.batchId]||0);
  $('publication-release-id').textContent=PUBLICATION_STATE.activeReleaseId||'尚無正式發布版本';
  for(const grade of ['A','B','C'])$('quality-'+grade.toLowerCase()).textContent=String(qualityModel.counts[grade]);
  for(const q of qualityModel.series){const tr=document.createElement('tr');addCell(tr,series(q.code).label);for(const grade of ['A','B','C'])addCell(tr,String(q[grade]),'number');addCell(tr,q.crosschecked+' / '+q.total);addCell(tr,q.mappingMissing+' / '+q.total);$('quality-series').append(tr)}
  reviewWorkspace=createReviewWorkspace(qualityModel,()=>{applyFilters(true);readinessPanel?.refresh()});
  $('stat-total').textContent=stage.summary.records.toLocaleString('en-US');$('stat-valid').textContent=stage.summary.values.toLocaleString('en-US');$('stat-missing').textContent='來源缺失 '+stage.summary.missing+' 筆';$('stat-recheck').textContent=stage.summary.machineRechecked+' / '+stage.summary.records;
  $('stat-scope').textContent=manifest.economyIds.length+' 個對象 · '+manifest.series.length+' 指標 · '+manifest.firstYear+'–'+manifest.lastYear;
  $('source-version').textContent=manifest.batchId+' · '+manifest.sourceVersion+' · WDI 更新 '+manifest.sourceLastUpdated+' · 擷取 '+manifest.retrievedAt;
  $('manifest-link').href=base+'manifest.json';
  if(manifest.etlVersion){$('etl-details').hidden=false;$('changes-link').href=base+'changes.json';$('quality-link').href=base+'quality.json';}
  for(const s of stage.summary.series){const tr=document.createElement('tr'),conf=series(s.code);const i=addCell(tr,s.label);i.append(text('small',s.code));addCell(tr,statusLabel(s.proposedStatus));addCell(tr,String(s.records),'number');addCell(tr,String(s.values),'number');addCell(tr,String(s.missing),'number');addCell(tr,s.machineRechecked?s.machineRechecked+' 筆吻合':'待第二次查詢');
    const l=addCell(tr,'');l.append(link('官方指標',conf.indicatorUrl),sep(),link('原始 JSON',base+conf.rawPath,true),sep(),link('契約草稿',base+'drafts/'+conf.code+'.json',true),sep(),link('元資料',base+conf.metadataPath,true));$('series-summary').append(tr);}
  setOptions('filter-economy',manifest.economyIds.map(id=>[id,econ(id)+' ('+id+')']));setOptions('filter-series',manifest.series.map(s=>[s.code,s.label]));setOptions('filter-year',Array.from({length:manifest.lastYear-manifest.firstYear+1},(_,i)=>{const y=String(manifest.lastYear-i);return [y,y]}));
  for(const n of manifest.reviewLimitations)$('limitations').append(text('li',n));
  $('terms-link').href=manifest.sourceTermsUrl;$('period-link').href=manifest.periodPolicyUrl;$('india-link').href=manifest.indiaMetadataUrl;$('eu-link').href=manifest.euMembershipEvidenceUrl;
  setOptions('filter-readiness',Object.entries(ISSUE_LABELS));
  readinessPanel=createReadinessPanel(qualityModel,manifest,id=>reviewWorkspace.status(id),(code,issue,y)=>{
    for(const id of ['filter-economy','filter-series','filter-year','filter-value','filter-quality','filter-review','filter-readiness'])$(id).value='';
    $('filter-series').value=code;$('filter-year').value=y;$('filter-readiness').value=issue;applyFilters();$('review-queue').focus();
  });readinessPanel.refresh();
  planPanel=createReviewPlanPanel(qualityModel,manifest,id=>reviewWorkspace.status(id),id=>{const o=qualityModel.quality(id)?.observation;if(o)showDetail(o)});
  createWorklistAuditPanel(qualityModel,manifest,id=>{const o=qualityModel.quality(id)?.observation;if(o)showDetail(o)});
  createFindingsPanel(qualityModel,$('review-findings'),id=>{const o=qualityModel.quality(id)?.observation;if(o)showDetail(o)});
  createFindingsReconciliationPanel(qualityModel,$('findings-reconciliation'),id=>{const o=qualityModel.quality(id)?.observation;if(o)showDetail(o)});
  $('plan-add-detail').addEventListener('click',()=>{if(selectedDetailId)planPanel.addRow(selectedDetailId)});
  for(const id of ['filter-economy','filter-series','filter-year','filter-value','filter-quality','filter-review','filter-readiness'])$(id).addEventListener('change',()=>applyFilters());
  $('reset').addEventListener('click',()=>{for(const id of ['filter-economy','filter-series','filter-year','filter-value','filter-quality','filter-review','filter-readiness'])$(id).value='';applyFilters();});
  $('prev').addEventListener('click',()=>{page--;renderRows();});$('next').addEventListener('click',()=>{page++;renderRows();});
  $('csv-filter').addEventListener('click',()=>downloadCSV(filtered,'filtered'));$('csv-all').addEventListener('click',()=>downloadCSV(rows,'all'));$('json-all').addEventListener('click',downloadBundle);$('close-detail').addEventListener('click',()=>{$('record-detail').hidden=true;reviewWorkspace.closeRow();selectedDetailId=null;$('result-count').scrollIntoView({block:'nearest'});});
  $('review-content').hidden=false;$('load-status').textContent='原始快照、SHA-256、資料契約及可取得的第二次 API 數值檢查均通過。'+(stage.summary.machineRechecked===stage.summary.records?'全部記錄完成同來源第二次查詢；仍須獨立人工覆核。':'未完成的獨立人工覆核及未完成的第二次查詢仍列為待辦。');applyFilters();
}
async function main(){
  try{
    stagingRepository=createStagingRepositoryForBatch(selected);base=stagingRepository.assetBase;
    ({manifest,stage,context}=await stagingRepository.readWdiBatch());bundle=stage.bundle;
    qualityModel=createQualityReviewModel({manifest,stage,context},WDI_BATCHES.find(b=>b.id===selected));
    rows=Object.values(bundle.observations).flat();citationMap=new Map(bundle.citations.map(c=>[c.id,c]));initReview();
    const requestedObservation=new URLSearchParams(location.search).get('observation');
    if(requestedObservation){const record=rows.find(o=>o.id===requestedObservation);if(record){$('filter-economy').value=record.economyId;$('filter-series').value=record.seriesCode;$('filter-year').value=String(record.year);applyFilters();showDetail(record)}else $('load-status').textContent+=' 指定觀測不屬於此批次。';}
  }catch(err){$('load-status').textContent='待覆核資料已封鎖：'+String(err.message||err);$('review-content').hidden=true;}
}
main();
})();

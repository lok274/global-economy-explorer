import { GOVERNANCE_SUMMARY } from "../data/governance/overview.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { readonlySnapshot } from "../data/repositories/readonly.js";
import { REVIEW_RECHECK_DAYS,labels,freshness,filterQueue,pageRows,filterEvents,readPinnedJson,matchesPublication,verifyHistory } from "./model.js";

const index=readonlySnapshot(GOVERNANCE_SUMMARY.overview),repo='https://github.com/lok274/global-economy-explorer';
let latest,historyIndex,historyRequest,viewToken=0;
async function loadHistory(){
 const {GOVERNANCE_INDEX}=await import('../data/governance-index.js');
 const full=readonlySnapshot(GOVERNANCE_INDEX);
 await verifyHistory(full,GOVERNANCE_SUMMARY);
 return full;
}
const $=id=>document.getElementById(id),num=n=>Number(n).toLocaleString('en-US'),val=v=>v===null?'null':v===undefined?'—':String(v);
const modes={reported:'已公布實績',estimate:'機構估計',forecast:'預測'},grades={A:'有值 · 同源複查通過',B:'有值 · 待同源複查',C:'來源明示缺失'};
const eventTypes={retrieval:'快照擷取',submission:'封包記錄',review:'獨立覆核',authorization:'發布授權',promote:'正式晉升',rollback:'正式回滾'};
const trusts={snapshot:'原始快照',unattested:'未核驗身分',ledger:'交易鏈存證'};
const revisionTypes={unchanged:'不變',added:'新增',removed:'移除',valueChanged:'數值修訂',missingToValue:'缺失 → 有值',valueToMissing:'有值 → 缺失',statusOrFootnoteChanged:'狀態／附註變更'};
const exceptionTypes={missing:'來源缺失',crosscheck:'未完成同源複查',mapping:'未核准比較映射',conflict:'覆核封包衝突',decision:'待修正／拒絕／過時'};
const views={overview:['資料治理總覽','掌握官方資料批次、機器品質、人工覆核及正式發布狀態。'],sources:['資料來源與批次','查閱版本、擷取時間、快照完整性及來源字典。'],queue:['人工覆核佇列','搜尋、篩選及查閱每筆觀測的待辦與覆核證明。'],lineage:['資料血緣追蹤','沿觀測、引證、來源和原始快照核對數值。'],publication:['正式發布與回滾','查閱目前正式快照、版本歷史及封存授權證明。'],revisions:['修訂差異','分開追蹤原始快照變化與正式資料替換。'],audit:['審計紀錄','按證據來源、種類及參考編號追查治理事件。'],exceptions:['異常管理與治理政策','識別待處理問題，並連接至現有覆核及更新流程。']};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function box(...nodes){const n=el('div');n.append(...nodes);return n}
function chip(text,tone='neutral'){return el('span',text,'chip '+tone)}
function link(text,href,external=false,cls=''){const a=el('a',text,cls);a.href=href;if(external){a.target='_blank';a.rel='noopener noreferrer'}return a}
function button(text,fn,cls='btn secondary'){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b}
function empty(text){return el('div',text,'empty')}
function small(text){return el('small',text)}
function tagged(text,sub){return box(el('strong',text),small(sub))}
function kv(label,value){return elGroup('kv-row',el('span',label),value instanceof Node?value:el('strong',val(value)))}
function elGroup(cls,...nodes){const n=el('div',undefined,cls);n.append(...nodes);return n}
function table(headers,records,emptyText='沒有符合條件的記錄'){
 if(!records.length)return empty(emptyText);
 const wrap=el('div',undefined,'table-wrap'),t=el('table'),head=el('thead'),tr=el('tr');
 for(const h of headers){const th=el('th',h);th.scope='col';tr.append(th)}head.append(tr);
 const body=el('tbody');for(const row of records){const r=el('tr');for(const c of row){const td=el('td');if(c instanceof Node)td.append(c);else td.textContent=val(c);r.append(td)}body.append(r)}
 t.append(head,body);wrap.append(t);return wrap;
}
function options(id,pairs,selected=''){const s=$(id);s.replaceChildren(...pairs.map(([v,t])=>{const o=el('option',t);o.value=v;return o}));if(pairs.some(([v])=>v===selected))s.value=selected}
function batchOf(id){return index.batches.find(b=>b.id===id)||latest}
function reviewUrl(batch,obs=''){return './wdi-review.html?review=1&batch='+encodeURIComponent(batch)+(obs?'&observation='+encodeURIComponent(obs):'')}
function status(id,text,error=false){const n=$(id);n.textContent=text;n.classList.toggle('error',error)}
function dateOnly(v){return v?.slice(0,10)||'—'}
function code(text){return el('span',text,'mono')}
function dl(fields){const d=el('dl');for(const [name,x] of fields){const dd=el('dd');if(x instanceof Node)dd.append(x);else dd.textContent=val(x);d.append(el('dt',name),dd)}return d}
function stateTone(s){return s==='active'?'green':s==='historical'?'neutral':['conflict','rejected','needsCorrection'].includes(s)?'red':'amber'}
function qualityBars(b,compact=false){
 const n=el('div'),bar=el('div',undefined,'bar');bar.setAttribute('aria-label',Object.keys(grades).map(k=>k+' '+b.quality[k]).join('；'));
 for(const k of Object.keys(grades)){const i=el('i',undefined,k.toLowerCase());i.style.width=(b.quality.total?b.quality[k]/b.quality.total*100:0)+'%';bar.append(i)}
 n.append(bar);
 if(!compact){const l=el('div',undefined,'legend');for(const k of Object.keys(grades)){const title=el('span');title.append(el('i',undefined,'swatch '+k.toLowerCase()),el('span',k+' · '+grades[k]));l.append(elGroup('',title,el('span',num(b.quality[k]),'value')))}n.append(l)}
 return n;
}
let current='overview',queueData=null,queuePage=1,lineageData=null,queueToken=0,lineageToken=0,revisionToken=0,releaseToken=0,revisionData=null,revisionPage=1,auditPage=1;
let cache=null; // One loaded batch only; explicitly reloaded, never persisted.
let requestedQueue=null,requestedLineage=null,requestedRelease=null;
async function getBatch(batch,force=false){
 if(!force&&cache?.id===batch.id)return cache.promise;
 const promise=import('./batch-data.js').then(m=>m.loadBatch(batch));cache={id:batch.id,promise};
 try{return await promise}catch(e){if(cache?.promise===promise)cache=null;throw e}
}
function go(view){if(location.hash==='#'+view)openView(view);else location.hash=view}
function openQueue(batch,exception='',search=''){
 requestedQueue={batch,exception,search};go('queue');
}
function openRelease(id){requestedRelease=id;go('publication')}
function openLineage(batch,o){requestedLineage={batch,economy:o.economyId,series:o.seriesCode,year:String(o.year)};go('lineage')}
function metric(label,value,desc,tone=''){return elGroup('metric '+tone,el('span',label),el('strong',num(value)),small(desc))}
function batchTable(overview=false){
 return table(['批次／來源版本','年度範圍','機器品質','目前正式','擷取與操作'],index.batches.slice().reverse().map(b=>{
  const f=freshness(b.retrievedAtUtc);
  const name=tagged(b.id===latest.id?'最新批次':'歷史批次',b.id);name.className='wrap-id';
  const q=box(el('strong',num(b.quality.total)+' 筆'),qualityBars(b,true),small('A '+b.quality.A+' · B '+b.quality.B+' · C '+b.quality.C));
  const a=box(chip(f.label,f.level==='due'?'amber':'neutral'),small(dateOnly(b.retrievedAtUtc)+(f.age===null?'':' · '+f.age+' 日')));
  a.append(button('查看佇列',()=>openQueue(b.id)),el('div',undefined,''));
  if(!overview){a.append(link('原始 manifest ↗','./data/imports/'+b.folder+'/manifest.json',true),small('來源更新 '+b.sourceLastUpdated),small('版本 '+b.sourceVersion),small('SHA-256 '+b.manifestSha256))}
  return [name,b.firstYear+'–'+b.lastYear+' · '+b.economies+' 對象',q,tagged(num(b.activeIds.length)+' 筆','曾發布、非現行 '+b.historicalIds.length),a]
 }));
}
function renderOverview(){
 const activeTotal=Object.values(index.counts).reduce((a,b)=>a+b,0);
 $('metrics').replaceChildren(metric('目前正式 Observation',activeTotal,index.activeReleaseId?'版本 '+index.activeReleaseId:'尚無正式發布版本','green'),metric('最新批次記錄',latest.quality.total,latest.economies+' 個研究對象 · '+latest.series.length+' 指標'),metric('機器 A 級候選資料',latest.quality.A,'有值且複查通過；非人工核准','green'),metric('最新批次未核准映射',latest.quality.mappingMissing,'正式比較口徑尚須另行授權','amber'));
 $('quality-subtitle').textContent=latest.firstYear+'–'+latest.lastYear+' · WDI 更新 '+latest.sourceLastUpdated;
 $('quality-overview').replaceChildren(el('strong',num(latest.quality.crosschecked)+' / '+num(latest.quality.total)+' 筆同源複查'),qualityBars(latest),small('資料來源缺失保留 null；A 級亦不等於真實批准。'));
 $('gate-overview').replaceChildren(kv('登記批次',chip(index.batches.length+' 個已驗證','green')),kv('歷史封包',index.submissions.length+' · 未核驗身分'),kv('正式交易',index.localVerification.replayedTransactions+' 筆'),kv('獨立覆核入口',chip('已退役','amber')),kv('現行正式版本',index.activeReleaseId?code(index.activeReleaseId):chip('待獨立覆核與授權','amber')));
 $('overview-batches').replaceChildren(batchTable(true));
 $('source-batches').replaceChildren(batchTable(),el('p','操作政策：最新擷取超過 '+REVIEW_RECHECK_DAYS+' 日提示重新擷取；不自動將資料標為不可信。世界銀行資料庫更新日期不是每筆統計的原始發布日期。'));
 $('recent-events').replaceChildren(...index.recentEvents.map(e=>elGroup('event',el('time',dateOnly(e.date)),box(el('strong',eventTypes[e.type]||e.type),el('p',e.reference+' · '+e.detail)),chip(trusts[e.trust]||e.trust,e.trust==='unattested'?'amber':'neutral'))));
}
function renderPackets(batch){
 const a=index.submissions.filter(p=>p.batchId===batch.id);
 $('packet-list').replaceChildren(table(['封包／自述帳戶','記錄時間','擬核准','待修正／拒絕','證明'],a.map(p=>[tagged(p.file,p.reviewerLogin),dateOnly(p.lastRecordedAtUtc),p.counts.candidate,p.counts.needsCorrection+' / '+p.counts.rejected,box(chip(p.kind==='ai'?'AI 簽署證據，非真人批准':'未核驗身分','amber'),link('查閱封包 ↗',repo+'/blob/gh-pages/review-submissions/'+encodeURIComponent(p.file),true))]),'此批次沒有已登記的覆核封包；未合併 PR 及本機記錄不計在內。'));
}
async function loadQueue(force=false){
 const token=++queueToken,b=batchOf($('queue-batch').value);queueData=null;queuePage=1;
 $('queue-review-link').href=reviewUrl(b.id);renderPackets(b);$('queue-table').replaceChildren(empty('正在重新驗證已鎖定原始快照…'));$('queue-prev').disabled=$('queue-next').disabled=true;$('queue-page').textContent='—';
 status('queue-status','載入 '+b.id+'…');
 try{
  const data=await getBatch(b,force);if(token!==queueToken)return;queueData=data;
  options('queue-economy',[['','全部'],...data.manifest.economyIds.map(id=>[id,id])],$('queue-economy').value);
  options('queue-series',[['','全部'],...data.manifest.series.map(s=>[s.code,s.label])],$('queue-series').value);
  options('queue-year',[['','全部'],...Array.from({length:b.lastYear-b.firstYear+1},(_,i)=>[String(b.lastYear-i),String(b.lastYear-i)])],$('queue-year').value);
  status('queue-status','原始快照與摘要重新驗證通過；'+data.localMessage);
  renderQueue();
 }catch(e){if(token!==queueToken)return;status('queue-status','資料已封鎖：'+e.message,true);$('queue-table').replaceChildren(empty('不能顯示未通過驗證的資料。請重新驗證批次。'))}
}
function renderQueue(){
 if(!queueData)return;const b=batchOf($('queue-batch').value);
 const result=filterQueue(queueData.rows,Object.fromEntries(['search','economy','series','grade','state','exception','year'].map(k=>[k,$('queue-'+k).value])));
 const pg=pageRows(result,queuePage,25);queuePage=pg.page;
 $('queue-table').replaceChildren(table(['經濟體／指標','年份／擬定狀態','標準化數值','品質／映射','覆核／發布','操作'],pg.rows.map(r=>{
 const o=r.observation;return [tagged(o.economyId,queueData.manifest.series.find(s=>s.code===o.seriesCode)?.label||o.seriesCode),tagged(String(o.year),modes[o.status]+'（擬）'),tagged(val(o.value),o.unit),box(chip(r.grade,r.grade==='A'?'green':'amber'),small(r.mapping?'已有比較映射':'待核准映射')),box(chip(r.label,stateTone(r.state)),r.localStatus!=='pending'?small('本機：'+labels[r.localStatus]):small(r.packets.length?r.packets.length+' 個未驗證封包':'無本機／已登記封包決定'),r.conflict?small('注意：覆核決定不一致'):small('')),box(button('血緣',()=>openLineage(b.id,o)),link('覆核 ↗',reviewUrl(b.id,o.id)))]}), '沒有符合目前篩選的觀測。'));
 $('queue-page').textContent='第 '+pg.page+' / '+pg.pages+' 頁 · '+num(pg.total)+' 筆符合 / '+queueData.rows.length+' 筆';
 $('queue-prev').disabled=pg.page===1;$('queue-next').disabled=pg.page===pg.pages;
}
async function loadLineage(){
 const token=++lineageToken,b=batchOf($('lineage-batch').value);lineageData=null;
 $('lineage-detail').replaceChildren(empty('正在驗證批次…'));$('lineage-find').disabled=true;status('lineage-status','載入 '+b.id);
 try{
  const d=await getBatch(b);if(token!==lineageToken)return;lineageData=d;
  const preset=requestedLineage;requestedLineage=null;
  options('lineage-economy',d.manifest.economyIds.map(id=>[id,id]),preset?.economy||$('lineage-economy').value);
  options('lineage-series',d.manifest.series.map(s=>[s.code,s.label]),preset?.series||$('lineage-series').value);
  options('lineage-year',Array.from({length:b.lastYear-b.firstYear+1},(_,i)=>[String(b.lastYear-i),String(b.lastYear-i)]),preset?.year||$('lineage-year').value);
  $('lineage-find').disabled=false;status('lineage-status','原始快照驗證通過。');renderLineage();
 }catch(e){if(token!==lineageToken)return;status('lineage-status','資料已封鎖：'+e.message,true);$('lineage-detail').replaceChildren(empty('血緣明細無法安全顯示。'))}
}
function renderLineage(){
 if(!lineageData)return;const b=batchOf($('lineage-batch').value),d=lineageData;
 const r=d.rows.find(r=>r.observation.economyId===$('lineage-economy').value&&r.observation.seriesCode===$('lineage-series').value&&String(r.observation.year)===$('lineage-year').value);
 if(!r){$('lineage-detail').replaceChildren(empty('未找到該觀測。'));return}
 const o=r.observation,c=r.citation,s=d.model.source,series=d.manifest.series.find(x=>x.code===o.seriesCode);
 const block=(title,fields)=>elGroup('stage',el('h3',title),dl(fields));
 const a=elGroup('stages',block('Observation · '+o.economyId+' / '+series.label+' / '+o.year,[['觀測 ID',code(o.id)],['正式狀態',chip(r.label,stateTone(r.state))],['擬定資料類型',modes[o.status]],['標準化數值',val(o.value)+' '+o.unit],['原始數值',val(o.rawValue)+' '+o.rawUnit],['轉換方式',o.transformation.note],['參考期間',o.periodStart+' → '+o.periodEnd+' · '+o.periodNote],['價格／範圍／方法',o.priceBasis+' · '+o.geographyScope+' · '+o.scopeKey+' · '+o.methodologyId],['品質限制',r.blockers.join('；')],['缺失原因',o.missingReason||'不適用']]),
 block('Citation · 精確引證',[['引證 ID',code(c.id)],['來源指向',code(c.sourceRef)],['觀測指向',code(c.target.id)],['定位資料',c.locator.reference],['引證說明',c.evidenceNote],['限制',c.limitation],['官方 API（可能更新）',link('查看 API ↗',c.locator.url,true)]]),
 block('Source · 資料來源',[['來源 ID',code(s.id)],['機構',s.publisher],['版本',s.version],['來源資料庫更新',s.releaseDate],['擷取時間',b.retrievedAtUtc],['使用條款',link('查看來源使用條款 ↗',s.rights.termsUrl,true)],['權利備註',s.rights.note]]),
 block('Raw snapshot · 已驗證鎖定檔案',[['原始記錄',link(series.rawPath,'./data/imports/'+b.folder+'/'+series.rawPath,true)],['原始 SHA-256',code(series.rawSha256)],['Manifest SHA-256',code(b.manifestSha256)],['元資料',link(series.metadataPath,'./data/imports/'+b.folder+'/'+series.metadataPath,true)],['正式發布版本',b.activeIds.includes(o.id)?index.activeReleaseId:'不在目前正式快照']]));
 const trail=b.releaseTrail[o.id]||[];
 if(trail.length){a.append(block('Release trail · 歷史正式交易',[['發布／撤回紀錄',box(...trail.map(t=>button((t.action==='added'?'納入':'移除')+' · '+t.id,()=>openRelease(t.id))))]]));}
 a.append(elGroup('link-list',link('前往指定觀測覆核 →',reviewUrl(b.id,o.id),false,'btn primary'),link('獨立血緣控制台 →','./lineage.html?batch='+encodeURIComponent(b.id)+'&observation='+encodeURIComponent(o.id)+'#explore',false,'btn secondary'),link('查閱 manifest ↗','./data/imports/'+b.folder+'/manifest.json',true,'btn secondary')));
 $('lineage-detail').replaceChildren(a);
}
let referencePending=null;
function loadReferencePanel(){
 const target=$('reference-publication');
 if(referencePending)return referencePending;
 target.replaceChildren(empty('正在讀取已登記參考資料…'));
 referencePending=import('./reference-view.js').then(({loadReferenceView,LABEL})=>{
  const ref=loadReferenceView();
  if(!ref.valid){target.replaceChildren(empty('參考資料格式異常，已封鎖。'));return}
  target.replaceChildren(box(kv('參考資料版本',ref.activeId?code(ref.activeId):chip('尚未發布','amber')),kv('參考資料筆數',ref.rows.length+' 筆'),kv('參考交易次數',String(ref.transactions)),el('p',LABEL),table(['經濟體','指標','數值及單位','精確統計期間','來源與授權'],ref.rows.map(r=>[tagged(r.economyName,r.economyId),tagged(r.indicatorName,r.seriesCode),r.valueLabel,r.periodStart+' — '+r.periodEnd+' · '+r.periodLabel,box(link('原始資料 ↗',r.sourceUrl,true),link(r.license,r.licenseUrl,true),el('p','World Bank: World Development Indicators: '+r.attribution),link('資料使用條款 ↗','https://www.worldbank.org/ext/en/legal/terms-conditions/datasets',true),el('p',r.sourceVersion+' · '+r.transformation))]),'目前沒有已發布的參考數據。')));
 }).catch(()=>{referencePending=null;target.replaceChildren(empty('參考資料暫未能載入。'),button('重試',loadReferencePanel));});
 return referencePending;
}
function renderPublication(){
 $('publication-state').replaceChildren(kv('目前版本',index.activeReleaseId?code(index.activeReleaseId):chip('尚無正式發布版本','amber')),kv('快照 SHA-256',code(index.snapshotSha256)),...Object.entries(index.counts).map(([k,n])=>kv(modes[k],num(n)+' 筆')),kv('正式 Source / Citation / Claim',Object.values({s:historyIndex.formal.sources,c:historyIndex.formal.citations,k:historyIndex.formal.claims}).join(' / ')),kv('比較映射',historyIndex.formal.mappings+' 組'),kv('GitHub 當前授權',chip('本頁未即時核驗','amber')),el('p','瀏覽器不保存 token 或執行發布。此處顯示已登記的正式交易及驗證證據。WDI 資料發布仍然暫停。'));
 $('release-list').replaceChildren(table(['版本／類型','日期','正式分區','差異','證明'],historyIndex.releases.slice().reverse().map(r=>[box(code(r.id),chip(r.id===index.activeReleaseId?'現行版本':r.kind==='rollback'?'回滾交易':'歷史版本',r.id===index.activeReleaseId?'green':'neutral')),r.date,Object.entries(r.counts).map(([k,n])=>modes[k]+' '+n).join(' / '),'+'+r.added+' / −'+r.removed+' · 修訂 '+r.revised,button('查閱版本',()=>loadRelease(r))]),'目前交易鏈沒有正式發布／回滾紀錄；尚未部署的候選不在此列表。'));
}
async function loadRelease(r){
 const token=++releaseToken;const target=$('release-detail');target.replaceChildren(empty('正在驗證版本明細 SHA-256…'));
 try{
  const d=await readPinnedJson(r.detail);if(token!==releaseToken)return;
  if(d.releaseId!==r.id||d.kind!==r.kind)throw Error('版本 ID 不符');
  const details=dl([['版本',code(r.id)],['前一版本',r.previousReleaseId||'GENESIS'],['回滾目標',r.kind==='rollback'?(r.targetReleaseId||'GENESIS'):'不適用'],['原因',r.reason],['計劃 SHA-256',code(r.planSha256)],['快照 SHA-256',code(r.snapshotSha256)],...(r.evidence?[['來源摘錄',code(r.evidence.key)],['來源 SHA-256',code(r.evidence.sha256)],['驗證規則',r.evidence.policy]]:[]),['證明狀態','歷史交易鏈重播通過；當前權限需另行 GitHub 核驗']]);
  const period=o=>o.quarter?o.year+'Q'+o.quarter:o.year;
  const changes=r.kind==='promote'?d.changes.map(c=>[c.economyId,c.indicatorId,period(c),modes[c.status],val(c.previousValue),val(c.value),code(c.replaces||'新增'),code(c.id)]):[...d.restored.map(o=>['恢復',o.economyId,o.indicatorId,period(o),modes[o.status],o.value,code(o.id)]),...d.removed.map(o=>['移除',o.economyId,o.indicatorId,period(o),modes[o.status],o.value,code(o.id)])];
  target.replaceChildren(el('h3','版本細節','subhead'),details,el('h3','正式資料差異','subhead'),table(r.kind==='promote'?['經濟體','指標','期間','模式','前值','後值','前 ID','後 ID']:['變更','經濟體','指標','期間','模式','數值','ID'],changes),el('h3','比較系列映射','subhead'),table(['指標','來源','系列','方法','範圍'],d.comparisonMappings.map(m=>[m.indicatorId,m.sourceId,m.seriesCode,m.methodologyId,m.scopeKey])));
 }catch(e){if(token===releaseToken)target.replaceChildren(empty('版本明細已封鎖：'+e.message))}
}
async function loadRevision(){
 const token=++revisionToken,b=batchOf($('revision-batch').value);revisionData=null;revisionPage=1;$('revision-prev').disabled=$('revision-next').disabled=true;$('revision-page').textContent='—';$('revision-summary').replaceChildren();$('revision-table').replaceChildren(empty('正在驗證差異快照…'));
 if(!b.revision){status('revision-status','初始批次沒有前一已登記基準版本。');$('revision-table').replaceChildren(empty('不適用：無前一批次。'));return}
 try{
  const d=await readPinnedJson(b.revision);if(token!==revisionToken)return;
  if(d.baseline!==b.revision.baseline)throw Error('基準批次不符');revisionData=d;
  status('revision-status','差異 SHA-256 驗證通過 · 基準：'+d.baseline);
  $('revision-summary').replaceChildren(elGroup('metrics',...Object.entries(d.counts).map(([k,n])=>metric(revisionTypes[k]||k,n,'原始快照格點'))),el('p','元資料修訂系列：'+(d.metadataChanges.join('、')||'無')),link('原始變更 JSON ↗','./'+b.revision.path,true));renderRevision();
 }catch(e){if(token===revisionToken){status('revision-status','差異已封鎖：'+e.message,true);$('revision-table').replaceChildren(empty('不能顯示未驗證的修訂差異。'))}}
}
function renderRevision(){
 if(!revisionData)return;const kind=$('revision-kind').value,rs=revisionData.changes.filter(r=>!kind||r.kind===kind),pg=pageRows(rs,revisionPage);revisionPage=pg.page;
 $('revision-table').replaceChildren(table(['系列','經濟體','年份','修訂種類','原始前值','原始後值','狀態／附註'],pg.rows.map(r=>[r.series,r.economy,r.year,revisionTypes[r.kind]||r.kind,r.previous?val(r.previous.value):'無記錄',r.next?val(r.next.value):'無記錄',box(small('前：'+(r.previous?.status||'—')+' '+(r.previous?.footnote||'')),small('後：'+(r.next?.status||'—')+' '+(r.next?.footnote||'')))]),'本篩選沒有修訂記錄；「不變」數量見上方。'));
 $('revision-page').textContent='第 '+pg.page+' / '+pg.pages+' 頁 · '+pg.total+' 筆變更';$('revision-prev').disabled=pg.page===1;$('revision-next').disabled=pg.page===pg.pages;
}
function auditFilter(){return filterEvents(historyIndex.events,{type:$('audit-type').value,trust:$('audit-trust').value,search:$('audit-search').value})}
function renderAudit(){
 if(!historyIndex)return;
 const all=auditFilter(),pg=pageRows(all,auditPage);auditPage=pg.page;
 $('audit-table').replaceChildren(table(['事件時間／日期','種類','參考編號','帳戶／機構','證據','事件說明'],pg.rows.map(e=>[e.date,eventTypes[e.type]||e.type,code(e.reference),e.actor||'—',chip(trusts[e.trust]||e.trust,e.trust==='unattested'?'amber':'neutral'),e.detail])));
 $('audit-page').textContent='第 '+pg.page+' / '+pg.pages+' 頁 · '+pg.total+' 筆';$('audit-prev').disabled=pg.page===1;$('audit-next').disabled=pg.page===pg.pages;$('audit-export').disabled=!pg.total;
 status('audit-status','顯示 '+pg.total+' / '+historyIndex.events.length+' 筆存證事件。');
}
function exportAudit(){
 if(!historyIndex)return;
 const events=auditFilter();if(!events.length)return;
 const data={schemaVersion:index.schemaVersion,exportKind:'governance-audit-not-formal-statistics',ledgerSha256:index.ledgerSha256,activeReleaseId:index.activeReleaseId,exportedAtUtc:new Date().toISOString(),filters:{type:$('audit-type').value,trust:$('audit-trust').value,search:$('audit-search').value},events};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=url;a.download='gese_governance_audit_'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);status('audit-status','已觸發 '+events.length+' 筆審計事件 JSON 下載（非正式統計匯出）。');
}
function renderExceptions(){
 const b=batchOf($('exception-batch').value),f=freshness(b.retrievedAtUtc);
 const conflicts=Object.values(b.signals).filter(a=>new Set(a.map(x=>x.status)).size>1).length;
 const decisions=Object.values(b.signals).filter(a=>a.some(x=>['needsCorrection','rejected','stale'].includes(x.status))).length;
 const items=[['missing',b.quality.missing,'來源明示 null；不允許以數值發布。只可確認來源缺失。'],['crosscheck',b.quality.total-b.quality.crosschecked,'需要重新擷取或完成同來源複查；未確認資料不能發布。'],['mapping',b.quality.mappingMissing,'比較映射由精確發布授權生成，不能自行修改。'],['conflict',conflicts,'不同已提交封包的決定不一致；需獨立人工釐清，未含其他裝置或未合併 PR。'],['decision',decisions,'已提交封包內的待修正、拒絕或過時決定，未核驗身分。']];
 $('exception-list').replaceChildren(...items.map(([k,n,desc])=>elGroup('alert-row',box(el('strong',exceptionTypes[k]+' · '+num(n)+' 筆'),el('p',desc)),button('查看佇列 →',()=>openQueue(b.id,k)))),elGroup('alert-row',box(el('strong','擷取檢查 · '+f.label),el('p','自擷取起 '+(f.age===null?'未能計算':f.age+' 日')+'；營運檢查門檻 '+REVIEW_RECHECK_DAYS+' 日。')),link('ETL 工作流 ↗',repo+'/actions/workflows/wdi-etl.yml',true)));
 $('policy-list').replaceChildren(...[
 ['本地結構完整性','已驗證','重播 '+index.localVerification.replayedTransactions+' 筆正式交易、驗證 '+index.batches.length+' 個已登記快照及 '+index.submissions.length+' 個已提交封包。'],
 ['GitHub 真實身分／目前權限','不在本頁驗證','正式發布引擎及 CI 另行使用 GitHub API 核查；遠端批准、未合併 PR、撤銷及授權權限須在 GitHub 查閱。'],
 ['正式／草稿隔離','唯讀','本頁只提供管理視圖；正式統計仍只來自正式資料分區。'],
 ['資料更新','手動控制','超過檢查門檻僅提示擷取。網站沒有自動排程、寫入／刪除或自動發布。'],
 ['資料品質','機器核驗','獨立覆核已取消；正式發布暫停，直至機器品質政策完整落實。'],
 ['歷史完整性','版本化','CI 重播交易鏈及比對前綴；仍須 repo 管理者設置分支保護，直接寫入權不受本控制台約束。']
 ].map(([heading,tag,desc])=>elGroup('alert-row',box(el('strong',heading),el('p',desc)),chip(tag,tag==='已驗證'?'green':'neutral'))),link('治理控制台操作指南 ↗',repo+'/blob/gh-pages/docs/governance-console.md',true));
}
async function openView(v){
 const turn=++viewToken,notice=$('history-status');
 current=Object.hasOwn(views,v)?v:'overview';
 const waiting=(current==='publication'||current==='audit')&&!historyIndex;
 if(current!=='publication')requestedRelease=null;
 for(const key of Object.keys(views))$(key).hidden=waiting||key!==current;
 notice.hidden=!waiting;
 for(const a of document.querySelectorAll('[data-view]')){if(a.dataset.view===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 $('page-title').textContent=views[current][0];$('page-description').textContent=views[current][1];
 if(waiting){
  status('history-status','正在讀取及核對完整治理紀錄…');
  try{
   // Share one pinned request. Only the latest navigation may reveal a view.
   historyRequest??=loadHistory();
   const data=await historyRequest;
   if(turn!==viewToken)return;
   historyIndex=data;
   notice.hidden=true;
   $(current).hidden=false;
  }catch{
   if(turn!==viewToken)return;
   status('history-status','未能讀取或核對完整治理紀錄，已停止顯示。 ',true);
   notice.append(button('重新載入此頁',()=>location.reload()));
   return;
  }
 }
 if(current==='queue'){
  if(requestedQueue){$('queue-batch').value=requestedQueue.batch;$('queue-exception').value=requestedQueue.exception;$('queue-search').value=requestedQueue.search;for(const k of ['economy','series','year','grade','state'])$('queue-'+k).value='';requestedQueue=null;loadQueue()}
  else if(!queueData)loadQueue();
 }
 if(current==='lineage'){if(requestedLineage)$('lineage-batch').value=requestedLineage.batch;loadLineage()}
 if(current==='revisions'&&!revisionData)loadRevision();
 if(current==='publication'){
  if(!$('release-list').hasChildNodes())renderPublication();
  loadReferencePanel();
  if(requestedRelease){
   const release=historyIndex.releases.find(r=>r.id===requestedRelease);
   requestedRelease=null;
   if(release)loadRelease(release);
  }
 }
 if(current==='audit')renderAudit();
 if(current==='exceptions')renderExceptions();
}
function init(){
 latest=index?.batches.at(-1);
 if(!latest||!matchesPublication(index,GOVERNANCE_SUMMARY.publication))throw Error('控制台索引與目前正式版本不符；停止顯示');
 const batchOptions=index.batches.slice().reverse().map(b=>[b.id,b.id+(b===latest?' · 最新':'')]);
 $('console-version').textContent='唯讀 · '+ACCEPTANCE_RELEASE_ID;
 $('global-notice').textContent='索引由已驗證原始批次與正式交易鏈重播生成。'+(index.activeReleaseId?'現行版本 '+index.activeReleaseId:'目前尚無正式發布版本。')+' 機器品質、未驗證封包與真正發布分開顯示；本頁不即時核實 GitHub 帳戶權限。';
 for(const id of ['queue-batch','lineage-batch','revision-batch','exception-batch'])options(id,batchOptions,latest.id);
 options('queue-state',[['','全部'],...Object.entries(labels),['local','含本機未驗證決定']]);
 options('queue-exception',[['','全部'],...Object.entries(exceptionTypes)]);
 options('revision-kind',[['','全部修訂'],...Object.entries(revisionTypes).filter(([k])=>k!=='unchanged')]);
 options('audit-type',[['','全部'],...Object.entries(eventTypes)]);options('audit-trust',[['','全部'],...Object.entries(trusts)]);
 renderOverview();renderExceptions();
 $('queue-batch').addEventListener('change',()=>{for(const k of ['economy','series','year'])$('queue-'+k).value='';loadQueue()});$('queue-reload').addEventListener('click',()=>loadQueue(true));
 for(const k of ['search','economy','series','year','grade','state','exception'])$('queue-'+k).addEventListener(k==='search'?'input':'change',()=>{queuePage=1;renderQueue()});
 $('queue-clear').addEventListener('click',()=>{for(const k of ['search','economy','series','year','grade','state','exception'])$('queue-'+k).value='';queuePage=1;renderQueue()});
 $('queue-prev').addEventListener('click',()=>{queuePage--;renderQueue()});$('queue-next').addEventListener('click',()=>{queuePage++;renderQueue()});
 $('lineage-batch').addEventListener('change',()=>loadLineage());$('lineage-find').addEventListener('click',renderLineage);
 $('revision-batch').addEventListener('change',()=>loadRevision());$('revision-kind').addEventListener('change',()=>{revisionPage=1;renderRevision()});$('revision-prev').addEventListener('click',()=>{revisionPage--;renderRevision()});$('revision-next').addEventListener('click',()=>{revisionPage++;renderRevision()});
 for(const id of ['audit-type','audit-trust','audit-search'])$(id).addEventListener(id==='audit-search'?'input':'change',()=>{auditPage=1;renderAudit()});
 $('audit-prev').addEventListener('click',()=>{auditPage--;renderAudit()});$('audit-next').addEventListener('click',()=>{auditPage++;renderAudit()});$('audit-export').addEventListener('click',exportAudit);
 $('exception-batch').addEventListener('change',renderExceptions);
 window.addEventListener('hashchange',()=>openView(location.hash.slice(1)));
 window.addEventListener('storage',e=>{if(e.key?.startsWith('gese.review.')){cache=null;queueData=null;lineageData=null;if(current==='queue')loadQueue();if(current==='lineage')loadLineage()}});
 openView(location.hash.slice(1));
}
try{init()}catch(e){$('global-notice').classList.add('error');$('global-notice').textContent='治理控制台已封鎖：'+e.message;for(const v of document.querySelectorAll('.view'))v.hidden=true}

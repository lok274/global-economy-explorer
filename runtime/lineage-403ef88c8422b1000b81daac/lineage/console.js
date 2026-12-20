import { LINEAGE_INDEX } from "../data/lineage-index.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { createLineageRepository,readPinned,matches,verifyRawRow,trace } from "./model.js";
const index=LINEAGE_INDEX,$=id=>document.getElementById(id),base=new URL('./',location.href).href,repository=createLineageRepository({base}),repo='https://github.com/lok274/global-economy-explorer';
const titles={overview:['資料血緣總覽','逐筆追查官方資料的來源、契約及歷史版本。'],explore:['逐筆證據追溯','透過版本、指標、經濟體、年份或精確 ID 查閱血緣。'],versions:['版本及修訂','區分來源重新擷取、資料差異及正式發布替換。'],impact:['下游影響範圍','找出來源、指標及版本所連接的已登記觀測。'],publication:['正式發布血緣','只呈現已重播的交易及封存證明。']};
const revNames={unchanged:'不變',added:'新增',removed:'移除',valueChanged:'數值改變',missingToValue:'缺失 → 有值',valueToMissing:'有值 → 缺失',statusOrFootnoteChanged:'原始狀態／附註改變'};
const states={draft:'待人工覆核／未發布',active:'現行正式（本地交易鏈）',historical:'歷史正式／不在現行快照'};
const econNames={HKG:'香港',SGP:'新加坡',JPN:'日本',USA:'美國',CHN:'中國',DEU:'德國',IND:'印度',BRA:'巴西',EUU:'歐盟（27 國）',IDN:'印尼',MEX:'墨西哥',SAU:'沙特阿拉伯',ZAF:'南非'};
const value=x=>x===null?'null（來源缺失）':x===undefined?'—':String(x),num=x=>Number(x).toLocaleString('en-US'),econ=x=>econNames[x]?econNames[x]+' · '+x:x;
const e=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=value(txt);if(cls)n.className=cls;return n};
const box=(cls,...nodes)=>{const n=e('div',undefined,cls);n.append(...nodes);return n};
const chip=(t,c='neutral')=>e('span',t,'chip '+c);
const code=t=>e('span',t,'mono');
const metric=(t,n,d)=>box('metric',e('span',t),e('strong',num(n)),e('small',d));
const link=(t,url,cls='',external=false)=>{const a=e('a',t,cls);a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer'}return a};
const button=(t,fn,cls='btn secondary')=>{const b=e('button',t,cls);b.type='button';b.addEventListener('click',fn);return b};
const empty=t=>box('empty',e('span',t));
function dl(fields){const d=e('dl');for(const [k,v] of fields){const dd=e('dd');if(v instanceof Node)dd.append(v);else dd.textContent=value(v);d.append(e('dt',k),dd)}return d}
function card(t,fields){return box('stage',e('h3',t),dl(fields))}
function table(headers,rows,none='未有相關記錄'){
 if(!rows.length)return empty(none);
 const t=e('table'),thead=e('thead'),tr=e('tr'),body=e('tbody');for(const h of headers){const th=e('th',h);th.scope='col';tr.append(th)}thead.append(tr);
 for(const row of rows){const r=e('tr');for(const v of row){const td=e('td');if(v instanceof Node)td.append(v);else td.textContent=value(v);r.append(td)}body.append(r)}t.append(thead,body);return box('table-wrap',t)
}
function setOpts(select,items,initial){select.replaceChildren(...items.map(([v,t])=>{const o=e('option',t);o.value=v;return o}));if(initial!==undefined)select.value=initial}
const batchOf=id=>index.batches.find(b=>b.id===id),seriesOf=(b,c)=>b?.series.find(s=>s.code===c);
const chosen=()=>{const b=batchOf($('batch').value);return {b,s:seriesOf(b,$('series').value)}};
const reviewUrl=(b,r)=>'./wdi-review.html?batch='+encodeURIComponent(b.id)+'&observation='+encodeURIComponent(r.id);
const deepUrl=(b,r)=>'./lineage.html?batch='+encodeURIComponent(b.id)+'&observation='+encodeURIComponent(r.id)+'#explore';
const pinnedLink=(label,p)=>link(label,'./'+p.path,'',true);
const flowNode=(n,t,d,cls='')=>box('lineage-node '+cls,e('h3',n),e('strong',t),e('small',d));
let loaded=null,page=0,selection=null,gen=0,verifyGen=0;
function route(){const key=location.hash.slice(1),view=Object.hasOwn(titles,key)?key:'overview';for(const x of document.querySelectorAll('.view'))x.hidden=x.id!==view;for(const a of document.querySelectorAll('[data-view]'))if(a.dataset.view===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');$('page-title').textContent=titles[view][0];$('page-description').textContent=titles[view][1]}
function overview(){
 const t=index.totals;$('version').textContent=index.policyVersion+' · '+ACCEPTANCE_RELEASE_ID;
 $('metrics').replaceChildren(metric('版本化觀測',t.observations,'同格點不同快照分開計算'),metric('逐筆 Citation',t.citations,'與觀測精確對應'),metric('現行正式觀測',t.active,'只計本地重播正式交易鏈'),metric('正式 Claim',t.claims,'現行發布證據'));
 $('sources').replaceChildren(table(['批次／來源版本','擷取時間（UTC）','觀測','來源缺失'],index.batches.map(b=>[box('',e('strong',b.id),e('small',b.source.version),pinnedLink('Manifest ↗',b.manifest)),b.retrievedAtUtc,num(b.counts.total),num(b.counts.missing)])));
 $('coverage').replaceChildren(dl([['版本化 Source',t.sources],['分區索引',t.series],['同來源複查',num(t.crosschecked)+' / '+num(t.observations)],['已登記未核驗覆核封包',t.submissions],['交易鏈正式交易',t.transactions],['現行正式 Claim',t.claims],['教學／推論關係','排除；不補造來源或主張']]));
 $('pipeline').replaceChildren(flowNode('01 Source','來源與版本',t.sources+' 份已登記来源'),flowNode('02 Raw snapshot','原始資料及元資料',t.series+' 個批次／系列分區'),flowNode('03 Transformation','數值轉換','精確保留 null 與比例'),flowNode('04 Citation / Observation','逐筆定位',num(t.citations)+' 組證據','draft'),flowNode('05 Review / Release','正式交易',t.transactions+' 項本地重播交易',t.transactions?'':'unknown'),flowNode('06 Claim','正式主張',t.claims+' 項現行主張',t.claims?'':'unknown'));
 $('revisions').replaceChildren(...index.batches.map(b=>box('stage',e('h3',b.id),b.revision?dl([['指定基線',b.revision.baseline],...Object.entries(b.revision.counts).map(([k,n])=>[revNames[k]||k,num(n)]),['系列元資料差異',b.revision.metadataChanges],['原始差異證據',pinnedLink('changes.json ↗',b.revision.file)],['SHA-256',code(b.revision.file.sha256)]]):e('p','初始已登記快照；未有 ETL 指定的前一批次。'))));
 $('impact-table').replaceChildren(table(['來源版本／指標','觀測／引證','缺失','同來源複查','現行正式','歷史正式','追溯'],index.batches.flatMap(b=>b.series.map(s=>{const life=Object.values(s.lifecycle);return [box('',e('strong',s.label),e('small',b.source.version)),num(s.counts.total)+' / '+num(s.counts.total),num(s.counts.missing),num(s.counts.crosschecked),num(life.filter(x=>x.state==='active').length),num(life.filter(x=>x.state==='historical').length),button('查看分區',()=>{location.hash='explore';$('batch').value=b.id;resetSeries();$('series').value=s.code;load()})]}))));
 $('release-meta').replaceChildren(card('交易鏈摘要',[['現行 Release',index.activeReleaseId||'尚無正式發布'],['正式 Claim',t.claims],['Ledger SHA-256',code(index.ledger.sha256)],['Ledger',link('publication-ledger.json ↗','./'+index.ledger.path,'',true)],['機器政策核驗','依已重演交易鏈顯示；無需遠端身分核驗']]));
 $('release-list').replaceChildren(table(['發布／回滾版本','日期','方案 SHA-256','覆核及授權證明'],index.releases.map(r=>[box('',code(r.id),chip(r.kind)),r.date,code(r.planSha256),box('',r.review?link('PR #'+r.review.pr+(r.review.kind==='ai'?' · AI signer '+r.review.signerId:' · Review '+r.review.reviewId),repo+'/pull/'+r.review.pr+(r.review.kind==='ai'?'':'#pullrequestreview-'+r.review.reviewId),'',true):e('small',r.authorization.kind==='machine'?'不需獨立覆核':'回滾無新增逐筆覆核'),e('small','封存授權：'+r.authorization.login),r.authorization.kind==='machine'?e('small','機器政策存證 '+(r.authorization.auditSha256??'rollback')):link(r.authorization.kind==='ai'?'AI 政策自動通過':'授權留言 #'+r.authorization.commentId,repo+'/pull/'+r.authorization.pr+(r.authorization.kind==='ai'?'':'#issuecomment-'+r.authorization.commentId),'',true))]),'目前沒有正式發布或回滾交易；任何待覆核資料都未因此取得發布資格。'));
}
function clearSelection(){selection=null;verifyGen++;$('detail').hidden=true;$('verify').disabled=false;$('verify-result').textContent='尚未獨立取得此筆的原始回應。'}
function resetData(){gen++;loaded=null;page=0;clearSelection();$('records').replaceChildren();$('page-count').textContent='';$('prev').disabled=$('next').disabled=true;$('load').disabled=false;$('load-status').textContent='尚未讀取此分區。'}
function resetSeries(){const b=batchOf($('batch').value);setOpts($('series'),b.series.map(s=>[s.code,s.label]));setOpts($('economy'),[['','全部'],...b.economies.map(id=>[id,econ(id)])]);setOpts($('year'),[['','全部'],...Array.from({length:b.lastYear-b.firstYear+1},(_,i)=>[String(b.lastYear-i),String(b.lastYear-i)])]);$('search').value='';$('filter-status').value='';resetData()}
function filters(){return {economy:$('economy').value,year:$('year').value,status:$('filter-status').value,query:$('search').value}}
function renderRecords(){
 if(!loaded)return;const rows=matches(loaded.rows,filters()),max=Math.max(1,Math.ceil(rows.length/15));page=Math.max(0,Math.min(page,max-1));
 $('records').replaceChildren(table(['研究對象','年份','原始值','標準化值','品質／狀態','證據'],rows.slice(page*15,(page+1)*15).map(r=>[econ(r.economyId),r.year,value(r.rawValue),value(r.value),box('',chip(r.grade,r.grade==='A'?'green':'amber'),e('small',states[r.lifecycle.state]||r.lifecycle.state)),button('查看血緣',()=>show(r))]),'本分區沒有符合條件的觀測。'));
 $('page-count').textContent=num(rows.length)+' / '+num(loaded.rows.length)+' 筆 · 第 '+(page+1)+' / '+max+' 頁';$('prev').disabled=page===0;$('next').disabled=page+1===max;
}
async function load(requested=null){
 const {b,s}=chosen(),token=++gen;clearSelection();loaded=null;$('records').replaceChildren();$('page-count').textContent='';$('prev').disabled=$('next').disabled=true;$('load').disabled=true;$('load-status').textContent='正在按需讀取及核驗分區 SHA-256…';
 try{const rows=await repository.load(b,s);if(token!==gen)return;loaded={b,s,rows};page=0;$('load-status').textContent='分區 SHA-256 一致；'+rows.length+' 筆版本化觀測。原始檔案可再逐筆核驗。';renderRecords();if(requested){const row=rows.find(r=>r.id===requested||r.citationId===requested);if(row)show(row);else $('load-status').textContent+=' 指定 ID 不屬於此分區。'}}
 catch(err){if(token===gen)$('load-status').textContent='拒絕顯示：'+err.message}
 finally{if(token===gen)$('load').disabled=false}
}
function show(r){
 if(!loaded)return;const {b,s}=loaded,proof=trace(b,s,r,index);selection={b,s,r,proof};verifyGen++;$('verify').disabled=false;$('verify-result').textContent='尚未獨立取得此筆的原始回應。';$('detail').hidden=false;
 $('detail-title').textContent=econ(r.economyId)+' · '+s.label+' · '+r.year;$('detail-status').textContent=states[r.lifecycle.state]+' · 擬定 '+(s.mode==='estimate'?'機構估計':'已公布歷史')+' · 原始證據快照維持 draft';
 $('record-summary').replaceChildren(box('proof-grid',card('Observation / 數值與口徑',[['Observation ID',code(r.id)],['原始值',value(r.rawValue)+' '+s.rawUnit],['標準值',value(r.value)+' '+s.unit],['轉換',r.value===null?'null 原樣保留':String(r.rawValue)+' × '+s.factor+' = '+r.value],['期間（擬定）',r.periodStart+' 至 '+r.periodEnd+' · '+r.periodBasis],['方法／範圍',s.methodologyId+' / '+s.scopeKey],['價格基礎',s.priceBasis],['聚合成員',r.membershipSetId||'不適用'],['原始 API 狀態',r.rawStatus||'未明示；不證明實績'],['原始附註',r.footnote||'無'],['品質級別',r.grade+' · '+(r.crossIndex!==null?'已完成同源複查':'第二次查詢未完成')]]),card('Citation / 精確定位',[['Citation ID',code(r.citationId)],['Source ID',code(b.source.id)],['目標 Observation',code(r.id)],['定位',r.citation.locator],['原始 JSON Pointer',code('/1/'+r.rawIndex)],['同源複查 Pointer',r.crossIndex===null?'未複查':code('/1/'+r.crossIndex)],['官方 API（會更新）',link('指定經濟體／系列／年份 ↗',r.citation.url,'',true)],['原始資料供應者',s.sourceOrganization],['限制','以鎖定原始快照重現；機器複查非人工覆核']]))); 
 $('graph').replaceChildren(...proof.nodes.map(n=>flowNode(n.type,n.label,n.trust,n.trust.includes('draft')||n.trust==='unattested'?'draft':'')));
 $('links').replaceChildren(box('proof-grid',card('Source / 官方來源',[['資料集',b.source.title],['版本',b.source.version],['擷取 UTC',b.retrievedAtUtc],['資料庫更新',b.source.releaseDate],['使用條款',link('World Bank 資料條款 ↗',b.source.rights.termsUrl,'',true)],['授權說明',b.source.rights.note]]),card('Raw / 可重現檔案',[['Manifest',pinnedLink('manifest.json ↗',b.manifest)],['原始檔案',pinnedLink('Raw JSON ↗',s.raw)],['原始 SHA-256',code(s.raw.sha256)],['元資料',pinnedLink('Indicator metadata ↗',s.metadata)],['來源元資料',pinnedLink('Source metadata ↗',b.sourceMetadata)],['同源第二次查詢',s.crosscheck?pinnedLink('Crosscheck JSON ↗',s.crosscheck):'未完成'],['原始契約草稿',pinnedLink('Draft contract ↗',s.draft)]])));
 $('relations').replaceChildren(box('trace-table',e('h3','有向關係（可讀及可匯出）'),table(['上游／起點','關係','下游／終點'],proof.edges.map(x=>[code(x.from),x.relation,code(x.to)]))));
 $('record-revision').replaceChildren(r.revision?card('版本差異（ETL 指定基線）',[['指定基線',b.revision.baseline],['修訂類型',revNames[r.revision.kind]||r.revision.kind],['上一版本 ID',r.revision.priorId?link(r.revision.priorId,'./lineage.html?batch='+encodeURIComponent(b.revision.baseline)+'&observation='+encodeURIComponent(r.revision.priorId)+'#explore'):'無上一筆'],['上一版本原始值',r.revision.priorId?value(r.revision.previousRaw):'不適用'],['現行原始值',value(r.rawValue)],['差異證據',pinnedLink('changes.json ↗',b.revision.file)],['正式替換','ETL 差異不等同發布替換']]):card('版本差異',[['基線','初始快照，無已指定前一版本']]));
 $('downstream').replaceChildren(box('proof-grid',card('下游覆核、發布與研究主張',[['覆核封包',r.lifecycle.signals.length?box('',...r.lifecycle.signals.map(x=>e('p',x.packet+' · '+x.status+' · 未核驗'))):'未有已登記封包指向此筆'],['正式交易',r.lifecycle.trail.length?box('',...r.lifecycle.trail.map(t=>e('p',t.action+' · '+t.releaseId+(t.other?' · '+t.other:'')))):'未有正式發布交易指向此筆'],['明確 Claim 依賴',r.lifecycle.claims.length?r.lifecycle.claims.map(c=>c.id).join('；'):'未有現行正式 Claim 引用此筆'],['實際權限','遠端身份及授權未由此頁核驗']]),card('繼續研究',[['覆核工作台',link('開啟此筆待覆核紀錄 ↗',reviewUrl(b,r))],['可分享定位',link('固定版本與 Observation ID',deepUrl(b,r))],['資料用途','此頁匯出血緣 JSON 並非正式統計 CSV']])));$('detail').focus();
}
async function verify(){
 if(!selection)return;const {b,s,r}=selection,token=++verifyGen;$('verify').disabled=true;$('verify-result').textContent='正在核驗 manifest、原始 JSON、元資料及第二次查詢…';
 try{const [manifest,raw,metadata,source,cross]=await Promise.all([readPinned(b.manifest,{base}),readPinned(s.raw,{base}),readPinned(s.metadata,{base}),readPinned(b.sourceMetadata,{base}),s.crosscheck?readPinned(s.crosscheck,{base}):Promise.resolve(null)]);
 if(token!==verifyGen)return;const series=manifest.series.find(x=>x.code===s.code);if(manifest.batchId!==b.id||manifest.sourceVersion!==b.source.version||series?.rawSha256!==s.raw.sha256||series?.metadataSha256!==s.metadata.sha256||manifest.sourceMetadataSha256!==b.sourceMetadata.sha256||(series.crosscheck?.sha256??null)!==(s.crosscheck?.sha256??null)||metadata?.[1]?.[0]?.id!==s.code||source?.[1]?.[0]?.id!=='2')throw Error('Manifest／元資料關聯不符');
 verifyRawRow(raw,r,s);if(cross)verifyRawRow(cross,r,s,true);
 $('verify-result').textContent='核驗通過：所選 manifest、原始記錄及元資料 SHA-256、JSON Pointer、原始數值與狀態一致。'+(cross?'同來源複查亦一致。':'未有第二次查詢。')+' 並非人工核准。';
 }catch(err){if(token===verifyGen)$('verify-result').textContent='未能核驗：'+err.message+'。不應將其視作已驗證。'}finally{if(token===verifyGen)$('verify').disabled=false}
}
function download(){if(!selection)return;const blob=new Blob([JSON.stringify(selection.proof,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=e('a');a.href=url;a.download='lineage-'+selection.r.economyId+'-'+selection.s.code+'-'+selection.r.year+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
setOpts($('batch'),index.batches.map(b=>[b.id,b.id]));$('batch').value=index.batches.at(-1).id;resetSeries();overview();route();
$('batch').addEventListener('change',resetSeries);$('series').addEventListener('change',resetData);$('load').addEventListener('click',()=>load());$('clear-cache').addEventListener('click',()=>{repository.clear();resetData();$('load-status').textContent='已清除本頁記憶體快取；未修改資料。'});
for(const id of ['economy','year','filter-status','search'])$(id).addEventListener(id==='search'?'input':'change',()=>{page=0;clearSelection();renderRecords()});
$('prev').addEventListener('click',()=>{page--;renderRecords()});$('next').addEventListener('click',()=>{page++;renderRecords()});$('verify').addEventListener('click',verify);$('export').addEventListener('click',download);window.addEventListener('hashchange',route);
const params=new URLSearchParams(location.search),requested=params.get('observation')||params.get('citation');
if(requested&&requested.length<220){const b=batchOf(params.get('batch'));const s=b?.series.find(s=>['OBS.','CIT.'].some(prefix=>requested.startsWith(prefix+b.source.version+'.'+s.code+'.')));if(b&&s){$('batch').value=b.id;resetSeries();$('series').value=s.code;$('search').value=requested;location.hash='explore';route();load(requested)}else{$('load-status').textContent='指定版本或觀測 ID 不在索引內；請重新選擇。';location.hash='explore';route()}}

import { METADATA_INDEX, KINDS, STATES, createCatalogRepository, findRecords, catalogExport } from "./model.js";
const i=METADATA_INDEX,c=i.counts,$=id=>document.getElementById(id),repo=createCatalogRepository(),size=15;
const views={overview:['元資料與資料目錄','由現有契約及資料來源生成的可搜尋研究目錄。'],search:['全目錄搜尋','跨資料集、指標、研究角度、詞彙及契約查找。'],datasets:['資料集與來源','已登記 WDI、正式分區、教學分區及候選來源。'],dictionary:['指標資料字典','標準定義、單位、實際來源版本、轉換及比較映射。'],angles:['100 個研究角度','明確指標映射及獨立覆蓋狀態；映射不代表完成。'],reference:['詞彙與資料契約','教學術語、平台術語與現行 Schema 欄位。']};
const fmt=v=>v==null?'—':typeof v==='number'?v.toLocaleString('en-US'):String(v);
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=fmt(value);if(cls)n.className=cls;return n}
function div(cls,...nodes){const n=el('div',undefined,cls);n.append(...nodes);return n}
function link(text,href){const n=el('a',text);n.href=href;return n}
function external(text,url){try{const u=new URL(url);if(u.protocol!=='https:')return el('span',url);const a=link(text,u.href);a.target='_blank';a.rel='noopener noreferrer';return a}catch{return el('span',url)}}
function local(text,path){return typeof path==='string'&&/^(?:data|schemas)\/[A-Za-z0-9_./-]+$/.test(path)&&!path.split('/').some(x=>x==='..'||x==='.')?link(text,'./'+path):el('span',path)}
function pill(r){return el('span',STATES[r.status]||r.status,'chip '+(['registered','staging','partial-reference','unmapped'].includes(r.status)?'amber':r.status==='formal-linked'||r.status==='reviewed'?'green':'neutral'))}
function metric(name,value,note){return div('metric',el('span',name),el('strong',value),el('small',note))}
function kv(name,value){return div('kv-row',el('span',name),el('strong',value))}
function dl(entries){const n=el('dl');for(const [name,v] of entries){const dd=el('dd');if(v instanceof Node)dd.append(v);else dd.textContent=fmt(v);n.append(el('dt',name),dd)}return n}
function links(ids,view){const n=div('');for(const id of ids||[])n.append(link(id,'#'+view+'?id='+encodeURIComponent(id)));if(!n.childNodes.length)n.append(el('span','沒有明確關聯'));return n}
const list=a=>Array.isArray(a)?a.join('、')||'無':a;
function pin(p){if(!p)return el('span','未登記');return div('',local(p.path,p.path),el('div',p.sha256,'mono'),el('small',fmt(p.bytes)+' bytes'))}
function block(root,title,items){root.append(el('h3',title),dl(items))}
$('version').textContent=i.policyVersion;
$('metrics').replaceChildren(metric('指標定義',c.indicators,c.registeredIndicators+' 項已有登記系列'),metric('研究角度',c.angles,c.mappedAngles+' 項有明確指標映射'),metric('來源目錄',c.sources,c.batches+' 個已登記 WDI 批次'),metric('資料契約',c.schemas,c.terms+' 個詞彙定義'));
$('readiness').append(kv('已登記統計系列',c.series),kv('版本化觀測（含重複版本）',c.versionedObservations),kv('來源缺失（版本化）',c.missing),kv('正式觀測',c.formal),kv('已核准比較映射',c.approvedMappings),kv('正式研究主張',c.claims));
$('gaps').append(kv('有指標映射',c.mappedAngles),kv('沒有結構化指標映射',c.angles-c.mappedAngles),kv('有已登記系列關聯',c.stagedAngles),kv('有映射但未接入系列',c.mappedAngles-c.stagedAngles),kv('有正式觀測關聯',c.formalLinkedAngles),kv('完整覆核格數',c.coverage.reviewed));
for(const [key,label] of Object.entries(i.coverageStatus))$('coverage').append(kv(label,c.coverage[key]));
$('coverage').append(kv('矩陣格數',c.coverage.total));
for(const p of i.inputs)$('inputs').append(div('stage',pin(p)));
let request=0,view='overview',records=[],filtered=[],page=0;
function select(id,items,labels,all){const n=$(id);n.replaceChildren(new Option(all,''),...items.map(v=>new Option(labels[v]||v,v)))}
function summary(r){return r.kind==='indicator'?r.definition:r.kind==='angle'?r.question:r.kind==='source'?r.org+' · '+r.scope:r.kind==='dataset'?(r.sourceVersion||r.partition?.path||'現行發布 ledger'):r.kind==='term'?r.definition:(r.required.length+' 個必要欄位 · '+r.pointer)}
function render(){
 filtered=findRecords(records,{query:$('query').value,kind:$('kind').value,status:$('status').value,group:$('group').value});page=Math.max(0,Math.min(page,Math.ceil(filtered.length/size)-1));
 $('records').replaceChildren(...filtered.slice(page*size,(page+1)*size).map(r=>{
  const btn=el('button','查看元資料','btn secondary');btn.type='button';btn.addEventListener('click',()=>detail(r,true));
  return div('catalog-result',div('',div('meta',el('span',KINDS[r.kind],'chip neutral'),pill(r),el('span',r.id,'mono')),el('h3',r.name),el('p',summary(r))),btn)
 }));
 if(!filtered.length)$('records').append(el('div','沒有符合條件的記錄。未找到目錄項目不代表資料不存在。','empty'));
 $('feedback').textContent='找到 '+fmt(filtered.length)+' 筆元資料記錄（不是觀測筆數）';
 $('page-count').textContent=filtered.length?'第 '+(page+1)+' / '+Math.ceil(filtered.length/size)+' 頁':'0 筆';
 $('prev').disabled=page===0;$('next').disabled=(page+1)*size>=filtered.length;$('export').disabled=!filtered.length;
}
function detail(r,focus=false){
 $('detail').hidden=false;$('detail-title').textContent=r.name;$('detail-id').textContent=r.id+' · '+KINDS[r.kind];
 const body=$('detail-body');body.className='catalog-detail';body.replaceChildren(pill(r));
 if(r.kind==='indicator'){
  block(body,'標準定義與可比較口徑',[['定義',r.definition],['標準單位',r.unit],['價格基礎',r.priceBasis],['頻率',r.frequency],['系列代碼（目錄）',r.seriesCode],['目錄建議來源',links([r.directorySourceId],'datasets')],['已登記實際來源',links(r.providerCatalogIds,'datasets')],['已關聯研究角度',links(r.angleIds,'angles')],['正式觀測',r.formalCount],['已核准比較映射數',r.approvedMappings.length]]);
  if(!r.versions.length)body.append(el('p','尚未登記此指標的 WDI 版本。目錄來源及系列代碼不代表已接入。'));
  for(const v of r.versions){const box=div('stage',el('h3',v.batchId+' · '+v.code),dl([['來源 ID',v.sourceId],['版本',v.sourceVersion],['來源期間',v.firstYear+'–'+v.lastYear],['研究對象',list(v.economies)],['來源單位',v.rawUnit],['標準單位',v.unit],['乘數',String(v.factor)],['擬定資料類型',v.mode],['方法',v.methodologyId],['口徑',v.scopeKey],['價格基礎',v.priceBasis],['人口範圍',v.populationScope],['產業範圍',v.sectorScope],['原始資料機構',v.sourceOrganization],['版本化記錄／缺失',v.counts.total+' / '+v.counts.missing],['來源指標頁',external('官方系列說明',v.url)],['來源元資料',pin(v.metadata)],['原始資料定位',pin(v.raw)]]));body.append(box)}
  body.append(el('p','同一指標不同來源、年份、單位和統計口徑不可直接視為可比較；請按資料血緣逐筆核對期間、成員範圍及缺失值。null 不等於零。'));
  if(r.approvedMappings.length)body.append(el('pre',JSON.stringify(r.approvedMappings,null,2)));
 }else if(r.kind==='angle'){
  block(body,'研究定義與映射',[['核心問題',r.question],['候選資料',r.candidates],['分類',r.groupName],['主模組',r.moduleId],['相關模組',list(r.relatedModuleIds)],['明確指標映射',links(r.indicatorIds,'dictionary')],['候選／建議來源',links(r.candidateSourceIds,'datasets')],['部分查核來源目錄代碼',links(r.partialSourceIds,'datasets')],['已登記系列',list(r.registeredSeries)],['正式關聯觀測（不代表支持主張）',r.formalObservationCount],['現有查核摘要',r.auditSummary],['改善方向',r.nextStep]]);
  block(body,'各研究對象獨立覆蓋分布',Object.entries(i.coverageStatus).map(([k,label])=>[label,r.counts[k]]));body.append(el('p','沒有結構化指標映射不等於不適用；候選來源與部分查核來源目錄代碼不是逐筆 Citation ID。'));
 }else if(r.kind==='source'){
  block(body,'來源目錄',[['機構',r.org],['範圍',r.scope],['目錄更新週期',r.cycle],['登記來源連結',external('開啟來源網站',r.url)],['已登記批次',links(r.registeredBatchIds,'datasets')],['目錄建議指標',links(r.directoryIndicatorIds,'dictionary')],['實際接入指標',links(r.actualIndicatorIds,'dictionary')],['候選關聯角度',links(r.candidateAngleIds,'angles')],['部分查核關聯角度',links(r.partialAngleIds,'angles')]]);body.append(el('p','來源目錄項目並非具版本 Source 實體；沒有登記批次不代表來源不可信或不存在。'));
 }else if(r.kind==='dataset'){
  if(r.status==='registered')block(body,'已登記版本',[['來源 ID',r.source.id],['來源目錄',links([r.sourceDirectoryId],'datasets')],['版本',r.sourceVersion],['擷取時間',r.retrievedAtUtc],['期間',r.firstYear+'–'+r.lastYear],['範圍',r.source.scope],['研究對象',list(r.economies)],['系列',links(r.indicatorIds,'dictionary')],['記錄／缺失',r.counts.total+' / '+r.counts.missing],['正式觀測',r.formalCount],['歷史正式觀測',r.historicalCount],['資料使用條款',external('來源條款',r.source.rights.termsUrl)],['權利說明',r.source.rights.note],['批次 manifest',pin(r.manifest)],['來源元資料',pin(r.sourceMetadata)]]);
  else if(r.status==='teaching')block(body,'教學分區（不作正式證據）',[['分區摘要',pin(r.partition)],['資料集合',list(r.collections.map(x=>x.key+' ('+x.entries+')'))]]);
  else block(body,'正式發布資料集',[['現行發布',r.releaseId||'尚未有正式發布'],['正式觀測',r.formalCount],['主張',r.claims],['交易',r.transactions],['ledger',pin(r.ledger)]]);
 }else if(r.kind==='term')block(body,'術語定義',[['英文',r.en],['定義',r.definition],['相關指標',r.relatedIndicator?links([r.relatedIndicator],'dictionary'):'無'],['教學資料原有來源參考',r.sourceReference]]);
 else if(r.kind==='schema'){
  block(body,'契約定位',[['原始 JSON Schema',pin(r.schema)],['JSON Pointer',r.pointer],['必要欄位',r.required.length],['允許額外欄位',String(r.additionalProperties)]]);
  for(const [field,spec] of Object.entries(r.properties))body.append(div('stage',el('strong',field+(r.required.includes(field)?' · 必填':'')),el('pre',JSON.stringify(spec,null,2))));
 }
 body.append(div('link-list',link('資料血緣追溯 ↗','./lineage.html'),link('覆核工作台 ↗','./wdi-review.html?review=1'),link('正式發布治理 ↗','./governance.html')));
 if(focus){$('detail').focus();$('detail').scrollIntoView({block:'start'});}
}
async function route(){
 const token=++request,[raw,params='']=location.hash.slice(1).split('?'),args=new URLSearchParams(params);view=Object.hasOwn(views,raw)?raw:'overview';
 for(const a of document.querySelectorAll('[data-view]')){const active=a.dataset.view===view;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 $('title').textContent=views[view][0];$('description').textContent=views[view][1];$('overview').hidden=view!=='overview';$('browser').hidden=view==='overview';$('detail').hidden=true;if(view==='overview')return;
 $('results-title').textContent=views[view][0];$('hint').textContent='選擇記錄查看確切定義、來源及關聯；匯出僅包含元資料。';$('feedback').textContent='正在載入所選目錄分區…';$('records').replaceChildren();$('export').disabled=true;$('prev').disabled=true;$('next').disabled=true;records=[];filtered=[];
 try{const data=await repo.section(view);if(token!==request)return;records=data;select('kind',[...new Set(data.map(r=>r.kind))],KINDS,'所有類別');select('status',[...new Set(data.map(r=>r.status))],STATES,'所有狀態');const groups=Object.fromEntries(data.filter(r=>r.group).map(r=>[r.group,r.groupName]));select('group',Object.keys(groups),groups,'所有分類');$('group-label').hidden=!Object.keys(groups).length;$('query').value=args.get('q')||args.get('id')||'';page=0;render();const exact=data.find(r=>r.id===args.get('id'));if(exact)detail(exact)}catch{if(token!==request)return;$('feedback').textContent='目錄載入失敗；請重新載入網站。沒有回退至示範或其他版本。';}
}
$('quick-search').addEventListener('submit',e=>{e.preventDefault();location.hash='search?q='+encodeURIComponent($('quick-query').value)});
for(const id of ['query','kind','status','group'])$(id).addEventListener(id==='query'?'input':'change',()=>{$('detail').hidden=true;page=0;render()});
$('prev').addEventListener('click',()=>{page--;render()});$('next').addEventListener('click',()=>{page++;render()});$('close').addEventListener('click',()=>{$('detail').hidden=true;$('query').focus()});
$('export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(catalogExport(filtered),null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=url;a.download='global-economy-metadata.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
window.addEventListener('hashchange',route);route();

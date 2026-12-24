// Offline physical land map; explicit bounded WDI query only on request.
import { ECONOMIES,ECONOMY_GROUPS,INDICATORS,fetchQuery,statusLabel,querySpec } from "./simple-query.js";
import {uisSource} from './rd-supplement.js';
import { LAND,LOCATIONS } from "./economy-map-data.js";
import { REGIONS,project,mapChoices,mapSpec,fetchMap,mapState,sampleScale,snapshotBars } from "./economy-map-model.js";
import {comparisonBar} from './chart-presentation.js';
import {mapMarkerGroups} from './map-marker-groups.js';
const NS='http://www.w3.org/2000/svg',LABELS={unqueried:'未查詢',unreturned:'未回傳',missing:'來源缺值',forecast:'F 預測',failed:'查詢失敗',value:'有值（非 F）'};
const REGION_COLORS=['#137264','#9b5420','#385d9d','#934a72','#51752d','#9b4640','#76539d'];
function mountEconomyMap(host,{query=fetchQuery,now=()=>new Date(),onSelect,onActivate,isPinned=()=>false,initialEconomy}={}){
 const explorer=typeof onSelect==='function';
 const doc=host.ownerDocument,get=id=>doc.getElementById(id),el=(t,v='',cls='')=>{const e=doc.createElement(t);e.textContent=v;if(cls)e.className=cls;return e};
 const svg=(t,attrs)=>{const e=doc.createElementNS(NS,t);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e};
 const opt=(value,label)=>{const e=el('option',label);e.value=value;return e};
 const field=(id,label,items)=>{const l=el('label',label),s=el('select');s.id=id;l.setAttribute('for',id);for(const [v,t] of items)s.append(opt(v,t));l.append(s);return {l,s}};
 const button=(id,label)=>{const b=el('button',label,'outline');b.id=id;b.type='button';return b};
 const groups=ECONOMY_GROUPS.map(([r])=>r),region=field('map-region','地區',[['','所有地區'],...groups.map(r=>[r,r])]),search=el('input'),searchLabel=el('label','搜尋經濟體（中英文／代碼／城市）'),list=field('map-economy','可選經濟體',[]);
 search.id='map-search';search.type='search';search.maxLength=80;searchLabel.setAttribute('for',search.id);searchLabel.append(search);
 const zoom=button('map-focus-region','放大目前地區'),world=button('map-world-view','世界全圖'),apply=button('map-apply','套用至主要查詢'),add=button('map-add','加入地圖數據'),clear=button('map-clear','清除地圖數據');
 const info=el('p','','map-selection'),picked=el('p','','map-selection'),status=el('p','','trend-note'),graphHost=el('div','','query-chart-scroll map-scroll'),legend=el('p','','trend-note'),resultsHost=el('div');
 const ind=field('map-indicator','地圖指標',explorer?[]:Object.entries(INDICATORS).map(([code,[name]])=>[code,name])),year=el('input'),yearLabel=el('label','共同年份');year.id='map-year';year.type='number';year.min='1960';year.max=String(now().getUTCFullYear());year.step='1';year.value=String(now().getUTCFullYear()-1);yearLabel.setAttribute('for',year.id);yearLabel.append(year);
 const run=button('map-run','查詢地圖數據'),retry=button('map-retry','重試失敗項目');status.setAttribute('role','status');info.setAttribute('aria-live','polite');
 const filters=el('div','','trend-selects'),actions=el('div','','map-actions'),fields=el('div','','trend-selects'),dataActions=el('div','','map-actions');
 filters.append(...(explorer?[searchLabel,region.l,list.l]:[region.l,searchLabel,list.l]));actions.append(zoom,world,apply,add);fields.append(ind.l,yearLabel);dataActions.append(run,retry,clear);
 const source=el('p','地圖底圖：'),ne=el('a','Natural Earth（公開領域）'),wb=el('a','World Bank 經濟體位置資料');
 const memberPanel=el('div','','explorer-map-members'),memberTitle=el('h3'),memberList=el('ul');
 memberPanel.hidden=true;memberPanel.append(memberTitle,memberList);
 const land=button('map-land-area','土地面積'),landPanel=el('div');
 land.setAttribute('aria-pressed','false');landPanel.hidden=true;
 let drawLandArea;
 ne.href='https://www.naturalearthdata.com/downloads/110m-physical-vectors/';wb.href='https://datahelpdesk.worldbank.org/knowledgebase/articles/898590-country-api-queries';for(const a of [ne,wb]){a.target='_blank';a.rel='noopener noreferrer'}source.append(ne,el('span','；位置：'),wb,el('span','。陸地輪廓及代表位置僅作地理導覽，不表示行政邊界、政治立場或統計覆蓋面積。'));
 if(explorer){
  const mapTools=el('div','','map-actions'),regionKey=el('ul','','explorer-map-key'),attribution=el('details','','explorer-map-source');
  mapTools.append(zoom,world,land);regionKey.setAttribute('aria-label','地圖地區');
  groups.slice(0,-1).forEach((label,i)=>{
   const item=el('li'),dot=el('span');dot.style.backgroundColor=REGION_COLORS[i];dot.setAttribute('aria-hidden','true');
   item.append(dot,el('span',label));regionKey.append(item);
  });
  attribution.append(el('summary','地圖與位置來源'),source);
  host.replaceChildren(filters,graphHost,regionKey,mapTools,landPanel,memberPanel,info,attribution);
 }else{
  host.replaceChildren(el('p','169 個 WDI 經濟體有代表位置；歐盟聚合只列於清單。點選或搜尋後可套用至主要查詢，不會自動讀取數據。'),filters,actions,info,graphHost,legend,source,el('h3','地圖數據（最多五個經濟體）'),picked,fields,dataActions,status,resultsHost);
 }
 let active=explorer?'':get('query-economy')?.value||'HKG';if(!explorer&&!Object.hasOwn(ECONOMIES,active))active='HKG';
 let selected=Object.hasOwn(LOCATIONS,active)?[active]:[],results=[],failed=[],errors={},busy=false,zoomed=false,scope=null;
 region.s.value='';ind.s.value=get('query-indicator')?.value||'NY.GDP.MKTP.CD';if(!Object.hasOwn(INDICATORS,ind.s.value))ind.s.value='NY.GDP.MKTP.CD';
 let ids=[],dots=[],last,clusterFocus=null,visibleMarkers=[];
 const g=svg('svg',{role:'group','aria-label':'經濟體代表位置；亦可使用上方選擇清單','class':'map-vector'}),layer=svg('g',{});
 g.append(svg('rect',{x:0,y:0,width:720,height:360,fill:'#eef6fb'}),svg('path',{d:LAND,fill:'#dfe8e8',stroke:'#aac0c6','stroke-width':.6,'fill-rule':'evenodd'}),layer);
 graphHost.append(g);
 const options=new Map(Object.keys(ECONOMIES).map(c=>[c,opt(c,ECONOMIES[c]+' · '+c)]));
 const markers=new Map(Object.keys(LOCATIONS).map(code=>{
  const point=project(...LOCATIONS[code]),dot=svg('circle',{cx:point[0],cy:point[1],'data-map-code':code,role:'button','vector-effect':'non-scaling-stroke'}),title=svg('title',{});
  dot.append(title);
  dot.addEventListener('click',()=>choose(code,{fromMap:true}));
  dot.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(code,{focus:true,fromMap:true})}
   else if(!explorer&&['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
    e.preventDefault();const step=['ArrowRight','ArrowDown'].includes(e.key)?1:-1,next=dots[(dots.indexOf(code)+step+dots.length)%dots.length];
    choose(next,{focus:true});
   }
  });
  return [code,{dot,title,point}];
 }));
 const set=(e,k,v)=>{v=String(v);if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
 function focusMarker(node){
  for(const marker of visibleMarkers)set(marker,'tabindex',marker===node?'0':'-1');
  node?.focus();
 }
 if(explorer)layer.addEventListener('keydown',event=>{
  const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
  const index=visibleMarkers.indexOf(event.target);
  if(!step||index<0)return;
  event.preventDefault();focusMarker(visibleMarkers[(index+step+visibleMarkers.length)%visibleMarkers.length]);
 });
 function openCluster(members){
  clusterFocus=members;zoomed=true;memberTitle.textContent='此群組的經濟體（'+members.length+'）';
  memberList.replaceChildren(...members.map(code=>{
   const item=el('li'),entry=button('map-member-'+code,ECONOMIES[code]);
   entry.addEventListener('click',()=>choose(code,{fromMap:true}));item.append(entry);return item;
  }));
  memberPanel.hidden=false;draw();memberList.querySelector('button').focus();
 }
 function resetCluster(){clusterFocus=null;memberPanel.hidden=true;memberList.replaceChildren()}
 function drawGroups(points,units,[left,top,width,height]){
  const focused=doc.activeElement,hadFocus=layer.contains(focused);
  const focusedCode=focused?.getAttribute('data-map-code')||focused?.getAttribute('data-map-anchor');
  const inset=13/units,clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const positions=new Map(points.map(code=>{
   const [x,y]=markers.get(code).point;
   return [code,{point:[clamp(x,left+inset,left+width-inset),clamp(y,top+inset,top+height-inset)]}];
  }));
  const groups=mapMarkerGroups(points,positions,units,28);
  const nodes=groups.map(({anchor,members})=>{
   const [x,y]=positions.get(anchor).point;
   if(members.length===1){const {dot}=markers.get(anchor);set(dot,'cx',x);set(dot,'cy',y);return dot}
   const node=svg('g',{role:'button','data-map-cluster':members.length,'data-map-anchor':anchor,
    'aria-label':members.length+' 個經濟體，放大並查看清單'});
   const mixed=new Set(members.map(code=>REGIONS[code])).size>1;
   const marked=members.some(code=>code===active||isPinned(code));
   node.append(svg('circle',{cx:x,cy:y,r:12/units,fill:mixed?'#244659':REGION_COLORS[groupsIndex(anchor)],
    stroke:marked?'#f6bf56':'#fff','stroke-width':marked?2.5:1,'vector-effect':'non-scaling-stroke'}));
   const count=svg('text',{x,y,'text-anchor':'middle','dominant-baseline':'central','aria-hidden':'true'});
   count.style.fontSize=11/units+'px';count.textContent=String(members.length);node.append(count);
   const open=()=>openCluster(members);
   node.addEventListener('click',open);
   node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open()}});
   return node;
  });
  const next=groups.findIndex(group=>group.members.includes(focusedCode||active));
  layer.replaceChildren(...nodes);visibleMarkers=nodes;
  if(hadFocus)focusMarker(nodes[Math.max(0,next)]||list.s);
  else for(const [index,node] of nodes.entries())set(node,'tabindex',index===Math.max(0,next)?'0':'-1');
 }
 const groupsIndex=code=>groups.indexOf(REGIONS[code]);
 function reset(){results=[];failed=[];errors={};scope=null;resultsHost.replaceChildren();status.textContent='選擇指標及同一年份，按查詢才讀取。'}
 const markerState=(code,result)=>failed.includes(code)?'failed':mapState(result);
 function markerColor(state,v,scale){
  if(state==='value'){const t=scale.ratio(v);return 'rgb('+Math.round(178-148*t)+','+Math.round(219-118*t)+','+Math.round(219-108*t)+')'}
  return ({unqueried:'#fff',unreturned:'#b7c4d0',missing:'#d2dae2',forecast:'#fff2c6',failed:'#ffdbd7'})[state]
 }
 function choose(code,{focus=false,fromMap=false}={}){
  if(!ids.includes(code))return;
  const changed=active!==code;active=code;list.s.value=code;
  if(explorer&&clusterFocus&&!clusterFocus.includes(code)){resetCluster();zoomed=false}
  draw();
  const marker=markers.get(code)?.dot;
  if(focus&&(!explorer||marker?.isConnected))marker?.focus?.();
  if(explorer&&changed)onSelect(code);
  if(explorer&&fromMap)onActivate?.();
 }
 function draw(){
  const scale=sampleScale(results),points=clusterFocus||dots;let area=[0,0,720,360];
  if(zoomed&&points.length){
   const pts=points.map(c=>markers.get(c).point),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
   const w=Math.max(right-left+36,105),h=Math.max(bottom-top+30,72);area=[Math.max(0,Math.min(720-w,(left+right-w)/2)),Math.max(0,Math.min(360-h,(top+bottom-h)/2)),Math.min(w,720),Math.min(h,360)]
  }
  set(g,'viewBox',area.join(' '));
  const factor=Math.min(area[2]/720,area[3]/360),rect=explorer?g.getBoundingClientRect():null;
  const units=rect?Math.min((rect.width||320)/area[2],(rect.height||160)/area[3]):1;
  const r=explorer?6/units:Math.max(1.25,4.8*factor),focusCode=points.includes(active)?active:points[0];
  for(const code of points){
   const {dot,title}=markers.get(code),result=results.find(v=>v.economy===code),state=markerState(code,result),v=result?.rows[0].value;
   const isActive=code===active,isSelected=selected.includes(code),stroke=state==='failed'?'#a12e29':state==='forecast'?'#9e6100':'#155868';
   const pinned=explorer&&isPinned(code),color=explorer?REGION_COLORS[groups.indexOf(REGIONS[code])]:markerColor(state,v,scale);
   const label=ECONOMIES[code]+' · '+(explorer?REGIONS[code]+(pinned?' · 已加入比較':''):LABELS[state]+(state==='value'||state==='forecast'?' '+String(v):''));
   for(const [k,x] of Object.entries({r:isActive?r*1.6:r,fill:color,stroke:explorer?isActive||pinned?'#172d40':'#fff':stroke,'stroke-width':isActive?2.4*factor:isSelected||pinned?2*factor:1.2*factor,'data-map-state':state,'aria-label':label,'aria-pressed':isActive,tabindex:code===focusCode?'0':'-1'}))set(dot,k,x);
   const text=explorer?label:ECONOMIES[code]+' · '+LABELS[state]+(v!==undefined&&v!==null?' '+v:'');if(title.textContent!==text)title.textContent=text;
  }
  if(explorer)drawGroups(points,units,area);
  drawLandArea?.(points.map(code=>[code,markers.get(code).point]),units,active);
  const result=results.find(v=>v.economy===active),p=result?.rows[0],state=markerState(active,result);
  info.textContent=!ids.length?'沒有符合搜尋的經濟體。':active?ECONOMIES[active]+'（'+active+'） · '+(REGIONS[active]||'')+(LOCATIONS[active]?(LOCATIONS[active][2]?' · '+LOCATIONS[active][2]:' · 世界銀行代表位置'):' · 區域聚合，無獨立點位')+(scope?' · '+LABELS[state]+(p&&p.value!==null?' '+p.value+' '+INDICATORS[scope.indicator][1]:''):''):'選擇一個經濟體。歐盟聚合只列於清單。';
  picked.textContent='已選 '+selected.length+' / 5：'+(selected.map(c=>ECONOMIES[c]).join('、')||'未選擇');
  apply.disabled=!active;add.disabled=busy||!Object.hasOwn(LOCATIONS,active)||(!selected.includes(active)&&selected.length>=5);add.textContent=selected.includes(active)?'移除地圖數據':'加入地圖數據';
  run.disabled=clear.disabled=busy||!selected.length;retry.hidden=!failed.length;retry.disabled=busy||retry.hidden;zoom.disabled=!dots.length;world.disabled=!zoomed;
  legend.textContent='白色：未查詢；藍綠：非 F 有值（只按本次樣本最小至最大著色）；黃：F 預測；灰：缺值／未回傳；紅：失敗。'+(scope?' '+scope.year+' · '+INDICATORS[scope.indicator][0]+'（'+INDICATORS[scope.indicator][1]+'）'+(scale.lo!==null?'；本次樣本範圍 '+scale.lo+' 至 '+scale.hi:''):'');
 }
 function populate(){
  if(explorer)resetCluster();
  const next=mapChoices(region.s.value,search.value||''),key=next.join();
  if(key!==last){
   last=key;ids=next;const points=ids.filter(c=>markers.has(c));
   if(!explorer&&points.join()!==dots.join())layer.replaceChildren(...points.map(c=>markers.get(c).dot));
   dots=points;list.s.replaceChildren(...(explorer?[opt('',ids.length?'選擇經濟體':'沒有結果')]:[]),...ids.map(c=>options.get(c)));
   if(!explorer&&!ids.includes(active))active=ids[0]||'';list.s.value=ids.includes(active)?active:'';
  }else if(!explorer&&!zoomed)return;
  zoomed=explorer&&Boolean(region.s.value||search.value.trim())&&dots.length>0;draw();
 }
 function renderResults(){
  if(!scope)return;const t=el('table','','query-table map-snapshot'),head=el('thead'),hr=el('tr'),body=el('tbody'),m=snapshotBars(selected,results,failed);
  for(const label of ['經濟體','零基準比較','年份','原始值','單位','來源狀態','備註','來源更新／擷取（UTC）','來源']){const th=el('th',label);th.setAttribute('scope','col');hr.append(th)}head.append(hr);
  for(const r of m.rows){const code=r.code,result=results.find(r=>r.economy===code),p=result?.rows[0],row=el('tr'),th=el('th',ECONOMIES[code]);th.setAttribute('scope','row');row.append(th);
   row.setAttribute('data-snapshot-code',code);row.setAttribute('data-snapshot-state',r.state);
   const cell=el('td');
   if(r.end===null)cell.textContent=LABELS[r.state];
   else cell.append(comparisonBar(svg,m.zero,r.end,{width:210,isZero:r.value===0,mark:r.value===0?'data-snapshot-zero':'data-snapshot-bar'}));
   row.append(cell);
   const link=el('a',p?.supplement?'UNESCO UIS ↗':'原始來源 ↗');link.href=p?.supplement?uisSource(p.supplement.sourceVersion):querySpec({economy:code,indicator:scope.indicator,from:scope.year,to:scope.year},now()).url;link.target='_blank';link.rel='noopener noreferrer';
   const edition=p?.supplement?p.supplement.release+' 版':result?(result.updated||'未提供')+'／'+result.fetchedAt:'—';
   for(const v of [scope.year,p&&p.value!==null?String(p.value):'—',INDICATORS[scope.indicator][1],p?statusLabel(p):errors[code]||'查詢失敗',p?.footnote||'—',edition])row.append(el('td',v));const td=el('td');td.append(link);row.append(td);body.append(row)
  }
  t.setAttribute('aria-label','地圖同年原始數據');t.append(head,body);const scroll=el('div','','scroll trend-insight-scroll');scroll.setAttribute('tabindex','0');scroll.append(t);resultsHost.replaceChildren(el('h4','同年度經濟體快照比較'),el('p','按選取順序；'+m.count+' / '+selected.length+' 個非 F 有值。'+(m.count?'零基準 '+m.min+' 至 '+m.max:'無可繪製值')+'；非 F 不保證為確認實績。','trend-note'),scroll)
 }
 region.s.addEventListener('change',populate);search.addEventListener('input',populate);list.s.addEventListener('change',()=>choose(list.s.value));zoom.addEventListener('click',()=>{resetCluster();zoomed=true;draw()});world.addEventListener('click',()=>{resetCluster();zoomed=false;draw()});
 land.addEventListener('click',async()=>{
  if(drawLandArea){
   landPanel.hidden=!landPanel.hidden;
  }else{
   land.disabled=true;landPanel.hidden=false;
   const loading=el('p','正在載入土地面積…');loading.setAttribute('role','status');
   landPanel.replaceChildren(loading);
   try{
    const {mountLandArea}=await import('./land-area-layer.js');
    drawLandArea=await mountLandArea(landPanel,layer,draw);
   }catch{loading.textContent='土地面積暫時未能載入，可再按「土地面積」重試。'}
   finally{land.disabled=false}
  }
  land.setAttribute('aria-pressed',String(Boolean(drawLandArea)&&!landPanel.hidden));draw();
 });
 if(explorer)search.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||!ids.length)return;
  event.preventDefault();if(ids.length===1)choose(ids[0]);else list.s.focus();
 });
 apply.addEventListener('click',()=>{const control=get('query-economy');if(!control||!active)return;if(control.disabled){info.textContent='主要查詢進行中；稍後再套用。';return}const filter=get('query-economy-search');if(filter?.value){filter.value='';filter.dispatchEvent(new Event('input',{bubbles:true}))}control.value=active;control.dispatchEvent(new Event('input',{bubbles:true}));control.dispatchEvent(new Event('change',{bubbles:true}));info.textContent=ECONOMIES[active]+' 已套用至主要查詢；'+(get('query-auto')?.checked?'將自動更新。':'請按查詢數據。')});
 add.addEventListener('click',()=>{if(busy||!Object.hasOwn(LOCATIONS,active))return;if(selected.includes(active))selected=selected.filter(c=>c!==active);else if(selected.length<5)selected.push(active);reset();draw()});
 clear.addEventListener('click',()=>{if(busy)return;selected=[];reset();draw()});
 for(const [c,event] of [[ind.s,'change'],[year,'input'],[year,'change']])c.addEventListener(event,()=>{if(!busy){reset();draw()}});
 async function runSample(onlyFailed=false){
  if(busy)return;
  if(onlyFailed&&(!failed.length||scope?.year!==year.value||scope.indicator!==ind.s.value))return;
  const codes=onlyFailed?failed:selected;let s;try{s=mapSpec(ind.s.value,year.value,codes,now())}catch(e){status.textContent=e.message;return}
  busy=true;if(!onlyFailed){reset();scope={indicator:s[0].indicator,year:String(s[0].first)}}
  ind.s.disabled=year.disabled=true;draw();status.textContent=onlyFailed?'重試中…保留成功結果。':'正在讀取地圖數據…';
  try{const r=await fetchMap(scope.indicator,scope.year,codes,query,now());results.push(...r.results);failed=r.failed;errors=r.errors;renderResults();status.textContent='已讀取 '+results.length+' / '+selected.length+' 個經濟體；'+(onlyFailed?'保留各列原擷取時間。':'只展示本次選取樣本。')+(failed.length?' 失敗：'+failed.map(c=>ECONOMIES[c]).join('、'):'')}
  catch{status.textContent=onlyFailed?'重試未完成；保留原樣本。':'地圖查詢未能完成；沒有舊數據。'}
  finally{busy=false;ind.s.disabled=year.disabled=false;draw()}
 }
 run.addEventListener('click',()=>runSample());retry.addEventListener('click',()=>runSample(true));
 reset();populate();
 if(explorer&&ids.includes(initialEconomy))queueMicrotask(()=>choose(initialEconomy));
 if(explorer&&typeof ResizeObserver==='function')new ResizeObserver(()=>draw()).observe(graphHost);
 return draw;
}
export { mountEconomyMap };

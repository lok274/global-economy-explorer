// Local-only selections, read only when the user opens favorites. Never persist results.
import {ECONOMIES,INDICATORS} from './simple-query.js';
import {validatePreset,currentPreset,applyPreset,running as isRunning} from './query-preset.js';
import {linkUrl} from './query-link.js';
import {recentKey,recentQueries,clearRecent,watchRecent} from './query-history.js';
const KEY='gese_query_presets_v1',LIMIT=12,MAX=8192,REFRESH_MS=15*60*1000;
const periodName=p=>p==='custom'?'自訂':p==='smart'?'智能近 10 年':p==='latest-nf'?'最新非 F 值':p==='latest'?'最新值':p+' 年';
function parsePresets(raw,now=new Date()){
 if(raw===null)return [];
 if(typeof raw!=='string'||raw.length>MAX)throw Error('收藏過大');
 const rows=JSON.parse(raw);
 if(!Array.isArray(rows)||rows.length>LIMIT)throw Error('收藏格式不符');
 const entries=rows.map(p=>validatePreset(p,now));
 if(new Set(entries.map(p=>JSON.stringify(p))).size!==entries.length)throw Error('重複收藏');
 return entries;
}
function mountFavorites(host,{storage=()=>globalThis.localStorage,now=()=>new Date(),location=()=>globalThis.location.href}={}){
 const doc=host.ownerDocument,$=id=>doc.getElementById(id),el=(tag,text='')=>{const e=doc.createElement(tag);e.textContent=text;return e};
 const controls=el('div'),label=el('label','已收藏組合'),list=el('select'),save=el('button','收藏目前組合'),apply=el('button','套用選項'),replace=el('button','更新收藏設定'),remove=el('button','移除收藏'),link=el('button','產生查詢連結'),linkLabel=el('label','已產生的查詢連結（可複製或收藏）'),linkInput=el('input'),status=el('p'),labelRefresh=el('label','返回分頁時自動更新（15 分鐘）'),refresh=el('input');
 controls.className='trend-selects';list.id='query-favorite-list';label.setAttribute('for',list.id);label.append(list);
 for(const [id,b] of [['query-favorite-save',save],['query-favorite-apply',apply],['query-favorite-replace',replace],['query-favorite-remove',remove],['query-favorite-link',link]]){b.id=id;b.type='button';b.className='outline'}
 status.id='query-favorite-status';status.setAttribute('role','status');
 refresh.type='checkbox';refresh.id='query-favorite-refresh';labelRefresh.setAttribute('for',refresh.id);labelRefresh.append(refresh);
 linkInput.id='query-favorite-link-url';linkInput.type='text';linkInput.readOnly=true;linkLabel.hidden=true;linkLabel.setAttribute('for',linkInput.id);linkLabel.append(linkInput);
 controls.append(label,save,apply,replace,remove,link);host.replaceChildren(el('p','最多 12 組，只存選項；自動更新只限已套用且未更改的收藏，不在背景輪詢。'),controls,labelRefresh,linkLabel,status);
 let rows=[],available=true,rawStored=null,active=null,away=false;
 const history=el('details'),hc=el('div'),historyLabel=el('label','最近主查詢'),recent=el('select'),restore=el('button','還原最近查詢'),clear=el('button','清除最近查詢'),recentStatus=el('p');
 history.id='query-recent';recent.id='query-recent-list';historyLabel.setAttribute('for',recent.id);historyLabel.append(recent);hc.className='trend-selects';
 for(const [id,b] of [['query-recent-apply',restore],['query-recent-clear',clear]]){b.id=id;b.type='button';b.className='outline'}
 recentStatus.id='query-recent-status';recentStatus.setAttribute('role','status');
 hc.append(historyLabel,restore,clear);history.append(el('summary','最近查詢（本分頁）'),hc,recentStatus);host.append(history);
 watchRecent(doc,()=>{
  const rows=recentQueries(doc),selected=recent.value;
  recent.replaceChildren(...rows.map(p=>{const o=el('option',ECONOMIES[p.economy]+' · '+INDICATORS[p.indicator][0]+' · '+p.from+'–'+p.to+' · '+periodName(p.period));o.value=recentKey(p);return o}));
  recent.value=rows.some(p=>recentKey(p)===selected)?selected:rows.length?recentKey(rows[0]):'';
  restore.disabled=clear.disabled=!rows.length;recentStatus.textContent=rows.length?'本分頁 '+rows.length+' / 8 組；只存主查詢選項。':'尚無有值的成功查詢。';
 });
 restore.addEventListener('click',()=>{
  if(isRunning(doc)){recentStatus.textContent='查詢進行中，請稍後。';return}
  const p=recentQueries(doc).find(p=>recentKey(p)===recent.value);if(!p)return;
  try{applyPreset(doc,{...p,comparisons:[],indicators:[]},now(),true);active=null;recentStatus.textContent='已還原；請按「查詢／更新數據」。'}
  catch{recentStatus.textContent='查詢選項已失效。'}
 });
 clear.addEventListener('click',()=>clearRecent(doc));

 try{rawStored=storage().getItem(KEY);rows=parsePresets(rawStored,now())}catch{available=false;status.textContent='收藏無法讀取；不覆寫原記錄。'}
 function display(selected=''){
  list.replaceChildren(...rows.map((p,i)=>{const o=el('option',ECONOMIES[p.economy]+' · '+INDICATORS[p.indicator][0]+(p.comparisons.length+p.indicators.length?' ＋'+(p.comparisons.length+p.indicators.length)+' 比較':'')+' · '+(p.period==='custom'?p.from+'–'+p.to:periodName(p.period)));o.value=String(i);return o}));
  list.value=rows.length?(rows[Number(selected)]&&selected!==''?selected:'0'):'';
  save.disabled=!available;apply.disabled=replace.disabled=remove.disabled=refresh.disabled=!available||!rows.length;
 }
 function write(next,selection){
  try{const raw=JSON.stringify(next),s=storage();if(raw.length>MAX||s.getItem(KEY)!==rawStored)throw Error('上限或其他分頁已修改');s.setItem(KEY,raw);rawStored=raw;rows=next;active=null;display(selection);return true}
  catch{status.textContent='本機儲存失敗；原收藏保持不變。';return false}
 }
 const selected=()=>list.value===''?null:rows[Number(list.value)];
 const running=()=>isRunning(doc),current=()=>currentPreset(doc,now());
 link.addEventListener('click',()=>{
  if(running())return;
  try{linkInput.value=linkUrl(currentPreset(doc,now(),true),location(),now());linkLabel.hidden=false;linkInput.select?.();status.textContent='已產生查詢連結；只含選項，不含數據。'}
  catch{linkLabel.hidden=true;linkInput.value='';status.textContent='請先選擇有效的查詢組合。'}
 });
 function saveCurrent(update=false){
  if(!available||running()||update&&!selected())return;
  try{
   const entry=current(),idx=rows.findIndex(r=>JSON.stringify(r)===JSON.stringify(entry));
   if(idx!==-1){if(!update)list.value=String(idx);status.textContent='此組合已收藏。';return}
   if(update){if(write(rows.map((r,i)=>i===Number(list.value)?entry:r),list.value))status.textContent='已更新收藏設定。';return}
   if(rows.length>=LIMIT){status.textContent='已達 12 組上限；請先移除不使用的收藏。';return}
   if(write([...rows,entry],String(rows.length)))status.textContent='已收藏選項。';
  }catch{status.textContent='請先選擇有效的經濟體、指標、年份及比較組合。'}
 }
 save.addEventListener('click',()=>saveCurrent());replace.addEventListener('click',()=>saveCurrent(true));
 function applySelected(returning=false){
  if(!available||running()||!selected())return;
  try{
   const p=validatePreset(selected(),now()),applied=applyPreset(doc,p,now());
   active={saved:JSON.stringify(p),applied:JSON.stringify(applied),at:now().getTime()};
   status.textContent=$('query-auto')?.checked?(returning?'已返回分頁；更新此收藏，成功與否以查詢結果為準。':'已套用選項；將自動查詢主要結果及已收藏比較。'):'已套用選項，請按查詢。'+(p.comparisons.length||p.indicators.length?' 主要結果完成後會套用比較選擇，仍須按比較才讀取。':'');
  }catch{active=null;status.textContent='收藏已不適用於目前目錄或年度。'}
 }
 apply.addEventListener('click',()=>applySelected());
 list.addEventListener('change',()=>{active=null;status.textContent='選擇後按套用。'});
 refresh.addEventListener('change',()=>{status.textContent=refresh.checked?'已啟用；只更新已套用且未更改的收藏。':'已停止返回分頁更新。'});
 doc.addEventListener?.('visibilitychange',()=>{
  if(doc.visibilityState==='hidden'){away=true;return}
  if(doc.visibilityState!=='visible'||!away)return;
  away=false;
  if(!refresh.checked||!active||!selected()||!$('query-auto')?.checked||running()||now().getTime()-active.at<REFRESH_MS)return;
  try{
   if(storage().getItem(KEY)!==rawStored||JSON.stringify(selected())!==active.saved){active=null;return}
   const p=current(),signature=JSON.stringify([{economy:p.economy,indicator:p.indicator,from:p.from,to:p.to},p.period]);
   if(JSON.stringify(p)!==active.applied||$('query-result').getAttribute('data-query-scope')!==signature){active=null;return}
   applySelected(true);
  }catch{active=null}
 });
 remove.addEventListener('click',()=>{if(!available||list.value===''||!rows[Number(list.value)])return;if(write(rows.filter((_,i)=>i!==Number(list.value)),''))status.textContent='已移除收藏。'});
 display();
}
export {validatePreset,parsePresets,mountFavorites};

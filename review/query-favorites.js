// Local-only selections, read only when the user opens favorites. Never persist results.
import {ECONOMIES,INDICATORS,querySpec,periodYears} from './simple-query.js';
import {comparisonCodes} from './trend-model.js';
const KEY='gese_query_presets_v1',LIMIT=12,MAX=8192,PERIODS=['smart','5','10','20','latest','latest-nf','custom'];
function validatePreset(p,now=new Date()){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==7||!['economy','indicator','period','from','to','comparisons','indicators'].every(k=>Object.hasOwn(p,k))||!PERIODS.includes(p.period)||!['economy','indicator','from','to'].every(k=>typeof p[k]==='string')||![p.comparisons,p.indicators].every(a=>Array.isArray(a)&&a.every(v=>typeof v==='string')))throw Error('無效查詢組合');
 const {economy,indicator,period,from,to}=p;
 querySpec({economy,indicator,from,to},now);
 const comparisons=comparisonCodes(economy,p.comparisons),indicators=comparisonCodes(indicator,p.indicators,true);
 if(period.startsWith('latest')&&(comparisons.length||indicators.length))throw Error('最新值模式不含比較');
 return {economy,indicator,period,from,to,comparisons,indicators};
}
function parsePresets(raw,now=new Date()){
 if(raw===null)return [];
 if(typeof raw!=='string'||raw.length>MAX)throw Error('收藏過大');
 const rows=JSON.parse(raw);
 if(!Array.isArray(rows)||rows.length>LIMIT)throw Error('收藏格式不符');
 const entries=rows.map(p=>validatePreset(p,now));
 if(new Set(entries.map(p=>JSON.stringify(p))).size!==entries.length)throw Error('重複收藏');
 return entries;
}
function mountFavorites(host,{storage=()=>globalThis.localStorage,now=()=>new Date()}={}){
 const doc=host.ownerDocument,$=id=>doc.getElementById(id),el=(tag,text='')=>{const e=doc.createElement(tag);e.textContent=text;return e};
 const controls=el('div'),label=el('label','已收藏組合'),list=el('select'),save=el('button','收藏目前組合'),apply=el('button','套用選項'),remove=el('button','移除收藏'),status=el('p');
 controls.className='trend-selects';list.id='query-favorite-list';label.setAttribute('for',list.id);label.append(list);
 for(const [id,b] of [['query-favorite-save',save],['query-favorite-apply',apply],['query-favorite-remove',remove]]){b.id=id;b.type='button';b.className='outline'}
 status.id='query-favorite-status';status.setAttribute('role','status');
 controls.append(label,save,apply,remove);host.replaceChildren(el('p','最多 12 組；只存本機選項，不儲存數據；套用時依目前自動查詢設定。'),controls,status);
 let rows=[],available=true;
 try{rows=parsePresets(storage().getItem(KEY),now())}catch{available=false;status.textContent='收藏無法讀取；不覆寫原記錄。'}
 function display(selected=''){
  list.replaceChildren(...rows.map((p,i)=>{const o=el('option',ECONOMIES[p.economy]+' · '+INDICATORS[p.indicator][0]+(p.comparisons.length+p.indicators.length?' ＋'+(p.comparisons.length+p.indicators.length)+' 比較':'')+' · '+(p.period==='custom'?p.from+'–'+p.to:p.period.startsWith('latest')?'最新值':p.period==='smart'?'智能近 10 年':p.period+' 年'));o.value=String(i);return o}));
  list.value=rows.length?(rows[Number(selected)]&&selected!==''?selected:'0'):'';
  save.disabled=!available;apply.disabled=remove.disabled=!available||!rows.length;
 }
 function write(next,selection){
  try{const raw=JSON.stringify(next);if(raw.length>MAX)throw Error('上限');storage().setItem(KEY,raw);rows=next;display(selection);return true}
  catch{status.textContent='本機儲存失敗；原收藏保持不變。';return false}
 }
 const value=id=>$('query-'+id).value,scope=p=>[p.economy,p.indicator,p.from,p.to].join('|');
 const event=(id,name)=>$('query-'+id).dispatchEvent(new Event(name,{bubbles:true}));
 const running=()=>$('query-economy').disabled;
 save.addEventListener('click',()=>{
  if(!available||running())return;
  try{
   const p={economy:value('economy'),indicator:value('indicator'),period:value('period'),from:value('from'),to:value('to'),comparisons:[],indicators:[]},chart=$('query-chart');
   if(!p.period.startsWith('latest')&&!chart.hidden&&chart.getAttribute('data-comparison-scope')===scope(p)){
    p.comparisons=Array.from({length:4},(_,i)=>$('trend-economy-'+(i+1))?.value).filter(Boolean);
    p.indicators=Array.from({length:4},(_,i)=>$('indicator-extra-'+(i+1))?.value).filter(Boolean);
   }
   const entry=validatePreset(p,now()),idx=rows.findIndex(r=>JSON.stringify(r)===JSON.stringify(entry));
   if(idx!==-1){list.value=String(idx);status.textContent='此組合已收藏。';return}
   if(rows.length>=LIMIT){status.textContent='已達 12 組上限；請先移除不使用的收藏。';return}
   if(write([...rows,entry],String(rows.length)))status.textContent='已收藏選項。';
  }catch{status.textContent='請先選擇有效的經濟體、指標、年份及比較組合。'}
 });
 apply.addEventListener('click',()=>{
  if(!available||running()||list.value===''||!rows[Number(list.value)])return;
  try{
   const p=validatePreset(rows[Number(list.value)],now());
   for(const id of ['economy','indicator']){$('query-'+id+'-search').value='';event(id+'-search','input');$('query-'+id).value=p[id];event(id,'input')}
   $('query-period').value=p.period;event('period','change');event('period','input');
   const dates=p.period==='custom'?p:periodYears(p.period,now());
   for(const id of ['from','to']){$('query-'+id).value=dates[id];event(id,'input')}
   $('query-chart').setAttribute('data-compare-preset',[scope({...p,...dates}),...p.comparisons,';',...p.indicators].join('|'));
   status.textContent=$('query-auto')?.checked?'已套用選項；將自動查詢主要結果及已收藏比較。':'已套用選項，請按查詢。'+(p.comparisons.length||p.indicators.length?' 主要結果完成後會套用比較選擇，仍須按比較才讀取。':'');
  }catch{status.textContent='收藏已不適用於目前目錄或年度。'}
 });
 remove.addEventListener('click',()=>{if(!available||list.value===''||!rows[Number(list.value)])return;if(write(rows.filter((_,i)=>i!==Number(list.value)),''))status.textContent='已移除收藏。'});
 display();
}
export {validatePreset,parsePresets,mountFavorites};

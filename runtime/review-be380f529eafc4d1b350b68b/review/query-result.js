// Deferred query result presentation.
import {ECONOMIES,INDICATORS,statusLabel,uisSource} from './simple-query.js';
export const eligibleRows=(rows,latest)=>rows.filter(r=>r.value!==null&&(latest!=='latest-nf'||r.status!=='F'));
// Mutually exclusive projection of the already validated source rows; no value inference.
function coverageKind(row){
 return !row.returned?'unreturned':row.value===null?'missing':row.status==='F'?'forecast':'non-f';
}
// Mount once, only after a successful result; keep the initial HTML/JS budget unchanged.
const tableViews=new WeakMap();
function tableView(doc){
 if(tableViews.has(doc))return tableViews.get(doc);
 const el=(tag,text='')=>{const e=doc.createElement(tag);e.textContent=text;return e};
 const box=el('div'),label=el('label','原始數據表年份篩選 '),filter=el('select'),notice=el('p');
 box.id='query-table-options';filter.id='query-table-filter';notice.id='query-table-filter-status';
 notice.setAttribute('role','status');label.setAttribute('for',filter.id);
 for(const [value,text] of [['all','全部年份'],['non-f','非 F 有值'],['forecast','F 預測有值'],['missing','來源缺值'],['unreturned','API 未回傳']]){
  const option=el('option',text);option.value=value;filter.append(option);
 }
 label.append(filter);box.append(label,notice);doc.getElementById('query-chart').after(box);
 const view={box,filter,notice};tableViews.set(doc,view);return view;
}
function renderTable(doc,rows,unit,latest){
 const {box,filter,notice}=tableView(doc),$=id=>doc.getElementById(id);
 box.hidden=!!latest;filter.value='all';
 function show(selected){
  const shown=latest?rows.slice(-1):rows.filter(r=>selected==='all'||coverageKind(r)===selected);
  $('query-rows').replaceChildren(...shown.map(row=>{
   const tr=doc.createElement('tr');
   for(const value of [String(row.year),String(row.value??'—'),unit,statusLabel(row),row.footnote||'—']){
    const td=doc.createElement('td');td.textContent=value;tr.append(td);
   }
   if(row.supplement){
    const link=doc.createElement('a');link.href=uisSource(row.supplement.sourceVersion);link.target='_blank';link.rel='noopener noreferrer';
    link.textContent='UIS 原始來源 ↗';tr.lastChild.append(doc.createTextNode(' · '),link);
   }
   return tr;
  }));
  notice.textContent=latest?'':'顯示 '+shown.length+' / '+rows.length+' 年'+(shown.length?'。':'；此分類沒有年份。')+'（只篩選下方原始數據表）。';
 }
 filter.onchange=latest?null:()=>show(filter.value);
 show('all');
}
export function renderResult(doc,result,latest){
 const $=id=>doc.getElementById(id);
 const {economy,indicator,first,last,rows,updated,fetchedAt,url}=result,[name,unit]=INDICATORS[indicator];
 const valid=eligibleRows(rows,latest);
 renderTable(doc,latest?valid:rows,unit,latest);
 $('query-title').textContent=ECONOMIES[economy]+' · '+name+' · '+first+'–'+last;
 $('query-source-date').textContent='來源更新：'+(updated||'未提供')+'；擷取時間（UTC）：'+fetchedAt;
 $('query-source').href=url;
 $('query-indicator-source').href='https://data.worldbank.org/indicator/'+indicator;
 const nonF=eligibleRows(rows,'latest-nf'),kind=latest==='latest-nf'?'非 F 有值':'有值',missing=rows.filter(r=>r.returned&&r.value===null).length,unreturned=rows.filter(r=>!r.returned).length;
 $('query-status').textContent='已讀取 '+valid.length+' / '+rows.length+' 年'+kind+'數據。'+(latest?(valid.length?'（僅顯示最新'+kind+'）':'（範圍內無'+kind+'年份）'):'')+' 來源缺值 '+missing+' 年；未回傳 '+unreturned+' 年；最新'+kind+'年份：'+(valid.at(-1)?.year??'無')+'。 非 F 覆蓋 '+(nonF.length/rows.length*100).toFixed(1)+'%（'+nonF.length+' / '+rows.length+' 年）；非 F 最早／最新：'+(nonF[0]?.year??'無')+'／'+(nonF.at(-1)?.year??'無')+'；F 有值 '+(eligibleRows(rows,false).length-nonF.length)+' 年。';
 if(result.supplementUnavailable)$('query-status').textContent+=' UNESCO UIS 補充暫未能核實，請重試。若快照已更新，請重新載入頁面。';
 return {unit,count:valid.length};
}

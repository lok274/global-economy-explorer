// Deferred query result presentation.
import {ECONOMIES,INDICATORS,statusLabel} from './simple-query.js';
export const eligibleRows=(rows,latest)=>rows.filter(r=>r.value!==null&&(latest!=='latest-nf'||r.status!=='F'));
export function renderResult(doc,result,latest){
 const $=id=>doc.getElementById(id);
 const {economy,indicator,first,last,rows,updated,fetchedAt,url}=result,[name,unit]=INDICATORS[indicator];
 const valid=eligibleRows(rows,latest);
 $('query-rows').replaceChildren(...(latest?valid.slice(-1):rows).map(row=>{
  const tr=doc.createElement('tr');
  for(const value of [String(row.year),String(row.value??'—'),unit,statusLabel(row),row.footnote||'—']){
   const td=doc.createElement('td');td.textContent=value;tr.append(td);
  }
  return tr;
 }));
 $('query-title').textContent=ECONOMIES[economy]+' · '+name+' · '+first+'–'+last;
 $('query-source-date').textContent='來源更新：'+(updated||'未提供')+'；擷取時間（UTC）：'+fetchedAt;
 $('query-source').href=url;
 $('query-indicator-source').href='https://data.worldbank.org/indicator/'+indicator;
 const nonF=eligibleRows(rows,'latest-nf'),kind=latest==='latest-nf'?'非 F 有值':'有值',missing=rows.filter(r=>r.returned&&r.value===null).length,unreturned=rows.filter(r=>!r.returned).length;
 $('query-status').textContent='已讀取 '+valid.length+' / '+rows.length+' 年'+kind+'數據。'+(latest?(valid.length?'（僅顯示最新'+kind+'）':'（範圍內無'+kind+'年份）'):'')+' 來源缺值 '+missing+' 年；未回傳 '+unreturned+' 年；最新'+kind+'年份：'+(valid.at(-1)?.year??'無')+'。 非 F 覆蓋 '+(nonF.length/rows.length*100).toFixed(1)+'%（'+nonF.length+' / '+rows.length+' 年）；非 F 最早／最新：'+(nonF[0]?.year??'無')+'／'+(nonF.at(-1)?.year??'無')+'；F 有值 '+(eligibleRows(rows,false).length-nonF.length)+' 年。';
 return {unit,count:valid.length};
}

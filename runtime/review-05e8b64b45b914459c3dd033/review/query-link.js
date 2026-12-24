// Versioned, bounded fragment; contains selections only, never WDI observations.
import {validatePreset,applyPreset,running} from './query-preset.js';
const PREFIX='#wdi-query-v1=',MAX=1024;
function encodeQueryLink(p,now=new Date()){
 const hash=PREFIX+encodeURIComponent(JSON.stringify(validatePreset(p,now)));
 if(hash.length>MAX)throw Error('連結過長');
 return hash;
}
function parseQueryLink(hash,now=new Date()){
 if(typeof hash!=='string'||hash.length>MAX||!hash.startsWith(PREFIX))throw Error('無效連結');
 const p=validatePreset(JSON.parse(decodeURIComponent(hash.slice(PREFIX.length))),now);
 if(encodeQueryLink(p,now)!==hash)throw Error('非標準連結');
 return p;
}
function linkUrl(p,location,now=new Date()){
 const url=new URL('wdi-review.html',location);
 url.hash=encodeQueryLink(p,now);
 return url.href;
}
function restoreQueryLink(doc,hash,now=new Date()){
 const status=doc.getElementById('query-status');
 let p;
 try{p=parseQueryLink(hash,now)}catch{status.textContent='查詢連結無效；未套用任何選項。';return false}
 if(running(doc)){status.textContent='查詢進行中；未套用連結，請完成後重新開啟。';return false}
 applyPreset(doc,p,now,true);
 status.textContent='已還原查詢連結；按「查詢／更新數據」才讀取。'+(p.comparisons.length||p.indicators.length?' 主查詢完成後套用比較選項。':'')+(doc.getElementById('query-result').hidden?'':' 下方為上一次查詢。');
 return true;
}
export {encodeQueryLink,parseQueryLink,linkUrl,restoreQueryLink};

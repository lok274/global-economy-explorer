import {ECONOMIES} from './review/simple-query.js';

function loadError(id,title){
 const line=document.getElementById(id),retry=document.createElement('button');
 line.textContent=title+'暫時未能載入。';
 retry.id='module-retry';retry.type='button';retry.className='outline';
 retry.textContent='重新載入頁面';
 retry.onclick=()=>{retry.disabled=true;location.reload()};
 line.append(retry);
}

const params=new URLSearchParams(location.search);
const retired=()=>params.has('archive')||params.has('query')||location.hash==='#simple-query'||
 location.hash.startsWith('#wdi-query-v1=')||location.hash.startsWith('#gese-compare-');
function economyParam(key){
 const values=params.getAll(key);
 return values.length===1&&Object.hasOwn(ECONOMIES,values[0])?values[0]:'';
}

if(retired()||(params.has('profile')&&!economyParam('profile'))){
 location.replace('./wdi-review.html');
}else if(params.get('review')==='1'&&!params.has('profile')){
 document.title='WDI 資料覆核 | Global Economy Explorer';
 document.getElementById('explorer-heading').textContent='WDI 資料覆核';
 document.getElementById('explorer-intro-text').hidden=true;
 document.getElementById('legacy-review').hidden=false;
 import('./review/legacy-review.js').catch(()=>loadError('load-status','覆核工具'));
}else{
 const profile=economyParam('profile');
 document.getElementById('map-explorer').hidden=false;
 import('./review/map-explorer.js').then(({mountExplorer,profileHref})=>{
  if(profile&&profileHref(profile).startsWith('./index.html'))location.replace(profileHref(profile));
  else mountExplorer(document,{profile,initialEconomy:economyParam('economy')});
 }).catch(()=>loadError('explorer-status','探索工具'));
}
addEventListener('hashchange',()=>{if(retired())location.replace('./wdi-review.html')});

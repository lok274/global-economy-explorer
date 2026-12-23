import {mountSimpleQuery} from "./review/simple-query.js";
mountSimpleQuery();
const $=id=>document.getElementById(id),m=$('economy-map');let loaded=false;
m.ontoggle=async()=>{if(m.open&&!loaded){loaded=true;try{(await import('./review/economy-map.js')).mountEconomyMap(m.lastElementChild)}catch{loaded=false;m.lastElementChild.textContent='地圖失敗，收合重試'}}};
function tool(id,title,load){const f=document.createElement('details'),h=document.createElement('summary'),a=document.createElement('div');f.id=id;h.textContent=title;f.append(h,a);$('query-status').before(f);let ready=false;f.ontoggle=async()=>{if(f.open&&!ready){ready=true;try{await load(a)}catch{ready=false;a.textContent='工具未能載入，收合重試。'}}}}
tool('query-favorites','常用查詢組合',async a=>(await import('./review/query-favorites.js')).mountFavorites(a));
tool('economy-snapshot','經濟體主題概覽',async a=>(await import('./review/economy-snapshot.js')).mountSnapshot(a));
tool('cross-snapshot','跨經濟體主題比較',async a=>(await import('./review/cross-snapshot.js')).mountCrossSnapshot(a));
const simple=new URLSearchParams(location.search).get("archive")!=="1";
$('legacy-review').hidden=simple;
if(!simple)import("./review/legacy-review.js").catch(()=>{$('load-status').textContent="歷史工具失敗。"});
async function restoreLink(){const h=location.hash;if(h.startsWith('#wdi-query-v1='))try{const m=await import('./review/query-link.js');if(h===location.hash)m.restoreQueryLink(document,h)}catch{$('query-status').textContent='查詢連結未能載入。'}}
if(simple){restoreLink();addEventListener('hashchange',restoreLink)}

import {mountSimpleQuery} from "./review/simple-query.js";
mountSimpleQuery();
const $=id=>document.getElementById(id),m=$('economy-map');let loaded=false;
m.ontoggle=async()=>{if(m.open&&!loaded){loaded=true;try{(await import('./review/economy-map.js')).mountEconomyMap(m.lastElementChild)}catch{loaded=false;m.lastElementChild.textContent='地圖失敗，收合重試'}}};const simple=new URLSearchParams(location.search).get("archive")!=="1";
$('legacy-review').hidden=simple;
if(!simple)import("./review/legacy-review.js").catch(()=>{$('load-status').textContent="歷史工具失敗。"});

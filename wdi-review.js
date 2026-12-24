import {mountSimpleQuery} from './review/simple-query.js';

const params=new URLSearchParams(location.search),simple=params.get("archive")!=="1";
const legacy=()=>!simple||params.get('query')==='1'||location.hash==='#simple-query'||location.hash.startsWith('#wdi-query-v1=');
const explorer=document.getElementById('map-explorer'),query=document.getElementById('simple-query');
async function openQuery(){
 const {mountQueryWorkspace}=await import('./review/query-workspace.js');
 explorer.hidden=true;query.hidden=false;
 document.getElementById('explorer-heading').textContent='全球經濟數據查詢';
 document.getElementById('explorer-intro-text').textContent='World Bank WDI';
 const result=document.getElementById('query-result');if(!query.contains(result))query.append(result);
 mountSimpleQuery();
 mountQueryWorkspace(simple);
}
if(legacy())openQuery();
else {explorer.hidden=false;import('./review/map-explorer.js').then(m=>{
 if(legacy())return openQuery();
 m.mountExplorer();
 addEventListener('hashchange',()=>{if(legacy())location.reload()});
}).catch(()=>openQuery())}

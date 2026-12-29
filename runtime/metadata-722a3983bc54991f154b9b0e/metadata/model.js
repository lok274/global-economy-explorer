import { METADATA_INDEX } from "../data/metadata-index.js";
const LOADERS={
 datasets:()=>import("../data/metadata/datasets.js"),
 dictionary:()=>import("../data/metadata/dictionary.js"),
 angles:()=>import("../data/metadata/angles.js"),
 reference:()=>import("../data/metadata/reference.js")
};
const KINDS={dataset:'資料集',source:'來源',indicator:'指標',angle:'研究角度',term:'詞彙',schema:'資料契約'};
const STATES={registered:'已登記快照／來源',staging:'關聯待覆核資料',reference:'目錄／候選參考', 'partial-reference':'部分基本資料查核參考',formal:'正式資料分區', 'formal-linked':'有正式資料關聯',teaching:'教學／示範',editorial:'平台術語',contract:'現行資料契約',unmapped:'未設結構化指標映射',reviewed:'全適用對象已覆核'};
const SECTIONS={datasets:['datasets'],dictionary:['dictionary'],angles:['angles'],reference:['reference'],search:Object.keys(LOADERS)};
function createCatalogRepository(){
 const cache=new Map();
 function load(key){
  if(!Object.hasOwn(LOADERS,key))return Promise.reject(Error('未知目錄分區'));
  if(!cache.has(key))cache.set(key,LOADERS[key]().then(m=>m.RECORDS).catch(e=>{cache.delete(key);throw e}));
  return cache.get(key);
 }
 return {load,clear:()=>cache.clear(),async section(section){const keys=SECTIONS[section];if(!keys)throw Error('未知目錄頁');return (await Promise.all(keys.map(load))).flat()}};
}
const normalize=v=>String(v??'').normalize('NFKC').toLocaleLowerCase().trim();
function findRecords(records,{query='',kind='',status='',group=''}={}){
 const q=normalize(query),words=q.split(/\s+/).filter(Boolean);
 return records.filter(r=>(!kind||r.kind===kind)&&(!status||r.status===status)&&(!group||r.group===group)&&words.every(w=>normalize(JSON.stringify(r)+' '+KINDS[r.kind]+' '+STATES[r.status]).includes(w))).sort((a,b)=>{
  const score=r=>normalize(r.id)===q?0:normalize(r.name)===q?1:normalize(r.id).startsWith(q)?2:3;
  return score(a)-score(b);
 });
}
function catalogExport(records,index=METADATA_INDEX){return {schemaVersion:index.schemaVersion,policyVersion:index.policyVersion,scope:index.scope,activeReleaseId:index.activeReleaseId,notFormalStatisticalExport:true,records};}
export {METADATA_INDEX,KINDS,STATES,SECTIONS,createCatalogRepository,findRecords,catalogExport};

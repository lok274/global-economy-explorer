// Stage 39: bounded staged input collection; no file reads, persistence or implicit truncation.
const MIN_AUDIT_FILES=2,MAX_AUDIT_FILES=80,MAX_SELECTION_FILES=8,INPUT_PAGE_SIZE=20;
const need=(ok,message)=>{if(!ok)throw Error(message)};
function stageFiles(current,selected,mode){
  need(Array.isArray(current)&&current.length<=MAX_AUDIT_FILES&&Array.isArray(selected)&&['append','replace'].includes(mode),'無效交接檔收集');
  const min=mode==='replace'?MIN_AUDIT_FILES:1;
  need(selected.length>=min&&selected.length<=MAX_SELECTION_FILES,'每次'+(mode==='replace'?'取代請選擇 2–8':'加入請選擇 1–8')+' 份交接清單；保留原有收集，不會自動截取。');
  const next=mode==='replace'?[...selected]:[...current,...selected];
  need(next.length<=MAX_AUDIT_FILES,'收集最多 80 份；保留原有收集，不會自動截取。');
  return Object.freeze(next);
}
function removeStagedFile(current,slot){
  need(Array.isArray(current)&&current.length<=MAX_AUDIT_FILES&&Number.isSafeInteger(slot)&&slot>=1&&slot<=current.length,'請選擇目前收集中的檔案次序');
  return Object.freeze(current.filter((_,i)=>i!==slot-1));
}
function pagedAuditInputs(result,{status='',offset=0}={}){
  need(result&&Array.isArray(result.inputs)&&result.inputs.length<=MAX_AUDIT_FILES&&['','verified','duplicate','invalid'].includes(status)&&Number.isSafeInteger(offset)&&offset>=0,'無效輸入核對顯示條件');
  const matching=result.inputs.filter(i=>!status||i.status===status);
  const last=Math.max(0,Math.floor((matching.length-1)/INPUT_PAGE_SIZE)*INPUT_PAGE_SIZE);
  const start=Math.min(Math.floor(offset/INPUT_PAGE_SIZE)*INPUT_PAGE_SIZE,last);
  return {total:matching.length,offset:start,inputs:matching.slice(start,start+INPUT_PAGE_SIZE)};
}
export {MIN_AUDIT_FILES,MAX_AUDIT_FILES,MAX_SELECTION_FILES,INPUT_PAGE_SIZE,stageFiles,removeStagedFile,pagedAuditInputs};

// Fixed literal imports: advanced tools have no network/module dependency before explicit activation.
function mountDeferredPanel(root,title,load,mount,doc=document){
 root.tabIndex=-1;let state='idle',button,status,pending;
 const node=(tag,t)=>{const e=doc.createElement(tag);e.textContent=t;return e};
 function shell(message='尚未載入。'){
  button=node('button','載入工具');button.type='button';button.className='outline';button.id=root.id+'-load';
  status=node('p',message);status.setAttribute('role','status');
  root.replaceChildren(node('h2',title),button,status);
  root.setAttribute('aria-busy','false');button.addEventListener('click',activate);
 }
 function activate(){
  if(state==='ready')return Promise.resolve(true);
  if(state==='loading')return pending;
  state='loading';button.disabled=true;status.textContent='正在載入…';root.setAttribute('aria-busy','true');
  const trigger=button;
  pending=Promise.resolve().then(load).then(mod=>{
   // Only move focus when it was still on the initiating control (avoid stealing focus).
   const focused=doc.activeElement===trigger||doc.activeElement===doc.body;
   mount(mod);state='ready';root.setAttribute('aria-busy','false');if(focused)root.focus();return true;
  }).catch(()=>{
   const focused=doc.activeElement===trigger||doc.activeElement===doc.body;
   state='idle';shell('未能載入工具。請重試；如仍然失敗，重新整理頁面。');if(focused)button.focus();return false;
  });return pending;
 }
 shell();return {activate,state:()=>state};
}
function mountDeferredReviewTools(model,manifest,openRow,doc=document){
 const mount=(id,title,load,init)=>mountDeferredPanel(doc.getElementById(id),title,load,init,doc);
 mount('worklist-audit','覆核工作清單交叉核對',()=>import('./worklist-audit-panel.js'),m=>m.createWorklistAuditPanel(model,manifest,openRow));
 mount('review-findings','逐筆研究覆核結果',()=>import('./findings-panel.js'),m=>m.createFindingsPanel(model,doc.getElementById('review-findings'),openRow));
 mount('findings-reconciliation','多份覆核報告交叉核對',()=>import('./findings-reconciliation-panel.js'),m=>m.createFindingsReconciliationPanel(model,doc.getElementById('findings-reconciliation'),openRow));
}
export {mountDeferredPanel,mountDeferredReviewTools};

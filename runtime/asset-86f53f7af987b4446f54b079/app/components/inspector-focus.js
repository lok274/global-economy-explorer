// Keyboard isolation and focus restoration for the inspector dialog.
let coverageReturnFocusId=null,session=null;
function rememberCoverageFocus(){
 const active=document.activeElement;
 if(active&&!active.closest?.('#inspector-backdrop')&&active.id)coverageReturnFocusId=active.id;
}
function restoreCoverageFocus(doc=document){
 if(!coverageReturnFocusId)return false;
 const el=doc.getElementById(coverageReturnFocusId);coverageReturnFocusId=null;
 if(!el||el.disabled||el.closest?.('[hidden],[inert]'))return false;el.focus({preventScroll:true});return true;
}
function beginInspectorFocus(doc,dialog){
 if(!session){
  const active=doc.activeElement,background=Array.from(doc.body?.children||[]).filter(el=>el!==dialog&&el.tagName!=='SCRIPT').map(el=>[el,el.inert===true]);
  session={doc,dialog,active,id:active?.id,background};
  for(const [el] of background)el.inert=true;
 }
 doc.getElementById('inspector-close-btn')?.focus();
}
function endInspectorFocus(doc){
 if(!session||session.doc!==doc)return false;
 const {active,id,background}=session;session=null;
 for(const [el,wasInert] of background)el.inert=wasInert;
 if(restoreCoverageFocus(doc))return true;
 const trigger=active?.isConnected?active:id?doc.getElementById(id):null;
 if(trigger&&trigger!==doc.body&&typeof trigger.focus==='function'&&!trigger.disabled&&!trigger.closest?.('[inert],[hidden]'))trigger.focus({preventScroll:true});
 else doc.getElementById('app-main')?.focus({preventScroll:true});
 return true;
}
function inspectorKey(event,doc){
 if(!session||session.doc!==doc)return false;
 if(event.key==='Escape'){event.preventDefault();return 'close'}
 if(event.key!=='Tab')return false;
 const dialog=session.dialog,items=Array.from(dialog.querySelectorAll?.('a[href],button,input,select,textarea,summary,[tabindex]')||[]).filter(el=>!el.disabled&&el.tabIndex>=0&&!el.closest?.('[hidden],[inert]')&&(el.getClientRects?.().length??1)>0);
 if(!items.length){event.preventDefault();doc.getElementById('inspector-close-btn')?.focus();return 'trapped'}
 const active=doc.activeElement,index=items.indexOf(active);
 if(index<0||event.shiftKey&&index===0||!event.shiftKey&&index===items.length-1){event.preventDefault();items[event.shiftKey?items.length-1:0].focus();return 'trapped'}
 return false;
}
export { rememberCoverageFocus,restoreCoverageFocus,beginInspectorFocus,endInspectorFocus,inspectorKey };

import { render } from "./router.js";
import { updateState } from "./state.js";

/* Feature-local listeners rebound only to freshly rendered DOM; reusable IME-safe search. */
function bindSearchInput(id,stateKey){
  const input=document.getElementById(id);
  if(!input)return;
  let composing=false;
  function apply(e,atEnd){
    if(!updateState({[stateKey]:e.target.value},'search/change'))return;
    const pos=atEnd?e.target.value.length:e.target.selectionStart;
    render();
    const again=document.getElementById(id);
    if(again){again.focus();again.setSelectionRange(pos,pos);}
  }
  input.addEventListener('compositionstart',()=>{composing=true;});
  input.addEventListener('compositionend',e=>{composing=false;apply(e,true);});
  input.addEventListener('input',e=>{if(!composing)apply(e,false);});
}

export { bindSearchInput };

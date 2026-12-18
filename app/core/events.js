/* Feature-local listeners rebound only to freshly rendered DOM; reusable IME-safe search. */
function bindSearchInput(id,stateKey){
  const input=document.getElementById(id);
  if(!input)return;
  let composing=false;
  function apply(e,atEnd){
    state[stateKey]=e.target.value;
    const pos=atEnd?e.target.value.length:e.target.selectionStart;
    render();
    const again=document.getElementById(id);
    if(again){again.focus();again.setSelectionRange(pos,pos);}
  }
  input.addEventListener('compositionstart',()=>{composing=true;});
  input.addEventListener('compositionend',e=>{composing=false;apply(e,true);});
  input.addEventListener('input',e=>{if(!composing)apply(e,false);});
}
function bindViewEvents(){
  bindExploreEvents();
  bindProfileEvents();
  bindCompareEvents();
  bindScenarioEvents();
  bindM12Events();
  if(typeof bindCoverageEvents==='function')bindCoverageEvents();
  bindLearnEvents();
}

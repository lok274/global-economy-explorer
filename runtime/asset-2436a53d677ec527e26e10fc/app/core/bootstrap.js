const MAP_HOME='./wdi-review.html';

async function startApplication(location=window.location){
  const params=new URLSearchParams(location.search),codes=params.getAll('profile');
  const hash=location.hash||'';
  if(codes.length!==1||!/^[A-Z]{3}$/.test(codes[0])||params.has('archive')||params.has('query')||
    hash==='#simple-query'||hash.startsWith('#gese-compare-')||hash.startsWith('#wdi-query-v1=')){
    location.replace(MAP_HOME);
    return;
  }
  try{
    const {openResearchProfile}=await import('./research-profile.js');
    openResearchProfile(codes[0],location);
  }catch(error){
    console.error('Research profile failed to start',error);
    document.getElementById('app-main').setAttribute('aria-busy','false');
    document.getElementById('app-main').querySelector('[role=status]').textContent='檔案暫時未能載入，請重新整理。';
  }
}
const startup=startApplication();

export { startApplication, startup };

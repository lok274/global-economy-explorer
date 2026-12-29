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
    const main=document.getElementById('app-main');
    main.setAttribute('aria-busy','false');
    const message=document.createElement('p'),retry=document.createElement('button');
    message.setAttribute('role','status');
    message.textContent='經濟體檔案暫時未能載入。可重試或返回世界地圖。';
    retry.id='profile-retry';retry.type='button';retry.className='mt-4 px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-medium cursor-pointer';
    retry.textContent='重新載入檔案';
    // Reload the document so failed module imports are not reused.
    retry.onclick=()=>{retry.disabled=true;location.reload()};
    const title=document.createElement('h1');title.textContent='經濟體檔案';
    main.replaceChildren(title,message,retry);
  }
}
const startup=startApplication();

export { startApplication, startup };

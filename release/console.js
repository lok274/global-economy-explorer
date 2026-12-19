import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { TARGETS, PRODUCTION_URL } from "./policy.js";
import { MAX_MANIFEST_BYTES, validateManifest, compareManifests } from "./manifest.js";
async function readManifest(file,{digest}={}){
 if(!file||!Number.isSafeInteger(file.size)||file.size<1||file.size>MAX_MANIFEST_BYTES)throw Error('僅接受 4 MiB 內的 manifest.json');
 const bytes=await file.arrayBuffer();
 if(bytes.byteLength!==file.size||bytes.byteLength>MAX_MANIFEST_BYTES)throw Error('檔案大小不符');
 let m;try{const raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes);m=JSON.parse(raw);if(JSON.stringify(m,null,2)+'\n'!==raw)throw Error('canonical')}catch{throw Error('必須為原始正規化 UTF-8 JSON manifest')}
 return validateManifest(m,{digest});
}
function mountReleaseConsole(doc,{digest}={}){
 const get=id=>doc.getElementById(id),text=(id,v)=>{get(id).textContent=String(v)},node=(tag,v)=>{const e=doc.createElement(tag);if(v!==undefined)e.textContent=String(v);return e};
 const row=values=>{const el=node('tr');for(const v of values)el.appendChild(node('td',v));return el};
 text('scope',ACCEPTANCE_RELEASE_ID);
 get('target-list').replaceChildren(...TARGETS.map(t=>row([t.label,t.purpose,'http://127.0.0.1:'+t.port+'/',t.historicalRuntime?'當前及指定歷史 runtime':'只含當前入口 runtime'])));
 let current=null,older=null,generation=0;
 function render(){
  text('manifest-status',current?'本機 manifest 內容一致（未驗證部署或身分）':'未匯入套件 manifest');
  get('manifest-summary').hidden=!current;get('diff-summary').hidden=true;
  if(current){
   text('manifest-id',current.packageId);text('manifest-environment',current.environment);
   text('manifest-scope',current.sourceScope+(current.sourceScope===ACCEPTANCE_RELEASE_ID?' · 與頁面相符':' · 與頁面不同版本'));
   text('manifest-commit',current.sourceCommit||'未有可驗證的乾淨 Git commit');
   text('manifest-config',current.configurationRevision+' · '+current.configurationSha256);
   text('manifest-size',current.files.length+' 個檔案 · '+current.totalBytes.toLocaleString('en-US')+' bytes'+(current.runtimeRetention?' · '+current.runtimeRetention.mode:' · 歷史政策'));
   get('page-list').replaceChildren(...current.pages.map(p=>row([p.page,p.bootstrap])));
   if(older){
    try{const d=compareManifests(older,current);get('diff-summary').hidden=false;text('diff-result',d.changedFiles+' 個差異檔案；'+d.protectedChanges+' 個資料、契約、覆核或 runtime 保護路徑差異。設定版本'+(d.configurationChanged?'不同':'相符')+'。僅供向前修復 PR；禁止直接回退正式歷史。')}
    catch(e){get('diff-summary').hidden=false;text('diff-result',e.message)}
   }
  }else get('page-list').replaceChildren();
 }
 function clear(){generation++;current=null;older=null;get('manifest-file').value='';get('target-file').value='';text('feedback','');render()}
 get('clear').addEventListener('click',clear);
 for(const id of ['manifest-file','target-file'])get(id).addEventListener('change',()=>{generation++;current=null;older=null;text('feedback','');render()});
 get('import').addEventListener('click',async()=>{
  const g=++generation;current=null;older=null;render();text('feedback','檢查本機 manifest…');
  try{const m=await readManifest(get('manifest-file').files?.[0],{digest}),f=get('target-file').files?.[0],o=f?await readManifest(f,{digest}):null;if(g!==generation)return;current=m;older=o;render();text('feedback','已核對 manifest 清單雜湊及環境；沒有讀取套件實際檔案，也沒有核驗 GitHub 或部署狀態。')}
  catch(e){if(g===generation)text('feedback','拒絕匯入：'+e.message)}
 });
 render();
}
if(typeof document!=='undefined')mountReleaseConsole(document);
export { readManifest, mountReleaseConsole };

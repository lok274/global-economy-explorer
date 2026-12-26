// The caller gates each explicit download against its current verified operation.
function downloadJson(value,name,indent=0){
 const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,indent)+'\n'],{type:'application/json'})),a=document.createElement('a');
 try{a.href=url;a.download=name;document.body.append(a);a.click()}
 finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
}
export {downloadJson};

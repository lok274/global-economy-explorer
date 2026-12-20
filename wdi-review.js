import {mountSimpleQuery} from "./review/simple-query.js";

// The simple lookup never requests frozen batches or loads the legacy review graph.
mountSimpleQuery();
if(new URLSearchParams(location.search).get("query")==="1"){
 document.getElementById("legacy-review").hidden=true;
}else{
 document.getElementById("legacy-review").hidden=false;
 import("./review/legacy-review.js").catch(()=>{
  document.getElementById("load-status").textContent="歷史資料工具未能載入；請重新整理。簡易數據查詢仍可使用。";
 });
}

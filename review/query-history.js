// Per-document memory only. Store completed value-bearing primary selections, never results.
const histories=new WeakMap(),LIMIT=8;
function state(doc){
 if(!histories.has(doc))histories.set(doc,{rows:[],onChange:null});
 return histories.get(doc);
}
const recentKey=p=>JSON.stringify([p.economy,p.indicator,p.period,p.from,p.to]);
function recentQueries(doc){return state(doc).rows.slice()}
function notify(s){try{s.onChange?.()}catch{/* A history display failure must not affect a successful query. */}}
function rememberRecent(doc,{economy,indicator,from,to},period){
 const s=state(doc),p=Object.freeze({economy,indicator,period,from,to}),key=recentKey(p);
 s.rows=[p,...s.rows.filter(r=>recentKey(r)!==key)].slice(0,LIMIT);notify(s);
}
function clearRecent(doc){const s=state(doc);s.rows=[];notify(s)}
function watchRecent(doc,onChange){state(doc).onChange=onChange;onChange()}
export {recentKey,recentQueries,rememberRecent,clearRecent,watchRecent};

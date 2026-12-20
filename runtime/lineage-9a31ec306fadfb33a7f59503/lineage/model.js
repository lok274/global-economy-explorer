import { createCacheStore } from "../data/repositories/cache-store.js";
import { readonlySnapshot } from "../data/repositories/readonly.js";
const POLICY='lineage-explorer-1',hex=/^[a-f0-9]{64}$/,revisions=['unchanged','added','valueChanged','missingToValue','valueToMissing','statusOrFootnoteChanged'];
const check=(condition,msg)=>{if(!condition)throw Error(msg)};
const finite=x=>x===null||Number.isFinite(x),has=(o,k)=>Object.hasOwn(o,k);
function validPin(p){return p&&typeof p.path==='string'&&/^data\/(?:imports|lineage)\/[A-Za-z0-9_.\/-]+\.json$/.test(p.path)&&p.path.split('/').every(x=>x&&x!=='.'&&x!=='..')&&hex.test(p.sha256)&&Number.isSafeInteger(p.bytes)&&p.bytes>0&&p.bytes<=8*1024*1024}
async function readPinned(pin,{base,fetcher=globalThis.fetch,digest=globalThis.crypto?.subtle,signal}={}){
 check(validPin(pin)&&digest&&base,'資料檔案路徑／摘要／驗證環境不合法');
 const root=new URL(base),url=new URL(pin.path,root);check(url.origin===root.origin&&url.pathname.startsWith(root.pathname)&&['https:','http:'].includes(url.protocol),'資料路徑超出網站範圍');
 const opts={cache:'no-store',credentials:'omit',redirect:'error',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)};
 const response=await fetcher(url.href,opts);check(response.ok&&response.body,'不能讀取資料檔案（HTTP '+response.status+'）');
 const reader=response.body.getReader(),parts=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;check(n<=pin.bytes,'資料檔案長度超出清單');parts.push(value)}}finally{await reader.cancel().catch(()=>{})}
 check(n===pin.bytes,'資料檔案大小不符');const bytes=new Uint8Array(n);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length}
 const hash=Array.from(new Uint8Array(await digest.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');check(hash===pin.sha256,'SHA-256 不符：拒絕顯示資料');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
function decodeRow(row,b,s){
 check(Array.isArray(row)&&row.length===15,'血緣資料列不合法');
 const [economyId,year,rawIndex,crossIndex,rawValue,value,countryCode,rawStatus,footnote,periodStart,periodEnd,periodBasis,membershipSetId,grade,revision]=row;
 check(b.economies.includes(economyId)&&Number.isInteger(year)&&year>=b.firstYear&&year<=b.lastYear&&Number.isInteger(rawIndex)&&rawIndex>=0&&rawIndex<s.counts.total&&(crossIndex===null||Number.isInteger(crossIndex)&&crossIndex>=0&&crossIndex<s.counts.total)&&finite(rawValue)&&finite(value)&&(rawValue===null?null:rawValue*s.factor)===value,'血緣資料列身分或轉換不符');
 check((s.crosscheck?crossIndex!==null:crossIndex===null)&&grade===(rawValue===null?'C':crossIndex===null?'B':'A'),'同來源複查／品質級別不符');
 check(typeof countryCode==='string'&&typeof rawStatus==='string'&&typeof footnote==='string'&&/^\d{4}-\d\d-\d\d$/.test(periodStart)&&/^\d{4}-\d\d-\d\d$/.test(periodEnd)&&['calendar','fiscal'].includes(periodBasis),'期間／原始欄位不合法');
 check(b.revision?revision&&revisions.includes(revision.kind)&&finite(revision.previousRaw)&&finite(revision.previousValue)&&(revision.kind==='added'?revision.priorId===null:typeof revision.priorId==='string'):revision===null,'修訂證明不合法');
 const suffix=b.source.version+'.'+s.code+'.'+economyId+'.'+year,id='OBS.'+suffix,citationId='CIT.'+suffix;
 const state=has(s.lifecycle,id)?s.lifecycle[id]:{state:'draft',trail:[],signals:[],claims:[]};
 return {id,citationId,economyId,year,rawIndex,crossIndex,rawValue,value,countryCode,rawStatus,footnote,periodStart,periodEnd,periodBasis,membershipSetId,grade,revision,lifecycle:state,citation:{id:citationId,sourceRef:b.source.id,targetId:id,role:'supports',locator:b.id+'/'+s.raw.path.split('/').at(-1)+' · '+economyId+' ('+countryCode+') / '+year+' · sha256:'+s.raw.sha256,url:'https://api.worldbank.org/v2/country/'+economyId+'/indicator/'+s.code+'?source=2&date='+year+'&format=json&footnote=y'}};
}
function decodeShard(data,b,s){
 check(data?.schemaVersion==='1.0.0'&&data.policyVersion===POLICY&&data.batchId===b.id&&data.sourceVersion===b.source.version&&data.seriesCode===s.code&&Array.isArray(data.rows)&&data.rows.length===s.counts.total,'血緣分區版本或記錄數不符');
 const rows=data.rows.map(r=>decodeRow(r,b,s)),unique=new Set(rows.map(r=>r.id));check(unique.size===rows.length&&new Set(rows.map(r=>r.rawIndex)).size===rows.length&&(!s.crosscheck||new Set(rows.map(r=>r.crossIndex)).size===rows.length)&&rows.filter(r=>r.rawValue===null).length===s.counts.missing,'血緣分區重複或缺失數不符');
 return readonlySnapshot(rows);
}
function createLineageRepository(options){
 const cache=createCacheStore({capacity:2,ttlMs:300000});
 return {load:(b,s)=>cache.load(s.shard.path,[s.shard.sha256],async()=>decodeShard(await readPinned(s.shard,options),b,s),['lineage']),clear:()=>cache.invalidate(['lineage'])};
}
function matches(rows,{economy='',year='',status='',query=''}={}){
 const q=query.trim().toLowerCase();return rows.filter(r=>(!economy||r.economyId===economy)&&(!year||String(r.year)===String(year))&&(!status||(status==='missing'?r.value===null:status==='values'?r.value!==null:r.lifecycle.state===status))&&(!q||[r.id,r.citationId,r.economyId,String(r.year)].some(v=>v.toLowerCase().includes(q))));
}
function verifyRawRow(data,r,s,cross=false){
 const i=cross?r.crossIndex:r.rawIndex;
 check(i!==null&&Array.isArray(data?.[1])&&data[1][i],'找不到指定 JSON 陣列位置');
 const row=data[1][i];check(row.indicator?.id===s.code&&row.countryiso3code===r.economyId&&Number(row.date)===r.year&&row.value===r.rawValue&&row.obs_status===r.rawStatus&&(cross||row.country?.id===r.countryCode&&(row.footnote??'')===r.footnote),'原始記錄定位／數值／狀態不符');return row;
}
function trace(b,s,r,index){
 const nodes=[],edges=[],node=(id,type,label,trust,detail)=>{if(!nodes.some(n=>n.id===id))nodes.push({id,type,label,trust,detail});return id},edge=(from,to,relation)=>edges.push({from,to,relation});
 const src=node(b.source.id,'Source',b.source.publisher+' · '+b.source.version,'draft-contract',b.source.url);
 const meta=node(s.metadata.path,'Metadata',s.code+' 元資料','pinned-snapshot',s.metadata.sha256);
 const raw=node(s.raw.path+'#/'+[1,r.rawIndex].join('/'),'Raw record','原始 JSON /1/'+r.rawIndex,'pinned-snapshot',s.raw.sha256);
 const transform=node(r.id+':transform','Transformation','乘數 '+s.factor,'contract-derived',s.rawUnit+' → '+s.unit);
 const cit=node(r.citationId,'Citation','逐筆引證','draft-contract',r.citation.locator);
 const obs=node(r.id,'Observation',r.economyId+' · '+s.label+' · '+r.year,r.lifecycle.state==='active'?'active-ledger-row':r.lifecycle.state==='historical'?'historical-ledger-row':'draft-contract',String(r.value));
 edge(src,raw,'captured_as');edge(src,meta,'described_by');edge(raw,transform,'input_to');edge(meta,transform,'defines_series');edge(transform,obs,'produces_draft');edge(src,cit,'source_for_citation');edge(raw,cit,'located_by');edge(cit,obs,'supports');
 if(s.crosscheck){const c=node(s.crosscheck.path+'#/1/'+r.crossIndex,'Crosscheck','同來源第二次查詢','pinned-snapshot',s.crosscheck.sha256);edge(c,obs,'machine_rechecks')}
 if(r.revision?.priorId){const prev=node(r.revision.priorId,'Prior observation','ETL 指定基線','draft-contract',r.revision.kind);edge(prev,obs,'baseline_for')}
 for(const signal of r.lifecycle.signals){const n=node('packet:'+signal.packet,'Review packet','已登記未核驗封包','unattested',signal.status);edge(obs,n,'review_subject_of')}
 for(const t of r.lifecycle.trail){const release=index.releases.find(x=>x.id===t.releaseId);check(release,'交易引用不符');const n=node(release.id,'Release',release.kind+' · '+release.date,'locally-replayed-ledger',release.planSha256);edge(obs,n,t.action);
  if(release.review){const rev=node(release.id+':review','Review receipt','GitHub PR #'+release.review.pr+' 獨立覆核存證','locally-replayed-ledger',release.review.headSha);edge(rev,n,'review_bound_to_release')}
  const auth=node(release.id+':auth','Authorization',release.authorization.kind==='machine'?'機器品質政策核驗':'維護者授權存證','locally-replayed-ledger',String(release.authorization.kind==='machine'?release.authorization.auditSha256??'rollback':release.authorization.commentId));edge(auth,n,'authorizes_release');
  if(t.other){const other=node(t.other,'Observation version','正式替換關聯','locally-replayed-ledger',t.action);edge(t.action==='published'?other:obs,t.action==='published'?obs:other,'superseded_by')}
 }
 for(const c of r.lifecycle.claims){const n=node(c.id,'Claim','正式研究主張','active-ledger-row',c.citationIds.join(', '));edge(obs,n,'explicit_input_to_claim')}
 return readonlySnapshot({schemaVersion:'1.0.0',policyVersion:POLICY,classification:'public-staging-and-ledger-provenance',notFormalStatisticalExport:true,source:b.source,batchId:b.id,manifest:b.manifest,series:{code:s.code,raw:s.raw,metadata:s.metadata,crosscheck:s.crosscheck,draft:s.draft,factor:s.factor,unit:s.unit,rawUnit:s.rawUnit,mode:s.mode,methodologyId:s.methodologyId,scopeKey:s.scopeKey},observation:r,activeReleaseId:index.activeReleaseId,remoteAuthorityVerified:false,nodes,edges});
}
export { POLICY,readPinned,validPin,decodeRow,decodeShard,createLineageRepository,matches,verifyRawRow,trace };

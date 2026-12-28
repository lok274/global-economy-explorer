// Proposed internal objectives; sampled calendar-day reliability, never contractual SLA or uptime.
const POLICY_VERSION='service-reliability-v1';
const MONITOR_POLICY='observability-1.0.0';
const WINDOWS=Object.freeze([7,30]);
const OBJECTIVES=Object.freeze([
 {id:'delivery',label:'發布與交付完整性',targetBps:9500,rules:['pipeline.baseline','pipeline.runtime','pipeline.regression','pipeline.release','pipeline.changes']},
 {id:'quality',label:'資料品質與引證',targetBps:9500,rules:['quality.grid','quality.values','quality.recheck','schema.contract','citation.integrity','citation.lineage']},
 {id:'upstream',label:'WDI 來源探測',targetBps:9000,rules:['source.availability','schema.live']},
 {id:'freshness',label:'資料更新與覆蓋',targetBps:9000,rules:['freshness.retrieval','freshness.upstream','coverage.regression']},
 {id:'governance',label:'安全及發布治理',targetBps:9500,rules:['security.preflight','publication.integrity','publication.authority']}
].map(x=>Object.freeze({...x,rules:Object.freeze([...x.rules])})));
const REQUIRED_RULES=Object.freeze([...new Set(OBJECTIVES.flatMap(x=>x.rules))].sort());
const DAY_MS=86400000;
const MAX_SAMPLES=500,MAX_INPUT_BYTES=256*1024,MAX_TOTAL_BYTES=32*1024*1024;
const STATUSES=Object.freeze(['pass','warn','fail','unknown','na','missing']);
const DAY_STATES=Object.freeze(['good','bad','unknown']);
const NEED=(ok,message)=>{if(!ok)throw Error(message)};
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const hash=(x,len=64)=>typeof x==='string'&&x.length===len&&/^[a-f0-9]+$/.test(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const utc=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&utc(x+'T00:00:00.000Z');
export { POLICY_VERSION,MONITOR_POLICY,WINDOWS,OBJECTIVES,REQUIRED_RULES,DAY_MS,MAX_SAMPLES,MAX_INPUT_BYTES,MAX_TOTAL_BYTES,STATUSES,DAY_STATES,NEED,exact,hash,positive,utc,date };

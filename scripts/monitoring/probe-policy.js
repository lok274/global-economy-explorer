// Fixed, Node-only monitoring policy. ETL extraction/publication policy is not replaced.
const LEGACY_VERSION='wdi-source-resilience-v1';
const POLICY=Object.freeze({version:'wdi-source-resilience-v2',timeoutMs:15000,attempts:3,budgetMs:180000,minRetryWindowMs:5000,backoffMs:Object.freeze([1000,2000]),maxRetryAfterMs:5000,maxPayloadBytes:8*1024*1024,maxReportBytes:128*1024});
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
function options({timeoutMs=POLICY.timeoutMs,attempts=POLICY.attempts,budgetMs=POLICY.budgetMs}={}){
 for(const [v,max] of [[timeoutMs,POLICY.timeoutMs],[attempts,POLICY.attempts],[budgetMs,POLICY.budgetMs]])need(Number.isSafeInteger(v)&&v>=1&&v<=max,'Probe override exceeds policy');
 return {timeoutMs,attempts,budgetMs};
}
const CODES=Object.freeze(['OK','TIMEOUT','NETWORK_ERROR','RATE_LIMITED','HTTP_5XX','HTTP_4XX','HTTP_UNEXPECTED','REDIRECT_REJECTED','INVALID_JSON','PAYLOAD_LIMIT','EMPTY_RESPONSE','BUDGET_EXCEEDED','SCHEMA_MISMATCH','SOURCE_VERSION_DRIFT','UNKNOWN']);
const RETRYABLE=Object.freeze(['TIMEOUT','NETWORK_ERROR','RATE_LIMITED','HTTP_5XX']);
module.exports={POLICY,LEGACY_VERSION,options,CODES,RETRYABLE,need};

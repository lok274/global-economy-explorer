// Classify only bounded locally generated diagnostics; never expose raw error text or URLs.
const {POLICY}=require('./probe-policy');
function statusCode(status){
 if(status===429)return 'RATE_LIMITED';
 if(status>=500&&status<=599)return 'HTTP_5XX';
 if(status>=400&&status<=499)return 'HTTP_4XX';
 if(status>=300&&status<=399)return 'REDIRECT_REJECTED';
 return null;
}
function classify(error,httpStatus,signal){
 const status=statusCode(httpStatus);if(status)return status;
 const cause=error?.cause??error;
 if(signal?.aborted||['TimeoutError','AbortError'].includes(cause?.name)||['ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT'].includes(cause?.cause?.code??cause?.code))return 'TIMEOUT';
 if(cause?.code==='REDIRECT_REJECTED'||/redirect/i.test(String(cause?.cause?.message??'')))return 'REDIRECT_REJECTED';
 if(cause?.code==='INVALID_JSON'||/^Invalid JSON:/.test(cause?.message??''))return 'INVALID_JSON';
 if(cause?.message==='API response exceeded 8 MiB')return 'PAYLOAD_LIMIT';
 if(cause?.message==='Empty HTTP response')return 'EMPTY_RESPONSE';
 if(httpStatus!==null&&(httpStatus<200||httpStatus>=300))return 'HTTP_UNEXPECTED';
 return 'NETWORK_ERROR';
}
function retryDelay(code,attempt,retryAfter,now=Date.now()){
 const base=POLICY.backoffMs[attempt-1]??0;
 if(code!=='RATE_LIMITED'&&code!=='HTTP_5XX')return base;
 // If the server asks us to wait longer than the policy allows, stop rather than retry early.
 if(typeof retryAfter!=='string'||retryAfter.length>128)return base;
 const numeric=/^\d+$/.test(retryAfter);
 const secs=numeric?Number(retryAfter)*1000:Date.parse(retryAfter)-now;
 if(numeric&&!Number.isFinite(secs))return null;
 if(!Number.isFinite(secs)||secs<0)return base;
 const requested=Math.max(base,Math.ceil(secs));
 return requested<=POLICY.maxRetryAfterMs?requested:null;
}
module.exports={classify,statusCode,retryDelay};

// High-confidence known credential shapes, not a DLP guarantee. Never return matched values.
const patterns=[
 ['private-key-marker',/-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
 ['github-token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{30,255})\b/],
 ['aws-access-key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['google-api-key',/\bAIza[0-9A-Za-z_-]{35}\b/],
 ['slack-token',/\bxox[baprs]-[A-Za-z0-9-]{15,200}\b/],
 ['stripe-secret',/\b(?:sk_live_|rk_live_)[A-Za-z0-9]{16,200}\b/],
 ['credentialed-url',/\bhttps?:\/\/[^\s/@:]+:[^\s/@]+@[^\s/]+/i]
];
function credentialSignals(text){
 if(typeof text!=='string')throw Error('Credential scan accepts text only');
 return patterns.filter(([,pattern])=>pattern.test(text)).map(([id])=>id);
}
// Stage 95: exact, invocation-local reuse of clean runtime body checks only.
// Size is only a candidate index. Never cache findings, invalid text or a
// caller-owned mutable buffer; no raw content, results or metadata survive a scan.
const MAX_ENTRIES=1024,MAX_BYTES=16*1024*1024,MAX_GROUP=128,MAX_GROUP_BYTES=1024*1024;
function createPublicTextScanner(){
 const bySize=new Map(),decoder=new TextDecoder('utf-8',{fatal:true});let entries=0,bytes=0;
 return (body,runtime=false)=>{
  if(!Buffer.isBuffer(body)||body.length>32*1024*1024)throw Error('invalid bytes');
  const bucket=runtime?bySize.get(body.length):null;
  if(bucket)for(const prior of bucket)if(prior.equals(body))return {text:null,rules:[],reused:true};
  const text=decoder.decode(body);
  if(text.includes('\0'))throw Error('binary');
  const rules=credentialSignals(text),count=bucket?.length||0;
  if(runtime&&rules.length===0&&entries<MAX_ENTRIES&&bytes+body.length<=MAX_BYTES&&count<MAX_GROUP&&(count+1)*body.length<=MAX_GROUP_BYTES){
   const copy=Buffer.from(body);
   if(bucket)bucket.push(copy);else bySize.set(body.length,[copy]);
   entries++;bytes+=body.length;
  }
  return {text,rules,reused:false};
 };
}
function assertPublicText(text){if(credentialSignals(text).length)throw Error('Public content contains a credential-shaped value; remove it, review privately, and rotate if exposed');}
module.exports={credentialSignals,assertPublicText,createPublicTextScanner};

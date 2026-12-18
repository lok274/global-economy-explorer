// Invoke only from trusted gh-pages workflow; no git/publish/write scope.
const fs=require('node:fs'),path=require('node:path');
const {makeGitHubReader,attestReview}=require('./review/github-attestation');
async function main(){
  const [pr,packetPath,out,...rest]=process.argv.slice(2);
  if(!/^\d+$/.test(pr||'')||!packetPath||!out||rest.length)throw Error('Usage: wdi-review-attest.js PR_NUMBER PACKET_PATH OUTPUT_JSON');
  if(process.env.GITHUB_REF!=='refs/heads/gh-pages')throw Error('Run only on trusted gh-pages');
  const repo=process.env.GITHUB_REPOSITORY,baseSha=process.env.GITHUB_SHA,reader=makeGitHubReader({repo,token:process.env.GITHUB_TOKEN});
  const result=await attestReview({repo,prNumber:Number(pr),packetPath,baseSha,reader});
  // Explicit output location supplied by trusted workflow; no writes to review submissions/formal registry.
  fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  console.log('GitHub account attestation verified for PR #'+result.attestation.pullRequest+', head '+result.attestation.headSha+'. No formal publication.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});

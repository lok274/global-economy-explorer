// Trusted base-branch tool. Read the PR packet as data; NEVER execute code from a PR.
// Authentication means GitHub confirms an authorized distinct account approved the exact commit.
// It does not mean GitHub independently verified statistical content.
const {packetLimit,gitBlobSha,requireOk,validatePacket}=require('./packet');
const {isReviewerPermission}=require('../security/access');
const repoPattern=/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/,shaPattern=/^[a-f0-9]{40}$/;
const packetPathPattern=/^review-submissions\/[A-Za-z0-9][A-Za-z0-9._-]{0,159}\.json$/;
const user=a=>a?.type==='User'&&Number.isSafeInteger(a.id)&&a.id>0&&typeof a.login==='string';
const sameRepo=(a,b)=>typeof a==='string'&&a.toLowerCase()===b.toLowerCase();
const sameLogin=(a,b)=>typeof a==='string'&&a.toLowerCase()===b.toLowerCase();
function checkPr(p,{repo,prNumber,baseSha}){
  requireOk(p?.number===prNumber&&p.state==='open'&&!p.draft&&p.base?.ref==='gh-pages'&&sameRepo(p.base?.repo?.full_name,repo)&&sameRepo(p.head?.repo?.full_name,repo),'Review PR must be open, non-draft, same repository, targeting gh-pages');
  requireOk(shaPattern.test(p.head.sha)&&shaPattern.test(p.base.sha)&&p.base.sha===baseSha,'PR is not based on trusted current release; refresh/review exact head again');
  requireOk(user(p.user),'PR submitter must be a real GitHub User account');
}
function latestDecisiveReviews(reviews){
  requireOk(Array.isArray(reviews),'Invalid review list');
  const map=new Map();
  for(const r of reviews){
    if(!['APPROVED','CHANGES_REQUESTED','DISMISSED'].includes(r.state)||!user(r.user))continue;
    const t=Date.parse(r.submitted_at);requireOk(Number.isFinite(t)&&Number.isSafeInteger(r.id),'Malformed decisive review');
    const prior=map.get(r.user.id);
    if(!prior||t>Date.parse(prior.submitted_at)||t===Date.parse(prior.submitted_at)&&r.id>prior.id)map.set(r.user.id,r);
  }
  return [...map.values()];
}
function matchApproval(pr,packet,inspection,reviews,now){
  const latest=latestDecisiveReviews(reviews),matches=latest.filter(r=>sameLogin(r.user.login,packet.reviewerLogin));
  requireOk(matches.length===1,'No unique decisive review by packet account');
  const r=matches[0];
  requireOk(r.state==='APPROVED'&&r.commit_id===pr.head.sha,'Packet reviewer has not approved this exact head commit, or approval is withdrawn');
  requireOk(r.user.id!==pr.user.id&&!sameLogin(r.user.login,pr.user.login),'PR submitter cannot attest own packet');
  requireOk(['OWNER','MEMBER','COLLABORATOR'].includes(r.author_association),'Approval must come from repository owner/member/collaborator');
  requireOk(Date.parse(r.submitted_at)>=Date.parse(inspection.lastRecordedAtUtc)&&Date.parse(r.submitted_at)<=+now,'Approval predates review events or is in future');
  requireOk(!latest.some(x=>x.state==='CHANGES_REQUESTED'&&['OWNER','MEMBER','COLLABORATOR'].includes(x.author_association)),'An authorized reviewer has outstanding requested changes');
  return r;
}
function makeGitHubReader({repo,token,fetcher=globalThis.fetch}){
  requireOk(repoPattern.test(repo)&&typeof token==='string'&&token.length>0,'Trusted GitHub repository and read-only token required');
  const base='https://api.github.com/repos/'+repo;
  async function request(suffix,accept='application/vnd.github+json',max=8*1024*1024){
    requireOk(typeof suffix==='string'&&suffix.startsWith('/')&&!suffix.includes('\n'),'Invalid API route');
    const res=await fetcher(base+suffix,{headers:{Accept:accept,Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal:AbortSignal.timeout(30000)});
    requireOk(res.ok,'GitHub API read failed: HTTP '+res.status);
    requireOk(res.body,'Empty GitHub response');
    const reader=res.body.getReader(),chunks=[];let length=0;
    try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;requireOk(length<=max,'GitHub response exceeds size limit');chunks.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}
    const bytes=Buffer.concat(chunks);return {bytes,more:/rel="next"/.test(res.headers.get('link')||'')};
  }
  async function json(suffix){const r=await request(suffix);return JSON.parse(r.bytes.toString('utf8'))}
  async function list(suffix){
    const out=[];
    for(let page=1;page<=30;page++){
      const r=await request(suffix+'?per_page=100&page='+page);
      const arr=JSON.parse(r.bytes.toString('utf8'));requireOk(Array.isArray(arr),'Expected GitHub list');out.push(...arr);
      if(!r.more&&arr.length<100)return out;
      if(!r.more)return out;
    }
    throw Error('GitHub pagination exceeds safe limit');
  }
  return {json,list,raw:async suffix=>(await request(suffix,'application/vnd.github.raw+json',packetLimit)).bytes,rawLedger:async sha=>{requireOk(shaPattern.test(sha),'Invalid ledger base SHA');return (await request('/contents/data/publication-ledger.json?ref='+sha,'application/vnd.github.raw+json',32*1024*1024)).bytes}};
}
async function attestReview({repo,prNumber,packetPath,baseSha,reader,now=new Date(),validator=validatePacket}){
  requireOk(repoPattern.test(repo)&&Number.isSafeInteger(prNumber)&&prNumber>0&&packetPathPattern.test(packetPath)&&shaPattern.test(baseSha),'Invalid PR attestation inputs');
  requireOk(now instanceof Date&&Number.isFinite(+now),'Invalid attestation time');
  const pr=await reader.json('/pulls/'+prNumber);checkPr(pr,{repo,prNumber,baseSha});
  requireOk(pr.changed_files===1,'Review PR must contain ONLY one new review packet (no code or publication changes)');
  const files=await reader.list('/pulls/'+prNumber+'/files');
  requireOk(files.length===1&&files[0].filename===packetPath&&files[0].status==='added'&&shaPattern.test(files[0].sha),'Requested packet must be the only newly added PR file');
  const suffix='/contents/'+packetPath.split('/').map(encodeURIComponent).join('/')+'?ref='+pr.head.sha;
  const bytes=await reader.raw(suffix);
  requireOk(bytes.length<=packetLimit&&gitBlobSha(bytes)===files[0].sha,'Packet bytes do not match exact reviewed commit');
  const validation=await validator(bytes,now);
  requireOk(validation.packet.events.length>0,'Empty packet has no decisions to attest');
  const approval=matchApproval(pr,validation.packet,validation.inspection,await reader.list('/pulls/'+prNumber+'/reviews'),now);
  const permission=await reader.json('/collaborators/'+encodeURIComponent(approval.user.login)+'/permission');
  requireOk(user(permission.user)&&permission.user.id===approval.user.id&&isReviewerPermission(permission.permission),'Reviewer must currently have repository write/maintain/admin permission');
  // Re-read PR, approval and permission before producing a time-scoped result.
  const finalPr=await reader.json('/pulls/'+prNumber);checkPr(finalPr,{repo,prNumber,baseSha});
  requireOk(finalPr.head.sha===pr.head.sha&&finalPr.user.id===pr.user.id&&finalPr.changed_files===1,'PR changed during attestation');
  const finalApproval=matchApproval(finalPr,validation.packet,validation.inspection,await reader.list('/pulls/'+prNumber+'/reviews'),now);
  requireOk(finalApproval.id===approval.id,'Approval changed during attestation; rerun');
  const finalPermission=await reader.json('/collaborators/'+encodeURIComponent(approval.user.login)+'/permission');
  requireOk(user(finalPermission.user)&&finalPermission.user.id===approval.user.id&&finalPermission.permission===permission.permission,'Reviewer permission changed during attestation; rerun');
  return {...validation.report,identityVerified:true,approvedForFormalUse:false,attestation:{
    kind:'github-pr-review',repository:repo,pullRequest:prNumber,baseSha,headSha:pr.head.sha,packetPath,packetGitBlobSha:files[0].sha,
    reviewerLogin:approval.user.login,reviewerId:approval.user.id,reviewId:approval.id,approvedAt:approval.submitted_at,reviewerPermission:permission.permission,prSubmitter:pr.user.login,checkedAtUtc:now.toISOString()
  },blockers:['This is a time-scoped identity and packet attestation only; review may be dismissed or PR changed later. Re-verify before formal release.','Independent formal release authorization and approved comparison mappings are still required.',...(validation.report.decisions.mappingBlocked?['Candidate observations lack approved comparison mappings.']:[])]};
}
module.exports={makeGitHubReader,attestReview,matchApproval,latestDecisiveReviews};

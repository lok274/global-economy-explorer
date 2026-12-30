// Deliberately lazy. Uses the existing staging repository and canonical quality model.
import { createStagingRepositoryForBatch,listWdiBatches } from "../data/repositories/staging.js";
import { createQualityReviewModel,inspectReviewPacket,QUALITY_POLICY_VERSION,MAX_PACKET_BYTES } from "../data/quality-review.js";
import { queueEntry,matchesPublication } from "./model.js";
import { PUBLICATION_STATE } from "../data/publication-state.js";
import { GOVERNANCE_SUMMARY } from "../data/governance/overview.js";
async function loadBatch(batch,{storage}={}){
 if(!matchesPublication(GOVERNANCE_SUMMARY.overview,PUBLICATION_STATE))throw Error('批次對照資料與治理總覽版本不符');
 const entry=listWdiBatches().find(e=>e.id===batch.id&&e.manifestSha256===batch.manifestSha256);
 if(!entry)throw Error('控制台與登記批次版本不符');
 const {manifest,stage,context}=await createStagingRepositoryForBatch(batch.id).readWdiBatch();
 const model=createQualityReviewModel({manifest,stage,context},entry);
 if(model.key.sourceVersion!==batch.sourceVersion||Object.keys(model.counts).some(k=>model.counts[k]!==batch.quality[k]))throw Error('控制台品質摘要與重新驗證快照不符');
 let local=null,localMessage='本機未有覆核封包（不代表 GitHub 無待審 PR）';
 try{
  const store=storage??globalThis.localStorage;
  const raw=store.getItem('gese.review.'+QUALITY_POLICY_VERSION+'.'+entry.manifestSha256);
  if(raw){if(new TextEncoder().encode(raw).length>MAX_PACKET_BYTES)throw Error('封包過大');local=inspectReviewPacket(model,JSON.parse(raw));localMessage='已讀本機未驗證覆核草稿；未上傳，非正式批准'}
 }catch{localMessage='本機覆核草稿不可讀或不合格；未修改或清除'}
 const rows=model.rows.map(o=>queueEntry(batch,model.quality(o.id),local?.status(o.id)||'pending'));
 return {model,manifest,rows,localMessage};
}
export {loadBatch};

import { evidenceContext } from "../evidence-contracts.js";
import { compileVersionedEvidence } from "../evidence-version-router.js";
import { createWdiStagingProvider, WDI_STAGING_BASE } from "../providers/wdi-staging.js";
import { WDI_BATCHES } from "../wdi-batch-catalog.js";
import { buildWdiCoreDraft } from "../wdi-core-staging.js";
import { readonlySnapshot } from "./readonly.js";
import { createCacheStore } from "./cache-store.js";

// Independent asynchronous read API; validates but never publishes.
function createStagingRepository(provider=createWdiStagingProvider()){
  const inFlight=createCacheStore({capacity:1,retain:false});
  return Object.freeze({assetBase:provider.assetBase||WDI_STAGING_BASE,readWdiBatch(){return inFlight.load('batch',[],async()=>{
    const {manifest,inputs}=await provider.readBatch();
    const context=evidenceContext(),stage=buildWdiCoreDraft(manifest,inputs,context);
    const projection=compileVersionedEvidence(stage.bundle,context);
    if(!projection.valid||Object.values(projection.observations).flat().length||projection.sources.length||projection.citations.length||projection.claims.length)throw Error('草稿資料契約不合格或誤進發布投影。');
    return readonlySnapshot({manifest,stage,context});
  });}});
}
function listWdiBatches(){return WDI_BATCHES;}
function createStagingRepositoryForBatch(batchId){return createStagingRepository(createWdiStagingProvider({batchId}));}
export { createStagingRepository, createStagingRepositoryForBatch, listWdiBatches };

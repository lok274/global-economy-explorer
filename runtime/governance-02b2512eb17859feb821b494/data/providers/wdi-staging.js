import { WDI_BATCHES } from "../wdi-batch-catalog.js";
// Snapshot transport, restricted to a compiled, pinned registered draft. No publication capability.
const WDI_STAGING_BASE='data/imports/wdi-core-001/';
function createWdiStagingProvider({fetcher=globalThis.fetch,digest=globalThis.crypto?.subtle,batchId=WDI_BATCHES[0].id}={}){
  const entry=WDI_BATCHES.find(b=>b.id===batchId);
  if(!entry)throw Error("未知待覆核批次。");
  const base="data/imports/"+entry.folder+"/";
  async function pinned(file,expected){
    if(typeof file!=='string'||!/^(?:(?:metadata|crosscheck)\/)?[A-Za-z0-9.-]+\.json$/.test(file)||file.includes('..'))throw Error('來源快照路徑不合法。');
    const res=await fetcher(base+file,{cache:'no-store'});if(!res.ok)throw Error('不能讀取 '+file);
    const bytes=await res.arrayBuffer();
    const hash=Array.from(new Uint8Array(await digest.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
    if(hash!==expected)throw Error('SHA-256 不符：'+file);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  return Object.freeze({assetBase:base,async readBatch(){
    if(!digest)throw Error('需要 HTTPS 安全環境驗證 SHA-256。');
    const manifest=await pinned('manifest.json',entry.manifestSha256);
    if(manifest.batchId!==entry.id)throw Error('批次識別不符。');
    if(manifest.etlVersion)await pinned('metadata/source-after.json',manifest.sourceMetadataAfterSha256);
    const inputs={source:await pinned(manifest.sourceMetadataPath,manifest.sourceMetadataSha256),raw:{},metadata:{},crosscheck:{}};
    await Promise.all(manifest.series.map(async s=>{
      const [raw,meta,cross]=await Promise.all([pinned(s.rawPath,s.rawSha256),pinned(s.metadataPath,s.metadataSha256),s.crosscheck?pinned(s.crosscheck.path,s.crosscheck.sha256):Promise.resolve(null)]);
      inputs.raw[s.code]=raw;inputs.metadata[s.code]=meta;if(cross)inputs.crosscheck[s.code]=cross;
    }));
    return {manifest,inputs};
  }});
}
export { createWdiStagingProvider, WDI_STAGING_BASE };

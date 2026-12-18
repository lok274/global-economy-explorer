// Snapshot transport, restricted to the known staging batch. No publication capability.
const WDI_STAGING_BASE='data/imports/wdi-core-001/';
function createWdiStagingProvider({fetcher=globalThis.fetch,digest=globalThis.crypto?.subtle}={}){
  async function pinned(file,expected){
    if(typeof file!=='string'||!/^(?:(?:metadata|crosscheck)\/)?[A-Za-z0-9.]+\.json$/.test(file)||file.includes('..'))throw Error('來源快照路徑不合法。');
    const res=await fetcher(WDI_STAGING_BASE+file,{cache:'no-store'});if(!res.ok)throw Error('不能讀取 '+file);
    const bytes=await res.arrayBuffer();
    const hash=Array.from(new Uint8Array(await digest.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
    if(hash!==expected)throw Error('SHA-256 不符：'+file);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  return Object.freeze({async readBatch(){
    if(!digest)throw Error('需要 HTTPS 安全環境驗證 SHA-256。');
    const res=await fetcher(WDI_STAGING_BASE+'manifest.json',{cache:'no-store'});
    if(!res.ok)throw Error('不能讀取待覆核批次 manifest。');
    const manifest=await res.json();
    const inputs={source:await pinned(manifest.sourceMetadataPath,manifest.sourceMetadataSha256),raw:{},metadata:{},crosscheck:{}};
    await Promise.all(manifest.series.map(async s=>{
      const [raw,meta,cross]=await Promise.all([pinned(s.rawPath,s.rawSha256),pinned(s.metadataPath,s.metadataSha256),s.crosscheck?pinned(s.crosscheck.path,s.crosscheck.sha256):Promise.resolve(null)]);
      inputs.raw[s.code]=raw;inputs.metadata[s.code]=meta;if(cross)inputs.crosscheck[s.code]=cross;
    }));
    return {manifest,inputs};
  }});
}
export { createWdiStagingProvider, WDI_STAGING_BASE };

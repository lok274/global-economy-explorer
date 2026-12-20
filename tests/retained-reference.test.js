// A small read-only guard for the already-published five reference rows.
// No data fetching, qualification, signing or publication is performed.
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const {root,reachableModuleGraph}=require('../scripts/site-manifest');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(root,p));
const digest=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
(async()=>{
 assert.equal(digest('data/reference-publication-ledger.json'),'7bfcda4eeb1b7efa7737fbdb5864255a1d60f115e3c83e32dba16bc11e4969a0');
 assert.equal(digest('data/reference-publication.js'),'8def48220333100b7691d44d3a8f891f2bc0e35f1f7091d7ece72ba18e4fe45c');
 const ledger=JSON.parse(read('data/reference-publication-ledger.json'));
 const {loadReferenceView,LABEL}=await import('../governance/reference-view.js');
 const ref=loadReferenceView();
 assert.equal(ref.valid,true);assert.equal(ref.rows.length,5);assert.equal(ref.activeId,ledger.transactions.at(-1).id);
 assert.deepEqual(ref.rows.map(r=>r.id).sort(),[...ledger.transactions.at(-1).plan.selectedIds].sort());
 assert.ok(ref.rows.every(r=>r.label===LABEL&&Number.isFinite(r.value)&&r.sourceUrl.startsWith('https://api.worldbank.org/')));
 for(const entry of ['app/core/bootstrap.js','wdi-review.js']){
   assert.ok(!reachableModuleGraph(entry).some(f=>f.includes('reference-publication')||f.includes('reference-view')));
 }
 assert.ok(reachableModuleGraph('governance/console.js').includes('governance/reference-view.js'));
 console.log('Retained reference: 5 unchanged rows, unchanged ledger, read-only isolated display.');
})().catch(e=>{console.error(e);process.exitCode=1});

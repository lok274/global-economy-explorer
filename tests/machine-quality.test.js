const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),m=require('../scripts/publication/machine-quality'),packet=require('../scripts/review/packet');
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const result=await m.audit();
 assert.deepEqual(result.counts,{selected:13,rawMatched:13,normalizationMatched:13,citationMatched:13,secondValueStatusMatched:13,blankStatus:13,eligible:0});
 assert.equal(result.publicationAllowed,false);
 assert.ok(result.rows.every(r=>r.classification==='unspecified'&&!r.eligible));
 assert.deepEqual(result,await m.audit());
 await assert.rejects(()=>p.replay({schemaVersion:'1.0.0',transactions:[{}]}),/retired release policy/);
 for(const name of ['authorize','apply','ai-prepare','ai-apply','preview','rollback-apply','verify-authority']){
  assert.equal(p[name],undefined);
  const v=spawnSync(process.execPath,['scripts/wdi-publication.js',name],{cwd:p.root,encoding:'utf8'});assert.notEqual(v.status,0);assert.match(v.stderr,/Retired command/);
 }
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'retired-submission-'));
 try{fs.writeFileSync(path.join(dir,'packet.json'),'{}');await assert.rejects(()=>packet.validateSubmissions(dir),/retired/)}finally{fs.rmSync(dir,{recursive:true,force:true})}
 assert.deepEqual(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Machine quality: exact 13-row replay, no publication, retired commands and submission rejection verified.');
})().catch(e=>{console.error(e);process.exitCode=1});

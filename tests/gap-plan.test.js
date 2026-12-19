// Stage 38: only gaps from genuine, complete selected-input audits; no state/authority writes.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {readModel}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
(async()=>{
 const {createReviewPlan,readReviewPlan,MAX_PLAN_BYTES}=await import('../review/plan-model.js');
 const {reconcileWorklists,isVerifiedAuditFor}=await import('../review/worklist-audit-model.js');
 const {createGapPlan,createGapHandoff,gapEligibility,GROUP_SIZES}=await import('../review/gap-plan-model.js');
 const paths=['data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js',...['reported','estimate','forecast'].map(x=>'data/partitions/published/'+x+'.js')],original=paths.map(p=>fs.readFileSync(p));
 const m=await readModel('WDI-CORE-921E25BD81C51A40EC453299'),legacy=await readModel('WDI-CORE-001'),env='preview';
 const ids=m.rows.filter(o=>o.value!==null).slice(0,3).map(o=>o.id),a=await createReviewPlan(m,env,ids.slice(0,2)),b=await createReviewPlan(m,env,ids.slice(1));
 const file=x=>new Blob([JSON.stringify(x)]),audit=values=>reconcileWorklists(m,env,values.map(file)),r=await audit([a,b,a]),snap=JSON.stringify(r);
 eq(GROUP_SIZES,[10,20,30]);eq(r.unlisted,712);ok(gapEligibility(m,env,r).eligible);ok(isVerifiedAuditFor(m,env,r));ok(Object.isFrozen(r)&&Object.isFrozen(r.rows)&&Object.isFrozen(r.rows[0])&&Object.isFrozen(r.rows[0].slots)&&Object.isFrozen(r.inputs[0]));
 for(const size of GROUP_SIZES){
  const p=createGapPlan(m,env,r,{size}),flat=p.groups.flatMap(g=>g.observationIds);
  eq(p.selected,712);eq(p.outsideFilter,0);eq(p.auditUnlisted,712);eq(p.groups.length,Math.ceil(712/size));eq(p.groups.at(-1).observationIds.length,712%size||size);eq(flat,r.rows.filter(x=>!x.slots.length).map(x=>x.id));eq(new Set(flat).size,flat.length);ok(flat.every(id=>!ids.includes(id)));
  ok(p.groups.every((g,i)=>g.number===i+1&&g.observationIds.length<=size&&Object.isFrozen(g)&&Object.isFrozen(g.observationIds)));ok(Object.isFrozen(p)&&Object.isFrozen(p.groups));eq(p.identityVerified,false);eq(p.approvedForFormalUse,false);eq(p.coverageScope,r.coverageScope);
  for(const g of [p.groups[0],p.groups.at(-1)]){const handoff=await createGapHandoff(m,env,r,p,g.number),blob=file(handoff);ok(blob.size<=MAX_PLAN_BYTES);eq(await readReviewPlan(m,env,blob),handoff);eq(handoff.observationIds,g.observationIds);eq(handoff,await createReviewPlan(m,env,g.observationIds));eq(handoff,await createGapHandoff(m,env,r,p,g.number))}
 }
 const p=createGapPlan(m,env,r),shuffled=await audit([b,a]);
 eq(createGapPlan(m,env,shuffled),p);
 eq(JSON.stringify(r),snap);
 const code=m.rows[0].seriesCode,filtered=createGapPlan(m,env,r,{seriesCode:code,grade:'A',size:20});
 const expected=r.rows.filter(x=>!x.slots.length&&x.seriesCode===code&&x.grade==='A').map(x=>x.id);
 eq(filtered.groups.flatMap(g=>g.observationIds),expected);eq(filtered.outsideFilter,712-expected.length);
 const missing=createGapPlan(m,env,r,{grade:'C'});eq(missing.selected,3);eq(missing.groups.length,1);ok(missing.groups[0].rows.every(x=>x.grade==='C'));
 const empty=createGapPlan(m,env,r,{grade:'B'});eq(empty.groups,[]);eq(empty.selected,0);eq(empty.outsideFilter,712);await reject(()=>createGapHandoff(m,env,r,empty,1),/分組/);
 for(const opt of [{size:0},{size:31},{size:'30'},{size:11},{seriesCode:'unknown'},{grade:'D'}])throws(()=>createGapPlan(m,env,r,opt),/規劃條件/);
 for(const number of [null,0,-1,25,1.5,'1'])await reject(()=>createGapHandoff(m,env,r,p,number),/分組/);
 for(const bad of [null,structuredClone(r),await audit([a,a]),await audit([a,b,{...a,sha256:'0'.repeat(64)}]),await audit([{},{}])]){
  eq(gapEligibility(m,env,bad).eligible,false);throws(()=>createGapPlan(m,env,bad),/核對|有效清單/);await reject(()=>createGapHandoff(m,env,bad,p,1),/失效/);
 }
 for(const [model,environment] of [[m,'production'],[legacy,env]]){eq(gapEligibility(model,environment,r).eligible,false);throws(()=>createGapPlan(model,environment,r),/目前批次/);await reject(()=>createGapHandoff(model,environment,r,p,1),/失效/)}
 await reject(()=>createGapHandoff(m,env,shuffled,p,1),/失效/);await reject(()=>createGapHandoff(m,env,r,structuredClone(p),1),/失效/);
 const follow=await createGapHandoff(m,env,r,p,1),after=await audit([a,b,follow]);eq(after.covered,33);eq(after.unlisted,682);eq(after.overlap,1);
 ok(createGapPlan(m,env,after).groups.flatMap(g=>g.observationIds).every(id=>!follow.observationIds.includes(id)));
 const oldA=await createReviewPlan(legacy,env,[legacy.rows[0].id]),oldB=await createReviewPlan(legacy,env,[legacy.rows[1].id]),old=await reconcileWorklists(legacy,env,[file(oldA),file(oldB)]),oldPlan=createGapPlan(legacy,env,old,{grade:'B'});
 eq(oldPlan.selected,old.rows.filter(x=>!x.slots.length&&x.grade==='B').length);ok(oldPlan.selected>0);
 const oldExport=await createGapHandoff(legacy,env,old,oldPlan,1);eq(await readReviewPlan(legacy,env,file(oldExport)),oldExport);await reject(()=>readReviewPlan(m,env,file(oldExport)),/批次/);
 for(let i=0;i<paths.length;i++)eq(fs.readFileSync(paths[i]),original[i]);
 console.log('Coverage gap planning: '+n+' checks passed; authentic complete audit, deterministic disjoint groups, exact Stage 36 handoff, no repository writes or authority.');
})().catch(e=>{console.error(e);process.exitCode=1});

import { validateReport as monitorReport } from "../monitoring/rules.js";
import { validateManifest as recoveryManifest, validateReport as recoveryReport } from "../recovery/contract.js";
import { digestText, evidenceShape } from "./journal.js";
function iso(s){return new Date(s).toISOString()}
async function monitoringReferences(raw,{digest}={}){
 const r=monitorReport(raw),fingerprint=await digestText(JSON.stringify(r),digest);
 // Never transfer alert narrative, arbitrary URLs or supplied alert severity. Recompute from checks.
 return r.checks.filter(c=>['fail','warn','unknown'].includes(c.status)).map(c=>evidenceShape({kind:'monitor',key:'MON:'+c.id,digest:fingerprint,sourceCommit:r.commit,observedAt:iso(r.completedAt),runId:r.runId,attempt:r.attempt,snapshotId:null,status:c.status}));
}
async function recoveryReferences(manifest,report,{digest}={}){
 const m=await recoveryManifest(manifest,{digest}),r=recoveryReport(report,m),fingerprint=await digestText(JSON.stringify(r),digest);
 const refs=[['RECOVERY:rehearsal','reference-only']];
 if(r.assessment.checkpointTarget!=='within-target')refs.push(['RECOVERY:checkpoint',r.assessment.checkpointTarget]);
 if(r.assessment.restoreTarget!=='within-target')refs.push(['RECOVERY:restore',r.assessment.restoreTarget]);
 return refs.map(([key,status])=>evidenceShape({kind:'recovery',key,digest:fingerprint,sourceCommit:m.sourceCommit,observedAt:r.completedAt,runId:null,attempt:null,snapshotId:m.snapshotId,status}));
}
export { monitoringReferences, recoveryReferences };

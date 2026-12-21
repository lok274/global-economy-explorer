import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { OBJECTIVES,MAX_SAMPLES,MAX_TOTAL_BYTES,NEED } from "./policy.js";
import { evaluate,readInput } from "./engine.js";
const labels={met:'達標',breached:'已確認超標',incomplete:'未有足夠完整證據',good:'通過',bad:'不合目標',unknown:'未知'};
const pct=bps=>(bps/100).toFixed(2)+'%';
function mountServiceConsole(doc=globalThis.document,{clock=()=>new Date(),download=(name,obj)=>{const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)+'\n'],{type:'application/json'}));const a=doc.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},confirm=message=>globalThis.confirm(message)}={}){
 const $=id=>doc.getElementById(id),text=(id,value)=>{$(id).textContent=String(value)};let samples=[],assessment=null,busy=false;
 const cell=(value,tag='td')=>{const td=doc.createElement(tag);td.textContent=String(value??'—');return td};
 const rows=(id,data)=>{$(id).replaceChildren(...data.map(cells=>{const tr=doc.createElement('tr');tr.append(...cells.map(v=>cell(v)));return tr}))};
 function render(a){
  assessment=a;text('overall',labels[a.status]);text('samples',a.inWindowSamples);text('coverage',a.daysWithEvidence+' / '+a.days);text('met',a.scores.filter(s=>s.status==='met').length+' / '+a.scores.length);text('range',a.startDate+' — '+a.endDateExclusive+'（不含結束日）');text('fingerprint',ACCEPTANCE_RELEASE_ID+' / '+a.assessmentSha256);text('excluded',a.duplicates+' 重複；'+a.outsideWindow+' 窗口外');
  rows('objective-list',a.scores.map(s=>[s.label,pct(s.targetBps),s.good+' / '+s.bad+' / '+s.unknown,pct(s.lowerBps)+' – '+pct(s.upperBps),pct(s.coverageBps),s.allowedBadDays,s.budgetRemainingMin+' – '+s.budgetRemainingMax,labels[s.status]]));
  $('calendar-head').replaceChildren(cell('UTC 日期','th'),...a.scores.map(s=>cell(s.label,'th')));
  $('calendar-body').replaceChildren(...a.daysUTC.map((d,i)=>{const tr=doc.createElement('tr');tr.append(cell(d));for(const s of a.scores){const td=cell(''),span=doc.createElement('span');span.textContent=labels[s.dayStates[i]];span.className='service-'+s.dayStates[i];td.append(span);tr.append(td)}return tr}));
  rows('sample-list',a.sampleReferences.map(s=>[s.runId+' / '+s.attempt,s.commit,s.completedAt,s.reportSha256,s.sampleSha256]));
 }
 async function assess(input=samples){return evaluate(input,{endDate:$('end-date').value,days:Number($('window').value),now:clock()})}
 const run=fn=>async e=>{e?.preventDefault();if(busy)return;busy=true;try{await fn();text('feedback','完成；匯入樣本仍未核實來源身分。')}catch(err){text('feedback',err.message||'操作失敗')}finally{busy=false}};
 function invalidate(){assessment=null;text('overall','待重新分析');text('fingerprint','—');for(const id of ['samples','coverage','met','range','excluded'])text(id,'—');for(const id of ['objective-list','calendar-body','sample-list'])$(id).replaceChildren()}
 $('end-date').value=clock().toISOString().slice(0,10);$('end-date').max=$('end-date').value;$('window').value='30';
 rows('rule-list',OBJECTIVES.map(o=>[o.label,o.rules.join('、')]));
 $('end-date').addEventListener('change',invalidate);$('window').addEventListener('change',invalidate);
 $('import').addEventListener('click',run(async()=>{const files=Array.from($('files').files||[]);NEED(files.length>0&&samples.length+files.length<=MAX_SAMPLES&&files.reduce((n,f)=>n+f.size,0)<=MAX_TOTAL_BYTES,'選取 1–500 個 JSON，總量不超過 32 MiB');const added=[];for(const f of files)added.push(await readInput(f));const next=[...samples,...added],a=await assess(next);const unique=new Map(next.map(s=>[s.runId+':'+s.attempt,s]));samples=[...unique.values()];render(a);$('files').value=''}));
 $('evaluate').addEventListener('click',run(async()=>render(await assess())));
 $('export').addEventListener('click',run(()=>{NEED(assessment,'先完成目前窗口評估');download('service-level-assessment.json',assessment)}));
 $('clear').addEventListener('click',run(async()=>{if(!confirm('清空本機取樣工作區？'))throw Error('已取消');samples=[];render(await assess())}));
 // Empty initial analysis explicitly presents every day unknown, never fabricated historical samples.
 const ready=assess().then(render).catch(err=>text('feedback',err.message));
 return {ready,state:()=>({samples:samples.length,assessment})};
}
if(typeof document!=='undefined')mountServiceConsole(document);
export { mountServiceConsole };

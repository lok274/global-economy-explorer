import { FIELDS,TARIFF_FIELDS,MAX_RATE,MAX_BUDGET,parseAmount,need,fixture } from "./policy.js";
import { createAssessment,readAssessment } from "./engine.js";
import { validateBaseline,readReport } from "../performance/engine.js";
const tariffMoney=k=>k.includes('Micros')?6:k==='fixedCents'?2:0, fmtAmount=(n,d)=>String(n/10**d),integer=s=>{need(/^(?:0|[1-9][0-9]{0,12})$/.test(s),'所有用量及免費額必須明確填寫為非負整數');return Number(s)};
const labels={'over-budget':'超出預算','at-budget':'到達預算','warning':'接近預算（≥80%）','within-budget':'預算內'};

function mountFinopsConsole(doc=globalThis.document,{download=(name,obj)=>{const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)+'\n'],{type:'application/json'}));const a=doc.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}}={}){
 const $=id=>doc.getElementById(id),text=(id,v)=>{$(id).textContent=String(v)},cell=v=>{const td=doc.createElement('td');td.textContent=String(v);return td},rows=(id,values)=>{$(id).replaceChildren(...values.map(row=>{const tr=doc.createElement('tr');tr.append(...row.map(cell));return tr}))};
 let baseline,performanceReport=null,assessment=null,busy=false,revision=0;
 const fields={};const tariffNodes=[{},{}];for(const [k,label] of TARIFF_FIELDS){const tr=doc.createElement('tr');tr.append(cell(label+(tariffMoney(k)?'（貨幣）':'')));for(let i=0;i<2;i++){const td=doc.createElement('td'),input=doc.createElement('input');input.id='plan-'+i+'-'+k;input.setAttribute('aria-label',label+' 情境 '+(i===0?'A':'B'));input.inputMode=tariffMoney(k)?'decimal':'numeric';input.addEventListener('input',invalidate);tariffNodes[i][k]=input;td.append(input);tr.append(td)}$('tariff-rows').append(tr)}
 for(const [k] of FIELDS){fields[k]=$(k);fields[k].addEventListener('input',invalidate);fields[k].addEventListener('change',invalidate)}
 function source(){const p=(performanceReport??baseline)?.packages.find(x=>x.environment===$('environment').value);text('source',p?(performanceReport?'候選效能報告（來源未驗證）':'Stage 25 本機驗證套件基線')+' / '+p.sourceScope+' / '+p.capacity.packageBytes.toLocaleString('en-US')+' bytes':'未能核對基線')}
 function invalidate(){revision++;assessment=null;for(const id of ['total-a','total-b'])text(id,'待計算');for(const id of ['budget-a','budget-b','difference','fingerprint'])text(id,'—');rows('cost-rows',[]);rows('scenario-rows',[]);source()}
 function inputs(){const x={schemaVersion:'1.0.0'};for(const [k] of FIELDS)x[k]=['currency','environment'].includes(k)?fields[k].value:k==='budgetCents'?parseAmount(fields[k].value,2,MAX_BUDGET):integer(fields[k].value);x.plans=tariffNodes.map(nodes=>Object.fromEntries(TARIFF_FIELDS.map(([k])=>[k,tariffMoney(k)?parseAmount(nodes[k].value,tariffMoney(k),k==='fixedCents'?MAX_BUDGET:MAX_RATE):integer(nodes[k].value)])));return x}
 function fill(x){for(const [k] of FIELDS)fields[k].value=k==='budgetCents'?fmtAmount(x[k],2):String(x[k]);for(let i=0;i<2;i++)for(const [k] of TARIFF_FIELDS)tariffNodes[i][k].value=fmtAmount(x.plans[i][k],tariffMoney(k));invalidate()}
 function render(a){assessment=a;const {currency}=a.input,m=v=>currency+' '+(v/100).toFixed(2),b=a.scenarios[1],gb=v=>(v/1000000000).toFixed(3);for(const [i,id] of [[0,'a'],[1,'b']]){const p=b.plans[i];text('total-'+id,m(p.totalCents));text('budget-'+id,labels[p.budgetStatus]+'；剩餘 '+m(p.remainingCents))}text('difference',m(b.differenceBMinusACents));
 rows('cost-rows',[['月度固定費','fixedCents'],['傳輸費','egressCents'],['儲存費','storageCents'],['建置費','buildCents'],['總計','totalCents'],['預算餘額','remainingCents']].map(([k,v])=>[k,...b.plans.map(p=>m(p[v]))]).concat([['計費傳輸 GB',...b.plans.map(p=>gb(p.chargedEgressBytes))],['計費儲存 GB-month',...b.plans.map(p=>gb(p.chargedStorageBytes))],['計費建置分鐘',...b.plans.map(p=>p.chargedBuildMinutes)]]));
 rows('scenario-rows',a.scenarios.map(s=>[s.factorBps/100+'%',s.visits,gb(s.egressBytes),gb(s.storageBytes),...s.plans.map(p=>m(p.totalCents)+' / '+labels[p.budgetStatus])]));
 text('fingerprint','評估 SHA-256：'+a.assessmentSha256+'；本機假設，不是供應商帳單。');source()
 }
 const ready=validateBaseline({version:'performance-capacity-v2'}).then(b=>{baseline=b;source()}).catch(e=>text('feedback',e.message));
 const run=fn=>async()=>{if(busy)return;busy=true;try{await ready;need(baseline,'固定基線核對失敗');await fn()}catch(e){text('feedback',e.message||'操作失敗')}finally{busy=false}};
 $('import-performance').addEventListener('click',run(async()=>{const f=$('performance-file').files?.[0];need(f,'請選取效能報告');performanceReport=await readReport(f);invalidate();text('feedback','效能報告完整性已核對；請重新計算')}));
 $('use-baseline').addEventListener('click',run(()=>{performanceReport=null;invalidate();text('feedback','已切換固定基線')}));
 $('example').addEventListener('click',run(()=>{fill(fixture);text('feedback','虛構示範費率已填入；並非真實供應商價格')}));
 $('calculate').addEventListener('click',run(async()=>{invalidate();const rev=revision,a=await createAssessment(inputs(),performanceReport);need(rev===revision,"輸入已更改，請重新計算");render(a);text('feedback','情境計算完成；並非實際成本')}));
 $('clear').addEventListener('click',run(()=>{performanceReport=null;for(const [k] of FIELDS)fields[k].value=k==='environment'?'production':k==='currency'?'HKD':'';for(const nodes of tariffNodes)for(const [k] of TARIFF_FIELDS)nodes[k].value='';$('performance-file').value='';$('assessment-file').value='';invalidate();text('feedback','已清空')}));
 $('export').addEventListener('click',run(()=>{need(assessment,'請先完成目前情境計算');download('finops-assessment.json',assessment);text('feedback','已要求下載私人評估 JSON；不應上載至公開儲存庫')}));
 $('import-assessment').addEventListener('click',run(async()=>{const f=$('assessment-file').files?.[0];need(f,'請選取成本評估');const a=await readAssessment(f);performanceReport=a.performanceReport;fill(a.input);render(a);text('feedback','已核對及恢復私人情境；非帳單或簽章')}));
 return {ready,state:()=>({assessment,performanceReport}),fixture,tariffNodes};
}
if(typeof document!=='undefined')mountFinopsConsole(document);
export { mountFinopsConsole,fixture };

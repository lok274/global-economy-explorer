// Proposed internal triage/response targets; not on-call coverage or an SLA.
const POLICY='incident-problem-v1', MAX_EVENTS=1000, MAX_BYTES=2*1024*1024;
const SERVICES=Object.freeze(['website','data','pipeline','security','configuration','recovery','other']);
const PRIORITIES=Object.freeze([
 {id:'P1',label:'重大中斷',ackMinutes:15,resolveMinutes:240},
 {id:'P2',label:'嚴重影響',ackMinutes:60,resolveMinutes:1440},
 {id:'P3',label:'局部影響',ackMinutes:240,resolveMinutes:4320},
 {id:'P4',label:'低影響',ackMinutes:1440,resolveMinutes:10080}
].map(Object.freeze));
// Impact and urgency 1 = highest, 4 = lowest. Explicit matrix, not monitor severity.
const MATRIX=Object.freeze([['P1','P1','P2','P3'],['P1','P2','P2','P3'],['P2','P2','P3','P4'],['P3','P3','P4','P4']].map(Object.freeze));
function priority(impact,urgency){if(!Number.isInteger(impact)||!Number.isInteger(urgency)||impact<1||impact>4||urgency<1||urgency>4)throw Error('Impact/urgency must be 1–4');return MATRIX[impact-1][urgency-1]}
const high=(a,b)=>Number(a[1])<Number(b[1])?a:b;
const timestamp=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const STATES=Object.freeze({open:'待處理',investigating:'調查中',mitigated:'已緩解',resolved:'已解決',closed:'已結案',analysing:'分析中',verified:'已驗證',done:'已完成'});
const OPERATIONS=Object.freeze([
 ['incident.ack','確認事故／開始調查'],['incident.triage','重評優先級及負責人'],['incident.mitigate','記錄緩解'],['incident.resolve','記錄解決及證據'],['incident.close','事故結案'],['incident.reopen','重開事故'],
 ['problem.link','連結事故到問題'],['problem.rca','記錄／修訂根本原因及證據'],['problem.close','問題結案'],['problem.reopen','重開問題'],
 ['action.add','建立改善措施'],['action.done','記錄完成證據'],['action.verify','記錄改善驗證'],['evidence.attach','附加匯入訊號／演練參考']
]);
export { POLICY, MAX_EVENTS, MAX_BYTES, SERVICES, PRIORITIES, MATRIX, STATES, OPERATIONS, priority, high, timestamp };

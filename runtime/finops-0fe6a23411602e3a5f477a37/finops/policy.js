// User-entered tariff scenarios only. No provider claims, billing credentials, network or purchase operations.
const POLICY='finops-cost-v1',CURRENCIES=Object.freeze(['USD','HKD']),ENVIRONMENTS=Object.freeze(['production','preview','development']),FACTORS=Object.freeze([5000,10000,15000]),MAX_BYTES=2*1024*1024,MAX_RATE=100000000,MAX_BUDGET=10000000000;
const FIELDS=Object.freeze([
 ['currency','情境貨幣'],['environment','套件環境'],['budgetCents','月度預算（仙／cent）'],['visits','每月瀏覽次數假設'],['bytesPerVisit','每次瀏覽傳輸 bytes 假設'],['storageCopies','同等大小套件保存份數'],['extraStorageMB','其他持續儲存 MB'],['buildMinutes','每月建置分鐘假設']
].map(Object.freeze));
const TARIFF_FIELDS=Object.freeze([
 ['egressMicrosPerGB','傳輸（每 GB）'],['storageMicrosPerGBMonth','儲存（每 GB-month）'],['buildMicrosPerMinute','建置（每分鐘）'],['fixedCents','每月固定費用'],['freeEgressMB','每月免費傳輸 MB'],['freeStorageMB','免費儲存 MB-month'],['freeBuildMinutes','每月免費建置分鐘']
].map(Object.freeze));
const need=(ok,msg)=>{if(!ok)throw Error(msg)},exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
function parseAmount(s,places,max){need(typeof s==='string'&&new RegExp('^(?:0|[1-9][0-9]{0,10})(?:\\.[0-9]{1,'+places+'})?$').test(s),'請輸入非負十進制金額，不使用指數或貨幣符號');const [a,b='']=s.split('.'),n=Number(a)*10**places+Number(b.padEnd(places,'0'));need(int(n,0,max),'金額超出範圍');return n}
function validateInput(input){
 need(exact(input,['schemaVersion',...FIELDS.map(f=>f[0]),'plans'])&&input.schemaVersion==='1.0.0'&&CURRENCIES.includes(input.currency)&&ENVIRONMENTS.includes(input.environment),'情境欄位、貨幣或環境無效');
 for(const [k,min,max] of [['budgetCents',1,MAX_BUDGET],['visits',0,10000000],['bytesPerVisit',0,100000000],['storageCopies',1,1000],['extraStorageMB',0,1000000000],['buildMinutes',0,1000000]])need(int(input[k],min,max),'情境數值超出範圍：'+k);
 need(Array.isArray(input.plans)&&input.plans.length===2,'須填寫兩個費率情境');
 for(const p of input.plans){need(exact(p,TARIFF_FIELDS.map(f=>f[0])),'費率欄位不完整');for(const [k] of TARIFF_FIELDS)need(int(p[k],0,k.endsWith('Minute')||k.includes('Micros')?MAX_RATE:k==='fixedCents'?MAX_BUDGET:k==='freeBuildMinutes'?1000000:1000000000),'費率或免額超出範圍：'+k)}
 return input;
}
const fixture={schemaVersion:'1.0.0',currency:'HKD',environment:'production',budgetCents:20000,visits:10000,bytesPerVisit:500000,storageCopies:2,extraStorageMB:100,buildMinutes:120,plans:[{egressMicrosPerGB:1000000,storageMicrosPerGBMonth:200000,buildMicrosPerMinute:40000,fixedCents:1000,freeEgressMB:1000,freeStorageMB:0,freeBuildMinutes:0},{egressMicrosPerGB:600000,storageMicrosPerGBMonth:150000,buildMicrosPerMinute:70000,fixedCents:1500,freeEgressMB:0,freeStorageMB:100,freeBuildMinutes:20}]};
export { fixture,POLICY,CURRENCIES,ENVIRONMENTS,FACTORS,MAX_BYTES,MAX_RATE,MAX_BUDGET,FIELDS,TARIFF_FIELDS,need,exact,int,parseAmount,validateInput };

// Stage 56: manual monthly budget only; no network or durable storage.
const COST_FIELDS=Object.freeze(['hosting','api','database','domain','other']);
const AMOUNT_FIELDS=Object.freeze(['budget',...COST_FIELDS]);
const MAX_CENTS=10_000_000_000; // 100 million currency units per field

function parseMoney(value){
 if(typeof value!=='string'||!/^(?:0|[1-9][0-9]{0,8})(?:\.[0-9]{1,2})?$/.test(value))throw Error('請輸入非負金額，最多兩位小數');
 const [whole,fraction='']=value.split('.');
 const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 if(cents>MAX_CENTS)throw Error('單項金額不可超過 100,000,000');
 return cents;
}

function assessBudget(currency,amounts){
 if(!['HKD','USD'].includes(currency))throw Error('請選擇 HKD 或 USD');
 const cents=AMOUNT_FIELDS.map(key=>parseMoney(amounts[key]));
 const [budget,...costs]=cents;
 const total=costs.reduce((a,b)=>a+b,0),remaining=budget-total;
 const status=total>budget?'over':total===budget?'at':total*5>=budget*4?'near':'within';
 const usage=budget===0?null:Math.floor(total*1000/budget)/10;
 return {currency,budget,total,remaining,status,usage};
}

const statusLabels={over:'已超出預算',at:'已達預算上限',near:'接近預算上限（≥80%）',within:'在預算內'};
const formatMoney=(currency,cents)=>currency+' '+(cents/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

function mountSimpleBudget(doc=globalThis.document){
 const get=id=>doc.getElementById(id),currency=get('currency');
 const fields=Object.fromEntries(AMOUNT_FIELDS.map(key=>[key,get(key)]));
 const text=(id,value)=>{get(id).textContent=value};
 function update(){
  let missing=false,invalid=false;
  for(const key of AMOUNT_FIELDS){
   const field=fields[key],value=field.value;
   let problem='';
   if(value==='')missing=true;
   else{try{parseMoney(value)}catch(error){problem=error.message;invalid=true}}
   field.setAttribute('aria-invalid',problem?'true':'false');
   text(key+'-error',problem);
  }
  const status=get('budget-status');
  status.className='budget-status';
  for(const id of ['budget-total','cost-total','budget-remaining','budget-usage'])text(id,'—');
  if(missing||invalid){
   text('budget-status',invalid?'請修正無效金額。':'請填妥預算及各項開支；沒有開支請填 0。');
   if(invalid)status.className+=' cost-bad';
   return null;
  }
  const result=assessBudget(currency.value,Object.fromEntries(AMOUNT_FIELDS.map(key=>[key,fields[key].value])));
  text('budget-total',formatMoney(result.currency,result.budget));
  text('cost-total',formatMoney(result.currency,result.total));
  text('budget-remaining',formatMoney(result.currency,result.remaining));
  text('budget-usage',result.usage===null?'不適用（零預算）':result.usage.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})+'%');
  text('budget-status',statusLabels[result.status]);
  status.className+=' '+(result.status==='over'?'cost-bad':result.status==='within'?'cost-ok':'cost-warning');
  return result;
 }
 function clear(){
  for(const field of Object.values(fields))field.value='';
  update();
 }
 for(const field of Object.values(fields))field.addEventListener('input',update);
 currency.addEventListener('change',clear);
 get('clear').addEventListener('click',()=>{clear();fields.budget.focus()});
 update();
 return {update,clear};
}
if(typeof document!=='undefined'&&document.getElementById('simple-budget'))mountSimpleBudget();
export {COST_FIELDS,AMOUNT_FIELDS,parseMoney,assessBudget,mountSimpleBudget};

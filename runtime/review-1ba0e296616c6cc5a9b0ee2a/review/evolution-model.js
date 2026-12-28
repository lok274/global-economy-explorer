import {membersFor,rankMembers,value,outcomes,favourable} from './benchmark-model.js';

// Freeze the end-year cohort first. Missing observations never cause substitutions.
function shared(a,b,k,members){
 return members.filter(c=>Number.isFinite(value(a,k,c))&&Number.isFinite(value(b,k,c)));
}

export function position(data,k,c,common){
 if(common.length<2||!common.includes(c))return null;
 const {rows,median}=rankMembers(data,k,common);
 if(rows.length!==common.length)return null;
 const own=rows.find(r=>r.code===c);
 return {...own,year:data.year,median,gap:median===null?null:own.value-median};
}

function cohort(a,b,c,mode){
 if(a.year>=b.year||a.version!==b.version||a.uis!==b.uis)throw Error('比較年份或版本不符');
 return membersFor(b,c,mode);
}

export function evolution(a,b,k,c,mode){
 const members=cohort(a,b,c,mode),common=shared(a,b,k,members);
 const before=position(a,k,c,common),after=position(b,k,c,common);
 const up=[],down=[],ties=[];
 if(before&&after)for(const code of common){
  const left=Math.sign(before.value-value(a,k,code)),right=Math.sign(after.value-value(b,k,code));
  if(left===right)continue;
  if(!left||!right)ties.push(code);
  else (left<right?up:down).push(code);
 }
 return {members,common,before,after,up,down,ties};
}

export function transitions(a,b,c,mode){
 const members=cohort(a,b,c,mode),rows=[];
 for(const k of outcomes){
  const group=shared(a,b,k,members);
  if(group.length<5||!group.includes(c))continue;
  const score=d=>favourable(k,position(d,k,c,group).percentile);
  rows.push({k,n:group.length,from:score(a),to:score(b)});
 }
 return rows;
}

export function standing(from,to){
 const band=p=>p>=75?1:p<=25?-1:0;
 const x=band(from),y=band(to);
 if(x===y)return ['持續偏低','維持中段','持續優勢'][y+1];
 if(y===1)return '新進優勢';
 if(y===-1)return '轉入偏低';
 return x===1?'優勢減弱':'回到中段';
}

// Never join over an incomplete year, and never rank a reduced sample silently.
export function history(series,k,c,common,balanced){
 const members=balanced?common.filter(code=>series.every(d=>Number.isFinite(value(d,k,code)))):common;
 return {members,rows:series.map(d=>({year:d.year,point:position(d,k,c,members)}))};
}

// On-demand read-only snapshot; uses the existing allowlist, transport and comparison model.
import {ECONOMIES,INDICATORS,querySpec,fetchQuery,statusLabel} from './simple-query.js';
import {THEMES,fetchIndicators,commonYears} from './indicator-model.js';
import {summarizeCoverage} from './trend-model.js';
import {comparisonDOM} from './comparison-ui.js';
const THEMATIC=Object.freeze({
 overview:['核心概覽',['NY.GDP.MKTP.CD','NY.GDP.PCAP.CD','NY.GDP.MKTP.KD.ZG','SP.POP.TOTL','SL.UEM.TOTL.ZS']],
 growth:THEMES.growth,jobs:THEMES.jobs,trade:THEMES.trade,people:THEMES.people,
 education:['教育',['SE.PRM.ENRR','SE.SEC.ENRR','SE.TER.ENRR','SE.ADT.LITR.ZS','SE.XPD.TOTL.GD.ZS']],
 health:['醫療及公共衛生',['SP.DYN.LE00.IN','SH.DYN.MORT','SH.XPD.CHEX.GD.ZS','SH.H2O.BASW.ZS','SH.STA.BASS.ZS']],
 environment:['能源及環境',['EG.FEC.RNEW.ZS','EG.ELC.RNEW.ZS','EG.USE.PCAP.KG.OE','EG.ELC.ACCS.ZS','AG.LND.FRST.ZS']]
});
const NOTES={
 'NY.GDP.MKTP.CD':'以現價美元衡量經濟產出，受價格及匯率影響。',
 'NY.GDP.PCAP.CD':'GDP 除以人口；不等於個人收入或收入中位數。',
 'NY.GDP.MKTP.KD.ZG':'實質產出按年變化，非現價美元 GDP 變化。',
 'NY.GDP.PCAP.KD.ZG':'實質人均產出按年變化，非總量增長。',
 'SP.POP.TOTL':'總人口數；區域聚合並非個別經濟體。',
 'SL.UEM.TOTL.ZS':'失業人口佔勞動人口比重；ILO 模型估計。',
 'FP.CPI.TOTL.ZG':'消費價格指數的按年變化，非物價指數水平。',
 'SL.TLF.CACT.ZS':'15 歲及以上人口中參與勞動市場的比重；ILO 模型估計。',
 'SL.EMP.TOTL.SP.ZS':'就業人口佔 15 歲及以上人口比重；ILO 模型估計。',
 'NE.EXP.GNFS.ZS':'貨物及服務出口相對 GDP 的比重。',
 'NE.IMP.GNFS.ZS':'貨物及服務進口相對 GDP 的比重。',
 'BX.KLT.DINV.WD.GD.ZS':'外商直接投資淨流入相對 GDP 的比重，可為負。',
 'BN.CAB.XOKA.GD.ZS':'經常帳結餘相對 GDP 的比重，可為負。',
 'SP.POP.GROW':'人口按年增長率，非人口總量。',
 'SP.URB.TOTL.IN.ZS':'城市人口佔總人口比重；各地城市定義可能不同。',
 'SP.POP.65UP.TO.ZS':'65 歲及以上人口佔總人口比重。',
 'SE.PRM.ENRR':'小學入學總人數相對官方學齡人口；毛入學率可超過 100%。',
 'SE.SEC.ENRR':'中學入學總人數相對官方學齡人口；毛入學率可超過 100%。',
 'SE.TER.ENRR':'高等教育毛入學率；包含不同年齡的入學者。',
 'SE.ADT.LITR.ZS':'15 歲及以上人口的識字比重。',
 'SE.XPD.TOTL.GD.ZS':'政府教育開支相對 GDP 的比重，非每名學生開支。',
 'SP.DYN.LE00.IN':'出生時預期壽命，按年計。',
 'SH.DYN.MORT':'每千名活產嬰兒中五歲前死亡的估計比率。',
 'SH.XPD.CHEX.GD.ZS':'經常性醫療開支相對 GDP 的比重。',
 'SH.H2O.BASW.ZS':'使用至少基本飲用水服務的人口比重。',
 'SH.STA.BASS.ZS':'使用至少基本衛生設施服務的人口比重。',
 'EG.FEC.RNEW.ZS':'可再生能源佔最終能源消耗的比重，非發電比重。',
 'EG.ELC.RNEW.ZS':'可再生能源佔總發電量的比重。',
 'EG.USE.PCAP.KG.OE':'人均能源使用量，按公斤油當量計。',
 'EG.ELC.ACCS.ZS':'可使用電力的人口比重。',
 'AG.LND.FRST.ZS':'森林面積相對土地面積的比重。'
};
function snapshotSpec({economy,theme,from,to},now=new Date()){
 if(!Object.hasOwn(THEMATIC,theme))throw Error('無效主題');
 const codes=[...THEMATIC[theme][1]];
 if(codes.length<2||codes.length>5||new Set(codes).size!==codes.length||codes.some(c=>!Object.hasOwn(INDICATORS,c)||!Object.hasOwn(NOTES,c)))throw Error('無效指標組合');
 return {...querySpec({economy,indicator:codes[0],from,to},now),theme,codes};
}
async function readSnapshot(spec,codes,query=fetchQuery){
 if(!Array.isArray(codes)||!codes.length||new Set(codes).size!==codes.length||codes.some(c=>!spec.codes.includes(c)))throw Error('無效讀取組合');
 return fetchIndicators(spec,codes.filter(c=>c!==spec.indicator),query,codes.includes(spec.indicator));
}
function snapshotRows(spec,results,failed,year){
 const byCode=new Map(results.map(r=>[r.indicator,r])),complete=!failed.length&&results.length===spec.codes.length;
 const years=complete?commonYears(results):[],selected=years.includes(year)?year:years.at(-1);
 return {years,selected,rows:spec.codes.map(code=>{
  const result=byCode.get(code),unit=INDICATORS[code][1];
  if(!result)return {code,result:null,coverage:null,point:null,failed:failed.includes(code)};
  const coverage=summarizeCoverage(result.rows,unit,spec.first,spec.last);
  return {code,result,coverage,point:selected===undefined?coverage.latest:result.rows.find(r=>r.year===selected),failed:false};
 })};
}
function mountSnapshot(host,{query=fetchQuery,now=()=>new Date()}={}){
 const doc=host.ownerDocument,$=id=>doc.getElementById(id),{html:el,select,btn,source}=comparisonDOM(doc);
 const theme=select('snapshot-theme','概覽主題',Object.entries(THEMATIC).map(([k,v])=>[k,v[0]])),run=btn('snapshot-run','查詢概覽'),retry=btn('snapshot-retry','重試失敗指標'),clear=btn('snapshot-clear','清除概覽'),message=el('p'),out=el('div');
 theme.s.value='overview';message.id='snapshot-status';message.setAttribute('role','status');out.id='snapshot-result';
 const controls=el('div','','trend-selects');controls.append(theme.l,run,retry,clear);
 host.replaceChildren(el('p','使用上方經濟體及年份範圍（包括最新值模式的 40 年範圍）。每組最多五項指標，按查詢才讀取。'),controls,message,out);
 let spec=null,results=[],failed=[],busy=false,revision=0,key='';
 const input=()=>snapshotSpec({economy:$('query-economy').value,theme:theme.s.value,from:$('query-from').value,to:$('query-to').value},now());
 const signature=s=>[s.economy,s.theme,s.first,s.last].join('|');
 function current(){try{return input()}catch{return null}}
 function buttons(){run.disabled=busy||!current();retry.hidden=!failed.length;retry.disabled=busy||retry.hidden;clear.disabled=busy||!spec;theme.s.disabled=busy}
 function changed(){const s=current(),next=s?signature(s):'';if(next!==key){key=next;revision++;spec=null;results=[];failed=[];out.replaceChildren();message.textContent=s?'已選擇 '+ECONOMIES[s.economy]+' · '+s.first+'–'+s.last+' 年；按查詢讀取。':'請選擇有效的經濟體及年份。'}buttons()}
 for(const id of ['query-economy','query-economy-search','query-period','query-from','query-to'])for(const event of ['input','change'])$(id).addEventListener(event,changed);
 theme.s.addEventListener('change',changed);
 function render(){
  const model=snapshotRows(spec,results,failed),table=el('table','','query-table'),head=el('thead'),hr=el('tr'),body=el('tbody'),scroll=el('div','','scroll trend-insight-scroll');
  table.setAttribute('aria-label','經濟體主題概覽');scroll.setAttribute('tabindex','0');
  for(const h of ['指標及解讀','原始值','單位','年份／來源狀態','非 F 覆蓋及缺值','來源']){const th=el('th',h);th.setAttribute('scope','col');hr.append(th)}head.append(hr);table.append(head,body);scroll.append(table);
  const year=select('snapshot-year','共同非 F 有值年份',model.years.map(y=>[String(y),String(y)]));
  const fill=()=>{
   const m=snapshotRows(spec,results,failed,Number(year.s.value));body.replaceChildren();
   for(const row of m.rows){
    const {code,result,coverage:q,point,failed:bad}=row,[name,unit]=INDICATORS[code],tr=el('tr'),th=el('th'),detail=el('details'),definition=el('a','世界銀行指標定義 ↗');
    tr.setAttribute('data-snapshot-indicator',code);th.setAttribute('scope','row');definition.href='https://data.worldbank.org/indicator/'+code;definition.target='_blank';definition.rel='noopener noreferrer';detail.append(el('summary',name),el('p',NOTES[code]),definition);th.append(detail);
    const state=bad?'讀取失敗':point?point.year+' · '+statusLabel(point):'無非 F 有值年份',value=point?String(point.value):'—',cov=q?q.nonForecast+' / '+q.total+' 年；F '+q.forecast+'；缺值 '+q.missing+'；未回傳 '+q.notReturned:'—',last=el('td');
    if(result)last.append(source(result),el('p','來源更新：'+(result.updated||'未提供')+'；擷取（UTC）：'+result.fetchedAt),...(point?.footnote?[el('p',point.footnote)]:[]));else last.textContent='—';
    tr.append(th,el('td',value),el('td',unit),el('td',state),el('td',cov),last);body.append(tr);
   }
  };
  out.replaceChildren(el('h3',ECONOMIES[spec.economy]+' · '+THEMATIC[spec.theme][0]),el('p',spec.first+'–'+spec.last+' 年；各指標保留原單位，非 F 不代表確認實績。'));
  if(model.years.length){year.s.value=String(model.selected);out.append(year.l);year.s.addEventListener('change',fill)}
  else out.append(el('p',(failed.length?'部分資料讀取失敗，完整共同年份不可用。':'沒有全組共同非 F 有值年份。')+' 下方為各指標個別最新非 F 年份，不是同年比較。'));
  out.append(scroll);fill();
 }
 async function read(again=false){
  if(busy||again&&!failed.length)return;
  const s=current();if(!s)return;changed();const token=revision;
  if(!again){spec=s;results=[];failed=[];out.replaceChildren()}
  const pending=again?[...failed]:[...s.codes];busy=true;buttons();message.textContent=again?'重試失敗指標；保留成功結果。':'正在讀取世界銀行指標…';
  try{const r=await readSnapshot(s,pending,query);if(token!==revision||signature(current()||{})!==key)return;results.push(...r.results);failed=r.failed;render();message.textContent='成功讀取 '+results.length+' / '+s.codes.length+' 項指標。'+(failed.length?' 失敗項可個別重試。':'')+(again?' 保留原擷取時間。':'')}
  catch{if(token===revision){failed=pending;render();message.textContent='讀取未完成；請重試失敗指標。'}}
  finally{busy=false;changed()}
 }
 run.addEventListener('click',()=>read());retry.addEventListener('click',()=>read(true));clear.addEventListener('click',()=>{if(!busy){spec=null;results=[];failed=[];out.replaceChildren();message.textContent='已清除概覽。';buttons()}});
 changed();
}
const indicatorNote=code=>NOTES[code];
export {THEMATIC,indicatorNote,snapshotSpec,readSnapshot,snapshotRows,mountSnapshot};

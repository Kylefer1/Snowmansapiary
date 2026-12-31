import {GEAR} from './data.js?v=1-23-4';
import {hive,check,weight,dollars,stamp,countLabel} from './core.js?v=1-23-4';
import {recommended,harvestable} from './colony.js?v=1-23-4';
import {travel} from './operations.js?v=1-23-4';
import {methods,preferred,availableMethods,harvestPlan,installReason,drainReason,drawCharge,drainPrice,drainResale} from './extraction.js?v=1-23-4';
import {button,esc,tag,line,row,fold,form,select,number,tick,list,meter,hint} from './ui.js?v=1-23-4';

export function planText(g,h,p){
  const t=travel(g,h.site);
  const change=p.recovery?' The bees will need to rebuild '+p.recovery+'% of this super’s comb.':'';
  const loss=p.spill?' Worn seals lose '+p.spill+' oz to a spill. This can attract robbers.':'';
  const cleaning=p.k==='drain'?' Another run needs a separate cleaning.':'';
  const risk=p.n>recommended(h)?' This uses part of your winter reserve.':'';
  return p.name+' • '+dollars(p.fee+t.cost)+(t.cost?' including travel':'')+' • '+countLabel(p.work+t.hours,'work hour')+'. Take '+weight(p.n)+' and store '+weight(p.net)+'. Leave '+weight(h.honey-p.n)+' of floral stores.'+loss+change+cleaning+risk;
}
export function harvestForm(g,h){
  const method=preferred(g),max=Math.floor(harvestable(h)/16),safe=Math.floor(recommended(h)/16);
  const options=Object.fromEntries(availableMethods(g,h).map(k=>[k,methods[k].name+' • up to '+methods[k].max+' lb']));
  const amount=Math.min(10,safe||max),p=harvestPlan(g,h,method,amount);
  return form('harvest',select('method','Extraction method',options,method)+
    number('qty','Pounds to extract',amount,1,Math.min(max,methods[method].max))+
    '<output class="quote" aria-live="polite">'+esc(planText(g,h,p))+'</output>'+
    hint('Keep a planning reserve of 60 lb. The bees may need more or less as conditions change.')+
    tick('accept','I accept the risk of dipping into winter stores.'),'Review extraction');
}
export function updateHarvest(g,el,change){
  const h=hive(g),q=el.elements.qty,k=el.elements.method.value;
  q.max=String(Math.min(methods[k].max,Math.floor(harvestable(h)/16)));
  if(change==='method'&&+q.value>+q.max)q.value=q.max;
  const output=el.querySelector('output');
  try{
    const p=harvestPlan(g,h,k,+q.value);output.textContent=p.issue||planText(g,h,p);
    output.classList.toggle('risky',!!p.issue||!!p.spill||p.n>recommended(h));
  }catch{output.textContent='Choose a whole number up to '+q.max+' lb.'}
}
function drainView(g,h){
  const d=h.drain,need=installReason(h);
  const note=hint('A fictional in-hive collection system. Only a recent frame check can release a crop. Acceptance, weather and texture can limit a run. Crystals can slow collection without spoiling honey.');
  if(!d)return note+hint('In this game the equipment fits a ten-frame, fully drawn medium super with a sound excluder. Install before a flow. Allow $385 and three hours.')+
    (need?hint(need):button('drain','Install • '+dollars(drainPrice),'fit'));
  const issue=drainReason(g,h);
  return note+list([['Seal condition',d.wear+'%'],['Cleanliness',d.residue?'Needs cleaning':'Clean'],['Completed runs',d.runs],['Past spills',d.spilled+' oz']])+
    line('Acceptance',d.acceptance+' / 100',meter(d.acceptance))+
    line('Granulation',d.grain+' / 100',meter(d.grain))+
    (issue?hint(issue,true):d.wear<48?hint('A worn seal will leak. Review the projected loss or service the unit.',true):hint('Available when the crop clears its normal checks.'))+
    row(d.residue?button('drain','Clean • $2.75','clean'):'',d.wear<100?button('drain','Service • $18.50','restore'):'',
      !d.residue?button('drain','Remove & sell • '+dollars(drainResale(d)),'remove','quiet'):'');
}
export function drainConfirm(g,key){
  const h=hive(g);check(h&&!h.dead,'Select a living colony.');
  const trip=travel(g,h.site);
  const message={fit:'Fitting costs $385 and three hours. The bees may take time to accept the equipment.',clean:'Allow $2.75 and one hour. Cleaning leaves seal wear unchanged.',restore:'Allow $18.50 and two hours to clean and renew the seals.',remove:'Allow two hours. The module leaves the hive at its current used value.'};
  return ['Review collection equipment',message[key]+(trip.cost?' Travel adds '+dollars(trip.cost)+' and '+countLabel(trip.hours,'hour')+'.':'')];
}
export function harvestOptions(g,h){
  const receipt=g.lastExtraction;
  const last=receipt?fold('Last extraction • '+stamp(receipt.day),line(methods[receipt.method].name,
      'Processing '+dollars(receipt.fee)+' • '+countLabel(receipt.work,'hour')+' before travel')+
      list([['Taken',weight(receipt.taken)],['To storage',weight(receipt.net)],['Spilled',receipt.spill+' oz'],['Recovered wax',receipt.wax+' oz']])):'';
  const eight=k=>drawCharge(k,128);
  const rows=Object.entries(methods).map(([k,m])=>line(m.name,
    m.description+' Up to '+m.max+' lb. An 8 lb run takes '+countLabel(m.work,'hour')+' and costs '+dollars(eight(k))+' before travel.')).join('');
  const runs=k=>Math.ceil(GEAR[k==='hand'?'handCrank':'extractor'][1]/(eight('club')-eight(k)));
  return last+fold('Compare extraction costs',rows+
    hint('For 8 lb runs, the hand extractor recovers its purchase cost after '+runs('hand')+' runs versus club fees. The powered model takes '+runs('powered')+'. This comparison excludes labor, travel, wear and resale.')+
    row(g.gear.handCrank?tag('Hand extractor owned'):button('buy','Buy hand model • $248','handCrank'),g.gear.extractor?tag('Powered model owned'):button('buy','Buy powered model • $850','extractor')))+
    fold('In-hive collection module',drainView(g,h),!!h.drain);
}

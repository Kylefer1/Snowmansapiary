import {rackCount,rackLimit,storedOz,keepPlan,sortOptions,rackTypes,passingScore} from './lots.js?v=1-23-2';
import {SITES} from './data.js?v=1-23-2';
import {stamp,dollars,check,weight,countLabel} from './core.js?v=1-23-2';
import {button as b,row,tag,line,fold,form,select,list,hint} from './ui.js?v=1-23-2';

const origin=t=>t?(t.legacy?'Earlier crop':'')+(t.legacy&&t.sites.length?' · ':'')+
  t.sites.map(k=>SITES[k].name).join(' · ')+(t.loads?' · '+countLabel(t.loads,'run')+' · '+stamp(t.last,true):''):'Earlier crop';
const button=(caption,key,id,style='')=>b('storage',caption,key,style,id?'data-id="'+id+'"':'');
export function lotTools(g){
  const seal=keepPlan(g,'seal'),rack=g.vats||[];
  const t=g.tank;
  const active=g.bulk?line('Open tank'+(t?' #'+t.id:''),origin(t)+'<br>'+dollars(g.bulkCost)+' in lot costs',
    g.quality<passingScore?tag('Withheld','warn'):button('Seal • '+dollars(seal.fee),'seal')):hint('Open tank empty.');
  const sorting=g.gear.warehouse?
    form('storage',select('floor','Packing house sorting',sortOptions,g.sortFloor||0)+
      hint('Sorting applies to future runs only. The second tank pools lower scoring lots that pass the game check.'),'Save sorting','sort'):
    hint('A packing house adds storage, sorting and protection against heat in the game.');
  const receipt=g.lastExtraction;
  const latest=receipt?.lot?hint('Last run • '+weight(receipt.net)+' → '+(rackTypes[receipt.destination]||'Open tank')+' #'+receipt.lot):'';
  const sealed=rack.map(v=>line(rackTypes[v.kind]+' #'+v.id+' • '+weight(v.oz),origin(v)+'<br>'+dollars(v.cost)+' · '+v.score+' / 100',
    v.score<passingScore?button('Discard','discard',v.id,'danger'):button('Open lot','open',v.id))).join('');
  return latest+fold('Separate lots • '+weight(storedOz(g)),
    hint('Only the open tank supplies bottling and sales. Seal a lot before the next extraction to keep it separate. Reopening a lot swaps it with the current tank.')+
    active+(g.bulk&&seal.issue?hint(seal.issue,true):'')+
    list([['Sealed positions',rackCount(g)+' / '+rackLimit(g)],['Stored apart',weight(storedOz(g))]])+sealed+
    hint('Scores are fictional buyer preferences. A failed lot stays out of sales. No real grading or food safety assessment is performed.')+sorting,
    rack.length>0);
}
export function storageQuestion(g,key,id){
  const q=keepPlan(g,key,id);check(!q.issue,q.issue);
  if(key==='discard')return ['Discard lot #'+q.v.id+'?',weight(q.v.oz)+' will be recorded as waste. Other lots stay in place.','Discard'];
  const target=q.v?'Open lot #'+q.v.id+'?':'Seal the current crop?';
  const seal=q.seal?weight(g.bulk)+' will be sealed for '+dollars(q.fee)+'. ':'';
  return [target,seal+(q.v?weight(q.v.oz)+' will be available for packing and deliveries. ':'')+'This takes one work hour.',q.v?'Open lot':'Seal lot'];
}

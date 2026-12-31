// The open tank is the only source for packing or sales. A player must
// explicitly reopen stored lots. Scores and logistics are game parameters.
import {choice,check,id,cash,hours,weight,log,roll,sum,dollars} from './core.js?v=1-23-4';

export const passingScore=53;
export const sortOptions={0:'Pool passing lots',75:'Separate scores below 75',88:'Separate scores below 88'};
export const rackTypes={sealed:'Sealed lot',secondary:'Second tank',review:'Withheld'};
export const rackLimit=g=>g.gear.warehouse?12:2;
export const rackCount=g=>(g.vats||[]).filter(v=>v.kind==='sealed').length;
export const storedOz=g=>sum((g.vats||[]).map(v=>v.oz));
export const acceptedOz=g=>(g.quality>=passingScore?g.bulk:0)+sum((g.vats||[]).map(v=>v.score>=passingScore?v.oz:0));
export const sealCost=g=>g.bulk?(g.gear.warehouse?120*Math.ceil(g.bulk/3200):310*Math.ceil(g.bulk/480)):0;

function trace(g,legacy=false){
  return {id:id(g),first:g.day,last:g.day,legacy,loads:0,sites:[]};
}
function touch(g,record,h){
  record.last=Math.max(record.last,g.day);record.loads++;
  if(!record.sites.includes(h.site))record.sites.push(h.site);
}
function stampTank(g){
  if(!g.tank)g.tank=trace(g,g.bulk>0);
  return g.tank;
}
function empty(g){
  g.bulk=g.bulkCost=0;g.quality=100;
  delete g.tank;
}
const blend=(a,x,b,y)=>Math.round((a*x+b*y)/(x+y));
function reserve(g,kind,h,oz,score,cost,prior=null){
  const vats=g.vats??=[];
  let v=vats.find(r=>r.kind===kind);
  if(!v){
    v={...trace(g),kind,oz:0,score:0,cost:0};vats.push(v);
    log(g,kind==='review'?'A separate lot failed the game quality check. It cannot be sold.':'Lower scoring honey is going into the second tank.',null,kind==='review'?'warning':'market');
  }
  v.score=blend(v.score,v.oz,score,oz);v.oz+=oz;v.cost+=cost;
  if(prior){
    v.last=Math.max(g.day,prior.last,v.last);v.loads+=prior.loads;v.legacy||=prior.legacy;
    v.sites=Array.from(new Set([...prior.sites,...v.sites]));
    v.first=Math.min(prior.first,v.first);
  }else touch(g,v,h);
  return v;
}
export function fillTank(g,h,oz,score,cost){
  check(Number.isSafeInteger(oz)&&oz>0&&Number.isSafeInteger(cost)&&cost>=0,'Invalid extraction.');
  // A failed lot never becomes saleable by diluting it with a new crop.
  if(score<passingScore)return reserve(g,'review',h,oz,score,cost);
  if(g.bulk&&g.quality<passingScore){
    reserve(g,'review',null,g.bulk,g.quality,g.bulkCost,stampTank(g));empty(g);
  }
  if(g.gear.warehouse&&g.sortFloor&&score<g.sortFloor){
    const prior=g.vats?.find(v=>v.kind==='secondary');
    if(prior&&prior.score<passingScore){
      g.vats=g.vats.filter(v=>v!==prior);
      reserve(g,'review',null,prior.oz,prior.score,prior.cost,prior);
    }
    return reserve(g,'secondary',h,oz,score,cost);
  }
  const t=stampTank(g);touch(g,t,h);
  g.quality=blend(g.quality,g.bulk,score,oz);g.bulk+=oz;g.bulkCost+=cost;
  return t;
}
export function withdraw(g,oz){
  check(Number.isSafeInteger(oz)&&oz>0&&oz<=g.bulk,'Insufficient honey in the open tank.');
  check(g.quality>=passingScore,'The lot failed quality review. Set it aside.');
  const cost=Math.round(g.bulkCost*oz/g.bulk),score=g.quality,lot=stampTank(g).id;
  g.bulk-=oz;g.bulkCost-=cost;
  if(!g.bulk)empty(g);
  return {cost,score,lot};
}
export function keepPlan(g,key,value){
  choice(key,['seal','open','discard']);
  const v=key==='seal'?null:g.vats?.find(x=>x.id===+value);
  const seal=key==='seal'||(key==='open'&&!!g.bulk);
  const fee=seal?sealCost(g):0,work=key==='discard'?0:1;
  const room=rackLimit(g)-rackCount(g)+(v?.kind==='sealed'?1:0);
  const issue=key!=='seal'&&!v?'That stored lot is no longer here.':
    key==='discard'&&v.score>=passingScore?'This lot passed the game quality check.':
    key==='open'&&v.score<passingScore?'A failed lot cannot be reopened for sale.':
    key==='seal'&&!g.bulk?'There is no open lot to seal.':
    seal&&g.quality<passingScore?'Remove the failed open lot before using the tank.':
    seal&&room<1?'No free storage positions. Empty the open tank first.':
    fee>g.cash&&!g.infinite?'Not enough cash to seal this lot.':
    work>g.hours?'Allow one work hour to move the honey.':'';
  return {v,fee,work,seal,issue};
}
export function storeAction(g,a){
  if(a.key==='sort'){
    const floor=Number(choice(String(a.floor),sortOptions));
    check(!floor||g.gear.warehouse,'The packing house is required for sorting.');
    g.sortFloor=floor;
    return floor?'Future runs below '+floor+' go to the second tank.':'Sorting stopped. Existing lots stay separate.';
  }
  const {key}=a,{v,fee,work,seal,issue}=keepPlan(g,key,a.id);
  check(!issue,issue);hours(g,work);
  if(v)g.vats=g.vats.filter(x=>x.id!==v.id);
  if(key==='discard'){
    g.discarded+=v.oz;
    const text='Removed lot #'+v.id+' • '+weight(v.oz)+' withheld, '+dollars(v.cost)+' of costs written off.';
    log(g,text,null,'market');return text;
  }
  if(seal){
    const lot=stampTank(g);cash(g,-fee,'Storage & seals • lot #'+lot.id);
    (g.vats??=[]).push({...lot,oz:g.bulk,score:g.quality,cost:g.bulkCost+fee,kind:'sealed'});
    log(g,'Sealed lot #'+lot.id+' • '+weight(g.bulk)+' • '+dollars(fee)+' storage.',null,'market');
    empty(g);
  }
  if(v){
    const {oz,score,cost,kind,...meta}=v;
    g.bulk=oz;g.quality=score;g.bulkCost=cost;g.tank=meta;
    log(g,'Reopened lot #'+v.id+' for sale or bottling.',null,'market');
    return 'The selected lot is in the open tank.';
  }
  return 'Sealed separately. Future harvests start a new lot.';
}
export function shedDay(g,w){
  if(g.gear.warehouse||w.temp<=91||roll(g,null,101)>=.15)return;
  let caution=false;
  if(g.bulk){g.quality=Math.max(40,g.quality-2);caution=g.quality<=76}
  for(const v of g.vats||[]){
    v.score=Math.max(40,v.score-2);caution||=v.score<=76;
  }
  if(caution)log(g,'Heat in the shed is reducing buyer scores. Review each lot before packing.',null,'market');
}
export function discardOpen(g){
  check(g.bulk>0,'No stored crop.');
  check(g.quality<passingScore,'This lot passed the game quality check.');
  const note='Open lot removed from sale • '+weight(g.bulk)+' recorded as waste.';
  g.discarded+=g.bulk;empty(g);log(g,note,null,'market');return note;
}

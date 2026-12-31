import {crushRack} from './frame-rack.js?v=1-24-0';
// The drain unit is a fictional game device. No real mechanism, brand,
// maintenance procedure, label, temperature limit or performance claim.
import {amount,check,choice,clamp,roll,cash,hours,sky,log} from './core.js?v=1-24-0';
import {built,shallowCap} from './woodware.js?v=1-24-0';

export const methods={
  club:{name:'Club extractor',max:24,fee:600,rate:18,work:2,wax:1,description:'Shared extractor, sieve and food buckets. Intact comb returns to the bees.'},
  press:{name:'Crush & strain',max:8,fee:255,rate:12,work:4,wax:3,description:'Lower outlay. Breaks down part of the drawn comb, so the bees must build it again. Recovers additional wax.'},
  hand:{name:'Hand extractor',max:12,fee:145,rate:4,work:3,wax:1,description:'Your own hand-cranked basket. Slower, with a small cleanup cost.'},
  powered:{name:'Powered extractor',max:96,fee:200,rate:6,work:1,wax:1,description:'Cleaning and power included. Supports a paid crew route.'},
  drain:{name:'In-hive drain',max:16,fee:125,rate:5,work:1,wax:0,description:'A fictional collection module. Needs a current visit, accepted frames and free-flowing honey. No wax credit. Cleaning costs extra.'}
};
export const preferred=g=>g.gear.extractor?'powered':g.gear.handCrank?'hand':'club';
export const availableMethods=(g,h)=>Object.keys(methods).filter(k=>k==='hand'?g.gear.handCrank:k==='powered'?g.gear.extractor:k==='drain'?h?.drain:true);
export const drainPrice=38500;
export const drainResale=d=>Math.floor(drainPrice*.38*(d.wear/100));
export const drawCharge=(method,n)=>methods[method].fee+Math.ceil(n/16)*methods[method].rate;
export function installReason(h){
  if(h.drain)return 'A module is already installed.';
  if(h.quarantine||h.course||h.hold)return 'Wait for the health review and management holds to finish.';
  if(h.width!==10||h.parts.super?.depth!=='medium')return 'Requires a ten-frame medium honey super.';
  if(!h.parts.excluder||h.parts.excluder.condition<55)return 'The simulated kit needs a sound queen excluder.';
  if(h.parts.super.condition<62||built(h.parts.super)<1)return 'Wait for fully drawn comb in a sound super.';
  if(h.crop||h.superCells?.some(Boolean))return 'The super must be free of crop and brood before installation.';
  return '';
}
export function drainReason(g,h){
  const d=h.drain,w=sky(g);
  if(!d)return 'Fit a compatible drain module first.';
  if(d.residue)return 'Clean the collection unit before another run.';
  if(d.wear<20)return 'The collection seals need servicing.';
  if(built(h.parts.super)<.83)return 'Wait for enough comb to be rebuilt after pressing.';
  if(d.acceptance<65)return 'The bees have not accepted enough of the new frames yet.';
  if(!h.parts.excluder||h.parts.excluder.condition<55||h.parts.super.condition<50||h.superCells?.some(Boolean))return 'Check the grid, wood condition and mixed brood frames.';
  if(w.temp<60||w.wet||w.wind>26)return 'Cold, wet or windy game conditions block this outdoor run.';
  if(d.grain>=72)return 'Granulation is restricting flow. Choose an extractor or leave these stores with the bees.';
  return '';
}
export function serviceDrain(g,h,key){
  const d=h.drain;
  check(!h.quarantine,'Clear the movement hold before working on a collection unit.');
  if(key==='fit'){
    const gate=installReason(h);check(!gate,gate);
    hours(g,3);cash(g,-drainPrice,'Install simulated in-hive collection unit','asset');
    h.drain={acceptance:0,wear:100,grain:0,residue:false,runs:0,spilled:0};
    h.stress+=.28;
  }else{
    check(d,'No module installed.');
    if(key==='clean'){
      check(d.residue,'The unit is already clean.');
      hours(g,1);cash(g,-275,'Collection unit cleaning');d.residue=false;
    }else if(key==='restore'){
      check(d.wear<100,'The seals are fresh.');
      hours(g,2);cash(g,-1850,'Collection unit repair and cleaning');d.wear=100;d.residue=false;
    }else if(key==='remove'){
      check(!d.residue,'Clean the unit before selling it.');hours(g,2);
      const resale=drainResale(d);if(resale)cash(g,resale,'Used collection unit','asset');
      delete h.drain;
    }else throw Error('Unknown collection unit service.');
  }
  const message=({fit:'Collection unit fitted. Look for signs of acceptance during a flow.',clean:'Unit clean. Seal wear and honey texture are unchanged.',restore:'Unit cleaned and seals replaced. Honey texture is unchanged.',remove:'Collection unit removed. Honey remained in the hive.'})[key];
  log(g,message,h,'harvest');return message;
}
export function drainDay(g,h,w){
  const d=h.drain;if(!d)return;
  const prev=d.acceptance;
  const adoption=w.flight*w.flow*clamp((h.adult[0]+h.adult[1])/4600);
  if(adoption>0&&roll(g,h,521)>.18)d.acceptance=Math.min(100,d.acceptance+Math.ceil(adoption*6));
  if(prev<65&&d.acceptance>=65)log(g,'Bees are using the collection frames. Inspect the super and reserve before harvesting.',h,'harvest');
  // Granulation is a texture issue, not spoilage. A seeded floral difference
  // varies progression without asserting rates for a particular crop.
  if(!h.crop)d.grain=0;
  else d.grain=clamp(d.grain+(w.temp<63?2:0)+(roll(g,h,522)<.25?1:0)-Math.min(3,Math.floor(h.forage/16)),0,100);
  if(d.residue&&g.day%4===0)d.wear=Math.max(0,d.wear-1);
}
export function harvestPlan(g,h,method,pounds){
  const k=choice(method||preferred(g),methods),m=methods[k];
  check(availableMethods(g,h).includes(k),'Buy or fit this equipment first.');
  const n=amount(pounds,1,m.max)*16;
  let spill=0,issue='';
  if(k==='drain'){
    issue=drainReason(g,h);
    if(h.drain.wear<48)spill=Math.ceil(n*(48-h.drain.wear)/250);
  }
  const recovery=k==='press'?Math.floor(n*100/shallowCap(h.parts.super,h.width)):0;
  return {k,name:m.name,n,work:m.work,fee:drawCharge(k,n),net:n-spill,spill,issue,recovery,wax:n*m.wax};
}
export function finishExtraction(g,h,plan){
  const p=h.parts.super;
  if(plan.k==='press'){
    p.originalRoom??=shallowCap(p,h.width);
    p.foundation??='wax';p.gap??=75;
    if(p.rack)crushRack(p,plan.recovery);
    else p.drawn=Math.max(1,Math.round(built(p)*100)-plan.recovery);
    p.condition=Math.max(0,p.condition-(p.foundation==='reinforced'?.22:.65));
  }
  if(plan.k==='drain'){
    const d=h.drain;
    d.runs++;d.residue=true;d.spilled+=plan.spill;d.wear=Math.max(0,d.wear-12);
    if(plan.spill)h.spill=clamp(h.spill+.42,0,2);
  }
  if(h.drain&&!h.crop)h.drain.grain=0;
  const waxBefore=g.wax;
  g.cappings+=plan.wax;g.wax+=Math.floor(g.cappings/60);g.cappings%=60;
  g.lastExtraction={transaction:g.ledger[0].id,day:g.day,hive:h.id,method:plan.k,taken:plan.n,net:plan.net,spill:plan.spill,wax:g.wax-waxBefore,fee:plan.fee,work:plan.work};
}

// Food for nursing is separate from the energy pools in colony.js.
// No factor below is a measured conversion, feeding interval or ration.
// The index and comparative weights belong only to this game. See SOURCES.
import {sum,clamp,check,amount,log,id,cash,hours} from './core.js?v=1-23-4';

export const dietRules=Object.freeze({
  shelf:146,opening:44,packCost:750,portions:4,units:100,
  younger:.000246,older:.000351,perDrone:1.09,scale:1000,
  uptake:.00105
});
const terms=dietRules;
const units=h=>Math.round(h.pollen*terms.scale);
export const currentDiet=h=>h.diet??={
  opening:units(h),received:0,used:0,transferred:0,
  recent:[0,0,0,0],pressure:0,lost:0
};
const qty=(a,low,high)=>{
  let n=0;for(let i=low;i<=high;i++)n+=a[i];return n;
};
// At the opening of a day these classes are approximate ages in completed
// days. Younger larvae can stimulate collection even when the older open
// larvae account for more of the colony's food requirement.
export function nursingDemand(h){
  const a=h.adult;
  const young=qty(h.eggs,3,5)+qty(h.drones,3,5)*terms.perDrone;
  const older=qty(h.eggs,6,8)+qty(h.drones,6,9)*terms.perDrone;
  const care=young*terms.younger+older*terms.older;
  const upkeep=a[0]*.000044+a[1]*.000018+a[2]*.000005+a[3]*.000001+a[4]*.000004;
  const cue=clamp((young*1.4+older*.52)/3500,0,1.6);
  const room=clamp(1-h.pollen/84);
  const effort=clamp(.60+.186*cue+.17*room,.56,1.12);
  const demand=Math.round(terms.scale*(care+upkeep));
  return {young,older,demand,effort,cue,room};
}
export function collectPollen(h,w,gain,foragers,needs){
  // Pollen potential reflects the larger foraging population. A full
  // pollen band limits what can be taken into stores on this day.
  const d=currentDiet(h);
  const delivered=Math.max(0,Math.round((w.pollen||0)*gain*foragers*terms.uptake*needs.effort*terms.scale));
  const accepted=Math.min(Math.max(0,terms.shelf*terms.scale-units(h)),delivered);
  d.received+=accepted;
  h.pollen=(units(h)+accepted)/terms.scale;
  d.recent.pop();d.recent.unshift(accepted);
  return accepted;
}
function consume(h,d,amount){
  // The recent bins are subsets. Older and pre-existing stores have no
  // date and remain usable. These priorities are a game simplification.
  let rest=amount;
  for(const j of [1,2,3,0]){
    const taken=Math.min(d.recent[j],rest);
    rest-=taken;d.recent[j]-=taken;
    if(!rest)break;
  }
  d.used+=amount;h.pollen=(units(h)-amount)/terms.scale;
}
// Charge for the brood and adult age mix that were here at daybreak.
// Yesterday's eggs and sealed brood are not open larvae. A deficit must
// persist before the younger larvae pay a direct survival cost.
export function nurseDay(g,h,w,risk,needs){
  const d=currentDiet(h);
  // Fixed-point amounts keep both intake and demand below one unit.
  // A small colony can run short on a day it needs very little.
  const target=needs.demand,before=h.pollen;
  const natural=Math.min(units(h),target);
  consume(h,d,natural);
  const substitute=drawPortion(g,h,w,target-natural);
  const remaining=Math.max(0,target-natural-substitute);
  const short=target?remaining/target:0;
  const load=short>0&&needs.young+needs.older>0;
  const change=load?Math.round(22*short):-14;
  d.pressure=clamp(d.pressure+change,0,100);
  const penalty=clamp((d.pressure-40)/60);
  const fraction=clamp(.154*risk*short*penalty,0,.26);
  let loss=0;
  if(fraction>0){
    for(const a of [h.eggs,h.drones])for(let i=3;i<6;i++){
      const n=Math.min(a[i],Math.round(a[i]*fraction));
      a[i]-=n;loss+=n;
    }
    h.broodLost+=loss;d.lost+=loss;
  }
  const available=clamp((before+4+substitute*1.32/terms.scale)/13);
  d.last=[target,natural,substitute,remaining,loss];
  return {target,natural,substitute,remaining,loss,factor:available*(1-.33*penalty)};
}
// Splits and consolidations must not re-date older food or create new
// pollen, nor carry a mounted portion away with a donor's workers.
export function sharePollen(a,b,share){
  const x=currentDiet(a),y=currentDiet(b),moved=Math.floor(units(a)*share);
  a.pollen=(units(a)-moved)/terms.scale;b.pollen=(units(b)+moved)/terms.scale;
  x.transferred-=moved;y.transferred+=moved;
  // Transfer the known ages proportionally. Allocate any rounding remainder
  // to older stores first, then to recent bins with room to cover it.
  for(let i=0;i<4;i++){
    const n=Math.floor(x.recent[i]*share);
    x.recent[i]-=n;y.recent[i]+=n;
  }
  let excess=sum(x.recent)-units(a);
  for(let i=3;i>=0&&excess>0;i--){
    const n=Math.min(x.recent[i],excess);
    x.recent[i]-=n;y.recent[i]+=n;excess-=n;
  }
  if(share<1)y.pressure=x.pressure;
  else y.pressure=Math.max(y.pressure,x.pressure);
}

export const sealedUnits=g=>g.protein?(g.protein.packs*terms.portions-g.protein.placed):0;
export const portionWeight=h=>(h.portion?.left||0)/(terms.units*terms.portions);
export function buyProtein(g,qty){
  const n=amount(qty,1,24);
  check((g.protein?.packs||0)*terms.portions+n*terms.portions<=1000000,'This career is at its supply limit.');
  hours(g,1);cash(g,-n*terms.packCost,'Pollen substitute • local pickup');
  const r=g.protein??={packs:0,placed:0,used:0,removed:0};
  r.packs+=n;
  return 'Sealed portions are on the shelf. The cost is already in expenses.';
}
export function discardPortion(g,h){
  if(!h.portion)return 0;
  const n=h.portion.left;
  g.protein.removed+=n;delete h.portion;
  return n;
}
export function portionAction(g,h,key,consent,holdCrop){
  if(key==='remove'){
    check(h.portion,'There is no portion on this hive.');
    hours(g,1);discardPortion(g,h);h.stress=clamp(h.stress+.12,0,7);
    log(g,'Removed the unused pollen substitute. None returned to the shelf.',h,'feed');
    return 'Unused substitute removed.';
  }
  check(key==='place','Choose a protein supply action.');
  check(!h.portion,'Remove the earlier portion first.');
  check(!h.quarantine,'Finish the review before opening this hive for protein feed.');
  check(sealedUnits(g)>0,'Pick up a pack first.');
  check(!h.crop||consent===true,'Confirm the crop reserve before offering a substitute.');
  hours(g,1);
  if(h.crop)holdCrop(g,h);
  g.protein.placed++;
  h.portion={id:id(g),left:terms.units,age:0};
  h.stress=clamp(h.stress+.18,0,7);
  log(g,'Placed a pollen substitute. It stays separate from stored pollen and honey.',h,'feed');
  return 'One sealed portion went to this hive.';
}
// Adult workers handle these portions. No substitute enters a comb cell,
// adds nectar or contributes to the emergency carbohydrate reserve.
export function drawPortion(g,h,w,need){
  const v=h.portion;
  if(!v)return 0;
  v.age++;
  const a=h.adult;
  const handlers=a[1]+a[2]+a[3]*.5+a[0]*.25+a[4]*.2;
  const warmth=clamp((w.temp-34)/28);
  const uptake=clamp(handlers/8500,0,1.3)*warmth*(need>0?1:.63);
  const used=Math.min(v.left,Math.round(38*uptake*(v.age>3?.32:1)));
  const before=terms.units-v.left;
  v.left-=used;g.protein.used+=used;
  // Only today's shortfall can be reduced. A partial intake cannot be
  // banked as a future dose or turned into a multiplier on natural food.
  const credit=Math.floor((before+used)*terms.scale/14)-Math.floor(before*terms.scale/14);
  if(!v.left){
    delete h.portion;
    log(g,'The protein portion is gone. Consumption alone does not show that brood benefited.',h,'feed');
  }else if(v.age>=6){
    discardPortion(g,h);
    log(g,'The game retired the old portion. Leftovers were lost. Check for beetles and review natural food.',h,'feed');
  }else if(v.age>2&&w.temp>66&&h.beetles>.2){
    h.beetles=clamp(h.beetles+.22*v.left/terms.units,0,12);
  }
  return Math.min(need,credit);
}
export function checkDiet(g,unique){
  const ok=x=>check(x,'Inconsistent nursing or protein supply record.');
  const whole=(a,lo=0,hi=1e12)=>ok(Number.isSafeInteger(a)&&a>=lo&&a<=hi);
  const obj=(x,len)=>ok(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===len);
  let active=0;
  for(const h of g.hives){
    const v=h.portion,d=h.diet;
    if(v!==undefined){
      obj(v,3);unique(v);ok(!h.dead&&!h.crop);whole(v.left,1,terms.units);whole(v.age,0,5);
      if(!v.age)ok(v.left===terms.units);
      active+=v.left;
    }
    whole(units(h),0,terms.shelf*terms.scale);ok(h.pollen===units(h)/terms.scale);
    if(d===undefined)continue;
    obj(d,d.last===undefined?7:8);
    for(const key of ['opening','received','used','lost'])whole(d[key]);
    whole(d.transferred,-1e12);whole(d.pressure,0,100);
    ok(Array.isArray(d.recent)&&d.recent.length===4);
    d.recent.forEach(v=>whole(v,0,terms.shelf*terms.scale));
    ok(sum(d.recent)<=units(h)&&d.opening<=terms.shelf*terms.scale&&d.opening+d.received+d.transferred-d.used===units(h));
    ok(d.lost<=h.broodLost);
    if(d.last!==undefined){
      ok(Array.isArray(d.last)&&d.last.length===5);d.last.forEach(v=>whole(v));
      const [target,natural,extra,unmet,lost]=d.last;
      ok(target===natural+extra+unmet&&natural<=d.used&&extra<=4*terms.scale&&lost<=d.lost);
    }
  }
  const p=g.protein;
  if(p===undefined){ok(!active);return}
  obj(p,4);whole(p.packs,1,250000);whole(p.placed,0,p.packs*terms.portions);
  whole(p.used);whole(p.removed);ok(p.placed*terms.units===p.used+p.removed+active);
}

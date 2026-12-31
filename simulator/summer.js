// Summer field model. Water amounts and normalized heat loads are game
// budgets. No line below is a water requirement, hive temperature limit,
// treatment window or equipment sizing rule. See SOURCES.md.
import {SITES,IMPROVEMENTS} from './data.js?v=1-24-0';
import {clamp,sum,careerDays,attendSite,hours,cash,check,choice,site} from './core.js?v=1-24-0';
import {thermalLoad} from './atmosphere.js?v=1-24-0';

export const summerRules=Object.freeze({
  station:900,shortTrip:35,hot:86,ramp:95,full:104,buffer:1000
});
export const banks=l=>l.improved.water?1+(l.extraBasins||0):0;
export const highAir=w=>w.high??w.temp;
const lowAir=w=>w.low??w.temp-20;
const round=x=>Math.max(0,Math.round(x));
const unit=x=>Math.round(clamp(x)*1000);
const opening=h=>h.reduced?1.27:1;
const screen=imp=>imp.shade ? .62:1;
const effectiveSun=(h,l)=>screen(l.improved)*(h.plot%4===0 ? .95:1);

// This remains the original immediate index for controls, the entrance
// comparison and earlier callers. The daily model also knows how many
// colonies use the same water, how far they travel and how the night went.
export function coolingLoad(h,w,imp={},wholeDay=false){
  return thermalLoad(w,wholeDay)*opening(h)*screen(imp)*(imp.water ? .54:1);
}

// Retained warmth and a short-lived water buffer move with the hive.
// Learning a route is local. The model does not move water between hives.
const familiar=(h,l)=>h.summer?.site===l.key?h.summer.learned:0;
function stationShare(h,l){
  return banks(l)?[.46,.76,.94,1][familiar(h,l)]:0;
}
function distance(h,l,w){
  const dry=Math.max(w.drought?1:0,clamp((26-(l.field?.moisture??66))/24));
  const normal=[620,400,120,810][h.plot%4];
  return round((normal+[0,60,140,240][Object.keys(SITES).indexOf(l.key)])*(1+.8*dry));
}
function larvalCount(h){
  let n=0;
  for(let i=3;i<9;i++)n+=h.eggs[i]+h.drones[i];
  return n;
}
function request(h,l,w,avg,peak){
  const size=sum(h.adult),brood=larvalCount(h);
  const sun=effectiveSun(h,l);
  const active=Math.max(avg,peak*.34);
  // The budget models extra trips for plain water on hot days only.
  // Incoming floral moisture moderates demand. It creates neither
  // irrigation nor new honey credit. No ounces leave or enter the tank.
  const nectar=clamp(w.flow*w.flight/1.05);
  // Consumption and nursing persist when the cooling need is still
  // small. The demand for spreading water grows faster than that base.
  // This is a qualitative split, not a fitted curve or a universal ratio.
  const care=round((size*.0087+brood*.006)*Math.sqrt(active)*(1-.32*nectar));
  const cool=round(size*.0106*active*sun*(1-.10*nectar));
  const cap=peak?round(size*.0036):0;
  const store=h.summer?.water||0;
  const need=care+cool;
  const refill=round(cap*peak);
  const target=Math.max(0,need+refill-store);
  const wind=w.wind>27||w.snow?0:clamp(.28+1.12*w.flight)*(w.wet ? .55:1);
  const carriers=h.adult[3]+h.adult[4]*.06;
  const lift=round(carriers*.18*wind);
  const ask=Math.min(lift,round(target*stationShare(h,l)));
  return {h,size,care,cool,cap,store,need,target,ask,lift,near:summerRules.shortTrip,far:distance(h,l,w),sun};
}

// A single immutable allotment precedes transfers, illness, swarms and
// harvest. Integer rounding can leave spare capacity, never excess water.
export function yardWater(hives,l,w){
  const avg=thermalLoad(w,true),peak=thermalLoad(w);
  const supply=banks(l)*summerRules.station;
  const active=hives;
  const rows=active.map(h=>request(h,l,w,avg,peak));
  const demand=sum(rows.map(r=>r.ask));
  const share=demand?Math.min(1,supply/demand):0;
  for(const r of rows)r.station=Math.floor(r.ask*share);
  return {avg,peak,supply,demand,rows};
}
function waterDay(r){
  const {station,target,lift,near,far,care,cool,store,cap}=r;
  const distant=Math.max(0,Math.min(target-station,Math.floor((lift-station)*nearRatio(far))));
  let water=store+station+distant;
  const useShare=care+cool?care/(care+cool):0;
  const used=Math.min(care,round(water*useShare));water-=used;
  const spread=Math.min(cool,water);water-=spread;
  const carry=Math.min(cap,water),other=water-carry;
  const missing=care+cool-used-spread;
  const travel=station*near+distant*far;
  return {store,station,distant,used,spread,carry,other,missing,travel};
}
const nearRatio=far=>1/(1+far/720);

// Heat uses a separate 0–1000 bookkeeping scale. These scores are not
// Celsius, calories or observed percentages. A warm start of night limits
// discharge, leaving less empty capacity for tomorrow's afternoon peak.
export function thermalDay(r,w,avg,peak){
  const {h,size,sun,cool,need,target}=r;
  const q=waterDay(r);
  const before=h.summer?.warm||0;
  const volume=clamp(h.honey/1120);
  const frames=(h.parts.expansion ? .09:0)+(h.parts.super ? .06:0);
  const room=unit(.16+volume*.39+clamp(size/30000)*.22+frames);
  const incoming=unit(avg*sun);
  const absorb=Math.min(Math.max(0,room-before),round(incoming*.58));
  let left=incoming-absorb;
  const air=1/opening(h);
  const fan=Math.min(left,round(incoming*air*(.075+.055*clamp((w.wind-2)/12))));
  left-=fan;
  const wet=clamp((w.humidity-35)/65);
  const evaporate=Math.min(left,round(incoming*air*(1-.5*wet)*.46*(cool?q.spread/cool:0)));
  left-=evaporate;
  const atDusk=before+absorb;
  const release=Math.min(atDusk,round(atDusk*clamp((94-lowAir(w))/22,.08,1)));
  const warm=atDusk-release;
  const shortage=need?q.missing/need:0;
  const trip=clamp(q.travel/Math.max(1,size*14));
  // One effort deduction, in place of the simple hot-day proxy. It
  // includes travel and fanning. It is not a second mortality charge.
  const burden=avg*sun*opening(h);
  const work=clamp(.37*burden+.41*trip+.30*shortage+.42*left/1000,0,1.65);
  const load=clamp(.18*burden+1.55*left/1000+.63*shortage,0,1.75);
  const severity=clamp((highAir(w)-summerRules.ramp)/(summerRules.full-summerRules.ramp));
  return {q,before,incoming,room,absorb,fan,evaporate,left,release,warm,work,load,severity,peak,target};
}
export function summerDay(g,h,w,l,allotment){
  const base=coolingLoad(h,w,l.improved,true);
  const last=h.summer;
  if(!allotment){
    if(!last)return {effort:base,stress:base};
    if(!last.water&&!last.warm&&!last.learned){
      delete h.summer;
      return {effort:base,stress:base};
    }
    // One final cool-day accounting step uses the short-lived reserve.
    allotment={r:{...request(h,l,w,0,0),station:0},avg:0,peak:0};
  }
  const {r,avg,peak}=allotment;
  const a=thermalDay(r,w,avg,peak),{q,severity}=a;
  const effort=base+(a.work-base)*severity;
  const stress=base+(a.load-base)*severity;
  const learn=banks(l)&&q.station?1:-1;
  h.summer={
    site:l.key,age:careerDays(g),water:q.carry,warm:a.warm,learned:clamp(familiar(h,l)+learn,0,3),
    // Previous water, nearby, distant, care, spread, other and unmet.
    flow:[q.store,q.station,q.distant,q.used,q.spread,q.other,q.missing],
    // Previous warmth, new load, absorbed, fan, evaporation, residual, night release.
    heat:[a.before,a.incoming,a.absorb,a.fan,a.evaporate,a.left,a.release],
    work:round(effort*1000),stress:round(stress*1000)
  };
  return {effort,stress};
}

// All hives in the same yard use the same local weather. Allocate by
// position in the unmodified live list. The group never reorders hives.
export function summerYard(hives,l,w){
  delete l.basinActivity;
  if(highAir(w)<=summerRules.hot||!hives.length)return null;
  const plan=yardWater(hives,l,w);
  // The observable band belongs to the whole site. An individual new hive
  // cannot change yesterday's records at a common source.
  if(plan.supply)l.basinActivity=plan.demand>plan.supply?4:
    plan.demand>plan.supply*.60?3:plan.demand>0?2:1;
  return plan.rows.map(r=>({r,avg:plan.avg,peak:plan.peak}));
}

// A glance at a shared basin is not a water meter. These coarse labels
// describe the area. A visitor may come from any colony on or off site.
export function summerSigns(h,l,w,mode){
  const peak=highAir(w),places=banks(l);
  if(peak<summerRules.hot&&!places)return;
  const hot=thermalLoad(w)*effectiveSun(h,l);
  const breeze=mode==='quiet'||w.snow;
  const stops=!places?0:w.flight<.13||w.snow?1:l.basinActivity||1;
  const fan=breeze||hot<.20?0:hot>.56||mode==='fan'?2:1;
  return {high:peak,rh:w.humidity,dry:w.drought,places,stops,fan,site:l.key};
}
export const matchingSummer=(a,b)=>!a&&!b||!!a&&!!b&&
  ['high','rh','dry','places','stops','fan','site'].every(k=>a[k]===b[k]);

export function bankPlan(l,key){
  const count=choice(Number(key),[1,4,20,100]);
  check(banks(l),'Install the first water station in Ground.');
  check(banks(l)+count<=SITES[l.key].cap,'This site has no room for that many basins.');
  return {count,cost:IMPROVEMENTS.water[1]*count,work:count>20?4:count>4?2:1};
}
export function expandStation(g,key){
  const l=site(g),q=bankPlan(l,key);
  attendSite(g,l.key);hours(g,q.work);cash(g,-q.cost,'More water basins');
  l.extraBasins=(l.extraBasins||0)+q.count;delete l.basinActivity;
  return 'Water station expanded. Watch for returning visitors on later days.';
}

const valid=x=>check(x,'Invalid summer water or heat record.');
const number=(n,max,low=0)=>valid(Number.isSafeInteger(n)&&n>=low&&n<=max);
const fields=(o,keys)=>valid(o&&typeof o==='object'&&!Array.isArray(o)&&
  Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)));
const points=(a,n,max)=>{valid(Array.isArray(a)&&a.length===n);for(const x of a)number(x,max)};
export function verifyStation(l){
  if(l.basinActivity!==undefined){valid(l.improved.water);number(l.basinActivity,4,1)}
  if(l.extraBasins===undefined)return;
  valid(l.improved.water);number(l.extraBasins,SITES[l.key].cap-1,1);
}
export function verifySun(r){
  const q=r.sun;if(q===undefined)return;
  fields(q,['high','rh','dry','places','stops','fan','site']);
  choice(q.site,SITES);number(q.high,160,r.temp);number(q.rh,100);valid(typeof q.dry==='boolean');
  number(q.places,SITES[q.site].cap);number(q.stops,4);number(q.fan,2);
  valid(!!q.places===r.water&&!!q.stops===r.water&&(q.high>=summerRules.hot||r.water));
  valid(r.mode!=='quiet'||!q.fan);
}
export function verifySummer(g,h){
  const s=h.summer;if(s===undefined)return;
  fields(s,['site','age','water','warm','learned','flow','heat','work','stress']);
  choice(s.site,SITES);number(s.age,careerDays(g));number(s.water,5000);
  number(s.warm,1000);number(s.learned,3);number(s.work,1650);number(s.stress,1750);
  points(s.flow,7,500000);points(s.heat,7,1000);
  const [store,station,distant,used,spread,other]=s.flow;
  valid(store+station+distant===used+spread+other+s.water&&store<=5000);
  valid(station<=SITES[s.site].cap*summerRules.station);
  const [before,incoming,absorb,fan,wet,left,release]=s.heat;
  valid(incoming===absorb+fan+wet+left&&before+absorb<=1000&&before+absorb===release+s.warm);
}

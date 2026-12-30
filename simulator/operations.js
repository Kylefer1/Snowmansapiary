// Optional crew routes spend actual worker capacity, use the same individual
// actions as a manual visit, and never infer mite burden from hidden values.
import {SITES,OFFERS} from './data.js?v=1-2';
import {check,choice,amount,sky,site,stamp,hive,log,roll,profile,dollars,cash,hours,sum,id,award} from './core.js?v=1-2';
import {workers,colony,food,harvestable,recommended,observe,brood} from './colony.js?v=1-2';
import {manage,addHive,available,attend} from './apiary.js?v=1-2';
import {honey,extractCost} from './honey.js?v=1-2';
import {capacity} from './business.js?v=1-2';

export const jobs={
  survey:'Careful frame checks',
  sample:'Mite monitoring',
  level:'Correct tilted stands',
  winter:'Fit insulation',
  harvest:'Harvest above plan'
};
export const routeCapacity=g=>Math.max(0,capacity(g)-(g.staff.used||0));
export function travel(g,key){
  const p=SITES[key];
  return (!p.miles||g.routes[key]===g.day)?{hours:0,cost:0}:{hours:p.miles>20?2:1,cost:Math.round(p.miles*(g.gear.truck?39:85))};
}
function eligible(g,h,key){
  const w=sky(g);
  if(h.dead||h.site!==g.location||h.quarantine)return false;
  if(key==='survey')return (!h.reading||g.day-h.reading.day>=14)&&!h.rob&&w.temp>53&&!w.snow&&!w.wet;
  if(key==='sample')return workers(h)>=1800&&(!h.sample||g.day-h.sample.day>=17);
  if(key==='level')return h.tilt>2;
  if(key==='winter')return !h.insulated;
  return !!(h.reading&&g.day-h.reading.day<=21&&recommended(h)>=16);
}
export function plan(g,key,n){
  choice(key,jobs);n=amount(n,1,500);
  const trip=travel(g,g.location);
  const roster=g.hives.filter(h=>eligible(g,h,key));
  const hrs=key==='winter'||key==='level'?2:1;
  const limit=Math.max(0,Math.min(n,Math.floor(routeCapacity(g)/hrs),roster.length));
  const stops=roster.slice(0,limit).map(h=>{
    const crop=key==='harvest'?Math.min(96,Math.floor(recommended(h)/16)):0;
    const fee=({level:300,survey:0,sample:300,winter:1700,harvest:extractCost(g,crop*16)})[key];
    return {id:h.id,qty:crop,fee};
  });
  return {stops,hrs:limit*hrs,total:roster.length,travel:trip.hours,fee:trip.cost+sum(stops.map(x=>x.fee)),crop:sum(stops.map(s=>s.qty))};
}
export function runRoute(g,a){
  check(g.staff.count&&!g.staff.arrears,'Hire a paid crew first.');
  check(a.key!=='harvest'||g.gear.extractor,'A powered extractor is required for a commercial run.');
  const q=plan(g,a.key,a.qty);
  check(q.stops.length,'No eligible visits or no remaining crew hours. Check the weather and records.');
  check(q.fee<=g.cash||g.infinite,'The route exceeds the available cash.');
  check(q.travel<=g.hours,'Allow time for travel.');
  const remember=g.selected,before=g.cash,prior=g.hours;
  for(const stop of q.stops){
    g.selected=stop.id;
    // Temporarily allocate only this stop’s labor. The keeper pays for one
    // round trip while all remaining hours belong to the assigned crew.
    const h=hive(g);attend(g,h);const left=g.hours;g.hours+=2;
    if(a.key==='survey'){
      h.inspections++;h.stress+=.24*profile(g).risk;h.reading=observe(g,h);
      log(g,'Crew visit • '+h.reading.text,h,'inspection');
    }else if(a.key==='harvest')honey(g,{type:'harvest',qty:stop.qty,accept:false});
    else manage(g,{type:'care',key:a.key});
    g.hours=left;
  }
  g.staff.used=(g.staff.used||0)+q.hrs;
  g.selected=remember;
  check(g.infinite||before-g.cash===q.fee,'Route quote changed. Replan the trip.');
  check(g.hours===prior-q.travel,'Travel hours did not reconcile.');
  const note=jobs[a.key]+' • '+q.stops.length+' stops, '+q.hrs+' crew hours, '+dollars(q.fee)+(q.crop?', '+q.crop+' lb extracted.':'.');
  log(g,note,null,'crew');return note;
}
export function installLot(g,a){
  const n=amount(a.qty,1,100),land=site(g),p=SITES[land.key],open=available(g,land.key);
  check(g.gear.truck&&g.staff.count&&!g.staff.arrears,'A paid crew and truck are required.');
  check(n<=open.length,'Not enough empty stands.');check(n<=routeCapacity(g),'Not enough unused crew hours.');
  const trip=travel(g,land.key);
  check(sky(g).temp>=48&&sky(g).temp<=93,'Postpone the nuc delivery until a milder day.');
  hours(g,trip.hours+1);cash(g,-(n*24700+trip.cost),p.name+' • '+n+' nuc and hive sets, including delivery','asset');
  g.routes[land.key]=g.day;
  const initial=g.selected;
  for(const plot of open.slice(0,n)){
    const h=colony(g,{...OFFERS.field,condition:88,workers:9200,brood:5900},plot,'timber',land.key);
    addHive(g,h);
  }
  if(initial)g.selected=initial;
  g.staff.used=(g.staff.used||0)+n;
  return n+' colonies installed on separate stands.';
}

// Optional crew routes spend actual worker capacity, use the same individual
// actions as a manual visit, and never infer mite burden from hidden values.
import {marks} from './instruments.js?v=1-23-1';
import {reviewStops,recordRoute} from './crew-care.js?v=1-23-1';
import {pitch} from './ground.js?v=1-23-1';
import {drawCharge} from './extraction.js?v=1-23-1';
import {SITES,OFFERS,TREATMENTS} from './data.js?v=1-23-1';
import {check,choice,amount,sky,site,stamp,hive,log,roll,profile,dollars,cash,hours,sum,id,award} from './core.js?v=1-23-1';
import {workers,colony,food,harvestable,recommended,observe,brood,telemetry} from './colony.js?v=1-23-1';
import {manage,addHive,available,attend} from './apiary.js?v=1-23-1';
import {honey} from './honey.js?v=1-23-1';
import {capacity} from './business.js?v=1-23-1';

export const jobs={
  survey:'Careful frame checks',
  sample:'Mite monitoring',
  level:'Correct tilted stands',
  winter:'Fit insulation',
  harvest:'Harvest above plan'
};
export const routeCapacity=g=>Math.max(0,capacity(g)-(g.staff.used||0));
import {travel} from './core.js?v=1-23-1';
export {travel};
export const routeNames={...jobs,review:'Review sampled hives'};
function ready(g,h,key,w){
  if(h.dead||h.site!==g.location||h.quarantine)return false;
  if(key==='survey')return (!h.reading||g.day-h.reading.day>=14)&&!h.rob&&w.temp>53&&!w.snow&&!w.wet;
  if(key==='sample')return !h.course&&workers(h)>=1800&&(!h.sample||g.day-h.sample.day>=17||((h.sample.used||h.sample.inProgress)&&h.sample.day<g.day));
  if(key==='level')return h.tilt>2||Math.abs(pitch(h))>2;
  if(key==='winter')return !h.insulated;
  return !!(h.reading&&g.day-h.reading.day<=21&&!h.hold&&recommended(h)>=16);
}
export function plan(g,key,n,options={}){
  choice(key,routeNames);n=amount(n,1,500);
  const trip=travel(g,g.location),w=sky(g);
  const review=key==='review'?reviewStops(g,options,w):null;
  const roster=review?review.ready:g.hives.filter(h=>ready(g,h,key,w));
  if(key==='survey')roster.sort((a,b)=>(a.reading?.day??-1)-(b.reading?.day??-1)||a.plot-b.plot);
  if(key==='sample')roster.sort((a,b)=>(a.sample?.day??-1)-(b.sample?.day??-1)||a.plot-b.plot);
  const hrs=key==='winter'||key==='level'?2:1;
  const limit=Math.max(0,Math.min(n,Math.floor(routeCapacity(g)/hrs),roster.length));
  let allowed=roster.slice(0,limit);
  if(options.picks!==undefined){
    check(review&&Array.isArray(options.picks)&&options.picks.length<=limit,'Review your selection of colonies.');
    const ids=new Set(options.picks);
    allowed=allowed.filter(h=>ids.has(h.id));
    check(ids.size===options.picks.length&&allowed.length===ids.size,'The list of eligible hives changed. Review it again.');
  }
  const stops=allowed.map(h=>{
    const crop=key==='harvest'?Math.min(96,Math.floor(recommended(h)/16)):0;
    const fee=review?TREATMENTS[options.method][1]:key==='harvest'?drawCharge('powered',crop*16):({level:300,survey:0,sample:300,winter:1700})[key];
    return {id:h.id,qty:crop,fee};
  });
  const nStops=stops.length;
  const expense=(nStops?trip.cost:0)+sum(stops.map(x=>x.fee));
  const issue=!g.staff.count||g.staff.arrears?'Hire a paid crew first.':
    key==='harvest'&&!g.gear.extractor?'A powered extractor is required for a commercial run.':
    !roster.length?'No eligible stops for this job today.':
    !limit?'Not enough unused crew hours.':
    !nStops?'Choose at least one hive for the route.':
    expense>g.cash&&!g.infinite?'The route exceeds the available cash. Replan with fewer stops.':
    trip.hours>g.hours?'Allow time for travel.':'';
  return {stops,hrs:nStops*hrs,total:roster.length,travel:nStops?trip.hours:0,trip:nStops?trip.cost:0,fee:expense,
    crop:sum(stops.map(s=>s.qty)),blocked:review?.blocked||new Map(),issue};
}
export function runRoute(g,a){
  const q=plan(g,a.key,a.qty,a);
  check(!q.issue,q.issue);
  if(a.expected){
    check(a.expected.serial===g.serial&&a.expected.day===g.day&&a.expected.site===g.location&&a.expected.fee===q.fee&&a.expected.stops.length===q.stops.length&&q.stops.every((v,i)=>v.id===a.expected.stops[i]),'The route changed. Review it again.');
  }
  const remember=g.selected,before=g.cash,prior=g.hours;
  for(const stop of q.stops){
    g.selected=stop.id;
    // Only the trip uses keeper time. Each stop receives the labor
    // in its quote, even if the keeper has no hours left that day.
    const h=hive(g);attend(g,h);const left=g.hours;g.hours+=q.hrs/q.stops.length;
    if(a.key==='survey'){
      h.inspections++;h.stress=Math.min(7,h.stress+.24*profile(g).risk);h.reading=observe(g,h);h.reading.crew=true;
      h.history??=[];h.history.unshift({...h.reading});h.history.length=Math.min(12,h.history.length);
      log(g,'Crew visit • '+h.reading.text,h,'inspection');
    }else if(a.key==='harvest')honey(g,{type:'harvest',method:'powered',qty:stop.qty,accept:false});
    else if(a.key==='review')manage(g,{type:'treat',key:a.method,crew:true});
    else manage(g,{type:'care',key:a.key,crew:true});
    if(a.key!=='survey')check(g.hours===left,'Crew time did not reconcile.');
    if(h.monitor)telemetry(g,h,sky(g),marks.crew|(a.key==='harvest'?marks.harvest:0));
    g.hours=left;
  }
  g.selected=remember;
  g.staff.used=(g.staff.used||0)+q.hrs;
  check(g.infinite||before-g.cash===q.fee,'Route quote changed. Replan the trip.');
  check(g.hours===prior-q.travel,'Travel hours did not reconcile.');
  recordRoute(g,a,q);
  const note=routeNames[a.key]+' • '+q.stops.length+' stops, '+q.hrs+' crew hours, '+dollars(q.fee)+(q.crop?', '+q.crop+' lb extracted.':'.');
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

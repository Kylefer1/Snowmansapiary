// Shared eligibility checks. The route planner works from samples and recent
// observations, without sorting by the private mite or virus indices.
import {TREATMENTS} from './data.js?v=1-24-0';
import {choice,amount,sum,sky,id} from './core.js?v=1-24-0';
import {sealed} from './mites.js?v=1-24-0';
import {queenReady} from './colony.js?v=1-24-0';

export function managementGate(g,h,key,w=sky(g)){
  choice(key,TREATMENTS);
  if(!h||h.dead)return 'Select a living colony first.';
  if(h.quarantine)return 'Wait for the brood review before starting management.';
  if(!h.sample||h.sample.day>g.day||g.day-h.sample.day>16||h.sample.used)return 'Take a new mite sample before choosing management.';
  if(!h.sample.count)return 'No mites counted. Monitor and resample instead.';
  if(h.course)return 'A management window is already in progress.';
  if(h.sample.inProgress)return 'Sample again after the active management window ends.';
  if(key==='break'&&!queenReady(h))return 'A brood break requires a laying queen.';
  if(key==='oxalic'&&(!g.gear.vaporizer||sealed(h)>=1250))return 'This scenario requires equipment and little capped brood.';
  if(key==='rotation'&&(w.temp<52||w.temp>84||w.snow))return 'Outside this fictional management window.';
  return '';
}
export function sampleState(g,h){
  if(h.dead)return 'lost';
  if(h.quarantine)return 'hold';
  if(h.course)return 'active';
  const s=h.sample;
  if(!s)return 'none';
  if(s.used||s.inProgress)return 'follow';
  if(s.day>g.day||g.day-s.day>16)return 'old';
  return s.count?'positive':'clear';
}
export const groups={
  positive:'Positive counts to review',follow:'Review after management',old:'Old samples',none:'No sample on record',
  active:'In progress',hold:'Movement hold',clear:'No mites counted',lost:'Vacant equipment'
};
export function tally(g){
  const counts=Object.fromEntries(Object.keys(groups).map(k=>[k,0]));
  for(const h of g.hives)if(h.site===g.location)counts[sampleState(g,h)]++;
  return counts;
}
export function fileSample(h){
  if(h.sample){
    h.previousSamples??=[];
    h.previousSamples.unshift({...h.sample});h.previousSamples.length=Math.min(h.previousSamples.length,11);
  }
  h.sample=null;
}
export function noteSample(g,h,count,crew){
  fileSample(h);
  h.sample={id:id(g),day:g.day,count,used:false,crew:!!crew,inProgress:!!h.course};
}
export function recordCare(g,h,key,crew){
  Object.assign(h.sample,{used:true,method:key,managed:g.day,delegated:!!crew});
}
export function recordRoute(g,a,q){
  g.routeHistory??=[];
  const row={id:id(g),day:g.day,site:g.location,task:a.key,stops:q.stops.map(p=>p.id),
    hours:q.hrs,travel:q.travel,trip:q.trip,total:q.fee,crop:q.crop};
  if(a.key==='review'){row.method=choice(a.method,TREATMENTS);row.minimum=amount(a.minimum,1,300)}
  g.routeHistory.unshift(row);g.routeHistory.length=Math.min(g.routeHistory.length,12);
}
export function reviewStops(g,a,w=sky(g)){
  const method=choice(a.method,TREATMENTS),minimum=amount(a.minimum,1,300);
  const list=g.hives.filter(h=>h.site===g.location&&sampleState(g,h)==='positive'&&h.sample.count>=minimum);
  // Put old records at the front so a newer record cannot push them out
  // of their review window while a small crew works across a large site.
  list.sort((a,b)=>a.sample.day-b.sample.day||b.sample.count-a.sample.count||a.plot-b.plot);
  const ready=[],blocked=new Map();
  for(const h of list){
    const reason=managementGate(g,h,method,w);
    if(reason)blocked.set(reason,1+(blocked.get(reason)||0));
    else ready.push(h);
  }
  return {ready,blocked};
}

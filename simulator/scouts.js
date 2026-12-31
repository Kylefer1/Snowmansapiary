// A scout is a role within a worker cohort. These indices describe
// competing recruitment, never additional workers or observed nest GPS.
import {SITES} from './data.js?v=1-23-2';
import {attendSite,check,choice,clamp,cash,hours,log,noise,profile,roll,sky,sum,travel} from './core.js?v=1-23-2';

export const cavities=[
  {name:'Cottonwood hollow',key:'hollow',note:'Repeated trips to a tree opening can draw more scouts. Individual scouts explore before the group moves.'},
  {name:'Old shed',key:'shed',note:'An opening under a roof can attract scouts. A structure is outside the catch area. Watch from the simulated observation point.'},
  {name:'Creek willow',key:'willow',note:'A scout may switch sites. Signals on the cluster can recruit more visitors to one place and interrupt dances for another.'}
];
export const perches=[
  {name:'Low orchard limb',x:.18,y:.326},
  {name:'Garden trellis',x:.805,y:.343},
  {name:'High in the crown',x:.14,y:.19},
  {name:'Across the fence',x:.798,y:.256}
];
export const outcomes={
  housed:'New stand under observation',stayed:'Group stayed',left:'Left a new stand',
  lost:'Colony lost',passed:'Let it pass',gone:'Moved to a new site',
  missed:'Catch missed',unseen:'Lost sight of the cluster'
};
export const labels=['No traffic yet','Occasional scouts','Repeated visits','Strong recruitment','Scouts gathering'];
export const band=x=>x>=70?4:x>=37?3:x>=14?2:x?1:0;
const stream=s=>s.visitor?851:s.origin;
const at=(q,j,k)=>noise(q.seed,j,k);
export function firstSearch(g,s){
  // Store the draw key so a later clock rewind or a journal entry cannot
  // replace the original options. No search is simulated for older saves.
  const seed=1+Math.floor(noise(g.seed,s.day,stream(s)*577+92)*2000000000);
  const quality=cavities.map((_,i)=>30+Math.floor(noise(seed,i,64)*65));
  const distance=cavities.map((_,i)=>2+Math.floor(noise(seed,i,65)*18));
  const interest=cavities.map((_,i)=>Math.round((quality[i]/10+3)*noise(seed,i,66)));
  const perch=(s.reachable?0:2)+Math.floor(noise(seed,0,67)*2);
  return {seed,perch,count:sum(s.adult),quality,distance,interest,round:0,weatherDelay:0,
    winner:-1,visits:[0,0,0],trail:[],initial:s.honey,consumed:0,help:false};
}
export const searchOf=(g,s)=>s.search||firstSearch(g,s);
export function startSearch(g,s){
  return s.search??=firstSearch(g,s);
}
export function setAccess(g,s,reach){
  const q=startSearch(g,s);s.reachable=reach;
  q.perch=(reach?0:2)+q.perch%2;
}
export const leader=q=>q.winner>=0?q.winner:q.interest.indexOf(Math.max(...q.interest));
export const perchOf=(g,s)=>perches[searchOf(g,s).perch];
export const sourceOf=(g,s)=>s.visitor?null:g.hives.find(h=>h.id===s.origin);
export function stageOf(q,w){
  if(w.flight<.13||w.wet)return 'shelter';
  if(q.winner>=0)return 'warm';
  if(Math.max(...q.interest)>=34)return 'rally';
  return 'explore';
}
export const stages={
  shelter:['Sheltering','Few scouts can fly in this weather. A cluster can wait as the weather changes.'],
  explore:['Exploring','Watch for short departures and returning dancers on the cluster. Different scouts can favor different places.'],
  rally:['Recruiting','Repeated visits are building along a route. One busy route alone does not establish the final choice.'],
  warm:['Preparing to lift','Scouts have gathered at a candidate site. Worker piping can help warm the group before liftoff.'],
  airborne:['Moving on','The group is leaving or has gone out of sight. The kit and carrier stayed with you.'],
  installed:['New stand','The group has moved into a box. Quiet entrance checks over the next few days can show whether it stays.']
};
// Three bouts per game day, with less exploration in poor weather. Positive
// recruitment and dampening from other routes use the previous bout only.
// Agreement at a cavity can arise before every scout agrees.
function bout(q,flight){
  const effort=clamp(flight),t=q.round++;
  if(effort<.13)return;
  const seen=q.interest,peak=Math.max(...seen);
  const next=seen.map((v,i)=>{
    const quality=q.quality[i]/100;
    const reach=1-q.distance[i]*.016;
    const recruits=(1+quality*8.9+v*.18)*reach;
    const rival=Math.max(0,peak-v)*.12;
    const cue=at(q,t,600+i);
    const traffic=Math.max(0,Math.round((recruits*(.54+cue*.88)-rival)*effort));
    q.visits[i]+=traffic;
    const fade=q.winner===-1?1.7:q.winner===i?0:9;
    return clamp(v+traffic-Math.round((fade+rival*.55)*effort),0,100);
  });
  q.interest=next;
  if(q.winner<0){
    const i=leader(q);
    if(next[i]>=70&&q.visits[i]>=64)q.winner=i;
  }
}
const canSearch=w=>!w.wet&&w.flight>=.13;
export function surveyDay(g,s,w){
  const q=startSearch(g,s),before=q.winner,fly=canSearch(w);
  const need=Math.min(s.honey,Math.max(1,Math.ceil(sum(s.adult)*(fly ? .000081 : .000052))));
  q.consumed+=need;s.honey-=need;
  for(let i=0;i<3;i++)bout(q,fly?w.flight:0);
  q.trail.unshift({age:q.round/3,fly,interest:q.interest.slice()});
  q.trail.length=Math.min(q.trail.length,6);
  if(before<0&&q.winner>=0)log(g,'Scouts are gathering at one opening. Check the cluster before the next good flight.',sourceOf(g,s),'queen');
}
export function reviewCatch(g,s,help=false){
  const trip=travel(g,s.site),q=searchOf(g,s);
  const free=g.hives.filter(h=>h.site===s.site).length<SITES[s.site].cap;
  const issue=s.attempted?'This group has already lifted off.':
    !s.reachable?'Beyond safe reach. Let it move on.':
    sourceOf(g,s)?.quarantine?'This colony is on a movement hold.':
    !free?'No stand is free here.':
    !g.gear.net||!g.gear.spare?'You need a carrier, an empty kit and a free stand.':'';
  const fee=help?900:0,work=help?1:2;
  return {trip,issue,work,fee,time:work+trip.hours,cost:fee+trip.cost,late:q.winner>=0};
}
// One ID through the whole move. An archive entry replaces the live
// object, not a second body of bees. Food figures are ounces.
export function recordMove(g,s,result,child=null){
  const q=searchOf(g,s),book=g.swarmBook??=[];
  const entry={id:s.id,site:s.site,origin:s.origin,visitor:!!s.visitor,day:g.day,result,
    colony:child?.id||0,width:child?.width||0,count:sum(s.adult),carried:q.initial,consumed:q.consumed,remaining:s.honey,
    perch:q.perch,winner:q.winner,help:q.help,age:q.round/3,interest:q.interest.slice()};
  book.unshift(entry);book.length=Math.min(book.length,32);
  if(child)child.arrival={from:s.id,help:q.help,checked:false};
  g.swarms=g.swarms.filter(x=>x.id!==s.id);
  return entry;
}
export function sendOn(g,s,reason){
  if(s.attempted)reason='missed';
  const e=recordMove(g,s,reason);
  g.departed=(g.departed||0)+e.count;
  if(s.visitor)g.outsideDeparted=(g.outsideDeparted||0)+e.count;
  const msg=reason==='passed'?'You left the cluster to continue its search.':
    reason==='missed'?'The catch did not hold. The cluster moved on.':
    reason==='unseen'?'The cluster is no longer in sight. Its destination is uncertain.':
    'Scouts found a new cavity and the cluster moved on.';
  log(g,msg,sourceOf(g,s),'queen');return msg;
}
export function moveDay(g,w){
  for(const s of g.swarms.slice()){
    if(s.day>=g.day)continue;
    const q=startSearch(g,s);
    if(s.attempted){sendOn(g,s,'missed');continue}
    // The advertised grace period is always honored. At the edge of the
    // window a storm or undecided scouts can give one or two extra days.
    if(g.day>s.until){
      if(q.winner>=0&&canSearch(w)){sendOn(g,s,'gone');continue}
      if(q.weatherDelay>=2){sendOn(g,s,'unseen');continue}
      q.weatherDelay++;s.until=g.day;
    }
    surveyDay(g,s,w);
    if(g.day===s.until&&q.weatherDelay===0)log(g,'The swarm may leave after today. Review safe access and available gear.',sourceOf(g,s),'queen');
  }
}
export function catchCluster(g,a,transfer){
  const s=g.swarms.find(x=>x.id===Number(a.id));
  check(s&&s.site===g.location&&s.reachable&&!s.attempted&&g.day<=s.until,'This cluster is out of reach. No unsafe removal.');
  check(a.help===undefined||typeof a.help==='boolean','Choose an available option.');
  const help=!!a.help;
  const width=choice(a.width??10,[8,10]);
  const p=reviewCatch(g,s,help);check(!p.issue,p.issue);
  attendSite(g,s.site);hours(g,p.work);
  // Create the same possible target ID for both paths. A helper invoice
  // must not select a different worker cohort or establishment draw.
  const pay=()=>{if(p.fee)cash(g,-p.fee,'Swarm helper')};
  const q=startSearch(g,s);q.help=help;
  const draw=s.visitor?roll(g,null,857):roll(g,s,48);
  const risk=(.17+(p.late ? .13 : 0)+(sky(g).gust>29 ? .055 : 0))*(help ? .47 : 1)*profile(g).risk;
  if(draw<risk){
    pay();s.attempted=true;
    const msg='The cluster lifted off before the queen settled. The equipment remains.';
    log(g,msg,sourceOf(g,s),'queen');return msg;
  }
  const child=transfer(s,width);
  recordMove(g,s,'housed',child);pay();
  return 'Swarm housed. Watch for signs that it stays.';
}
export function leaveCluster(g,a){
  const s=g.swarms.find(x=>x.id===Number(a.id)&&x.site===g.location);
  check(s,'The group is no longer here.');
  return sendOn(g,s,s.attempted?'missed':'passed');
}
export function recordArrival(g,h,outcome){
  if(!h.arrival)return;
  const e=g.swarmBook?.find(x=>x.id===h.arrival.from&&x.colony===h.id);
  if(e){e.result=outcome;e.resolved=g.day}
  delete h.arrival;
}
export function checkArrival(g,h){
  check(h&&!h.dead&&h.pending&&h.arrival&&!h.arrival.checked,'No new arrival needs a check.');
  attendSite(g,h.site);hours(g,1);
  h.arrival.checked=true;
  const msg='Quiet check complete. Follow the returning flights until the group settles.';
  log(g,msg,h,'queen');return msg;
}
export function departAgain(g,h,n){
  g.departed=(g.departed||0)+n;
  if(h.visitor)g.outsideDeparted=(g.outsideDeparted||0)+n;
  recordArrival(g,h,'left');
}
export function shiftSearches(g,diff){
  if(!diff)return;
  // Old observations remain historical. A jump changes neither the amount
  // of food carried nor the evidence already gathered by scouts.
  for(const s of g.swarms)startSearch(g,s);
}

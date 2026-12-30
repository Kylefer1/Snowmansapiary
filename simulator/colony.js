import {startSearch,recordArrival} from './scouts.js?v=1-7';
import {localSky,landRules} from './flora.js?v=1-7';
import {encounter,protectedRush,watchReport,coolingLoad} from './gate-ecology.js?v=1-7';
import {settlement} from './ground.js?v=1-7';
import {drainDay} from './extraction.js?v=1-7';
import {built,superMass,superRoom,woodDay,fitIssues} from './woodware.js?v=1-7';
import {PEG, STANDS, PLOTS, FEEDERS, QUEENS} from './data.js?v=1-7';
import {clamp,sum,profile,roll,log,award,id,message,weight,sky,stamp} from './core.js?v=1-7';

export const workers=h=>sum(h.adult);
export const brood=h=>sum(h.eggs)+sum(h.drones);
export const food=h=>h.honey+h.feed;
export const strength=h=>workers(h)+h.males;
export const deepRoom=h=>h.width*(2900*built(h.parts.frames)+(h.parts.expansion?2080*built(h.parts.expansion):0));
export const room=h=>deepRoom(h)+Math.round(12800*superRoom(h)/920)-(h.feeder==='frame'?1850:0);
export const pressure=h=>(workers(h)+brood(h)*.45+h.honey*4)/Math.max(1,room(h));
export const capacity=h=>Math.max(240,Math.floor(h.width*(70*built(h.parts.frames)+(h.parts.expansion?43*built(h.parts.expansion):0)))+superRoom(h)-Math.floor(brood(h)/135));
export const queenReady=h=>h.queen==='laying'&&!h.breakDays;
// superCells is a location tag on existing worker cohorts. Never add it to brood().
export const upperBrood=h=>h.superCells?sum(h.superCells):0;
export const reservedFrames=h=>upperBrood(h)?Math.min(h.crop,Math.ceil(superRoom(h)*2/h.width)):0;
export const harvestable=h=>!h.dead&&h.parts.super&&h.hold<=0&&!h.quarantine?Math.max(0,Math.min(h.crop-reservedFrames(h),h.honey-240)):0;
export const recommended=h=>Math.max(0,Math.min(harvestable(h),h.honey-960));
const stack=(n,days)=>Array.from({length:days},(_,i)=>Math.floor(n/days)+(i<n%days?1:0));
export const adults=n=>[.29,.24,.08,.39,0].map((x,i)=>i===3?n-Math.floor(n*.29)-Math.floor(n*.24)-Math.floor(n*.08):Math.floor(n*x));
const spec=(condition,depth,width)=>({condition,depth,width,age:0});
export function colony(g,offer,plot,stand,location=g.location){
  const {condition:c,width:w}=offer;
  const parts={board:spec(c,'base',w),body:spec(c,'deep',w),frames:spec(c,'deep',w),cover:spec(c,'roof',w)};
  if(offer.super)parts.super=spec(c,'medium',w);
  const key=id(g);
  return {
    id:key,name:'Hive '+(++g.hiveCount),site:location,plot,stand,width:w,parts,
    installed:g.day,tilt:PLOTS[plot%4][2],wear:100,weeds:plot%4===2?36:8,barrier:false,leak:c<55,
    ants:0,spill:0,rob:0,reduced:false,snow:0,damp:0,vent:'standard',insulated:false,
    feeder:null,fouling:0,feed:0,honey:342,crop:0,nectar:0,pollen:44,
    eggs:stack(offer.brood,PEG.worker),drones:stack(Math.floor(offer.brood*.05),PEG.drone),
    adult:adults(offer.workers),males:Math.floor(offer.workers*.035),born:0,lost:0,broodLost:0,
    exported:0,received:0,queen:'laying',queenAge:115,queenDue:0,breakDays:0,cells:0,
    temperament:.72+roll(g,{id:key},1)*.56,fecundity:.96+roll(g,{id:key},4)*.12,
    mites:offer.mites,viral:0,beetles:0,moth:0,quarantine:false,sample:null,hold:0,
    lastMethod:'',repeats:0,course:null,stress:0,sore:0,inspections:0,reading:null,
    monitor:null,spider:false,prey:[],spiderBees:0,spiderFlies:0,lastHunt:null,
    notes:[],dead:'',deathDay:null,starved:0,forage:0,consumed:0,ripened:0,harvested:0,
    lastSwarm:-999,visit:0,lastCold:0,wintered:false,pending:0,routeDay:-1,
    swarmRisk:0,trip:0
  };
}
// Transfer fractions separately for each age class. Remainders stay with the donor.
export function take(array,share){
  return array.map((x,i)=>{const n=Math.floor(x*share);array[i]-=n;return n});
}
export function takeWorkerBrood(h,share){
  // The medium frames remain on the parent hive. Split from compatible deep frames.
  return h.eggs.map((count,i)=>{
    const n=Math.floor((count-(h.superCells?.[i]||0))*share);
    h.eggs[i]-=n;return n;
  });
}
export function lose(h,n){
  let left=Math.max(0,Math.round(n));
  for(const i of [3,2,1,0,4]){
    const loss=Math.min(left,h.adult[i]);left-=loss;h.adult[i]-=loss;h.lost+=loss;
  }
  return Math.round(n)-left;
}
export function eat(h,n){
  const fromFeed=Math.min(h.feed,n);
  h.feed-=fromFeed;
  const fromHoney=Math.min(h.honey,n-fromFeed);
  h.honey-=fromHoney;h.crop=Math.min(h.crop,h.honey);h.consumed+=fromFeed+fromHoney;
  return n-fromFeed-fromHoney;
}
export function fail(g,h,why){
  if(h.dead)return;
  if(h.arrival){recordArrival(g,h,'lost');h.pending=0}
  h.dead=why;h.deathDay=g.day;
  h.lost+=strength(h);h.broodLost+=brood(h);h.adult.fill(0);h.eggs.fill(0);h.drones.fill(0);
  delete h.superCells;h.queen='absent';h.queenDue=0;h.review=null;h.males=0;h.course=null;h.foraging=0;
  log(g,`Colony lost. ${why} The box remains. Review its journal before restocking.`,h,'loss');
}
export function succession(g,h,reason,advanced=false){
  h.queen='absent';h.queenDue=0;h.line=null;
  const viable=advanced||sum(h.eggs.slice(0,5))>0;
  if(viable&&workers(h)>=2200){
    h.queen='raising';h.queenDue=g.day+(advanced?6:PEG.queen-2);
    if(!advanced){const i=h.eggs.findIndex(x=>x>0);if(i>=0){h.eggs[i]--;if(h.superCells)h.superCells[i]=Math.min(h.superCells[i],h.eggs[i])}}
  }
  log(g,reason+(h.queenDue?' The colony is raising a successor.':' No young brood or workforce for a replacement.'),h,'queen');
}
export function depart(g,h){
  if(h.dead||!queenReady(h)||workers(h)<1000||g.swarms.some(s=>s.origin===h.id))return false;
  const migrant=take(h.adult,.39+roll(g,h,33)*.14);
  const provisions=Math.min(h.honey,Math.ceil(sum(migrant)/850));
  h.honey-=provisions;h.crop=Math.min(h.crop,h.honey);h.exported+=sum(migrant);h.cells=0;h.lastSwarm=g.day;
  g.swarms.push({id:id(g),origin:h.id,site:h.site,adult:migrant,honey:provisions,queenAge:h.queenAge,
    fecundity:h.fecundity,temperament:h.temperament,line:h.line?{...h.line}:null,mites:h.mites,day:g.day,until:g.day+profile(g).grace,
    reachable:!h.quarantine&&roll(g,h,28)>.12,attempted:false});
  startSearch(g,g.swarms.at(-1));
  succession(g,h,'A swarm left with the old queen and many flying workers.',true);
  return true;
}
export function spiderHunt(g,h,prey){
  if(!h.spider||h.dead||h.lastHunt===g.day)return false;
  if(prey==='bee'&&workers(h)>0){lose(h,1);h.spiderBees++}
  else {prey='fly';h.spiderFlies++}
  h.lastHunt=g.day;h.prey.push([g.day,prey]);h.prey=h.prey.filter(([d])=>d>g.day-30);
  if(prey==='bee'||h.spiderFlies===1)log(g,'Under the lid, the jumping spider caught one '+(prey==='bee'?'worker.':'fly.'),h,'wildlife');
  return true;
}
function pests(g,h,w,risk,other){
  const n=workers(h),unguarded=clamp(1-n/(h.parts.super?15000:8600));
  const before=h.mites, broodFactor=clamp(brood(h)/11000);
  const selection=h.line?.key==='hygienic'?clamp((h.line.age-PEG.worker)/36)*h.line.expression:0;
  h.mites=clamp(h.mites+(h.mites+.08)*((.012-.0038*selection)*broodFactor-.002)+(h.rob?.009:0),.015,45);
  if(h.course){
    const t=h.course;
    // Fictional pressure points, never percentages of clinical efficacy.
    const shield=t.key==='oxalic'&&sum(h.eggs.slice(9))>250;
    const relief=t.key==='break'?(t.days<7?.18:.025):t.key==='oxalic'?(shield?.04:.73):(.27/(1+h.repeats*.45));
    h.mites=Math.max(.04,h.mites-relief*(.74+roll(g,h,41)*.46));
    if(--t.days===0){h.course=null;log(g,'Management window ended. A fresh sample is the only way to check the result.',h,'care')}
  }
  if(h.hold>0)h.hold--;
  if(h.breakDays>0)h.breakDays--;
  h.viral=clamp(h.viral+Math.max(0,h.mites-2.4)*.009*risk-.005,0,6);
  if(before<3&&h.mites>=3&&!h.sample&&profile(g).mentor)log(g,'Mae suggests scheduling a mite sample. Surface sightings can be misleading.',h,'care');
  if(h.viral>.7&&roll(g,h,102)<.038)log(g,'A worker has crumpled wings. Several causes are possible. Check the sampling history.',h,'care');
  const warm=w.temp>64;
  const bug=h.spider?.78:1;
  h.beetles=clamp(h.beetles+(warm?(unguarded*.27+.024)*bug:-.05)-(1-unguarded)*.03,0,12);
  h.moth=clamp(h.moth+(warm&&unguarded>.32?unguarded*.17:-.06),0,12);
  if(h.beetles>6||h.moth>5){h.parts.frames.condition=Math.max(0,h.parts.frames.condition-.33);h.nectar=Math.max(0,h.nectar-3)}
  const leak=h.leak||h.tilt>3||h.parts.cover.condition<30||fitIssues(h).exposed;
  h.spill=clamp(h.spill-.07,0,2);
  if(h.feeder&&h.feed){
    const f=FEEDERS[h.feeder];
    h.fouling=clamp(h.fouling+.014);
    if(roll(g,h,52)<f[3]*(.14+h.fouling*.12)){h.feed=Math.max(0,h.feed-2);h.spill+=.37;if(h.fouling>.6)lose(h,1)}
  }
  const road=(STANDS[h.stand].contact+(h.weeds>40?1.6:0))*(h.barrier&&h.weeds<40?.16:1);
  const ants=h.ants;
  h.ants=clamp(h.ants+(warm?road*(.023+h.spill*.18)-.018:-.09),0,8);
  if(ants<1&&h.ants>=1)log(g,'A line of ants reaches the landing board. Look for spills, wide contacts and grass bridges.',h,'yard');
  if(h.ants>3&&unguarded>.35&&g.day%3===0)eat(h,2);
  const exposed=(h.feeder&&h.feed?FEEDERS[h.feeder][3]:0)+h.spill+(leak?.39:0);
  const dearth=w.flow<.55&&w.flight>.16;
  const threat=(exposed+unguarded*.2+h.stress*.14)*(h.reduced?.28:1)*(dearth?.18:.002)*risk*(protectedRush(h) ? .31 : 1);
  if(!h.rob&&roll(g,h,32)<threat){
    h.rob=1;log(g,'Bees probe gaps and fight at the entrance. Stores may be at risk. Look for exposed food.',h,'warning');
  }
  if(h.rob){
    const lost=Math.ceil(h.rob*(4+unguarded*7));
    eat(h,lost);lose(h,h.rob*(18+unguarded*28));
    if(other&&!other.dead){other.mites+=.028;lose(other,3)}
    h.rob=clamp(h.rob-(protectedRush(h) ? .49 : 0)+((h.reduced&&!h.spill)||!dearth?-.65:exposed>.25?.55:-.21),0,5);
    if(!h.rob)log(g,'The fighting has eased. Recheck food and mite pressure.',h,'care');
  }
  if(!h.spider&&warm&&roll(g,h,45)<.005)h.spider=true;
  if(h.spider){
    const hunt=roll(g,h,42);
    if(warm&&hunt<.095)spiderHunt(g,h,hunt<.003?'bee':'fly');
    if(roll(g,h,43)<.011)h.spider=false;
  }
}
// Illustrative visit effects in game minutes. No real equipment settings.
export function smokeState(uses,age=0){
  if(!uses)return {label:'Ready',cover:0,heat:0,factor:1};
  const cover=clamp(1-Math.max(0,age-10)/14);
  const heat=clamp((uses/3)*(1-age/30));
  if(uses>=3)return {label:'Overused',cover:0,heat,factor:1.7};
  return {label:cover===0?'Dispersed':cover<1?'Fading':'Drifting',cover,heat,factor:1-.28*cover};
}
export const standLoad=h=>65+food(h)/16+superMass(h.parts.super)+(h.parts.expansion?34:0);
function ground(g,h,w,land){
  const stand=STANDS[h.stand],imp=land.improved;
  const load=standLoad(h);
  const overload=load>stand.limit;
  const runoff=settlement(g,h,w,imp,overload);
  if(h.tilt>3&&roll(g,h,22)<.045)log(g,'The stack leans downhill. Gaps have opened around the cover.',h,'yard');
  if(h.plot%4===3&&!imp.hedge&&roll(g,h,62)<.053){
    h.stress+=.15;if(roll(g,h,63)<.26)log(g,'A truck rattled by the road corner. Guard activity rose briefly.',h,'yard');
  }
  for(const p of Object.values(h.parts)){
    p.age++;
    if(g.day%7===0)p.condition=Math.max(0,p.condition-.18-(h.stand==='ground'?.34:0)-(h.damp>1?.49:0));
  }
  if(w.snow)h.snow+=1.5+roll(g,h,6)*3;
  else if(w.temp>33)h.snow=Math.max(0,h.snow-(w.temp-32)*.39);
  const blocked=h.snow>=3,clear=!blocked||h.vent==='upper';
  const trapped=blocked&&h.vent==='standard';
  const moisture=runoff+(trapped?.27:blocked&&!clear?.06:-.14)+((h.leak||fitIssues(h).exposed)&&w.wet?.17:0)+(w.temp<41&&w.humidity>62?.064:0);
  h.damp=clamp(h.damp+moisture-(h.vent==='quilt'?.18:0),0,6);
  if(blocked&&w.snow&&h.snow<7)log(g,'Snow is banked against the lower entrance. Check airflow and moisture from outside.',h,'winter');
  encounter(g,h,w,profile(g).risk,eat,lose);
  if(h.monitor&&h.monitor.battery>0){
    h.monitor.battery--;if(w.wet&&h.leak&&roll(g,h,77)<.08)h.monitor.broken=true;
  }
  return {blocked,trapped};
}
export function introduce(g,h,key){
  const option=QUEENS[key];
  h.queen='laying';h.queenAge=1;h.queenDue=0;h.cells=0;h.breakDays=4;
  const variation=roll(g,h,403)-.5;
  h.line={key,age:0,target:option[2]+variation*.2,expression:.61+roll(g,h,404)*.39};
  h.fecundity=option[3]+variation*.12;
}
export function requestReview(g,h){
  if(!h.quarantine||h.review)return false;
  h.review={id:id(g),due:g.day+4};
  log(g,'A fictional apiary inspector will review the brood concern in four game days. Keep the movement hold in place.',h,'care');
  return true;
}
function reviewBrood(g,h){
  if(!h.review||g.day<h.review.due)return;
  const severe=roll(g,h.review,401)<.29*profile(g).risk;
  h.review=null;
  const outcome=severe?'The fictional inspector confirmed a serious brood problem. The colony was removed from the yard. No salvage or cure in this scenario.':'The review did not confirm a serious disease. The movement hold is lifted. Keep monitoring brood and stores.';
  message(g,'inspector@county.example','Brood review • '+h.name,outcome);
  if(severe)fail(g,h,outcome);
  else{h.quarantine=false;log(g,outcome,h,'care')}
}
function nextQueen(g,h,w,risk){
  if(h.queen==='laying'){
    h.queenAge++;
    if(h.line){
      h.line.age++;
      if(h.line.age===3&&roll(g,h,405)<(.045+.018*h.stress)*risk){
        succession(g,h,'The new queen was not accepted.');return;
      }
      if(h.line.age>PEG.worker)h.temperament+=(h.line.target-h.temperament)*.037;
    }
    if(h.queenAge>630&&roll(g,h,81)<.003*risk)succession(g,h,'An aging queen disappeared.');
  }else if(h.queenDue&&g.day>=h.queenDue){
    if(h.queen==='raising'){
      h.queen='virgin';h.queenDue=g.day+7;log(g,'A virgin queen emerged. Good flying weather matters now.',h,'queen');
    }else if(h.queen==='virgin'){
      if((w.flight<.16&&g.day<h.queenDue+8))return;
      if(w.flight<.16||roll(g,h,83)<.13*risk){
        h.queen='absent';h.queenDue=0;log(g,'The mating window passed with no new laying. Consider a purchased queen.',h,'queen');
      }else{
        h.queen='laying';h.queenAge=1;h.queenDue=0;
        h.temperament=.6+roll(g,h,80)*.8;
        log(g,'Fresh eggs follow the brood gap. The successor has begun laying.',h,'queen');award(g,'queen');
      }
    }
  }
}
function locateBrood(g,h){
  // A crowded deep can push brood into two middle frames of the super.
  // A grid affects future laying only. Current brood emerges on its usual clock.
  if(!h.parts.super){delete h.superCells;return}
  const crowded=clamp((brood(h)/Math.max(1,deepRoom(h))-.79)*2);
  const grid=h.parts.excluder;
  const open=(!grid||grid.condition<30)&&built(h.parts.super)>.55;
  const newPatch=open&&h.eggs[0]&&roll(g,h,436)<crowded*.075?Math.ceil(h.eggs[0]*.21):0;
  if(!newPatch&&!h.superCells)return;
  const upper=h.superCells??Array(PEG.worker).fill(0);
  upper.pop();upper.unshift(newPatch);
  for(let i=0;i<upper.length;i++)upper[i]=Math.min(upper[i],h.eggs[i]);
  if(sum(upper))h.superCells=upper;
  else delete h.superCells;
}
function age(g,h,w,danger,risk){
  const young=h.eggs.pop(),males=h.drones.pop();
  const autumn=w.j>218&&w.j<333&&w.light<13.65;
  const winterShare=autumn?clamp((14-w.light)*.65+.12-h.viral*.09,0,.95):w.temp<43&&w.j<90?.3:0;
  const winter=Math.round(young*winterShare);
  h.born+=young+males;
  // Cohorts mature after mortality. Old foragers bear most flight costs.
  const death=[.001,.002,.004,.033+w.flight*.027,.003+(w.light>12?.019:0)];
  const flow=[.10,.11,.26,0,w.j<150&&w.j>40&&w.temp>48?.025:0];
  const moved=[];
  for(let i=0;i<5;i++){
    const a=h.adult[i];
    const losses=Math.min(a,Math.round(a*(death[i]+danger*risk+h.viral*(i===4?.006:.0024))));
    h.lost+=losses;h.adult[i]-=losses;
    moved[i]=Math.floor(h.adult[i]*flow[i]);h.adult[i]-=moved[i];
  }
  h.adult[0]+=young-winter;h.adult[1]+=moved[0]+moved[4];
  h.adult[2]+=moved[1];h.adult[3]+=moved[2];h.adult[4]+=winter;
  const expelled=Math.ceil(h.males*(w.j>242||w.j<80?.18:.035));
  h.males+=males-expelled;h.lost+=expelled;
  const warmth=clamp((w.temp-23)/27);
  const nurses=h.adult[0]+h.adult[1]*.45+h.adult[4]*.65;
  const season=clamp((w.light-9.9)/2.8)*(w.j>232?.34:1);
  const space=clamp((room(h)-brood(h)-h.honey*2)/5100);
  const provisions=clamp(food(h)/110)*clamp((h.pollen+4)/13);
  const lay=queenReady(h)?Math.round(Math.min(1550*h.fecundity,160+nurses*.155)*warmth*season*space*provisions*clamp(1-h.viral*.09-h.stress*.06)):0;
  const d=w.j>92&&w.j<218?Math.round(lay*.055):0;
  h.eggs.unshift(lay-d);h.drones.unshift(d);
  h.pollen=Math.max(0,h.pollen-Math.ceil(lay/440));
  if(danger>.024){
    for(const a of [h.eggs,h.drones])for(let i=0;i<a.length;i++){
      const loss=Math.round(a[i]*clamp(danger*1.5));a[i]-=loss;h.broodLost+=loss;
    }
  }
  locateBrood(g,h);
}
export function liveDay(g,h,w,land,density,other,risk){
  if(h.dead)return;
  reviewBrood(g,h);if(h.dead)return;
  const {blocked,trapped}=ground(g,h,w,land);
  const n=workers(h),imp=land.improved;
  w=localSky(g,land,w,density);
  h.stress=clamp(h.stress*.61,0,7);
  nextQueen(g,h,w,risk);
  pests(g,h,w,risk,other);
  const chill=clamp((44-w.temp)/34);
  const heat=coolingLoad(h,w,imp);
  const cold=chill*(h.insulated?.62:1)*(h.vent==='upper'?1.08:1)*(h.leak?1.29:1);
  const exposure=(h.parts.super&&n<6800?.04:0)+(h.parts.expansion&&n<12500?.09:0);
  const flight=(blocked&&h.vent!=='upper'?0:w.flight)*clamp(1-h.stress*.19-heat*.36-h.rob*.09);
  const building=woodDay(g,h,w);
  const gain=flight*(1-building)*PLOTS[h.plot%4][3];
  const forage=h.adult[3]+h.adult[4]*.06;
  h.forage=Math.max(0,Math.round(forage*landRules.collect*gain*w.flow*(h.trip>0&&h.trip>=g.day?.69:1)));
  h.pollen=Math.min(146,h.pollen+Math.round(w.pollen*gain*forage*.00105));
  h.nectar+=h.forage;
  // Only incoming floral nectar enters the ripening pool. Feed is consumed separately.
  const ripe=Math.min(Math.max(0,capacity(h)-h.honey),Math.floor(h.nectar*(w.wet?.18:.46)));
  h.honey+=ripe;if(h.parts.super&&!h.hold)h.crop=Math.min(Math.max(superRoom(h),h.crop),h.honey,h.crop+ripe);h.ripened+=ripe;h.nectar=Math.min(150,h.nectar-ripe);
  const cluster=clamp((12.4-w.light)/1.65);
  const maintenance=(n+h.males)*(.00031-.00022*cluster+.00014*heat);
  const need=Math.max(1,Math.round(maintenance+brood(h)*.00035+chill*.8+exposure*12+cold*1.65));
  const inaccessible=chill>.7&&n<5500&&h.tilt>3&&h.feed===0;
  const short=inaccessible?need:eat(h,need);
  if(short>0){
    if(h.starved===0)log(g,inaccessible?'Cold cluster cannot reach food across the tilted comb.':'Food ran short. Worker and brood losses are mounting.',h,'warning');
    h.starved++;
  }else h.starved=Math.max(0,h.starved-1);
  if(food(h)>0&&food(h)<100&&food(h)+need>=100&&h.forage<need)log(g,'The box feels very light. Check stores before the next run of poor weather.',h,'warning');
  const danger=Math.min(.8,(short?.065+.024*h.starved:0)+h.damp*.0035+(trapped?.014:0)+heat*.002+cold*clamp((8800-n)/9000)*.016+(h.quarantine?.019:0));
  age(g,h,w,danger,risk);
  if(workers(h)<420||h.starved>Math.ceil(8/risk)){
    return fail(g,h,h.starved?'Food became unavailable during a run of poor days.':h.viral>1?'Mite and virus pressure weakened successive cohorts.':h.damp>2?'Blocked airflow and wet comb weakened a small cluster.':h.queen!=='laying'?'Worker losses outlasted the brood supply.':'Too few workers remained to sustain the nest.');
  }
  if(w.j>=300)h.lastCold=g.day;
  if(w.j===80&&h.lastCold>0&&workers(h)>1800){
    h.wintered=true;award(g,'winter');log(g,'The cluster reached spring. Watch the first new brood and food demand.',h,'winter');
  }
  const p=pressure(h);
  h.swarmRisk=clamp((p-.79)*.15+(h.queenAge>500?.014:0)+(h.fecundity-1)*.08,0,.15);
  if(w.j>98&&w.j<204&&h.queen==='laying'&&n>12000&&g.day-h.lastSwarm>42){
    if(p>.85)h.cells++;else h.cells=Math.max(0,h.cells-2);
    if(h.cells===4)log(g,'Traffic backs up at the entrance. Look for crowded comb and developing queen cells.',h,'warning');
    if(h.cells>=7&&w.flight>.45&&roll(g,h,89)<h.swarmRisk*risk)depart(g,h);
  }else h.cells=0;
  if(h.drain)drainDay(g,h,w);
  if(h.monitor&&!h.monitor.broken&&h.monitor.battery>0)telemetry(g,h,w);
}
export function telemetry(g,h,w=sky(g)){
  const s=h.monitor;
  if(!s||h.dead||s.broken||s.battery<=0)return;
  const width=.07+(100-s.battery)*.0015;
  const approx=Math.round(strength(h)*(1+(roll(g,h,71)-.5)*width)/100)*100;
  const low=Math.max(0,Math.floor(approx*(1-width)/100)*100),high=Math.ceil(approx*(1+width)/100)*100;
  // Relative entrance activity, not the adult population. A busy entrance
  // can indicate conflict. Blocked entrances and poor weather reduce normal flight.
  const free=h.snow<3||h.vent==='upper';
  const flight=free?w.flight*clamp(1-h.stress*.19):0;
  const traffic=Math.round(100*clamp((h.adult[3]/14500+h.rob*.13)*flight));
  const mass=Math.round((food(h)+h.nectar)/16)+38+(h.parts.super?(h.parts.super.depth==='shallow'?11:17):0)+(h.parts.expansion?34:0);
  const temp=Math.round(w.temp*.28+67-h.damp),humidity=Math.round(38+w.humidity*.2+h.damp*4);
  const series=s.series??=[];
  while(series.length&&series.at(-1)[0]>=g.day)series.pop();
  while(series.length&&series[0][0]<g.day-30)series.shift();
  const prev=series.at(-1);
  s.readout={day:g.day,approx,low,high,mass,temp,humidity,traffic,delta:prev?approx-prev[1]:0};
  series.push([g.day,approx,low,high,mass,traffic,temp,humidity]);
  delete s.preJump;
}
export function entrance(g,h,w){
  if(h.dead)return 'Quiet landing board. '+h.dead;
  const {mode}=watchReport(g,h,w);
  const lines=[mode==='struggle'?'Fighting at the landing board. Bees probe cracks.':h.snow>=3?'Snow against the lower entrance.':mode==='fan'?'A beard of bees hangs in the heat.':mode==='quiet'?'Little flight in this weather.':h.adult[3]>6700?'A steady stream of returning workers.':h.adult[3]>2000?'Regular flights past the entrance.':'Only a few workers at the door.'];
  if(h.quarantine)lines.push(h.review?'An inspector is reviewing the brood concern.':'Movement hold. Open Health for a brood review.');
  if(h.ants>1)lines.push('Ants on the stand.');
  if(h.wild?.wasps>=2&&w.flight>.07)lines.push('A yellow-and-black visitor keeps circling.');
  if(h.wild?.mouse)lines.push('Fresh grass and chewed wax at the door.');
  if(h.wild?.tracks)lines.push('Scratches on the landing board.');
  if(h.damp>1)lines.push('Moisture under the rim.');
  if(h.puddle>=1)lines.push('Water pooling around the base.');
  if(h.tilt>3)lines.push('The stack is leaning.');
  if(h.stress>1)lines.push('Guards still agitated.');
  if(h.viral>.6)lines.push('Some workers have distorted wings.');
  if(h.leak)lines.push('Daylight through a seam.');
  return lines.join(' ');
}
export function observe(g,h,central=true,visit=null){
  // A survey abstracts a full examination. Direct visits describe only
  // the observed faces. Never infer all hidden brood from one outer face.
  const eggs=visit?visit.broodTypes&1:sum(h.eggs.slice(0,3));
  const b=visit&&!(visit.broodTypes&7)?0:brood(h),n=workers(h);
  const cup=visit?visit.cup:h.queen==='raising'?3:h.cells>=4?2:h.cells?1:0;
  const cells=['No conspicuous queen cells','Empty cups alone prove little','Developing cells along the lower edge','Replacement cell among brood'][cup];
  const pattern=eggs?'Fresh eggs':b?'Older brood, no fresh eggs':'No brood seen';
  const evidence=central?[pattern,b>6000?'broad brood patch':b?'small patch':'empty cells',cells]:['Outside comb only','Brood nest not checked'];
  if(visit?visit.seen&4:h.moth>1)evidence.push('silken tunnels');
  if(visit?visit.seen&2:h.beetles>1)evidence.push('dark beetles by the rim');
  if(h.viral>.8&&(!visit||(visit.types&4)))evidence.push('irregular cappings');
  if(h.quarantine)evidence.push('suspect brood disease • isolate and seek expert advice');
  const finding={day:g.day,text:evidence.join(' · '),adult:Math.round(n/2200),brood:central?Math.round(b/3000):0,
    food:Math.round(food(h)/80)*5,eggs:central&&!!eggs,central,pressure:central&&pressure(h)>.88};
  if(visit)finding.records=visit.records;
  if(central&&eggs&&b>1500&&!h.quarantine)award(g,'brood');
  return finding;
}

export function sampleText(h){
  return h.sample?`${stamp(h.sample.day)} • ${h.sample.count} mites / 300 adults, estimated ${(h.sample.count/3).toFixed(1)} per 100`:'No sample recorded';
}

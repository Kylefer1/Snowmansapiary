import {useStores} from './frame-rack.js?v=1-23-4';
import {startDay,finishDay,closeRecord} from './loss-record.js?v=1-23-4';
import {dietRules,discardPortion,nurseDay,nursingDemand,collectPollen,portionWeight} from './nutrition.js?v=1-23-4';
import {surveyIndex} from './worker-survey.js?v=1-23-4';
import {observeScale} from './instruments.js?v=1-23-4';
import {dayWeight} from './atmosphere.js?v=1-23-4';
import {quietDay,sheltered} from './lid.js?v=1-23-4';
import {trayDay,clearTray,sealed} from './mites.js?v=1-23-4';
import {contest,feedingOpen,feederDay,robberyDay,dutyCost} from './robbery.js?v=1-23-4';
import {winterGround,seasonPlan,addLongWorkers,drawFood,iced,exitOpen} from './winter.js?v=1-23-4';
import {resetQueens,succession,updateQueen,workerSelection,confirmLaying,cellClue,queenFeatures,noteReview,suspectPattern,freshTransfer} from './queens.js?v=1-23-4';
export {succession};
import {startSearch,recordArrival} from './scouts.js?v=1-23-4';
import {localSky,landRules} from './flora.js?v=1-23-4';
import {summerDay} from './summer.js?v=1-23-4';
import {encounter,watchReport} from './gate-ecology.js?v=1-23-4';
import {settlement} from './ground.js?v=1-23-4';
import {drainDay} from './extraction.js?v=1-23-4';
import {built,superMass,superRoom,woodDay,fitIssues} from './woodware.js?v=1-23-4';
import {PEG, STANDS, PLOTS, QUEENS} from './data.js?v=1-23-4';
import {clamp,sum,profile,roll,log,award,id,message,weight,sky,stamp} from './core.js?v=1-23-4';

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
export const harvestable=h=>!h.dead&&!feedingOpen(h)&&h.parts.super&&h.hold<=0&&!h.quarantine?Math.max(0,Math.min(h.crop-reservedFrames(h),h.honey-240)):0;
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
    feeder:null,fouling:0,feed:0,honey:342,crop:0,nectar:0,pollen:dietRules.opening,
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
export function eat(h,n,feedLimit=n,honeyLimit=n,other=false){
  const fromFeed=Math.min(h.feed,n,feedLimit);
  const fromHoney=Math.min(h.honey,n-fromFeed,honeyLimit);
  if(fromFeed||other){
    const v=contest(h);
    if(other){v.otherFeed+=fromFeed;v.otherHoney+=fromHoney}
    else v.drawn+=fromFeed;
  }
  h.feed-=fromFeed;
  if(!other&&fromHoney)useStores(h,fromHoney,0);
  h.honey-=fromHoney;h.crop=Math.min(h.crop,h.honey);h.consumed+=fromFeed+fromHoney;
  return n-fromFeed-fromHoney;
}
export function fail(g,h,why,kind='dead'){
  if(h.dead)return;
  h.caseFile=closeRecord(g,h,kind);
  resetQueens(h);delete h.eggCheck;
  if(h.arrival){recordArrival(g,h,'lost');h.pending=0}
  discardPortion(g,h);h.dead=why;h.deathDay=g.day;clearTray(h,false);
  h.lost+=strength(h);h.broodLost+=brood(h);h.adult.fill(0);h.eggs.fill(0);h.drones.fill(0);
  delete h.superCells;h.queen='absent';h.queenDue=0;h.review=null;h.males=0;h.course=null;h.foraging=0;
  log(g,`Colony lost. ${why} The box remains. Review its journal before restocking.`,h,'loss');
}
export function depart(g,h){
  if(h.dead||h.royal||!queenReady(h)||workers(h)<1000||g.swarms.some(s=>s.origin===h.id))return false;
  const migrant=take(h.adult,.39+roll(g,h,33)*.14);
  const provisions=Math.min(h.honey,Math.ceil(sum(migrant)/850));
  h.honey-=provisions;h.crop=Math.min(h.crop,h.honey);h.exported+=sum(migrant);h.cells=0;h.lastSwarm=g.day;
  g.swarms.push({id:id(g),origin:h.id,site:h.site,adult:migrant,...(migrant[4]&&h.cold?{winterDebt:h.cold.debt}:{}),honey:provisions,queenAge:h.queenAge,
    fecundity:h.fecundity,temperament:h.temperament,line:h.line?{...h.line}:null,...queenFeatures(h),mites:h.mites,day:g.day,until:g.day+profile(g).grace,
    reachable:!h.quarantine&&roll(g,h,28)>.12,attempted:false});
  startSearch(g,g.swarms.at(-1));
  succession(g,h,'A swarm left with the old queen and many flying workers.',true);
  return true;
}
export function spiderHunt(g,h,prey){
  if(!h.spider||h.dead||h.lastHunt===g.day||sheltered(h))return false;
  if(prey==='bee'&&workers(h)>0){lose(h,1);h.spiderBees++}
  else {prey='fly';h.spiderFlies++}
  h.lastHunt=g.day;h.prey.push([g.day,prey]);h.prey=h.prey.filter(([d])=>d>g.day-30);
  if(prey==='bee'||h.spiderFlies===1)log(g,'Under the lid, the jumping spider caught one '+(prey==='bee'?'worker.':'fly.'),h,'wildlife');
  return true;
}
function pests(g,h,w,risk,network,gap){
  const n=workers(h),unguarded=clamp(1-n/(h.parts.super?15000:8600));
  const management=h.course?.key;
  const before=h.mites, broodFactor=clamp(brood(h)/11000);
  const selection=workerSelection(h);
  h.mites=clamp(h.mites+(h.mites+.08)*((.012-.0038*selection)*broodFactor-.002),.015,45);
  if(h.course){
    const t=h.course;
    // Fictional pressure points, never percentages of clinical efficacy.
    const shield=t.key==='oxalic'&&sealed(h)>250;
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
  // Pure balance abstraction. A single jumper is not a pest treatment.
  // Only a recently active hunter gets the short, stronger encounter effect.
  const bug=!h.spider||sheltered(h)?1:h.lastHunt===g.day-1?.78:.99;
  h.beetles=clamp(h.beetles+(warm?(unguarded*.27+.024)*bug:-.05)-(1-unguarded)*.03,0,12);
  h.moth=clamp(h.moth+(warm&&unguarded>.32?unguarded*.17:-.06),0,12);
  if(h.beetles>6||h.moth>5){h.parts.frames.condition=Math.max(0,h.parts.frames.condition-.33);h.nectar=Math.max(0,h.nectar-3)}
  feederDay(g,h,w,lose);
  const road=(STANDS[h.stand].contact+(h.weeds>40?1.6:0))*(h.barrier&&h.weeds<40?.16:1);
  const ants=h.ants;
  h.ants=clamp(h.ants+(warm?road*(.023+h.spill*.18)-.018:-.09),0,8);
  if(ants<1&&h.ants>=1)log(g,'A line of ants reaches the landing board. Look for spills, wide contacts and grass bridges.',h,'yard');
  if(h.ants>3&&unguarded>.35&&g.day%3===0)eat(h,2,2,2,true);
  robberyDay(g,h,w,risk,unguarded,gap,network,lose);
  if(h.miteTray?.live)trayDay(g,h,management);
  if(!h.spider&&warm&&roll(g,h,45)<.005)h.spider=true;
  if((h.spider||h.lid)&&quietDay(g,h,warm))return;
  if(h.spider){
    const hunt=roll(g,h,42);
    if(warm&&hunt<.095)spiderHunt(g,h,hunt<.003?'bee':'fly');
    if(roll(g,h,43)<.011)h.spider=false;
  }
}
export {smokeState} from './bellows.js?v=1-23-4';
// A guard encounter comes from the defensive cohort if available.
// Other workers can also defend the entrance.
export function loseGuard(h){
  if(!h.adult[2])return lose(h,1);
  h.adult[2]--;h.lost++;return 1;
}
export const standLoad=h=>65+food(h)/16+portionWeight(h)+superMass(h.parts.super)+(h.parts.expansion?34:0);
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
  const {blocked,trapped}=winterGround(g,h,w,runoff,h.leak||fitIssues(h).exposed);
  encounter(g,h,w,profile(g).risk,eat,lose);
  if(h.monitor&&h.monitor.battery>0){
    h.monitor.battery--;if(w.wet&&h.leak&&roll(g,h,77)<.08)h.monitor.broken=true;
  }
  return {blocked,trapped};
}
export function introduce(g,h,key){
  const option=QUEENS[key];resetQueens(h);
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
  if(severe)fail(g,h,outcome,'removed');
  else{h.quarantine=false;log(g,outcome,h,'care')}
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
function age(g,h,w,danger,risk,factor){
  const young=h.eggs.pop(),males=h.drones.pop();
  const plan=seasonPlan(h,w);
  const winter=Math.round(young*plan.share);
  h.born+=young+males;
  // Cohorts mature after mortality. Old foragers bear most flight costs.
  const death=[.001,.002,.004,.033+w.flight*.027,.003+.019*clamp((w.light-11.9)*5)];
  const flow=[.10,.11,.26,0,plan.returnToDuty];
  const moved=[];
  for(let i=0;i<5;i++){
    const a=h.adult[i];
    // The current disease burden and the history proxy overlap. Charge the
    // larger cost to long-lived workers once. A low new sample cannot erase it.
    const illness=i===4?Math.max(plan.wear,h.viral*.006):h.viral*.0024;
    const losses=Math.min(a,Math.round(a*(death[i]+danger*risk+illness)));
    h.lost+=losses;h.adult[i]-=losses;
    moved[i]=Math.floor(h.adult[i]*flow[i]);h.adult[i]-=moved[i];
  }
  h.adult[0]+=young-winter;h.adult[1]+=moved[0]+moved[4];
  h.adult[2]+=moved[1];h.adult[3]+=moved[2];addLongWorkers(h,winter);
  const expelled=Math.ceil(h.males*(w.j>242||w.j<80?.18:.035));
  h.males+=males-expelled;h.lost+=expelled;
  const {warmth,season}=plan;
  const nurses=h.adult[0]+h.adult[1]*.45+h.adult[4]*.65;
  const space=clamp((room(h)-brood(h)-h.honey*2)/5100);
  const provisions=clamp(food(h)/110)*factor;
  const lay=queenReady(h)?Math.round(Math.min(1550*h.fecundity*(1-(h.decline||0)*.78),160+nurses*.155)*warmth*season*space*provisions*clamp(1-h.viral*.09-h.stress*.06)):0;
  const droneShare=clamp((w.j>92&&w.j<218 ? .055 : 0)+Math.max(0,(h.decline||0)-.35)*.64,0,.6);
  const d=Math.round(lay*droneShare);
  confirmLaying(g,h,lay-d);
  h.eggs.unshift(lay-d);h.drones.unshift(d);
  if(danger>.024){
    for(const a of [h.eggs,h.drones])for(let i=0;i<a.length;i++){
      const loss=Math.round(a[i]*clamp(danger*1.5));a[i]-=loss;h.broodLost+=loss;
    }
  }
  locateBrood(g,h);
}
export function liveDay(g,h,w,land,density,network,risk,water){
  if(h.dead)return;
  reviewBrood(g,h);if(h.dead)return;
  const at=startDay(g,h);
  const fedToday=feedingOpen(h);
  const {blocked,trapped}=ground(g,h,w,land);
  const n=workers(h);
  w=localSky(g,land,w,density);
  h.stress=clamp(h.stress*.61,0,7);
  if(h.exchange&&h.exchange.elapsed<7)h.exchange.elapsed++;
  noteReview(g,h);updateQueen(g,h,w,risk);
  const gap=h.leak||h.tilt>3||h.parts.cover.condition<30||fitIssues(h).exposed;
  pests(g,h,w,risk,network,gap);
  const chill=clamp((44-w.temp)/34);
  const {effort:heat,stress:hot}=summerDay(g,h,w,land,water);
  const cold=chill*(h.insulated?.62:1)*(h.vent==='upper'?1.08:1)*(h.leak?1.29:1);
  const exposure=(h.parts.super&&n<6800?.04:0)+(h.parts.expansion&&n<12500?.09:0);
  const flight=(blocked&&h.vent!=='upper'?0:w.flight)*clamp(1-h.stress*.19-heat*.36-h.rob*.09-dutyCost(h));
  const building=woodDay(g,h,w,flight);
  const gain=flight*(1-building)*PLOTS[h.plot%4][3]*dayWeight(w);
  const forage=h.adult[3]+h.adult[4]*.06;
  h.forage=Math.max(0,Math.round(forage*landRules.collect*gain*w.flow*(h.trip>0&&h.trip>=g.day?.69:1)));
  const needs=nursingDemand(h);
  collectPollen(h,w,gain,forage,needs);
  h.nectar+=h.forage;
  // Only incoming floral nectar enters the ripening pool. Feed is consumed separately.
  const ripe=Math.min(Math.max(0,capacity(h)-h.honey),Math.floor(h.nectar*(w.wet?.18:.46)));
  h.honey+=ripe;if(h.parts.super&&!h.hold&&!fedToday)h.crop=Math.min(Math.max(superRoom(h),h.crop),h.honey,h.crop+ripe);h.ripened+=ripe;h.nectar=Math.min(150,h.nectar-ripe);
  const cluster=clamp((12.4-w.light)/1.65);
  const maintenance=(n+h.males)*(.00031-.00022*cluster+.00014*heat);
  const demand=Math.max(1,Math.round(maintenance+brood(h)*.00035+chill*.8+exposure*12+cold*1.65));
  const {short,need,inaccessible}=drawFood(g,h,w,n,demand,eat);
  if(short>0){
    if(h.starved===0)log(g,inaccessible?'Food remains, but the cluster is drawing too little. Compare the cold spell, the position of honey and the feeder type.':'Food ran short. Worker and brood losses are mounting.',h,'warning');
    h.starved++;
  }else h.starved=Math.max(0,h.starved-1);
  if(food(h)>0&&food(h)<100&&food(h)+need>=100&&h.forage<need)log(g,'The box feels very light. Check stores before the next run of poor weather.',h,'warning');
  const danger=Math.min(.8,(short?.065+.024*h.starved:0)+h.damp*.0035+trapped*.014+hot*.002+cold*clamp((8800-n)/9000)*.016+(h.quarantine?.019:0));
  const diet=nurseDay(g,h,w,risk,needs);
  useStores(h,0,diet.natural);
  age(g,h,w,danger,risk,diet.factor);
  finishDay(g,h,w,at,gap,short,inaccessible,diet.loss,blocked);
  if(workers(h)<420||h.starved>Math.ceil(8/risk)){
    // Surface a recent, recorded loss of food without deciding which visitors caused it.
    if(h.starved&&inaccessible)return fail(g,h,'Food remained in the hive, but the cluster could not draw enough of it.');
    const recent=h.conflict?.lastTaken;
    if(h.starved&&short&&recent!==undefined&&g.day-recent<=21)
      return fail(g,h,'Food ran short after robbers took stores. What remained could not cover colony demand.');
    return fail(g,h,h.starved?'Food became unavailable during a run of poor days.':h.viral>1?'Mite and virus pressure weakened successive cohorts.':h.damp>2?'Blocked airflow and wet comb weakened a small cluster.':h.queen!=='laying'?'Worker losses outlasted the brood supply.':'Too few workers remained to sustain the nest.');
  }
  if(w.j>=300)h.lastCold=g.day;
  if(w.j===80&&h.lastCold>0&&workers(h)>1800){
    h.wintered=true;award(g,'winter');log(g,'The cluster reached spring. Watch the first new brood and food demand.',h,'winter');
  }
  const p=pressure(h);
  h.swarmRisk=clamp((p-.79)*.15+(h.queenAge>500?.014:0)+(h.fecundity-1)*.08,0,.15);
  if(w.j>98&&w.j<204&&queenReady(h)&&!h.royal&&!h.pending&&n>12000&&g.day-h.lastSwarm>42){
    if(p>.85)h.cells++;else h.cells=Math.max(0,h.cells-2);
    if(h.cells===4)log(g,'Traffic backs up at the entrance. Look for crowded comb and developing queen cells.',h,'warning');
    if(h.cells>=7&&w.flight>.45&&roll(g,h,89)<h.swarmRisk*risk)depart(g,h);
  }else h.cells=0;
  if(h.drain)drainDay(g,h,w);
}
export function telemetry(g,h,w=sky(g),marker=0){
  const s=h.monitor;
  if(!s||h.dead||s.broken||s.battery<=0)return;
  const width=.07+(100-s.battery)*.0015;
  const approx=Math.round(strength(h)*(1+(roll(g,h,71)-.5)*width)/100)*100;
  const low=Math.max(0,Math.floor(approx*(1-width)/100)*100),high=Math.ceil(approx*(1+width)/100)*100;
  // Relative entrance activity, not the adult population. A busy entrance
  // can indicate conflict. Blocked entrances and poor weather reduce normal flight.
  const free=exitOpen(h);
  const flight=free?w.flight*clamp(1-h.stress*.19):0;
  const traffic=Math.round(100*clamp((h.adult[3]/14500+h.rob*.13)*flight));
  const {mass,temp,humidity}=observeScale(g,h,w,traffic,marker);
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
  const lines=[mode==='struggle'?'Fighting at the landing board. Bees probe cracks.':iced(h)?'A crust of ice closes the lower entrance.':h.snow>=3?'Snow against the lower entrance.':mode==='fan'?'A beard of bees hangs in the heat.':mode==='quiet'?'Little flight in this weather.':h.adult[3]>6700?'A steady stream of returning workers.':h.adult[3]>2000?'Regular flights past the entrance.':'Only a few workers at the door.'];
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
  const cup=visit?visit.cup:cellClue(h);
  const cells=['No conspicuous queen cells','Empty cups alone prove little','Developing cells along the lower edge','Replacement cell among brood'][cup];
  const pattern=eggs?'Fresh eggs':b?'Older brood, no fresh eggs':'No brood seen';
  const evidence=central?[pattern,b>6000?'broad brood patch':b?'small patch':'empty cells',cells]:['Outside comb only','Brood nest not checked'];
  if(visit?visit.seen&4:h.moth>1)evidence.push('silken tunnels');
  if(visit?visit.seen&2:h.beetles>1)evidence.push('dark beetles by the rim');
  const uneven=central&&suspectPattern(h)&&!!b&&(!visit||!!(visit.broodTypes&4));
  if(uneven)evidence.push('gaps among capped brood');
  if(h.viral>.8&&(!visit||(visit.types&4)))evidence.push('irregular cappings');
  if(h.quarantine)evidence.push('suspect brood disease • isolate and seek expert advice');
  const finding={day:g.day,text:evidence.join(' · '),adult:Math.round(n/surveyIndex),brood:central?Math.round(b/3000):0,
    cell:central?cup:0,uneven:!!uneven,food:Math.round(food(h)/80)*5,eggs:central&&!!eggs,central,pressure:central&&pressure(h)>.88};
  if(central&&eggs&&freshTransfer(h)){
    finding.transferred=true;
    finding.text+=' · Eggs may have arrived with the transferred brood';
  }
  if(visit)finding.records=visit.records;
  if(central&&eggs&&!finding.transferred&&b>1500&&!h.quarantine)award(g,'brood');
  return finding;
}

export function sampleText(h){
  return h.sample?`${stamp(h.sample.day)} • ${h.sample.count} mites / 300 adults, estimated ${(h.sample.count/3).toFixed(1)} per 100`:'No sample recorded';
}

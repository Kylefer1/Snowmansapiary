// A site updates once per calendar tick, before any colony visits a patch.
// The player can change land use but cannot cause nectar on a closed day.
import {SITES} from './data.js?v=1-23-3';
import {choice,clamp,cash,check,hours,log,noise,profile,roll,site,id,yday,stamp,travel,attendSite} from './core.js?v=1-23-3';
import {landRules,districts,field,fieldReport,planted,plots,plotType,initialField} from './flora.js?v=1-23-3';

export const actions={
  water:['Water the beds',125,1,'Covers the planted beds for ten game days. Water for the bees is a separate improvement.'],
  tend:['Renew the beds',375,2,'Restores some worn planting. This cannot bring back an annual whose season has ended.'],
  call:['Coordinate with the grower',0,1,'Ask the fictional grower to flag field work and avoid exposed flowers. Coordination lowers risk. It cannot guarantee safe forage.'],
  clear:['Clear the spent bed',0,1,'Remove the spent annual. A replacement needs its own growing days.']
};
export const acres=(key,land)=>key==='call'?1:districts[land.key].area;
export function quoteBed(g,key,l=site(g)){
  const f=field(g,l),plant=Object.hasOwn(plots,key)?plots[key]:null;
  if(!plant)choice(key,actions);
  const [name,cost,time,note]=plant?[plant.name,plant.cost,plant.hours,plant.note]:actions[key];
  const size=acres(key,l),remote=key!=='call',mult=size>7?3:size>1?2:1;
  const trip=remote?travel(g,l.key):{cost:0,hours:0};
  const beds=f.beds.filter(b=>!b.spent),district=districts[l.key];
  const j=yday(g.day);
  const issue=plant&&f.beds.some(b=>b.key===key)?'Already planted.':
    plant&&f.beds.filter(b=>b.key!=='border').length>=district.beds?'The available beds are full.':
    plant?.life==='annual'&&(j<66||j>=275)?'Annual planting opens in spring.':
    key==='water'&&f.water>0?'The planted beds still have water.':
    key==='water'&&!beds.length?'Plant a bed or a border first.':
    key==='tend'&&!beds.some(b=>b.condition<95)?'No beds need renewal.':
    key==='call'&&f.coordination?'The grower is already coordinating.':
    key==='clear'&&!f.beds.some(b=>b.spent)?'No spent annual to clear.':'';
  const materials=cost*size,work=key==='call'?time:time+mult-1;
  const wait=plant?plant.days+' growing days to first possible bloom':'';
  const warning=plant?.life==='annual'&&!issue&&j+plant.days>fieldReport(g,l).sources.find(x=>x.key==='sunflower').end?
    'This sowing is too late to flower before the season ends.':'';
  return {name,note,wait,warning,materials,work,trip,cost:materials+trip.cost,time:work+trip.hours,remote,issue};
}
export function changeBed(g,k){
  const l=site(g),q=quoteBed(g,k,l);
  check(!q.issue,q.issue);
  if(q.remote)attendSite(g,l.key);
  hours(g,q.work);
  if(q.materials)cash(g,-q.materials,q.name+' • '+SITES[l.key].name);
  const f=l.field??=initialField(g,l);
  if(k==='water'){f.water=10;f.lastWater=g.day}
  else if(k==='tend'){
    for(const b of f.beds)if(!b.spent)b.condition=Math.min(100,b.condition+42);
  }else if(k==='call')f.coordination=true;
  else if(k==='clear')f.beds=f.beds.filter(b=>!b.spent);
  else f.beds.push(planted(k));
  log(g,q.name+' • '+SITES[l.key].name,null,'landscape');
  return q.name+' • Complete.';
}
export function borderAt(g,l){
  const f=l.field??=initialField(g,l);
  if(!f.beds.some(b=>b.key==='border'))f.beds.push(planted('border'));
}
function wetDay(f,w,dist){
  const rain=w.wet&&!w.snow;
  // The classic game has only a wet flag. Station scenarios have a depth.
  const recharge=w.inches===undefined?1:clamp(2.6*w.inches,.05,2.8);
  const water=rain?landRules.rainSupply*dist.water*recharge:w.snow?2*recharge:0;
  const use=(w.temp<36?.25:w.temp<56?1.34:w.temp<81?2.95:4.06)+(w.drought?1.9:0);
  f.moisture=clamp(Math.round(f.moisture+water-use),0,100);
  f.dry=f.moisture<25||w.drought?Math.min(42,f.dry+1):Math.max(0,f.dry-(rain?Math.max(1,Math.round(6*recharge)):1));
  for(const b of f.beds){
    if(b.spent)continue;
    const p=plotType(b.key);
    if(w.j===275&&p.life==='annual'){b.spent=true;continue}
    if(w.temp<45||w.snow||w.light<10.3)continue;
    const watered=f.water>0||!w.drought&&f.moisture>=18;
    if(!watered)b.condition=clamp(b.condition-(w.temp>94?2:1),10,100);
    else{
      b.growth=Math.min(p.peak,b.growth+1);
      if((rain||f.water)&&b.condition<100)b.condition++;
    }
  }
  if(f.water>0)f.water--;
}
function track(g,l,k,affected=0,key=id(g)){
  const f=l.field;
  f.events.unshift({id:key,day:g.day,k,affected});
  f.events.length=Math.min(12,f.events.length);
}
export function setNotice(g,l,type,days=4){
  const f=l.field??=initialField(g,l);
  choice(type,['cut','drift']);
  check(!f.next,'There is already a field notice for this site.');
  f.next={id:id(g),type,day:g.day+days};
  const name=SITES[l.key].name;
  const description=type==='cut'?'Hay cutting planned':'Crop work near flowers';
  log(g,name+' • '+description+' • '+stamp(f.next.day)+'. Check the forage map.',null,'landscape');
}
function cropWork(g,l,w){
  const f=l.field,dist=districts[l.key];
  f.closed=Math.max(0,f.closed-1);
  f.drift=Math.max(0,f.drift-1);
  if(f.next&&g.day>=f.next.day){
    const task=f.next;
    f.next=null;
    const name=SITES[l.key].name;
    if(task.type==='cut'){
      f.closed=landRules.cutDays;
      track(g,l,'cut',0,task.id);
      log(g,name+' • The hay field has been cut. Watch for flowers returning.',null,'landscape');
    }else{
      const risk=profile(g).risk;
      const exposed=noise(g.seed,g.day,9241+dist.area)<(.64+(w.gust>26?.14:0))*(f.coordination?.14:1)*risk;
      if(exposed)f.drift=3;
      track(g,l,exposed?'risk':'shelter',0,task.id);
      log(g,name+(exposed?' • Possible pesticide exposure near flowering crops. Check returning flights.':
        ' • Crop work finished. No exposure reported.'),null,'landscape');
    }
  }
  if(f.next)return;
  const area=dist.area,y=g.day-w.j;
  if(w.j===147+Math.floor(noise(g.seed,y,995+area)*24))setNotice(g,l,'cut',6);
  else if(w.j===114+Math.floor(noise(g.seed,y,1042+area)*17)||
     w.j===191+Math.floor(noise(g.seed,y,929+area)*22)){
    if(noise(g.seed,g.day,1361+area)<dist.crop)setNotice(g,l,'drift',7);
  }
}
// A flight exposure is a simulated loss from the foraging cohort only.
// No dose, application method or diagnostic threshold is modeled.
function flightRisk(g,l,w,hives,report){
  const f=l.field;
  if(!f.drift||!w.flight||!report.flow||w.wet)return 0;
  const crops=report.sources.filter(x=>['alfalfa','fruit','sunflower'].includes(x.key));
  const carried=sumWeight(crops)/Math.max(.001,sumWeight(report.sources));
  if(!carried)return 0;
  let total=0;
  for(const h of hives){
    if(h.snow>=3&&h.vent!=='upper')continue;
    const returning=h.adult[3],share=carried*w.flight*(1-.16*h.stress);
    const missed=clamp(Math.round(returning*share*(.072+.094*roll(g,h,1760))*f.drift/3),0,returning);
    if(!missed)continue;
    h.lost+=missed;h.adult[3]-=missed;h.fieldLoss=(h.fieldLoss||0)+missed;
    total+=missed;
  }
  if(total){
    f.loss+=total;track(g,l,'loss',total);
    if(f.drift===3)log(g,SITES[l.key].name+' • Fewer foragers returned during the crop alert. Other causes are possible.',null,'landscape');
  }
  return total;
}
const sumWeight=items=>items.reduce((n,x)=>n+x.weight,0);
export function landscapeDay(g,l,w,hives){
  // step() has already advanced the date. Reconstruct only the days
  // before this one. Today must still earn its own growing day.
  const f=l.field??=initialField(g,l,g.day-1);
  wetDay(f,w,districts[l.key]);cropWork(g,l,w);
  const report=fieldReport(g,l,w,hives.length);
  const lost=flightRisk(g,l,w,hives,report);
  const old=f.history[0];
  if(hives.length&&old?.flow>=55&&report.flow<.55&&w.temp>55&&(f.history.slice(0,6).every(x=>x.flow>=55))){
    log(g,SITES[l.key].name+' • Bloom has thinned. Check accessible food and watch for fighting at entrances.',null,'field');
  }
  f.history.unshift({day:g.day,flow:Math.round(report.flow*100),pollen:Math.round(report.pollen*100),water:f.moisture,
    rain:w.wet&&!w.snow,dry:w.drought,flight:Math.round(w.flight*100),risk:f.drift>0,lost});
  f.history.length=Math.min(56,f.history.length);
  return {...w,district:l.key,flow:report.flow,pollen:report.pollen,blooms:report.blooms};
}
export function shiftFields(g,diff){
  if(!diff)return;
  for(const l of g.sites){
    if(!l.field&&l.improved.blooms)l.field=initialField(g,l);
    if(!l.field)continue;
    const f=l.field;
    if(f.next)f.next.day+=diff;
    if(f.lastWater!==-1)f.lastWater=Math.max(-1,f.lastWater+diff);
    f.history=[];
    if(diff<0)f.events=[];
  }
}

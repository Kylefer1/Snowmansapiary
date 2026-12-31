// The controller updates a monitor only after a completed decision or game
// day. The observer below never writes food, cohorts or cash. Bench and
// drift values are balancing choices. See SOURCES.md and DATA.md for units.
import {portionWeight} from './nutrition.js?v=1-23-2';
import {check,clamp,roll,sum,careerDays} from './core.js?v=1-23-2';
import {exitOpen} from './winter.js?v=1-23-2';

export const marks={
  equipment:1,feed:2,harvest:4,move:8,transfer:16,service:32,study:64,lab:128,crew:256
};
export const probeLabels=['Near the middle','Beside the wall','Outside'];
export const span=14,checkLoad=20;
// Trace rows carry integer hundredths of a pound and temperatures in °F.
// Periods 0–3 are a reconstruction between comparable evening readings.
// Period 4 is the close before player work. Period 5 is the current scale.
export const col={day:0,dawn:1,out:2,noon:3,return:4,close:5,now:6,traffic:7,weather:8,wind:9,
  center:10,edge:11,outside:12,rh:13,edgeRh:14,outRh:15,work:16};
export const phases=['First light','Departures','Midday','Return flights','Evening','After work'];
export const conditions=['No precipitation','Rain','Snow'];
const weatherIndex=w=>w.snow?2:w.wet?1:0;
const poundMG=453592.37;
// Approximate stage weights. The drone brood array and the worker array
// are disjoint. Upper brood and crop are location or eligibility tags only.
const workerMass=[.18,.18,.18,.5,2,7,27,71,115,131,126,122,119,117,115,113,111,109,108,107,106];
const droneMass=[.18,.18,.18,.5,2,9,33,95,180,260,290,283,276,270,265,261,257,253,250,245,242,240,238,236];
const mg=(stages,w)=>stages.reduce((a,x,i)=>a+x*w[i],0);
export function modelMass(h){
  const empty=38+(h.parts.super?(h.parts.super.depth==='shallow'?11:17):0)+(h.parts.expansion?34:0);
  const tare=empty*(h.width===8?.87:1)+(h.insulated?2:0)+(h.parts.excluder?1:0)+(h.drain?4:0)+
    ({frame:1,top:3,solid:1,sealed:2,entrance:.4}[h.feeder]||0);
  // The community tray sits on the ground, outside the platform.
  const stores=(h.honey+(h.feeder==='open'?0:h.feed)+h.nectar)/16+portionWeight(h);
  const bees=(sum(h.adult)*115+h.males*240)/poundMG;
  // A larva selected for a queen cell left the worker array. Retain her
  // mass with a worker proxy while in the cell. Royal adults are below
  // the precision of this model and do not enter the displayed bee count.
  const candidate=h.royal?.step==='cell'?workerMass[clamp(h.royal.age,0,15)]:0;
  const brood=(mg(h.eggs,workerMass)+mg(h.drones,droneMass)+candidate)/poundMG;
  // The pollen pool is only a relative index. This is an illustrative
  // conversion for the weighing exercise, with no harvestable equivalent.
  const pollen=clamp(h.pollen/146)*2.6;
  return {tare,stores,bees,brood,pollen,total:tare+stores+bees+brood+pollen};
}
const roundRH=x=>Math.round(clamp(x,0,100));
function probes(g,h,w){
  const power=clamp((sum(h.adult)-800)/13800);
  const brood=clamp((sum(h.eggs)+sum(h.drones))/7000);
  const center=clamp(.08+power*(.45+brood*.42),0,.95);
  const warmth=75+20*brood;
  // Air measured near a probe is not a measurement inside brood cells.
  // Add a small modeled deviation only after the day's heat accounting.
  const s=h.summer;
  const warm=s?.age===careerDays(g)&&s.site===h.site&&s.heat[1]&&(w.high??w.temp)>95?
    (s.heat[5]+s.warm*.35)*.0046:0;
  const middle=w.temp+(warmth-w.temp)*center+(roll(g,h,700)-.5)*4+warm;
  const side=w.temp+(middle-w.temp)*(.33+power*.08)+(roll(g,h,701)-.5)*5;
  const inside=54+(w.humidity-54)*(.39-.18*power)+clamp(h.damp/4)*17+(roll(g,h,702)-.5)*7;
  const corner=.54*w.humidity+.46*inside+(roll(g,h,703)-.5)*9;
  return [Math.round(middle),Math.round(side),w.temp,roundRH(inside),roundRH(corner),w.humidity];
}
function instrument(g,h){
  const s=h.monitor;
  // A slow offset and a much smaller span error. The developer exercise
  // deliberately magnifies both. Neither changes the hive on the platform.
  const wear=(100-s.battery)/100;
  const sense=h.id%2===1?1:-1;
  const offset=(s.offZero?1.55:0)+sense*wear*.12;
  const spanError=(s.offZero?.026:0)+sense*.0018*wear;
  const noise=(roll(g,h,705)-.5)*.04;
  return lb=>Math.round((offset+noise+lb*(1+spanError))*100);
}
export function testResult(r){
  if(!r)return '';
  const [,empty,full]=r;
  const zero=Math.abs(empty)>15,slope=Math.abs(full-empty-checkLoad*100)>9;
  return zero&&slope?'Zero and span need review':zero?'Check the zero':slope?'Check the span':'Within the game tolerance';
}
export function reference(g,h){
  const s=h.monitor;
  check(s&&s.battery&&!s.broken,'A working monitor is required for a reference check.');
  check(s.reference?.[0]!==g.day,'A reference check is already on file for today.');
  const weigh=instrument(g,h);
  s.reference=[g.day,weigh(0),weigh(checkLoad)];
}
export function repairMeter(s){
  s.battery=100;s.broken=false;delete s.offZero;
  if(s.reference)delete s.reference;
}
export function activityMarker(a){
  if(a.type==='developer')return marks.lab;
  if(a.type==='route')return 0; // Only the stops actually visited get a crew flag.
  if(a.type==='protein'||a.type==='feed'||a.key==='emptyFeed')return marks.feed;
  if(a.type==='harvest')return marks.harvest;
  if(a.type==='care'&&a.key==='service')return marks.service;
  if(a.type==='care'&&a.key==='reference')return marks.study;
  if(['split','combine','catch','bees','giveBrood','sellQueen'].includes(a.type))return marks.transfer;
  if(['shift','move','stand','levelStand','pollinate'].includes(a.type))return marks.move;
  if(['feeder','putAway','drain'].includes(a.type)||a.type==='part'&&a.key==='install'||
     a.type==='care'&&['expansion','monitor','winter','provision','excluder','storeGrid','super'].includes(a.key))return marks.equipment;
  return 0;
}
const measured=x=>Math.max(0,Math.round(x));
function reconstruction(g,h,w,last,close,traffic){
  if(!last||last[col.day]!==g.day-1)return [null,null,null,null];
  const start=last[col.now],net=close-start;
  // The day is a single tick. Use aggregate flight, handling and incoming
  // nectar to illustrate a possible path between the two measurements.
  const release=exitOpen(h)?w.flight*clamp(1-.19*h.stress):0;
  const out=h.adult[3]*release*(.086+.145*roll(g,h,707));
  const dip=out*115/poundMG*100;
  const loss=clamp(3+sum(h.adult)*.00027,1,34);
  const wet=w.wet?(w.snow?6:12):0;
  const extra=traffic&&release?Math.min(90,h.forage*1.23+traffic*.24):0;
  const dawn=start-loss+(roll(g,h,709)-.5)*5;
  return [measured(dawn),measured(dawn-dip+wet+(roll(g,h,710)-.5)*4),
    measured(dawn+.36*net-.62*dip+extra*.2+wet),measured(close+extra+wet*.4)];
}
export function observeScale(g,h,w,traffic,marker=0){
  const s=h.monitor,records=s.trace??=[];
  while(records.length&&records[0][0]<g.day-span+1)records.shift();
  const prior=records.at(-1),repeat=prior?.[0]===g.day;
  const instrumentRead=instrument(g,h);
  const water=w.snow?clamp((w.snowIn??1)*.46,0,5.1):w.wet?clamp((w.inches??.17)*1.02,0,.64):0;
  const wood=(w.humidity-52)*.003;
  const reading=instrumentRead(modelMass(h).total+water+wood);
  const temp=probes(g,h,w);
  if(repeat){
    // Preserve the first evening endpoint and reconstructed day. A manual
    // intervention updates the final mark once per date, with a bit per kind.
    prior[col.now]=reading;
    prior.splice(col.traffic,9,traffic,weatherIndex(w),w.wind,...temp);
    prior[col.work]|=marker;
  }else{
    const earlier=reconstruction(g,h,w,prior,reading,traffic);
    records.push([g.day,...earlier,reading,reading,traffic,weatherIndex(w),w.wind,...temp,marker]);
  }
  return {mass:Math.round(reading/100),temp:temp[0],humidity:temp[3]};
}

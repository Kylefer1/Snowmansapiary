import {shelfPart} from './frame-rack.js?v=1-23-4';
import {closeRecord} from './loss-record.js?v=1-23-4';
import {sharePollen,dietRules} from './nutrition.js?v=1-23-4';
import {contest,reserveNotice} from './robbery.js?v=1-23-4';
import {carryExposure,canChangeFeed} from './winter.js?v=1-23-4';
import {startSearch} from './scouts.js?v=1-23-4';
import {fileSample} from './crew-care.js?v=1-23-4';
import {STANDS,PARTS,FEEDERS} from './data.js?v=1-23-4';
import {check,clamp,date,hive,id,log,profile,roll,sum,cash,hours,sky} from './core.js?v=1-23-4';
import {adults,workers,strength,brood,food,room,capacity,standLoad,queenReady,upperBrood} from './colony.js?v=1-23-4';

// An optional neighborhood report, entirely inside the game. A visiting
// cluster enters once, with its own cohort record and no donor in this yard.
export function visitingSwarm(g,forced=false){
  const w=sky(g),year=date(g.day).getUTCFullYear();
  if(!forced&&(!g.swarmWatch||g.visitorYear===year||w.j<100||w.j>196||w.flight<.42||roll(g,null,851)>.024))return false;
  if(g.swarms.some(s=>s.visitor))return false;
  const key=id(g),n=5500+Math.floor(roll(g,null,852)*8500);
  const group={id:key,origin:key,visitor:true,site:'yard',adult:adults(n),honey:Math.ceil(n/680),queenAge:104+Math.floor(roll(g,null,853)*371),
    temperament:.71+roll(g,null,854)*.55,fecundity:.9+roll(g,null,855)*.19,mites:.4+roll(g,null,856)*2.7,
    day:g.day,until:g.day+profile(g).grace,reachable:true,attempted:false};
  startSearch(g,group);g.swarms.push(group);g.visitorYear=year;
  log(g,'A passing cluster stopped by the home lot. Scouts are checking cavities. This group came from outside the yard. Let it pass or review the simulated catch.',null,'queen');
  return true;
}

export const mergeFee=1400;
export const mergeHours=4;
const busy=(g,h)=>h.quarantine||h.course||h.hold>0||h.pending>0||h.trip>0||h.rob>0||g.swarms.some(s=>s.origin===h.id);
const recent=(g,h)=>h.reading?.central&&g.day-h.reading.day>=0&&g.day-h.reading.day<=14&&h.sample&&!h.sample.used&&!h.sample.inProgress&&g.day-h.sample.day>=0&&g.day-h.sample.day<=14;
export const candidates=g=>g.hives.filter(h=>h.site===g.location&&h.id!==g.selected&&!h.dead);
export function combineCheck(g,donor){
  const home=hive(g);
  if(!home||home.dead||!donor||donor.dead||home===donor||home.site!==donor.site)return 'Choose two living colonies on this property.';
  if(home.width!==donor.width)return 'The frame widths do not match.';
  const pair=[home,donor];
  if(pair.some(h=>busy(g,h)))return 'Wait for movement holds, management windows, active conflicts, trips and swarms to end.';
  if(!pair.every(h=>recent(g,h)))return 'Record a central visit and a new simulated sample for each hive within 14 game days.';
  if(pair.some(h=>h.sample.count>=7||h.viral>.6||h.mites>3.7||h.moth>2||h.beetles>3))return 'The simulated review flagged health concerns. Keep the two colonies separate.';
  if(!queenReady(home)||!home.reading.eggs||workers(home)<6500)return 'Select a stronger receiving colony with a laying queen and recent egg evidence first.';
  if(donor.queen!=='absent'||donor.reading.eggs||workers(donor)>12500||workers(donor)>=workers(home))return 'Only a weaker colony confirmed queenless by the game can join this hive. A brood gap alone is inconclusive.';
  if(donor.portion)return 'Remove the smaller hive’s protein portion before consolidation.';
  if(donor.drain)return 'Remove the smaller hive’s collection unit before consolidating.';
  if(upperBrood(donor))return 'The smaller hive still has brood on honey frames.';
  if(donor.feed&&!canChangeFeed(donor,home.feeder))return 'Do not mix liquid and solid supplements. Empty one feeder first.';
  if(donor.feed&&reserveNotice(home))return 'Use or empty the donor feeder first. The receiving hive has a crop set aside for harvest.';
  if(donor.feed&&(!home.feeder||donor.feed+home.feed>FEEDERS[home.feeder][2]))return 'There is too little feeder capacity for the additional supplement.';
  if(donor.honey+home.honey>capacity(home)-Math.ceil(brood(donor)/135)||donor.nectar+home.nectar>150||Math.round((home.pollen+donor.pollen)*dietRules.scale)>dietRules.shelf*dietRules.scale)return 'There is too little space for all the food. Add capacity or check back after stores change.';
  if(workers(home)+workers(donor)+.45*(brood(home)+brood(donor))>room(home)||standLoad(home)+food(donor)/16>STANDS[home.stand].limit)return 'The receiving boxes or stand cannot support both colonies.';
  const extra=Object.keys(donor.parts).filter(k=>!['board','body','frames','cover'].includes(k));
  if(g.spares.length+sum(g.orders.map(o=>o.qty))+extra.length>150)return 'Make space in the workshop for the returned equipment.';
  return '';
}
export function combine(g,donor){
  const home=hive(g),reason=combineCheck(g,donor);check(!reason,reason);
  hours(g,mergeHours);cash(g,-mergeFee,'Colony consolidation • supplies and review');
  const caseFile=closeRecord(g,donor,'joined');
  const incoming=strength(donor),baseline=strength(home);
  const mix=k=>(home[k]*baseline+donor[k]*incoming)/(incoming+baseline);
  home.temperament=mix('temperament');home.mites=mix('mites');
  for(const key of ['viral','beetles','moth'])home[key]=Math.max(home[key],donor[key]);
  carryExposure(g,home,donor);
  if(donor.feed)contest(home).moved+=donor.feed;
  for(const key of ['adult','eggs','drones'])donor[key].forEach((n,i)=>home[key][i]+=n);
  sharePollen(donor,home,1);
  for(const key of ['honey','feed','nectar','males'])home[key]+=donor[key];
  home.received+=incoming;
  // The incoming honey is reserve. No new retail crop is credited. A new
  // sample and visit are needed for this new population.
  fileSample(home);home.reading=null;home.stress=clamp(home.stress+.82,0,7);
  const salvage=['board','body','frames','cover'].every(key=>donor.parts[key].condition>=55);
  if(salvage)g.gear.spare=(g.gear.spare||0)+1;
  for(const [key,part] of Object.entries(donor.parts)){
    if(['board','body','frames','cover'].includes(key))continue;
    g.spares.push({...shelfPart(part),id:id(g),key,vendor:'used',paid:part.paid??PARTS[key][1],returnBy:-1});
  }
  if(!home.monitor&&donor.monitor&&!donor.monitor.broken&&donor.monitor.battery){
    home.monitor={battery:donor.monitor.battery,broken:false,readout:null};
  }
  g.archive.unshift({caseFile,name:donor.name,reason:'Joined '+home.name+' by keeper decision. The receiving queen remained.',day:g.day,notes:donor.notes.slice(0,8),kind:'joined',recipient:home.id});
  g.archive.length=Math.min(50,g.archive.length);
  g.hives=g.hives.filter(h=>h!==donor);
  const msg=donor.name+' joined '+home.name+'. The receiving queen stayed. Incoming honey is held for food. '+(salvage?'An empty kit returned to the workshop.':'The worn base kit was retired.')+' Schedule fresh observations.';
  log(g,msg,home,'care');return msg;
}

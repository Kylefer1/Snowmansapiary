// Matched replay. Use a fresh teaching colony even when a real campaign
// is open. Never read campaign biology to draw a "forecast" for a keeper.
import {advance,apply,scenario} from './engine.js?v=1-24-0';
import {hive,sum} from './core.js?v=1-24-0';
import {dietRules as rules,nursingDemand,sealedUnits} from './nutrition.js?v=1-24-0';

export const trialLength=12;
export const versions={thin:'Thin band',rich:'Plenty stored',sun:'Good flying weather'};
export function traceTrial(start,offer){
  const g=structuredClone(start),h=hive(g),first=g.cash;
  const firstBorn=h.born,old=h.diet.lost,oldIntake=h.diet.received;
  if(offer){
    apply(g,{type:'buyProtein',qty:1},g.clock);
    apply(g,{type:'protein',key:'place',reserve:true},g.clock);
  }
  const points=[];
  for(let day=0;day<=trialLength;day++){
    if(day)advance(g,1,false);
    const d=h.diet,[target,natural,credit,remaining,lost]=day?d.last:[0,0,0,0,0];
    const {young,older}=nursingDemand(h);
    const larvae=sum(h.eggs.slice(3,9))+sum(h.drones.slice(3,10));
    points.push(Object.freeze({day,larvae,young,older,target,natural,credit,remaining,lost,
      cost:first-g.cash,pressure:d.pressure,pollen:h.pollen,incoming:(d.received-oldIntake)/rules.scale,
      consumed:g.protein?.used||0,wasted:g.protein?.removed||0,shelf:sealedUnits(g),
      loss:d.lost-old,honey:h.honey,emerged:h.born-firstBorn,eggs:h.eggs[0]+h.drones[0]}));
  }
  return Object.freeze(points);
}
const trials=new Map();
export function compareTrial(key){
  if(!Object.hasOwn(versions,key))throw Error('Choose a practice colony.');
  if(trials.has(key))return trials.get(key);
  const g=scenario('bands',Date.UTC(2027,6,4)),h=hive(g);
  if(key==='rich'){
    const extra=60;h.pollen=Math.round((h.pollen+extra)*rules.scale)/rules.scale;h.diet.opening+=extra*rules.scale;
  }
  if(key==='sun')apply(g,{type:'developer',key:'weather',value:'sun',days:6},g.clock);
  const pair=Object.freeze([traceTrial(g,false),traceTrial(g,true)]);
  trials.set(key,pair);return pair;
}

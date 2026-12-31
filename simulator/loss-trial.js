// No reference to the player's game. Change a single decision in fresh
// copies and allow the management and day code to price and resolve it.
import {advance,apply,teachingStand} from './engine.js?v=1-23-1';
import {hive,sum,choice} from './core.js?v=1-23-1';

export const examples={
  seam:[72,'Open seam'],hard:[14,'Heavy pressure'],mild:[7,'A quieter spell'],edge:[61,'Little left']
};
export const paths={
  watch:['Observe only'],repair:['Repair joints','repair'],
  reduce:['Narrow entrance','reduce'],both:['Do both','repair','reduce']
};
export const measures={food:'Food on the stand',workers:'Workers present',taken:'Stores taken',guards:'Defenders lost'};
export const length=32;
export function runPath(initial,key){
  const g=structuredClone(initial),h=hive(g),cash=g.cash,hours=g.hours;
  for(const task of paths[choice(key,paths)].slice(1))apply(g,{type:'care',key:task},g.clock);
  const price=cash-g.cash,work=hours-g.hours,rows=[];
  for(let i=0;i<=length;i++){
    if(i)advance(g,1,false);
    const v=h.conflict;
    rows.push(Object.freeze({
      day:g.day,food:h.honey+h.feed,workers:sum(h.adult),taken:v.honeyOz+v.feedOz,
      guards:v.defenders,short:h.starved,alive:!h.dead,raid:v.lastTaken===g.day
    }));
  }
  return Object.freeze({key,price,work,rows:Object.freeze(rows),end:h.deathDay,death:h.dead});
}
const memo=new Map();
export function replay(example,key){
  const [seed]=examples[choice(example,examples)];
  const tag=example+'-'+choice(key,paths);
  if(!memo.has(tag))memo.set(tag,runPath(teachingStand(seed),key));
  return memo.get(tag);
}

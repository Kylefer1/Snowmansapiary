// A lid may carry signs of more than one visitor over its lifetime.
// These values are pacing choices, never a natural history time budget.
import {roll,id} from './core.js?v=1-23-4';

export const encounters=['jumper','silk','cast','traces'];
export const decisions=['leave','move','remove'];
export const sheltered=h=>!!(h.spider&&h.lid?.days);
export const sign=h=>sheltered(h)?'silk':h.lid?.cast?h.spider?'cast':'traces':h.spider?'jumper':'';
function create(h){
  return h.lid??={days:0,molt:false,cast:0,visits:[]};
}
export function shelter(h,shedding=false){
  h.spider=true;const q=create(h);
  q.days=shedding?3:2;q.molt=shedding;
}
export function uncover(h){
  if(h.lid){h.lid.days=0;h.lid.molt=false}
}
// Resolving a particular day may be retried only as part of the enclosing
// simulated day. The counter also guards against a duplicate helper call.
export function quietDay(g,h,warm){
  const q=h.lid;
  if(q?.day===g.day)return q.quiet;
  if(q?.cast)q.cast--;
  let quiet=false;
  if(sheltered(h)){
    q.days--;quiet=true;
    if(!q.days&&q.molt){q.molt=false;q.cast=5}
  }else if(warm&&h.spider&&roll(g,h,587)<.023){
    shelter(h,roll(g,h,588)<.24);quiet=true;
  }
  if(h.lid){h.lid.day=g.day;h.lid.quiet=quiet}
  return quiet;
}
export function recordLid(g,h,decision=''){
  const kind=sign(h);
  if(!kind)return;
  const q=create(h);
  const {bees,flies,recentBees,recentFlies}=catchBook(h,g.day);
  q.visits.unshift({id:id(g),day:g.day,kind,decision:h.spider?decision:'',bees,flies,recentBees,recentFlies});
  q.visits.length=Math.min(8,q.visits.length);
  if(decision==='remove'||decision==='move'){h.spider=false;uncover(h)}
}
export function catchBook(h,day){
  // Only explicit prey records are counted. Missing days are not field
  // observations of diet or of the presence of a particular individual.
  const list=h.prey.filter(([d])=>d<=day&&d>day-30).slice().reverse();
  const count=(k,n)=>list.filter(([d,p])=>p===k&&d>day-n).length;
  return {list,bees:count('bee',30),flies:count('fly',30),recentBees:count('bee',7),recentFlies:count('fly',7),
    visits:h.lid?.visits||[]};
}

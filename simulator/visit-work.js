// Whole simulated minutes only. None of these quantities use elapsed
// browser time. Relative protection and loss curves are fictional tuning.
import {check,clamp} from './core.js?v=1-23-1';

export const freshWork=()=>({open:0,covered:0,lifted:0,upperOpen:0,upperCovered:0,upperLifted:0,
  fitted:false,cleared:0,forced:0,moves:0});
export function recordForce(q,location){
  q.forced++;
  (q.forcedParts??=[]).push(location==='body'?'frames':location);
}
export function workMinutes(work,n,stage,layer,hasSuper){
  if(stage==='closed'||!n)return;
  const deep=layer!=='super';
  if(deep){
    if(stage==='frame')work.lifted+=n;
    else if(work.fitted)work.covered+=n;
    else work.open+=n;
  }
  if(hasSuper){
    if(!deep&&stage==='frame')work.upperLifted+=n;
    else if(work.fitted)work.upperCovered+=n;
    else work.upperOpen+=n;
  }
}
export function checkWork(q,duration,frames){
  check(q&&typeof q.fitted==='boolean','Invalid inspection cover.');
  for(const key of Object.keys(freshWork())){
    if(key==='fitted')continue;
    const max=key==='forced'?frames+1:key==='cleared'?frames:duration;
    check(Number.isInteger(q[key])&&q[key]>=0&&q[key]<=max,'Invalid work record.');
  }
  if(q.forcedParts!==undefined){
    const parts=q.forcedParts;
    check(Array.isArray(parts)&&parts.length===q.forced&&parts.every((k,i)=>
      ['frames','expansion','super'].includes(k)||k==='cover'&&i===0)&&
      parts.filter(k=>k!=='cover').length<=frames,'Invalid handling locations.');
  }
  check(q.open+q.covered+q.lifted<=duration&&q.upperOpen+q.upperCovered+q.upperLifted<=duration&&
    (q.fitted||!q.covered&&!q.upperCovered)&&(!q.lifted&&!q.upperLifted||frames>0),'Invalid inspection minutes.');
}
function chill(weather,open,covered,lifted){
  // Pressure accumulates with prolonged exposure in cold or wet wind.
  // Most short, ordinary visits leave brood unaffected.
  const cold=clamp((57-weather.temp)/32,0,1.45);
  const breeze=clamp((weather.wind-10)/22);
  const load=cold*(1+.42*breeze+(weather.wet?.28:0));
  const weighted=open+covered*.21+lifted*1.36;
  return clamp((weighted*load-9)/41);
}
export function exposure(work,w){
  const deep=chill(w,work.open,work.covered,work.lifted);
  const upper=chill(w,work.upperOpen,work.upperCovered,work.upperLifted);
  return {deep,upper};
}
export function disruptionFactor(work,w){
  const cutting=work.forced?Math.min(1.32,1+.058*work.forced):1;
  const cover=work.covered+work.upperCovered;
  const shield=cover?Math.min(.19,cover/(27+cover)*.27):0;
  const clearance=Math.min(.20,.094*work.cleared);
  const windy=w.wind>24||w.wet||w.temp>94;
  return cutting*(1-shield)*(1-clearance)*(windy?1.13:1);
}
export function cooledBrood(h,q,w,risk){
  // Only the upper subset can suffer upper exposure. The subset is
  // reduced along with its parent queue. Already adult bees are excluded.
  const {deep,upper}=exposure(q,w);
  if(!deep&&!upper)return 0;
  const n=h.adult.reduce((n,b)=>n+b,0);
  const susceptibility=clamp(1.24-n/46000,.56,1.24)*risk;
  let lost=0;
  const loss=(count,load,i)=>Math.min(count,Math.round(count*load*susceptibility*(i<9?.23:.095)));
  for(let i=0;i<h.eggs.length;i++){
    const upstairs=h.superCells?.[i]||0;
    const a=loss(h.eggs[i]-upstairs,deep,i),b=loss(upstairs,upper,i);
    h.eggs[i]-=a+b;
    if(h.superCells)h.superCells[i]-=b;
    lost+=a+b;
  }
  for(let i=0;i<h.drones.length;i++){
    const killed=loss(h.drones[i],deep,i);
    h.drones[i]-=killed;lost+=killed;
  }
  h.broodLost+=lost;
  return lost;
}

// Exposure in simulated action minutes. These teaching curves are
// dimensionless game choices, not heat measurements, doses or a technique.
import {check,clamp} from './core.js?v=1-23-2';

export const emberWindow=16;
export const playbacks={
  none:['No smoke',[]],
  early:['Early response',[1]],
  late:['After the disturbance',[23]],
  spaced:['Another long look',[1,22]],
  excess:['Too much at once',[1,2,3]]
};
// Older abstract actions described only the last event. The interactive
// inspection now records the whole sequence and integrates it from opening.
export function smokeState(uses,age=0){
  if(!uses)return {label:'Ready',cover:0,heat:0,factor:1};
  const cover=clamp(1-Math.max(0,age-10)/14);
  const heat=clamp((uses/3)*(1-age/30));
  if(uses>=3)return {label:'Overused',cover:0,heat,factor:1.7};
  return {label:cover===0?'Dispersed':cover<1?'Fading':'Drifting',cover,heat,factor:1-.28*cover};
}
export function bellows(times,at){
  let age=null,heat=0,excess=false;
  for(const t of times){
    if(t>at)break;
    heat+=.365*Math.max(0,1-(at-t)/23);
    age=at-t;
  }
  heat=clamp(heat);
  const burn=age===null?0:Math.max(0,emberWindow-age);
  const cover=age===null?0:smokeState(1,age).cover;
  const excessLoad=clamp((heat-.77)/.21);
  if(excessLoad>0)excess=true;
  const factor=1-.28*cover*(1-excessLoad)+.74*excessLoad;
  return {label:excess?'Overused':smokeState(age===null?0:1,age||0).label,
    age,burn,heat,excess,cover:cover*(1-excessLoad),factor,restart:age!==null&&!burn};
}
export function verifyPuffs(times,minutes,smoke,age,opened){
  const valid=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const ok=Array.isArray(times)&&times.length===smoke&&valid(smoke,0,3)&&valid(minutes,2,80)&&
    (opened===-1||valid(opened,0,minutes-2))&&
    times.every((v,i)=>valid(v,i?times[i-1]+1:1,minutes-2))&&
    age===(smoke?minutes-times.at(-1):0);
  check(ok,'The simulated smoke sequence does not match the visit.');
}
// No puff can change earlier exposure. Even a brief warning counts. Do
// not infer field equipment temperature from any displayed value.
export function trail(times,minutes,opened){
  let total=0,hot=0,fading=0,peak=0,contact=0;
  const first=opened<0?0:opened;
  for(let t=1;t<=minutes;t++){
    const v=bellows(times,t);
    if(v.excess)hot++;
    peak=Math.max(peak,v.heat);
    if(t<=first)continue;
    if(v.cover>0&&v.cover<1)fading++;
    total+=v.factor;contact+=v.cover;
  }
  const n=Math.max(1,minutes-first);
  // The end of a long visit does not erase an earlier adverse incident.
  return {factor:total/n+Math.min(.56,hot*.11),hot,peak,
    contact:contact/n,fading,last:bellows(times,minutes)};
}
export function previewPlan(plan,at=32){
  const times=playbacks[plan][1].filter(t=>t<=at);
  const frames=Array.from({length:at+1},(_,i)=>bellows(times,i));
  return {frames,times,summary:trail(times,at,1)};
}

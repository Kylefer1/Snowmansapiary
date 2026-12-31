// A short illustrated sample of approaches. The returning bees are repeated
// visually. They never add food or trigger a death from watching the scene.
import {nursingDemand} from './nutrition.js?v=1-23-2';
import {clamp,noise} from './core.js?v=1-23-2';
export const sampleSizes={Still:0,Light:4,Steady:8,Busy:12};
export const pelletColors=['','#ffce32','#ff8620','#d7c387',''];
export function entranceSample(g,h,w,traffic,mode){
  if(!h.adult[3]||w.flight<=.07||mode==='quiet'||mode==='struggle')return [];
  const n=Math.min(sampleSizes[traffic],h.adult[3]);
  // Pollen need changes with stores and young brood. A small sample can
  // miss a genuine pollen trip. All weights below are scenario settings.
  const {cue,room}=nursingDemand(h);
  const share=clamp((w.pollen||0)*(.085+.29*cue+.22*room)*
    (.64+.36*clamp(w.flight)),0,.84);
  const shade=noise(g.seed,g.day,h.id*811+755);
  const freq=shade<.5?1:shade<.84?2:3;
  return Array.from({length:n},(_,i)=>{
    const key=h.id*811+756+4*i;
    if(noise(g.seed,g.day,key)<.07+.09*(traffic==='Busy'?1:0))return 4;
    if(noise(g.seed,g.day,key+1)>=share)return 0;
    if(noise(g.seed,g.day,key+2)<.58)return freq;
    return 1+Math.floor(noise(g.seed,g.day,key+3)*3);
  });
}
export function visibleLoad(report,index){
  if(report.example)return index%3===1?1:0;
  const group=report.arrivals;
  if(!group?.length)return 0;
  const code=group[index%group.length];
  return code>0&&code<4?code:0;
}
export function inventory(sample){
  const count=[0,0,0,0,0];
  for(const code of sample)count[code]++;
  const size=sample.length;
  return {size,clear:size-count[4],loaded:count[1]+count[2]+count[3],count};
}
export function sampleOK(r){
  const a=r.arrivals;
  if(a===undefined)return true; // Earlier files have no tally.
  if(!Array.isArray(a)||a.length>sampleSizes[r.traffic])return false;
  if(r.mode==='quiet')return !a.length&&r.traffic==='Still';
  if(!sampleSizes[r.traffic])return false;
  if(r.mode==='struggle')return !a.length;
  return a.every(x=>Number.isInteger(x)&&x>=0&&x<=4);
}
export const sameSample=(a,b)=>a.arrivals?.join('')===b.arrivals?.join('');

// The mite counter. These are synthetic observation processes, never a
// conversion from fall to burden or a threshold for real management.
// Evidence, bias and ranges are listed in SOURCES.md.
import {clamp,roll,noise,sum,check,id,log} from './core.js?v=1-23-1';
import {PEG} from './data.js?v=1-23-1';

export const samples={size:300,install:900,insert:125,limit:56,periods:[3,7],view:8};
export const sealed=h=>sum(h.eggs.slice(PEG.workerCap))+sum(h.drones.slice(10));

// Inverse CDF uses a single seeded draw. All callers use bounded means.
// The Poisson assumption illustrates sampling scatter around a mean.
// It omits field clustering, varying recovery, and measurement technique.
export function drawCount(mean,u,ceiling=300){
  if(!(mean>0)||!(u>0))return 0;
  let mass=Math.exp(-mean),cumulative=mass,k=0;
  while(u>cumulative&&k<ceiling&&mass>0){
    k++;mass*=mean/k;cumulative+=mass;
  }
  return k;
}
function exposure(h){
  const workers=sum(h.adult),covered=sealed(h);
  const share=covered/(covered+Math.max(100,workers*.43));
  const finishing=h.eggs.at(-1)+h.drones.at(-1);
  return {workers,share,emerging:clamp(finishing/950)};
}
export function adultMean(h){
  // The latent index can be similar while the accessible part changes.
  // The worker cohorts in superCells are a subset of eggs, never extra bees.
  const {share,emerging}=exposure(h);
  return 3*clamp(h.mites,0,45)*(1.18-.46*share+.08*emerging);
}
export const adultDraw=(g,h)=>drawCount(adultMean(h),roll(g,h,24));
export function repeatLesson(key,round=0){
  const expected=[.25,1.5,4][key]??.25;
  const mean=expected*samples.size/100;
  const draws=Array.from({length:16},(_,i)=>drawCount(mean,noise(4211,round*16+i,844+Number(key))));
  return {expected,draws,zeroOdds:Math.exp(-mean),zeros:draws.filter(x=>x===0).length};
}
export function fitDrawer(h){
  check(!h.miteTray,'A sampling drawer is already fitted.');
  h.miteTray={notes:[]};
}
export function beginTray(g,h,days){
  check(samples.periods.includes(days),'Choose a supported collection period.');
  const v=h.miteTray;
  check(v,'Fit a sampling drawer first.');
  check(!v.live,'Finish the current collection before starting another.');
  v.live={id:id(g),start:g.day,days,elapsed:0,count:0,ants:false,debris:false,managed:false,full:false};
}
export const trayReady=h=>!!h.miteTray?.live&&h.miteTray.live.elapsed===h.miteTray.live.days;
export function trayDay(g,h,underCare){
  const v=h.miteTray?.live;
  if(!v||v.elapsed>=v.days||g.day<=v.start+v.elapsed)return;
  const {workers,emerging}=exposure(h);
  const m=clamp(h.mites,0,45),activity=clamp(workers/12800,.13,2.7);
  const affected=!!underCare||!!h.hold;
  const response=underCare&&underCare!=='break'?Math.min(12,m*1.6):0;
  const expected=clamp(m*activity*(.65+emerging*.92)+response,0,110);
  const ants=h.ants>=1&&roll(g,h,781)<clamp(h.ants*.41,0,.91);
  const debris=roll(g,h,782)<clamp(.009+.022*Math.max(0,v.elapsed-2)+.042*h.moth+.055*h.rob,0,.7);
  const left=drawCount(expected*(ants?.35:1)*(debris?.64:1),roll(g,h,783),samples.limit);
  v.count+=left;v.elapsed++;
  v.full||=left===samples.limit;v.ants||=ants;v.debris||=debris;v.managed||=affected;
  if(trayReady(h))log(g,'The collection window has closed. The drawer can wait until your next visit.',h,'sample');
}
export function readTray(g,h){
  check(trayReady(h),'There is no completed tray to read.');
  const v=h.miteTray,item={...v.live,day:g.day};
  delete item.elapsed;delete v.live;
  v.notes.unshift(item);v.notes.length=Math.min(samples.view,v.notes.length);
  return item;
}
export function clearTray(h,rewind){
  if(!h.miteTray)return;
  delete h.miteTray.live;
  if(rewind)h.miteTray.notes=[];
}
// Rounding a censored mean up would overstate the lower bound.
export const perDay=r=>r.full?'≥ '+(Math.floor(r.count*10/r.days)/10).toFixed(1):(r.count/r.days).toFixed(1);
export const trayIssues=r=>[r.ants&&'Ant tracks',r.debris&&'Debris on sheet',r.managed&&'Management overlap',r.full&&'Counting limit'].filter(Boolean);

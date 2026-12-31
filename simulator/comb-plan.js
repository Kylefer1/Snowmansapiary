import {frameKey,workingFrame,faceUse} from './frame-rack.js?v=1-24-0';
// A stable arrangement of this colony's *observed* worker brood. Counts
// govern a representative pattern. They are not exposed in the notebook.
// No cells, pollen scores or drawn area are added to the real stores here.
import {clamp,sum,noise} from './core.js?v=1-24-0';
import {suspectPattern} from './queens.js?v=1-24-0';
import {brood} from './colony.js?v=1-24-0';
import {superRoom,built} from './woodware.js?v=1-24-0';
import {cellGrid,shapeKey} from './frame-surface.js?v=1-24-0';

export function faceBudget(h,layer,n,side){
  const upper=layer==='super';
  const deep=upper?[]:h.eggs.map((x,i)=>x-(h.superCells?.[i]||0));
  const ages=upper?h.superCells||[]:deep;
  const levels=upper?['super']:h.parts.expansion&&brood(h)>=8400?['body','expansion']:['body'];
  const bins=[sum(ages.slice(0,3)),sum(ages.slice(3,9)),sum(ages.slice(9))];
  let from=0,weight=0,total=0;
  for(const key of levels){
    if(!h.parts[key])continue;
    const frameSet=h.parts[frameKey(key)];
    for(let frame=1;frame<=h.width;frame++){
      const offset=Math.abs(frame-(h.width+1)*.5)/h.width;
      if(offset>(upper?.08:.32))continue;
      const drawn=frameSet.rack?frameSet.rack[frame-1].drawn/100:built(frameSet);
      const w=drawn*(1-offset*2.11);
      if(n===frame&&key===layer){from=total+w*side;weight=w}
      total+=2*w;
    }
  }
  if(!weight)return [0,0,0];
  // Partition cumulative intervals at integer boundaries, including
  // cohorts too small to appear on every central face.
  return bins.map(n=>Math.floor(n*(from+weight)/total+1e-8)-Math.floor(n*from/total+1e-8));
}

export function planFace(h,layer,n,side,seed){
  const superBox=layer==='super',profile=shapeKey(h,layer);
  const center=Math.abs(n-(h.width+1)*.5)/h.width;
  const storage=superBox||layer==='expansion'&&brood(h)<8400;
  const outside=storage||center>.32;
  const set=h.parts[frameKey(layer)],space=faceUse(set,n);
  const wood=workingFrame(set,n),formed=built(wood);
  // Floral crop in the super is part of total honey. Keep the visual
  // reserves separate too. Supplemental feed never creates a honey cap.
  const usable=superBox?h.crop:Math.max(0,h.honey-h.crop);
  const room=superBox?superRoom(h):h.width*(70*built(h.parts.frames)+(h.parts.expansion?43*built(h.parts.expansion):0));
  const stores=clamp(usable/Math.max(1,room))*space.honey;
  const phase=noise(seed,934)*6.28,offset=.033*Math.sin(phase);
  const broodAt=faceBudget(h,layer,n,side),budget=sum(broodAt);
  const patch=[],edge=[],origin=.48+.032*side+offset;
  const comb=cellGrid(profile,(u,v,row,col)=>{
    const j=noise(seed,row,col);
    if(formed<1&&row>0&&v>formed*(.94+.073*Math.sin(8*u+phase))+.021*Math.cos(20*u+phase)+(j-.5)*.036)return -1;
    return 5;
  });
  for(let i=0;i<comb.spots.length;i++){
    const cell=comb.spots[i],{u,v}=cell,j=noise(seed,i,125);
    const y=v/Math.max(.03,formed),dx=u-origin,dy=y-.57;
    const warp=.019*Math.sin(11*u+phase)+.021*Math.sin(y*8-u*13)+.011*Math.cos(y*15+phase);
    const radial=Math.hypot(dx,dy*.59)+warp+(j-.5)*.046;
    const pocket=noise(seed,i,323);
    const gap=j<(suspectPattern(h)?.163:.035);
    if(gap)continue;
    const item={cell,radial,
      // Separate egg and larva centres keep one broad patch, with
      // irregular borders instead of identical printed rings.
      laying:Math.hypot(dx+.078,dy*.64+.035)+warp+(pocket-.5)*.048,
      age:Math.hypot(dx-.061,dy*.61-.015)-warp+(pocket-.5)*.04,
      arc:y-.96*dx*dx+.051*Math.sin(9*u+phase)-warp+(pocket-.5)*.114,
      pollen:radial+dy*.119+(pocket-.5)*.069};
    if(radial<.546&&budget)patch.push(item);
    else edge.push(item);
  }
  if(budget){
    patch.sort((a,b)=>a.radial-b.radial);
    edge.push(...patch.splice(budget));
    patch.sort((a,b)=>a.laying-b.laying);
    for(const {cell} of patch.splice(0,broodAt[0]))cell.what=0;
    patch.sort((a,b)=>a.age-b.age);
    for(const {cell} of patch.splice(0,broodAt[1]))cell.what=1;
    for(const {cell} of patch)cell.what=2;
  }
  if(!superBox&&h.pollen){
    edge.sort((a,b)=>a.pollen-b.pollen);
    const fraction=(outside?.045:.228)*clamp(h.pollen/82)*space.pollen;
    for(const {cell} of edge.splice(0,Math.round(fraction*comb.spots.length)))cell.what=3;
  }
  if(usable){
    edge.sort((a,b)=>a.arc-b.arc);
    const coverage=superBox?stores:stores*(outside?1.13:.74);
    for(const {cell} of edge.slice(0,Math.round(coverage*comb.spots.length)))cell.what=4;
  }
  const upper=superBox&&comb.spots.some(s=>s.what<=2);
  return {comb,formed,wood,profile,upper,outside,storage,stores};
}

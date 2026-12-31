// The sketch has a countable symbol for each illustrated worker. Its answer
// is never inferred by sampling the sparse moving models on the 3D frame.
import {clamp,noise} from './core.js?v=1-23-3';
import {panels,faceWidth,across,seats,tiles} from './worker-survey.js?v=1-23-3';

export const exercises={
  density:{title:'The same patch',a:['deep',379,58],b:['deep',782,120],center:.52,
    tip:'Two drawings with a similar footprint. Watch the gaps between thoraxes and look for workers with their heads down.',
    lesson:'Both groups use a similar part of the comb. One has about twice as many workers. Covering a patch with your hand tells you little about its density.'},
  spread:{title:'A tight group',a:['deep',527,121],b:['deep',527,53],center:.49,
    tip:'Which group extends farther? Now look for bees that overlap or face into a cell.',
    lesson:'The same number can occupy different areas. A loose group can span most of a frame.'},
  return:{title:'During a flight',a:['deep',573,79],b:['deep',716,96],center:.42,
    tip:'Compare one face during strong flight with a drawing made when more foragers were home.',
    lesson:'The difference here represents returning workers. Time of day, weather and movement between frames also complicate a real comparison.'},
  depth:{title:'Different boxes',a:['deep',866,91],b:['shallow',444,91],center:.57,
    tip:'Check the drawing height and the scale line. Both boxes have the same width. The two faces have different areas.',
    lesson:'A shallow frame can have a similar share covered with far fewer bees. A standard deep reference does not apply unchanged to every box.'},
  rim:{title:'Look under the bees',a:['deep',1065,107],b:['deep',1378,138],center:.5,
    tip:'At high density the front half of a bee can be hidden in a cell. A short abdomen may be the easiest part to see.',
    lesson:'A one-layer reference is a comparison point. It is possible to count more workers in a dense drawing. Real bees can also overlap the wood and each other.'}
};
export const trialNames=Object.keys(exercises);
export function exerciseFace(key,side=0,round=0){
  const lesson=exercises[key];
  const [depth,n,density]=side?lesson.b:lesson.a;
  const seed=70313+trialNames.indexOf(key)*1201+round*7901;
  const mult=round?(.90+.16*noise(seed,2136)):1;
  return {seed,depth,density,shown:Math.round(n*mult),side,center:lesson.center};
}
export function gridIndex(x,y,height){
  return clamp(Math.floor(x/faceWidth*5),0,4)+5*clamp(Math.floor(y/height*2),0,1);
}
export function layout(f){
  const {rows,height}=panels[f.depth],n=seats(f.depth),seed=f.seed;
  const dx=faceWidth/across,dy=height/rows;
  const sx=f.center??(.31+noise(seed,11)*.38),sy=.38+.21*noise(seed,12);
  const angle=noise(seed,13)*6.283,phase=noise(seed,14)*6.283;
  const spots=[];
  for(let i=0;i<n;i++){
    const col=i%across,row=Math.floor(i/across);
    const x=clamp((col+.35+(row%2)*.32+(noise(seed,i,21)-.5)*.39)*dx,3.3,faceWidth-3.3);
    const y=clamp((row+.5+.21*Math.sin(.32*col+angle)+(noise(seed,i,22)-.5)*.42)*dy,6.1,height-6.1);
    const a=x/faceWidth,b=y/height;
    const warp=.064*Math.sin(7*a+phase)+.021*Math.cos(26*a+angle);
    const d=Math.hypot(a-sx,(b-sy+warp)*.57);
    const rank=d+.027*Math.sin(b*12+phase)*Math.cos(14*a+angle)+.108*noise(seed,i,24);
    spots.push({i,x,y,rank,order:noise(seed,i,25)});
  }
  const used=clamp(Math.round(f.shown*100/f.density),Math.ceil(f.shown/2),n);
  // A sparse group covers a larger patch than the number of bodies.
  // Keep the gaps within this patch. Only draw the requested symbols.
  const allot=spots.sort((a,b)=>a.rank-b.rank).slice(0,used).sort((a,b)=>a.order-b.order).slice(0,f.shown);
  const group=Array(tiles).fill(0),workers=[];
  const add=(i,x,y,buried,facing)=>{
    const yaw=facing+(noise(seed,i,30)-.5)*(buried?1.37:.56)+.17*Math.sin(x*.06+y*.15+phase);
    const tile=gridIndex(x,y,height);
    const tint=Math.floor(noise(seed,i,31)*4);
    const scale=.87+.15*noise(seed,i,32);
    workers.push({x,y,yaw,tile,tint,scale,buried});
    group[tile]++;
  };
  for(let j=0;j<allot.length;j++){
    const {i,x,y}=allot[j];
    const pair=j<f.shown-allot.length;
    const direction=noise(seed,i,27)<.51+.21*Math.sin(x*.032+y*.019)?0:Math.PI;
    if(pair){
      // Headfirst bodies appear short from above. Give each a distinct
      // thorax centre so an edge case still belongs to just one tile.
      add(i,x-.56,y-3.1,true,0);add(i+n,x+.49,y+3.1,true,Math.PI);
    }else add(i,x,clamp(y,8,height-8),noise(seed,i,28)<.028,direction);
  }
  return {workers,group,height,width:faceWidth,used};
}
export function pairedSheets(visit){
  const sides=new Map();
  for(const q of visit){
    const k=q.id+'/'+q.f.layer+'/'+q.f.frame;
    if(!sides.has(k))sides.set(k,[]);
    sides.get(k).push(q);
  }
  return [...sides.values()].filter(a=>a.length===2&&a.every(q=>q.f.guess!==undefined));
}

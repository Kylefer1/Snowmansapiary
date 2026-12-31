// A representative crowd is built only for the face in the player's hands.
// Neither sampling the layout nor watching it move consumes a colony roll.
import {random} from '../hive-art.js';
import {clamp} from './core.js?v=1-23-1';
import {fieldWidth} from './frame-surface.js?v=1-23-1';
export const crowdLimit=164;
const TAU=Math.PI*2;
const clearance=(a,b)=>a.space+b.space;
export function frameCrowd({seed,height,count,queen,drone,cup,pests,storage,formed,outside,fullness,attended=true}){
  const r=random(seed),bees=[],reserved=[];
  const area=height/202;
  const weight=storage?.23+.66*fullness:outside?.59:1;
  const limit=Math.min(crowdLimit,Math.max(queen+drone+Number(count>0),
    Math.round(Math.min(crowdLimit,Math.sqrt(count)*.39+count/645)*weight*area*(.65+.35*formed))));
  const protect=(u,v,space)=>reserved.push({x:u*fieldWidth,y:v*height,space});
  if(cup)protect(cup.u,cup.v,13);
  for(const p of pests)protect(p.site.x,p.site.y,p.index===0?14:p.index===2?13:6);
  function free(x,y,space){
    if(x<space+1||x>fieldWidth-space-1||y<space+1||y>height-space-1)return false;
    for(const b of reserved)if((b.x-x)**2+(b.y-y)**2<(space+b.space)**2)return false;
    return true;
  }
  function add(x,y,isQueen=false,isDrone=false,heading=null){
    const space=isQueen?11.4:isDrone?9.35:8.15;
    if(!free(x,y,space))return false;
    const b={x,y,space,queen:isQueen,drone:isDrone,angle:heading??r()*TAU,phase:r()*TAU,
      rate:.46+r()*.79,moveX:0,moveY:0};
    reserved.push(b);bees.push(b);return true;
  }
  // Always reserve the queen's location before ordinary traffic. Her
  // attendants tend to point towards her and leave clear space for the host.
  if(queen){
    for(let i=0;i<160&&!bees.length;i++)add(fieldWidth*(.28+.43*r()),height*(.23+.54*r()),true);
  }
  if(drone){
    for(let i=0;i<160;i++)if(add(fieldWidth*(.19+.63*r()),height*(.21+.61*r()),false,true))break;
  }
  if(queen&&attended&&bees[0]?.queen){
    const q=bees[0],phase=r()*TAU;
    for(let j=0;j<6&&bees.length<limit;j++){
      const a=phase+(j+r()*.22)*TAU/6,rad=20.4+r()*4;
      add(q.x+Math.cos(a)*rad,q.y+Math.sin(a)*rad,false,false,a);
    }
  }
  // Populate the patch first. Other bees range out over the stores, with
  // a bounded number of attempts even on a very crowded shallow frame.
  const band=Math.min(height-17,Math.max(26,formed*height-11));
  for(let i=0;i<limit*18&&bees.length<limit;i++){
    const close=!outside&&i<limit*.74;
    const x=close?fieldWidth*(.18+r()*.64):9.5+r()*(fieldWidth-19);
    const y=close?height*(.28+r()*.52):9.5+r()*(i<limit*6?band:height-19);
    add(x,y);
  }
  // Only workers near the rails respond to a brush. Test a short path
  // inward against fixed specimens, the queen, and the other workers.
  for(const b of bees){
    if(b.queen||b.drone)continue;
    const dx=b.x<20?1:b.x>fieldWidth-20?-1:0;
    const dy=b.y<20?1:b.y>height-20?-1:0;
    if(!dx&&!dy)continue;
    for(let step=2;step<=19;step+=2){
      const x=b.x+dx*step,y=b.y+dy*step;
      if(reserved.some(o=>o!==b&&(
        (o.x-x)**2+(o.y-y)**2<clearance(o,b)**2||
        o.moveX!==undefined&&(o.x+o.moveX-x)**2+(o.y+o.moveY-y)**2<clearance(o,b)**2)))break;
      b.moveX=dx*step;b.moveY=dy*step;
    }
  }
  return bees;
}
export function onComb(b,t,state){
  const phase=b.phase+b.rate*t,step=Math.sin(phase)*(.53+.47*Math.sin(phase*.75));
  const pace=b.queen?.66:1;
  const a=b.angle+Math.cos(phase*.73)*.21+Math.sin(phase*2)*.067;
  const forward=step*1.31*pace,side=.31*Math.sin(phase*1.37);
  const u=state.swept?(state.motion?clamp((t-state.clearAt)*2.2-b.phase*.053):1):0;
  const moved=u*u*(3-2*u);
  return {x:b.x+Math.cos(a)*forward+Math.sin(a)*side+b.moveX*moved,
    y:b.y+Math.sin(a)*forward-Math.cos(a)*side+b.moveY*moved,angle:a};
}

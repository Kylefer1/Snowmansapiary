// Camera-facing area of the landing board in illustrative millimeters.
// All movement follows an independent animation clock. No visitor here
// charges a loss, advances a day or writes a real sensor reading.
import {visibleLoad} from './pollen-watch.js?v=1-24-0';
import {clamp,noise} from './core.js?v=1-24-0';
import {protectedRush} from './gate-ecology.js?v=1-24-0';
const pi=Math.PI,loop=pi*2,fract=x=>x-Math.floor(x);
const lot=(i,k)=>noise(361,i,k);
const side=i=>i%2?1:-1;
// A few shallow scuffs follow the grain. The pale lifted edge and dark
// floor share a tapered path in the static illustration and relief mesh.
export const scuffs=[
  [21.1,28.6,3.3,9,.44],[24.7,23.1,4.6,16.3,.86],[28.9,20.8,5.8,18.2,1.04],
  [33.7,22.8,5.8,17.9,.88],[38.8,26.5,4.6,10,.54],[25.2,27.1,2.4,6.2,.2],
  [32.1,25.5,3.9,12,.34],[34.7,29.2,4.8,8.4,.21]
].map(([x,z,dx,dz,width],i)=>Array.from({length:17},(_,j)=>{
  const t=j/16,curve=Math.sin(t*pi);
  return {x:x+dx*t-curve*(1+.23*Math.cos(i))+.16*lot(i,j+611),z:z+dz*t,
    d:width*(.02+curve**.79*(.67+.39*lot(i,j+718)))};
}));
// Draw a loose resting group once. Uneven contours, mixed directions and
// a few overlapping layers read as hanging clusters, not rows of icons.
const beard=[];
for(let i=0;i<940&&beard.length<48;i++){
  const x=(lot(i,68)-.5)*104,deep=1-(x/55)**2;
  const y=15+lot(i,69)*(10+38*deep)+4*Math.sin(x*.092);
  if(y<14||beard.some(o=>(x-o.x)**2*.029+(y-o.y)**2*.0108<1))continue;
  const a=-pi*.5+(lot(i,64)-.5)*1.87+(lot(i,61)<.19?pi:0);
  beard.push({x,y,z:2.53+lot(i,60)**3*2.76,a});
}
export const opening=h=>h.reduced?22:106;
export const lessons=['circuit','rush','struggle','fan','quiet'];
export const evidenceFor=(now,lesson)=>lesson&&lessons.includes(lesson)?
  {mode:lesson,signs:[lesson],traffic:lesson==='quiet'?'Still':lesson==='fan'||lesson==='struggle'?'Busy':'Steady',example:true}:now;
export function activity(r,h,t){
  const mode=r.mode,landing=r.example?106:opening(h),outside=protectedRush(h)&&!r.example;
  const half=landing/2,bees=[],ants=[];
  const visible=mode!=='quiet',battling=mode==='struggle',hot=mode==='fan';
  const add=(at,x,y,z,a,phase,load=false,key=mode)=>bees.push({at,x,y,z,a,phase,load,key});
  const busy=({Light:3,Steady:7,Busy:12,Still:1})[r.traffic]||1;
  if(visible){
    // Incoming and outbound foragers follow different staggered paths.
    const n=r.traffic==='Still'?0:mode==='rush'?15:mode==='circuit'?3:battling?5:hot?6:busy;
    const lanes=n-Math.floor((n+1)/3);
    let incoming=0;
    for(let i=0;i<n;i++){
      const k=i*13+1,sign=side(i),inbound=i%3!==1;
      const phase=t*(.18+lot(k,3)*.13)+lot(k,7),u=fract(phase),p=inbound?1-u:u;
      const load=inbound&&!battling?visibleLoad(r,incoming++ + Math.floor(phase)*lanes):0;
      const x=(lot(k,5)-.5)*(landing-11),offset=sign*(37+lot(k,9)*62);
      const lift=clamp((p-.19)/.81);
      const y=2.45+(outside?Math.max(0,1-p*4)*15:0)+lift*(24+lot(k,15)*56)+Math.sin(lift*9+i*.85)*lift*3;
      const z=(outside?2:-9)+p*(outside?59:70)+lift*17;
      const a=Math.atan2(inbound?-70:70,inbound?offset:-offset);
      const drift=offset*lift*lift+Math.sin(p*10+i*1.3)*p*4;
      if(outside?p>.012:z>-3||inbound)add(lift||outside&&p<.21?'air':'board',x+drift,y,z,lift?a:inbound?-pi/2:pi/2,t*(lift?55:10)+k,load);
    }
    // A few guards walk at the lip, even on an otherwise calm day.
    const guards=Math.min(landing<30?2:6,busy+1);
    for(let i=0;i<guards;i++){
      const x=(i+.5)/guards*landing-half+Math.sin(t*.9+i*17)*2;
      const a=pi/2+Math.sin(t*.61+i*1.86)*.89;
      add('board',x,2.45,(outside?16:11)+Math.cos(t+i*3.16)*4,a,t*3+i);
    }
    if(mode==='circuit'){
      // Short looping flights are distinct from purposeful forage runs.
      for(let i=0;i<7;i++){
        const p=fract(t*(.095+i*.006)+i*.308),q=p*loop*1.6;
        const spread=Math.sin(p*pi),sx=side(i),x0=(lot(i,55)-.5)*(landing-10);
        const x=x0+sx*Math.sin(q)*(19+lot(i,50)*24)*spread;
        const z=(outside?12:5)+(36+Math.cos(q)*18)*spread;
        const y=3+(26+lot(i,53)*31+Math.sin(q*1.6)*6)*spread;
        add('air',x,y,z,Math.atan2(-z,x-x0||.01),t*53+i);
      }
    }else if(battling){
      // Probes stay at the edges. Scuffles stay on the board.
      for(let i=0;i<6;i++){
        const p=t*(1.5+lot(i,8))*.61+i*4.82,sx=side(i);
        add('air',sx*(half+5+Math.cos(p)*10),9+Math.abs(Math.sin(p*.64))*25,4+(Math.sin(p*3)+1)*5,
          Math.atan2(-.76,sx),t*56+i);
      }
      for(let i=0;i<3;i++)for(const d of [-1,1]){
        const a=t*(.45+i*.16)+Math.sin(t*3+i)*.76+(d>0?pi:0);
        add('board',(i-1)*41+Math.cos(a)*5.6,2.6+Math.cos(t*5)*.3,26+Math.sin(a)*5.6,-a,t*13+i);
      }
    }else if(hot){
      beard.forEach(({x,y,z,a},i)=>add('wall',x,y+(outside?6:0),z,a+Math.sin(t*.69+i*17)*.116,t*22+i*6));
    }
  }
  if(r.signs.includes('ant')){
    for(let i=0;i<11;i++){
      const p=fract(t*.065+i*.091);
      ants.push({x:-64+p*44,y:.9,z:36-p*24+Math.sin(i*2.4+p*14)*2,a:-.37+Math.sin(t+i)*.24});
    }
  }
  const wasp=r.signs.includes('wasp')?{
    x:36+Math.sin(t*1.28)*13+Math.sin(t*.52)*9,y:29+Math.sin(t*2)*8,z:18+Math.cos(t*1.28)*11,
    a:.1+Math.cos(t*1.21)*.42,phase:t*42}:null;
  return {bees,wasp,ants,mode,landing,outside,visible};
}

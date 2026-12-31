// The two renderers share one camera. Local units are illustrative mm.
// A label can point to an affordance without increasing the animal's size.
import {clamp} from './core.js?v=1-23-4';
const point=(x,y,z)=>({x,y,z});
export function pointAt(sign,data){
  switch(sign){
    case 'circuit':return data.bees.at(-4);
    case 'rush':return data.bees.find(q=>q.load&&q.y<33&&Math.abs(q.x)<44)||data.bees.at(-1);
    case 'struggle':return point(0,2,26);
    case 'fan':return point(2,33,3);
    case 'wasp':return data.wasp;
    case 'mouse':return point(-28,2,14);
    case 'skunk':return point(32,1,32);
    case 'ant':return data.ants[4];
    case 'feed':return point(-38,1,25);
    case 'crack':return point(60,28,1);
    case 'frost':return point(0,9,12);
    case 'quiet':return point(0,6,1);
    case 'worker':return data.bees.find(q=>q.load&&q.y<25&&Math.abs(q.x)<45)||data.bees.at(-1);
  }
}
export function focusGate(s,key,frame){
  const p=pointAt(key,frame);
  if(!p)return;
  Object.assign(s,{x:p.x,y:p.y,z:p.z,zoom:['ant','wasp','worker','mouse','skunk'].includes(key)?3.2:1.65,
    pitch:['ant','skunk','feed','mouse'].includes(key)?.89:.38});
}
export function framing(w,h,s){
  const span=(s.study?Math.max(s.span*.64,s.span*h/w):Math.max(94,170*h/w))/s.zoom,rad=s.rad||226;
  const sy=Math.sin(s.yaw),cy=Math.cos(s.yaw),sp=Math.sin(s.pitch),cp=Math.cos(s.pitch);
  const eye=point(s.x+rad*sy*cp,s.y+rad*sp,s.z+rad*cy*cp);
  function project({x,y,z}){
    x-=s.x;y-=s.y;z-=s.z;
    const front=sy*x+cy*z;
    const scale=h/span*rad/Math.max(1,rad-front*cp-y*sp);
    return {x:w/2+(cy*x-sy*z)*scale,y:h/2+(sp*front-cp*y)*scale,scale};
  }
  return {eye,span,rad,project};
}
export function marksFor(view,r,data){
  const marks=[];
  for(const sign of r.signs){
    const at=pointAt(sign,data);
    if(at)marks.push({key:sign,...view.project(at)});
  }
  const handles=[...data.bees,...data.ants.map(q=>({...q,key:'ant'}))];
  if(data.wasp)handles.push({...data.wasp,key:'wasp'});
  const taps=handles.filter(q=>q.z>=0).map(q=>({key:q.key,...view.project(q)}));
  return {marks,taps};
}
export const defaultCamera={yaw:-.118,pitch:.39,x:0,y:17,z:13,zoom:1};
export function adjust(s,dx=0,dy=0,scale=1){
  s.yaw=s.study?s.yaw+dx:clamp(s.yaw+dx,-.82,.82);
  s.pitch=s.study?clamp(s.pitch+dy,-1.49,1.49):clamp(s.pitch+dy,.12,1.16);
  s.zoom=clamp(s.zoom*scale,.8,5.8);
}

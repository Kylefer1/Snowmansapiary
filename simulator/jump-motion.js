// An illustrative jump in millimeters, replayed in deliberate slow motion.
// X runs along the rim, Y points up, and the local animal faces +Z.
// No calendar, saved colony, random generator or renderer is accessed.
export const floor=-2.28;
export const flight={distance:40,height:10.2,start:5.12,end:5.74};
export const rimEnd=11.36;
export const moments=[
  ['Look',.56,'The large front eyes face the observer. Other eyes can detect movement to the side.'],
  ['Stalk',3.84,'Watch the feet in contact with the wood while the body moves ahead.'],
  ['Push off',5.08,'The front legs rise. The two rear pairs contribute differently across species.'],
  ['In flight',5.43,'A fine safety line trails from the spinnerets. This is a slowed example of a short jump.'],
  ['Landing',5.84,'The legs flex as the spider contacts the rim. A jump need not end in a catch.'],
  ['Retreat',9.03,'After the turn, the jumper heads back along the wood.']
];
const limit=t=>Math.max(0,Math.min(t,1));
const ease=t=>t*t*(3-2*t);
const part=(v,a,b)=>limit((v-a)/(b-a));
const glide=(v,a,b)=>ease(part(v,a,b));
const pi=Math.PI,half=pi/2;
const mix=(a,b,t)=>a+(b-a)*t;
const plus=([x,y,z],[u,v,w],s=1)=>[x+u*s,y+v*s,z+w*s];
const dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c;
const unit=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
export const pitchPoint=([x,y,z],a,lift=0)=>[
  x,lift+y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)
];
function legTrip(t){
  // Start/end with both groups planted. Travel is partitioned in half-steps.
  if(t<1.82)return [0,0,.21,half,12,glide(t,.82,1.82)];
  if(t<6.48)return [0,52,half,half,28,glide(t,1.82,4.57)];
  if(t<7.85)return [52,52,half,-half,22,glide(t,6.48,7.85)];
  return [52,-40,-half,-half,48,glide(t,7.85,rimEnd)];
}
export function motion(t=0,portrait=false){
  t=Math.max(0,Math.min(rimEnd,t));
  const [from,to,left,right,steps,progress]=portrait?[0,0,0,0,1,0]:legTrip(t);
  const arc=portrait?0:part(t,flight.start,flight.end);
  const turn=mix(left,right,progress),step=steps*progress;
  const shifting=progress>0&&progress<1;
  const rise=4*arc*(1-arc);
  const loaded=portrait?0:glide(t,4.56,4.99)*(1-glide(t,5,5.18));
  const absorb=portrait?0:glide(t,5.71,5.84)*(1-glide(t,5.84,6.25));
  const stretch=portrait?0:glide(t,flight.start,5.24)*(1-glide(t,5.35,5.74));
  const lift=(shifting?.092*Math.sin(pi*step)**2:0)-.37*loaded-.46*absorb;
  const pitch=(portrait?0:.26*(2*arc-1)*rise-.125*loaded+.07*absorb);
  const feet=[0,1].map(k=>portrait?0:glide(t,4.81+k*.15,5.11+k*.05)*(1-glide(t,5.41,5.74)));
  return {t,x:mix(from,to,progress)+arc*flight.distance,y:flight.height*rise,turn,step,
    pitch,lift,feet,arc,rise,stretch,absorb,from,to,left,right,steps,progress};
}
// A foot in stance has a fixed location in yard coordinates, even in a turn.
// Every other segment of the stride moves the complementary four legs.
export function footAt(m,i,s){
  const x=s*[4.55,6.18,6.32,5.52][i],z=[5.83,2.71,-.9,-5.11][i];
  const offset=(i+(s<0?1:0))%2;
  const last=2*Math.floor((m.step-offset)/2)+offset;
  const stage=part(m.step,last+.05,last+.95);
  function local(position){
    const q=position<=.5?0:position>=m.steps-.5?1:position/m.steps;
    const a=mix(m.left,m.right,q)-m.turn;
    const dx=(m.to-m.from)*(q-m.progress);
    return [dx*Math.cos(m.turn)+x*Math.cos(a)+z*Math.sin(a),floor+.065,
      dx*Math.sin(m.turn)+z*Math.cos(a)-x*Math.sin(a)];
  }
  const foot=lerp(local(last-.5),local(last+1.5),ease(stage));
  const swing=Math.sin(pi*stage);
  foot[0]+=.13*s*swing;foot[1]+=.76*swing;
  if(i<2){
    const raise=m.feet[i];
    foot[1]+=(i===0?3.8:2.2)*raise;
    foot[0]-=s*(i===0?1.18:.44)*raise;
    foot[2]+=(i===0?2.33:1.94)*raise;
  }else{
    foot[1]+=m.stretch*(i===2?.78:.58);
    foot[0]-=s*(i===2?.28:1.37)*m.stretch;
    foot[2]-=m.stretch*(i===2?2.66:1.95);
  }
  return {point:foot,inContact:!m.rise&&foot[1]<=floor+.066};
}
export function legPose(m,i,s){
  const p=[2.28,1.54,.82,.24][i],out=[.48,.19,-.24,-.65][i];
  const hip=(x,y,z)=>pitchPoint([x*s,y,z],m.pitch,m.lift);
  const root=hip(1,-.71,p),coxa=hip(1.76,-.83,p+out*.43),joint=hip(2.09,-.69,p+out);
  const {point:end,inContact}=footAt(m,i,s);
  // Flex the distal chain toward the contact point. Femur and distal
  // reach constrain the arch. Joint blends keep the cuticle connected.
  const along=unit([end[0]-joint[0],0,end[2]-joint[2]]);
  const heel=plus(end,along,-.68);heel[1]+=.21;
  const axis=plus(heel,joint,-1),q=unit(axis),d=Math.hypot(...axis);
  const length=[3.18,2.95,2.98,3.64][i],lower=[4.22,3.97,4.12,4.52][i];
  const offset=[s*.17,1,out*.37],bend=unit(plus(offset,q,-dot(offset,q)));
  const reach=(length*length-lower*lower+d*d)/(2*d);
  const high=Math.sqrt(Math.max(.018,length*length-reach*reach));
  const apex=plus(plus(joint,q,reach),bend,high);
  const cuff=plus(lerp(apex,heel,.19),bend,.18);
  const shin=plus(lerp(apex,heel,.64),bend,.28);
  return {points:[root,coxa,joint,apex,cuff,shin,heel,end],inContact};
}
// Replay only reflects an existing save record. Without a catch the fly escapes.
export function preyPose(m,kind){
  const caught=!!kind&&m.arc>=1;
  const escape=kind?0:glide(m.t,5.03,5.88),bee=kind==='bee';
  const nose=bee?9.86:6.5;
  const restAt=52+flight.distance+nose+12*(1-glide(m.t,2.1,3.63));
  return {caught,visible:escape<1,
    x:caught?m.x+Math.sin(m.turn)*nose:restAt+70*escape,
    y:floor+(bee?2.39:caught?1.49:1.3)+26*escape,
    z:caught?Math.cos(m.turn)*nose:.34};
}

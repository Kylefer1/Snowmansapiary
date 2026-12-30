// Local model axes. Head to left, +y above the thorax and +z toward
// the observer. Mirror the entire right leg to draw the far side.
// Timing is slowed for study. The observed action is a middle-leg peel.
// These knots are a teaching animation rather than tracked coordinates.
export const bodyUnit=13/3.96;
export const pollenEnd=5.8;
export const pollenSteps=[
  ['Empty basket',-2,'The outer face of the hind tibia forms a shallow bowl. Long hairs bend over the edges. Look for one separate hair near its lower end.'],
  ['Inside brush',-1,'Below the joint, rows of bristles form a brush on the inside of the first foot segment. Look for the short rake just above it.'],
  ['Packed load',0,'A worker moistens and compacts many grains. The curved hairs become partly embedded in the pellet. The grains here are enlarged to show the surface.'],
  ['Middle leg',1.65,'Follow the leg in front of the basket. Its foot reaches back toward the top of the load. The cutaway shows the far wall of a wax cell.'],
  ['Peeling',3.22,'The middle leg peels the load away. Researchers filmed workers moving more slowly during unloading than during typical grooming.'],
  ['Release',5.35,'The pellet separates and drops into the cell. Workers can press stored pollen down. Look for the bare basket above the pellet.']
];
export const near=[1.208,-.935,1.092];
export const top=[.801,-.305,.874];
const length=x=>Math.hypot(...x);
const add=(a,b,u=1)=>a.map((v,i)=>v+b[i]*u);
const times=(v,k)=>v.map(x=>x*k);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const sub=(a,b)=>add(a,b,-1);
const unit=v=>times(v,1/length(v));
const edge=sub(top,near);
export const ax=unit([edge[1],-edge[0],0]),ay=unit(edge),az=unit(add([0,0,1],ay,-ay[2]));
export const legLength=length(edge);
export const relative=(x,y,z)=>add(add(add(near,ax,x),ay,y),az,z);
const max1=u=>Math.max(0,Math.min(1,u));
const smooth=t=>t*t*(3-2*t);
const ramp=(v,a,b)=>smooth(max1((v-a)/(b-a)));
const blend=(a,b,t)=>add(a,sub(b,a),t);
export const hinge=relative(0,-.012,-.015),heel=relative(.05,-.404,-.133);
export const smoothFace=(s,k)=>{
  // The broad end lies next to the joint, below the narrow knee.
  const end=Math.max(.001,Math.sin(Math.PI*s));
  const span=(.194-.135*s)*end**.22;
  const width=span*Math.sin(k),rim=Math.cos(k);
  const z=rim<0?.083*rim*end**.29:
    rim*(.061-.038*rim*rim+.032*Math.abs(2*s-1))*end**.3;
  return [width,s*legLength,z];
};
export const middleRoot=[-.207,-.415,.471];
export const segments=[.65,.69,.321,.235];
// Rigid link lengths all the way from the forager's hip to the toes.
function fold(a,b,u,v){
  const ab=sub(b,a),d=length(ab);
  if(d>u+v+.00001||d<Math.abs(u-v)-.00001)throw new Error('Middle leg is out of reach.');
  const dir=unit(ab),side=[-.39,.78,.49];
  const bend=unit(add(side,dir,-dot(dir,side)));
  const t=(u*u-v*v+d*d)/(2*d);
  return add(add(a,dir,t),bend,Math.sqrt(Math.max(0,u*u-t*t)));
}
export function positions(t){
  const reach=ramp(t,.26,1.58)*(1-ramp(t,3.96,5.4));
  const push=ramp(t,1.56,4.03);
  const oscillation=Math.sin(Math.PI*push*7)*.069*Math.sin(Math.PI*push);
  const off=ramp(t,3.94,5.3);
  const loss=push*.29+.61*off**1.48;
  const offset=.028*push+.136*off;
  const qx=-.015+push*.055,qy=.358-loss,qz=.202+offset;
  const center=relative(qx,qy,qz);
  // After the last contact the pellet clears the foot and settles inward
  // toward the back of the single cutaway cell.
  const settle=off*off;
  center[0]-=.291*settle;center[1]-=.083*settle;center[2]-=.12*settle;
  const angle=push*.46+off*.11;
  const move=.47+.86*push+oscillation*2.3;
  // Run along the surface of a rotated pellet, with space for the
  // thickness of the tarsal pads. The release path separates afterward.
  const sy=.303*Math.cos(move),sz=.163*Math.sin(move);
  const contact=relative(qx-.136,qy+sy*Math.cos(angle)-sz*Math.sin(angle),qz+sy*Math.sin(angle)+sz*Math.cos(angle));
  const tilt=unit(blend([.74,-.3,-.12],
    add(add(ax,ay,-.24-.45*push+oscillation*.46),az,.045),reach));
  const bend=unit(blend([.82,-.04,-.46],
    add(add(ax,ay,-.21-.54*push+oscillation*.74),az,.284),reach));
  const neutral=add(add([-.084,-1.022,1.04],unit([.74,-.3,-.12]),segments[2]),unit([.82,-.04,-.46]),segments[3]);
  const toe=blend(neutral,contact,reach);
  const ankle=add(toe,bend,-segments[3]),wrist=add(ankle,tilt,-segments[2]);
  const joint=fold(middleRoot,wrist,segments[0],segments[1]);
  return {middle:[middleRoot,joint,wrist,ankle,toe],pellet:center,
    angle,shown:t>=0,reach,push,off,drop:loss};
}
// The two hind feet brace on one lip in the unloading example. The
// legs swing inward as rigid groups. Empty anatomy views stay extended.
export const brace=.586,cellCenter=1.132,lip=-1.668;
export const footTip=[1.894,-1.339,1.019];
export const cellRadius=5.3/bodyUnit/Math.sqrt(3);
export const bringIn=([x,y,z])=>[x,y*Math.cos(brace)-z*Math.sin(brace),y*Math.sin(brace)+z*Math.cos(brace)];
export const anchor=t=>t===-1?blend(hinge,heel,.51):t===-2?relative(0,.365,.03):
  bringIn(blend(relative(.005,.25,.19),positions(t).pellet,.67));
export const loadIndex=t=>t<0?t===-2?0:1:t<1.36?2:t<2.49?3:t<4.54?4:5;
export function loadAngle(t){
  // A view from underneath keeps the other hind leg from covering the brush.
  return t===-2?[.11,.07,4.66]:t===-1?[.38,2.81,5.86]:[.09,-.086,3.04];
}

// Canvas study for reduced graphics. The illustrated legs and all six
// freeze-frames use the same stride and catch as the WebGL version.
import {legPose,motion,preyPose,floor} from './jump-motion.js?v=1-23-3';
import {flatBee} from '../hive-art.js';
const tau=2*Math.PI,still=motion(0,true);
function spot(c,color,x,y,w,h,turn=0){
  c.beginPath();c.ellipse(x,y,w,h,turn,0,tau);c.fillStyle=color;c.fill();
}
function stroke(c,a,b,weight,color){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=weight;c.strokeStyle=color;c.stroke();
}
function creature(c,m,atlas=false){
  const rotate=atlas?0:m.turn,cos=Math.cos(rotate),sin=Math.sin(rotate);
  const at=([x,y,z])=>[x*cos+z*sin,atlas?-z:.5*(z*cos-x*sin)-y*.87];
  const draw=(paint,x,y,z,a,b,t=0)=>spot(c,paint,...at([x,y+m.lift,z]),a,b,t);
  const marks=[];
  c.lineCap='round';
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const nodes=legPose(m,i,side).points.map(at);
    if(i===1&&side===1)marks[2]=nodes[3];
    for(let j=1;j<nodes.length;j++){
      const a=nodes[j-1],b=nodes[j],weight=(i===0?.76:.62)*(1-j*.081);
      stroke(c,a,b,weight+.066,'#2c1a19');stroke(c,a,b,weight,'#664636');
      stroke(c,a.map((x,k)=>x*.23+b[k]*.77),b,weight*.74,'#d7b57e');
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)draw('#4b302a',side*(.14+j*.23),-.51,-4.62,.19,.43);
  }
  marks[5]=at([.24,-.46,-4.87]);
  const turn=atlas?0:Math.atan2(-sin,cos*.5);
  draw('#2f2321',0,0,-2.51,2.04,atlas?2.38:1.86,turn);
  draw('#614438',0,.5,-2.48,1.75,1.48,turn);
  draw('#f7d9a3',0,1.37,-2.09,.49,.41);
  for(const side of [-1,1])draw('#f1d6ac',side*.98,1,-3.38,.29,.34);
  marks[6]=at([0,1.37,-2.09]);
  draw('#42312c',0,.35,1.41,2.47,atlas?2.24:1.96,turn);
  draw('#79523b',0,.72,1.76,2.28,atlas?1.62:1.41,turn);
  for(const side of [-1,1]){
    draw('#216566',side*.44,-.6,3.79,.39,.65);draw('#7fd4bd',side*.43,-.44,3.85,.09,.35);
    draw('#e8ca99',side*1.23,-.92,4.24,.37,.48);
    for(const [i,[x,y,z,r]] of [[.79,.74,3.04,.661],[1.86,.65,2.46,.36],[2.09,1.2,1.68,.142],[1.74,1.44,.64,.283]].entries()){
      draw('#f1c585',side*x,y,z,r+.089,r+.089);
      draw('#16161a',side*x,y,z,r,r);
      draw('#fff3d5',side*x-r*.23,y+r*.18,z+r*.24,r*.22,r*.22);
      if(side===1&&i===3)marks[3]=at([x,y,z]);
    }
  }
  marks[0]=at([.79,.74,3.04]);marks[1]=at([1.23,-.92,4.24]);marks[4]=at([.44,-.6,4.078]);
  return marks;
}
export function spiderPlate(c,scale){
  c.save();c.scale(scale,scale);
  const pins=creature(c,still,true).map(p=>p.map(x=>x*scale));
  c.restore();return pins;
}
function fly(c,x,y){
  c.save();c.translate(x,y);
  for(const side of [-1,1]){
    for(let k=-1;k<2;k++)stroke(c,[k*.96,0],[k*1.75+side*.4,1.25],.14,'#312622');
  }
  spot(c,'#31474b',-.26,-.17,2.35,1.04);
  spot(c,'#242426',2,-.23,.86,1.02);
  spot(c,'#9e432b',2.12,-.26,.64,.74);
  spot(c,'#defffdcc',-1.55,-.84,2.16,.611,.31);
  c.restore();
}
function traces(c,trace){
  if(trace==='silk'){
    const g=c.createRadialGradient(-1,-.8,.81,0,0,8.22);
    g.addColorStop(0,'#eee6d990');g.addColorStop(1,'#fff7db44');
    spot(c,g,0,0,9.08,4.72);
    for(let i=0;i<74;i++){
      c.beginPath();const x=i*.24-8.9;
      c.moveTo(x-1,2.12);c.quadraticCurveTo(x+Math.sin(i)*2,-6.34*(1-x*x/81),x+1,1.29);
      c.strokeStyle='#fff6e37d';c.lineWidth=.105;c.stroke();
    }
  }
  if(trace==='traces'||trace==='cast'){
    c.save();c.translate(trace==='cast'?20:0,.78);c.rotate(1.34);
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const p=legPose(still,i,side).points.map(([x,,z])=>[x*.7,z*.62]);
      for(let j=1;j<p.length;j++)stroke(c,p[j-1],p[j],.22,'#825327');
    }
    spot(c,'#895333',0,0,1.82,2.69);spot(c,'#e8c397',0,-.1,1.65,2.58);
    stroke(c,[-.82,-.67],[.44,1.38],.15,'#724323');c.restore();
  }
}
export function lidPlate(c,scale,k){
  c.save();c.scale(scale,scale);
  if(k!=='traces')creature(c,still,true);
  traces(c,k);c.restore();
}
export function rimPlate(c,t,kind,scale,mark,trace){
  const m=motion(t),p=preyPose(m,kind);
  // Camera follows the wood and part of the vertical excursion.
  const x0=-Math.sin(m.turn)*(7+9*(1-m.arc)),y0=3+m.y*.25;
  const animalY=y0-.87*m.y,woodY=y0-floor*.87;
  c.save();c.scale(scale,scale);
  c.fillStyle='#a16537';c.fillRect(-320,woodY-7,640,120);
  c.fillStyle='#dfb472';c.fillRect(-320,woodY-7,640,14);
  for(let j=0;j<12;j++){
    const x=((j*37-m.x)%89)-50;
    for(let k=-3;k<=3;k++)stroke(c,[x+89*k,woodY-6+j],[x+89*k+21+j*.72,woodY-6+j+.25],.09,'#b17b42');
  }
  spot(c,'#512b1a55',x0,woodY,5.5,1.32);
  if(m.arc>0&&m.t<6.15)stroke(c,[x0+47.5-m.x,woodY],[x0-4.92,animalY+.51],.158,'#fff8e3');
  if(p.visible&&trace!=='silk'&&trace!=='traces'){
    const x=x0+p.x-m.x,y=y0-p.y*.87+p.z*.5;
    if(kind==='bee')flatBee(c,x,y,13,p.caught?m.turn-Math.PI/2:0,false);else fly(c,x,y);
    mark(x*scale,y*scale,kind==='bee'?3:7);
  }
  c.translate(x0,animalY);
  if(trace!=='traces')creature(c,m);
  c.translate(-m.x,m.y*.87);traces(c,trace);c.restore();
  mark(x0*scale,animalY*scale,5);
}

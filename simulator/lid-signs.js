// Evidence of a visitor, with no new hunts or inventory.
import * as T from '../vendor/three-0.170.0.min.js';
import {random} from '../hive-art.js';
import {floor,legPose,motion} from './jump-motion.js?v=1-23-4';

const tau=2*Math.PI;
function strokes(parent,points,color,opacity){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  parent.add(new T.LineSegments(geometry,new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false})));
}
export function lidSigns(stack,mm,high){
  const nest=new T.Group(),skin=new T.Group(),rng=random(1457);
  stack.add(nest,skin);
  for(const o of [nest,skin]){o.visible=false;o.scale.setScalar(mm)}
  const oval=new T.SphereGeometry(1,24,14);
  function patch(parent,material,p,size){
    const m=new T.Mesh(oval,material);m.position.set(...p);m.scale.set(...size);
    parent.add(m);return m;
  }
  const cloth=new T.MeshStandardMaterial({color:0xfffaeb,transparent:true,opacity:.31,roughness:1,depthWrite:false});
  patch(nest,cloth,[0,floor+.22,0],[8.6,4.81,6.67]);
  const threads=[];
  for(let i=0;i<(high?330:144);i++){
    const z=2*rng()-1,shift=rng()-.5,wide=1.02-Math.pow(z,4)*.16;
    let prior;
    for(let j=0;j<=18;j++){
      const a=Math.PI*j/18;
      const t=[(8.58+.8*rng())*Math.cos(a)*wide,
        floor+.13+(4.95+.48*rng())*Math.sin(a)*Math.sqrt(1-z*z),
        z*6.48+Math.cos(a)*shift];
      if(prior)threads.push(...prior,...t);prior=t;
    }
  }
  for(let i=0;i<130;i++){
    const a=rng()*tau,x=8.92*Math.cos(a),z=6.31*Math.sin(a);
    threads.push(x,floor+.46*rng(),z,x*(1+rng()*.61),floor+.07,z+.7*rng()-.35);
  }
  strokes(nest,threads,0xfff4d9,high?.29:.41);
  // A loose, empty outline on the wood, distinct from the active adult.
  const ghost=new T.MeshStandardMaterial({color:0xd7ac79,transparent:true,opacity:.74,roughness:1});
  patch(skin,ghost,[0,floor+.63,1.18],[2.19,.634,2.14]);
  patch(skin,ghost,[0,floor+.4,-2.1],[1.29,.36,1.72]);
  const husk=[],still=motion();
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const p=legPose(still,i,s).points;
      for(let k=1;k<p.length;k++)for(let n=0;n<4;n++){
        for(const [x,y,z] of [p[k-1],p[k]]){
          husk.push(x*(.83+.13*Math.sin(i*2+s))+n*.054,floor+.07+(y-floor)*.36,z*.76+.08*n);
        }
      }
    }
  }
  strokes(skin,husk,0x794731,.63);
  const split=[-.38,floor+1.234,2.9,-.59,floor+1.3,1.68,-.59,floor+1.3,1.68,.26,floor+1.32,.76];
  strokes(skin,split,0x673819,.95);
  return {draw(k,x,y,z){
    nest.visible=k==='silk';skin.visible=k==='cast'||k==='traces';
    nest.position.set(x,y,z);skin.position.set(k==='cast'?x+mm*20:x,y,z);skin.rotation.y=1.25;
  }};
}
// Grain runs down the length of each board. Tile the higher-frequency
// details in the same scene units across the thin rim and broad faces.
export function boardGrain(high){
  const canvas=document.createElement('canvas'),rng=random(4803);
  const w=canvas.width=high?1536:768,h=canvas.height=w/4;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
  const row=new Float32Array(h+200);
  for(let i=0;i<row.length;i++)row[i]=(rng()-.5)*22;
  for(let i=0;i<w;i++){
    const x=i/w,drift=6*Math.sin(x*8.44)+3.5*Math.sin(x*13.3)-16*x;
    const dx=(x-.77)*4.6,dp=(x-.21)*5.2;
    const a=1/(1+dx*dx*11),b=1/(1+dp*dp*23);
    let last=rng();
    for(let j=0;j<h;j++){
      const y=j/h,dy=y-.54,ny=y-.18;
      // Annual rings bend around the darker knots and fine longitudinal fibers.
      const q=dx*dx+dy*dy,p=dp*dp+ny*ny;
      const t=y*300+drift+dy*a*128/(1+37*dy*dy)+ny*b*90/(1+47*ny*ny);
      const zone=Math.sin(t*.178+1.9*Math.sin(t*.067)+.38*Math.sin(t*.071+x*18));
      const ray=Math.max(0,zone),f=(t+42)*(h/300);
      const d=Math.floor(f),mix=f-d;
      const fiber=(row[d]||0)*(1-mix)+(row[d+1]||0)*mix;
      const knot=q<.03?Math.max(0,1-36*q)*(26+16*Math.sin(880*q))+Math.max(0,1-259*q)*59:
                 p<.012?Math.max(0,1-86*p)*(31+17*Math.sin(1430*p)):0;
      const peak=ray*ray*ray,grain=zone*4-peak*peak*18-knot+fiber+.8*(last-.5)*9+12*(rng()-.5);
      last=last*.87+rng()*.13;
      const at=(j*w+i)*4;
      pixels.data[at]=231+grain*.84;pixels.data[at+1]=201+grain;
      pixels.data[at+2]=162+grain;pixels.data[at+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  ctx.scale(w/1536,h/384);
  for(let i=0;i<1630;i++){
    const x=rng()*1536,y=rng()*384,l=1+Math.pow(rng(),4)*80;
    ctx.beginPath();
    ctx.strokeStyle=rng()<.48?'#fff5c759':'#64311741';
    ctx.lineWidth=.2+rng()*1.23;
    ctx.moveTo(x,y);ctx.lineTo(x+l,y+l*(.012+(rng()-.5)*.05));ctx.stroke();
  }
  // Small checks and flecks interrupt the repeated pattern on this used box.
  for(let n=0;n<54;n++){
    const x=rng()*1536,y=rng()*384;
    for(let k=0;k<15;k++){
      const l=1+rng()**2*7;
      ctx.fillStyle=rng()<.5?'#70401a4d':'#fbedd14a';
      ctx.fillRect(x+k*.9+rng()*6,y+rng()**2*6,l,.46+rng()*1.77);
    }
  }
  return canvas;
}
export function woodUV(board,u=.09,v=.27){
  const geo=board.geometry,{width:w,height:h,depth:d}=geo.parameters;
  const {uv,normal}=geo.attributes;
  for(let i=0;i<uv.count;i++){
    const across=Math.abs(normal.getX(i))?d:w;
    const up=Math.abs(normal.getY(i))?d:h;
    const offset=normal.getZ(i)*.347;
    uv.setXY(i,u+offset+uv.getX(i)*across/1.43,v+uv.getY(i)*up*4/1.43);
  }
  return board;
}

// Cutaways are teaching examples. No command here can open cells, remove
// real brood from a save or advance a day in the colony.
import * as T from '../vendor/three-0.170.0.min.js';
import {lifeModel} from '../hive-cell.js?v=hd2';
import {random} from '../hive-art.js';
import {studyDays} from './field-lens.js?v=1-23-4';

const TAU=2*Math.PI;
function attach(root,geometry,material){
  const m=new T.Mesh(geometry,material);root.add(m);return m;
}
function waxSurface(color,grain,roughness=.78){
  return new T.MeshStandardMaterial({color,bumpMap:grain,bumpScale:.024,roughness,side:T.DoubleSide});
}
function waxGrain(){
  const rnd=random(8473),size=256,tile=new Uint8Array(size*size);
  for(let j=0;j<tile.length;j++)tile[j]=48+rnd()*149+18*Math.sin(j*.018);
  const img=new T.DataTexture(tile,size,size,T.RedFormat);
  img.wrapS=img.wrapT=T.RepeatWrapping;img.needsUpdate=true;
  img.magFilter=T.LinearFilter;img.minFilter=T.LinearFilter;return img;
}

// A folded wax shell with a rounded lip, exposed cut edges and local
// ambient shading. Both worker development and food cutaways use it.
const hexRadius=a=>{
  const da=(a+TAU)%(Math.PI/3)-Math.PI/6;
  return 1.055/(Math.cos(da)+.009*Math.pow(Math.abs(da)*1.91,8));
};
function patch(parent,m,rows,cols,sample){
  const geo=new T.BufferGeometry(),v=[],indices=[],uv=[],colors=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,t=j/rows,pt=sample(u,t);
    v.push(...pt.slice(0,3));colors.push(...pt.slice(3,6));uv.push(u,t);
    if(i<cols&&j<rows){
      const a=i+j*(cols+1),b=a+cols+1;
      indices.push(a,b,a+1,a+1,b,b+1);
    }
  }
  for(const [k,data,n] of [['position',v,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(data,n));
  geo.setIndex(indices);geo.computeVertexNormals();return attach(parent,geo,m);
}
function waxShell(parent,grain){
  const wall=waxSurface(0xffd184,grain,.61);
  wall.vertexColors=true;wall.bumpScale=.102;
  const edge=waxSurface(0xffdf9b,grain,.56);edge.vertexColors=true;edge.bumpScale=.089;
  const coordinates=(u,t,v,cut=false)=>{
    const angle=Math.PI*(1+4*t)/3+.016*Math.sin(17*u+.81);
    const a=angle+(v-.5)*.003;
    const lip=Math.exp(-((u-.985)**2)*570);
    const ripple=.008*Math.sin(a*18+u*27)+.006*Math.sin(a*9-u*37)+.011*Math.sin(u*9+2*a);
    const r=hexRadius(a)-.022+v*.091+ripple+(.049*v-.026)*lip-.071*(1-u)**12;
    const x=-2.151+3.821*u+Math.sin(5*a)*.018+.008*Math.sin(a*15)+.034*Math.sin(v*Math.PI)*(2*u-1);
    const weld=.92+.062*Math.cos(u*8+Math.sin(a*7))+.02*Math.sin(43*u+a*23);
    const light=(cut?.98:v===0?.59+.31*u+.11*Math.cos(a*3.3)+.16*lip:.87+.09*Math.cos(a+u))*weld;
    const age=(1-u)*.41;
    return [x,r*Math.sin(a),r*Math.cos(a),light,light*(1-age),light*(1-age*1.47)];
  };
  for(const v of [0,1])patch(parent,wall,48,56,(u,t)=>coordinates(u,t,v));
  for(const t of [0,1])patch(parent,edge,5,56,(u,v)=>coordinates(u,t,v,true));
  patch(parent,edge,48,7,(v,t)=>coordinates(1,t,v,true));
  const base=waxSurface(0xcf883f,grain,.74);base.vertexColors=true;
  patch(parent,base,12,72,(u,t)=>{
    const a=TAU*u,d=hexRadius(a)*t*1.018;
    const blend=.59+.27*Math.sin(a*3)*t+.1*Math.cos(a*6)-.25*t;
    return [-2.3+.19*t+.026*Math.cos(a*3)*t,Math.sin(a)*d,Math.cos(a)*d,blend,blend,blend];
  });
}
function pollenCake(group,grain,rnd){
  const clay=waxSurface(0xffffff,grain,.87);clay.vertexColors=true;clay.bumpScale=.17;
  const strata=[0xb06823,0x9d4722,0xe89721,0xbd5c18,0xe0ac39,0x973e15,0xe38e12];
  const location=(u,t)=>{
    const a=t*TAU,theta=.035*Math.sin(a*9+u*41)+.018*Math.cos(a*17+u*37);
    const layer=Math.min(strata.length-1,Math.floor(u*strata.length));
    const c=new T.Color(strata[layer]).multiplyScalar(.66+.36*rnd());
    const d=hexRadius(a)*.943+theta;
    return [-2.096+2.578*u+.044*Math.sin(9*u+a)+.016*rnd(),Math.sin(a)*d,Math.cos(a)*d*.55-.18,...c.toArray()];
  };
  patch(group,clay,63,98,location);
  patch(group,clay,31,63,(t,d)=>{
    const p=location(1,t);
    return [p[0]+.114*(1-d),p[1]*d,(p[2]+.18)*d-.18,...p.slice(3)];
  });
  const clumps=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),2400);
  const dot=new T.Object3D();
  for(let i=0;i<clumps.count;i++){
    const p=location(i%9?rnd():1,(rnd()-.5)*.58),d=i%9?1:Math.sqrt(rnd());
    dot.position.set(p[0]+.103*(1-d),p[1]*d,(p[2]+.18)*d-.18);
    dot.rotation.set(rnd(),rnd(),rnd()*TAU);
    dot.scale.set(.011+rnd()*.041,.022+rnd()*.032,.013+rnd()*.037);dot.updateMatrix();
    clumps.setMatrixAt(i,dot.matrix);
    clumps.setColorAt(i,new T.Color(...p.slice(3)).multiplyScalar(.49+rnd()*1.13));
  }
  group.add(clumps);
}
function honeySection(group,grain,rnd){
  const honey=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.24,clearcoat:.68,clearcoatRoughness:.09,
    vertexColors:true,side:T.DoubleSide,emissive:0x451500,emissiveIntensity:.23});
  patch(group,honey,58,60,(u,t)=>{
    const a=t*TAU;
    const d=hexRadius(a)*(.944+.014*Math.sin(9*a+12*u)),edge=Math.sin(u*Math.PI);
    const z=Math.cos(a),y=Math.sin(a);
    const shading=.35+.36*(.5+.5*z)+.28*edge;
    const color=new T.Color(0xb3500a).lerp(new T.Color(0xffaf1e),shading**2);
    color.multiplyScalar(.51+.47*shading);
    const caustic=Math.exp(-(((.53+y-.063*Math.cos(u*TAU))/.07)**2));
    color.lerp(new T.Color(0xffda64),Math.max(z,0)*caustic*.42);
    return [-2.11+3.63*u,y*d,z*d*(.57+.032*Math.sin(4*u))-.1,...color.toArray()];
  });
  const cap=attach(group,new T.CylinderGeometry(1.21,1.236,.157,6),waxSurface(0xffdfa0,grain));
  cap.position.x=1.616;cap.rotation.z=-Math.PI/2;
  const crown=waxSurface(0xffe5aa,grain);crown.vertexColors=true;crown.bumpScale=.16;
  patch(group,crown,40,64,(u,t)=>{
    const a=TAU*u,d=hexRadius(a)*t;
    const x=1.667+.124*(1-t*t)+.018*Math.sin(5*a)*t+.008*Math.cos(t*18+Math.sin(a*8)*1.42)+rnd()*.016;
    const light=.83+.14*rnd()+.045*Math.sin(t*24+a*3);
    return [x,d*Math.sin(a),d*Math.cos(a),light,light,light];
  });
  const glints=new T.InstancedMesh(new T.SphereGeometry(1,9,5),new T.MeshStandardMaterial({color:0xffdf92,roughness:.2}),52);
  const dot=new T.Object3D();
  for(let i=0;i<glints.count;i++){
    const u=rnd(),a=(rnd()-.5)*Math.PI*.9,d=hexRadius(a)*.956;
    dot.position.set(-2.11+3.63*u,d*Math.sin(a),d*Math.cos(a)*(.57+.032*Math.sin(4*u))-.1);
    dot.scale.setScalar(.002+rnd()**3*.018);dot.updateMatrix();glints.setMatrixAt(i,dot.matrix);
  }
  group.add(glints);
}
function stores(group,grain,mode){
  waxShell(group,grain);
  const rnd=random(23481);
  if(mode===12)pollenCake(group,grain,rnd);
  if(mode===13)honeySection(group,grain,rnd);
}

// A hanging, uneven wall. The mouth stays open on an empty cup.
function queenShape(root,grain,full){
  const y0=full?-1.72:-.68,y1=full?1.66:.68;
  const rows=full?46:22,columns=54,rnd=random(6761);
  const vertices=[],indices=[],uv=[],colors=[];
  for(let j=0;j<=rows;j++){
    const t=j/rows;
    const r=full?.59+.175*Math.sin(t*3.3)-.55*Math.pow(1-t,10):.61+.19*Math.sin(t*2.38);
    for(let i=0;i<=columns;i++){
      const u=i/columns,a=TAU*u;
      const bump=.051*Math.sin(8*a+1.11*Math.sin(t*38))+.037*Math.sin(41*t+Math.cos(11*a))+.026*(rnd()-.5);
      const radius=r+bump;
      vertices.push(radius*Math.cos(a)+.107*Math.sin(t*4),y0+t*(y1-y0)+.018*Math.sin(a*7),radius*Math.sin(a));
      uv.push(u*2,t*2);
      const tint=.81+1.33*bump;
      colors.push(tint,tint,tint);
      if(i<columns&&j<rows){
        const a=j*(columns+1)+i,b=a+columns+1;
        indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',vertices,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);geo.computeVertexNormals();
  const material=waxSurface(0xe6a24d,grain);material.vertexColors=true;attach(root,geo,material);
  const base=attach(root,new T.SphereGeometry(1,32,16),waxSurface(0xe2ab62,grain));
  base.position.set(-.08,y1,-.02);base.scale.set(full?.73:.86,.22,full?.73:.86);
  const lip=attach(root,new T.TorusGeometry(full?.124:.619,full?.107:.06,11,54),waxSurface(0xf4c470,grain));
  lip.position.y=y0;lip.rotation.x=Math.PI/2;
  if(!full){
    const cavity=attach(root,new T.SphereGeometry(1,36,21),waxSurface(0x8b4317,grain));
    cavity.position.y=.27;cavity.scale.set(.75,.37,.75);
  }
  root.position.y=full?0:.1;root.rotation.x=full?-.21:-.93;
}

export function combStudy(parent){
  const cache=new Map();
  let grain,life,food,lastDay=-1;
  function show(index,step,full){
    for(const item of cache.values())item.visible=false;
    if(life)life.root.visible=false;
    if(index===6){
      const k=full?'full':'cup';
      if(!cache.has(k)){
        const item=new T.Group();queenShape(item,grain??=waxGrain(),full);
        parent.add(item);cache.set(k,item);
      }
      cache.get(k).visible=true;return .195;
    }
    if(index<9||index>14)return 0;
    if(index<12){
      if(!life){
        life=lifeModel();parent.add(life.root);
        // Retain the shared developmental anatomy. Replace the flat wax
        // panels only on this local study with the same textured shell as
        // the storage cells. The time-dependent cap stays with the model.
        for(const o of life.root.children){
          if(o.isMesh&&o.material?.bumpMap&&o.name!=='broken cap')o.visible=false;
        }
        waxShell(life.root,grain??=waxGrain());
        life.root.rotation.set(.135,-.37,.037);
        const jelly=new T.MeshPhysicalMaterial({color:0xe2c59a,clearcoat:.77,roughness:.25});
        food=attach(life.root,new T.SphereGeometry(1,44,23),jelly);
        food.position.set(-1.986,-.047,-.13);food.scale.set(.38,.75,.74);
      }
      if(lastDay!==step){
        life.update(studyDays[step][0]);food.visible=step===1;lastDay=step;
        life.root.position.x=step===4?-.32:.15;
        life.root.scale.setScalar(step===4?.78:1);
      }
      life.root.visible=true;
      return 2.13/5.3*life.root.scale.x;
    }
    if(!cache.has(index)){
      const group=new T.Group();
      stores(group,grain??=waxGrain(),index);
      group.position.x=.21;group.rotation.set(.13,-.44,.035);
      parent.add(group);cache.set(index,group);
    }
    cache.get(index).visible=true;return 2.13/5.3;
  }
  function point([x,y,z],full){
    const model=cache.get(full?'full':'cup');
    return model.localToWorld(new T.Vector3(x,full?y:y*.42,z));
  }
  return {show,point};
}

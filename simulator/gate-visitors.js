// A generic yellowjacket in local millimeters. Not a species key.
// Smooth, pinched waist, tapered banded plates, paired slim veined wings
// on each side. Instanced leg pieces keep the ants to a handful of draws.
import * as T from '../vendor/three-0.170.0.min.js';
import {random,sheet} from '../hive-art.js';

const v=(...xyz)=>new T.Vector3(...xyz);
const rough=(color,roughness=.48)=>new T.MeshStandardMaterial({color,roughness});
function surface(source){
  const map=new T.CanvasTexture(source);map.colorSpace=T.SRGBColorSpace;map.anisotropy=3;return map;
}
function dorsal(){
  const field=sheet(768,384),c=field.getContext('2d');
  c.fillStyle='#ffcb15';c.fillRect(0,0,768,384);
  for(let i=0;i<6;i++){
    const base=i*64;
    c.beginPath();c.moveTo(0,base-1);
    for(let x=0;x<=768;x+=4){
      const swell=Math.max(0,Math.cos(x*Math.PI/96));
      c.lineTo(x,base+18+Math.sin(x/20)*2.5+swell**5*(i>3?9:18));
    }
    c.lineTo(768,base-1);c.closePath();c.fillStyle='#241e16';c.fill();
    for(let x=96;x<768;x+=192){
      c.beginPath();c.ellipse(x,base+37,10,8,0,0,Math.PI*2);c.fill();
    }
    c.fillStyle='#85461b77';c.fillRect(0,base+60,768,4);
    c.fillStyle='#fff8ae89';c.fillRect(0,base+54,768,4);
  }
  const rnd=random(418);
  for(let i=0;i<2400;i++){
    c.fillStyle=i%2?'#fff3ae28':'#00000017';c.fillRect(rnd()*768,rnd()*384,1.2,1.2);
  }
  return surface(field);
}
function deco(parent,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;
}
function wing(root,sign,small,membrane,vein){
  const g=new T.Group();root.add(g);
  const a=small ? .77 : 1;
  g.position.set(small?-.74:-2.12,small?1.30:1.44,1.11*sign);
  g.scale.set(a,a,a*sign);
  const corners=[[.06,0],[.7,.52],[3.4,1.21],[6.7,1.34],[7.35,.87],[7.32,.25],[6.84,-.16],[3.76,-.32],[1.7,-.14],[2.4,.46],[4.64,.68],[5.48,.22],[6.06,.59],[3.73,.31]];
  const pts=corners.map(([x,z])=>v(x,.12*Math.sin(x*.55)+z*.07,z));
  const angles=[[0,1,9],[0,9,8],[1,2,9],[2,10,9],[2,3,10],[3,12,10],[3,4,12],[4,5,12],[5,6,12],[6,11,12],[12,11,10],[6,7,11],[7,13,11],[13,10,11],[9,10,13],[8,9,13],[8,13,7]];
  const geo=new T.BufferGeometry().setFromPoints(pts);geo.setIndex(angles.flat());geo.computeVertexNormals();
  deco(g,geo,membrane);
  const veins=[[0,1,2,3,4,5,6,7,8,0],[0,9,10,3],[2,9,13,11,12,5],[7,13,9],[10,11,6],[8,13,10]];
  const branch=[];
  for(const line of veins)for(let i=1;i<line.length;i++)branch.push(pts[line[i-1]],pts[line[i]]);
  g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(branch),vein));
  return {g,sign,small};
}

// Small low-contrast cuticle relief, faceted eye surface and sparse hairs
// are reserved for the close-up. The pattern is illustrative, not a count
// of individual facets or an identification key for a specific species.
function surfaceDetail(eye=false){
  const c=sheet(512,256),p=c.getContext('2d'),rnd=random(326);
  p.fillStyle=eye?'#b7b7b7':'#999999';p.fillRect(0,0,c.width,c.height);
  if(eye){
    for(let j=-1;j<=37;j++)for(let i=-1;i<=64;i++){
      const n=Math.round(60+80*rnd());
      const x=i*8+4*(j&1),y=j*6.93;
      p.beginPath();p.arc(x,y,3.75,0,Math.PI*2);p.fillStyle='rgb('+n+','+n+','+n+')';p.fill();
      p.fillStyle='#f8f8f8';p.fillRect(x-1.3,y-1.6,1.4,1.2);
    }
  }else{
    for(let j=0;j<11900;j++){
      const g=j%3?'#20202060':'#ffffff80';
      p.fillStyle=g;p.fillRect(rnd()*512,rnd()*256,1+rnd()*2,1+rnd()*2);
    }
  }
  const map=new T.CanvasTexture(c);
  map.anisotropy=3;return map;
}
function finishDetails(body,eyes,scale){
  eyes.bumpMap=surfaceDetail(true);eyes.bumpScale=.081*scale;
  eyes.roughnessMap=eyes.bumpMap;eyes.roughness=.57;
  const grain=surfaceDetail();
  for(const m of body){
    m.bumpMap=grain;m.bumpScale=.031*scale;
    m.roughnessMap=grain;m.roughness=.79;
  }
}
function setae(root){
  const rnd=random(706),lines=[],colors=[];
  for(const [x,y,rx,ry,rz,size] of [[-1.98,.13,2.48,1.87,1.85,1680],[-4.95,-.14,1.51,1.54,1.82,455]]){
    for(let k=0;k<size;k++){
      const a=rnd()*Math.PI*2,b=rnd()*2-1,r=Math.sqrt(1-b*b);
      const nx=Math.cos(a)*r,nz=Math.sin(a)*r;
      const X=x+nx*rx,Y=y+b*ry,Z=nz*rz,len=.037+.126*rnd();
      lines.push(X,Y,Z,X+len*(nx+.55),Y+b*len,Z+nz*len);
      const shade=.04+rnd()*.72;
      colors.push(.08,.028,.013,shade,shade*.78,shade*.48);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  root.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.71})));
}
export function yellowjacket(world,study=false){
  const root=new T.Group();world.add(root);
  const amber=rough(0xffcb16,.38),dark=rough(0x231f1c,.34),leg=rough(0x4c301a),eyes=rough(0x1c1512,.17);
  if(study){finishDetails([amber,dark,leg],eyes,1);setae(root)}
  const bead=new T.SphereGeometry(1,study?48:20,study?32:14);
  const tip=new T.CylinderGeometry(.67,1,1,study?12:8),up=v(0,1,0);
  const markings=[],joints=[];
  function oval(m,x,y,z,rx,ry,rz,angle=0){
    const o=deco(root,bead,m,x,y,z);
    o.scale.set(rx,ry,rz);o.rotation.z=angle;return o;
  }
  function bar(a,b,r,m){
    const p=v(...a),vec=v(...b).sub(p),mid=p.clone().addScaledVector(vec,.5);
    const o=new T.Object3D();o.position.copy(mid);o.scale.set(r,vec.length()+.06,r);
    o.quaternion.setFromUnitVectors(up,vec.normalize());o.updateMatrix();joints.push([o.matrix,m.color]);
  }
  // The dark petiole narrows between the propodeum and the abdomen.
  oval(dark,.32,.12,0,1.47,.54,.55,-.09);
  const profile=[];
  for(let i=0;i<=108;i++){
    const t=i/108;
    const r=(.19+Math.pow(Math.sin(t*Math.PI),.62)*(2.32-.76*t))*(.977+.023*Math.cos(t*Math.PI*12));
    profile.push(new T.Vector2(i===108||!i ? .035 : r,t*6.59));
  }
  const abdomen=deco(root,new T.LatheGeometry(profile,study?66:32),new T.MeshStandardMaterial({map:dorsal(),roughness:.37}),.16,.11);
  abdomen.rotation.z=-1.656;abdomen.scale.z=.91;
  oval(dark,-1.98,.13,0,2.48,1.87,1.85);
  oval(amber,-1,1.72,0,.70,.3,1.06);
  oval(dark,-4.95,-.14,0,1.51,1.54,1.82,-.12);
  oval(amber,-6.01,-.54,0,.6,1.08,1.24,.14);
  oval(dark,-6.51,-.61,0,.14,.46,.34,-.18);
  oval(dark,-6.04,-1.45,0,.62,.37,.72);
  for(const d of [-1,1]){
    oval(amber,-3.24,1.22,.77*d,.4,.47,.86,.37);
    oval(amber,-2.22,-.04,1.74*d,.78,.41,.2,.3);
    oval(amber,-4.67,.22,d*1.45,.88,1.02,.39);
    const eye=oval(eyes,-5.11,.09,d*1.45,.94,1.09,.53,-.48);
    eye.rotation.x=.3*d;
    oval(amber,-5.7,.85,d*.71,.37,.42,.32);
    const A=[-5.88,.56,d*.48],B=[-6.99,1.14,d*.84],C=[-7.75,1.6,d*1.43],D=[-8.78,1.15,d*2.13];
    bar(A,B,.165,leg);
    if(study){
      const start=v(...B),control=v(...C);control.y+=.36;
      const curve=new T.QuadraticBezierCurve3(start,control,v(...D));
      for(let j=0;j<10;j++){
        const a=curve.getPoint(j/10),b=curve.getPoint((j+1)/10);
        bar(a.toArray(),b.toArray(),.131-.0048*j,j%4===2?leg:dark);
      }
    }else{bar(B,C,.114,dark);bar(C,D,.102,dark)}
    for(let j=0;j<3;j++){
      const x=-3.06+j*1.51;
      const a=[x,-1.06,d*.72],b=[x+(j-1)*1.62,-1.39,d*(1.91+j*.22)];
      const c=[x+1.22+j*.61,-3.1-Math.sin(j*1.5)*.78,d*(2.38+j*.34)];
      const e=[c[0]+(j-1.24)*1.19,c[1]-.43,d*(2.8+j*.42)];
      bar(a,b,.236,leg);bar(b,c,.183,amber);
      if(study){
        oval(dark,...b,.216,.196,.215);oval(leg,...c,.174,.138,.152);
        const curve=new T.QuadraticBezierCurve3(v(...c),v(c[0]+(j-1.3)*.44,c[1]-.4,c[2]+.27),v(...e));
        for(let k=0;k<5;k++){
          const from=curve.getPoint(k/5),to=curve.getPoint((k+1)/5);
          bar(from.toArray(),to.toArray(),.114-.008*k,k===4?dark:leg);
        }
        for(const tip of [-.087,.087])bar(e,[e[0]-.097,e[1]-.12,e[2]+tip],.034,dark);
      }else bar(c,e,.105,leg);
    }
  }
  for(let i=0;i<3;i++)oval(eyes,-5.18+Math.abs(i-1)*.32,1.36,(i-1)*.35,.16,.14,.15);
  const legs=new T.InstancedMesh(tip,rough(0xffffff),joints.length);
  joints.forEach(([matrix,col],i)=>{legs.setMatrixAt(i,matrix);legs.setColorAt(i,col)});root.add(legs);
  const silver=new T.MeshPhongMaterial({color:0xf7f3d6,opacity:.45,side:T.DoubleSide,depthWrite:false,transparent:true,shininess:47});
  silver.forceSinglePass=true;
  const vein=new T.LineBasicMaterial({color:0x6b492a,opacity:.72,transparent:true,depthWrite:false});
  for(const d of [1,-1])for(const small of [false,true])markings.push(wing(root,d,small,silver,vein));
  return q=>{
    root.visible=!!q;if(!q)return;
    root.position.set(q.x,q.y,q.z);
    if(q.study)root.rotation.set(0,0,0);
    else root.rotation.set(.12*Math.cos(q.phase*.046),q.a,.07,'YXZ');
    const flap=Math.sin(q.phase)*.53;
    for(const {g,small,sign:d} of markings){
      g.rotation.set(-d*(.24+flap),-d*((small ? .44 : .74)+.12*flap),.07);
    }
  };
}
export function antTrail(world,study=false){
  const count=11;
  const mat=rough(0x392416,.38);
  const bodies=new T.InstancedMesh(new T.SphereGeometry(1,study?34:10,study?22:6),mat,count*4);
  const legs=new T.InstancedMesh(new T.CylinderGeometry(.74,1,1,study?12:4),mat,count*16);
  world.add(bodies,legs);bodies.frustumCulled=legs.frustumCulled=false;
  const pose=new T.Object3D(),base=new T.Object3D(),up=v(0,1,0),a=v(),b=v();
  let n,k;
  if(study){
    const eyes=rough(0x150f0c,.24),rim=rough(0x473124,.29);
    finishDetails([mat,rim],eyes,.25);
    const bead=new T.SphereGeometry(1,26,19);
    const rnd=random(651),hairs=[];
    for(const side of [-1,1]){
      deco(world,bead,eyes,1.53,.15,.49*side).scale.set(.154,.187,.109);
      const jaw=deco(world,bead,rim,1.84,-.19,.16*side);jaw.scale.set(.26,.116,.118);
      jaw.rotation.z=-.43;jaw.rotation.y=.21*side;
      deco(world,bead,mat,2.55,.5,.92*side).scale.set(.109,.056,.065);
    }
    for(let i=0;i<380;i++){
      const u=rnd()*Math.PI*2,v1=rnd()*1.86-.93,w=Math.sqrt(1-v1*v1);
      const x=-1.22+Math.cos(u)*.854*w,y=.02+.68*v1,z=Math.sin(u)*.61*w;
      hairs.push(x,y,z,x-.052,y+v1*.059,z*1.061);
    }
    for(let i=0;i<450;i++){
      const u=rnd()*Math.PI*2,t=rnd()*2-1,w=Math.sqrt(1-t*t);
      const x=Math.cos(u)*w,z=Math.sin(u)*w;
      const center=i%3?1.36:.39,rx=i%3?.6:.69,ry=i%3?.55:.41,rz=i%3?.57:.38;
      const p=center+rx*x,q=.04+ry*t,r=z*rz;
      hairs.push(p,q,r,p+x*.028-.022,q+t*.036,r+z*.033);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(hairs,3));
    world.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x96693d,transparent:true,opacity:.61})));
  }
  function oval(x,y,rx,ry,rz){
    pose.rotation.set(0,0,0);pose.position.set(x,y,0);pose.scale.set(rx,ry,rz);
    pose.updateMatrix();bodies.setMatrixAt(n++,pose.matrix.premultiply(base.matrix));
  }
  function leg(x,y,z,X,Y,Z){
    a.set(x,y,z);b.set(X,Y,Z);pose.position.copy(a).lerp(b,.5);
    b.sub(a);pose.scale.set(.052,b.length()+.03,.052);pose.quaternion.setFromUnitVectors(up,b.normalize());
    pose.updateMatrix();legs.setMatrixAt(k++,pose.matrix.premultiply(base.matrix));
  }
  return (list,t)=>{
    bodies.visible=legs.visible=!!list.length;if(!list.length)return;
    n=k=0;
    for(const [i,q] of list.entries()){
      base.position.set(q.x,q.y,q.z);base.rotation.y=-q.a;base.updateMatrix();
      oval(-1.22,.02,.86,.68,.61);oval(-.27,-.08,.37,.29,.28);
      oval(.39,.02,.69,.41,.38);oval(1.36,.04,.6,.55,.57);
      for(const d of [-1,1]){
        leg(1.64,.21,.34*d,2.04,.71,.67*d);leg(2.04,.71,.67*d,2.55,.5,.92*d);
        for(let j=0;j<3;j++){
          const x=(j-1)*.89+.25+Math.cos(t*12+i+j*2.1+d)*.21;
          leg(.21+j*.13,-.09,.12*d,x,-.1,.91*d);leg(x,-.1,.91*d,x+(j-1)*.42,study?-.9:-q.y,1.23*d);
        }
      }
    }
    bodies.count=n;legs.count=k;bodies.instanceMatrix.needsUpdate=legs.instanceMatrix.needsUpdate=true;
  };
}

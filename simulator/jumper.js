// A family-level study of a jumping spider. The pattern and iridescent
// mouthparts are inspired by bold jumpers. Coordinates are millimeters.
import * as T from '../vendor/three-0.170.0.min.js';
import {random} from '../hive-art.js';
import {legPose,motion} from './jump-motion.js?v=1-23-3';

const v=(...a)=>new T.Vector3(...a),up=v(0,1,0);
const paint=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.82,...p});
const diffuse=()=>paint(0xffffff,{vertexColors:true});
const tau=2*Math.PI;
function add(parent,obj){parent.add(obj);return obj}
function field(parent){return add(parent,new T.Group())}
function oval(parent,geometry,m,x,y,z,a,b,c){
  const o=add(parent,new T.Mesh(geometry,m));o.position.set(x,y,z);o.scale.set(a,b,c);return o;
}
function shape(v,front){
  const {x,y,z}=v;
  if(front)return v.set(2.48*x*(1+.13*(1-x*x)+.053*z),.28+y*1.75*(1+.14*(1-y*y))+.13*z,
    1.49+2.13*z*(1+(z>0?.36:.05)*(1-z*z)));
  return v.set(x*2.02*(1+.13*z),.12+y*1.68*(1+.08*z)-.26*z,-2.51+z*2.35);
}
function coat(d,front,rng){
  const x=Math.abs(d.x),{y,z}=d;
  const edge=(rng()-.5)*.055;
  if(front){
    const arc=y-.575+.16*x;
    if(z>.54&&Math.abs(arc)<.058+edge||y<-.21&&y>-.32+edge&&z>.36||z<-.54&&Math.abs(y-.08)<.06+edge)return 3;
    if(z>.6&&y>.39||Math.abs(y-.2)<.14&&z>.45)return 2;
    return y<-.45?0:1;
  }
  // A pale anterior crescent and three irregular dorsal spots.
  if(y>.16){
    if(Math.abs(z-(.76-.39*x*x))<.054+edge)return 3;
    if(z<.38&&z>-.05&&x<.16+.55*z+edge)return 3;
    if(((x-.49)/.16)**2+((z+.39+(x-.49)*.5)/.10)**2<1+edge*6)return 3;
    if(Math.abs(x-.80)<.09+edge||Math.abs(x-.24)<.09&&z<-.53)return 2;
  }
  return y<-.28?0:1;
}
const shades=[0x21191b,0x382727,0x80523b,0xeacb9a];
const tips=[0x664335,0x966446,0xd49a63,0xffeac1];
function brush(){
  const positions=[],colors=[],p=v(),q=v(),tip=v(),tint=new T.Color();
  return {
    hair(base,step,normal,width,shade,strength){
      p.crossVectors(step,normal);
      if(p.lengthSq()<1e-8)p.set(width,0,0);else p.normalize().multiplyScalar(width);
      q.copy(base).add(p);positions.push(q.x,q.y,q.z);
      q.copy(base).sub(p);positions.push(q.x,q.y,q.z);
      tip.copy(base).add(step);positions.push(tip.x,tip.y,tip.z);
      tint.setHex(shades[shade]).multiplyScalar(strength);
      colors.push(tint.r,tint.g,tint.b,tint.r,tint.g,tint.b);
      tint.setHex(tips[shade]).multiplyScalar(strength);colors.push(tint.r,tint.g,tint.b);
    },
    geometry(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
    }
  };
}
const fiber=()=>new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
function carapace(parent,front,high,rng){
  const g=new T.SphereGeometry(1,high?78:37,high?56:24),p=g.attributes.position;
  const color=new T.Color(),colors=[],d=v();
  for(let i=0;i<p.count;i++){
    d.fromBufferAttribute(p,i);
    color.setHex(shades[coat(d,front,rng)]).multiplyScalar(.74+.48*rng());
    colors.push(color.r,color.g,color.b);
    shape(d,front);p.setXYZ(i,d.x,d.y,d.z);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  add(parent,new T.Mesh(g,diffuse()));
  const b=brush(),base=v(),step=v(),normal=v(),n=high?17200:5200;
  for(let i=0;i<n;i++){
    const r=tau*rng(),y=rng()*2-1,k=Math.sqrt(1-y*y);
    d.set(k*Math.cos(r),y,k*Math.sin(r));
    const shade=coat(d,front,rng);
    shape(base.copy(d),front);
    const size=(rng()<.038?.225:.077)+.092*rng();
    const sign=d.x<0?-1:1;
    normal.set(d.x,d.y*1.25,d.z).normalize();
    // Leave the glass fronts clear. Fine hairs overhang the eye ridges.
    step.set(d.x*.5+sign*rng()*.23,d.y*.58+.28*rng()-.23,-.85+d.z*.21);
    if(front&&d.z>.72)step.set(d.x*.36+sign*.24,.43+d.y*.21,.13);
    step.addScaledVector(normal,.64).normalize().multiplyScalar(size);
    base.addScaledVector(normal,-.012);
    b.hair(base,step,normal,.012+rng()*.017,shade,(.61+rng()*.53)*(.79+.23*d.y));
  }
  add(parent,new T.Mesh(b.geometry(),fiber()));
}
// Repeated, tapered leg segments and sensory bristles are four shared
// instanced draws for all eight legs, irrespective of rendering quality.
function legs(root,high,rng){
  const n=high?12:8,g=new T.CylinderGeometry(1,1,1,n,12);
  const p=g.attributes.position,colors=[],color=new T.Color();
  for(let i=0;i<p.count;i++){
    const a=p.getY(i)+.5,x=p.getX(i),z=p.getZ(i);
    const scale=.91+Math.sin(a*Math.PI)*.14-a*.21;
    p.setXYZ(i,x*scale,a-.5,z*scale);
    color.setHex(a>.74&&a<.92?0xdcb98a:a<.25||a>.92?0x38201c:0x79503a);
    color.multiplyScalar(.72+.34*rng());colors.push(color.r,color.g,color.b);
  }
  g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const batch=(geom,m,count)=>{
    const a=add(root,new T.InstancedMesh(geom,m,count));a.frustumCulled=false;
    a.instanceMatrix.setUsage(T.DynamicDrawUsage);return a;
  };
  const pieces=batch(g,diffuse(),56),joints=batch(new T.SphereGeometry(1,n,n-2),paint(0x462e24),56);
  const b=brush(),base=v(),step=v(),normal=v();
  for(let i=0;i<(high?218:74);i++){
    const a=tau*rng(),y=rng(),rad=.9+.13*Math.sin(y*Math.PI)-.2*y;
    normal.set(Math.cos(a),0,Math.sin(a));
    base.set(normal.x*rad,y-.5,normal.z*rad);
    step.copy(normal).multiplyScalar((i%11===0?1.16:.25)+.35*rng());step.y=.043+rng()*.093;
    b.hair(base,step,normal,.054,y>.62&&y<.84?3:rng()<.14?2:1,.75+rng()*.32);
  }
  const hairs=batch(b.geometry(),fiber(),56);
  const pads=batch(new T.SphereGeometry(1,n,n-2),paint(0x2a1d1c),8);
  const o=new T.Object3D(),start=v(),end=v(),delta=v(),pin=v();
  const thickness=[.36,.315,.34,.305,.27,.192,.144];
  return {pin,update(m){
    let k=0;
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const path=legPose(m,i,side).points;
      if(side===1&&i===1)pin.fromArray(path[3]);
      for(let j=0;j<7;j++,k++){
        const r=thickness[j]*(i===0?1.17:i===3?.94:.89);
        start.fromArray(path[j]);end.fromArray(path[j+1]);delta.subVectors(end,start);
        o.position.lerpVectors(start,end,.5);o.scale.set(r,delta.length(),r);
        o.quaternion.setFromUnitVectors(up,delta.normalize());o.updateMatrix();
        pieces.setMatrixAt(k,o.matrix);hairs.setMatrixAt(k,o.matrix);
        o.position.copy(start);o.scale.setScalar(r*.93);o.updateMatrix();joints.setMatrixAt(k,o.matrix);
        if(j===6){
          o.position.copy(end);o.scale.set(.105,.15,.083);o.updateMatrix();pads.setMatrixAt(Math.floor(k/7),o.matrix);
        }
      }
    }
    for(const mesh of [joints,pieces,hairs,pads])mesh.instanceMatrix.needsUpdate=true;
  }};
}
function beard(parent,center,radii,n,rng,down,color){
  const b=brush(),d=v(),base=v(),step=v();
  for(let i=0;i<n;i++){
    const angle=tau*rng(),y=rng()*2-1,r=Math.sqrt(1-y*y);
    d.set(Math.cos(angle)*r,y,Math.sin(angle)*r);
    base.copy(d).multiply(radii).add(center);
    step.copy(d).multiplyScalar(.05+.08*rng());step.y+=down*(.09+.13*rng());
    step.x+=.025*(rng()-.5);step.z+=.056*rng();
    b.hair(base,step,d,.009+.015*rng(),rng()<.22?2:color,.69+rng()*.5);
  }
  return add(parent,new T.Mesh(b.geometry(),fiber()));
}
function optics(parent,high,orb){
  const bronze=paint(0x916044,{metalness:.23,roughness:.53});
  const blue=paint(0x233134,{roughness:.31});
  const jet=new T.MeshPhongMaterial({color:0x0c0910,specular:0xb6c9dc,shininess:68});
  const shine=new T.MeshBasicMaterial({color:0xfff9e4}),cool=new T.MeshBasicMaterial({color:0x93acae});
  const eyeShapes=[
    [.863,.77,3.416,.794,.09,.03],[1.89,.68,2.95,.456,.68,0],
    [2.202,1.164,1.98,.147,1.14,-.41],[1.916,1.323,.527,.326,1.83,-.52]
  ];
  const anchors=[];
  for(const side of [-1,1])for(const [i,[x,y,z,r,turn,tilt]] of eyeShapes.entries()){
    const eye=field(parent);
    eye.position.set(x*side,y,z);eye.rotation.set(tilt,side*turn,0,'YXZ');eye.scale.setScalar(r);
    oval(eye,orb,bronze,0,0,-.07,1.134,1.134,.89);
    oval(eye,orb,blue,0,0,.036,1.032,1.032,.905);
    oval(eye,orb,jet,0,0,.155,.985,.985,.925);
    if(i<2||high){
      oval(eye,orb,shine,-.32,.345,.983,.128,.102,.054).rotation.z=.3;
      if(i<2)oval(eye,orb,cool,-.108,.468,.97,.044,.042,.026);
    }
    if(side===1)anchors.push(eye);
  }
  return anchors;
}
function mouth(parent,orb,high,rng){
  const dark=paint(0x452e26),cream=paint(0xe8cda3),palps=[];
  // A colored cuticle with thin vertical grooves on paired chelicerae.
  const g=new T.SphereGeometry(1,high?87:32,26),p=g.attributes.position,c=new T.Color(),colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const stripe=Math.sin(42*Math.atan2(x,z)+Math.sin(y*1.9)*3);
    const wide=.94+.09*y;
    p.setXYZ(i,x*wide,y,z*(.99+.017*stripe));
    c.setHex(y<-.6?0x10545a:y>.74?0x1b2927:z<0?0x1b3d3b:0x33ada0);
    c.multiplyScalar(.86+.29*stripe-.25*x);colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const jade=paint(0xffffff,{vertexColors:true,metalness:.36,roughness:.26});
  const claw=paint(0x2d1b19,{roughness:.32});
  const fangGeometry=new T.TorusGeometry(.34,.068,6,13,1.58);
  for(const side of [-1,1]){
    oval(parent,g,jade,side*.487,-.573,3.46,.503,.846,.51).rotation.z=side*.065;
    const fang=add(parent,new T.Mesh(fangGeometry,claw));
    fang.position.set(side*.25,-1.139,3.536);fang.rotation.set(.12,side<0?Math.PI:0,-1.59);
    const palp=field(parent);palp.position.set(side*1.15,-.61,2.753);
    oval(palp,orb,dark,side*.2,-.325,.397,.227,.224,.713).rotation.y=side*.35;
    oval(palp,orb,cream,side*.32,-.418,.882,.241,.271,.422).rotation.x=.42;
    const mitt=v(.152*side,-.255,1.319),size=v(.316,.409,.391);
    oval(palp,orb,cream,...mitt.toArray(),...size.toArray());
    beard(palp,mitt,size,high?1200:430,rng,-.45,3);
    palps.push({palp,side,point:mitt.clone().add(v(0,0,.242))});
    const center=v(side*.904,1.529,3.135),brow=v(.646,.114,.207);
    beard(parent,center,brow,high?680:214,rng,.56,3);
  }
  return palps;
}
export function jumper(high){
  const root=new T.Group(),thorax=field(root),rear=field(thorax),rng=random(145);
  const orb=new T.SphereGeometry(1,high?32:16,high?20:10);
  carapace(thorax,true,high,rng);carapace(rear,false,high,rng);
  const eyes=optics(thorax,high,orb),palps=mouth(thorax,orb,high,rng);
  const bark=paint(0x342321),tip=paint(0x866140);
  oval(thorax,orb,bark,0,-.21,-.54,.684,.516,.878);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=s*(.13+j*.152),y=-.592+j*.26;
    oval(rear,orb,bark,x,y,-4.51,.189,.193,.461).rotation.x=-.36;
    oval(rear,orb,tip,x,y-.12,-4.85,.126,.139,.285).rotation.x=-.36;
  }
  const walk=legs(root,high,rng),still=motion(0,true);
  const fixed=[
    [eyes[0],v(0,0,1.08)],[palps[1].palp,palps[1].point],[root,walk.pin],
    [eyes[3],v(0,0,1.05)],[thorax,v(.47,-.49,3.947)],
    [rear,v(.369,-.36,-5.03)],[rear,v(0,1.8,-2.22)]
  ];
  function animate(t,m=still){
    thorax.position.y=m.lift;
    // The carapace and mouthparts move together. No external eyeball swivels.
    thorax.rotation.x=m.pitch+(m===still?.023*Math.sin(t*1.77):0);
    rear.rotation.x=.024*Math.sin(t*2.58)-m.stretch*.085;
    for(const {palp,side} of palps){
      palp.rotation.x=.088*Math.sin(t*4.83+side*1.37)-m.feet[0]*.12;
      palp.rotation.y=side*.052*(1+Math.sin(t*3.67+side));
    }
    walk.update(m);
  }
  animate(0);
  return {root,animate,
    point(i){const [object,loc]=fixed[i];return object.localToWorld(loc.clone())},
    silk(){return rear.localToWorld(v(0,-.54,-4.983))}
  };
}

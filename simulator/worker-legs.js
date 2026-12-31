// The shared viewer's worker supplies the thorax, head, abdomen and wings.
// Only these local illustration instances receive the additional anatomy.
// A single indexed surface and a line batch per rigid section keep the
// thousands of individual setae out of the scene graph.
import * as T from '../vendor/three-0.170.0.min.js';
import {random} from '../hive-art.js';
import {brace,cellCenter,cellRadius,lip,footTip,relative,top,ax,ay,az,hinge,heel,smoothFace,middleRoot,positions,segments,anchor} from './pellet-poses.js?v=1-24-0';
const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2;
const limb=0x48241b,edge=0xa06036,black=0x261c17,joint=0x763b1d;
const tawny=0xe8b264,darkHair=0x996333,lightHair=0xf9da96;
function branch(root){
  const g=new T.Group();root.add(g);g.userData.part=3;return g;
}
function align(place,start,end){
  const y=V(...end).sub(V(...start)).normalize();
  const x=y.clone().cross(V(0,0,1)).normalize(),z=x.clone().cross(y);
  place.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  place.position.set(...start);
}
function batch(parent,mat,silk,high,rng){
  const points=[],colors=[],indices=[],filaments=[],shades=[],shade=new T.Color();
  const tone=(array,base,n)=>{shade.set(base).multiplyScalar(n);array.push(shade.r,shade.g,shade.b)};
  function solid(rows,count,fn){
    const first=points.length/3;
    for(let i=0;i<=rows;i++){
      for(let j=0;j<count;j++){
        const [p,c,b]=fn(i/rows,j*tau/count);
        points.push(...p);tone(colors,c,b*(.97+rng()*.055));
        if(i===rows)continue;
        const a=first+i*count+j,k=first+i*count+(j+1)%count;
        indices.push(a,k,a+count,k,k+count,a+count);
      }
    }
  }
  function strand(a,t,b,color,light=.95){
    filaments.push(...a,...t,...t,...b);
    for(const k of [.52,.86,.86,1.21])tone(shades,color,k*light);
  }
  function shaft(a,b,w,c,amount=0,flat=1,segments=high?13:8){
    const start=V(...a),axis=V(...b).sub(start),d=axis.clone().normalize();
    const x=d.clone().cross(V(0,0,1)).normalize(),z=x.clone().cross(d);
    const pos=(t,ang,f=1)=>{
      // A narrowing shaft with a thickened base and a distal constriction.
      const r=w*f*Math.pow(Math.max(.000001,Math.sin(Math.PI*t)),.16)*(1.12-.37*t);
      return start.clone().addScaledVector(axis,t).addScaledVector(x,Math.sin(ang)*r).addScaledVector(z,Math.cos(ang)*r*flat);
    };
    solid(high?10:7,segments,(t,k)=>[pos(t,k).toArray(),c,.6+.32*Math.sin(Math.PI*t)+.21*Math.cos(2*k+t*3)]);
    const n=high?amount:Math.floor(amount*.44);
    for(let i=0;i<n;i++){
      const t=.04+.92*rng(),u=rng()*tau,length=.013+.044*rng();
      const a=pos(t,u,.99),out=x.clone().multiplyScalar(Math.sin(u)).addScaledVector(z,Math.cos(u));
      const tip=a.clone().addScaledVector(out,length*.69).addScaledVector(d,length);
      const bend=a.clone().addScaledVector(out,length*.53).addScaledVector(d,length*.31);
      strand(a.toArray(),bend.toArray(),tip.toArray(),rng()<.28?tawny:darkHair,.61+rng()*.45);
    }
  }
  function oval(a,sc,c){
    solid(high?11:7,high?14:9,(t,k)=>{
      const r=Math.sin(t*Math.PI);
      return [[a[0]+sc[0]*r*Math.sin(k),a[1]-sc[1]*Math.cos(t*Math.PI),a[2]+sc[2]*r*Math.cos(k)],c,1];
    });
  }
  function finish(){
    function mesh(p,c,line){
      if(!p.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
      if(!line){geo.setIndex(indices);geo.computeVertexNormals()}
      const out=line?new T.LineSegments(geo,silk):new T.Mesh(geo,mat);
      if(line)out.raycast=()=>{};
      out.userData.part=3;parent.add(out);
    }
    mesh(points,colors,false);mesh(filaments,shades,true);
  }
  function foot(a,b,scale=1,claws=true){
    const start=V(...a),axis=V(...b).sub(start);
    const p=t=>start.clone().addScaledVector(axis,t).toArray();
    for(let i=0;i<4;i++)shaft(p(i/4),p((i+1)/4),scale*(.038-i*.003),i%2?joint:edge,9,.81,7);
    if(!claws)return;
    const d=axis.clone().normalize(),cross=d.clone().cross(V(.14,1,0)).normalize();
    oval(b,[.027,.021,.026],0xb88747);
    for(let i of [-1,1]){
      const v=V(...b).addScaledVector(cross,i*.022),mid=v.clone().addScaledVector(d,.053).addScaledVector(cross,i*.016);
      mid.y+=.024;const end=mid.clone().addScaledVector(d,.029);end.y-=.027;
      shaft(v.toArray(),mid.toArray(),.015,black,0,1,6);
      shaft(mid.toArray(),end.toArray(),.009,black,0,1,6);
    }
  }
  return {solid,oval,shaft,foot,strand,finish};
}
function front(b){
  // Foreleg and front attachment of the mobile middle leg.
  const a=[-.623,-.208,.29],b1=[-.677,-.43,.47],knee=[-1.02,-.404,.774];
  const an=[-1.247,-.905,1.037],end=[-1.489,-1.055,1.107],toe=[-1.752,-1.14,.986];
  b.shaft(a,b1,.107,joint,54);b.shaft(b1,knee,.093,limb,122);
  b.oval(knee,[.078,.072,.075],joint);b.shaft(knee,an,.08,black,178,.88);
  b.oval(an,[.058,.056,.053],joint);b.shaft(an,end,.064,limb,122);
  b.foot(end,toe);
  // The gently curved spur borders the cleaner on the front foot.
  b.shaft([-1.25,-.826,1.03],[-1.36,-.86,1.09],.023,edge);
  b.shaft([-1.36,-.86,1.09],[-1.39,-.939,1.115],.011,joint);
}
function stableLegs(b,rng,high){
  b.shaft([-.29,-.21,.276],middleRoot,.103,limb,56);
  b.oval(middleRoot,[.075,.073,.074],joint);
  // Hind coxa, femur, knee and terminal foot.
  const hip=[.047,-.222,.308],base=[.196,-.446,.49];
  b.shaft(hip,base,.114,joint,64);
  b.shaft(base,top,.126,limb,185,.81);
  b.oval(top,[.086,.077,.07],joint);
  b.oval(hinge,[.072,.062,.059],joint);
  b.oval(heel,[.041,.038,.039],joint);
  b.foot(heel,footTip,1.11);
  // Flattened and glossy, with a mostly bare recessed outer face.
  b.solid(high?52:26,high?44:24,(t,k)=>{
    const a=smoothFace(t,k),r=Math.sin(k)**2;
    const glint=.7+.21*t+.22*r+.12*Math.sin(t*11+k);
    return [relative(...a),r>.94?0x573121:Math.cos(k)<0?0x45271a:0x2e1c15,glint];
  });
  // Curved rim bristles, with a distinct tall spindle hair near the joint.
  for(const s of [-1,1]){
    const n=high?68:37;
    for(let i=0;i<n;i++){
      const t=.067+.84*(i+.24*rng())/n;
      const [x,y,z]=smoothFace(t,Math.PI*.5*s);
      const a=relative(x*.97,y,z);
      const h=.072+.062*rng()+.077*Math.sin(t*Math.PI);
      const mid=relative(x+s*h*.26,y-.018,z+h*.58);
      const tip=relative(x-s*h*(.38+.23*rng()),y-.025-.051*rng(),z+h);
      const shade=i%4===1?lightHair:i%2?tawny:darkHair;
      b.strand(a,mid,tip,shade);
      if(i%3===0)b.strand(relative(x*.95,y+.005,z),mid,tip,shade,.72);
      if(i%6===0)b.strand(a,relative(x+s*.062,y-.049,-.018),relative(x+s*.105,y-.125,.014),tawny);
    }
  }
  const baseHair=relative(.007,.095,.041),bent=relative(.015,.106,.193),tip=relative(.024,.163,.263);
  b.shaft(baseHair,bent,.007,edge,0,1,6);b.shaft(bent,tip,.004,tawny,0,1,5);
  // Basitarsal brush on the inner surface. The pollen comb and the
  // row of teeth at the tibial rim are separate structures.
  const footPos=(x,y,z)=>relative(x+.05*y,-.012-y*.392,-.015-.118*y+z);
  b.solid(14,18,(t,k)=>{
    const width=(.176-.073*t)*Math.pow(Math.max(.000001,Math.sin(t*Math.PI)),.21);
    return [footPos(Math.sin(k)*width,t,Math.cos(k)*width*.34),Math.cos(k)<-.34?joint:limb,.82+.35*t];
  });
  for(let i=0;i<10;i++){
    const t=.139+.078*i,n=high?25:13;
    for(let j=0;j<n;j++){
      const x=((j+.38*rng())/n-.5)*(.28-.103*t),l=.061+.023*rng();
      const a=footPos(x,t,-.033),m=footPos(x-.005,t+.033,-.057),v=footPos(x-.026,t+.075,-l);
      b.strand(a,m,v,j%5===0?lightHair:tawny,.76+rng()*.36);
    }
  }
  for(let i=0;i<15;i++){
    const x=(i-7)*.015;
    b.shaft(relative(x,.045,-.026),relative(x,.003,-.121),.0067,joint,0,1,5);
  }
  b.oval(relative(.079,-.039,-.075),[.082,.039,.046],edge);
}
function pellet(at,high,rng,mat){
  const pivot=branch(at);pivot.userData.pollen=true;
  const offset=branch(pivot);
  pivot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(...ax),V(...ay),V(...az)));
  const skin=new T.SphereGeometry(1,high?58:24,high?38:15);
  const position=skin.attributes.position,colors=[],tint=new T.Color();
  const gold=0xe9a326;
  function rind(a,b,c){
    return 1+.031*Math.sin(5*a+4*b)*Math.sin(6*c+2*a)+.022*Math.cos(8*b-c*4)*Math.sin(5*c+a*3);
  }
  const size=V(.206,.328,.176);
  for(let i=0;i<position.count;i++){
    const p=V().fromBufferAttribute(position,i);
    const d=rind(p.x,p.y,p.z);
    p.multiply(size).multiplyScalar(d);
    position.setXYZ(i,p.x,p.y,p.z);
    tint.set(gold).multiplyScalar(.82+.18*rng()+p.y*.21+p.z*.27);
    colors.push(tint.r,tint.g,tint.b);
  }
  skin.computeVertexNormals();
  skin.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const shell=new T.Mesh(skin,mat);offset.add(shell);
  const n=high?1830:480;
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.84}),n);
  const seed=new T.Object3D(),palette=[0xbc6221,0xd87c0c,0xe99e22,0xffc04a,0xe6981b,0xffd267];
  for(let i=0;i<n;i++){
    const v=rng()*2-1,r=Math.sqrt(1-v*v),t=rng()*tau,x=r*Math.sin(t),z=r*Math.cos(t);
    seed.position.set(x,v,z).multiply(size).multiplyScalar(rind(x,v,z)*.998);
    seed.rotation.set(rng()*3,rng()*3,rng()*3);
    const grain=(high?.0059:.009)*(1+1.6*rng());
    seed.scale.set(grain,grain*(.54+.57*rng()),grain*.74);
    seed.updateMatrix();grains.setMatrixAt(i,seed.matrix);
    tint.set(palette[Math.floor(rng()*palette.length)]).multiplyScalar(.84+.28*rng());
    grains.setColorAt(i,tint);
  }
  offset.add(grains);
  return {pivot,offset};
}
function movingLeg(parent,n,mat,silk,high,rng){
  const bone=branch(parent),b=batch(bone,mat,silk,high,rng),end=[0,segments[n],0];
  const w=[.095,.077,.052,.036][n];
  const start=[0,0,0];
  if(n===3)b.foot(start,end,.89,false);
  else b.shaft(start,end,w,n===1?black:limb,n===0?114:n===1?145:80,.88);
  b.oval(start,[w*.83,w*.78,w*.81],n===1?joint:edge);
  if(n===3){
    b.oval(end,[.027,.022,.022],0x93441e);
    for(const side of [-1,1])b.shaft([side*.019,end[1]-.03,.005],[side*.031,end[1]+.017,.006],.01,black,0,1,5);
  }
  b.finish();
  return bone;
}
function cellRim(parent,high,rng){
  // One visible cut edge. The adjacent cells and the rest of the frame
  // are omitted so that the worker, not the wall, hides the load.
  const body=branch(parent);
  const at=(k,level,width=0)=>[cellCenter+(cellRadius+width)*Math.cos((k-.5)*Math.PI/3),lip+level,
    (cellRadius+width)*Math.sin((k-.5)*Math.PI/3)];
  const v=[],idx=[],colors=[],color=new T.Color();
  for(let i=0;i<4;i++){
    const j=i+3;
    const n=high?21:10;
    for(let q=0;q<=n;q++){
      const a=q/n,dy=Math.sin(a*Math.PI)*(.011*Math.cos(i*3.7+a*6)+.006*rng());
      const across=(l,w)=>V(...at(j,l,w)).lerp(V(...at(j+1,l,w)),a).toArray();
      const count=v.length/3;
      for(const [delta,outer,shade] of [[-.81,-.011,.38],[-.04,-.011,.86],[.009,0,1.13],[.009,.029,1],[-.81,.03,.41]]){
        v.push(...across(delta+dy,outer));color.set(0xefbc59).multiplyScalar(shade*(.95+rng()*.13));
        colors.push(color.r,color.g,color.b);
      }
      if(q!==n)for(let r=0;r<4;r++){
        const k=count+r;idx.push(k,k+1,k+5,k+5,k+1,k+6);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.74,vertexColors:true,side:T.DoubleSide}));
  body.add(mesh);
  return body;
}
export function articulateWorker(body,high){
  if(body.pose)return body;
  const bee=body.bee,original=branch(bee);original.visible=false;
  for(const o of [...bee.children]){
    if(o!==original&&o.userData.part===3)original.add(o);
  }
  const shell=new T.MeshStandardMaterial({vertexColors:true,roughness:.51,side:T.DoubleSide});
  const silk=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.84});
  const mass=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
  const sides=[],cut=cellRim(bee,high,random(609));
  for(const sign of [1,-1]){
    const rng=random(sign===1?604:605),pair=branch(bee),root=branch(pair);
    pair.scale.z=sign;
    const fore=batch(pair,shell,silk,high,rng);front(fore);fore.finish();
    const b=batch(root,shell,silk,high,rng);stableLegs(b,rng,high);b.finish();
    const pollen=pellet(root,high,rng,mass);
    const leg=segments.map((_,i)=>movingLeg(root,i,shell,silk,high,rng));
    sides.push({pollen,leg,root});
  }
  let before=null,previous=false;
  body.pose=(phase,lesson=false)=>{
    if(phase===before&&lesson===previous)return;
    before=phase;previous=lesson;
    const state=positions(phase);
    const loading=lesson&&phase>=0;
    cut.visible=loading;
    for(const {pollen,leg,root} of sides){
      root.rotation.x=loading?brace:0;
      pollen.pivot.visible=state.shown;
      pollen.pivot.position.set(...state.pellet);
      pollen.offset.rotation.x=state.angle;
      for(let n=0;n<leg.length;n++)align(leg[n],state.middle[n],state.middle[n+1]);
    }
    body.pins[3]=loading||phase<0?anchor(phase):state.pellet;
  };
  body.pose(0);
  return body;
}

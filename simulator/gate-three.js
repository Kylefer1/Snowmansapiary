import * as T from '../vendor/three-0.170.0.min.js';
import {woodGrain,random,sheet} from '../hive-art.js';
import {articulateWorker} from './worker-legs.js?v=1-23-4';
import {largeBeeHD} from '../hive-macro.js?v=touch1';
import {colony} from '../hive-bees.js?v=touch1';
import {pelletColors} from './pollen-watch.js?v=1-23-4';
import {activeGuard} from './gate-ecology.js?v=1-23-4';
import {opening,scuffs} from './gate-traffic.js?v=1-23-4';
import {antTrail,yellowjacket} from './gate-visitors.js?v=1-23-4';

function texture(canvas){
  const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=3;return m;
}
const mat=(color,opts)=>new T.MeshStandardMaterial({color,roughness:.68,...opts});
function group(parent){
  const g=new T.Group();parent.add(g);return g;
}
function put(parent,geo,m,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);parent.add(obj);return obj;
}
function repeated(parent,geometry,m,amount){
  const mesh=new T.InstancedMesh(geometry,m,amount);
  mesh.frustumCulled=false;mesh.count=0;parent.add(mesh);
  const pose=new T.Object3D();
  return {mesh,add(x,y,z,w,b,d,rx=0,ry=0,rz=0){
    pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);pose.scale.set(w,b,d);pose.updateMatrix();
    mesh.setMatrixAt(mesh.count++,pose.matrix);
  }};
}
function bokeh(night){
  const sheet0=sheet(768,512),p=sheet0.getContext('2d'),rnd=random(219);
  const grad=p.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,night?'#456373':'#a4cfdf');grad.addColorStop(.69,night?'#344b49':'#65914c');
  grad.addColorStop(1,night?'#1a352d':'#506d2b');
  p.fillStyle=grad;p.fillRect(0,0,768,512);
  p.filter='blur(7px)';
  for(let i=0;i<170;i++){
    p.fillStyle=['#1a382578','#2742389a','#a5ba6838','#fffec92b','#ffcf5653'][i%5];
    p.beginPath();p.arc(-25+rnd()*813,90+rnd()*439,rnd()*38+4,0,Math.PI*2);p.fill();
  }
  return texture(sheet0);
}
function grain(){
  const pine=woodGrain(),p=pine.getContext('2d'),rnd=random(255);
  p.lineCap='round';
  for(let i=0;i<790;i++){
    const x=rnd()*768,y=rnd()*320;
    p.lineWidth=rnd()*.9+.15;p.strokeStyle=i%4?'#65300a30':'#fffed86f';
    p.beginPath();p.moveTo(x,y);p.lineTo(x+5+rnd()*32,y+.25-rnd()*.5);p.stroke();
  }
  return texture(pine);
}
function board(world,h,night){
  const tray=group(world),block=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,12,9);
  const cube=(p,m,x,y,z,a,b,d)=>{
    const o=put(p,block,m,x,y,z);o.scale.set(a,b,d);return o;
  };
  const wood=grain(),grainMap={map:wood,bumpMap:wood,bumpScale:.55};
  const rim=mat(0xf3d09e,grainMap),pine=mat(0xf3c585,grainMap),bark=mat(0x915d34,grainMap);
  const edge=mat(0x75472b,grainMap),milk=mat(0xfffbe0,grainMap),green=mat(0x95c8b8,grainMap);
  const black=mat(0x26150b),metal=mat(0x797d72,{roughness:.36,metalness:.32});
  const rail=mat(0x375956,{roughness:.47,metalness:.21}),silver=mat(0xb1af92,{roughness:.42,metalness:.14});
  // A long, chamfered lip, dark inner passage and weathered paint.
  cube(tray,pine,0,-7,4,369,14,76);
  cube(tray,rim,0,-.66,41.96,369,1.12,1.05).rotation.x=-.65;
  cube(tray,bark,0,-18,4,359,8,52);
  cube(tray,black,0,6,-17,369,12,2);
  cube(tray,edge,0,12.4,-22,369,1.6,41);
  cube(tray,milk,0,33,-21,369,41.4,42);
  cube(tray,edge,0,54.22,-21.5,369,1.46,41);
  cube(tray,green,0,145,-21,369,180,42);
  cube(tray,rim,0,13.24,.02,369,1.41,1.41).rotation.x=.72;
  cube(tray,silver,0,56,-.43,369,1.2,1.17).rotation.x=.72;
  cube(tray,edge,0,11.9,-.27,369,.93,1.44).rotation.x=.42;
  const fasteners=repeated(tray,ball,metal,6),slots=repeated(tray,block,black,6);
  for(const d of [-1,1]){
    for(let i=0;i<3;i++){
      const x=69*d,y=21+i*22;
      fasteners.add(x,y,.1,1.75,1.75,.45);
      slots.add(x,y,.578,2.51,.34,.13,0,0,d*(.53-i*.89));
    }
  }
  const plain=group(tray),adapted=group(tray);
  function lip(p,half){
    for(const d of [-1,1]){
      cube(p,rim,d*(184.5+half)/2,6,-6,184.5-half,12,12.8);
      cube(p,bark,d*(184.5+half)/2,.83,.4,184.5-half,.87,.53);
    }
  }
  lip(plain,53);lip(adapted,11);
  const live=group(tray),half=opening(h)/2;
  if(activeGuard(h)){
    const grate=repeated(live,block,metal,24);
    for(let i=2-half;i<=half;i+=7)grate.add(i,5.8,1.4,1.15,11.45,.7);
    grate.add(0,11,1.55,half*2+4,1.8,1.1);
  }
  if(h.wild?.shield){
    const net=repeated(live,block,metal,68);
    for(let i=-half-4;i<=half+4;i+=2.6)net.add(i,7.5,6,.23,14,.32);
    for(let i=1;i<15;i+=2.8)net.add(0,i,6,half*2+8,.25,.36);
    const trim=h.wild.shield>=20?rail:bark;
    for(const d of [-1,1])cube(live,trim,d*(half+5),8,3,3,16,7);
    cube(live,trim,0,14.7,6.26,half*2+11,1.84,.92);
    cube(live,trim,0,.66,6.26,half*2+11,1.36,.92);
  }
  if(h.wild?.fence){
    const fence=repeated(live,block,h.wild.fence>=20?rail:edge,30);
    for(let i=-173;i<180;i+=17)fence.add(i,-19,49,1.43,31,1.6);
    fence.add(0,-4.63,49,346,1.87,1.8);fence.add(0,-23,49,346,1.87,1.8);
  }
  const rnd=random(363),wax=mat(0xffda80),tawny=mat(0xd9b46d);
  const cracks=group(tray),scratches=group(tray),nest=group(tray),bank=group(tray),spill=group(tray),litter=group(tray);
  const gash=repeated(cracks,block,edge,8);
  for(let i=0;i<8;i++)gash.add(60+1.8*Math.sin(i+.5),21+i*2,.09,.91,3.12,.21,0,0,-Math.cos(i+.5)*.79);
  const marks=mat(0x6a381c),lifted=mat(0xffe5ac);
  for(const light of [false,true]){
    const positions=[],indices=[];
    for(const groove of scuffs){
      const start=positions.length/3;
      for(const [j,{x,z,d}] of groove.entries()){
        const top=.048+.29*d;
        if(light)positions.push(x-d,top*.61,z,x-.41*d,top,z);
        else positions.push(x-.41*d,top,z,x+.53*d,.043,z);
        const a=start+2*j;
        if(j)indices.push(a-2,a,a-1,a-1,a,a+1);
      }
    }
    const ribbon=new T.BufferGeometry();
    ribbon.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    ribbon.setIndex(indices);ribbon.computeVertexNormals();
    put(scratches,ribbon,light?lifted:marks);
  }
  const straw=repeated(nest,new T.CylinderGeometry(.16,.33,1,6),tawny,21);
  const scrap=repeated(nest,block,wax,34),flakes=repeated(litter,block,wax,60);
  for(let i=0;i<21;i++)straw.add(-29+Math.cos(i*3.7)*12,1+.25*(i%6),12+Math.sin(i*4)*6,1,8+rnd()*8,1,.2+rnd(),.45+rnd(),1.41+rnd()*.4);
  for(let i=0;i<34;i++)scrap.add(-29+rnd()*24-12,.44,9+rnd()*16,1+rnd()*1.84,.82,.98,0,rnd()*3,rnd()*.3);
  for(let i=0;i<60;i++)flakes.add(-53+rnd()*106,.26,3+rnd()*30,.61+rnd()*1.65,.52,1.37,0,rnd()*3,.24);
  const syrup=mat(0xc37716,{transparent:true,opacity:.79,roughness:.19});
  const drops=repeated(spill,ball,syrup,5);
  drops.add(-38,.3,25,6.3,.87,3.78);
  for(let i=0;i<4;i++)drops.add(-46+6*i,.3,24+Math.sin(i)*5,1.34,.61,1.42);
  const snowy=repeated(bank,ball,mat(night?0xc7dbde:0xedfaff,{roughness:.86}),35);
  for(let i=0;i<35;i++)snowy.add(-93+i*5,2,6+Math.cos(i)*3,10+rnd()*7,7+rnd()*8,10+rnd()*6);
  // Ambient contact occlusion under the cover and at the board's lip.
  const tex=sheet(8,80),c=tex.getContext('2d'),g=c.createLinearGradient(0,0,0,80);
  g.addColorStop(0,'#2a140ce1');g.addColorStop(.42,'#34140544');g.addColorStop(1,'#34140500');
  c.fillStyle=g;c.fillRect(0,0,8,80);
  const shade=new T.MeshBasicMaterial({map:texture(tex),transparent:true,depthWrite:false});
  put(tray,new T.PlaneGeometry(368,23),shade,0,.08,9).rotation.x=-Math.PI/2;
  return (r,f)=>{
    const has=k=>r.signs.includes(k);
    plain.visible=f.landing===106;adapted.visible=!plain.visible;live.visible=!r.example;
    cracks.visible=has('crack');scratches.visible=has('skunk');nest.visible=has('mouse');
    bank.visible=has('frost');spill.visible=has('feed');litter.visible=f.mode==='struggle';
  };
}
function moving(world,high){
  const walking=colony(27),flight=colony(26),hanging=colony(54);
  walking.group.rotation.x=-Math.PI/2;
  for(const pack of [walking,flight,hanging]){
    pack.detail(high);world.add(pack.group);
  }
  const pigment=mat(0xffffff,{roughness:.92}),tints=pelletColors.map(hex=>hex?new T.Color(hex):null);
  const baskets=repeated(world,new T.SphereGeometry(1,10,6),pigment,48);
  // Enable instanced colors on first render, including a quiet entrance.
  baskets.mesh.setColorAt(0,tints[1]);
  const pad=sheet(96,96),ctx=pad.getContext('2d'),g=ctx.createRadialGradient(48,48,3,48,48,47);
  g.addColorStop(0,'#301404a8');g.addColorStop(1,'#33160a00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  const shadow=repeated(world,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:texture(pad),transparent:true,depthWrite:false
  }),112);shadow.mesh.renderOrder=-1;
  const wasp=yellowjacket(world),ants=antTrail(world);
  function count(pack,n){
    pack.group.visible=n>0;
    if(n)pack.finish(n);
  }
  return (f,t,detail)=>{
    let nw=0,na=0,nb=0;
    if(!high)for(const pack of [walking,flight,hanging]){
      if(pack.enhanced!==detail){pack.detail(detail);pack.enhanced=detail}
    }
    baskets.mesh.count=shadow.mesh.count=0;
    for(const q of f.bees){
      const {at,x,y,z,a,phase}=q;
      if(at==='air')flight.place(na++,x,y,z,13,a,phase,false,true);
      else if(at==='board')walking.place(nw++,x,-z,y,13,a,phase);
      else hanging.place(nb++,x,y,z,13,a,phase);
      if(q.load){
        const c=Math.cos(a),s=Math.sin(a);
        for(const d of [-1,1]){
          const r=1.74*c-d*3.01*s,u=1.74*s+d*3.01*c;
          baskets.mesh.setColorAt(baskets.mesh.count,tints[q.load]);
          baskets.add(x+r,y-1.11+(at==='air' ? .29*u : 0),z-u,1.32,.94,.93,0,a);
        }
      }
      if(at==='wall')shadow.add(x+1.08,y-1.14,.41,17,10,1,0,0,a);
      else if(z>-.5&&z<36&&y<38)shadow.add(x+y*.31,.24,z+.66,17,9,1,-Math.PI/2,0,a);
    }
    if(f.wasp)shadow.add(f.wasp.x+5,.27,f.wasp.z+1,19,13,1,-Math.PI/2,0,f.wasp.a);
    count(walking,nw);count(flight,na);count(hanging,nb);
    baskets.mesh.instanceColor.needsUpdate=true;
    baskets.mesh.instanceMatrix.needsUpdate=shadow.mesh.instanceMatrix.needsUpdate=true;
    wasp(f.wasp);ants(f.ants,t);
  };
}
function disposeTree(world){
  const drop=new Set([world.background]);
  world.traverse(o=>{
    if(o.geometry)drop.add(o.geometry);
    if(o.isInstancedMesh)drop.add(o);
    if(o.material)for(const m of [o.material].flat()){
      drop.add(m);
      for(const k of ['map','alphaMap','bumpMap','normalMap','roughnessMap'])if(m[k])drop.add(m[k]);
    }
  });
  for(const d of drop)d?.dispose?.();
}
export function threeEntrance(canvas,h,high){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:high,powerPreference:'low-power'});
  if(!context)throw new Error('Use illustrated entrance.');
  const renderer=new T.WebGLRenderer({canvas,context,antialias:high,alpha:false,powerPreference:'low-power'});
  const world=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.7,850);
  const night=document.documentElement.dataset.theme==='dark';
  const sun=new T.DirectionalLight(night?0xffd89d:0xffefc8,night?1.68:2.08);
  sun.position.set(-72,162,134);
  const fill=new T.DirectionalLight(night?0x9bccff:0xfffcdf,night?1.1:1);
  fill.position.set(95,50,67);
  world.add(sun,fill,new T.HemisphereLight(0xe3fbff,0xf5c193,night ? .92 : 1.33));
  renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.75:1.3));
  const meadow=bokeh(night),ground=group(world),studies=group(world);
  world.background=meadow;
  const studio=sheet(512,384),brush=studio.getContext('2d'),fade=brush.createRadialGradient(260,159,2,246,173,325);
  fade.addColorStop(0,night?'#7e7b57':'#d9c187');fade.addColorStop(.58,night?'#3e5549':'#9c9d75');
  fade.addColorStop(1,night?'#13332f':'#385549');brush.fillStyle=fade;brush.fillRect(0,0,512,384);
  const shade=texture(studio);
  let setup,crowd,display,subject;
  function specimen(key){
    if(!key||subject===key)return;
    if(display){display.removeFromParent();disposeTree(display)}
    display=group(studies);subject=key;
    if(key==='worker'){
      const {bee,animate}=articulateWorker(largeBeeHD(0),high);
      bee.scale.setScalar(13/3.96);display.add(bee);animate(.64);
    }else if(key==='wasp')yellowjacket(display,true)({study:true,x:0,y:0,z:0,a:0,phase:.72});
    else antTrail(display,true)([{x:0,y:0,z:0,a:0}],.28);
  }
  try{setup=board(ground,h,night);crowd=moving(ground,high)}
  catch(e){disposeTree(world);renderer.dispose();renderer.forceContextLoss();throw e}
  let width=0,height=0;
  function draw(w,b,s,r,f,view){
    if(w!==width||b!==height){
      width=w;height=b;renderer.setSize(w,b,false);
    }
    const {eye,span,rad}=view;
    camera.aspect=w/b;camera.fov=360/Math.PI*Math.atan(span/(2*rad));
    camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(s.x,s.y,s.z);camera.updateProjectionMatrix();
    ground.visible=!s.study;studies.visible=!!s.study;
    world.background=s.study?shade:meadow;
    if(s.study)specimen(s.study);
    else{setup(r,f);crowd(f,s.time,s.zoom>1.6)}
    renderer.render(world,camera);
  }
  return {mode:high?'3D • high':'3D • light',draw,dispose(){
    (world.background===shade?meadow:shade).dispose();disposeTree(world);renderer.dispose();renderer.forceContextLoss();
  }};
}

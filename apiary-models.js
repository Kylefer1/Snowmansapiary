/* Apiary Defense · Snowman's Apiary · Kyle Fer
 * Reusable 3D models, constructed once and posed for each actor in the scene.
 * +Y is up. The insects face -X, the snowman looks towards +Z. */
import * as T from './vendor/three-0.170.0.min.js';

export const PI=Math.PI, TAU=PI*2;
export function seeded(n){
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
}
export function paint(w,h,fn){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 fn(c.getContext('2d'),w,h);
 const map=new T.CanvasTexture(c);
 map.colorSpace=T.SRGBColorSpace;
 return map;
}

function textures(){
 const rng=seeded(37);
 const snow=paint(256,256,(c,w,h)=>{
  const pix=c.createImageData(w,h);
  for(let i=0;i<pix.data.length;i+=4){
   const l=252-Math.round(32*rng()*rng());
   pix.data.set([l-6,l-2,l,255],i);
  }
  c.putImageData(pix,0,0);
 });
 const knit=paint(512,128,(c,w,h)=>{
  c.fillStyle='#988680';c.fillRect(0,0,w,h);
  c.lineCap='round';
  for(let x=-8;x<w;x+=12)for(let y=-10;y<h+10;y+=8){
   for(const dir of [-1,1]){
    c.strokeStyle='#80665a';c.lineWidth=6;
    c.beginPath();c.moveTo(x+dir*5,y);c.lineTo(x+dir*2,y+7);c.stroke();
    c.strokeStyle=rng()<.5?'#fff2e7':'#e3dad6';c.lineWidth=4;
    c.beginPath();c.moveTo(x+dir*5,y);c.lineTo(x+dir*2,y+5);c.stroke();
   }
  }
 });
 const pin=paint(256,256,c=>{
  c.fillStyle='#164135';c.fillRect(0,0,256,256);
  c.strokeStyle='#ffdd87';c.lineWidth=8;c.beginPath();c.arc(128,128,114,0,TAU);c.stroke();
  for(const s of [-1,1]){
   c.beginPath();c.ellipse(128+s*52,113,23,47,s*.82,0,TAU);c.stroke();
   c.beginPath();c.moveTo(128,81);c.lineTo(128+s*23,46);c.stroke();
  }
  c.fillStyle='#ffdd87';
  c.beginPath();c.arc(128,86,21,0,TAU);c.fill();
  c.beginPath();c.ellipse(128,153,30,43,0,0,TAU);c.fill();
  c.fillStyle='#164135';c.fillRect(96,130,64,11);c.fillRect(96,156,64,11);
 });
 const shell=paint(192,128,(c,w,h)=>{
  c.fillStyle='#f8f9fa';c.fillRect(0,0,w,h);
  for(let j=-2;j<h+10;j+=8)for(let i=0;i<w;i+=8){
   c.fillStyle='rgba(50,53,79,'+(.1+rng()*.2)+')';
   c.beginPath();c.ellipse(i+(j%16),j,1.2,1.9,0,0,TAU);c.fill();
  }
 });
 const frost=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [v,a] of [[0,.85],[.25,.69],[.5,.42],[.75,.17],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 return {snow,knit,pin,shell,frost};
}

// A small palette and shared shapes keep a whole wave down to a few dozen batches.
export function workshop(wood){
 const maps=textures();
 const phong=(shininess,extra)=>new T.MeshPhongMaterial({shininess,specular:0x525458,...extra});
 const mat={
  satin:phong(24,{specular:0x292521}),
  soft:phong(7,{specular:0x171616}),
  gloss:phong(65,{specular:0x999ca1}),
  iron:phong(32,{specular:0xb4c3ce}),
  snow:phong(25,{map:maps.snow,bumpMap:maps.snow,bumpScale:1.8,emissive:0x182936}),
  knit:phong(6,{map:maps.knit,bumpMap:maps.knit,bumpScale:.6}),
  badge:phong(38,{map:maps.pin}),
  shell:phong(46,{map:maps.shell,bumpMap:maps.shell,bumpScale:.7,specular:0x81bac5}),
  wood:phong(9,{map:wood,bumpMap:wood,bumpScale:.8,specular:0x382920}),
  wing:phong(34,{transparent:true,opacity:.67,side:T.DoubleSide,depthWrite:false,specular:0x89a6bf}),
  light:new T.MeshBasicMaterial(),
  shade:new T.MeshBasicMaterial({map:maps.frost,transparent:true,opacity:.71,depthWrite:false}),
  haze:new T.MeshBasicMaterial({map:maps.frost,transparent:true,opacity:.35,depthWrite:false})
 };
 const geo={
  ball:new T.SphereGeometry(1,16,11),
  small:new T.SphereGeometry(1,10,7),
  speck:new T.SphereGeometry(1,6,4),
  pin:new T.CylinderGeometry(1,1,1,5),
  barb:new T.CylinderGeometry(.035,1,1,6),
  dot:new T.SphereGeometry(1,8,6),
  fine:new T.SphereGeometry(1,40,28),
  block:new T.BoxGeometry(),
  cyl:new T.CylinderGeometry(1,1,1,22),
  pipe:new T.CylinderGeometry(1,1,1,7),
  cone:new T.CylinderGeometry(.03,1,1,14),
  taper:new T.CylinderGeometry(.63,1,1,14),
  ring:new T.TorusGeometry(1,.084,7,34),
  band:new T.TorusGeometry(1,.232,10,45),
  disk:new T.CircleGeometry(1,32),
  plane:new T.PlaneGeometry(),
  coal:new T.DodecahedronGeometry(1,0)
 };
 // Slightly uneven, hand-packed silhouette. The displacement is continuous at the seam.
 const packed=geo.fine.clone(),p=packed.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const f=1+.014*Math.sin(7*x+3*y)*Math.cos(z*5-y*4)+.008*Math.sin(11*z+9*y+9*x);
  p.setXYZ(i,x*f,y*f,z*f);
 }
 packed.computeVertexNormals();geo.packed=packed;
 // A guard might be 14 pixels across during play. Use fewer triangles
 // here, keeping the articulated parts and the full model in the manual.
 geo.ball.preview=geo.small;geo.dot.preview=geo.speck;
 geo.fine.preview=geo.small;geo.pipe.preview=geo.pin;geo.cone.preview=geo.barb;
 const colors=new Map();
 function tint(node,color){
  if(!colors.has(color))colors.set(color,new T.Color(color));
  node.ink=colors.get(color);return node;
 }
 function group(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const g=new T.Object3D();
  g.position.set(x,y,z);g.rotation.set(rx,ry,rz);
  if(parent)parent.add(g);
  return g;
 }
 function part(parent,shape,finish,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const a=group(parent,x,y,z,rx,ry,rz);
  a.shape=geo[shape];a.finish=mat[finish];
  if(!a.shape||!a.finish)throw Error('Unknown part '+shape+'/'+finish);
  a.scale.set(w,h,d);
  return tint(a,color);
 }
 function ball(g,c,x,y,z,w,h=w,d=w,m='satin',shape='ball'){
  return part(g,shape,m,c,x,y,z,w,h,d);
 }
 function box(g,c,x,y,z,w,h,d,m='satin'){
  return part(g,'block',m,c,x,y,z,w,h,d);
 }
 function tube(g,c,x,y,z,r,h,m='satin',shape='cyl'){
  return part(g,shape,m,c,x,y,z,r,h,r);
 }
 const up=new T.Vector3(0,1,0),axis=new T.Vector3();
 function rod(parent,c,start,end,r,finish='soft',shape='pipe'){
  const [x,y,z]=start,[u,v,w]=end;
  axis.set(u-x,v-y,w-z);
  const a=tube(parent,c,(x+u)/2,(y+v)/2,(z+w)/2,r,axis.length(),finish,shape);
  a.quaternion.setFromUnitVectors(up,axis.normalize());return a;
 }
 function cord(parent,c,points,r,m='soft'){
  for(let i=1;i<points.length;i++)rod(parent,c,points[i-1],points[i],r,m);
 }
 function badge(parent,x,y,z,r){
  const b=group(parent,x,y,z);
  tube(b,0xf4b846,0,0,-.4,r*1.08,.85,'iron').rotation.x=PI/2;
  part(b,'disk','badge',0xffffff,0,0,.08,r,r,1);
  return b;
 }
 return {mat,geo,maps,tint,group,part,ball,box,tube,rod,cord,badge};
}

// Only animation pivots change from one frame to the next. Bind each piece to its
// GPU batch once, and update the per-instance transform without cloning the model.
export function batches(scene,capacity=128){
 const bins=new Map();
 function makeBin(a,geometry){
  const b={geometry,material:a.finish,len:0,capacity};
  allocate(b);return b;
 }
 function allocate(b){
  const prev=b.mesh;
  const mesh=new T.InstancedMesh(b.geometry,b.material,b.capacity);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  mesh.receiveShadow=!b.material.transparent;
  mesh.castShadow=mesh.receiveShadow&&!b.material.isMeshBasicMaterial;
  if(prev){
   mesh.instanceMatrix.array.set(prev.instanceMatrix.array);
   if(prev.instanceColor){
    mesh.setColorAt(0,new T.Color());
    mesh.instanceColor.array.set(prev.instanceColor.array);
   }
   scene.remove(prev);prev.dispose();
  }
  mesh.count=0;scene.add(mesh);b.mesh=mesh;
 }
 function pack(a,small){
  if(!a.visible)return;
  if(a.shape){
   const geometry=small&&a.shape.preview||a.shape;
   const key=geometry.id*65536+a.finish.id;
   let b=bins.get(key);
   if(!b){b=makeBin(a,geometry);bins.set(key,b);}
   if(b.len>=b.capacity){b.capacity*=2;allocate(b);}
   const i=b.len++;
   b.mesh.setMatrixAt(i,a.matrixWorld);
   b.mesh.setColorAt(i,a.ink);
  }
  for(const c of a.children)pack(c,small);
 }
 return {
  add(a,small=false){
   if(!a.prepared){
    // All moving joints are groups. Mesh pieces are rigid within them.
    a.traverse(node=>{
     if(node!==a&&node.shape&&!node.dynamic){node.updateMatrix();node.matrixAutoUpdate=false;}
    });
    a.prepared=true;
   }
   a.updateMatrixWorld(true);
   pack(a,small);
  },
  flush(){
   for(const b of bins.values()){
    const mesh=b.mesh;mesh.count=b.len;
    if(b.len){
     for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(0,b.len*attr.itemSize);attr.needsUpdate=true;
     }
    }
    b.len=0;
   }
  },
  dispose(){for(const b of bins.values()){scene.remove(b.mesh);b.mesh.dispose();}bins.clear();}
 };
}

// Snowman's hat, scarf, face, and two jointed throwing arms share one rig.
export function snowman(k){
 const {part,ball,box,tube,group,rod,cord,badge}=k;
 const root=group(),body=group(root,0,42,0),chest=group(body,0,48,1),head=group(chest,0,47,0);
 const white=0xfeffff,black=0x18202b,copper=0xf1a43e,gold=0xffd170,red=0xcf2629,brown=0x613321;
 ball(body,white,0,0,0,46,44,45,'snow','packed');
 ball(chest,white,0,0,0,36,36,36,'snow','packed');
 ball(head,white,0,0,0,28.5,27,28,'snow','packed');
 // The face follows the aim separately from the torso.
 for(const s of [-1,1]){
  const x=10.1*s;
  ball(head,0xffb199,x*1.68,-4,21.5,6.5,4.2,1.8,'soft').rotation.y=s*.56;
  ball(head,black,x,6,25,3.25,4.5,3,'gloss');
  ball(head,0xf7ffff,x-1.2,7.6,27.7,1.12,1.1,.85,'light','dot');
  cord(head,0x44302a,[[s*5.6,13.1,24.25],[s*10,14.7,22.2],[s*15,13,19.8]],1.13);
 }
 const carrot=group(head,.5,1,24,-.07,.19,0);
 rod(carrot,0xff6e12,[0,0,0],[0,0,25],5.5,'satin','cone');
 for(const i of [1,4,7,13,15]){
  const r=(1-i/25)*5.5;
  part(carrot,'ring','soft',i%2?0xce4c0c:0xff9632,0,0,i,r,r,.9);
 }
 for(let i=-3;i<=3;i++){
  const x=i*4.2,y=-9.4+i*i*.54;
  ball(head,black,x,y,Math.sqrt(28*28-x*x-y*y),1.58,1.75,1.8,'gloss','coal').rotation.z=i;
 }
 for(const [parent,y,z] of [[chest,4,36],[chest,-13,33],[body,13,43],[body,-5,45]]){
  const button=ball(parent,black,0,y,z,4.1,4.1,2.1,'gloss','coal');
  button.rotation.z=y;
  for(const s of [-1,1])ball(parent,0xbb9b6a,s*1.2,y,z+1.95,.62,.64,.5,'soft','dot');
 }
 const hat=group(head,0,18,0,-.08,0,.14);
 tube(hat,0x111826,0,.1,0,35,3.5,'satin');
 part(hat,'ring','satin',0x263043,0,.2,0,33.5,33.5,18,PI/2);
 tube(hat,black,0,16,0,23.8,31,'soft');
 tube(hat,0x354053,0,31.5,0,24.6,2,'satin');
 tube(hat,0x90201c,0,8,0,24.6,11,'knit');
 for(const y of [3,13])tube(hat,copper,0,y,0,24.8,1.55,'iron');
 badge(hat,-5,9,24.4,7.1).rotation.y=-.2;
 ball(hat,white,-10,32.7,-4,16,2.1,13,'snow','packed');
 for(let i=0;i<4;i++)ball(hat,white,-23+4*i,2.4,18+i,5,1.6,4,'snow');
 // Textured scarf with stitched borders, tails, tassels and an enamel apiary pin.
 const scarf=group(chest,0,18.5,0,-.13,0,-.07);
 for(let j=-1;j<=1;j++)part(scarf,'band','knit',j===0?0xe13e25:red,0,j*5,0,30.5,30.5,26,PI/2);
 for(const y of [-8,7])part(scarf,'ring','knit',gold,0,y,0,34,34,13,PI/2);
 const knot=group(scarf,-20,0,27,0,-.51,0),tails=[];
 for(let j=0;j<2;j++){
  const tail=group(knot,0,-3,0,.16,0,j?-.12:-.73);
  tails.push(tail);
  const len=40-j*9;
  box(tail,red,0,-len/2,3,14,len,4,'knit');
  for(const y of [-len+3,-len+9])box(tail,gold,0,y,3,14.2,2,4.2,'knit');
  for(let i=0;i<7;i++)rod(tail,i%2?gold:red,[i*2-6,-len,4],[i*2.4-7.2,-len-6-i%3,4],.99,'knit');
 }
 ball(knot,0xb42220,0,0,4,11,11,10,'knit');
 badge(knot,0,.5,14,6);
 function arm(s){
  const pivot=group(chest,s*26,0,0,0,0,.4*s);
  rod(pivot,brown,[0,0,0],[s*21,3,4],3,'soft','taper');
  rod(pivot,brown,[s*13,2,3],[s*17,11,5],1.45,'soft','taper');
  const elbow=group(pivot,s*21,3,4,0,0,s*.43);
  rod(elbow,brown,[-s*2,0,0],[s*22,-2,3],2.55,'soft','taper');
  for(const [h,z] of [[-7,2],[8,1],[0,7]])rod(elbow,brown,[s*15,-2,2],[s*25,h,z],1.5,'soft','taper');
  const palm=group(elbow,s*19,-1,2);
  tube(palm,red,-s*5,0,0,5.6,5,'knit').rotation.z=PI/2;
  tube(palm,gold,-s*6,0,0,5.64,1.8,'knit').rotation.z=PI/2;
  ball(palm,red,s*2,0,0,8,6,6.2,'knit');
  ball(palm,red,0,4,4,5,3.5,3.5,'knit');
  return {pivot,elbow,palm};
 }
 const left=arm(-1),right=arm(1);
 const ammo=ball(right.palm,white,6,8,2,10,10,10,'snow','packed');
 ammo.dynamic=true;
 const brush=group(right.palm,3,4,0);
 rod(brush,brown,[-12,0,0],[27,0,0],2.9,'wood');
 box(brush,0xe7a24e,27,-1,0,19,6,10,'wood');
 box(brush,0x7b4533,27,-3,0,19.5,2,10.2);
 for(let i=0;i<15;i++){
  const x=18+i*1.3;
  rod(brush,i%3===0?0xc38a42:0xffcf77,[x,-4,i%3-1],[x+(i-7)*.27,-17+i%2,i%3-1],1.5);
 }
 function pose(t,aim,flash=0,charge=0,brushing=false,walking=0){
  body.rotation.z=Math.sin(t*11)*walking*.085;
  chest.rotation.z=.022*Math.sin(t*2.3)-flash*.18;
  chest.position.y=48+Math.cos(t*2)*.82;
  head.rotation.y=.32+.08*Math.sin(t*1.4);
  head.rotation.x=brushing?.33:aim*.34+.04*Math.cos(t*1.8);
  head.rotation.z=.06*Math.sin(t*1.1);
  left.pivot.rotation.z=.4+Math.sin(t*1.9)*.14-flash*.6;
  left.elbow.rotation.z=-.45+flash*.25;
  right.pivot.rotation.z=brushing?-.09+Math.sin(t*19)*.27:.45+charge*.23-flash*.44-aim*.31;
  right.elbow.rotation.z=brushing?-.25:.68+charge*.15-flash*.46;
  right.pivot.rotation.y=brushing?-.16:.24;
  right.palm.rotation.z=brushing?.12:0;
  ammo.visible=!brushing&&flash<.15;
  ammo.scale.setScalar((9+charge*6)*Math.max(.01,1-flash/.15));
  brush.visible=brushing;
  tails[0].rotation.z=-.65+Math.sin(t*2.6)*.11;
  tails[1].rotation.z=-.13+Math.sin(t*3)*.075;
 }
 pose(0,0);
 return {root,pose,ammo};
}

export function hive(k){
 const {group,ball,box,part,rod,tint,badge}=k;
 const root=group(),stack=group(root),stand=group(root),reinforcement=group(stack),snow=group(stack),damage=group(stack);
 const dark=0x4d2b20,iron=0x506064,light=0xb4c7c7;
 // A stand, screened entrance, stacked timber boxes, finger joints, metal lid.
 for(const x of [-26,26]){
  box(stand,0xa07451,x,5,0,7,10,41,'wood');
  box(stand,0x75492b,x,1,0,8,2,45,'wood');
 }
 box(stack,0xb88762,0,12,3,75,5,54,'wood');
 box(stack,dark,0,15,1,62,3,43);
 box(stack,0x201411,0,16,23,45,3,1.4);
 const trim=[];
 for(let i=0;i<3;i++){
  const y=25+i*16;
  box(stack,i===2?0xffde99:0xffca75,0,y,0,68,15.4,41,'wood');
  box(stack,0x995325,0,y-7.6,0,68.5,1.3,41.4,'wood');
  // Recessed handles with a raised lip.
  box(stack,dark,0,y,20.65,21,3,.6);
  box(stack,0xedb261,0,y+1.8,21.25,23,1.7,1.4,'wood');
  for(const x of [-1,1]){
   for(let j=0;j<2;j++)box(stack,0xa46132,32*x,y-4+j*8,20.65,4.3,3,.75,'wood');
   ball(stack,iron,26*x,y+3,21,.89,.89,.65,'iron','dot');
   box(stack,dark,x*34.2,y,-1,1,3,14,'wood');
  }
 }
 badge(stack,0,41,21.4,6.4);
 for(const y of [19,62])trim.push(box(stack,0xffc240,0,y,0,69,3,42));
 for(const x of [-24,24]){
  box(reinforcement,iron,x,39,0,5,56,42.3,'iron');
  for(const y of [19,34,48,63])ball(reinforcement,light,x,y,21.4,1.4,1.4,1,'iron','dot');
 }
 box(stack,0x41302a,0,66,0,73,3,47);
 box(stack,iron,0,68,0,77,4,49,'iron');
 box(stack,light,0,70,0,78,2,50,'iron');
 for(const x of [-37.5,37.5])box(stack,0xd9e4e0,x,71,0,2,1.4,49,'iron');
 box(snow,0xf4faff,0,72,0,75,3,47,'snow');
 for(const x of [-28,-7,11,30])ball(snow,0xffffff,x,73,6,12,3,16,'snow');
 for(let i=0;i<5;i++)rod(damage,dark,[17+i,60-i*7,21],[25-i,50-i*7,21],1);
 function pose(id,health,walls,winter){
  for(const band of trim)tint(band,[0x389b99,0xe44727,0x4773b0][id]);
  reinforcement.visible=!!walls;
  snow.visible=winter;damage.visible=health<.4;
  stand.visible=health>0;
  stack.position.y=health>0?0:-8;
  stack.rotation.z=health>0?0:-.22;
  stack.scale.y=health>0?1:.47;
 }
 pose(0,1,0,false);return {root,pose};
}

export function vaporizer(k){
 const {group,ball,box,part,rod,tube}=k;
 const root=group();
 box(root,0x2b393a,0,4,0,43,7,28);
 box(root,0xbe4432,0,7,0,44,2,29);
 box(root,0x3c4b52,-4,19,0,25,24,24,'iron');
 tube(root,0xc8d0ca,11,23,0,10,32,'iron');
 for(const y of [11,15,19,33,37])tube(root,0x6d7777,11,y,0,11,2,'iron');
 rod(root,0xb88840,[11,37,0],[26,46,0],4.7,'iron','taper');
 rod(root,0x353337,[26,46,0],[31,47,0],3.8,'iron');
 box(root,0x131d1e,-6,23,12,16,9,1.7);
 box(root,0x92ffc7,-6,23,13,11,4,1.3,'light');
 ball(root,0xed4723,-7,13,13,2.7,2.7,1.5,'gloss');
 for(let i=0;i<2;i++)rod(root,0x3d3331,[-15,20,i*14-7],[-26,32,i*14-7],2);
 rod(root,0x884528,[-26,32,-10],[-26,32,10],3,'wood');
 return {root};
}

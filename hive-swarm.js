/* Snowman's Apiary | Kyle Fer. Shared swarm choreography for both views. */
import {clamp,random,smooth,flatBee,sheet} from './hive-art.js?v=field1';

export const story=[
 ['A stop on a branch','In a typical spring swarm, the old queen leaves with a group of workers. They gather around her on a branch while they look for a new place to live.','The colony splits. Bees and developing brood stay behind in the original hive.','Watch the scouts'],
 ['House hunting','Look for the scouts flying out of the cluster. A scout checks a hollow tree, then comes back and dances to tell other workers where to look.','Several sites can be in the running. A roomy, dry cavity with a small entrance is a good find.','Take flight'],
 ['The swarm lifts off','Once enough scouts have gathered at a promising site, the swarm gets ready to fly. Watch workers stream out toward the tree.','The queen travels with the swarm. Experienced scouts help the group find its way.','See the new nest'],
 ['A new home','Bees gather at the entrance and move inside. Workers build fresh wax comb so the colony has room for brood and food.','In Hive Migration you steer the queen through a guarded flight. In a real swarm the workers do the house hunting.','Back to the tour']
];

const rnd=random(254);
const flock=Array.from({length:176},(_,i)=>{
 const a=i*2.39996,r=Math.sqrt(i/176),dx=Math.cos(a)*r,dy=Math.sin(a)*r,dz=Math.sqrt(1-r*r)*(i%3===0?-.9:1);
 return {x:-1.89+dx*(.66+.2*dy),y:.262+dy*.94,z:dz*.516,
   angle:rnd()*6.28,spin:rnd()*6.28,r:rnd(),lift:rnd()*2-1,depth:rnd()*2-1};
});
const leafRng=random(45);
const leaves=Array.from({length:32},(_,i)=>{
 const side=i<16?-1:1;
 return [side*(2.5+(leafRng()-.5)*2.86),1.41+leafRng()*.76,leafRng()*.9-.5,side*(.2+leafRng()*.91),leafRng()>.56?0x628137:0x91a744];
});
const twigs=[
 [-3.7,1.53,-2.15,1.17,.19],[-2.15,1.17,-.78,1.22,.14],[-1.34,1.19,-.67,1.85,.064],
 [-2.95,1.34,-2.34,2.04,.09],[2.55,1.19,1.24,1.81,.22],[2.09,1.33,1.86,2.13,.14],
 [2.4,1.4,3.85,1.65,.15],[2.79,1.46,3.44,2.1,.12]
];
const browns=[0x764125,0x946239,0x78431f,0x815131,0x512915];
const striations=Array.from({length:35},(_,i)=>[2.54+(i%18-9)*.08,.02+rnd()*.92,.012+rnd()*.023,browns[i%5]]);
const hole={x:2.15,y:.05};
export function swarmPose(i,step,t,still){
 const v=flock[i],p=v.spin+t*2.6,scout=i<7;
 let x=v.x,y=v.y,z=v.z,a=v.angle,flying=false;
 const u=still?.6:t;
 if(step===1&&scout){
   const q=still?(i+1)/8:(1-Math.cos(.97*u+i*2.41))/2;
   x=-1.6+q*3.68;
   y=(1-q)*.24+.41*Math.sin(q*6.28+i*.8)+.11*Math.sin(p*2);
   z=.65+.35*Math.sin(p);a=Math.sin(.97*u+i*2.41)>0?3.1:0;flying=true;
 }
 if(step===2){
   const flight=still?.57:clamp(u/5.2,0,1);
   const q=still?v.r:smooth((flight-.37*(scout?0:v.r))/.63);
   const disperse=Math.sin(q*Math.PI);
   x=v.x+(hole.x-v.x)*q+disperse*.15*Math.sin(p+v.angle);
   y=v.y*(1-q)+hole.y*q+disperse*(v.lift*1.02+.14*Math.sin(p*1.32))+.23*q*Math.sin(v.angle);
   z=v.z+.6*q+.49*disperse*v.depth;
   a=Math.PI+Math.sin(p+v.angle)*.44;flying=q>.002;
   if(!still&&u>5.2&&i>24)return null;
   if(!still&&u>5.2&&i<=24){
     x=hole.x-.53*v.r+.19*Math.sin(p);y=hole.y+.55*v.lift+.18*Math.sin(p*1.4);z=.53;
   }
 }
 if(step===3){
   if(i>34)return null;
   const q=still?v.r:((t*.17+v.r)%1);
   x=hole.x-.06-1.44*(1-q)+.12*Math.sin(p);y=hole.y+(1-q)*(.88*v.lift+.2*Math.cos(p*1.7));z=.59+.12*Math.sin(p);
   a=Math.PI+.55*Math.sin(p);flying=true;
 }
 return {x,y,z,a,flying,size:scout ? .226 : .167+.034*v.r,phase:v.angle+32*t};
}
const color=hex=>'#'+hex.toString(16).padStart(6,'0');
export function flatSwarm(g,step,t,still){
 g.save();g.scale(54,-54);
 function oval(x,y,r,s,a,c){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,s,a,0,2*Math.PI);g.fill();
 }
 function line(x,y,X,Y,r,c){
   g.strokeStyle=c;g.lineCap='round';g.lineWidth=2*r;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
 }
 line(2.64,-4,2.5,4,.85,'#80512e');
 for(const [x,y,r,c] of striations)line(x,-3.6,x-.08,1.25+y,r,color(c));
 for(const [x,y,X,Y,r] of twigs)line(x,y,X,Y,r,'#755036');
 for(const [x,y,,a,c] of leaves)oval(x,y,.33,.156,a,color(c));
 oval(hole.x,hole.y,.36,.52,.14,'#c59755');oval(hole.x,hole.y,.256,.42,.14,'#2c190e');
 const core=step<2?1:step===3?0:still ? .25 : 1-smooth(t/2.74);
 if(core>.01)oval(-1.89,1.17-.895*core,.54*core,.901*core,0,'#543318');
 g.scale(1,-1);
 for(let i=0;i<flock.length;i++){
  const b=swarmPose(i,step,t,still);
  if(b)flatBee(g,b.x,-b.y,b.size,-b.a,false,b.flying?5*Math.cos(b.phase):0);
 }
 g.restore();
}

// Bark ridges, leaf veins and the tightly packed inner layer of a swarm are
// painted once. Only the outer workers need articulated, moving geometry.
function illustration(T,w,h,draw){
 const image=sheet(w,h);draw(image.getContext('2d'),w,h);
 const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}
function barkArt(g,w,h){
 const rng=random(1939);
 g.fillStyle='#865a39';g.fillRect(0,0,w,h);g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<1020;i++){
   const x=rng()*w,y=rng()*h,wide=i<260?3+rng()*22:.63+rng()*3,run=14+rng()*170;
   const dx=(rng()-.51)*32;
   for(const shift of [-w,0,w]){
     if(shift<0&&x<w-50||shift>0&&x>50)continue;
     for(const v of [0,-h]){
       if(v<0&&y+run<h-8)continue;
       g.beginPath();g.moveTo(x+shift,y+v);
       for(let j=1;j<=6;j++){
         const t=j/6;
         g.lineTo(x+shift+dx*t+Math.sin(y+t*4)*6+Math.sin(j*473+x)*3,y+v+t*run);
       }
       g.strokeStyle=i%3?'#351e155f':'#e7aa7479';g.lineWidth=wide;g.stroke();
       g.strokeStyle=i%3?'#170f0d66':'#deb7834b';g.lineWidth=wide*.21;g.stroke();
     }
   }
 }
 for(let n=0;n<32000;n++){
   g.fillStyle=n%2?'#1412114c':'#ffda9952';
   g.fillRect(rng()*w,rng()*h,rng()*2+.3,1+rng()*5);
 }
 for(let n=0;n<38;n++){
   const x=rng()*w,y=rng()*h;
   for(let i=0;i<38;i++){
     g.fillStyle=i%2?'#bdc5976a':'#49553478';
     g.beginPath();g.ellipse(x+Math.sin(i*117)*rng()*18,y+Math.sin(i*21)*rng()*21,1+rng()*3,1+rng()*5,.3,0,Math.PI*2);g.fill();
   }
 }
}
function leafArt(g,w,h){
 const rng=random(395),tone=g.createLinearGradient(0,0,0,h);
 for(const [p,c] of [[0,'#687634'],[.43,'#98a93e'],[.499,'#c3c454'],[.505,'#737d30'],[1,'#7f9633']])tone.addColorStop(p,c);
 g.fillStyle=tone;g.fillRect(0,0,w,h);
 for(let i=0;i<13;i++)for(const sign of [-1,1]){
   const x=6+i*17;
   g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+32,64+sign*16,x+76,64+sign*67);
   g.strokeStyle='#e9e38f83';g.lineWidth=1.7;g.stroke();
 }
 for(let j=0;j<3000;j++){g.fillStyle=j%2?'#d3e3954f':'#59623b63';g.fillRect(rng()*w,rng()*h,1,1.9);}
}
function grove(T,group){
 const bark=illustration(T,512,768,barkArt),twig=bark.clone();
 twig.repeat.set(.5,.92);twig.needsUpdate=true;
 const wood=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.043,roughness:.94});
 const grain=new T.MeshStandardMaterial({map:twig,bumpMap:twig,bumpScale:.027,roughness:.88});
 const rnd=random(47112);
 const trunk=new T.CylinderGeometry(.806,1.147,10,80,65);
 function radius(a,y){return .985-.034*y+.016*Math.sin(18*a+1.65*y)+.012*Math.cos(a*27-.43*y)+.03*Math.sin(5*a+.67*y);}
 function trunkAt(a,y,add=0){
   const r=radius(a,y)+add;
   return [2.66+.082*Math.sin(y)+Math.sin(a)*r,y,-.48+r*Math.cos(a)];
 }
 const verts=trunk.attributes.position;
 for(let i=0;i<verts.count;i++){
   const x=verts.getX(i),z=verts.getZ(i),y=verts.getY(i);
   if(x||z)verts.setXYZ(i,...trunkAt(Math.atan2(x,z),y));
 }
 trunk.computeVertexNormals();
 const tree=new T.Mesh(trunk,wood);tree.castShadow=tree.receiveShadow=true;group.add(tree);
 // The entrance follows the curve of the trunk. Raised concentric knots
 // and an irregular lip shade the dark inner opening.
 const rim=new T.PlaneGeometry(1,1,72,8),p=rim.attributes.position,shades=[];
 const y0=hole.y,a0=-.545;
 const colors=[0x1a1010,0x1b110a,0x201208,0x241306,0x482612,0xa56b32,0xd0a05c,0x724525,0x502f1e];
 for(let i=0;i<p.count;i++){
   const row=Math.floor(i/73),a=i%73*Math.PI*2/72,jog=1+.051*Math.sin(a*5)+.028*Math.cos(a*11),r=[.009,.4,.63,.747,.8,.849,.879,.96,1.07][row]*jog;
   const y=y0+.499*r*Math.cos(a),extra=[.026,.032,.036,.044,.079,.123,.121,.08,.019][row];
   p.setXYZ(i,...trunkAt(a0+r*Math.sin(a)*.377-.047*y,y,extra));
   const col=new T.Color(colors[row]).multiplyScalar(.75+.35*rnd()+.18*Math.cos(a));shades.push(col.r,col.g,col.b);
 }
 rim.setAttribute('color',new T.Float32BufferAttribute(shades,3));rim.computeVertexNormals();
 const burr=new T.Mesh(rim,new T.MeshStandardMaterial({vertexColors:true,bumpMap:bark,bumpScale:.025,side:T.DoubleSide,roughness:.97}));
 group.add(burr);
 const V=(...v)=>new T.Vector3(...v);
 const stem=new T.CylinderGeometry(.45,1,1,10,3);
 const plant=[],upright=V(0,1,0),d=new T.Object3D();
 function branch(start,end,r){
   const a=V(...start),b=V(...end),v=b.clone().sub(a);
   d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(upright,v.clone().normalize());d.scale.set(r,v.length()+r*.38,r);
   d.updateMatrix();plant.push(d.matrix.clone());
 }
 const foliage=[],tints=[];
 function sprig(x,y,z,spin,growth){
   for(let j=0;j<5;j++){
     const angle=spin+Math.sin(j*2.4)*.894+(rnd()-.5)*.927,sz=growth*(.39+rnd()*.53);
     d.position.set(x+(rnd()-.5)*.16,y+(rnd()-.5)*.07,z+(rnd()-.5)*.18);
     d.scale.set(sz,sz*(.27+rnd()*.18),sz);
     d.rotation.set((rnd()-.5)*1.63,(rnd()-.5)*1.5,angle,'ZXY');d.updateMatrix();
     foliage.push(d.matrix.clone());tints.push(new T.Color([0xfff8b8,0xedffc5,0xb5cb86,0x99bc94,0xb0c676][j]));
   }
 }
 const main=[
   [[-5,1.63,-.14],[-3.22,1.37,-.12],.235],
   [[-3.22,1.37,-.12],[-2.14,1.19,-.1],.166],
   [[-2.14,1.19,-.1],[-1.25,1.21,-.08],.111],
   [[-1.25,1.21,-.08],[-.64,1.41,-.052],.061],
   [[-3.25,1.37,-.12],[-2.3,2.04,-.26],.105],
   [[2.43,1.14,-.63],[1.32,1.65,-.56],.249],
   [[1.32,1.65,-.56],[.47,1.93,-.31],.128],
   [[2.42,1.36,-.35],[3.95,1.71,-.2],.195]
 ];
 for(const [start,end,r] of main){
   branch(start,end,r);
   const spin=Math.atan2(end[1]-start[1],end[0]-start[0]);
   sprig(...end,spin,.57);
   for(let j=0;j<3;j++){
     const a=V(...start).lerp(V(...end),.21+.319*j).toArray(),angle=spin+(start[0]<0?-1:1)*((j-1)*.485+.79);
     const b=[a[0]+Math.cos(angle)*.599,Math.max(1.31,a[1]+Math.sin(angle)*.628),a[2]+(rnd()-.5)*.72];
     branch(a,b,.039);sprig(...b,angle,.808);
   }
 }
 const branches=new T.InstancedMesh(stem,grain,plant.length);
 plant.forEach((m,i)=>branches.setMatrixAt(i,m));branches.castShadow=branches.receiveShadow=true;
 group.add(branches);
 const leaf=new T.PlaneGeometry(1,1,22,4),v=leaf.attributes.position,leafMap=illustration(T,256,128,leafArt);
 for(let i=0;i<v.count;i++){
   const x=v.getX(i)+.5,t=v.getY(i),lobe=Math.sin(Math.PI*x)**.76;
   v.setXYZ(i,x,lobe*t*(i%2?.94:1),.18*lobe-.187*x+.09*Math.abs(t)*lobe);
 }
 leaf.computeVertexNormals();
 const canopy=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({map:leafMap,bumpMap:leafMap,bumpScale:.014,roughness:.79,side:T.DoubleSide}),foliage.length);
 foliage.forEach((m,i)=>{canopy.setMatrixAt(i,m);canopy.setColorAt(i,tints[i]);});
 canopy.receiveShadow=true;group.add(canopy);
 const inside=illustration(T,512,256,(g,w,h)=>{
   g.fillStyle='#341c0d';g.fillRect(0,0,w,h);
   for(let i=0;i<1650;i++){
     const x=rnd()*w,y=rnd()*h;flatBee(g,x,y,16+rnd()*10,rnd()*6.28,false);
   }
 });
 const core=new T.SphereGeometry(1,32,20),c=core.attributes.position;
 for(let i=0;i<c.count;i++){
   const a=c.getX(i),b=c.getY(i),depth=c.getZ(i);
   c.setXYZ(i,a*(.577+b*.23),b*.92,depth*(.383+.095*b));
 }
 core.computeVertexNormals();
 const mass=new T.Mesh(core,new T.MeshStandardMaterial({map:inside,color:0xa58150,bumpMap:inside,bumpScale:.014,roughness:.96}));
 mass.position.set(-1.89,.275,-.02);group.add(mass);
 return mass;
}

export function makeSwarm(T,colony){
 const group=new T.Group(),bees=colony(flock.length),core=grove(T,group);
 group.add(bees.group);
 let detail=false;
 return {group,update(step,t,still,hd){
   if(detail!==hd){detail=hd;bees.detail(hd);}
   const waiting=step<2?1:step===3?0:still ? .25 : 1-smooth(t/2.74);
   core.visible=waiting>.014;
   core.scale.set(waiting,waiting,waiting);core.position.y=1.17-.895*waiting;
   let n=0;
   for(let i=0;i<flock.length;i++){
     const b=swarmPose(i,step,t,still);
     if(b)bees.place(n++,b.x,b.y,b.z,b.size,b.a,b.phase,false,b.flying);
   }
   bees.finish(n);
 }};
}

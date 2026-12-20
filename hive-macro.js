/* Inside the Hive · HD honeybee anatomy · Kyle Fer */
import * as T from './vendor/three-0.170.0.min.js';
import {random,sheet,clamp} from './hive-art.js';
const PI=Math.PI,TAU=PI*2;
const point=(...args)=>new T.Vector3(...args);
const surface=(color,roughness=.65,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
const sphere=new T.SphereGeometry(1,48,32);
const legGeo=new T.CylinderGeometry(.69,1,1,12);
const up=point(0,1,0);
let shared;
function texture(c,repeat=1,color=true){
 const t=new T.CanvasTexture(c);
 if(color)t.colorSpace=T.SRGBColorSpace;
 t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);
 return t;
}
function paintWing(){
 const c=sheet(1024,406),g=c.getContext('2d'),rnd=random(791);
 g.beginPath();g.moveTo(4,218);g.bezierCurveTo(140,124,453,36,785,24);
 g.bezierCurveTo(914,13,1011,62,1006,151);
 g.bezierCurveTo(1003,237,835,354,640,377);
 g.bezierCurveTo(398,400,182,282,4,227);g.closePath();
 const membrane=g.createLinearGradient(460,8,555,388);
 for(const [offset,color] of [[0,'#f9c367af'],[.12,'#fff4c09c'],[.27,'#f5e8bf89'],[.4,'#fffbec76'],[.55,'#d1e7fd5f'],[.69,'#cfe9ec86'],[.8,'#ceb08e7c'],[.97,'#d1e6ef94']])membrane.addColorStop(offset,color);
 g.fillStyle=membrane;g.fill();g.lineWidth=5;g.strokeStyle='#75431e';g.stroke();g.clip();
 for(let i=0;i<10500;i++){
   const x=rnd()*1024,y=rnd()*400;
   g.strokeStyle=rnd()>.5?'#32160956':'#fdffef7a';
   g.beginPath();g.moveTo(x,y);g.lineTo(x+1+rnd()*4,y+1.1);g.stroke();g.lineWidth=.8;
 }
 // Linked vein junctions and a dark pterostigma on the leading edge.
 const veins=[
   'M2 222 Q180 118 427 81 T854 32','M4 222 C219 181 388 149 482 151 Q560 119 621 67 L714 42',
   'M4 222 Q126 204 233 223 L419 287 Q513 301 584 366',
   'M105 225 Q194 266 289 289 Q355 304 432 356',
   'M232 223 Q255 179 266 135 L281 112','M266 135 Q328 164 344 172',
   'M344 172 Q316 209 337 258','M336 258 L406 233 L456 260 L419 287',
   'M406 233 Q398 185 436 154','M456 260 Q495 244 518 205 L482 151',
   'M518 205 L624 211 Q653 170 645 125 Q577 154 482 151',
   'M624 211 Q680 229 731 212 L740 132 L645 125 L621 67',
   'M740 132 Q800 94 889 77 Q837 45 714 42',
   'M731 212 Q809 214 844 237 M690 219 Q681 266 746 309 M624 211 Q609 258 635 309',
   'M624 211 Q548 237 519 282 L497 316 M219 222 L186 257',
   'M645 125 Q661 86 704 49 M283 289 L306 323'
 ];
 g.lineJoin=g.lineCap='round';
 veins.forEach((d,i)=>{
    const line=new Path2D(d);
    g.lineWidth=i<3?11:6;g.strokeStyle='#69401580';g.stroke(line);
    g.lineWidth=i<3?6:3.1;g.strokeStyle=i<4?'#482311ed':'#5c3c20ed';g.stroke(line);
    g.lineWidth=i<3?1.9:.96;g.strokeStyle='#f0c882ba';g.stroke(line);
 });
 g.fillStyle='#563017';g.beginPath();g.ellipse(688,43,47,8,-.183,0,TAU);g.fill();
 const map=texture(c);
 const geo=new T.PlaneGeometry(1,1,30,10);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)+.5,z=pos.getY(i);
   const rise=.048*Math.sin(PI*x)*(1-2.8*z*z)+.01*Math.cos(PI*z*8)*x;
   pos.setXYZ(i,x,rise,z);
 }
 geo.computeVertexNormals();
 const mat=new T.MeshPhongMaterial({map,color:0xe9ede5,specular:0xc09c60,opacity:.96,shininess:49,side:T.DoubleSide,transparent:true,depthWrite:false,alphaTest:.09});
 mat.forceSinglePass=true;
 return {geo,mat};
}
function materials(){
 if(shared)return shared;
 const c=sheet(512,256),g=c.getContext('2d'),rnd=random(44912);
 g.fillStyle='#211814';g.fillRect(0,0,512,256);
 for(let i=0;i<65;i++)for(let j=0;j<38;j++){
   const x=i*8+(j%2)*4,y=j*7;
   const light=g.createRadialGradient(x-1,y-1,0,x,y,4);
   light.addColorStop(0,rnd()<.5?'#615243':'#4f4549');light.addColorStop(.8,'#322626');light.addColorStop(1,'#100b09');
   g.fillStyle=light;g.beginPath();g.ellipse(x,y,4.15,4.2,0,0,TAU);g.fill();
 }
 const facets=texture(c,2);
 const coat=sheet(512,256),ctx=coat.getContext('2d');
 ctx.fillStyle='#8e7252';ctx.fillRect(0,0,512,256);
 for(let i=0;i<21000;i++){
   const x=rnd()*512,y=rnd()*256;
   ctx.fillStyle=rnd()>.5?'#2818094d':'#fce9b859';
   ctx.fillRect(x,y,1+rnd()*1.9,1+rnd()*3);
 }
 const grain=texture(coat,2,false);
 const body=(c,r=.48)=>surface(c,r,{bumpMap:grain,bumpScale:.006});
 shared={
   eye:surface(0x958474,.24,{map:facets,bumpMap:facets,bumpScale:.004,metalness:.16}),
   ocellus:surface(0x1a1412,.18),thorax:body(0x62402c),saddle:body(0x382415,.42),black:body(0x271810,.45),
   brown:body(0x643a1b,.46),rust:body(0xab6327,.49),chestnut:body(0x442412,.44),
   honey:body(0xf8a322,.81),grain,wing:paintWing(),
   silk:new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.8,depthWrite:false})
 };
 return shared;
}
function add(root,geo,mat,pos,part){
 const mesh=new T.Mesh(geo,mat);mesh.userData.part=part;mesh.position.set(...pos);
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
}
function oval(root,mat,p,axes,part,spin=0){
 const m=add(root,sphere,mat,p,part);m.scale.set(...axes);m.rotation.z=spin;return m;
}
function rod(root,p,q,r,mat,part){
 const a=point(...p),b=point(...q),direction=b.clone().sub(a);
 const mesh=add(root,legGeo,mat,a.lerp(b,.5).toArray(),part);
 mesh.quaternion.setFromUnitVectors(up,direction.clone().normalize());
 mesh.scale.set(r,direction.length()+.006,r);return mesh;
}
// Each hair is a tapered, bent filament. Group all hairs on a body region
// into one buffer so the number of draw calls stays low on phones.
function filaments(parent,part){
 const verts=[],rgb=[],shade=new T.Color();
 const add=(origin,offset,color,strength)=>{
   shade.set(color).multiplyScalar(strength);
   const {x,y,z}=origin,dx=offset.x,dy=offset.y,dz=offset.z;
   const mid=[x+dx*.4,y+dy*.65,z+dz*.57];
   verts.push(x,y,z,...mid,...mid,x+dx,y+dy,z+dz);
   for(const k of [.21,.78,.78,1.17])rgb.push(shade.r*k,shade.g*k,shade.b*k);
 };
 function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   const hair=new T.LineSegments(geo,materials().silk);hair.userData.part=part;hair.renderOrder=1;
   hair.raycast=()=>{};parent.add(hair);
 }
 return {add,finish};
}
function pile(parent,part,rnd,center,radii,count,queen){
 const halo=filaments(parent,part),start=point(),dir=point(),size=point(...radii),ctr=point(...center);
 const colors=part===0?[0xbd9456,0xeecc92,0xa78554,0x8e652e,0xd8b778,0x715335]:[0xbe863d,0xdeb36f,0xb58345,0xe5ab50,0xf2d098,0x885423,0x694323];
 for(let i=0;i<count;i++){
   const a=rnd()*TAU,b=rnd()*2-1,c=Math.sqrt(1-b*b);
   dir.set(Math.cos(a)*c,b,Math.sin(a)*c);
   const saddle=part===4&&dir.y>.65&&dir.x>-.55&&dir.x<.63&&Math.abs(dir.z)<.55;
   if(saddle&&rnd()<(queen?.97:.64))continue;
   start.copy(dir).multiply(size).multiplyScalar(.994).add(ctr);
   const l=part===0?.016+rnd()*.042:(queen?.019:.033)+rnd()*.086;
   dir.multiplyScalar(l);dir.x+=l*.55+(rnd()-.5)*.03;dir.y+=(rnd()-.5)*.026;dir.z+=(rnd()-.5)*.034;
   halo.add(start,dir,colors[Math.floor(rnd()*colors.length)],(.54+rnd()*.55)*(saddle?.4:1)*(queen?.73:1));
 }
 halo.finish();
}
function abdomen(bee,kind,rnd){
 const queen=kind===1,drone=kind===2;
 const length=queen?2.84:drone?2.105:2.045;
 const rings=252,points=[];
 function radius(t){
   const base=Math.pow(Math.max(0,Math.sin(PI*t)),drone?.419:queen?.678:.572);
   const overlap=(t*6.07+.14)%1;
   return base*(drone?.74:queen?.602:.624)*(1.226-t*(drone?.29:queen?.54:.38))*(.949+.068*Math.sin(overlap*1.93));
 }
 for(let i=0;i<=rings;i++)points.push(new T.Vector2(radius(i/rings),i/rings*length));
 const geo=new T.LatheGeometry(points,68),verts=geo.attributes.position,colors=[],shade=new T.Color();
 for(let i=0;i<verts.count;i++){
   const t=(i%(rings+1))/rings,angle=Math.floor(i/(rings+1))/68*TAU;
   const k=(t*6.07+.14)%1;
   const edge=Math.sin(angle)*.033+Math.cos(angle*2)*.042;
   const orange=queen?0xb95d21:drone?0x754323:t>.55?0x77431e:0xb96a20;
   const black=queen?0x5f2b13:0x2e1c13;
   shade.set(orange).lerp(new T.Color(black),clamp((k+edge-(queen?.71:.275))*8,0,1));
   shade.lerp(new T.Color(queen?0xbc6e39:0xe4b767),clamp((k-.795)*5.25,0,1)*.85);
   shade.multiplyScalar((.91+rnd()*.14)*(1-.47*clamp((t-.65)*3,0,1))*(k<.04?.62:1));
   colors.push(shade.r,shade.g,shade.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=add(bee,geo,surface(0xffffff,queen?.39:.49,{vertexColors:true,bumpMap:materials().grain,bumpScale:.008}),[.205,-.015,0],5);
 m.rotation.z=-PI/2-.09;
 const hair=filaments(m,5),dir=point(),start=point();
 for(let i=0;i<(queen?2100:8700);i++){
   const a=rnd()*TAU,t=.08+.893*rnd(),r=radius(t),band=(t*6.07+.14)%1;
   const fringe=band>.77;
   if(!fringe&&!queen&&rnd()<.46)continue;
   start.set(r*Math.sin(a),t*length,r*Math.cos(a));
   dir.set(Math.sin(a),.64+rnd(),Math.cos(a)).multiplyScalar((.017+rnd()*.035)*(queen?.5:fringe?.95:.6));
   hair.add(start,dir,queen?0xa2642e:fringe?0xe7bf80:0x895b31,.5+.45*rnd());
 }
 hair.finish();return length;
}

export function largeBeeHD(kind){
 const queen=kind===1,drone=kind===2,bee=new T.Group(),m=materials(),rnd=random(825+kind);
 const thorax=[-.23,.033,0],tr=drone?[.799,.706,.727]:[.707,.618,.606];
 const head=[-1.185,.086,0],hr=drone?[.575,.57,.639]:[.532,.507,.545];
 oval(bee,m.thorax,thorax,tr,4);
 oval(bee,m.saddle,[-.233,tr[1]-.068,0],[.427,.145,.392],4,-.023);
 pile(bee,4,rnd,thorax,tr,queen?8600:18000,queen);
 oval(bee,m.black,head,hr,0);
 pile(bee,0,rnd,head,hr,4900,queen);
 oval(bee,m.chestnut,[-1.457,-.175,0],[.238,.268,.311],0,-.27);
 const length=abdomen(bee,kind,rnd);
 const wingPivots=[],feelers=[],bristles=filaments(bee,3);
 for(const sign of [-1,1]){
   const eye=oval(bee,m.eye,[-1.295,drone?.215:.152,sign*(drone?.342:.425)],drone?[.452,.605,.454]:[.32,.39,.213],0,-.29);
   eye.rotation.x=-sign*(drone?.482:.1);
   oval(bee,m.black,[-1.594,-.28,sign*.133],[.118,.213,.106],0,-.58);
   const feeler=new T.Group();bee.add(feeler);feeler.position.set(-1.643,.166,sign*.125);
   const bend=[-.291,.381,sign*.162];
   rod(feeler,[0,0,0],bend,.042,m.chestnut,1);
   oval(feeler,m.rust,bend,[.043,.041,.043],1);
   let p=bend;const n=drone?11:10;
   for(let i=1;i<=n;i++){
     const t=i/n,q=[-.291-.754*t,.381+.243*Math.sin(t*2.45),sign*(.162+t*.31)];
     rod(feeler,p,q,.032+i*.0004,m.black,1);
     p=q;
   }
   feelers.push({sign,feeler});
   for(let j=0;j<3;j++){
     const hip=[-.633+j*.355,-.214,.276*sign],base=[-.681+j*.466,-.441,.449*sign];
     const knee=[-1.041+j*.938,-.41,sign*(j===2?.918:.801)];
     const ankle=[-1.247+j*1.219,-.968,sign*(j===2?1.227:1.02)];
     const heel=[-1.508+j*1.515,-1.109,sign*1.147];
     const toe=[-1.72+j*1.792,-1.147,sign*.968];
     rod(bee,hip,base,.103,m.chestnut,3);
     rod(bee,base,knee,j===2?.125:.094,m.brown,3);
     rod(bee,ankle,knee,j===2?.136:.076,m.black,3);
     oval(bee,m.chestnut,knee,[.084,.085,.082],3);
     oval(bee,m.rust,ankle,[.072,.069,.064],3);
     rod(bee,ankle,heel,j===2?.095:.062,m.brown,3);
     const fore=point(...heel),tip=point(...toe);
     for(let a=0;a<4;a++){
       rod(bee,fore.clone().lerp(tip,a/4).toArray(),fore.clone().lerp(tip,(a+1)/4).toArray(),.043-a*.004,m.rust,3);
     }
     for(let a of [-1,1])rod(bee,toe,[toe[0]+(j-1)*.072+a*.026,-1.11,toe[2]-.071*sign+a*.03],.021,m.black,3);
     for(let k=0;k<100;k++){
       const t=rnd(),root=point(...knee).lerp(point(...ankle),t);
       const a=rnd()*TAU,dir=point(Math.sin(a)*.65,-.53,Math.cos(a)*.82);
       root.addScaledVector(dir,(j===2?.12:.073)*(.67+t*.48));
       bristles.add(root,dir.multiplyScalar(.027+rnd()*.077),rnd()>.55?0xcc9441:0x7a4516,.55+rnd()*.46);
     }
     if(j===2&&!queen&&!drone){
       const pollen=oval(bee,m.honey,[1.035,-.725,sign*1.155],[.182,.307,.149],3,.615);
       const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),surface(0xffffff,.82),470);
       grains.userData.part=3;pollen.add(grains);
       const dummy=new T.Object3D();
       for(let i=0;i<470;i++){
         const u=rnd()*TAU,v=rnd()*2-1,c=Math.sqrt(1-v*v);
         dummy.position.set(c*Math.sin(u),v,c*Math.cos(u));dummy.scale.setScalar(.051+.09*rnd());dummy.updateMatrix();
         grains.setMatrixAt(i,dummy.matrix);grains.setColorAt(i,new T.Color([0xfbc435,0xf29a13,0xffb52b,0xc37412][i%4]));
       }
     }
   }
   for(const rear of [true,false]){
     const pivot=new T.Group();bee.add(pivot);pivot.position.set(rear?-.095:-.489,.423,sign*(drone?.475:.337));
     pivot.rotation.y=-(rear?.956:.507)*sign;
     oval(bee,m.brown,pivot.position.toArray(),[.129,.097,.092],2);
     const sail=add(pivot,m.wing.geo,m.wing.mat,[0,0,0],2);
     sail.scale.set(rear?1.752:drone?3:2.637,1,(rear?.727:1.058)*sign);
     sail.castShadow=false;sail.renderOrder=rear?2:3;
     wingPivots.push({pivot,sign,rear});
   }
 }
 bristles.finish();
 for(let i=-1;i<=1;i++)oval(bee,m.ocellus,[(drone?-1.653:-1.234)+(i===0?-.091:.036),drone?.436:.585,i*.15],[.061,.054,.058],0);
 const pins=[[-1.32,.23,drone?.743:.637],[-2.238,.767,.393],[1.21,.864,1.25],[1.046,-.721,1.215],[-.347,.655,.11],[.22+length*.58,.097,.51]];
 return {bee,pins,animate(t){
   for(const {sign,feeler} of feelers){
     feeler.rotation.z=.11*Math.cos(t*1.66+sign)+.043*Math.sin(t*4.16+sign);
     feeler.rotation.y=.084*Math.sin(t*1.8+sign);
   }
   for(const {sign,pivot,rear} of wingPivots){
     pivot.rotation.z=(rear?.044:.145)+.021*Math.sin(t*2.1+sign*.3);
     pivot.rotation.x=sign*(.085+.048*Math.cos(t*1.98));
   }
 }};
}

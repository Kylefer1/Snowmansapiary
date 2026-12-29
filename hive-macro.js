/* Inside the Hive · HD honeybee anatomy · Kyle Fer */
import * as T from './vendor/three-0.170.0.min.js';
import {random,sheet,clamp} from './hive-art.js';
const PI=Math.PI,TAU=PI*2;
const point=(...args)=>new T.Vector3(...args);
const surface=(color,roughness=.65,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
const sphere=new T.SphereGeometry(1,48,32);
// Rounded joints taper into the shafts, a little flatter across the tibia.
function limb(profile){
 const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y-.5)),12);
 g.scale(1,1,.81);return g;
}
const legGeo=limb([[0,0],[.61,0],[.89,.06],[1,.27],[.84,.59],[.62,.89],[.54,.99],[0,1]]);
const tibiaGeo=limb([[0,0],[.82,0],[1.18,.09],[1.26,.26],[.97,.59],[.51,.87],[.42,.98],[0,1]]);
const feelerGeo=limb([[.28,0],[.94,.08],[.99,.32],[.95,.77],[.81,.96],[.35,1]]);
const up=point(0,1,0);
let shared;
function texture(c,repeat=1,color=true){
 const t=new T.CanvasTexture(c);
 if(color)t.colorSpace=T.SRGBColorSpace;
 t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);
 return t;
}
// The long marginal cell and three submarginal cells belong to the
// forewing. The shorter hindwing has fewer veins and a row of hooks.
function paintWing(rear=false){
 const c=sheet(1024,406),g=c.getContext('2d'),rnd=random(rear?107:791);
 const shape=new Path2D(rear
   ?'M6 170 Q134 128 420 81 Q710 37 893 49 C994 56 1034 138 957 226 C905 289 838 288 789 319 C675 392 484 360 355 311 Q226 256 6 176 Z'
   :'M4 212 Q218 119 411 78 C563 44 771 7 876 32 C1036 73 1056 250 889 320 C757 378 603 393 447 356 Q312 312 199 281 L4 220 Z');
 const membrane=g.createLinearGradient(460,8,555,388);
 for(const [offset,color] of [[0,'#fcd88890'],[.12,'#fff0c082'],[.27,'#ecf9f47c'],[.4,'#fbebdf62'],[.55,'#b4dcfd48'],[.69,'#efdee369'],[.8,'#f5c07c52'],[.97,'#e6f1ef86']])membrane.addColorStop(offset,color);
 g.fillStyle=membrane;g.fill(shape);g.lineWidth=4;g.strokeStyle='#8c603cbd';g.stroke(shape);
 if(rear){
   g.strokeStyle='#482811';g.lineWidth=2.7;
   for(let i=0;i<21;i++){
     const x=521+i*9.5,y=68-i*.86;
     g.beginPath();g.moveTo(x,y+6);g.quadraticCurveTo(x-5,y-10,x+3,y-14);g.lineTo(x+6,y-9);g.stroke();
   }
 }
 g.clip(shape);g.lineWidth=.9;
 for(let i=0;i<16500;i++){
   const x=rnd()*1024,y=rnd()*400;
   g.strokeStyle=rnd()>.45?'#341c0b66':'#fdffef8f';
   g.beginPath();g.moveTo(x,y);g.lineTo(x+1+rnd()*4,y+1.7);g.stroke();
 }
 const veins=rear?[
   'M6 170 Q269 101 540 75 L737 54','M6 170 Q212 161 422 155 Q527 158 608 69',
   'M20 177 Q186 191 327 243 L493 249 Q568 238 607 195 Q633 155 724 135 Q791 131 893 79',
   'M327 243 Q405 219 422 155 L666 148','M493 249 Q538 283 576 313',
   'M145 194 Q261 253 313 262 M44 179 Q245 227 373 302'
 ]:[
   'M3 217 Q220 136 416 86 Q626 34 790 34 Q920 39 951 96',
   'M6 216 Q126 190 297 170 Q364 167 460 74',
   'M5 217 Q113 224 260 245 L398 287 Q485 296 550 369',
   'M297 170 L293 184 Q273 197 260 245',
   'M297 170 Q399 173 496 144 Q534 136 563 62',
   'M398 287 Q397 212 434 157 L431 87',
   'M496 144 Q536 167 603 150 L665 143 Q732 135 777 124',
   'M458 78 Q624 55 741 56 T945 102 Q856 106 777 124 Q722 64 607 66 L520 65',
   'M603 150 Q566 131 570 102 L607 66',
   'M665 143 Q638 117 683 95 Q712 87 741 56',
   'M398 287 L566 276 Q660 260 719 244 L777 124',
   'M566 276 Q507 256 496 222 L535 198 L557 166 L565 156',
   'M719 244 Q782 275 864 291 M777 124 Q813 163 877 185',
   'M125 225 Q331 314 440 351 M220 269 L255 242'
 ];
 g.lineJoin=g.lineCap='round';
 veins.forEach((d,i)=>{
   const line=new Path2D(d),r=i<3?1.32:i<8?1:.8;
   g.lineWidth=r*8;g.strokeStyle='#9a672752';g.stroke(line);
   g.lineWidth=r*4.7;g.strokeStyle=i<4?'#49240bf0':'#75411bcc';g.stroke(line);
   g.lineWidth=r*1.55;g.strokeStyle='#ffdb83ba';g.stroke(line);
 });
 if(!rear){
   g.fillStyle='#613419';g.beginPath();g.ellipse(475,68,35,7,-.21,0,TAU);g.fill();
 }
 const map=texture(c);
 const geo=new T.PlaneGeometry(1,1,32,12),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)+.5,z=pos.getY(i);
   const rise=.055*Math.sin(PI*x)*(1-2.8*z*z)+.011*Math.cos(PI*(z*8+x*1.1))*x;
   pos.setXYZ(i,x,rise,z*(.35+.65*Math.min(1,x*5)));
 }
 geo.computeVertexNormals();
 const mat=new T.MeshPhongMaterial({map,color:0xf9f8f4,specular:0xf4d5a4,opacity:.94,shininess:82,side:T.DoubleSide,transparent:true,depthWrite:false,alphaTest:.08});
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
 const body=(c,r=.51)=>surface(c,r,{bumpMap:grain,bumpScale:.012});
 // Micro-pitting and cuticle color are separate from the long surface hairs.
 const scutum=sheet(256,256),sc=scutum.getContext('2d');
 sc.fillStyle='#927459';sc.fillRect(0,0,256,256);
 for(let n=0;n<4900;n++){
   const x=rnd()*256,y=rnd()*256;
   sc.fillStyle=rnd()>.43?'#41261899':'#c2a4785e';
   sc.beginPath();sc.ellipse(x,y,.42+rnd()*1.8,.42+rnd()*1.2,.4,0,TAU);sc.fill();
 }
 const punctuation=texture(scutum,2);
 shared={
   eye:surface(0xedd9c2,.275,{map:facets,bumpMap:facets,bumpScale:.007,metalness:.08}),
   ocellus:surface(0x1a1412,.18),thorax:body(0x62402c),saddle:surface(0x9a7e68,.51,{map:punctuation,bumpMap:punctuation,bumpScale:.009}),black:body(0x271810,.45),
   brown:body(0x643a1b,.46),rust:body(0xab6327,.49),chestnut:body(0x442412,.44),
   honey:body(0xf8a322,.81),grain,wing:paintWing(),hind:paintWing(true),
   silk:new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.69,depthWrite:false})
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
function rod(root,p,q,r,mat,part,geometry=part===1?feelerGeo:legGeo){
 const a=point(...p),b=point(...q),direction=b.clone().sub(a);
 const mesh=add(root,geometry,mat,a.lerp(b,.5).toArray(),part);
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
    if(part===4&&verts.length%7===0){
      // Short branches of a plumose thoracic hair share the same draw call.
      for(const side of [-1,1]){
        verts.push(...mid,x+dx*.73+side*dy*.24,y+dy*.87-side*dz*.3,z+dz*.8+side*dx*.24);
        rgb.push(shade.r*.56,shade.g*.56,shade.b*.56,shade.r,shade.g,shade.b);
      }
    }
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
 // Vary the widths of the exposed plates. The leading plate at the narrow
 // waist and the last one at the tip are different from the middle ones.
 const ends=drone?[0,.21,.392,.56,.707,.827,.922,1]
                 :queen?[0,.228,.418,.596,.754,.892,1]:[0,.22,.424,.603,.758,.891,1];
 const segments=ends.length-1,slices=32,rings=slices*segments,points=[];
 function profile(k){
   const plate=Math.min(Math.floor(k),segments-1),f=k-plate;
   const t=ends[plate]+(ends[plate+1]-ends[plate])*f;
   const base=Math.pow(Math.max(0,Math.sin(PI*t)),drone?.426:queen?.681:.576);
   const seam=.94+.07*Math.sin(f*2.05)-.084*clamp((f-.918)*14,0,1);
   const radius=base*(drone?.733:queen?.595:.624)*(1.246-t*(drone?.26:queen?.495:.38))*seam;
   return {f,t,radius,plate};
 }
 const data=[];
 for(let i=0;i<=rings;i++){
   const p=profile(i/slices);data.push(p);points.push(new T.Vector2(p.radius,p.t*length));
 }
 // The upper plates curve around the sides. Slightly flatter lower plates
 // meet them at the flanks, with a shadow where the flexible cuticle folds.
 function contour(vec,a,p){
   const v=Math.sin(a),w=Math.cos(a),fold=Math.exp(-((v-.42)**2)*240);
   const r=p.radius*(1-.042*fold-.084*Math.max(0,v)**2+.009*Math.sin(3*a+p.t*5));
   return vec.set(r*v,p.t*length+.085*(v+.18*w*w)*p.radius,r*w);
 }
 const geo=new T.LatheGeometry(points,64),verts=geo.attributes.position,colors=[],shade=new T.Color(),coord=point();
 const dark=new T.Color(queen?0x542f20:0x2b1d19),rim=new T.Color(queen?0xc68039:0xc89a65);
 for(let i=0;i<verts.count;i++){
   const p=data[i%(rings+1)],{t,plate,f}=p,a=Math.floor(i/(rings+1))/64*TAU;
   contour(coord,a,p);verts.setXYZ(i,coord.x,coord.y,coord.z);
   const edge=Math.sin(a)*.128+Math.cos(a*2)*.091+.018*Math.cos(a*9+plate);
   const orange=queen?0xc3742e:drone?0x673e26:plate>2?0x683e25:0xc37a28;
   const stripe=queen?.735:drone?.145:plate===0?.73:plate<3?.492:.268;
   shade.set(orange).lerp(dark,clamp((f-edge-stripe)*10,0,1));
   shade.lerp(rim,clamp((f-.77)*6.1,0,1)*(queen?.29:.55));
   const fold=Math.exp(-((Math.sin(a)-.42)**2)*195);
   shade.multiplyScalar((.87+rnd()*.225)*(1-.45*clamp((t-.65)*3,0,1))*(f<.04||f>.96?.48:1)*(1-fold*.66));
   colors.push(shade.r,shade.g,shade.b);
 }
 geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=add(bee,geo,surface(0xffffff,queen?.44:.56,{vertexColors:true,bumpMap:materials().grain,bumpScale:.012}),[.205,-.015,0],5);
 m.rotation.z=-PI/2-.09;m.userData.plates=segments;
 const hair=filaments(m,5),dir=point(),start=point();
 for(let i=0;i<(queen?3000:9200);i++){
   const a=rnd()*TAU,p=profile((.23+(segments-.28)*rnd()));
   const fringe=p.f>.737;
   if(!fringe&&!queen&&rnd()<.43)continue;
   contour(start,a,p);
   dir.set(Math.sin(a),fringe?1.35+rnd():.7+rnd(),Math.cos(a)).multiplyScalar((.013+rnd()*.042)*(queen?.55:fringe?.95:.57));
   hair.add(start,dir,queen?0x9f642f:fringe?0xf0d8a3:0x885f37,.43+.61*rnd());
 }
 hair.finish();return length;
}

export function largeBeeHD(kind){
 const queen=kind===1,drone=kind===2,bee=new T.Group(),m=materials(),rnd=random(825+kind);
 const thorax=[-.23,.033,0],tr=drone?[.799,.706,.727]:[.707,.618,.606];
 const head=[-1.185,.086,0],hr=drone?[.575,.57,.639]:[.532,.507,.545];
 oval(bee,m.thorax,thorax,tr,4);
 oval(bee,m.saddle,[-.303,tr[1]-.076,0],[.381,.145,.375],4,.048);
 oval(bee,m.saddle,[.117,tr[1]-.134,0],[.152,.119,.299],4,-.455);
 for(const side of [-1,1]){
   oval(bee,m.chestnut,[-.25,.014,side*(tr[2]-.067)],[.375,.374,.093],4,-.18);
   oval(bee,m.saddle,[-.661,.295,side*(tr[2]-.249)],[.184,.182,.091],4,.17);
 }
 pile(bee,4,rnd,thorax,tr,queen?8600:18000,queen);
 oval(bee,m.black,head,hr,0);
 pile(bee,0,rnd,head,hr,4900,queen);
 oval(bee,m.chestnut,[-1.457,-.175,0],[.238,.268,.311],0,-.27);
 const length=abdomen(bee,kind,rnd);
 const wingPivots=[],feelers=[],bristles=filaments(bee,3);
 for(const sign of [-1,1]){
   const eye=oval(bee,m.eye,[-1.295,drone?.215:.152,sign*(drone?.342:.425)],drone?[.452,.605,.454]:[.32,.39,.213],0,-.29);
   eye.rotation.x=-sign*(drone?.482:.1);
   // Sparse, fine, unbranched hairs between the facets of Apis eyes.
   const lashes=filaments(eye,0);
   for(let k=0;k<500;k++){
     const a=rnd()*TAU,y=rnd()*2-1,r=Math.sqrt(1-y*y);
     const d=point(Math.sin(a)*r,y,Math.cos(a)*r);
     if(d.z*sign<-.12)continue;
     lashes.add(d,d.clone().multiplyScalar(.031+.049*rnd()),0x965f34,.41+rnd()*.27);
   }
   lashes.finish();
   oval(bee,m.black,[-1.594,-.28,sign*.133],[.118,.213,.106],0,-.58);
   const feeler=new T.Group();bee.add(feeler);feeler.position.set(-1.643,.166,sign*.125);
   const bend=[-.291,.381,sign*.162];
   rod(feeler,[0,0,0],bend,.042,m.chestnut,1);
   oval(feeler,m.rust,bend,[.043,.041,.043],1);
   let p=bend;const n=drone?11:10;
   for(let i=1;i<=n;i++){
     const t=i/n,q=[-.291-.754*t,.381+.243*Math.sin(t*2.45),sign*(.162+t*.31)];
     rod(feeler,p,q,.031+i*.00037,i%2?m.black:m.chestnut,1);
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
     rod(bee,ankle,knee,j===2?.136:.076,m.black,3,j===2?tibiaGeo:legGeo);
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
       pollen.userData.pollen=true;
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
     pivot.rotation.y=-(rear?.33:.768)*sign;
     oval(bee,m.brown,pivot.position.toArray(),[.129,.097,.092],2);
     const wing=rear?m.hind:m.wing;
     const sail=add(pivot,wing.geo,wing.mat,[0,0,0],2);
     sail.userData.wing=rear?'hind':'fore';
     sail.scale.set(rear?1.752:drone?3:2.637,1,(rear?.717:1.014)*sign);
     sail.castShadow=false;sail.renderOrder=rear?2:3;
     wingPivots.push({pivot,sign,rear});
   }
 }
 bristles.finish();
 for(let i=-1;i<=1;i++)oval(bee,m.ocellus,[(drone?-1.653:-1.234)+(i===0?-.091:.036),drone?.436:.585,i*.15],[.061,.054,.058],0);
 const pins=[[-1.32,.23,drone?.743:.637],[-2.238,.767,.393],[1.07,.798,1.55],[1.046,-.721,1.215],[-.347,.655,.11],[.22+length*.58,.097,.51]];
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

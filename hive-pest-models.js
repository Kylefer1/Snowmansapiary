/* Original identification models for Inside the Hive · Kyle Fer */
import * as T from './vendor/three-0.170.0.min.js';
import {random,sheet} from './hive-art.js?v=field1';
import {cases,mm,labScale,enlarged} from './hive-pests.js?v=health1';
import {lifeModel} from './hive-cell.js?v=hd2';

const V=(...xyz)=>new T.Vector3(...xyz),TAU=2*Math.PI;
const ovalGeo=new T.SphereGeometry(1,26,17),ballGeo=new T.SphereGeometry(1,10,6);
const limbGeo=new T.CylinderGeometry(.63,1,1,8),up=V(0,1,0);
const mat=(color,roughness=.53,extra)=>new T.MeshStandardMaterial({color,roughness,...extra});
const brown=mat(0x71361a),rust=mat(0xa44e24),bronze=mat(0x9f5a2c),charcoal=mat(0x211813,.39);
function mesh(root,geo,material,xyz,scale){
 const o=new T.Mesh(geo,material);o.position.set(...xyz);o.scale.set(...scale);root.add(o);return o;
}
const oval=(...args)=>mesh(args[0],ovalGeo,...args.slice(1));
const dot=(...args)=>mesh(args[0],ballGeo,...args.slice(1));
function rod(root,material,p,q,radius){
 const a=V(...p),b=V(...q),dir=b.clone().sub(a);
 const o=mesh(root,limbGeo,material,a.lerp(b,.5).toArray(),[radius,dir.length()+radius*.35,radius]);
 o.quaternion.setFromUnitVectors(up,dir.normalize());
 return o;
}
function linework(root,verts,color,opacity=1){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 const lines=new T.LineSegments(geo,new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
 lines.renderOrder=5;root.add(lines);
}
function punctures(seed,colors,roughness,bumpScale){
 const c=sheet(256,256),g=c.getContext('2d'),rnd=random(seed);
 g.fillStyle=colors[0];g.fillRect(0,0,256,256);
 for(let i=0;i<7400;i++){
   const x=rnd()*256,y=rnd()*256;
   g.fillStyle=colors[1+i%2];g.beginPath();g.ellipse(x,y,.65+rnd()*.66,1.32+rnd(),.12,0,TAU);g.fill();
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.repeat.set(2,1);
 return mat(0xffffff,roughness,{map,bumpMap:map,bumpScale});
}

// Adult female. Dimensions are in millimeters, with the dorsum facing +Z.
// The anterior edge overhangs the mouthparts and first pair of legs.
function varroa(){
 const root=new T.Group(),rng=random(904),tufts=[],fringe=[];
 const shell=punctures(81,['#9a3c1e','#6123104f','#db76355a'],.37,.0016);
 const belly=mat(0xb45b27,.48),edge=mat(0x6a2712,.4);
 const top=new T.SphereGeometry(1,60,32),v=top.attributes.position,colors=[];
 function dome(x,y,z){
   return [.748*x*(1-.087*y),.549*y,(z>0?.25:.10)*z-.078*x*x-.042*y*y+.047];
 }
 const color=new T.Color();
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
   v.setXYZ(i,...dome(x,y,z));
   color.set(0xffe9cd).lerp(new T.Color(0xffb48b),Math.exp(-((Math.abs(x)-.53)**2)*32));
   color.multiplyScalar((.97+rng()*.12)*(z<.16?.58:1));
   colors.push(color.r,color.g,color.b);
 }
 top.setAttribute('color',new T.Float32BufferAttribute(colors,3));top.computeVertexNormals();
 shell.vertexColors=true;
 mesh(root,top,shell,[0,0,0],[1,1,1]).name='Dorsal shield';
 oval(root,belly,[0,-.047,-.02],[.649,.47,.088]);
 oval(root,edge,[0,-.133,-.091],[.362,.314,.036]);
 oval(root,belly,[0,-.134,-.115],[.323,.298,.024]);
 for(let j=0;j<13;j++){
    const t=j/13,x=.312*Math.sin(Math.PI*t)**.54,y=.139-.555*t;
    for(const d of [-1,1]){
      const k=[d*x,y,-.122];
      for(let s=0;s<5;s++)fringe.push(...k,d*x*(1-.04*s),y+.03,-.129);
    }
 }
 for(let j=0;j<290;j++){
   const a=j*2.4,r=Math.sqrt(rng()),x=r*.329*Math.cos(a),y=r*.28*Math.sin(a)-.118;
   fringe.push(x,y,-.137,x*1.09,y-.042,-.15);
 }
 for(let k=0;k<805;k++){
   const a=k*2.39996,r=k<220?.994:Math.sqrt(rng());
   const [x,y,z]=dome(Math.sin(a)*r,Math.cos(a)*r,Math.sqrt(1-r*r));
   const len=.028+rng()*.038;
   tufts.push(x,y,z,x+len*x*1.25,y+len*(y*1.17-.47),z+len*(.32+rng()*.46));
 }
 linework(root,tufts,0xf4ba6e,.43);
 for(const d of [-1,1]){
   const pad=dot(root,bronze,[d*.058,.421,-.073],[.055,.124,.05]);
   pad.rotation.z=d*.16;
   for(let j=0;j<4;j++){
     const parent=new T.Group();root.add(parent);parent.name='leg';
     const x=d*(.139+j*.06),y=.3-j*.16;
     const a=[x,y,-.068],b=[x*1.23,y+.027,-.158];
     const c=[d*[.202,.374,.485,.565][j],[.494,.303,.118,-.136][j],-.206];
     const e=[d*[.272,.525,.625,.620][j],[.666,.416,.072,-.367][j],-.123];
     const q=[e[0]+.027*d,e[1]+(.044-.028*j),e[2]-.04];
     dot(parent,edge,b,[.055,.057,.052]);
     for(let k=0;k<19;k++){
       const at=V(...c).lerp(V(...e),rng());
       at.z-=.029;fringe.push(...at.toArray(),at.x+.052*d,at.y+.039*(rng()-.45),at.z-.039*rng());
     }
     rod(parent,edge,a,b,.064);rod(parent,bronze,b,c,.058);rod(parent,rust,c,e,.053);rod(parent,brown,e,q,.034);
     dot(parent,belly,c,[.051,.057,.057]);dot(parent,bronze,q,[.036,.045,.04]);
   }
 }
 linework(root,fringe,0xfcd48b,.47);
 return root;
}

// Closed, arched plates with a shallow seam along the midline. Each
// surface is parameterized across the body and head to tail.
function beetle(){
 const root=new T.Group(),rnd=random(247),filaments=[];
 const hard=punctures(655,['#322520','#0d0b0aba','#745438b6'],.48,.009);
 const collar=punctures(881,['#4f3925','#1f1815b8','#876443a1'],.49,.006);
 const legs=mat(0x482613,.63),flank=mat(0x4f311f,.59);
 function shield(type,sign,material){
   const cover=type==='cover';
   const geo=new T.PlaneGeometry(1,1,48,36),p=geo.attributes.position;
   function surface(a,b){
     const q=cover?sign*(.005+.995*a):a*2-1;
     const w=cover?1.55+.094*Math.sin(b*Math.PI)-.288*b**5:1.65-.55*(1-b)**2;
     const r=Math.sqrt(Math.max(0,1-.993*q*q));
     const x=cover?-.62+b*2.91-.42*Math.pow(b,4)*q*q:-2.37+1.7*b+.298*(1-b)**4*q*q;
     const z=cover?.035+.813*r*(.95+.062*Math.sin(b*Math.PI)-.37*b**8):.043+.76*r*(1-.28*(1-b)**4);
     return [x,w*q,z];
   }
   for(let i=0;i<p.count;i++){
     const u=p.getX(i)+.5,v=p.getY(i)+.5;
     const [x,y,z]=surface(u,v);
     p.setXYZ(i,x,y,z+.009*rnd());
   }
   if(sign===1){
     const arr=geo.index.array;
     for(let i=0;i<arr.length;i+=3)[arr[i],arr[i+1]]=[arr[i+1],arr[i]];
   }
   geo.computeVertexNormals();
   const plate=mesh(root,geo,material,[0,0,0],[1,1,1]);plate.name=cover?'Short wing cover':'Pronotum';
   material.side=T.DoubleSide;
   for(let j=0;j<480;j++){
     const [x,y,z]=surface(rnd(),rnd());
     filaments.push(x,y,z,x+.043+rnd()*.049,y+.033*y,z+.011+rnd()*.023);
   }
 }
 oval(root,flank,[.353,0,-.102],[2.49,1.514,.661]);
 oval(root,charcoal,[.55,0,.008],[1.917,1.517,.692]);
 for(let j=0;j<4;j++)oval(root,legs,[.39+j*.539,0,-.39],[.68,1.4-j*j*.045,.41-.014*j]);
 oval(root,collar,[1.905,0,-.02],[.959,1.252,.594]).name='Exposed abdominal tip';
 oval(root,legs,[-1.419,0,-.08],[1.02,1.467,.672]);
 oval(root,collar,[-2.299,0,.001],[.552,.734,.463]);
 shield('collar',1,collar);
 for(const d of [-1,1]){
   shield('cover',d,hard);
   oval(root,charcoal,[-2.508,.503*d,.053],[.202,.159,.218]);
   let last=[-2.59,.316*d,.025];
   for(let i=0;i<8;i++){
     const a=i/7,q=[-2.84-.251*a,(.392+.595*a)*d,.104+Math.sin(a*3)*.062];
     rod(root,flank,last,q,i===0?.084:.044);last=q;
   }
   for(let j=0;j<3;j++){
     const pad=oval(root,j===1?legs:bronze,[-3.027-.118*j,(1+j*.039)*d,.108],[.111,j===1?.213:.177,.139]);
     pad.rotation.z=-.31*d;pad.name='Antenna club';
   }
   for(let i=0;i<3;i++){
     const a=[[-1.799,-.491,.565][i],.64*d,-.46],b=[[-1.91,-.18,1.056][i],1.39*d,-.37];
     const c=[[-2.203,.69,1.813][i],(1.66+.057*i)*d,-.207],e=[[-2.57,.942,2.201][i],(2.019+.065*(1-i))*d,-.33];
     const tip=[e[0]+(i?1:-1)*.132,e[1]-.103*d,-.456],leg=new T.Group();leg.name='leg';root.add(leg);
     rod(leg,legs,a,b,.209);rod(leg,flank,c,b,.164);rod(leg,brown,c,e,.093);rod(leg,legs,e,tip,.041);
     dot(leg,bronze,c,[.084,.083,.068]);
     for(let j=0;j<18;j++){
       const f=rnd(),x=c[0]*(1-f)+b[0]*f,y=c[1]*(1-f)+b[1]*f;
       filaments.push(x,y,-.22,x+.048,y+.15*d,-.228);
     }
   }
 }
 linework(root,filaments,0xe9be79,.27);
 return root;
}

// One gently bent body. Raised folds, hairs, spiracles and prolegs follow
// the same centerline so they stay on the surface when the viewer orbits.
function moth(){
 const root=new T.Group(),rnd=random(8114),silk=[];
 const skin=punctures(155,['#e0c296','#7045284d','#fffde386'],.62,.019);
 const cream=mat(0xd0b082,.61),bead=mat(0x8b4f25,.35);
 const y=x=>.044*(x+.35)**2-.86;
 const r=t=>(.882+.14*Math.sin(Math.PI*t))*(.9+.102*Math.sin((t*13%1)*Math.PI)**.54-.42*Math.pow(t,12));
 const geo=new T.PlaneGeometry(1,1,234,30),p=geo.attributes.position,color=[],shade=new T.Color();
 for(let i=0;i<p.count;i++){
   const t=p.getX(i)+.5,u=(p.getY(i)+.5)*TAU,x=-5.93+13.16*t;
   const rad=r(t)*(1+.012*Math.sin(u*8+t*39)+.01*rnd());
   p.setXYZ(i,x,y(x)+Math.cos(u)*rad,Math.sin(u)*rad);
   shade.set(0xfff7ea).multiplyScalar(.97+.051*rnd()-.132*Math.cos(t*TAU*13));
   color.push(shade.r,shade.g,shade.b);
   if(rnd()<.042){
     const v=V().fromBufferAttribute(p,i),len=.088+.128*rnd();
     silk.push(...v.toArray(),v.x+.093,v.y+len*Math.cos(u),v.z+len*Math.sin(u));
   }
 }
 // Normals should point out, away from the centerline.
 const ids=geo.index.array;
 for(let i=0;i<ids.length;i+=3)[ids[i],ids[i+1]]=[ids[i+1],ids[i]];
 geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 skin.vertexColors=true;
 mesh(root,geo,skin,[0,0,0],[1,1,1]);
 oval(root,cream,[7.19,y(7.19),0],[.32,.426,.402]);
 oval(root,bead,[-6.36,y(-6.36),0],[.895,.836,.835]).name='Head';
 oval(root,cream,[-5.994,y(-5.994),0],[.335,.887,.798]).rotation.z=-.49;
 oval(root,bead,[-5.39,y(-5.39)+.625,0],[.518,.24,.569]).rotation.z=-.4;
 for(const d of [-1,1]){
   dot(root,charcoal,[-6.83,y(-6.36),.67*d],[.071,.067,.048]);
   dot(root,brown,[-7.116,y(-6.36)-.34,.24*d],[.213,.166,.193]);
   for(let i=0;i<3;i++){
     const x=-5.47+i,leg=new T.Group();leg.name='leg';root.add(leg);
     const a=[x,y(x)-.252,.47*d],b=[x-.226,y(x)-.97,.64*d],c=[x-.59,y(x)-1.048,.51*d];
     rod(leg,cream,a,b,.224);rod(leg,bronze,b,c,.117);
   }
   for(const x of [-.377,.632,1.64,2.645,6.622]){
     dot(root,cream,[x,y(x)-.779,.441*d],[.276,.489,.29]).name='proleg';
     dot(root,bronze,[x,y(x)-1.195,.434*d],[.187,.074,.196]);
   }
   for(let i=0;i<11;i++){
     if(i===1||i===2)continue;
     const x=-5.48+i*1.01,h=r((x+5.93)/13.16);
     dot(root,bead,[x,y(x)+.153,h*d],[.068,.043,.029]);
   }
 }
 linework(root,silk,0xf5dfaf,.36);
 return root;
}
function gallery(root){
 const trail=[],rnd=random(320);
 const bits=new T.InstancedMesh(ballGeo,mat(0x603117,.85),115),point=new T.Object3D();
 for(let i=0;i<115;i++){
   const x=rnd()*23-11.5,y=Math.sin(x*.25)*2.3+(rnd()-.5)*6,z=.134+rnd()*.35;
   const dx=2+rnd()*5,dy=(rnd()-.5)*7;
   trail.push(x,y,z,x+dx,y+dy,.335+rnd()*.96);
   if(i%4===0)trail.push(x,y,z,x+dx-.09,y+dy-.09,.27+rnd()*.7);
   point.position.set(x,y,z);point.rotation.z=TAU*rnd();point.scale.set(.139+.258*rnd(),.12+rnd()*.2,.18);
   point.updateMatrix();bits.setMatrixAt(i,point.matrix);
   bits.setColorAt(i,new T.Color(i%3?0xa3754e:0xffdfa5));
 }
 linework(root,trail,0xffedc2,.62);root.add(bits);
}

// Reuse each specimen in the frame and on the turntable. Worker clones share
// the anatomy viewer’s geometry and materials, including the wing textures.
export function makePestViewer(world,lifted,getWorker){
 const tray=new T.Group(),mount=new T.Group(),set=new T.Group(),workerStand=new T.Group(),web=new T.Group();
 world.add(tray);lifted.add(mount);mount.add(set);set.add(workerStand,web);
 gallery(web);
 const models=[],hosts=[];
 let p,shown,subject,cutaway,scale,tag,span,angle,high;
 function worker(hd){
   const index=hd?1:0;
   if(!hosts[index]){
     const source=getWorker(hd);
     const group=source.bee.clone();
     group.position.set(0,0,0);group.scale.setScalar(1);group.rotation.set(0,0,0);group.visible=true;
     group.traverse(o=>{o.castShadow=false;});
     hosts[index]=group;
   }
   return hosts[index];
 }
 function clear(){
   mount.visible=false;tray.visible=false;
   subject?.removeFromParent();subject=null;
   for(const o of hosts)if(o)o.removeFromParent();
   if(cutaway)cutaway.root.visible=false;
 }
 function display(pest,hd){
   clear();p=pest;high=hd;
   if(!p||p.mode==='rack')return;
   const spec=cases[p.index],lab=enlarged(p),brood=p.mode==='brood';
   let host;
   if(p.index===3||p.index===0&&(!lab||p.mode==='worker')){
     host=worker(high);host.traverse(o=>{if(o.userData.pollen)o.visible=p.index===3;});
   }
   if(!models[p.index]&&p.index<3)models[p.index]=[varroa,beetle,moth][p.index]();
   subject=p.index===3?host:models[p.index];
   subject.visible=true;subject.scale.setScalar(1);subject.rotation.set(0,0,0);subject.position.set(0,0,0);
   tray.visible=lab;mount.visible=!lab;web.visible=p.index===2;
   if(p.mode==='worker'){
     // Use the same millimetre scale for the ~13 mm worker and mite.
     // A female is tucked at a ventrolateral seam, invisible from above.
     scale=4.4/17.25;tray.scale.setScalar(scale);
     host.rotation.set(0,0,0);host.position.set(0,0,0);host.scale.setScalar(13/3.96);
     subject.position.set(4.64,high?-1.97:-2.01,.95);
     subject.rotation.set(1.11,-.13,Math.PI/2-.1);
     subject.visible=p.infested;
     tray.add(host,subject);
     tag=subject.position.clone();
     angle=p.turned?[.06,-1.22]:[-.12,1.29];
   }else if(lab){
     span=brood?5.87:spec.span;
     scale=4.4/span;tray.scale.setScalar(scale);
     angle=brood?[.12,.117]:[[.09,-.192],[.137,.29],[-.061,.48],[-.24,.42]][p.index];
     if(brood){
       if(!cutaway){cutaway=lifeModel();cutaway.update(16);tray.add(cutaway.root);}
       cutaway.root.visible=true;
       subject.position.set(-1.204,-.031,.489);subject.scale.setScalar(.407);
       subject.rotation.z=.61;
     }
     if(p.index===3)subject.scale.setScalar(13/3.96);
     tray.add(subject);
     tag=brood?V(-1.204,-.031,.605):p.part>=0?V(...spec.parts[p.part].slice(2)).multiplyScalar(p.index===3?13/3.96:1):V();
     if(p.part>=0&&!brood){
       if(p.index===0)angle=[[.15,.156],[Math.PI-.42,-.41],[.2,-.6]][p.part];
       if(p.index===1)angle=[[-.39,.282],[.48,.375],[.01,-2.17]][p.part];
       if(p.index===2)angle=[[-.64,.12],[-.28,-1.04],[.33,-1.26]][p.part];
       if(p.index===3)angle=[[-.14,-.33],[.28,.54],[.26,1.17]][p.part];
     }
   }else{
     mount.position.set((p.site.x-.5)*3.59,(.5-p.site.y)*1.5386,high?.084:.064);
     set.rotation.z=spec.tilt;set.scale.setScalar(mm);
     if(host){
       host.scale.setScalar(13/3.96);host.rotation.x=Math.PI/2;
       workerStand.add(host);host.position.set(0,0,3.793);
     }
     if(p.index!==3)set.add(subject);
     if(p.index===0){
       subject.position.set(3.41,-.376,5.428);subject.rotation.set(.133,-.174,.88);
     }else if(p.index===1)subject.position.z=.702;
     else if(p.index===2)subject.position.z=.99;
   }
   shown=lab?tray:subject;
 }
 function pose(){
   let [az,el]=angle;
   if(el<-1.49){az+=Math.PI;el=-Math.PI-el;}
   // Leave the opposite pair of legs in view while examining the mite on a phone.
   if(p.mode==='worker'){
     const zoom=p.highlight?2.32:1;
     return {az,el,zoom,offset:tag.clone().multiplyScalar(p.highlight?scale:0)};
   }
   const mite=p.index===0;
   const zoom=p.part>=0&&p.mode==='specimen'?(mite ? 1.22 : 1.42):1;
   return {az,el,zoom,offset:tag.clone().multiplyScalar(zoom>1?scale*(mite ? .38 : .76):0)};
 }
 function point(){
   if(!subject)return null;
   if(enlarged(p))return tray.localToWorld(tag.clone());
   return shown.localToWorld(p.index===3?V(1.04,-.72,1.23):V());
 }
 function bar(){return labScale(p)*scale*(p.mode==='brood'?.407:1);}
 function pick(x,y,project,reach,camera){
   if(p?.mode==='worker'){
     if(!p.infested||!camera)return;
     const origin=tray.localToWorld(V()),look=camera.position.clone().sub(origin).normalize();
     // A click through the bee's back must not reveal the hidden mite.
     if(look.y>-.32||look.dot(V(0,-.88,.47))<.5)return;
     const q=project(point()),edge=project(tray.localToWorld(tag.clone().add(V(1,0,0))));
     const unit=Math.hypot(q.x-edge.x,q.y-edge.y);
     if(Math.hypot(q.x-x,q.y-y)<Math.max(16,reach*1.4,unit*.98))return 0;
     return;
   }
   if(p?.mode!=='specimen')return;
   let part,best=Math.max(22,reach*2);
   cases[p.index].parts.forEach(([,text,a,b,c],i)=>{
     const q=project(tray.localToWorld(V(a,b,c).multiplyScalar(p.index===3?13/3.96:1)));
     const d=Math.hypot(q.x-x,q.y-y);
     if(d<best){best=d;part=i;}
   });
   return part;
 }
 return {display,point,pose,bar,pick};
}

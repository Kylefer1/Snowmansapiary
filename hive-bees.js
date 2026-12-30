/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com
 * Three enlarged honeybee models and an instanced miniature colony. */
import {beeTextures} from './hive-textures.js?v=1';
import * as T from './vendor/three-0.170.0.min.js';
import {random,sheet} from './hive-art.js';
const v=(...xyz)=>new T.Vector3(...xyz);
const sphere=new T.SphereGeometry(1,32,20);
const segment=new T.CylinderGeometry(.78,1,1,10);
function shell(color,shine=.57){return new T.MeshStandardMaterial({color,roughness:shine,metalness:.04});}
const brown=shell(0x4c2a13),amber=shell(0xc47d2d),dark=shell(0x281b10),black=shell(0x130f0b,.25),gold=shell(0xffb721,.63);
function mesh(group,geo,mat,pos,part){
 const m=new T.Mesh(geo,mat);m.position.copy(pos);m.userData.part=part;
 m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function ball(group,mat,xyz,scale,part){
 const m=mesh(group,sphere,mat,v(...xyz),part);
 m.scale.set(...scale);return m;
}
function rod(group,a,b,r,mat,part){
 const start=v(...a),end=v(...b),diff=end.clone().sub(start);
 const m=mesh(group,segment,mat,start.clone().lerp(end,.5),part);
 m.scale.set(r,diff.length()+.008,r);
 m.quaternion.setFromUnitVectors(v(0,1,0),diff.normalize());
 return m;
}
function stripedBody(group,kind){
 const queen=kind===1,drone=kind===2,length=queen?2.95:drone?2.11:2.03;
 const points=[],slices=144;
 for(let i=0;i<=slices;i++){
   const t=i/slices;
   // A slender waist, overlapping tergites and a tapered or rounded tip.
   const rad=(drone?.765:queen?.61:.63)*Math.pow(Math.sin(t*Math.PI),drone?.44:.64)*(1.14-t*(drone?.09:queen?.45:.26))*(.982+.035*Math.cos(t*38));
   points.push(new T.Vector2(rad,t*length));
 }
 const geo=new T.LatheGeometry(points,42),colors=[],rnd=random(717);
 for(let j=0;j<geo.attributes.position.count;j++){
   const t=(j%(slices+1))/slices,wrap=(t*6.15+.13)%1;
   let c;
   if(queen)c=new T.Color(wrap<.16?0x713517:wrap<.32?0x9f4e17:0xc16821);
   else if(drone)c=new T.Color(wrap<.19?0xb5824b:wrap<.35?0x6c4426:0x372015);
   else c=new T.Color(wrap<.14?0xf9c16c:wrap<.42?0xc08034:0x3a2414);
   c.multiplyScalar((.86+rnd()*.2)*(t>.85?.61:1));colors.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=mesh(group,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.5}),v(.25,0,0),5);
 m.rotation.z=-Math.PI/2-.1;
 return length;
}
function makeWingTexture(){
 const canvas=sheet(512,222),g=canvas.getContext('2d');
 g.beginPath();g.moveTo(4,110);g.bezierCurveTo(118,10,376,-29,486,55);g.bezierCurveTo(542,113,431,189,299,200);g.bezierCurveTo(178,212,98,140,4,110);g.closePath();
 const fill=g.createLinearGradient(0,10,0,208);fill.addColorStop(0,'#fff0bade');fill.addColorStop(.44,'#cdf3ff74');fill.addColorStop(1,'#e8d7ac93');
 g.fillStyle=fill;g.fill();g.lineWidth=6;g.strokeStyle='#ad793d';g.stroke();g.clip();
 const veins=[[5,110,115,88,245,40,410,23],[5,110,146,112,258,151,333,199],[115,88,127,111,200,82,230,50],[146,112,163,166,202,176,259,152],[200,82,271,112,300,83,272,37],[270,113,257,150,329,142,350,89,300,83],[350,89,373,54,459,42],[330,142,392,157,438,126,366,67],[391,157,423,176],[238,94,222,134]];
 for(let i=0;i<veins.length;i++){g.beginPath();const e=veins[i];for(let n=0;n<e.length;n+=2)g.lineTo(e[n],e[n+1]);g.strokeStyle=i<2?'#7a4723ee':'#784620bb';g.lineWidth=i<2?4.5:2.6;g.stroke();}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return tex;
}
const wingMat=new T.MeshStandardMaterial({map:makeWingTexture(),side:T.DoubleSide,roughness:.22,transparent:true,depthWrite:false,alphaTest:.12});
const wingGeo=new T.PlaneGeometry(1,1);wingGeo.translate(.5,0,0);wingGeo.rotateX(-Math.PI/2);
function fur(group,center,radii,seed,count,part){
 const rnd=random(seed),coords=[],colors=[];
 for(let i=0;i<count;i++){
  const a=rnd()*Math.PI*2,b=rnd()*2-1,c=Math.sqrt(1-b*b);
  const dir=v(Math.cos(a)*c,b,Math.sin(a)*c);
  const start=dir.clone().multiply(v(...radii)).multiplyScalar(.989).add(v(...center));
  const end=dir.multiplyScalar(.024+.062*rnd()).add(start);end.x+=.034;
  coords.push(...start.toArray(),...end.toArray());
  const color=new T.Color([0xedac4e,0xb97532,0xdba462,0xffcc79,0x754420][i%5]);
  colors.push(color.r*.56,color.g*.56,color.b*.56,color.r,color.g,color.b);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const hair=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.65}));
 hair.userData.part=part;group.add(hair);
}
export function largeBee(kind){
 const bee=new T.Group(),queen=kind===1,drone=kind===2,wingBases=[],feelers=[];
 const mid=[-.23,.035,0],head=[-1.18,.08,0],tr=drone?[.78,.68,.77]:[.71,.6,.61],hr=drone?[.6,.61,.69]:[.51,.5,.55];
 ball(bee,queen?brown:amber,mid,tr,4);fur(bee,mid,tr,982,queen?1450:4300,4);
 ball(bee,dark,head,hr,0);fur(bee,head,hr,871,620,0);
 ball(bee,brown,[-1.47,-.17,0],[.24,.26,.28],0);
 const length=stripedBody(bee,kind);
 for(const sign of [-1,1]){
   const eye=ball(bee,black,[-1.27,drone?.244:.15,(drone?.361:.428)*sign],drone?[.494,.595,.41]:[.321,.361,.208],0);
   eye.rotation.z=-.31;
   if(drone)eye.rotation.x=-sign*.44;
   const gleam=ball(bee,shell(0xc6b098,.15),[-1.43,drone?.51:.343,(drone?.697:.58)*sign],[.034,.035,.015],0);
   gleam.rotation.x=-sign*.42;
   const antenna=new T.Group();antenna.position.set(-1.55,.13,sign*.14);bee.add(antenna);
   const joint=[-.33,.4,sign*.13];
   rod(antenna,[0,0,0],joint,.042,dark,1);
   ball(antenna,brown,joint,[.049,.05,.049],1);
   let p=joint;
   const n=drone?11:10;
   for(let i=1;i<=n;i++){const t=i/n;
     const end=[-.33-.675*t,.4+.23*Math.sin(t*2.15),sign*(.13+t*.33)];
     rod(antenna,p,end,.032+i*.00065,i%2?brown:dark,1);p=end;
   }
   feelers.push({mesh:antenna,sign});
   for(let j=0;j<3;j++){
     const hip=[-.62+j*.36,-.27,sign*.31],knee=[-.95+j*.78,-.5,sign*(j===2?.91:.77)],ankle=[-1.22+j*1.2,-1.02,sign*(j===2?1.21:.97)],toe=[-1.58+j*1.55,-1.14,sign*1.09];
     rod(bee,hip,knee,.076,brown,3);rod(bee,knee,ankle,j===2?.123:.068,dark,3);
     ball(bee,dark,knee,[.085,.088,.085],3);
     if(j===2&&!queen&&!drone){
       const pollen=ball(bee,gold,[.966,-.75,1.129*sign],[.21,.31,.15],3);pollen.rotation.z=.78;pollen.userData.pollen=true;
       for(let i=0;i<13;i++){
         const a=i*2.37;ball(bee,i%2?gold:amber,[.96+Math.sin(a)*.16,-.75+Math.cos(a)*.18,sign*1.247],[.046,.04,.042],3).userData.pollen=true;
       }
     }
     rod(bee,ankle,toe,.049,brown,3);rod(bee,toe,[toe[0]+(j-1)*.077,-1.083,toe[2]-.068*sign],.026,dark,3);
   }
   for(const rear of [true,false]){
     const pivot=new T.Group();
     pivot.position.set(rear?-.1:-.47,.416,sign*(drone?.44:.32));bee.add(pivot);
     pivot.rotation.y=-(rear?.85:.48)*sign;
     const wing=mesh(pivot,wingGeo,wingMat,v(0,0,0),2);wing.castShadow=false;
     wing.scale.set(rear?1.59:drone?2.96:2.6,1,(rear?.72:1.01)*sign);
     wing.renderOrder=rear?2:3;wingBases.push({pivot,rear,sign});
   }
 }
 for(let j=-1;j<=1;j++)ball(bee,black,[(drone?-1.68:-1.21)+(j===0?-.066:.02),drone?.479:.568,.125*j],[.048,.044,.048],0);
 const pins=[[-1.3,.21,drone?.7:.58],[-2.27,.76,.49],[1.14,.85,1.21],[.98,-.78,1.21],[-.31,.58,.15],[.25+length*.58,.05,.43]];
 return {bee,pins,animate(time){
   for(const {mesh,sign} of feelers){mesh.rotation.z=.085*Math.cos(2.1*time+sign);mesh.rotation.y=.088*Math.sin(time*2+sign);}
   for(const {pivot,rear,sign} of wingBases){
     pivot.rotation.z=(rear?.055:.145)+.03*Math.sin(time*2.7+sign*.3);
     pivot.rotation.x=sign*(.075+.04*Math.cos(time*2));
   }
 }};
}
// At frame scale the wing pairs and striped abdomen share their geometry
// across all workers. The two classic stripe meshes become eyes in HD.
let smallForms;
function detailedColony(){
 if(smallForms)return smallForms;
 const pts=[],slices=60,colors=[],rnd=random(929),shade=new T.Color();
 for(let i=0;i<=slices;i++){
   const t=i/slices;
   const radius=Math.pow(Math.max(0,Math.sin(t*Math.PI)),.55)*(1.19-.41*t)*(.953+.052*Math.sin((t*6%1)*2.13)-.012*Math.cos(37.7*t));
   pts.push(new T.Vector2(radius,2*t-1));
 }
 const abdomen=new T.LatheGeometry(pts,14);
 for(let i=0;i<abdomen.attributes.position.count;i++){
   const t=(i%(slices+1))/slices,band=(t*6)%1;
   shade.set(band<.12?0x62402c:band<.45&&t<.57?0xffd889:band<.795?0x533727:0xffefdd);
   shade.multiplyScalar((.73+.38*rnd())*(t>.88?.58:1));
   colors.push(shade.r,shade.g,shade.b);
 }
 abdomen.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 abdomen.rotateZ(-Math.PI/2);
 const body=new T.SphereGeometry(1,19,12);
 const coat=[];
 for(let i=0;i<body.attributes.position.count;i++){
   const h=body.attributes.position.getZ(i);
   shade.set(h>.84?0x49382b:h>.63?0x805d39:0xb98e53);
   shade.multiplyScalar(.61+.64*rnd());coat.push(shade.r,shade.g,shade.b);
 }
 body.setAttribute('color',new T.Float32BufferAttribute(coat,3));
 const wing=new T.PlaneGeometry(2,2,4,2),positions=wing.attributes.position;
 for(let i=0;i<positions.count;i++)positions.setZ(i,(1-positions.getX(i)**2)*.12);
 const wingMaterial=new T.MeshPhongMaterial({map:makeWingTexture(),transparent:true,opacity:.84,shininess:36,alphaTest:.08,side:T.DoubleSide,depthWrite:false});
 wingMaterial.forceSinglePass=true;
 const maps=beeTextures();
 const uv=abdomen.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*6);
 smallForms={abdomen,body,wing,wingMaterial,eye:new T.SphereGeometry(1,11,8),
    amber:new T.MeshStandardMaterial({...maps.plates,vertexColors:true,roughness:.69}),
    coat:new T.MeshStandardMaterial({...maps.pile,color:0xffdfaa,vertexColors:true,roughness:.82}),
    head:new T.MeshStandardMaterial({...maps.shell,color:0x3c2b22,roughness:.68}),
    facet:new T.MeshStandardMaterial({...maps.eye,color:0xc1baa5,roughness:.51})};
 return smallForms;
}
// Share all mesh data across a colony. One draw call per small body shape.
export function colony(max){
 const group=new T.Group(),items=[],dummy=new T.Object3D(),rot=new T.Euler(),quat=new T.Quaternion();
 function add(mat,segments=9){
   const m=new T.InstancedMesh(new T.SphereGeometry(1,segments,6),mat,max);
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;group.add(m);items.push(m);return m;
 }
 const ab=add(shell(0xffffff)),band=add(dark),band2=add(dark),thorax=add(brown),head=add(black);
 const wing=()=>add(new T.MeshPhongMaterial({color:0xffefce,transparent:true,opacity:.74,depthWrite:false,shininess:23}));
 const w1=wing(),w2=wing();
 const originals=items.map(item=>[item.geometry,item.material]);
 const copper=new T.Color(0xe0852b),yellow=new T.Color(0xeeb53d);
 const appendages=new T.InstancedMesh(new T.CylinderGeometry(.65,1,1,5),dark,max*16);
 appendages.frustumCulled=false;
 appendages.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const axis=v(0,1,0),a0=v(),a1=v();
 let hi=false;
 function detail(enabled){
   hi=enabled;
   if(hi&&!appendages.parent)group.add(appendages);
   if(!hi&&appendages.parent)group.remove(appendages);
   if(enabled){
     const hd=detailedColony();
     ab.geometry=hd.abdomen;ab.material=hd.amber;
     thorax.geometry=hd.body;thorax.material=hd.coat;
     head.material=hd.head;
     band.geometry=band2.geometry=hd.eye;band.material=band2.material=hd.facet;
     w1.geometry=w2.geometry=hd.wing;w1.material=w2.material=hd.wingMaterial;
   }else{
     items.forEach((item,i)=>{[item.geometry,item.material]=originals[i];});
   }
   copper.set(hi?0xc9844f:0xe0852b);yellow.set(hi?0xffcb75:0xeeb53d);
 }
 detail(false);
 function stick(index,x,y,z,X,Y,Z,rad){
   a0.set(x,y,z);a1.set(X,Y,Z);
   tmp.copy(a0).lerp(a1,.5);a1.sub(a0);
   scale.set(rad,a1.length(),rad);
   quat.setFromUnitVectors(axis,a1.normalize());
   local.compose(tmp,quat,scale).premultiply(dummy.matrix);appendages.setMatrixAt(index,local);
 }
 const local=new T.Matrix4(),tmp=new T.Vector3(),scale=new T.Vector3();
 function piece(m,i,x,y,z,l,b,h,spin=0,flap=0){
   tmp.set(x,y,z);scale.set(l,b,h);quat.setFromEuler(rot.set(flap,0,spin));
   local.compose(tmp,quat,scale).premultiply(dummy.matrix);m.setMatrixAt(i,local);
 }
 function place(i,x,y,z,size,a,phase,queen=false,flight=false){
   dummy.position.set(x,y,z);dummy.rotation.set(flight?-1.27:0,0,a);dummy.scale.setScalar(size);dummy.updateMatrix();
   if(hi){
     let k=i*16;
     for(const side of [-1,1]){
       for(let j=0;j<3;j++){
         const offset=Math.cos(phase*1.92+j*2.01+side)*.04;
         const x=-.314+j*.227+offset,y=.223*side;
         stick(k++,-.201+j*.085,side*.112,.023,x,y,-.061,.023);
         stick(k++,x,y,-.061,x+(j-1)*.118+offset,.289*side,-.154,.017);
       }
       stick(k++,-.38,.05*side,.058,-.497,.102*side,.091,.013);
       stick(k++,-.497,.102*side,.091,-.537,.166*side,.075,.012);
     }
   }
   const q=queen?1.44:1;
   piece(ab,i,.2*q,0,0,.29*q,.153,.134);
   ab.setColorAt(i,queen?copper:yellow);
   if(hi){
     piece(band,i,-.386,.092,.053,.073,.049,.066,.15);
     piece(band2,i,-.386,-.092,.053,.073,.049,.066,-.15);
   }else{
     piece(band,i,.18*q,0,.005,.044,.157,.139);piece(band2,i,.355*q,0,.001,.032,.133,.12);
   }
   piece(thorax,i,-.123,0,.013,.183,.171,.152);piece(head,i,-.355,0,.01,.115,.124,.122);
   const s=flight?Math.sin(phase)*.74:Math.sin(phase)*.055;
   piece(w1,i,.056,.157,.149,.266,.087,hi?.173:.021,.38+s*.38,s);
   piece(w2,i,.056,-.157,.149,.266,hi?-.087:.087,hi?-.173:.021,-.38-s*.38,-s);
 }
 function finish(n){if(hi){appendages.count=n*16;appendages.instanceMatrix.needsUpdate=true;}for(const m of items){m.count=n;m.instanceMatrix.needsUpdate=true;}ab.instanceColor.needsUpdate=true;}
 return {group,place,finish,detail};
}

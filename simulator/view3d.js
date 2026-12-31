import * as T from '../vendor/three-0.170.0.min.js';
import {colony,largeBee} from '../hive-bees.js?v=touch1';
import {articulateWorker} from './worker-legs.js?v=1-24-0';
import {largeBeeHD} from '../hive-macro.js?v=touch1';
import {waxField} from './wax-field.js?v=1-24-0';
import {crowdLimit,onComb} from './frame-motion.js?v=1-24-0';
import {sceneWidth as W,profileMM,frameMM as mm,shapeKey,readCell} from './frame-surface.js?v=1-24-0';
import {makePestViewer} from '../hive-pest-models.js?v=health1';
import {mm as sourceMM} from '../hive-pests.js?v=health1';
import {woodGrain,random} from '../hive-art.js';
import {lidSigns,boardGrain,woodUV} from './lid-signs.js?v=1-24-0';
import {jumper} from './jumper.js?v=1-24-0';
import {motion,floor,preyPose} from './jump-motion.js?v=1-24-0';
import {visitorFly} from './visitor-fly.js?v=1-24-0';
import {beeTextures} from '../hive-textures.js?v=1';
import {combStudy} from './comb-study.js?v=1-24-0';
import {isBee,studyParts} from './field-lens.js?v=1-24-0';
import {species,cases} from './observations.js?v=1-24-0';
import {clamp} from './core.js?v=1-24-0';

const V=(...v)=>new T.Vector3(...v);
function group(parent){const g=new T.Group();parent.add(g);return g}
function mat(color,extra={}){return new T.MeshStandardMaterial({color,roughness:.72,...extra})}
function mesh(p,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o;
}
function cube(p,m,x,y,z,a,b,c){return mesh(p,new T.BoxGeometry(a,b,c),m,x,y,z)}
function texture(canvas){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=3;
  return map;
}
function disposeTree(o){
  const geometries=new Set(),materials=new Set(),maps=new Set();
  o.traverse(m=>{
    if(m.geometry)geometries.add(m.geometry);
    if(m.material)for(const material of [m.material].flat()){
      materials.add(material);
      for(const key of ['map','bumpMap','normalMap','roughnessMap','alphaMap'])if(material[key])maps.add(material[key]);
    }
    if(m.isInstancedMesh)m.dispose();
  });
  for(const x of [...geometries,...materials,...maps])x.dispose();
}
// A small set of shared meshes for the tools. Attach each to the same
// transforms used by the rack, so a rotation or a lift never leaves it floating.
function keeperKit(stack,rack,face,steel,pine,dark){
  const grip=group(rack),tool=group(rack),smoker=group(stack),brush=group(face);
  const red=mat(0xb24a2c),brass=mat(0xd2a453,{metalness:.45}),leather=mat(0x704027);
  const handle=mat(0x2c302f),fiber=mat(0xe4c18a);
  for(const sign of [-1,1]){
    cube(grip,steel,0,.075,sign*.164,.44,.23,.034);
    cube(grip,brass,0,-.02,sign*.13,.44,.046,.084);
    cube(grip,handle,0,.31,sign*.12,.82,.087,.087);
    for(const x of [-.31,.31]){
      const arm=cube(grip,steel,x,.193,sign*.02,.046,.354,.045);
      arm.rotation.x=sign*.84;
    }
  }
  cube(grip,brass,0,.18,0,.755,.034,.037);
  cube(tool,steel,0,0,0,.92,.04,.13);
  cube(tool,red,-.04,.008,0,.53,.049,.14);
  cube(tool,steel,.46,-.054,0,.034,.122,.13);
  tool.rotation.set(.15,-.17,-.13);
  const barrel=(a,b,h,y,m)=>mesh(smoker,new T.CylinderGeometry(a,b,h,16),m,0,y,0);
  barrel(.254,.254,.64,0,steel);barrel(.263,.263,.058,-.31,dark);
  barrel(.265,.265,.07,.31,brass);barrel(.08,.254,.27,.48,steel);
  const tip=barrel(.04,.083,.285,.67,steel);tip.rotation.z=-.84;tip.position.x=.094;
  for(const y of [-.22,0,.21])barrel(.27,.27,.026,y,handle);
  cube(smoker,leather,-.343,0,0,.18,.55,.35);
  cube(smoker,pine,-.465,0,0,.04,.59,.39).rotation.z=.13;
  cube(brush,pine,.03,.18,0,.79,.079,.06);
  for(let i=0;i<12;i++)cube(brush,fiber,-.31+i*.038,.061,0,.035,.192+(i%3)*.008,.045);
  brush.rotation.z=.28;
  return function position(s,slot,top,exposed){
    grip.visible=s.ready;tool.visible=s.held==='tool'&&s.stage==='open'&&!s.table&&!s.rim;
    smoker.visible=s.held==='smoker'&&!s.table&&!s.rim;
    brush.visible=s.held==='brush'&&s.stage==='frame';
    if(grip.visible)grip.position.set(0,slot.position.y+.052,slot.position.z);
    if(tool.visible)tool.position.set(-1.31,slot.position.y+.186,slot.position.z+.145);
    if(smoker.visible){
      const closed=s.stage==='closed';
      smoker.rotation.z=-.63;smoker.position.set(-1.35,closed?-1.0:exposed+.07,closed?1.98:.36);
    }
    if(brush.visible)brush.position.set(W*.36,.05,.23);
  };
}
// A single seeded albedo map for the folded sheet metal. No extra model requests or shadow passes.
function galvanizedLid(){
  const panel=document.createElement('canvas'),rng=random(2034),w=panel.width=768,h=panel.height=640;
  const c=panel.getContext('2d',{alpha:false}),shine=c.createLinearGradient(0,0,w*.82,h);
  for(const [stop,value] of [[0,'#918f89'],[.22,'#c9cecb'],[.48,'#abb3b3'],[.8,'#d0d4cd'],[1,'#858e90']])shine.addColorStop(stop,value);
  c.fillStyle=shine;c.fillRect(0,0,w,h);
  for(let i=0;i<14200;i++){
    const x=w*rng(),y=h*rng(),length=3+13*rng(),a=Math.floor(6*rng())*Math.PI/3+rng()*.4;
    c.beginPath();c.moveTo(x,y);
    for(let j=0;j<4;j++){
      const d=length*(.3+rng()*.65),q=a+j*.53;
      c.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d);
    }
    c.fillStyle=rng()<.5?'#f3fbff1b':'#35424419';c.fill();
  }
  for(let i=0;i<320;i++){
    const x=w*rng(),y=h*rng();c.beginPath();c.moveTo(x,y);
    c.lineTo(x+10+83*rng(),y+(rng()-.5)*6);
    c.strokeStyle=rng()<.5?'#f9fffa32':'#30373823';c.lineWidth=.25+rng()*.9;c.stroke();
  }
  // Rolled edges, folded corners and screw heads sit in the plane of the cover.
  for(const [d,color,width] of [[2,'#323832',6],[6,'#f5f1db',4],[13,'#53534d',2],[16,'#d7ddda',3],[18,'#a9a99d',1]]){
    c.lineWidth=width;c.strokeStyle=color;c.strokeRect(d,d,w-d*2,h-d*2);
  }
  for(const dx of [1,-1])for(const dy of [1,-1]){
    c.save();c.translate(dx===1?0:w,dy===1?0:h);c.scale(dx,dy);
    c.lineWidth=2;c.strokeStyle='#5c605e';c.beginPath();c.moveTo(0,0);c.lineTo(17,17);c.stroke();
    for(const [x,y] of [[32,32],[w/3,10],[10,h/3]]){
      const m=c.createRadialGradient(x-1.5,y-1.6,.2,x,y,5);
      m.addColorStop(0,'#fdf8e6');m.addColorStop(.59,'#adb3b2');m.addColorStop(1,'#443f35');
      c.fillStyle=m;c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  return texture(panel);
}
export function threeView(canvas,h,high){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:high,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,high?1.75:1.15));
  const world=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.01,100);
  camera.position.set(0,0,16);camera.lookAt(0,0,0);
  const key=new T.DirectionalLight(0xfff4e3,2.35),rim=new T.DirectionalLight(0xf4f2ea,.92);
  key.position.set(-4,6,6);rim.position.set(5,2,-5);
  world.add(key,rim,new T.HemisphereLight(0xf4eee2,0x8e7660,1.15));
  const pivot=group(world),stack=group(pivot),lid=group(stack),frame=group(pivot),face=group(frame),macro=group(pivot);
  const wood=texture(woodGrain()),pine=mat(0xf5d591,{map:wood}),honey=mat(0xf9bc3b,{map:wood});
  const grain=texture(boardGrain(high));grain.wrapS=grain.wrapT=T.MirroredRepeatWrapping;
  const paint=mat(0xf8f4df,{map:grain,bumpMap:grain,bumpScale:.018}),strip=mat(0xe6c993,{map:grain,bumpMap:grain,bumpScale:.018,roughness:.84});
  const dark=mat(0x553113),trim=mat(0x92918b,{metalness:.35,roughness:.56});
  const traffic=colony(13);traffic.detail(high);stack.add(traffic.group);
  const bars=[],panels=[],barMaterials=[],thick=.18,ratio=mm/sourceMM;
  let H=profileMM.deep.height*mm;
  const topBees=colony(high?38:19);
  topBees.detail(high);topBees.group.rotation.x=-Math.PI/2;stack.add(topBees.group);
  const visible=Math.min(high?38:19,Math.max(3,Math.round(h.adult.reduce((a,b)=>a+b,0)/640)));
  const beeSeed=random(721+h.id);
  const walkers=Array.from({length:visible},(_,i)=>({bar:i%h.width,x:(beeSeed()-.5)*2.72,offset:beeSeed()*8}));
  const brass=mat(0x815837,{metalness:.44,roughness:.48}),fastener=new T.CylinderGeometry(.019,.019,.008,8);
  const highlight=mat(0xffbb41,{map:grain,emissive:0x6c3303,emissiveIntensity:.16});
  const pullFace=mesh(stack,new T.PlaneGeometry(W,1),mat(0xffffff));
  pullFace.visible=false;
  let preview=null;
  function showPull(d){
    if(d===preview)return;
    preview=d;pullFace.material.map?.dispose();
    pullFace.material.map=d?texture(d.comb.canvas):null;pullFace.material.needsUpdate=true;
  }
  cube(stack,dark,0,-1.18,0,4.34,.21,3.53);
  cube(stack,pine,0,-1.29,.22,4.5,.12,4.02);
  cube(stack,dark,0,-1.06,0,4.13,.29,3.24);
  const boxes=[],rack=group(stack),green=mat(0x84c4b2,{map:grain});
  let top=-.92;
  for(const [name,m] of [['body',paint],['expansion',green],['super',mat(0xffc455,{map:grain})]]){
    const height=profileMM[shapeKey(h,name)].box*mm;
    if(!h.parts[name])continue;
    const walls=group(stack),y=top+height/2;
    for(const side of [-1,1]){
      woodUV(cube(walls,m,0,y,side*1.65,4.21,height-.016,.13));
      woodUV(cube(walls,m,side*2.04,y,0,.13,height-.016,3.2));
      cube(walls,dark,0,y+.12,side*1.719,1.16,.095,.025);
      cube(walls,pine,0,y+.178,side*1.739,1.21,.058,.08);
      const joints=Math.round(height/.215);
      for(let j=0;j<joints;j++)cube(walls,pine,side*1.99,top+(j+.5)*height/joints,1.72,.18,height/joints*.43,.016);
    }
    top+=height;boxes.push({name,top,walls});
  }
  for(let i=0;i<h.width;i++){
    const z=1.52-(i+.5)*3.04/h.width;
    const aged=strip.clone();aged.color.setHSL(.102+(i%3)*.009,.38+(i%4)*.035,.62+(i%5)*.03);barMaterials.push(aged);
    const bar=woodUV(cube(rack,aged,0,.85,z,3.95,.115,2.85/h.width),i*.34,.66+i*.31);
    for(const end of [-1,1])cube(bar,mat(0x68431f,{roughness:.94}),end*1.91,.056,0,.034,.014,2.55/h.width);
    bars.push(bar);panels.push(cube(rack,honey,0,.32,z,3.6,.94,.11));
    // The stamped numbers sit on the wood itself, including on a moving bar.
    const card=document.createElement('canvas');card.width=96;card.height=80;
    const ink=card.getContext('2d');ink.fillStyle='#4f2d18';ink.font='bold 64px sans-serif';
    ink.textAlign='center';ink.textBaseline='middle';ink.fillText(String(i+1),48,44);
    const no=mesh(bar,new T.PlaneGeometry(.25,.21),new T.MeshBasicMaterial({map:texture(card),transparent:true,depthWrite:false}),-1.53,.058,0);
    no.rotation.x=-Math.PI/2;
    if(high)for(const side of [-1,1])mesh(bar,fastener,brass,side*1.77,.06,0);
  }
  cube(lid,pine,0,.999,0,4.38,.162,3.62);cube(lid,trim,0,1.137,0,4.54,.13,3.77);
  if(high){
    const zinc=galvanizedLid();
    const cap=mesh(lid,new T.PlaneGeometry(4.54,3.77),mat(0xf3f7ff,{
      map:zinc,bumpMap:zinc,bumpScale:.013,roughness:.58,metalness:.14
    }),0,1.204,0);
    cap.rotation.x=-Math.PI/2;
  }
  for(const side of [-1,1])cube(lid,trim,0,1.04,side*1.86,4.54,.22,.076);
  // The clean stand is part of the starter kit. In the wide view the
  // inverted lid supports the actual boxes removed from the active stack.
  const table=group(stack),spareBars=group(table),standWood=mat(0xb88957,{map:wood});
  const offset=5.22,restHeight=-.914;
  table.position.x=offset;
  for(const side of [-1,1]){
    cube(table,standWood,0,-1.282,side*1.37,4.81,.16,.29);
    cube(table,standWood,side*1.83,-1.46,0,.31,.21,3.59);
    cube(table,trim,0,-1.49,side*1.32,3.73,.08,.13);
    for(const end of [-1,1]){
      cube(table,trim,side*1.83,-1.68,end*1.44,.217,.41,.219);
      cube(table,dark,side*1.83,-1.892,end*1.44,.28,.062,.28);
    }
  }
  cube(spareBars,dark,0,-.18,0,3.97,.26,3.115);
  for(let i=0;i<h.width;i++)cube(spareBars,pine,0,-.079,bars[i].position.z,3.956,.114,2.85/h.width);
  const drape=new T.PlaneGeometry(4.115,1,42,12);
  const clothPos=drape.attributes.position;
  for(let i=0;i<clothPos.count;i++){
    const x=clothPos.getX(i),y=clothPos.getY(i);
    clothPos.setZ(i,.014*Math.sin(x*6+y)+.009*Math.sin(y*14+.48*x)-Math.pow(x/2.052,16)*.058);
  }
  drape.computeVertexNormals();
  const canvasCloth=document.createElement('canvas');canvasCloth.width=384;canvasCloth.height=128;
  const weave=canvasCloth.getContext('2d');
  weave.fillStyle='#94c9b1';weave.fillRect(0,0,384,128);
  for(let x=0;x<384;x+=3){
    weave.fillStyle='#10493c22';weave.fillRect(x,0,1,128);
    weave.fillStyle='#faefd244';weave.fillRect(0,x,384,1);
  }
  for(const y of [2,6,121,125]){
    weave.fillStyle=y%3===0?'#fcf4d9':'#165341';weave.fillRect(0,y,384,2);
  }
  const woven=mat(0xffffff,{map:texture(canvasCloth),side:T.DoubleSide,roughness:.96});
  const drapes=[mesh(stack,drape,woven),mesh(stack,drape,woven)],spareDrape=mesh(table,drape,woven);
  for(const d of [...drapes,spareDrape])d.rotation.x=-Math.PI/2;
  const targets=[];
  for(const box of boxes)box.walls.traverse(o=>{if(o.isMesh){o.userData.box=box.name;targets.push(o)}});
  targets.push(...bars,...drapes,spareDrape,...spareBars.children);
  function supports(s,exposed,slot,isTable,clear){
    table.visible=isTable;
    for(const box of boxes){
      const aside=box.top>exposed;
      box.walls.visible=!aside||isTable;
      box.walls.position.set(aside?offset:0,aside?restHeight-exposed:0,0);
    }
    const restTop=top-exposed+restHeight;
    spareBars.visible=top>exposed;
    spareBars.position.y=restTop;
    spareDrape.visible=spareBars.visible&&s.cloth;
    spareDrape.position.y=restTop+.042;spareDrape.scale.y=3.245;
    for(const m of [...spareBars.children,spareDrape])m.userData.box=boxes.at(-1).name;
    for(const m of [...bars,...drapes])m.userData.box=s.layer;
    for(let i=0;i<2;i++){
      const sign=i?1:-1,far=sign*1.579,near=slot.position.z+sign*1.70/h.width;
      const d=drapes[i],length=sign*(far-near);
      d.visible=s.cloth&&length>.018&&clear;
      d.position.set(0,exposed+.047,(near+far)/2);d.scale.y=Math.max(.001,length);
    }
  }
  const placeTools=keeperKit(stack,rack,face,trim,pine,dark);
  const rails=[],ends=[];
  for(const side of [-1,1]){
    rails.push(cube(frame,pine,side*(W/2+.05),0,0,.115,1,thick));
    ends.push(cube(frame,pine,0,0,0,W+(side===1?.62:.23),side===1?.145:.12,thick+.04));
  }
  const waxPlane=mesh(face,new T.PlaneGeometry(W,1),mat(0xffffff),0,0,.060);
  // Use millimetres in the same coordinate system as the worker cells.
  // The upper end anchors in the wax. The lower end of an empty cup stays open.
  const cup=group(face),bud=mat(0xd69a4f,{roughness:.91,side:T.DoubleSide});
  function cellWall(shape){
    const shell=new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(x*mm,y*mm)),high?36:18);
    const p=shell.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)/mm,y=p.getY(i)/mm,z=p.getZ(i)/mm,theta=Math.atan2(x,z);
      const bump=1+.053*Math.sin(theta*7+y*.47)*Math.cos(y*2.15)+.022*Math.sin(theta*13-y*.72);
      p.setXYZ(i,x*bump*mm,y*mm,(z*bump+Math.max(0,6-y)*.14)*mm);
    }
    shell.computeVertexNormals();return mesh(cup,shell,bud);
  }
  const full=cellWall([[.01,-10],[2.3,-9.7],[3.7,-8.6],[4.5,-6.8],[4.8,-5.2],[4.4,-3.4],[4.7,-1.8],[5.05,0],[4.8,2],[5.1,4],[5.3,6],[5.7,8],[3,9],[.02,9.3]]);
  const hollow=cellWall([[3.15,0],[3.7,-2.6],[4.35,-3.4],[4.85,-2.95],[4.8,-1],[4.6,1.8],[3.5,4.2],[1.8,5.9],[.1,6.2]]);
  const interior=mesh(cup,new T.CircleGeometry(mm*3.8,18),mat(0x623716,{side:T.DoubleSide}),0,-mm*2.4,mm);
  interior.rotation.x=Math.PI/2;
  const nub=mesh(cup,new T.SphereGeometry(1,10,8),bud,0,mm*6,-mm*3);
  nub.scale.set(6.3*mm,4.8*mm,6*mm);
  const workers=colony(crowdLimit);workers.detail(high);face.add(workers.group);
  const macroBees=[],specimens=[],models=[],study=combStudy(macro);
  let jump=null,signs=null;
  let studyUnit=0,drone=null;
  // Representative head-to-tip lengths. Antennae and legs are outside it.
  const beeSettings={3:[0,.78,3.96,13],4:[1,.79,4.8,17],8:[2,.86,4.1,15]};
  const visitor=visitorFly(stack),flyStudy=visitorFly(macro,true);
  let prey=null;
  const pad=document.createElement('canvas');pad.width=pad.height=96;
  const pen=pad.getContext('2d'),gradient=pen.createRadialGradient(48,48,0,48,48,47);
  gradient.addColorStop(0,'#391907bc');gradient.addColorStop(1,'#39190700');
  pen.fillStyle=gradient;pen.fillRect(0,0,96,96);
  const groundShade=mesh(stack,new T.PlaneGeometry(.185,.118),new T.MeshBasicMaterial({map:texture(pad),transparent:true,depthWrite:false}));
  groundShade.rotation.x=-Math.PI/2;
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:groundShade.material.map,transparent:true,opacity:.68,depthWrite:false
  }),crowdLimit),shadePose=new T.Object3D();
  shadows.frustumCulled=false;
  shadows.renderOrder=-1;face.add(shadows);
  const thread=new T.Line(new T.BufferGeometry().setFromPoints([V(),V()]),
    new T.LineBasicMaterial({color:0xf4fffc,transparent:true,depthWrite:false}));
  thread.frustumCulled=false;thread.visible=false;stack.add(thread);
  function getBee(n){
    if(macroBees[n])return macroBees[n];
    const body=high?largeBeeHD(n):largeBee(n);
    // Use the shared compound-eye relief even in light mode. Replace
    // only these two local meshes, leaving the viewer's materials alone.
    if(!high){
      const surface=mat(0xc7bcb6,{...beeTextures().eye,roughness:.51});
      for(const m of body.bee.children){
        if(m.userData.part!==0||!m.isMesh||Math.abs(m.position.x+1.27)>.0001)continue;
        m.material=surface;
      }
    }
    if(!n)articulateWorker(body,high);
    return macroBees[n]=body;
  }
  for(let i=0;i<3;i++){
    const floor=group(face),stage=group(macro);
    specimens.push(makePestViewer(stage,floor,()=>getBee(0)));models.push({floor,stage});
  }
  const ray=new T.Raycaster(),point=new T.Vector3();
  let data=null,relief=null,brood=null,prev='',lastStage='',started=0,flipStart=-20,lastSide=-1,macroBee=null;
  function setFrame(d){
    if(preview)showPull(null);
    if(d===data)return;
    data=d;prev='';cup.visible=!!d.cup;
    H=mm*d.comb.height;
    waxPlane.scale.y=H;for(const side of rails)side.scale.y=H+.12;
    ends[0].position.y=-(H/2+.055);ends[1].position.y=H/2+.07;
    for(const p of d.pests){
      const stand=models[p.index].floor;
      stand.scale.setScalar(ratio);
      stand.position.set((p.site.x-.5)*W*(1-ratio),(.5-p.site.y)*(H-1.5386*ratio),.06*(1-ratio));
    }
    if(d.drone&&!drone){
      // Only one close worker-sized visitor needs non-instanced geometry.
      drone=largeBee(2);face.add(drone.bee);
      drone.bee.scale.setScalar(15*mm/4.1);
    }
    if(drone)drone.bee.visible=!!d.drone;
    if(cup.visible){
      cup.position.set((d.cup.u-.5)*W,(.5-d.cup.v)*H,.089);
      full.visible=d.cup.full;hollow.visible=interior.visible=!d.cup.full;
      nub.position.y=mm*(d.cup.full?6:3);
      cup.rotation.x=-.1;
    }
    if(relief){relief.removeFromParent();disposeTree(relief);relief=null}
    if(brood){brood.removeFromParent();disposeTree(brood);brood=null}
    waxPlane.material.map?.dispose();waxPlane.material.map=texture(d.comb.canvas);waxPlane.material.needsUpdate=true;
    if(high){
      const wax=waxField(d.comb);
      brood=wax.ornament;relief=wax.shell;
      face.add(brood,relief);
    }
  }
  function subjectChanged(s){
    const k=[s.stage,s.frame,s.side,s.subject,s.spider,s.trace,s.study].join(':');
    if(k===prev)return;prev=k;
    const specimen=s.subject;
    studyUnit=study.show(specimen,s.study,!!data?.cup?.full);
    jump?.root.removeFromParent();
    if(macroBee)macroBee.bee.removeFromParent();macroBee=null;
    for(let i=0;i<3;i++){
      const occurrence=s.stage==='frame'?data?.pests.find(p=>p.index===i):null;
      specimens[i].display(specimen===i?{index:i,mode:'specimen',part:-1}:occurrence,high);
    }
    if(isBee(specimen)){
      const [kind,scale]=beeSettings[specimen];
      macroBee=getBee(kind);macro.add(macroBee.bee);
      macroBee.bee.position.set(specimen===4?-.3:-.07,0,0);
      macroBee.bee.scale.setScalar(scale);macroBee.bee.rotation.set(.24,-.3,0);
    }
    flyStudy.root.visible=specimen===7;
    if(specimen===7){flyStudy.root.scale.setScalar(.62);flyStudy.root.rotation.set(.63,-.5,0)}
    if(specimen===5||(s.spider||s.trace==='traces')&&s.stage==='open'){
      jump??=jumper(high);
      (specimen===5?macro:stack).add(jump.root);
      jump.root.visible=specimen===5||s.trace!=='traces';
      jump.root.scale.setScalar(specimen===5?.225:mm);
      jump.root.position.set(0,0,0);jump.root.rotation.set(.18,0,0);
    }
  }
  // Hold the panel and the camera separately. A pointer or a numbered
  // anatomy button chooses the same 3D location on the current model.
  function markers(s){
    if(s.subject===null)return [];
    const index=s.subject,items=studyParts(index,cases);
    if(!items.length)return [];
    return items.map((a,i)=>{
      let q;
      if(isBee(index))q=macroBee.bee.localToWorld(V(...macroBee.pins[i]));
      else if(index<=2)q=models[index].stage.children[0].localToWorld(V(...a.slice(2)));
      else if(index===5)q=jump.point(i);
      else if(index===7)q=flyStudy.root.localToWorld(V(...a.slice(2)));
      else q=study.point(a.slice(2),!!data?.cup?.full);
      return {q,i};
    });
  }
  function projectedPins(s,width,height){
    return markers(s).map(({q,i})=>{
      const p=q.project(camera);
      return {x:(p.x+1)*width/2,y:(1-p.y)*height/2,i};
    });
  }
  let cameFromBox=false,returning=false,initialPull=0;
  function draw(s,t){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return {marks:[],scale:0};
    const aspect=width/height;
    const inLab=s.subject!==null,inFrame=s.stage==='frame'&&!inLab;
    const isTable=s.stage==='open'&&s.table&&!s.rim&&!inLab;
    const span=isTable?11.5:inLab?5.1:inFrame?4.67:boxes.length===3?7.1:6.51;
    const exposed=s.stage==='closed'?top:(boxes.find(o=>o.name===s.layer)?.top??top);
    const room=s.stage==='closed'?Math.max(5.85,exposed*.91+4.04):Math.max(5.82,exposed*.57+4.67);
    const wide=Math.max(span,aspect*(isTable?9.1:inLab?4.52:inFrame?2.62:room))/s.zoom;
    const tall=wide/aspect;
    if(canvas.width!==Math.floor(width*renderer.getPixelRatio())||canvas.height!==Math.floor(height*renderer.getPixelRatio()))renderer.setSize(width,height,false);
    camera.left=-wide/2;camera.right=wide/2;camera.top=tall/2;camera.bottom=-tall/2;camera.updateProjectionMatrix();
    pivot.position.set(s.x*wide/width,-s.y*tall/height,0);
    if(lastStage!==s.stage){
      cameFromBox=s.stage==='frame'&&lastStage==='open';
      returning=s.stage==='open'&&lastStage==='frame';
      initialPull=clamp(s.startPull||0);
      started=t;lastStage=s.stage;lastSide=s.side;flipStart=-20;
    }
    if(inFrame&&s.side!==lastSide){flipStart=t;lastSide=s.side}
    const q=s.motion?clamp((t-started)*2.2):1,ease=q*q*(3-2*q);
    const raising=inFrame&&cameFromBox&&q<1&&s.side===0;
    const seating=!inLab&&!isTable&&returning&&s.stage==='open'&&q<1&&!s.ready&&!s.rim;
    const inTransit=raising||seating;
    const progress=raising?ease:seating?1-ease:inFrame?1:0;
    const openView=isTable?.464:s.rim?.82:s.stage==='closed'?1.02:1.18;
    pivot.rotation.set(s.pitch+(inLab?0:openView+(.04-openView)*progress),s.yaw+(inLab?0:isTable?-.17:-.15*(1-progress)),0,'YXZ');
    stack.visible=!inLab&&(!inFrame||raising);frame.visible=inFrame||seating;macro.visible=inLab;
    const lift=s.stage==='closed'?0:returning||inFrame?1:ease;
    const highest=Math.max(exposed,top-exposed+restHeight);
    const baseY=isTable?-.13-Math.max(0,highest-2.8)*.6:
      s.stage==='closed'?(1.1-exposed)*.5:(.9-exposed)*.74,slot=bars[s.frame-1];
    const depth=profileMM[shapeKey(h,s.layer)].height*mm;
    const pull=clamp(s.pull||0)*depth;
    stack.position.set(isTable?-offset*.5:0,baseY-(inTransit?progress*5.8:0),0);
    supports(s,exposed,slot,isTable,stack.visible&&s.stage!=='closed');
    rack.position.y=exposed-.91;
    bars.forEach((bar,i)=>{
      const selected=i===s.frame-1;
      bar.visible=panels[i].visible=!(inTransit&&selected);
      bar.material=selected?highlight:barMaterials[i];
      bar.position.y=.85+(selected?pull:0);
      panels[i].position.y=bar.position.y-.065-depth/2;
      panels[i].scale.y=depth/.94;
    });
    placeTools(s,slot,top,exposed);
    pullFace.visible=!!preview&&s.ready&&pull>0;
    if(pullFace.visible){
      pullFace.position.set(0,rack.position.y+panels[s.frame-1].position.y,slot.position.z+.06);
      pullFace.scale.y=depth;
    }
    lid.position.set(-lift*3.45,top-.91+lift*.96,-lift*1.92);lid.rotation.z=lift*.16;
    lid.visible=isTable||lift<.99;
    if(isTable){lid.position.set(offset,0,0);lid.rotation.z=Math.PI}
    // Draw the actual lifted frame in the slot, clear the top edge first,
    // then bring it toward the lens. Reverse the path to seat it again.
    const seated=baseY+exposed-.125-depth/2+(raising?initialPull*depth:0);
    const close=clamp((progress-.33)/.67);
    frame.position.set(0,seated*(1-progress)+.19*Math.sin(progress*Math.PI),slot.position.z*(1-close)+.6*close);
    frame.rotation.x=-.12*Math.sin(progress*Math.PI);
    const flip=s.motion?clamp((t-flipStart)*2.4):1;
    frame.rotation.y=(s.side?1:-1)*(flip<.5?flip:flip-1)*Math.PI;
    if(stack.visible){
      const count=!s.rim&&s.flight>0?Math.min(13,Math.round(4+9*s.flight)):0;
      for(let j=0;j<count;j++){
        const a=t*(.7+(j%3)*.23)+j*3.7,q=Math.max(0,Math.sin(a));
        const z=1.96+q*(.5+j%4*.23);
        traffic.place(j,Math.sin(j*11.1)*1.4+q*Math.sin(2.7*a),-1.04+q*(.34+j%7*.108),z,.15,Math.sin(a)*1.6,t*21+j,false,true);
      }
      if(count)traffic.finish(count);traffic.group.visible=count>0;
    }
    subjectChanged(s);
    const marks=[];
    topBees.group.visible=stack.visible&&s.stage!=='closed'&&!inTransit&&!s.rim;
    if(topBees.group.visible){
      let count=0;
      for(const bee of walkers){
        const bar=bars[bee.bar];
        if((bee.bar===s.frame-1&&s.ready)||(s.cloth&&bee.bar!==s.frame-1))continue;
        const phase=t*.61+bee.offset;
        const dx=.127*Math.sin(phase),retreat=(s.cover||0)*Math.sign(bee.x||1)*.18;
        const x=bee.x+dx+retreat,z=bar.position.z+Math.cos(phase*2)*.043;
        const y=exposed+.038;
        topBees.place(count++,x,-z,y,13*mm,Math.cos(phase)*1.29,t*4+bee.offset);
        if(!s.ready)marks.push({pos:V(x,y,z),base:stack,index:3});
      }
      topBees.finish(count);
    }
    if(inFrame&&data){
      // The full relief is only needed on approach. Preserve the cell
      // mapping when zooming out to the less expensive canvas atlas.
      const macroCells=high&&s.zoom>=1.22&&!inTransit;
      if(relief)relief.visible=macroCells;
      if(brood)brood.visible=macroCells;
      const z=macroCells?.096:.081;
      let i=0,j=0;
      for(const b of data.bees){
        const p=onComb(b,t,s);
        const x=p.x*mm-W/2,y=H/2-p.y*mm;
        if(b.drone&&drone){
          drone.bee.position.set(x,y,z+.021);
          drone.bee.rotation.set(Math.PI/2,0,-p.angle,'ZXY');drone.animate?.(t);
        }else workers.place(i++,x,y,z,mm*13,-p.angle,t*4+b.phase,b.queen);
        shadePose.position.set(x+.007,y-.01,z-.014);
        shadePose.rotation.z=-p.angle;shadePose.scale.set(mm*(b.queen?22:17),mm*(b.drone?12:10),1);
        shadePose.updateMatrix();shadows.setMatrixAt(j++,shadePose.matrix);
        marks.push({pos:V(x,y,b.drone?z+.021:z),base:face,index:b.queen?4:b.drone?8:3});
      }
      shadows.count=j;shadows.instanceMatrix.needsUpdate=true;
      workers.group.visible=i>0;if(i)workers.finish(i);
      if(cup.visible)marks.push({pos:V(),base:cup,index:6});
      for(const p of data.pests)marks.push({pos:V((p.site.x-.5)*W,(.5-p.site.y)*H,.107),base:face,index:p.index});
    }
    if(inLab&&macroBee){
      if(s.subject===3){
        const lesson=s.detail===3;
        if(lesson)macroBee.bee.rotation.set(0,0,0);
        else macroBee.bee.rotation.set(.24,-.3,0);
        macroBee.pose(lesson?s.loadTime:0,lesson);
      }
      macroBee.animate?.(t);
    }
    if(s.subject===7)flyStudy.flap(t*6);
    if(prey)prey.bee.visible=false;
    groundShade.visible=visitor.root.visible=thread.visible=false;
    const sign=!inLab&&s.stage==='open'&&['silk','cast','traces'].includes(s.trace)?s.trace:'';
    if(sign)signs??=lidSigns(stack,mm,high);
    signs?.draw(sign,-1.37,exposed-.008-floor*mm,1.65);
    if(jump?.root.parent){
      if(!inLab){
        // On the box only, the idle animation loops out of the way.
        // A magnified replay holds the ending and can be stepped by hand.
        const covered=sign==='silk'||sign==='traces';
        const phase=covered?.56:s.rim?s.rimTime:(t-started)%12;
        const m=motion(phase),facing=m.turn,foot=exposed-.008-floor*mm;
        const x0=-1.37,x=x0+m.x*mm,z=1.65;
        jump.root.position.set(x,foot+m.y*mm,z);
        groundShade.position.set(x,exposed-.007,z);groundShade.visible=true;
        groundShade.material.opacity=sign==='traces'?.34:.89-m.rise*.74;
        groundShade.scale.setScalar(.81+m.rise*.33);
        jump.root.rotation.set(0,facing,0);jump.animate(phase,m);
        if(m.arc>0&&phase<6.2){
          const to=stack.worldToLocal(jump.silk()),line=thread.geometry.attributes.position;
          line.setXYZ(0,x0+47.5*mm,exposed-.006,z);
          line.setXYZ(1,to.x,to.y,to.z);line.needsUpdate=true;
          thread.material.opacity=.81*(1-clamp((phase-5.77)/.43));
          thread.visible=true;
        }
        if(s.rim){
          const target=preyPose(m,s.hunt),{caught}=target;
          const px=x0+mm*target.x,py=foot+mm*target.y,pz=z+mm*target.z;
          if(!covered&&s.hunt==='bee'){
            if(!prey){
              prey=high?largeBeeHD(0):largeBee(0);
              stack.add(prey.bee);prey.bee.scale.setScalar(13*mm/3.96);
            }
            prey.bee.visible=true;prey.bee.position.set(px,py,pz);
            prey.bee.rotation.set(caught?.28:0,caught?facing-Math.PI/2:0,caught?.16:0);
            if(!caught)prey.animate?.(phase);
            marks.push({pos:V(px,py,pz),base:stack,index:3});
          }else if(!covered&&target.visible){
            visitor.root.visible=true;visitor.root.position.set(px,py,pz);visitor.root.scale.setScalar(mm);
            visitor.root.rotation.y=caught?facing:-1.22;visitor.flap(caught?0:phase*19);
            marks.push({pos:V(),base:visitor.root,index:7});
          }
          const aim=covered?V(x,foot,z):V(x+mm*Math.sin(facing)*(7+9*(1-m.arc)),foot+mm*(3+m.y*.32),z);
          stack.updateWorldMatrix(true,false);
          aim.applyMatrix4(stack.matrixWorld).sub(pivot.position);
          pivot.position.x-=aim.x;pivot.position.y-=aim.y;
        }
        marks.push({pos:V(),base:jump.root,index:5});
      }else jump.animate(t);
    }
    if(inLab&&s.detail>=0){
      const target=markers(s)[s.detail]?.q;
      if(target){
        target.sub(pivot.position);pivot.position.x-=target.x;pivot.position.y-=target.y;
      }
    }
    renderer.render(world,camera);
    const projected=marks.map(o=>{
      point.copy(o.pos).applyMatrix4(o.base.matrixWorld).project(camera);
      return {x:(point.x+1)*width/2,y:(1-point.y)*height/2,index:o.index};
    });
    let unit=mm;
    if(inLab){
      if(isBee(s.subject)){
        const [,scale,body,length]=beeSettings[s.subject];
        unit=scale*body/length;
      }else unit=studyUnit||(s.subject<3?4.4/species[s.subject].span:s.subject===5?.225:.62);
    }
    let grip=null;
    if(s.ready&&s.stage==='open'&&!inLab){
      point.set(0,.12,0).applyMatrix4(slot.matrixWorld).project(camera);
      grip={x:(point.x+1)*width/2,y:(1-point.y)*height/2};
    }
    let tool=null;
    if(!inLab&&!s.rim&&!isTable){
      if(s.stage==='closed')point.set(0,s.held==='smoker'?-1.06:top-.76,s.held==='smoker'?1.94:0).applyMatrix4(stack.matrixWorld);
      else if(s.stage==='frame')point.set(W*.29,-.16,.15).applyMatrix4(face.matrixWorld);
      else point.set(0,.08,0).applyMatrix4(slot.matrixWorld);
      point.project(camera);
      tool={x:(point.x+1)*width/2,y:(1-point.y)*height/2};
    }
    return {marks:projected,scale:unit*width/wide,grip,tool,pins:inLab?projectedPins(s,width,height):[]};
  }
  function hit(x,y){
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    const pos=ray.intersectObject(waxPlane,false)[0]?.uv;
    return pos&&data?readCell(data.comb,pos.x,1-pos.y):null;
  }
  function pickBox(x,y){
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    const target=ray.intersectObjects(targets.filter(m=>m.visible&&m.parent.visible),false)[0];
    return target?.object.userData.box;
  }
  function pickBar(x,y){
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    const bar=ray.intersectObjects(bars,false)[0]?.object;
    return bar?bars.indexOf(bar)+1:null;
  }
  function dispose(){
    if(jump&&!jump.root.parent)disposeTree(jump.root);
    for(const model of macroBees)if(model?.bee&&!model.bee.parent)disposeTree(model.bee);
    disposeTree(world);renderer.dispose();renderer.forceContextLoss();
  }
  // Cap older GPUs at the original 1700 px atlas. The denser texture does not change any cell locations.
  const waxPixels=high&&renderer.capabilities.maxTextureSize>=2550?6:4;
  return {mode:high?'3D • high':'3D • light',waxPixels,draw,hit,pickBox,pickBar,setFrame,showPull,dispose};
}

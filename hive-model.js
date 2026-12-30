/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com */
import {beeTarget,axisDistance,wingCovers} from './hive-touch.js?v=touch1';
import * as T from './vendor/three-0.170.0.min.js';
import {clamp,mix,smooth,random,paintPrairie,woodGrain,cellAt,cells,beePose,sheet} from './hive-art.js';
import {colony,largeBee} from './hive-bees.js?v=touch1';
import {largeBeeHD} from './hive-macro.js?v=touch1';
import {hiveSurfaces,combRelief,prairieScene} from './hive-materials.js?v=health1';
import {lifeModel} from './hive-cell.js?v=hd2';
import {examples} from './hive-lessons.js?v=hd2';
import {makeSwarm} from './hive-swarm.js?v=field2';
import {broodSurface} from './hive-brood.js?v=health1';
import {makePestViewer} from './hive-pest-models.js?v=health1';
import {enlarged,closeZoom} from './hive-pests.js?v=health1';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const twoPI=Math.PI*2;
export function make3D(canvas,back,s,wake){
 const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
 gl.setClearColor(0,0);
 gl.shadowMap.enabled=true;
 gl.shadowMap.type=T.PCFSoftShadowMap;
 const world=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.05,90);
 const sky=new T.HemisphereLight(0xfff3d9,0x88725b,1.75);
 const sun=new T.DirectionalLight(0xffe7b1,2.28);sun.position.set(5,9,5);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:28});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.015;sun.shadow.bias=-.00022;sun.shadow.radius=2;
 const rim=new T.DirectionalLight(0xffeac2,1.35);rim.position.set(-5,3,-6);
 const fill=new T.DirectionalLight(0xfff4e3,.61);fill.position.set(-4,1,4);
 world.add(camera,sky,sun,rim,fill);
 const assembly=new T.Group(),lid=new T.Group(),inner=new T.Group(),honey=new T.Group(),brood=new T.Group(),feet=new T.Group(),lifted=new T.Group();
 const excluder=new T.Group(),layers=[lid,inner,honey,excluder,brood,feet];
 world.add(assembly,lifted);assembly.add(...layers);
 const texture=(c)=>{let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,gl.capabilities.getMaxAnisotropy());return t;};
 const grain=texture(woodGrain()),wax=texture(s.comb.canvas);
 function material(color,map=null,metalness=0,roughness=.78){return new T.MeshStandardMaterial({color,map,roughness,metalness});}
 const fir=material(0xffd599,grain),pale=material(0xfffae9,grain),ochre=material(0xffb334,grain),deep=material(0x92521d,grain),base=material(0x7c4d2a,grain),shadow=material(0x28190d),zinc=material(0xb8baba,null,.28,.48),cap=material(0xe9e9e1,null,.24,.44),comb=material(0xfff6db,wax,0,.67),waxEdge=material(0xda8b2a),snow=material(0xf5f8ff),pinMat=material(0x5f5543,null,.4);
 const cube=new T.BoxGeometry(1,1,1);
 function box(group,x,y,z,dx,dy,dz,mat,tag){
   const m=new T.Mesh(cube,mat);m.scale.set(dx,dy,dz);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;
   m.userData.tag=tag;group.add(m);return m;
 }
 const barX=i=>(i-3.5)*.39;
 const front=[],winterOnly=[],barMeshes=[];
 function buildBox(root,bottom,height,mat,isTop){
   const y=bottom+height/2;
   for(const side of [-1,1]){
     const wall=box(root,0,y,side*2.04,3.38,height,.14,mat,'wall');
     if(side===1&&!isTop)front.push(wall);
     box(root,side*1.62,y,0,.14,height,3.95,mat,'wall');
     const hand=box(root,0,y+.11,side*2.115,.99,.145,.022,deep,'wall');
     const grip=box(root,0,y+.171,side*2.133,1.04,.079,.062,isTop?fir:ochre,'wall');
     const sideHand=box(root,side*1.695,y+.11,0,.025,.145,1.12,deep,'wall');
     const sideLip=box(root,side*1.715,y+.17,0,.06,.073,1.18,isTop?fir:ochre,'wall');
     if(side===1&&!isTop)front.push(hand,grip);
     for(const end of [-1,1]){
       for(let k=0;k<(isTop?3:4);k++){
         const join=box(root,1.61*end,bottom+.112+k*(height/(isTop?3:4)),2.046*side,.168,.16,.147,isTop?fir:deep,'wall');
         if(!isTop&&side===1)front.push(join);
         const nail=box(root,1.596*end,join.position.y,side*2.125,.037,.035,.012,pinMat,'wall');nail.castShadow=false;
         if(!isTop&&side===1)front.push(nail);
       }
     }
   }
   box(root,0,bottom+.015,0,3.39,.03,4.235,deep,'wall');
   for(let i=0;i<8;i++){
     const bar=box(root,barX(i),bottom+height-.079,0,.343,.127,3.93,i%3===0?pale:fir,'bar');
     bar.userData.frame=i;
     if(!isTop){
       barMeshes.push(bar);
       const f=box(root,barX(i),bottom+height*.45,0,.188,height-.23,3.74,waxEdge,'bar');
       f.userData.frame=i;bar.userData.panel=f;
     }
   }
 }
 buildBox(brood,-1.26,1.8,ochre,false);
 buildBox(honey,.54,1.19,pale,true);
 // Wood rim, tightly spaced parallel wires and support rods. Picking
 // the space between rods must lift the grate, never a bar below it.
 for(const side of [-1,1]){
    box(excluder,side*1.636,.601,0,.138,.12,4.26,fir);
    box(excluder,0,.601,side*2.064,3.16,.12,.133,fir);
 }
 const wires=new T.InstancedMesh(new T.CylinderGeometry(.009,.009,3.16,8),material(0xe4e6e4,null,.32,.33),64);
 const support=new T.InstancedMesh(new T.CylinderGeometry(.014,.014,4,8),zinc,6);
 const dummy=new T.Object3D();
 for(let i=0;i<64;i++){
   dummy.rotation.z=Math.PI/2;dummy.position.set(0,.622,(i-31.5)*.0624);dummy.updateMatrix();wires.setMatrixAt(i,dummy.matrix);
 }
 for(let i=0;i<6;i++){
   dummy.rotation.set(Math.PI/2,0,0);dummy.position.set((i-2.5)*.562,.601,0);dummy.updateMatrix();support.setMatrixAt(i,dummy.matrix);
 }
 const gridHit=new T.Mesh(new T.BoxGeometry(3.43,.117,4.26),new T.MeshBasicMaterial({visible:false}));
 gridHit.position.y=.601;excluder.add(wires,support,gridHit);
 wires.castShadow=true;support.castShadow=true;
 box(inner,0,1.799,0,3.44,.109,4.24,fir);
 for(const i of [-1,1]){
   box(inner,i*1.64,1.877,0,.16,.06,4.24,deep);
   box(inner,0,1.877,i*2.042,3.29,.06,.16,deep);
 }
 box(inner,0,1.862,0,.62,.016,.29,shadow);
 box(lid,0,2.013,0,3.65,.23,4.48,zinc);
 box(lid,0,2.135,0,3.73,.068,4.56,cap);
 box(lid,0,1.90,0,3.67,.03,4.49,deep);
 winterOnly.push(box(lid,0,2.229,0,3.68,.12,4.54,snow));
 const stamp=sheet(512,112),cx=stamp.getContext('2d');cx.fillStyle='#543617';cx.font='bold 62px Georgia';cx.textAlign='center';cx.fillText('Snowman’s',256,60);cx.font='bold 25px sans-serif';cx.fillText('A  P  I  A  R  Y',256,98);
 const name=new T.Mesh(new T.PlaneGeometry(1.9,.42),new T.MeshBasicMaterial({map:texture(stamp),transparent:true,depthWrite:false}));
 name.position.set(0,-.72,2.13);brood.add(name);front.push(name);
 // Stand, bottom board, landing board and entrance reducer.
 for(const x of [-1.32,1.32])for(const z of [-1.6,1.6])box(feet,x,-1.92,z,.32,1.05,.35,base);
 for(const x of [-1.32,1.32])box(feet,x,-1.74,0,.28,.33,4.14,base);
 box(feet,0,-1.97,1.58,2.75,.21,.16,base);
 box(feet,0,-1.5,.19,3.51,.18,4.69,fir);
 box(feet,0,-1.338,0,3.3,.148,4,shadow);
 for(const side of [-1,1])box(feet,side*1.32,-1.337,.06,.724,.155,4.08,deep);
 box(feet,0,-1.572,2.428,3.51,.089,.25,deep);
 const shadeCanvas=sheet(256,256),sh=shadeCanvas.getContext('2d'),grad=sh.createRadialGradient(128,128,4,128,128,128);
 grad.addColorStop(0,'#180e06b9');grad.addColorStop(.55,'#1e140977');grad.addColorStop(1,'#0f080000');sh.fillStyle=grad;sh.fillRect(0,0,256,256);
 const shade=new T.Mesh(new T.PlaneGeometry(8,7.2),new T.MeshBasicMaterial({transparent:true,map:texture(shadeCanvas),depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.position.set(-.32,-2.46,-.31);feet.add(shade);
 const floor=new T.Mesh(new T.PlaneGeometry(18,18),new T.ShadowMaterial({opacity:.18,transparent:true}));floor.receiveShadow=true;floor.rotation.x=-Math.PI/2;floor.position.y=-2.45;feet.add(floor);
 const W=3.59,H=1.5386;
 // One removable frame positioned between the other bars when seated.
 box(lifted,0,.835,0,3.94,.13,.34,fir,'frame');
 box(lifted,0,-.82,0,3.78,.1,.21,fir,'frame');
 for(const d of [-1,1])box(lifted,d*1.85,0,0,.115,1.6,.225,fir,'frame');
 const face=box(lifted,0,0,0,W,H,.121,comb,'comb');
 const workers=colony(62),foragers=colony(18),cluster=colony(235);
 lifted.add(workers.group);assembly.add(foragers.group,cluster.group);
 winterOnly.push(box(brood,0,-.36,1.91,3.05,1.62,.034,comb,'winter'));
 function placeCluster(){
 const rng=random();
 for(let n=0;n<220;n++){
   const a=2.3999*n,rad=Math.sqrt(n/220);
   cluster.place(n,Math.cos(a)*rad*1.31,-.32+Math.sin(a)*rad*.68,2.02+(1-rad)*.28+rng()*.05,.2+rng()*.037,rng()*twoPI,0);
 }
 cluster.finish(220);
 }
 placeCluster();
 const bees=[],ray=new T.Raycaster(),ndc=new T.Vector2();
 let selected=null,phase=0,goal=0,az=.53,el=.34,z=1,panX=0,panY=0;
 let targetAz=az,targetEl=el,targetZ=1,targetX=0,targetY=0,w=1,h=1,span=1,studio=false,paintKey='',lastStep=-1;
 let panDepth=0,targetDepth=0;
 const comparing=()=>s.lesson==='sizes';
 const analytic=()=>s.step===6&&!comparing();
 const pestLab=()=>enlarged(s.pest);
 const onFrame=()=>!pestLab()&&s.lesson!=='life'&&[4,5,7].includes(s.step);
 const separated=()=>s.lesson==='layers';
 const life=()=>s.lesson==='life';
 const scenery=prairieScene(()=>{paintKey='';wake();});
 let high=null,surfaces,relief,development,lastLesson='',swarm,pests;
 const swarming=()=>s.lesson==='swarm';
 // Keep just one relief in GPU memory when a visitor changes frames.
 function changeComb(){
   if(wax.image===s.comb.canvas)return;
   wax.image=s.comb.canvas;wax.needsUpdate=true;
   if(!relief)return;
   lifted.remove(relief);
   const resources=new Set();
   relief.traverse(obj=>{
     if(obj.isInstancedMesh)resources.add(obj);
     if(obj.geometry)resources.add(obj.geometry);
     if(obj.material&&!obj.material.userData.keepOnFrameChange){
       resources.add(obj.material);
       if(obj.material.map)resources.add(obj.material.map);
       if(obj.material.bumpMap)resources.add(obj.material.bumpMap);
     }
   });
   for(const item of resources)item.dispose();
   relief=null;
 }
 function quality(){
   if(high===s.hd)return;
   high=s.hd;
   if(high&&!surfaces)surfaces=hiveSurfaces(assembly,lifted,{fir,pale,ochre,deep,base,zinc,cap,pinMat},grain,wake);
   surfaces?.(high);
   workers.detail(high);foragers.detail(high);
   // The winter cluster is dense. Keep the limb data off for the distant bees.
   floor.visible=!high;
   shade.material.opacity=high?.87:1;
   sky.color.set(high?0xfff5e4:0xfff3d9);sky.groundColor.set(high?0x9e8267:0x88725b);sky.intensity=high?1.65:1.75;
   sun.color.set(high?0xfff3d5:0xffe7b1);sun.intensity=high?2.16:2.28;
   if(high)sun.position.set(6.5,8,3.6);else sun.position.set(5,9,5);
   rim.color.set(high?0xffefdb:0xffeac2);rim.intensity=high?1.87:1.35;
   fill.color.set(high?0xdbe8fc:0xfff4e3);fill.intensity=high?.78:.61;
   paintKey='';
   if(w>1&&h>1)resize(w,h);
 }
 function paint(){
   const key=[s.winter,studio,w,h,high].join('|');
   if(paintKey===key)return;
   paintKey=key;
   const scale=Math.min(1.75,Math.sqrt(2200000/Math.max(w*h,1)));
   if(!high||!scenery(back,Math.round(w*scale),Math.round(h*scale),s.winter,studio))
      paintPrairie(back,w*1.4,h*1.4,s.winter,studio);
 }
 function defaults(){
   const views=[[.53,.32],[.55,.5],[.52,.839],[.64,.82],[.17,.075],[0,0],[-.23,.5],[0,0]];
   [targetAz,targetEl]=s.winter?[.15,.17]:swarming()?[0,.033]:comparing()?[0,.33]:separated()?[.46,.186]:life()?[.154,.135]:views[s.step];targetZ=1;targetX=targetY=targetDepth=0;
 }
 function focus(){
   const cell=s.spot||cells[s.cell];
   if(pestLab()){
     const {az,el,zoom,offset}=pests.pose();
     targetAz=az;targetEl=el;targetZ=zoom;
     targetX=offset.x;targetY=offset.y;targetDepth=offset.z;
     return;
   }
   if(s.step===5&&s.focus&&cell){
     targetZ=s.pest?closeZoom(s.pest):s.pickedWorker!==undefined?6:s.health?13.4:s.study?5:s.lesson==='quiz'?4.45:s.spot?4.25:3.25;
     targetX=(cell.x-.5)*W;targetY=(.5-cell.y)*H;limit();
   }
   if(analytic()&&s.part>=0&&high){
     // Orbit around the feature so rotating a close-up keeps it in view.
     const mark=selected.pins[s.part];
     const close=[
       [-.68,.51,2.24],[-.34,.47,1.88],[.26,1.1,1.52],
       [-.07,-.23,1.48],[.04,1.25,2.07],[.3,.56,1.58]
     ];
     [targetAz,targetEl,targetZ]=close[s.part];
     targetX=mark[0]*.82-(s.kind===1?.25:0);
     targetY=mark[1]*.78;targetDepth=mark[2]*.5;
   }
 }
 function limit(){
   const rate=1-1/targetZ;
   const maxX=rate*(onFrame()?W/2+.14:2.5), maxY=rate*(onFrame()?H/2+.25:2.1);
   targetX=clamp(targetX,-maxX,maxX);targetY=clamp(targetY,-maxY,maxY);
 }
 function reset(){defaults();}
 function snap(){
   phase=goal;az=targetAz;el=targetEl;z=targetZ;panX=targetX;panY=targetY;panDepth=targetDepth;
 }
 const comparisons=[];
 function beeModel(kind,hd){
   const index=kind+(hd?3:0);
   if(!bees[index]){
     bees[index]=(hd?largeBeeHD:largeBee)(kind);
     bees[index].animate(0);bees[index].bee.visible=false;
     world.add(bees[index].bee);
   }
   return bees[index];
 }
 function specimen(kind){
   const result=beeModel(kind,high);
   result.bee.visible=true;
   return result;
 }
 function update(prev,resetView){
   quality();changeComb();
   if(swarming()&&!swarm){swarm=makeSwarm(T,colony);world.add(swarm.group);}
   if(swarm)swarm.group.visible=swarming();
   goal=Math.min(4,s.step);
   if(s.winter)goal=0;
   const sequential=prev+1===s.step&&s.step<=4;
   // When the box is ready for another exercise, its top bars and
   // pointer targets must already agree, even after a high-zoom clue.
   const jump=lastStep===-1||s.still||s.step===3&&(s.health||s.pest)&&!(prev===2&&s.health?.visit)||(!sequential&&Math.abs(goal-phase)>1.6)||prev===6&&s.step!==6||s.winter||lastLesson!==s.lesson&&!(prev===2&&s.health?.visit);
   lastLesson=s.lesson;
   if(selected)selected.bee.visible=false;
   selected=null;
   for(const item of comparisons){
     item.bee.visible=false;item.bee.position.set(0,0,0);item.bee.scale.setScalar(1);
   }
   comparisons.length=0;
   if(s.pest&&!pests)pests=makePestViewer(world,lifted,hd=>beeModel(0,hd));
   pests?.display(s.pest,high);
   if(comparing()){
     // Scale by the distance from the head to the abdominal tip.
     for(const [i,{mm}] of examples.entries()){
       const model=specimen(i),ratio=mm*.263/[3.96,4.77,4.07][i];
       model.bee.scale.setScalar(ratio);
       model.bee.position.set(-2.33+ratio*1.72,(1-i)*3.065,0);
       model.animate(0);comparisons.push(model);
     }
   }
   if(analytic()){
     selected=specimen(s.kind);
   }
   if(life()){
     if(!development){development=lifeModel();world.add(development.root);}
     development.update(s.day);
   }
   if(development)development.root.visible=life();
   if(onFrame()&&high&&!relief){
     const detail=broodSurface(s.comb.spots,W,H);
     relief=combRelief(s.comb.spots,W,H);
     relief.add(detail.group);lifted.add(relief);
   }
   if(relief)relief.visible=high;
   if(resetView){defaults();focus();}
   if(jump||pestLab()&&s.pest.mode!=='worker'||resetView&&s.pest&&z>6)snap();
   lastStep=s.step;
   // A cutaway replaces the front wall for a winter view.
   for(const panel of front)panel.visible=!s.winter;
   for(const item of winterOnly)item.visible=s.winter;
   for(const b of barMeshes){b.visible=b.userData.frame!==s.frame||s.winter||separated();b.userData.panel.visible=b.visible;}
   cluster.group.visible=s.winter;
   studio=analytic()||s.step>=5||separated();paint();
 }
 function resize(width,height){
   if(!(width>0&&height>0))return;
   w=width;h=height;
   const dpr=Math.min(Math.max(high?1.35:1,window.devicePixelRatio||1),high?2:1.75,Math.sqrt((high?2560000:1770000)/(w*h)));
   // setSize clears the drawing buffer even for a no-op resize. Avoid
   // erasing the current view during browser chrome and panel changes.
   if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)||gl.getPixelRatio()!==dpr){
     gl.setDrawingBufferSize(w,h,dpr);
     paintKey='';
   }
   paint();
 }
 function drag(dx,dy){
   if(onFrame()&&targetZ>1.02){
     const rate=span*z/targetZ/h;
     targetX-=dx*rate;targetY+=dy*rate;limit();
   }else{
     targetAz-=dx*.009;targetEl+=dy*.009;
     if(onFrame()){targetAz=clamp(targetAz,-.79,.79);targetEl=clamp(targetEl,-.64,.64);}
     else if(analytic()||pestLab())targetEl=clamp(targetEl,-1.46,1.5);
     else if(comparing()){targetEl=clamp(targetEl,-.36,.52);targetAz=clamp(targetAz,-.7,.7);}
     else if(swarming()){targetAz=clamp(targetAz,-.71,.71);targetEl=clamp(targetEl,-.43,.5);}
     else if(life()){targetAz=clamp(targetAz,-.82,1.23);targetEl=clamp(targetEl,-.92,.92);}
     else if(separated())targetEl=clamp(targetEl,-.13,.48);
     else targetEl=clamp(targetEl,.09,1.35);
   }
 }
 function zoom(f,from,to=from){
   const before=targetZ,base=span*z/h;
   targetZ=clamp(targetZ*f,1,onFrame()?(s.pest||s.health||s.step===5&&high?26:6):separated()||comparing()?1.75:3.15);
   if(onFrame()&&targetZ>1.02){
     targetAz=targetEl=0;
     if(from&&to){
       // Work in the destination camera so successive pinch events compose
       // without the easing of the visible camera pulling the anchor away.
       targetX+=base*((from.x-w/2)/before-(to.x-w/2)/targetZ);
       targetY-=base*((from.y-h/2)/before-(to.y-h/2)/targetZ);
     }
   }
   if(onFrame())limit();
 }
 function updateAssembly(t){
   const a=smooth(phase),b=smooth(phase-1),e=smooth(phase-2),c=smooth(phase-3);
   if(pestLab()){
     assembly.visible=lifted.visible=false;
     return {a:0,b:0,c:0};
   }
   if(swarming()){
     assembly.visible=lifted.visible=false;
     swarm.update(s.swarmStep,s.still?0:Math.max(0,t-s.swarmAt),s.still,high);
     return {a:0,b:0,c:0};
   }
   if(separated()){
     // Maintain the physical order with enough space to pick each part.
     for(const [i,layer] of layers.entries()){
       layer.position.set(0,[2.53,1.64,.94,.27,-.51,-1.76][i],0);
       layer.visible=true;layer.rotation.set(0,0,0);
     }
     assembly.visible=true;lifted.visible=foragers.group.visible=false;
     return {a:0,b:0,c:0};
   }
   feet.position.y=brood.position.y=0;
   const lift=s.winter?0:.122;
   lid.position.set(-1.54*a-5*b,lift+.97*a+3.2*b,-.71*a-1.5*b);
   lid.rotation.z=.068*a;lid.visible=phase<1.995;
   inner.position.set(-4*b,lift+3.95*smooth((phase-1)*1.5),-.44*b);
   inner.visible=phase<1.94;
   honey.position.set(-5.5*smooth((phase-1.4)*1.67),lift+2.4*smooth((phase-1.1)*1.65),-1.7*b);
   honey.visible=phase<1.996;
   excluder.position.set(-5.95*smooth((phase-2.27)*1.37),1.38*smooth((phase-2)*1.9)+.57*e,-1.2*e);
   excluder.rotation.z=.246*e;excluder.visible=!s.winter&&phase<2.994;
   const up=smooth((phase-3)*1.54),turn=smooth((phase-3.46)*1.852);
   lifted.position.set(barX(s.frame)*(1-turn),-.351+2.645*up+.21*turn,.05*turn);
   lifted.rotation.y=-Math.PI*.5*(1-turn);
   lifted.visible=!s.winter&&!analytic()&&!life()&&!comparing()&&phase>1.82;
   assembly.visible=!analytic()&&!life()&&!comparing()&&phase<3.966;
   foragers.group.visible=phase<1.99&&!s.winter;
   if(foragers.group.visible){
     for(let i=0;i<18;i++){
       const p=i*2.77,rt=t*(.66+i%5*.1)+p,rad=.5+.5*Math.cos(rt),a=rad*rad;
       foragers.place(i,Math.sin(p*4)*(.95+a*2.51)+Math.sin(rt*3)*.19,-1.25+a*(1.2+Math.sin(p*2.2)*1.19)+Math.cos(rt*2.6)*.12,2.24+a*(1.11+.5*Math.cos(p*7)),.139+.026*(i%3),Math.sin(rt*1.8)*1.35+p,t*29+p,false,true);
     }foragers.finish(18);
   }
   workers.group.visible=!s.bareComb;
   if(lifted.visible&&workers.group.visible){
     const layout=s.study?.bees||s.bees;
     const count=s.study?layout.length:s.step===5?9:layout.length;
     for(let i=0;i<count;i++){
       const bee=layout[i],p=beePose(bee,t);
       workers.place(i,(p.u-.5)*W,(.5-p.v)*H,high?.104:.095,bee.queen?.239:.17,p.angle,bee.phase+3*t,bee.queen);
     }workers.finish(count);
   }
   return {a,b,c};
 }
 function driveCamera(t){
   const {a,b,c}=updateAssembly(t);
   let y=-.06+.47*a-.65*b+2.735*c;
   const aspect=w/h;
   const big=analytic(),frameSpan=s.step===4?4.85:4.38;
   const stack=separated()||comparing(),compactLayers=stack&&h<390;
   const minH=pestLab()?(s.pest.index===0&&s.pest.mode!=='brood'?4.74:4.08):swarming()?4.92:stack?(compactLayers?10.66*h/Math.max(80,h-47):10.66):life()?3.64:big?4.68:mix(7.37+a*1.69-b*2.25,2.85,c);
   const minW=pestLab()?4.98:swarming()?7.65:stack?6.38/Math.max(.36,1-123/w):life()?6.51:big?6.87:mix(7.3,frameSpan,c);
   span=Math.max(minH,minW/aspect)/z;
   const center=V(panX+(big&&s.kind===1?.25:0),panY+(swarming()||pestLab()?0:big?-.05:separated()?.236:life()?0:y),panDepth);
   if(stack){
     if(comparing())center.y=(1-s.kind)*3.065*(z-1)*1.18;
     const shift=(w<600?58:26)*span/h;
     center.x-=shift*Math.cos(az);center.z+=shift*Math.sin(az);
     if(compactLayers)center.y-=22*span/h;
   }
   camera.position.copy(V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(15)).add(center);
   camera.top=span/2;camera.bottom=-camera.top;camera.right=span*aspect/2;camera.left=-camera.right;
   camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function render(time,dt,dirty){
   paint();
   const t=s.still?0:time;
   if(s.still)snap();
   const speed=1-Math.exp(-12*dt);
   phase+=clamp(goal-phase,-1.65*dt,1.65*dt);
   az=mix(az,targetAz,speed);el=mix(el,targetEl,speed);z=mix(z,targetZ,speed);
   panX=mix(panX,targetX,speed);panY=mix(panY,targetY,speed);panDepth=mix(panDepth,targetDepth,speed);
   driveCamera(t);
   if(selected)selected.animate(t);
   gl.render(world,camera);
   return Math.abs(goal-phase)+Math.abs(targetAz-az)+Math.abs(targetEl-el)+Math.abs(targetZ-z)+Math.abs(panX-targetX)+Math.abs(panY-targetY)+Math.abs(panDepth-targetDepth)>.002;
 }
 function project(p){
   const q=p.clone().project(camera);return {x:(q.x+1)*w/2,y:(1-q.y)*h/2};
 }
 function point(b,t){const p=beePose(b,s.still?0:t);return lifted.localToWorld(V((p.u-.5)*W,(.5-p.v)*H,.11));}
 function marker(time){
   if(s.pest&&s.step>=4){
     const p=pests.point();
     if(!p)return null;
     if(s.pest.mode==='worker')return {...project(p),size:2.06*4.4/17.25*h/span};
     return {...project(p),size:clamp([.035,.13,.257,.067][s.pest.index]*h/span,28,Math.min(w,h)*.67)};
   }
   if(s.step===0)return project(lid.localToWorld(V(.3,2.2,1.17)));
   if(s.step===1)return project(honey.localToWorld(V(0,1.18,2.2)));
   if(s.step===2)return project(excluder.localToWorld(V(.1,.673,.1)));
   if(s.step===3)return project(brood.localToWorld(V(barX(s.frame),.55,.7)));
   if(s.step===4)return project(lifted.localToWorld(V(.52,.12,.12)));
   if(s.step===6&&selected&&s.part>=0)return project(V(...selected.pins[s.part]));
   if(s.pickedWorker!==undefined&&s.study?.bees[s.pickedWorker]){
      return {...project(point(s.study.bees[s.pickedWorker],time)),size:.246*h/span};
   }
   if(s.step===7)return {...project(point(s.bees[Math.max(0,s.cursor)],time)),size:.414*h/span};
   const p=s.spot||cells[s.cell];
   if(s.step===5&&p)return {...project(lifted.localToWorld(V((p.x-.5)*W,(.5-p.y)*H,.077))),size:(s.spot||z>7?.091:s.study?.107:s.lesson==='quiz'?.184:.243)*h/span};
 }
 function beeAt(x,y,time,reach){
   const layout=s.study?.bees||s.bees;
   const bodies=layout.slice(0,s.study||s.step===7?layout.length:9).map(b=>{
     const p=beePose(b,s.still?0:time),unit=b.queen?.239:.17;
     const end=d=>project(lifted.localToWorld(V((p.u-.5)*W+Math.cos(p.angle)*unit*d,
         (.5-p.v)*H+Math.sin(p.angle)*unit*d,high?.11:.095)));
     return {a:end(-.37),b:end(b.queen?.58:.38),r:unit*.215*h/span};
   });
   return beeTarget(x,y,bodies,reach,s.step===7);
 }
 function aim(x,y){
   ndc.set(2*x/w-1,1-2*y/h);ray.setFromCamera(ndc,camera);
 }
 function anatomyAt(x,y,reach){
   const meshes=[];
   selected.bee.traverseVisible(m=>{if(m.isMesh&&m.userData.part!==undefined)meshes.push(m);});
   // Let a ray pass through the invisible corners of each wing's image.
   const first=ray.intersectObjects(meshes,false).find(i=>i.object.userData.part!==2||wingCovers(i));
   if(first)return {part:first.object.userData.part};
   // A thin feeler or foot can be only a couple of pixels wide. Measure
   // to its projected segment, so even the very tip remains selectable.
   let best=reach||3,part;
   for(const m of meshes){
     const id=m.userData.part;
     if(id!==1&&id!==3||m.isInstancedMesh)continue;
     const axis=u=>project(V(0,u,0).applyMatrix4(m.matrixWorld));
     const d=axisDistance(x,y,axis(-.5),axis(.5));
     if(d<best){best=d;part=id;}
   }
   if(part!==undefined)return {part};
   for(const [index,coords] of selected.pins.entries()){
     const pt=project(V(...coords)),d=Math.hypot(pt.x-x,pt.y-y);
     if(d<best){best=d;part=index;}
   }
   return part===undefined?null:{part};
 }
 function hit(x,y,time=0,reach=0){
   aim(x,y);
   if(comparing()){
     for(const [i,m] of comparisons.entries())if(ray.intersectObject(m.bee,true).some(h=>h.object.isMesh&&(h.object.userData.part!==2||wingCovers(h))))return {kind:i};
     return null;
   }
   if(life()||swarming()||s.lesson==='quiz')return null;
   if(pestLab()){
     const part=pests.pick(x,y,project,reach,camera);
     return part===undefined?null:{pestPart:part};
   }
   if(analytic()&&selected)return anatomyAt(x,y,reach);
   // Only widen a tap when it missed the whole object. Never jump past
   // the current removal step or choose a different adjacent top bar.
   function hardware(){
     if(separated()){
       for(const result of ray.intersectObjects(layers,true)){
         const o=result.object;
         if(o===shade||o===floor||!o.visible)continue;
         const layer=layers.indexOf(o.parent);if(layer!==-1)return {layer};
       }
       return null;
     }
     if(s.step===4)return ray.intersectObjects(lifted.children.filter(o=>o.userData.tag),false).length?{action:true}:null;
     const group=[lid,honey,excluder,brood][s.step];
     if(s.step===3){
       // Intersect the plane of the top bars once. Include the narrow
       // spaces between bars and the removable frame's empty slot.
       const at=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.5245),V());
       if(at&&Math.abs(at.x)<=1.558&&Math.abs(at.z)<=1.97)return {action:true,frame:clamp(Math.round(at.x/.39+3.5),0,7)};
     }
     const hits=ray.intersectObjects(group.children.filter(b=>b.visible),false);
     if(hits.length)return {action:true,frame:hits[0].object.userData.frame};
     if(s.step===1&&ray.intersectObjects(inner.children,false).length)return {action:true};
     if(s.step===3&&ray.intersectObject(lifted,true).length)return {action:true,frame:s.frame};
     return null;
   }
   if(separated()||s.step<=4){
     const direct=hardware();
     if(direct||!reach)return direct;
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4;
       aim(x+Math.cos(a)*reach*.82,y+Math.sin(a)*reach*.82);
       const nearby=hardware();if(nearby)return nearby;
     }
     return null;
   }
   if(!s.pest&&!s.bareComb){
     const bee=beeAt(x,y,time,reach);
     if(bee>=0)return {bee};
   }
   const f=ray.intersectObject(face)[0];
   if(f?.uv&&f.face.normal.z>.9){
     const spot={x:f.uv.x,y:1-f.uv.y};
     if(s.study)return {spot};
     return {cell:cellAt(s.comb.spots,spot.x,spot.y),spot};
   }
   return null;
 }
 function layerPoint(i){
   const y=[2.116,1.848,1.19,.622,-.34,-1.51][i];
   return project(layers[i].localToWorld(V(-Math.cos(az)*1.23,y,Math.sin(az)*1.23)));
 }
 function sizePoint(i){return project(V(0,(1-i)*3.065,0));}
 return {resize,render,hit,marker,reset,update,drag,zoom,
    workerPoint(i,t){
      if(phase<3.92)return null;
      return {...project(point(s.study.bees[i],t)),size:.17*h/span};
    },nearComb:()=>onFrame()&&targetZ>=2.3,layerPoint,sizePoint,scaleBar:()=>pestLab()?pests.bar()*h/span:0};
}

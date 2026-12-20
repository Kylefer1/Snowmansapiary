/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com */
import * as T from './vendor/three-0.170.0.min.js';
import {clamp,mix,smooth,random,paintPrairie,woodGrain,cellAt,cells,beePose,sheet} from './hive-art.js';
import {colony,largeBee} from './hive-bees.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const twoPI=Math.PI*2;
export function make3D(canvas,back,s){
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
 world.add(assembly,lifted);assembly.add(lid,inner,honey,brood,feet);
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
 const front=[],winterOnly=[],superBars=[],barMeshes=[];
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
     }else superBars.push(bar);
   }
 }
 buildBox(brood,-1.26,1.8,ochre,false);
 buildBox(honey,.54,1.19,pale,true);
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
 const rng=random();
 for(let n=0;n<220;n++){
   const a=2.3999*n,rad=Math.sqrt(n/220);
   cluster.place(n,Math.cos(a)*rad*1.31,-.32+Math.sin(a)*rad*.68,2.02+(1-rad)*.28+rng()*.05,.2+rng()*.037,rng()*twoPI,0);
 }
 cluster.finish(220);
 const bees=[],ray=new T.Raycaster(),ndc=new T.Vector2();
 let selected=null,phase=0,goal=0,az=.53,el=.34,z=1,panX=0,panY=0;
 let targetAz=az,targetEl=el,targetZ=1,targetX=0,targetY=0,w=1,h=1,span=1,studio=false,paintKey='',lastStep=-1;
 const analytic=()=>s.step===5;
 const onFrame=()=>[3,4,6].includes(s.step);
 function paint(){
   const key=[s.winter,studio,w,h].join('|');
   if(paintKey===key)return;
   paintKey=key;paintPrairie(back,w*1.4,h*1.4,s.winter,studio);
 }
 function defaults(){
   const views=[[.53,.32],[.55,.5],[.64,.82],[.17,.075],[0,0],[-.23,.5],[0,0]];
   [targetAz,targetEl]=s.winter?[.15,.17]:views[s.step];targetZ=1;targetX=targetY=0;
 }
 function focus(){
   if(s.step===4&&s.focus&&cells[s.cell]){
     const cell=cells[s.cell];targetZ=2.75;
     targetX=(cell.x-.5)*W;targetY=(.5-cell.y)*H;limit();
   }
 }
 function limit(){
   const rate=1-1/targetZ;
   const maxX=rate*(onFrame()?W/2+.14:2.5), maxY=rate*(onFrame()?H/2+.25:2.1);
   targetX=clamp(targetX,-maxX,maxX);targetY=clamp(targetY,-maxY,maxY);
 }
 function reset(){defaults();}
 function snap(){
   phase=goal;az=targetAz;el=targetEl;z=targetZ;panX=targetX;panY=targetY;
 }
 function update(prev,resetView){
   goal=Math.min(3,s.step);
   if(s.winter)goal=0;
   const jump=lastStep===-1||s.still||Math.abs(goal-phase)>1.6||prev===5&&s.step!==5||s.winter;
   if(selected)selected.bee.visible=false;
   selected=null;
   if(analytic()){
     if(!bees[s.kind]){bees[s.kind]=largeBee(s.kind);world.add(bees[s.kind].bee);}
     selected=bees[s.kind];selected.bee.visible=true;
   }
   if(resetView){defaults();focus();}
   if(jump)snap();
   lastStep=s.step;
   // A cutaway replaces the front wall for a winter view.
   for(const panel of front)panel.visible=!s.winter;
   for(const item of winterOnly)item.visible=s.winter;
   for(const b of barMeshes){b.visible=b.userData.frame!==s.frame||s.winter;b.userData.panel.visible=b.visible;}
   cluster.group.visible=s.winter;
   studio=analytic()||s.step>=4;paint();
 }
 function resize(width,height){
   w=width;h=height;
   gl.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75,Math.sqrt(1770000/(w*h))));
   gl.setSize(w,h,false);paintKey='';paint();
 }
 function drag(dx,dy){
   if((s.step===4||s.step===6)&&targetZ>1.02){
     targetX-=dx*span/h;targetY+=dy*span/h;limit();
   }else{
     targetAz-=dx*.009;targetEl+=dy*.009;
     if(onFrame()){targetAz=clamp(targetAz,-.79,.79);targetEl=clamp(targetEl,-.64,.64);}
     else if(analytic())targetEl=clamp(targetEl,-1.46,1.5);
     else targetEl=clamp(targetEl,.09,1.35);
   }
 }
 function zoom(f){
   targetZ=clamp(targetZ*f,1,onFrame()?4:2.7);
   if(onFrame()&&targetZ>1.02)targetAz=targetEl=0;
   limit();
 }
 function updateAssembly(t){
   const a=smooth(phase),b=smooth(phase-1),c=smooth(phase-2);
   lid.position.set(-1.54*a-5*b,.97*a+3.2*b,-.71*a-1.5*b);
   lid.rotation.z=.068*a;lid.visible=phase<1.995;
   inner.position.set(-4*b,3.95*smooth((phase-1)*1.5),-.44*b);
   inner.visible=phase<1.94;
   honey.position.set(-5.5*smooth((phase-1.4)*1.67),2.4*smooth((phase-1.1)*1.65),-1.7*b);
   honey.visible=phase<1.996;
   const up=smooth((phase-2)*1.54),turn=smooth((phase-2.46)*1.852);
   lifted.position.set(barX(s.frame)*(1-turn),-.351+2.645*up+.21*turn,.05*turn);
   lifted.rotation.y=-Math.PI*.5*(1-turn);
   lifted.visible=!s.winter&&!analytic()&&phase>1.82;
   assembly.visible=!analytic()&&phase<2.966;
   foragers.group.visible=phase<1.99&&!s.winter;
   if(foragers.group.visible){
     for(let i=0;i<18;i++){
       const p=i*2.77,rt=t*(.66+i%5*.1)+p,rad=.5+.5*Math.cos(rt),a=rad*rad;
       foragers.place(i,Math.sin(p*4)*(.95+a*2.51)+Math.sin(rt*3)*.19,-1.25+a*(1.2+Math.sin(p*2.2)*1.19)+Math.cos(rt*2.6)*.12,2.24+a*(1.11+.5*Math.cos(p*7)),.139+.026*(i%3),Math.sin(rt*1.8)*1.35+p,t*29+p,false,true);
     }foragers.finish(18);
   }
   if(lifted.visible){
     const count=s.step===4?9:s.bees.length;
     for(let i=0;i<count;i++){
       const bee=s.bees[i],p=beePose(bee,t);
       workers.place(i,(p.u-.5)*W,(.5-p.v)*H,.095,bee.queen?.239:.17,p.angle,bee.phase+3*t,bee.queen);
     }workers.finish(count);
   }
   return {a,b,c};
 }
 function driveCamera(t){
   const {a,b,c}=updateAssembly(t);
   let y=-.06+.47*a-.65*b+2.735*c;
   const aspect=w/h;
   const big=analytic(),frameSpan=s.step===3?4.85:4.38;
   const minH=big?4.68:mix(7.37+a*.97-b*1.53,2.85,c);
   const minW=big?6.87:mix(7.3,frameSpan,c);
   span=Math.max(minH,minW/aspect)/z;
   const center=V(panX+(big&&s.kind===1?.25:0),panY+(big?-.05:y),0);
   camera.position.copy(V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(15)).add(center);
   camera.top=span/2;camera.bottom=-camera.top;camera.right=span*aspect/2;camera.left=-camera.right;
   camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function render(time,dt,dirty){
   const t=s.still?0:time;
   if(s.still)snap();
   const speed=1-Math.exp(-12*dt);
   phase+=clamp(goal-phase,-1.45*dt,1.45*dt);
   az=mix(az,targetAz,speed);el=mix(el,targetEl,speed);z=mix(z,targetZ,speed);
   panX=mix(panX,targetX,speed);panY=mix(panY,targetY,speed);
   driveCamera(t);
   if(selected)selected.animate(t);
   gl.render(world,camera);
   return Math.abs(goal-phase)+Math.abs(targetAz-az)+Math.abs(targetEl-el)+Math.abs(targetZ-z)+Math.abs(panX-targetX)+Math.abs(panY-targetY)>.002;
 }
 function project(p){
   const q=p.clone().project(camera);return {x:(q.x+1)*w/2,y:(1-q.y)*h/2};
 }
 function point(b,t){const p=beePose(b,s.still?0:t);return lifted.localToWorld(V((p.u-.5)*W,(.5-p.v)*H,.11));}
 function marker(time){
   if(s.step===0)return project(lid.localToWorld(V(.3,2.2,1.17)));
   if(s.step===1)return project(honey.localToWorld(V(0,1.18,2.2)));
   if(s.step===2)return project(brood.localToWorld(V(barX(s.frame),.55,.7)));
   if(s.step===3)return project(lifted.localToWorld(V(.52,.12,.12)));
   if(s.step===5&&selected&&s.part>=0)return project(V(...selected.pins[s.part]));
   if(s.step===6)return {...project(point(s.bees[Math.max(0,s.cursor)],time)),size:.414*h/span};
   const p=s.spot||cells[s.cell];
   if(s.step===4&&p)return {...project(lifted.localToWorld(V((p.x-.5)*W,(.5-p.y)*H,.077))),size:.264*h/span};
 }
 function hit(x,y,time){
   ndc.set(2*x/w-1,1-2*y/h);ray.setFromCamera(ndc,camera);
   if(analytic()&&selected){
     const targets=ray.intersectObjects(selected.bee.children,true).filter(i=>i.object.isMesh&&i.object.userData.part!==undefined);
     const nearest=targets[0];
     // A transparent wing may cover a leg. The equivalent text targets always remain available.
     if(nearest)return {part:nearest.object.userData.part};
     return null;
   }
   if(s.step<3){
     const group=[lid,honey,brood][s.step];
     const hits=ray.intersectObjects(group.children.filter(b=>b.visible),false);
     if(hits.length)return {action:true,frame:hits[0].object.userData.frame};
     if(s.step===1&&ray.intersectObjects(inner.children,false).length)return {action:true};
     if(s.step===2&&ray.intersectObject(lifted,true).length)return {action:true};
     return null;
   }
   if(s.step===3)return {action:ray.intersectObject(lifted,true).length>0};
   let idx=-1,d=Infinity;
   for(let i=0;i<(s.step===4?9:s.bees.length);i++){
     const p=project(point(s.bees[i],time)),r=Math.hypot(x-p.x,y-p.y);
     if(r<d){idx=i;d=r;}
   }
   if(d<Math.max(13,(idx===0?.17:.107)*h/span))return {bee:idx};
   const h0=ray.intersectObject(face)[0];
   if(h0?.uv)return {cell:cellAt(s.comb.spots,h0.uv.x,1-h0.uv.y),spot:{x:h0.uv.x,y:1-h0.uv.y}};
   return null;
 }
 return {resize,render,hit,marker,reset,update,drag,zoom};
}

/* Apiary Defense · Kyle Fer · optional WebGL renderer.
 * This layer is read-only. The game clock, aiming, hits and upgrades stay in
 * apiary-engine.js and apiary-defense.js, even when the renderer changes. */
import * as T from './vendor/three-0.170.0.min.js';
import {PI,TAU,batches,workshop,snowman,hive,vaporizer,seeded} from './apiary-models.js?v=1';
import {critters} from './apiary-wildlife.js?v=1';
import {prairie,sine,cosine,depth,tilt} from './apiary-prairie.js?v=1';

const specs={
 // Size in simulation units, nominal model width, centre height, health bar offset.
 moth:[78,61,46,41],raid:[62,61,46,36],wasp:[62,62,44,35],hornet:[91,62,52,47],
 beetle:[64,57,20,34],worm:[75,61,12,29],mouse:[100,97,19,37],boss:[150,64,62,73]
};
const clamp=(a,min,max)=>Math.max(min,Math.min(a,max));
const viewNames={workers:'worker',walls:'hive',repair:'hive',
 bees:'bee',training:'bee',foragers:'forager',power:'ammo',splash:'ammo'};
const modelFrame={
 // Half-width of the viewing box, vertical centre, horizontal centre.
 snowman:[116,91,1],bee:[43,4,1],worker:[43,4,1],forager:[43,4,1],
 moth:[45,8,0],raid:[45,8,0],beetle:[43,1,-2],boss:[46,5,1],hornet:[46,5,1],wasp:[45,3,1],
 worm:[36,0,0],mouse:[62,2,6],mite:[37,1,0],hive:[62,37,0],vaporizer:[39,22,0],ammo:[15,0,0]
};
function illumination(scene){
 const sky=new T.HemisphereLight(0xe3f2ff,0xffdfba,1.45);
 const sun=new T.DirectionalLight(0xffedad,2.05);
 const rim=new T.DirectionalLight(0xffe4c3,1.65);
 const fill=new T.DirectionalLight(0xd1edff,.58);
 sun.position.set(1180,1130,670);sun.target.position.set(550,0,0);
 rim.position.set(540,450,-720);fill.position.set(-640,300,460);
 scene.add(sky,sun,sun.target,rim,fill);
 return sun;
}
function actorSet(k){
 const keeper=snowman(k),box=hive(k),vape=vaporizer(k),bugs=critters(k);
 const ammo=k.ball(null,0xffffff,0,0,0,10,10,10,'snow','packed');
 const actors={snowman:keeper,hive:box,vaporizer:vape,ammo:{root:ammo},...bugs};
 const shade=k.part(null,'plane','shade',0x1b231b,0,0,0,1,1,1,-PI/2);
 const smoke=k.part(null,'plane','haze',0xfff5dc,0,0,0,1,1,1,-tilt);
 const particle=k.ball(null,0xfeffff,0,0,0,1,1,1,'snow','dot');
 return {actors,shade,smoke,particle};
}

export async function createApiary(canvas,portrait){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
 if(!gl||gl.isContextLost())throw Error('WebGL 2 unavailable');
 const loader=new T.TextureLoader();
 const images={};
 const textures=await Promise.allSettled(['summer','winter','wood'].map(async name=>{
  const source=await loader.loadAsync('./hive-hd/'+name+'.webp');
  source.colorSpace=T.SRGBColorSpace;
  images[name]=source;
 }));
 if(gl.isContextLost()||textures.some(t=>t.status==='rejected')){
  Object.values(images).forEach(texture=>texture.dispose());throw Error('Unavailable 3D textures');
 }
 images.wood.anisotropy=4;
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
 renderer.setClearColor(0x000000,0);
 renderer.debug.onShaderError=()=>{throw Error('3D shader unavailable');};
 const scene=new T.Scene(),sun=illumination(scene);
 scene.background=new T.Color(0x869ca6);
 const camera=new T.OrthographicCamera(-550,550,300,-300,1,6200);
 camera.position.set(550,sine*2700,cosine*2700);camera.lookAt(550,0,0);
 const k=workshop(images.wood),land=prairie(scene,k,images),main=batches(scene);
 const {actors,shade,smoke,particle}=actorSet(k);
 const study=new T.Scene(),studio=batches(study,16),macro=new T.OrthographicCamera(-1,1,1,-1,1,1200);
 illumination(study);
 const icons=new Map();
 const gpuLimit=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE),3840);
 const mobile=matchMedia('(pointer: coarse)').matches;
 const useShadows=!mobile&&gpuLimit>=2048;
 if(useShadows){
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-1040,right:1040,top:980,bottom:-980,near:10,far:3150});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00044;sun.shadow.normalBias=1.6;
 }
 let oldW=0,oldH=0,oldDpr=0,previousKey='',drafted=false;
 let density=1,slow=0,samples=0,lastTime=0,pixelScale=1;
 // Render the 3D catalogue into the same WebGL context as the game, then
 // copy the small portrait while the drawing buffer is still available.
 function modelView(id,angle,target){
  const name=viewNames[id]||id;
  const {root,pose}=actors[name];
  const [r,cy,cx]=modelFrame[name];
  const keeper=name==='snowman',equipment=name==='hive'||name==='vaporizer';
  root.position.set(0,0,0);root.rotation.set(0,0,0);
  root.scale.setScalar(name==='ammo'?10:1);
  if(keeper)pose(0,0);
  else if(name==='hive')pose(0,1,id==='walls',false);
  else pose?.(.037,false,name==='forager');
  const elevation=name==='mite'?.98:(name==='moth'||name==='raid')?.64:keeper?.16:equipment?.33:.36;
  const yaw=angle+(keeper?-.12:equipment?.43:-.46);
  macro.position.set(cx+Math.sin(yaw)*Math.cos(elevation)*480,cy+Math.sin(elevation)*480,Math.cos(yaw)*Math.cos(elevation)*480);
  macro.lookAt(cx,cy,0);
  Object.assign(macro,{left:-r,right:r,top:r,bottom:-r});macro.updateProjectionMatrix();
  studio.add(root);studio.flush();
  const size=Math.max(1,Math.min(canvas.width,canvas.height,target.width));
  const c=target.getContext('2d');c.clearRect(0,0,target.width,target.height);
  renderer.setViewport(0,0,size,size);
  renderer.setScissor(0,0,size,size);renderer.setScissorTest(true);
  try{
   renderer.render(study,macro);
   c.drawImage(canvas,0,canvas.height-size,size,size,0,0,target.width,target.height);
  }finally{
   renderer.setScissorTest(false);
   renderer.setViewport(0,0,canvas.width,canvas.height);
   drafted=true;
  }
 }
 function icon(id){
  if(icons.has(id))return icons.get(id);
  const c=document.createElement('canvas');c.width=c.height=160;
  modelView(id,id==='training'?.88:id==='foragers'?0.12:0,c);
  // Visual accents distinguish the training, repair and splash upgrades.
  const mark={training:'↑',repair:'+',splash:'✳'}[id];
  if(mark){
   const d=c.getContext('2d');d.fillStyle='#21463a';d.strokeStyle='#f3d285';d.lineWidth=4;
   d.beginPath();d.arc(125,125,30,0,TAU);d.fill();d.stroke();
   d.fillStyle='#ffda84';d.font='bold 45px system-ui';d.textAlign='center';d.fillText(mark,125,140);
  }
  const result=c.toDataURL();icons.set(id,result);return result;
 }
 function place(obj,x,y,h,size=1,yaw=0,pitch=0,roll=0,small=false){
  obj.position.set(x,h,depth(y,h));obj.scale.setScalar(size);
  obj.rotation.set(pitch,yaw,roll);
  main.add(obj,small);
 }
 function contact(x,y,w,d,ink){
  k.tint(shade,ink);shade.position.set(x,1.2,depth(y));shade.scale.set(w,d,1);main.add(shade);
 }
 function puff(x,y,size,color){
  k.tint(smoke,color);smoke.position.set(x,148,depth(y,148));smoke.scale.set(size,size,1);main.add(smoke);
 }
 function bee(type,x,y,size,right,t,landed=false,loaded=false){
  const b=actors[type];b.pose(t,landed,loaded);
  const altitude=landed?43:84;
  place(b.root,x,y,altitude,size/58,right?PI-.16:.18,0,0,true);
 }
 function insect(e,t,reduced){
  const name=e.bonusRaid?'raid':e.type,b=actors[name];
  const [w,d,h]=specs[name],a=reduced?.037:t+e.phase;
  const flight=h>30;
  const y=e.y+(flight&&!reduced?Math.sin(t*4+e.phase)*4:0);
  b.pose(a);
  contact(e.x,y+(h-1)*cosine,w*1.35,w*(flight?1:1.25),land.theme.shade);
  place(b.root,e.x,y,h,w/d,-.21,0,(flight?.05:0),w*pixelScale<66);
 }

 // Use the 3D throwing hand as the launch point. Blend onto the engine's
 // existing trajectory during the first part of flight, well before impact.
 const launches=new WeakMap(),mitten=new T.Vector3();
 function apiary(frame,t){
  const {game:g,reduced,aim,charge,throwFlash,season,visitForagers}=frame;
  const winter=season==='WINTER',shadeColor=land.theme.shade;
  for(const h of g.hives){
   const box=actors.hive;box.pose(h.id,h.hp/h.max,g.upgrades.walls,winter);
   contact(h.x,h.y+34,148,112,shadeColor);
   place(box.root,h.x,h.y+33,0,1.02,-.27);
   for(let i=0;i<g.miteCount(h);i++){
    const phase=t*.9+i*2.14;
    const m=actors.mite;m.pose(t+i);
    const x=h.x+Math.sin(phase)*23,y=h.y-9+Math.cos(.8*phase+i)*16;
    // Mites rest on the front wall, ahead of the timber in depth.
    place(m.root,x,y,62,.47,Math.sin(phase)*1.2,1.23,0,true);
   }
  }
  let sx=86,sy=458,travel=0,sweeping=false;
  if(g.brush){
   const b=g.brush,p=clamp(b.t/b.duration,0,1);
   const f=reduced?1:clamp(p<.3?p/.3:p>.72?(1-p)/.28:1,0,1);
   travel=f*f*(3-2*f);
   sx+=45*travel;sy+=(g.hives[b.hive].y+65-458)*travel;
   sweeping=p>=.3&&p<=.77;
  }
  const snow=actors.snowman;
  snow.pose(t,clamp((aim.y-345)/300,-.62,.72),reduced?0:throwFlash/.18,charge,sweeping,travel>0&&travel<1?1:0);
  contact(sx,sy,186,130,shadeColor);
  place(snow.root,sx,sy,0,.98,.45+travel*.15);
  if(g.upgrades.vaporizer){
   contact(67,228,82,66,shadeColor);
   place(actors.vaporizer.root,67,229,0,1,-.41);
   if(g.state==='wave')for(let i=0;i<6;i++){
    const v=(t*.6+i/6)%1;
    puff(93+v*30+Math.sin(v*8)*7,186-42*v,16+32*v,0xf6fff7);
   }
  }
  for(const e of g.enemies)insect(e,t,reduced);
  for(const b of g.guards){
   const resting=b.phase==='idle'&&!reduced;
   const by=b.y+(resting?Math.sin(t*4.3+b.id*2.24)*3:0);
   bee('bee',b.x,by,39,b.phase!=='return',reduced?.05:t+b.id*.35);
  }
  if(g.workerTarget!==null){
   const h=g.hives[g.workerTarget];
   for(let i=0;i<Math.min(g.upgrades.workers,4);i++){
    const a=reduced?i:t*2+i*1.5;
    bee('worker',h.x-52+Math.cos(a)*13,h.y-9+Math.sin(a)*20,28,true,t+i);
   }
  }
  visitForagers((x,y,landed,flip,carrying,i)=>{
   bee('forager',x,y,landed?24:28,flip,t+i*.6,landed,carrying);
  });
  snow.ammo.getWorldPosition(mitten);
  for(const p of g.projectiles){
   if(!launches.has(p))launches.set(p,{
    dx:mitten.x-p.sx,dy:300-mitten.y*cosine+mitten.z*sine-p.sy
   });
   const {dx,dy}=launches.get(p);
   const offset=Math.max(0,1-p.t*2.8)**2;
   const z=100+Math.sin(PI*p.t)*90,r=7+p.charge*7;
   place(actors.ammo.root,p.x+dx*offset,p.y+dy*offset,z,r,t*9);
   if(!reduced)for(let i=1;i<7;i++){
    const f=Math.max(0,p.t-i*.008);
    const fade=Math.max(0,1-f*2.8)**2;
    place(particle,p.sx+(p.tx-p.sx)*f+Math.sin(4*i)*4+dx*fade,p.sy+(p.ty-p.sy)*f-Math.sin(f*PI)*95+Math.cos(i)*4+dy*fade,z,r*.37*(1-i/8));
   }
  }
  if(!reduced)for(const e of g.effects)if(e.type==='burst'){
   const q=clamp(1-e.life/.32,0,1);
   for(let i=0;i<23;i++){
    const a=i*2.39996,r=(.47+.55*Math.sin(1.34*i))*e.r*Math.sqrt(q);
    place(particle,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r+q*q*18,85,(1-q)*(2+i%5));
   }
  }
  if(g.slowTime>0)for(let i=0;i<32;i++){
   const v=(t*.28+i*.73)%1;
   puff(314+(i%7)*117+Math.sin(t+i)*36,513-v*307,155+v*97,0xfff4d8);
  }
 }
 function render(frame){
  const {viewW:w,viewH:h,scale:s,season,flowers,game:g,reduced,visualTime}=frame;
  const width=w/s,height=h/s;
  const active=g.state==='wave'&&!g.paused;
  // Nothing behind a modal needs to animate. The manual stays interactive.
  const t=reduced?0:(active?visualTime:Math.floor(visualTime*24)/24);
  const now=performance.now();
  if(active&&lastTime&&now-lastTime<150){
   const ms=now-lastTime;
   if(ms>34)slow++;
   if(++samples===90){
    if(slow>45)density=Math.max(.74,density-.13);
    if(slow<5)density=Math.min(1,density+.09);
    slow=samples=0;
   }
  }
  lastTime=active?now:0;
  const dpr=Math.min(devicePixelRatio||1,2.25,gpuLimit/w,gpuLimit/h,Math.sqrt((mobile?1750000:3100000)/(w*h)))*density;
  pixelScale=s*dpr;
  const resized=w!==oldW||h!==oldH||dpr!==oldDpr;
  if(resized){
   oldW=w;oldH=h;oldDpr=dpr;
   renderer.setSize(Math.max(1,Math.round(w*dpr)),Math.max(1,Math.round(h*dpr)),false);
   canvas.style.width=w+'px';canvas.style.height=h+'px';
   Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
   camera.updateProjectionMatrix();
  }
  const key=[season,g.wave,g.state,t,reduced,g.paused,g.upgrades.walls,g.upgrades.vaporizer,
   g.upgrades.foragers,g.guards.length,...g.hives.flatMap(h=>[h.hp,g.miteCount(h)])].join(':');
  if(resized||drafted||active||key!==previousKey){
   land.update(season,width,height,flowers);
   sun.color.set(land.theme.sun);
   apiary(frame,t);main.flush();
   // Back off shadow refreshes in heavy waves. Contact shadows still
   // follow every step, and only the GPU cost changes.
   if(useShadows){
    renderer.shadowMap.autoUpdate=false;
    if(resized||drafted||!active||now-(sun.userData.updatedAt||0)>=(density<.9?64:23)){
     renderer.shadowMap.needsUpdate=true;
     sun.userData.updatedAt=now;
    }
   }
   renderer.render(scene,camera);
   previousKey=key;drafted=false;
  }
  overlay(frame,t,width,height);
 }
 function dispose(){
  for(const b of [main,studio,land])b.dispose();
  for(const collection of [images,k.maps,k.geo,k.mat])
   for(const item of Object.values(collection))item.dispose();
  sun.shadow.dispose();icons.clear();renderer.dispose();
 }
 return {render,dispose,icon,invalidate(){drafted=true;},inspect:(id,angle)=>modelView(id,angle,portrait)};
}

function overlay({ctx:c,game:g,scale,aim,reduced,season,charging,charge},t,width,height){
 const font=Math.max(12,8.5/scale),stroke=Math.max(1.25,1/scale);
 function rect(x,y,w,h,r,fill){
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
 }
 function text(str,x,y,color='#fff8dc',size=font){
  c.font='750 '+size+'px system-ui';c.fillStyle=color;c.textAlign='center';
  c.lineWidth=3*stroke;c.lineJoin='round';c.strokeStyle='#122720dd';c.strokeText(str,x,y);
  c.fillText(globalThis.ApiaryLanguage?.text(str)??str,x,y);
 }
 function health(x,y,w,f,friend=false){
  const size=Math.max(friend?8:6,3.4/scale);
  const fill=friend?'#a5ef94':'#ffbd64';
  rect(x-w/2-1.5,y-size/2-1.5,w+3,size+3,4,'#151f20ef');
  rect(x-w/2,y-size/2,w*f,size,3,f<.34?'#ff6657':fill);
 }
 if(!reduced){
  const rng=seeded(18),winter=season==='WINTER',fall=season==='AUTUMN';
  const count=winter?170:fall?36:55;
  for(let i=0;i<count;i++){
   const v=rng(),a=rng()*TAU;
   const x=550-width/2+((rng()*width+t*(7+v*12))%width)+Math.sin(t*.9+a)*22;
   const y=300-height/2+(rng()*height+t*(winter?24+v*36:fall?22:9))%height;
   c.fillStyle=winter?'#ffffffb8':fall?(i%2?'#b75626ce':'#e89b2bc7'):'#fff8aa94';
   c.beginPath();c.ellipse(x,y,fall?5+v*3:1+v*1.4,fall?2:.9+v,fall?t*1.7+a:0,0,TAU);c.fill();
  }
 }
 for(const h of g.hives){
  if(h.hp<=0){text('LOST',h.x,h.y,'#ffbe9b');continue;}
  health(h.x,h.y-54,83,h.hp/h.max,true);
  const mites=g.miteCount(h);
  if(scale>.5)text(Math.ceil(h.hp)+' / '+h.max,h.x,h.y+33,'#ffffe7',12);
  if(mites){
   const pulse=reduced?1:(1+Math.sin(t*TAU/2.4))/2;
   rect(h.x-53,h.y-63,106,105,12,'rgba(199,36,29,'+(.06+.1*pulse)+')');
   c.lineWidth=Math.max(3,1.2/scale)+pulse*2.4;c.strokeStyle=pulse>.35?'#ff594a':'#ba342b';c.stroke();
   const size=Math.max(20,10/scale),w=size*5.6;
   if(g.canBrush(h)){
    rect(h.x+61,h.y+14,w,size+12,7,'#9b2317f2');
    text('TAP HIVE',h.x+61+w/2,h.y+size+18,'#fff4d6',size);
   }
  }
  if(g.workerTarget===h.id)text('+',h.x-56,h.y-45,'#c6ffbc',font+9);
  if(h.cleanTime>0&&g.brush?.hive!==h.id&&!mites)text('CLEAR',h.x,h.y+4,'#c3ffc0',font);
 }
 if(g.brush)text('BRUSHING',g.hives[g.brush.hive].x+124,g.hives[g.brush.hive].y-9,'#ffeaa3',font);
 if(g.upgrades.vaporizer)text('−'+35*g.upgrades.vaporizer+'%',68,247,'#ffe9b7',font);
 for(const e of g.enemies){
  const [w,,,dy]=specs[e.bonusRaid?'raid':e.type];
  health(e.x,e.y-dy,w*.77,e.hp/e.max);
  if(e.type==='boss')text('MATRIARCH',e.x,e.y-dy-13,'#ffe4ae',font+2);
  if(e.bonusRaid){
   c.lineWidth=stroke*1.5;c.strokeStyle='#ffe474a6';
   c.beginPath();c.arc(e.x,e.y,29,0,TAU);c.stroke();
  }
 }
 if(g.slowTime>0)text('SMOKER CLOUD',650,174,'#fff4db',font+2);
 if(!reduced)for(const e of g.effects){
  c.save();c.globalAlpha=clamp(e.life*2,0,1);
  if(e.type==='burst'){
   c.strokeStyle='#efffff';c.lineWidth=3;
   c.beginPath();c.arc(e.x,e.y,e.r*clamp(1-e.life/.32,0,1),0,TAU);c.stroke();
  }else text(e.text,e.x,e.y-(1-e.life)*33,e.type==='reward'?'#ffdb60':e.type==='clean'?'#ccffe4':'#ffb299',font+3);
  c.restore();
 }
 if(g.state==='wave'&&!g.paused){
  c.save();c.translate(aim.x,aim.y);c.lineWidth=stroke*2;c.strokeStyle='#fffef0';c.shadowColor='#151e1f';c.shadowBlur=2;
  const r=17+charge*7;
  for(let i=0;i<4;i++){
   c.beginPath();c.arc(0,0,r,.22,PI/2-.22);c.moveTo(0,r-5);c.lineTo(0,r+7);c.stroke();c.rotate(PI/2);
  }
  if(charging){
   c.strokeStyle='#ffd675';c.beginPath();c.arc(0,0,r+10,-PI/2,-PI/2+TAU*charge);c.stroke();
  }
  c.restore();
 }
}

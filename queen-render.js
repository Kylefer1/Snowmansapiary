/* Art, interpolation and effects stay separate from the game simulation. */
(function(root){'use strict';
const localText=s=>globalThis.ApiaryLanguage?.text(s)??s;
const TAU=Math.PI*2,rects={queen:[8,20,386,336],guard:[394,50,326,276],mite:[748,40,292,292],varroa:[800,92,188,188],moth:[1068,52,372,280],beetle:[52,366,294,342],wasp:[406,358,300,336],spitter:[742,362,304,336],gnat:[1112,398,284,274],broodling:[44,714,310,326],splitter:[44,714,310,326],hornet:[370,710,372,338],chest:[752,768,304,260],open:[1102,702,318,330]};
const lerp=(a,b,t)=>a+(b-a)*t,random=(a,b)=>a+Math.random()*(b-a);
const ARENA_SIZE=2600;
const mutationArt=root.MeadowMutationArt,mutationRules=root.MeadowMutations;
// Split the existing painting once. In atlas coordinates the dark shoulder
// joints are at (169,139) and (232,139). The lower contour follows the legs.
function queenParts(atlas){
 const [x,y,w,h]=rects.queen;
 const surface=(width,height)=>{
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas.getContext('2d');
 };
 const body=surface(w,h),wings=[];
 // Leave the outer wing tips off this stationary layer, even with atlas filtering.
 body.drawImage(atlas,x+64,y,w-128,h,64,0,w-128,h);
 body.translate(-x,-y);
 body.globalCompositeOperation='destination-out';
 // The two wings on each side beat as one unit. Keep their original veins.
 const panel=new Path2D('M234 130 Q247 129 261 127 L293 114 L336 98 L391 98 L391 191 L304 191 Q290 185 278 176 L265 168 Q249 158 234 146 Z');
 for(const side of [-1,1]){
  const rootX=side===1?232:169, left=side===1?229:10;
  const wing=surface(162,96);
  wing.translate(-left,-98);
  body.save();wing.save();
  if(side<0){
   body.translate(401,0);body.scale(-1,1);
   wing.translate(401,0);wing.scale(-1,1);
  }
  body.fill(panel);wing.clip(panel);
  wing.setTransform(1,0,0,1,0,0);
  wing.drawImage(atlas,left,98,162,96,0,0,162,96);
  wing.restore();body.restore();
  wings.push({image:wing.canvas,side,rootX,dx:left-rootX});
 }
 return {body:body.canvas,wings};
}

// Project the wing plane as it lifts and pitches. Only the wings rotate
// around the two shoulder joints. The body never stretches with the stroke.
function strokeWing(c,wing,phase,drive,bank,landing,opacity){
 const side=wing.side,turn=side*bank;
 const sweep=.05+(.36+.16*drive+.065*turn)*Math.sin(phase)+.52*landing;
 const lift=.12+(.42+.42*drive+.08*turn)*(1-Math.cos(phase))*.5;
 const pitch=.48*Math.cos(phase+.34);
 c.save();c.translate(wing.rootX,139);c.scale(side,1);c.rotate(sweep);
 c.transform(Math.cos(lift),0,Math.sin(lift)*Math.sin(pitch),Math.cos(pitch),0,0);
 c.scale(side,1);c.globalAlpha*=opacity;
 c.drawImage(wing.image,wing.dx,-41);c.restore();
}
class Renderer{
 constructor(canvas,atlas,props,heroes,varroaAtlas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.atlas=atlas;this.props=props;this.heroes=heroes;this.varroaAtlas=varroaAtlas;this.previewCharacter='queen';this.heroAngle=-Math.PI/2;this.w=innerWidth;this.h=innerHeight;this.cameraX=1300;this.cameraY=1300;this.zoom=1;this.targetZoom=1;this.fx=[];this.stains=[];this.shake=0;this.clock=0;this.stage=0;this.pattern=null;this.resize()}
 mapFrame(){
  const shortLandscape=this.h<=500&&this.w>this.h;
  const top=Math.min(115,this.h*(shortLandscape?.27:.22));
  const bottom=Math.min(this.w<=480?165:115,this.h*(shortLandscape?.29:.32));
  const zoom=Math.max(.04,Math.min(.42,(this.w-26)/ARENA_SIZE,(this.h-top-bottom)/ARENA_SIZE));
  const half=ARENA_SIZE*zoom/2;
  const centerY=Math.max(top+half,Math.min(this.h-bottom-half,this.h/2));
  return {zoom,offsetY:centerY-this.h/2};
 }
 fitZoom(){return this.mapFrame().zoom;}
 setZoom(value){
  if(Number.isFinite(value))this.targetZoom=Math.max(this.fitZoom(),Math.min(1.35,value));
 }
 resize(){this.w=this.canvas.clientWidth||innerWidth;this.h=this.canvas.clientHeight||innerHeight;const d=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(this.w*d);this.canvas.height=Math.round(this.h*d);this.ctx.setTransform(d,0,0,d,0,0)}
 reset(){this.queenMotion=null;this.heroAngle=-Math.PI/2;this.cameraX=1300;this.cameraY=1300;this.fx=[];this.stains=[];this.shake=0;this.damageNote=this.blockNote=null}
 ellipse(x,y,rx,ry,color){const c=this.ctx;c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);c.fill()}
 line(x,y,x2,y2,color,width=1){const c=this.ctx;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 enemyProjectile(s,x,y,gentle){
  const c=this.ctx,phase=this.clock*9+s.id*.71;
  const ripple=gentle?0:Math.sin(phase),scale=Math.max(1,.36/this.zoom);
  c.save();c.translate(x,y);c.rotate(s.angle);c.scale(scale,scale);
  // The bulb marks the collision point. The thin wake is only a direction cue.
  this.ellipse(-3,0,15+ripple*2,10+ripple,'#d3ff3829');
  c.lineJoin='round';c.lineWidth=2.5;c.strokeStyle='#263608';c.fillStyle=s.color||'#d4ff39';
  c.beginPath();c.moveTo(-18,1.8*ripple);
  c.bezierCurveTo(-10,-.5,-7,-6.8,0,-6.8);
  c.bezierCurveTo(9,-6.8,9,6.8,0,6.8);
  c.bezierCurveTo(-6,6.8,-10,1.5,-18,1.8*ripple);
  c.closePath();c.stroke();c.fill();
  this.ellipse(-.6,2,4,2.7,'#8acc10');
  this.ellipse(1.3,-3,2.8,1.45,'#ffffeb');
  this.ellipse(-6,-1.3,1.3,.8,'#fbffbf');
  this.ellipse(-13,3.6+ripple,1.7,1.4,'#e1ff58');
  this.ellipse(-22-ripple,2*ripple,2.2,1.5,'#b7eb22');
  if(!gentle)this.ellipse(-27,-2-ripple,1,1,'#d8ff82');
  c.restore();
 }
 damageFeedback(gentle){
  const c=this.ctx;
  // Keep both outcomes readable during a volley at any zoom or game speed.
  for(const note of [this.damageNote,this.blockNote]){
   if(!note)continue;
   const age=this.clock-note.at;
   if(age>=.9)continue;
   const blocked=note===this.blockNote;
   const text=localText(blocked?'Blocked':(note.acid?'Acid ':'')+'−'+Number(note.damage.toFixed(1))+' HP');
   c.save();c.font='bold 13px system-ui';c.textAlign='center';c.textBaseline='middle';
   const w=c.measureText(text).width+16;
   const x=Math.min(this.w-w/2-6,Math.max(w/2+6,this.playerScreenX));
   const dir=this.playerScreenY<Math.min(182,this.h*.42)?1:-1;
   const distance=Math.max(33,36*this.zoom)+10+(blocked&&note.stack?25:0);
   const y=this.playerScreenY+dir*(distance+(gentle?0:age*11));
   c.globalAlpha=Math.min(1,(.9-age)*5);
   c.fillStyle=blocked?'#0a2837f2':'#391010f2';c.strokeStyle=blocked?'#90def4':'#ff9178';
   c.lineWidth=1;c.beginPath();c.roundRect(x-w/2,y-10.5,w,21,7);c.fill();c.stroke();
   c.fillStyle=blocked?'#cdf7ff':'#ffe0d6';c.fillText(text,x,y);
   c.restore();
  }
 }
 particle(p){if(this.fx.length<420)this.fx.push(p)}
 emit(event,gentle=false){
  const r=event.radius||14,color=event.color||'#e6c46a';
  if(['pheromone','tamed','shellbreak','ward','exposed'].includes(event.type)){
    this.emit({...event,type:'burst'},gentle);
    if(event.type==='pheromone')for(const t of [.68,1.04])this.particle({kind:'ring',x:event.x,y:event.y,vx:0,vy:0,life:t,max:t,r:t*560,color:'#93ffef'});
  }else if(['armorbreak','gust','blizzard','royalcall','command'].includes(event.type)){
   this.emit({...event,type:'burst',radius:event.type==='blizzard'?340:event.radius||100},gentle);
   if(event.type==='blizzard')for(let i=0;i<(gentle?12:65);i++){const a=random(0,TAU),r=random(40,330);this.particle({kind:'snow',x:event.x+Math.cos(a)*r,y:event.y+Math.sin(a)*r,vx:random(-65,65),vy:random(-65,65),life:1.5,max:1.5,r:random(1,4),color:'#d9f5ff'});}
   if(event.type==='gust'){for(let i=0;i<(gentle?10:35);i++){const a=event.angle+random(-.6,.6),speed=random(180,450);this.particle({kind:'spark',x:event.x,y:event.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.8,max:.8,r:random(1,3),color:'#d5ebce'});}if(!gentle)this.shake=Math.max(this.shake,5);}
   if(event.type==='armorbreak')for(let i=0;i<12;i++)this.particle({kind:'shell',x:event.x,y:event.y,vx:random(-180,180),vy:random(-180,180),life:.6,max:.6,r:4,angle:random(0,TAU),spin:9,color:'#b6d1d3'});
  }else if(event.type==='kill'){
   if(event.tiny){if(!gentle)this.stains.push({x:event.x,y:event.y,r:3,color:'#b3ad57',life:5,max:5});if(this.stains.length>180)this.stains.shift();for(let i=0;i<3;i++)this.particle({kind:'guts',x:event.x,y:event.y,vx:random(-70,70),vy:random(-70,70),life:.25,max:.25,r:1.5,color:'#b3ad57'});return;}
   this.shake=Math.min(5,this.shake+(gentle?0:event.boss?4:1.4));
   const guts=event.enemyType==='spitter'?'#a3bb55':event.enemyType==='mite'?'#d49a58':'#b3ad57';
   if(!gentle){for(let i=0;i<(event.boss?9:4);i++)this.stains.push({x:event.x+random(-r,r),y:event.y+random(-r,r),r:random(2,r*.7),color:guts,life:14,max:14});if(this.stains.length>180)this.stains.splice(0,this.stains.length-180)}
   for(let i=0;i<(gentle?5:event.boss?40:17);i++){const a=random(0,TAU),v=random(35,190);this.particle({kind:i%3===0?'shell':'guts',x:event.x,y:event.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:random(.35,.85),max:.85,r:random(2,5),angle:random(0,TAU),spin:random(-12,12),color:i%3===0?color:guts})}
   this.particle({kind:'corpse',sprite:event.enemyType,x:event.x,y:event.y,vx:0,vy:0,life:.22,max:.22,r:r*2.1,angle:event.angle||0,color});
  }else if(event.type==='swarmEmerge'){
   this.particle({kind:'emergence',x:event.originX,y:event.originY,vx:0,vy:0,life:1.4,max:1.4,r:90,color:'#cbe8a8'});
   this.emit({type:'burst',x:event.originX,y:event.originY,radius:95,color:'#d7e2a1'},gentle);
  }else if(event.type==='lightning'){
   this.particle({kind:'lightning',x:event.x,y:event.y,endX:event.endX,endY:event.endY,vx:0,vy:0,life:.23,max:.23,r:2,phase:random(0,TAU),color:'#b6edf1'});
  }else if(event.type==='snowhit'){
   for(let i=0;i<(gentle?3:9);i++)this.particle({kind:'snow',x:event.x,y:event.y,vx:random(-110,110),vy:random(-110,110),life:.3,max:.3,r:random(1,3),color:'#e4f4f6'});
  }else if(event.type==='contactBreak'&&event.source==='acid'){
   if(event.blocked)this.blockNote={at:this.clock,stack:this.damageNote&&this.clock-this.damageNote.at<.9};
   const count=gentle?4:11;
   this.fx.splice(0,Math.max(0,this.fx.length+count-420));
   const scale=Math.max(1,.32/this.zoom);
   for(let i=0;i<count;i++){
    const angle=event.angle+Math.PI+random(-1.9,1.9),speed=random(45,157)*scale*(gentle?.45:1);
    const life=random(.16,.37);
    this.particle({kind:'acid',x:event.x,y:event.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
     life,max:life,r:random(1.5,3.7)*scale,color:i%3===0?'#f6ffb2':i%3===1?'#b1ea13':color});
   }
  }else if(event.type==='contactBreak'){
   const pieces=gentle?4:10;
   this.fx.splice(0,Math.max(0,this.fx.length+pieces-420));
   for(let i=0;i<pieces;i++){
    const angle=(event.angle||0)+i*TAU/pieces+random(-.18,.18);
    const speed=random(38,112)*(gentle?.55:1);
    const life=random(.18,.34);
    this.particle({
     kind:'shell',x:event.x,y:event.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
     life,max:life,r:Math.max(random(r*.24,r*.48),.9/this.zoom),angle,
     spin:gentle?0:random(-11,11),color:i%4===0?'#ffe2b6':color
    });
   }
  }else if(event.type==='hit'||event.type==='sting'){
   if(event.player&&event.damage>0){
    this.damageNote={at:this.clock,damage:event.damage,acid:event.source==='acid'};
    this.blockNote=null;
   }
   if(event.player&&!gentle)this.shake=Math.min(6,this.shake+3);
   for(let i=0;i<(gentle?2:4);i++)this.particle({kind:'spark',x:event.x,y:event.y,vx:random(-100,100),vy:random(-100,100),life:.18,max:.18,r:random(1,2),color:'#efe1a6'});
  }else if(event.type==='burst'){
   this.particle({kind:'ring',x:event.x,y:event.y,vx:0,vy:0,life:.42,max:.42,r:event.radius||80,color});
   if(!gentle)this.shake=Math.min(4,this.shake+1.2);
   for(let i=0;i<(gentle?8:24);i++){const a=random(0,TAU),v=random(40,240);this.particle({kind:'spark',x:event.x,y:event.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45,max:.45,r:random(1,3),color})}
  }else if(event.type==='dash'){
   for(let i=0;i<8;i++)this.particle({kind:'spark',x:event.x,y:event.y,vx:-Math.cos(event.angle)*random(50,230)+random(-40,40),vy:-Math.sin(event.angle)*random(50,230)+random(-40,40),life:.35,max:.35,r:random(1,3),color:'#d8e2b1'});
  }else if(event.type==='victory'){
   for(let i=0;i<80;i++){const a=random(0,TAU),v=random(60,310);this.particle({kind:'shell',x:event.x,y:event.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.5,max:1.5,r:random(2,5),angle:a,spin:random(-5,5),color:'#e4c56f'})}
  }
 }
 terrain(stage){
  const tile=document.createElement('canvas');tile.width=512;tile.height=512;const c=tile.getContext('2d');let seed=83451;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const mutation=mutationRules?.stages[stage];
  c.fillStyle=mutation?mutation.floor:stage===5?'#27282b':stage===4?'#33352b':stage===3?'#302432':stage===2?'#272e30':'#283b27';c.fillRect(0,0,512,512);
  for(let i=0;i<3400;i++){const x=rand()*512,y=rand()*512;c.fillStyle=stage>=2?`rgba(122,112,122,${rand()*.11})`:`rgba(170,165,112,${rand()*.10})`;c.fillRect(x,y,rand()*3+1,rand()*2+1)}
  if(mutation)mutationArt?.ground(c,mutation,rand);
  else for(let i=0;i<100;i++){const x=rand()*512,y=rand()*512;c.strokeStyle=stage>=2?'#414746':'#424e35';c.lineWidth=.7;c.beginPath();c.moveTo(x-3,y+7);c.quadraticCurveTo(x-5,y,x-8,y-6);c.moveTo(x,y+6);c.quadraticCurveTo(x+4,y-3,x+2,y-12);c.moveTo(x+2,y+6);c.quadraticCurveTo(x+10,y+1,x+10,y-3);c.stroke();}
  this.pattern=this.ctx.createPattern(tile,'repeat');this.stage=stage;
 }
 queenFlight(game,x,y,size,dt,gentle){
  const q=game?.queen,angle=q?.angle??-Math.PI/2;
  if(!game||gentle||typeof Path2D==='undefined'||!this.atlas?.complete||!this.atlas.naturalWidth){
   this.queenMotion=null;
   this.sprite('queen',x,y,size,angle);
   return;
  }
  const art=this.queenParts??=queenParts(this.atlas);
  const motion=this.queenMotion??={phase:0,drive:0,angle,bank:0};
  const landing=Math.min(1,(game.settling||0)*2);
  // Use display time, so speed controls cannot turn the beat into a flicker.
  if(game.state==='playing'){
   const delta=Math.min(.06,dt);
   const speed=Math.min(1,Math.hypot(q.vx||0,q.vy||0)/190);
   const turn=Math.atan2(Math.sin(angle-motion.angle),Math.cos(angle-motion.angle));
   motion.angle+=turn*(1-Math.exp(-22*delta));
   motion.bank+=(Math.max(-1,Math.min(1,turn*1.7))-motion.bank)*(1-Math.exp(-13*delta));
   motion.drive+=(speed-motion.drive)*(1-Math.exp(-10*delta));
   motion.phase=(motion.phase+TAU*delta*(3.7+2.2*motion.drive)*(1-.7*landing))%TAU;
  }
  const c=this.ctx,[sx,sy,w,h]=rects.queen,k=size/w;
  const {phase,drive,bank}=motion;
  c.save();c.translate(x,y);c.rotate(motion.angle+Math.PI/2);
  c.scale(k,k);c.translate(-sx-w/2,-sy-h/2);
  c.drawImage(art.body,sx,sy);
  if(game.migration&&q.inv>0){
   c.save();c.globalAlpha*=Math.min(.55,q.inv*.8);c.globalCompositeOperation='screen';
   c.drawImage(art.body,sx,sy);c.restore();
  }
  for(const wing of art.wings){
   const p=phase+wing.side*bank*.12;
   const rush=Math.abs(Math.cos(p))*(1-landing);
   // A short translucent afterimage follows the fastest part of the beat.
   if(rush>.2&&size*this.zoom>=30)strokeWing(c,wing,p-.48,drive,bank,landing,.17*rush);
   strokeWing(c,wing,p,drive,bank,landing,.96-.12*rush);
  }
  c.restore();
 }
 sprite(kind,x,y,size,angle=0,time=0,flight=false,hit=0){
  if(mutationRules?.art[kind]!==undefined&&mutationArt?.sprite(this,kind,x,y,size,angle,time,hit))return;
  const c=this.ctx,propIndex={wildHive:0,honeycomb:1,super:2,magnet:2}[kind],heroIndex={snowman:0,snowmanReady:1,snowmanThrow:2,lance:3,disc:4,bolt:5,storm:5}[kind],image=heroIndex!==undefined?this.heroes:propIndex===undefined?this.atlas:this.props;
  if(!image?.complete||!image.naturalWidth){this.ellipse(x,y,size*.27,size*.4,'#baa05e');return}
  const rect=heroIndex!==undefined?[heroIndex%3*image.naturalWidth/3,Math.floor(heroIndex/3)*image.naturalHeight/2,image.naturalWidth/3,image.naturalHeight/2]:propIndex===undefined?(rects[kind]||rects.mite):[image.naturalWidth/3*propIndex,0,image.naturalWidth/3,image.naturalHeight];
  const ratio=rect[3]/rect[2],height=size*ratio,flap=flight?Math.sin(time*42+x*.03):0,bob=flight?Math.sin(time*6+x)*1.3:0;
  c.save();c.translate(x,y+bob);c.rotate(angle+Math.PI/2);c.scale(1+flap*.025,1-flap*.012);
  c.drawImage(image,...rect,-size/2,-height/2,size,height);
  // Thin wing-side redraws make a high-frequency translucent flight blur.
  if(flight&&size>=25&&Math.abs(flap)>.15){c.save();c.globalAlpha=.16;c.scale(1+Math.abs(flap)*.13,1);c.beginPath();c.rect(-size/2,-height/2,size*.27,height*.68);c.rect(size*.23,-height/2,size*.27,height*.68);c.clip();c.drawImage(image,...rect,-size/2,-height/2,size,height);c.restore()}
  if(hit>0){c.globalCompositeOperation='screen';c.globalAlpha=Math.min(.55,hit*4);c.drawImage(image,...rect,-size/2,-height/2,size,height)}
  c.restore();
 }
 varroa(x,y,size,angle,time,hit){const c=this.ctx;c.save();c.translate(x,y);c.rotate(angle+Math.PI/2);for(let side of [-1,1])for(let i=0;i<4;i++){const gait=Math.sin(time*21+i*1.6+side*1.5),rootY=(i-1.5)*size*.17,kneeX=side*size*(.43+.06*gait),kneeY=rootY+gait*size*.12,footX=side*size*(.66+.05*gait),footY=rootY+(i-1.5)*size*.14-gait*size*.13;this.line(side*size*.17,rootY,kneeX,kneeY,'#be945f',1.8);this.line(kneeX,kneeY,footX,footY,'#8e6748',1.3);}c.scale(1,.78);this.sprite('varroa',0,0,size,-Math.PI/2,time,false,hit);c.restore();}
 insect(kind,x,y,size,angle=0,time=0,flight=false,hit=0){
  if(kind==='queen'||kind==='hornet'||size<24||!rects[kind]||!this.atlas?.complete){this.sprite(kind,x,y,size,angle,time,flight,hit);return;}
  const c=this.ctx,rect=rects[kind],h=size*rect[3]/rect[2],pairs=kind==='mite'?4:3,legTime=(this.simTime||0)*(flight?5:kind==='broodling'?22:kind==='mite'?18:12)+x*.04+y*.02;
  const inner=kind==='beetle'?'#758181':kind==='spitter'?'#849365':kind==='mite'||kind==='broodling'||kind==='splitter'?'#ad7651':'#b29a67';
  c.save();c.translate(x,y);c.rotate(angle+Math.PI/2);c.lineJoin='round';c.lineCap='round';c.beginPath();
  for(const side of [-1,1])for(let i=0;i<pairs;i++){
   const row=i-(pairs-1)/2,phase=legTime+i*2.5+side*Math.PI,gait=Math.sin(phase),reach=flight?.32:.47,rootX=side*size*(flight?.11:.19),rootY=row*h*.16,kneeX=side*size*(flight?.23:.33),kneeY=rootY+row*h*.12+gait*h*(flight?.025:.055),footX=side*size*(reach+Math.cos(phase)*.035),footY=rootY+row*h*.2-gait*h*(flight?.04:.09);
   c.moveTo(rootX,rootY);c.lineTo(kneeX,kneeY);c.lineTo(footX,footY);c.lineTo(footX+side*size*.035,footY+h*.035);
  }
  c.strokeStyle='#1b1c17';c.lineWidth=Math.max(1.5,size*.041);c.stroke();c.strokeStyle=inner;c.lineWidth=Math.max(.7,size*.021);c.stroke();
  // Keep the original body and wings; replace the static outer leg pixels with joints above.
  c.save();c.beginPath();const bodyWidth=flight?kind==='moth'?.11:.16:kind==='mite'?.29:.27;
  const maskOval=(cx,cy,rx,ry,a=0)=>{c.moveTo(cx+Math.cos(a)*rx,cy+Math.sin(a)*rx);c.ellipse(cx,cy,rx,ry,a,0,TAU);c.closePath();};
  maskOval(0,h*.03,size*bodyWidth,h*(kind==='mite'?.36:.43));maskOval(0,-h*.31,size*(flight?.135:.2),h*.15);c.rect(-size*.27,-h*.51,size*.54,h*.22);
  if(flight){if(['queen','guard','moth'].includes(kind)){for(const side of [-1,1])maskOval(side*size*.24,kind==='moth'?h*.04:-h*.07,size*.29,h*(kind==='moth'?.37:.19),side*.1);}else for(const side of [-1,1])maskOval(side*size*.23,h*.15,size*.19,h*.35,-side*.5);}
  c.clip();this.sprite(kind,0,0,size,-Math.PI/2,time,flight,hit);c.restore();c.restore();
 }
 render(game,alpha=1,dt=1/60,gentle=false){
  this.gentle=gentle;const c=this.ctx;this.clock+=dt;this.simTime=game?.time||0;const stage=game?.stage||1,q=game?.queen||{x:1300,y:1300,px:1300,py:1300,angle:-Math.PI/2,inv:0};
  const qx=lerp(q.px??q.x,q.x,alpha),qy=lerp(q.py??q.y,q.y,alpha),ease=1-Math.exp(-9*dt);
  this.zoom+=(this.targetZoom-this.zoom)*(1-Math.exp(-12*dt));
  const z=this.zoom,map=this.mapFrame();
  // Ease toward a fixed view of the arena as the zoom reaches the fit level.
  const overview=Math.max(0,Math.min(1,(.5-z)/(.5-map.zoom)));
  const followX=qx+(q.vx||0)*.1,followY=qy+(q.vy||0)*.1;
  this.cameraX+=(lerp(followX,ARENA_SIZE/2,overview)-this.cameraX)*ease;
  // Leave space for the HUD in landscape when the whole map is visible.
  const mapOffset=map.offsetY*overview;
  this.cameraY+=(lerp(followY,ARENA_SIZE/2,overview)-mapOffset/z-this.cameraY)*ease;
  const ox=this.w/2-this.cameraX*z,oy=this.h/2-this.cameraY*z;
  this.playerScreenX=qx*z+ox;
  this.playerScreenY=qy*z+oy;
  c.clearRect(0,0,this.w,this.h);c.fillStyle=stage>=2?'#141d25':'#1a281e';c.fillRect(0,0,this.w,this.h);c.save();
  const shake=gentle?0:this.shake;c.translate(ox+random(-shake,shake),oy+random(-shake,shake));c.scale(z,z);this.shake*=Math.exp(-13*dt);
  if(!this.pattern||this.stage!==stage)this.terrain(stage);c.fillStyle=this.pattern;c.fillRect(0,0,ARENA_SIZE,ARENA_SIZE);
  c.strokeStyle=game?.mutant?game.stageInfo.color:stage===2?'#7d6c60':'#6f7250';c.lineWidth=Math.max(8,1.5/z);c.strokeRect(5,5,ARENA_SIZE-10,ARENA_SIZE-10);c.strokeStyle='#131c18';c.lineWidth=2;c.strokeRect(14,14,ARENA_SIZE-28,ARENA_SIZE-28);
  const visible=(x,y,r=80)=>x*z+ox>-r*z&&x*z+ox<this.w+r*z&&y*z+oy>-r*z&&y*z+oy<this.h+r*z;
  for(const stain of this.stains){stain.life-=dt;if(!gentle&&visible(stain.x,stain.y)){c.globalAlpha=Math.min(.3,stain.life*.08);this.ellipse(stain.x,stain.y,stain.r,stain.r*.6,stain.color);c.globalAlpha=1}}this.stains=this.stains.filter(p=>p.life>0);
  for(const z of game?.zones||[]){if(!visible(z.x,z.y,z.r))continue;if(z.kind==='pulse')continue;const fade=Math.min(1,z.life/.6);c.globalAlpha=.24*fade;this.ellipse(z.x,z.y,z.r,z.r,z.kind==='cataclysm'?'#ce8ee3':stage===2?'#d09d74':'#ac9855');c.globalAlpha=.3*fade;c.strokeStyle=z.kind==='cataclysm'?'#e6b7f6':'#d3b45a';c.lineWidth=1;c.beginPath();c.arc(z.x,z.y,z.r,0,TAU);c.stroke();c.globalAlpha=1}
  for(const d of game?.drops||[]){if(!visible(d.x,d.y))continue;if(d.type==='chest'){
    const pulse=gentle?1:1+Math.sin(this.clock*3.7)*.13,size=(d.bossChest?68:58)*pulse;const g=c.createRadialGradient(d.x,d.y,4,d.x,d.y,63);g.addColorStop(0,d.bossChest?'#d5a0f480':'#e9c7645c');g.addColorStop(1,'#e9c76400');c.fillStyle=g;c.fillRect(d.x-63,d.y-63,126,126);c.strokeStyle='#d9c47870';c.lineWidth=1;c.beginPath();c.ellipse(d.x,d.y+12,28*pulse,13*pulse,0,0,TAU);c.stroke();this.sprite('chest',d.x,d.y-4,size,-Math.PI/2,this.clock);c.fillStyle='#f4db8f';c.font='9px system-ui';c.textAlign='center';c.fillText(localText(d.bossChest?'BOSS CACHE':'TREASURE'),d.x,d.y-42);
   }else if(d.type==='honeycomb'||d.type==='super'||d.type==='magnet'){const pulse=gentle?1:1+Math.sin(this.clock*4)*.09;this.ellipse(d.x,d.y,22*pulse,22*pulse,d.type==='super'?'#a5dfcb25':'#e1ba6025');this.sprite(d.type,d.x,d.y,(d.type==='super'?46:36)*pulse,-Math.PI/2,this.clock);c.fillStyle=d.type==='super'?'#c8f1db':'#f1d492';c.font='9px system-ui';c.textAlign='center';c.fillText(localText(d.type==='magnet'?'XP SWEEP':d.type==='super'?'ROYAL SWARM':'HEAL'),d.x,d.y-25);if(d.type==='magnet'){c.strokeStyle='#b9f2aa';c.lineWidth=1.5;for(let ring=0;ring<2;ring++){c.beginPath();c.arc(d.x,d.y,25+ring*7+Math.sin(this.clock*3)*2,0,TAU);c.stroke();}}}else if(d.type==='health'){this.ellipse(d.x,d.y,8,8,'#8a9c62');this.line(d.x-3,d.y,d.x+3,d.y,'#edf2c0',2);this.line(d.x,d.y-3,d.x,d.y+3,'#edf2c0',2)}else{const pulse=1+Math.sin(this.clock*4+d.id)*.1;if(d.magnetized)this.line(d.px??d.x,d.py??d.y,d.x,d.y,'#ccf1a988',2);this.ellipse(d.x,d.y,4*pulse,6*pulse,'#b8d694');this.ellipse(d.x-1,d.y-1,1,2,'#e5f5b0')}}
  for(const hive of game?.hives||[]){if(!visible(hive.x,hive.y))continue;this.ellipse(hive.x,hive.y+26,31,13,'#07120c55');this.sprite('wildHive',hive.x,hive.y,96,-Math.PI/2,this.clock,false,hive.hit);c.font='9px system-ui';c.fillStyle='#dfca8e';c.textAlign='center';c.fillText(localText('ABANDONED HIVE'),hive.x,hive.y-47);if(hive.hp<hive.max){c.fillStyle='#0a160ed9';c.fillRect(hive.x-28,hive.y+44,56,3);c.fillStyle='#d4b96b';c.fillRect(hive.x-28,hive.y+44,56*Math.max(0,hive.hp/hive.max),3)}}
  if(game&&(game.superWeaponTime>0||game.swarmBees?.some(b=>!b.royalCall))){
    const source=game.swarmHiveMarker({x:this.cameraX,y:this.cameraY,width:this.w/z,height:this.h/z,zoom:z}),size=source.pinned?40/z:96;
    this.ellipse(source.x,source.y+size*.25,size*.32,size*.13,'#07120c66');this.sprite('wildHive',source.x,source.y,size,-Math.PI/2,this.clock);
    c.strokeStyle='#cbe8a855';c.lineWidth=1.5/z;c.beginPath();c.ellipse(source.x,source.y+12/z,(31+Math.sin(this.clock*3)*3)/z,13/z,0,0,TAU);c.stroke();
    c.fillStyle='#d9edb2';c.font=`${10/z}px system-ui`;c.textAlign='center';c.fillText(localText(source.pinned?'HIVE OFFSCREEN':'SWARM HIVE'),source.x,source.y-size*.55);
  }
  if(game?.mutant)mutationArt?.telegraphs(this,game);
  const enemies=(game?.enemies||[]).filter(e=>visible(e.x,e.y,90));
  for(const e of enemies){const ex=lerp(e.px,e.x,alpha),ey=lerp(e.py,e.y,alpha);if(e.mode==='telegraph'){
    c.save();c.strokeStyle=e.boss?'#e6ac6688':'#e9cd7788';c.setLineDash([8,8]);c.lineWidth=e.boss?14:6;c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+e.chargeX*300,ey+e.chargeY*300);c.stroke();c.restore();this.ellipse(ex,ey,e.r+7,e.r+7,'#d7aa4e22');}
    if(!e.outbreak)this.ellipse(ex,ey+e.r*.6,e.r*.9,e.r*.4,'#050d0c55');if(e.arenaBoss){c.strokeStyle=e.color+'99';c.lineWidth=2;c.beginPath();c.ellipse(ex,ey,e.r+8,e.r+8,0,0,TAU);c.stroke();}
    const flight=['moth','wasp','gnat','hornet'].includes(e.type),walk=flight?0:Math.sin(this.clock*(e.type==='broodling'?22:13)+e.id)*.045;
    if(z<.3)this.sprite(e.type,ex,ey,e.r*3,e.angle,this.clock,false,e.hit);
    else if(e.type==='varroa')this.varroa(ex,ey,e.r*2.8,e.angle,this.simTime+e.id*.17,e.hit);
    else this.insect(e.type,ex,ey,e.r*(e.type==='moth'?3.2:3),e.angle+walk,this.clock+e.id*.17,flight,e.hit);
    if(e.frozen>0){this.ellipse(ex,ey,e.r*1.5,e.r*1.3,'#b8edff55');for(let i=0;i<3;i++){const a=i*TAU/3;this.line(ex+Math.cos(a)*e.r,ey+Math.sin(a)*e.r,ex-Math.cos(a)*e.r,ey-Math.sin(a)*e.r,'#e2f8ff99',2);}}
    if(e.markTime>0){c.strokeStyle='#ffe694';c.lineWidth=2;c.beginPath();c.arc(ex,ey,e.r+8,0,TAU);c.stroke();}
    if(e.gustWarning>0){const a=Math.atan2(e.gustY,e.gustX);c.save();c.strokeStyle='#efcc78';c.fillStyle='#dbbd4b1a';c.lineWidth=2;c.beginPath();c.moveTo(ex,ey);c.arc(ex,ey,650,a-.8,a+.8);c.closePath();c.fill();c.stroke();c.restore();c.fillStyle='#ffe5a3';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(localText('WING GUST'),ex,ey-e.r*2-25);}
    if(e.stunned>0||e.mutant)mutationArt?.badge(this,game,e,ex,ey);
    if(e.armorHp>0){const width=e.mutant?76:34;c.fillStyle='#132324';c.fillRect(ex-width/2,ey-e.r*1.7-16,width,4);c.fillStyle='#c0d9df';c.fillRect(ex-width/2,ey-e.r*1.7-16,width*Math.max(0,e.armorHp/e.armorMax),4);}
    if(e.boss||e.hit||e.hp<e.max||e.armorHp<e.armorMax){
      const width=e.boss?76:e.outbreak?14:30,y=ey-e.r*1.7-9;
      c.fillStyle='#060d0bb0';c.fillRect(ex-width/2,y,width,4);
      c.fillStyle=e.mutant?e.color:e.boss?'#d5a15e':'#bdd18a';
      c.fillRect(ex-width/2,y,width*Math.max(0,e.hp/e.max),4);
      if(e.boss&&(!e.mutant||z>=.55)){
        c.fillStyle='#f9e9c3';c.font='bold 10px system-ui';c.textAlign='center';
        const label=e.escort?'Warden':e.mutant||e.arenaBoss?e.name:e.final?'THE CROWN MATRIARCH':'CROWN HORNET';
        c.fillText(localText(label).toUpperCase(),ex,y-(e.armorHp>0?12:5));
      }
    }
  }
  for(const bee of game?.swarmBees||[]){if(bee.delay>0||bee.stingSpent||!visible(bee.x,bee.y))continue;const x=lerp(bee.px,bee.x,alpha),y=lerp(bee.py,bee.y,alpha);c.globalAlpha=Math.min(1,bee.life*2);this.line(x-Math.cos(bee.angle)*12,y-Math.sin(bee.angle)*12,x,y,'#cfecaf55',1);this.insect('guard',x,y,16+Math.sin(bee.phase)*1.5,bee.angle,this.clock+bee.phase,true);if(bee.cargo)this.ellipse(x,y+8,4,5,bee.cargo.type==='xp'?'#daf0a0':'#f1c782');c.globalAlpha=1;}
  if(game?.specialTime>0){c.strokeStyle=game.character==='snowman'?'#bdefff66':'#ecd08c77';c.lineWidth=2;c.beginPath();c.arc(qx,qy,60+Math.sin(this.clock*3)*8,0,TAU);c.stroke();}
  for(const s of game?.shots||[]){if(!visible(s.x,s.y))continue;const x=lerp(s.px,s.x,alpha),y=lerp(s.py,s.y,alpha);if(s.faction==='enemy'){this.enemyProjectile(s,x,y,gentle);}else if(s.type==='loyal'||s.loyal){
    this.line(x-Math.cos(s.angle)*24,y-Math.sin(s.angle)*24,x,y,'#73e8df99',2.5);
    this.sprite('loyal',x,y,43,s.angle,this.simTime+s.id*.2,true);
  }else if(s.type==='tempest'){this.line(x-Math.cos(s.angle)*32,y-Math.sin(s.angle)*32,x,y,'#b9edff99',3);this.insect('guard',x,y,34,s.angle,this.clock,true);c.strokeStyle='#c5f3ff';c.lineWidth=1;c.beginPath();c.arc(x,y,18,0,TAU);c.stroke();}else if(s.type==='ice'){this.line(x-Math.cos(s.angle)*44,y-Math.sin(s.angle)*44,x,y,'#bfefff88',4);c.save();c.translate(x,y);c.rotate(s.angle);c.fillStyle='#d8f7ff';c.beginPath();c.moveTo(24,0);c.lineTo(-18,-6);c.lineTo(-10,0);c.lineTo(-18,6);c.closePath();c.fill();c.restore();}else if(s.type==='snowball'){this.line(x-Math.cos(s.angle)*15,y-Math.sin(s.angle)*15,x,y,'#c9edf48a',3);this.ellipse(x,y,8,8,'#e3f1f3');this.ellipse(x-2,y-2,3,3,'#ffffff');this.ellipse(x+2,y+3,2,1.5,'#98bac8');if(s.tier){this.line(x+3,y-3,x+6,y-12,s.tier===1?'#252528':s.tier===4?'#7e845e':'#d45b43',s.tier>=3?5:3);this.line(x+6,y-12,x+10,y-16,s.tier===1?'#b5b6ae':'#83b46d',1);this.ellipse(x+10,y-16,2,2,'#ffdb7c');}}else if(s.type==='lance'){this.line(x-Math.cos(s.angle)*25,y-Math.sin(s.angle)*25,x,y,s.chain?'#b6edf1a0':'#dfb76e70',2);this.sprite('lance',x,y,45,s.angle-Math.PI/4,this.clock);if(s.chain){c.strokeStyle='#adf3fa';c.lineWidth=1;c.beginPath();c.arc(x,y,14+Math.sin(this.clock*5)*2,0,TAU);c.stroke();}}else if(s.type==='disc'){this.sprite('disc',x,y,42,this.clock*9,this.clock);this.line(s.px,s.py,x,y,'#ecd08a70',3);}else if(s.type==='guard'||s.type==='royal'){
    this.line(x-Math.cos(s.angle)*18,y-Math.sin(s.angle)*18,x,y,s.type==='royal'?'#e3cf8d77':'#c1cf7e55',s.type==='royal'?3:1);this.insect('guard',x,y,s.type==='royal'?29:23,s.angle,this.clock,true);
   }else if(s.type==='super'){this.line(x-Math.cos(s.angle)*24,y-Math.sin(s.angle)*24,x,y,'#bce8cba0',4);this.insect('guard',x,y,33,s.angle,this.clock,true);
   }else{this.ellipse(x,y,7,7,'#e9c374');this.ellipse(x-2,y-2,3,3,'#f7e4ad');for(let i=0;i<3;i++){const a=this.clock*6+i*TAU/3;this.ellipse(x+Math.cos(a)*10,y+Math.sin(a)*10,1.5,1.5,'#e0b963')}}}
  if(game&&!game.fusionConsumed('shield')&&(game.weapons.orbit||game.fused.shield)){const count=game.fused.shield?9:game.weapons.orbit+1,r=game.fused.shield?104:64;for(let i=0;i<count;i++){const a=game.time*2.5+i*TAU/count;this.insect('guard',qx+Math.cos(a)*r,qy+Math.sin(a)*r,28,a+Math.PI/2,this.clock,true)}}
  if(game?.ultimates?.cataclysm){c.strokeStyle='#dfb2fa66';c.lineWidth=2;c.beginPath();c.arc(qx,qy,142,0,TAU);c.stroke();for(let i=0;i<12;i++){const a=game.time*2.8+i*TAU/12,x=qx+Math.cos(a)*142,y=qy+Math.sin(a)*142;this.insect('guard',x,y,32,a+Math.PI/2,this.clock,true);this.ellipse(x,y,4,4,'#dfb2fa');}}
  this.ellipse(qx,qy+18,21,9,'#050c0b66');if(game?.superWeaponTime>0){c.strokeStyle='#bfebcf99';c.lineWidth=2;c.beginPath();c.arc(qx,qy,42+Math.sin(this.clock*5)*3,0,TAU);c.stroke()}if(q.inv>0){c.strokeStyle='#e0d2a4aa';c.lineWidth=1;c.beginPath();c.arc(qx,qy,34+Math.sin(this.clock*8)*2,0,TAU);c.stroke()}
  c.globalAlpha=q.inv>0?.75:1;if((game?.character||this.previewCharacter)==='snowman'){const pose=q.throwTime>.27?'snowmanReady':q.throwTime>.04?'snowmanThrow':'snowman',bob=Math.min(1,Math.hypot(q.vx||0,q.vy||0)/190)*Math.sin((game?.time||0)*10)*1.4;const facing=q.throwTime>0?(q.throwAngle??q.angle):q.angle;this.heroAngle+=Math.atan2(Math.sin(facing-this.heroAngle),Math.cos(facing-this.heroAngle))*(1-Math.exp(-16*dt));this.sprite(pose,qx,qy+bob,80,this.heroAngle,this.clock,false);}
  else this.queenFlight(game,qx,qy,67,dt,gentle);
  c.globalAlpha=1;
  if(game&&(game.mutant||game.permanent?.shell||game.pulseTime>0))mutationArt?.perimeter(this,game,qx,qy);
  if(z<.3){
   c.strokeStyle='#f4df91';c.lineWidth=1.25/z;c.beginPath();
   c.arc(qx,qy,Math.max(35,6/z),0,TAU);c.stroke();
  }
  for(const p of this.fx){p.life-=dt;if(p.life<=0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-3*dt);p.vy*=Math.exp(-3*dt);c.globalAlpha=Math.min(1,p.life/p.max*2);if(p.kind==='lightning'){c.strokeStyle=p.color;c.lineWidth=gentle?1.5:2.5;c.beginPath();c.moveTo(p.x,p.y);const dx=p.endX-p.x,dy=p.endY-p.y,n=Math.hypot(dx,dy)||1;for(let i=1;i<=7;i++){const t=i/7,jitter=i===7?0:Math.sin(p.phase+i*2.8+this.clock*19)*9;c.lineTo(p.x+dx*t-dy/n*jitter,p.y+dy*t+dx/n*jitter);}c.stroke();}else if(p.kind==='ring'){c.strokeStyle=p.color;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,p.r*(1-p.life/p.max),0,TAU);c.stroke()}else if(p.kind==='emergence'){c.globalAlpha=p.life/p.max*.65;this.sprite('wildHive',p.x,p.y,100,-Math.PI/2,this.clock);}else if(p.kind==='corpse'){c.save();c.globalAlpha=p.life/p.max;this.sprite(p.sprite,p.x,p.y,p.r*(p.life/p.max*.5+.5),p.angle,this.clock);c.restore()}else if(p.kind==='acid'){c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));this.ellipse(0,0,p.r*1.35,p.r*.78,p.color);c.restore()}else if(p.kind==='shell'){c.save();c.translate(p.x,p.y);p.angle+=p.spin*dt;c.rotate(p.angle);c.fillStyle=p.color;c.beginPath();c.moveTo(-p.r,-p.r*.5);c.lineTo(p.r,-p.r);c.lineTo(p.r*.6,p.r);c.closePath();c.fill();c.restore()}else this.ellipse(p.x,p.y,p.r,p.r*.6,p.color);c.globalAlpha=1;}this.fx=this.fx.filter(p=>p.life>0);c.restore();
  const shade=c.createRadialGradient(this.w/2,this.h/2,Math.min(this.w,this.h)*.2,this.w/2,this.h/2,Math.max(this.w,this.h)*.72);shade.addColorStop(0,'#00000000');shade.addColorStop(1,stage>=2?'#0b0d224d':'#07131355');c.fillStyle=shade;c.fillRect(0,0,this.w,this.h);
  if(game?.state==='playing')this.damageFeedback(gentle);
 }
}
root.MeadowRenderer={Renderer,rects};
})(typeof globalThis!=='undefined'?globalThis:this);

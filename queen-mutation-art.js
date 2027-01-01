/* Queen of the Meadow 2 • Kyle Fer | Original arena sprites and telegraphs.
   One transparent sheet, cached terrain. Positions are always game coordinates. */
(function(root){
'use strict';
const M=root.MeadowMutations,TAU=Math.PI*2;
if(!M)return;
const sheet=new Image();
sheet.src='queen-art/mutation-atlas.webp?v=2';
const boxes={
  bloodmoon:[81,116,384,309],rime:[109,65,294,373],eclipse:[18,83,434,362],
  loyal:[88,68,368,360],lacewing:[64,55,384,378],weevil:[96,70,279,350]
};
function sprite(r,kind,x,y,size,angle,t,hit){
  const id=M.art[kind],c=r.ctx;
  if(id===undefined)return false;
  const col=id%3,row=Math.floor(id/3);
  const [sx,sy,w,h]=boxes[kind],factor=sheet.naturalWidth/1536;
  const width=size*w/Math.max(w,h),height=size*h/Math.max(w,h);
  const airborne=kind!=='rime'&&kind!=='weevil',still=r.gentle;
  const wave=still?0:Math.sin((kind==='bloodmoon'?16:kind==='loyal'?54:29)*t);
  c.save();c.translate(x,y);c.rotate(angle+Math.PI/2);
  if(kind==='loyal'){
    c.fillStyle='#6cf6ec30';c.beginPath();c.arc(0,0,size*.52,0,TAU);c.fill();
    // Point the ally chevron along the flight path, clear of the hornet's head.
    const lead=size*.54;
    c.strokeStyle='#96fff5';c.lineWidth=1.45;c.beginPath();c.moveTo(-5,4-lead);c.lineTo(0,-lead);c.lineTo(5,4-lead);c.stroke();
  }
  if(!sheet.complete||!factor){
    c.restore();
    r.sprite(['moth','beetle','hornet','hornet','wasp','beetle'][id],x,y,size,angle,t,airborne&&!still,hit);
    return true;
  }
  const sx0=(col*512+sx)*factor,sy0=(row*512+sy)*factor;
  if(airborne&&size>=30&&!still){
    // Flex only the wing panels. Thorax and stinger stay rigid.
    const body=kind==='bloodmoon'?.15:.24,edge=(1-body)/2,frac=.91+.09*wave;
    const wing=width*edge*frac;
    for(const side of [-1,1]){
      const start=side<0?0:edge+body;
      c.drawImage(sheet,sx0+start*w*factor,sy0,w*factor*edge,h*factor,
        side<0?-width*body/2-wing:width*body/2-0.28,-height/2,wing+.28,height);
    }
    c.drawImage(sheet,sx0+w*edge*factor,sy0,w*body*factor,h*factor,-width*body/2,-height/2,width*body,height);
  }else{
    if(!airborne&&!still)c.rotate(.033*wave);
    c.drawImage(sheet,sx0,sy0,w*factor,h*factor,-width/2,-height/2,width,height);
  }
  if(hit>0&&!still){
    c.globalCompositeOperation='screen';c.globalAlpha=Math.min(.35,hit*3.4);
    c.drawImage(sheet,sx0,sy0,w*factor,h*factor,-width/2,-height/2,width,height);
  }
  c.restore();
  return true;
}
function ground(c,info,rand){
  c.save();
  // Quiet, repeating shapes beneath the action. All bright marks are attacks.
  c.strokeStyle=info.color+'1b';c.fillStyle=info.color+'09';c.lineWidth=1.3;
  if(info.id===6){
    for(let i=0;i<85;i++){
      const x=rand()*510,y=rand()*510;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-6,y-9,x+6,y-20);
      c.quadraticCurveTo(x+5,y-9,x,y);c.fill();c.stroke();
    }
  }else if(info.id===7){
    for(let i=0;i<23;i++){
      let x=rand()*512,y=rand()*512;
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<4;j++){x+=rand()*42-21;y+=rand()*28;c.lineTo(x,y);}
      c.lineTo(x+10,y-46);c.stroke();c.fill();
    }
  }else{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      if(rand()<.45)continue;
      const x=32+i*64,y=(i%2?0:32)+j*64;
      c.beginPath();
      for(let k=0;k<6;k++)c.lineTo(x+Math.cos(k*TAU/6)*30,y+Math.sin(k*TAU/6)*30);
      c.closePath();c.fill();c.stroke();
    }
  }
  c.restore();
}
function telegraphs(r,g){
  const c=r.ctx;
  for(const a of g.mutant.casts){
    const progress=Math.min(1,1-a.left/a.warning);
    c.save();c.translate(a.x,a.y);
    c.lineWidth=Math.max(2.2,1.65/r.zoom);
    c.strokeStyle=a.color;c.fillStyle=a.color+(r.gentle?'32':progress>.76?'52':'30');
    c.beginPath();
    if(a.type==='rime'){
      c.rotate(a.angle);c.rect(-3800,-a.r,7600,2*a.r);
      c.fill();c.stroke();
      c.beginPath();c.setLineDash([14,8]);
      for(const s of [-1,1]){const y=s*a.r*(1-progress);c.moveTo(-3800,y);c.lineTo(3800,y);}
    }else{
      c.arc(0,0,a.r,0,TAU);
      if(a.inner){c.moveTo(a.inner,0);c.arc(0,0,a.inner,0,TAU,true);}
      c.fill('evenodd');c.stroke();
      c.beginPath();c.arc(0,0,a.r-(a.r-a.inner)*progress,0,TAU);
    }
    c.strokeStyle='#fff5df';c.lineWidth=Math.max(1,1/r.zoom);c.stroke();
    c.restore();
  }
}
function badge(r,g,e,x,y){
  const c=r.ctx;
  if(e.stunned>0){
    const size=Math.max(4,Math.min(11,e.r*.29));
    c.save();c.translate(x,y-e.r*.65);c.strokeStyle='#093534';c.lineWidth=3;c.fillStyle='#94fff1';
    for(const sign of [-1,1]){
      const a=sign*size;c.beginPath();c.moveTo(a,-size);c.lineTo(a+size*.45,0);
      c.lineTo(a,size);c.lineTo(a-size*.45,0);c.closePath();c.stroke();c.fill();
    }
    c.restore();
  }
  if(e.escort||M.warded(g,e)){
    c.save();c.translate(x,y);c.lineWidth=Math.max(2,1.6/r.zoom);
    c.strokeStyle=e.escort?'#ffdf88':'#d8e6ff';
    if(!e.escort)c.setLineDash([13,6]);
    c.beginPath();
    const radius=e.r*1.64;
    for(let i=0;i<6;i++)c.lineTo(radius*Math.cos(i*TAU/6),radius*Math.sin(i*TAU/6));
    c.closePath();c.stroke();c.restore();
  }
}
function perimeter(r,g,x,y){
  const c=r.ctx;
  if(g.permanent.shell&&g.shellTime<=0){
    c.save();c.translate(x,y);c.strokeStyle='#ffd16c';c.lineWidth=2.3;
    for(let i=0;i<6;i++){c.rotate(TAU/6);c.beginPath();c.moveTo(-11,38);c.lineTo(0,41);c.lineTo(11,38);c.stroke();}
    c.restore();
  }
  if(g.pulseTime>0){
    c.save();c.strokeStyle='#a3fff5';c.lineWidth=3;c.beginPath();
    c.arc(x,y,48,-Math.PI/2,-Math.PI/2+TAU*g.pulseTime/10);c.stroke();c.restore();
  }
  if(!g.mutant||!g.mutant.finalId)return;
  // At close zoom, give the player a bearing to the active objective.
  for(const e of g.enemies){
    if(!e.final&&!e.escort||M.warded(g,e)||Math.hypot(e.x-x,e.y-y)<135)continue;
    if(Math.abs(e.x-r.cameraX)<r.w/r.zoom*.42&&Math.abs(e.y-r.cameraY)<r.h/r.zoom*.32)continue;
    const a=Math.atan2(e.y-y,e.x-x),size=Math.max(1,Math.min(2,.8/r.zoom));
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);c.translate(70,0);
    c.fillStyle='#ffe098';c.strokeStyle='#181020';c.lineWidth=2;c.beginPath();c.moveTo(9,0);c.lineTo(-6,-8);c.lineTo(-3,0);c.lineTo(-6,8);c.closePath();c.fill();c.stroke();c.restore();
  }
}
root.MeadowMutationArt={sprite,ground,telegraphs,badge,perimeter};
})(globalThis);

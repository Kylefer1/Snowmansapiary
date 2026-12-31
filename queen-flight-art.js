/* Hive Migration · Snowman's Apiary | Kyle Fer. Aerial scenery drawn once per tile. */
(function(root){
'use strict';
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),mix=(a,b,t)=>a+(b-a)*t;
function seeded(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function tile(w,h,paint){
 const surface=document.createElement('canvas');surface.width=w;surface.height=h;
 paint(surface.getContext('2d'),w,h);return surface;
}
function disc(c,x,y,w,h,fill,angle=0){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill();}
function stroke(c,x,y,X,Y,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
function gradient(c,x,y,r,a,b){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g;
}
function treetop(c,r){
 disc(c,129,140,114,92,'#0e211bb3',.1);
 for(let i=0;i<38;i++){
  const angle=i*2.4,d=i<28?r()*67:23*r(),x=124+Math.cos(angle)*d,y=116+Math.sin(angle)*d;
  const rr=21+r()*21;
  disc(c,x+8,y+16,rr,rr*.74,'#0e241c77');
  disc(c,x,y,rr,rr*.92,gradient(c,x-8,y-6,rr*1.38,['#688049','#58733c','#76884b'][i%3],'#132f25'));
  for(let j=0;j<55;j++){
    const a=r()*TAU,d0=Math.sqrt(r())*rr,X=x+d0*Math.cos(a),Y=y+d0*Math.sin(a)*.84;
    const color=(X+Y>x+y+9)?'#17322090':r()<.42?'#b6b94c55':'#788e4e8c';
    disc(c,X,Y,2+r()*4,1+r()*2,color,r()*TAU);
  }
 }
}
function grass(c,w,h){
 const r=seeded(804);
 c.fillStyle='#294332';c.fillRect(0,0,w,h);
 for(let i=0;i<184;i++){
   const x=r()*w,y=r()*h,d=18+r()*105;
   const color=r()<.55?'#7085473b':'#091b1864';
   // Wrap the same light/shadow patch onto the other edge of a repeating tile.
   for(const X of [x,x-w,x+w])for(const Y of [y,y-h,y+h]){
     if(X+d<=0||X-d>=w||Y+d<=0||Y-d>=h)continue;
     c.fillStyle=gradient(c,X,Y,d,color,'#223b2800');c.fillRect(X-d,Y-d,2*d,2*d);
   }
 }
 for(let i=0;i<16800;i++){
   const x=w*r(),y=h*r();
   c.fillStyle=r()<.53?'#a8a7601e':'#0b20162b';c.fillRect(x,y,1+2.8*r(),1+r()*2);
 }
 for(let i=0;i<2700;i++){
   const x=w*r(),y=h*r();
   stroke(c,x,y,x+2+r()*3,y-r()*8,'#b6bc6723',.7+r());
   stroke(c,x,y,x-1-r()*2,y-r()*6,'#192d248c',.65+r());
 }
}
function wildflowers(c,w,h){
 const r=seeded(100);
 for(let patch=0;patch<39;patch++){
   const x=40+r()*(w-80),y=38+r()*(h-80);
   for(let j=0;j<9;j++){
    const X=x+(r()-.5)*62,Y=y+(r()-.5)*56,rad=1+r()*1.9;
    disc(c,X+2,Y+4,rad*1.74,rad*.9,'#19290965');
    for(let s=0;s<5;s++){
     const a=s*TAU/5;
     disc(c,X+rad*Math.cos(a),Y+rad*Math.sin(a),rad*.9,rad*.5,patch%3?'#ecd175ac':'#f3e4bb99',a);
    }
    disc(c,X,Y,rad*.79,rad*.79,'#95612c');
   }
 }
}
function cottonwood(c,w,h){
 // Margin for the uppermost leaves and bark when the branch is fully visible.
 c.translate(27,27);
 const r=seeded(752);c.lineCap='round';
 const stems=[[0,0,167,83,32],[150,79,307,125,25],[276,116,437,133,19],[318,126,412,49,12],[363,81,351,8,7],[436,133,529,102,12],[149,80,249,25,13],[106,52,120,126,12],[60,40,124,174,14]];
 for(const [x,y,X,Y,size] of stems){
   stroke(c,x,y+3,X,Y+3,'#1c100b',size+4);
   stroke(c,x,y,X,Y,'#724427',size);
   stroke(c,x,y-size*.28,X,Y-size*.28,'#ba8954',size*.23);
   for(let i=0;i<19;i++){
    const t=r(),yy=(r()-.5)*size;
    stroke(c,mix(x,X,t),mix(y,Y,t)+yy,mix(x,X,t+.1),mix(y,Y,t+.1)+yy,'#311f1666',r()*2);
   }
 }
 for(let i=0;i<260;i++){
    const x=r()*530,y=r()*144;
    if(x>207&&y>65&&x<341||x>392&&y>95)continue;
    const a=r()*TAU,sz=6+r()*15;
    disc(c,x+1,y+2,sz,sz*.41,'#122514',a);
    disc(c,x,y,sz,sz*.41,['#617a38','#8c993e','#4d7039','#2b542a'][i%4],a);
    stroke(c,x,y,x+Math.cos(a)*sz,y+Math.sin(a)*sz,'#e3db734e',1);
 }
}
function paintHive(c){
 c.save();c.translate(116,194);c.lineJoin='round';
 const r=seeded(749);
 const plank=(x,y,w,h,light,shadow)=>{
   const g=c.createLinearGradient(x,y,x,y+h);
   g.addColorStop(0,light);g.addColorStop(1,shadow);
   c.fillStyle=g;c.fillRect(x,y,w,h);
   c.strokeStyle='#392d16';c.lineWidth=2;c.strokeRect(x,y,w,h);
   stroke(c,x+1,y+1,x+w-1,y+1,'#fff8dcaf',2);
   for(let i=0;i<65;i++){
     const X=x+r()*(w-25),Y=y+2+r()*(h-3);
     stroke(c,X,Y,X+8+r()*17,Y+.3*r(),'#49260b21',.7);
   }
 };
 c.shadowColor='#07190ddc';c.shadowBlur=18;c.shadowOffsetY=15;
 disc(c,47,42,126,23,'#0008');
 c.shadowBlur=0;c.shadowOffsetY=0;
 for(const x of [-17,102])plank(x,13,21,38,'#896036','#593826');
 plank(-53,5,198,14,'#ffdc84','#a16b34');
 plank(-24,-12,152,18,'#7b4322','#2a2113');
 c.fillStyle='#1b1008';c.fillRect(-7,-9,97,14);
 plank(-24,-79,152,69,'#ffc652','#cf7720');
 plank(-24,-132,152,51,'#fff2be','#d5bc7a');
 for(const y of [-119,-67]){
   plank(29,y,47,9,'#c9954c','#5b3820');
   for(const x of [-14,117])disc(c,x,y,2,2,'#78512f');
 }
 for(let i=0;i<9;i++)for(const x of [-23,118]){
   c.fillStyle=i>3?'#6f350f72':'#9a693678';c.fillRect(x,-129+i*13,9,6);
 }
 plank(-36,-150,176,18,'#faf2cf','#857e6d');
 plank(-41,-156,186,9,'#fffbde','#b9bcb1');
 c.fillStyle='#48290f';c.textAlign='center';c.font='bold 15px Georgia';
 c.fillText('Snowman’s',52,-38);
 c.fillText('Apiary',52,-21);
 for(let i=0;i<18;i++){
  const x=-21+r()*148;
  stroke(c,x,54,x-18+r()*34,46-r()*16,'#6b873e',3.6);
 }
 c.restore();
}
function creek(c,w,h){
 const rnd=seeded(333);
 const curve=y=>w*.47+Math.sin(y*.007)*69+Math.cos(y*.015)*26;
 c.lineCap='round';c.lineJoin='round';
 for(const [width,color] of [[374,'#1f3325'],[356,'#455333'],[338,'#95865b'],[328,'#466e60'],[306,'#285450'],[276,'#21464a']]){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();
   for(let y=-60;y<h+60;y+=8)c.lineTo(curve(y),y);
   c.stroke();
 }
 for(let i=0;i<1100;i++){
   const y=h*rnd(),x=curve(y)+(rnd()-.5)*310;
   stroke(c,x,y,x+1+rnd()*12,y,'#9bddcf32',.7+rnd()*1.7);
 }
 for(let s of [-1,1])for(let i=0;i<250;i++){
   const y=h*rnd(),x=curve(y)+s*(148+rnd()*60);
   if(i%4===0){
     const d=5+rnd()*13;
     disc(c,x+1,y+2,d,d*.74,'#123636cb');
     disc(c,x,y,d,d*.7,rnd()<.5?'#677253':'#837c66');
     disc(c,x-1,y-d*.37,d*.7,d*.2,'#dbd49c60');
   }else{
     for(let j=0;j<6;j++)stroke(c,x,y,x+(rnd()-.5)*19,y-7-rnd()*16,j%2?'#43613c':'#85944c',2);
   }
 }
}
function wheat(c){
 const r=seeded(669);
 for(let i=0;i<890;i++){
   const x=4+r()*379,y=33+Math.pow(r(),.82)*160;
   const h=9+Math.sin(x*.035)*7+r()*14,a=4+r()*8;
   stroke(c,x-a,y+h,x,y,'#a88c42c2',1.8);
   for(let k=0;k<9;k++)disc(c,x+.54*k+(k%2?2:-2),y-k*1.85,3.4,1.65,r()<.6?'#c1a55e':'#f5d17f',k%2?.72:-1.14);
 }
}
function prepare(){
 const r=seeded(891);
 return {
   wheat:tile(402,214,wheat),
   grass:tile(704,574,grass),flowers:tile(450,160,wildflowers),
   trees:Array.from({length:3},()=>tile(256,240,c=>treetop(c,r))),
   hive:tile(632,520,c=>{c.scale(2,2);paintHive(c);}),branch:tile(594,244,cottonwood),river:tile(624,1900,creek),
   halo:tile(160,160,c=>{c.fillStyle=gradient(c,80,80,79,'#ffe46775','#ecac1f00');c.fillRect(0,0,160,160);}),
   marker:tile(60,60,c=>{
     c.translate(30,30);
     c.fillStyle=gradient(c,0,0,29,'#ffe98bbe','#df921800');c.fillRect(-30,-30,60,60);
     c.beginPath();for(let i=0;i<6;i++)c.lineTo(Math.sin(i*TAU/6)*11,Math.cos(i*TAU/6)*11);c.closePath();
     c.fillStyle='#efa42b';c.fill();c.lineWidth=2.2;c.strokeStyle='#fff8b9';c.stroke();
     disc(c,-2,-3,4,2,'#fffde5',-.4);
   })
 };
}
function scenery(r,g,c,x,y,left,right,top,bottom,t,gentle){
 const art=r.flightArt,scale=g.routeLength/11200;
 const dx=x*.28;
 const drift=gentle?0:Math.sin(t*.8)*4;
 const X=Math.floor((left-dx)/704)*704;
 for(let i=X;i<right-dx;i+=704)for(let j=Math.floor(top/574)*574;j<bottom;j+=574)c.drawImage(art.grass,i+dx,j,705,575);
 // Windrows, edged with flowers, are kept out of the main flight corridor.
 for(let i=Math.floor(left/451)-1;i<=Math.ceil(right/451);i++){
   const py=Math.sin(i*471)*19;
   for(const s of [-1,1])c.drawImage(art.flowers,i*451,s*(271+py)-80+drift);
 }
 if(right>5558*scale&&left<8710*scale)for(let X=5570*scale;X<8300*scale;X+=373){
   if(X>right+12||X+405<left)continue;
   for(const s of [-1,1]){
     c.save();c.translate(X,s*(143+Math.sin(X*.015)*12));c.scale(1,s);
     c.drawImage(art.wheat,drift,0);c.restore();
   }
 }
 if(right>8840*scale)for(const s of [-1,1])for(let X=8860*scale;X<g.routeLength+390;X+=162){
   if(X>right+10||X+184<left)continue;
   const Y=s*206;
   stroke(c,X,Y+7,X+162,Y+8,'#071b1480',7);
   for(const j of [-1,1])stroke(c,X,Y+j*5,X+162,Y+j*5,'#c0a66a',2);
   disc(c,X+3,Y+6,9,8,'#101b14c9');disc(c,X,Y,7,7,'#573d21');disc(c,X-1,Y-1,5.5,5.5,'#cba272');
 }
 for(const pos of (g.scenic?[3440,5940,7160,8740,15450]:[3370,4715])){
   if(pos+320<left||pos-320>right)continue;
   const half=Math.max(950,Math.abs(top)+4,bottom+4);
   c.drawImage(art.river,pos-312,-half,624,2*half);
   for(let i=0;i<30;i++){
     const py=Math.sin(814*i)*298;
     const px=pos+Math.sin(12*i)*96+Math.sin((py*950/half+950)*.007)*69;
     stroke(c,px+9*Math.sin(i+t),py,px+14+9*Math.sin(i+t),py,'#9ee0cd52',1.8);
   }
 }
 for(const s of [-1,1]){
   for(let i=Math.floor(left/176)-2;i<=Math.ceil(right/176)+1;i++){
     const n=i*17+s*49;
     const px=i*176+Math.sin(n*19)*59+drift;
     const py=(267+Math.cos(n)*43)*s;
     const size=115+Math.sin(n*73)*61+(i>17*scale&&i<32*scale?48:4);
     c.drawImage(art.trees[Math.abs(n)%3],px-size*.5,py-size*.5,size,size);
     if(bottom-top>580)c.drawImage(art.trees[Math.abs(n+1)%3],px-95,py*1.68-115,254,236);
   }
 }
 if(left<226){
   c.drawImage(art.branch,-348,-234,574,237);
   c.drawImage(art.halo,-126,-122,188,188);
 }
 const end=g.routeLength;
 if(right>end-155){
   const size=1.06;
   c.drawImage(art.halo,end-202,-278,492,460);
   c.drawImage(art.hive,end-116*size,-194*size,316*size,260*size);
   c.drawImage(art.halo,end-45,-36,120,80);
   if(g.settling){
     c.strokeStyle='#ffe7a4';c.lineWidth=1.5;c.globalAlpha=.68*(1-clamp(g.settling/2.7,0,1));
     c.beginPath();c.arc(end,0,40+g.settling*59,0,TAU);c.stroke();c.globalAlpha=1;
   }
 }
}
function render(r,g,alpha,dt,gentle){
 if(!r.flightArt)r.flightArt=prepare();
 const c=r.ctx,art=r.flightArt,q=g.queen;
 // Keep the full steering range and the near end of the trail in view, even
 // between the touch sticks and the scoreboard on a short landscape screen.
 const w=r.w,h=r.h,short=h<540&&w>h;
 const head=short?Math.min(103,h*.28):Math.min(112,h*.23);
 const foot=short?Math.min(93,h*.24):w<620?Math.min(198,h*.27):126;
 const band=Math.max(140,h-head-foot);
 const z=Math.max(.31,Math.min(1.65,band/384,w/500)*r.zoom);
 const x=mix(q.px,q.x,alpha),y=mix(q.py,q.y,alpha);
 const t=g.time,drift=gentle?0:t;
 const center=mix(.335,.49,clamp((x-g.routeLength+420)/420,0,1));
 const px=w*center,cy=head+band/2-clamp(1-band/(380*z),0,.75)*y*z;
 const left=x-px/z,right=left+w/z,top=-cy/z,bottom=(h-cy)/z;
 r.playerScreenX=px;r.playerScreenY=cy+y*z;
 r.cameraX=x+(w/2-px)/z;r.cameraY=(h/2-cy)/z;
 c.save();c.fillStyle='#233c31';c.fillRect(0,0,w,h);c.translate(px-x*z,cy);c.scale(z,z);
 scenery(r,g,c,x,y,left,right,top,bottom,drift,gentle);
 // Warm light on the ridge, then the tree line around the new hive.
 const mile=x*11200/g.routeLength;
 const gold=clamp(Math.min((mile-5100)/800,(9800-mile)/1200),0,1);
 if(gold>0){c.globalAlpha=.13*gold;c.fillStyle='#ef9e29';c.fillRect(left,top,right-left,bottom-top);c.globalAlpha=1;}
 const s=Math.max(1,.62/z);
 const pop=Math.max(1,.78/z);
 let previous;
 for(const m of g.marks){
   if(m.x>right+44)break;
   if(m.picked||m.x<x-88)continue;
   if(previous){
     c.strokeStyle='#ebcf786b';c.lineWidth=1.4*s;c.setLineDash([3*s,8*s]);
     c.beginPath();c.moveTo(previous.x,previous.y);c.lineTo(m.x,m.y);c.stroke();c.setLineDash([]);
   }previous=m;
   const size=(gentle?55:56+Math.cos(t*4+m.id)*4)*s;
   c.drawImage(art.marker,m.x-size/2,m.y-size/2,size,size);
 }
 for(const b of g.workers){
   if(b.inside||gentle&&b.slot%2||b.x<left-15)continue;
   const X=mix(b.px,b.x,alpha),Y=mix(b.py,b.y,alpha);
   c.globalAlpha=.87;
   r.sprite('guard',X,Y,b.size*Math.min(1.6,s),b.angle,drift+b.phase,!gentle);
 }
 c.globalAlpha=1;
 for(const e of g.enemies){
   if(e.x>right+44||e.x<left-44)continue;
   const X=mix(e.px,e.x,alpha),Y=mix(e.py,e.y,alpha);
   const radius=e.r*1.53*pop;
   c.globalAlpha=clamp(e.age*4,0,1);
   disc(c,X,Y,radius,radius,'#a327153d');
   c.strokeStyle=e.mark?'#ffe17d':'#f69270c9';c.lineWidth=1.5*s;
   c.beginPath();c.arc(X,Y,radius,0,TAU);c.stroke();
   r.insect(e.type,X,Y,radius*2.05,e.angle,drift+e.phase,!gentle,e.hit);
   if(e.hp<e.max){c.fillStyle='#201412';c.fillRect(X-radius,Y-radius-7*s,2*radius,4*s);c.fillStyle='#fa9a76';c.fillRect(X-radius,Y-radius-7*s,2*radius*e.hp/e.max,4*s);}
 }
 c.globalAlpha=1;
 for(const b of g.guards){
   if(b.inside)continue;
   const X=mix(b.px,b.x,alpha),Y=mix(b.py,b.y,alpha);
   if(!gentle&&b.target)stroke(c,X,Y,X-19*Math.cos(b.angle),Y-19*Math.sin(b.angle),'#fff0a386',2*s);
   c.drawImage(art.halo,X-19*s,Y-19*s,38*s,38*s);
   r.sprite('guard',X,Y,26*s,b.angle,drift+b.phase,!gentle,b.flash*.62);
 }
 if(!gentle)for(const p of g.motes){
   c.globalAlpha=clamp(p.life/.29,0,1);disc(c,p.x,p.y,2.6*s,1.75*s,p.color);
 }
 c.globalAlpha=1;
 if(g.settling<1.1){
   c.globalAlpha=clamp(1-(g.settling-.15)/.9,0,1);
   const size=pop*(1-clamp(g.settling*.69,0,.9));
   if(!g.settling){
     c.drawImage(art.halo,x-59*size,y-59*size,118*size,118*size);
     c.lineWidth=1.48*s;c.strokeStyle=q.inv?'#ffa783':'#ffe191ca';
     c.beginPath();c.arc(x,y,34*size,0,TAU);c.stroke();
     c.fillStyle='#ffdf85';c.beginPath();
     for(const [a,b] of [[-8,-40],[-11,-49],[-4,-46],[0,-52],[4,-46],[11,-49],[8,-40]])c.lineTo(x+a*size,y+b*size);
     c.closePath();c.fill();
   }
   r.sprite('queen',x+13*clamp(g.settling*1.6,0,1),y,73*size,q.angle,drift,!gentle,q.inv*.2);
 }
 c.restore();
 const shade=c.createLinearGradient(0,head,0,h-foot*.35);
 shade.addColorStop(0,'#0e221648');shade.addColorStop(.4,'#0a151000');shade.addColorStop(.7,'#0a171400');shade.addColorStop(1,'#10211d5c');
 c.fillStyle=shade;c.fillRect(0,0,w,h);
 if(g.state==='playing')r.damageFeedback(gentle);
}
root.MeadowFlightArt={render};
})(typeof globalThis!=='undefined'?globalThis:this);

/* Moonlight Move | Kyle Fer · Snowman's Apiary
 * A night in the bee yard. Bake the scenery once, then layer it at
 * different depths. The tow bar, wheels, scarf and attackers move independently. */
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
function fade(c,y,Y,stops){
 const g=c.createLinearGradient(0,y,0,Y);
 for(const [t,color] of stops)g.addColorStop(t,color);
 return g;
}
function box(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
function poly(c,fill,...xy){
 c.fillStyle=fill;c.beginPath();c.moveTo(xy[0],xy[1]);
 for(let n=2;n<xy.length;n+=2)c.lineTo(xy[n],xy[n+1]);
 c.closePath();c.fill();
}
function glow(c,x,y,r,colors){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));disc(c,x,y,r,r,g);
}
function planet(c){
 const rnd=seeded(78);
 glow(c,180,180,179,['#ffebbfbd','#9ab8eb50','#85aae100']);
 c.save();c.beginPath();c.arc(180,180,66,0,TAU);c.clip();
 box(c,112,112,136,136,fade(c,115,249,[[0,'#fffde4'],[1,'#fedbad']]));
 for(let i=0;i<77;i++){
   const x=rnd()*128+116,y=rnd()*128+116,r=1+9*rnd();
   disc(c,x,y,r*.86,r*.7,i%2?'#b7978425':'#fffce136');
 }
 c.restore();
}
function farTrees(c,w,h){
 const rnd=seeded(138);
 for(let i=0;i<3;i++){
   const color=['#545177','#293d62','#142d4d'][i];
   c.beginPath();c.moveTo(0,h);
   for(let x=0;x<=w;x+=4){
     const line=h-144+i*44+Math.sin(x*TAU/w*2+i*2)*19+Math.sin(x*TAU/w*4-i)*11;
     c.lineTo(x,line-rnd()*10);
   }
   c.lineTo(w,h);c.closePath();c.fillStyle=color;c.fill();
   for(let x=0;x<w;x+=6){
     const top=h-144+i*44+Math.sin(x*TAU/w*2+i*2)*19+Math.sin(x*TAU/w*4-i)*11;
     const r=3+rnd()*18;
     disc(c,x,top-4,r*.85,r*1.23,color);
   }
 }
}
function orchard(c,flowering){
 const rnd=seeded(flowering?631:549);
 c.lineCap='round';
 const tips=[];
 function limb(x,y,angle,length,r,depth){
   const a=angle+(rnd()-.5)*.28,dx=Math.sin(a)*length,dy=-Math.cos(a)*length;
   const X=x+dx,Y=y+dy;
   stroke(c,x,y,X,Y,'#141628',r);
   stroke(c,x-r*.23,y,X-r*.23,Y,'#774351',r*.21);
   stroke(c,x-r*.34,y,X-r*.34,Y,'#ea9a716b',r*.06);
   if(depth===3)tips.push([x,y,22]);
   if(depth>0){
     limb(X,Y,Math.max(-1.44,a-.27-rnd()*.62),length*(.68+.14*rnd()),r*.62,depth-1);
     limb(X,Y,Math.min(1.44,a+.22+rnd()*.58),length*(.63+.17*rnd()),r*.7,depth-1);
     if(depth>3)limb(X,Y,a+.14,length*.72,r*.57,depth-1);
   }else tips.push([X,Y,19+rnd()*26]);
 }
 limb(200,384,.036,84,25,5);
 limb(200,354,.69,71,16,4);limb(192,341,-.64,78,13,4);
 for(let j=0;j<6;j++)poly(c,'#211d2d',196,356,182+5*j,382,164+j*13,382);
 disc(c,198,380,48,6,'#0814278f');
 tips.sort((a,b)=>a[1]-b[1]);
 const shades=flowering?['#4f304d','#8e4a6b','#bc607f','#e694a1','#ffd5c6']:['#0b2434','#143141','#184450','#255668','#4c7880'];
 for(const [x,y,r] of tips){
   disc(c,x,y,r,r*.72,shades[0]);
   for(let i=0;i<50;i++){
     const t=rnd()*TAU,a=Math.sqrt(rnd()),u=x+Math.cos(t)*r*a,v=y+Math.sin(t)*r*a*.74;
     const tone=clamp(Math.floor((y-v)/r*2.1+rnd()*2+1),0,4);
     disc(c,u,v,3+rnd()*7,2+rnd()*6,shades[tone],t);
     if(flowering&&i%3===0){
       for(let j=0;j<5;j++)disc(c,u+Math.sin(j*TAU/5)*2,v+Math.cos(j*TAU/5)*2,2,2,j%2?'#f8acce':'#ffddcf');
       disc(c,u,v,1.25,1.25,'#ffbf6d');
     }
   }
 }
}
function grass(c,w,h){
 const rnd=seeded(3298);
 for(let j=0;j<3;j++){
   const color=['#0c2633','#0b1e2d','#060e1e'][j];
   for(let i=0;i<650;i++){
     const x=rnd()*w,y=74+j*24,tip=y-16-rnd()*54,lean=rnd()*19-11;
     poly(c,color,x-3,y,x+lean,tip,x+4,y);
     if(i%49===0){
       stroke(c,x,y,x+lean,tip-8,color,1.9);
       for(let n=0;n<7;n++)disc(c,x+lean+Math.sin(n)*3,tip-n*2,3.1,1.4,j===0?'#8b7896':'#544e72',n);
     }
   }
   box(c,0,73+j*24,w,h,color);
 }
}
function barn(c){
 poly(c,'#341f37',19,182,19,70,73,70,98,42,189,41,233,90,233,182);
 box(c,90,86,143,96,'#50273c');
 for(let i=0;i<23;i++)box(c,90+6*i,86,1,94,'#211e34');
 poly(c,'#131b32',6,81,17,31,51,8,175,8,210,28,246,90,89,90,76,43,52,22,31,40,18,81);
 poly(c,'#2b3655',51,9,174,9,210,28,78,33);
 stroke(c,48,8,177,8,'#9f96ad',3);
 box(c,28,115,42,67,'#101426');
 for(let x=103;x<232;x+=36){
   glow(c,x+6,125,53,['#ff9f4e76','#ff6c3000']);
   box(c,x,111,14,24,'#ffd58a');box(c,x+6,111,2,24,'#803b2a');box(c,x,121,14,2,'#803b2a');
 }
 box(c,40,59,17,20,'#ffd08f');glow(c,48,69,49,['#ffca6477','#f89b1800']);
}
function windmill(c,x,y,s,t){
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';
 for(const side of [-1,1]){
   stroke(c,side*28,0,0,-181,'#0c192e',6);
   for(let i=0;i<6;i++)stroke(c,(28-i*4)*side,-i*28,(24-i*4)*-side,-28-i*28,'#172038',2);
 }
 c.translate(0,-174);c.rotate(t*.43);
 for(let i=0;i<12;i++){c.rotate(TAU/12);stroke(c,0,0,0,-60,'#12203a',2.5);
   poly(c,'#15253c',-4,-29,-10,-62,10,-62,4,-30);stroke(c,-10,-62,10,-62,'#8494ad',1.7);}
 disc(c,0,0,8,8,'#211f34');c.restore();
}
function fence(c,w,h){
 for(let i=0;i<3;i++){
   const x=i*158+12;
   for(const y of [28,51]){
     box(c,x,y,159,9,'#101b2c');box(c,x,y,159,1,'#5f6581');
   }
   box(c,x-5,13,12,73,'#151a2d');box(c,x-5,13,2,73,'#5d5263');box(c,x-5,12,12,2,'#8b899e');
   disc(c,x+1,32,1.35,1.35,'#887574');
 }
}
function prepare(){
 const rnd=seeded(458);
 return {
  moon:tile(360,360,planet),hills:tile(920,246,farTrees),
  green:tile(410,400,c=>orchard(c,false)),pink:tile(410,400,c=>orchard(c,true)),
  barn:tile(252,192,barn),fence:tile(474,90,fence),grass:tile(728,146,grass),
  mothLight:tile(94,94,c=>glow(c,47,47,47,['#fff98ee6','#d7f15f51','#c9ff4400'])),
  stars:Array.from({length:164},()=>[rnd(),rnd(),.45+rnd()*1.12,rnd()*TAU]),
  road:tile(640,310,(c,w,h)=>{
   for(let i=0;i<1700;i++){
     const x=rnd()*w,y=rnd()*h;
     disc(c,x,y,rnd()*5+.2,.46+rnd()*1.13,i%3?'#040e1b22':'#e7bf9125');
   }
  })
 };
}

function backdrop(c,a,x,w,h,horizon,z,t,g){
 const sky=fade(c,0,horizon,[[0,'#070e20'],[.36,'#142247'],[.77,'#465280'],[1,'#c78081']]);
 box(c,0,0,w,h,sky);
 for(const [u,v,r,phase] of a.stars){
   const X=((u*w-x*.002)%w+w)%w,Y=v*horizon*.91;
   c.globalAlpha=.62+.29*Math.sin(phase+t*1.1);
   disc(c,X,Y,r,r,'#d9edff');
   if(r>1.51){stroke(c,X-4,Y,X+4,Y,'#ffffea8a',.9);stroke(c,X,Y-4,X,Y+4,'#ffffea8a',.9);}
 }
 c.globalAlpha=1;
 const size=Math.max(74,Math.min(270,w*.41,horizon*.88));
 const moonY=horizon*.665;
 c.drawImage(a.moon,w*(.75-.21*g.progress)-size*.5,moonY-size*.5,size,size);
 const land=Math.max(.38,Math.min(1.47,h/620));
 // Set the crest below the moon even on a short landscape phone.
 const crest=Math.min(horizon*.273,106*land);
 for(let i=-(x*.06*land)%(920*land);i<w;i+=920*land)c.drawImage(a.hills,i,horizon-crest,920*land+.5,crest+5*land);
 box(c,0,horizon-5*land,w,h,fade(c,horizon,h,[[0,'#293d4c'],[.56,'#0f3540'],[1,'#071626']]));
 if(g.progress>.42&&g.progress<.83){
   const value=Math.min(1,(g.progress-.42)*18,(.83-g.progress)*18);
   c.globalAlpha=value;
   box(c,0,horizon-6*land,w,42*land,fade(c,horizon-6*land,horizon+36*land,[[0,'#496682'],[1,'#203b5c']]));
   for(let i=0;i<40;i++){
     const X=w*(.75-.21*g.progress)+Math.cos(i*34)*(.05*w+26)+Math.sin(i+t*2)*11,Y=horizon+land*(10+Math.cos(5*i)*16);
     stroke(c,X,Y,X+6+i%16,Y,i%2?'#d6bfc7a5':'#e3edff82',1);
   }
   c.globalAlpha=1;
 }
 function distant(at,rate){return w*.56+(at-x)*rate*land;}
 const b=distant(215,.3),mill=distant(4200,.28);
 if(b>-240*land&&b<w+170*land)c.drawImage(a.barn,b-118*land,horizon-158*land,241*land,184*land);
 if(mill>-90*land&&mill<w+90*land)windmill(c,mill,horizon+21*land,.94*land,t);
 const gap=368;
 for(let i=Math.floor(x/gap-w/(.76*land*gap))-1;i<=(x+w/(.73*land))/gap+1;i++){
   const X=distant(i*gap,.49),s=(.45+.17*Math.sin(i*128))*land;
   if(X<-205||X>w+205||i%3===0||i>17&&i<28||Math.abs(i*gap-4200)<340||i<3)continue;
   c.drawImage(i>=30?a.pink:a.green,X-197*s,horizon-337*s,410*s,400*s);
 }
 for(let i=-(x*.75*z)%(474*land);i<w;i+=474*land)c.drawImage(a.fence,i,horizon+10*land,474*land+.4,88*land);
 for(let i=0;i<26;i++){
   const X=(((.5+.5*Math.sin(i*425))*w-x*.28*z)%w+w)%w;
   const Y=horizon+Math.sin(i+1.25*t)*16+Math.sin(14*i)*59*land;
   c.globalAlpha=.53+.32*Math.sin(i*2+t*2);c.drawImage(a.mothLight,X-7,Y-7,14,14);
 }
 c.globalAlpha=1;
}
function track(c,a,x,L,R,g,t,z){
 // Player coordinates mark the heart of the snowman, with wheels below.
 const finish=g.routeLength;
 for(let i=0;i<2;i++){
   const X=finish+(i?116:-202);
   if(X<L-208||X>R+208)continue;
   const k=(i?1.13:.99)*clamp(160/z/162,.48,.94);
   c.drawImage(a.pink,X-205*k,-78-382*k,410*k,400*k);
   for(let j=0;j<26;j++){
     const y=(t*25+j*59)%368-336;
     disc(c,X+Math.sin(34*j)*170+Math.sin(.75*t+j)*24,y,3.7,1.7,j%2?'#ffc0d5':'#ffdfcb',2*j+t);
   }
 }
 const road=fade(c,-91,173,[[0,'#46505c'],[.24,'#504454'],[.7,'#342f42'],[1,'#182437']]);
 box(c,L,-91,R-L,266,road);
 box(c,L,164,R-L,26,fade(c,164,190,[[0,'#18243700'],[.48,'#122836'],[1,'#0e283400']]));
 for(let i=Math.floor(L/640);i*640<R;i++)c.drawImage(a.road,i*640,-91,640,269);
 for(let i=Math.floor(L/27);i*27<R+27;i++){
   const X=27*i;
   for(let j=0;j<6;j++){
     const y=-91+Math.sin(i*19)*5;
     stroke(c,X+j*5,y+3,X+5*j+5*Math.sin(i+j),y-6-9*Math.cos(i*j),j%2?'#29424a':'#112c39',2.2);
   }
   if(i%3===2)for(let j=0;j<4;j++){
     const Y=166+Math.sin(i+j)*6;
     stroke(c,X+j*6,Y+13,X+6*j,Y,'#223443',1.4);
     disc(c,X+6*j,Y,2.9,2,g.leg===3?'#ffbdd1':'#8497b0',j);
   }
 }
 if(g.leg===3){
   for(let i=0;i<22;i++){
     const y=(t*27+73*i)%444-297;
     disc(c,Math.floor(x/1040)*1040+((i*237+300)%1040)+Math.sin(t+i)*16,y,3,1.3,'#ffd1dbac',t+2*i);
   }
 }
}
function wheel(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);
 disc(c,0,0,10.5,10.5,'#0a101d');disc(c,0,0,8.3,8.3,'#d0ae87');disc(c,0,0,7,7,'#331f2d');
 for(let i=0;i<4;i++){c.rotate(TAU/8);stroke(c,0,-7,0,7,'#b38979',1.7);}
 disc(c,0,0,3.2,3.2,'#efb048');disc(c,-.6,-.7,1.3,1.3,'#fff5cf');c.restore();
}
function hive(c,x,y,angle,shield,hurt,t){
 c.save();c.translate(x,y);
 disc(c,0,37,49,6,'#08112088');
 if(shield>0){
   glow(c,0,0,63,['#ffe6840a','#eaf68235','#ffff9913']);
   c.lineWidth=2.4;c.strokeStyle='#fff495c9';c.beginPath();c.arc(0,0,55+1.7*Math.sin(t*5),0,TAU);c.stroke();
   for(let j=0;j<9;j++)disc(c,56*Math.cos(t+j*TAU/9),56*Math.sin(t+j*TAU/9),2,2,'#fffeba');
 }
 c.save();c.rotate(.009*Math.sin(2.4*angle));
 // A strapped hive, tongue and red flat wagon.
 box(c,-25,-21,50,36,'#24192b');
 for(let i=0;i<3;i++){
   const Y=-20+i*11;
   box(c,-24,Y,48,10.5,fade(c,Y,Y+11,[[0,'#fff4cd'],[.25,'#ffce78'],[1,'#b46435']]));
   box(c,-24,Y,6,10.5,'#b5673d');box(c,-24,Y,6,1.8,'#e2964f');
   box(c,-7,Y+3,15,2.5,'#754326');box(c,-7,Y+6,15,1,'#f8bc74');
 }
 box(c,-27,-26,55,6,'#26334b');box(c,-26,-27,54,3,'#d4e8f1');box(c,-26,13,52,3,'#4d2f29');
 for(const X of [-15,11]){box(c,X,-27,4,43,'#401f2a');box(c,X,0,4,5,'#ffe894');}
 box(c,-35,14,70,12,'#712437');box(c,-34,14,68,7,hurt?'#ffc899':'#dd4035');box(c,-35,13,70,2,'#ffa675');box(c,-29,25,58,4,'#151a27');
 for(const X of [-28,-4,26])disc(c,X,18,1.6,1.6,'#facaa1');
 // Warm marker lamp.
 box(c,-35,-4,7,16,'#5b312b');box(c,-34,-2,5,11,'#fff3aa');
 glow(c,-32,3,26,['#ffdb5bd0','#ff912300']);
 c.restore();
 for(const X of [-21,21])wheel(c,X,29,angle);
 c.restore();
}
function snow(c,x,y,rx,ry){
 const fill=c.createRadialGradient(x-rx*.37,y-ry*.55,1,x,y,Math.max(rx,ry));
 fill.addColorStop(0,'#fffef1');fill.addColorStop(.45,'#e1f4fd');fill.addColorStop(1,'#7698c5');
 disc(c,x,y,rx,ry,fill);
}
function snowman(c,x,y,t,distance,throwing,angle,still){
 c.save();c.translate(x,y);
 disc(c,0,37,31,6,'#08132188');
 const sway=still?0:Math.sin(distance*.106);
 c.translate(0,sway*1.3);c.rotate(.055+.036*sway);
 c.lineCap='round';
 const arm=ease(throwing/.36),handX=18+arm*(6+3*Math.cos(angle)),handY=-6+arm*(-9+Math.sin(angle)*9);
 stroke(c,9,1,handX,handY,'#653d31',4);
 disc(c,handX,handY,5,4.7,'#db4334');
 snow(c,-1,19,22,19);snow(c,1,0,17,16);
 for(const Y of [-5,5,15,25])disc(c,Y>11?12:10,Y,2.45,2.6,'#233147');
 for(let j=0;j<2;j++){
   c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(-17,-24,-31,-8+j*10,-48+j*9,-17+Math.sin(6*t+j)*5+7*j);
   c.strokeStyle=j?'#a32631':'#eb4d39';c.lineWidth=7-j;c.stroke();
 }
 snow(c,3,-24,15.8,15.6);
 stroke(c,-11,-13,14,-12,'#a53133',8);stroke(c,-11,-15,13,-14,'#ff6542',4);
 for(const X of [3,14]){disc(c,X,-26,1.85,2.25,'#1b2539');disc(c,X+.5,-27,.73,.84,'#fffbf6');}
 for(let j=0;j<4;j++)disc(c,4+j*2.7,-18+Math.sin(j)*1.27,1.1,1.1,'#1b2838');
 poly(c,'#f7842a',10,-24,31,-20,10,-20);stroke(c,11,-24,23,-22,'#ffbb4d',1.6);
 c.save();c.translate(2,-36);c.rotate(-.12);
 box(c,-13,-22,25,22,fade(c,-22,0,[[0,'#374960'],[1,'#0d1425']]));
 box(c,-12,-7,25,5,'#b03535');box(c,-19,-3,39,5,'#091123');box(c,-18,-3,38,1.5,'#96adc7');
 stroke(c,-12,-21,10,-21,'#a2b3c8',1.6);c.restore();
 stroke(c,-8,0,-25,7,'#633e34',4);disc(c,-25,7,5.5,4.6,'#d54435');stroke(c,-21,3,-19,8,'#ffb353',2);
 c.restore();
}
// The paired, grey forewings fold over paler fan-shaped hindwings.
// Paint each wing once at 4x, then articulate the two pairs independently.
function waxWing(heavy,hind){
 return tile(128,112,(c)=>{
   c.scale(4,4);c.translate(22,25);
   const rim=heavy?'#ffe5ac':'#fff0d9';
   c.beginPath();c.moveTo(1,1);
   if(hind){
     c.bezierCurveTo(-1,-6,-5,-12,-12,-15);
     c.bezierCurveTo(-19,-15,-21,-6,-15,-3);
     c.quadraticCurveTo(-10,0,1,1);
   }else{
     c.bezierCurveTo(3,-3,7,-18,5,-22);
     c.quadraticCurveTo(2,-20,-3,-21);
     c.quadraticCurveTo(-7,-21,-9,-17);
     c.bezierCurveTo(-10,-12,-2,-1,1,1);
   }
   c.closePath();
   c.fillStyle=hind?fade(c,-14,0,[[0,'#fff2d8'],[.42,'#c5b8ad'],[1,'#584339']]):
     fade(c,-22,0,[[0,rim],[.14,heavy?'#c57b48':'#a29089'],[.58,heavy?'#ebaa69':'#d6ccc4'],[1,'#55403c']]);
   c.fill();c.lineWidth=.8;c.strokeStyle=rim;c.stroke();
   c.save();c.clip();
   if(hind){
     for(let j=0;j<7;j++)stroke(c,0,0,-9-j*2,-17+j*2.3,'#68585594',.42);
   }else{
     poly(c,heavy?'#8c4023':'#7b5142',0,1,-12,-14,-8,-24,-6,-17,-3,-15,-4,-13,-1,-10,-2,-8);
     for(let j=0;j<5;j++)stroke(c,0,0,-9+j*3.2,-21,'#352a293d',.36);
     const flecks=seeded(heavy?431:807);
     for(let j=0;j<97;j++){
       const a=flecks();
       disc(c,15*flecks()-9,-21*flecks(),.13+a*.24,.25+a*.55,j%2?'#fff6e98c':'#422f295c',-.22);
     }
     for(const [x,y,h] of [[2.4,-15,1.2],[.6,-10,.88],[-4,-17,1.5],[-1,-18.8,.7],[-4.5,-12,.9]]){
       disc(c,x,y,.53,h,'#382623',-.33);
     }
     stroke(c,3,-3,5,-22,'#ffffffb8',1);
   }
   c.restore();
 });
}
function waxMoth(c,a,e,x,y,t,scale){
 const wings=a.waxWings??=[waxWing(false,true),waxWing(false,false),waxWing(true,false)];
 const fold=.5+.5*Math.sin(t*(e.swoop?37:27)+e.phase),left=Math.cos(e.angle)<0;
 c.save();c.translate(x,y);c.scale((left?-1:1)*scale,scale);
 c.rotate(Math.atan2(Math.sin(e.angle),Math.abs(Math.cos(e.angle)))*.84);
 disc(c,-6,1.5,13,5,'#211b25b5');disc(c,-6,0,12,4.2,'#725042');
 for(let i=0;i<5;i++)disc(c,-14+i*2.6,0,1.92,2.5+i*.37,i%2?'#ad8c6a':'#c1a386');
 for(const sign of [-1,1]){
   c.save();c.scale(1,sign);
   stroke(c,7,-1,16,-8,'#f2cb99',.82);stroke(c,16,-8,20,-8,'#ffedbf',.65);
   c.translate(2,0);c.scale(1,.38+.63*fold);
   c.rotate(-.12-.4*(1-fold));
   c.drawImage(wings[0],-22,-25,32,28);
   c.rotate(.11+.18*fold);
   c.drawImage(wings[e.heavy?2:1],-22,-25,32,28);
   c.restore();
 }
 disc(c,2,0,7.7,4.8,e.hit?'#fff':e.heavy?'#ae4f25':'#6c5148');
 disc(c,3,-.6,5,3.4,e.heavy?'#ffb158':'#ceb397');
 disc(c,9,0,4.1,3.9,'#ae8869');
 poly(c,'#ebd5b3',10,-2,16,0,10,2);
 for(const d of [-1,1]){
   disc(c,10,2.4*d,2,1.7,'#281a23');
   disc(c,10.65,2.5*d,e.windup?1.65:.75,e.windup?1.25:.65,e.windup?'#ff673f':'#fff9dc');
 }
 c.restore();
}
function mosquito(c,e,x,y,t,scale){
 c.save();c.translate(x,y);
 const left=Math.cos(e.angle)<0,osc=Math.sin(e.phase+t*44);
 c.scale((left?-1:1)*scale,scale);
 c.rotate(Math.atan2(Math.sin(e.angle),Math.abs(Math.cos(e.angle)))*.68);
 const wing=e.windup?'#ffba8fd9':'#c8e5fdaa';
 for(let j=0;j<2;j++){
   const a=.72+osc*(j?-.37:.37)+j*.17;
   disc(c,-9,-6-j*2,12,3.5,wing,a);stroke(c,-15,-12,0,-1,'#efffffaa',.65);
 }
 for(let j=0;j<3;j++){
   const X=9*j-12;
   stroke(c,1,1,X,6,'#1c1424',1.8);stroke(c,X,6,X-2+j,12,'#f1c4b5',1);
 }
 disc(c,-9,2,9,3.3,e.heavy?'#fd7057':'#ce8297',-.24);
 for(let j=0;j<3;j++)stroke(c,-6-3*j,0+j*.7,-5-3*j,4+j*.7,'#30192d',1.6);
 disc(c,0,0,6,6,e.hit?'white':'#2b1b2b');
 disc(c,5,-1,4.8,4.5,'#151421');
 disc(c,6,-2,2.7,2.7,e.windup?'#fffbb5':'#ff5c42');
 stroke(c,7,0,20,4,'#ffd0a7',1.25);
 c.restore();
}

function render(r,g,alpha,dt,gentle){
 const c=r.ctx,a=r.wagonArt??=prepare(),q=g.queen,cart=g.cart;
 const w=r.w,h=r.h,side=h<540&&w>h;
 const top=side?Math.min(103,h*.28):Math.min(146,h*.23);
 const bottom=side?Math.min(92,h*.245):w<620?Math.min(205,h*.27):134;
 const room=Math.max(132,h-top-bottom);
 // Keep the cart visible at the tightest zoom and follow the steering on
 // short screens. Zoom changes the distances shown, never the simulation.
 const z=Math.max(.32,Math.min(1.56,w/470,room/342)*r.zoom);
 const x=mix(q.px,q.x,alpha),y=mix(q.py,q.y,alpha);
 const X=mix(cart.px,cart.x,alpha),Y=mix(cart.py,cart.y,alpha);
 const px=w*mix(.392,.582,ease(1-(g.routeLength-x)/345));
 const follow=clamp(1-(room/2-59*z)/(116*z),0,1);
 const cy=top+room*.58-y*z*follow;
 const t=gentle?0:g.time;
 const left=x-px/z,right=left+w/z;
 const horizon=cy-94*z-Math.min(58,h*.072);
 r.playerScreenX=px;r.playerScreenY=cy+y*z;
 r.cameraX=x+(w/2-px)/z;r.cameraY=(h/2-cy)/z;
 c.save();
 backdrop(c,a,x,w,h,horizon,z,t,g);
 c.save();c.translate(px-x*z,cy);c.scale(z,z);
 track(c,a,x,left,right,g,t,z);
 const pop=Math.max(1,.74/z);
 for(const m of g.marks){
   if(m.picked||m.x<left-50||m.x>right+50)continue;
   const s=pop*(1+.095*Math.sin(t*3+m.id));
   const yy=m.y+Math.sin(t*2.4+m.id)*3;
   if(m.id%10===9){
     c.strokeStyle='#f9f096a1';c.lineWidth=1.6*pop;
     c.beginPath();c.arc(m.x,yy,18*s,0,TAU);c.stroke();
   }
   c.drawImage(a.mothLight,m.x-32*s,yy-32*s,64*s,64*s);
   for(const d of [-1,1])disc(c,m.x+4*s*d,yy-4*s,5.5*s,2.3*s,'#c9efdda0',d*-.79);
   disc(c,m.x,yy,4.3*s,5.8*s,'#ffe551');disc(c,m.x,yy-1,2.7*s,3.7*s,'#fffcd6');
 }
 const unhook=ease((g.settling-.28)/1.22);
 const manX=x+unhook*29,drawY=Y+unhook*24;
 stroke(c,X+27,Y+23,x-25,mix(y+7,drawY,unhook),'#151425',5);
 stroke(c,X+27,Y+21,x-25,mix(y+5,drawY,unhook),'#b59483',1.9);
 hive(c,X,Y,x/10,g.shield,q.inv>.34,t);
 snowman(c,manX,y,t,x,q.throwTime,q.angle,gentle||!!g.settling);
 for(const e of g.enemies)if(e.windup>0){
   c.save();stroke(c,e.x,e.y,X,Y,'#39112599',3*pop);c.setLineDash([5*pop,5*pop]);
   stroke(c,e.x,e.y,X,Y,'#ff8a63',2.25*pop);c.restore();
   c.strokeStyle='#ff9c72';c.lineWidth=1.7*pop;
   c.beginPath();c.arc(e.x,e.y,(Math.max(21,e.size*20)+e.windup*17)*pop,0,TAU);c.stroke();
 }
 for(const e of g.enemies){
   const mx=mix(e.px,e.x,alpha),my=mix(e.py,e.y,alpha),ms=e.size*Math.max(1,.76/z);
   if(e.type==='waxMoth')waxMoth(c,a,e,mx,my,t,ms);
   else mosquito(c,e,mx,my,t,ms);
 }
 for(const b of g.shots){
   const bx=mix(b.px,b.x,alpha),by=mix(b.py,b.y,alpha);
   stroke(c,bx,by,bx+(b.px-b.x)*1.7,by+(b.py-b.y)*1.7,'#b8edff7d',7);
   snow(c,bx,by,6*pop,6*pop);
 }
 for(const r of g.rings){
   c.globalAlpha=r.life/.29;c.beginPath();c.arc(r.x,r.y,r.size*(1.2-.99*c.globalAlpha),0,TAU);
   c.strokeStyle='#c1edff';c.lineWidth=2.4;c.stroke();
 }
 for(const m of g.motes){
   c.globalAlpha=Math.max(0,m.life/.45);disc(c,m.x,m.y,2.8*pop,1.4*pop,m.color,t*4+m.vx);
 }
 c.globalAlpha=1;
 c.restore();
 const fg=Math.min(1.4,Math.max(.45,h/680));
 for(let i=-(x*1.18*z)%(728*fg);i<w;i+=728*fg)c.drawImage(a.grass,i,h-146*fg,728*fg+.7,146*fg);
 c.restore();
 if(g.state==='playing'){
   // Damage is taken by the towed hive. Aim and movement stay on the snowman.
   const px=r.playerScreenX,py=r.playerScreenY;
   r.playerScreenX=px+(X-x)*z;r.playerScreenY=cy+Y*z;
   r.damageFeedback(gentle);
   r.playerScreenX=px;r.playerScreenY=py;
 }
}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t);}
root.MeadowWagonArt={render};
})(typeof globalThis!=='undefined'?globalThis:this);

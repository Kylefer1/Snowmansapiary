// Original layered landscape. Small workers share baked sprites. The
// moving scout layer reuses a bounded number of paths at any colony size.
import {noise,clamp} from './core.js?v=1-24-0';
import {band} from './scouts.js?v=1-24-0';
import {scoutData} from './swarm-ui.js?v=1-24-0';
const W=840,H=520,tau=2*Math.PI;
const ends=[[615,98],[718,252],[604,400]];
const rand=(i,j)=>noise(7121,i,j);
function layer(w=W,h=H){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;
}
function shape(c,d,color,line,width=1){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
}
function oval(c,x,y,a,b,color,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fillStyle=color;c.fill();
}
function stroke(c,x,y,ex,ey,color,width=1.5){
  c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function blend(c,y,ey,colors){
  const grad=c.createLinearGradient(0,y,0,ey);
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad;
}
function leaf(c,x,y,angle,r,tint){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  const d='M0 0Q8 -17 23 -14Q39 -15 51 -2Q34 -4 25 5Q12 13 0 0Z';
  shape(c,d,tint);
  shape(c,'M0 0Q8 -17 23 -14Q39 -15 51 -2Q39 -8 15 -3L0 0','#fff9a32b');
  shape(c,'M0 0 Q22 -8 47 -3 M11 -3 L16 -10 M21 -4 L29 -10 M20 -4 L29 1 M9 -2 L15 4',null,'#f1f9bd62',.9);
  c.restore();
}
function distantTree(c,x,y,z,willow=false){
  c.save();c.translate(x,y);c.scale(z,z);
  oval(c,6,0,62,10,'#24382840');
  shape(c,'M-15 0Q-7 -28 -9 -68L-43 -111 -10 -86 -19 -131 1 -105 29 -144 10 -78 42 -100 8 -59Q8 -24 17 0Z','#665236');
  for(let i=0;i<78;i++){
    const t=rand(i,3)*tau,r=Math.sqrt(rand(i,2)),u=Math.cos(t)*83*r,v=-143+Math.sin(t)*53*r;
    const hue=(willow?['#406843','#537547','#759044','#92a84f']:['#4b714a','#739647','#93af58','#b6be5c'])[Math.floor(clamp((-v-u*.37-61)/145+rand(i,14)*.22)*3)];
    oval(c,u,v,12+rand(i,5)*21,17+rand(i,42)*19,hue);
    if(willow){
      for(let n=0;n<3;n++){
        const len=45+rand(i,n+84)*92;
        c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+u*.29,v+16,u+n*6+u*.12,v+len);
        c.lineWidth=3+rand(n,4)*4;c.strokeStyle=hue;c.stroke();
      }
    }
  }
  if(willow)shape(c,'M-8 0Q-4 -23 -8 -71L-20 -97 -1 -83 32 -120 7 -63Q4 -20 16 0Z','#5e5133');
  oval(c,-1,-64,9,16,'#352b1e');oval(c,-1,-58,6,10,'#47331a');
  c.restore();
}
function bough(c,perch){
  if(perch===1){
    shape(c,'M0 61L411 58 404 113 0 145Z','#4f3521');
    shape(c,'M0 56L411 53 404 94 0 118Z',blend(c,55,132,['#deb374','#ad7244','#704c2a']));
    shape(c,'M36 100L70 91 101 520H39Z','#86552e');
    shape(c,'M38 103L51 98 68 520H39Z','#583c27');
    shape(c,'M39 278L42 237 199 108 247 103 60 281Z','#82552e');
    for(let i=0;i<37;i++){
      const x=rand(i,176)*352,y=65+rand(i,177)*(49-x*.06);
      stroke(c,x,y,x+14+rand(i,178)*73,y-x*.006,'#63472875',1+rand(i,92)*2);
    }
    for(const x of [48,64,378]){oval(c,x,90,5,5,'#54412b');oval(c,x,89,3.3,3,'#998262')}
    shape(c,'M82 344C-67 92 232 248 210 16M194 133Q246 27 362 87T468 23',null,'#324c27',7);
  }else{
    const wood='M-32 338Q45 296 84 207C146 94 253 179 407 66L514 9 376 39 265 79Q190 62 132 66L96 -45 -15 -39Z';
    shape(c,wood,blend(c,71,280,['#775532','#412b21','#332620']),'#493422',3);
    shape(c,'M414 32Q304 125 182 96Q84 72 44 174L117 80 195 59 261 72Z','#9a7340');
    shape(c,'M283 107Q435 92 460 174L447 116 401 90 486 86 409 74 505 7 313 80Z','#5b4026');
    c.save();c.clip(new Path2D(wood));
    for(let i=0;i<190;i++){
      const x=rand(i,171)*490,y=61+rand(i,172)*142-x*.19;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+18,y-24+rand(i,102)*33,x+72,y-14+rand(i,101)*22);
      c.strokeStyle=['#dfb8673d','#38211ab3','#1d1e1533','#ce985e55'][i%4];
      c.lineWidth=1+rand(i,142)*4;c.stroke();
    }
    c.restore();
    for(let i=0;i<4;i++)oval(c,103,119,25-i*5,14-i*3,i%2?'#735333':'#482c20',-.54);
  }
  for(let i=0;i<110;i++){
    const x=rand(i,90)*522,y=rand(i,91)*73-24;
    leaf(c,x,y,rand(i,92)*tau,.54+rand(i,93)*1.08,['#355937','#536d2a','#727f2e','#829245','#315d39'][i%5]);
  }
  for(let i=0;i<20;i++)leaf(c,404+Math.sin(i)*32,70+Math.cos(i)*23,rand(i,176)*tau,.56+rand(i,177)*.77,i%3?'#4e732a':'#89a34b');
  for(let i=0;i<10;i++)leaf(c,70+Math.sin(i)*27,211+Math.cos(i)*11,rand(i,278)*tau,.45+rand(i,279)*.87,i%3?'#536831':'#7b9340');
}
function paintBackdrop(data,dark){
  const c=layer().getContext('2d'),wet=data.w.wet&&data.s,fall=data.w.j>=240;
  c.fillStyle=blend(c,0,330,wet?['#79959e','#b5cdca','#dedac0']:['#78baba','#a1d4d2','#ffecb6']);c.fillRect(0,0,W,H);
  c.lineCap='round';
  const glow=c.createRadialGradient(497,131,10,497,131,255);
  glow.addColorStop(0,'#fff8b534');glow.addColorStop(1,'#fff1a100');c.fillStyle=glow;c.fillRect(0,0,W,H);
  for(let i=0;i<7;i++){
    const x=rand(i,129)*W,y=55+rand(i,130)*112;
    for(let a=0;a<6;a++)oval(c,x+Math.sin(a*37)*58,y+9*Math.cos(a*15),53,8+rand(a,i)*12,'#fffde632');
  }
  shape(c,'M0 168Q225 184 353 145T840 171V360H0Z','#8ea788');
  for(let i=0;i<65;i++)oval(c,i*14,196+Math.sin(i*.15)*18,14+rand(i,6)*22,12+rand(i,8)*19,i%2?'#769666':'#73925e');
  shape(c,'M0 220Q234 179 391 202T840 196V398H0Z',fall?'#bea956':'#abbd63');
  for(let i=0;i<18;i++)stroke(c,214+i*40,322,440+i*24,196+15*Math.sin(i*.19),'#5d874d59',8);
  shape(c,'M0 211Q268 190 410 269T840 215V520H0Z',blend(c,198,520,fall?['#d1c376','#b59744','#677643']:['#ced282','#91b063','#587c46']));
  distantTree(c,620,166,1.01);
  for(let i=0;i<14;i++)oval(c,650+i*17,235+Math.cos(i)*7,14+rand(i,71)*12,15,i%2?'#526d34':'#789046');
  shape(c,'M490 520Q541 380 706 292L740 290Q617 392 610 520Z','#d6be80');
  shape(c,'M633 284L697 246 837 253 839 303 713 304Z','#414b283b');
  shape(c,'M667 288V242L715 204 761 242V290Z','#be6238');
  shape(c,'M761 242L819 230V275L761 290Z','#853c26');
  for(let n=0;n<12;n++)stroke(c,669+n*8,243,669+n*8,287,'#83372283',2);
  shape(c,'M705 209L770 198 829 231 757 244Z','#3f5652');
  shape(c,'M660 245L714 202 765 245M691 289V253H739V289M690 254L738 288M738 254L690 288',null,'#fce7bb',5);
  shape(c,'M706 225H724V240H706Z','#382a1e');
  shape(c,'M238 355C564 254 796 357 608 378S661 479 843 436V520H706Q386 389 559 368T238 355Z','#6ea6a2');
  shape(c,'M262 349C523 271 762 343 610 369S625 452 813 453',null,'#daead4',3.5);
  for(let i=0;i<47;i++)oval(c,526+rand(i,88)*296,413+Math.sin(i)*20,10+rand(i,89)*17,12+rand(i,87)*13,i%2?'#739040':'#688842');
  distantTree(c,604,463,.94,true);
  shape(c,'M0 396Q210 339 440 439T842 427V525H0Z','#6b8e43');
  for(let i=0;i<19;i++){
    const x=388+i*24,y=236+i*3.81;
    stroke(c,x,y,x+1,y+22,'#826337',3);
    stroke(c,x,y+2,x+25,y+6,'#bc9c5f',2);
  }
  for(let i=0;i<460;i++){
    const x=rand(i,131)*W,y=403+rand(i,132)*120+Math.sin(x*.006-1)*30;
    stroke(c,x,y,x+rand(i,32)*11,y-7-rand(i,17)*14,i%2?'#577539':'#a7ab4a',1+rand(i,18)*2);
    if(i%3===0)oval(c,x,y-13,1.4+rand(i,144)*3,1.3+rand(i,91)*2.3,['#ffdc68','#f3deb3','#d8b5df','#dda036'][i%4]);
  }
  if(data.phase==='installed'){
    c.save();c.translate(247,451);c.scale(data.q.width===8 ? .86 : 1,1);
    oval(c,15,4,136,13,'#28493977');
    for(const x of [-70,64]){
      c.fillStyle='#603b25';c.fillRect(x,-88,16,92);
      c.fillStyle='#975836';c.fillRect(x,-76,6,77);
      shape(c,'M'+(x+16)+' -75l6 -2v78l-6 3Z','#4e371d');
    }
    c.fillStyle='#65401f';c.fillRect(-103,-88,207,13);
    shape(c,'M-103 -88L-63 -104H152L104 -88Z','#9e7043');
    c.fillStyle='#4d391e';c.fillRect(-88,-99,180,11);
    shape(c,'M-85 -212H85V-99H-85Z',blend(c,-212,-99,['#b27b37','#e7b856','#f3d27c']));
    shape(c,'M85 -212L124 -228V-115L85 -99Z','#a56e2c');
    for(let k=0;k<80;k++){
      const x=-82+rand(k,199)*137,y=-209+rand(k,198)*111;
      stroke(c,x,y,x+rand(k,197)*22,y+.45,k%2?'#9655264a':'#ffffcf73',.8);
    }
    for(let k=0;k<6;k++){
      const y=-208+k*19;
      stroke(c,76,y,85,y,'#8a5928',2.2);stroke(c,-85,y,-75,y,'#8a5928',2.2);
    }
    shape(c,'M-34 -163Q-32 -174 0 -174T34 -163L33 -156H-33Z','#94622a');
    stroke(c,-34,-156,34,-156,'#ffdd7e',3);
    shape(c,'M-78 -88L-92 -77H84L98 -88Z','#d5ac61');
    c.fillStyle='#364334';c.fillRect(-71,-98,142,9);
    c.fillStyle='#476661';c.fillRect(-97,-232,193,20);
    shape(c,'M-97 -232L-60 -248H137L96 -232Z','#e7e3cd');
    shape(c,'M96 -232L137 -248V-229L96 -212Z','#344b45');
    stroke(c,-96,-231,95,-231,'#a7ccaf',3);
    c.restore();
  }
  bough(c,data.q.perch);
  for(let i=0;i<56;i++)leaf(c,rand(i,214)*W,510+rand(i,123)*59,Math.PI*(-.2-rand(i,245)*.7),.77+rand(i,221)*1.46,i%2?'#274d37':'#416b30');
  if(wet||dark){c.fillStyle=dark?'#0c293978':'#2336513a';c.fillRect(0,0,W,H)}
  return c.canvas;
}
function beeSprite(index,flap){
  const c=layer(40,32).getContext('2d');
  c.translate(19,16);
  c.lineCap='round';
  const shell=['#db933e','#af6934','#e6ab44','#b57122'][index%4];
  for(const i of [-1,1]){
    stroke(c,2,0,8,i*8,'#352016',1);
    stroke(c,2,0,-1,i*9,'#3d291e',1.5);
    stroke(c,1,0,-9,i*8,'#402a19',1.5);
    stroke(c,9,0,15,i*5,'#362612',.9);
  }
  oval(c,-6,0,9,5.4,'#31251e');
  for(let i=0;i<3;i++)shape(c,'M'+(-4-i*3.9)+' -4.5q-3.5 4.7 0 9',null,shell,2.2);
  oval(c,3,0,5.8,5.9,shell);oval(c,4,0,4.8,4.6,'#56321a');
  oval(c,2,-2,3,1.9,'#bba4718a');
  oval(c,10,0,4,4.6,'#271a11');
  oval(c,11,-2,1,1,'#c8e4c0');
  for(const i of [-1,1]){
    c.save();c.scale(1,i);c.rotate(flap ? .53 : .06);
    shape(c,'M3 1C-5 0 -16 6 -13 8Q-5 13 3 1Z',flap?'#e4f5f49c':'#efe0ba6d',flap?'#fff8deae':'#fff0c679',.7);
    stroke(c,2,1,-11,7,'#624c3088',.6);c.restore();
  }
  return c.canvas;
}
function worker(c,sprite,x,y,rot,z){
  c.save();c.translate(x,y);c.rotate(rot);
  c.drawImage(sprite,-20*z,-16*z,40*z,32*z);c.restore();
}
function mass(c,sprites){
  // A wide, scalloped shoulder at the wood, tapering with gravity. The
  // long axis of each clinging worker follows its local slope.
  const out=[];
  shape(c,'M136 126Q213 128 294 94Q345 164 313 264Q305 336 268 371Q224 416 183 346Q119 250 126 155Z',
    blend(c,116,385,['#674123','#312018','#58341a']));
  for(let k=0;k<36;k++){
    const y=126+k*7.29;
    const spread=Math.max(10,(104+Math.sin(k*.24)*4-7*Math.cos(k*.36))*(1-Math.pow(k/36,2.6))**.57);
    const x=225+Math.sin(k*.33)*4+k*.43;
    for(let i=0;i<Math.ceil(spread*.21);i++){
      const id=k*38+i,v=(i+.5)/Math.ceil(spread*.21)*2-1;
      const a=x+v*spread+rand(id,21)*9-3;
      const b=y+(rand(id,22)-.5)*9-(1-k/36)**5*(v*13+3);
      const rot=-1.77+v*.47+(rand(id,24)-.5)*1.66;
      const scale=.51+rand(id,26)*.27;
      const sprite=Math.floor(rand(id,11)*sprites.length);
      if(id%7===0){out.push([a,b,rot,scale,id]);continue}
      worker(c,sprites[sprite],a,b,rot,scale);
    }
  }
  // Keep the hanging mass translucent between workers at the edge.
  c.save();c.globalCompositeOperation='source-atop';
  const roll=c.createRadialGradient(262,213,12,236,220,165);
  roll.addColorStop(0,'#ffb62e09');roll.addColorStop(.56,'#6c391015');
  roll.addColorStop(.8,'#341a0e3f');roll.addColorStop(1,'#23150994');
  c.fillStyle=roll;c.fillRect(85,80,310,347);
  c.fillStyle=blend(c,92,175,['#22130891','#31140164','#32200100']);
  c.fillRect(85,79,310,132);c.restore();
  // A few short, roaming dancers are drawn later over this static mass.
  return out;
}
function flight(c,t,i,j,sprites,amount=1){
  const [x,y]=ends[i],phase=(t*(.12+rand(j,115)*.15)+rand(j,199))%1;
  const v=(1-Math.cos(phase*tau))/2;
  const a=296+v*(x-296)+Math.sin(t*10+j*17)*2;
  const path=96*(i-1.2);
  const b=226+v*(y-226)+path*v*(1-v)+Math.cos(t*7+j)*3+Math.sin(phase*tau+3*j)*13;
  const rot=Math.atan2(y-226+path*(1-2*v),x-296)+(phase>.5?Math.PI:0);
  worker(c,sprites[(j%4)+(Math.floor(t*26+j)%2)*4],a,b,rot,(.71-v*.41)*amount);
}
function showRoute(c,i){
  const [x,y]=ends[i];
  const path=96*(i-1.2);
  c.save();c.beginPath();c.moveTo(294,226);c.quadraticCurveTo((294+x)/2,(226+y+path)/2,x,y);
  c.strokeStyle='#1c392b9b';c.lineWidth=5;c.stroke();
  c.setLineDash([7,11]);c.lineCap='round';c.strokeStyle='#fff5b8';c.lineWidth=3;c.stroke();c.restore();
}
function startView(canvas,data,settings,hold,clock){
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)return ()=>{};
  const dark=document.documentElement.dataset.theme==='dark';
  const base=paintBackdrop(data,dark),q=data.q;
  const quality=settings.quality,small=quality==='low'||quality==='flat';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live=settings.motion&&!hold&&!reduced;
  const density=small?1:Math.min(1.7,Math.max(1,(canvas.clientWidth||520)/W*devicePixelRatio));
  canvas.width=Math.round(W*density);canvas.height=Math.round(H*density);
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  const sprites=Array.from({length:8},(_,i)=>beeSprite(i,i>3));
  const stash=layer(),points=mass(stash.getContext('2d'),sprites);
  const lift=data.phase==='airborne',box=data.phase==='installed',calm=data.phase==='shelter';
  const surge=data.phase==='warm',mobileCount=small?18:42;
  let start=-1,last=-1000,loop=0;
  function paint(ms){
    if(live)loop=requestAnimationFrame(paint);
    if(ms-last<1000/(small?15:25)||document.hidden&&start!==-1)return;
    last=ms;
    if(start<0)start=ms;
    if(live&&clock.last!==undefined)clock.t+=Math.min(80,ms-clock.last)/1000;
    clock.last=ms;
    const t=clock.t,drift=lift?clamp(reduced||!settings.motion ? .54 : t/5.5):0;
    c.drawImage(base,0,0);
    if(!box){
      if(!lift&&!calm)showRoute(c,data.picked);
      c.globalAlpha=clamp(1-drift*1.6);
      c.drawImage(stash,0,0);
      for(const [x,y,a,scale,j] of points){
        const shuffle=Math.sin(j+t*2.2)*(surge?4:calm ? .35 : 1.6);
        const dance=j%8===0&&!calm;
        const r=dance?Math.sin(t*1.8+j)*.85:0;
        worker(c,sprites[j%4+(surge&&Math.sin(t*17+j)>.5?4:0)],x+shuffle+(dance?Math.sin(t*3.6+j)*6:0),
          y+(dance?Math.cos(t*1.8+j)*13:shuffle*.63),a+shuffle*.065+r,scale);
      }
      c.globalAlpha=1;
      if(!calm&&!lift){
        for(let i=0;i<3;i++){
          const n=Math.min(small?4:9,band(q.interest[i])*(i===data.picked?2:1)+(i===data.picked?1:0));
          for(let j=0;j<n;j++)flight(c,t,i,j+17*i,sprites,i===data.picked?1.12:.88);
        }
      }
    }
    const n=lift?mobileCount*5:box?mobileCount*.56:calm?0:surge?mobileCount:mobileCount*.5;
    for(let j=0;j<n;j++){
      const a=t*(.81+rand(j,190)*1.6)+j*2.41;
      const scale=(.31+.36*rand(j,472))*(lift?1-drift*.52:1);
      const route=q.winner>=0&&data.old?.result==='gone'?ends[q.winner]:[952,43];
      const u=lift?clamp(drift*1.33-rand(j,86)*.31):0;
      const v=lift?Math.sin(u*Math.PI)*.92:1;
      const cx=box?253:232+u*(route[0]-232),cy=box?361:212+u*(route[1]-212)-v*(lift?62:0);
      const dx=(box?87:89)+rand(j,478)*97;
      const x=cx+Math.sin(a)*dx*(lift ? .32+v : 1)+Math.sin(8*t+j)*7;
      const y=cy+(Math.cos(j*16.42)*76+(box?39:95)*Math.sin(a*1.53+j))*(lift ? .22+v : box ? .56 : .86)+Math.cos(12*t+j)*4;
      worker(c,sprites[(j%4)+4*(Math.floor(t*22+j)%2)],x,y,Math.cos(a)>0 ? .1 : -2.97,scale);
    }
    if(data.s&&data.w.wet)for(let j=0;j<44;j++){
      const x=rand(j,180)*W,y=(rand(j,184)*H+330*t)%H;
      stroke(c,x,y,x-6,y+14,'#deedf83d',2);
    }
    if(lift&&t>=5.5&&loop)cancelAnimationFrame(loop);
  }
  paint(performance.now());
  return ()=>cancelAnimationFrame(loop);
}
export function mountSwarm(g,u){
  const data=scoutData(g,u),canvas=document.querySelector('#scoutCanvas');
  if(!data||!canvas)return ()=>{};
  const route=String(u.clusterId)+'/'+data.phase;
  if(u.scoutElapsed?.route!==route)u.scoutElapsed={route,t:0};
  delete u.scoutElapsed.last;
  return startView(canvas,data,g.settings,u.scoutPause,u.scoutElapsed);
}

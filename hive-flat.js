/* The low-power guide uses the same lessons, comb and queen locations as WebGL. */
import {beeTarget} from './hive-touch.js?v=touch1';
import {clamp,cells,cellAt,paintPrairie,flatBee} from './hive-art.js';
import {flatSwarm} from './hive-swarm.js?v=field2';
import {enlarged,flatPest,flatLabel,closeZoom,flatScale} from './hive-pests.js?v=health1';
import {drawLife} from './hive-development.js?v=hd2';
import {examples} from './hive-lessons.js?v=hd2';
const anchors=[
 [[.235,.296],[.161,.110],[.676,.40],[.556,.798],[.368,.466],[.730,.775]],
 [[.24,.234],[.192,.108],[.58,.337],[.318,.714],[.39,.314],[.699,.69]],
 [[.24,.241],[.195,.098],[.61,.374],[.557,.793],[.40,.36],[.756,.745]]
];
export function makeFlat(background,s,wake){
 const g=background.getContext('2d');
 const images=['worker','queen','drone'].map(kind=>{const img=new Image();img.onload=wake;img.src='guide-art/'+kind+'.webp';return img;});
 let w,h,k=1,zoom=1,panX=0,panY=0,base;
 const frame=()=>!enlarged(s.pest)&&s.lesson!=='life'&&(s.step===4||s.step===5||s.step===7);
 const stack=()=>s.lesson==='layers'||s.lesson==='sizes';
 const midpoint=()=>stack()&&h<390?h/2-21:h/2;
 const pt=(x,y)=>({x:w/2+x*k*zoom+panX,y:midpoint()+y*k*zoom+panY});
 function limit(){
   const ax=k*(frame()?254:200),ay=k*(frame()?125:196);
   panX=clamp(panX,-ax*(zoom-1),ax*(zoom-1));
   panY=clamp(panY,-ay*(zoom-1),ay*(zoom-1));
 }
 function reset(){zoom=1;panX=panY=0;}
 function update(prev,clear){
    k=enlarged(s.pest)?Math.min(w/475,h/(s.pest.index===0?440:347)):s.lesson==='swarm'?Math.min(w/424,h/266):stack()?Math.max(.08,Math.min((w-115)/340,(h<390?h-46:h)/600)):s.lesson==='life'?Math.min(w/610,h/354):frame()?Math.min(w/574,h/345):Math.min(w/440,h/513);
    if(clear)reset();
    if(clear&&s.pest?.mode==='worker'&&s.pest.highlight){
      const [x,y]=flatLabel(s.pest);zoom=2.32;panX=-x*k*zoom;panY=-y*k*zoom;
    }
    const p=s.spot||cells[s.cell];
    if(clear&&s.step===5&&s.focus&&p&&!enlarged(s.pest)){
     zoom=s.pest?closeZoom(s.pest):s.pickedWorker!==undefined?6:s.health?13.4:s.lesson==='quiz'||s.lesson==='inspect'||s.spot?4:2.75;panX=-(p.x-.5)*490*k*zoom;panY=-(p.y-.5)*210*k*zoom;limit();
    }
 }
 function resize(width,height){
   w=width;h=height;
   const d=Math.min(devicePixelRatio||1,2);
   background.width=Math.round(w*d);background.height=Math.round(h*d);
   base=document.createElement('canvas');
    const oldScale=k;update(s.step,false);
    if(oldScale>0){panX*=k/oldScale;panY*=k/oldScale;}
    limit();
 }
 function box(x,y,width,height,color){
    g.fillStyle=color;g.strokeStyle='#5b3817';g.lineWidth=1.5;g.fillRect(x,y,width,height);g.strokeRect(x,y,width,height);
 }
 const positions=[-232,-166,-82,0,98,210];
 function grate(y,h){
    box(-132,y,264,h,'#533e27');
    g.fillStyle='#97764f';g.fillRect(-127,y+4,254,h-8);
    g.fillStyle='#d6dae3';
    for(let i=-125;i<=125;i+=6)g.fillRect(i,y+2,2,h-4);
    for(let offset of [3,h/2,h-4])g.fillRect(-128,y+offset,256,2);
 }
 function separated(){
   g.save();g.translate(56/(k*zoom),0);
   box(-146,-244,292,25,'#939a9b');box(-149,-249,298,6,'#fff9ec');
   box(-132,-182,264,32,'#d8a764');box(-25,-171,50,9,'#493117');
   box(-129,-122,258,80,'#f4deae');box(-41,-87,82,12,'#84572a');
   grate(-16,32);
   box(-129,42,258,112,'#dda145');box(-41,76,82,12,'#895422');
   for(let j of [-1,1])box(105*j-10,200,20,54,'#795028');
   box(-141,190,282,14,'#be8a4d');box(-112,182,224,9,'#301c10');
   g.strokeStyle='#ffdb66';g.lineWidth=3;
   const mid=positions[s.layer],height=[25,32,80,32,112,68][s.layer];
   g.strokeRect(-151,mid-height/2-5,302,height+10);
   g.restore();
 }
 function yard(){
    g.fillStyle='#43350f40';g.beginPath();g.ellipse(6,165,175,28,0,0,2*Math.PI);g.fill();
    for(const j of [-1,1])box(105*j-10,101,20,72,'#886341');
    box(-143,102,286,18,'#916a41');
    box(-129,-13,258,110,'#e1aa4f');
    box(-42,17,84,13,'#895e29');
    box(-140,87,280,18,'#714828');box(-105,87,210,8,'#231909');
    if(s.step<2){
      box(-129,-99,258,85,'#fff1cc');box(-42,-71,84,12,'#ac8757');
      box(-131,-108,262,10,'#a97c45');
      if(s.step===1)box(-26,-107,52,6,'#593312');
      const y=s.step===0?-134:-190;
      box(-144,y,288,26,'#9b9b8d');box(-146,y-3,292,5,'#e9e9da');
    }else{
      box(-130,-68,260,55,'#74502b');
      for(let i=0;i<8;i++)box(-126+i*32,-65,28,49,i===s.frame?'#ffcc3c':'#edc38a');
      if(s.step===2)grate(-70,58);
    }
    if(s.winter){
      box(-110,-6,220,90,'#532f12');g.drawImage(s.comb.canvas,-110,-6,220,90);
      for(let i=0;i<68;i++)flatBee(g,Math.cos(i*2.4)*Math.sqrt(i)*6.8,34+Math.sin(i*2.4)*Math.sqrt(i)*4,17,i*.9,false);
      box(-143,-141,286,8,'#fffded');
    }else for(let i=0;i<12;i++)flatBee(g,100*Math.cos(i*2.4),75+37*Math.sin(i*1.9),16,2*i,false);
 }
 function render(time=0){
    const d=background.width/w;
    const key=[s.winter,s.step>=4].join();
    if(base.key!==key){paintPrairie(base,background.width,background.height,s.winter,s.step>=4);base.key=key;}
    g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);
    g.setTransform(d,0,0,d,0,0);g.translate(w/2+panX,midpoint()+panY);g.scale(k*zoom,k*zoom);
    if(enlarged(s.pest))flatPest(g,s.pest);
    else if(s.lesson==='swarm')flatSwarm(g,s.swarmStep,s.still?0:time-s.swarmAt,s.still);
    else if(s.lesson==='life')drawLife(g,s.day);
    else if(s.lesson==='layers')separated();
    else if(s.lesson==='sizes'){
      g.save();g.translate(56/(k*zoom),0);
      for(const [i,{mm}] of examples.entries()){
        const image=images[i],side=mm*14.1;
        if(image.naturalWidth){
          g.save();g.translate(0,(i-1)*182);g.rotate(-.72);
          g.drawImage(image,-side/2,-side/2,side,side);g.restore();
        }
      }
      g.restore();
    }
    else if(s.step<4)yard();
    else if(frame()){
      box(-258,-117,516,234,'#d89c52');box(-270,-123,540,19,'#fed392');
      g.drawImage(s.comb.canvas,-245,-105,490,210);
      if(!s.bareComb)(s.study?.bees||s.bees).forEach((b,i)=>{if(!s.study&&s.step===5&&i>8)return;flatBee(g,(b.u-.5)*490,(b.v-.5)*210,b.queen?36:25,b.angle,b.queen);});
      if(s.pest)flatPest(g,s.pest);
    }else if(images[s.kind].naturalWidth)g.drawImage(images[s.kind],-182,-182,364,364);
    else {g.fillStyle='#ffda7c';g.font='16px system-ui';g.fillText('Loading bee…',-52,0);}
    return false;
 }
 function marker(){
    if(s.pest?.mode==='worker')return {...pt(...flatLabel(s.pest)),size:2.06*24*zoom*k};
    if(enlarged(s.pest))return pt(...flatLabel(s.pest));
    if(s.pest&&s.step===5){
      const {site,index}=s.pest,a=[6.15,0,0,6.37][index],b=index===3?5.54:0;
      const theta=-[.36,-.57,.29,-.28][index];
      const q=pt((site.x-.5)*490+a*Math.cos(theta)-b*Math.sin(theta),(site.y-.5)*210+a*Math.sin(theta)+b*Math.cos(theta));
      return {...q,size:clamp([5,16,33,10][index]*k*zoom,28,Math.min(w,h)*.67)};
    }
    if(s.step<5)return pt(s.step===3?(s.frame-3.5)*32:0,[-127,-62,-40,-40,0][s.step]);
    if(s.step===6&&s.part>=0){const [u,v]=anchors[s.kind][s.part];return pt((u-.5)*364,(v-.5)*364);}
    const b=s.step===7?s.bees[Math.max(0,s.cursor)]:s.spot||cells[s.cell];
    if(!b)return null;
    return {...pt(((b.u??b.x)-.5)*490,((b.v??b.y)-.5)*210),size:(s.step===7?51:s.lesson==='quiz'?28:s.pickedWorker!==undefined?34:s.spot?13:s.study?16:41)*zoom*k};
 }
 function hit(x,y,time=0,reach=0){
    const a=(x-w/2-panX)/k/zoom,b=(y-midpoint()-panY)/k/zoom;
    if(s.lesson==='layers'){
      if(Math.abs(a-56/(k*zoom))>150)return null;
      const layer=positions.findIndex((p,i)=>Math.abs(b-p)<[21,22,43,20,58,38][i]);
      return layer<0?null:{layer};
    }
    if(s.lesson==='sizes')return {kind:clamp(Math.round(b/182)+1,0,2)};
    if(enlarged(s.pest)){
      if(s.pest.mode==='worker'){
        const q=pt(...flatLabel(s.pest));
        return s.pest.turned&&s.pest.infested&&Math.hypot(q.x-x,q.y-y)<Math.max(16,reach*1.4,24*zoom*k)?{pestPart:0}:null;
      }
      if(s.pest.mode!=='specimen')return null;
      let best=Math.max(20,reach*2),part;
      for(let i=0;i<3;i++){
        const q=pt(...flatLabel({...s.pest,part:i})),d=Math.hypot(q.x-x,q.y-y);
        if(d<best){part=i;best=d;}
      }
      return part===undefined?null:{pestPart:part};
    }
    if(!s.bareComb&&!s.pest&&(s.lesson==='inspect'||s.health&&s.step===5||!s.lesson&&(s.step===5||s.step===7))){
      const list=s.study?.bees||s.bees;
      const targets=list.slice(0,s.study||s.step===7?list.length:9).map(p=>{
        const span=p.queen?36:25;
        const end=d=>pt((p.u-.5)*490+span*d*Math.cos(p.angle),(p.v-.5)*210+span*d*Math.sin(p.angle));
        return {a:end(-.37),b:end(p.queen?.46:.37),r:span*.213*k*zoom};
      });
      const bee=beeTarget(x,y,targets,reach,s.step===7);
      if(bee>=0)return {bee};
    }
    if((s.lesson==='inspect'||(s.pest||s.health)&&s.step===5)&&Math.abs(a)<245&&Math.abs(b)<105)return {spot:{x:a/490+.5,y:b/210+.5}};
    if(s.lesson&&!s.pest&&!s.health)return null;
    if(s.step<5){
      const r=reach/(k*zoom);
      const [width,top,bottom]=[[147,-137,-108],[132,-108,-12],[134,-75,-6],[132,-75,-6],[269,-123,118]][s.step];
      const hit={action:Math.abs(a)<width+r&&b>=top-r&&b<=bottom+r};
      if(s.step===3)hit.frame=clamp(Math.floor((a+128)/32),0,7);
      return hit;
    }
    if(s.step===6){
      let closest=Infinity,part;
      anchors[s.kind].forEach(([u,v],i)=>{const d=Math.hypot((u-.5)*364-a,(v-.5)*364-b);if(d<closest){part=i;closest=d;}});
      return closest<85?{part}:null;
    }
    if(Math.abs(a)<245&&Math.abs(b)<105)return {cell:cellAt(s.comb.spots,a/490+.5,b/210+.5),spot:{x:a/490+.5,y:b/210+.5}};
    return null;
 }
 return {resize,render,hit,marker,reset,update,
   workerPoint(i){
     const b=s.study.bees[i];
     return {...pt((b.u-.5)*490,(b.v-.5)*210),size:25*zoom*k};
   },layerPoint(i){return pt(-90+56/(k*zoom),positions[i]);},
   sizePoint(i){return pt(0,(i-1)*182);},
   scaleBar:()=>enlarged(s.pest)?flatScale(s.pest,k*zoom):0,
   nearComb:()=>frame()&&zoom>=2.3,
   zoom(f,from,to=from){
     const before=zoom;
     zoom=clamp(zoom*f,1,(s.pest||s.health)&&frame()?26:frame()?6:4);
     if(from&&to){
       const c=w/2,d=midpoint();
       panX=to.x-c-(from.x-c-panX)*zoom/before;
       panY=to.y-d-(from.y-d-panY)*zoom/before;
     }
     limit();
   },
   drag(x,y){panX+=x;panY+=y;limit();}
 };
}

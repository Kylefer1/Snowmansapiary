/* The low-power guide uses the same lessons, comb and queen locations as WebGL. */
import {clamp,cells,cellAt,paintPrairie,flatBee} from './hive-art.js';
const anchors=[
 [[.235,.296],[.161,.110],[.676,.40],[.556,.798],[.368,.466],[.730,.775]],
 [[.24,.234],[.192,.108],[.58,.337],[.318,.714],[.39,.314],[.699,.69]],
 [[.24,.241],[.195,.098],[.61,.374],[.557,.793],[.40,.36],[.756,.745]]
];
export function makeFlat(background,s,wake){
 const g=background.getContext('2d');
 const images=['worker','queen','drone'].map(kind=>{const img=new Image();img.onload=wake;img.src='guide-art/'+kind+'.webp';return img;});
 let w,h,k=1,zoom=1,panX=0,panY=0,base;
 const frame=()=>s.step===3||s.step===4||s.step===6;
 const pt=(x,y)=>({x:w/2+x*k*zoom+panX,y:h/2+y*k*zoom+panY});
 function limit(){
   const ax=k*(frame()?254:200),ay=k*(frame()?125:196);
   panX=clamp(panX,-ax*(zoom-1),ax*(zoom-1));
   panY=clamp(panY,-ay*(zoom-1),ay*(zoom-1));
 }
 function reset(){zoom=1;panX=panY=0;}
 function update(prev,clear){
    k=frame()?Math.min(w/574,h/345):Math.min(w/440,h/513);
    if(clear)reset();
    if(s.step===4&&s.focus&&cells[s.cell]){
     const p=cells[s.cell];zoom=2.75;panX=-(p.x-.5)*490*k*zoom;panY=-(p.y-.5)*210*k*zoom;limit();
    }
 }
 function resize(width,height){
   w=width;h=height;
   const d=Math.min(devicePixelRatio||1,2);
   background.width=Math.round(w*d);background.height=Math.round(h*d);
   base=document.createElement('canvas');update(s.step,false);limit();
 }
 function box(x,y,width,height,color){
    g.fillStyle=color;g.strokeStyle='#5b3817';g.lineWidth=1.5;g.fillRect(x,y,width,height);g.strokeRect(x,y,width,height);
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
      for(let i=0;i<8;i++)box(-126+i*32,-65,28,49,i===3?'#ffcc3c':'#edc38a');
    }
    if(s.winter){
      box(-110,-6,220,90,'#532f12');g.drawImage(s.comb.canvas,-110,-6,220,90);
      for(let i=0;i<68;i++)flatBee(g,Math.cos(i*2.4)*Math.sqrt(i)*6.8,34+Math.sin(i*2.4)*Math.sqrt(i)*4,17,i*.9,false);
      box(-143,-141,286,8,'#fffded');
    }else for(let i=0;i<12;i++)flatBee(g,100*Math.cos(i*2.4),75+37*Math.sin(i*1.9),16,2*i,false);
 }
 function render(){
    const d=background.width/w;
    paintPrairie(base,background.width,background.height,s.winter,s.step>=3);
    g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);
    g.setTransform(d,0,0,d,0,0);g.translate(w/2+panX,h/2+panY);g.scale(k*zoom,k*zoom);
    if(s.step<3)yard();
    else if(frame()){
      box(-258,-117,516,234,'#d89c52');box(-270,-123,540,19,'#fed392');
      g.drawImage(s.comb.canvas,-245,-105,490,210);
      s.bees.forEach((b,i)=>{if(s.step===4&&i>8)return;flatBee(g,(b.u-.5)*490,(b.v-.5)*210,b.queen?36:25,b.angle,b.queen);});
    }else if(images[s.kind].naturalWidth)g.drawImage(images[s.kind],-182,-182,364,364);
    else {g.fillStyle='#ffda7c';g.font='16px system-ui';g.fillText('Loading bee…',-52,0);}
    return false;
 }
 function marker(){
    if(s.step<4)return pt(0,[-127,-62,-40,0][s.step]);
    if(s.step===5&&s.part>=0){const [u,v]=anchors[s.kind][s.part];return pt((u-.5)*364,(v-.5)*364);}
    const b=s.step===6?s.bees[Math.max(0,s.cursor)]:s.spot||cells[s.cell];
    if(!b)return null;
    return {...pt(((b.u??b.x)-.5)*490,((b.v??b.y)-.5)*210),size:(s.step===6?56:41)*zoom*k};
 }
 function hit(x,y){
    const a=(x-w/2-panX)/k/zoom,b=(y-h/2-panY)/k/zoom;
    if(s.step<4)return {action:Math.abs(a)<(frame()?260:155)&&Math.abs(b)<185};
    if(s.step===5){
      let closest=Infinity,part;
      anchors[s.kind].forEach(([u,v],i)=>{const d=Math.hypot((u-.5)*364-a,(v-.5)*364-b);if(d<closest){part=i;closest=d;}});
      return closest<85?{part}:null;
    }
    let closest=Infinity,bee;
    s.bees.forEach((p,i)=>{if(s.step===4&&i>8)return;const d=Math.hypot((p.u-.5)*490-a,(p.v-.5)*210-b);if(d<closest){bee=i;closest=d;}});
    if(closest<=Math.max(bee===0?19:14,12/k/zoom))return {bee};
    if(Math.abs(a)<245&&Math.abs(b)<105)return {cell:cellAt(s.comb.spots,a/490+.5,b/210+.5),spot:{x:a/490+.5,y:b/210+.5}};
    return null;
 }
 return {resize,render,hit,marker,reset,update,
   zoom(f){zoom=clamp(zoom*f,1,4);limit();},
   drag(x,y){panX+=x;panY+=y;limit();}
 };
}

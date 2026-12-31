// Original teaching plate. Draw the comb and workers in millimetres,
// building a small atlas only on demand. No images or font downloads.
import {noise} from './core.js?v=1-23-3';
import {layout} from './survey-plates.js?v=1-23-3';
const tau=Math.PI*2;
const palette=[
  ['#231912','#854c19','#edac44','#b7782d','#ffe39f'],
  ['#291d15','#784221','#d48433','#955528','#ffe0a5'],
  ['#201913','#674021','#d69e50','#a87843','#f7cc89'],
  ['#2f1a0e','#a05d26','#ffbd55','#cd7f24','#ffe5ad']
];
function disc(c,x,y,rx,ry,color,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=color;c.fill();
}
function path(c,d,fill,line,width=.12){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
}
function tuft(c,cx,cy,rx,ry,count,tone,key){
  c.lineWidth=.052;
  for(let i=0;i<count;i++){
    const angle=i*tau/count+noise(key,i)*.14;
    const a=Math.cos(angle),b=Math.sin(angle);
    const x=cx+a*rx,y=cy+b*ry;
    c.strokeStyle=tone;
    c.beginPath();c.moveTo(x*.86,y*.87);c.lineTo(x+a*.24+noise(key,i,3)*.15,y+b*.28);c.stroke();
  }
}
const paints=new Map();
function sprite(k,buried){
  const key=k+(buried?4:0);
  if(paints.has(key))return paints.get(key);
  const sheet=document.createElement('canvas');sheet.width=144;sheet.height=216;
  const c=sheet.getContext('2d'),[dark,shade,honey,fur,light]=palette[k];
  c.translate(72,108);c.scale(12,12);c.lineCap='round';c.lineJoin='round';
  disc(c,.45,.55,3.15,buried?3.6:6.8,'#3e210171');
  if(!buried){
    // Leg segments, head, arcing antennae, paired compound eyes.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path(c,'M1-2.8L2.3-2.7L3.3-4.4L3-5.3M1-1.1L3.1-1.5L3.9-.1L4.37.1M1 .1L2.8 1.68L3.13 3.9L3.85 4.63',null,dark,.36);
      path(c,'M2.7 1.5L2.93 1.2L3.54 2L3.46 3.92L2.92 3.53Z',shade,dark,.18);
      path(c,'M.45-5.45L1-6.7L2.36-7.22',null,dark,.16);
      c.restore();
    }
    disc(c,0,-4.55,1.76,1.51,dark);
    disc(c,0,-5.03,1.14,1.04,shade);
    tuft(c,0,-4.9,.72,.72,30,light,41+k);
    for(const side of [-1,1]){
      disc(c,side*1.16,-4.79,.62,1.13,'#1e1815',side*.3);
      disc(c,side*1.32-.14,-5.35,.15,.28,'#ffffff9c',side*.25);
    }
  }
  c.save();
  if(buried)c.translate(0,-1.9);
  const abdomen=new Path2D('M0 .05C-2.9 .05-3.22 4.67 0 7.32C3.22 4.67 2.9 .05 0 .05Z');
  c.save();if(buried)c.scale(1,.73);
  c.fillStyle=dark;c.fill(abdomen);c.clip(abdomen);
  const tint=c.createLinearGradient(-2.1,0,2.1,0);
  for(const [p,color] of [[0,shade],[.32,honey],[.68,honey],[1,shade]])tint.addColorStop(p,color);
  for(let j=0;j<4;j++){
    const y=.3+j*1.48;
    c.save();c.translate(0,y);
    path(c,'M-2.7 0Q0 1.1 2.7 0L2.46 .74Q0 1.78-2.46 .74Z',j===3?fur:tint);
    path(c,'M-2.35 .46Q0 1.53 2.35 .46',null,light,j===3?.075:.12);
    for(let i=0;i<17;i++){
      const x=(i-8)*.27;
      c.strokeStyle='#fff5c369';c.lineWidth=.052;c.beginPath();
      c.moveTo(x,.66-.11*x*x);c.lineTo(x*1.07,1.1-.11*x*x);c.stroke();
    }
    c.restore();
  }
  disc(c,-.73,2.8,.32,1.92,'#ffe6b538',.07);c.restore();
  c.restore();
  const cy=buried?-1.32:-1.51;
  const hair=c.createRadialGradient(-.64,cy-.7,.08,0,cy,2.28);
  hair.addColorStop(0,light);hair.addColorStop(.35,fur);hair.addColorStop(.73,shade);hair.addColorStop(1,dark);
  disc(c,0,cy,2.13,buried?1.67:2.03,hair);
  tuft(c,0,cy,1.89,buried?1.5:1.9,63,'#e3ae64b8',k+81);
  disc(c,.33,cy+.26,1.03,.92,'#4228157a');
  for(let j=0;j<53;j++){
    const a=noise(k,j,5)*tau,r=noise(k,j,4)*1.8,x=Math.cos(a)*r,y=cy+Math.sin(a)*r;
    c.lineWidth=.048;c.strokeStyle=j%3===1?'#5d341ba0':'#fff1b891';
    c.beginPath();c.moveTo(x,y);c.lineTo(x+.1,y+.4);c.stroke();
  }
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    if(buried)c.scale(.92,.5);
    // The two wings overlap at rest. Leading edge and main veins.
    path(c,'M1.25-.6Q4.4 3.91 2.8 4.4Q1.37 4.1 1.25-.6Z','#f5ead52c','#57351d89',.09);
    path(c,'M1.4-1.85Q4.55 2.1 3.52 5.45Q3.22 6.36 2.15 5.53Q1.55 4.11 1.4-1.85Z','#d9e6e480','#503822b3',.1);
    path(c,'M1.56-1.33L2.47 2L3.44 4.75M2.47 2L2.03 3.55L2.69 4.78M2.16 .9L2.94 1.03L3.49 2.54L2.84 2.9',null,'#67553a8f',.067);
    path(c,'M2.07-.39Q3.98 3 3.36 4.77',null,'#fff7ebb0',.127);
    c.restore();
  }
  paints.set(key,sheet);
  return sheet;
}
let basePlate;
function wax(f,view){
  const key=[f.seed,view.height].join('.');
  if(basePlate?.key===key)return basePlate.canvas;
  const sheet=document.createElement('canvas'),zoom=4;
  sheet.width=view.width*zoom;sheet.height=view.height*zoom;
  const c=sheet.getContext('2d');c.scale(zoom,zoom);
  c.fillStyle='#b46526';c.fillRect(0,0,view.width,view.height);
  const honey=new Path2D();
  for(let i=0;i<6;i++){
    const a=(i+.5)*tau/6;
    honey.lineTo(Math.cos(a)*3.058,Math.sin(a)*3.058);
  }
  honey.closePath();c.lineJoin='round';
  const warm=['#783913','#8d471a','#955125','#ae5a19','#a65320','#8c4315','#aa571e','#7b401a'];
  for(let row=0;row<view.height/4.59+1;row++){
    for(let j=-1;j<view.width/5.3+1;j++){
      c.save();c.translate(5.3*(j+(row&1)*.5),4.59*row);
      const shade=noise(f.seed+390,j,row);
      c.fillStyle=warm[Math.floor(shade*warm.length)];c.fill(honey);
      c.strokeStyle='#eda344';c.lineWidth=.41;c.stroke(honey);
      c.beginPath();c.moveTo(-2.62,-1.48);c.lineTo(0,-3.03);c.lineTo(2.62,-1.48);
      c.lineWidth=.25;c.strokeStyle='#ffe09a';c.stroke();
      disc(c,.16,-.41,2.23,2.01,'#32170462',.23);
      c.restore();
    }
  }
  const shade=c.createLinearGradient(0,0,view.width,view.height);
  shade.addColorStop(0,'#ffdf914a');shade.addColorStop(.5,'#ffcb600d');shade.addColorStop(1,'#4422176a');
  c.fillStyle=shade;c.fillRect(0,0,view.width,view.height);
  basePlate={key,canvas:sheet};
  return sheet;
}
function drawPlate(canvas,view,f,tile,dots){
  const c=canvas.getContext('2d');if(!c)return;
  const full=tile===null;
  const w=full?view.width:view.width/5,h=full?view.height:view.height/2;
  const x=full?0:(tile%5)*w,y=full?0:Math.floor(tile/5)*h;
  const pixelWidth=full?1785:680;
  canvas.width=pixelWidth;canvas.height=Math.round(pixelWidth*h/w);
  c.scale(canvas.width/w,canvas.height/h);c.translate(-x,-y);
  c.drawImage(wax(f,view),0,0,view.width,view.height);
  for(const b of view.workers){
    if(!full&&(b.x<x-10||b.y<y-10||b.x>x+w+10||b.y>y+h+10))continue;
    c.save();c.translate(b.x,b.y);c.rotate(b.yaw);c.scale(b.scale,b.scale);c.translate(0,b.buried?1.32:1.51);
    c.drawImage(sprite(b.tint,b.buried),-6,-9,12,18);c.restore();
  }
  if(!full)for(const b of view.workers)if(b.tile!==tile&&(b.x>x-9&&b.y>y-9&&b.x<x+w+9&&b.y<y+h+9)){
    disc(c,b.x,b.y,6.6,7.5,'#2b201578');
  }
  if(dots)for(const b of view.workers){
    if(full||b.tile===tile){
      disc(c,b.x,b.y,.99,.99,'#102e2d');
      disc(c,b.x,b.y,.68,.68,'#bcfff1');
    }
  }
  // Include scale on the bottom margin outside the image in the UI.
}
let cache;
export function paintSurvey(f,state){
  const all=document.querySelector('#workerPlate');
  if(!all)return;
  const id=[f.seed,f.shown,f.density,f.depth,f.center].join('/');
  if(cache?.id!==id)cache={id,view:layout(f)};
  drawPlate(all,cache.view,f,null,state.dots);
  const detail=document.querySelector('#workerTile');
  if(detail)drawPlate(detail,cache.view,f,state.tile,state.dots);
}

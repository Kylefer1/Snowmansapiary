/* Kyle Fer | Snowman's Apiary. Original material maps baked once for the HD bees. */
import * as T from './vendor/three-0.170.0.min.js';
import {sheet,random} from './hive-art.js';
const PI=Math.PI,TAU=2*PI;
let cache;
function texture(c,repeatU,repeatV,color){
 const t=new T.CanvasTexture(c);
 t.anisotropy=4;t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping;
 t.repeat.set(repeatU,repeatV);
 if(color)t.colorSpace=T.SRGBColorSpace;
 return t;
}
const ink=(g,x,y,rx,ry,c,rot=0)=>{
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill();
};
function stroke(g,x,y,dx,dy,c,width){
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.63*dx+dy*.08,y+.53*dy,x+dx,y+dy);
 g.strokeStyle=c;g.lineWidth=width;g.stroke();
}
// RGB describes the reflected pigment. The red and green channels in the
// data texture carry the cuticle relief and local roughness respectively.
function layer(w,h,rnd,base,lift,rough){
 const image=sheet(w,h),data=sheet(w,h),g=image.getContext('2d'),d=data.getContext('2d');
 const pixels=g.createImageData(w,h),heights=d.createImageData(w,h);
 for(let y=0;y<h;y++){
   const v=y*TAU/h;
   for(let x=0;x<w;x++){
     const u=x*TAU/w,i=(x+y*w)*4;
     const grain=rnd()-.5;
     const vein=Math.sin(u*3+Math.cos(5*v))*Math.cos(v*4+Math.sin(5*u))+
         Math.sin(u*13+v*4)*.37+.24*Math.cos(24*u-7*v);
     const l=vein*.045+grain*.228;
     pixels.data[i]=base[0]*(1+l);pixels.data[i+1]=base[1]*(1+l);pixels.data[i+2]=base[2]*(1+l);
     heights.data[i]=lift+grain*53+vein*8;
     heights.data[i+1]=rough+grain*37+vein*11;
     pixels.data[i+3]=heights.data[i+3]=255;
   }
 }
 g.putImageData(pixels,0,0);d.putImageData(heights,0,0);
 return {g,d,w,h,finish(scale,ru=1,rv=1){
   const relief=texture(data,ru,rv,false);
   return {map:texture(image,ru,rv,true),bumpMap:relief,roughnessMap:relief,bumpScale:scale};
 }};
}
// Paired dimples and highlights catch the light differently on each plate.
function shell(){
 const rnd=random(131877),{g,d,w,h,finish}=layer(512,256,rnd,[228,222,209],128,173);
 for(let n=0;n<5600;n++){
   const x=rnd()*w,y=rnd()*h,l=.42+rnd()*.89;
   ink(g,x,y,l,l*.84,'#401c0863');ink(g,x-.18,y-.86,l,.44,'#fff3c57a');
   ink(d,x,y,l,l*.89,'#23c000bb');
 }
 for(let n=0;n<1200;n++){
   const x=rnd()*w,y=rnd()*h;
   stroke(g,x,y,(rnd()-.51)*4,-3-rnd()*10,rnd()<.42?'#ffe9b05c':'#2d150d35',.63);
 }
 return finish(.029,2,1);
}
function plates(){
 const rnd=random(32311),{g,d,w,h,finish}=layer(768,192,rnd,[234,224,210],122,162);
 // This tile spans precisely one plate. Short tufts of pale hairs border
 // the trailing lip. Irregular pores break up the continuous highlights.
 const grad=g.createLinearGradient(0,0,0,h);
 for(const [offset,color] of [[0,'#2a13085e'],[.05,'#ffe0a070'],[.185,'#e5b46937'],[.285,'#fff8ea00'],[.73,'#c0894b08'],[.97,'#1e0f0d5b'],[1,'#09060081']])grad.addColorStop(offset,color);
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 for(let n=0;n<5200;n++){
   const x=rnd()*w,y=h*rnd(),r=.45+.85*rnd();
   ink(d,x,y,r,r*1.23,'#23bf007d');
   ink(g,x,y,r,r*1.2,'#4a230e48');
   ink(g,x+.32,y-.88,r*.71,.33,'#ffefb991');
   if(n%3===0)stroke(g,x,y,(rnd()-.47)*4,-2-rnd()*13,n%5?'#6739133f':'#fff4d842',.7);
 }
 for(let n=0;n<2100;n++){
   const x=w*rnd(),y=h*(.087+.192*rnd()),dx=4*Math.sin(x*.021)+(rnd()-.5)*4,dy=-5-17*rnd();
   stroke(g,x,y,dx,dy,n%4?'#fff7d8ad':'#6f472572',.65+rnd()*.69);
   stroke(d,x,y,dx,dy,'#c4f50094',.9);
 }
 return finish(.024);
}
function pile(){
 const rnd=random(83671),{g,d,w,h,finish}=layer(512,256,rnd,[176,127,75],110,211);
 for(let i=0;i<11400;i++){
   const x=w*rnd(),y=h*rnd(),angle=1.51+.48*Math.cos(x*TAU/w*4+Math.cos(y*TAU/h)*2)+.82*(rnd()-.5);
   const len=5+rnd()*17,dx=len*Math.cos(angle),dy=len*Math.sin(angle);
   const c=['#381a159a','#eebf7f95','#64381cbe','#fce5a88f','#9258239f'][i%5];
   stroke(g,x,y,dx,dy,c,.53+rnd()*.95);
   stroke(d,x,y,dx,dy,i%2?'#d8f60083':'#40ca0082',1);
 }
 return finish(.041,2,1);
}
function compound(){
 const rnd=random(7862),image=sheet(512,224),data=sheet(512,224);
 const g=image.getContext('2d'),d=data.getContext('2d');
 g.fillStyle='#100d10';g.fillRect(0,0,512,224);
 d.fillStyle='#18c200';d.fillRect(0,0,512,224);
 for(let j=0;j<=32;j++)for(let i=-1;i<=64;i++){
   const x=(i+(j%2)*.5)*8,y=j*7,v=rnd();
   for(const ctx of [g,d]){
     ctx.beginPath();
     for(let k=0;k<6;k++){
       const a=(k+.5)*PI/3;
       ctx.lineTo(x+4.42*Math.cos(a),y+4.42*Math.sin(a));
     }
     ctx.closePath();
     const grad=ctx.createRadialGradient(x-.8,y-1,0,x,y,4.3);
     const stops=ctx===g?[v>.55?'#635548':'#524751',v>.7?'#473833':'#3f3231','#1b1515']:['#f06700','#a68400','#279d00'];
     stops.forEach((c,n)=>grad.addColorStop(n/2,c));
     ctx.fillStyle=grad;ctx.fill();
   }
 }
 const rough=texture(data,2,1,false);
 return {map:texture(image,2,1,true),bumpMap:rough,roughnessMap:rough,bumpScale:.015};
}
export function beeTextures(){
 return cache??={shell:shell(),plates:plates(),pile:pile(),eye:compound()};
}

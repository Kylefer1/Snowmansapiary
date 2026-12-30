/* Snowman's Apiary | Kyle Fer
 * Wax at inspection distance. The 2D guide and selection grid keep their
 * original coordinates. HD gives each hexagon its own area on a shared
 * material atlas, so a larger screen never needs a frame-sized 20K image. */
import * as T from './vendor/three-0.170.0.min.js';
import {random,clamp,sheet} from './hive-art.js';
const TAU=2*Math.PI;
const edge=21, extent=46, across=4, wrap=12;
const palettes=[
 ['#e0b674','#c48a47','#88572e'],['#e0b074','#b77b3b','#855228'],
 ['#cd995c','#b07137','#71421c'],['#e9be81','#c88c4e','#975c2c'],
 ['#e3b678','#bb7b42','#784521'],['#fff4d8','#ecd2a4','#b08c5b'],
 ['#ffeac7','#e9c189','#a67d4d'],['#472515','#2c1509','#1b0c06'],
 ['#552b16','#311909','#190904'],['#855333','#552a13','#230e06'],
 ['#613015','#401e0e','#1b0c06'],['#f2ac3b','#cf7a1e','#73300c'],
 ['#4b2a16','#79411f','#a56938'],['#512916','#744326','#ac7740'],
 ['#61361b','#763c19','#9a642d'],['#492313','#311609','#210d06']
];
function paintTile(g,id,side){
 const rnd=random(4319+id*14538),dented=id>=12&&id<15,honey=id===5||id===6;
 const closed=id<7||dented,colors=palettes[id];
 const disk=(x,y,a,b,angle,color)=>{
   g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);g.fillStyle=color;g.fill();
 };
 const radial=(x,y,r,tones)=>{
   const gradient=g.createRadialGradient(x,y,.15,0,0,r);
   tones.forEach((tone,i)=>gradient.addColorStop(i/(tones.length-1),tone));return gradient;
 };
 function hex(radius,sag,variance){
   g.beginPath();
   for(let j=0;j<6;j++){
     const a=(j+.5)*TAU/6,b=a+TAU/6;
     const start=[radius*Math.cos(a),radius*Math.sin(a)],end=[radius*Math.cos(b),radius*Math.sin(b)];
     if(!j)g.moveTo(...start);
     for(let n=1;n<=32;n++){
       const t=n/32,d=(sag*Math.sin(t*Math.PI)+(rnd()-.5)*variance);
       g.lineTo(start[0]*(1-t)+end[0]*t+d*Math.cos((a+b)*.5),start[1]*(1-t)+end[1]*t+d*Math.sin((a+b)*.5));
     }
   }
   g.closePath();
 }
 function band(r,sag,color,w,grain=.3){
   hex(r,sag,grain);g.lineWidth=w;g.strokeStyle=color;g.stroke();
 }
 g.save();
 g.translate((id%4+.5)*side,(Math.floor(id/4)+.5)*side);
 g.scale(side/extent,side/extent);
 g.beginPath();g.rect(-23,-23,46,46);g.clip();
 g.lineJoin='round';g.lineCap='round';
 g.fillStyle=radial(dented?0:-2.5,dented?0:-3,20,colors);g.fillRect(-23,-23,46,46);
 // Small overlapping flakes of kneaded wax. The inner ends of open
 // cells are darker, with a faint three-facet floor visible in the light.
 if(closed||id===11){
   for(let j=0;j<720;j++){
     const x=38*(rnd()-.5),y=38*(rnd()-.5),k=.13+rnd()**2*1.82;
     disk(x,y,k,k*(.23+rnd()*.69),TAU*rnd(),rnd()<.53?'#fff6dd19':'#48200911');
   }
   for(let j=0;j<360;j++){
     const x=38*(rnd()-.5),y=38*(rnd()-.5),a=rnd()*TAU,k=.18+1.91*rnd();
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.4*Math.sin(a),y-.38,x+k*Math.cos(a),y+k*Math.sin(a));
     g.lineWidth=.06+.12*rnd();g.strokeStyle=rnd()<.5?'#ffefd72a':'#6a371627';g.stroke();
   }
   // Pores in the tan brood caps are minute. They are visually distinct
   // from the irregular torn openings in the foulbrood exercise.
   for(let j=0;j<(honey?95:320);j++){
     const x=(rnd()-.5)*35,y=(rnd()-.5)*39,b=.036+.24*rnd()**2;
     disk(x,y+b*.53,b*1.46,b*1.08,0,'#fff3b946');
     disk(x,y,b*1.15,b,0,honey?'#8961433a':'#35170366');
   }
 }else{
   for(let n=0;n<3;n++){
     g.rotate(TAU/3);
     g.beginPath();g.moveTo(1,-.27);g.lineTo(-11,-17);g.lineTo(12,-18);g.closePath();
     g.fillStyle=['#e8a7400d','#1d08064a','#82482a22'][n];g.fill();
     g.strokeStyle='#d8863917';g.lineWidth=.27;g.stroke();
   }
   for(let j=0;j<78;j++){
     const a=rnd()*TAU,r=13*Math.sqrt(rnd());
     disk(r*Math.cos(a),r*Math.sin(a),.05+.32*rnd(),.18,a,'#eda13c13');
   }
   if(id===9){
     disk(0,0,12,12,.15,radial(-2,-2,12,['#886044','#744726','#2a1008']));
     for(let j=0;j<8;j++){
       const a=TAU*rnd(),r=9+3*rnd();
       disk(r*Math.cos(a),r*Math.sin(a),.31,.1+rnd()*.65,a,'#fff4cf54');
     }
   }
 }
 // Warm, translucent-looking layers at the lip. Rings are irregular to
 // keep the meeting lines of neighboring cells from looking machined.
 hex(18.3,.4,.23);
 g.strokeStyle=closed?'#5f2e136b':'#170b06bc';g.lineWidth=2.63;g.stroke();
 band(18.67,.28,'#f0a33e55',.94);
 band(19.28,.21,'#a05b25',2.34);
 band(19.57,.16,honey?'#edd09b':'#d99548',1.74);
 band(19.94,.05,honey?'#fff0c399':'#ffde7999',.75);
 band(20.12,.04,'#fff0ca97',.24,.16);
 band(20.79,0,'#82431975',.48,.18);
 for(let j=0;j<335;j++){
   const a=(.5+Math.floor(6*rnd()))*TAU/6,b=a+TAU/6;
   const p=rnd(),rad=17.4+rnd()*3.57;
   const x=rad*((1-p)*Math.cos(a)+p*Math.cos(b)),y=rad*((1-p)*Math.sin(a)+p*Math.sin(b));
   disk(x,y,.11+.54*rnd(),.043+.14*rnd(),a+2.05+.46*(rnd()-.5),rnd()<.5?'#ffebaa70':'#6e340f51');
 }
 if(dented&&id!==14){
   const size=id===12?4.45:2.74;
   g.beginPath();
   for(let i=0;i<98;i++){
     const a=i*TAU/98,r=size*(.95+.093*Math.cos(5*a+.8)+.085*Math.sin(9*a)+.14*rnd()+.055*Math.cos(17*a));
     g.lineTo(Math.cos(a)*r,Math.sin(a)*r*1.09);
   }
   g.closePath();g.lineWidth=.87;g.strokeStyle='#d09652';g.stroke();
   g.lineWidth=.48;g.strokeStyle='#51260c';g.stroke();
   g.fillStyle=radial(.23,1,size*1.14,['#271008','#180903','#371609']);g.fill();
   for(let i=0;i<58;i++){
     const a=TAU*rnd(),r=size*(.92+.34*rnd());
     disk(Math.cos(a)*r,Math.sin(a)*r*1.09,.04+.23*rnd(),.14+.15*rnd(),a,rnd()<.5?'#532c18a8':'#fbd9908c');
   }
 }
 g.restore();
}

let shared=null;
function surface(){
 if(shared)return shared;
 // The same two maps are kept across frame swaps. A single 1536 atlas
 // gives ~304 pixels per cell instead of the original 36 across.
 const side=384,atlas=sheet(side*across,side*across),g=atlas.getContext('2d');
 for(let i=0;i<16;i++)paintTile(g,i,side);
 const wax=new T.CanvasTexture(atlas);wax.colorSpace=T.SRGBColorSpace;
 wax.name='Shared close-up wax';wax.anisotropy=2;
 // A seamless grain at three scales catches small changes in light.
 const m=512,grain=new Uint8Array(m*m),rnd=random(8602);
 const lattice=Float32Array.from({length:m*m},()=>rnd()-.5);
 const at=(x,y)=>lattice[(y&(m-1))*m+(x&(m-1))];
 const sample=(x,y,stride)=>{
   const u=x%stride/stride,v=y%stride/stride;
   x-=x%stride;y-=y%stride;
   const a=(1-u)*at(x,y)+u*at(x+stride,y);
   const b=(1-u)*at(x,y+stride)+u*at(x+stride,y+stride);
   return (1-v)*a+v*b;
 };
 for(let y=0;y<m;y++)for(let x=0;x<m;x++)
   grain[y*m+x]=128+83*at(x,y)+63*sample(x,y,4)+69*sample(x,y,16);
 const relief=new T.DataTexture(grain,m,m,T.RedFormat);
 relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.repeat.set(2,2);
 relief.generateMipmaps=true;relief.minFilter=T.LinearMipmapLinearFilter;
 relief.magFilter=T.LinearFilter;relief.needsUpdate=true;
 shared=new T.MeshStandardMaterial({map:wax,bumpMap:relief,bumpScale:.00087,roughness:.67,vertexColors:true});
 shared.name='Inspection wax';shared.userData.keepOnFrameChange=true;
 return shared;
}
function section(spot,rng){
 if(spot.sign==='afb')return 12+spot.variant;
 if(spot.sign)return 15;
 switch(spot.what){
 case 0:return 10;
 case 1:return 9;
 case 2:return Math.floor(5*rng());
 case 3:return 11;
 case 4:return rng()<.5?5:6;
 default:return rng()<.5?7:8;
 }
}
// Two samples per corner soften the inner edges. The outer hexes still
// tessellate exactly. Rims, cappings and recesses share one indexed mesh.
export function closeComb(spots,width,height){
 const list=spots.filter(s=>s.u>-.01&&s.u<1.01&&s.v>-.027&&s.v<1.027);
 const layers=6,count=list.length*(wrap*layers+1);
 const pos=new Float32Array(count*3),norm=new Float32Array(count*3),tints=new Float32Array(count*3),uv=new Float32Array(count*2);
 const ix=new Uint32Array(list.length*wrap*3*(2*layers-1));
 const corners=Array.from({length:6},(_,i)=>{const a=(i+.5)*TAU/6;return [Math.cos(a),Math.sin(a)];});
 let n=0,ni=0;
 for(const s of list){
   const {u,v,what,sign,variant}=s,first=n;
   const rng=random((53*Math.round(v*768/31.5)+Math.round(u*1792/(21*Math.sqrt(3)))+1)*3817);
   const id=section(s,rng),turn=Math.floor(rng()*6)*TAU/6,cs=Math.cos(turn),sn=Math.sin(turn);
   const hx=id%across+.5,hy=Math.floor(id/across)+.5;
   const hue=.88+.18*rng(),amber=.9+.12*rng();
   const vertex=(x,y,z,nx,ny,brightness)=>{
     const i=n*3,j=n*2;
     pos[i]=(clamp(u+x/1792,0,1)-.5)*width;pos[i+1]=(.5-clamp(v+y/768,0,1))*height;pos[i+2]=z;
     norm[i]=nx;norm[i+1]=-ny;norm[i+2]=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
     uv[j]=(hx+(x*cs-y*sn)/extent)/across;uv[j+1]=1-(hy+(x*sn+y*cs)/extent)/across;
     tints[i]=brightness*hue;tints[i+1]=brightness*hue*amber;tints[i+2]=brightness*hue*amber*.93;
     n++;
   };
   const ring=(r,z,slope,shade,round)=>{
     for(let i=0;i<6;i++){
       const [a,b]=corners[i];
       for(const d of [-1,1]){
         const [c,e]=corners[(i+6+d)%6];
         const x=a+(c-a)*round,y=b+(e-b)*round;
         const delta=round?(rng()-.5)*.39:0;
         const az=(i+.5+d*.33)*TAU/6;
         vertex(x*(r+delta),y*(r+delta),z+(rng()-.5)*.00084,
           slope*Math.cos(az),slope*Math.sin(az),shade+rng()*.065);
       }
     }
   };
   const top=.0767+.002*rng();let center=.063;
   ring(edge,.069,.13,.83,0);ring(20.32,top,.58,1,.023);ring(19.34,top+.0009,-.26,1.06,.065);
   if(sign==='afb'){
     ring(17.81,top-.002,-.31,1.04,.079);
     ring(11,top-.005,-.34,1,.097);
     ring(variant===0?5:3.15,top-.007,-.21,.89,.1);
     center=variant===2?top-.008:.063;
   }else if(what===2||what===4){
     const lift=(what===2?.0048:.0021)*(.76+.4*rng());
     ring(17.64,top-.0019,.11,.91,.069);
     ring(12.7,top+lift*.45,.32,1,.1);
     ring(5.1,top+lift,.13,1,.15);
     center=top+lift+.00032;
   }else{
     center=what===3?.0698:.063;
     ring(18.1,top-.0029,-.81,.92,.096);
     ring(16.76,center+.00072,-.54,.62,.12);
     ring(10.83,center,-.05,.95,.15);
   }
   vertex(0,0,center,0,0,1);
   for(let j=0;j<wrap;j++){
     let p=first+j,q=first+(j+1)%wrap;
     for(let i=1;i<layers;i++){
       ix[ni++]=p;ix[ni++]=p+wrap;ix[ni++]=q;
       ix[ni++]=q;ix[ni++]=p+wrap;ix[ni++]=q+wrap;
       p+=wrap;q+=wrap;
     }
     ix[ni++]=p;ix[ni++]=n-1;ix[ni++]=q;
   }
 }
 const geo=new T.BufferGeometry();
 for(const [key,a,stride] of [['position',pos,3],['normal',norm,3],['color',tints,3],['uv',uv,2]])
   geo.setAttribute(key,new T.BufferAttribute(a,stride));
 geo.setIndex(new T.BufferAttribute(ix,1));geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,surface());mesh.receiveShadow=true;mesh.name='Macro comb';
 return mesh;
}

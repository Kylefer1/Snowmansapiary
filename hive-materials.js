/* HD hive materials · Kyle Fer · Snowman's Apiary */
import * as T from './vendor/three-0.170.0.min.js';
import {clamp,random,sheet} from './hive-art.js';

const TAU=Math.PI*2;
// Round the edges of each board in world units. The grain follows the long
// axis of each face and varies across planks that share one texture.
function boardGeometry(item,rng,metal){
 const dims=item.scale.toArray(),hx=dims[0]/2,hy=dims[1]/2,hz=dims[2]/2;
 const radius=Math.min(.022,hx*.29,hy*.27,hz*.29);
 const geo=new T.BoxGeometry(1,1,1,5,5,5),{position,normal,uv}=geo.attributes;
 const p=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();
 const offU=rng()*.18,offV=rng()*.54;
 for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i);
   n.fromBufferAttribute(normal,i);
   const axis=n.x?0:n.y?1:2;
   const surface=p.toArray().map((f,j)=>{
     const r=radius/dims[j];
     if(Math.abs(f)>.45)return f;
     return (.5-r*(Math.abs(f)>.2?.38:1))*Math.sign(f);
   });
   const fixed=surface.map((f,j)=>clamp(f,-.5+radius/dims[j],.5-radius/dims[j]));
   c.fromArray(fixed);p.fromArray(surface);
   n.subVectors(p,c).multiply(item.scale).normalize();
   p.copy(n).multiplyScalar(radius).divide(item.scale).add(c);
   position.setXYZ(i,p.x,p.y,p.z);
   // The mesh retains its nonuniform scale, so transform normals back here.
   n.multiply(item.scale).normalize();normal.setXYZ(i,n.x,n.y,n.z);
   const a=axis===0?2:0,b=axis===1?2:1;
   const [u,v]=dims[a]>dims[b]?[a,b]:[b,a];
   const size=metal?1.55:5.4;
   uv.setXY(i,offU+(.5+surface[u])*dims[u]/size,offV+(.5+surface[v])*dims[v]/size);
 }
 geo.computeBoundingSphere();return geo;
}

function surfaceNoise(type){
 const metal=type==='zinc',side=metal?384:256;
 const cnv=sheet(side,side),ctx=cnv.getContext('2d'),rng=random(433);
 const pixels=ctx.createImageData(side,side);
 for(let j=0;j<side;j++){
   const scratch=rng()*16;
   for(let i=0;i<side;i++){
     const k=(j*side+i)*4;
     const intensity=metal?169+scratch+rng()*47:90+rng()*155;
     pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=intensity;
     pixels.data[k+3]=255;
   }
 }
 ctx.putImageData(pixels,0,0);
 if(metal){
   for(let i=0;i<3800;i++){
     const x=rng()*side,y=rng()*side,d=2+rng()*10;
     ctx.fillStyle=rng()>.5?'#63697329':'#ffffff4d';
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d,y+rng()*6);ctx.lineTo(x+rng()*d,y+5+rng()*8);ctx.fill();
   }
 }
 const tex=new T.CanvasTexture(cnv);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 if(metal)tex.colorSpace=T.SRGBColorSpace;
 return tex;
}
export function hiveSurfaces(assembly,lifted,palette,woodSource,wake){
 // A separate source keeps the illustrated grain intact when HD is turned off.
 const pairs=[],rng=random(121),wood=new T.CanvasTexture(woodSource.image),zinc=surfaceNoise('zinc');
 wood.colorSpace=T.SRGBColorSpace;wood.anisotropy=woodSource.anisotropy;
 wood.wrapS=wood.wrapT=T.MirroredRepeatWrapping;
 wood.needsUpdate=true;
 const tones={fir:0xfff4db,pale:0xfffdf1,ochre:0xe7a443,deep:0x965e36,base:0x8f765b};
 const mapped=new Map();
 for(const [key,color] of Object.entries(tones)){
   mapped.set(palette[key],new T.MeshStandardMaterial({color,map:wood,bumpMap:wood,bumpScale:.028,roughness:.71}));
 }
 for(const key of ['zinc','cap','pinMat']){
   const color=key==='pinMat'?0x999690:key==='cap'?0xeef3f5:0xc6d2de;
   mapped.set(palette[key],new T.MeshStandardMaterial({color,map:zinc,bumpMap:zinc,bumpScale:.009,metalness:.34,roughness:.41}));
 }
 for(const root of [assembly,lifted])root.traverse(item=>{
   if(!item.isMesh||!mapped.has(item.material)||item.isInstancedMesh)return;
   const classic=item.material,detail=mapped.get(classic);
   const geometry=classic===palette.pinMat?new T.SphereGeometry(.56,10,6):boardGeometry(item,rng,detail.map===zinc);
   pairs.push({item,classic,oldGeo:item.geometry,detail,geometry});
 });
 const img=new Image();
 img.onload=()=>{wood.image=img;wood.needsUpdate=true;wake();};
 img.src='hive-hd/wood.webp';
 return on=>{
   for(const {item,classic,oldGeo,detail,geometry} of pairs){
     item.material=on?detail:classic;item.geometry=on?geometry:oldGeo;
   }
 };
}

export {closeComb as combRelief} from './hive-wax.js?v=health1';

export function prairieScene(wake){
 const images={};
 return (canvas,width,height,winter,studio)=>{
   const key=winter?'winter':'summer';
   let image=images[key];
   if(!studio&&!image){
     image=images[key]=new Image();image.onload=wake;image.src='hive-hd/'+key+'.webp';
   }
   if(!studio&&!image.naturalWidth)return false;
   const w=canvas.width=width,h=canvas.height=height,ctx=canvas.getContext('2d');
   if(studio){
     const g=ctx.createRadialGradient(w*.39,h*.4,0,w*.43,h*.49,Math.max(w,h)*.68);
     g.addColorStop(0,'#6b5432');g.addColorStop(.41,'#403323');g.addColorStop(.8,'#191810');g.addColorStop(1,'#0f100a');
     ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
     const rng=random(974);
     for(let k=0;k<94;k++){
       const x=rng()*w,y=rng()*h,rad=.007*h+.079*h*rng();
       const light=ctx.createRadialGradient(x,y,.01,x,y,rad);
       light.addColorStop(0,'#fae2a60b');light.addColorStop(.84,'#fde1ad08');light.addColorStop(1,'#ffca6d00');
       ctx.fillStyle=light;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);
     }
   }else{
     const scale=Math.max(w/image.width,h/image.height);
     ctx.drawImage(image,(w-image.width*scale)/2,(h-image.height*scale)*.43,image.width*scale,image.height*scale);
   }
   const vignette=ctx.createRadialGradient(w*.5,h*.42,h*.1,w*.5,h*.41,Math.hypot(w,h)*.61);
   vignette.addColorStop(0,'#100b0200');vignette.addColorStop(.61,'#160e0310');vignette.addColorStop(1,'#0f0a0575');
   ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
   return true;
 };
}

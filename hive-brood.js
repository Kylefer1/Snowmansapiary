/* Small three-dimensional details for the teaching patches of comb. */
import * as T from './vendor/three-0.170.0.min.js';
import {random} from './hive-art.js';
import {profile,inks} from './hive-health.js?v=health1';

export function broodSurface(spots,width,height){
  const rng=random(4462);
  const group=new T.Group(),signs=[],pollen=[],larvae=[],eggs=[];
  // The HD surface and the illustrated view share cell identities.
  for(const spot of spots){
    const {u,v,what,sign}=spot;
    if(u<.011||u>.989||v<.024||v>.976)continue;
    const px=(u-.5)*width,py=(.5-v)*height;
    if(sign&&sign!=='afb')signs.push(spot);
    else if(what===0||what===1)(what===0?eggs:larvae).push([px,py]);
    else if(what===3){
      const color=[0xd17721,0xe68c21,0xf2b025,0xec8c12,0xa84e14,0x9b4c20,0xce5415][Math.floor(7*rng())];
      for(let j=0;j<12;j++){
        const a=j*2.3999,rad=Math.sqrt(rng())*.024;
        pollen.push([px+rad*Math.cos(a),py+rad*Math.sin(a),color]);
      }
    }
  }
  const transform=new T.Object3D(),tone=new T.Color();
  const batch=(geo,mat,items,pose)=>{
    const mesh=new T.InstancedMesh(geo,mat,items.length);
    items.forEach((item,i)=>{
      transform.rotation.set(0,0,0);
      pose(transform,item,i,mesh);
      transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);
    });
    mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);
  };
  const white=new T.MeshStandardMaterial({color:0xfff3ce,roughness:.31});
  batch(new T.SphereGeometry(1,16,12),white,eggs,(o,[x,y])=>{
    o.position.set(x,y,.069);o.scale.set(.0045,.014,.0046);o.rotation.z=.27+.53*rng();
  });
  const control=Array.from({length:13},(_,i)=>{
    const a=i*.425;
    return new T.Vector3(Math.cos(a)*.016,Math.sin(a)*.016,.00125*Math.cos(a));
  });
  const sides=14,larva=new T.TubeGeometry(new T.CatmullRomCurve3(control),60,.0092,sides,false);
  const pos=larva.attributes.position;
  for(let i=0;i<pos.count;i++){
    const n=Math.floor(i/(sides+1)),t=n/60;
    const p=new T.Vector3().fromBufferAttribute(pos,i);
    const center=larva.parameters.path.getPointAt(t);
    const r=Math.min(1,Math.sqrt(Math.min(t,1-t)*11))*(.962+.06*Math.cos(n*Math.PI*.4));
    p.sub(center).multiplyScalar(r).add(center);pos.setXYZ(i,p.x,p.y,p.z);
  }
  larva.computeVertexNormals();
  batch(larva,white,larvae,(o,[x,y])=>{
    o.position.set(x,y,.072);o.scale.setScalar(.76+rng()*.36);o.rotation.z=rng()*2*Math.PI;
  });
  batch(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.91}),pollen,(o,[x,y,color],i,m)=>{
    o.position.set(x,y,.071+rng()*.0024);
    o.scale.set(.0027+rng()*.0042,.0031+rng()*.0049,.0013+rng()*.0024);
    o.rotation.set(rng()*.5,rng()*.3,rng()*Math.PI);
    m.setColorAt(i,tone.set(color).multiplyScalar(.72+rng()*.55));
  });
  addClinicalModels(group,signs,width,height);
  return {group};
}

// 1 drawing unit corresponds to one pixel on the 1792-wide comb atlas.
// Each group of specimens shares a shape, material and a single draw call.
function addClinicalModels(group,signs,width,height){
 if(!signs.length)return;
 const unit=width/1792,n=48,k=22,align=new T.Object3D();
 const attr=(mesh,name,a)=>mesh.setAttribute(name,new T.Float32BufferAttribute(a,3));
 for(const variant of [0,1,2]){
   const cells=signs.filter(s=>s.variant===variant);
   if(!cells.length)continue;
   const {sign}=cells[0],chalk=sign==='chalkbrood',sac=sign==='sacbrood';
   const [shadow,light]=inks[sign][variant].map(c=>new T.Color(c));
   const pos=[],colors=[],ix=[],rnd=random(34+variant);
   const ink=new T.Color(),head=new T.Color(0x592718);
   for(let i=0;i<=n;i++){
     const t=i/n,[x,y,z,r]=profile(sign,t,variant);
     const [ax,ay]=profile(sign,Math.max(0,t-.01),variant),[bx,by]=profile(sign,Math.min(1,t+.01),variant);
     const len=Math.hypot(bx-ax,by-ay),dx=Math.abs(by-ay)/len,dy=(bx-ax)/len*(chalk?1:-1);
     for(let j=0;j<k;j++){
       const a=j/k*Math.PI*2,rough=chalk?.85+.15*rnd()+.08*Math.cos(4*a+8*t):1;
       const side=rough*r*Math.cos(a),elevation=r*(chalk?.67:.73)*Math.sin(a)*rough;
       pos.push(x+side*dx,-y+side*dy,z+elevation);
       const lightness=chalk?.6+.4*rnd():.79+.13*Math.cos(57*t)+.053*rnd();
       ink.copy(shadow).lerp(light,lightness);
       if(sac)ink.lerp(head,Math.min(1,Math.max(0,(t-.68)*6)));
       else if(!chalk)ink.lerp(head,.16*Math.cos(a+5*t)+.16);
       colors.push(ink.r,ink.g,ink.b);
       if(i<n){
         const p=i*k+j,q=i*k+(j+1)%k;
         if(chalk)ix.push(p,q,p+k,p+k,q,q+k);
         else ix.push(p,p+k,q,p+k,q+k,q);
       }
     }
   }
   const geo=new T.BufferGeometry();
   attr(geo,'position',pos);attr(geo,'color',colors);geo.setIndex(ix);geo.computeVertexNormals();
   const mat=new T.MeshStandardMaterial({roughness:chalk?.97:sac?.31:.61,vertexColors:true});
   const batch=new T.InstancedMesh(geo,mat,cells.length);
   batch.name='Teaching cells / '+sign;
   cells.forEach(({u,v,tilt},i)=>{
     align.position.set((u-.5)*width,(.5-v)*height,.063);
     align.rotation.z=-tilt;align.scale.setScalar(unit);
     align.updateMatrix();batch.setMatrixAt(i,align.matrix);
   });
   batch.computeBoundingSphere();group.add(batch);
 }
}

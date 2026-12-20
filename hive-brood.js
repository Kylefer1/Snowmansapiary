/* Small three-dimensional details for the teaching patches of comb. */
import * as T from './vendor/three-0.170.0.min.js';
import {random,sheet} from './hive-art.js';

export function broodSurface(spots,source,width,height){
  const rng=random(4462),canvas=sheet(1792,768),g=canvas.getContext('2d');
  g.drawImage(source,0,0);
  const group=new T.Group(),pollen=[],larvae=[],eggs=[];
  // Use a separate backing for HD. The original drawing remains the
  // illustrated option and the cell IDs are shared by all three views.
  for(const {u,v,what} of spots){
    if(u<.011||u>.989||v<.024||v>.976)continue;
    const x=u*1792,y=v*768;
    const px=(u-.5)*width,py=(.5-v)*height;
    g.save();g.beginPath();
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3;
      g.lineTo(x+Math.cos(a)*18.42,y+Math.sin(a)*18.42);
    }
    g.closePath();g.clip();
    if(what===0||what===1){
      const shade=g.createRadialGradient(x-2,y+4,2,x,y,19);
      shade.addColorStop(0,what===0?'#512d13':'#95623f');
      shade.addColorStop(1,'#271307');
      g.fillStyle=shade;g.fillRect(x-20,y-20,40,40);
      (what===0?eggs:larvae).push([px,py]);
    }else if(what===3){
      const color=[0xd17721,0xe68c21,0xf2b025,0xec8c12,0xa84e14,0x9b4c20,0xce5415][Math.floor(7*rng())];
      for(let j=0;j<12;j++){
        const a=j*2.3999,rad=Math.sqrt(rng())*.024;
        pollen.push([px+rad*Math.cos(a),py+rad*Math.sin(a),color]);
      }
    }else if(what===4||what===2){
      for(let k=0;k<50;k++){
        const a=rng()*6.28,r=17*Math.sqrt(rng());
        g.fillStyle=rng()>.59?'#67280022':'#ffefc334';
        g.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r,.35+2*rng(),.45+2*rng());
      }
    }
    g.restore();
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
  batch(new T.SphereGeometry(1,10,8),white,eggs,(o,[x,y])=>{
    o.position.set(x,y,.069);o.scale.set(.0045,.014,.0046);o.rotation.z=.27+.53*rng();
  });
  const control=Array.from({length:13},(_,i)=>{
    const a=i*.425;
    return new T.Vector3(Math.cos(a)*.016,Math.sin(a)*.016,.00125*Math.cos(a));
  });
  const larva=new T.TubeGeometry(new T.CatmullRomCurve3(control),60,.0092,8,false);
  const pos=larva.attributes.position;
  for(let i=0;i<pos.count;i++){
    const n=Math.floor(i/9),t=n/60;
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
  return {group,canvas};
}

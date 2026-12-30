// Original generic fly in millimetres for the hive rim and the field lens.
// One moving wing on each side, with the same arched membrane under its veins.
import * as T from '../vendor/three-0.170.0.min.js';
import {beeTextures} from '../hive-textures.js?v=1';
import {random} from '../hive-art.js';

export function visitorFly(parent,study=false){
  const root=new T.Group();parent.add(root);root.visible=false;
  const mat=(color,details)=>new T.MeshStandardMaterial({color,roughness:.61,...details});
  const skin=mat(0x235754,{metalness:.25,roughness:.42});
  const band=mat(0x12383a,{metalness:.21,roughness:.4}),crest=mat(0x497274);
  const leg=mat(0x2a2020),hair=[],dots=mat(0x937661),wings=[];
  const facets=study?beeTextures().eye:null;
  const eye=mat(study?0xff7261:0x993933,{...facets,roughness:.43});
  if(study)eye.color.multiplyScalar(3.4);
  const gauze=mat(0xc4eeef,{metalness:.06,roughness:.24,opacity:.38,transparent:true,depthWrite:false,side:T.DoubleSide});
  gauze.forceSinglePass=true;
  const vein=new T.LineBasicMaterial({color:0x554635,opacity:.65,transparent:true,depthWrite:false});
  const geo=new T.SphereGeometry(1,study?32:12,study?24:8),rod=new T.CylinderGeometry(.67,1,1,study?8:5);
  function place(geometry,m,x,y,z){
    const o=new T.Mesh(geometry,m);root.add(o);o.position.set(x,y,z);return o;
  }
  const oval=(m,x,y,z,a,b,c)=>{
    const o=place(geo,m,x,y,z);o.scale.set(a,b,c);return o;
  };
  const limb=(a,b,r,m=leg)=>{
    const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p);
    const o=place(rod,m,0,0,0);o.position.copy(p).addScaledVector(d,.5);
    o.scale.set(r,d.length()+.02,r);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  };
  const rng=random(134);
  function nap(x,y,z,a,b,c,count){
    if(!study)return;
    for(let i=0;i<count;i++){
      const u=rng()*Math.PI*2,h=rng(),r=Math.sqrt(1-h*h);
      const dx=Math.sin(u)*r,dz=Math.cos(u)*r;
      const l=.065+rng()*.15,base=[x+a*dx,y+b*h,z+c*dz];
      hair.push(...base,base[0]+l*dx,base[1]+l*h,base[2]+l*(dz-.44));
    }
  }
  // Slightly stepped, overlapping abdominal plates and a bristly thorax.
  oval(band,0,-.035,-1.33,.96,.87,1.62);
  for(let i=0;i<4;i++){
    const r=[1.005,.987,.901,.724][i];
    oval(i%2?skin:band,0,-.01,-.85-i*.476,r,r*.92,.674);
  }
  oval(skin,0,0,.52,1.115,1.13,1.21);
  oval(leg,0,.09,2,.99,.88,.77);
  nap(0,-.035,-1.33,1,.87,1.62,220);nap(0,0,.52,1.115,1.13,1.21,480);
  for(const side of [-1,1]){
    const x=side;
    oval(eye,x*.58,.25,2.25,.557,.755,.605).rotation.z=-x*.15;
    if(study){
      oval(crest,x*.217,1.068,.56,.067,.076,.512);
      oval(leg,x*.144,.14,2.76,.096,.143,.087);
      limb([x*.144,.22,2.76],[x*.31,.48,2.99],.022);
      oval(dots,x*.114,-.384,2.56,.143,.114,.148);
    }
    for(let i=0;i<3;i++){
      const z=1.18-i*.87,spread=(1-i),k=i===1?1:0;
      const a=[x*.61,-.431,z],b=[x*(1.5+.27*k),-.39,z+.45*spread];
      const c=[x*(2.06+.23*k),-1.46,z+.84*spread],d=[x*(2.39+.33*k),-1.6,z+1.18*spread];
      limb(a,b,.11);limb(b,c,.073);limb(c,d,.054);
      if(study){
        oval(leg,...b,.091,.098,.093);
        for(let j=1;j<7;j++){
          const u=j/8,base=c.map((v,k)=>b[k]+(v-b[k])*u);
          hair.push(...base,base[0]+x*.157,base[1]-.066,base[2]-.07);
        }
      }
    }
    const wing=new T.Group();root.add(wing);wings.push(wing);
    wing.position.set(x*.56,.915,.95);
    const uv=(u,v)=>{
      const width=.833*Math.pow(Math.sin(u*Math.PI),.54)*(.65+u*.69);
      const dx=v*width;
      return [x*(u*2.47+dx*.862),.161*u+.083*(1-v*v)*Math.sin(u*Math.PI),-u*4.28+dx*.497];
    };
    const xyz=[],ix=[],rails=[],n=study?30:10;
    for(let i=0;i<=n;i++){
      for(let j=0;j<=4;j++){
        xyz.push(...uv(i/n,j*.5-1));
        if(i&&j){const q=i*5+j;ix.push(q-6,q-1,q-5,q-5,q-1,q)}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setIndex(ix);g.computeVertexNormals();
    const w=new T.Mesh(g,gauze);wing.add(w);w.renderOrder=1;
    const line=(...list)=>{
      for(let i=1;i<list.length;i++){
        const [a,b]=list[i-1],[c,d]=list[i],len=1+Math.floor((c-a)*n);
        const at=f=>uv(a+(c-a)*f,b+(d-b)*f);
        for(let j=0;j<len;j++)rails.push(...at(j/len),...at((j+1)/len));
      }
    };
    if(study){
      line([0,0],[1,0]);line([0,.97],[1,.97]);line([0,-.97],[1,-.97]);
      line([.04,.26],[.32,.49],[.58,.59],[.84,.95]);
      line([.09,-.38],[.43,-.42],[.71,-.51],[.91,-.97]);
      line([.22,.39],[.37,0],[.403,-.43],[.43,-.97]);
      line([.58,.59],[.621,0],[.652,-.49]);line([.71,0],[.876,.5],[.94,.97]);
      const wires=new T.BufferGeometry();wires.setAttribute('position',new T.Float32BufferAttribute(rails,3));
      const net=new T.LineSegments(wires,vein);net.renderOrder=2;wing.add(net);
    }
  }
  if(study){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(hair,3));
    root.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x2d2925,transparent:true,opacity:.52})));
  }
  return {root,flap(t){
    wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.064+(study?.033:.208)*Math.sin(t)));
  }};
}

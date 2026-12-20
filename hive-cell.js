/* Inside the Hive · worker development cutaway · Kyle Fer */
import * as T from './vendor/three-0.170.0.min.js';
import {clamp,random,sheet} from './hive-art.js';
import {larvaPose} from './hive-development.js?v=hd2';

const V=(...a)=>new T.Vector3(...a),PI=Math.PI;
export function lifeModel(){
  const root=new T.Group(),pupa=new T.Group(),larva=new T.Group(),cover=new T.Group();
  const mat=(color,roughness=.7)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
  const wax=mat(0xeeb358),warm=mat(0xb9742b),rim=mat(0xffd47d),shell=mat(0xf8e4bc,.43),pearl=mat(0xffefd7,.32);
  const eye=mat(0xe5d5bb,.33),bands=mat(0xf0d9b6),limb=mat(0xffeccb),wing=mat(0xfff1d7,.35);
  const grain=sheet(256,256),g=grain.getContext('2d'),rnd=random(72);
  g.fillStyle='#7c7c7c';g.fillRect(0,0,256,256);
  for(let i=0;i<9000;i++){
    g.fillStyle=rnd()>.5?'#eeeeee55':'#11111155';
    g.beginPath();g.arc(rnd()*256,rnd()*256,rnd()*2.5+.2,0,2*PI);g.fill();
  }
  const height=new T.CanvasTexture(grain);
  for(const m of [wax,warm,rim]){m.bumpMap=height;m.bumpScale=.017;}
  const sphere=new T.SphereGeometry(1,32,20),box=new T.BoxGeometry();
  function add(parent,shape,material,xyz=[0,0,0],size=[1,1,1]){
    const m=new T.Mesh(shape,material);
    m.position.set(...xyz);m.scale.set(...size);m.receiveShadow=m.castShadow=true;parent.add(m);
    return m;
  }
  function rod(parent,path,radius,material){
    const line=new T.CatmullRomCurve3(path.map(p=>V(...p)));
    return add(parent,new T.TubeGeometry(line,16,radius,8,false),material);
  }
  // Three rear facets and the two cut edges, viewed along the long axis of the cell.
  const waxRadius=1.22;
  for(let j=-1;j<2;j++){
    const a=PI+j*PI/3,y=Math.sin(a),z=Math.cos(a);
    const m=add(root,box,wax,[-.315,y*1.063,z*1.063],[3.85,waxRadius+.04,.109]);
    m.rotation.x=-a;
    const seam=add(root,box,rim,[1.57,y*1.07,z*1.07],[.096,waxRadius+.074,.148]);seam.rotation.x=-a;
  }
  for(const d of [-1,1]){
    const m=add(root,box,rim,[-.313,d*1.09,.351],[3.88,.09,.57]);
    m.rotation.x=-d*.1;
    add(root,box,warm,[-.33,d*1.09,-.607],[3.85,.138,.071]);
  }
  const end=add(root,new T.CylinderGeometry(1.235,1.25,.14,6),wax,[-2.205,0,0]);
  end.rotation.z=-PI/2;
  const egg=add(root,sphere,pearl,[-1.86,0,0],[.336,.081,.079]);
  root.add(larva,pupa,cover);
  // The larva changes continuously in size and posture as the day slider moves.
  const loop=120,around=18,verts=new Float32Array((loop+1)*around*3),indices=[];
  for(let i=0;i<loop;i++)for(let j=0;j<around;j++){
    const a=i*around+j,b=i*around+(j+1)%around;
    indices.push(a,b,a+around,b,b+around,a+around);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setIndex(indices);
  add(larva,geo,pearl);
  function grow(day){
    for(let i=0;i<=loop;i++){
      const t=i/loop,p=larvaPose(day,t),next=larvaPose(day,Math.min(1,t+.002)),last=larvaPose(day,Math.max(0,t-.002));
      const a=Math.atan2(next.y-last.y,next.x-last.x);
      for(let j=0;j<around;j++){
        const k=3*(i*around+j),theta=j*2*PI/around;
        verts[k]=p.x-Math.sin(a)*Math.sin(theta)*p.r;
        verts[k+1]=p.y+Math.cos(a)*Math.sin(theta)*p.r;
        verts[k+2]=Math.cos(theta)*p.r;
      }
    }
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  }
  for(let i=0;i<7;i++){
    const fullness=.38+.113*Math.sin(.4+i/6*PI);
    add(pupa,sphere,i%2?bands:shell,[-1.49+.203*i,0,0],[.275,fullness,fullness*.94]);
  }
  add(pupa,sphere,shell,[.151,0,0],[.55,.52,.54]);
  add(pupa,sphere,shell,[.922,.031,0],[.405,.456,.451]);
  for(const sign of [-1,1]){
    add(pupa,sphere,eye,[1,.101,sign*.356],[.229,.267,.155]).rotation.z=.29;
    rod(pupa,[[1.211,.114,.21*sign],[1.313,.006,.29*sign],[1.098,-.246,.307*sign],[.863,-.361,.274*sign]],.025,limb);
    for(let j=0;j<3;j++){
      const x=.453-j*.288;
      rod(pupa,[[x,-.24,.33*sign],[x+.13,-.459,(.435-j*.03)*sign],[x-.217,-.532,(.35-j*.06)*sign],[x-.71,-.525+j*.074,.23*sign]],.04,limb);
    }
    const bud=add(pupa,sphere,wing,[-.352,.205,.398*sign],[.806,.148,.075]);bud.rotation.z=.128;
    for(let j=0;j<3;j++)rod(pupa,[[.346,.267,.463*sign],[-.131,.231+j*.032,.475*sign],[-.931,.07+j*.06,.433*sign]],.007,bands);
    const stub=add(root,box,warm,[1.595,sign*1.017,.011],[.153,.271,1.21]);stub.visible=false;stub.name='broken cap';
  }
  const disk=add(cover,new T.CylinderGeometry(1.2,1.22,.14,6),warm,[1.589,0,0]);
  disk.rotation.z=-PI/2;
  add(cover,sphere,wax,[1.65,0,0],[.086,1.074,1.063]);
  function update(day){
    egg.visible=day<4;larva.visible=day>=4&&day<12;pupa.visible=day>=12;
    cover.visible=day>=9&&day<21;
    for(const m of root.children)if(m.name==='broken cap')m.visible=day===21;
    if(larva.visible)grow(day);
    egg.rotation.z=day*.24;egg.position.y=-(day-1)*.149;
    pupa.position.x=day===21?1.47:0;
    const color=clamp((day-16)/5,0,1);
    eye.color.set(0xeadbc7).lerp(new T.Color(0x843e45),clamp((day-13)/3,0,1)).lerp(new T.Color(0x201915),clamp((day-16)/2,0,1));
    shell.color.set(0xffefd3).lerp(new T.Color(0x7c532c),color);
    bands.color.set(0xe8c69b).lerp(new T.Color(0x341c12),color);
    limb.color.set(0xffecda).lerp(new T.Color(0x684021),color);
    wing.color.set(0xffeed9).lerp(new T.Color(0xcaab70),color);
  }
  return {root,update};
}

/* Snowman's Apiary · The prairie, hive stands and garden around the playfield */
import * as T from './vendor/three-0.170.0.min.js';
import {PI,TAU,paint,seeded,batches} from './apiary-models.js?v=1';

// This orthographic projection maps the ground and all airborne actors onto
// precisely the same 1100 x 600 coordinates as the original input and physics.
export const tilt=.4, sine=Math.sin(tilt), cosine=Math.cos(tilt);
export const depth=(y,height=0)=>(y-300+height*cosine)/sine;
const themes={
 SPRING:{sky:'#faffff',turf:0x91ae5d,shade:0x293927,stem:0x4c7e33,bloom:[0xfff7d1,0xd889cf,0xffca35,0xf8f4f9],sun:0xffead2},
 SUMMER:{sky:'#fff6eb',turf:0xa2aa50,shade:0x363727,stem:0x5e8229,bloom:[0xfbb523,0xffd72d,0xfff8da,0xf88030],sun:0xffdeb1},
 AUTUMN:{sky:'#ffdab6',turf:0xdf9d5d,shade:0x59322a,stem:0x8a6a34,bloom:[0xf56224,0xff9439,0xffbd2b,0xf95524],sun:0xffc588},
 WINTER:{sky:'#ffffff',turf:0xdce9f7,shade:0x626993,stem:0x755e4d,bloom:[0xca3530,0xffd943,0xdf5248,0xfffded],sun:0xfff5ef}
};

function meadow(winter){
 const random=seeded(95);
 // Seamless blades and crystals on an uneven mown field. Wrapping keeps the
 // texture small enough for a mobile GPU, even on an ultrawide screen.
 const result=paint(1536,1024,(ctx,w,h)=>{
  const data=ctx.createImageData(w,h);
  const sineRow=new Float32Array(w),cosRow=new Float32Array(w),wave=new Float32Array(w);
  for(let x=0;x<w;x++){
   sineRow[x]=Math.sin(x*TAU*4/w);cosRow[x]=Math.cos(x*TAU/w);wave[x]=Math.sin(x*TAU*11/w);
  }
  for(let y=0;y<h;y++){
   const p=TAU*y/h;
   const a=Math.cos(p*3),b=Math.sin(p*2),c=Math.sin(p*18),d=Math.sin(p*11);
   for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    const val=(winter?221:188)+(winter?7:20)*(random()-.5)+
     (winter?4:9)*(a*cosRow[x]+b*sineRow[x]+c*wave[x]*.32+d*cosRow[x]*.4+cosRow[x]*.92);
    data.data[i]=data.data[i+1]=data.data[i+2]=val;
    data.data[i+3]=255;
   }
  }
  ctx.putImageData(data,0,0);
  if(winter){
   ctx.fillStyle='rgba(255,255,255,.67)';
   for(let i=0;i<12000;i++)ctx.fillRect(random()*w,random()*h,1+random()*3,1);
  }else{
   for(let i=0;i<72000;i++){
    const x=random()*w,y=random()*h;
    ctx.strokeStyle=i%4===1?'rgba(23,40,16,.18)':i%4===2?'rgba(255,242,175,.25)':'rgba(255,255,248,.18)';
    ctx.lineWidth=.7+random()*1.7;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*8-2,y-2-random()*7);ctx.stroke();
   }
  }
 });
 result.wrapS=result.wrapT=T.RepeatWrapping;result.anisotropy=4;
 result.repeat.set(3,1.75);
 return result;
}

function sky(image,width,height,theme){
 return paint(2048,512,(c,w,h)=>{
  const horizon=112;
  const top=300-height/2;
  // Preserve the windmill, horizon and clouds in the original Kansas panorama.
  const cropHeight=image.height*(theme===themes.WINTER?.345:.385);
  const fullHeight=(horizon-top)*h/(194-top);
  c.fillStyle='#8cacca';c.fillRect(0,0,w,h);
  c.drawImage(image,0,0,image.width,cropHeight*(h/fullHeight),0,0,w,h);
  c.globalCompositeOperation='multiply';c.fillStyle=theme.sky;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-over';
  const g=c.createLinearGradient(0,h*.7,0,h);
  g.addColorStop(0,'rgba(255,237,206,0)');g.addColorStop(1,'rgba(255,237,206,.18)');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
}

function flowers(k){
 const {group,ball,rod}=k,root=group(),bud=group(root,0,26,0,-.05,.31,0);
 rod(root,0x406d2c,[0,0,0],[0,26,0],1.5);
 for(const s of [-1,1])ball(root,s===1?0x78a038:0x538c38,5*s,11+3*s,0,8,2.8,2.2,'soft','dot').rotation.z=s*.56;
 const petals=[];
 for(let i=0;i<11;i++){
  const a=i*TAU/11;
  const petal=ball(bud,0xffc321,Math.cos(a)*9,Math.sin(a)*9,0,6.4,2.94,1.6,'soft','dot');
  petal.rotation.z=a;petals.push(petal);
 }
 ball(bud,0x895022,0,0,2,6.1,6.1,2.58,'soft');
 ball(bud,0xf3aa33,0,0,4,3.9,3.9,1,'satin','dot');
 return {root,bud,pose(color){petals.forEach(p=>k.tint(p,color));}};
}

export function prairie(scene,k,images){
 const {part,group,box,rod,ball}=k;
 const field=new T.Mesh(new T.PlaneGeometry(3900,3700),new T.MeshPhongMaterial({shininess:2,specular:0x111111}));
 field.rotation.x=-PI/2;field.position.set(550,-.8,depth(163)+1850);field.receiveShadow=true;
 const distant=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({depthWrite:false}));
 distant.renderOrder=-5;
 scene.add(field,distant);
 const bank=batches(scene),flower=flowers(k),grass=meadow(false);
 let snowMap,season,width,height,theme;
 const skyAxis=new T.Vector3(0,sine,cosine);
 // Shadows are soft under the fence posts even on devices without shadow maps.
 function patch(x,z,w,length,color){
  const disc=part(null,'plane','shade',color,x,.4,z,w,length,1,-PI/2);
  bank.add(disc);
 }
 function fence(winter){
  const beam=group(),post=group();
  for(const y of [11,24]){
   box(beam,0x9f6742,0,y,0,104,5,4,'wood');
   if(winter)box(beam,0xffffff,0,y+3,0,104,1.6,4,'snow');
  }
  box(post,0x754733,0,16,0,7,38,8,'wood');
  box(post,0xb08352,0,35,0,8,2,9,'wood');
  if(winter)ball(post,0xffffff,0,36.9,0,5,1.84,5,'snow');
  for(const y of [11,24])ball(post,0x382d24,0,y,4.5,1,1,.9,'iron','dot');
  const z=depth(171);
  for(let i=-7;i<=17;i++){
   const x=i*104-12;
   if(x<550-width/2-145||x>550+width/2+90)continue;
   beam.position.set(x+52,0,z);post.position.set(x,0,z+4);
   post.rotation.z=Math.sin(i*5)*.037;
   bank.add(beam);bank.add(post);
   patch(x,z+9,50,65,theme.shade);
  }
 }
 function dress(winter){
  const rand=seeded(240);
  // Low vegetation around the edges, never across the centre of an enemy.
  const tuft=group();
  for(let j=0;j<5;j++){
   const x=j*2-4;
   rod(tuft,j%2===0?theme.stem:winter?0xb1976c:0xc2b94e,[x,0,0],[x*2.4+2,5+rand()*10,rand()*6],1.4,'soft','cone');
  }
  for(let i=0;i<730;i++){
   const x=550+(rand()-.5)*Math.min(2400,width+40);
   const border=x<0||x>1100;
   let y=i<380?159+rand()*27:i<625?573+rand()*43:195+rand()*375;
   if(border&&i>380)y=170+rand()*440;
   const z=depth(y);
   const scale=(.4+rand()*1.1)*(i>=625&&!border?.5:1)*(winter?.62:1);
   tuft.position.set(x,0,z);tuft.scale.setScalar(scale);tuft.rotation.y=rand()*1.4;
   bank.add(tuft);
   if(i<520&&i%5===0&&!winter){
    flower.pose(theme.bloom[i%4]);
    flower.root.scale.setScalar(.21+rand()*(i<380?.26:.54));
    flower.root.position.set(x,0,z);flower.root.rotation.y=rand()*1.5-.75;
    bank.add(flower.root);
   }
   if(winter&&i%6===0&&i<620){
    const drift=ball(null,0xfaffff,x,1,z,25*scale,9*scale,18*scale,'snow');
    bank.add(drift);
   }
  }
  for(const side of [-1,1]){
   const edge=side<0?0:1100;
   for(let i=0;i<24;i++){
    const x=edge+(44+i*24+rand()*18)*side,y=210+rand()*390,z=depth(y);
    if(x<550-width/2-35||x>550+width/2+35)continue;
    const size=1.03+rand()*(winter?.95:1.35);
    if(!winter){
     flower.pose(theme.bloom[i%4]);flower.root.position.set(x,0,z);
     flower.root.rotation.y=rand()-.6;
     flower.root.scale.setScalar(size);
     bank.add(flower.root);
    }else{
     const shrub=group(null,x,0,z);
     rod(shrub,0x553724,[0,0,0],[0,37*size,0],2.1*size,'wood');
     for(let j=0;j<4;j++){
      const r=(4-j)*size*5.2,base=(6+j*8)*size;
      // Stagger the boughs and the snow line around the evergreen.
      part(shrub,'cone','soft',0x1b493e,0,base+9*size,0,r*.91,20*size,r*.91);
      for(let b=0;b<7;b++){
       const a=(b+j*.5)*TAU/7;
       const branch=group(shrub,0,base,0,0,a,0);
       const drop=Math.sin(a*2.5)*size;
       const tip=[r,drop,0],start=[0,13*size,0];
       rod(branch,b%2?0x2d6451:0x1c5545,start,tip,r*.31,'soft','cone');
       rod(branch,0xe6f4ff,[0,16*size,0],[r*.94,drop+size*1.4,0],r*.27,'snow','cone');
      }
     }
     part(shrub,'cone','snow',0xf6faff,0,45*size,0,5.6*size,17*size,5.6*size);
     bank.add(shrub,true);
    }
    patch(x,z,70,65,theme.shade);
   }
  }
 }
 function update(next,w,h,spots){
  const changed=season!==next;
  if(!changed&&Math.abs(w-width)<1&&Math.abs(h-height)<1)return;
  width=w;height=h;season=next;theme=themes[season];
  const winter=season==='WINTER';
  field.material.map=winter?(snowMap??=meadow(true)):grass;
  field.material.needsUpdate=true;field.material.color.set(theme.turf);
  const top=300-height/2;
  const image=images[winter?'winter':'summer'].image;
  distant.material.map?.dispose();
  distant.material.map=sky(image,width,height,theme);distant.material.needsUpdate=true;
  distant.rotation.x=-tilt;
  const offset=300-(top+194)/2;
  distant.position.set(550,cosine*offset,-sine*offset).addScaledVector(skyAxis,-1040);
  distant.scale.set(width+2,195-top,1);
  fence(winter);dress(winter);
  for(const [i,f] of spots.entries()){
   flower.pose(winter?[0xf24139,0xffbb27][i%2]:theme.bloom[i%4]);
   flower.root.scale.setScalar(1.13);
   flower.root.rotation.y=Math.cos(i)*.26;
   const z=depth(f.y,29.38);flower.root.position.set(f.x,0,z);
   bank.add(flower.root);patch(f.x,z,58,38,theme.shade);
  }
  bank.flush();
 }
 return {
  update,get theme(){return theme;},
  dispose(){
   bank.dispose();grass.dispose();snowMap?.dispose();
   distant.material.map?.dispose();
   for(const m of [field,distant]){scene.remove(m);m.material.dispose();m.geometry.dispose();}
  }
 };
}

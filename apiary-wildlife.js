/* Apiary Defense · articulated inhabitants of the apiary */
import {PI,TAU} from './apiary-models.js?v=1';

export function critters(k){
 const {group,ball,rod,cord}=k;
 const dark=0x221a20,onyx=0x100f17,amber=0xffac28,white=0xfff9d9;
 const eye=(p,x,y,z,r,s=1)=>{
  ball(p,onyx,x,y,z,r,r*1.18,r*.65,'gloss');
  ball(p,0xd5fff7,x-r*.25,y+r*.48,z+s*r*.6,r*.24,r*.22,r*.18,'light','dot');
 };
 function feeler(p,x,y,z,s,c,furry=false){
  const f=group(p,x,y,z);
  cord(f,c,[[0,0,0],[-4,6,3*s],[-12,10,s*6],[-16,9,s*7]],.58);
  ball(f,c,-16,9,7*s,1.5,1.05,1,'satin','dot');
  if(furry)for(let i=0;i<4;i++)rod(f,c,[-4-i*2,6+i,s*(i+3)],[-6-i*2,8+i,s*(i+5)],.43);
  return f;
 }
 function legs(node,{color=dark,weight=1,len=1,qty=3,depth=5,dx=5,base=-3,fly=true}={}){
  const knees=[];
  for(const s of [-1,1])for(let i=0;i<qty;i++){
   const off=i-(qty-1)/2,u=off*dx;
   const leg=group(node,u,base,s*depth);
   const knee=[off*5,fly?-4:1,s*6],ankle=[off*8+(fly?3:0),-10,s*10];
   rod(leg,color,[0,0,0],knee,1.32*weight,'satin','taper');
   rod(leg,color,knee,ankle,.85*weight,'soft','taper');
   rod(leg,color,ankle,[ankle[0]+(fly?4:-3),-11,s*11],.69*weight);
   leg.scale.setScalar(len);
   knees.push({leg,phase:(i+(s<0?1:0))*PI,s});
  }
  return t=>{
   for(const {leg,phase,s} of knees){
    leg.rotation.z=Math.sin(t+phase)*(fly?.23:.43);
    leg.rotation.x=s*Math.cos(t+phase)*(fly?.12:.32);
   }
  };
 }
 function membrane(parent,s,small,dusk){
  // Wing pivots run parallel to the long axis of the thorax.
  const hinge=group(parent,small?4:-1,7,2*s);
  const wing=group(hinge);wing.scale.setScalar(small?.71:1);
  const tint=dusk?0xdab8ff:0xc3efff;
  const blade=ball(wing,tint,9,1,15*s,8,.95,18.8,'wing');
  blade.rotation.y=s*.57;
  const vein=dusk?0x6d4a59:0x6a725f;
  cord(wing,vein,[[0,.4,0],[.5,1,11*s],[5,1,22*s],[13,1,30*s],[19,1,30*s]],.49);
  cord(wing,vein,[[0,1,0],[7,1.9,14*s],[14,1.7,21*s],[19,1,30*s]],.32);
  rod(wing,vein,[7,1.7,14*s],[3,1.5,16*s],.36);
  rod(wing,vein,[7,1.7,14*s],[14,1.6,11*s],.31);
  rod(wing,vein,[14,1.7,21*s],[17,1.2,19*s],.31);
  return {hinge,s,small};
 }
 function flyer(type){
  const friend=['bee','forager','worker'].includes(type),boss=type==='boss',wasp=type==='wasp';
  const root=group(),torso=group(root),head=group(torso,-12,1,0),tail=group(torso,8,-1,0);
  const yellow=friend?0xffc44a:wasp?0xffec36:boss?0xf95a18:0xff9628;
  const band=friend?0x422620:wasp?0x28212c:0x3c1920;
  const wings=[],feelers=[];
  ball(torso,friend?0xb0692b:band,0,1,0,9.8,9,8,friend?'soft':'satin');
  // Slightly overlapping segmented cuticle with narrow dark joints.
  rod(torso,band,[4,0,0],[15,0,0],3.7,'satin','taper');
  const r=friend?9:wasp?6.3:8.6;
  for(let i=0;i<7;i++){
   const f=[.61,.9,1,1,.89,.67,.4][i];
   const shade=i%2===0?band:yellow;
   ball(tail,shade,3+i*(wasp?3.8:3.4),0,0,4.3,r*f,r*f,friend?'satin':'gloss');
  }
  rod(tail,onyx,[21,0,0],[30,-1,0],2.6,'gloss','cone');
  ball(head,friend?0x583523:yellow,0,0,0,8.3,8.6,9,'satin');
  const walk=legs(torso,{len:friend?.83:1,weight:friend?.9:1.1});
  for(const s of [-1,1]){
   eye(head,-3.4,1.3,6.1*s,4.35,s);
   rod(head,band,[-4,-3,s*4],[-10,-6,s*2],1.85,'gloss','cone');
   feelers.push(feeler(head,-4,5,s*3,s,dark));
   wings.push(membrane(torso,s,false,boss),membrane(torso,s,true,boss));
   if(friend){
    for(let i=0;i<7;i++)
     rod(torso,0xf5b654,[-8+i*1.8,4,s*6],[-8+i*2.1,8,s*8],1.2,'soft','cone');
   }else{
    rod(head,band,[-6,6,s*4],[-1,3.5,s*8],1.4);
    rod(torso,yellow,[-5,7,s*4],[-1,3,s*8],1.65);
   }
  }
  if(boss){
   const crown=group(head,0,7,0,0,0,.12);
   k.tube(crown,0xdca02b,0,2,0,8,3,'iron');
   for(let i=0;i<7;i++){
    const x=6.7*Math.sin(i*TAU/7),z=6.7*Math.cos(i*TAU/7);
    rod(crown,amber,[x,2,z],[x*1.32,9,z*1.32],2.6,'iron','cone');
    ball(crown,0xffef98,x*1.32,9,z*1.32,.9,.9,.9,'gloss','dot');
   }
   ball(crown,0xf13b30,0,3,8,1.8,2.4,1.3,'gloss');
  }
  if(type==='bee'){
   // A turquoise breastplate distinguishes guards from raiders.
   for(const s of [-1,1])ball(torso,0x186971,0,1,s*7.1,6.8,6,2.1,'iron');
  }
  const baskets=group(torso);
  for(const s of [-1,1])ball(baskets,0xffbf13,7,-10,8*s,4.6,3.5,3.5,'satin');
  function pose(t,grounded=false,carrying=false){
   walk(t*13);
   baskets.visible=carrying;
   for(const {hinge,s,small} of wings){
    hinge.rotation.x=-s*(grounded?.27:.53+.76*Math.sin(t*(boss?22:friend?41:31)+(small?.6:0)));
    hinge.rotation.y=s*(grounded?.94:(small?.59:-.05));
   }
   for(const [i,f] of feelers.entries())f.rotation.z=Math.sin(t*6+i*1.83)*.12;
   torso.rotation.z=.04*Math.cos(t*6);
   tail.rotation.z=wasp?-.36+.17*Math.sin(t*8):-.12+.085*Math.sin(t*4);
  }
  pose(.04,false,type==='forager');
  return {root,pose};
 }
 function moth(raid=false){
  const root=group(),head=group(root,-13,0,0),wings=[],base=raid?0xffc253:0xc09a7d;
  const buff=raid?0xffee80:0xf0deba;
  ball(root,0x855a46,8,-1,0,16,6,6,'soft');
  for(let i=0;i<5;i++)ball(root,i%2===0?0xb58266:0xe4c8a0,i*3.7+6,-1,0,4,6-.45*i,6-.45*i,'soft');
  ball(root,buff,-3,1,0,11,9,8,'soft');
  ball(head,base,0,1,0,6.2,6,7,'soft');
  const walk=legs(root,{color:0x604633,len:.81,weight:.8});
  for(const s of [-1,1]){
   eye(head,-2,2,5*s,3.5,s);feeler(head,-1,5,3*s,s,0x553629,true);
   const hinge=group(root,-4,4,3*s);
   wings.push({s,hinge});
   const hind=ball(hinge,buff,18,0,11*s,11.5,1.4,14,'soft');hind.rotation.y=.53*s;
   const top=group(hinge,0,1,0,0,.38*s,0);
   ball(top,0x714b40,0,0,18*s,12,1.37,19.6,'soft');
   ball(top,base,0,.45,16.8*s,11.7,1.55,18.7,'soft');
   for(const dir of [1,-1]){
    for(let i=0;i<6;i++){
     const xx=-8+i*3.4,zz=26-Math.cos(i*2)*2;
     ball(top,i%2?0x663d2c:buff,xx,dir*1.44,zz*s,1.28,.44,2.25,'soft','dot');
     rod(top,0x805330,[0,dir*1.4,2*s],[xx,dir*1.54,zz*s],.21);
    }
    for(const [x,z,r] of [[-3,19,3],[4.5,13,2],[-7,14,1]]){
     ball(top,0x513931,x,dir*1.97,z*s,r,.42,r,'soft','dot');
     ball(top,0xffdc93,x,dir*2.2,z*s,r*.46,.4,r*.5,'soft','dot');
    }
   }
  }
  function pose(t){
   walk(t*12);
   for(const {hinge,s} of wings)hinge.rotation.x=-s*(.43+.94*Math.sin(t*15));
  }
  pose(.028);return {root,pose};
 }

 function beetle(){
  const root=group(),body=group(root),head=group(body,-15,0,0);
  const walk=legs(root,{qty:3,len:1.4,weight:1.4,depth:7,fly:false});
  ball(body,0x181526,2,-2,0,21,10,15,'gloss');
  ball(head,0x272031,-3,0,0,9,8.2,11,'gloss');
  ball(body,0x365761,-10,3,0,9.5,10.7,15.75,'shell');
  for(const s of [-1,1]){
   eye(head,-8,1,6.9*s,2.83,s);
   rod(head,0x321928,[-8,-2,5*s],[-14,-3,2*s],2,'gloss','cone');
   cord(head,dark,[[-7,3,s*5],[-10,8,10*s],[-15,8,13*s]],.78);
   ball(head,0x654533,-15,8,13*s,2,1.5,1.5,'satin','dot');
   ball(body,0x183847,9,3,s*5,16.9,12,11.7,'shell');
   for(let i=0;i<4;i++){
    const a=.26*i;
    const y=3+12*Math.cos(a),z=s*(5+11.7*Math.sin(a));
    cord(body,i%2?0x26616b:0x3a6478,[[-3,y-3,z*.86],[3,y-.44,z],[9,y,z],[15,y-.65,z*.95],[22,y-4.5,z*.75]],.46,'gloss');
   }
  }
  rod(body,0x091620,[-4,13,0],[20,11.3,0],1.1);
  return {root,pose(t){walk(t*16);body.rotation.z=.07*Math.sin(t*8);body.rotation.x=.07*Math.sin(t*16);}};
 }
 function worm(){
  const root=group(),nodes=[];
  for(let i=0;i<9;i++){
   const joint=group(root,-24+i*6.1,0,0),r=8.6-.26*Math.abs(i-3);
   nodes.push(joint);
   ball(joint,i===0?0x753825:i%2===0?0xe7cb92:0xffe5ac,0,0,0,6.1,r,r,i?'satin':'gloss');
   for(const s of [-1,1]){
    if(i===0)eye(joint,-2.8,1.7,s*6,1.35,s);
    else{
     ball(joint,0x92563a,0,.9,s*r,1.2,.89,.8,'soft','dot');
     ball(joint,0x9b6540,-1,-6,4.3*s,2.2,3.7,2.2,'soft','dot');
    }
   }
  }
  return {root,pose(t){for(const [i,n] of nodes.entries()){
   const q=t*8-i*.73;
   n.position.y=2.3*Math.sin(q)+1;
   n.position.x=-24+i*6.1+1.45*Math.cos(q);
  }}};
 }
 function mouse(){
  const root=group(),body=group(root),head=group(body,-17,-1,0),paws=[];
  const grey=0x886c60,pink=0xe38e8d;
  ball(body,grey,1,1,0,21,15.5,13.5,'soft','fine');
  ball(body,0xd4ba9a,-2,-5,0,18,10,12,'soft');
  ball(head,0x9f7c6a,-2,1,0,14,12,11,'soft');
  ball(head,0xb9907a,-11,-1,0,12,7,7.6,'soft');
  ball(head,pink,-22,.2,0,2.9,2.3,3.4,'gloss');
  const tail=group(body,18,0,0);
  cord(tail,0xd89289,[[0,0,0],[10,-4,1],[19,-2,2],[25,3,3],[35,5,4],[41,2,5]],1.3,'satin');
  for(const s of [-1,1]){
   ball(head,grey,1,10,s*8,8,8.5,4,'soft');
   ball(head,pink,.2,10.8,s*10.4,6.2,6.8,2.2,'satin');
   eye(head,-9,4,s*8,3.35,s);
   ball(body,grey,10,-4,s*7,10,11,7,'soft');
   for(let i=0;i<3;i++)rod(head,white,[-17,-1,5*s],[-27,i*3-4,s*18],.28);
   for(const x of [-13,11]){
    const foot=group(body,x,-9,s*7);
    paws.push({foot,phase:(s<0?PI:0)+(x<0?PI:0)});
    ball(foot,pink,-2,-6,0,6.4,2.4,3.1,'satin');
    ball(foot,grey,0,-1.5,0,4.4,5.5,4,'soft');
    for(let i=0;i<3;i++)ball(foot,pink,-6,-6,i*1.5-1.5,2.9,1.3,.8,'satin','dot');
   }
  }
  return {root,pose(t){
   tail.rotation.y=.48*Math.sin(t*7);tail.rotation.z=.21*Math.sin(t*9);
   head.rotation.z=.1*Math.sin(8*t);body.position.y=1.3*Math.cos(17*t);
   for(const {foot,phase} of paws)foot.rotation.z=Math.cos(t*17+phase)*.6;
  }};
 }
 function mite(){
  const root=group(),body=group(root),walk=legs(root,{qty:4,len:1.15,depth:10,weight:1.4,dx:4,base:0,fly:false});
  ball(body,0x681b12,0,0,0,14.5,5.1,18.5,'satin');
  ball(body,0xb53415,0,1,0,14,6.2,18,'shell');
  ball(body,0x8a220f,-13,0,0,4.1,2.5,5,'gloss');
  for(const s of [-1,1])rod(body,0x73301e,[-14,0,s],[-19,1,2*s],1.4,'satin','cone');
  return {root,pose(t){walk(t*19);}};
 }
 return {moth:moth(),raid:moth(true),wasp:flyer('wasp'),hornet:flyer('hornet'),
  boss:flyer('boss'),bee:flyer('bee'),worker:flyer('worker'),forager:flyer('forager'),
  beetle:beetle(),worm:worm(),mouse:mouse(),mite:mite()};
}

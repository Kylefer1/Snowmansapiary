/* Snowman's Apiary | Kyle Fer
 * Field signs for a teaching frame. These examples never analyse a real hive.
 * A sample, its reference cell and its 3D relief use the same cell index. */
import {combArt,beesOnFrame,random} from './hive-art.js?v=field1';

export const frames=[
 {key:'healthy',name:'Healthy brood',title:'Healthy worker brood',label:'Pearly larvae and even caps',
  clue:'Look for white curls in open cells and a fairly even patch of tan caps. A few cells are empty.',
  note:'The white curls are young larvae. The slightly rounded wax lids cover older brood. A few gaps alone tell us very little.',
  caution:'This practice frame looks healthy. One good frame can’t rule out trouble elsewhere in the colony.',
  link:'bee-biology.html'},
 {key:'chalkbrood',name:'Chalkbrood',title:'Chalkbrood signs',label:'Dry, chalky shapes',
  clue:'These solid shapes look dry and uneven. Some are white and others are a dark, dusty gray.',
  note:'A fungus can turn a larva into a hard, chalky “mummy.” Some turn gray or black. Workers sometimes carry them out to the entrance.',
  caution:'Look at texture as well as color. A living larva looks moist and curled. Other problems can also leave hard remains.',
  link:'diseases.html#chalkbrood'},
 {key:'sacbrood',name:'Sacbrood',title:'Sacbrood signs',label:'Raised, darkened head',
  clue:'Look at the end that curves up toward the cell opening. It’s darker than the rest of the yellow body.',
  note:'In sacbrood, a virus interrupts development. The stretched larval skin can hold fluid. The head often darkens first, giving the larva a little canoe shape.',
  caution:'These cells are shown open so you can see inside. A dark head alone won’t tell you which disease is present.',
  link:'diseases.html#sacbrood'},
 {key:'efb',name:'European foulbrood',title:'European foulbrood signs',label:'Twisted yellow larvae',
  clue:'Several open cells hold yellow or tan larvae. Look at the way they twist against the cell wall.',
  note:'European foulbrood often shows up before cells are capped. Affected larvae can lose their pearly sheen and lie out of position.',
  caution:'Other brood problems can look similar. Ask an apiary inspector or diagnostic lab to confirm the cause.',
  link:'diseases.html#efb'},
 {key:'afb',name:'American foulbrood',title:'American foulbrood warning signs',label:'Sunken, pierced caps',
  clue:'Compare the uneven, dark, sunken caps with the tan ones beside them. Some of the dark caps have ragged holes.',
  note:'These are warning signs of American foulbrood. A single hole can also be a bee emerging, so I’d look at the surrounding pattern.',
  caution:'If you suspect foulbrood, keep the frames and equipment out of other colonies and contact an apiary inspector promptly for confirmation.',
  link:'diseases.html#afb'}
];
export const workerIndex=frames.length;
export const sampleCount=6;
// One brood condition per practice hive, shuffled among ordinary frames.
 // Keep only seeds and observations between pulls, never eight GPU textures.
export function practiceHive(seed,previous=-1){
 const rng=random(seed),pool=frames.map((_,i)=>i).filter(i=>i>0&&i!==previous);
 const issue=pool[Math.floor(rng()*pool.length)],slots=[0,1,2,3,4,5,6,7];
 for(let i=slots.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1));
   [slots[i],slots[j]]=[slots[j],slots[i]];
 }
 const affected=new Set(slots.slice(0,2+Math.floor(2*rng())));
 return Array.from({length:8},(_,i)=>({
  index:affected.has(i)?issue:0,seed:Math.floor(rng()*4294967296),answer:null
 }));
}
const patchCenters=[[.381,.558],[.598,.523],[.467,.767]];
const dst=(u,v,x,y)=>Math.hypot(u-x,(v-y)*.43);
function best(list,x,y){
 let d=Infinity,result;
 for(const o of list){
   const next=dst(o.u,o.v,x,y);
   if(next<d){d=next;result=o;}
 }
 return {result,d};
}
export function cellOnFrame(study,x,y,wide=false){
 // The whole frame can be tiny on a phone. Once zoomed in, always respect
 // the precise cell, even if it is immediately next to a teaching example.
 if(wide){
   const target=best(study.affected,x,y);
   if(target.d<.031)return target.result;
 }
 return best(study.art.spots,x,y).result;
}
export function closestWorker(study,x,y){
 const next=best(study.bees,x,y);
 return next.d<.048?study.bees.indexOf(next.result):-1;
}
export function healthFrame(index,seed){
 const lesson=frames[index]||frames[0],key=lesson.key;
 const rng=random(seed+7826),fill=random(72831+seed),blemish=random(seed+110024);
 const reflected=rng()<.5,shift=(rng()-.5)*.12;
 const centers=patchCenters.map(([x,y])=>[(reflected?1-x:x)+(rng()-.5)*.068,y+shift+(rng()-.5)*.076]);
 const masks=[];
 const broodX=.5+(rng()-.5)*.066,broodY=.61+(rng()-.5)*.069;
 const breadth=2.19+rng()*.25,height=1.85+rng()*.18;
 const empty=key==='afb'?.27:key==='healthy'?.041:.14;
 const art=combArt((x,y)=>{
   const r=Math.hypot((x-broodX)*breadth,(y-broodY)*height)+.076*(fill()-.5);
   const drop=fill();
   let what=r>1.00?4:r>.765?(fill()<.13?5:3):r<.105?0:r<.326?1:2;
   const distance=Math.min(...centers.map(([a,b])=>dst(x,y,a,b)));
   const near=distance<.069;
   if(near&&key!=='healthy')what=key==='efb'?1:2;
   if(r<.766&&drop<.041)what=5;
   const suspect=near&&key!=='healthy'&&(distance<.015||blemish()<.27);
   if(suspect)what=key==='efb'?1:2;
   const gap=!suspect&&r<.744&&drop>=.041&&drop<empty;
   masks.push({suspect,what});
   return gap||suspect?5:what;
 });
 const samples=[],affected=[],healthy=key==='healthy';
 let ref;
 art.spots.forEach((s,i)=>{
   const m=masks[i];
   s.number=i;s.normal=m.what;
   if(m.suspect){
     s.sign=key;s.variant=affected.length%3;
     s.tilt=(blemish()-.5)*(key==='sacbrood'?.76:4.4);
     s.salt=Math.floor(blemish()*1e6);
     paintSign(art.canvas,s);affected.push(s);
   }
 });
 const visible=art.spots.filter(s=>s.u>.16&&s.u<.84&&s.v>.18&&s.v<.87);
 if(healthy){
   for(const [x,y,kind] of [[.47,.52,1],[.61,.59,2],[.5,.626,0]]){
     const {result}=best(visible.filter(s=>s.what===kind),x,y);
     if(result){samples.push(result);affected.push(result);}
   }
 }else{
   for(const [x,y] of centers){
     const cell=best(affected,x,y).result;
     if(cell&&!samples.includes(cell))samples.push(cell);
   }
   if(key==='afb'){
     // At least one guided example must actually show a perforation.
     const cap=affected.find(s=>s.variant===0);
     if(cap&&samples[0]?.variant===2)samples.unshift(cap);
   }
   if(key==='chalkbrood')for(let i=0;i<3;i++){
     if(samples.some(s=>s.variant===i))continue;
     const s=affected.find(s=>s.variant===i);if(s)samples.push(s);
   }
 }
 const bees=index===workerIndex?
   Array.from({length:sampleCount},(_,i)=>({
     u:.172+i%3*.323+(rng()-.5)*.106,v:(i<3?.328:.734)+(rng()-.5)*.128,
     phase:rng()*Math.PI*2,angle:rng()*Math.PI*2,queen:false
   })):beesOnFrame(seed+1548).filter(b=>!b.queen&&
   samples.every(s=>dst(b.u,b.v,s.u,s.v)>.058)).slice(0,12);
 // Use one concealed female on a shuffled, small teaching sample. This is
 // deliberately a spotting exercise, never an estimate of mite prevalence.
 if(index===workerIndex)bees[Math.floor(rng()*bees.length)].carriesMite=true;
 return {art,samples,bees,affected,reference(){
   let index=0;
   return ref??=combArt(()=>masks[index++].what);
 }};
}

// Original close-up illustrations. The same outline drives the solid
// model in HD and the ink and wax drawing in the low-power guide.
export function profile(sign,t,variant=0){
 const bend=Math.sin(t*Math.PI),end=t*2-1,kind=sign==='chalkbrood'?'chalk':sign;
 const wave=Math.cos(t*18*Math.PI);
 if(kind==='chalk')return [
   1.3*Math.sin(t*4.6),14*end,5+2.3*bend,
   Math.pow(bend,.38)*(8.1+1.22*Math.sin(t*4.7)+.42*wave+.81*Math.cos(11*t))
 ];
 if(kind==='sacbrood')return [
   5.1*end*end-2,-13.6*end,4+2*bend+9*t**6,
   Math.pow(bend,.47)*(8.24-3.6*t+.25*wave)
 ];
 return [Math.sin((t-.51)*5.5+variant*.43)*6.62,-11*end,4+1.65*Math.sin(t*5)+6*t**4,
   Math.pow(bend,.26)*(4.56+.65*bend+.42*wave-.71*t)];
}
export const inks={
 chalkbrood:[['#bcb6a4','#fffdf0'],['#37353b','#8a8683'],['#81766c','#c4bfb2']],
 sacbrood:[['#a76d2f','#ffe8a0'],['#8a5527','#efbf60'],['#855727','#fad389']],
 efb:[['#8b5329','#dab06b'],['#a47935','#f0d382'],['#7b4723','#d29955']]
};
function paintSign(canvas,{u,v,sign,variant,tilt,salt}){
 const c=canvas.getContext('2d'),r=random(salt);
 c.save();c.translate(u*canvas.width,v*canvas.height);
 c.beginPath();
 for(let i=0;i<6;i++){const a=Math.PI*(i+.5)/3;c.lineTo(Math.cos(a)*18.8,Math.sin(a)*18.8);}
 c.closePath();c.clip();c.rotate(tilt);
 if(sign==='afb'){
   const cap=c.createRadialGradient(0,0,0,0,0,19);
   cap.addColorStop(0,'#502916');cap.addColorStop(.56,'#724021');
   cap.addColorStop(.88,'#b88147');cap.addColorStop(1,'#62331b');
   c.fillStyle=cap;c.fillRect(-21,-21,42,42);
   for(let i=0;i<80;i++){
     c.fillStyle=i%3?'#fada9542':'#170b074b';c.fillRect(r()*38-19,r()*38-19,1.72*r(),2*r());
   }
   if(variant!==2){
     c.beginPath();for(let i=0;i<23;i++){
       const a=2*Math.PI*i/23,d=(variant===1?3:5)*(.52+.82*r());
       c.lineTo(d*Math.cos(a),1.11*d*Math.sin(a));
     }
     c.closePath();c.lineWidth=1;c.strokeStyle='#cf9a58';c.stroke();c.fillStyle='#210d07';c.fill();
   }
 }else{
   const [deep,light]=inks[sign][variant],chalk=sign==='chalkbrood';
   for(let j=1;j<33;j++){
     const t=j/33,[x,y,,w]=profile(sign,t,variant),end=sign==='sacbrood'&&t>.718;
     const g=c.createLinearGradient(x-w,0,x+w,0);
     g.addColorStop(0,end?'#48200e':deep);
     g.addColorStop(.36,end?'#95502b':light);
     g.addColorStop(1,end?'#3f190a':deep);
     c.fillStyle=g;c.beginPath();c.ellipse(x,y,w,w*.65,0,0,6.29);c.fill();
     if(!chalk&&j%5===0){c.fillStyle='#ffefbea8';c.fillRect(x-w*.46,y-.4,w*.42,.72);}
   }
   if(chalk)for(let i=0;i<218;i++){
     const t=r(),[x,y,,w]=profile(sign,t,variant);
     c.fillStyle=i%2?'#ffffff61':'#372a2854';c.fillRect(x+(2*r()-1)*w,y,r()+.21,r()+.3);
   }
 }
 c.restore();
}

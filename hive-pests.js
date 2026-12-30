/* Inside the Hive · identification exercises by Kyle Fer.
 * One teaching scene at a time. No mite counts or diagnoses from a frame. */
import {inspectFrame,nearest} from './hive-inspections.js?v=field1';
import {random,flatBee} from './hive-art.js?v=field1';
import {drawLife} from './hive-development.js?v=hd2';

// Scale the models against the existing worker cells (about 5.3 mm across).
export const mm=3.59*Math.sqrt(3)*21/(1792*5.3);
export const cases=[
 {key:'mite',title:'Varroa mite',latin:'Varroa destructor',short:'Varroa',frame:2,x:.436,y:.49,tilt:.36,span:2.34,scale:1,
  hint:'Start with the worker just left of center. Look between her wings, along the bands of her abdomen.',
  clue:'A reddish oval sits on the worker’s abdomen. Compare its width with the bands beneath it.',
  size:'Adult female · about 1.5 mm wide and 1.1 mm long',
  lesson:'This female is easy to see. Many hide between the plates on the underside of a bee. A quick look can miss them.',
  limits:'One visible mite tells you very little about the whole colony. Beekeepers use a separate mite count to check infestation levels.',
  brood:'This cutaway shows a female beside a developing bee. She entered before the cell was capped. Mites reproduce behind the wax lid, out of sight during a normal inspection.',
  parts:[
   ['Shield','The flattened red-brown body is wider than it is long.',0,.05,.31],
   ['Legs','Count four pairs of legs on the underside of the adult. Most of each leg is hidden when you look down on the shield.',.428,.205,-.024],
   ['Hairs','Short bristles cover the back. Longer hairs fringe the edge of the shield.',-.61,-.292,.16]
  ]},
 {key:'beetle',title:'Small hive beetle',latin:'Aethina tumida',short:'Beetle',frame:0,x:.969,y:.33,tilt:-.57,span:9.2,scale:2,
  hint:'Scan the upper half of the right edge. Beetles often shelter in narrow gaps where comb meets wood.',
  clue:'Follow the dark oval near the frame edge. Can you see two small knobs at the ends of its antennae?',
  size:'Adult · about 5 to 7 mm long',
  lesson:'Look for clubbed antennae and wing covers that stop short of the abdomen. The legs can tuck in tight against the body.',
  limits:'Adults often hide in crevices. The larvae do much of the damage. Look for rows of spines on their backs. They don’t spin silk tunnels.',
  parts:[
   ['Antennae','Each antenna ends in a broad, short club. Look for the joints at its tip.',-3.1,1,.05],
   ['Wing covers','The two hard covers meet along the back. The tip of the abdomen sticks out behind them.',2.35,.15,.4],
   ['Legs','Look underneath for three pairs of jointed legs. The beetle can draw them in when disturbed.',.42,-1.83,-.24]
  ]},
 {key:'moth',title:'Wax moth larva',latin:'Greater wax moth · Galleria mellonella',short:'Wax moth',frame:3,x:.32,y:.71,tilt:.29,span:21,scale:5,
  hint:'Check the lower left of this lightly occupied frame for fine threads stretched across several open cells.',
  clue:'Look for a cream-colored caterpillar with a brown head, fine silk across the comb and crumbs caught in it.',
  size:'Growing larva · about 15 mm in this example',
  lesson:'The caterpillar tunnels through comb and spins silk as it goes. The little dark pellets in the webbing are its droppings, called frass.',
  limits:'Silk tunnels are an important clue. Small hive beetle larvae have rows of spines down their backs and leave no silk.',
  parts:[
   ['Head','The hard brown head capsule stands out from the soft, pale body.',-6.4,1.24,.5],
   ['True legs','Three pairs of jointed legs sit close to the head. Turn the larva to see underneath.',-4.1,-.93,-.58],
   ['Prolegs','These soft, fleshy grips farther back help a caterpillar move. Beetle larvae lack them.',1.525,-2.01,-.71]
  ]},
 {key:'pollen',title:'Pollen load',latin:'Worker honeybee · Apis mellifera',short:'Pollen',frame:1,x:.659,y:.553,tilt:-.28,span:19,scale:5,
  hint:'Look to the right of the brood patch. Check both hind legs of the worker there.',
  clue:'This worker has two golden lumps. Check where each one sits and compare the two sides of her body.',
  size:'Worker · about 13 mm long in this example',
  lesson:'She has a load of pollen on each hind leg. The grains are packed into a shallow basket edged with long hairs. It’s a normal part of foraging.',
  limits:'The loads on this bee are pollen. That observation alone can’t tell us whether the colony is free of pests.',
  parts:[
   ['Pollen basket','The corbicula is a shallow area on the outside of each hind tibia, bordered by long hairs.',1.035,-.725,1.21],
   ['Abdomen','Compare the position of the pollen with the abdomen, where a Varroa mite might hide.',1.29,.211,.50],
   ['Wings','These clear wings attach to the thorax. Look below them to see the two pollen loads.',1.07,.798,1.55]
  ]}
];
export function beginCheck(index=0){
 return {index,mode:'rack',guess:null,part:-1,hint:false,message:'',site:null};
}
export function checkFrame(pest){
 const spec=cases[pest.index],study=inspectFrame(0,spec.frame);
 const {x,y}=nearest(study.art.spots,spec.x,spec.y);
 study.bees=study.bees.filter(b=>Math.hypot(b.u-x,(b.v-y)*.43)>.086).slice(0,spec.key==='moth'?4:12);
 pest.site={x,y};pest.mode='scan';
 return study;
}
export function onTarget(p,spot){
 // The tap area is deliberately wider than the animal for a finger on a phone.
 return Math.hypot(spot.x-p.site.x,(spot.y-p.site.y)*.43)<(p.index===2?.079:.06);
}
export function markAnswer(p,answer){
 if(p.guess!==null||p.mode!=='close'||!cases[answer])return;
 p.guess=answer;p.part=-1;p.mode='specimen';
}
export const enlarged=p=>p?.mode==='worker'||p?.mode==='specimen'||p?.mode==='brood';
export const labScale=p=>p.mode==='worker'?5:p.mode==='brood'?2:cases[p.index].scale;
export const closeZoom=p=>[12.5,15,8.4,11][p.index];

// Independent drawings for the low-power guide, using the same coordinates
// and body measurements as the three-dimensional teaching specimens.
function oval(g,x,y,a,b,fill,angle=0){
 g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2);g.fillStyle=fill;g.fill();
}
function joint(g,x,y,u,v,width,color){
 g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
function mite(g,underside=false){
 function legs(){
   for(const k of [-1,1])for(let i=0;i<4;i++){
     const x=k*[.202,.374,.485,.565][i],y=[-.494,-.303,-.118,.136][i];
     const u=k*[.272,.525,.625,.62][i],v=[-.666,-.416,-.072,.367][i];
     joint(g,k*(.139+i*.06),i*.16-.3,x,y,.116,'#59220d');
     joint(g,x,y,u,v,.1,'#cc713f');
     oval(g,x,y,.054,.054,'#7c3519');
     joint(g,u,v,u+.027*k,v-.044+.028*i,.065,'#f0a758');
   }
 }
 if(!underside)legs();
 const gloss=g.createRadialGradient(-.23,-.25,.016,0,0,.72);
 ['#ffab69','#b94e23','#782209','#3e1408'].forEach((c,i)=>gloss.addColorStop(i/3,c));
 oval(g,0,0,.75,.548,gloss);
 if(underside){
   oval(g,0,.047,.653,.47,'#8d3b20');
   oval(g,0,.133,.327,.298,'#d47c47');
   for(const side of [-1,1])oval(g,.058*side,-.421,.055,.122,'#f1a050');
   legs();return;
 }
 for(let i=0;i<88;i++){
   const a=i*2.399,r=.12+.85*Math.sqrt(i/88),x=Math.sin(a)*r*.747,y=Math.cos(a)*r*.55;
   joint(g,x,y,x*1.09,y+.046,.011,'#ffce8685');
 }
}
function beetle(g){
 for(const side of [-1,1]){
   for(let j=0;j<3;j++){
     const x=(j-1)*1.38;
     joint(g,x*.7,0,x,1.65*side,.28,'#653619');
     joint(g,x,1.65*side,x*1.47,2*side,.16,'#452411');
   }
   joint(g,-2.45,.32*side,-3.08,1*side,.066,'#50200a');
   oval(g,-3.08,side,.217,.157,'#965024');
 }
 oval(g,.16,0,2.676,1.52,'#291913');oval(g,-2.36,0,.47,.704,'#2a1a0f');
 oval(g,-1.43,0,1.015,1.65,'#493425');
 for(const d of [-1,1])oval(g,.77,.723*d,1.57,.824,'#281f1a');
 for(let j=1;j<16;j++)joint(g,-.56,j*.17-1.34,1.94,j*.17-1.34,.019,'#cdb68c63');
}
function caterpillar(g,web){
 const rng=random(111);
 if(web)for(let j=0;j<105;j++){
   const x=rng()*19-11,y=(rng()-.5)*8;
   joint(g,x,y,x+4*rng()+1,y+rng()*5-2.5,.051,'#fff8dc7f');
   oval(g,x,y,.18,.13,j%2?'#50220b':'#bc7821');
 }
 for(let j=11;j>=0;j--){
   const x=-5.34+j*1.084,y=.74-1.86*(x/7)**2;
   if(j<3||j>=5&&j<=8||j===11)joint(g,x,y,x+.23,y+1.29,.318,'#d4b181');
   oval(g,x,y,.896,1.1,'#caa77a');oval(g,x-.043,y-.058,.875,.973,'#f8ddad');
   oval(g,x,y+.695,.062,.069,'#7b502e');
 }
 oval(g,-6.44,-1.08,.91,.937,'#8b3f13');oval(g,-6.6,-1.33,.578,.49,'#bc6a24');
}
export function flatPest(g,p){
 const spec=cases[p.index],lab=enlarged(p);
 g.save();
 if(p.mode==='worker'){
   g.scale(24,24);
   if(!p.turned)flatBee(g,0,0,13,0,false);
   else{
     for(const d of [-1,1]){
       oval(g,1.26,d*2.02,4.11,.92,'#fdeac096',d*.31);
       joint(g,-4.8,.28*d,-6.74,d*2,.087,'#f2c588');
     }
     oval(g,-4.46,0,1.66,1.57,'#2a190e');
     oval(g,-1.45,0,2.42,2.01,'#784822');
     oval(g,3.7,0,3.55,2.02,'#241b16');
     for(let i=0;i<6;i++){
       const x=1.44+i*.96,r=1.94-.107*(i-2)**2;
       oval(g,x,0,.99,r,'#dba45c');
       oval(g,x-.2,0,.78,r*.92,i<3?'#915323':'#513223');
     }
     for(const d of [-1,1])for(let j=0;j<3;j++){
       const x=j*2.01-3.32;
       joint(g,-2.5+j*.97,d*.61,x,d*2.26,.27,'#3b2111');
       joint(g,x,d*2.26,x+.86*(j-1),d*3.9,.234,'#a47246');
     }
     if(p.infested){g.translate(4.54,.96);g.rotate(1.5);mite(g);}
   }
 }else if(p.mode==='brood'){
   drawLife(g,16);g.translate(-116,8);g.scale(39,39);mite(g);
 }else{
   if(lab)g.scale(414/spec.span,414/spec.span);
   else{
     g.translate((p.site.x-.5)*490,(p.site.y-.5)*210);
     g.rotate(-spec.tilt);g.scale(mm*490/3.59,mm*490/3.59);
   }
   if(p.index===0){
     if(!lab){flatBee(g,0,0,13,0,false);g.translate(3.18,.1);}
     mite(g,lab&&p.part===1);
   }else if(p.index===1)beetle(g);
   else if(p.index===2)caterpillar(g,!lab);
   else{
     flatBee(g,0,0,13,0,false);
     for(const side of [-1,1])oval(g,3.13,3.013*side,1,.642,'#f7ae26',side*.52);
   }
 }
 g.restore();
}
export function flatLabel(p){
 if(p.mode==='worker')return [4.54*24,.96*24];
 if(p.mode==='brood')return [-116,8];
 const spec=cases[p.index],part=spec.parts[p.part];
 if(!part)return [0,0];
 if(p.index===3)return [[3.13,3.01],[3.16,0],[1.55,1.6]][p.part].map(d=>d*414/spec.span);
 return [part[2]*414/spec.span,-part[3]*414/spec.span];
}
export function flatScale(p,k){
 return (p.mode==='worker'?24:p.mode==='brood'?39:414/cases[p.index].span)*labScale(p)*k;
}

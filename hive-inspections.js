/* Snowman's Apiary | Kyle Fer. The drawings and the notes describe the same cells. */
import {combArt,cells,random,beesOnFrame} from './hive-art.js?v=field1';

export const visits=[
 {
  name:'Spring',season:'Spring',summary:'A band of food surrounds a busy nursery. The eggs are the clearest sign of recent laying. I’d check the remaining frames for room to grow.',
  frames:[
   {n:1,pattern:'store',focus:[4,.38,.29],title:'The outside frame',
    question:'What covers most of this comb? Look at the wide, pale patch across the top.',
    hint:'The pale lids form one large patch. The amber cells nearby are open.',
    choices:['Capped brood','Capped honey','Fresh eggs'],answer:1,
    report:'A broad band of capped honey',
    why:'That pale wax covers honey. I’d still check the other frames before deciding how much food the colony has.'},
   {n:3,pattern:'ring',focus:[3,.235,.44],title:'At the edge of the nest',
    question:'What have the workers packed into the orange and yellow cells beside the brood?',
    hint:'Look for a band of different colors with a grainy surface. These cells have no wax lid.',
    choices:['Pollen','Young larvae','Capped honey'],answer:0,
    report:'Pollen beside the brood',
    why:'Workers pack pollen into open cells. The nurse bees use nutrients from pollen to feed the young.'},
   {n:4,pattern:'fresh',focus:[0,.41,.56],title:'Did she lay recently?',
    question:'I haven’t seen the queen. Which clue in these cells tells me the most about recent laying?',
    hint:'Zoom in on the dark patch left of center. Look for one tiny white line per cell.',
    choices:['The honey overhead','The color of the wax','Eggs in open cells'],answer:2,
    report:'Eggs and young larvae in the brood nest',
    why:'These eggs are only a few days old. That’s good evidence of recent laying, even if we miss the queen today.'},
   {n:7,pattern:'space',focus:[5,.59,.62],title:'Room to grow',
    question:'There’s food around the edges of this frame. What do you see in the middle?',
    hint:'Look down into the dark cells. You can see the bottoms with no eggs, curls or caps.',
    choices:['Empty drawn comb','All sealed brood','A sheet of pollen'],answer:0,
    report:'Open comb with room for more stores or brood',
    why:'The bees have already built the wax walls. Empty cells like these can be used again. Their position matters when checking for laying space.'}
  ]
 },
 {
  name:'Late summer',season:'Late summer',summary:'This time we saw fewer capped stores on the outside frame and gaps in one brood patch. I’d check food across the whole hive and compare the brood again on the next visit.',
  frames:[
   {n:1,pattern:'lean',focus:[5,.35,.5],title:'Check the stores',
    question:'This is the same outside frame later in the year. Compared with the spring frame, what stands out?',
    hint:'The pale strip at the top is narrow. In spring, pale cappings covered most of the frame.',
    choices:['More honey here','Less honey here','More capped brood'],answer:1,
    report:'Less capped honey on the outside frame',
    why:'The band of honey is much narrower here. I’d compare stores across the whole box. One frame can’t tell me whether the colony has enough food.'},
   {n:3,pattern:'nursery',focus:[1,.54,.55],title:'A closer look',
    question:'What are the white C shapes resting in the open cells?',
    hint:'Look for a plump curl. An egg is much thinner and looks like a tiny stroke of chalk.',
    choices:['Larvae','Eggs','Wax cappings'],answer:0,
    report:'Open brood with curled larvae',
    why:'Those are larvae, the growing stage after the egg hatches. Nurse bees bring them food until the cells are capped.'},
   {n:4,pattern:'gaps',focus:[2,.49,.57],title:'Read the pattern',
    question:'There are gaps among the tan caps. What would you write in your notes?',
    hint:'Look across the patch. Several open cells sit between the sealed ones. The frame doesn’t tell us why.',
    choices:['The queen is gone','A disease is confirmed','Brood has gaps. Recheck it.'],answer:2,
    report:'Gaps among the brood cappings. Cause unknown.',
    why:'Emerging bees can leave empty cells. Other causes are possible. I’d compare nearby frames and check again before drawing a conclusion.'},
   {n:7,pattern:'bank',focus:[4,.64,.35],title:'Zoom back out',
    question:'There’s a broad patch of capped honey on this side of the hive. What does that tell you?',
    hint:'Compare the pale patch here with the thin strip on frame 1. The two frames tell different stories.',
    choices:['Every frame is full','Stores vary by frame','All brood has hatched'],answer:1,
    report:'More capped honey here than on frame 1',
    why:'The bees can store more food on one side than the other. I’d put both observations in my notes.'}
  ]
 }
];

export const cellLabels=cells.map(c=>c.name).concat('Empty cell');
export const cellDetail=[
 'A thin white line at the bottom of the cell.',
 'A small white curl in an open cell.',
 'Tan wax seals a developing bee inside.',
 'Colorful grains packed into the wax.',
 'A pale wax lid seals the honey.',
 'Open wax walls with a dark, bare bottom.'
];

// The patches are irregular at the edges. Keep their interiors consistent from
// one visit to the next, even when a visitor jumps straight to a different frame.
function mapCell(key,x,y,row,col){
 const r=random((row+4)*1543+(col+4)*19729);
 r();
 const n=r(),d=Math.hypot((x-.5)*2.2,(y-.65)*1.83)+(r()-.5)*.119;
 const arc=y+.31*Math.pow(2*x-1,2)-.039*Math.cos(x*13)+.068*(r()-.5);
 if(key==='store'||key==='bank'){
   const low=key==='store'?.8:.66;
   return arc<low||x<.08||x>.94?4:arc<low+.095&&n<.65?3:5;
 }
 if(key==='space'||key==='lean'){
   const low=key==='space'?.255:.175;
   if(arc<low||x<.048||x>.96)return 4;
   if(arc<low+.2&&n<.61||d>.91&&n<.37)return 3;
   return 5;
 }
 if(d>1.07)return y<.54||n<.77?4:5;
 if(d>(key==='ring'?.65:.813))return n<.115?5:3;
 if(key==='gaps')return n<.364?5:2;
 if(n<.046)return 5;
 if(key==='fresh'&&Math.hypot((x-.404)*6.74,(y-.548)*5.2)<1)return 0;
 if(key==='nursery'&&d<.397||key==='fresh'&&Math.hypot((x-.65)*7,(y-.58)*4.94)<1)return 1;
 return 2;
}

export function inspectFrame(index,frame){
 const data=visits[index].frames[frame], [kind,x,y]=data.focus;
 const art=combArt((...args)=>mapCell(data.pattern,...args));
 const focus=nearest(art.spots,x,y,kind);
 // Do not place a queen on a practice frame. Recent laying can be inferred from eggs.
 const bees=beesOnFrame(593+index*24+frame).filter(b=>!b.queen&&Math.hypot(b.u-focus.x,(b.v-focus.y)*.43)>.09).slice(0,13);
 return {art,bees,focus};
}
export function nearest(spots,x,y,kind){
 let d=Infinity,best=null;
 for(const {u,v,what} of spots){
  // Keep examples in from the rim. A real tap can also land on an edge cell.
  if(kind!==undefined?(what!==kind||u<.009||v<.02||u>.991||v>.98):(u<0||v<0||u>1||v>1))continue;
  const dist=(u-x)**2+((v-y)*.43)**2;
  if(dist<d){d=dist;best={x:u,y:v,what};}
 }
 return best;
}

export function newVisit(){return {frame:0,log:[],summary:false};}
export function record(visit,choice){
 if(visit.summary||visit.log[visit.frame]!==undefined)return false;
 visit.log[visit.frame]=choice;return true;
}
export function nextFrame(visit){
 const n=visits[0].frames.length;
 for(let step=1;step<=n;step++){
  const i=(visit.frame+step)%n;
  if(visit.log[i]===undefined)return i;
 }
 return -1;
}
export function visitReport(i,v){
 const trip=visits[i];
 const score=trip.frames.filter((f,k)=>f.answer===v.log[k]).length;
 const lines=trip.frames.map((f,k)=>'Frame '+f.n+' · '+f.report+'\nYour note: '+f.choices[v.log[k]]+'\n'+f.why);
 return {score,lines,text:['Inside the Hive | Snowman’s Apiary','Practice inspection · '+trip.name+' · '+score+' of '+trip.frames.length+' correct',...lines,trip.summary,'Illustrated examples for learning. These are not observations from a real colony.'].join('\n\n')};
}

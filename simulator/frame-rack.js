// Common dimensions from the Minnesota Bee Lab. Heights are in eighths
// of an inch. Compare changes in frame height, never infer actual bee
// space by subtracting nominal outside dimensions of two components.
import {sum,choice,check,amount,clamp,id,log,noise} from './core.js?v=1-23-4';
import {SITES} from './data.js?v=1-23-4';

export const frameSizes={
  deep:{name:'Deep',eighths:73,label:'9⅛',cost:420},
  medium:{name:'Medium',eighths:50,label:'6¼',cost:375},
  shallow:{name:'Shallow',eighths:43,label:'5⅜',cost:355}
};
export const barLength=19;
export const frameOptions={wax:['Wax foundation',0],reinforced:['Reinforced foundation',70],guide:['Starter guide',-95]};
export const frameBoxes={frames:'Lower deep',expansion:'Upper deep',super:'Honey super'};
export const frameKey=layer=>layer==='body'?'frames':layer;
export const frameLayer=key=>key==='frames'?'body':key;
export const frameStock=g=>g.looseFrames||[];
export const rackLimit=120;
export const shelfValue=g=>sum(frameStock(g).map(x=>resale(x.paid)));
export const resale=paid=>Math.floor(paid*.50);
export function matchDepth(box,depth){
  const x=frameSizes[choice(box,frameSizes)],y=frameSizes[choice(depth,frameSizes)];
  const change=x.eighths-y.eighths;
  return {box:x,candidate:y,change,mm:Math.round(change*25.4/8*10)/10,
    status:change>0?'Too short':change<0?'Too deep':'Matching depth'};
}
export function unitFrame(depth,kind){
  const q=frameSizes[choice(depth,frameSizes)],extra=frameOptions[choice(kind,frameOptions)][1];
  return q.cost+extra;
}
export function loosePlan(g,depth,kind,qty){
  const count=choice(Number(qty),[1,4,10]);
  const unit=unitFrame(depth,kind);
  check(frameStock(g).length+count<=rackLimit,'The loose frame shelf is full.');
  return {count,unit,cost:unit*count,depth,kind};
}
export function slotFor(h,key,n){
  const p=h.parts[choice(key,frameBoxes)];
  check(p,'That box is no longer on this hive.');
  const index=amount(n,1,h.width)-1;
  return {p,index,f:p.rack?.[index]};
}
export const rackCount=p=>p?.rack?sum(p.rack.map(f=>f.drawn)):0;
export const drawnShare=p=>p?.rack?rackCount(p)/(100*p.width):(p?.drawn??100)/100;
export const selectedComb=(p,n)=>p?.rack?.[n-1];
export const fromKit=p=>!p.vendor||p.vendor==='used';
const toBand=n=>Math.min(4,Math.floor(n/25));
export const bands=['Just started','Under half','Half or more','Nearly complete','Fully drawn'];
export const checkAge=(p,f)=>p.age-f.inspected;
export const localAge=(p,f)=>p.age-f.added;
export const knownDays=(p,f)=>p.age-f.monitored;
export const readyTag=p=>!!p?.turn?.checked&&p.turn.at===p.age;
export const inProgress=h=>h.parts?.frames?.turn||h.parts?.expansion?.turn;
export const remains=r=>!!(r.honey||r.pollen);
export const bandName=f=>bands[f.view];
export const trimNeeded=f=>f.damage>=35;

// Register individual pieces only for a box the player has examined.
// 'added' is service in this box. We cannot reconstruct prior use.
function ensureRack(g,h,key){
  const p=h.parts[key];
  if(!p.rack)p.rack=Array.from({length:h.width},(_,i)=>({
    id:id(g),kind:p.foundation||'wax',added:0,monitored:p.age,inspected:p.age,unknown:fromKit(p),fresh:false,bout:false,
    drawn:p.drawn??100,view:0,exposure:0,
    damage:Math.min(95,Math.round((100-p.condition)*(.45+.84*noise(g.seed,h.id+i,4541)))),
    seen:0,evidence:null
  }));
  return p;
}
export function mapBox(g,h,key){
  const p=ensureRack(g,h,key);
  for(const f of p.rack)seeFrame(g,h,key,p,f);
  if(p.turn){
    p.turn.at=p.age;
    p.turn.checked=!remains(p.turn)&&p.age>p.turn.mark;
  }
}
export function seeFrame(g,h,key,p,f){
  f.inspected=p.age;
  f.view=toBand(f.drawn);f.seen=f.damage;
  // This is the actual inspection date and physical stand, not an
  // inferred calendar date from a box clock that pauses in storage.
  f.evidence={day:g.day,stand:h.id,site:h.site,plot:h.plot,box:key,age:p.age};
}
export function activeFrameRecord(g,h,key,p,f){
  const e=f?.evidence;
  return e&&e.day>=0&&e.day<=g.day&&e.stand===h.id&&e.site===h.site&&e.plot===h.plot&&
    e.box===key&&e.age===f.inspected&&e.age<=p.age?e:null;
}
export function freshFrame(g,h,key,p,f){
  const e=activeFrameRecord(g,h,key,p,f);
  return !!e&&e.day===g.day&&e.age===p.age;
}
export function invalidateFrameEvidence(h){
  for(const p of Object.values(h.parts)){
    for(const f of p.rack||[])f.evidence=null;
    if(p.turn)p.turn.checked=false;
  }
}
export function edgeLoss(p,slot,severity){
  const f=selectedComb(p,slot);
  if(f)f.damage=Math.min(100,f.damage+severity);
}

export function workingFrame(p,n){
  const f=selectedComb(p,n);
  if(!f)return p;
  return {...p,rack:undefined,foundation:f.kind,drawn:f.drawn,
    service:f.exposure,edgeWear:f.damage,frameID:f.id};
}

// A tag is a claim against existing food use, never another food store.
// The game sets aside a share of a peripheral deep frame. No new brood
// is assigned there. Its position is outside the central face budget.
// A check is still required after both shares have cleared.
export function markRotation(g,h,p,n){
  const available=Math.max(0,h.honey-h.crop);
  const total=h.width*(1+Number(!!h.parts.expansion));
  const honey=Math.ceil(available/total);
  const pollen=Math.ceil(Math.round(h.pollen*1000)/total);
  p.turn={id:id(g),n,mark:p.age,at:p.age,checked:false,honey,pollen,first:[honey,pollen]};
}
export function useStores(h,honey,pollen){
  const r=inProgress(h);
  if(!r)return;
  r.honey=Math.max(0,r.honey-honey);
  r.pollen=Math.max(0,r.pollen-pollen);
}
export function faceUse(p,n){
  const r=p?.turn;
  if(!r||r.n!==n)return {honey:1,pollen:1};
  return {honey:r.honey/(r.first[0]||1),pollen:r.pollen/(r.first[1]||1)};
}
export function shelfPart(p){
  const {turn,...spare}=p;
  if(spare.rack)spare.rack=spare.rack.map(f=>({...f,evidence:null}));
  return spare;
}
export function refreshProgress(p){
  if(p.foundation)p.drawn=Math.max(1,Math.round(rackCount(p)/p.width));
}
export function crushRack(p,recovery){
  if(!p.rack)return;
  // Deduct the same gross work as the extraction quote. Distribute it
  // across frames with room to spare, including mixed starter types.
  let due=Math.min(rackCount(p)-p.width,recovery*p.width);
  while(due>0){
    const available=p.rack.filter(f=>f.drawn>1);
    const share=Math.ceil(due/available.length);
    for(const f of available){
      const cut=Math.min(due,share,f.drawn-1);
      f.drawn-=cut;due-=cut;f.bout=false;
      if(!due)break;
    }
  }
  refreshProgress(p);
}
// A building bout can outlast its starting cue. The 35% occupancy
// proxy and all pace values are tunable assumptions, not field cutoffs.
export const occupancyStart=.35;
export function drawingStep(active,use,incoming,effort,kind,left=100){
  const on=incoming>0&&effort>0&&(active||use>=occupancyStart);
  const pace=(kind==='guide'?2.6:4.1);
  const gain=on?Math.min(left,Math.ceil(effort*pace*(.5+.5*use))):0;
  return {gain,bout:on&&left>gain};
}
export function drawRack(g,h,w,key,p,flight=w.flight){
  const young=h.adult[0]+h.adult[1];
  const adults=sum(h.adult),deep=sum(h.eggs)+sum(h.drones);
  const stores=h.honey+h.feed;
  const active=key==='super'?sum(h.superCells||[])>0:key==='expansion'?deep>=8400:deep>0;
  const band=key==='super'?.08:.32;
  const effort=w.flow*w.flight*clamp(young/4400)*clamp((stores-80)/165);
  // The competition for construction time depends on existing use.
  // This response is illustrative. There is no fixed food-to-wax rate.
  const usage=clamp((deep+adults*.25+stores*7)/(h.width*(h.parts.expansion?3700:2350)));
  let gain=0;
  for(let i=0;i<p.rack.length;i++){
    const f=p.rack[i],offset=Math.abs(i-(h.width-1)*.5)/h.width;
    if(active&&offset<=band&&f.drawn>=25)f.exposure++;
    if(f.drawn===100||p.turn?.n===i+1){f.bout=false;continue}
    // Mapping a kit must not change the underlying pace for that set.
    if(f.fresh){
      const incoming=w.flow*flight*(h.adult[3]+h.adult[4]*.06);
      const result=drawingStep(f.bout,usage,incoming,effort,f.kind,100-f.drawn);
      f.bout=result.bout;f.drawn+=result.gain;gain+=result.gain;
    }else if(effort>0){
      const add=Math.min(100-f.drawn,Math.ceil(effort*(f.kind==='guide'?2.6:4.1)));
      f.drawn+=add;gain+=add;
    }
  }
  if(gain){
    refreshProgress(p);
    if(rackCount(p)===100*p.width)log(g,frameBoxes[key]+' • All marked frames are fully drawn.',h,'yard');
  }
  return gain/p.width;
}
export function swapOne(p,n,blank,originalRoom){
  const next={...p,rack:p.rack.slice()};
  const frame={id:blank.id,kind:blank.kind,added:p.age,monitored:p.age,inspected:p.age,
    unknown:false,fresh:true,bout:false,drawn:blank.kind==='guide'?1:5,view:0,exposure:0,damage:0,seen:0,evidence:null};
  next.rack[n-1]=frame;
  if(originalRoom!==undefined)next.originalRoom=originalRoom;
  next.foundation??='wax';
  delete next.turn;
  refreshProgress(next);
  return next;
}

// The normal inspection can update a mapped frame. Confirming a marked
// position takes both faces in the same visit, or a paid box check.
export function seenDuringVisit(g,h,records){
  if(!records?.length)return;
  const done=new Set();
  for(const r of records){
    const key=frameKey(r.layer),slot=key+':'+r.frame;
    if(!h.parts[key]||done.has(slot)||!records.some(v=>v.frame===r.frame&&v.layer===r.layer&&v.side!==r.side))continue;
    // Only the frame actually inspected on both sides gets a dated record.
    const p=ensureRack(g,h,key),f=selectedComb(p,r.frame);
    done.add(slot);seeFrame(g,h,key,p,f);
    if(p.turn?.n===r.frame){
      p.turn.at=p.age;
      p.turn.checked=p.age>p.turn.mark&&!remains(p.turn);
    }
  }
}
export function handlingCost(h,records){
  let high=0;
  for(const r of records||[]){
    const f=selectedComb(h.parts[frameKey(r.layer)],r.frame);
    if(f&&trimNeeded(f))high=Math.max(high,f.damage);
  }
  return high*.002;
}

const valid=ok=>check(ok,'Invalid frame workshop record.');
const integer=(n,a,b)=>valid(Number.isSafeInteger(n)&&n>=a&&n<=b);
const only=(obj,names)=>valid(obj&&typeof obj==='object'&&!Array.isArray(obj)&&
  Object.keys(obj).length===names.length&&names.every(k=>Object.hasOwn(obj,k)));
export function verifyFrameStock(g,unique){
  if(g.looseFrames===undefined)return;
  valid(Array.isArray(g.looseFrames)&&g.looseFrames.length>0&&g.looseFrames.length<=rackLimit);
  for(const r of g.looseFrames){
    only(r,['id','depth','kind','paid']);
    unique(r);valid(r.paid===unitFrame(r.depth,r.kind));
  }
}
export function verifyRack(key,p,unique,inHive,h=null){
  valid(p.turn===undefined||inHive&&p.rack&&key!=='super');
  if(p.rack===undefined)return;
  choice(key,frameBoxes);
  valid(Array.isArray(p.rack)&&p.rack.length===p.width&&[8,10].includes(p.width));
  valid(p.foundation?Math.max(1,Math.round(rackCount(p)/p.width))===p.drawn:
    p.rack.every(f=>f.drawn===100));
  for(const f of p.rack){
    only(f,['id','kind','added','monitored','inspected','unknown','fresh','bout','drawn','view','exposure','damage','seen','evidence']);
    unique(f);choice(f.kind,frameOptions);
    integer(f.added,0,p.age);integer(f.monitored,f.added,p.age);integer(f.inspected,f.monitored,p.age);
    valid(typeof f.unknown==='boolean'&&typeof f.fresh==='boolean'&&typeof f.bout==='boolean');
    valid(!f.bout||f.fresh&&f.drawn<100);
    valid(f.fresh?!f.unknown&&f.monitored===f.added:f.added===0);
    integer(f.drawn,1,100);integer(f.view,0,4);
    integer(f.exposure,0,p.age-f.monitored);integer(f.damage,0,100);integer(f.seen,0,100);
    const e=f.evidence;
    if(e!==null){
      valid(inHive&&h);only(e,['day','stand','site','plot','box','age']);
      integer(e.day,0,36524);integer(e.stand,1,1e12);choice(e.site,SITES);
      integer(e.plot,0,36524);choice(e.box,frameBoxes);integer(e.age,0,p.age);
      valid(e.stand===h.id&&e.box===key&&e.age===f.inspected);
    }
  }
  if(p.turn!==undefined){
    const r=p.turn;
    only(r,['id','n','mark','at','checked','first','honey','pollen']);
    unique(r);valid(r.n===1||r.n===p.width);
    integer(r.mark,p.rack[r.n-1].monitored,p.age);integer(r.at,r.mark,p.age);
    valid(Array.isArray(r.first)&&r.first.length===2);
    for(const x of r.first)integer(x,0,1e12);
    integer(r.honey,0,r.first[0]);integer(r.pollen,0,r.first[1]);
    valid(typeof r.checked==='boolean'&&(!r.checked||!remains(r)&&r.at>r.mark));
  }
}
export function verifyStandFrames(h,unique){
  valid(!h.parts.frames.turn||!h.parts.expansion?.turn);
  for(const [key,p] of Object.entries(h.parts))verifyRack(key,p,unique,true,h);
}

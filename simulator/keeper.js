// Keeper skills and protection. Amounts are game cents and work hours.
// No course models biological tolerance or gives real equipment advice.
import {cash,hours,crewHours,id,check,choice,clamp,log,profile} from './core.js?v=1-23-4';
import {trail,verifyPuffs,smokeState} from './bellows.js?v=1-23-4';

export const courses={
  touch:{name:'A steady return',fee:650,time:2,copy:'Use an empty training frame. Heavy gloves no longer add a minute to a gentle lift. A forced return can still injure bees.'},
  order:{name:'Plan the opening',fee:850,time:2,copy:'Rehearse the order of work on empty boxes. Covered waiting bars and a frame rest reduce disturbance more effectively.'},
  watch:{name:'Read the guards',fee:1100,time:2,copy:'Review entrance and veil observations with Mae. Reading changes in defense reduces exposure to a sting. It cannot remove the risk.'}
};
export const clothes=['Jacket and veil','Full suit and veil','Fitted gloves','Long cuff gloves'];
export const roles={owner:'You',mae:'Mae',staff:'Crew member',off:'On a break'};
export const gloves={auto:'Use available coverage',flex:'Fitted gloves',heavy:'Long cuff gloves'};
export const mendPrice=[400,550,200,350];

const own=(g,k)=>g.keeper?.lessons.some(c=>c.key===k)??false;
const available=g=>!!(g.gear.suit||g.gear.gauntlets);
const make=()=>({choice:'auto',wear:[0,0,0,0],lessons:[],visits:[]});
export function role(g){
  return g.day>=g.restUntil?'owner':g.helpUntil>=g.day?'mae':
    crewHours(g)>(g.staff.used||0)?'staff':'off';
}
export function gearUp(g){
  const who=role(g),ownVisit=who==='owner',helper=who==='mae'||who==='staff';
  const selected=g.keeper?.choice||'auto';
  const heavy=helper||selected!=='flex'&&available(g);
  const suit=helper||!!g.gear.suit;
  const wear=!helper&&g.keeper?g.keeper.wear:[0,0,0,0];
  const fabric=wear[+suit],cuff=wear[2+Number(heavy)];
  const frayed=n=>clamp((n-39)/61);
  const touch=helper||own(g,'touch')||g.skill>=18;
  const order=helper||own(g,'order'),watch=helper||own(g,'watch');
  const slow=heavy&&!touch;
  const skill=ownVisit?g.skill:who==='mae'?24:11+g.staff.level*3;
  // A poor seam reduces added coverage. Protection acts on the wearer.
  // It never calms the colony or changes the weather.
  const body=(suit?.49:1)*(1+frayed(fabric)*.48);
  const grip=(heavy?.69:1)*(1+frayed(cuff)*.4);
  const risk=body*grip*(watch?.84:1);
  return {who,helper,suit,heavy,oneHour:who==='staff'&&crewHours(g)-(g.staff.used||0)===1,fabric,cuff,slow,skill,order,watch,touch,risk,
    trouble:Math.max(fabric,cuff)>=60,
    lift:slow?4:3,
    rough:(heavy&&!touch?1.12:1)*(touch?.93:1)};
}
export function serviceable(g,i){
  return i===0||i===2||i===1&&!!g.gear.suit||i===3&&available(g);
}
export function giveBack(g,key){
  if(!g.keeper||!['suit','gauntlets'].includes(key))return;
  if(!g.gear.suit)g.keeper.wear[1]=0;
  if(!available(g)){
    g.keeper.wear[3]=0;
    if(g.keeper.choice==='heavy')g.keeper.choice='auto';
  }
}
export function briefing(g,a){
  const kit=g.keeper||make(),key=a.key;
  if(a.type==='gloves'){
    choice(key,gloves);
    check(key!=='heavy'||available(g),'Long cuffs come with the suit or a separate pair.');
    check(kit.choice!==key,'That option is already selected.');
    kit.choice=key;g.keeper=kit;
    return 'Glove preference saved for future visits.';
  }
  if(a.type==='repairGear'){
    const i=['0','1','2','3'].indexOf(key);
    check(i>=0&&serviceable(g,i)&&kit.wear[i]>0,'Choose a worn item you own.');
    hours(g,1);cash(g,-mendPrice[i],'Clothing service • '+clothes[i]);
    kit.wear[i]=0;g.keeper=kit;return 'Service complete. Protection still has limits.';
  }
  if(a.type==='learn'){
    const plan=courses[choice(key,courses)];
    check(!own(g,key),'This course is already complete.');
    hours(g,plan.time);const bill=cash(g,-plan.fee,'Practice with Mae • '+plan.name);
    kit.lessons.push({key,day:g.day,transaction:bill.id});g.keeper=kit;
    log(g,'Practice with Mae • '+plan.name,null,'care');
    return 'Lesson complete. No hive was opened.';
  }
  if(a.type==='mentor'){
    check(g.day<g.restUntil,'Help is available during a confidence break.');
    check(g.helpUntil<g.day,'Mae is already covering this recovery break.');
    cash(g,-1250,'Helper for a recovery break');g.helpUntil=g.day+2;
    return 'Mae will cover visits for three simulated days.';
  }
  if(a.type==='break'){
    check(g.restUntil<=g.day&&kit.visits.some(r=>r.person==='owner'&&r.stung&&r.day<=g.day&&g.day-r.day<7),'No recent sting in your own visits.');
    const last=kit.visits.find(r=>r.person==='owner'&&r.stung&&r.day<=g.day);
    check(last.id!==kit.recovered,'A break for this visit has already been taken.');
    kit.recovered=last.id;g.restUntil=g.day+2;
    log(g,'You scheduled a short break from hive work. The market and office stay open.',null,'care');
    return 'Two game days away from hive work. You can hire a helper.';
  }
  throw new Error('Choose a keeper action.');
}
export function bookVisit(g,kit,duration){
  check(kit.who!=='off','Use a helper or take a confidence break.');
  const labor=duration>45?2:1;
  if(kit.who==='staff'){
    check((g.staff.used||0)+labor<=crewHours(g),'No crew hours left for this inspection.');
    g.staff.used=(g.staff.used||0)+labor;
  }
  // The owner still schedules the visit, even with someone at the hive.
  hours(g,kit.helper?1:labor);
}
export function planReport(g,a,duration,smoke,age,frames){
  const kit=gearUp(g),opened=a.unsealed??-1,times=a.puffs;
  if(times===undefined){
    check(a.unsealed===undefined,'Missing smoke record.');
    const fallback=smokeState(smoke,age);
    return {kit,hot:smoke===3?3:0,factor:fallback.factor};
  }
  verifyPuffs(times,duration,smoke,age,opened);
  check((opened!==-1)===(a.opened!==false)&&(!frames||opened>=0),'Check the opening time.');
  if(a.work&&opened>=0){
    const w=a.work,n=duration-opened;
    check(w.open+w.covered+w.lifted<=n&&w.upperOpen+w.upperCovered+w.upperLifted<=n,'The frames exceed open time.');
  }
  return {kit,times:[...times],opened,...trail(times,duration,opened)};
}
export function workFactor(kit,v,g){
  if(!kit.order)return 1;
  const supported=g.gear.rest?.06:0;
  return 1-supported-((v?.covered||v?.upperCovered) ? .07 : 0);
}
export function guardSign(h,w,minutes,forced,signal,lifted){
  // A descriptive cue only. The final roll is never exposed here.
  const pressure=(h.stress>.8?.48:0)+(w.flow<.45?.28:0)+(w.wet||w.wind>23?.18:0)+
    (forced?.91:0)+minutes/49+(signal.excess?.9:0)+(lifted?.09:0)-signal.cover*.2;
  return pressure>=1.15?'Veil bumps':pressure>=.61?'More guards in flight':'Few guards aloft';
}
export function puffLoss(p,draw,disruption){
  if(!p.hot)return 0;
  // Compatibility for older untimed test and scenario inputs.
  if(!p.times)return 3;
  const burden=Math.min(1.2,p.hot*.11+disruption*.15);
  return Math.round(Math.max(0,burden-draw)*5);
}
// A guard sting and a handling loss are separate. Each charged worker
// leaves exactly one cohort. A break only applies to the person present.
export function updateKeeper(g,h,kit,stung,rough,frames,lost){
  const who=kit.who;
  if(stung){
    if(who==='owner'){
      g.stings++;g.confidence=Math.max(0,g.confidence-13);
      if(profile(g).rest&&g.confidence<62)g.restUntil=g.day+3;
    }
    const note=who==='owner'?'A guard stung through a gap.':who==='mae'?'Mae reported a sting during the visit.':'A crew member reported a sting during the visit.';
    log(g,note+(lost?' One guard lost.':'')+' Protection reduces risk but cannot remove it.',h,'care');
  }else if(!rough&&who==='owner'&&frames)g.confidence=Math.min(100,g.confidence+3);
  if(frames&&!rough&&who==='owner'&&h.visit!==g.day+1&&g.keeper?.practiceDay!==g.day){
    g.skill=Math.min(30,g.skill+1);
    (g.keeper??=make()).practiceDay=g.day;
  }
  if(frames)h.visit=g.day+1;
}
export function fileVisit(g,h,p,events){
  if(!p.times)return;
  const k=g.keeper??=make(),kit=p.kit;
  const {duration,frames,rough,stung,guardLost,losses,heatLost,signal,wind,cold,dearth,covered,cleared}=events;
  const row={
    id:id(g),day:g.day,stand:h.id,person:kit.who,duration,frames,opened:p.opened,times:p.times,
    suit:kit.suit,heavy:kit.heavy,slow:kit.slow,fabric:kit.fabric,cuff:kit.cuff,order:kit.order,watch:kit.watch,
    rough,stung,guardLost,losses,heatLost,signal,wind,cold,dearth,covered,cleared
  };
  k.visits.unshift(row);k.visits.length=Math.min(k.visits.length,12);
  if(!kit.helper){
    const rub=Math.max(1,Math.ceil(duration/21+frames*.45)+(rough?3:0));
    const body=+kit.suit,hand=2+Number(kit.heavy);
    k.wear[body]=Math.min(100,k.wear[body]+Math.max(1,Math.floor(rub*.6)));
    k.wear[hand]=Math.min(100,k.wear[hand]+rub);
    if(kit.cuff<60&&k.wear[hand]>=60||kit.fabric<60&&k.wear[body]>=60)
      log(g,'Wear at a seam. Review clothing at the keeper’s bench.',null,'care');
  }
  return row;
}
export function checkKeeper(g,unique){
  if(g.keeper===undefined){
    check(!g.hives.some(h=>h.reading?.handling?.session||h.history?.some(r=>r.handling?.session)),'Missing keeper record.');
    return;
  }
  const k=g.keeper;
  const valid=ok=>check(ok,'Invalid keeper record.');
  const within=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
  const day=n=>within(n,0,g.lab?36524:g.day);
  valid(k&&typeof k==='object'&&!Array.isArray(k)&&g.started);
  choice(k.choice,gloves);
  valid(k.choice!=='heavy'||available(g));
  valid(Array.isArray(k.wear)&&k.wear.length===4&&k.wear.every((n,i)=>within(n,0,100)&&(!n||serviceable(g,i))));
  valid(Array.isArray(k.lessons)&&k.lessons.length<=3);
  const coursesSeen=new Set(),payments=new Set();
  for(const v of k.lessons){
    valid(v&&day(v.day)&&within(v.transaction,1,g.serial)&&!coursesSeen.has(v.key)&&!payments.has(v.transaction));
    const plan=courses[choice(v.key,courses)];
    coursesSeen.add(v.key);payments.add(v.transaction);
    const bill=g.ledger.find(b=>b.id===v.transaction);
    valid(bill?bill.day===v.day&&bill.cents===-plan.fee&&bill.type==='expense'&&bill.text==='Practice with Mae • '+plan.name:
      !!g.ledgerCarry&&v.transaction<g.ledger.at(-1).id);
  }
  valid(Array.isArray(k.visits)&&k.visits.length<=12);
  if(k.practiceDay!==undefined)valid(day(k.practiceDay));
  if(k.recovered!==undefined)valid(within(k.recovered,1,g.serial));
  let prior=g.serial+1;
  for(const v of k.visits){
    valid(v&&v.id<prior&&day(v.day)&&within(v.stand,1,g.serial)&&within(v.frames,0,20));
    unique(v);prior=v.id;
    choice(v.person,['owner','mae','staff']);choice(v.signal,['Few guards aloft','More guards in flight','Veil bumps']);
    for(const key of ['suit','heavy','slow','order','watch','rough','stung','wind','cold','dearth','covered','cleared'])
      valid(typeof v[key]==='boolean');
    valid(within(v.fabric,0,100)&&within(v.cuff,0,100)&&(!v.slow||v.heavy));
    valid(v.person==='owner'||v.heavy&&v.suit&&!v.fabric&&!v.cuff&&v.order&&v.watch&&!v.slow);
    valid(within(v.losses,0,1000000)&&within(v.heatLost,0,6)&&v.heatLost<=v.losses&&v.guardLost===Number(v.stung));
    valid(Array.isArray(v.times));
    verifyPuffs(v.times,v.duration,v.times.length,v.times.length?v.duration-v.times.at(-1):0,v.opened);
    valid((v.opened>=0||!v.frames&&v.times.length>0)&&(!v.cleared||v.frames>0));
    const hot=trail(v.times,v.duration,v.opened).hot>0;
    if(v.heatLost)valid(hot);
    valid(v.rough||v.losses===v.heatLost);
  }
  // The global replay and per-colony journals can age out independently.
  // Where both still exist, verify the amounts and frame-session links.
  const replay=new Map(k.visits.map(v=>[v.id,v]));
  const cutoff=k.visits.length<12?0:k.visits.at(-1).id;
  const seen=new Set();
  for(const h of g.hives){
    for(const r of [...(h.history||[]),h.reading]){
      const z=r?.handling;
      if(!z?.session)continue;
      valid(within(z.session,1,g.serial));
      if(r!==h.reading){valid(!seen.has(z.session));seen.add(z.session)}
      if(z.session<cutoff)continue;
      const v=replay.get(z.session);
      valid(v&&v.frames&&h.id===v.stand&&r.day===v.day&&z.minutes===v.duration&&z.frames===v.frames&&z.smoke===v.times.length&&
        z.smokeAge===(z.smoke?v.duration-v.times.at(-1):0)&&z.rough===v.rough&&z.losses===v.losses&&z.stung===v.stung&&
        z.hot===(trail(v.times,v.duration,v.opened).hot>0));
    }
  }
}

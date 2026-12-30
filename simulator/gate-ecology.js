import {entranceSample,sameSample} from './pollen-watch.js?v=1-22';
import {thermalLoad} from './atmosphere.js?v=1-22';
import {lowerBlocked,exitOpen} from './winter.js?v=1-22';
// Wildlife and landing-board traces are illustrative. One tick per simulated
// day, never one per animation pass. A trace records losses already charged
// to the existing worker and food accounts, with no harvest credit.
import {localSky} from './flora.js?v=1-22';
import {FEEDERS} from './data.js?v=1-22';
import {choice,check,clamp,roll,id,sum,sky,cash,log,hours} from './core.js?v=1-22';

export const visitorNames={
  worker:'Returning worker',circuit:'Orientation flights',rush:'Nectar traffic',
  struggle:'Fighting at the door',fan:'Heat & bearding',quiet:'Quiet entrance',
  wasp:'Yellowjacket',mouse:'Mouse signs',skunk:'Night scratches',ant:'Ant trail',
  bird:'Barn swallow',feed:'Exposed food',crack:'Open seam',frost:'Snow bank'
};
export const outsideModes=['quiet','fan','struggle','rush','circuit','worker'];
export const fixtures={
  shield:['Fit a robbing screen',850,1,'A different approach to the opening makes direct rushes harder. It takes time to maintain.'],
  fence:['Fit a wildlife barrier',1300,2,'A low barrier keeps paws back from the landing board. It cannot exclude insects or small rodents.'],
  guard:['Fit a mouse guard',500,1,'A fitted grate narrows access for mice. It will not clear a nest already inside.'],
  support:['Call the wildlife helper',950,1,'A local helper checks the signs and clears nesting debris in the simulation. Repair wear separately.'],
  tidy:['Clear spills & tall grass',0,1,'Clean the stand and approach. Old scent and returning visitors can linger.'],
  service:['Service barriers',225,1,'Restore the screen and fence. Check the mouse guard as a separate hive component.']
};
export const activeGuard=h=>h.parts.guard?.condition>=30;
const reachable=h=>({ground:1,blocks:.42,timber:.12,metal:.07})[h.stand];
export const visitorRisk=h=>!!(h.wild?.mouse||h.wild?.tracks||h.wild?.wasps>=3);
export const protectedRush=h=>(h.wild?.shield||0)>=20;
export const ensureWild=h=>h.wild??={
  shield:0,fence:0,wasps:0,tracks:0,mouse:0,visits:0,taken:0,gnawed:0,
  skunkLoss:0,waspLoss:0,events:[],observed:[]
};
function trace(g,h,key,n=0,oz=0,detail=''){
  const v=ensureWild(h);
  v.events.unshift({id:id(g),day:g.day,key,n,oz});
  v.events.length=Math.min(v.events.length,g.hives.length>150?4:16);
  if(detail)log(g,detail,h,'wildlife');
}
export function encounter(g,h,w,risk,eat,lose){
  const n=sum(h.adult),weak=clamp(1-n/12000);
  const f=h.feeder&&h.feed?FEEDERS[h.feeder][3]:0;
  const exposed=clamp(f+h.spill+(h.leak?.3:0)+(h.rob?.45:0),0,2);
  const flight=w.temp>=54&&w.wind<29&&!w.snow&&!w.wet;
  const lean=w.flow<.55||w.drought;
  let v=h.wild;
  if(v){
    if(v.tracks)v.tracks--;
    const maintained=protectedRush(h),fenced=v.fence>=20;
    if(v.shield>1&&g.day%7===0)v.shield=Math.max(1,v.shield-(w.wet?3:1));
    if(v.fence>1&&g.day%13===0)v.fence=Math.max(1,v.fence-(w.gust>30?4:1));
    if(maintained&&!protectedRush(h)||fenced&&v.fence<20){
      log(g,'The outside barriers are wearing thin. Watch the entrance before the next busy spell.',h,'yard');
    }
  }
  // A visit to collect debris is distinct from repeated pressure on a weak hive.
  const late=w.j>188&&w.j<307;
  const interest=flight&&late?(lean?.052:.009)+exposed*.09:0;
  if(interest&&roll(g,h,611)<interest*risk){
    v=ensureWild(h);
    const first=!v.wasps;
    v.wasps=clamp(v.wasps+(lean?1.35:.7)+exposed*.8,0,8);
    if(first)trace(g,h,'wasp');
  }
  if(v?.wasps){
    const before=v.wasps;
    if(flight&&late&&v.wasps>=2&&(exposed>.3||weak>.1)){
      const defense=(h.reduced?.66:1)*(protectedRush(h) ? .19 : 1);
      const pressure=v.wasps*defense*risk*(lean?1:.48);
      if(roll(g,h,612)<clamp(pressure*(.09+weak*.17))){
        const count=lose(h,Math.max(1,Math.floor(pressure*(.42+weak*1.7))));
        const target=weak>.25||exposed>.7?Math.floor(pressure*.6):0;
        const stolen=target?target-eat(h,target,target,target,true):0;
        v.taken+=stolen;v.waspLoss+=count;
        trace(g,h,'wasp',count,stolen,v.waspLoss===count||g.day%9===0?
          'Yellowjackets keep returning to the entrance. Guards are struggling. Look for spills, cracks and exposed feed.':'');
      }
    }
    v.wasps=clamp(before-(!flight||!late?1.8:exposed<.15||protectedRush(h) ? .84 : lean ? .12 : .38),0,8);
  }
  // Independent night events. No suggestion to approach or handle an animal.
  if(w.temp<34&&!(v?.mouse)&&!activeGuard(h)&&roll(g,h,113)<.003*risk){
    v=ensureWild(h);v.mouse=1;
    trace(g,h,'mouse',0,0,'Chewed wax and grass near the entrance. A small animal may be sheltering inside. Review the outside signs.');
  }
  if(v?.mouse){
    const old=v.mouse++;
    if(old===1||old%5===0){
      const target=old===1?7:3,amount=target-eat(h,target,target,target,true);
      v.gnawed+=amount;
      h.parts.frames.condition=Math.max(0,h.parts.frames.condition-(old===1?1.2:.48));
      trace(g,h,'mouse',0,amount);
    }
    if((w.temp>58&&w.flight>.55&&old>=4)||old>=27){
      v.mouse=0;log(g,'Fresh mouse signs have stopped. Check the guard and the condition of the frames.',h,'wildlife');
    }
  }
  const skunk=w.temp>45&&(!w.wet||v?.tracks)&&w.j>56&&w.j<330;
  if(skunk&&(weak>.24||h.stand==='ground'||v?.tracks)){
    const odds=reachable(h)*((v?.tracks ? .22 : .0023)+weak*.002)*(v?.fence>=20 ? .07 : 1)*risk;
    if(roll(g,h,613)<odds){
      v=ensureWild(h);const count=Math.min(h.adult[2],Math.round(4+roll(g,h,614)*17));
      h.adult[2]-=count;h.lost+=count;v.skunkLoss+=count;
      v.visits++;v.tracks=4;
      if(count)h.stress=clamp(h.stress+.2,0,7);
      trace(g,h,'skunk',count,0,'Fresh claw marks and disturbed guards after dark. Check the height of the stand and the wildlife barrier.');
    }
  }
}

// Shared game cooling index. A narrow lower door helps with intruders
// but constrains cooling in hot weather. It does not seal the hive.
export function coolingLoad(h,w,imp={},wholeDay=false){
  const base=thermalLoad(w,wholeDay);
  const restriction=h.reduced?1.27:1;
  return base*restriction*(imp.shade ? .62 : 1)*(imp.water ? .54 : 1);
}
const visibleConditions=['day','temp','wind','weather','traffic','reduced','guard','screen','water','shade'];
export const sameWatch=(a,b)=>!!a&&visibleConditions.every(k=>a[k]===b[k])&&a.signs.join()===b.signs.join()&&sameSample(a,b);
export function watchReport(g,h,w=sky(g)){
  const l=g.sites.find(s=>s.key===h.site),imp=l?.improved||{};
  if(l)w=localSky(g,l,w);
  const hot=coolingLoad(h,w,imp);
  const beard=hot>.46+roll(g,h,625)*.25-clamp(sum(h.adult)/44000)*.14;
  const v=h.wild,active=w.flight>.07&&(w.high??w.temp)>48&&exitOpen(h);
  const firstFlight=h.adult[1]>320&&w.flight>.43&&roll(g,h,620)<.21;
  const normal=h.adult[3]>2400&&w.flow>.75&&w.flight>.53;
  const mode=!active?'quiet':h.rob&&!w.wet&&w.flight>.16?'struggle':beard?'fan':firstFlight?'circuit':normal?'rush':'worker';
  const signs=[mode];
  if(active&&v?.wasps>=.18)signs.push('wasp');
  if(v?.mouse)signs.push('mouse');
  if(v?.tracks)signs.push('skunk');
  if(h.ants>=1&&w.temp>48)signs.push('ant');
  if(h.spill>.08||h.feed&&['open','entrance'].includes(h.feeder))signs.push('feed');
  if(h.leak||h.parts.cover.condition<30)signs.push('crack');
  if(lowerBlocked(h))signs.push('frost');
  if(active&&w.j>105&&w.j<272&&roll(g,null,621)<.23)signs.push('bird');
  const volume=active?Math.max(1,Math.round(w.flight*(h.adult[3]/510+1)*(1-hot*.36)+(mode==='struggle'?4:0))):0;
  // A broad visible band only. No virtual perfect count or mite reading.
  const traffic=!volume?'Still':volume<5?'Light':volume<14?'Steady':'Busy';
  return {day:g.day,mode,signs,traffic,arrivals:entranceSample(g,h,w,traffic,mode),temp:w.temp,wind:w.wind,weather:w.name,
    reduced:h.reduced,guard:activeGuard(h),screen:protectedRush(h),water:!!imp.water,shade:!!imp.shade};
}
export function outsideQuote(g,h,key){
  choice(key,fixtures);
  const [title,cost,work,help]=fixtures[key],v=h.wild;
  const blocked=key==='shield'&&v?.shield||key==='fence'&&v?.fence||key==='guard'&&h.parts.guard;
  const issue=blocked?'Already fitted.':
    key==='guard'&&v?.mouse?'Fresh nesting signs. Ask the wildlife helper for a check before fitting a guard.':
    key==='support'&&!v?.mouse?'No active mouse signs to check.':
    key==='service'&&![v?.shield,v?.fence].some(x=>x>0&&x<95)?'No worn barriers to service.':
    h.quarantine&&['support','guard'].includes(key)?'Finish the movement review first.':'';
  return {title,cost,work,help,issue};
}
export function outsideAction(g,h,key){
  const v=ensureWild(h);
  if(key==='record'){
    const report=watchReport(g,h);
    const prior=v.observed[0];
    check(!sameWatch(prior,report),'These signs are already in the journal.');
    v.observed.unshift({id:id(g),...report});v.observed.length=Math.min(12,v.observed.length);
    log(g,'Landing board • '+report.signs.map(k=>visitorNames[k]).join(' • '),h,'watch');
    return 'Outside observation saved. The hive stayed closed.';
  }
  const {title,cost,work,issue}=outsideQuote(g,h,key);
  check(!issue,issue);hours(g,work);
  if(cost)cash(g,-cost,title,['guard','fence','shield'].includes(key)?'asset':'expense');
  if(key==='guard')h.parts.guard={width:h.width,age:0,condition:100,depth:'guard'};
  if(key==='support')v.mouse=0;
  if(key==='shield'||key==='fence')v[key]=100;
  if(key==='tidy'){h.weeds=h.spill=0;h.ants*=.35}
  if(key==='service'){
    if(v.shield)v.shield=100;
    if(v.fence)v.fence=100;
  }
  log(g,title,h,'yard');return title+' • Complete.';
}
export const exteriorValue=h=>Math.floor((h.wild?.shield||0)*.5*8.5+(h.wild?.fence||0)*.5*13);
export function visitorTrial(h,key){
  const v=ensureWild(h);
  if(key==='wasp'){v.wasps=6;h.spill=1.6}
  if(key==='mouse')v.mouse=1;
  if(key==='skunk')v.tracks=4;
  if(key==='clear'){v.tracks=v.wasps=v.mouse=0}
}

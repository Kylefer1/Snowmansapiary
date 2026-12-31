import {mapBox,invalidateFrameEvidence} from './frame-rack.js?v=1-24-0';
import {doFrameWork} from './frame-work.js?v=1-24-0';
import {summerYard,expandStation} from './summer.js?v=1-24-0';
import {nightCount} from './loss-record.js?v=1-24-0';
import {discardPortion,currentDiet,dietRules} from './nutrition.js?v=1-24-0';
import {fileCount} from './worker-survey.js?v=1-24-0';
import {planFace} from './comb-plan.js?v=1-24-0';
import {recordFace} from './face-log.js?v=1-24-0';
import {activityMarker,marks,repairMeter} from './instruments.js?v=1-24-0';
import {fileOutlook,checkDay,atPlan} from './outlook.js?v=1-24-0';
import {shelter,uncover} from './lid.js?v=1-24-0';
import {clearTray} from './mites.js?v=1-24-0';
import {fightWatch,yardTraffic,finishTraffic,trialFeed,clearContest,setupFight} from './robbery.js?v=1-24-0';
import {coldWatch,winterScenario,testWinter,clearEntrance} from './winter.js?v=1-24-0';
import {writeReading} from './study-notes.js?v=1-24-0';
import {quietChange,queenFeatures,resetQueens,succession} from './queens.js?v=1-24-0';
import {moveDay,recordArrival,departAgain,setAccess,shiftSearches} from './scouts.js?v=1-24-0';
import {landscapeDay,changeBed,setNotice,shiftFields} from './habitat.js?v=1-24-0';
import {initialField,planted} from './flora.js?v=1-24-0';
import {visitorTrial} from './gate-ecology.js?v=1-24-0';
import {claimWindow,claims} from './counter-service.js?v=1-24-0';
import {attention,buyerAction,collect,shiftDates} from './buyers.js?v=1-24-0';
import {storeAction} from './lots.js?v=1-24-0';
import {DAY,VERSION,PROFILES,SITES,GEAR,WEATHER,CLIMATES,DEV_SEEDS,OFFERS} from './data.js?v=1-24-0';
import {localSeasonDay,check,choice,amount,label,cash,log,award,profile,sky,land,roll,hive,date,stamp,active,message,clamp,sum,countLabel} from './core.js?v=1-24-0';
import {liveDay,lose,loseGuard,workers,brood,food,fail,adults,colony,telemetry,observe,depart,spiderHunt} from './colony.js?v=1-24-0';
import {manage,receive,addHive} from './apiary.js?v=1-24-0';
import {superRoom,delayed} from './woodware.js?v=1-24-0';
import {visitingSwarm} from './recovery.js?v=1-24-0';
import {honey,jarPrice,sellDay} from './honey.js?v=1-24-0';
import {runRoute,installLot} from './operations.js?v=1-24-0';
import {newBook,outstanding,billWindow} from './supplier-bills.js?v=1-24-0';
import {tradeDay,business,notice,scam,capacity} from './business.js?v=1-24-0';

export function fresh(options={},now=Date.now()){
  const difficulty=choice(options.difficulty||'standard',PROFILES);
  const g={
    version:VERSION,lab:false,infinite:false,seed:amount(options.seed??713,1,2147483646),
    day:0,clock:now,mode:choice(options.mode||'season',['calendar','season']),paused:false,
    difficulty,custom:{},name:label(options.name||'Clover & Pine'),started:false,strict:!!options.strict,
    sideTrade:options.sideTrade!==false,negotiated:false,deal:0,retired:false,exitValue:0,
    serial:0,cash:0,broughtForward:0,ledger:[],income:0,expenses:0,openingProfit:0,annual:[],log:[],milestones:{},
    climate:choice(options.climate??'prairie',CLIMATES),outlooks:[],
    weather:'natural',weatherUntil:-1,dryUntil:-1,location:'yard',sites:[land('yard')],researched:['yard'],
    selected:0,hiveCount:0,hives:[],swarms:[],archive:[],routes:{},spares:[],orders:[],gear:{},fuel:0,
    hours:10,skill:0,confidence:80,stings:0,restUntil:0,helpUntil:-1,side:null,sideNext:0,
    bulk:0,bulkCost:0,quality:100,wax:0,cappings:0,harvested:0,soldOz:0,discarded:0,
    packs:[],batches:[],price:{...jarPrice},art:'Sprig',ink:'Clover',proof:false,artwork:false,roll:0,prints:0,
    lastMarket:-1,marketSales:0,loyal:0,reputation:0,directDay:-1,receipt:null,autoMarket:null,
    staff:{count:0,task:'yard',level:0,last:0,arrears:0},shop:{open:false,last:-1,sales:0,stock:[],arrears:0},
    search:'',registered:'',permitUntil:-1,mark:null,records:[],mail:[],followup:-1,
    web:null,webOrders:[],adsUntil:-1,loan:null,vendorBook:newBook(),settings:{quality:'high',speed:'regular',sound:false,ambient:false,motion:true,mentor:true}
  };
  cash(g,40000,'Personal startup investment','capital');return g;
}
function step(g){
  g.day++;const w=sky(g);checkDay(g,w);
  if(w.j===1){
    // Close December before booking any receipts or bills dated January 1.
    const net=g.income-g.expenses;
    g.annual.unshift({year:date(g.day-1).getUTCFullYear(),operating:net-g.openingProfit,cash:g.cash});
    // Do not count an unpaid supplier purchase as free operating profit.
    const payable=outstanding(g),pending=payable-g.vendorBook.opening;
    if(pending)g.annual[0].stockChange=pending;
    if(net-g.openingProfit-pending>0)award(g,'profit');
    g.vendorBook.opening=payable;g.openingProfit=net;
  }
  if(g.day>36524)throw new Error('This career has reached the century mark. Export the journal to start another.');
  g.hours=10;g.staff.used=0;g.confidence=Math.min(100,g.confidence+1);
  const risk=profile(g).risk,bySite=new Map();
  for(const l of g.sites)bySite.set(l.key,{land:l,hives:[]});
  for(const h of g.hives)if(!h.dead)bySite.get(h.site).hives.push(h);
  for(const {land:l,hives} of bySite.values()){
    const n=hives.length;
    const local=landscapeDay(g,l,w,hives);
    if(l.key==='yard'&&n>1){
      const was=l.nuisance;l.nuisance=clamp(was+w.flight*(n-1)*.19-(l.improved.water?.12:0)-(l.improved.hedge?.37:0),0,100);
      if(was<55&&l.nuisance>=55)log(g,'A neighbor reported bees around a water bowl. Consider water, a screen or a conversation.',null,'yard');
      if(l.nuisance>85&&g.day%14===0){g.reputation=Math.max(0,g.reputation-2);log(g,'Unresolved neighborhood complaints hurt repeat business.',null,'yard')}
    }
    const network=yardTraffic(hives),water=summerYard(hives,l,local);
    for(let i=0;i<n;i++){
      const h=hives[i];liveDay(g,h,local,l,n,network,risk,water?.[i]);
      if(h.pending&&h.pending<=g.day){
        h.pending=0;
        const aid=h.arrival?.help ? .75 : 1,follow=h.arrival?.checked ? .58 : 1;
        if((h.visitor?roll(g,null,859):roll(g,h,306))<.12*risk*aid*follow&&!h.dead){
          departAgain(g,h,workers(h));
          h.exported+=workers(h);h.adult.fill(0);fail(g,h,'The captured swarm left to follow its scouts.','left');
        }else if(!h.dead){recordArrival(g,h,'stayed');log(g,'The caught swarm appears to be settling in.',h,'queen')}
      }
    }
    finishTraffic(g,network,lose);
    for(const h of hives)nightCount(g,h);
  }
  moveDay(g,w);
  if(g.swarmWatch)visitingSwarm(g);
  for(const o of g.orders.filter(o=>o.due===g.day))if(!delayed(g,o,w))receive(g,o);
  g.orders=g.orders.filter(o=>o.due>g.day);
  collect(g);tradeDay(g,w);sellDay(g,w);
  // Take the evening reading after all transfers and return traffic.
  for(const h of g.hives)if(h.monitor)telemetry(g,h,w);
}
export function advance(g,days,stop=true){
  check(!g.retired,'That career is closed.');check(g.started,'Choose a starter kit first.');
  days=amount(days,1,366);
  for(let i=0;i<days;i++){
    const before=g.serial,losses=g.hives.filter(h=>h.dead).length;step(g);
    if(stop&&(billWindow(g)||atPlan(g)||coldWatch(g)||fightWatch(g)||claimWindow(g)||attention(g)||g.swarms.some(s=>s.id>before)||g.hives.filter(h=>h.dead).length>losses))break;
  }
}
// Calendar catch-up never runs inside a render. Write the resulting state and
// its clock watermark together. A backward device-clock jump cannot lower it.
export function syncClock(g,now){
  check(Number.isSafeInteger(now)&&now>=0,'Invalid device clock.');
  if(g.mode!=='calendar'||g.paused||g.retired||!g.started){g.clock=Math.max(g.clock,now);return ''}
  const elapsed=Math.floor((now-g.clock)/DAY);
  if(elapsed<1)return '';
  const days=Math.min(elapsed,45),start=g.day,before=g.cash,ref=g.serial;
  advance(g,days,true);
  g.clock+=elapsed*DAY;
  const held=!!g.pauseOnSwarm&&g.swarms.some(s=>s.id>ref);
  const cold=coldWatch(g),fight=fightWatch(g);
  if(held||cold||fight||atPlan(g)||billWindow(g))g.paused=true;
  const news=g.log.filter(x=>x.id>ref).length;
  const summary=`While away, ${countLabel(g.day-start,'day')} passed. ${countLabel(news,'field and business note')}. Cash changed by ${((g.cash-before)/100).toFixed(2)} dollars.${elapsed>g.day-start?' Extra time was held for a care window.':''}`;
  const priorities=['loss','warning','queen','winter','care','landscape','market','milestone'];
  const updates=g.log.filter(x=>x.id>ref&&priorities.includes(x.kind)).sort((a,b)=>priorities.indexOf(a.kind)-priorities.indexOf(b.kind));
  const highlights=[...new Set(updates.map(x=>x.text))].slice(0,4);
  const suggestion=fight?'Fighting at the entrance. Vacation pause is on. Compare the affected stands before resuming.':cold?'Winter warning. Vacation pause is on. Check entrance access and food before you resume.':held?'A swarm arrived. Vacation pause is on. Review the sighting and resume when ready.':atPlan(g)?'Weather stop reached. Vacation pause is on. Open the weather notebook before resuming.':
    billWindow(g)?'Supplier payment in three days. Vacation pause is on. Open the cash calendar before resuming.':
    g.swarms.length?'Look for a reachable cluster in the yard. The window is measured in game days.':
    g.hives.some(h=>!h.dead&&h.rob)?'Watch the entrances for fighting. Check the feeders and small gaps.':
    g.hives.some(h=>!h.dead&&food(h)<120)?'A hive feels light. Check accessible food and the next few days of weather.':
    updates.some(x=>x.kind==='loss')?'Open the journal to review what happened. A cleared stand can hold another colony.':
    claims(g).length?'Open Equipment shop to review customer claims.':
    attention(g)?'A delivery deadline is close. Review the contract and open tank in Market.':
    g.webOrders.length?'There are orders waiting in Market. Check stock and shipping.':
    'Check entrance activity and the forecast before deciding whether to open a box.';
  // A second deadline can be the reason the clock stopped even when a more
  // urgent colony warning takes the first line in the return note.
  if(attention(g)&&!suggestion.startsWith('A delivery deadline'))
    highlights.unshift('A delivery deadline is close. Review the contract and open tank in Market.');
  g.returnNote={day:g.day,from:start,ref,summary,news:highlights.slice(0,4),suggestion};
  log(g,summary,null,'return');return summary;
}
const honeyActions=new Set(['harvest','drain','brand','design','roll','printerService','sheets','inkService','jars','bottle','discard','market','delegateMarket','direct','wax','fulfill']);
const tradeActions=new Set(['registry','mail','web','side','research','land','sellLand','move','loan','rework','payoff','hire','release','train','assignment','arrears','openShop','supplies','restock','cancelOrder','craft','price','counter','shopPolicy','bench','service','settleShop','vendorBill','pollinate','bees','sellQueen','retire','sellBusiness']);
const affectedReadings=new Set(['shift','levelStand','care','inspection','harvest','drain','requeen','feed','protein','stand','putAway','part','split','catch','move','combine','bees','sellQueen','route','improve','feeder','pollinate','giveBrood']);
export function apply(g,a,now=Date.now()){
  const origin=g.selected,result=execute(g,a,now);
  // Record the visible effect of a split, intervention or change in the test
  // yard immediately. A same-day refresh replaces that day's aggregate.
  const experiment=a.type==='developer'&&['event','colony','diet','weather','climate','winterState'].includes(a.key);
  if(affectedReadings.has(a.type)||experiment){
    const group=a.type==='route'||a.type==='improve'||(experiment&&['weather','climate'].includes(a.key));
    const w=sky(g);
    for(const h of g.hives){
      if(h.monitor&&(group||a.type==='giveBrood'&&h.id===+a.id||h.id===origin||h.id===g.selected))telemetry(g,h,w,activityMarker(a));
    }
  }
  return result;
}
function execute(g,a,now){
  check(g&&a&&typeof a.type==='string','Choose a valid action.');
  if(a.type==='readReturn'){delete g.returnNote;return ''}
  if(a.type==='settings'){
    choice(a.quality,['auto','high','low','flat']);g.settings={quality:a.quality,speed:choice(a.speed??g.settings.speed??'regular',['slow','regular','fast']),sound:!!a.sound,ambient:!!a.ambient,motion:!!a.motion,mentor:!!a.mentor};return 'Preferences saved.';
  }
  if(a.type==='developer'){check(g.lab,'Use a separate Developer Options copy.');return labAction(g,a)}
  check(!g.retired,'Closed career. Start a new slot or review your records.');
  if(a.type==='newCareer'){
    check(!g.started,'Choose an empty slot to start over.');const prefs=g.settings;
    const next=fresh(a,now);next.settings=prefs;next.lab=g.lab;
    if(g.endowment){
      next.cash=0;next.ledger=[];cash(next,g.endowment,'Prior company proceeds','capital');next.endowment=g.endowment;
    }
    if(next.mode==='calendar'&&a.align){
      next.founded=next.day=localSeasonDay(now);
      next.ledger[0].day=next.day;
    }
    if(g.negotiated){next.deal=g.deal;next.negotiated=true;next.hours--}
    Object.assign(g,next);return manage(g,{...a,type:'start'});
  }
  if(a.type==='pause'){
    g.paused=!g.paused;g.clock=Math.max(now,g.clock);return g.paused?'Vacation pause on. No time passes.':'Vacation pause off.';
  }
  if(a.type==='pauseOnFight'){
    g.pauseOnFight=!g.pauseOnFight;
    return g.pauseOnFight?'New entrance fights can stop time for a care decision.':'Automatic stops for new entrance fights are off.';
  }
  if(a.type==='pauseOnCold'){
    g.pauseOnCold=!g.pauseOnCold;
    return g.pauseOnCold?'Winter warnings can stop time for a care decision.':'Automatic stops for winter warnings are off.';
  }
  if(a.type==='pauseOnSwarm'){
    g.pauseOnSwarm=!g.pauseOnSwarm;
    return g.pauseOnSwarm?'Real time will pause at a new swarm.':'Automatic vacation at sightings is off.';
  }
  if(a.type==='mode'){
    g.mode=choice(a.key,['season','calendar']);g.clock=Math.max(now,g.clock);return 'Clock changed. No days skipped.';
  }
  if(a.type==='difficulty'){
    g.difficulty=choice(a.key,PROFILES);g.custom=a.custom?{risk:amount(a.risk,50,160)/100,rest:!!a.rest,grace:amount(a.grace,2,9)}:{};
    log(g,'Difficulty changed to '+g.difficulty+(a.custom?' with custom settings.':'.'));return 'Difficulty updated. Your clock is unchanged.';
  }
  if(a.type==='advance'){
    check(g.mode==='season'&&!g.paused,'Resume Season mode for manual time controls.');
    const from=g.day;advance(g,amount(a.days,1,31));if(fightWatch(g))return 'Fighting at the entrance. Check the affected stand before continuing.';if(coldWatch(g))return 'Winter warning. Check the affected stand before continuing.';if(billWindow(g))return 'Supplier bill in three days. Check the cash calendar.';if(atPlan(g))return 'Weather stop reached. Check conditions before opening the hive.';return `${countLabel(g.day-from,'day')} passed. ${stamp(g.day)}.`;
  }
  if(a.type==='start'||a.type==='bargain')return manage(g,a);
  check(g.started,'Choose your first hive.');
  if(a.type==='saveOutlook')return fileOutlook(g);
  if(a.type==='weatherStop'){
    if(a.key==='clear'){delete g.weatherStop;return 'Weather stop cleared.'}
    g.weatherStop=amount(a.key,g.day+1,Math.min(36524,g.day+6));
    return 'Weather stop planned. An earlier care window can still stop the clock.';
  }
  if(a.type==='fileCount')return fileCount(g,a);
  if(a.type==='pinReading')return writeReading(g,a);
  if(['wholesale','agreement','contract'].includes(a.type))return buyerAction(g,a);
  if(a.type==='frameWork')return doFrameWork(g,a);
  if(a.type==='addBasins')return expandStation(g,a.key);
  if(a.type==='habitat')return changeBed(g,a.key);
  if(a.type==='storage')return storeAction(g,a);
  if(a.type==='route')return runRoute(g,a);
  if(a.type==='installLot')return installLot(g,a);
  if(honeyActions.has(a.type))return honey(g,a);
  if(tradeActions.has(a.type))return business(g,a);
  return manage(g,a);
}
// All player actions are transactional. A rejected action cannot partially debit
// a budget, advance the RNG or remove stock.
export function transition(g,a,now=Date.now()){
  const next=structuredClone(g);const result=apply(next,a,now);
  return {game:next,result};
}
export function nextEnterprise(g,now=Date.now()){
  check(g.retired&&g.exitValue>0,'A completed sale is required.');
  const next=fresh({climate:g.climate,seed:1+(g.seed%2147483645),difficulty:g.difficulty,mode:g.mode,strict:g.strict,sideTrade:g.sideTrade},now);
  next.lab=g.lab;next.settings={...g.settings};
  next.cash=0;next.ledger=[];cash(next,g.exitValue,'Prior company proceeds','capital');
  next.name='New Meadow';next.endowment=g.exitValue;
  return next;
}
export function sandbox(source,now=Date.now()){
  const g=structuredClone(source);g.lab=true;g.infinite=false;g.mode='season';g.paused=false;g.clock=now;g.retired=false;
  if(!g.started)manage(g,{type:'start',name:g.name,key:'field',stand:'blocks',plot:1});
  log(g,'Developer Options copy. No changes flow back to the campaign.',null,'developer');
  return g;
}
function gapLesson(g){
  const h=hive(g);
  g.day=131;g.weather='dearth';g.weatherUntil=g.day+20;g.hours=10;
  h.adult=adults(5300);h.males=130;h.honey=344;h.mites=1.2;
  h.eggs.fill(82);h.drones.fill(2);h.leak=true;h.parts.cover.condition=43;
  manage(g,{type:'inspection',minutes:8,frames:1,smoke:0,faces:['5-0']});
  manage(g,{type:'care',key:'sample'});manage(g,{type:'care',key:'doorCheck'});
  advance(g,3,false);
  manage(g,{type:'care',key:'doorCheck'});
  log(g,'A seam under the cover lets daylight through. Compare the field records before choosing a repair or a smaller entrance.',h,'yard');
  return g;
}
export function teachingStand(seed){
  const now=Date.UTC(2027,7,13);
  return gapLesson(sandbox(fresh({seed},now),now));
}
function tradeLesson(g,now){
  // Same starting stock as the delivery exercise. Qualify by buying,
  // receiving and selling through the regular equipment counter.
  const run=(type,props={})=>apply(g,{type,...props},now);
  run('openShop');run('supplies',{key:'veil',vendor:'coop',qty:55});
  for(let n=0;n<13;n++){
    advance(g,1,false);
    if(g.shop.stock.some(o=>o.due<=g.day&&o.qty))run('counter');
  }
  run('supplies',{key:'box',vendor:'coop',qty:7,payment:'terms'});
  advance(g,19,false);
  run('agreement',{key:'bakery',qty:80,auto:false});
  advance(g,3,false);
  run('contract',{key:'bakery',id:g.agreements[0].id,task:'ship'});
  advance(g,1,false);
  run('developer',{key:'cash',value:11000});
  log(g,'Open the cash calendar. The bakery is expected to pay just before the supplier bill. Try delaying the receipt in Developer Options.',null,'shop');
}
export function scenario(key,now=Date.now()){
  choice(key,DEV_SEEDS);
  const g=sandbox(fresh({seed:DEV_SEEDS[key],climate:key==='outlook'||key==='scale'?'liberal':'prairie'},now),now),h=hive(g);
  if(key==='seam')gapLesson(g);
  if(key==='grain'){
    g.day=54;g.weather='sun';g.weatherUntil=g.day+18;g.hours=10;
    h.parts.frames.age=540;h.parts.super.age=275;
    h.honey=255;h.pollen=32;h.mites=.45;
    mapBox(g,h,'frames');
    const f=h.parts.frames.rack[0];f.damage=f.seen=69;
    doFrameWork(g,{key:'buy',depth:'deep',foundation:'wax',qty:1});
    doFrameWork(g,{key:'buy',depth:'medium',foundation:'guide',qty:1});
    log(g,'Two loose frames on the shelf. The lower deep has a worn edge. Check the depth before you fit a replacement.',h,'yard');
  }
  if(key==='cooling'){
    g.day=111;g.weather='heat';g.weatherUntil=g.day+12;g.hours=10;
    const stands=[h];
    for(const n of [2,3]){
      const item=colony(g,OFFERS.field,n,'timber');
      addHive(g,item);stands.push(item);
    }
    stands.forEach((item,i)=>{
      item.adult=adults(29200);item.honey=[870,495,175][i];item.pollen=86;
      item.eggs.fill(820);item.drones.fill(33);item.mites=.6;
    });
    g.selected=h.id;
    manage(g,{type:'outside',key:'record'});
    advance(g,2,false);
    log(g,'Three stands in a hot yard. Compare shade and water access. Watch a basin again after several days.',h,'watch');
  }
  if(key==='bands'){
    g.day=89;g.hours=10;g.weather='dearth';g.weatherUntil=g.day+11;
    const second=colony(g,OFFERS.field,2,'timber');
    addHive(g,second);
    const stands=[h,second];
    for(const item of stands){
      item.adult=adults(21400);item.eggs.fill(885);item.drones.fill(31);
      item.honey=681;item.mites=.46;item.fecundity=.95;
      item.pollen=item===h?12:72;
    }
    const pair=()=>{
      for(const item of stands){
        g.selected=item.id;
        const pages=new Map();
        for(const n of [5,2]){
          const seed=g.seed+item.id*491+n*241;
          const {comb}=planFace(item,'body',n,0,seed);
          recordFace(pages,{layer:'body',comb},n,0);
        }
        manage(g,{type:'inspection',minutes:10,frames:2,smoke:0,records:[...pages.values()],opened:true});
      }
    };
    pair();advance(g,5,false);pair();g.selected=h.id;
    log(g,'Two colonies had the same weight of honey. Compare frame 5A in both notebooks before spending money on food.',h,'watch');
  }
  if(key==='pollen'){
    g.day=46;g.hours=10;h.honey=540;h.pollen=25;h.adult=adults(24000);h.mites=.55;
    for(const weather of ['rain','dearth']){
      g.weather=weather;g.weatherUntil=g.day+3;
      manage(g,{type:'outside',key:'record'});advance(g,3,false);
    }
    g.weather='sun';g.weatherUntil=g.day+3;
    log(g,'Rain, a dry interval and clear weather. Compare two dated groups in the outside notebook, then record today’s arrivals before opening the hive.',h,'watch');
  }
  if(key==='keeper'){
    g.day=93;g.hours=10;g.weather='dearth';g.weatherUntil=g.day+6;
    g.difficulty='realistic';g.confidence=66;g.gear.gauntlets=1;
    h.temperament=1.23;h.stress=1.15;h.adult=adults(21200);
    h.honey=590;h.mites=1.3;
    g.keeper={choice:'auto',wear:[61,0,23,82],lessons:[],visits:[]};
    log(g,'Long cuffs, worn seams and a poor flow. Compare a hurried visit with a deliberate one from the same starting point.',h,'watch');
  }
  if(key==='survey'){
    g.day=37;g.hours=10;h.honey=510;h.pollen=72;h.adult=adults(18400);
    // Record two complete sides of a central deep, an outside face and
    // one super through the same evidence path as a manual visit.
    const takeSheet=()=>{
      const pages=new Map();
      for(const [layer,n,side] of [['body',5,0],['body',5,1],['body',1,0],['super',5,0]]){
        const seed=g.seed+h.id*491+n*241+side*97+(layer==='super'?503:0);
        const face=planFace(h,layer,n,side,seed);
        recordFace(pages,{layer,comb:face.comb},n,side).sketchWorkers=true;
      }
      manage(g,{type:'inspection',minutes:25,frames:3,smoke:0,records:[...pages.values()],opened:true});
    };
    g.weather='sun';g.weatherUntil=g.day+5;takeSheet();
    advance(g,5,false);g.weather='wind';g.weatherUntil=g.day+1;takeSheet();
    log(g,'Two visits are on file. Compare both sides of the central frame, then look at the outer face and the super.',h,'watch');
  }
  if(key==='scale'){
    g.day=46;g.hours=10;g.skill=5;h.honey=630;h.mites=.3;h.adult=adults(23400);
    h.monitor={battery:100,broken:false,readout:null};telemetry(g,h);
    advance(g,9,false);
    h.monitor.offZero=true;telemetry(g,h,sky(g),marks.lab);
    log(g,'The evening scale changed after the last flight. Check the reference before calling the gain a crop.',h,'watch');
  }
  if(key==='outlook'){
    g.day=51;g.hours=10;h.honey=560;
    log(g,'A changeable week in Liberal. Save the outlook, plan a stop and compare the board with the sky.',h,'watch');
  }
  if(key==='change'||key==='flight'){
    g.day=43;g.weather='sun';g.weatherUntil=g.day+32;g.hours=10;
    h.honey=670;h.adult=adults(17500);h.pollen=80;h.mites=.4;
    if(key==='change'){
      h.queenAge=759;h.decline=.48;
      check(quietChange(g,h,true),'No replacement started.');
    }else{
      succession(g,h,'The queen went missing.');
      advance(g,h.queenDue-g.day,false);
      g.weather='wind';g.weatherUntil=g.day+17;
      log(g,'An extended windy spell is forecast during the brood gap. Compare a calm weather trial.',h,'queen');
    }
  }
  if(key==='rescue'){
    g.day=53;g.hours=10;g.weather='sun';g.weatherUntil=g.day+32;
    h.adult=adults(22700);h.eggs.fill(570);h.mites=.23;h.honey=550;
    const second=colony(g,{...OFFERS.field,workers:8100,brood:3200,super:0,mites:.21},2,'timber');
    second.queen='absent';second.eggs.fill(0,0,8);second.honey=425;
    addHive(g,second);
    for(const id of [h.id,second.id]){
      g.selected=id;manage(g,{type:'inspection',minutes:8,frames:1,smoke:0,faces:['5-0']});
      manage(g,{type:'care',key:'sample'});
    }
    advance(g,1,false);
    log(g,'One stand has no fresh eggs. Compare the records before choosing how to help.',second,'queen');
  }
  if(key==='meadow'){
    g.day=127;g.weather='drought';g.weatherUntil=g.day+12;
    const l=g.sites[0],f=l.field=initialField(g,l);
    f.beds.push({...planted('heads'),growth:60},{...planted('late'),growth:26});
    f.moisture=9;f.dry=10;h.honey=520;
    log(g,'Flowers are open but the beds are dry. Compare the forage map before and after rain.',h,'landscape');
  }
  if(key==='alert'){
    g.day=114;g.weather='sun';g.weatherUntil=g.day+10;
    const l=g.sites[0];setNotice(g,l,'drift',4);h.honey=650;h.adult=adults(21000);
  }
  if(key==='gate'){
    g.day=73;g.weather='sun';g.weatherUntil=g.day+4;
    log(g,'Young workers are taking short flights in good weather. Watch the landing board before opening the hive.',h,'watch');
  }
  if(key==='tray'){
    g.day=62;g.weather='sun';g.weatherUntil=g.day+18;g.hours=10;
    h.adult=adults(18600);h.honey=620;h.pollen=83;h.mites=2.8;
    h.eggs=h.eggs.map((_,i)=>i>16?1030:355);h.drones.fill(12);
    h.ants=2.2;h.weeds=56;
    log(g,'Ants are crossing the stand as a wave of workers emerges. Compare one collection now with a replay after clearing the approach.',h,'care');
  }
  if(key==='raids'){
    g.day=137;g.weather='dearth';g.weatherUntil=g.day+18;g.hours=10;
    h.adult=adults(4600);h.honey=440;h.feeder='open';h.feed=32;h.spill=.82;
    h.mites=3.8;h.eggs.fill(85);h.drones.fill(2);
    const other=colony(g,{...OFFERS.field,workers:19400,brood:8600,super:0,mites:.61},2,'timber');
    other.honey=690;
    addHive(g,other);g.selected=h.id;
    log(g,'Two stands share a dry yard. Compare the landing boards now and again after advancing. Watch stores and samples separately.',h,'watch');
  }
  if(key==='wasps'){
    g.day=137;g.weather='dearth';g.weatherUntil=g.day+18;
    h.adult=adults(3860);h.feeder='open';h.feed=32;h.honey=400;h.ants=2;h.weeds=58;
    visitorTrial(h,'wasp');
    log(g,'Look for a striped visitor, a spill and ants. Compare the entrance now and after a few dry days.',h,'watch');
  }
  if(key==='tracks'){
    g.day=245;g.weather='freeze';g.weatherUntil=g.day+8;
    visitorTrial(h,'mouse');visitorTrial(h,'skunk');
    log(g,'Something visited overnight. Check the landing board before fitting a new guard.',h,'watch');
  }
  if(key==='scouts'||key==='high'){
    g.day=44;g.weather='sun';g.weatherUntil=g.day+7;g.gear.net=1;g.gear.spare=1;
    h.adult=adults(35500);h.cells=8;h.honey=700;
    depart(g,h);setAccess(g,g.swarms[0],key==='scouts');
  }
  if(key==='nursery'){
    h.parts.expansion={width:h.width,condition:94,depth:'deep',age:38};
    h.cells=2;g.gear.rest=1;g.gear.precision=1;
    log(g,'Cold spring trial. Compare a short visit with a prolonged opening on the same seed. Look for a queen cup on a central lower frame.',h,'care');
  }
  if(key==='dry'){g.dryUntil=160;h.honey=850;h.feed=60}
  if(key==='swarm'){h.adult=adults(39000);h.cells=9;g.gear.net=g.gear.spare=1;depart(g,h);setAccess(g,g.swarms[0],true)}
  if(['winter','legacy','gap'].includes(key))winterScenario(g,h,key);
  if(key==='recovery'){
    const second=colony(g,{...OFFERS.field,workers:3400,brood:1390,super:0,mites:.6},2,'timber');
    second.honey=109;second.queen='absent';second.eggs.fill(0,0,6);
    addHive(g,second);
    for(const selected of [second.id,h.id]){
      g.selected=selected;manage(g,{type:'inspection',minutes:8,frames:1,smoke:0,faces:['5-0']});
      manage(g,{type:'care',key:'sample'});
    }
    advance(g,1,false);
    log(g,'A weaker colony has no queen. Review both records under Health before deciding between a new queen and consolidation.',h,'care');
  }
  if(key==='harvest'){
    g.day=92;g.weather='sun';g.weatherUntil=g.day+8;
    cash(g,60500,'Equipment trial funds','developer');g.gear.handCrank=1;
    h.adult=adults(27900);h.honey=1440;h.crop=560;
    h.parts.excluder={width:10,depth:'grid',age:95,condition:89};
    h.drain={acceptance:93,grain:28,wear:26,residue:false,runs:6,spilled:0};
    h.reading=observe(g,h);h.inspections=1;h.history=[h.reading];
    log(g,'The worn drain unit may leak. Review the yield before choosing a method, or service it first.',h,'harvest');
  }
  if(key==='jumper'){
    g.day=84;g.weather='sun';g.weatherUntil=g.day+14;
    h.spider=true;h.honey=527;h.mites=.31;
    spiderHunt(g,h,'fly');
    log(g,'A little hunter has caught a fly. Lift the lid and follow the movement along the rim.',h,'wildlife');
  }
  if(key==='pests'){h.mites=6.5;h.beetles=6;h.moth=4;h.ants=3;h.spider=true}
  if(['shop','office','commercial','delivery','terms','returns'].includes(key)){
    cash(g,1600000,'Developer scenario funds','developer');g.reputation=37;
    g.proof=true;g.marketSales=22;g.income=0;g.skill=8;
  }
  if(key==='delivery'||key==='terms'){
    g.day=90;g.hours=10;g.gear.truck=g.gear.warehouse=1;g.registered=g.name;
    g.staff.count=2;g.staff.level=1;g.staff.task='none';
    g.harvested=g.bulk=160*16;g.quality=72;g.bulkCost=6700;
    storeAction(g,{type:'storage',key:'seal'});
    g.bulk=420*16;g.harvested+=g.bulk;g.quality=92;g.bulkCost=22600;
    log(g,'Two buyer scores, two lots. Check the open tank in Honey house and visit Market to compare delivery terms.',null,'market');
  }
  if(key==='terms')tradeLesson(g,now);
  if(key==='office'){g.search=g.name;business(g,{type:'registry',key:'file',basis:'use',goods:'honey'});g.mark.stage='action';g.mark.due=g.day+90;notice(g,'Clarification requested','Resolve the description in the registry.')}
  if(key==='returns'){
    business(g,{type:'openShop'});
    business(g,{type:'supplies',key:'feeder',qty:15,vendor:'coop'});
    business(g,{type:'shopPolicy',floor:60,term:30,reserve:12000});
    advance(g,2,false);
    log(g,'A feeder order arrived. Check the lot before selling. Compare supplier returns, repairs and the cost of a warranty.',null,'shop');
  }
  if(key==='shop'){business(g,{type:'openShop'});business(g,{type:'craft'});business(g,{type:'hire'});g.staff.task='shop'}
  if(key==='commercial'){commercial(g,200);g.staff.count=7;g.staff.level=2;g.gear.extractor=1;g.gear.warehouse=1}
  log(g,'Seeded test • '+key,null,'developer');return g;
}
function commercial(g,n){
  if(!g.sites.some(l=>l.key==='range'))g.sites.push(land('range'));
  g.gear.truck=1;g.location='range';
  const used=new Set(g.hives.filter(h=>h.site==='range').map(h=>h.plot));
  check(used.size+n<=SITES.range.cap,'Ranch capacity exceeded.');
  let p=0;
  for(let i=0;i<n;i++){
    while(used.has(p))p++;
    const h=colony(g,OFFERS.field,p++,'metal','range');h.honey=900;h.tilt=.1;
    g.hives.push(h);if(!i)g.selected=h.id;
  }
  award(g,'commercial');
}
function labAction(g,a){
  const h=hive(g),n=a.value;
  switch(a.key){
    case 'infinite':g.infinite=!g.infinite;break;
    case 'cash':case 'add':{
      const value=amount(n,0,10000000000);cash(g,value-(a.key==='cash'?g.cash:0),'Developer adjustment','developer');break;
    }
    case 'climate':
      g.climate=choice(n,CLIMATES);g.dryUntil=-1;g.weatherUntil=-1;g.weather='natural';break;
    case 'weather':g.dryUntil=-1;g.weather=choice(n,WEATHER);g.weatherUntil=g.day+amount(a.days,1,366);break;
    case 'date':{
      const day=amount(n,0,36500),diff=day-g.day;
      if(diff){g.outlooks=[];delete g.weatherStop;for(const h of g.hives)invalidateFrameEvidence(h)}
      const shift=(x,k)=>{if(x&&Number.isInteger(x[k])&&x[k]>0)x[k]=Math.max(-1,x[k]+diff)};
      // A calendar warp changes today's weather and preserves remaining timers.
      for(const k of ['restUntil','helpUntil','permitUntil','weatherUntil','dryUntil','sideNext','adsUntil','followup'])shift(g,k);
      for(const h of g.hives){
        for(const k of ['queenDue','trip','pending'])shift(h,k);
        shift(h.review,'due');
        if(h.eggCheck)h.eggCheck.due=day+Math.max(0,h.eggCheck.due-g.day);
        if(h.exchange&&diff)h.exchange.warped=true;
        if(h.trip<=day)h.trip=0;
        h.lastSwarm=clamp(h.lastSwarm+diff,-999,day);
        if(diff){clearTray(h,diff<0);delete h.journey}
        if(diff&&h.cold)delete h.cold.alert;
        if(diff&&h.conflict){delete h.conflict.alert;delete h.conflict.lastTaken}
        if(diff&&h.monitor&&!h.dead){
          h.monitor.series=[];delete h.monitor.trace;delete h.monitor.reference;
          // Never retimestamp a disconnected instrument as if it had reported.
          if(h.monitor.broken||!h.monitor.battery)h.monitor.preJump=true;
          else h.monitor.readout=null;
        }
        if(diff<0){
          if(h.wild){h.wild.observed=[];h.wild.events=[]}
          if(h.cold)h.cold.notes=[];
          if(h.conflict)h.conflict.notes=[];
          h.reading=null;h.sample=null;delete h.previousSamples;h.prey=[];h.lastHunt=null;delete h.lid;h.visit=0;
        }
      }
      for(const part of g.spares)shift(part,'returnBy');
      if(diff<0){g.directDay=g.shop.last=-1;g.routes={};delete g.routeHistory;delete g.returnNote}
      for(const x of [...g.orders,g.mark,g.side])shift(x,'due');
      // Retain days to delivery and days left for supplier returns,
      // including lots received on day zero. Warranties use career age.
      for(const lot of g.shop.stock)lot.due=Math.max(-36524,lot.due+diff);
      shiftSearches(g,diff);
      for(const s of g.swarms)s.until+=diff;
      for(const x of [...g.webOrders,g.web])shift(x,'until');
      for(const x of g.swarms)x.day=clamp(x.day+diff,0,day);
      // A jump must not qualify a young firm for credit or reset the 30-day payroll cycle.
      g.founded=clamp((g.founded??0)+diff,-36524,day);
      shiftFields(g,diff);shiftDates(g,diff);shift(g.loan,'next');g.day=day;g.lastMarket=-1;g.weather='natural';g.weatherUntil=-1;
      const weather=sky(g);
      for(const h of g.hives)if(h.monitor)telemetry(g,h,weather);
      break;
    }
    case 'step':advance(g,amount(n,1,366),false);break;
    case 'fightState':setupFight(g,h,a);break;
    case 'winterState':testWinter(g,h,a);break;
    case 'queenCondition':{
      check(h&&!h.dead&&h.queen==='laying','Choose a colony with a laying queen.');
      h.queenAge=amount(n,0,2400);
      h.decline=amount(a.wear,0,80)/100;
      break;
    }
    case 'diet':{
      check(h&&!h.dead,'Select a living colony first.');
      const n=Number(a.value);
      check(n>=0&&n<=dietRules.shelf&&n===Math.round(n*dietRules.scale)/dietRules.scale,'Use a pollen index from 0 to 146 with up to three decimal places.');
      h.pollen=n;delete h.diet;
      currentDiet(h).pressure=amount(a.pressure,0,100);
      break;
    }
    case 'colony':{
      if(h){discardPortion(g,h);delete h.diet;delete h.journey;delete h.caseFile}
      check(h,'Select a hive.');resetQueens(h);delete h.eggCheck;h.dead='';h.deathDay=null;h.starved=0;clearTray(h,true);
      if(h.cold){h.cold.debt=h.cold.scar=h.cold.stalled=h.cold.draw=0}
      h.adult=adults(amount(a.workers,500,95000));h.males=amount(a.males,0,6000);
      delete h.superCells;h.eggs.fill(0);const b=amount(a.brood,0,52000);
      h.eggs=h.eggs.map((_,i)=>Math.floor(b/21)+(i<b%21?1:0));h.drones.fill(0);
      h.queen=choice(a.queen,['laying','virgin','absent','raising']);h.queenDue=['virgin','raising'].includes(h.queen)?g.day+8:0;
      h.honey=amount(a.honey,0,500)*16;h.crop=h.parts.super?Math.min(superRoom(h),h.honey):0;trialFeed(h,amount(a.feed,0,100)*16);
      h.mites=amount(a.mites,0,450)/10;h.viral=amount(a.viral,0,60)/10;
      h.beetles=amount(a.beetles,0,12);h.moth=amount(a.moth,0,12);
      h.quarantine=!!a.quarantine;h.review=h.line=h.reading=h.sample=null;delete h.previousSamples;delete h.exchange;
      if(h.monitor&&!h.monitor.broken&&h.monitor.battery)telemetry(g,h);
      break;
    }
    case 'event':{
      if(n==='drift'||n==='cut'){
        setNotice(g,g.sites.find(l=>l.key===g.location),n,4);break;
      }
      if(n==='visitor'){
        check(visitingSwarm(g,true),'A visiting cluster is already in the home yard.');break;
      }
      check(h&&!h.dead,'Choose a living hive.');
      switch(n){
        case 'swarm':check(depart(g,h),'Use a laying colony with no swarm in flight.');setAccess(g,g.swarms.at(-1),true);break;
        case 'robbing':h.rob=3;h.spill=1;break;
        case 'wasp':case 'mouse':case 'skunk':visitorTrial(h,n);break;
        case 'ants':h.ants=5;h.weeds=68;break;
        case 'change':
          check(quietChange(g,h,true),'Choose a laying colony with enough young brood, workers and room.');break;
        case 'orphan':
          check(h.queen==='laying','Choose a laying colony for this observation.');
          succession(g,h,'The queen went missing.');break;
        case 'cup':case 'charged':
          check(h.queen==='laying','Choose a laying colony for this observation.');
          check(!h.royal,'This colony already has a developing replacement.');h.cells=n==='cup'?2:5;break;
        case 'spider':h.spider=true;uncover(h);break;
        case 'molt':case 'silk':
          check(h.lastHunt!==g.day,'A catch is already on file for today. Step one day to start a retreat.');
          shelter(h,n==='molt');break;
        case 'bee':case 'fly':h.spider=true;uncover(h);check(spiderHunt(g,h,n),'Only one hunt can occur per simulated day.');break;
        case 'sting':g.stings++;g.confidence=41;g.restUntil=g.day+3;loseGuard(h);break;
        case 'handling':h.stress=5;h.parts.frames.condition=53;break;
        case 'tare':
          check(h.monitor&&!h.monitor.broken&&h.monitor.battery,'A working monitor is required for a reference check.');
          h.monitor.offZero=true;delete h.monitor.reference;break;
        case 'sensor':check(h.monitor,'Install a monitor first.');h.monitor.broken=true;break;
        case 'clear':
          if(h.monitor&&(h.monitor.offZero||h.monitor.broken||!h.monitor.battery))repairMeter(h.monitor);
          clearContest(h);
          h.cells=h.ants=h.weeds=h.stress=h.viral=h.beetles=h.moth=h.snow=h.damp=0;h.mites=.15;h.quarantine=h.spider=false;uncover(h);if(h.lid)h.lid.cast=0;h.review=null;
          clearEntrance(h);
          if(h.cold){h.cold.debt=h.cold.scar=h.cold.stalled=h.cold.draw=h.cold.path=0}
          if(h.wild)visitorTrial(h,'clear');
          const f=g.sites.find(l=>l.key===h.site).field;
          if(f){f.next=null;f.drift=f.closed=0}
          g.restUntil=0;g.confidence=95;
          if(h.royal){resetQueens(h);h.queen='laying';h.queenAge=90}
          delete h.decline;
          for(const s of g.swarms.filter(s=>s.origin===h.id)){
            resetQueens(h);Object.assign(h,queenFeatures(s));h.temperament=s.temperament;h.fecundity=s.fecundity;
            s.adult.forEach((n,i)=>h.adult[i]+=n);h.honey+=s.honey;h.queen='laying';h.queenDue=0;h.line=s.line??null;h.queenAge=s.queenAge;h.exported-=sum(s.adult);
          }
          g.swarms=g.swarms.filter(s=>s.origin!==h.id);break;
        case 'loss':fail(g,h,'Developer test loss.','test');break;
        default:throw new Error('Unknown test event.');
      }break;
    }
    case 'unlock':
      for(const k of Object.keys(GEAR))g.gear[k]=k==='spare'?12:1;
      g.skill=28;g.fuel=99;g.roll=300;g.inkPrints=0;g.sheetStock=200;g.reputation=90;g.proof=true;g.marketSales=Math.max(45,g.marketSales);g.permitUntil=g.day+365;
      if(h&&!h.dead){h.monitor??={battery:100,broken:false,readout:null};repairMeter(h.monitor);telemetry(g,h,sky(g),marks.lab)}
      break;
    case 'inventory':{
      const oz=amount(n,0,100000)*16;
      delete g.lastExtraction;delete g.tank;g.harvested+=oz-g.bulk;g.bulk=oz;g.bulkCost=0;g.quality=98;g.wax=amount(a.wax,0,100000);g.gear.spare=amount(a.spares,0,1000);break;
    }
    case 'property':choice(n,SITES);if(!g.sites.some(l=>l.key===n))g.sites.push(land(n));if(n==='range')g.gear.truck=1;break;
    case 'scale':commercial(g,amount(n,1,1000));break;
    case 'lateBuyer':{
      const r=(g.wholesaleLog||[]).filter(o=>!o.payment).sort((a,b)=>a.due-b.due||a.id-b.id)[0];
      check(r&&!r.testLate,'The next pending customer invoice is missing or already delayed.');
      r.due+=14;r.testLate=true;
      log(g,'Developer test. One customer payment moved back 14 days. The supplier due date did not change.',null,'developer');
      break;
    }
    case 'market':{
      if(g.lastMarket===g.day||date(g.day).getUTCDay()!==6)advance(g,(6-date(g.day).getUTCDay()+7)%7||7,false);
      g.hours=10;g.permitUntil=g.day+365;g.proof=true;g.harvested+=192;
      g.batches.push({id:++g.serial,day:g.day,size:16,qty:12,name:g.name,art:g.art,ink:g.ink,kind:'hand',quality:95,unit:92,...(g.art==='Custom'?{motif:g.motif}:{})});
      break;
    }
    case 'paper':{
      if(n==='scam'){scam(g);break}
      const stage=choice(n,['action','publication','opposed','allowance','registered']);
      g.mark={id:++g.serial,name:g.name,goods:'honey',basis:stage==='allowance'?'intent':'use',stage,due:g.day+30,filed:g.day,conflict:false,answered:false};
      notice(g,'Simulated '+stage,'Open the local registry to evaluate this case.');break;
    }
    default:throw new Error('Unknown developer action.');
  }
  log(g,'Developer Options • '+a.key+(typeof n==='string'?' • '+n:''),h,'developer');
  return 'Test save updated. Campaign unaffected.';
}

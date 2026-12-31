import {verifySmoker} from './smoker.js?v=1-24-0';
import {frameKey,edgeLoss,seenDuringVisit,handlingCost,shelfPart,matchDepth} from './frame-rack.js?v=1-24-0';
import {saveRecord,woodCredit} from './loss-record.js?v=1-24-0';
import {sharePollen,buyProtein,portionAction} from './nutrition.js?v=1-24-0';
import {bookVisit,planReport,workFactor,guardSign,puffLoss,updateKeeper,fileVisit,briefing,giveBack} from './keeper.js?v=1-24-0';
import {capture} from './worker-survey.js?v=1-24-0';
import {reference,repairMeter} from './instruments.js?v=1-24-0';
import {recordLid} from './lid.js?v=1-24-0';
import {adultDraw,samples,fitDrawer,beginTray,readTray} from './mites.js?v=1-24-0';
import {contest,cleanTray,fitTray,loadTray,replaceTray,reserveNotice,holdCrop,recordDoor} from './robbery.js?v=1-24-0';
import {winterState,canChangeFeed,recordWinter,clearEntrance,arrange,storeGrid} from './winter.js?v=1-24-0';
import {follow,queenFeatures} from './queens.js?v=1-24-0';
import {catchCluster,leaveCluster,checkArrival} from './scouts.js?v=1-24-0';
import {localSky} from './flora.js?v=1-24-0';
import {borderAt} from './habitat.js?v=1-24-0';
import {OFFERS,STANDS,PARTS,VENDORS,SITES,IMPROVEMENTS,GEAR,FEEDERS,TREATMENTS,QUEENS} from './data.js?v=1-24-0';
import {clamp,attendSite,travel,yday,check,amount,choice,label,profile,site,hive,countAt,sky,roll,sum,id,log,award,cash,hours,weight,dollars,message,active,countLabel} from './core.js?v=1-24-0';
import {colony,workers,brood,food,take,takeWorkerBrood,upperBrood,capacity,room,smokeState,lose,loseGuard,succession,observe,telemetry,sampleText,queenReady,introduce,requestReview} from './colony.js?v=1-24-0';

import {defective,repairable,makePart,partPlan,namedPart,partGate,fitIssues} from './woodware.js?v=1-24-0';
import {adjust,prepare,setLevel,shift} from './ground.js?v=1-24-0';
import {managementGate,noteSample,recordCare} from './crew-care.js?v=1-24-0';
import {checkWork,cooledBrood,disruptionFactor} from './visit-work.js?v=1-24-0';
import {evidence} from './face-log.js?v=1-24-0';
import {outsideAction} from './gate-ecology.js?v=1-24-0';
import {combine} from './recovery.js?v=1-24-0';

export const offerPrice=(g,k,refit)=>OFFERS[k].cents-profile(g).discount-(g.deal||0)+(k==='mismatch'&&refit?6500:0);
export function available(g,k){
  const occupied=new Set(g.hives.filter(h=>h.site===k).map(h=>h.plot));
  return Array.from({length:SITES[k].cap},(_,i)=>i).filter(i=>!occupied.has(i));
}
export function addHive(g,h){
  g.hives.push(h);g.selected=h.id;g.location=h.site;
  const n=active(g).length;
  if(n>=2)award(g,'pair');if(n>=50)award(g,'commercial');
  log(g,h.name+' settled on stand '+(h.plot+1)+'. Watch the entrance before disturbing the nest.',h);
}
export function attend(g,h){
  check(h&&!h.dead,'Select a living colony first.');
  attendSite(g,h.site);
}
export function receive(g,o){
  for(let i=0;i<o.qty;i++)g.spares.push(makePart(g,o,i,id(g)));
  message(g,'parts@mill.example','Parts delivered',VENDORS[o.vendor][0]+' • '+o.qty+' × '+namedPart(o.key,o)+'. Check fit, finish and return terms in the workshop.');
}
function makeTransfer(g,h,swarm,width=10){
  const plot=available(g,g.location)[0];
  check(plot!==undefined,'No open stand. Lease a site or clear empty equipment.');
  check(g.gear.spare>0,'Buy an empty hive kit in the workshop first.');
  const child=colony(g,{width:swarm?width:h.width,workers:0,brood:0,condition:82,mites:swarm?swarm.mites:h.mites,super:0},plot,'timber');
  child.pollen=child.nectar=child.honey=0;
  if(swarm){
    if(swarm.winterDebt!==undefined)winterState(child,sky(g)).debt=swarm.winterDebt;
    child.adult=swarm.adult;child.honey=swarm.honey;child.queenAge=swarm.queenAge;
    child.temperament=swarm.temperament;child.fecundity=swarm.fecundity;child.line=swarm.line?{...swarm.line}:null;
    Object.assign(child,queenFeatures(swarm));child.pending=g.day+4;
    if(swarm.visitor){child.visitor=true;if(roll(g,null,858)<.11)child.queen='absent'}
    award(g,'rescue');
  }else{
    check(!h.royal&&!h.quarantine&&queenReady(h)&&workers(h)>=15500&&sum(h.eggs.slice(0,4))>100&&brood(h)>4500&&h.honey>=300,'A split needs a laying queen, young brood, a strong workforce and adequate honey. Feeder contents stay on the donor stand.');
    child.adult=take(h.adult,.37);child.eggs=takeWorkerBrood(h,.4);child.drones=take(h.drones,.35);
    if(h.cold){
      const c=winterState(child,sky(g));
      c.scar=h.cold.scar;c.debt=h.cold.debt;
    }
    sharePollen(h,child,.36);
    for(const k of ['males','honey','nectar']){
      child[k]=Math.floor(h[k]*.36);h[k]-=child[k];
    }
    h.crop=Math.min(h.honey,h.crop);h.exported+=workers(child)+child.males;h.cells=0;
    succession(g,child,'The parent kept her queen. A young larva was selected for queen rearing.',false,'division',h);
    log(g,'Brood, workers and stores moved into '+child.name+'. Expect a smaller harvest.',h);
  }
  child.received=workers(child)+child.males;g.gear.spare--;addHive(g,child);return child;
}
function inspection(g,h,a){
  const w=localSky(g,g.sites.find(l=>l.key===h.site)),p=profile(g);
  const duration=amount(a.minutes,2,80),frames=amount(a.frames,0,20),smoke=amount(a.smoke,0,3);
  const work=a.work;
  if(work){
    checkWork(work,duration,frames);
    check(!work.cleared||g.gear.rest,'A frame rest and brush are required.');
    check(!work.forcedParts||work.forcedParts.every(k=>h.parts[k]),'The handling record names a missing part.');
    check(!work.forced||a.rough,'Check the handling record.');
  }
  const visit=a.records?.length?evidence(h,a.records,frames):null;
  const edgeRisk=handlingCost(h,visit?.records);
  // Allocate physical frame IDs before any optional notebook sketch.
  if(frames)seenDuringVisit(g,h,visit?.records);
  const survey=capture(g,h,w,visit,duration);
  if(a.fuelLoads!==undefined){
    const spent=verifySmoker(a.fuelLoads,a.puffs,duration,g.fuel);
    check(a.puffs.length===smoke,'Check the fuel record.');
    g.fuel-=spent;
  }else if(smoke){check(g.fuel>=smoke,'Restock smoker fuel first.');g.fuel-=smoke}
  const smokeAge=amount(a.smokeAge??0,0,duration);
  const effort=planReport(g,a,duration,smoke,smokeAge,frames),kit=effort.kit;
  const signal=guardSign(h,w,duration,a.rough,effort.last||smokeState(smoke,smokeAge),!!frames);
  bookVisit(g,kit,duration);h.inspections++;
  const cold=w.temp<55?1.68:1,rough=a.rough?2.8:1,gear=(g.gear.rest?.78:1)*(g.gear.precision?.87:1);
  const technique=1-Math.min(.44,kit.skill*.023);
  const agitation=effort.factor*(1+fitIssues(h).sticky*.003*(g.gear.precision?.55:1)+edgeRisk);
  const disruption=(.16+duration/38+frames*.046)*cold*rough*gear*technique*h.temperament*agitation*p.risk*
    (w.flow<.45?1.28:1)*(work?disruptionFactor(work,w):1)*workFactor(kit,work,g);
  h.stress=Math.min(7,h.stress+disruption);
  const impact=a.rough?Math.round((3+roll(g,h,h.inspections+230)*17)*disruption*kit.rough):0;
  const contact=impact?lose(h,impact):0;
  const heatLost=effort.hot?lose(h,puffLoss(effort,roll(g,h,h.inspections+231),disruption)):0;
  const losses=contact+heatLost;
  const targets=work?.forcedParts;
  const queenAtRisk=!targets?.length||targets.some(k=>k==='frames'||k==='expansion'||k==='super'&&h.superCells?.some(Boolean));
  if(a.rough&&queenAtRisk&&roll(g,h,h.inspections+202)<.045*disruption&&queenReady(h))succession(g,h,'Rough handling injured the queen.');
  let damage='';
  if(a.rough&&disruption>2){
    // One equipment loss per visit, charged to the last forced part.
    damage=targets?.at(-1)||(frames&&a.storageOnly&&h.parts.super?'super':frames?'frames':'cover');
    const part=h.parts[damage];part.condition=Math.max(0,part.condition-7);
    const found=visit?.records?.findLast(r=>frameKey(r.layer)===damage);
    if(found)edgeLoss(part,found.frame,18);
    log(g,damage==='cover'?'The cover took a knock. Check the seal.':damage==='expansion'?'A rough return damaged the upper deep.':damage==='super'?'A rough return damaged the honey super.':'Rough handling damaged the frame edges.',h,'care');
  }
  const stung=workers(h)>0&&roll(g,h,h.inspections+301)<Math.min(.85,h.stress*.087*kit.risk*technique);
  const guardLost=stung?loseGuard(h):0;
  updateKeeper(g,h,kit,stung,!!a.rough,frames,guardLost);
  const filed=fileVisit(g,h,effort,{duration,frames,rough:!!a.rough,stung,guardLost,losses,heatLost,signal,
    wind:w.wind>23,cold:w.temp<55,dearth:w.flow<.45,covered:!!(work?.covered||work?.upperCovered),cleared:!!work?.cleared});
  const chilled=work?cooledBrood(h,work,w,p.risk):0;
  if(chilled)log(g,'Cold exposure during the visit caused brood loss. Compare the next brood pattern.',h,'care');
  if(frames){
    if(damage)seenDuringVisit(g,h,visit?.records);
    const faces=visit?.faces??(Array.isArray(a.faces)?a.faces:[]);
    const central=visit?!!visit.broodTypes&&a.centralSeen!==false:a.centralSeen??(!faces.length||faces.some(code=>Math.abs(Number(code.split('-')[0])-(h.width+1)/2)/h.width<=.32));
    if(central&&!a.storageOnly&&h.parts.frames.condition<55&&!h.parts.frames.reviewed){
      // A one-time used-comb story, not a diagnosis or a prevalence estimate.
      h.parts.frames.reviewed=true;
      if(roll(g,h,402)<.18*p.risk){
        h.quarantine=true;
        log(g,'Irregular brood and incomplete equipment history. The cause is uncertain. Movement and harvesting pause for a fictional inspector’s review.',h,'warning');
      }
    }
    h.reading=observe(g,h,central&&!a.storageOnly,visit);
    if(survey)h.reading.survey=survey;
    if(central&&!a.storageOnly&&h.eggCheck?.due<=g.day)delete h.eggCheck;
    if(a.storageOnly)h.reading.text=h.reading.text.replace('Outside comb only','Honey super only');
    const creatures=['Varroa seen • sample to estimate burden','Small hive beetle','Wax moth larva','Worker','Queen sighted','Jumping spider','Queen cup or cell','Fly','Drone sighted'];
    const found=(a.seen||[]).filter(k=>creatures[k]&&(!visit||k===5||k===7||(visit.seen&(1<<k)))).map(k=>creatures[k]);
    h.reading.faces=faces.slice(0,20);
    if((visit?visit.upper:a.upperSeen)&&upperBrood(h)){
      h.reading.upper=true;
      h.reading.text+=' · Brood in the honey super. Leave those frames on the hive.';
    }
    if(visit||a.layers)h.reading.layers=(visit?.layers||a.layers).slice(0,3);
    if(a.sketch&&faces.includes(a.sketch.face)&&/^[0-5]{240}$/.test(a.sketch.pixels))h.reading.sketch={...a.sketch};
    if(found.length)h.reading.text+=' · '+found.join(', ');
    h.reading.handling={minutes:duration,frames,smoke,smokeAge,rough:!!a.rough,stung,losses};
    if(filed){h.reading.handling.session=filed.id;h.reading.handling.hot=!!effort.hot}
    if(work)h.reading.handling.work={...work,damage,chilled:!!chilled};
    h.history??=[];
    h.history.unshift({...h.reading});
    h.history.length=Math.min(12,h.history.length);
  }
  if(a.spiderChoice&&h.spider){
    choice(a.spiderChoice,['leave','move','remove']);
    recordLid(g,h,a.spiderChoice);
    log(g,({leave:'Left the jumping spider under the lid.',move:'Moved the spider to the garden.',remove:'Removed the spider permanently.'})[a.spiderChoice],h,'wildlife');
  }else if(a.opened!==false)recordLid(g,h);
  const note=frames?h.reading.text:'Lid check only';
  log(g,`${note}. ${duration} min, ${countLabel(frames,'frame lift')}. ${losses?countLabel(losses,'handling loss','handling losses')+'.':'No handling losses seen.'} ${h.stress>1.5?'Workers need time to settle.':'Calm close.'}`,h,'inspection');
  return stung?'A sting interrupted the visit. See your journal.':chilled?'Cold exposure caused brood loss. See your journal.':survey?'Worker sketches saved. Open Journal to estimate the bees.':'Visit saved. '+note+'.';
}

export function exchangePlan(g,h,donor){
  const trip=travel(g,g.location);
  const work=3,price=625,parts={price,work,trip,time:work+trip.hours,cost:price+trip.cost};
  const block=issue=>({...parts,issue});
  if(!h||h.dead||!donor||donor.dead||h===donor||donor.site!==h.site||h.site!==g.location)return block('Choose two living colonies on this property.');
  if(h.width!==donor.width)return block('The frame widths do not match.');
  for(const b of [h,donor]){
    if(b.quarantine||b.course||b.hold||b.rob||b.pending||b.trip||g.swarms.some(s=>s.origin===b.id))return block('Wait for movement holds, management windows, active conflicts, trips and swarms to end.');
    if(!b.reading?.central||g.day<b.reading.day||g.day-b.reading.day>14||!b.sample||b.sample.used||b.sample.inProgress||b.sample.day>g.day||g.day-b.sample.day>14)
      return block('Record a central visit and a new simulated sample for each hive within 14 game days.');
    if(b.sample.count>=7||b.viral>.6||b.mites>3.7||b.beetles>3||b.moth>2||b.parts.frames.condition<60)
      return block('The simulated review flagged health concerns. Keep the two colonies separate.');
  }
  if(!donor.reading.eggs||!queenReady(donor)||donor.royal||donor.exchange&&!donor.exchange.sent&&donor.exchange.elapsed<7||workers(donor)<16000||brood(donor)<7500||food(donor)<260)
    return block('Choose a strong donor with recent egg evidence, stores and no active succession.');
  if(h.reading.eggs||workers(h)<3000||food(h)<120)return block('Check for a brood gap in a colony with enough workers and food to care for new brood.');
  const deep=donor.eggs.map((n,i)=>n-(donor.superCells?.[i]||0));
  const portion=Math.min(.17,1850/Math.max(1,sum(deep)));
  const transfer=deep.map(n=>Math.floor(n*portion)),quantity=sum(transfer);
  if(sum(transfer.slice(0,5))<30||quantity<650)return block('The lower deep lacks enough young worker brood to transfer.');
  if(room(h)<workers(h)+brood(h)+quantity||h.honey+Math.ceil(quantity/135)>capacity(h))return block('Leave room on the receiving comb for incoming brood.');
  return {...parts,issue:'',transfer,quantity};
}
function exchangeBrood(g,h,a){
  const donor=g.hives.find(x=>x.id===+a.id),plan=exchangePlan(g,h,donor);
  check(!plan.issue,plan.issue);
  attend(g,h);hours(g,plan.work);cash(g,-plan.price,'Brood frame exchange');
  // Equivalent compatible, serviceable frames trade places. Neither hive
  // receives an extra frame, adult bees, queen, feed or saleable crop.
  plan.transfer.forEach((n,i)=>{donor.eggs[i]-=n;h.eggs[i]+=n});
  h.broodIn=(h.broodIn||0)+plan.quantity;donor.broodOut=(donor.broodOut||0)+plan.quantity;
  donor.stress=clamp(donor.stress+.48,0,7);h.stress=clamp(h.stress+.36,0,7);
  const record=log(g,'A frame of young brood left for another colony. The donor keeps its queen.',donor,'queen');
  const incoming=log(g,'Young brood arrived. New eggs on this frame alone do not prove a queen is laying here.',h,'queen');
  donor.exchange={id:record.id,other:h.id,day:g.day,elapsed:0,sent:true,count:plan.quantity};
  h.exchange={id:incoming.id,other:donor.id,day:g.day,elapsed:0,sent:false,count:plan.quantity};
  h.sample.used=true;donor.sample.used=true;
  if(!h.royal&&h.queen==='absent')succession(g,h,'Workers have access to younger brood.',false,'gift',donor,plan.transfer);
  return 'Brood exchanged. Recheck both colonies later.';
}

export function nucFit(width=10,depth='deep'){
  width=choice(Number(width),[8,10]);
  const frameDepth='deep',frames=5,fit=matchDepth(depth,frameDepth);
  return {width,depth,frameDepth,frames,issue:fit.change?'These deep frames need a deep box. Choose a complete deep kit.':''};
}
export function nucPlan(g,width=10){
  const trip=travel(g,g.location),price=16500,work=2;
  const plot=available(g,g.location)[0];
  const issue=plot===undefined?'No open stand at this site.':
    !g.gear.spare?'Buy a compatible empty hive kit first.':'';
  return {price,work,trip,time:work+trip.hours,cost:price+trip.cost,plot,...nucFit(width),issue};
}
export function manage(g,a){
  const h=hive(g),l=site(g),key=a.key;
  switch(a.type){
    case 'bargain':{
      check(!g.started&&!g.negotiated,'Mae has already given her price.');
      hours(g,1);g.negotiated=true;g.deal=roll(g,null,17)<.26?0:850;
      return g.deal?'Mae took $8.50 off for helping sort gear.':'Mae stayed firm. The prices stand.';
    }
    case 'start':{
      check(!g.started,'You already have a yard.');
      const offer=OFFERS[choice(key,OFFERS)],base=choice(a.stand,STANDS),plot=amount(a.plot,0,3);
      check(key!=='mismatch'||a.refit,'The roof does not fit. Choose the $65 refit or a different offer.');
      g.name=label(a.name);g.started=true;
      hours(g,STANDS[base].hours+2);
      cash(g,-offerPrice(g,key,a.refit),'Mae’s '+offer.name.toLowerCase().replace(/^the /,'')+' • bees, tools, veil & woodware','asset');
      if(STANDS[base].cents)cash(g,-STANDS[base].cents,STANDS[base].name,'asset');
      const first=colony(g,{...offer,condition:key==='mismatch'?65:offer.condition},plot,base);
      prepare(g,first,l,a.prep??'found');
      if(key==='prime')first.feeder='top';
      if(g.founded!==undefined){
        const j=yday(g.day);
        if(j>245||j<80){
          // Mae transfers a seasonally established colony. Its initial stores
          // stay with it and have zero saleable crop, just like a spring start.
          const cold=j>298||j<61;
          const winter=Math.floor(offer.workers*(cold?.81:.48));
          first.adult=first.adult.map((n,i)=>i===4?winter:Math.floor(n*(1-winter/offer.workers)));
          first.adult[4]+=offer.workers-sum(first.adult);
          first.eggs=first.eggs.map(n=>Math.floor(n*(cold?.05:.42)));
          first.drones.fill(0);first.males=0;
          first.honey=first.parts.super?840:Math.floor(first.width*62);
          first.lastCold=cold?g.day:0;
        }
        log(g,'Calendar start. Mae’s colony arrives with seasonal stores. Only future floral surplus can be sold.',first,'care');
      }
      addHive(g,first);g.fuel=12;
      message(g,'market@fair.example','Saturday stall invitation','Bring bottled honey on any simulated Saturday. A shared table, canopy and sign can travel with the market. No real-time appointment.');
      return sky(g).temp<50?'Your hive is home. It is chilly, so begin with a look from outside.':'Your first hive is home. Watch its entrance, then try a gentle frame check.';
    }
    case 'nameHive':{
      check(h&&!h.dead,'Select a living colony first.');
      const name=label(a.name,18);
      check(!/^hive [0-9]+$/i.test(name)||h.name===name,'Numbered Hive names are reserved for new colonies.');
      check(!g.hives.some(x=>x!==h&&x.name.toLowerCase()===name.toLowerCase()),'Choose a distinct name for this hive.');
      if(h.name!==name){const old=h.name;h.name=name;log(g,old+' is now called '+name+'.',h,'note')}
      return 'Hive name saved.';
    }
    case 'eggCheck':return follow(g,h,Number(key));
    case 'giveBrood':return exchangeBrood(g,h,a);
    case 'swarmWatch':{
      g.swarmWatch=!g.swarmWatch;
      return g.swarmWatch?'Watching for visiting swarms on the home lot. No outside messages.':'Neighborhood swarm reports off.';
    }
    case 'select':{
      const target=g.hives.find(x=>x.id===Number(a.id));check(target,'No such hive.');g.selected=target.id;g.location=target.site;return '';
    }
    case 'location':{
      check(g.sites.some(x=>x.key===key),'You need permission for that site.');
      g.location=key;g.selected=g.hives.find(x=>x.site===key)?.id||0;return '';
    }
    case 'improve':{
      const [name,price,time]=IMPROVEMENTS[choice(key,IMPROVEMENTS)];
      check(!l.improved[key],'Already completed.');attendSite(g,l.key);hours(g,time);if(price)cash(g,-price,name);
      l.improved[key]=g.day+1;
      if(key==='blooms')borderAt(g,l);
      if(key==='talk')l.nuisance=Math.max(0,l.nuisance-35);
      return name+' completed at '+SITES[l.key].name+'.';
    }
    case 'buy':{
      const [name,price]=GEAR[choice(key,GEAR)];
      check(key!=='gauntlets'||!g.gear.suit,'The suit already includes long cuffs.');
      check(!g.gear[key]||key==='spare','You already own it.');
      cash(g,-price,name,'asset');g.gear[key]=(g.gear[key]||0)+1;
      if(key==='printer'){g.roll=100;g.prints=0}
      if(key==='inkjet'){g.sheetStock=40;g.inkPrints=0}
      return name+' added to the workshop.';
    }
    case 'resell':{
      const [name,price]=GEAR[choice(key,GEAR)];check(g.gear[key]>0,'That item is unavailable.');
      check(!(key==='truck'&&g.sites.some(s=>s.key==='range')),'The ranch needs a truck.');
      g.gear[key]--;giveBack(g,key);cash(g,Math.floor(price*.46),'Resale • '+name,'asset');
      if(key==='warehouse')delete g.sortFloor;
      if(key==='printer')g.roll=g.prints=0;
      if(key==='inkjet')g.sheetStock=g.inkPrints=0;
      return name+' sold at used value.';
    }
    case 'fuel':cash(g,-200,'Smoker fuel');g.fuel+=12;return '12 fuel units added.';
    case 'mentor':case 'gloves':case 'learn':case 'repairGear':case 'break':return briefing(g,a);
    case 'orderPart':case 'build':{
      const {spec,cost,time,line}=partPlan(a,g);
      check(g.spares.length+sum(g.orders.map(x=>x.qty))+spec.qty<=150,'The workshop is full, including incoming parts.');
      if(a.type==='build'){
        hours(g,time);cash(g,-cost,'Workshop materials • '+line,'asset');
        const uid=id(g),part=makePart(g,{...spec,id:uid},0,uid);
        g.spares.push(part);
        return 'Built '+namedPart(key,part)+'. Check the fit in Spare parts.';
      }
      check(!(spec.vendor==='surplus'&&roll(g,null,157)<.16),'Surplus stock sold out today. Try the co-op.');
      cash(g,-cost,VENDORS[spec.vendor][0]+' • '+spec.qty+' × '+line+' with freight','asset');
      g.orders.push({id:id(g),...spec,due:g.day+time});
      return 'Order placed. Expected in '+countLabel(time,'game day')+'.';
    }
    case 'part':{
      const i=g.spares.findIndex(x=>x.id===+a.id),part=g.spares[i];check(part,'No such part.');
      if(key==='refit'){
        check(repairable(part),'This spare does not need refitting.');
        hours(g,1);cash(g,-275,'Straighten and refit • '+namedPart(part.key,part));
        part.gap=75;part.resin=part.bridge=0;part.returnBy=-1;
        return 'Spare refitted. Modified parts are final sale.';
      }
      if(key==='return'){
        check(part.returnBy>=g.day&&defective(part),'Only defective goods inside the return window qualify.');
        cash(g,part.paid,'Defect returned, excluding shipping','asset');
      }else if(key==='sell')cash(g,Math.floor(Math.min(PARTS[part.key][1],part.paid)*part.condition/205),'Spare part resale','asset');
      else{
        choice(key,['install']);
        attend(g,h);hours(g,1);check(!h.quarantine,'Movement hold. Request a brood review before changing equipment.');
        const issue=partGate(h,part,upperBrood(h));check(!issue,issue);
        const old=h.parts[part.key],target={...h,parts:{...h.parts,[part.key]:part}};
        if(['frames','expansion','super'].includes(part.key)){
          check(h.honey<=capacity(target),'Stores would not fit on the available comb. Choose a larger or drawn box.');
          check(!old||room(target)>=room(h)||workers(h)+.45*brood(h)<=room(target),'Too little drawn comb for this population.');
        }
        if(part.key==='guard')check(!h.wild?.mouse,'Fresh nesting signs. Ask the wildlife helper for a check before fitting a guard.');
        if(part.key==='excluder')check(h.parts.super,'Add a honey super first.');
        if(old)g.spares.push({...shelfPart(old),id:id(g),key:part.key,vendor:'used',paid:Math.min(old.paid??PARTS[part.key][1],PARTS[part.key][1]),returnBy:-1});
        h.parts[part.key]={...shelfPart(part),returnBy:-1};if(part.key==='cover')h.leak=part.condition<55;
        log(g,namedPart(part.key,part)+' fitted. Condition '+Math.round(part.condition)+'%.',h,'yard');
      }
      g.spares.splice(i,1);return 'Workshop inventory updated.';
    }
    case 'buyProtein':return buyProtein(g,a.qty);
    case 'nuc':{
      const {issue,plot,work,price,width}=nucPlan(g,a.width??10);check(!issue,issue);
      attendSite(g,l.key);hours(g,work);cash(g,-price,'Local nuc with queen','asset');g.gear.spare--;
      addHive(g,colony(g,{width,workers:9300,brood:5800,condition:88,mites:1.2,super:0},plot,'timber'));
      return 'Nuc installed. Watch for brood and stores.';
    }
    case 'catch':return catchCluster(g,a,(s,width)=>makeTransfer(g,null,s,width));
    case 'leaveCluster':return leaveCluster(g,a);
    case 'settleCluster':return checkArrival(g,h);
    case 'retireBox':{
      check(h?.dead,'Only vacated equipment can be cleared.');
      const credit=woodCredit(h);
      const payment=credit?cash(g,credit,'Salvaged woodware','asset'):null;
      saveRecord(g,h,payment);
      g.hives=g.hives.filter(b=>b!==h);g.selected=g.hives.find(b=>b.site===l.key)?.id||0;
      return 'The colony story is archived. The stand is free.';
    }
    case 'note':check(h,'Select a hive.');log(g,label(a.text,360),h,'note');return 'Notebook updated.';
    default: break;
  }
  // Watching a stand from outside is possible on a rest day at home.
  // A trip or hands-on work still needs someone available to attend.
  if(a.type==='outside'&&key==='record'&&h&&!h.dead&&(!SITES[h.site].miles||g.routes[h.site]===g.day))return outsideAction(g,h,key);
  attend(g,h);
  if(a.type==='protein')return portionAction(g,h,key,a.reserve,holdCrop);
  if(a.type==='approach')return 'On site. Outside observation does not open the hive.';
  if(a.type==='outside')return outsideAction(g,h,key);
  if(a.type==='shift')return shift(g,h,l,key);
  if(a.type==='levelStand')return adjust(g,h,a);
  if(a.type==='inspection')return inspection(g,h,a);
  if(a.type==='requeen'){
    const selected=choice(key,QUEENS),option=QUEENS[selected];
    check(!h.quarantine&&!h.course,'Wait for the current review or management window to finish.');
    cash(g,-option[1],option[0]);hours(g,2);introduce(g,h,selected);
    log(g,option[0]+' introduced. Existing workers keep their traits as a new generation emerges.',h,'queen');
    return 'Introduction recorded. Watch for new eggs and a changing workforce.';
  }
  if(a.type==='stand'){
    const name=choice(key,STANDS),target=STANDS[name];
    check(name!==h.stand,'That base is already fitted.');
    check(!h.quarantine,'Wait for the brood review before moving equipment.');
    const time=target.hours+(l.improved.access?1:2);
    hours(g,time);if(target.cents)cash(g,-target.cents,'Change base • '+target.name,'asset');
    if(h.wild)h.wild.fence=0;
    h.stand=name;h.wear=100;h.barrier=false;setLevel(h,.28);h.stress+=.28;
    log(g,'Stack shifted to '+target.name+'. The old base and stand barriers were retired. Any entrance screen and mouse guard stayed on the hive.',h,'yard');
    return 'Stand replaced and checked in '+time+' hours.';
  }
  if(a.type==='putAway'){
    check(h.parts.expansion,'This hive has a single deep.');
    check(!h.parts.expansion.turn,'Release the marked edge frame before moving this set.');
    check(!h.quarantine&&g.spares.length+sum(g.orders.map(o=>o.qty))<150,'Check the movement hold and workshop space.');
    check(workers(h)<16500&&brood(h)<8000&&h.honey<=capacity({...h,parts:{...h.parts,expansion:null}}),'The remaining boxes cannot safely hold this colony and its food.');
    hours(g,2);
    const part=h.parts.expansion;
    g.spares.push({...shelfPart(part),id:id(g),key:'expansion',vendor:'used',paid:part.paid??3650,returnBy:-1});
    delete h.parts.expansion;h.stress+=.24;
    log(g,'The extra deep went into storage. The workforce, brood and food fit in the remaining boxes.',h,'yard');
    return 'Extra deep stored in Workshop. Refit it when the colony builds up.';
  }
  if(a.type==='combine')return combine(g,g.hives.find(x=>x.id===+a.id));
  if(a.type==='split'){hours(g,3);makeTransfer(g,h);return 'Split established. Check the successor queen after the brood gap.'}
  if(a.type==='spider'){
    check(h.spider,'The spider has moved on.');choice(key,['leave','move','remove']);
    recordLid(g,h,key);
    const action=({leave:'Left the little hunter in place.',move:'Moved the spider to the garden.',remove:'Removed the spider permanently.'})[key];
    log(g,action,h,'wildlife');return action;
  }
  if(a.type==='feeder'){
    const f=FEEDERS[choice(key,FEEDERS)];check(h.feeder!==key,'That feeder is installed.');check(h.feed<=f[2],'This feeder cannot hold the remaining food. Wait until stores fit.');
    check(canChangeFeed(h,key),'Use or empty the remaining supplement before changing between liquid and solid food.');
    hours(g,1);cash(g,-f[1],f[0],'asset');h.feeder=key;replaceTray(h);
    log(g,f[0]+' installed. '+f[4],h,'care');return f[0]+' installed.';
  }
  if(a.type==='feed'){
    check(h.feeder,'Fit a feeder first.');
    const solid=h.feeder==='solid',n=amount(a.qty,1,8)*16;
    check(solid||sky(g).temp>41,'Cold window in this scenario. Consider the solid food rim.');
    check(h.feed+n<=FEEDERS[h.feeder][2],'That exceeds remaining capacity.');
    check(!reserveNotice(h)||a.reserve===true,'Confirm that the current unextracted crop stays with the bees before adding food.');
    hours(g,1);cash(g,-n*(solid?15:8),'Supplemental food • '+weight(n));
    loadTray(g,h,n);log(g,weight(n)+' supplemental food. Kept separate from harvestable honey.',h,'feed');
    return 'Feeder filled. Check for spills and unusual traffic.';
  }
  if(a.type==='treat'){
    const reason=managementGate(g,h,key);check(!reason,reason);
    const [name,price,length]=TREATMENTS[key];
    cash(g,-price,name);hours(g,1);recordCare(g,h,key,a.crew);
    h.repeats=h.lastMethod===key?h.repeats+1:0;h.lastMethod=key;h.course={key,days:length};
    if(key==='break')h.breakDays=length;else{h.hold=length+5;h.stress+=.35}
    log(g,name+' started. Follow up with a new sample after the window.',h,'care');return 'Management recorded. Results vary.';
  }
  check(a.type==='care','Unknown yard action.');
  const jobs={
    review:['Request a fictional brood review',0,1,()=>check(requestReview(g,h),'Only one review is needed for a suspect colony.')],
    level:['Level stand',300,2,()=>{setLevel(h)}],
    trim:['Clear vegetation and spills',0,1,()=>{h.weeds=h.spill=0;h.ants*=.35}],
    barrier:['Fit physical ant barriers',450,1,()=>{check(!h.barrier,'Already fitted.');h.barrier=true}],
    refinish:['Renew exterior finish',650,2,()=>{
      const wood=Object.values(h.parts).filter(p=>p.wood&&p.finish<95);
      check(wood.length,'No unfinished or worn exterior panels on this stand.');
      for(const p of wood)p.finish=100;
    }],
    square:['Ease sticky joints and correct spacers',750,2,()=>{
      const all=Object.values(h.parts).filter(p=>p.gap!==undefined&&(repairable(p)||p.resin||p.bridge));
      check(all.length,'No sticky or uneven parts need attention.');
      for(const p of all){p.gap=75;p.bridge=p.resin=0}
      h.stress+=.11;
    }],
    repair:['Repair joints and seal wood',1100,2,()=>{h.leak=false;for(const p of Object.values(h.parts))p.condition=Math.max(p.condition,Math.min(94,p.condition+32))}],
    doorCheck:['Recorded an entrance comparison',0,1,()=>recordDoor(g,h)],
    washTray:['Washed empty feeder and cleared spills',0,1,()=>cleanTray(h)],
    trayGuard:['Fitted a feeder guard',325,1,()=>fitTray(h)],
    reduce:['Reduce entrance and clear spills',0,1,()=>{
      if(!h.reduced)h.rob*=.4;
      h.reduced=true;h.spill=0;
    }],
    open:['Restore full entrance',0,1,()=>{h.reduced=false}],
    clean:['Clean trays and remove damaged comb',500,2,()=>{h.beetles*=.26;h.moth*=.22;h.spill=0;if(!h.feed)h.fouling=0}],
    snow:['Clear lower entrance',0,1,()=>clearEntrance(h)],
    inspectWinter:['Logged an outside winter check',0,1,()=>recordWinter(g,h)],
    arrange:['Positioned stores within the stack',0,2,()=>arrange(g,h)],
    storeGrid:['Stored queen excluder in Workshop',0,1,()=>storeGrid(g,h)],
    standard:['Restored standard cover and lower entrance',0,1,()=>{
      check(h.vent!=='standard','The standard cover is already fitted.');h.vent='standard';
    }],
    emptyFeed:['Removed '+weight(h.feed)+' of supplemental food',0,1,()=>{
      check(h.feed,'The feeder is already empty.');
      const v=contest(h);v.removed+=h.feed;v.elapsed=0;
      h.feedRemoved=(h.feedRemoved||0)+h.feed;h.feed=0;
    }],
    winter:['Fit insulation',1700,2,()=>{check(!h.insulated,'Already insulated.');h.insulated=true}],
    upper:['Add an upper entrance',550,1,()=>{check(h.vent!=='upper','Already installed.');h.vent='upper'}],
    quilt:['Fit a moisture quilt',850,1,()=>{check(h.vent!=='quilt','Already installed.');h.vent='quilt'}],
    drawer:['Fit sampling drawer',samples.install,1,()=>fitDrawer(h)],
    shortTray:['Start a three-day tray',samples.insert,1,()=>beginTray(g,h,3)],
    longTray:['Start a seven-day tray',samples.insert,1,()=>beginTray(g,h,7)],
    countTray:['Read the collection tray',0,1,()=>readTray(g,h)],
    sample:['Simulated adult-bee sample',300,1,()=>{
      check(!h.sample||h.sample.day<g.day,'You already sampled today.');
      check(workers(h)>=1800,'Too few workers to sample.');
      const count=adultDraw(g,h);
      noteSample(g,h,count,a.crew);h.stress+=.19;
    }],
    monitor:['Install monitor',10900,1,()=>{
      check(!h.monitor,'Monitor already fitted.');check(g.skill>=3||g.milestones.market!==undefined,'Complete three gentle inspection days or your first market sale.');
      h.monitor={battery:100,broken:false,readout:null};telemetry(g,h);
    }],
    reference:['Check scale against a reference',0,1,()=>reference(g,h)],
    service:['Calibrate and change battery',950,1,()=>{check(h.monitor,'Fit a monitor first.');repairMeter(h.monitor);telemetry(g,h)}],
    queen:['Introduce local queen',4200,2,()=>{check(!h.quarantine&&!h.course,'Wait for the review or management window to finish.');introduce(g,h,'local')}],
    expansion:['Second deep and matching frames',3650,2,()=>{
      check(!h.parts.expansion,'A second deep is already fitted.');
      check(!h.quarantine,'Wait for a brood review before adding equipment.');
      h.parts.expansion={width:h.width,condition:96,depth:'deep',age:0};h.stress+=.12;
    }],
    excluder:['Fit queen excluder',1200,1,()=>{
      check(h.parts.super&&!h.parts.excluder,'A super with no grid is required.');
      check(!h.quarantine,'Wait until the movement hold clears.');
      h.parts.excluder={width:h.width,condition:99,depth:'grid',age:0};h.stress+=.065;
    }],
    super:['Add compatible medium super',3800,1,()=>{check(!h.parts.super,'Super already fitted.');h.parts.super={width:h.width,condition:94,depth:'medium',age:0}}],
    provision:['Season care package',5500,3,()=>{
      check(!h.provisioned||g.day-h.provisioned>280,'Only one package per season.');
      check(!h.wild?.mouse,'Fresh nesting signs. Ask the wildlife helper for a check before fitting a guard.');
      check(canChangeFeed(h,'top')&&h.feed<=FEEDERS.top[2],'Use or empty the remaining supplement before fitting the package feeder.');
      h.provisioned=g.day+1;h.barrier=true;h.insulated=true;h.parts.guard={width:h.width,condition:99,depth:'guard',age:0};
      h.vent='quilt';h.feeder='top';replaceTray(h);h.leak=false;h.weeds=h.spill=0;setLevel(h);
    }]
  };
  const [name,price,time,apply]=jobs[choice(key,jobs)];hours(g,time);
  apply();if(price)cash(g,-price,name,['super','expansion','excluder','monitor','winter','drawer'].includes(key)?'asset':'expense');
  const desc=key==='sample'?sampleText(h):name+(price?' • '+dollars(price):'');
  log(g,desc,h,key==='sample'?'sample':'care');return desc+'.';
}

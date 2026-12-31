// Illustrative Kansas game parameters. All temperature breakpoints are
// scenario choices in degrees F. See SOURCES.md for the evidence and limits.
import {clamp,roll,log,sky,check,sum,id,amount,choice} from './core.js?v=1-23-3';
export const WINTER={
  thaw:40,loose:49,arrange:57,fallHalfLight:13.88,solidReach:1,airDays:6,reachDays:210,exposureDays:14
};
export const coldWatch=g=>!!g.pauseOnCold&&g.hives.some(h=>!h.dead&&h.cold?.alert===g.day);
export const iced=h=>(h.cold?.ice||0)>0;
export const lowerBlocked=h=>h.snow>=3||iced(h);
export const exitOpen=h=>!lowerBlocked(h)||h.vent==='upper';
export const mildFlight=(h,w)=>exitOpen(h)&&!w.wet&&w.flight>.07&&w.wind<22;
export const readyForFrames=(h,w)=>w.temp>=WINTER.arrange&&w.wind<24&&!w.wet&&exitOpen(h);
export function winterState(h,w){
  return h.cold??={trend:Math.round(w.temp*10),scar:0,debt:0,load:0,ice:0,slush:0,draw:0,path:0,
    shut:0,stalled:0,notes:[]};
}
// Ground, roof and cluster are separate. Loose snow can stop flights without
// sealing the air path. Wet refreezing and prolonged burial are different.
export function winterGround(g,h,w,runoff,leak){
  const c=winterState(h,w),old=h.snow,wasIcy=!!c.ice;
  c.trend=Math.round((c.trend*4+w.temp*10)/5);
  if(c.path)c.path-=Math.sign(c.path);
  if(w.snow)h.snow=Math.min(120,w.snowIn===undefined?h.snow+1.5+roll(g,h,6)*3:
    h.snow+Math.min(15,w.snowIn*(1+roll(g,h,6)*.6)));
  else if(w.temp>33)h.snow=Math.max(0,h.snow-(w.temp-32)*.39);
  if(w.temp>32){
    c.ice=Math.max(0,c.ice-1-Math.floor((w.temp-32)/5));
    c.slush=w.temp<42&&old>1&&h.snow<old?2:Math.max(0,c.slush-1);
  }else if(c.slush){
    c.ice=4;c.slush=0;
  }else if(h.snow>23&&w.snow)c.ice=Math.max(c.ice,2);
  if(w.temp>=WINTER.loose)c.slush=0;
  const blocked=lowerBlocked(h),sealed=iced(h),standard=h.vent==='standard',quilt=h.vent==='quilt';
  const prior=c.load;
  c.load=clamp(c.load+(sealed&&standard?1:blocked&&standard&&h.snow>14?.25:-1),0,WINTER.airDays);
  if(prior<3&&c.load>=3){
    c.alert=g.day;
    log(g,'The lower entrance has stayed obstructed. Check for an ice seal and moisture from outside.',h,'warning');
  }
  const trapped=standard&&blocked?c.load/WINTER.airDays:0;
  // A quilt can buffer vapor. It cannot substitute for an exit on flight days.
  const wetRim=w.temp<41&&w.humidity>62?(h.insulated?.034:.084):0;
  const moisture=runoff+wetRim+(leak&&w.wet?.17:0)+(blocked&&standard?.017+trapped*.25:-.14);
  h.damp=clamp(h.damp+moisture-(quilt?.18:0),0,6);
  if(sealed&&!wasIcy)log(g,'A hard crust closes the lower entrance. Check for another exit and signs of moisture.',h,'winter');
  else if(h.snow>=3&&old<3)log(g,'Snow is banked against the lower entrance. Check airflow and moisture from outside.',h,'winter');
  if(w.light<12.5||c.shut){
    if(mildFlight(h,w)){
      if(c.shut>=18&&w.light<12.5)log(g,'A mild spell allows brief flights. Flying out does not prove that flowers are yielding nectar.',h,'winter');
      c.shut=0;
    }else c.shut=Math.min(366,c.shut+1);
  }
  return {blocked,trapped};
}
// The scar index is an exponentially weighted exposure proxy while
// workers develop. A fresh low count cannot undo prior damage. The debt
// index follows the surviving long-lived cohort as new bees join it.
export function seasonPlan(h,w){
  const c=h.cold;
  const tending=sum(h.eggs.slice(3,9)),sealed=sum(h.eggs.slice(9));
  const pressure=clamp((h.mites-1.35)/6)*clamp(sealed/1100);
  const load=clamp(pressure*.82+h.viral*.17+(h.pollen<5&&tending>600?.08:0));
  c.scar=Math.round(c.scar+(1000*load-c.scar)/WINTER.exposureDays);
  const fall=clamp(.53-1.12*Math.cos((w.j-81)*Math.PI*2/365));
  const cooling=clamp((71-c.trend/10)/28);
  const broodLoad=clamp(tending/(600+sum(h.adult)*.15));
  const shorter=clamp((WINTER.fallHalfLight-w.light)*.71+.026);
  const pollenFlow=clamp(w.pollen*w.flight);
  const cue=clamp(.94+.075*cooling+.05*(1-pollenFlow)-.085*broodLoad-.03*clamp(h.pollen/100));
  const share=clamp(shorter*fall*cue*(1-.16*c.scar/1000),0,.96);
  const warmDays=clamp((c.trend/10-35)/23);
  const spring=(1-fall)*clamp((w.light-9.55)/2.35)*clamp(h.adult[4]/2400);
  const returnToDuty=spring*(.006+.022*warmDays)*clamp((w.temp-34)/15);
  const baseWarm=clamp((w.temp-23)/27);
  const responding=clamp((c.trend/10-27)/23);
  const warmth=baseWarm*(1-.16*spring)+responding*.16*spring;
  const shortDay=clamp((w.light-9.9)/2.8);
  const season=shortDay*(1-fall*clamp((13.45-w.light)*1.45)*.66);
  const falseSpring=warmDays*clamp((w.temp-42)/17)*clamp((11.55-w.light)/2)*.16;
  return {share,returnToDuty,warmth,season:clamp(season+falseSpring),wear:c.debt/1000*.014};
}
export function addLongWorkers(h,newcomers){
  const c=h.cold,old=h.adult[4];
  if(!old&&!newcomers)c.debt=0;
  else if(newcomers)c.debt=Math.round((c.debt*old+c.scar*newcomers)/(old+newcomers));
  h.adult[4]+=newcomers;
}
// Corridor is a limit on access to existing floral stores, never a second
// inventory. A warm interval permits lateral movement. A cold spell depletes
// the patch at the cluster. Warm-season arrangement changes the next path.
export const liquidReach=w=>clamp((w.temp-32)/18);
export function foodPath(h,w,n){
  const c=h.cold,loose=w.temp>=WINTER.thaw;
  const liquid=liquidReach(w);
  const reach=h.feeder==='solid'?WINTER.solidReach:liquid;
  const slope=clamp((h.tilt-2.4)/3);
  const span=Math.max(10,Math.round((24+n*.012)*(1-.55*slope)*(c.path>0?2.5:c.path<0?.065:1)));
  const grid=!!h.parts.excluder&&h.parts.excluder.condition>=30&&h.parts.super&&c.draw>=Math.max(16,span*.41)&&!loose;
  return {span,grid:!!grid,reach,near:loose?h.honey:clamp(span-c.draw,0,h.honey)};
}
export function drawFood(g,h,w,n,need,eat){
  const c=h.cold;
  if(w.temp>=WINTER.loose){c.draw=0;if(c.path<0)c.path=0}
  else if(w.temp>=WINTER.thaw)c.draw=Math.max(0,c.draw-9*(w.temp-WINTER.thaw+1));
  const path=foodPath(h,w,n),before=h.honey;
  // A queen may be left below a sound excluder. Workers can pass through
  // it, so this adds a heat burden rather than locking away upper food.
  if(path.grid){
    if(!c.stalled)log(g,'A queen excluder still divides the boxes. Workers can pass. A queen following an upward shift can be left below.',h,'winter');
    c.stalled=Math.min(366,c.stalled+1);need++;
  }else c.stalled=0;
  if(h.vent==='upper'&&w.temp<44){
    // Accumulate the simulated extra heat demand in thousandths of an
    // ounce. A cold, windy week can matter even if a single day rounds down.
    const open=h.reduced?.74:1;
    const wind=clamp((w.wind-4)/22);
    const draft=Math.round((90+wind*470)*open*clamp((44-w.temp)/29)*(h.insulated?.78:1));
    const total=(c.heat||0)+draft;
    need+=Math.floor(total/1000);c.heat=total%1000;
  }
  const short=eat(h,need,Math.floor(need*path.reach),path.near);
  if(g&&short&&w.temp<50&&!h.starved)c.alert=g.day;
  if(w.temp<WINTER.thaw)c.draw=Math.min(100000,c.draw+before-h.honey);
  return {short,inaccessible:short>0&&(h.honey+h.feed)>0,need};
}

// Passing a label between equipment slots must never change the contents.
export const canChangeFeed=(h,key)=>!h.feed||(h.feeder==='solid')===(key==='solid');
export function clearEntrance(h){
  h.snow=0;
  if(h.cold)h.cold.load=h.cold.ice=h.cold.slush=0;
}
export function foodHeft(h){
  const oz=h.honey+h.feed;
  return oz<125?'Very light':oz<490?'Light':oz<900?'Moderate':'Heavy';
}
export function winterSigns(h,w){
  return {temp:w.temp,...(w.high!==undefined?{high:w.high}:{}),wind:w.wind,wet:w.wet,insulated:h.insulated,vent:h.vent,
    door:iced(h)?'Ice':h.snow>=3?'Snow':'Clear',rim:h.damp>2?'Wet':h.damp>.75?'Damp':'Dry',
    heft:foodHeft(h),flight:!exitOpen(h)?'Obstructed':mildFlight(h,w)?'Possible':'Weather limited'};
}
export function recordWinter(g,h){
  const w=sky(g),c=winterState(h,w);
  check(!c.notes.length||c.notes[0].day<g.day,'An outside check is already on file for this day.');
  c.notes.unshift({id:id(g),day:g.day,...winterSigns(h,w)});
  if(c.notes.length>8)c.notes.pop();
}
export function arrangeReason(h,w){
  return h.quarantine?'Wait until the movement hold clears.':
    !readyForFrames(h,w)?'Wait for a dry, mild window with light wind and an open exit.':
    h.honey<16?'There is too little honey to rearrange.':
    (h.cold?.path||0)>164?'The colony already has a recent arrangement.':'';
}
export function arrange(g,h){
  const w=sky(g),reason=arrangeReason(h,w);
  check(!reason,reason);
  const c=winterState(h,w);
  c.path=WINTER.reachDays;c.draw=c.stalled=0;
  h.stress+=.27;
}
export function gridReason(g,h){
  return !h.parts.excluder?'No queen excluder on this hive.':
    h.quarantine||g.spares.length+sum(g.orders.map(o=>o.qty))>=150?'Check the movement hold and workshop space.':
    !readyForFrames(h,sky(g))?'Wait for a dry, mild window with light wind and an open exit.':'';
}
export function storeGrid(g,h){
  const reason=gridReason(g,h);
  check(!reason,reason);
  const p=h.parts.excluder;
  g.spares.push({...p,id:id(g),key:'excluder',vendor:'used',paid:Math.min(1200,p.paid??1200),returnBy:-1});
  delete h.parts.excluder;
  if(h.cold)h.cold.stalled=0;
  h.stress+=.1;
}
export function carryExposure(g,home,donor){
  // Called before combining cohorts. Legacy colonies have no exposure history.
  if(!home.cold&&!donor.cold)return;
  const a=winterState(home,sky(g)),b=donor.cold;
  const blend=(key,left,right)=>left+right?Math.round((a[key]*left+(b?.[key]||0)*right)/(left+right)):0;
  a.debt=blend('debt',home.adult[4],donor.adult[4]);
  a.scar=blend('scar',sum(home.eggs),sum(donor.eggs));
}
// Beta controls. Neither handling the sliders nor moving adults between
// task groups produces a single new worker, ounce, birth or death.
export function testWinter(g,h,a){
  check(g.lab&&h&&!h.dead,'Choose a living hive in Developer Options.');
  const n=sum(h.adult),winter=amount(a.long,0,n),left=n-winter;
  const c=winterState(h,sky(g)),damage=amount(a.damage,0,1000);
  const reserve=choice(a.reserve,['usual','above','side']);
  const door=choice(a.door,['clear','snow','ice']);
  const active=n-h.adult[4],groups=active?h.adult.slice(0,4):[29,24,8,39];
  const shares=groups.map(x=>Math.floor(left*x/(active||100)));
  shares[3]+=left-sum(shares);h.adult=[...shares,winter];
  c.debt=damage;c.scar=damage;
  c.path=reserve==='above'?WINTER.reachDays:reserve==='side'?-WINTER.reachDays:0;
  c.draw=c.stalled=0;clearEntrance(h);
  if(door==='snow')h.snow=5;
  if(door==='ice'){c.ice=4;c.load=4}
  h.damp=amount(a.moisture,0,60)/10;
}
export function winterScenario(g,h,key){
  g.day=268;g.weather=key==='gap'?'freeze':'snow';g.weatherUntil=g.day+(key==='gap'?18:8);
  h.adult=key==='gap'?[320,220,90,170,5500]:[650,720,330,700,15000];
  h.honey=key==='gap'?740:1130;
  h.eggs.fill(0);h.drones.fill(0);h.insulated=true;h.snow=key==='gap'?0:5;
  const c=winterState(h,sky(g));
  if(key==='gap'){
    c.path=-180;h.vent='quilt';h.mites=.35;
    log(g,'A long freeze with honey off to the side. Compare reachable solid food with a test run left alone.',h,'winter');
  }
  if(key==='legacy'){
    c.debt=780;c.scar=200;h.mites=.35;h.vent='quilt';
    log(g,'The prior generation developed under pressure. A low count now cannot tell their whole story.',h,'winter');
  }
}

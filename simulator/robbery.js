// Robbing and feeding. The indices, daily steps, costs and probabilities
// are illustrative game rules. SOURCES.md separates observations from tuning.
import {FEEDERS} from './data.js?v=1-23-1';
import {clamp,sum,id,log,check,roll,amount} from './core.js?v=1-23-1';
import {exitOpen,liquidReach} from './winter.js?v=1-23-1';
import {protectedRush,watchReport} from './gate-ecology.js?v=1-23-1';

// Relative exposure is FEEDERS[key][3]. The following are floating-point
// game weights for drowning, seam loss and the share of exposed food.
export const designs={
  open:[.66,.90,1],entrance:[.18,.46,.83],frame:[1,.32,.34],
  top:[.33,.52,.22],sealed:[.10,.25,.09],solid:[0,0,.05]
};
export const fightWatch=g=>!!g.pauseOnFight&&g.hives.some(h=>!h.dead&&h.conflict?.alert===g.day);
export const contest=h=>h.conflict??={
  guards:0,recruits:0,pressure:0,busy:0,kit:0,elapsed:0,spillOz:0,honeyOz:0,feedOz:0,
  drowned:0,defenders:0,travelers:0,contacts:0,opening:h.feed,charged:0,moved:0,
  drawn:0,otherFeed:0,otherHoney:0,removed:0,adjustUp:0,adjustDown:0,held:0,notes:[]
};
export const guardable=h=>!!h.feeder&&['open','top','frame'].includes(h.feeder);
export const fitted=h=>guardable(h)&&(h.conflict?.kit||0)>=20;
export const feederWear=h=>!h.feeder?'None':h.fouling>.68?'Heavy residue':h.fouling>.32?'Needs attention':'Little residue';
export const feedingOpen=h=>h.feed>0||!!h.portion;
export const reserveNotice=h=>h.crop>0&&!!h.parts.super;
export function holdCrop(g,h){
  if(reserveNotice(h)){
    contest(h).held+=h.crop;h.crop=0;
    log(g,'Unextracted crop reserved for colony use. Food in jars and storage did not change.',h,'feed');
  }
}
export function loadTray(g,h,n){
  const v=contest(h);
  if(!h.feed)v.elapsed=0;
  holdCrop(g,h);
  v.charged+=n;h.feed+=n;
  const f=FEEDERS[h.feeder][3],rise=f*.44*(fitted(h)?.7:1);
  if(h.feeder!=='solid')h.spill=clamp(h.spill+rise,0,2);
}
export function replaceTray(h){
  if(h.conflict){h.conflict.kit=0;if(!h.feed)h.conflict.elapsed=0}
  h.fouling=0;
}
export function fitTray(h){
  check(guardable(h),'This fitting is for a community tray, division board or top feeder.');
  check(!fitted(h),'The feeder guard is already usable.');
  contest(h).kit=100;
}
export function cleanTray(h){
  check(h.feeder,'Fit a feeder first.');check(!h.feed,'Use or remove the supplement before washing the feeder.');
  check(h.fouling>0||h.spill>0,'The feeder and stand are clean.');
  h.fouling=h.spill=0;if(h.conflict)h.conflict.elapsed=0;
}
export function feederDay(g,h,w,lose){
  h.spill=clamp(h.spill-.07,0,2);
  if(!h.feed||!h.feeder){
    if(h.conflict&&!h.feed)h.conflict.elapsed=0;
    return;
  }
  const v=contest(h),key=h.feeder,solid=key==='solid';
  v.elapsed=Math.min(3650,v.elapsed+1);
  if(v.kit)v.kit=Math.max(0,v.kit-(w.wet?3:1));
  // A fully inaccessible winter liquid cannot leak, foul from use
  // or drown workers in the game's daily abstraction.
  if(!solid&&!liquidReach(w))return;
  const before=h.fouling;
  h.fouling=clamp(h.fouling+(solid?.004:w.temp>80?.039:w.temp>63?.022:.014));
  if(before<=.68&&h.fouling>.68)log(g,'Residue is building up. Compare the contents, the refill date and the feeder condition.',h,'care');
  if(solid)return;
  const [drown,seam]=designs[key],covered=fitted(h),moved=h.tilt>2.5||h.leak;
  const odds=seam*(.13+h.fouling*.15+(moved?.10:0))*(covered?.58:1);
  if(roll(g,h,52)<odds){
    const leak=Math.min(h.feed,2+(moved?1:0));
    h.feed-=leak;v.spillOz+=leak;h.spill=clamp(h.spill+.37,0,2);
    if(v.spillOz===leak||g.day%9===0)log(g,'Sticky traces have appeared under the feeder. Check the seams, tilt and remaining food.',h,'feed');
  }
  if(w.temp>=48&&roll(g,h,772)<drown*(.14+.47*h.fouling)*(covered?.13:1)){
    const n=lose(h,1+Math.floor(roll(g,h,773)*(2+11*h.fouling)));
    if(n&&(!v.drowned||g.day%7===0))log(g,'Dead workers in the feeder. Check residue and protection at the liquid surface.',h,'care');
    v.drowned+=n;
  }
}

export function accounting(h){
  const v=h.conflict;
  if(!v)return {input:h.feed,output:h.feed};
  return {
    input:v.opening+v.charged+v.moved+v.adjustUp,
    output:h.feed+v.feedOz+v.spillOz+v.drawn+v.otherFeed+v.removed+v.adjustDown
  };
}
export function trialFeed(h,n){
  if(h.conflict){
    h.conflict.adjustUp+=Math.max(0,n-h.feed);
    h.conflict.adjustDown+=Math.max(0,h.feed-n);
    h.conflict.elapsed=0;
  }
  h.feed=n;
}
export function clearContest(h){
  h.rob=h.spill=0;
  if(h.conflict){
    const v=h.conflict;
    v.guards=v.recruits=v.pressure=v.busy=0;delete v.alert;
  }
}

// Take an immutable start-of-day snapshot of potential contact partners.
// Visits are resolved after local updates. Each target can interact with
// one sampled neighbor per day. No cross-property or all-pairs loop.
export function yardTraffic(hives){
  if(hives.length<2)return null;
  const rows=hives.map(h=>({h,plot:h.plot,id:h.id,flyers:h.adult[3],mites:h.mites,
    barrier:protectedRush(h),open:exitOpen(h)})).sort((a,b)=>a.plot-b.plot);
  return {rows,index:new Map(rows.map((v,i)=>[v.id,i])),pending:[]};
}
function visitor(g,h,network,level){
  if(!network?.rows||roll(g,h,776)>.46+.09*level)return;
  const {rows,index}=network,start=index.get(h.id);
  if(start===undefined)return;
  const left=start>0?rows[start-1]:null,right=rows[start+1];
  const attraction=t=>!t?.open?0:clamp(t.flyers/2500)/(1+.12*Math.abs(t.plot-h.plot));
  const a=attraction(left),b=attraction(right);
  if(!a&&!b)return;
  const partner=roll(g,h,777)*(a+b)<a?left:right;
  if(roll(g,h,778)>clamp(partner.flyers/1100))return;
  const scale=clamp(level/3),gate=partner.barrier?.45:1;
  // Different routes are possible. A fight alone cannot identify a source.
  // These are pressure points in an index, never a count of real mites.
  const home=rows[start];
  const risk=clamp(home.mites/5);
  const out=roll(g,h,779)<(.14+.44*risk)*gate?(.012+.078*risk)*scale:0;
  const back=roll(g,h,780)<(home.barrier?.08:.28)?(.012+.034*clamp(partner.mites/4))*scale:0;
  network.pending.push({from:h,to:partner.h,out,back,scale});
}
export function finishTraffic(g,network,lose){
  if(!network?.pending.length)return;
  for(const {from,to,out,back,scale} of network.pending.sort((a,b)=>a.from.plot-b.from.plot)){
    if(from.dead||to.dead)continue;
    const t=contest(to),v=contest(from);
    t.contacts++;v.contacts++;
    t.travelers+=lose(to,Math.min(to.adult[3],Math.ceil(5*scale)));
    t.pressure=clamp(t.pressure+.48*scale,0,2);
    t.guards=clamp(t.guards+.21*scale);
    to.mites=clamp(to.mites+out,.015,45);
    from.mites=clamp(from.mites+back,.015,45);
    if(t.pressure>.25&&t.pressure-.48*scale<=.25)
      log(g,'Guards are challenging more arrivals. Compare other entrances. Flight paths do not establish which colony a visitor came from.',to,'care');
  }
}

function removeFood(h,v,limit){
  const access=h.feeder?designs[h.feeder][2]:0;
  const feed=Math.min(h.feed,Math.floor(limit*access));
  const honey=Math.min(h.honey,limit-feed);
  h.feed-=feed;v.feedOz+=feed;h.honey-=honey;v.honeyOz+=honey;
  h.crop=Math.min(h.honey,h.crop);
  // Visitors leave the accounting boundary. Nothing returns to market stock.
  return feed+honey;
}
export function robberyDay(g,h,w,risk,weak,leak,network,lose){
  const flying=w.flight>.16&&!w.wet&&exitOpen(h);
  const dearth=w.flow<.55&&flying;
  const shield=protectedRush(h);
  const feeder=h.feeder&&h.feed?FEEDERS[h.feeder][3]:0;
  const exposure=feeder*(fitted(h)?.84:1)+h.spill+(leak?.39:0);
  const nearby=h.conflict?.pressure||0;
  const defences=(h.reduced?.28:1)*(shield?.31:1);
  const threat=(exposure+weak*.20+h.stress*.14+nearby*.32)*(dearth?.18:.002)*risk*defences;
  if(!h.rob&&flying&&(h.feed||h.honey)&&roll(g,h,32)<threat){
    h.rob=1;
    const v=contest(h);v.alert=g.day;
    log(g,'Bees probe gaps and fight at the entrance. Stores may be at risk. Look for exposed food.',h,'warning');
  }
  if(!h.rob&&!h.conflict)return;
  const v=contest(h);
  v.pressure=Math.max(0,v.pressure-.17);
  v.guards=clamp(v.guards*.7);
  v.recruits=clamp(v.recruits*(dearth?.76:.48),0,3);
  if(!h.rob){
    v.busy=0;
    return;
  }
  if(!flying||!h.honey&&!h.feed){
    // A flight pause or an exhausted hive stops the transfer. Some
    // visitors can return, but empty comb cannot sustain another
    // full day of losses or recruit more workers to a food source.
    h.rob=Math.max(0,h.rob-(flying?1.75:.85));v.busy=0;
    if(!h.honey&&!h.feed)v.recruits*=.38;
  }else{
    v.busy=Math.min(366,v.busy+1);
    const strength=clamp((sum(h.adult)-1750)/13500);
    const defense=clamp(.28*v.guards+.26*strength+(h.reduced?.22:0)+(shield?.36:0),0,.9);
    const level=clamp(h.rob+.38*v.recruits,0,5)*(1-defense);
    const lost=removeFood(h,v,Math.ceil(level*(4+weak*7)));
    if(lost)v.lastTaken=g.day;
    v.defenders+=lose(h,level*(18+weak*28));
    v.guards=clamp(v.guards+.32+.13*strength);
    if(lost)v.recruits=clamp(v.recruits+lost/(dearth?12:30),0,3);
    visitor(g,h,network,level);
    if(v.busy===3&&h.rob>1)log(g,'Fighting has continued. Cappings are scattered near the door. Check supplies, the cover and nearby stands.',h,'warning');
    const rally=dearth&&lost?(.23*v.recruits+.21*weak):0;
    const ease=(shield?.78:0)+(h.reduced?.56:0)+(dearth?0:.58)+v.guards*.34+strength*.3;
    const attraction=(dearth&&exposure>.25?.54:-.24);
    h.rob=clamp(h.rob+attraction+rally-ease-(lost?0:.75),0,5);
  }
  if(!h.rob){
    v.busy=0;
    log(g,'The fighting has eased. Recheck food and mite pressure.',h,'care');
  }
}
export const dutyCost=h=>.068*(h.conflict?.guards||0);

export function doorSigns(g,h){
  const r=watchReport(g,h),v=h.conflict;
  return {day:g.day,mode:r.mode,traffic:r.traffic,screen:r.screen,reduced:h.reduced,
    feeder:h.feeder,fill:h.feed,condition:feederWear(h),
    sticky:h.spill>.08,gap:r.signs.includes('crack')||h.tilt>3,wasp:r.signs.includes('wasp'),
    crumbs:r.mode==='struggle'&&v?.busy>=3,challenges:r.mode!=='quiet'&&(v?.pressure||0)>.25};
}
export function recordDoor(g,h){
  const v=contest(h);
  check(v.notes[0]?.day!==g.day,'An entrance comparison is already on file for this day.');
  v.notes.unshift({id:id(g),...doorSigns(g,h)});
  if(v.notes.length>8)v.notes.pop();
}
export function setupFight(g,h,a){
  check(h&&!h.dead,'Select a living hive.');
  const level=amount(a.level,0,50)/10,recruit=amount(a.recruit,0,30)/10;
  const guard=amount(a.defence,0,100)/100,residue=amount(a.residue,0,100)/100;
  const spill=amount(a.spill,0,20)/10,v=contest(h);
  h.rob=level;h.fouling=residue;h.spill=spill;
  v.recruits=recruit;v.guards=guard;v.busy=0;v.pressure=0;delete v.alert;
  log(g,'Developer Options changed entrance pressure. The food and loss records remain intact.',h,'care');
}

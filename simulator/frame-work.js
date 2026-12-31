// Only an action can handle a real box. Quotes clone the selected frame
// on paper, leaving colony, cash, inventory, calendar and tools alone.
import {hive,travel,attendSite,amount,choice,check,clamp,id,hours,cash,dollars,log} from './core.js?v=1-24-0';
import {localSky} from './flora.js?v=1-24-0';
import {capacity,workers,brood,upperBrood,room} from './colony.js?v=1-24-0';
import {shallowCap} from './woodware.js?v=1-24-0';
import {matchDepth,slotFor,frameBoxes,frameSizes,frameOptions,frameStock,loosePlan,resale,readyTag,inProgress,
  mapBox,markRotation,freshFrame,swapOne,seeFrame} from './frame-rack.js?v=1-24-0';

const jobs={map:['Check this box',1,0],mark:['Mark for renewal',1,0],release:['Release frame',1,0],
  mend:['Repair frame edge',1,120],fit:['Fit loose frame',1,0]};
export const benchActions=['buy','sell',...Object.keys(jobs)];
export function serviceName(key){return jobs[key]?.[0]}
function findBlank(g,k){
  const n=amount(k,1,g.serial),item=frameStock(g).find(q=>q.id===n);
  check(item,'Choose a loose frame from the shelf first.');
  return item;
}
const unfit='Choose a matching depth. A correct top bar alone is not enough.';
export function fitPreview(g,h,key,n,blank){
  const {p,f}=slotFor(h,key,n);
  if(matchDepth(p.depth,blank.depth).change)return {issue:unfit};
  if(!f)return {issue:'Check this box first.'};
  const base=key==='super'?shallowCap(p,h.width):undefined;
  const next=swapOne(p,n,blank,base);
  const target={...h,parts:{...h.parts,[key]:next}};
  const area=Math.max(0,Math.round(room(h)-room(target)));
  const stores=Math.max(0,capacity(h)-capacity(target));
  // A fit preview uses drawn area. It does not move the queen, inspect
  // cells remotely, or count the bees, honey or available brood slots.
  const issue=key==='super'&&h.drain?'Remove the in-hive collection module before changing a frame.':
    key==='super'&&(h.crop||upperBrood(h))?'This super still holds floral stores or brood. Leave it in place until it is clear.':
    key==='super'&&!freshFrame(g,h,key,p,f)?'Check this box again before replacing a frame.':
    key!=='super'&&(p.turn?.n!==n||!readyTag(p)||!freshFrame(g,h,key,p,f))?'Only a marked outer frame checked clear today can leave this deep.':
    h.feed?'Let the colony use its remaining feed first.':
    h.honey>capacity(target)||workers(h)+.45*brood(h)>room(target)?'Leave more drawn comb for the colony and its stores.':'';
  return {next,area,stores,issue};
}
export function benchPlan(g,a){
  const kind=choice(a.key,benchActions);
  if(kind==='buy'){
    const spec=loosePlan(g,a.depth,a.foundation,a.qty);
    return {title:'Buy loose frames',cost:spec.cost,work:0,spec};
  }
  if(kind==='sell'){
    const blank=findBlank(g,a.blank);
    return {title:'Sell unused frame',work:0,cost:-resale(blank.paid),blank};
  }
  const h=hive(g);
  check(h&&!h.dead,'Select a living colony first.');
  const key=choice(a.box,frameBoxes),n=amount(a.slot,1,h.width),{p,f}=slotFor(h,key,n);
  const [title,time,price]=jobs[kind];
  const trip=travel(g,h.site);
  if(kind!=='map')check(f,'Check this box first.');
  const q={title,work:time+trip.hours,cost:price+trip.cost,time,price,trip,key,n};
  const w=localSky(g,g.sites.find(l=>l.key===h.site));
  const weather=w.temp<54||w.wet||w.snow||w.wind>24;
  check(!weather,'Wait for milder, dry weather to handle the frames.');
  check(!h.rob,'Wait until the fighting has stopped before opening this box.');
  if(kind==='map'){
    const t=p.turn;
    check(!f||!p.rack.every(r=>freshFrame(g,h,key,p,r))||
      t&&t.at!==p.age,'This box was already checked today.');
    return q;
  }
  check(!h.quarantine&&!h.course,'Wait for the current review or management window to finish.');
  if(kind==='mend'){
    check(freshFrame(g,h,key,p,f),'Check this box before repairing a frame.');
    check(f.seen>=35,'This edge does not need a repair.');
  }else if(kind==='mark'){
    check(key!=='super','Check a clear super directly.');
    check(!inProgress(h),'One outer frame is already marked at this stand.');
    check(n===1||n===h.width,'Keep brood positions in place. Choose an outer frame.');
    check(freshFrame(g,h,key,p,f),'Check this box before marking a frame.');
    check(!h.feed,'Let the colony use its remaining feed first.');
  }else if(kind==='release'){
    check(p.turn?.n===n,'Select the marked outer frame.');
  }else{
    q.blank=findBlank(g,a.blank);const fit=fitPreview(g,h,key,n,q.blank);
    check(!fit.issue,fit.issue);
    q.next=fit.next;q.area=fit.area;q.stores=fit.stores;
  }
  return q;
}
export function doFrameWork(g,a){
  const q=benchPlan(g,a),kind=a.key;
  if(kind==='buy'){
    const {count,unit,depth,kind:starter}=q.spec;
    cash(g,-q.cost,'Buy loose frames','asset');g.looseFrames??=[];
    for(let i=0;i<count;i++)g.looseFrames.push({id:id(g),depth,kind:starter,paid:unit});
    return 'Loose frames added to the workshop. No drawn cells were bought.';
  }
  if(kind==='sell'){
    cash(g,-q.cost,'Sell unused frame','asset');remove(g,q.blank.id);
    return 'Unused frame sold. No other inventory changed.';
  }
  const h=hive(g),{key,n}=q;
  const {p,f}=slotFor(h,key,n);
  attendSite(g,h.site);hours(g,q.time);
  if(q.price)cash(g,-q.price,'Repair frame edge');
  // An extra opening carries disruption even if nothing is removed.
  h.stress=clamp(h.stress+(kind==='map'?.14:.23)*h.temperament,0,7);
  let msg='';
  if(kind==='map'){
    mapBox(g,h,key);
    msg=p.turn?readyTag(p)?'The marked edge frame looks clear today. Check available space before replacing it.':
      'The marked frame needs more time. Do not disturb the brood nest.':'Frame positions, edges and visible comb recorded.';
  }else if(kind==='mark'){
    markRotation(g,h,p,n);
    msg='Outer frame marked. Wait for the colony to use the stores, then check the box again.';
  }else if(kind==='release'){
    delete p.turn;
    msg='Mark removed. The same frame stays in the box.';
  }else if(kind==='mend'){
    f.damage=6;seeFrame(g,h,key,p,f);
    msg='Frame edge repaired. The comb and its history stayed in place.';
  }else{
    h.parts[key]=q.next;
    remove(g,q.blank.id);
    msg='The clear frame was retired. Fresh material needs comb before it adds working space.';
  }
  log(g,frameBoxes[key]+' • '+(kind==='map'?'':'#'+n+' • ')+msg,h,'yard');
  return msg;
}
function remove(g,uid){
  const index=g.looseFrames.findIndex(f=>f.id===uid);
  check(index>=0,'Choose a loose frame from the shelf first.');
  g.looseFrames.splice(index,1);
  if(!g.looseFrames.length)delete g.looseFrames;
}
export function workPrompt(g,a){
  const q=benchPlan(g,a);
  check(g.infinite||q.cost<=g.cash,`You need ${dollars(q.cost-g.cash)} more for that. No charge made.`);
  check(g.hours>=q.work,`That takes ${q.work} work ${q.work===1?'hour':'hours'}. Advance a day or assign work to a crew.`);
  const note=a.key==='fit'?'This retires the selected clear frame with no sale credit. Drawing fresh comb takes time.':
    a.key==='buy'?'These are single frames. You still need a matching box.':
    a.key==='map'?'Opening the box disturbs the colony. A box check does not replace an inspection.':
    a.key==='mark'?'The selected frame stays in the hive. Existing food will be used over time.':'';
  return [q.title,[q.spec?frameSizes[q.spec.depth].name+' • '+frameOptions[q.spec.kind][0]+' × '+q.spec.count:'',q.key?frameBoxes[q.key]:'',q.key&&a.key!=='map'?'#'+q.n:'',
    q.cost?(q.cost<0?'+':'')+dollars(Math.abs(q.cost)):'',q.work?q.work+' h':'',
    q.trip?.cost?'Travel included':'',note].filter(Boolean).join(' • '),'Confirm'];
}

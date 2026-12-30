import {methods} from './extraction.js?v=1-2';
import {exterior,framed,validDepth,woods,starters,partPlan} from './woodware.js?v=1-2';
import {VERSION,PROFILES,SITES,STANDS,GEAR,STOCK,PARTS,FEEDERS,WEATHER,TREATMENTS,EVENTS,VENDORS,QUEENS,IMPROVEMENTS} from './data.js?v=1-2';
import {check,amount,choice,label,sum} from './core.js?v=1-2';
import {fresh} from './engine.js?v=1-2';
import {validStamp,sizes,styles,colors,jarOz,labelCost} from './honey.js?v=1-2';

export const DB='snowmans-apiary.simulator.v1';
export const SLOTS=['campaign-1','campaign-2','campaign-3','developer'];
export const MAX_FILE=18*1024*1024;
const valid=(ok,reason='Invalid or incomplete save.')=>check(ok,reason);
const integer=(n,min=0,max=1e13)=>valid(Number.isSafeInteger(n)&&n>=min&&n<=max,'Invalid number in save.');
const scalar=(n,min=0,max=1e9)=>valid(Number.isFinite(n)&&n>=min&&n<=max,'Invalid measurement in save.');
const list=(value,max=5000)=>valid(Array.isArray(value)&&value.length<=max,'Invalid inventory or history.');
const obj=x=>valid(!!x&&typeof x==='object'&&!Array.isArray(x),'Invalid record in save.');
const text=(x,max=500)=>valid(typeof x==='string'&&x.length<=max&&!/[<>\u0000-\u0008\u000b-\u001f]/.test(x),'Invalid text in save.');
const flags=(x,keys)=>{for(const k of keys)valid(typeof x[k]==='boolean','Invalid option in save.')};
const enums=(x,keys)=>{obj(x);for(const k of Object.keys(x))choice(k,keys)};
function inspectTree(x,depth=0){
  valid(depth<18,'Save nesting is excessive.');
  if(x===null||typeof x==='boolean')return;
  if(typeof x==='number'){scalar(x,-Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER);return}
  if(typeof x==='string'){text(x,2000);return}
  if(Array.isArray(x)){list(x,20000);for(const item of x)inspectTree(item,depth+1);return}
  obj(x);
  for(const [k,v] of Object.entries(x)){
    valid(!['__proto__','constructor','prototype'].includes(k)&&/^[A-Za-z0-9_-]{1,48}$/.test(k),'Unsafe save field.');
    inspectTree(v,depth+1);
  }
}
function shape(g,base){
  for(const [k,v] of Object.entries(base)){
    valid(Object.hasOwn(g,k),'Missing save field '+k+'.');
    if(v===null){if(g[k]!==null)obj(g[k]);continue}
    if(Array.isArray(v))list(g[k]);
    else if(typeof v==='object')obj(g[k]);
    else if(typeof v==='number')integer(g[k],k==='openingProfit'?-1e13:-100000);
    else valid(typeof g[k]===typeof v,'Invalid save field '+k+'.');
  }
}
export function migrate(raw){
  obj(raw);valid([1,2,VERSION].includes(raw.version),'Unsupported save version. Original left untouched.');
  const g=structuredClone(raw);
  if(g.version===1){
    // Pre-release v1 already used cents and ounces. It lacked preferences,
    // the compacted ledger carry and the archive of vacated stands.
    g.settings={...fresh({},0).settings,...g.settings};
    g.archive??=[];g.broughtForward??=0;g.lab??=false;g.infinite??=false;
    for(const h of g.hives??[])h.crop??=0;
  }
  // Version 2 boxes retain their original fit and drawn comb.
  // Only an explicit build, order or installation adds the new fields.
  g.version=VERSION;
  return g;
}
function partFields(p,key,onOrder=false){
  if(p.originalRoom!==undefined){
    valid(key==='super'&&p.foundation!==undefined&&p.depth!==undefined);
    if(p.depth==='shallow')valid(p.originalRoom===65*p.width);
    else choice(p.originalRoom,[92*p.width,920]);
  }
  if(p.depth!==undefined)valid(validDepth(key,p.depth),'Invalid component depth.');
  if(p.wood!==undefined){
    valid(exterior(key),'Wood choice on a non-exterior part.');
    choice(p.wood,woods);
    if(onOrder)flags(p,['finish']);else scalar(p.finish,0,100);
  }else valid(p.finish===undefined,'Unexpected finish.');
  if(p.foundation!==undefined){
    valid(framed(key),'Foundation requires frames.');choice(p.foundation,starters);
    if(!onOrder)integer(p.drawn,1,100);
  }else valid(p.drawn===undefined,'Invalid comb progress.');
  if(p.gap!==undefined){valid(framed(key)||exterior(key));integer(p.gap,35,115)}
  for(const k of ['resin','bridge'])if(p[k]!==undefined){valid(p.gap!==undefined);scalar(p[k],0,100)}
  if(p.paid!==undefined)integer(p.paid,0,1000000);
  if(onOrder&&p.unit!==undefined){
    if(p.late!==undefined)flags(p,['late']);
    const q=partPlan({...p,type:'orderPart'},{difficulty:'standard'});
    valid(p.unit===q.spec.unit&&p.depth===q.spec.depth,'The pending order price or component size is invalid.');
  }
}
function checkHive(h,sites,plots){
  obj(h);integer(h.id,1);text(h.name,50);text(h.dead);
  valid(sites.has(h.site),'Hive has no site.');integer(h.plot,0,SITES[h.site].cap-1);
  const pos=h.site+'-'+h.plot;valid(!plots.has(pos),'Two hives occupy the same stand.');plots.add(pos);
  choice(h.width,[8,10]);choice(h.stand,STANDS);choice(h.queen,['absent','laying','raising','virgin']);choice(h.vent,['quilt','upper','standard']);
  if(h.downhill!==undefined)choice(h.downhill,[-1,1]);
  if(h.pitch!==undefined)scalar(h.pitch,-6,6);
  if(h.puddle!==undefined)scalar(h.puddle,0,5);
  if(h.visitor!==undefined)flags(h,['visitor']);
  if(h.feeder!==null)choice(h.feeder,FEEDERS);
  for(const [key,n] of [['adult',5],['eggs',21],['drones',24]]){
    list(h[key],n);valid(h[key].length===n,'Cohort size mismatch.');for(const x of h[key])integer(x,0,1000000);
  }
  for(const k of ['males','harvested','weeds','wear','mites','stress','honey','nectar','feed','tilt','pollen','ants','damp','snow','rob','beetles','moth','viral','pending','lost','born','breakDays','hold','starved','queenAge','inspections','fecundity','temperament','fouling','spill','spiderBees','spiderFlies','cells','broodLost','exported','received','ripened','consumed'])scalar(h[k],k==='pending'?-36500:0,1e12);
  for(const k of ['spider','insulated','reduced','barrier','leak','quarantine'])valid(typeof h[k]==='boolean');
  integer(h.crop,0,h.honey);list(h.notes,60);for(const r of h.notes){text(r.text);integer(r.day)}
  list(h.prey,50);for(const row of h.prey){list(row,2);integer(row[0]);choice(row[1],['bee','fly'])}
  enums(h.parts,PARTS);
  for(const k of ['board','body','frames','cover'])valid(Object.hasOwn(h.parts,k),'Missing structural hive part.');
  for(const [k,p] of Object.entries(h.parts)){valid(p.width===h.width&&validDepth(k,p.depth),'Incompatible hive parts.');scalar(p.condition,0,100);integer(p.age);partFields(p,k)}
  for(const k of ['queenDue','trip','installed','lastCold','visit','lastSwarm','routeDay'])integer(h[k],-36524);
  for(const k of ['males','honey','feed','nectar','lost','born','consumed','ripened','repeats','cells','spiderBees','spiderFlies'])integer(h[k]);
  flags(h,['wintered']);
  if(h.lastMethod)choice(h.lastMethod,TREATMENTS);
  if(h.drain){
    valid(h.width===10&&h.parts.super?.depth==='medium','Collection module needs a compatible honey super.');
    const d=h.drain;flags(d,['residue']);
    for(const k of ['wear','acceptance','grain'])integer(d[k],0,100);
    integer(d.runs);integer(d.spilled);
  }
  if(h.superCells){
    list(h.superCells,21);valid(h.parts.super&&h.superCells.length===21,'Brood without a compatible super.');
    h.superCells.forEach((v,i)=>integer(v,0,h.eggs[i]));
  }
  if(h.line){
    choice(h.line.key,QUEENS);integer(h.line.age);scalar(h.line.expression,0,1);scalar(h.line.target,.3,2);
  }
  if(h.review){valid(h.quarantine);integer(h.review.id,1);integer(h.review.due)}
  if(h.course){choice(h.course.key,TREATMENTS);integer(h.course.days,1,30)}
  const checkVisit=r=>{
    obj(r);integer(r.day);text(r.text);
    for(const k of ['adult','food','brood'])integer(r[k],0,1e6);
    if(r.handling){
      const v=r.handling;obj(v);integer(v.minutes,2,80);integer(v.frames,0,20);integer(v.smoke,0,3);
      integer(v.smokeAge,0,v.minutes);integer(v.losses);flags(v,['rough','stung']);
    }
    if(r.faces){
      list(r.faces,20);
      for(const face of r.faces){text(face,4);valid(/^(?:[1-9]|10)-[01]$/.test(face)&&+face.split('-')[0]<=h.width,'Invalid frame number.')}
    }
    if(r.layers){list(r.layers,3);for(const l of r.layers)choice(l,['body','expansion','super'])}
    if(r.sketch){
      if(r.sketch.layer)choice(r.sketch.layer,['body','expansion','super']);
      obj(r.sketch);text(r.sketch.pixels,240);
      valid(r.faces?.includes(r.sketch.face)&&/^[0-5]{240}$/.test(r.sketch.pixels),'Invalid comb snapshot.');
    }
  };
  if(h.reading)checkVisit(h.reading);
  if(h.history!==undefined){list(h.history,12);for(const r of h.history)checkVisit(r)}
  if(h.sample){integer(h.sample.day);integer(h.sample.count,0,300)}
  if(h.monitor){
    flags(h.monitor,['broken']);integer(h.monitor.battery,0,100);obj(h.monitor.readout);
    const r=h.monitor.readout;
    for(const k of ['day','low','high','mass','approx','temp','humidity','delta'])integer(r[k],-1e6,1e6);
    if(r.traffic!==undefined)integer(r.traffic,0,100);
    if(h.monitor.preJump!==undefined)flags(h.monitor,['preJump']);
    if(h.monitor.series!==undefined){
      const rows=h.monitor.series;
      list(rows,31);let prior=-1;
      for(const row of rows){
        list(row,8);valid(row.length===8,'Invalid monitor reading.');
        const [d,n,lo,hi,mass,traffic,temp,rh]=row;
        integer(d,prior+1,36524);valid(d>=r.day-30,'Reading outside the trend window.');
        integer(n,0,1e6);integer(lo,0,n);integer(hi,n,1e6);integer(mass,0,1e6);
        integer(traffic,0,100);integer(temp,-100,220);integer(rh,0,100);prior=d;
      }
      if(rows.length)valid(['day','approx','low','high','mass','traffic','temp','humidity'].every((key,i)=>r[key]===rows.at(-1)[i]),'Latest reading does not match the history.');
    }
  }
}
export function validate(g,slot){
  inspectTree(g);shape(g,fresh({},0));
  valid(g.version===VERSION,'Version mismatch.');
  if(slot!==undefined){choice(slot,SLOTS);valid((slot==='developer')===g.lab,'Campaign and Developer Options files stay in separate slots.')}
  valid(g.lab||(!g.infinite&&g.weather==='natural'&&g.dryUntil===-1&&!g.ledger.some(l=>l.type==='developer')),'Developer changes cannot enter a campaign.');
  if(g.founded!==undefined)integer(g.founded,g.lab?-36524:0,g.lab?g.day:Math.min(365,g.day));
  integer(g.day,0,36524);integer(g.seed,1,2147483646);integer(g.clock,0,Number.MAX_SAFE_INTEGER);integer(g.cash);integer(g.serial,1);
  text(g.name,32);text(g.registered,32);text(g.search,32);choice(g.difficulty,PROFILES);choice(g.mode,['season','calendar']);choice(g.weather,WEATHER);
  choice(g.ink,colors);choice(g.art,styles);choice(g.settings.quality,['auto','low','high','flat']);
  const checkStamp=o=>{if(o.motif!==undefined||o.art==='Custom')valid(validStamp(o.motif),'Invalid custom stamp.')};
  checkStamp(g);
  if(g.inkPrints!==undefined||g.sheetStock!==undefined||g.gear.inkjet){integer(g.inkPrints,0,200);integer(g.sheetStock)}
  if(g.settings.speed!==undefined)choice(g.settings.speed,['slow','regular','fast']);
  for(const k of ['sound','ambient','motion','mentor'])valid(typeof g.settings[k]==='boolean','Invalid preference.');
  enums(g.gear,GEAR);for(const n of Object.values(g.gear))integer(n,0,10000);
  enums(g.milestones,EVENTS);enums(g.custom,['rest','grace','risk']);
  if(g.custom.risk!==undefined){scalar(g.custom.risk,.5,1.6);integer(g.custom.grace,2,9);valid(typeof g.custom.rest==='boolean')}
  if(g.returnNote){
    const r=g.returnNote;
    integer(r.day);integer(r.from,0,r.day);integer(r.ref,0,g.serial);
    text(r.summary);text(r.suggestion);list(r.news,4);
    for(const item of r.news)text(item);
  }
  for(const size of sizes)integer(g.price[size],100,7500);
  enums(g.routes,SITES);for(const d of Object.values(g.routes))integer(d);
  for(const d of Object.values(g.milestones))integer(d);
  integer(g.skill,0,30);integer(g.hours,0,10);integer(g.confidence,0,100);integer(g.reputation,0,100);integer(g.quality,0,100);
  if(g.lastExtraction){
    const r=g.lastExtraction;
    integer(r.transaction,1,g.serial);integer(r.day);integer(r.hive,1,g.serial);choice(r.method,methods);integer(r.taken,16,methods[r.method].max*16);
    integer(r.net,1,r.taken);integer(r.spill,0,r.taken);integer(r.work,1,5);integer(r.fee);integer(r.wax);
    const charge=g.ledger.find(p=>p.id===r.transaction),m=methods[r.method];
    if(charge)valid(charge.type==='expense'&&charge.cents===-r.fee&&charge.day===r.day,'Invalid extraction charge.');
    valid(r.work===m.work&&r.fee===m.fee+m.rate*r.taken/16&&(r.method==='drain'||!r.spill),'Invalid extraction totals.');
    valid(r.taken%16===0&&r.net+r.spill===r.taken&&r.spill<=g.discarded&&r.taken<=g.harvested,'Inconsistent harvest receipt.');
  }
  if(g.receipt){
    const r=g.receipt;
    choice(r.size,sizes);integer(r.day);integer(r.price,100,7500);integer(r.stock,1);integer(r.sales,0,r.stock);
    integer(r.fee);integer(r.cost);integer(r.margin,-1e13);
    valid(r.margin===r.sales*r.price-r.cost-r.fee,'Market receipt does not reconcile.');
  }
  const ids=new Set(),sites=new Set(),plots=new Set();
  function unique(x){integer(x.id,1,g.serial);valid(!ids.has(x.id),'Duplicate record ID.');ids.add(x.id)}
  if(g.side){unique(g.side);integer(g.side.due,-36524)}
  list(g.sites,4);
  for(const l of g.sites){choice(l.key,SITES);valid(!sites.has(l.key));sites.add(l.key);enums(l.improved,IMPROVEMENTS);for(const d of Object.values(l.improved))integer(d);scalar(l.nuisance,0,100);integer(l.arrears);integer(l.value)}
  valid(sites.has('yard')&&sites.has(g.location));for(const k of g.researched)choice(k,SITES);
  list(g.hives,1324);for(const h of g.hives){unique(h);checkHive(h,sites,plots);if(h.review)unique(h.review)}
  valid(!g.selected||g.hives.some(h=>h.id===g.selected&&h.site===g.location),'Missing selected hive.');
  if(g.swarmWatch!==undefined)flags(g,['swarmWatch']);
  if(g.departed!==undefined)integer(g.departed);
  if(g.outsideDeparted!==undefined)integer(g.outsideDeparted,0,g.departed??0);
  if(g.visitorYear!==undefined)integer(g.visitorYear,2027,2128);
  for(const s of g.swarms){
    if(s.visitor!==undefined){flags(s,['visitor']);valid(s.visitor&&s.id===s.origin&&s.site==='yard','Invalid visiting cluster.')}
    unique(s);list(s.adult,5);valid(s.adult.length===5);for(const n of s.adult)integer(n);integer(s.honey);integer(s.until,-36524);choice(s.site,SITES);integer(s.origin,1,g.serial);integer(s.queenAge);integer(s.day);scalar(s.mites);scalar(s.temperament);scalar(s.fecundity);flags(s,['reachable','attempted'])}
  let running=g.broughtForward,sales=0,expenses=0;
  if(g.ledgerCarry){
    integer(g.ledgerCarry.sales);integer(g.ledgerCarry.expenses);
    sales=g.ledgerCarry.sales;expenses=g.ledgerCarry.expenses;
  }
  valid(g.ledger.length>0&&g.ledger.length<=850,'Empty or oversized ledger.');
  for(let i=g.ledger.length-1;i>=0;i--){
    const row=g.ledger[i];unique(row);integer(row.cents,-1e13);integer(row.balance);integer(row.day);text(row.text);
    choice(row.type,['capital','asset','expense','sales','loan','developer']);running+=row.cents;
    if(row.type==='sales'){integer(row.cents);sales+=row.cents}
    if(row.type==='expense'){valid(row.cents<=0);expenses-=row.cents}
    valid(running===row.balance,'Transaction totals do not reconcile.');
  }
  if(g.ledgerCarry||g.ledger.at(-1)?.type==='capital'){
    valid(g.income===sales&&g.expenses===expenses,'Operating totals do not reconcile.');
  }else valid(g.ledger.length===850&&g.income>=sales&&g.expenses>=expenses,'Missing ledger history.');
  valid(running===g.cash,'Cash does not reconcile with the ledger.');
  for(const k of ['hours','fuel','confidence','stings','harvested','bulk','soldOz','discarded','wax','bulkCost','marketSales','income','expenses','roll','prints'])integer(g[k]);
  for(const p of [...g.packs,...g.batches]){
    checkStamp(p);if(p.basis!==undefined)integer(p.basis);
    unique(p);integer(p.qty,1,1e6);choice(p.size,sizes);integer(p.unit);text(p.name,32);choice(p.art,styles);choice(p.ink,colors);choice(p.kind,labelCost);
  }
  valid(g.harvested===g.bulk+jarOz(g)+g.soldOz+g.discarded,'Honey inventory does not reconcile.');
  for(const p of g.batches){integer(p.day);integer(p.quality,0,100)}
  for(const p of g.spares){choice(p.key,PARTS);valid(validDepth(p.key,p.depth));partFields(p,p.key);choice(p.vendor,[...Object.keys(VENDORS),'self','used']);integer(p.returnBy,-36524);integer(p.age)}
  for(const o of [...g.orders,...g.spares]){unique(o);choice(o.key,PARTS);choice(o.width,[8,10]);if(o.qty!==undefined){integer(o.qty,1,40);choice(o.vendor,VENDORS);integer(o.due,-36500);partFields(o,o.key,true)}else{scalar(o.condition,0,100);integer(o.paid)}}
  if(g.staff.used!==undefined)integer(g.staff.used,0,2000);
  flags(g.shop,['open']);integer(g.shop.sales);integer(g.shop.last,-1);integer(g.staff.last);
  list(g.shop.stock,70);integer(g.shop.arrears);integer(g.staff.count,0,100);integer(g.staff.arrears);integer(g.staff.level,0,4);choice(g.staff.task,['none','shop','yard']);
  if(g.shop.plans){
    list(g.shop.plans,Object.keys(STOCK).length);
    const products=new Set();
    for(const p of g.shop.plans){
      unique(p);choice(p.key,STOCK);choice(p.vendor,VENDORS);integer(p.qty,1,100);integer(p.low,0,70);
      integer(p.limit,500,20000000);integer(p.reserve,0,100000000);integer(p.last,-1);integer(p.paid);integer(p.orders);
      text(p.wait,40);valid(!products.has(p.key),'Duplicate standing order.');products.add(p.key);
    }
  }
  for(const o of g.shop.stock){unique(o);choice(o.key,STOCK);choice(o.vendor,[...Object.keys(VENDORS),'workshop']);integer(o.qty,1,100);integer(o.cost);integer(o.price);integer(o.due,-36500);scalar(o.grade,0,100)}
  for(const r of g.records){obj(r);integer(r.id,1,g.serial);text(r.title);integer(r.day);integer(r.serial)}
  for(const a of g.annual){integer(a.year,2027,2128);integer(a.operating,-1e13);integer(a.cash)}
  if(g.autoMarket){choice(g.autoMarket.size,sizes);integer(g.autoMarket.price,100,7500)}
  if(g.loan){unique(g.loan);flags(g.loan,['reworked']);integer(g.loan.balance,1);integer(g.loan.payment,1);integer(g.loan.next,-36500);integer(g.loan.months,1,36);integer(g.loan.missed);scalar(g.loan.rate,0,1)}
  for(const m of g.mail){unique(m);integer(m.day);flags(m,['verified']);text(m.from);valid(/^[a-z0-9-]+@[a-z0-9-]+\.example$/i.test(m.from),'Only fictional mailboxes are supported.');text(m.body);text(m.subject);integer(m.fee);text(m.result);choice(m.tag,['notice','unverified','record'])}
  for(const m of g.log){unique(m);integer(m.day);text(m.text);text(m.kind,36)}
  if(g.mark){unique(g.mark);choice(g.mark.basis,['use','intent']);choice(g.mark.goods,['honey','equipment']);flags(g.mark,['answered','conflict']);integer(g.mark.filed);choice(g.mark.stage,['review','action','publication','opposed','cleared','registered','maintenance','refused','abandoned','allowance']);integer(g.mark.due,-36500);text(g.mark.name,32)}
  if(g.web){flags(g.web,['shop','photo','page']);valid(/^[a-z0-9-]+\.example$/.test(g.web.domain));choice(g.web.host,['basic','plus']);integer(g.web.until,-36500)}
  for(const o of g.webOrders){unique(o);integer(o.qty,1,10);integer(o.price);integer(o.shipping);integer(o.until,-36500)}
  for(const r of g.archive){text(r.name);text(r.reason);integer(r.day);list(r.notes,8);if(r.kind!==undefined){choice(r.kind,['joined']);integer(r.recipient,1,g.serial)}}
  return g;
}
export function decode(raw,slot){
  valid(typeof raw==='string'&&raw.length<=MAX_FILE,'Save file too large.');
  let candidate;try{candidate=JSON.parse(raw)}catch{throw new Error('Unreadable JSON. Your existing save is untouched.')}
  return validate(migrate(candidate),slot);
}
export function encode(g){validate(g);return JSON.stringify(g)}
export class Conflict extends Error{
  constructor(){super('Another tab saved first. Reload the latest copy before playing. Your change was not applied.')}
}
export class Vault{
  constructor(db){this.db=db}
  static open(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(DB,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('slots');
      request.onblocked=()=>reject(new Error('Close the older simulator tab to enable saves.'));
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(new Vault(request.result))};
    });
  }
  get(slot){
    return new Promise((resolve,reject)=>{
      const req=this.db.transaction('slots').objectStore('slots').get(slot);
      req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error);
    });
  }
  async read(slot){
    const row=await this.get(slot);
    return row?{...row,game:decode(row.raw,slot.split(':')[0])}:null;
  }
  async commit(slot,game,expected,backup=false){
    const raw=JSON.stringify(validate(game,slot));
    valid(raw.length<=MAX_FILE,'Save exceeded the size limit. Export before continuing.');
    const row={rev:expected+1,raw,schema:VERSION,updated:Date.now(),name:game.name,day:game.day,lab:game.lab};
    // Every change is a compare-and-swap in one cross-tab IndexedDB transaction.
    return new Promise((resolve,reject)=>{
      const tx=this.db.transaction('slots','readwrite'),store=tx.objectStore('slots'),read=store.get(slot);
      let problem;
      read.onsuccess=()=>{
        const previous=read.result;
        if((previous?.rev??0)!==expected){problem=new Conflict();tx.abort();return}
        if(previous){
          // The very first write on a prior public slot keeps the original
          // bytes separately. Loading a file alone never initiates a rewrite.
          if(backup!=='recovery'&&!previous.schema){
            try{
              const schema=JSON.parse(previous.raw).version;
              if(schema===1||schema===2)store.put(previous,slot+':legacy');
            }catch{/* A damaged primary has its own route below. */}
          }
          if(backup==='recovery')store.put(previous,slot+':damaged');
          else {store.put(previous,slot+':previous');if(backup)store.put(previous,slot+':safety')}
        }
        store.put(row,slot);
      };
      tx.oncomplete=()=>resolve(row.rev);
      tx.onabort=()=>reject(problem||tx.error||new Error('Save cancelled. Export the current game.'));
      tx.onerror=()=>{};
    });
  }
  async backup(slot,rev){
    choice(slot,SLOTS);
    return new Promise((resolve,reject)=>{
      const tx=this.db.transaction('slots','readwrite'),store=tx.objectStore('slots'),read=store.get(slot);
      read.onsuccess=()=>{if(read.result?.rev!==rev)tx.abort();else store.put(read.result,slot+':backup')};
      tx.onabort=()=>reject(new Conflict());tx.oncomplete=()=>resolve(true);
    });
  }
}

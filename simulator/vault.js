import {verifyFrameStock,verifyStandFrames,verifyRack} from './frame-rack.js?v=1-24-0';
import {verifySummer,verifyStation,verifySun} from './summer.js?v=1-24-0';
import {newBook,verifyBills} from './supplier-bills.js?v=1-24-0';
import {checkRecords} from './loss-record.js?v=1-24-0';
import {checkDiet} from './nutrition.js?v=1-24-0';
import {sampleOK} from './pollen-watch.js?v=1-24-0';
import {checkKeeper} from './keeper.js?v=1-24-0';
import {checkSurveys} from './worker-survey.js?v=1-24-0';
import {span} from './instruments.js?v=1-24-0';
import {members,historyLimit,gustWatch} from './outlook.js?v=1-24-0';
import {decisions,encounters} from './lid.js?v=1-24-0';
import {samples} from './mites.js?v=1-24-0';
import {guardable,accounting} from './robbery.js?v=1-24-0';
import {verifyPins} from './study-notes.js?v=1-24-0';
import {outcomes} from './scouts.js?v=1-24-0';
import {districts,plotType,plots as habitatTypes} from './flora.js?v=1-24-0';
import {outsideModes,visitorNames} from './gate-ecology.js?v=1-24-0';
import {faultDay,coverageDraw} from './counter-service.js?v=1-24-0';
import {checkWork} from './visit-work.js?v=1-24-0';
import {validateReport} from './face-log.js?v=1-24-0';
import {buyers,freight} from './buyers.js?v=1-24-0';
import {storedOz,rackTypes,sortOptions,passingScore} from './lots.js?v=1-24-0';
import {methods} from './extraction.js?v=1-24-0';
import {exterior,framed,validDepth,woods,starters,partPlan} from './woodware.js?v=1-24-0';
import {VERSION,PROFILES,SITES,STANDS,GEAR,STOCK,PARTS,FEEDERS,WEATHER,CLIMATES,TREATMENTS,EVENTS,VENDORS,QUEENS,IMPROVEMENTS} from './data.js?v=1-24-0';
import {check,amount,choice,label,sum} from './core.js?v=1-24-0';
import {fresh} from './engine.js?v=1-24-0';
import {validStamp,sizes,styles,colors,jarOz,labelCost} from './honey.js?v=1-24-0';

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
  obj(raw);valid([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,VERSION].includes(raw.version),'Unsupported save version. Original left untouched.');
  const g=structuredClone(raw);
  if(g.version===1){
    // Pre-release v1 already used cents and ounces. It lacked preferences,
    // the compacted ledger carry and the archive of vacated stands.
    g.settings={...fresh({},0).settings,...g.settings};
    g.archive??=[];g.broughtForward??=0;g.lab??=false;g.infinite??=false;
    for(const h of g.hives??[])h.crop??=0;
  }
  // An older save cannot date an unmarked sample relative to an active
  // course. Ask for a fresh check once work ends.
  if(g.version<4&&Array.isArray(g.hives)){
    for(const h of g.hives)if(h?.course&&h.sample&&!h.sample.used)h.sample.inProgress=true;
  }
  // Version 2 boxes retain their original fit and drawn comb.
  // Only an explicit build, order or installation adds the new fields.
  if(g.version<16){g.climate='prairie';g.outlooks=[];delete g.weatherStop}
  if(g.version<23)g.vendorBook??=newBook();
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
function checkSample(s,until){
  enums(s,['id','day','count','used','crew','inProgress','delegated','method','managed']);
  integer(s.day,0,until);integer(s.count,0,300);
  for(const key of ['used','crew','inProgress','delegated'])if(s[key]!==undefined)flags(s,[key]);
  if(s.method!==undefined){
    choice(s.method,TREATMENTS);integer(s.managed,s.day,Math.min(s.day+16,until));
    valid(s.used&&s.count&&!s.inProgress,'Invalid management record.');flags(s,['delegated']);
  }else valid(s.managed===undefined&&s.delegated===undefined,'Incomplete management record.');
}
function checkSales(g,unique){
  if(g.nextBuyer){
    enums(g.nextBuyer,['corner','pool']);
    for(const [key,d] of Object.entries(g.nextBuyer))integer(d,0,g.day+buyers[key].wait);
  }
  const held=new Set(),records=new Set(),charges=new Set();
  if(g.agreements!==undefined){
    list(g.agreements,2);
    for(const d of g.agreements){
      obj(d);unique(d);choice(d.key,['bakery','pantry']);
      valid(!held.has(d.key),'Duplicate buyer.');held.add(d.key);
      const cfg=buyers[d.key];
      flags(d,['auto','extended']);integer(d.qty,cfg.min,cfg.max);integer(d.rate,cfg.price,cfg.price);
      integer(d.round,0,cfg.drops-1);integer(d.missed,0,Math.min(d.round,1));
      integer(d.opens,-14,g.day+cfg.interval+7);integer(d.until,g.day,g.day+cfg.interval+14);
      if(d.extended)integer(d.delayRound,0,d.round);
      valid(d.until-d.opens===(d.extended&&d.delayRound===d.round?14:7),'Invalid delivery window.');
      if(d.warning!==undefined)text(d.warning);
    }
  }
  if(g.wholesaleLog!==undefined){
    list(g.wholesaleLog,56);
    let sold=0,open=0,upper=g.serial+1;
    for(const r of g.wholesaleLog){
      obj(r);unique(r);valid(r.id<upper);upper=r.id;
      choice(r.key,buyers);const cfg=buyers[r.key];
      flags(r,['truck','crew']);integer(r.day,0,g.lab?36524:g.day);integer(r.lot,1,r.id-1);
      integer(r.qty,cfg.min,r.key==='pool'&&!r.truck?240:cfg.max);integer(r.score,cfg.floor,100);
      integer(r.rate,cfg.price||212,cfg.price||264);integer(r.cost);integer(r.gross);integer(r.freight);
      integer(r.margin,-1e13);integer(r.charge,r.id+1,g.serial);integer(r.payment,0,g.serial);
      if(cfg.drops){
        integer(r.deal,1,r.id-1);integer(r.round,1,cfg.drops);
        const event=r.deal+'-'+r.round;valid(!records.has(event),'Duplicate shipment.');records.add(event);
      }else valid(!r.deal&&!r.round&&!r.crew&&r.payment,'Invalid spot receipt.');
      valid(r.gross===r.rate*r.qty&&r.freight===freight(r.key,r.qty,r.truck)&&r.margin===r.gross-r.freight-r.cost,'Wholesale totals do not reconcile.');
      if(r.testLate!==undefined)valid(g.lab&&r.testLate===true&&cfg.delay>0,'Invalid test payment delay.');
      integer(r.due,0,36538+(r.testLate?14:0));
      if(!g.lab)valid(r.due===r.day+cfg.delay,'Invoice due date changed.');
      const checkLedger=(id,cents,day,type)=>{
        valid(!charges.has(id),'Duplicate invoice payment.');charges.add(id);
        const row=g.ledger.find(entry=>entry.id===id);
        if(row)valid(row.cents===cents&&row.day===day&&row.type===type,'Invalid shipment transaction.');
        else valid(g.ledger.length===850&&id<g.ledger.at(-1).id,'Missing shipment transaction.');
      };
      checkLedger(r.charge,-r.freight,r.day,'expense');
      if(r.payment){
        integer(r.paid,0,g.lab?36524:g.day);valid(r.payment>r.charge&&r.paid===r.due,'Invalid invoice payment.');
        checkLedger(r.payment,r.gross,r.paid,'sales');
      }else{
        valid(!r.paid&&r.due>g.day&&r.due<=g.day+cfg.delay+(r.testLate?14:0),'Invalid unpaid invoice.');
        open++;
      }
      sold+=r.qty*16;
    }
    valid(open<=32&&g.wholesaleLog.length-open<=24&&sold<=g.soldOz,'Invalid wholesale inventory.');
  }
}
function checkLots(g,unique){
  function trace(t){
    obj(t);unique(t);integer(t.first,0,36524);integer(t.last,t.first,36524);
    integer(t.loads);flags(t,['legacy']);list(t.sites,4);
    for(const k of t.sites)choice(k,SITES);
    valid(t.sites.length===new Set(t.sites).size&&t.loads>=t.sites.length);
    valid(t.legacy||t.sites.length>0,'Missing harvest origin.');
  }
  if(g.tank){valid(g.bulk>0);trace(g.tank)}
  if(!g.bulk)valid(!g.bulkCost,'Empty tank with extraction cost.');
  if(g.sortFloor!==undefined){
    integer(g.sortFloor);choice(String(g.sortFloor),sortOptions);valid(!g.sortFloor||!!g.gear.warehouse);
  }
  if(g.vats!==undefined){
    list(g.vats,14);const seen=new Set();
    for(const v of g.vats){
      trace(v);choice(v.kind,rackTypes);integer(v.cost);integer(v.oz,1);integer(v.score,0,100);
      if(v.kind!=='sealed'){
        valid(!seen.has(v.kind),'Duplicate sorting tank.');seen.add(v.kind);
        if(v.kind==='review')valid(v.score<passingScore,'Invalid withheld lot.');
      }
    }
    valid(g.vats.length-seen.size<=12,'Too many sealed lots.');
  }
}
function checkRoutes(rows,g,unique){
  list(rows,12);
  let upper=g.serial+1;
  for(const r of rows){
    obj(r);unique(r);integer(r.day,0,g.day);choice(r.site,SITES);
    valid(r.id<upper,'Crew records are out of order.');upper=r.id;
    choice(r.task,['survey','sample','winter','level','harvest','review']);list(r.stops,500);
    const n=r.stops.length;
    valid(n>0&&new Set(r.stops).size===n,'Duplicate or empty route.');
    for(const h of r.stops)integer(h,1,r.id-1);
    const away=SITES[r.site].miles;
    integer(r.hours,1,1000);integer(r.travel,0,2);integer(r.trip);integer(r.total,r.trip);
    valid(r.hours===n*(['winter','level'].includes(r.task)?2:1),'Crew hours do not reconcile.');
    valid(!r.travel?!r.trip:away&&r.travel===(away>20?2:1)&&[39,85].includes(r.trip/away),'Invalid trip receipt.');
    let supplies=0;
    if(r.task==='review'){
      choice(r.method,TREATMENTS);integer(r.minimum,1,300);supplies=TREATMENTS[r.method][1]*n;
    }else if(r.task==='harvest'){
      integer(r.crop,n,n*methods.powered.max);
      supplies=n*methods.powered.fee+r.crop*methods.powered.rate;
    }else supplies=({survey:0,sample:300,winter:1700,level:300})[r.task]*n;
    valid(r.task==='harvest'||r.crop===0,'Only a harvest route can include a crop.');
    valid(r.total===r.trip+supplies,'Route receipt does not reconcile.');
  }
}
function checkVector(a,cap){
  list(a,3);valid(a.length===3);for(const n of a)integer(n,0,cap);
}
function checkSearch(s,q){
  if(!q)return;
  obj(q);integer(q.seed,1,2000000000);integer(q.perch,0,3);
  valid((q.perch<2)===s.reachable,'Inconsistent cluster location.');
  integer(q.round,0,33);valid(q.round%3===0);integer(q.weatherDelay,0,2);
  integer(q.count,1,200000);valid(q.count===sum(s.adult),'The cluster head count changed.');
  integer(q.initial,0,20000);integer(q.consumed,0,q.initial);
  valid(s.honey+q.consumed===q.initial,'The cluster food balance changed.');
  integer(q.winner,-1,2);checkVector(q.quality,94);checkVector(q.distance,19);
  checkVector(q.interest,100);checkVector(q.visits,2500);flags(q,['help']);
  valid(q.quality.every(n=>n>=30)&&q.distance.every(n=>n>=2));
  valid(!q.help||s.attempted,'The helper has no recorded attempt.');
  valid(q.winner<0||q.visits[q.winner]>=64,'Scouts have not reached that opening.');
  list(q.trail,6);valid(q.trail.length===Math.min(6,q.round/3));
  for(const [i,r] of q.trail.entries()){
    obj(r);integer(r.age,1,q.round/3);valid(r.age===q.round/3-i);
    flags(r,['fly']);checkVector(r.interest,100);
    if(!i)valid(q.interest.every((n,j)=>r.interest[j]===n));
  }
}
function checkMoves(g,unique){
  if(g.swarmBook!==undefined)list(g.swarmBook,32);
  const byId=new Map(),newHives=new Set(),origins=new Set();
  let departed=0,visitors=0;
  for(const e of g.swarmBook||[]){
    obj(e);unique(e);byId.set(e.id,e);choice(e.site,SITES);choice(e.result,outcomes);
    integer(e.day,0,36524);flags(e,['visitor','help']);integer(e.origin,1,g.serial);
    valid(e.visitor?e.origin===e.id&&e.site==='yard':e.origin<e.id);
    integer(e.colony,0,g.serial);integer(e.count,1,200000);integer(e.perch,0,3);
    integer(e.age,0,11);integer(e.winner,-1,2);checkVector(e.interest,100);
    for(const k of ['carried','consumed','remaining'])integer(e[k],0,20000);
    valid(e.carried===e.remaining+e.consumed,'The archived swarm food balance changed.');
    const housed=['housed','stayed','left','lost'].includes(e.result);
    valid(housed===!!e.colony&&(!housed||e.perch<2));
    valid(housed?[8,10].includes(e.width):e.width===0);
    valid(e.result!=='gone'||e.winner>=0);
    if(e.colony){
      valid(e.colony>e.id&&!newHives.has(e.colony));newHives.add(e.colony);
      if(e.result!=='housed')integer(e.resolved,0,36524);
      else valid(e.resolved===undefined);
    }else{
      departed+=e.count;if(e.visitor)visitors+=e.count;
      valid(e.resolved===undefined&&(!e.help||e.result==='missed'));
    }
  }
  valid(departed<=(g.departed||0)&&visitors<=(g.outsideDeparted||0),'The departure record is incomplete.');
  for(const s of g.swarms){
    valid(!origins.has(s.origin),'Duplicate live swarm.');origins.add(s.origin);
    valid(sum(s.adult)>0&&sum(s.adult)<=200000);
    if(s.search!==undefined){
      valid(!!s.search&&s.day<=g.day&&s.until>=g.day&&s.until-g.day<=9);checkSearch(s,s.search);
    }
    validateFamily(s);
    if(s.line){
      choice(s.line.key,QUEENS);integer(s.line.age);scalar(s.line.expression,0,1);scalar(s.line.target,.3,2);
    }
  }
  const refs=new Set();
  for(const h of g.hives){
    if(h.arrival===undefined)continue;
    const a=h.arrival;obj(a);integer(a.from,1,h.id-1);flags(a,['help','checked']);
    valid(!refs.has(a.from)&&!origins.has(a.from)&&!h.dead&&h.pending>g.day&&h.pending<=g.day+4);
    refs.add(a.from);const e=byId.get(a.from);
    // Earlier entries can roll off the journal on commercial swarm days.
    valid(e?e.colony===h.id&&e.result==='housed'&&e.help===a.help&&e.count===h.received&&e.width===h.width:g.swarmBook?.length===32);
  }
  for(const e of byId.values())if(e.result==='housed')valid(refs.has(e.id),'A new arrival is missing.');
}
function checkField(l,unique,day){
  const f=l.field;
  if(f===undefined)return;
  obj(f);integer(f.moisture,0,100);integer(f.dry,0,42);integer(f.water,0,10);
  integer(f.lastWater,-1,day);integer(f.loss);integer(f.closed,0,13);integer(f.drift,0,3);
  flags(f,['coordination']);
  const max=districts[l.key].beds;
  list(f.beds,max+1);
  const ids=new Set();
  for(const bed of f.beds){
    obj(bed);choice(bed.key,['border',...Object.keys(habitatTypes)]);
    valid(!ids.has(bed.key),'Duplicate planted strip.');ids.add(bed.key);
    integer(bed.growth,0,plotType(bed.key).peak);integer(bed.condition,10,100);flags(bed,['spent']);
    valid(!bed.spent||plotType(bed.key).life==='annual','Invalid planting life cycle.');
  }
  valid(ids.has('border')===!!l.improved.blooms,'Border and purchase history differ.');
  valid(f.beds.length-Number(ids.has('border'))<=max,'Over capacity for this site.');
  if(f.next!==null){
    obj(f.next);unique(f.next);choice(f.next.type,['cut','drift']);
    integer(f.next.day,day+1,day+7);
  }
  list(f.events,12);let prev=day,affected=0;
  for(const e of f.events){
    obj(e);unique(e);integer(e.day,0,prev);prev=e.day;
    choice(e.k,['cut','risk','shelter','loss']);
    integer(e.affected,0,140000000);valid((e.k==='loss')===(e.affected>0));affected+=e.affected;
  }
  valid(affected<=f.loss,'More losses than the site has recorded.');
  list(f.history,56);prev=day;affected=0;
  for(const h of f.history){
    obj(h);integer(h.day,0,prev);prev=h.day-1;
    integer(h.flow,0,400);integer(h.pollen,0,260);integer(h.water,0,100);
    integer(h.flight,0,100);flags(h,['risk','dry','rain']);
    integer(h.lost,0,140000000);valid(!h.lost||h.risk);
    affected+=h.lost;
  }
  valid(affected<=f.loss,'Field journal exceeds recorded losses.');
}
function checkWild(h,unique,day){
  if(h.fieldLoss!==undefined)integer(h.fieldLoss,0,h.lost);
  if(h.wild===undefined)return;
  const v=h.wild;
  obj(v);integer(v.shield,0,100);integer(v.fence,0,100);scalar(v.wasps,0,8);
  integer(v.mouse,0,27);integer(v.tracks,0,4);integer(v.visits);
  for(const k of ['taken','gnawed','skunkLoss','waspLoss'])integer(v[k]);
  valid(v.skunkLoss+v.waspLoss<=h.lost&&v.gnawed+v.taken<=h.consumed,'Visitor losses must already be charged to this stand.');
  list(v.events,16);list(v.observed,12);
  let wasps=0,skunk=0,taken=0,gnawed=0,upper=day;
  for(const e of v.events){
    unique(e);integer(e.day,0,upper);upper=e.day;choice(e.key,['mouse','wasp','skunk']);integer(e.n,0,45);integer(e.oz,0,12);
    if(e.key==='wasp'){wasps+=e.n;taken+=e.oz}
    if(e.key==='skunk'){skunk+=e.n;valid(!e.oz)}
    if(e.key==='mouse'){gnawed+=e.oz;valid(!e.n)}
  }
  valid(wasps<=v.waspLoss&&taken<=v.taken&&skunk<=v.skunkLoss&&gnawed<=v.gnawed,'Invalid wildlife events.');
  upper=day;
  for(const r of v.observed){
    unique(r);integer(r.day,0,upper);upper=r.day;
    valid(r.example===undefined,'A practice view cannot be saved as an observation.');
    flags(r,['reduced','guard','screen','shade','water']);
    verifySun(r);
    list(r.signs,9);choice(r.mode,outsideModes);
    valid(r.mode===r.signs[0]&&new Set(r.signs).size===r.signs.length);
    for(const key of r.signs.slice(1)){choice(key,visitorNames);valid(!outsideModes.includes(key))}
    choice(r.traffic,['Still','Light','Steady','Busy']);valid(sampleOK(r),'Invalid entrance sample.');integer(r.temp,-40,140);integer(r.wind,0,90);
    choice(r.weather,['Snow','Rain','Gusts','Freeze','Heat','Drought','Dearth','Sunny','Fair']);
  }
}
function validateFamily(h){
  if(h.decline!==undefined)scalar(h.decline,0,.8);
  if(h.family===undefined)return;
  const f=h.family;obj(f);
  valid(!h.line);choice(f.family,['open',...Object.keys(QUEENS)]);
  integer(f.depth,1,999);scalar(f.target,.53,1.52);scalar(f.selection,0,1);
  integer(f.age,0,99999);flags(f,['first']);valid(f.first||!f.age);
}
function checkSuccession(g,h,refs){
  function remember(x,kind){
    valid(!refs.has(x.id)&&x.id>h.id,'Reused queen event.');
    refs.set(x.id,{hive:h.id,kind});
  }
  validateFamily(h);
  for(const k of ['candidates','successors','candidatesLost','broodIn','broodOut'])if(h[k]!==undefined)integer(h[k]);
  valid((h.candidates||0)===(h.successors||0)+(h.candidatesLost||0)+(h.royal?1:0),'Queen history does not reconcile.');
  if(h.eggCheck!==undefined){
    const r=h.eggCheck;obj(r);integer(r.id,1,g.serial);integer(r.due,0,g.day+28);remember(r,'care');
    valid(!h.dead);
  }
  if(h.exchange!==undefined){
    const r=h.exchange;obj(r);integer(r.id,1,g.serial);integer(r.other,1,g.serial);integer(r.day,0,36524);
    integer(r.elapsed,0,7);if(r.warped!==undefined)valid(g.lab&&r.warped===true);
    if(!r.warped)valid(r.day<=g.day&&(h.dead||r.elapsed===Math.min(7,g.day-r.day)));
    flags(r,['sent']);integer(r.count,650,1850);remember(r,'queen');
    valid(h.id!==r.other&&r.count<=(r.sent?h.broodOut:h.broodIn));
  }
  if(h.royal===undefined)return;
  const q=h.royal;obj(q);
  integer(q.id,1,g.serial);remember(q,'queen');
  choice(q.kind,['change','loss','sale','swarm','division','gift']);choice(q.step,['cell','virgin','flights','mated']);
  flags(q,['mother']);valid(!q.mother||q.kind==='change');
  valid(!h.dead&&h.queen===(q.mother?'laying':q.step==='cell'?'raising':'virgin'));
  valid(q.mother||!h.family&&!h.line);
  integer(q.startAge,0,q.kind==='swarm'?11:4);integer(q.age,q.startAge,33);
  integer(q.waiting,0,9);integer(q.trips,0,q.waiting);integer(q.support,0,100);
  valid(q.trips>0||!q.support);integer(h.queenDue,g.day+1,g.day+16);
  const left=h.queenDue-g.day;
  if(q.step==='cell')valid(q.age<16&&q.age+left===16&&!q.waiting);
  else if(q.step==='virgin')valid(q.age>=16&&q.age+left===22&&!q.waiting);
  else if(q.step==='flights')valid(q.waiting>0&&q.waiting<9&&q.age===21+q.waiting&&left===1&&q.support<74);
  else valid(q.waiting>0&&q.support>=42&&left<=2&&q.age+left===23+q.waiting);
  const src=q.seed;obj(src);choice(src.family,['open',...Object.keys(QUEENS)]);integer(src.depth,1,999);
  scalar(src.behavior,.3,2);scalar(src.selection,0,1);scalar(src.output,.5,1.4);
}
function checkLid(h,unique,today){
  list(h.prey,30);
  let last=-1,bees=0,flies=0;
  for(const row of h.prey){
    list(row,2);integer(row[0],last+1,today);choice(row[1],['bee','fly']);last=row[0];
    if(row[1]==='bee')bees++;else flies++;
  }
  valid((h.lastHunt??null)===(last<0?null:last)&&bees<=h.spiderBees&&flies<=h.spiderFlies,'Inconsistent prey record.');
  if(!h.lid)return;
  const v=h.lid;
  enums(v,['days','molt','cast','visits','day','quiet']);
  flags(v,['molt']);integer(v.days,0,3);integer(v.cast,0,5);
  if(v.day!==undefined||v.quiet!==undefined){integer(v.day,0,today);flags(v,['quiet'])}
  valid((!v.days||h.spider)&&(!v.molt||v.days>0));
  list(v.visits,8);
  let latest=today;
  for(const item of v.visits){
    enums(item,['id','day','kind','decision','bees','flies','recentBees','recentFlies']);unique(item);integer(item.day,0,latest);
    choice(item.kind,encounters);choice(item.decision,['',...decisions]);
    integer(item.bees,0,Math.min(30,h.spiderBees));integer(item.flies,0,Math.min(30-item.bees,h.spiderFlies));
    integer(item.recentBees,0,Math.min(7,item.bees));integer(item.recentFlies,0,Math.min(7-item.recentBees,item.flies));
    valid(item.bees+item.flies-item.recentBees-item.recentFlies<=23);
    valid(item.kind!=='traces'||!item.decision);latest=item.day;
  }
}
function checkDrawer(h,unique,today){
  const v=h.miteTray;if(v===undefined)return;
  enums(v,['notes','live']);list(v.notes,samples.view);
  let latest=today;
  const verify=(r,active)=>{
    enums(r,['id','start','days','count','full','ants','debris','managed',active?'elapsed':'day']);
    unique(r);flags(r,['full','ants','debris','managed']);
    choice(r.days,samples.periods);integer(r.start,0,latest);
    const span=active?r.elapsed:r.days;
    if(active){
      integer(span,0,r.days);
      valid(!h.dead&&span===Math.min(today-r.start,r.days),'Invalid collection window.');
    }else integer(r.day,r.start+r.days,latest);
    integer(r.count,0,samples.limit*span);
    valid(r.full?r.count>=samples.limit:r.count<=(samples.limit-1)*span,'Inconsistent tray count.');
    valid(span||!(r.ants||r.debris||r.managed),'The sheet was empty at installation.');
    latest=r.start;
  };
  if(v.live!==undefined)verify(v.live,true);
  for(const r of v.notes)verify(r,false);
}
function checkConflict(h,unique,day){
  scalar(h.rob,0,5);scalar(h.fouling,0,1);
  const v=h.conflict;
  if(v===undefined)return;
  const counters=['spillOz','honeyOz','feedOz','drowned','defenders','travelers','contacts','opening','charged',
    'moved','drawn','otherFeed','otherHoney','removed','adjustUp','adjustDown','held'];
  enums(v,[...counters,'guards','recruits','pressure','busy','kit','elapsed','notes','alert','lastTaken']);
  for(const k of counters)integer(v[k],0,1e12);
  scalar(v.guards,0,1);scalar(v.recruits,0,3);scalar(v.pressure,0,2);
  integer(v.busy,0,366);integer(v.elapsed,0,3650);integer(v.kit,0,100);
  if(v.alert!==undefined)integer(v.alert,0,day);
  if(v.lastTaken!==undefined){integer(v.lastTaken,0,day);valid(v.feedOz+v.honeyOz>0)}
  valid(!v.kit||guardable(h),'This feeder cannot take that guard.');
  valid(v.drowned+v.defenders+v.travelers<=h.lost,'Entrance losses exceed worker losses.');
  valid(v.drawn+v.otherFeed+v.otherHoney<=h.consumed,'Food use exceeds removals.');
  valid(v.removed<=(h.feedRemoved||0)&&v.charged%16===0,'Invalid supplement record.');
  const {input,output}=accounting(h);
  valid(input===output,'Feeder inventory does not reconcile.');
  list(v.notes,8);let last=day+1;
  for(const m of v.notes){
    enums(m,['id','day','mode','traffic','screen','reduced','feeder','fill','condition','sticky','gap','wasp','crumbs','challenges']);
    unique(m);integer(m.day,0,last-1);last=m.day;integer(m.fill,0,1e12);
    if(m.feeder!==null)choice(m.feeder,FEEDERS);
    choice(m.mode,['quiet','fan','struggle','rush','circuit','worker']);
    choice(m.traffic,['Still','Light','Steady','Busy']);
    choice(m.condition,['None','Heavy residue','Needs attention','Little residue']);
    flags(m,['screen','reduced','sticky','gap','wasp','crumbs','challenges']);
    valid((m.mode==='quiet')===(m.traffic==='Still')&&(m.mode!=='quiet'||!m.challenges&&!m.wasp)&&
      (m.mode==='struggle'||!m.crumbs)&&(m.feeder===null)===(m.condition==='None'),'Inconsistent entrance observation.');
  }
}
function checkWinter(h,unique,day){
  if(h.feedRemoved!==undefined)integer(h.feedRemoved,0,1e12);
  const c=h.cold;
  if(c===undefined)return;
  enums(c,['trend','scar','debt','load','ice','slush','draw','path','shut','stalled','notes','alert','heat']);
  if(c.alert!==undefined)integer(c.alert,0,day);
  if(c.heat!==undefined)integer(c.heat,0,999);
  integer(c.trend,-800,1800);
  for(const k of ['scar','debt'])integer(c[k],0,1000);
  scalar(c.load,0,6);integer(c.load*4,0,24);
  integer(c.ice,0,4);integer(c.slush,0,2);integer(c.draw,0,100000);
  integer(c.path,-210,210);integer(c.shut,0,366);integer(c.stalled,0,366);
  list(c.notes,8);let last=day+1;
  for(const m of c.notes){
    enums(m,['id','day','temp','wind','wet','insulated','vent','door','rim','heft','flight','high']);
    unique(m);integer(m.day,0,last-1);last=m.day;
    integer(m.temp,-80,180);integer(m.wind,0,140);
    if(m.high!==undefined)integer(m.high,m.temp,170);
    flags(m,['wet','insulated']);choice(m.vent,['standard','quilt','upper']);
    choice(m.door,['Snow','Ice','Clear']);choice(m.rim,['Dry','Damp','Wet']);
    choice(m.heft,['Very light','Light','Moderate','Heavy']);
    choice(m.flight,['Possible','Obstructed','Weather limited']);
    const shut=m.door!=='Clear'&&m.vent!=='upper';
    valid(shut===(m.flight==='Obstructed')&&(m.flight!=='Possible'||!m.wet&&m.wind<22&&(m.high??m.temp)>=49),'Contradictory winter observation.');
  }
}
function verifyInstrument(g,h){
  const s=h.monitor;
  if(!s)return;
  if(!h.dead&&!s.preJump)integer(s.readout.day,0,g.day);
  if(s.offZero!==undefined)valid(g.lab&&s.offZero===true,'Scale faults belong to a test save.');
  if(s.reference!==undefined){
    const c=s.reference;list(c,3);valid(c.length===3&&!s.preJump);
    integer(c[0],0,s.readout.day);integer(c[1],-30,220);integer(c[2],1900,2300);
    valid(g.lab||(Math.abs(c[1])<=15&&Math.abs(c[2]-c[1]-2000)<=9));
  }
  if(s.trace===undefined)return;
  list(s.trace,span);valid(!s.preJump&&s.trace.length>0);
  let day=-1;
  for(const row of s.trace){
    list(row,17);valid(row.length===17);
    integer(row[0],Math.max(0,day+1,s.readout.day-span+1),s.readout.day);
    if(day>=0)valid((row[1]!==null)===(row[0]===day+1),'Invalid day trace across a gap.');
    for(let i=1;i<=4;i++)if(row[1]===null)valid(row[i]===null);else integer(row[i],0,1e8);
    for(const i of [5,6])integer(row[i],0,1e8);
    integer(row[7],0,100);integer(row[8],0,2);integer(row[9],0,90);
    for(const i of [10,11,12])integer(row[i],-100,220);
    for(const i of [13,14,15])integer(row[i],0,100);
    integer(row[16],0,511);valid(g.lab||!(row[16]&128),'Test controls cannot write campaign traces.');
    const v=s.series?.find(r=>r[0]===row[0]);
    if(v)valid(Math.round(row[6]/100)===v[4]&&row[7]===v[5]&&row[10]===v[6]&&row[13]===v[7],'Daily chart and trace disagree.');
    day=row[0];
  }
  const last=s.trace.at(-1),r=s.readout;
  valid(r.day===last[0]&&Math.round(last[6]/100)===r.mass&&last[10]===r.temp&&last[13]===r.humidity&&
    (r.traffic===undefined||last[7]===r.traffic),'Trace and final reading disagree.');
}
function checkHive(h,sites,plots,day){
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
    obj(r);integer(r.day);text(r.text);if(r.crew!==undefined)flags(r,['crew']);
    for(const k of ['adult','food','brood'])integer(r[k],0,1e6);
    if(r.cell!==undefined){integer(r.cell,0,3);flags(r,['uneven']);valid(r.central||!r.cell)}
    if(r.transferred!==undefined)valid(r.transferred===true&&r.central&&r.eggs);
    if(r.handling){
      const v=r.handling;obj(v);integer(v.minutes,2,80);integer(v.frames,0,20);integer(v.smoke,0,3);
      if(v.session!==undefined){integer(v.session,1);flags(v,['hot'])}
      integer(v.smokeAge,0,v.minutes);integer(v.losses);flags(v,['rough','stung']);
      if(v.work){
        obj(v.work);checkWork(v.work,v.minutes,v.frames);flags(v.work,['chilled']);
        choice(v.work.damage,['','cover','frames','expansion','super']);
        if(v.work.damage&&v.work.forcedParts)valid(v.work.damage===v.work.forcedParts.at(-1),'The reported damage does not match the handling record.');
        valid(!v.work.forced||v.rough,'Missing handling note.');
      }
    }
    if(r.faces){
      list(r.faces,20);
      for(const face of r.faces){text(face,4);valid(/^(?:[1-9]|10)-[01]$/.test(face)&&+face.split('-')[0]<=h.width,'Invalid frame number.')}
    }
    if(r.layers){list(r.layers,3);for(const l of r.layers)choice(l,['body','expansion','super'])}
    if(r.records!==undefined){
      valid(!!r.handling&&!!r.faces&&!!r.layers,'Unattached frame record.');
      validateReport(r.records,h.width,r.handling.frames);
      for(const f of r.records)valid(r.layers.includes(f.layer)&&r.faces.includes(f.frame+'-'+f.side),'Unknown box or face.');
      if(r.sketch)valid(r.records.some(f=>f.layer===r.sketch.layer&&f.frame+'-'+f.side===r.sketch.face),'Sketch from a different box.');
    }
    if(r.sketch){
      if(r.sketch.layer)choice(r.sketch.layer,['body','expansion','super']);
      obj(r.sketch);text(r.sketch.pixels,240);
      valid(r.faces?.includes(r.sketch.face)&&/^[0-5]{240}$/.test(r.sketch.pixels),'Invalid comb snapshot.');
    }
  };
  if(h.reading)checkVisit(h.reading);
  if(h.history!==undefined){list(h.history,12);for(const r of h.history)checkVisit(r)}
  if(h.sample)checkSample(h.sample,day);
  if(h.previousSamples!==undefined){
    list(h.previousSamples,11);let until=h.sample?.day??day+1;
    for(const s of h.previousSamples){checkSample(s,until-1);until=s.day}
  }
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
function checkCounter(g,unique){
  const shop=g.shop,b=shop.service;
  const grade=(v,floor=1)=>{integer(v,-100,100);valid(Math.abs(v)>=floor&&(v>0||v<=-60),'Invalid stock grade.')};
  const policy=p=>{
    choice(p.floor,[0,60,85]);choice(p.term,[0,14,30]);
    valid(p.floor||!p.term,'Untested new stock cannot be warranted.');
  };
  if(shop.batches!==undefined)integer(shop.batches,1,g.serial);
  const batches=new Set();
  for(const o of shop.stock){
    if(o.batch!==undefined){
      integer(o.batch,1,shop.batches||0);valid(!batches.has(o.batch),'Duplicate supplier batch.');
      batches.add(o.batch);
    }
    unique(o);choice(o.key,STOCK);choice(o.vendor,[...Object.keys(VENDORS),'workshop']);
    integer(o.qty,1,100);integer(o.cost,1,100000);integer(o.price,25,160000);integer(o.due,-36524);scalar(o.grade,0,100);
    if(o.grades!==undefined){
      list(o.grades,100);valid(b&&o.grades.length===o.qty&&o.due<=g.day,'Mismatch between lot and unit grades.');
      for(const x of o.grades)grade(x);
    }
  }
  if(b===undefined)return;
  obj(b);valid(shop.open);policy(b);flags(b,['auto']);integer(b.days);integer(b.trust,0,100);integer(b.reserve,0,100000000);
  list(b.active,600);list(b.receipts,32);list(b.jobs,32);
  enums(b.credits,VENDORS);
  for(const k of Object.keys(VENDORS))integer(b.credits[k]);
  valid(!b.credits.surplus);
  enums(b.vendors,[...Object.keys(VENDORS),'workshop']);
  let tested=0,faulty=0;
  for(const [key,v] of Object.entries(b.vendors)){
    obj(v);integer(v.tested);integer(v.faulty,0,v.tested);integer(v.premium,0,v.tested-v.faulty);
    tested+=v.tested;
    if(key==='mill'||key==='coop')faulty+=v.faulty;
  }
  for(const k of ['stockIn','writtenOff','inspected','returned','repaired','refunded','replaced','serviced','covered','expired','creditEarned','creditUsed','serviceCost'])integer(b[k]);
  integer(b.startSales,0,shop.sales);if(b.transferred!==undefined)integer(b.transferred);
  const delivered=shop.sales-b.startSales,inside=sum(shop.stock.map(o=>o.qty));
  valid(inside+delivered+b.writtenOff+b.returned+b.replaced===b.stockIn,'Counter inventory does not reconcile.');
  valid(b.inspected===tested&&tested<=b.stockIn&&b.returned<=faulty&&b.repaired<=tested*2,'Grading history does not reconcile.');
  valid(b.creditEarned-b.creditUsed===sum(Object.values(b.credits))&&b.creditEarned<=b.returned*100000,'Supplier credits do not reconcile.');
  valid(b.covered<=delivered&&b.covered===b.active.length+b.expired+(b.transferred||0)+b.refunded+b.serviced+b.replaced,'Service history does not reconcile.');
  valid(!g.retired||!b.active.length);
  const receipts=new Map();
  for(const r of b.receipts){
    unique(r);integer(r.day,0,36524);flags(r,['staff']);integer(r.customers,1,16);policy(r);list(r.items,16);
    let revenue=0,cost=0,units=0,returns=0,refits=0;
    const lots=new Set();
    for(const item of r.items){
      integer(item.lot,1,r.id-1);valid(!lots.has(item.lot));lots.add(item.lot);
      choice(item.key,STOCK);integer(item.qty,1,16);integer(item.price,25,160000);integer(item.cost,1,100000);
      integer(item.returns,0,r.floor?0:1);integer(item.refits,0,item.qty-item.returns);
      units+=item.qty-item.returns;returns+=item.returns;refits+=item.refits;
      revenue+=(item.qty-item.returns)*item.price;cost+=item.qty*item.cost;
    }
    valid(r.customers>=units+returns&&r.units===units&&r.revenue===revenue&&r.cost===cost&&r.refits===refits&&r.returns===returns,'Invalid equipment receipt.');
    receipts.set(r.id,r);
  }
  const promises=new Set();
  for(const c of b.active){
    if(c.sequence!==undefined){
      integer(c.sequence,1,b.covered);valid(!promises.has(c.sequence),'Duplicate warranty number.');
      promises.add(c.sequence);
    }
    unique(c);integer(c.receipt,1,c.id-1);integer(c.lot,1,c.receipt-1);choice(c.key,STOCK);flags(c,['late']);
    policy(c);valid(c.term);grade(c.quality,c.floor);integer(c.price,25,160000);integer(c.issued,0,b.days);
    const age=b.days-c.issued,receipt=receipts.get(c.receipt);
    if(receipt)valid(receipt.floor===c.floor&&receipt.term===c.term&&receipt.items.some(i=>i.key===c.key&&i.lot===c.lot&&i.price===c.price),'Coverage differs from receipt.');
    valid(c.fault===faultDay(g.seed,coverageDraw(c),c.term,c.quality),'Invalid service date.');
    if(c.fault&&c.fault<=age)valid(c.opened===c.issued+c.fault&&c.late===(b.days-c.opened>10),'Invalid claim age.');
    else valid(c.opened===undefined&&age<=c.term&&!c.late,'Invalid claim status.');
  }
  for(const j of b.jobs){
    unique(j);integer(j.receipt,1,j.id-1);integer(j.day,0,36524);integer(j.time,1,3);
    flags(j,['staff','late']);choice(j.method,['repair','replace','refund']);choice(j.key,STOCK);
    integer(j.price,0,160000);valid((j.method==='replace')===(j.price===0)&&(!j.staff||j.method==='repair'));
  }
  valid(sum(b.jobs.map(j=>j.price))<=b.serviceCost&&b.jobs.length<=b.refunded+b.replaced+b.serviced);
}
// One archived issue per day. A forecast cannot supply a future observation
// or an unflagged forced outcome to a campaign.
function weatherRecords(g){
  choice(g.climate,CLIMATES);
  if(g.weatherStop!==undefined)integer(g.weatherStop,g.day,Math.min(36524,g.day+6));
  list(g.outlooks,historyLimit);
  let prior=g.day+1;
  for(const sheet of g.outlooks){
    enums(sheet,['issued','climate','days','seen']);
    integer(sheet.issued,0,prior-1);prior=sheet.issued;
    choice(sheet.climate,CLIMATES);valid(g.lab||sheet.climate===g.climate);
    list(sheet.days,6);list(sheet.seen,6);
    valid(sheet.days.length===6&&sheet.seen.length===Math.min(6,g.day-sheet.issued),'Invalid outlook dates.');
    for(const [i,f] of sheet.days.entries()){
      enums(f,['day','name','temp','min','max','wet','wind','gust','blow','good','snow','dry','test','exact']);
      valid(f.day===sheet.issued+i+1);
      choice(f.name,['Snow','Rain','Gusts','Freeze','Heat','Drought','Dearth','Sunny','Fair','Mixed']);
      integer(f.temp,-40,140);integer(f.min,-40,f.temp);integer(f.max,f.temp,140);
      integer(f.wind,0,90);integer(f.gust,f.wind,150);
      flags(f,['test','exact']);
      valid((g.lab||!f.test)&&(!f.exact||f.test));
      integer(f.wet,f.test?0:1,f.exact?100:99);
      for(const k of ['blow','good','snow','dry'])integer(f[k],0,members);
      if(f.exact){
        valid(f.min===f.max&&[0,100].includes(f.wet)&&[f.blow,f.good,f.snow,f.dry].every(x=>!x||x===members));
        valid((f.blow>0)===(f.gust>=gustWatch)&&(f.snow===0||f.wet===100));
      }
    }
    for(const o of sheet.seen){
      enums(o,['temp','wind','gust','wet','snow','dry','good','test']);
      integer(o.temp,-40,140);integer(o.wind,0,90);integer(o.gust,o.wind,150);
      flags(o,['wet','snow','dry','good','test']);
      valid((g.lab||!o.test)&&(!o.snow||o.wet&&!o.good));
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
  checkStamp(g);verifyPins(g);weatherRecords(g);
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
  integer(g.restUntil,-1,36530);integer(g.helpUntil,-1,36530);
  integer(g.skill,0,30);integer(g.hours,0,10);integer(g.confidence,0,100);integer(g.reputation,0,100);integer(g.quality,0,100);
  if(g.lastExtraction){
    const r=g.lastExtraction;
    integer(r.transaction,1,g.serial);integer(r.day);integer(r.hive,1,g.serial);choice(r.method,methods);integer(r.taken,16,methods[r.method].max*16);
    integer(r.net,1,r.taken);integer(r.spill,0,r.taken);integer(r.work,1,5);integer(r.fee);integer(r.wax);
    if(r.lot!==undefined){integer(r.lot,1,g.serial);choice(r.destination,['open','review','secondary'])}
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
  const ids=new Set(),sites=new Set(),plots=new Set(),refs=new Map();
  function unique(x){integer(x.id,1,g.serial);valid(!ids.has(x.id),'Duplicate record ID.');ids.add(x.id)}
  verifyFrameStock(g,unique);
  checkLots(g,unique);checkSales(g,unique);checkKeeper(g,unique);
  if(g.routeHistory!==undefined)checkRoutes(g.routeHistory,g,unique);
  if(g.side){unique(g.side);integer(g.side.due,-36524)}
  list(g.sites,4);
  for(const l of g.sites){choice(l.key,SITES);valid(!sites.has(l.key));sites.add(l.key);enums(l.improved,IMPROVEMENTS);for(const d of Object.values(l.improved))integer(d);scalar(l.nuisance,0,100);integer(l.arrears);integer(l.value);checkField(l,unique,g.day);verifyStation(l)}
  valid(sites.has('yard')&&sites.has(g.location));for(const k of g.researched)choice(k,SITES);
  list(g.hives,1324);for(const h of g.hives){unique(h);checkHive(h,sites,plots,g.day);verifyInstrument(g,h);checkSurveys(h,unique);checkSuccession(g,h,refs);checkWild(h,unique,g.day);verifySummer(g,h);verifyStandFrames(h,unique);checkWinter(h,unique,g.day);checkConflict(h,unique,g.day);checkDrawer(h,unique,g.day);checkLid(h,unique,g.day);
    if(h.sample?.id!==undefined)unique(h.sample);
    for(const sample of h.previousSamples||[])if(sample.id!==undefined)unique(sample);
    if(h.review)unique(h.review)}
  checkDiet(g,unique);
  checkRecords(g,unique);
  valid(!g.selected||g.hives.some(h=>h.id===g.selected&&h.site===g.location),'Missing selected hive.');
  if(g.pauseOnSwarm!==undefined)flags(g,['pauseOnSwarm']);
  if(g.pauseOnFight!==undefined)flags(g,['pauseOnFight']);
  if(g.pauseOnCold!==undefined)flags(g,['pauseOnCold']);
  if(g.swarmWatch!==undefined)flags(g,['swarmWatch']);
  if(g.departed!==undefined)integer(g.departed);
  if(g.outsideDeparted!==undefined)integer(g.outsideDeparted,0,g.departed??0);
  if(g.visitorYear!==undefined)integer(g.visitorYear,2027,2128);
  for(const s of g.swarms){
    if(s.visitor!==undefined){flags(s,['visitor']);valid(s.visitor&&s.id===s.origin&&s.site==='yard','Invalid visiting cluster.')}
    if(s.winterDebt!==undefined)integer(s.winterDebt,0,1000);
    unique(s);list(s.adult,5);valid(s.adult.length===5);for(const n of s.adult)integer(n);integer(s.honey);integer(s.until,-36524);choice(s.site,SITES);integer(s.origin,1,g.serial);integer(s.queenAge);integer(s.day);scalar(s.mites);scalar(s.temperament);scalar(s.fecundity);flags(s,['reachable','attempted'])}
  checkMoves(g,unique);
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
  valid(g.harvested===g.bulk+storedOz(g)+jarOz(g)+g.soldOz+g.discarded,'Honey inventory does not reconcile.');
  for(const p of g.batches){if(p.source!==undefined)integer(p.source,1,g.serial);integer(p.day);integer(p.quality,0,100)}
  for(const p of g.spares){choice(p.key,PARTS);valid(validDepth(p.key,p.depth));partFields(p,p.key);verifyRack(p.key,p,unique,false);choice(p.vendor,[...Object.keys(VENDORS),'self','used']);integer(p.returnBy,-36524);integer(p.age)}
  for(const o of [...g.orders,...g.spares]){unique(o);choice(o.key,PARTS);choice(o.width,[8,10]);if(o.qty!==undefined){integer(o.qty,1,40);choice(o.vendor,VENDORS);integer(o.due,-36500);partFields(o,o.key,true);valid(o.turn===undefined&&o.rack===undefined)}else{scalar(o.condition,0,100);integer(o.paid)}}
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
  checkCounter(g,unique);verifyBills(g,unique);
  for(const r of g.records){obj(r);integer(r.id,1,g.serial);text(r.title);integer(r.day);integer(r.serial)}
  for(const a of g.annual){integer(a.year,2027,2128);integer(a.operating,-1e13);integer(a.cash);if(a.stockChange!==undefined)integer(a.stockChange,-120000,120000)}
  if(g.autoMarket){choice(g.autoMarket.size,sizes);integer(g.autoMarket.price,100,7500)}
  if(g.loan){unique(g.loan);flags(g.loan,['reworked']);integer(g.loan.balance,1);integer(g.loan.payment,1);integer(g.loan.next,-36500);integer(g.loan.months,1,36);integer(g.loan.missed);scalar(g.loan.rate,0,1)}
  for(const m of g.mail){unique(m);integer(m.day);flags(m,['verified']);text(m.from);valid(/^[a-z0-9-]+@[a-z0-9-]+\.example$/i.test(m.from),'Only fictional mailboxes are supported.');text(m.body);text(m.subject);integer(m.fee);text(m.result);choice(m.tag,['notice','unverified','record'])}
  for(const m of g.log){
    unique(m);integer(m.day);text(m.text);text(m.kind,36);
    const ref=refs.get(m.id);
    if(ref){
      valid(m.hive===ref.hive&&m.kind===ref.kind,'Wrong event for this queen record.');
      refs.delete(m.id);
    }
  }
  if(g.mark){unique(g.mark);choice(g.mark.basis,['use','intent']);choice(g.mark.goods,['honey','equipment']);flags(g.mark,['answered','conflict']);integer(g.mark.filed);choice(g.mark.stage,['review','action','publication','opposed','cleared','registered','maintenance','refused','abandoned','allowance']);integer(g.mark.due,-36500);text(g.mark.name,32)}
  if(g.web){flags(g.web,['shop','photo','page']);valid(/^[a-z0-9-]+\.example$/.test(g.web.domain));choice(g.web.host,['basic','plus']);integer(g.web.until,-36500)}
  for(const o of g.webOrders){unique(o);integer(o.qty,1,10);integer(o.price);integer(o.shipping);integer(o.until,-36500)}
  for(const r of g.archive){text(r.name);text(r.reason);integer(r.day);list(r.notes,8);for(const n of r.notes){obj(n);integer(n.day);text(n.text)}if(r.kind!==undefined){choice(r.kind,['joined']);integer(r.recipient,1,g.serial)}}
  // A large career can roll older entries out of its bounded field log.
  // An outstanding reference may not point at an unrelated live record.
  for(const id of refs.keys())valid(!ids.has(id),'Queen record reuses a different transaction.');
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
          // Keep the original download and the first copy from each later
          // schema separately. Existing backups are never replaced by upgrades.
          if(backup!=='recovery'&&previous.schema!==VERSION){
            try{
              const schema=previous.schema??JSON.parse(previous.raw).version;
              if(Number.isInteger(schema)&&schema>0&&schema<VERSION){
                const original=store.getKey(slot+':legacy');
                original.onsuccess=()=>{
                  if(original.result===undefined)store.put(previous,slot+':legacy');
                  else{
                    const key=slot+':pre-v'+schema;
                    const earlier=store.getKey(key);
                    earlier.onsuccess=()=>{if(earlier.result===undefined)store.put(previous,key)};
                  }
                };
              }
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

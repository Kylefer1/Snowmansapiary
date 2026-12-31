// Optional equipment retail standards. Fictional local grades, replacement
// promises and costs are gameplay rules. Only the owner of a save sees them.
import {STOCK,VENDORS} from './data.js?v=1-24-0';
import {check,choice,amount,clamp,hours,noise,roll,id,sum,log,cash,award,dollars,countLabel} from './core.js?v=1-24-0';

export const floors={0:'Standard counter',60:'Checked stock',85:'Select stock'};
export const policies={0:'At sale only',14:'14 game days',30:'30 game days'};
export const returnDays={coop:14,mill:30,surplus:0,workshop:0};
const inspectionSize={box:12,frame:24,feeder:15,veil:16,tool:22,scale:10,spinner:10};
const benchSize={box:3,frame:8,feeder:4,veil:4,tool:6,scale:3,spinner:1};
const rate=(o,x)=>Math.round(STOCK[o.key][1]*x);
const benchTime=k=>k==='spinner'?3:k==='scale'?2:1;
const coverage=g=>g.shop.service?.active||[];
const counters=g=>g.shop.service??={
  days:0,stockIn:sum(g.shop.stock.map(o=>o.qty)),startSales:g.shop.sales,writtenOff:0,
  floor:0,term:0,auto:false,reserve:0,vendors:{},trust:50,credits:{coop:0,mill:0,surplus:0},
  active:[],receipts:[],jobs:[],inspected:0,returned:0,repaired:0,refunded:0,
  replaced:0,serviced:0,covered:0,expired:0,creditEarned:0,creditUsed:0,serviceCost:0
};
export function intake(g,n){if(g.shop.service)g.shop.service.stockIn+=n}
const usable=g=>Math.max(60,g.shop.service?.floor||0);
const eligible=(g,o)=>o.grades?o.grades.filter(v=>Math.abs(v)>=usable(g)).length:g.shop.service?.floor?0:o.qty;
export const readyUnits=(g,o)=>o.due>g.day?0:eligible(g,o);
export const countedStock=(g,o)=>o.grades?eligible(g,o):o.qty;
export const atCapacity=g=>!!g.shop.service?.term&&coverage(g).length>=600;
export const claims=g=>coverage(g).filter(c=>c.opened!==undefined);
export const serviceDebt=g=>sum(claims(g).map(c=>c.price));
export const serviceReserve=g=>sum(coverage(g).map(c=>c.opened===undefined?Math.round(c.price*(c.term===30?.06:.03)):0));
export const shopCredit=g=>sum(Object.values(g.shop.service?.credits||{}));
export const usedCredit=(g,vendor,total)=>Math.min(total,g.shop.service?.credits[vendor]||0);
export function debitCredit(g,vendor,goods){
  const discount=usedCredit(g,vendor,goods);
  if(discount){
    const b=counters(g);b.credits[vendor]-=discount;b.creditUsed+=discount;
    log(g,'Supplier credit used • '+VENDORS[vendor][0]+' • '+dollars(discount),null,'shop');
  }
  return discount;
}
export function bookValue(o){
  // Known defects carry salvage value. A supplier voucher enters the
  // accounts only after the returned item leaves the shelf.
  const held=o.grades?.filter(v=>Math.abs(v)<60).length||0;
  return (o.qty-held)*o.cost+held*Math.floor(o.cost*.16);
}
export function stockPlan(g,o){
  const available=o.due<=g.day,reviewed=!!o.grades;
  const values=o.grades||[],floor=usable(g);
  const score=reviewed?Math.round(sum(values.map(Math.abs))/o.qty):o.grade;
  const flawed=values.filter(v=>v<60&&v>0).length;
  const held=reviewed?o.qty-eligible(g,o):0;
  const bench=Math.min(benchSize[o.key],held);
  const cost=bench*rate(o,.18),time=benchTime(o.key);
  const returnBy=o.due+returnDays[o.vendor];
  const refundable=flawed&&returnDays[o.vendor]&&g.day<=returnBy?flawed*o.cost:0;
  const inspect=Math.ceil(o.qty/inspectionSize[o.key]);
  return {available,reviewed,flawed,held,bench,cost,time,refund:refundable,returnBy,inspect,score,floor,
    acceptable:values.filter(v=>Math.abs(v)>=60&&Math.abs(v)<85).length,
    top:values.filter(v=>Math.abs(v)>=85).length,reworked:values.filter(v=>v<0).length};
}
// Offsets preserve the original first supplier and first coverage draws
// of the returns preset. Older lots and promises retain their old keys.
const batchDraw=o=>o.batch===undefined?o.id:o.batch+9;
export const coverageDraw=c=>c.sequence===undefined?c.id:c.sequence+16;
function review(g,o,time,delegated=false){
  const b=counters(g);
  if(delegated)g.staff.used=(g.staff.used||0)+time;else hours(g,time);
  // Remaining units are the prefix of a deterministic batch. The day of
  // inspection never rerolls quality. Negative entries identify refits.
  o.grades=Array.from({length:o.qty},(_,i)=>{
    const spread=o.vendor==='surplus'?26:o.vendor==='workshop'?20:15;
    const draw=noise(g.seed,batchDraw(o),i+617),failure=noise(g.seed,batchDraw(o),i+1229);
    const flaw=failure<(.022+(100-o.grade)*.0035);
    return clamp(Math.round(o.grade+(2*draw-1)*spread-(flaw?52:0)),1,100);
  });
  b.inspected+=o.qty;
  const q=stockPlan(g,o);
  const score=b.vendors[o.vendor]??={tested:0,faulty:0,premium:0};
  score.tested+=o.qty;score.faulty+=q.flawed;score.premium+=q.top;
  const note='Lot '+o.id+' checked • '+q.top+' select • '+q.acceptable+' regular • '+q.flawed+' faulty.';
  log(g,note,null,'shop');return note;
}
function freshLot(g,c){
  return g.shop.stock.find(o=>o.key===c.key&&o.due<=g.day&&o.grades?.some(v=>Math.abs(v)>=c.floor));
}
function take(o,index){
  if(o.grades)o.grades.splice(index,1);
  o.qty--;
}
function tidy(g){g.shop.stock=g.shop.stock.filter(o=>o.qty)}
function outcome(g,c,method,staff=false){
  const b=counters(g),cost=serviceQuote(c),other=freshLot(g,c);
  const use=method==='repair'?cost.time:1;
  const price=method==='refund'?c.price:method==='repair'?cost.cost:0;
  if(method==='replace')check(other,'Grade a matching replacement first.');
  if(staff)g.staff.used=(g.staff.used||0)+use;else hours(g,use);
  if(method==='replace'){
    const index=other.grades.findIndex(v=>Math.abs(v)>=c.floor);
    take(other,index);tidy(g);b.replaced++;
  }else{
    if(method==='refund')b.refunded++;else b.serviced++;
    cash(g,-price,(method==='refund'?'Shop refund ':'Warranty parts ')+c.id);
    b.serviceCost+=price;
  }
  b.trust=clamp(b.trust+(c.late?1:3),0,100);
  b.active=b.active.filter(q=>q.id!==c.id);
  b.jobs.unshift({id:c.id,receipt:c.receipt,day:g.day,key:c.key,method,price,time:use,staff,late:c.late});
  b.jobs.length=Math.min(32,b.jobs.length);
  const note='Service complete • '+c.id+' • '+STOCK[c.key][0]+' • '+dollars(price)+'.';
  log(g,note,null,'shop');return note;
}
export function serviceQuote(c){
  return {cost:Math.min(c.price,rate(c,.23)),time:benchTime(c.key)};
}
export function serviceChoices(g,c){
  return {...serviceQuote(c),replacement:freshLot(g,c)?.id||0,due:g.day+10-(g.shop.service.days-c.opened)};
}
export function deskAction(g,a){
  const sh=g.shop;
  check(sh.open,'Open the counter first.');
  if(a.type==='shopPolicy'){
    const floor=amount(a.floor,0,85),term=amount(a.term,0,30);
    choice(String(floor),floors);choice(String(term),policies);
    check(!term||floor,'Select a tested grade before offering a warranty.');
    const auto=a.auto===true||a.auto==='yes';
    const b=counters(g);
    b.floor=floor;b.term=term;b.auto=auto;b.reserve=amount(a.reserve??b.reserve,0,100000000);
    return 'New sales use these terms. Existing warranties keep their original promises.';
  }
  if(a.type==='service'){
    const c=claims(g).find(q=>q.id===+a.id);
    check(c,'That claim is already closed or unavailable.');
    return outcome(g,c,choice(a.key,['repair','replace','refund']));
  }
  const o=sh.stock.find(o=>o.id===+a.id);
  check(o&&o.due<=g.day,'Choose a delivered lot.');
  const q=stockPlan(g,o);
  switch(a.key){
    case 'inspect':
      check(!q.reviewed,'This lot is already graded.');return review(g,o,q.inspect);
    case 'return':{
      check(q.refund>0,'No eligible supplier return.');
      hours(g,1);
      o.grades=o.grades.filter(v=>v>=60||v<0);o.qty=o.grades.length;
      const b=counters(g);b.returned+=q.flawed;
      b.credits[o.vendor]+=q.refund;b.creditEarned+=q.refund;
      tidy(g);
      const msg='Returned to '+VENDORS[o.vendor][0]+' • '+dollars(q.refund)+' supplier credit.';
      log(g,msg,null,'shop');return msg;
    }
    case 'refit':{
      check(q.bench,'No held stock to repair.');
      hours(g,q.time);cash(g,-q.cost,'Stock repair • lot '+o.id);
      let left=q.bench;
      for(let i=0;i<o.grades.length&&left;i++){
        if(Math.abs(o.grades[i])>=q.floor)continue;
        o.grades[i]=-Math.min(98,Math.max(q.floor,74+Math.floor(g.skill/2)));left--;
      }
      const b=counters(g);b.repaired+=q.bench;b.serviceCost+=q.cost;
      const msg='Repaired stock • '+q.bench+' × '+STOCK[o.key][0]+'.';
      log(g,msg,null,'shop');return msg;
    }
    default:throw Error('Unknown stock action.');
  }
}

export function faultDay(seed,number,term,quality){
  const risk=(term===30?1:.55)*(.026+(100-Math.abs(quality))*.0035);
  return noise(seed,number,740)<risk?1+Math.floor(noise(seed,number,741)*term):0;
}
function recordSale(g,b,receipt,o,quality){
  const number=id(g);
  const age=b.days,term=b.term;
  const sequence=b.covered+1,due=faultDay(g.seed,coverageDraw({sequence}),term,quality);
  b.active.push({id:number,sequence,key:o.key,receipt:receipt.id,lot:o.id,price:o.price,floor:b.floor,term,
    issued:age,quality,fault:due,late:false});
  b.covered++;
}
export function retailDay(g){
  const b=g.shop.service;
  if(!b)return;
  const now=++b.days;
  b.active=b.active.filter(c=>{
    const age=now-c.issued;
    if(c.opened===undefined&&c.fault&&age>=c.fault){
      c.opened=now;
      log(g,'New warranty claim • '+STOCK[c.key][0]+' • '+c.id+'. Open Equipment shop.',null,'warning');
    }
    if(c.opened!==undefined){
      if(!c.late&&now-c.opened>10){
        b.trust=Math.max(0,b.trust-7);
        g.reputation=Math.max(0,g.reputation-2);c.late=true;
        log(g,'Claim '+c.id+' is overdue. Service can still restore trust.',null,'warning');
      }
      return true;
    }
    if(age<=c.term)return true;
    b.expired++;return false;
  });
}
// An incoming claim and the last response day each create a care window.
// Leave time already unspent, including on real-calendar returns.
export const claimWindow=g=>claims(g).some(c=>[0,10].includes(g.shop.service.days-c.opened));
export function retailShift(g,available){
  const b=g.shop.service;
  if(!b?.auto||g.staff.arrears)return available;
  // A keeper must fund repairs. A helper never gives a cash refund or
  // spends the operating reserve set by the shop owner.
  for(const c of claims(g)){
    const q=serviceQuote(c);
    if(q.time>available||(!g.infinite&&g.cash-q.cost<b.reserve))continue;
    outcome(g,c,'repair',true);available-=q.time;
  }
  if(b.floor&&!g.shop.arrears)for(const o of g.shop.stock){
    if(o.grades||o.due>g.day)continue;
    const q=stockPlan(g,o);
    if(q.inspect>available||(canServe(g)&&available-q.inspect<3))continue;
    review(g,o,q.inspect,true);available-=q.inspect;
    if(available<=3)break;
  }
  return available;
}
export function closeSupport(g,sold){
  const b=g.shop.service;
  if(!b?.active.length)return;
  check(!claims(g).length,'Resolve open customer claims first.');
  const risk=serviceReserve(g);
  if(!sold&&risk)cash(g,-risk,'Prepaid warranty transfer');
  b.transferred=(b.transferred||0)+b.active.length;b.active=[];
}
export function canServe(g){
  const sh=g.shop;
  return sh.open&&!sh.arrears&&!atCapacity(g)&&sh.last!==g.day&&sh.stock.some(o=>readyUnits(g,o)>0);
}
export function serve(g,delegated=false){
  const sh=g.shop,b=sh.service;
  check(sh.open&&!sh.arrears&&sh.last!==g.day,'Counter is closed, already served or behind on rent.');
  check(!atCapacity(g),'All 600 service places are in use. Resolve a claim, wait or pause new warranties.');
  const lots=sh.stock.filter(o=>readyUnits(g,o)>0);
  check(lots.length,b?.floor?'Check delivered lots or repair held stock first.':'Wait for stock or assemble frames.');
  if(!delegated)hours(g,3);
  sh.last=g.day;
  let units=0,revenue=0,returns=0;
  let customers=3+Math.floor(g.reputation/13)+Math.floor(roll(g,null,190)*4);
  if(b)customers=clamp(customers+Math.trunc((b.trust-50)/18),1,16);
  const receipt=b?{id:id(g),day:g.day,staff:delegated,customers,items:[],cost:0,floor:b.floor,term:b.term,refits:0}:null;
  for(const lot of lots){
    const premium=b?.floor?(b.floor===85?.15:.06)+b.term*.0035:0;
    const demand=Math.floor(customers*Math.max(0,1.75+premium-lot.price/STOCK[lot.key][2])*(lot.key==='spinner'?.31:.82));
    const left=b?.term?Math.max(0,600-b.active.length):100;
    const n=Math.min(readyUnits(g,lot),customers,demand,left);
    if(!n)continue;
    customers-=n;
    const returnsDue=lot.grades?0:roll(g,{id:batchDraw(lot)},191)<(100-lot.grade)*.003?1:0;
    if(b){
      const refits=receipt.refits;
      for(let i=0;i<n;i++){
        const j=lot.grades?.findIndex(v=>Math.abs(v)>=usable(g))??-1;
        const grade=lot.grades?.[j]??lot.grade;
        if(b.term)recordSale(g,b,receipt,lot,grade);
        if(grade<0)receipt.refits++;
        take(lot,j);
      }
      receipt.items.push({key:lot.key,lot:lot.id,qty:n,price:lot.price,cost:lot.cost,returns:returnsDue,refits:receipt.refits-refits});
      receipt.cost+=lot.cost*n;
    }else lot.qty-=n;
    revenue+=lot.price*(n-returnsDue);units+=n-returnsDue;returns+=returnsDue;
  }
  tidy(g);sh.sales+=units;
  if(units){cash(g,revenue,'Equipment counter • '+countLabel(units,'unit'));award(g,'shop')}
  g.reputation=clamp(g.reputation+(units?1:0)-returns*3,0,100);
  if(b){
    b.writtenOff+=returns;b.trust=clamp(b.trust-returns*2,0,100);
    b.receipts.unshift({...receipt,units,revenue,returns});b.receipts.length=Math.min(32,b.receipts.length);
  }
  const msg=units+' items sold for '+dollars(revenue)+'. '+returns+' defect returns written off.';
  log(g,msg,null,'shop');return msg;
}

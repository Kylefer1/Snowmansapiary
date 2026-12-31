// Local wholesale offers, repeat deliveries and cash-basis invoices.
// All buyers, terms, quality scores and automatic shifts are fictional.
import {amount,choice,check,crewHours,id,noise,stamp,award,cash,log,message,hours,dollars,sum} from './core.js?v=1-23-1';
import {withdraw} from './lots.js?v=1-23-1';

export const buyers={
  corner:{name:'County grocer',min:10,max:200,floor:75,price:705,wait:7,delay:0,work:2},
  pool:{name:'Co-op loading dock',min:80,max:2000,floor:66,wait:1,delay:0,work:3},
  bakery:{name:'Wheat Ridge bakery',min:30,max:160,floor:78,price:468,interval:14,drops:3,delay:7,work:2},
  pantry:{name:'Prairie Pantry stores',min:120,max:480,floor:88,price:535,interval:21,drops:4,delay:14,work:3}
};
export const activeDeal=(g,k)=>g.agreements?.find(a=>a.key===k);
export const receivable=g=>sum((g.wholesaleLog||[]).map(r=>r.payment?0:r.gross));
export const attention=g=>g.agreements?.some(d=>d.until===g.day+2||d.until===g.day)??false;
export const deliveryLimit=(g,k)=>k==='pool'&&!g.gear.truck?240:buyers[k].max;
export const freight=(k,n,truck)=>k==='corner'?(truck?500:1200):
  k==='pool'?(truck?2800:3900)+2*n:k==='bakery'?(truck?850:1750):2400;
export const currentRate=(g,k)=>k==='pool'?212+Math.floor(noise(g.seed,Math.floor(g.day/7),1901)*53):buyers[k].price;
const gate=g=>g.marketSales<12||g.reputation<10?'Build a record of 12 market jars and 10 reputation first.':'';
function buyerAgreement(g,a){
  const d=activeDeal(g,a.key);
  check(d&&d.id===+a.id,'This agreement is no longer active.');
  return d;
}
export function agreementPlan(g,key,qty,auto=false){
  const k=choice(key,['bakery','pantry']),cfg=buyers[k];
  const n=amount(qty,cfg.min,cfg.max),rate=currentRate(g,k);
  const issue=gate(g)||(activeDeal(g,k)?'This buyer already has an agreement.':
    k==='pantry'&&(!g.gear.truck||!g.gear.warehouse)?'The store route requires a truck and a packing house.':
    k==='pantry'&&g.registered!==g.name?'Record the current trade name in the fictional registry.':
    k==='pantry'&&g.reputation<25?'Build 25 reputation for the store route.':
    auto&&!crewHours(g)?'Hire a paid crew before delegating.':
    !g.hours?'Allow one work hour for the agreement.':'');
  const opens=g.day+3,until=opens+7;
  return {issue,rate,opens,until,qty:n,freight:freight(k,n,!!g.gear.truck),gross:n*rate,work:cfg.work,total:n*cfg.drops};
}
export function shipPlan(g,key,qty,crew=false,held=0){
  const k=choice(key,buyers),cfg=buyers[k],d=activeDeal(g,k);
  check(!cfg.drops||d,'Sign a delivery agreement first.');
  const n=d?d.qty:amount(qty,cfg.min,deliveryLimit(g,k));
  const rate=d?d.rate:currentRate(g,k),next=g.nextBuyer?.[k]??0;
  const fee=freight(k,n,!!g.gear.truck),gross=n*rate,work=cfg.work;
  const cost=g.bulk?Math.round(g.bulkCost*n*16/g.bulk):0;
  const issue=(!d&&gate(g))||(d&&g.day<d.opens?'The delivery window has not opened.':
    d&&g.day>d.until?'That delivery window has closed.':
    !d&&g.day<next?'The buyer returns '+stamp(next,true)+'.':
    k==='pantry'&&(!g.gear.truck||!g.gear.warehouse||g.registered!==g.name)?'Check the truck, packing house and recorded name.':
    g.bulk<n*16?'Not enough honey in the open tank.':
    g.quality<cfg.floor?'The open lot is below this buyer’s score.':
    g.cash<fee&&!g.infinite?'Set aside the delivery charge first.':
    (crew?crewHours(g)-(g.staff.used||0)-held:g.hours)<work?(crew?'No free crew shift.':'Allow time for delivery.'):'');
  return {issue,n,rate,fee,cost,work,gross,margin:gross-cost-fee,due:g.day+cfg.delay};
}
function pay(g,r){
  check(!r.payment&&r.due<=g.day,'Invoice is closed or not due.');
  r.payment=cash(g,r.gross,'Bulk sale • '+buyers[r.key].name+' #'+r.id).id;
  r.paid=g.day;
  if(r.deal)log(g,'Payment received • #'+r.id+' · '+dollars(r.gross),null,'market');
}
function closeRound(g,d,met){
  const cfg=buyers[d.key];
  d.round++;
  if(met)g.reputation=Math.min(100,g.reputation+2);
  else{
    d.missed++;g.reputation=Math.max(0,g.reputation-6);
    log(g,cfg.name+' • missed delivery. Six reputation lost. Check stock, crew and freight.',null,'warning');
  }
  if(d.round>=cfg.drops||d.missed>=2){
    g.agreements=g.agreements.filter(x=>x!==d);
    const result=cfg.name+' • '+(d.round-d.missed)+' / '+cfg.drops+' deliveries completed.';
    log(g,result,null,'market');
    message(g,'orders@buyer.example','Agreement closed',result);
    if(!d.missed)award(g,'repeat');
  }else{
    d.opens=d.until-7+cfg.interval;d.until=d.opens+7;
    delete d.warning;
  }
}
export function deliver(g,key,qty,crew=false,held=0){
  const q=shipPlan(g,key,qty,crew,held),d=activeDeal(g,key);
  check(!q.issue,q.issue);
  if(crew)g.staff.used=(g.staff.used||0)+q.work;else hours(g,q.work);
  const load=withdraw(g,q.n*16);g.soldOz+=q.n*16;
  check(q.cost===load.cost,'The lot changed. Check the new cost.');
  const row={id:id(g),day:g.day,lot:load.lot,score:load.score,key,qty:q.n,rate:q.rate,cost:q.cost,freight:q.fee,gross:q.gross,
    margin:q.margin,truck:!!g.gear.truck,crew,deal:d?.id||0,round:d?d.round+1:0,due:q.due,payment:0};
  row.charge=cash(g,-q.fee,'Bulk delivery • '+buyers[key].name+' #'+row.id).id;
  if(!buyers[key].delay)pay(g,row);
  const history=g.wholesaleLog??=[];
  history.unshift(row);
  // A rush of spot orders must never evict a payment that is still owed.
  let paid=0;g.wholesaleLog=history.filter(r=>!r.payment||++paid<=24);
  if(d)closeRound(g,d,true);
  else (g.nextBuyer??={})[key]=g.day+buyers[key].wait;
  award(g,'wholesale');
  const title=buyers[key].name+' • '+q.n+' lb · '+dollars(q.gross)+(row.payment?' paid.':' due '+stamp(q.due,true)+'.');
  log(g,title,null,'market');
  return title;
}
export function buyerAction(g,a){
  if(a.type==='agreement'){
    const q=agreementPlan(g,a.key,a.qty,a.auto);check(!q.issue,q.issue);
    hours(g,1);
    const d={id:id(g),key:a.key,qty:q.qty,rate:q.rate,round:0,missed:0,opens:q.opens,until:q.until,auto:!!a.auto,extended:false};
    (g.agreements??=[]).push(d);
    const note=buyers[a.key].name+' • first delivery '+stamp(d.opens)+' – '+stamp(d.until,true)+'.';
    message(g,'orders@buyer.example','Agreement #'+d.id,note);log(g,note,null,'market');
    return note;
  }
  if(a.type==='wholesale')return deliver(g,choice(a.key||'corner',['corner','pool']),a.qty);
  check(a.type==='contract','Unknown delivery action.');
  const d=buyerAgreement(g,a);
  switch(a.task){
    case 'ship':return deliver(g,d.key);
    case 'cover':
      check(d.auto||crewHours(g),'Hire a paid crew before delegating.');
      d.auto=!d.auto;delete d.warning;
      return d.auto?'Delivery cover starts next game day.':'Future deliveries are manual.';
    case 'extend':
      check(!d.extended,'This agreement has already been extended.');
      cash(g,-1500,'Buyer rescheduling • #'+d.id);
      d.until+=7;d.extended=true;d.delayRound=d.round;delete d.warning;
      return 'The current deadline and remaining deliveries move back seven game days.';
    case 'cancel':
      g.agreements=g.agreements.filter(x=>x!==d);
      g.reputation=Math.max(0,g.reputation-4);log(g,'Canceled agreement #'+d.id+' • four reputation lost.',null,'market');
      return 'Agreement closed. Existing invoices still count.';
    default:throw Error('Choose a delivery action.');
  }
}
export function collect(g){
  for(const r of g.wholesaleLog||[])if(!r.payment&&r.due<=g.day)pay(g,r);
  if(g.wholesaleLog?.length>24){
    let paid=0;g.wholesaleLog=g.wholesaleLog.filter(r=>!r.payment||++paid<=24);
  }
}
export function runDeliveries(g,held=0){
  for(const d of [...(g.agreements||[])]){
    if(g.day>d.until){closeRound(g,d,false);continue}
    if(g.day<d.opens)continue;
    const before=d.round;
    if(d.auto){
      const q=shipPlan(g,d.key,d.qty,true,held);
      if(!q.issue)deliver(g,d.key,d.qty,true,held);
      else if(d.warning!==q.issue){
        d.warning=q.issue;
        log(g,buyers[d.key].name+' • '+q.issue,null,'warning');
      }
    }
    if(d.round===before&&(g.day===d.opens||g.day===d.until-2||g.day===d.until)){
      log(g,buyers[d.key].name+' • '+d.qty+' lb due by '+stamp(d.until,true)+'.',null,'warning');
    }
  }
}
export function shiftDates(g,diff){
  for(const d of g.agreements||[]){
    d.opens+=diff;d.until+=diff;
    delete d.warning;
  }
  for(const r of g.wholesaleLog||[])if(!r.payment)r.due+=diff;
  for(const k of Object.keys(g.nextBuyer||{}))g.nextBuyer[k]=Math.max(0,g.nextBuyer[k]+diff);
}

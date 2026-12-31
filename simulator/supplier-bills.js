// Fictional supplier terms. Prices, line limits, the trial agreement and all
// approval gates are balancing choices. No account or network is involved.
// Dates use career age, like shop warranties, to preserve a remaining term
// through a sandbox change of season.
import {id,check,sum,cash,log,message,careerDays} from './core.js?v=1-24-0';
import {STOCK,VENDORS} from './data.js?v=1-24-0';

export const policy=Object.freeze({
  days:30,extend:14,before:7,after:7,warning:3,required:90,traded:12,
  surplus:20000,standing:12,max:120000,min:1000,keep:32
});
export const newBook=()=>({
  stop:true,issued:0,total:0,paid:0,missed:0,revised:0,carry:[0,0,0,0],opening:0,rows:[]
});
const list=g=>g.vendorBook?.rows||[];
export const amountBilled=r=>r.qty*r.unit-r.credit;
export const balanceOf=r=>amountBilled(r)-sum(r.payments.map(p=>p.cents));
export const revised=r=>r.payments[0]?.kind==='split';
export const maturity=r=>r.issued+policy.days+(revised(r)?policy.extend:0);
export const dueIn=(g,r)=>maturity(r)-careerDays(g);
export const dueDay=(g,r)=>g.day+dueIn(g,r);
export const outstanding=g=>(g.vendorBook?.total||0)-(g.vendorBook?.paid||0);
export const openBills=g=>list(g).filter(r=>balanceOf(r)>0).sort((a,b)=>maturity(a)-maturity(b)||a.id-b.id);
export const overdue=(g,vendor)=>list(g).some(r=>(!vendor||r.vendor===vendor)&&balanceOf(r)>0&&dueIn(g,r)<=0);
export const billWindow=g=>g.vendorBook?.stop&&list(g).some(r=>balanceOf(r)>0&&dueIn(g,r)===policy.warning);
export const operatingAfterOrders=g=>g.income-g.expenses-outstanding(g);
export const pastDues=g=>g.staff.arrears+g.shop.arrears+sum(g.sites.map(l=>l.arrears));
export const settlementMessage='Settle the overdue supplier bill before ordering there again.';

// One open invoice per supplier. No automatic order may open a payable.
export function supplierOffer(g,source,price=0){
  const p=policy,net=operatingAfterOrders(g),used=outstanding(g);
  const limit=Math.max(0,Math.min(p.max,g.shop.sales*400,Math.floor(net/200)*100));
  const left=Math.max(0,limit-used);
  let issue='';
  if(g.strict)issue='The self-funded pledge excludes supplier credit.';
  else if(!g.sideTrade||!g.shop.open)issue='Open the equipment counter to apply for supplier terms.';
  else if(source==='surplus')issue='The surplus dealer requires immediate payment.';
  else if(pastDues(g)||g.loan?.missed||overdue(g))issue='Bring overdue payments up to date first.';
  else if(careerDays(g)<p.required||g.shop.sales<p.traded||g.reputation<p.standing||net<p.surplus)
    issue='The supplier asks for 90 days in business, 12 counter sales in units, 12 reputation and $200 left after operating costs and unpaid stock.';
  else if(source&&openBills(g).some(r=>r.vendor===source))issue='Settle the current bill with this supplier first.';
  else if(price<p.min&&source)issue='At least $10 of goods must remain after store credit.';
  else if(price>left)issue='The goods exceed the available supplier limit.';
  return {limit,used,left,net,issue};
}
const label=(id,k)=>'Supplier '+k+' #'+id;
const supplierEmail=r=>r.vendor==='mill'?'desk@mill.example':'orders@cooperative.example';
function trim(b){
  if(b.rows.length<=policy.keep)return;
  let i=b.rows.length-1;
  while(i>=0&&balanceOf(b.rows[i])>0)i--;
  check(i>=0,'No space for a new supplier bill.');
  const [r]=b.rows.splice(i,1);
  b.carry[0]++;b.carry[1]+=amountBilled(r);
  b.carry[2]+=r.late.length;b.carry[3]+=Number(revised(r));
}
export function invoiceLot(g,lot,credit){
  const net=lot.cost*lot.qty-credit,b=g.vendorBook;
  const offer=supplierOffer(g,lot.vendor,net);check(!offer.issue,offer.issue);
  const r={
    id:id(g),lot:lot.id,vendor:lot.vendor,key:lot.key,qty:lot.qty,unit:lot.cost,credit,
    issued:careerDays(g),freight:0,payments:[],late:[]
  };
  r.freight=cash(g,-500,label(r.id,'freight')).id;
  b.rows.unshift(r);b.issued++;b.total+=net;trim(b);
  message(g,supplierEmail(r),'Supplier invoice posted',
    'Your freight is paid. Review the balance and due date in Business desk. Invoices stay due if stock is sold or returned for a voucher.');
  log(g,'Stock ordered on terms. The unpaid bill appears in the cash calendar.',null,'shop');
  return r;
}

export function billPlan(g,ref){
  const r=list(g).find(b=>b.id===Number(ref));
  check(r&&balanceOf(r)>0,'Choose an unpaid supplier invoice.');
  const left=balanceOf(r),remaining=dueIn(g,r),now=Math.ceil(left/2);
  const issue=revised(r)?'This invoice already has a payment arrangement.':
    remaining>policy.before?'Negotiations open seven days before the due date.':
    remaining< -policy.after?'The negotiation window has closed. Full payment is still available.':
    g.loan?.missed||g.staff.arrears?'Resolve missed bank payments and overdue wages before requesting an extension.':'';
  return {r,left,remaining,now,later:left-now,until:dueDay(g,r)+policy.extend,issue};
}
function pay(g,r,kind,cents){
  const paid=cash(g,-cents,label(r.id,kind));
  r.payments.push({tx:paid.id,age:careerDays(g),cents,kind});
  g.vendorBook.paid+=cents;
  if(kind==='split')g.vendorBook.revised++;
}
export function billAction(g,a){
  if(a.key==='pause'){
    g.vendorBook.stop=!g.vendorBook.stop;
    return g.vendorBook.stop?'Supplier stops on.':'Supplier stops off.';
  }
  const q=billPlan(g,a.id);
  if(a.key==='split'){
    check(!q.issue,q.issue);
    pay(g,q.r,'split',q.now);
    message(g,supplierEmail(q.r),'Payment plan accepted',
      'Half is paid. The remainder falls due 14 days after the original date. Review the cash calendar for the revised total and date.');
    return 'Payment plan accepted. The balance remains due.';
  }
  check(a.key==='pay','Choose a supplier action.');
  pay(g,q.r,'pay',q.left);return 'Supplier invoice paid in full.';
}

// The game collects dated receivables and handles payroll, rent and any
// bank installment before supplier invoices. Later sales cannot be assumed.
export function serviceBills(g){
  for(const r of openBills(g)){
    const due=dueIn(g,r);
    if(due===policy.warning)log(g,'Supplier bill in three days. Check the cash calendar.',null,'shop');
    if(due!==0||r.late.some(v=>v.age===careerDays(g)))continue;
    const cents=balanceOf(r);
    if(g.cash>=cents||g.infinite){
      pay(g,r,'auto',cents);
      log(g,'Supplier invoice paid on schedule.',null,'shop');
    }else{
      r.late.push({id:id(g),age:careerDays(g)});g.vendorBook.missed++;
      g.reputation=Math.max(0,g.reputation-2);
      log(g,'Supplier payment missed. New orders there are on hold. Review the cash calendar.',null,'warning');
      message(g,supplierEmail(r),'Supplier payment overdue',
        'There was too little cash on the due date. No money moved. Settle the balance manually or check for a payment plan in Business desk.');
    }
  }
}

export function verifyBills(g,unique){
  const b=g.vendorBook,today=careerDays(g);
  const valid=ok=>check(ok,'Supplier invoices do not reconcile.');
  const natural=(n,max=1e13)=>valid(Number.isSafeInteger(n)&&n>=0&&n<=max);
  const shape=(x,keys)=>valid(x&&typeof x==='object'&&!Array.isArray(x)&&
    Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)));
  shape(b,['stop','issued','total','paid','missed','revised','carry','opening','rows']);
  valid(typeof b.stop==='boolean'&&Array.isArray(b.carry)&&b.carry.length===4);
  for(const n of [...b.carry,b.total,b.paid,b.missed,b.revised,b.opening])natural(n);
  natural(b.issued,g.serial);
  valid(Array.isArray(b.rows)&&b.rows.length===Math.min(b.issued,policy.keep));
  valid(!b.issued||(g.sideTrade&&g.shop.open&&!g.strict));
  const [retained,spent,priorLate,priorSplit]=b.carry;
  valid(retained+b.rows.length===b.issued&&priorSplit<=retained&&priorLate<=retained+priorSplit);
  valid(spent>=retained*policy.min&&spent<=retained*policy.max&&b.opening<=policy.max);
  // Unpaid orders move from one year into the next. Annual adjustments
  // must telescope back to the amount remembered at the last close.
  let pending=0;
  for(const a of [...g.annual].reverse()){
    pending+=a.stockChange??0;natural(pending,policy.max);
  }
  valid(pending===b.opening&&pending<=b.total);
  let paid=spent,total=spent,late=priorLate,changed=priorSplit,last=g.serial+1,lastAge=today;
  const refs=new Set(),providers=new Set();
  function match(ref,after,amount,caption){
    natural(ref,g.serial);valid(ref>after&&!refs.has(ref));refs.add(ref);
    const row=g.ledger.find(e=>e.id===ref);
    if(row)valid(row.cents===-amount&&row.text===caption&&row.type==='expense');
    else valid(g.ledger.length===850&&ref<g.ledger.at(-1).id);
  }
  for(const r of b.rows){
    shape(r,['id','lot','vendor','key','qty','unit','credit','issued','freight','payments','late']);
    unique(r);valid(r.id<last&&r.lot===r.id-1&&r.lot>0);last=r.id;
    valid(Object.hasOwn(STOCK,r.key)&&['coop','mill'].includes(r.vendor));
    natural(r.issued,lastAge);valid(r.issued>=policy.required);lastAge=r.issued;
    natural(r.qty,100);natural(r.unit,100000);natural(r.credit);
    const base=STOCK[r.key][1]*VENDORS[r.vendor][1]*(r.qty>=10?.93:1);
    valid(r.qty>0&&r.unit>=Math.round(base*.93)&&r.unit<=Math.round(base*1.07));
    const value=amountBilled(r);valid(value>=policy.min&&value<=policy.max);total+=value;
    const lot=g.shop.stock.find(o=>o.id===r.lot);
    if(lot)valid(lot.vendor===r.vendor&&lot.key===r.key&&lot.cost===r.unit&&lot.qty<=r.qty);
    match(r.freight,r.id,500,label(r.id,'freight'));
    valid(Array.isArray(r.late)&&r.late.length<=2&&Array.isArray(r.payments)&&r.payments.length<=2);
    let due=r.issued+policy.days,left=value,previous=r.freight,age=r.issued;
    const missed=[];
    for(const p of r.payments){
      shape(p,['age','kind','tx','cents']);
      natural(p.age,today);natural(p.cents,value);
      valid(p.age>=age&&p.cents>0&&left>0&&['pay','split','auto'].includes(p.kind));
      if(p.kind==='auto')valid(p.age===due);
      else if(p.age>=due)missed.push({due,after:previous,before:p.tx});
      if(p.kind==='split'){
        valid(left===value&&p.age>=due-policy.before&&p.age<=due+policy.after&&p.cents===Math.ceil(value/2));
        due+=policy.extend;changed++;
      }else valid(p.cents===left);
      match(p.tx,previous,p.cents,label(r.id,p.kind));
      previous=p.tx;age=p.age;left-=p.cents;paid+=p.cents;
    }
    if(left){
      valid(!providers.has(r.vendor));providers.add(r.vendor);
      if(today>=due)missed.push({due,after:previous,before:g.serial+1});
    }
    valid(r.late.length===missed.length);
    r.late.forEach((v,i)=>{
      shape(v,['id','age']);unique(v);
      const entry=missed[i];valid(v.id>entry.after&&v.id<entry.before&&v.age===entry.due);late++;
    });
  }
  valid(total===b.total&&paid===b.paid&&late===b.missed&&changed===b.revised&&paid<=total);
  valid(total-paid<=policy.max&&sum(openBills(g).map(balanceOf))===total-paid);
  // Only the last 32 orders retain itemized receipts. Before the first
  // relocation into the carry there can be no orphaned cash records.
  if(!retained)for(const e of g.ledger)if(/^Supplier (freight|split|auto|pay) #\d+$/.test(e.text))valid(refs.has(e.id));
}

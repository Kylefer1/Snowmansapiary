import {STOCK,VENDORS} from './data.js?v=1-23-2';
import {amount,choice,clamp,check,stamp,dollars,careerDays} from './core.js?v=1-23-2';
import {button as b,box,row,line,list,tag,fold,select,hint,esc,nav} from './ui.js?v=1-23-2';
import {lessonLink} from './reader.js?v=1-23-2';
import {serviceDebt,serviceReserve} from './counter-service.js?v=1-23-2';
import {tradeQuote} from './business.js?v=1-23-2';
import {receivable} from './buyers.js?v=1-23-2';
import {project,categories} from './cash-plan.js?v=1-23-2';
import {policy,amountBilled,balanceOf,openBills,dueDay,overdue,revised,supplierOffer,
  billPlan,operatingAfterOrders,settlementMessage,outstanding} from './supplier-bills.js?v=1-23-2';

const title=t=>'<span>'+esc(t)+'</span>';
const money=c=>'<strong class="'+(c<0?'debit':c>0?'credit':'')+'">'+dollars(c)+'</strong>';
const both=(a,b)=>'<div class="budgetGrid"><div>'+a+'</div><div>'+b+'</div></div>';
const supplier=k=>VENDORS[k][0];
const read=()=>lessonLink('terms');
const keyButton=(key,v,txt,on)=>b('budgetControl',txt,key,on?'active':'',
  'data-value="'+esc(v)+'"'+(typeof on==='boolean'?' aria-pressed="'+on+'"':''));
const act=(key,r,txt,style='')=>b('vendorBill',txt,key,style,'data-id="'+r.id+'"');

export function budgetStart(){
  return {days:30,late:false,preview:0,mark:-1};
}
export function budgetChange(g,u,k,value){
  const v=u.budget??=budgetStart();
  if(k==='days')v.days=choice(Number(value),[30,60,90]);
  if(k==='late')v.late=!!amount(value,0,1);
  if(k==='mark'){v.mark=amount(value,0,v.days);return}
  if(k==='preview'){
    const n=amount(value,0,g.serial);
    if(n){const q=billPlan(g,n);check(!q.issue,q.issue)}
    v.preview=n;
  }
  v.mark=-1;
}
export function supplierReminder(g,u){
  if(g.retired||!outstanding(g)||u.page==='office'&&u.section==='budget')return '';
  const r=openBills(g)[0],left=dueDay(g,r)-g.day;
  if(left>policy.warning)return '';
  return '<div class="serviceAlert billReminder"><strong>'+
    title(left>0?'Upcoming supplier payment':'Past due at supplier')+' · '+supplier(r.vendor)+
    ' · '+dollars(balanceOf(r))+'</strong>'+b('cashDesk','Cash calendar')+'</div>';
}
export function termsNote(g){
  return list([['Supplier bills',dollars(outstanding(g))],['After unpaid orders',dollars(operatingAfterOrders(g))]])+
    hint('The cash ledger posts expenses when paid. After unpaid orders also subtracts the unpaid price of ordered stock. A payment moves that cost into the ledger once.')+
    row(b('cashDesk','Cash calendar'),read());
}
const unavailable=(g,key,vendor,qty)=>{
  const q=tradeQuote(g,key,vendor,qty),price=q.goods-q.credit;
  const offer=supplierOffer(g,vendor,price);
  const common=overdue(g,vendor)?settlementMessage:g.shop.stock.length>=70?'Open a counter with free inventory space.':'';
  return {...q,price,offer,common};
};
function orderDetails(g,a){
  const qty=Number(a.qty);
  if(!Number.isInteger(qty)||qty<1||qty>100)return hint('Choose 1 to 100 units.');
  const q=unavailable(g,a.key,a.vendor,qty),later=a.payment==='terms';
  const warning=q.common||(later?q.offer.issue:'');
  const now=later?500:q.charge;
  return list([['Stock price',dollars(q.goods)],['Return voucher',dollars(q.credit)],
    ['With freight today',dollars(now)],['Bill in 30 days',dollars(later?q.price:0)]])+
    (warning?hint(warning,true):g.cash<now&&!g.infinite?hint('Cash on hand is too low for the initial charge.',true):
    later?line('Due in full',stamp(g.day+policy.days,true)+' · '+dollars(q.price))+
      hint('A return earns a voucher for another order. It does not cancel a bill.'):
    line('After the order',dollars(g.infinite?g.cash:g.cash-now)));
}
export function paymentInput(g){
  return select('payment','Payment terms',{cash:'Pay in full now',terms:'Net 30 • request supplier credit'},'cash')+
    '<div class="orderBudget" role="status">'+orderDetails(g,{key:'frame',vendor:'coop',qty:5,payment:'cash'})+'</div>';
}
export function updateOrder(g,form,a){
  form.querySelector('.orderBudget').innerHTML=orderDetails(g,a);
}
export function deferredQuote(g,a){
  const q=unavailable(g,a.key,a.vendor,Number(a.qty));
  check(!q.common,q.common);check(!q.offer.issue,q.offer.issue);
  return ['Buy on supplier credit?',supplier(a.vendor)+' • '+Number(a.qty)+' × '+STOCK[a.key][0]+
    '. Pay $5 freight now. After '+dollars(q.credit)+' in vouchers, pay '+dollars(q.price)+' on '+stamp(g.day+policy.days,true)+
    '. The game tries once on that date. A missed bill puts new orders there on hold.','Accept terms'];
}
export function paymentQuestion(g,a){
  const q=billPlan(g,a.id);
  if(a.key==='split'){
    check(!q.issue,q.issue);
    return ['Accept a two-part payment?',dollars(q.now)+' now. '+dollars(q.later)+' on '+stamp(q.until,true)+
      '. One extension with no fee or forgiveness. Existing missed payments remain on file.','Accept and pay'];
  }
  return ['Pay the remaining balance?',supplier(q.r.vendor)+' • #'+q.r.id+' • '+dollars(q.left)+
    '. This removes the scheduled payment. No inventory changes.','Pay supplier'];
}

function paidLine(p){
  const k=p.kind==='split'?'First half paid':p.kind==='auto'?'Paid on schedule':'Paid manually';
  return line(k,dollars(p.cents)+' · '+title('Business day')+' '+p.age+' · #'+p.tx);
}
function billCard(g,r,preview){
  const q=billPlan(g,r.id);
  const trade=title(supplier(r.vendor))+' · #'+r.id;
  const header=tag(q.remaining<=0?'Overdue':revised(r)?'Second payment':'Net 30')+
    line(trade,STOCK[r.key][0]+' × '+r.qty+' · '+title('Lot')+' #'+r.lot)+
    list([['Goods less vouchers',dollars(amountBilled(r))],['Freight paid',dollars(500)+' · #'+r.freight],
    ['Still owed',dollars(q.left)],['Payment date',stamp(dueDay(g,r),true)]]);
  const arrange=q.issue?hint(q.issue):line('Two payments by agreement',
    title('Pay now')+' '+dollars(q.now)+' · '+title('Then')+' '+dollars(q.later)+' · '+title(stamp(q.until,true)))+
    hint('The supplier will take half today and move the rest 14 days beyond the original date. No fee. Nothing is forgiven.')+
    row(keyButton('preview',preview===r.id?0:r.id,preview===r.id?'End preview':'Preview two payments',preview===r.id),
      act('split',r,'Review agreement'));
  return '<article class="card supplierBill" data-invoice="'+r.id+'">'+header+
    r.payments.map(paidLine).join('')+
    (q.remaining<=0?hint('Payment failed. Settle manually. The supplier is holding new orders until the overdue amount is resolved.',true):
      hint('Payment is automatic on the due date. The ledger needs enough cash for the whole balance.'))+
    row(act('pay',r,'Pay now • '+dollars(q.left),'primary'))+
    (g.cash<q.left&&!g.infinite?hint('There is too little cash to pay the full amount now.',true):'')+
    '<hr>'+arrange+'</article>';
}
function statement(g){
  const h=g.vendorBook;
  const cleared=h.rows.filter(r=>!balanceOf(r));
  return box('Supplier history',list([['Goods billed',dollars(h.total)],['Goods paid',dollars(h.paid)],
      ['Payment plans',h.revised],['Missed dates',h.missed]])+
    hint('Includes settled orders. Balances exclude freight and the payments already made. The latest 32 bills include any that remain open.')+
    cleared.map(r=>fold('#'+r.id+' · '+title(supplier(r.vendor))+' · '+dollars(amountBilled(r)),
      line('Order',title(STOCK[r.key][0])+' × '+r.qty+' · '+title('Lot')+' #'+r.lot)+
      line('Freight paid',dollars(500)+' · #'+r.freight)+r.payments.map(paidLine).join('')+
      (r.late.length?line('Missed dates',r.late.length):''))).join(''));
}
function termsCard(g){
  const q=supplierOffer(g);
  return box('Supplier terms',
    hint(q.issue||'The co-op and mill can each carry one bill. The surplus dealer takes payment up front.')+
    (!q.issue?list([['Combined limit',dollars(q.limit)],['Available today',dollars(q.left)]]):'')+
    hint('Default orders and standing orders pay at checkout. Credit is optional. Freight is always paid up front. Supplier vouchers apply to future goods and cannot pay an existing invoice.')+
    fold('How the limit works',
      hint('The simulated lender checks operating cash after ordered stock, sales history and reputation. The limit is the lowest of $1,200, $4 per unit sold and half the remaining operating surplus rounded down to dollars. Outstanding bills use that limit. A smaller order may fit.')+
      hint('A missed date costs two reputation. The negotiation window runs from seven game days before the due date through seven days after. An accepted plan can be used only once per bill.')+
      list([['Business day',careerDays(g)],['Units sold',g.shop.sales],['Reputation',g.reputation],['After unpaid orders',dollars(q.net)]]))+
    (!g.retired?row(b('reviewShop','Equipment shop'),b('vendorBill',g.vendorBook.stop?'Stop before bills • On':'Stop before bills • Off','pause',g.vendorBook.stop?'active':'','aria-pressed="'+g.vendorBook.stop+'"')):'')+
    hint('When enabled, normal time stops three game days before a supplier payment. Real time also enters vacation. Developer steps can skip this stop.'));
}

// The chart compares closing cash after each dated item. Event rows
// expose the exact unrounded cent values without requiring a pointer.
function cashGraph(a,b,mark){
  const series=b?[a,b]:[a],days=a.daily.length-1;
  const totals=series.flatMap(r=>[r.start,...r.daily.map(t=>t.end)]);
  const high=Math.max(100,...totals),low=Math.min(0,...totals);
  const x=i=>8+338*i/days,y=n=>10+119*(high-n)/(high-low);
  const lines=series.map((r,i)=>{
    const steps=r.daily.map((t,j)=>'H'+x(j)+'V'+y(t.end)).join('');
    const pts=r.daily.map((t,j)=>t.items.length||j===mark?
      '<circle cx="'+x(j)+'" cy="'+y(t.end)+'" r="'+(j===mark?5:2.5)+'"/>':'').join('');
    return `<g class="budgetTrace${i}"><path d="M8 ${y(r.start)}${steps}" stroke-width="${i?2.4:3}" fill="none" ${i?'stroke-dasharray="6 4"':''}/>${pts}</g>`;
  }).join('');
  return `<div class="budgetFigure"><div class="budgetScale" aria-hidden="true"><span>${dollars(high)}</span><span>${dollars(low)}</span></div>
    <svg class="budgetChart" viewBox="0 0 354 165" aria-hidden="true">
    <rect x="8" y="${y(0)}" width="338" height="${129-y(0)}" fill="var(--red)" opacity=".1"/>
    <path d="M8 10H346M8 129H346" stroke="var(--line)"/>
    <path d="M8 ${y(0)}H346" stroke="currentColor" stroke-dasharray="1 2"/>
    ${[0,.2,.4,.6,.8,1].map(v=>`<text x="${x(v*days)}" text-anchor="middle" y="154" font-size="15" fill="currentColor">${v*days}</text>`).join('')}
    <path d="M${x(mark)} 5V132" stroke="currentColor" stroke-dasharray="2 3"/>${lines}
  </svg></div>`;
}
function item(e){
  return line(title(categories[e.type])+(e.ref?' #'+e.ref:''),e.title?title(e.title):'',money(e.cents));
}
function group(t){
  return '<div class="budgetItem">'+t.items.map(item).join('')+
    line('Balance after payments',title(stamp(t.day,true)),money(t.end))+'</div>';
}
function timeline(g,v,plan,current){
  const days=v.days,a=plan.daily;
  const defaultDay=plan.shortDay??a.find(t=>t.items.length)?.day??g.day;
  const index=v.mark<0?defaultDay-g.day:clamp(v.mark,0,days);
  const t=a[index],changed=current!==null;
  const steps=[...new Set([0,...a.map((r,i)=>r.items.length?i:0),days])];
  const previous=steps.filter(i=>i<index).at(-1)??days;
  const following=steps.find(i=>i>index)??0;
  const mark=(d,txt,n)=>b('budgetControl',txt,'mark','','data-id="'+n+'" data-value="'+d+'"');
  return box('When the money moves',
    '<div class="budgetAxis">'+title('Days from today')+' · '+title('Closing cash')+'</div>'+
    cashGraph(current||plan,changed?plan:null,index)+
    '<div class="budgetKey" role="status">'+
      '<div>'+title('Scheduled')+' '+money((current||plan).daily[index].end)+'</div>'+
      (changed?'<div>'+title('Preview')+' '+money(t.end)+'</div>':'')+'</div>'+
    hint('The dotted horizontal line is zero. A dip below zero shows how much the business would need to make every payment. No overdraft is available.')+
    row(mark(previous,'Earlier date','prev'),mark(following,'Later date','next'),
      mark(plan.lowDay-g.day,'Lowest balance','low'))+
    '<div class="budgetDay" role="status"><h4>'+title(stamp(t.day,true))+' · '+title(changed?'Preview':'Scheduled')+'</h4>'+
    (t.items.length?group(t):hint('No scheduled payment at this point.'))+'</div>'+
    fold('All scheduled dates',hint('Dates and totals here follow the selected preview.')+
      (plan.events.length?a.filter(t=>t.items.length).map(group).join(''):hint('No scheduled payments in this period.'))),
    'budgetPlot');
}
function totals(p){
  return list([['Opening cash',dollars(p.start)],['Expected receipts',dollars(p.income)],['Planned payments',dollars(p.outgo)],
      ['Closing cash',money(p.end)],['Lowest balance',money(p.low)],['Date of low',stamp(p.lowDay,true)]])+
    (p.shortDay===null?hint('The listed payments fit. Leave room for unplanned costs.'):
    line('First shortfall',stamp(p.shortDay,true),money(p.daily[p.shortDay-p.daily[0].day].end))+
      hint('The closing balance alone misses the timing of this shortage. Check the dates before taking on a new bill.',true));
}
function comparison(state){
  return row(...[30,60,90].map(n=>keyButton('days',n,n+' '+title('days'),state.days===n)))+
    row(keyButton('late',0,'As invoiced',!state.late),keyButton('late',1,'Receipts 14 days later',state.late));
}

function scope(g){
  return fold('What is included?',hint('The budget counts delivered orders with unpaid invoices, current payroll, rent, property bills, scheduled loan installments and supplier balances. It sets overdue bills aside today. Paying them may still require action.')+
    hint('The schedule assumes all bills are paid in full when due. A later sale, an unshipped delivery or an unaccepted loan cannot fund a day in this forecast. New purchases, future freight, renewals, taxes beyond the listed property costs and changing work shifts can alter it.')+
    hint('Customer claims and warranty estimates are separate uncertainties. A repair can cost less than a refund. Standing orders still need cash when placed.')+
    list([['Customers owe',dollars(receivable(g))],['Owed to suppliers',dollars(outstanding(g))],['Open claims',dollars(serviceDebt(g))],['Warranty reserve estimate',dollars(serviceReserve(g))]]));
}
export function cashCalendar(g,u){
  const state={...budgetStart(),...u.budget};
  if(g.retired)return box('Career closed',hint('The cash calendar covers active careers only. The ledger retains the final balances.'))+statement(g);
  const pending=openBills(g);
  const candidate=pending.find(r=>r.id===state.preview);
  if(!candidate||billPlan(g,candidate.id).issue)state.preview=0;
  const changed=state.late||state.preview>0;
  const plan=project(g,state.days,state.late,state.preview);
  const fixed=changed?project(g,state.days):null;
  const intro='<section class="card budgetTop">'+
    '<div class="budgetHeader"><h3>Cash calendar</h3>'+tag(changed?'Preview only':'Current agreements')+'</div>'+
    hint('Start with the cash on hand. Compare a late receipt or a possible agreement. Previewing changes no due dates, prices, stock or cash.')+
    comparison(state)+
    (state.late&&!receivable(g)?hint('There are no unpaid customer invoices to move.'):'')+
    (state.preview?line('Two-payment preview',title('Supplier invoice')+' #'+state.preview,keyButton('preview',0,'End preview')):'')+
    '<div class="budgetTotals" role="status">'+totals(plan)+'</div>'+scope(g)+row(read(),nav('market','Market'))+'</section>';
  const bills=box('Bills to suppliers',pending.length?
    hint('Only Pay now or an accepted agreement changes the actual balance. The dates below always show the signed terms.'):
    hint('No unpaid supplier invoices. Buy stock at the equipment counter or compare the examples in the library.'))+
    pending.map(r=>billCard(g,r,state.preview)).join('');
  return '<section class="cashCalendar">'+both(intro,timeline(g,state,plan,fixed))+
    both(bills+termsCard(g),statement(g))+'</section>';
}

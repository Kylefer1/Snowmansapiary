import {activeDeal,agreementPlan,buyers,currentRate,deliveryLimit,receivable,shipPlan} from './buyers.js?v=1-23-4';
import {storedOz} from './lots.js?v=1-23-4';
import {dollars,stamp,weight,check,countLabel} from './core.js?v=1-23-4';
import {button as b,row,tag,line,fold,box,form,number,tick,list,hint,nav,sub} from './ui.js?v=1-23-4';

const linePrice=(s,cents)=>line(s,dollars(cents));
const windowText=d=>stamp(d.opens,true)+' – '+stamp(d.until,true);
const details=(k,q)=>buyers[k].name+' • '+q.n+' lb · '+dollars(q.gross)+' gross. '+
  dollars(q.fee)+' freight now. '+countLabel(q.work,'work hour')+'. '+
  (buyers[k].delay?'Payment due '+stamp(q.due,true)+'.':'Paid on delivery.')+
  ' Margin after freight and lot costs • '+dollars(q.margin)+'.';
const contractText=(k,q,auto)=>{
  const cfg=buyers[k];
  return cfg.name+' • '+cfg.drops+' × '+q.qty+' lb, '+q.total+' lb total. First window '+windowText(q)+'. '+
    dollars(q.gross)+' per delivery, paid '+countLabel(cfg.delay,'game day')+' later. '+
    (auto?'Staff can send the open lot and pay freight automatically.':'You handle each load.')+
    ' A miss costs six reputation. Two misses end the agreement. A pre-change copy will be kept.';
};
export function deliveryQuestion(g,a){
  if(a.type==='agreement'){
    const q=agreementPlan(g,a.key,a.qty,a.auto);check(!q.issue,q.issue);
    return ['Sign a supply agreement?',contractText(a.key,q,a.auto),'Sign agreement'];
  }
  if(a.type==='wholesale'||a.task==='ship'){
    const q=shipPlan(g,a.key,a.qty);check(!q.issue,q.issue);
    return ['Send honey?',details(a.key,q),'Send load'];
  }
  const d=activeDeal(g,a.key);check(d&&d.id===+a.id,'This agreement is no longer active.');
  if(a.task==='cover')return d.auto?['Stop crew cover?','Remaining deliveries become your responsibility.','Take over']:
    ['Assign the crew?',buyers[d.key].name+' • '+d.qty+' lb per trip. Staff will use the open tank and charge freight as soon as a load is ready in its window.','Assign crew'];
  if(a.task==='cancel')return ['End this agreement?','Lose four reputation. Payments for completed loads still arrive.','Cancel agreement'];
  return ['Extend once for $15?','Move this deadline and all later windows back by seven game days. No extra delivery is added.','Extend deadline'];
}
function summary(g,key,qty,auto){
  const cfg=buyers[key];
  if(cfg.drops){
    const q=agreementPlan(g,key,qty,auto);
    return list([['Total commitment',q.total+' lb'],['Gross per load',dollars(q.gross)],['Freight per load',dollars(q.freight)],['Work per load',q.work+' h']])+
      hint('First delivery window')+hint(windowText(q))+
      (q.issue?hint(q.issue,true):hint('Allow one hour to sign. Each delivery uses the open tank.'));
  }
  const q=shipPlan(g,key,qty);
  return list([['Gross',dollars(q.gross)],['Freight',dollars(q.fee)],['Work hours',q.work],['Margin',q.issue?'—':dollars(q.margin)]])+
    (q.issue?hint(q.issue,true):hint('Freight and lot costs included. Paid on delivery.'));
}
export function updateBuyer(g,form,a){
  const output=form.querySelector('[data-quote]');
  if(output)output.innerHTML=form.checkValidity()?summary(g,a.key,a.qty,a.auto):hint('Enter a quantity within the buyer’s range.');
}
function buyerCard(g,k){
  const cfg=buyers[k],d=activeDeal(g,k),max=deliveryLimit(g,k);
  const price=d?.rate??currentRate(g,k);
  const terms=tag(dollars(price)+' / lb')+' '+tag('Score '+cfg.floor+'+')+
    hint(({corner:'Up to one load per seven game days. A small local order earns a higher rate.',
      pool:'One load per game day. The co-op quote changes weekly. A truck raises capacity to 2,000 lb.',
      bakery:'Three deliveries, 14 days apart. Each pays seven game days later.',
      pantry:'Four deliveries, 21 days apart. Each pays 14 game days later. Keep the trade name, packing house and truck.'})[k]);
  if(d){
    const action=(task,title,kind='')=>b('contract',title,k,kind,`data-id="${d.id}" data-value="${task}"`);
    const q=shipPlan(g,k,d.qty);
    return box(cfg.name,terms+tag('Agreement #'+d.id,'gold')+
      list([['Per load',d.qty+' lb'],['Completed',(d.round-d.missed)+' / '+cfg.drops],['Missed',d.missed],['Cover',d.auto?'Crew':'Keeper']])+
      hint(windowText(d))+hint('Freight now • '+dollars(q.fee)+' · '+q.work+' h')+
      (q.issue?hint(q.issue,true):hint('Ready to ship.'))+(d.auto&&d.warning?line('Last crew report',d.warning):'')+
      row(action('ship','Send this load','primary'),action('cover',d.auto?'Stop cover':'Assign crew'))+
      fold('Change this agreement',hint('One extension adds seven days. Cancellation costs four reputation.')+
        row(d.extended?tag('Extension used'):action('extend','Extend • $15'),action('cancel','End agreement','danger'))));
  }
  const qty=number('qty','Pounds per load',cfg.min,cfg.min,max);
  return box(cfg.name,terms+hint(cfg.min+'–'+max+' lb')+
    form(cfg.drops?'agreement':'wholesale',qty+(cfg.drops?tick('auto','Assign a paid crew to ship automatically'):'')+
      '<div data-quote role="status">'+summary(g,k,cfg.min,false)+'</div>',cfg.drops?'Review agreement':'Review load',k));
}
function invoices(g){
  const rows=g.wholesaleLog||[];
  const render=r=>fold('#'+r.id+' · '+buyers[r.key].name+' · '+dollars(r.gross),
    hint('Lot #'+r.lot+' · '+r.qty+' lb · '+r.score+' / 100')+hint(stamp(r.day,true)+(r.crew?' · Crew':''))+
    (r.testLate?hint('Developer test. Payment delayed by 14 days.'):'')+
    linePrice('Lot cost',r.cost)+linePrice('Freight',r.freight)+linePrice('Margin',r.margin)+
    (r.payment?line('Paid',stamp(r.paid,true)+' · #'+r.payment):line('Payment due',stamp(r.due,true))));
  return box('Delivery receipts',hint('The ledger books sales when paid. Unpaid invoices count as assets. Margin excludes payroll and fixed overhead.')+
    (rows.length?rows.filter(r=>!r.payment).map(render).join('')+rows.filter(r=>r.payment).map(render).join(''):hint('No deliveries yet.')));
}
export function buyerIntro(g){
  const accepted=g.agreements?.length||0;
  return box('Bulk contracts',hint('Sell 12 jars at the farmers market and reach 10 reputation to open wholesale. The local buyer pays $7.05 per pound for small orders.')+
    (accepted||receivable(g)?list([['Agreements',accepted],['Awaiting payment',dollars(receivable(g))]]):'')+
    sub('buyers','Compare buyers & deliveries','primary'));
}
export function buyerBoard(g){
  const summary=box('Available to ship',list([['Open tank',weight(g.bulk)],['Buyer score',g.bulk?g.quality+' / 100':'—'],['Stored apart',weight(storedOz(g))],['Awaiting payment',dollars(receivable(g))]])+
    hint('Only the open tank is available. Sealed lots stay put until you reopen them. Scores are fictional buying terms.')+
    nav('honey','Review stored lots'));
  const help=fold('Delivery schedule and crew',hint('Use the season calendar to plan. Time stops for a pending deadline. Vacation also pauses deliveries.')+
    hint('Staff can ship during a window if the open tank, cash and hours cover the order. Saturday market shifts come first. No deliveries occur outside the game.')+
    hint('Six reputation lost per missed load. Two misses end the agreement. There is no charge for an unshipped load.'));
  return '<section class="page"><p class="kicker">Market</p><h2>Wholesale buyers</h2>'+row(sub('home','Back to market'),nav('office','Business desk'))+
    '<div class="columns buyers"><div>'+summary+box('Agreements',help)+invoices(g)+'</div><div>'+buyerCard(g,'corner')+buyerCard(g,'pool')+'</div><div>'+buyerCard(g,'bakery')+buyerCard(g,'pantry')+'</div></div></section>';
}

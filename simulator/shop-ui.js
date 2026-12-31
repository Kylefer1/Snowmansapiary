import {STOCK,VENDORS} from './data.js?v=1-24-0';
import {check,choice,dollars,stamp,countLabel,sum} from './core.js?v=1-24-0';
import {shopQuote,tradeQuote,inventoryValue} from './business.js?v=1-24-0';
import {floors,policies,claims,stockPlan,readyUnits,bookValue,serviceChoices,serviceDebt,serviceReserve,shopCredit,canServe,atCapacity} from './counter-service.js?v=1-24-0';
import {button as b,tag,line,box,fold,form,select,number,tick,fields,hidden,row,list,hint} from './ui.js?v=1-24-0';

// Each symbol is drawn at a shelf-label scale. The grade tiles underneath
// count actual remaining items in this specific lot, including refits.
const shapes={
  frame:'M4 7h40M8 7v25h32V7M12 11v17h24V11ZM20 11v17m8 0V11M12 20h24',
  feeder:'M4 13l22-6 17 6-20 6zm0 0v13l19 7 20-7V13M23 19v14M15 11l18 5M8 19l9 3',
  box:'M5 10l19-6 19 6-20 7zM5 10v19l18 7 20-7V10M23 17v19m-12-18 7 3m10 0 9-3M5 24l18 7 20-7',
  veil:'M8 13C10 3 16 3 24 3s14 1 16 10M4 13h40M9 13l3 18q12 7 24 0l3-18M18 16v13m6-13v15m6-15v13M14 21h20m-19 5h18',
  tool:'M7 32 29 10l-1-6 11-1 3 4-7 6-7 2-9 9-3 10-6 2zM24 21l5-5M11 31l2-2',
  spinner:'M11 9q13-8 26 0v20q-13 6-26 0zM11 9q13 8 26 0M23 12V3h13v4M13 31l-2 5m24-5 2 5M24 26v7h4',
  scale:'M6 7h36v26H6zM12 12h16v14H12zM34 13h2m-2 6h2m-2 6h2M15 21l2-2 4 2 4-6'
};
const symbol=k=>' <svg class="shopArt" aria-hidden="true" viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="'+shapes[k]+'"/></svg>';
const supplier=k=>k==='workshop'?'Own workshop':VENDORS[k][0];
const worker=item=>item.staff?'Crew':'Owner';
const grade=v=>v<0?'Refit':v>=85?'Select':v>=60?'Regular':'Fault';
const faults={
  feeder:'The feeder leaks at the seam.',frame:'A joint has opened on this frame.',
  veil:'The seam is coming apart.',box:'The rim is too uneven for a close fit.',
  tool:'The handle is loose.',scale:'The display cuts out.',spinner:'The basket catches on one side.'
};
const jobs={repair:'Repair',replace:'Replace',refund:'Refund'};
const bench=(o,k,title,style='')=>form('bench',hidden('id',o.id),title,k,style);
const job=(c,k,title,style='')=>form('service',hidden('id',c.id),title,k,style);
const allStock=g=>sum(g.shop.stock.map(o=>o.qty));
const gradeText=p=>p.top+' select • '+p.acceptable+' regular • '+p.flawed+' faulty';
function lot(g,o,i){
  const p=stockPlan(g,o),n=readyUnits(g,o);
  const title=STOCK[o.key][0]+' × '+o.qty+' • #'+o.id;
  const info=hint(supplier(o.vendor)+' • '+dollars(o.cost)+' each • '+dollars(bookValue(o))+' on books');
  const price=form('price',hidden('id',o.id)+number('price','Retail • $',o.price/100,.25,1600,.01),'Update price','','');
  const status=p.available?(n?n+' ready':p.reviewed?'Held':'Needs grading'):'Due '+stamp(o.due);
  let work='';
  if(p.reviewed){
    const tiles=o.grades.map(v=>'<span class="score '+grade(v)+'" title="'+Math.abs(v)+'/100">'+(v<0?'↻':v>=85?'★':v<60?'×':'•')+'</span>').join('');
    work=hint(gradeText(p))+'<div class="gradeTiles" aria-hidden="true">'+tiles+'</div>'+
      hint(p.reworked+' refitted • '+p.held+' held • '+p.score+'/100 average')+
      (p.held?hint('The counter skips faulty units and any below the chosen grade. A refit ends supplier returns for that unit.'):'')+
      (p.flawed?hint(p.refund?'Return by '+stamp(p.returnBy,true)+' for supplier credit.':'No supplier return available.',!p.refund):'')+
      row(p.refund?bench(o,'return','Return '+p.flawed+' • '+dollars(p.refund)):'',
          p.bench?bench(o,'refit','Refit '+p.bench+' • '+dollars(p.cost)+' • '+p.time+' h'):'');
  }else{
    work=hint('Expected grade '+o.grade+' • '+(o.vendor==='workshop'?'Made in the workshop.':VENDORS[o.vendor][4]));
    if(p.available)work+=bench(o,'inspect','Check lot • '+p.inspect+' h','primary');
  }
  return fold('<span class="binHead">'+symbol(o.key)+'<span>'+title+'</span>'+tag(status,p.available&&!n?'warn':'')+'</span>',
    info+work+price,i<3||p.refund>0);
}
function tickets(g){
  const open=claims(g);
  if(!open.length)return '';
  // Limit the number of DOM controls without hiding the total or priority.
  const tickets=open.slice(0,8).map(c=>{
    const q=serviceChoices(g,c);
    const title=STOCK[c.key][0]+' • #'+c.id;
    return '<article class="ticket">'+line(title,'Receipt #'+c.receipt+' • '+policies[c.term]+' • '+floors[c.floor],
      tag(c.late?'Overdue':'Reply by '+stamp(q.due),'warn'))+
      hint(faults[c.key])+
      row(job(c,'repair','Repair • '+dollars(q.cost)+' • '+q.time+' h','primary'),
          q.replacement?job(c,'replace','Replace from #'+q.replacement+' • 1 h'):'',
          job(c,'refund','Refund '+dollars(c.price)+' • 1 h'))+
      (q.replacement?'':hint('A replacement needs a checked unit matching the original grade.'))+'</article>';
  });
  return box('Open claims • '+open.length,
    hint('Response time runs in game days. Late replies cost trust. Choose a repair, an exchange from your own stock or a full refund. Only one is needed.')+
    '<div class="ticketList">'+tickets.join('')+'</div>'+(open.length>8?hint('The eight oldest claims are shown first.'):''),
    'claimBoard');
}
function standards(g){
  const d=g.shop.service;
  return box('Shop standards',row(tag(floors[d?.floor||0]),tag(policies[d?.term||0]))+
    hint('The standard counter can sell unchecked lots. A hidden fault can cost a sale. Checked and select stock require grades of 60 and 85. Stronger promises attract buyers and can cost you later.')+
    fold('Change terms & crew cover',form('shopPolicy',
      select('floor','Minimum stock grade',floors,d?.floor||0)+select('term','Warranty on new sales',policies,d?.term||0)+
      tick('auto','Have counter staff grade lots and repair claims',d?.auto)+
      number('reserve','Keep in cash after staff repairs • $',(d?.reserve??5000)/100,0,1000000,.01)+
      hint('Warranties need a tested grade. Only new receipts change. Crew repairs use cash and paid hours before new sales. Set the team to Serve equipment counter in Land & team.'),
      'Review terms'))+
    (d?list([['Customer trust',d.trust+'/100'],['Covered items',d.active.length+'/600'],['Open claim value',dollars(serviceDebt(g))],['Transfer reserve',dollars(serviceReserve(g))]])+
       hint(d.auto?'Staff cover enabled. The crew never replaces or refunds automatically.':'Manual service. Check the calendar for response dates.'):
       hint('Check a lot or save terms to start keeping detailed receipts.')));
}

function receipt(r){
  const title='#'+r.id+' • '+stamp(r.day)+' • '+dollars(r.revenue);
  const lines=r.items.map(i=>line(STOCK[i.key][0]+' #'+i.lot+' × '+i.qty,dollars(i.price)+' each • '+i.refits+' refitted • '+i.returns+' written off')).join('');
  return fold(title,hint(worker(r)+' • '+floors[r.floor]+' • '+policies[r.term])+
    lines+list([['Units sold',r.units],['Visitors',r.customers],['Stock cost',dollars(r.cost)],['Gross margin',dollars(r.revenue-r.cost)]]));
}
function paperwork(g){
  const d=g.shop.service;
  if(!d)return '';
  const jobsLog=d.jobs.map(j=>line(worker(j)+' • '+jobs[j.method]+' #'+j.id,
    stamp(j.day)+' • '+STOCK[j.key][0]+' • '+dollars(j.price)+' • '+j.time+' h • '+(j.late?'Late':'On time')+' • '+j.receipt)).join('');
  const covered=d.active.filter(c=>c.opened===undefined).sort((a,b)=>a.issued+a.term-b.issued-b.term);
  const terms=covered.slice(0,12).map(c=>line(STOCK[c.key][0]+' #'+c.id,dollars(c.price)+' • '+floors[c.floor]+' • '+policies[c.term]+' • '+stamp(g.day+c.issued+c.term-d.days))).join('');
  return box('Receipts & service',
    fold('Counter receipts',hint('Gross margin subtracts the purchase cost of stock used, including any immediate write-offs. Check the ledger for freight, wages, rent and later claims. Up to 32 recent sessions.')+
      (d.receipts.map(receipt).join('')||hint('No receipts yet.')))+
    fold('Active warranties',hint('Next 12 expirations. The date is the last covered game day.')+(terms||hint('No unclaimed warranties.')))+
    fold('Closed claims',list([['Repaired',d.serviced],['Exchanged',d.replaced],['Refunded',d.refunded],['Cash spent on service & refits',dollars(d.serviceCost)]])+jobsLog)+
    fold('Stock reconciliation',list([['Initial stock & new lots',d.stockIn],['Units sold',g.shop.sales-d.startSales],['Returned to suppliers',d.returned],['Given in exchange',d.replaced],['Immediate losses',d.writtenOff],['On hand & in transit',allStock(g)]])+
      hint('Counts start when you first check stock or set terms. A refund leaves the failed item out of stock.')),'shopHistory');
}
function suppliers(g){
  const d=g.shop.service;
  return fold('Compare suppliers',Object.entries(VENDORS).map(([k,[title,,,quality,note]])=>{
    const score=d?.vendors[k],credit=d?.credits[k]||0;
    return line(title+' • '+dollars(credit)+' credit',note+' '+countLabel(VENDORS[k][2]+(g.difficulty==='realistic'?2:0),'day')+' shipping • '+quality+' expected.'+
      (score?' '+score.tested+' tested • '+score.premium+' select • '+score.faulty+' faulty.':''))+
      hint(dollars(shopQuote(g,'frame',k,1))+' per frame • '+dollars(shopQuote(g,'feeder',k,1))+' per feeder');
  }).join('')+hint('Supplier credit applies automatically to goods from the same supplier. You still pay freight. The history reflects your own inspections.'));
}
export function counterBoard(g,supplyForm){
  const sh=g.shop,d=sh.service,ready=sum(sh.stock.map(o=>readyUnits(g,o)));
  const info=sh.arrears?'Settle overdue rent before trading.':sh.last===g.day?'Already served today.':atCapacity(g)?'All 600 service places are in use. Resolve a claim, wait or pause new warranties.':!ready&&sh.stock.length?'Review arrival dates and check delivered stock.':'One counter shift per game day. Helpers can handle the shift.';
  const counter=box('Trade inventory',list([['Ready to sell',ready],['Inventory value',dollars(inventoryValue(g))],['Units sold',sh.sales],['Supplier credit',dollars(shopCredit(g))],['Rent due',dollars(sh.arrears)],['Reputation',g.reputation]])+
    hint(info,!!sh.arrears||atCapacity(g))+
    row(b('counter','Serve customers • 3 h','','primary',canServe(g)?'':'disabled'),b('craft','Build 5 frames • $10'))+
    (sh.arrears?b('settleShop','Pay overdue rent'):''));
  const lots=box('Lots & pricing',sh.stock.length?sh.stock.map((o,i)=>lot(g,o,i)).join(''):hint('Order stock or assemble a batch of frames.'),'stockBins');
  return tickets(g)+'<div class="columns counterGrid"><div>'+counter+standards(g)+paperwork(g)+'</div>'+lots+'<div>'+
    supplyForm+box('Purchase records',suppliers(g)+(d?list([['Credits earned',dollars(d.creditEarned)],['Applied to orders',dollars(d.creditUsed)]]):''))+'</div></div>';
}
export function orderNote(g,a){
  const q=tradeQuote(g,a.key,a.vendor,+a.qty);
  return [`Confirm ${dollars(q.charge)}?`,supplier(a.vendor)+' • '+countLabel(a.qty,'unit')+' × '+dollars(q.cost)+' • '+dollars(q.goods)+' goods, '+dollars(q.credit)+' credit and $5 freight. Only simulated funds will be used.','Place order'];
}
export function counterQuestion(g,a){
  if(a.type==='shopPolicy'){
    check(!+a.term||+a.floor,'Select a tested grade before offering a warranty.');
    return ['Change shop standards?',floors[choice(a.floor,floors)]+' • '+policies[choice(a.term,policies)]+'. Existing warranties keep their original promises. '+
      (a.auto?'Staff can grade and repair with a cash reserve of '+dollars(a.reserve)+'.':'Manual service.'),'Save terms'];
  }
  if(a.type==='bench'){
    const o=g.shop.stock.find(x=>x.id===+a.id);
    check(o,'Choose a delivered lot.');
    const p=stockPlan(g,o);
    if(a.key==='inspect')return null;
    if(a.key==='return')return ['Return '+countLabel(p.flawed,'unit')+'?',supplier(o.vendor)+' • '+dollars(p.refund)+' supplier credit. The faulty units leave your stock. Allow one hour.','Return items'];
    return ['Refit '+countLabel(p.bench,'unit')+'?',dollars(p.cost)+' • '+p.time+' h. Altered units lose supplier return rights.','Refit items'];
  }
  const c=claims(g).find(t=>t.id===+a.id);
  check(c,'That claim is already closed or unavailable.');
  const q=serviceChoices(g,c);
  const terms=a.key==='replace'?'One checked unit from lot #'+q.replacement+' • 1 h':a.key==='refund'?dollars(c.price)+' • 1 h':dollars(q.cost)+' • '+q.time+' h';
  return ['Close claim #'+c.id+'?',STOCK[c.key][0]+' • '+jobs[a.key]+' • '+terms+'. The original item stays out of inventory.','Close claim'];
}
export function warrantyBooks(g){
  return g.shop.service?fold('Equipment service',list([['Noncash supplier credit',dollars(shopCredit(g))],['Open claim value',dollars(serviceDebt(g))],['Transfer reserve',dollars(serviceReserve(g))]])+
    hint('Assets include supplier credit. Liabilities include open claims at full refund value. Close them before selling or retiring. The transfer reserve comes out of a buyout offer or is paid on retirement.')):'';
}

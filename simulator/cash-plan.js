// A read-only cash budget. It assumes every listed payment can be made
// on time. Below zero means a funding need, never an available overdraft.
import {SITES,VENDORS} from './data.js?v=1-23-1';
import {careerDays,choice,check,sum} from './core.js?v=1-23-1';
import {payroll,amortization} from './business.js?v=1-23-1';
import {buyers} from './buyers.js?v=1-23-1';
import {balanceOf,openBills,dueDay,billPlan} from './supplier-bills.js?v=1-23-1';

export const categories={
  deposit:'Customer payment',wages:'Payroll',rent:'Counter rent',site:'Property upkeep',
  overdue:'Overdue bills',interest:'Bank interest',loan:'Bank principal',
  goods:'Supplier invoice',share:'Payment now',later:'Revised payment'
};
export function commitments(g,horizon,slip=false,preview=0){
  const days=choice(horizon,[30,60,90]),last=g.day+days;
  const events=[];
  function add(day,type,cents,ref=0,title=''){
    if(!cents||day>last)return;
    events.push({day:Math.max(day,g.day),type,cents,ref,title});
  }
  if(!g.retired){
    // Already earned on a shipment or part of an active loan. Never count
    // an unshipped promise, the next harvest or an unaccepted loan offer.
    for(const r of g.wholesaleLog||[])if(!r.payment)
      add(r.due+(slip?14:0),'deposit',r.gross,r.id,buyers[r.key].name);
    add(g.day,'overdue',-g.staff.arrears,0,categories.wages);
    add(g.day,'overdue',-g.shop.arrears,0,categories.rent);
    for(const l of g.sites)add(g.day,'overdue',-l.arrears,0,SITES[l.key].name);
    const first=g.day+30-careerDays(g)%30;
    for(let d=first;d<=last;d+=30){
      add(d,'wages',-payroll(g));
      for(const l of g.sites)add(d,'site',-SITES[l.key].upkeep,0,SITES[l.key].name);
      if(g.shop.open)add(d,'rent',-1800);
    }
    if(g.loan)for(const q of amortization(g)){
      add(q.due,'interest',-q.interest,g.loan.id);
      add(q.due,'loan',-q.principal,g.loan.id);
    }
    for(const r of openBills(g)){
      const name=VENDORS[r.vendor][0],day=dueDay(g,r);
      if(r.id!==preview)add(day,day<=g.day?'overdue':'goods',-balanceOf(r),r.id,name);
      else{
        const q=billPlan(g,preview);
        check(!q.issue,q.issue);
        add(g.day,'share',-q.now,r.id,name);
        add(q.until,'later',-q.later,r.id,name);
      }
    }
  }
  return events.sort((a,b)=>a.day-b.day);
}
export function project(g,days=30,slip=false,preview=0){
  const events=commitments(g,days,slip,preview);
  let previous=g.cash,low=g.cash,lowDay=g.day,shortDay=null,pos=0;
  const daily=[];
  for(let day=g.day;day<=g.day+days;day++){
    const items=[];
    while(events[pos]?.day===day)items.push(events[pos++]);
    const end=previous+sum(items.map(e=>e.cents));
    if(end<low){low=end;lowDay=day}
    if(shortDay===null&&end<0)shortDay=day;
    daily.push({day,start:previous,end,items});
    previous=end;
  }
  const income=sum(events.filter(e=>e.cents>0).map(e=>e.cents));
  const outgo=-sum(events.filter(e=>e.cents<0).map(e=>e.cents))||0;
  return {start:g.cash,end:previous,income,outgo,low,lowDay,shortDay,events,daily};
}

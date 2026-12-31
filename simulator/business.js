import {shelfValue} from './frame-rack.js?v=1-23-4';
import {outstanding,overdue,invoiceLot,serviceBills,billAction,operatingAfterOrders,pastDues,settlementMessage} from './supplier-bills.js?v=1-23-4';
import {sendOn} from './scouts.js?v=1-23-4';
import {localSky} from './flora.js?v=1-23-4';
import {exteriorValue} from './gate-ecology.js?v=1-23-4';
import {intake,debitCredit,usedCredit,shopCredit,countedStock,deskAction,bookValue,retailDay,retailShift,
  claims,serviceDebt,serviceReserve,closeSupport,canServe,serve} from './counter-service.js?v=1-23-4';
import {receivable,runDeliveries} from './buyers.js?v=1-23-4';
import {resetGround,setLevel} from './ground.js?v=1-23-4';
import {drainResale} from './extraction.js?v=1-23-4';
import {giveBack} from './keeper.js?v=1-23-4';
import {SITES,GEAR,STOCK,VENDORS,PARTS} from './data.js?v=1-23-4';
import {acceptedOz} from './lots.js?v=1-23-4';
import {travel,careerDays,crewHours,marketIn,check,choice,amount,label,hive,site,roll,log,cash,hours,id,award,message,sum,dollars,weight,sky,stamp,countAt,active,land,profile,countLabel} from './core.js?v=1-23-4';
import {workers,brood,take,takeWorkerBrood,food,queenReady,lose,succession} from './colony.js?v=1-23-4';
import {attend} from './apiary.js?v=1-23-4';
import {jarOz,jarCount} from './honey.js?v=1-23-4';

export const conflict=name=>/clover bend|prairie sun|blue creek/i.test(name);
export const slug=g=>g.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,28)||'my-yard';
export const brandMail=g=>'hello@'+(g.web?.domain||slug(g)+'.example');
export const payroll=g=>g.staff.count*(8500+g.staff.level*1200);
export const capacity=crewHours;
export const inventoryValue=g=>sum(g.shop.stock.map(bookValue));
export const riskDiscount=g=>Math.min(.58,g.hives.filter(h=>h.dead||h.quarantine||h.rob).length/Math.max(1,g.hives.length)*.4+(g.staff.arrears?.18:0)+(g.loan?.missed?.12:0)+(overdue(g)?.08:0));
export function assets(g){
  const gear=sum(Object.keys(g.gear).map(k=>GEAR[k][1]*g.gear[k]));
  const bees=sum(g.hives.map(h=>(h.dead?0:9500)+exteriorValue(h)+(h.miteTray?450:0)+(h.drain?drainResale(h.drain):0)+sum(Object.entries(h.parts).map(([k,p])=>Math.floor(PARTS[k][1]*p.condition/150)))));
  const spares=sum(g.spares.map(p=>Math.floor(Math.min(PARTS[p.key][1],p.paid)*p.condition/205)));
  const landValue=sum(g.sites.filter(l=>l.key!=='orchard').map(l=>l.value));
  const packages=sum(g.packs.map(p=>p.unit*p.qty));
  return Math.floor(gear*.55+bees+spares+shelfValue(g)+landValue*.85+inventoryValue(g)+shopCredit(g)+packages+(acceptedOz(g)+jarOz(g))*38+receivable(g));
}
export const liabilities=g=>(g.loan?.balance||0)+g.staff.arrears+sum(g.sites.map(s=>s.arrears))+g.shop.arrears+serviceDebt(g)+outstanding(g);
export function buyout(g){
  const income=Math.max(0,operatingAfterOrders(g)),years=Math.max(1,careerDays(g)/365);
  return Math.floor((assets(g)+income/years*(1.5+g.reputation/85))*(1-riskDiscount(g))-liabilities(g)-serviceReserve(g));
}
export function terms(g){
  const collateral=Math.max(0,assets(g)-shopCredit(g)-serviceDebt(g)-serviceReserve(g)-outstanding(g));
  const profit=operatingAfterOrders(g);
  const principal=Math.max(0,Math.min(500000,Math.floor(collateral*.6/100)*100,Math.floor(profit*2/100)*100));
  const rate=.085/12,months=24;
  const payment=Math.max(0,Math.ceil(principal*rate/(1-(1+rate)**-months)));
  let reason='';
  if(g.strict)reason='Self-funded pledge excludes credit.';
  else if(g.loan)reason='An existing note is outstanding.';
  else if(pastDues(g)||overdue(g))reason='Bring overdue payments up to date first.';
  else if(careerDays(g)<90||profit<20000||g.reputation<12)reason='Requires 90 days of trading, $200 operating surplus and 12 reputation.';
  else if(principal<15000||g.cash-outstanding(g)<payment||profit/Math.max(1,careerDays(g)/30)<payment*1.2)reason='Collateral or monthly free cash flow is too low.';
  return {principal,payment,months,reason};
}
export function shopQuote(g,k,v,n){
  return Math.round(STOCK[k][1]*VENDORS[v][1]*(n>=10?.93:1)*(1+(roll(g,null,67)-.5)*.14));
}
export function tradeQuote(g,k,v,n){
  choice(k,STOCK);choice(v,VENDORS);n=amount(n,1,100);
  const cost=shopQuote(g,k,v,n),goods=cost*n,credit=usedCredit(g,v,goods);
  return {cost,goods,credit,charge:goods-credit+500};
}
// The quote, the projected schedule and the actual charge use identical cent rounding.
function dueAmount(l){
  const interest=Math.ceil(l.balance*l.rate/12);
  return {interest,principal:Math.min(l.balance,l.months===1?l.balance:Math.max(0,l.payment-interest))};
}
export function amortization(g){
  const t=terms(g);
  if(!g.loan&&t.reason)return [];
  const note=g.loan?{...g.loan}:{balance:t.principal,rate:.085,months:t.months,payment:t.payment,next:g.day+30};
  const plan=[];
  while(note.balance&&note.months>0){
    const {interest,principal}=dueAmount(note);note.balance-=principal;
    plan.push({due:note.next,principal,interest,balance:note.balance});
    note.next+=30;note.months--;
  }
  return plan;
}
// A wildlife note or a field journal entry must not reroll goods. Count
// shipments and handmade batches independently from general record IDs.
function nextBatch(sh){
  sh.batches=(sh.batches??Math.max(0,...sh.stock.map(o=>o.id)))+1;
  return sh.batches;
}
function placeLot(g,key,vendor,qty,standing=false,terms=false){
  const sh=g.shop;
  check(sh.open&&sh.stock.length<70,'Open a counter with free inventory space.');
  check(vendor!=='surplus'||roll(g,null,157)>=.16,'The surplus shelf is empty today.');
  check(!overdue(g,vendor),settlementMessage);
  const {cost,charge,goods,credit}=tradeQuote(g,key,vendor,qty);
  const o={id:id(g),batch:nextBatch(sh),key,qty,cost,vendor,grade:VENDORS[vendor][3],
    due:g.day+VENDORS[vendor][2]+(g.difficulty==='realistic'?2:0),price:STOCK[key][2]};
  if(terms)invoiceLot(g,o,credit);
  else cash(g,-charge,(standing?'Standing order ':'Trade stock ')+o.id+' • '+qty+' × '+STOCK[key][0]+' & freight');
  debitCredit(g,vendor,goods);intake(g,qty);
  sh.stock.push(o);return o;
}
function replenish(g){
  const sh=g.shop;
  if(!sh.open)return;
  for(const plan of sh.plans||[]){
    // Count ordered units in transit, including purchases on terms. A second order must wait for delivery.
    const lots=sh.stock.filter(o=>o.key===plan.key);
    if(lots.some(o=>o.due>g.day)||sum(lots.map(o=>countedStock(g,o)))>plan.low)continue;
    const quote=tradeQuote(g,plan.key,plan.vendor,plan.qty).charge;
    const hold=sh.arrears||g.staff.arrears||overdue(g,plan.vendor)?'Overdue bills':sh.stock.length>=70?'No stock space':
      plan.vendor==='surplus'&&roll(g,null,157)<.16?'Supplier out of stock':
      quote>plan.limit?'Over spending limit':!g.infinite&&g.cash-quote-outstanding(g)<plan.reserve?'Protecting cash reserve':'';
    if(hold){
      if(hold!==plan.wait)log(g,STOCK[plan.key][0]+' reorder delayed • '+hold+'.',null,'shop');
      plan.wait=hold;continue;
    }
    const o=placeLot(g,plan.key,plan.vendor,plan.qty,true);
    plan.wait='';plan.orders++;plan.last=g.day;plan.paid+=quote;
    log(g,'Stock order '+o.id+' • '+STOCK[o.key][0]+' × '+o.qty+' • '+dollars(quote)+' due '+stamp(o.due)+'.',null,'shop');
  }
}
function buyLand(g,key){
  check(g.researched.includes(key),'Read the fictional county restrictions first.');
  check(!g.sites.some(l=>l.key===key),'You already control this site.');
  check(key!=='range'||g.gear.truck,'The ranch access plan needs a delivery truck.');
  const p=SITES[choice(key,SITES)];
  cash(g,-p.price,p.name,key==='orchard'?'expense':'asset');
  g.sites.push(land(key));g.location=key;g.selected=0;
  return p.name+' opened. Monthly upkeep '+dollars(p.upkeep)+'.';
}
function closeLand(g,key,forced=false){
  const p=SITES[choice(key,SITES)];
  check(key!=='yard'&&g.sites.some(l=>l.key===key),'Choose a secondary property.');
  check(!countAt(g,key),'Move or clear the hives first.');
  const l=g.sites.find(x=>x.key===key);
  const net=(key==='orchard'?0:Math.floor(l.value*(forced?.58:.85)))-l.arrears;
  if(net)cash(g,net,'Close '+p.name,'asset');
  for(const s of g.swarms.filter(s=>s.site===key))sendOn(g,s,'unseen');
  g.sites=g.sites.filter(l=>l.key!==key);
  g.location='yard';g.selected=g.hives.find(h=>h.site==='yard')?.id||0;
  return 'Site closed. Other properties are unchanged.';
}
function registry(g,a){
  const m=g.mark;
  switch(a.key){
    case 'search':
      g.search=g.name;hours(g,1);
      return conflict(g.name)?'A similar fictional honey mark is on file. Rebrand or risk refusal.':'No exact match in this fictional register. Clearance is never guaranteed.';
    case 'register':
      check(g.registered!==g.name,'Business name already recorded.');check(g.search===g.name,'Check the current name first.');
      check(!conflict(g.name),'The county found a conflicting trade name. Edit your label.');
      cash(g,-3500,'Fictional trade-name record');g.registered=g.name;return 'County trade name recorded. Trademark rights are separate.';
    case 'permit':
      check(g.permitUntil<g.day+30,'Permit is still active.');
      cash(g,-1200,'Seasonal market permit');g.permitUntil=Math.max(g.day,g.permitUntil)+365;return 'Market permit renewed for one simulated year.';
    case 'file':{
      check(!m||['abandoned','refused'].includes(m.stage),'A filing is already active.');
      check(g.search===g.name,'Check the current name first.');choice(a.basis,['use','intent']);choice(a.goods,['honey','equipment']);
      const proof=a.goods==='honey'?g.marketSales>0&&g.proof:g.shop.sales>0;
      check(a.basis!=='use'||proof,'A use filing needs a simulated specimen and completed sale for these goods.');
      hours(g,2);cash(g,-35000,'Single-class simulated application');
      g.mark={id:id(g),name:g.name,stage:'review',basis:a.basis,goods:a.goods,conflict:conflict(g.name),
        due:g.day+(g.difficulty==='easy'?30:138),filed:g.day,answered:false};
      notice(g,'Application recorded','Examination is pending. Verify any payment demand here.');
      scam(g);return 'Application submitted in the game. Compare your inbox with the registry.';
    }
    case 'respond':
      check(m?.stage==='action'&&g.day<=m.due,'No open office action.');
      hours(g,2);m.answered=true;m.stage=m.conflict?'refused':'publication';m.due=g.day+30;
      notice(g,m.conflict?'Refusal sustained':'Response accepted',m.conflict?'An earlier mark covered the same goods. Rebrand before trying again.':'Your description was clarified. Publication starts today.');return 'Response recorded.';
    case 'contest':
      check(m?.stage==='opposed'&&g.day<=m.due,'No open opposition.');
      cash(g,-12000,'Fictional review costs');hours(g,2);
      m.stage=m.conflict||roll(g,m,3)<.28?'refused':'cleared';m.due=g.day+1;
      notice(g,'Opposition decision',m.stage==='refused'?'The objection was upheld.':'The objection was dismissed. Further steps may remain.');return 'Decision added to the registry.';
    case 'proof':
      check(m?.stage==='allowance'&&g.day<=m.due,'No statement of use is pending.');
      check(m.goods==='honey'?g.marketSales>0&&g.proof:g.shop.sales>0,'A specimen and sale are still required.');
      cash(g,-15000,'Simulated statement of use');m.stage='registered';m.due=g.day+1825;
      notice(g,'Registration recorded','Use evidence accepted. Watch for maintenance notices.');return 'Statement accepted.';
    case 'maintain':
      check(m?.stage==='maintenance','No maintenance window.');cash(g,-12500,'Fictional maintenance fee');
      m.stage='registered';m.due=g.day+1825;return 'Register updated.';
    case 'abandon':check(m&&m.stage!=='registered','No pending application.');m.stage='abandoned';m.due=0;return 'Filing abandoned. The fee is not refundable.';
    default:throw new Error('Unknown registry request.');
  }
}
export function notice(g,title,body){
  const m=g.mark;const mail=message(g,'clerk@registry.example',title,body+' • SIM-'+m.id,'record');
  g.records.unshift({id:mail.id,title,day:g.day,stage:m.stage,serial:m.id});g.records.length=Math.min(g.records.length,40);
}
export function scam(g){
  message(g,'desk@rapid-index.example','Unverified payment demand','An unsolicited listing copies a public serial, demands a fee today and threatens loss of rights. It mentions an owner-verification call.','unverified',7900);
}
function paperDay(g){
  const m=g.mark;
  if(!m||!m.due||g.day<m.due)return;
  if(m.stage==='review'){
    if(m.conflict||g.difficulty==='realistic'||roll(g,m,8)<.32){
      m.stage='action';m.due=g.day+90;notice(g,'Office action',m.conflict?'Prior similar mark cited. A response can fail.':'Clarify descriptive wording and acknowledge the disclaimer.');
    }else{m.stage='publication';m.due=g.day+30;notice(g,'Published','A simulated 30-day opposition period has begun.')}
  }else if(m.stage==='publication'&&roll(g,m,12)<.2){
    m.stage='opposed';m.due=g.day+60;notice(g,'Objection','A nearby producer alleges confusing overlap. Review or abandon the application.');
  }else if(['publication','cleared'].includes(m.stage)){
    m.stage=m.basis==='intent'?'allowance':'registered';
    m.due=g.day+(m.stage==='allowance'?180:1825);
    notice(g,m.stage==='registered'?'Registration recorded':'Notice of allowance',m.stage==='registered'?'Maintenance and future disputes are still possible.':'Provide a fictional use specimen and fee.');
  }else if(m.stage==='registered'){
    m.stage='maintenance';m.due=g.day+365;notice(g,'Maintenance window','Review continuing use in the game.');
  }else if(!['abandoned','refused'].includes(m.stage)){
    m.stage='abandoned';m.due=0;notice(g,'Deadline passed','The simulated file closed. No charge was made.');
  }
}
function mailAction(g,a){
  const m=g.mail.find(m=>m.id===+a.id);check(m&&!m.result,'No open notice.');
  const legit=g.records.some(r=>r.id===m.id);
  if(a.key==='verify'){
    m.verified=true;
    return legit?'Matching document in the simulated registry. Respond there.':m.tag==='unverified'?'No match. The sender differs from the registry, the threat is urgent, and copied details prove nothing.':'This is ordinary correspondence. No registry payment required.';
  }
  if(a.key==='pay'){
    check(m.tag==='unverified'&&m.fee>0,'Use official documents in the registry.');
    cash(g,-m.fee,'Invalid listing fee • simulated fraud');m.result='Invalid fee paid. Copied public details and urgent threats were warning signs.';
    g.followup=g.day+18;
  }else if(a.key==='report')m.result='Reported in the simulation. Cross-check the sender and document record.';
  else m.result='Filed';
  return m.result;
}
function website(g,a){
  const w=g.web;
  if(a.key==='domain'){
    check(!w,'A fictional domain is already reserved.');
    const name=String(a.name).toLowerCase();check(/^[a-z][a-z0-9-]{1,27}[a-z0-9]$/.test(name),'Use 3–29 letters, digits or hyphens, starting with a letter.');
    check(!['clover-bend','prairie-sun','store','registry','mail'].includes(name),'That fictional address is taken.');
    const host=choice(a.host,['basic','plus']);
    cash(g,-(host==='plus'?7200:3000),'Fictional domain and one year of hosting');
    g.web={domain:name+'.example',host,until:g.day+365,shop:false,photo:false,page:false};
    return 'Private simulation reserved. No website was created outside this game.';
  }
  check(w,'Reserve a fictional domain first.');
  if(a.key==='renew'){
    check(w.until<=g.day+45,'Renewal opens 45 days before expiry.');
    cash(g,-(w.host==='plus'?7200:3000),'Renew fictional domain and hosting');w.until=Math.max(w.until,g.day)+365;return 'Renewal recorded.';
  }
  check(w.until>=g.day,'Renew the expired domain first.');
  if(a.key==='page'){check(!w.page,'Page already built.');hours(g,2);w.page=true}
  if(a.key==='photo'){check(w.page&&!w.photo,'Create the page first, or check the existing photo.');hours(g,1);w.photo=true}
  if(a.key==='shop'){check(w.page&&!w.shop&&g.marketSales,'Build a page and sell at market first.');cash(g,-4500,'Fictional catalog setup');w.shop=true}
  if(a.key==='ads'){check(w.shop&&g.adsUntil<g.day,'Open the store or wait for the promotion to end.');cash(g,-2400,'Local promotion');g.adsUntil=g.day+29}
  return 'Your simulated site was updated.';
}
export function pollinationPlan(g,h=hive(g)){
  const trip=h?travel(g,h.site):{hours:0,cost:0};
  const unavailable=!h||h.dead||!g.marketSales||workers(h)<=16000||!queenReady(h)||h.quarantine;
  const issue=unavailable?'A strong available colony, a floral window and a sales record are required.':
    h.trip>g.day?'This colony is already on a grower route.':
    localSky(g,g.sites.find(l=>l.key===h.site)).flow<=.5?'Too little local bloom for a grower route. Check the forage map.':'';
  return {issue,trip,cost:2200+trip.cost,time:2+trip.hours,until:g.day+14};
}
export function business(g,a){
  const h=hive(g),k=a.key,sh=g.shop,staff=g.staff;
  switch(a.type){
    case 'vendorBill':return billAction(g,a);
    case 'registry':return registry(g,a);
    case 'mail':return mailAction(g,a);
    case 'web':return website(g,a);
    case 'side':{
      check(g.sideTrade,'This career excludes side work.');
      if(!g.side){
        check(g.skill>=1||careerDays(g)>=14,'Complete one careful visit or spend two weeks learning.');
        check(g.sideNext<=g.day,'A new order is not ready yet.');
        hours(g,1);cash(g,-800,'Repair order • replacement parts');
        g.side={id:id(g),due:g.day+2};return 'Parts acquired. Deliver in two game days for $24.';
      }
      check(g.day>=g.side.due,'The repaired boxes are not ready yet.');
      hours(g,2);cash(g,2400,'Repair order '+g.side.id+' delivered');g.side=null;g.sideNext=g.day+9;
      g.reputation=Math.min(100,g.reputation+1);return 'Repair collected. Net earnings $16.';
    }
    case 'research':choice(k,SITES);check(!g.researched.includes(k),'County file already checked.');hours(g,1);g.researched.push(k);return SITES[k].notes;
    case 'land':return buyLand(g,k);
    case 'sellLand':return closeLand(g,k);
    case 'move':{
      check(h&&!h.dead&&h.site!==k&&g.sites.some(l=>l.key===k)&&countAt(g,k)<SITES[k].cap,'Choose another permitted site with a free stand.');
      check(!h.quarantine,'A suspect colony cannot move.');
      const used=new Set(g.hives.filter(x=>x.site===k).map(x=>x.plot));
      let i=0;while(used.has(i))i++;
      hours(g,2);cash(g,-(800+SITES[k].miles*(g.gear.truck?35:85)),'Move '+h.name);
      h.site=g.location=k;resetGround(h,i);h.stress+=.45;log(g,'Moved to '+SITES[k].name+'.',h,'yard');return 'Hive relocated.';
    }
    case 'loan':{
      const t=terms(g);
      if(t.reason){message(g,'underwriting@bank.example','Application declined',t.reason);return t.reason}
      g.loan={id:id(g),balance:t.principal,payment:t.payment,months:t.months,rate:.085,next:g.day+30,missed:0,reworked:false};
      cash(g,t.principal,'Secured loan principal','loan');message(g,'underwriting@bank.example','Credit approved','Principal is a liability. Monthly payments begin in 30 game days.');
      return 'Loan funded. This is not revenue.';
    }
    case 'rework':{
      const loan=g.loan;check(loan&&loan.missed&&!loan.reworked,'One restructuring is available after a missed payment.');
      loan.reworked=true;loan.rate=.105;loan.months+=12;loan.payment=Math.ceil(loan.balance*(loan.rate/12)/(1-(1+loan.rate/12)**-loan.months));loan.next=g.day+30;loan.missed=0;
      return 'Term extended 12 months at 10.5% simulated APR.';
    }
    case 'payoff':check(g.loan,'No balance.');cash(g,-g.loan.balance,'Principal payoff','loan');g.loan=null;return 'Loan repaid.';
    case 'hire':check(staff.count<100,'Staff roster is full.');cash(g,-4500,'Part-time hire and onboarding');staff.count++;award(g,'staff');return 'Helper hired. Payroll every 30 game days.';
    case 'release':check(staff.count>0&&!staff.arrears,'Pay outstanding wages first.');cash(g,-Math.ceil(payroll(g)/staff.count*(careerDays(g)%30)/30),'Final partial wages');staff.count--;return 'Helper released.';
    case 'train':check(staff.count&&staff.level<4,'Hire a helper first or check the training limit.');cash(g,-3200*staff.count,'Staff training');staff.level++;return 'Capacity and wages increased.';
    case 'assignment':staff.task=choice(k,['yard','shop','none']);return 'Staff assignment changed.';
    case 'arrears':check(staff.arrears,'No overdue wages.');cash(g,-staff.arrears,'Overdue payroll');staff.arrears=0;return 'Back pay settled.';
    case 'openShop':check(!sh.open&&g.sideTrade,'Equipment retail is closed under the honey-only pledge or already open.');cash(g,-12000,'Equipment counter setup','asset');sh.open=true;return 'Counter open. Order stock or build frames before serving customers.';
    case 'supplies':{
      check(sh.open,'Open the counter first.');choice(k,STOCK);const vendor=choice(a.vendor,VENDORS),n=amount(a.qty,1,100);
      const deferred=choice(a.payment??'cash',['cash','terms'])==='terms';
      const o=placeLot(g,k,vendor,n,false,deferred);
      if(deferred)return 'Stock ordered on terms. The unpaid bill appears in the cash calendar.';
      return 'Supplier confirmed lot '+o.id+'. Available '+stamp(o.due)+'.';
    }
    case 'restock':{
      check(sh.open,'Open the counter first.');choice(k,STOCK);
      sh.plans??=[];
      check(!sh.plans.some(p=>p.key===k),'Cancel the current order rule for this product before replacing it.');
      const vendor=choice(a.vendor,VENDORS),qty=amount(a.qty,1,100);
      const low=amount(a.low,0,70),limit=amount(a.limit,500,20000000),reserve=amount(a.reserve,0,100000000);
      sh.plans.push({id:id(g),key:k,vendor,qty,low,limit,reserve,orders:0,paid:0,last:-1,wait:''});
      return 'Standing order added. Checks start tomorrow after sales and bills.';
    }
    case 'cancelOrder':{
      const index=sh.plans?.findIndex(p=>p.id===+a.id)??-1;
      check(index>=0,'No such standing order.');
      sh.plans.splice(index,1);
      return 'Future orders stopped. Already paid lots stay in inventory.';
    }
    case 'craft':{
      check(sh.open&&sh.stock.length<70,'Open a counter with free inventory space.');hours(g,3);cash(g,-1000,'Frame kit materials');
      intake(g,5);sh.stock.push({id:id(g),batch:nextBatch(sh),key:'frame',qty:5,cost:200,vendor:'workshop',grade:Math.min(97,65+g.skill),due:g.day,price:550});return 'Five frames assembled.';
    }
    case 'price':{
      const lot=sh.stock.find(x=>x.id===+a.id);check(lot,'Lot sold out.');lot.price=amount(a.price,25,160000);return 'Retail price adjusted.';
    }
    case 'counter':return serve(g);
    case 'shopPolicy':case 'bench':case 'service':return deskAction(g,a);
    case 'settleShop':check(sh.arrears,'Counter rent is current.');cash(g,-sh.arrears,'Counter arrears');sh.arrears=0;return 'Counter reopened.';
    case 'pollinate':{
      const p=pollinationPlan(g,h);check(!p.issue,p.issue);attend(g,h);
      cash(g,-2200,'Grower route cost');hours(g,2);h.trip=p.until;return 'Pollination assignment booked. Foragers diverted for two weeks.';
    }
    case 'bees':{
      attend(g,h);check(g.marketSales&&workers(h)>23000&&brood(h)>7000&&h.honey>460&&!h.quarantine&&queenReady(h),'A strong, provisioned, healthy donor and previous sales are required.');
      hours(g,3);const transfer=sum(take(h.adult,.31));h.exported+=transfer;takeWorkerBrood(h,.32);h.honey-=100;h.crop=Math.min(h.crop,h.honey);h.cells=0;
      cash(g,-1900,'Transport box and delivery');cash(g,11800,'Queenless starter colony sold to breeder');log(g,'A buyer took workers, brood and stores. Your donor kept the queen.',h,'market');return 'Starter delivered. The donor will need to rebuild.';
    }
    case 'sellQueen':{
      attend(g,h);
      const w=sky(g);
      check(g.marketSales&&g.skill>=3&&h.queenAge>=55&&h.queenAge<=420&&!h.royal&&queenReady(h)&&!h.quarantine&&!h.course,'Needs a sales record, three careful visit days and an established laying queen with no active hold.');
      check(h.sample&&g.day-h.sample.day<=28&&h.sample.count<7,'This buyer requires a recent low mite count in the game.');
      check(w.j>100&&w.j<219&&w.flight>.25&&workers(h)>=21000&&sum(h.eggs.slice(0,4))>120&&food(h)>450,'Wait for a well-provisioned strong donor with young brood and a spring or summer flight window.');
      hours(g,3);cash(g,-600,'Queen carrier and delivery');
      const escort=6;
      for(let i=0,left=escort;i<h.adult.length&&left;i++){const n=Math.min(left,h.adult[i]);h.adult[i]-=n;left-=n}
      h.exported+=escort;h.cells=0;
      succession(g,h,'The buyer received the laying queen with six attendants.',false,'sale');
      cash(g,4400,'Local queen delivery');award(g,'queenSale');
      return 'Queen delivered. Expect a brood gap and a risk of failed succession.';
    }
    case 'retire':check(!g.agreements?.length&&!receivable(g),'Finish agreements and collect outstanding invoices before retiring.');check(!liabilities(g),'Settle debt before retiring.');closeSupport(g,false);g.retired=true;g.paused=true;return 'Career closed. Your journal and balance sheet remain.';
    case 'sellBusiness':{
      check(!g.agreements?.length,'Complete or cancel active supply agreements before selling.');
      check(!claims(g).length,'Resolve open customer claims first.');
      const value=buyout(g);check(operatingAfterOrders(g)>0&&g.reputation>=20&&value>0,'A buyer needs earnings, reputation and a positive valuation.');
      closeSupport(g,true);award(g,'sale');g.exitValue=g.cash+value;g.retired=true;g.paused=true;
      return 'Sale agreed. Net proceeds including cash '+dollars(g.exitValue)+'. The closed books remain available.';
    }
    default:throw new Error('Unknown business action.');
  }
}
function bill(g){
  if(g.staff.count){
    const wages=payroll(g);if(g.cash>=wages||g.infinite)cash(g,-wages,'Monthly part-time payroll');
    else{g.staff.arrears+=wages;log(g,'Payroll missed. Delegation paused until wages are paid.',null,'warning')}
  }
  for(const l of g.sites){
    const price=SITES[l.key].upkeep;
    if(!price)continue;
    if(g.cash>=price+l.arrears||g.infinite){cash(g,-price-l.arrears,SITES[l.key].name+' upkeep & arrears');l.arrears=0}
    else{l.arrears+=price;log(g,SITES[l.key].name+' upkeep unpaid. Balance carried forward.',null,'warning')}
  }
  if(g.shop.open){
    if(g.cash>=1800||g.infinite)cash(g,-1800,'Equipment counter rent');
    else{g.shop.arrears+=1800;log(g,'Rent overdue. Counter sales suspended.',null,'warning')}
  }
}
function repay(g){
  const l=g.loan,{interest,principal}=dueAmount(l);
  if(g.cash>=principal+interest||g.infinite){
    cash(g,-interest,'Loan interest');cash(g,-principal,'Monthly principal','loan');l.balance-=principal;l.months--;l.missed=0;
    if(l.balance<=0)g.loan=null;
  }else{
    l.missed++;l.balance+=interest;log(g,'Missed installment. Interest added to principal. Rework the note before collateral is sold.',null,'warning');
    if(l.missed>=3){
      const lot=g.sites.find(l=>['prairie','range'].includes(l.key)&&!countAt(g,l.key)&&l.arrears<l.value*.5);
      if(lot)closeLand(g,lot.key,true);
      else{
        const gear=Object.keys(g.gear).find(k=>g.gear[k]&&k!=='truck');
        if(gear){g.gear[gear]--;giveBack(g,gear);if(gear==='warehouse')delete g.sortFloor;cash(g,Math.floor(GEAR[gear][1]*.38),'Forced sale • '+GEAR[gear][0],'asset')}
      }
      const payment=Math.min(g.cash,l.balance);
      if(payment){cash(g,-payment,'Collateral proceeds applied','loan');l.balance-=payment}
      if(!l.balance)g.loan=null;
      log(g,'Default. Available collateral and cash applied to debt. Remaining liabilities stay on the books.',null,'warning');
    }
  }
  l.next+=30;
}
export function tradeDay(g,w){
  retailDay(g);
  if(careerDays(g)%30===0)bill(g);
  if(g.loan&&g.day>=g.loan.next)repay(g);
  if(outstanding(g))serviceBills(g);
  if(g.web?.until===g.day+30)message(g,'renewal@host.example','Fictional renewal due','Your store will stop accepting new orders in 30 game days unless renewed.');
  if(g.day===g.followup){scam(g);g.followup=-1}
  paperDay(g);
  // Set aside a four-hour shift for the seller before assigning yard work.
  const atMarket=g.autoMarket&&!marketIn(g.day)&&jarCount(g,g.autoMarket.size)&&capacity(g)>=4;
  const reserved=atMarket?4:0;
  runDeliveries(g,reserved);
  const work=Math.max(0,capacity(g)-(g.staff.used||0)-reserved);
  if(work&&g.staff.task==='shop'&&g.shop.open){
    const free=retailShift(g,work);
    if(free>=3&&canServe(g)){
      serve(g,true);g.staff.used=(g.staff.used||0)+3;
    }
  }
  if(work&&g.staff.task==='yard'){
    const living=active(g),n=Math.min(work,living.length);
    for(let i=0;i<n;i++){
      const h=living[(g.day*work+i)%living.length];
      h.snow=h.spill=0;h.weeds=Math.min(h.weeds,24);if(h.rob)h.reduced=true;
      if(h.tilt>2.6)setLevel(h,1);
    }
    g.staff.last=n;g.staff.used=(g.staff.used||0)+n;
  }else g.staff.last=0;
  replenish(g);
  for(const h of g.hives)if(h.trip>0&&h.trip===g.day){
    h.trip=0;
    if(!h.dead&&workers(h)>9500)cash(g,11800,'Grower paid for '+h.name);
    else log(g,'A weak colony could not complete its pollination contract.',h,'warning');
  }
}

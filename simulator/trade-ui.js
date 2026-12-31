import {cashCalendar,paymentInput,termsNote} from './cash-ui.js?v=1-23-4';
import {caseLink,archiveLink,archiveInfo,caseDesk} from './loss-ui.js?v=1-23-4';
import {surveyDesk,surveyEntry} from './survey-ui.js?v=1-23-4';
import {lessonLink,libraryShelf} from './reader.js?v=1-23-4';
import {swarmBook} from './swarm-ui.js?v=1-23-4';
import {traceBook} from './gate-ui.js?v=1-23-4';
import {counterBoard,warrantyBooks} from './shop-ui.js?v=1-23-4';
import {sighted,cupNames} from './face-log.js?v=1-23-4';
import {cellNames} from './field-lens.js?v=1-23-4';
import {buyerBoard,buyerIntro} from './buyers-ui.js?v=1-23-4';
import {receivable} from './buyers.js?v=1-23-4';
import {lotTools} from './lots-ui.js?v=1-23-4';
import {harvestForm,harvestOptions} from './harvest-ui.js?v=1-23-4';
import {houseStations} from './stations.js?v=1-23-4';
import {frameDesk} from './frame-ui.js?v=1-23-4';
import {workshopParts,onStand} from './craft-ui.js?v=1-23-4';
import {GEAR,VENDORS,STOCK,SITES,EVENTS,PROFILES} from './data.js?v=1-23-4';
import {stamp,sky,dollars,weight,hive,site,active,marketIn,profile,clamp,countAt,sum,countLabel} from './core.js?v=1-23-4';
import {crewDesk,sampleBook} from './crew-ui.js?v=1-23-4';
import {jobs,routeCapacity,travel,plan} from './operations.js?v=1-23-4';
import {food,workers,brood,harvestable,recommended,reservedFrames,entrance,sampleText} from './colony.js?v=1-23-4';
import {pollinationPlan,amortization,assets,liabilities,terms,buyout,capacity,payroll,slug,brandMail,conflict,shopQuote} from './business.js?v=1-23-4';
import {sizes,jarCount,jarOz,allJars,packCost,marketCost,orderQty,labelCost,styles,colors,forecastDemand} from './honey.js?v=1-23-4';
import {button as b,esc,playerCopy,hiveName,icon,tag,line,tabs,sub,nav,lead,row,box,fold,form,select,input,number,tick,fields,hidden,submit,list,meter,hint,entries,jar,options} from './ui.js?v=1-23-4';
import {studio,compareLabels} from './labels.js?v=1-23-4';
import {siteTitles,hiveTitles} from './yard-ui.js?v=1-23-4';

const cols=(...items)=>`<div class="columns">${items.join('')}</div>`;
const split=(left,right)=>`<div class="split">${left}${right}</div>`;
const page=(k,title,copy,content)=>`<section class="page">${lead(k,title,copy)}${content}</section>`;
const mapping=(o,fn)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,fn(v,k)]));
const vendorNames=mapping(VENDORS,([s,,days])=>s+' • '+days+'d base');
const stockNames=mapping(STOCK,([s])=>s);
const sizeNames=Object.fromEntries(sizes.map(n=>[n,n+' oz']));
const qty=(n=1,max=100,title='Quantity')=>number('qty',title,n,1,max);
const price=(n=12)=>number('price','Price per jar • $',n,1,75,.01);
const jump=g=>g.hives.length?fields(select('location','Site',siteTitles(g),g.location),hive(g)?select('jumpHive','Hive',hiveTitles(g),g.selected):''):'';
const actionId=(action,key,id,title,cls='')=>b(action,title,key,cls,`data-id="${id}"`);
const tradeWork=g=>!g.sideTrade?hint('This campaign excludes paid equipment work.'):
  box('Repair for a neighbor',hint(g.side?'Your materials are paid. Deliver on or after '+stamp(g.side.due)+' for $24.':'Finish one careful visit or spend two weeks learning. Buy $8 in parts, allow two days, then deliver the job for $24.')+
    b('side',g.side?'Deliver repair':'Take repair • $8','','primary')+(g.sideNext>g.day?hint('Next opening • '+stamp(g.sideNext)):''),'tint');
export function workshop(g,u){
  const h=hive(g);
  const tools=box('Shared equipment',Object.entries(GEAR).filter(([k])=>k!=='gauntlets'||!g.gear.suit||g.gear.gauntlets).map(([k,[name,cost,desc]])=>line(name,desc+(g.gear[k]?' Owned × '+g.gear[k]+'.':''),row(!g.gear[k]||k==='spare'?b('buy',dollars(cost),k):'',g.gear[k]?b('resell','Sell '+dollars(Math.floor(cost*.46)),k,'quiet'):''))).join('')+
    line('Dry pine needles',countLabel(g.fuel,'unit')+' in stock',b('fuel','12 for $2')));
  const {parts,store}=u.section==='parts'?workshopParts(g,h):{};
  const current=box('On the stand',jump(g)+(h&&!h.dead?onStand(g,h)+row(!h.parts.super?b('care','Matching super • $38','super'):'',h.parts.expansion?b('putAway','Store second deep'):b('care','Second deep • $36.50','expansion'),b('care','Seal joints • $11','repair')):hint('No living colony selected.')));
  return page('Equipment & repairs','Workshop','Own the tools once. Check the frame count and depth before fitting parts.',
    tabs({home:'Gear',parts:'Parts & orders',frames:'Frames',shop:'Equipment shop'},u.section)+
    (u.section==='frames'?frameDesk(g,h,jump(g)):u.section==='parts'?cols(parts,store,current):u.section==='shop'?equipmentShop(g):split(tools,`<div>${tradeWork(g)}${current}</div>`)));
}
function standing(g){
  const plans=g.shop.plans||[];
  return box('Standing orders',hint('Check stock after each trading day. Paid lots on the way count toward stock. Existing orders still arrive if you cancel future purchases.')+
    plans.map(r=>line(STOCK[r.key][0]+' • '+VENDORS[r.vendor][0],countLabel(r.qty,'unit')+' when '+r.low+' or fewer remain. Max '+dollars(r.limit)+' per lot, reserve '+dollars(r.reserve)+'. '+countLabel(r.orders,'order')+' • '+dollars(r.paid)+' spent.'+(r.wait?' '+esc(r.wait)+'.':''),actionId('cancelOrder','stop',r.id,'Cancel rule'))).join('')+
    fold('Set a reorder rule',form('restock',select('key','Product',stockNames,'frame')+select('vendor','Supplier',vendorNames,'coop')+
      fields(qty(20,100,'Order units'),number('low','Reorder at',5,0,70))+
      fields(number('limit','Max order with freight • $',65,5,200000,.01),number('reserve','Keep in cash • $',100,0,1000000,.01))+
      hint('One rule per product. Orders wait if the quote is too high, shelves are full, bills are overdue or the supplier has no stock.'),'Review standing order')));
}
function equipmentShop(g){
  const sh=g.shop;
  if(!sh.open)return box('A shop of your own',hint('Open a counter for $120. Monthly overhead is $18. You can assemble frames, carry inventory and set retail prices. Demand and warranty losses depend on quality, price and reputation.')+b('openShop','Open equipment counter • $120','','primary'))+tradeWork(g);
  return counterBoard(g,box('Wholesale suppliers',form('supplies',select('key','Product',stockNames,'frame')+fields(select('vendor','Supplier',vendorNames,'coop'),qty(5,100))+paymentInput(g)+hint('Freight is $5 per lot. Orders of ten or more have a volume discount.'),'Review supplier order')+
    row(b('cashDesk','Cash calendar'))+fold('Today’s co-op prices',Object.entries(STOCK).map(([k,[name,,price]])=>line(name,dollars(shopQuote(g,k,'coop',1))+' each • '+dollars(price)+' typical retail')).join('')))+standing(g));
}
function crop(g,h){
  if(!h||h.dead)return box('No harvest available',jump(g)+nav('yard','Visit the apiary'));
  const max=Math.floor(harvestable(h)/16),safe=Math.floor(recommended(h)/16),recent=h.reading&&g.day-h.reading.day<=21;
  return box('Weigh the crop',jump(g)+
    (recent?list([['Ripened floral honey',weight(h.honey)],['Feed • never sold',weight(h.feed)],['Above 60 lb plan',safe+' lb'],['Available with risk',max+' lb']]):hint('A recent frame check is needed before weighing the crop.'))+
    (recent&&reservedFrames(h)?hint('Brood in the super. The two center frames stay on the hive. Available weight already excludes them.',true):'')+
    (h.feed||h.portion?hint('Harvest is on hold while supplement remains. Incoming food can support the colony. It cannot earn a crop credit during feeding.',true):h.hold||h.quarantine?hint('Harvest on hold. Review your treatment and disease notes.',true):!recent?b('inspect','Inspect now','','primary'):!h.parts.super?b('care','Add super • $38','super'):!max?hint('Leave at least 15 lb in this scenario. A year without a surplus is possible.'):
      harvestForm(g,h))+
    harvestOptions(g,h));
}
function proof(g,u){
  return box('Label studio',`<div id="jarPreview">${jar(g.name,g.art,g.ink,u.size,g.motif)}</div>`+
    form('brand',input('name','Fictional apiary name',g.name,'required maxlength="32" autocomplete="off"')+fields(select('art','Line art',options(styles),g.art),select('ink','Ink',options(colors),g.ink))+studio(g)+
    hint('Check product, name, sample address and weight. Use fictional details only. Sealed lots retain their labels.'),'Approve proof')+
    (g.proof?tag('Proof approved'):'')+
    fold('Original artwork',hint('The name identifies your business. Original illustrations can carry copyright separately from a trademark. A designer can improve recognition.')+(g.artwork?tag('Commission complete'):b('design','Commission artwork • $45'))));
}
function packaging(g,u){
  return box('Buy jars, lids & labels',!g.proof?hint('Approve your first proof in the label studio.'):
    form('jars',fields(select('size','Net weight',sizeNames,u.size),qty(10,orderQty(g)))+select('key','Label type',{hand:'Handwritten • 8¢',printed:'Supplier printed • 22¢',inkjet:'Inkjet sheet • 11¢',thermal:'Thermal roll • 5¢'},'hand')+
      hint('One complete set • <strong id="packQuote">'+dollars(packCost(u.size,'hand'))+'</strong>. Sheets and rolls are paid for when you load the printer.'),'Review supplies')+
    compareLabels()+
    fold('Inkjet printer',hint('A $58 inkjet starts with 40 labels. Ink & sheets cost $4.40 per 40. Service after 200 labels.')+
      (g.gear.inkjet?list([['Loaded',g.sheetStock],['Used since service',g.inkPrints]])+row(b('sheets','Ink & sheets • $4.40'),b('inkService','Service • $6.50')):b('buy','Buy inkjet • $58','inkjet')))+
    fold('Thermal printer',hint('A $78 printer includes 100 labels. Later rolls cost $5 per 100. A $16 service is due after 500 prints. First 500 cost $98 before service versus $110 printed by a supplier. Handwritten labels take longer.')+
      (g.gear.printer?list([['Loaded',g.roll],['Used since service',g.prints]])+row(b('roll','Load roll • $5'),b('printerService','Service • $16')):b('buy','Label maker • $78','printer'))));
}
export function honeyHouse(g,u){
  const h=hive(g);
  const lots=box('Bottling bench',list([['Open tank',weight(g.bulk)],['Buyer score',g.bulk?g.quality+' / 100':'—'],['Wax',g.wax+' oz'],['Sealed stock',countLabel(allJars(g),'jar')]])+
    lessonLink('honey')+lotTools(g)+
    (g.packs.length?g.packs.map(p=>form('bottle',hidden('id',p.id)+qty(Math.min(p.qty,Math.max(1,Math.floor(g.bulk/p.size))),p.qty,playerCopy(p.name)+' • '+p.qty+' × '+p.size+' oz available'),'Bottle lot '+p.id)).join(''):hint('Buy a complete packaging set for every jar you want to fill.'))+
    (g.quality<53?b('discard','Discard failed bulk lot','','danger'):'')+
    (g.batches.length?fold('Sealed lots',g.batches.map(o=>line('Lot '+o.id+' • '+playerCopy(o.name),o.qty+' × '+o.size+' oz • '+esc(o.art)+' • '+dollars(o.unit)+' each'+(o.source?' • '+o.quality+' / 100 · #'+o.source:''),fold('View label',jar(o.name,o.art,o.ink,o.size,o.motif)))).join(''),true)+nav('market','Go to market '+icon('arrow'),'primary'):''));
  return page('From comb to jar','Honey house','Check the frames, harvest a surplus, proof the label, then buy packaging and fill your jars.',
    houseStations(g,u,{crop:crop(g,h),brand:proof(g,u),jars:packaging(g,u),bottle:lots}));
}
export function marketView(g,u){
  if(u.section==='buyers')return buyerBoard(g);
  const route=pollinationPlan(g),donor=hive(g);
  const next=marketIn(g.day),when=next||g.lastMarket===g.day?(next||7):0;
  const detail=`<div class="marketBanner">${icon('market',38)}<div><strong>Prairie County farmers market</strong><small>Every simulated Saturday • 9 am to 1 pm • 4 work hours</small></div>${tag(when?'Next in '+when+'d':'Open now','gold')}</div>`;
  const stall=box('Plan your stall',list(sizes.map(s=>[s+' oz jars',jarCount(g,s)]).concat([['Table & canopy',g.gear.canopy?'Owned':'$5 rental'],['Stall fee','$7'],['Trip',g.gear.truck?'$2':'$3']]))+
    form('market',fields(select('size','Sell by size',sizeNames,u.size),price(g.price[u.size]/100))+
      hint('Estimated visitors buying today • <strong id="demand">'+forecastDemand(g,u.size,g.price[u.size])+'</strong>. Rain, price, quality and loyalty shift demand.')+
      hint('Unsold stock returns to the shelf. The '+dollars(marketCost(g))+' market cost applies even with no sales.',true),'Take stall • '+dollars(marketCost(g)))+
    (when&&g.mode==='season'?b('advance','Go to next Saturday',when,'wide'):'')+
    (g.difficulty==='realistic'?line('Market permit',g.permitUntil>=g.day?'Valid to '+stamp(g.permitUntil):'Required for this scenario',b('registry','Renew • $12','permit')):'')+
    fold('Delegate Saturday sales',hint('Calendar players can use a shared seller for $4. A paid helper reserves four hours to cover your stall in either mode.')+
      (g.autoMarket?b('delegateMarket','Stop recurring cover'):form('delegateMarket',fields(select('size','Net weight',sizeNames,16),price()),'Arrange cover'))));
  const r=g.receipt;
  const receipts=box('Market notebook',lessonLink('stall')+(r?`<p class="kicker">${stamp(r.day,true)}</p>`+
    list([['Sold',r.sales+' / '+countLabel(r.stock,'jar')],['Gross',dollars(r.price*r.sales)],['Stall, trip & cover',dollars(r.fee)],['Jars & extraction sold',dollars(r.cost)],['Market margin',dollars(r.margin)],['Left that day',r.stock-r.sales]])+hint('Margin allocates extraction and packaging to sold units. The cash ledger includes purchases for every jar, including leftovers.'):hint('Your first receipt will appear after attending the market.')+nav('honey','Prepare your crop')))+
    box('Repeat business',list([['Reputation',g.reputation+' / 100'],['Loyalty',g.loyal]])+
      form('direct',select('size','Farm gate',sizeNames,u.size),'Serve today’s visitors')+
      row(b('wax','Sell wax • $15 / lb'),b('pollinate','Grower route • '+dollars(route.cost)),b('bees','Sell queenless starter'),b('sellQueen','Sell laying queen'))+
      (donor?.trip>g.day?line('Grower payment check',playerCopy(donor.name)+' • '+stamp(donor.trip,true),tag('Upcoming','gold')):
        g.marketSales&&route.issue?hint(route.issue):'')+
      hint('The first market sale opens these channels. A pollination trip diverts a strong colony for 14 days and can earn $118. A queenless starter moves real workers, brood and stores for $118 less $19 delivery.')+
      fold('Breeder agreement',jump(g)+hint('The buyer pays $44 for a mated queen. A $6 carrier and six attendants leave with her. This opens after a market sale and three careful visits. The donor needs an established queen, young brood and food, a strong workforce, a recent low mite sample, a flight window and no holds. A failed succession can leave it queenless.')));
  const contracts=buyerIntro(g)+
    box('Web orders',g.webOrders.length?g.webOrders.map(o=>line('Order '+o.id+' • '+o.qty+' × 16 oz',dollars(o.price)+' each, '+dollars(o.shipping)+' postage. Due '+stamp(o.until),b('fulfill','Ship',o.id))).join(''):hint('No outstanding parcels. Open a fictional storefront from your business desk.')+nav('office','Business desk'));
  return page('Sales & contracts','Market','Your first honey customer comes from a local Saturday stall. The market runs on your game clock.',detail+cols(stall,`<div>${receipts}</div>`,`<div>${contracts}</div>`));
}
const titleChange=y=>'<span>After unpaid orders</span> '+dollars(y.operating-y.stockChange);
function accounts(g){
  const t=terms(g),loan=g.loan,net=g.income-g.expenses;
  const payments=amortization(g);
  const schedule=payments.length?fold('Projected payments • '+payments.length,
    hint('On-time payments. Total interest '+dollars(sum(payments.map(r=>r.interest)))+'. Missed payments can increase the amount due.')+
    payments.map(r=>line(stamp(r.due,true)+' • '+dollars(r.interest+r.principal),dollars(r.principal)+' principal • '+dollars(r.interest)+' interest • '+dollars(r.balance)+' remaining')).join('')):'';
  const statement=box('Balance sheet',list([['Cash',dollars(g.cash)],['Estimated assets',dollars(assets(g))],['Unpaid invoices',dollars(receivable(g))],['Liabilities',dollars(liabilities(g))],['Equity',dollars(g.cash+assets(g)-liabilities(g))],['Sales to date',dollars(g.income)],['Operating costs',dollars(g.expenses)],['Operating surplus',dollars(net)],['Net cash movement',dollars(g.cash-(g.endowment||40000))]])+
    hint('Owner time is tracked in hours. Assets are estimated at game resale values. Operating surplus excludes capital purchases, principal and owner time. It is not a tax return.')+
    termsNote(g)+warrantyBooks(g)+fold('Annual results',g.annual.map(y=>line(y.year,dollars(y.operating)+' operating result • '+dollars(y.cash)+' closing cash'+(y.stockChange?' · '+titleChange(y):''))).join('')||hint('The books close on December 31.')));
  const credit=box('Community lender',g.strict?hint('Self-funded pledge active. No borrowing.'):loan?list([['Outstanding',dollars(loan.balance)],['Payment',dollars(loan.payment)],['APR',Number((loan.rate*100).toFixed(2))+'%'],['Due',stamp(loan.next)],['Missed',loan.missed],['Months left',loan.months]])+
      row(b('rework','Request restructure'),b('payoff','Pay off'))+schedule:hint('Optional 24-month secured loan at 8.5% simulated APR, billed every 30 days. Three missed payments can force a sale of equipment or vacant land.',true)+
      (t.reason?hint(t.reason):list([['Offer',dollars(t.principal)],['Monthly',dollars(t.payment)]]))+b('loan',t.reason?'Request decision':'Accept secured loan')+schedule);
  const own=box('Ownership',hint('Offers reflect earnings, resale assets, reputation, operational risks and debt. An accepted offer closes this career and can fund a new save.')+
    list([['Indicative offer',dollars(Math.max(0,buyout(g)))]])+row(b('sellBusiness','Sell business','','danger'),b('retire','Retire','','quiet')));
  const ledger=box('Cash ledger',`<div class="ledger">${g.ledger.map(r=>`<div class="transaction"><div><small>#${r.id} • ${stamp(r.day,true)} • ${esc(r.type)}</small><strong>${esc(r.text)}</strong></div><div class="${r.cents<0?'debit':'credit'}">${dollars(r.cents)}<small>${dollars(r.balance)}</small></div></div>`).join('')}</div>`+hint('Opening carry '+dollars(g.broughtForward)+'. Up to 850 recent transactions, newest first.'));
  return cols(`<div>${statement}${credit}</div>`,ledger,`<div>${tradeWork(g)}${own}</div>`);
}
function properties(g){
  const land=box('County map',hint('These are fictional zoning rules and scaled land prices. Check permission, forage, road access and upkeep before committing.')+
    Object.entries(SITES).map(([k,s])=>fold(s.name+' • '+s.cap+' stands',hint(s.notes)+
      list([['Area',s.acres+' acres'],['Travel',s.miles+' mi'],['Forage index',s.nectar],['Monthly',dollars(s.upkeep)]])+
      (g.sites.some(l=>l.key===k)?row(b('location','Visit',k),k==='yard'?'':b('sellLand','Close site',k,'danger')):g.researched.includes(k)?b('land',(k==='orchard'?'Lease • ':'Buy • ')+dollars(s.price),k,'primary'):b('research','Check restrictions • 1 h',k)),k==='orchard')).join(''));
  const route=box('Route planning',jump(g)+hint('The first visit to a distant site pays for the round trip. Group your tasks on the same game day. A truck lowers the cost.')+
    (g.sites.length>1?form('move',select('key','Move selected hive to',siteTitles(g),g.location),'Review move'):hint('A second site opens hive transfers.'))+
    g.sites.map(l=>line(SITES[l.key].name,countAt(g,l.key)+' occupied • '+dollars(Math.round(SITES[l.key].miles*(g.gear.truck?39:85)))+' per visit • '+dollars(l.arrears)+' past due')).join(''));
  const st=g.staff;
  const roster=box('Part-time crew',list([['Staff',st.count],['Training',st.level+' / 4'],['Daily capacity',capacity(g)+' jobs'],['Monthly pay',dollars(payroll(g))],['Last stand checks',st.last],['Overdue',dollars(st.arrears)]])+
    hint('A helper costs $45 to hire and $85 per 30-day period before training. Training costs $32 each and raises pay $12 per person. Yard crews check snow, vegetation, tilt and robbing. Counter staff sell from your shop.')+
    row(b('hire','Hire • $45'),b('train','Train crew'),b('release','Release one'),st.arrears?b('arrears','Pay arrears'):'')+
    form('assignment',select('key','Crew assignment',{yard:'Rotate stand checks',shop:'Serve equipment counter',none:'Unassigned'},st.task),'Assign team'));
  const crew=box('Crew routes',jump(g)+list([['Free crew hours',routeCapacity(g)],['Assigned today',st.used||0],['Trip charge',dollars(travel(g,g.location).cost)],['Home travel hours',travel(g,g.location).hours]])+
    hint('Set the crew to Unassigned before advancing to reserve their time. Each route charges one round trip and uses the same supplies as individual visits. Inspect in fair weather. Harvest requires the powered extractor and leaves 60 lb per colony.')+
    form('route',select('key','Task',jobs,'survey')+number('qty','Maximum stops',Math.min(20,Math.max(1,routeCapacity(g))),1,500),'Review route')+
    sub('crew','Sample follow-up & route receipts')+
    fold('Eligible stands today',Object.entries(jobs).map(([k,t])=>line(t,plan(g,k,1).total+' eligible colonies')).join('')));
  const install=box('Expand in groups',hint('A paid crew and a truck can install local nucs and equipment on free stands. Each $247 set includes a queen, workers, brood, food, a pine deep, a drawn super and a timber stand.')+
    form('installLot',qty(1,100,'New colonies • 1 crew hour each'),'Review installation'));
  return cols(land,`<div>${route}${install}</div>`,`<div>${roster}${crew}</div>`);
}
function register(g){
  const m=g.mark;
  const county=box('Name & permits',`<h3>${playerCopy(g.name)}</h3>`+hint('All names, documents and deadlines stay inside this game. No legal services or real filings.')+
    row(b('registry','Search name','search'),b('registry','Record name • $35','register'))+
    (g.search===g.name?hint(conflict(g.name)?'Conflict with earlier fictional records.':'No exact local match. Similar marks may still exist.'):hint('Try a fictional conflict such as Clover Bend in the label studio.'))+
    line('Trade name',(g.registered?playerCopy(g.registered):"")||'No filing',nav('honey','Edit brand'))+
    line('Market permit',g.permitUntil>=g.day?'Valid through '+stamp(g.permitUntil,true):'Required only on Realistic',b('registry','Renew • $12','permit')));
  const filing=box('Trademark register',hint('A mark identifies the source of goods. A name is separate from copyright in original artwork. Federal filing is optional in this simulation.')+
    (!m||['abandoned','refused'].includes(m.stage)?form('registry',fields(select('basis','Basis',{use:'In use • specimen',intent:'Intent to use'},'use'),select('goods','One class',{honey:'Honey',equipment:'Equipment'},'honey'))+hint('Application fees are spent even if the filing fails. An intent filing may require a later $150 statement of use.'),'File • $350','file'):
      list([['Record','SIM-'+m.id],['Stage',esc(m.stage)],['Next date',stamp(m.due,true)],['Goods',esc(m.goods)],['Basis',esc(m.basis)],['Mark',playerCopy(m.name)]])+
      ({action:b('registry','Respond to office action','respond'),opposed:b('registry','Contest • $120','contest'),allowance:b('registry','Statement of use • $150','proof'),maintenance:b('registry','Maintain • $125','maintain'),publication:hint('A 30-day opposition window is running. Someone with a valid concern may object.'),registered:hint('Registered. Rights and maintenance can still be contested.')}[m.stage]||hint('Check your inbox as simulated time advances.'))+
      (m.stage!=='registered'?b('registry','Abandon filing','abandon','danger'):'')));
  const docs=box('Official documents',g.records.length?g.records.map(r=>line('SIM-'+r.serial+' • '+esc(r.title),stamp(r.day,true)+' • document #'+r.id+' • '+esc(r.stage))).join(''):hint('No official records yet. A demand that has no matching record deserves scrutiny.'));
  return cols(county,filing,docs);
}
function inbox(g){
  return split(box('Inbox • '+esc(brandMail(g)),g.mail.map(m=>fold('#'+m.id+' • '+esc(m.subject),`<p class="kicker">${stamp(m.day,true)} • ${esc(m.from)}</p><p>${esc(m.body)}</p>`+
    (m.verified?hint(g.records.some(r=>r.id===m.id)?'Registry match. Respond through the registry.':m.tag==='unverified'?'No registry match. Look for sender mismatch and threatening urgency.':'Ordinary mail. No registry fee due.'): '')+
    (m.result?hint(esc(m.result)):row(actionId('mail','verify',m.id,'Cross-check'),actionId('mail','ignore',m.id,'File away'),actionId('mail','report',m.id,'Report'),m.fee?actionId('mail','pay',m.id,'Pay '+dollars(m.fee),'danger'):'')),!m.result&&m===g.mail[0])).join('')||hint('Your game inbox is empty.')),
    box('Check before paying',hint('Official game notices match a document number at the registry. Copied details do not prove authenticity. No real emails, calls, domains or payments are involved.')+sub('register','Open registry')));
}
function web(g){
  const w=g.web;
  return cols(box('Fictional address',!w?form('web',input('name','Address ending in .example',slug(g),'maxlength="29" required')+select('host','One year of hosting',{basic:'Basic • $30',plus:'Plus • $72'},'basic')+hint('Basic hosting misses more inquiries. The store, domain and all orders are simulated locally.'),'Check & reserve','domain'):
    `<h3>${esc(w.domain)}</h3>`+list([['Plan',esc(w.host)],['Status',g.day<=w.until?'Active':'Expired'],['Renewal',stamp(w.until,true)]])+b('web','Renew • '+(w.host==='plus'?'$72':'$30'),'renew')),
  box('Build a storefront',!w?hint('Reserve a fictional address first.'):row(!w.page?b('web','Create landing page • 2 h','page'):tag('Page built'),w.page&&!w.photo?b('web','Add product picture • 1 h','photo'):'',w.page&&!w.shop?b('web','Add catalog • $45','shop'):'',w.shop?b('web','Promote • $24 / 30d','ads'):'')+hint('Your catalog opens after the first farmers market sale. Promotion, pictures and reputation affect orders. A lapsed domain stops new orders.')+nav('market','Check parcels')),
  box('Site preview',w?.page?`<div class="sitePreview"><p class="kicker">${esc(w.domain)}</p><h3>${playerCopy(g.name)}</h3>${w.photo?jar(g.name,g.art,g.ink,16,g.motif):''}<p>Local honey from the Kansas prairie</p>${w.shop?tag('Catalog open'):'Local inquiries'}</div>`:hint('Create a page to preview the fictional storefront.')));
}
export function office(g,u){
  const k=u.section;
  return page('Accounts & operations','Business desk','All businesses, properties, documents, customers and payments are fictional.',
    tabs({home:'Ledger',budget:'Cash calendar',sites:'Land & team',crew:'Crew desk',register:'Registry',mail:'Inbox ('+g.mail.filter(m=>!m.result).length+')',web:'Website'},k)+
    (k==='register'?lessonLink('brand'):k==='home'?lessonLink('debt'):'')+
    (k==='budget'?cashCalendar(g,u):k==='sites'?properties(g):k==='crew'?crewDesk(g,jump(g)):k==='register'?register(g):k==='mail'?inbox(g):k==='web'?web(g):accounts(g)));
}
function notebook(h){
  const history=h.history?.length?h.history:h.reading?[h.reading]:[];
  if(!history.length)return hint('Lift a frame to begin a record of the colony.');
  const side=face=>face.split('-')[0]+(face.endsWith('0')?'A':'B');
  const sketch=r=>{
    if(!r.sketch)return '';
    const {pixels,face}=r.sketch;
    const tiles=['#faf9eb','#f7c1a3','#bd6b2a','#ffb429','#ffe49c','#592f1d'].map((fill,k)=>{
      let d='';
      for(let i=0;i<240;i++)if(+pixels[i]===k)d+='M'+(4+i%24*8+(Math.floor(i/24)%2)*4)+' '+(3+Math.floor(i/24)*7)+'l4 2v4l-4 2-4-2v-4Z';
      return d?`<path fill="${fill}" stroke="#88451b" stroke-width=".6" d="${d}"/>`:'';
    });
    return `<figure class="sketch"><svg viewBox="-1 0 198 76" role="img" aria-label="Comb sketch for frame ${side(face)}">${tiles.join('')}</svg><figcaption><span>${({body:'Lower deep',expansion:'Upper deep',super:'Honey super'})[r.sketch.layer]||'Frame'}</span> ${side(face)} · ${stamp(r.day,true)}</figcaption></figure>`;
  };
  const current=history[0],prior=history[1];
  const diff=(a,b)=>a===b?'even':(a>b?'+':'')+(a-b);
  const trends=prior?list([['Worker frame equivalents',diff(current.adult,prior.adult)],['Food, lb',diff(current.food,prior.food)]])+hint('Estimated change since '+stamp(prior.day,true)+'.'):'';
  const frameNotes=r=>{
    if(!r.records?.length)return '';
    const openSketch=r.survey?row(b('workerDesk','Study these sketches','visit','small','data-id="'+r.survey.id+'"')):'';
    const creatures=['Varroa mite','Small hive beetle','Wax moth larva','Worker honey bee','Queen honey bee','Jumping spider','Queen cup or cell','Fly','Drone honey bee'];
    const titles={body:'Lower deep',expansion:'Upper deep',super:'Honey super'};
    const lines=r.records.map(f=>{
      const cells=cellNames.filter((_,i)=>sighted(f.types,i));
      const names=creatures.filter((_,i)=>i!==6&&sighted(f.seen,i));
      const heading=`<b>${titles[f.layer]}</b> ${f.frame}${f.side?'B':'A'}`;
      const items=[...cells,...(f.cup?[cupNames[f.cup]]:[]),...names];
      return `<li>${heading}<div>${items.map(x=>'<span'+(names.includes(x)?' class="ident"':'')+'>'+esc(x)+'</span>').join(' ')}</div></li>`;
    });
    return openSketch+`<details class="faceReport"><summary>Observed frames <span>${r.records.length}</span></summary>
      <small>Cell types in view and specimens you identified. The same side counts once per box.</small>
      <ul>${lines.join('')}</ul></details>`;
  };
  const visitSummary=v=>v?`<br>${v.minutes} min • ${v.frames} lifts • ${v.rough?'rough':'careful'} • ${(v.hot??v.smoke===3)?'excess smoke':v.smoke?'smoke × '+v.smoke:'no smoke'}${v.losses?' • '+v.losses+' handling losses':''}${v.stung?' • sting':''}`:'';
  const sequence=r=>{
    const q=r.handling?.work;if(!q)return '';
    const messages=[];
    if(q.fitted)messages.push('Covered bars');
    if(q.cleared)messages.push('Edges brushed');
    if(q.forced)messages.push('Forced movement');
    if(q.chilled)messages.push('Brood chilled');
    if(q.damage)messages.push(({frames:'Frame damage',expansion:'Upper deep damage',cover:'Cover damage',super:'Super damage'})[q.damage]);
    if(!messages.length)return '';
    return '<div class="visitNotes">'+messages.map(x=>tag(x,['Brood chilled','Forced movement','Upper deep damage','Super damage','Cover damage','Frame damage'].includes(x)?'warn':'')).join(' ')+'</div>';
  };
  const entries=history.map(r=>line(stamp(r.day,true)+(r.crew?' • Crew':'')+(!r.records&&r.faces?.length?' • '+r.faces.map(side).join(', '):''),esc(r.text)+`<br><span>About</span> ${r.adult} <span>worker frame equivalents</span> • ${r.central===false?'<span>brood unobserved</span>':r.brood+' <span>brood face equivalents</span>'} • ${r.food} <span>lb stores</span>`+visitSummary(r.handling))+sequence(r)+frameNotes(r)).join('');
  const pictures=history.slice(0,2).map(sketch).join('');
  return fold('Compare visits • '+history.length, (pictures?`<div class="sketches">${pictures}</div><small>Comb sketch • cream honey, amber brood, gold pollen and dark empty cells. A sample of the last central face viewed, or the outer comb if that was all you saw.</small>`:'')+hint('The rough worker index uses both sides of a deep frame. Brood area uses one face. A sketch shows workers from the side you marked.')+trends+entries,true);
}
export function journal(g,u){
  const h=hive(g);
  if(u.section==='caseBook'&&u.caseBook)return caseDesk(g,h,u.caseBook);
  if(u.section==='estimate'&&u.survey&&h)return surveyDesk(g,h,u);
  const achievements=Object.entries(EVENTS).filter(([k])=>Object.hasOwn(g.milestones,k));
  const field=box('Hive notebook',jump(g)+row(caseLink(h),b('caseDesk','Compare decisions','trial'))+archiveInfo(g)+(h?form('note',input('text','Add a field observation','','required maxlength="360" autocomplete="off" placeholder="Keep names and details fictional"'),'Save note')+
    surveyEntry(h)+(!h.dead?row(b('dietDesk','Pollen & brood')):'')+(g.keeper?.visits.length&&!h.dead?row(b('keeperDesk','Visit replay','review')):'')+hint(sampleText(h))+sampleBook(h)+traceBook(h)+notebook(h)+entries(h.notes):hint('No selected hive.'))+
    (g.archive.length?fold('Archived colonies',g.archive.map(r=>fold(hiveName(r.name)+' • '+stamp(r.day),hint(esc(r.reason))+archiveLink(r)+entries(r.notes))).join('')):''));
  const timeline='<div>'+swarmBook(g)+box('Yard & business',entries(g.log.slice(0,50))+fold('Earlier entries',entries(g.log.slice(50))))+'</div>';
  const milestones=box('Milestones • '+achievements.length+' / '+Object.keys(EVENTS).length,meter(achievements.length,Object.keys(EVENTS).length)+Object.entries(EVENTS).map(([k,v])=>line(v,Object.hasOwn(g.milestones,k)?stamp(g.milestones[k],true):'Not yet',Object.hasOwn(g.milestones,k)?icon('check'):'')).join(''));
  return page(g.lab?'Developer copy':'Campaign records','Journal','Compare past visits, check cause and effect, and keep your own field notes.',libraryShelf(g)+cols(field,timeline,milestones));
}

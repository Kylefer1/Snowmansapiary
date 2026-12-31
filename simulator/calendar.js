import {openBills,balanceOf,dueDay,policy,revised} from './supplier-bills.js?v=1-23-4';
import {claims,serviceChoices,stockPlan} from './counter-service.js?v=1-23-4';
import {buyers} from './buyers.js?v=1-23-4';
import {DAY,EPOCH,MONTHS,WEEK,BLOOMS,SITES} from './data.js?v=1-23-4';
import {careerDays,date,stamp,dollars,season,yday,hive,marketIn,clamp} from './core.js?v=1-23-4';
import {button as b,icon,esc,hint,line,tag,fold,entries,nav} from './ui.js?v=1-23-4';

// Derived appointments only. Opening a calendar never enqueues or pays anything.
export function monthPlan(g,offset=0){
  const now=date(g.day);
  const start=Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+clamp(offset,0,11),1);
  const cursor=new Date(start),year=cursor.getUTCFullYear(),month=cursor.getUTCMonth();
  const origin=Math.floor((start-EPOCH)/DAY);
  const length=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  const cells=Array.from({length},(_,i)=>{
    const day=origin+i;
    return {day,dayOfMonth:i+1,market:!marketIn(day),items:[]};
  });
  const events=[];
  function add(day,id,text){
    const cell=cells[day-origin];if(!cell||day<g.day)return;
    const item={day,id,text};cell.items.push(item);events.push(item);
  }
  for(const l of g.sites){
    const f=l.field;if(!f)continue;
    if(f.next)add(f.next.day,'field-'+f.next.id,SITES[l.key].name+' • '+(f.next.type==='cut'?'Hay cutting planned':'Crop work near flowers'));
    if(f.water)add(g.day+f.water,'water-'+l.key+'-'+(g.day+f.water),SITES[l.key].name+' • Last day of irrigation');
  }
  for(const o of g.orders)add(o.due,'part-'+o.id,'Parts delivery • order '+o.id);
  for(const o of g.shop.stock)if(o.vendor!=='workshop'&&o.due>g.day)add(o.due,'stock-'+o.id,'Shop stock • lot '+o.id);
  for(const o of g.shop.stock)if(o.grades){
    const p=stockPlan(g,o);
    if(p.refund)add(p.returnBy,'supplier-'+o.id,'Last supplier return • lot '+o.id);
  }
  for(const c of claims(g))if(!c.late)add(serviceChoices(g,c).due,'service-'+c.id,'Customer reply due • claim '+c.id);
  for(const d of g.agreements||[]){
    const cfg=buyers[d.key];
    for(let i=d.round;i<cfg.drops;i++){
      const until=d.until+(i-d.round)*cfg.interval;
      const start=i===d.round?d.opens:until-7;
      const label=cfg.name+' • '+d.qty+' lb',ref='buyer-'+d.id+'-'+(i+1);
      add(start,ref+'-open',label+' • delivery opens');
      add(until,ref+'-close',label+' • delivery deadline');
    }
  }
  for(const r of g.wholesaleLog||[])if(!r.payment)add(r.due,'invoice-'+r.id,'Invoice #'+r.id+' • '+dollars(r.gross)+' due');
  for(const o of g.webOrders)add(o.until,'parcel-'+o.id,'Ship order '+o.id+' by today');
  for(const swarm of g.swarms)if(swarm.reachable&&!swarm.attempted)add(swarm.until,'cluster-'+swarm.id,'Last day to check cluster '+swarm.id);
  if(g.side)add(g.side.due,'side-'+g.side.id,'Neighbor’s repair ready to deliver');
  for(const r of openBills(g)){
    const when=dueDay(g,r);
    if(!revised(r)){
      add(when-policy.before,'terms-start-'+r.id,'Payment plan window opens • #'+r.id);
      add(when+policy.after,'terms-end-'+r.id,'Last day to request a payment plan • #'+r.id);
    }
    add(Math.max(g.day,when),'payable-'+r.id,(when<=g.day?'Overdue supplier':'Supplier due')+' • #'+r.id+' • '+dollars(balanceOf(r)));
  }
  if(g.loan)add(g.loan.next,'loan-'+g.loan.id,'Loan installment • '+dollars(g.loan.payment));
  if(g.web)add(g.web.until,'web-'+g.web.until,'Website renewal');
  if(g.mark?.due)add(g.mark.due,'mark-'+g.mark.id,'Review filing • '+g.mark.stage);
  if(g.difficulty==='realistic'&&g.permitUntil>=g.day)add(g.permitUntil,'permit-'+g.permitUntil,'Last day of the market permit');
  for(const c of cells)if(c.day>g.day&&careerDays(g,c.day)%30===0&&(g.staff.count||g.shop.open||g.sites.length>1))add(c.day,'books-'+c.day,'Payroll and property or counter bills');
  for(const c of cells)if(c.day>g.day&&yday(c.day)===1)add(c.day,'year-'+c.day,'Prior year closes');
  // Aggregate repeated commercial appointments without materializing a thousand DOM nodes.
  const byDay=new Map();
  for(const h of g.hives){
    if(h.dead)continue;
    for(const [key,when,title] of [
      ['queenWatch',h.eggCheck?.due,'Queen notebook review'],
      ['settle',h.pending||undefined,'New stand check'],['review',h.review?.due,'Brood review'],['trip',h.trip||undefined,'Grower payment check'],
      ['hold',h.hold?g.day+h.hold:undefined,'Harvest hold ends'],
      ['monitor',h.monitor?.battery?g.day+h.monitor.battery:undefined,'Monitor battery check'],
      ['sample',h.course?g.day+h.course.days:undefined,'Follow-up mite check']
    ]){
      if(!cells[when-origin])continue;
      const id=key+'-'+when,entry=byDay.get(id)??{id,when,title,count:0,first:h.name};
      entry.count++;byDay.set(id,entry);
    }
  }
  for(const e of byDay.values())add(e.when,e.id,e.title+' • '+(e.count===1?e.first:e.count+' hives'));
  events.sort((a,b)=>a.day-b.day);
  const plants=BLOOMS.filter(([,a,b])=>a<=yday(origin+length-1)&&b>=yday(origin)).map(([name])=>name);
  return {year,month,origin,length,weekday:cursor.getUTCDay(),cells,events,plants};
}
export function planner(g,u){
  const offset=clamp(u?.offset||0,0,11),p=monthPlan(g,offset);
  const selected=p.cells.find(c=>c.day===u?.pickedDay)||p.cells.find(c=>c.day===g.day)||p.cells[0];
  const hidden=' aria-hidden="true"';
  const buttons=p.cells.map(c=>{
    const label=stamp(c.day,true)+(c.market?' • Saturday market':'')+(c.items.length?' • '+c.items.length+' appointments':'');
    const cls='dayCell'+(c.day===g.day?' today':'')+(c.market?' selling':'')+(selected===c?' chosen':'');
    return b('pickDay',c.dayOfMonth+(c.items.length?`<i${hidden}></i>`:''),c.day,cls,`aria-label="${esc(label)}" aria-pressed="${c===selected}"`);
  });
  const move=(n,label,dir,off)=>b('month',icon(dir),n,'small',`aria-label="${label}" ${off?'disabled':''}`);
  const wait=selected.day-g.day;
  const market=selected.market?(selected.day===g.lastMarket?'Market complete':selected.day<g.day?'Past market':'Saturday market'):'';
  const advance=g.mode==='season'&&!g.paused&&!g.retired&&wait>0&&wait<=31?b('untilDay','Play '+wait+(wait===1?' day':' days'),selected.day,'small'):'';
  const selection=`<div class="chosenDay"><strong>${stamp(selected.day,true)}</strong>${market?tag(market,'gold'):''}${advance}</div>`+
    selected.items.map(o=>hint(esc(o.text))).join('');
  return fold('Season calendar',`<div class="monthTools">${move(-1,'Previous month','back',!offset)}<strong>${MONTHS[p.month]} ${p.year} · ${season(p.origin)}</strong>${move(1,'Next month','arrow',offset===11)}</div>
    <div class="monthGrid">${WEEK.map(name=>'<small>'+name+'</small>').join('')}${'<span></span>'.repeat(p.weekday)}${buttons.join('')}</div>`+
    hint('Gold marks game Saturdays. Dots mark planned events. Select a date to review it.')+selection+
    hint('Typical bloom • '+(p.plants.join(', ')||'No major flow')+'. Weather shifts the actual crop.')+
    (p.events.length?fold('Appointments • '+p.events.length,p.events.slice(0,40).map(e=>line(stamp(e.day),esc(e.text))).join('')+(p.events.length>40?hint('Select a dotted day to see all items for that day.'):'') ):'')+
    (offset?b('month','Back to this month',-offset,'small'):''),!!u?.calendarOpen);
}
export function recentChanges(g){
  const h=hive(g);
  const updates=g.log.filter(e=>e.day>=g.day-21&&(!e.hive||e.hive===h?.id)&&['warning','winter','loss','milestone','queen','care','market','crew','landscape'].includes(e.kind));
  return updates.filter((x,i)=>updates.findIndex(y=>y.text===x.text)===i).slice(0,5);
}
export function recentReport(g){
  const unique=recentChanges(g);
  if(!unique.length)return '';
  return fold('Recent changes • '+unique.length,entries(unique)+nav('journal','Full journal'),unique.some(e=>e.day===g.day&&['loss','warning'].includes(e.kind)));
}

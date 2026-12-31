import {SITES,TREATMENTS} from './data.js?v=1-23-2';
import {stamp,dollars,countLabel} from './core.js?v=1-23-2';
import {sampleState,tally,groups} from './crew-care.js?v=1-23-2';
import {plan,routeCapacity,routeNames,travel} from './operations.js?v=1-23-2';
import {button as b,esc,hiveName,line,sub,box,fold,select,number,fields,list,hint} from './ui.js?v=1-23-2';

const stopCount=n=>countLabel(n,'visit');
const cost=q=>stopCount(q.stops.length)+' • '+countLabel(q.hrs,'crew hour')+' • '+dollars(q.fee)+' including travel.';
const methodInfo=k=>{
  const [title,fee,d,desc]=TREATMENTS[k];
  const hold=k==='break'?'Laying pauses for '+countLabel(d,'game day')+'.':'Harvest on hold for '+countLabel(d+5,'game day')+'.';
  return title+' • '+dollars(fee)+' per hive. '+desc+' '+hold;
};
const stampCount=s=>stamp(s.day,true)+' · '+s.count+' / 300';
const summary=(g,site)=>SITES[site].name+' • '+stamp(g.day,true);
export function sampleBook(h){
  const all=[h.sample,...(h.previousSamples||[])].filter(Boolean);
  if(!all.length)return '';
  return fold('Sample history • '+all.length,all.map((s,i)=>{
    const prev=all[i+1];
    const difference=prev?s.count-prev.count:0;
    const action=s.method?TREATMENTS[s.method][0]+' · '+stamp(s.managed,true)+(s.delegated?' · Crew':''):s.used?'Management recorded':s.inProgress?'Taken during management':'';
    return line(stampCount(s)+(s.crew?' · Crew':''),action+(prev?(action?'<br>':'')+'Change from previous sample • '+(difference>0?'+':'')+difference:''));
  }).join('')+hint('Each count is a noisy estimate from one simulated sample. A change can have several causes.'));
}
function history(g){
  const recent=g.routeHistory||[];
  if(!recent.length)return box('Route receipts',hint('The last twelve dispatches will appear here.'));
  const lookup=new Map(g.hives.map(h=>[h.id,h]));
  return box('Route receipts',recent.map(r=>{
    const label=r.method?TREATMENTS[r.method][0]:routeNames[r.task];
    const info=stamp(r.day,true)+' • '+label+' • '+dollars(r.total);
    const names=r.stops.map(id=>lookup.has(id)?hiveName(lookup.get(id).name):'ID '+id);
    return fold(info,hint(SITES[r.site].name+' · #'+r.id)+list([['Visits',r.stops.length],['Crew hours',r.hours],['Travel',dollars(r.trip)],['Keeper hours',r.travel],['Supplies',dollars(r.total-r.trip)],['Harvest',r.crop+' lb']])+
      (r.method?hint('Count filter • '+r.minimum+' / 300'):'')+
      '<p class="crewList">'+names.join(' · ')+'</p>');
  }).join(''));
}
function queue(g){
  const counts=tally(g);
  const totals=Object.entries(groups).map(([k,label])=>[label,counts[k]]).filter(([k,n])=>n>0);
  const due=g.hives.filter(h=>h.site===g.location&&['follow','positive','old'].includes(sampleState(g,h)))
    .sort((a,b)=>a.sample.day-b.sample.day||b.sample.count-a.sample.count||a.plot-b.plot);
  return box('Review queue',hint(summary(g,g.location))+(totals.length?list(totals):hint('No hives on this property.'))+
    (due.length?fold('Oldest records first',due.slice(0,12).map(h=>line(hiveName(h.name),
      stampCount(h.sample)+'<br>'+groups[sampleState(g,h)],b('select','Open',h.id))).join('')+(due.length>12?hint('Showing the first 12 records.'):'') ):'')+
    hint('Monitor without intervening, or review positive samples. Once work ends, use Mite monitoring for a fresh check.')+
    sub('sites','Plan monitoring or hire staff'));
}
export function crewDesk(g,selector){
  const methods={'':'Choose an option',...Object.fromEntries(Object.entries(TREATMENTS).map(([k,[label]])=>[k,label]))};
  const work=box('Follow up on samples',selector+list([['Free crew hours',routeCapacity(g)],['Trip charge',dollars(travel(g,g.location).cost)]])+
    hint('A count alone cannot tell you when to act in a real hive. These filters only plan visits in the game. No automatic treatments.')+
    '<form data-form="followUp">'+select('method','Simulated management',methods,'')+
    fields(number('minimum','Minimum count per 300',1,1,300),number('qty','Maximum stops',Math.min(12,Math.max(1,routeCapacity(g))),1,500))+
    hint('Review unused positive samples up to 16 game days old, starting with the oldest. Changing a filter rebuilds the selection.')+
    '<div data-candidates></div><div data-estimate role="status"></div><button type="submit" class="primary" disabled>Review dispatch</button></form>');
  return '<div class="columns crewDesk"><div>'+queue(g)+'</div>'+work+'<div>'+history(g)+'</div></div>';
}
export function picked(form){
  return Array.from(form.querySelectorAll('[data-hive]:checked'),el=>Number(el.dataset.hive));
}
export function updateFollowUp(g,form,target){
  const candidates=form.querySelector('[data-candidates]'),estimate=form.querySelector('[data-estimate]'),review=form.querySelector('[type=submit]');
  const {method,minimum,qty}=Object.fromEntries(new FormData(form));
  review.disabled=true;
  if(!method||!form.checkValidity()){
    candidates.replaceChildren();estimate.replaceChildren();return;
  }
  const a={method,minimum};
  if(!target.hasAttribute('data-hive')){
    const q=plan(g,'review',qty,a),lookup=new Map(g.hives.map(h=>[h.id,h]));
    const excluded=Array.from(q.blocked,([reason,n])=>line(n+' × '+esc(reason),'')).join('');
    const names=q.stops.map(stop=>{
      const h=lookup.get(stop.id);
      return `<label class="tick"><input type="checkbox" checked data-hive="${h.id}"><span>${hiveName(h.name)}<small>${stampCount(h.sample)}</small></span></label>`;
    }).join('');
    candidates.innerHTML=hint(methodInfo(method))+hint(q.total+' eligible colonies')+(excluded?fold('Unavailable for this option',excluded):'')+
      (names?'<fieldset><legend>Selected colonies</legend><div class="crewList">'+names+'</div></fieldset>':'');
  }
  const q=plan(g,'review',qty,{...a,picks:picked(form)});
  estimate.innerHTML=(q.stops.length?hint(cost(q)):'')+(q.issue?hint(q.issue,true):'');
  review.disabled=!!q.issue;
}
export function routeConfirmation(g,a,q){
  const where=summary(g,g.location)+'. ';
  const info=a.key==='review'?methodInfo(a.method)+' ':'';
  return where+info+cost(q)+(q.crop?' Expected extraction '+q.crop+' lb.':'')+
    (a.key==='review'?' Only the selected hives will be visited. A new sample is needed after the window.':'');
}

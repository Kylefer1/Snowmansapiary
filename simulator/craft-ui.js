// Pure descriptions and form previews. Stock only changes in the model.
import {PARTS,VENDORS} from './data.js?v=1-23-3';
import {hive,stamp,dollars,countLabel,sum} from './core.js?v=1-23-3';
import {upperBrood} from './colony.js?v=1-23-3';
import {woods,starters,vendorNotes,partPlan,namedPart,exterior,framed,partGate,defective,repairable,spaceName,fitIssues} from './woodware.js?v=1-23-3';
import {button as b,esc,hiveName,tag,line,row,box,fold,form,select,number,tick,fields,hint} from './ui.js?v=1-23-3';

const options=(table,pick)=>Object.fromEntries(Object.entries(table).map(([k,v])=>[k,pick(v,k)]));
const names=options(PARTS,([s],k)=>k==='super'?'Honey super & frames':s);
const widths={8:'8 frames',10:'10 frames'};
const woodOptions=options(woods,w=>w.label);
const combOptions=options(starters,w=>w.label);
const supplierNames=options(VENDORS,([name,,days])=>name+' • '+countLabel(days,'day'));
const partButton=(p,k,name,style='')=>b('part',name,k,style,'data-id="'+p.id+'"');

function quoteText(q){
  return q.line+' • '+dollars(q.cost)+(q.spec.vendor==='self'?' for materials':' with freight')+' • '+q.when;
}
function optionsFor(g,build){
  const key=build?'frames':'super',width=hive(g)?.width||10,type=build?'build':'orderPart';
  const q=partPlan({type,key,width,qty:1,vendor:'coop'},g);
  const visible=key==='super'?'':' hidden';
  return form(type,
    fields(select('key','Part',names,key),select('width','Width',widths,width))+
    '<div data-fit="depth"'+visible+'>'+select('depth','Super depth',{medium:'Medium • more storage',shallow:'Shallow • lighter load'},'medium')+'</div>'+
    '<div data-fit="wood"'+visible+'>'+select('wood','Exterior',woodOptions,'pine')+tick('finish','Finished exterior • $2.60 each')+'</div>'+
    '<div data-fit="foundation">'+select('foundation','Comb',combOptions,'wax')+'</div>'+
    (build?'':fields(select('vendor','Supplier',supplierNames,'coop'),number('qty','Quantity',1,1,40)))+
    '<output class="quote" aria-live="polite">'+esc(quoteText(q))+'</output>',
    build?'Review build':'Review order');
}
export function reviewPart(g,el,a){
  const show={depth:a.key==='super',wood:exterior(a.key),foundation:framed(a.key)};
  for(const item of el.querySelectorAll('[data-fit]'))item.hidden=!show[item.dataset.fit];
  const output=el.querySelector('output');
  try{output.textContent=quoteText(partPlan({...a,type:el.dataset.form},g))}
  catch{output.textContent='Choose a quantity from 1 to 40.'}
}
function gauge(p){
  if(p.gap===undefined)return '';
  const mark=spaceName(p.gap),value=(p.gap/10).toFixed(1);
  const message=mark==='Tight'?'Joints can build up propolis.':mark==='Wide'?'Bees may bridge the space with wax.':'Within the modeled fit band.';
  return `<div class="fitGauge" aria-label="${value} mm, ${mark}">
    <span><strong>${value} mm</strong> • ${mark}</span>
    <svg viewBox="0 0 160 22" aria-hidden="true">
      <rect x="3" y="8" width="154" height="6" rx="3" fill="currentColor" opacity=".2"/>
      <rect x="50" y="8" width="60" height="6" fill="currentColor" opacity=".7"/>
      <path d="M50 5V17M110 5V17" stroke="currentColor" stroke-width="1.5"/>
      <path d="M${Math.max(5,Math.min(155,(p.gap-35)*1.925+3))} 2v18" stroke="var(--ink)" stroke-width="5"/>
    </svg><small>${message}</small></div>`;
}
const details=(k,p)=>[
  p.width+' frames',p.depth,Math.round(p.condition)+'% condition',countLabel(p.age,'day'),
  p.wood&&woods[p.wood].label,p.wood&&Math.round(p.finish)+'% finish',
  p.foundation&&starters[p.foundation].label,p.foundation&&p.drawn+'% drawn',
  p.resin>=1&&Math.round(p.resin)+'% resin buildup',p.bridge>=1&&Math.round(p.bridge)+'% wax bridging'
].filter(Boolean).join(' • ');

export function onStand(g,h){
  if(!h)return hint('No selected hive.');
  const fit=fitIssues(h);
  const affected=Object.values(h.parts).filter(p=>p.wood&&p.finish<95).length;
  return Object.entries(h.parts).map(([k,p])=>'<div class="piece">'+
    line(namedPart(k,p),esc(details(k,p)),p.condition<55?tag('Worn','warn'):'')+gauge(p)+'</div>').join('')+
    (fit.exposed?hint('A weathered seam can let in rain or robbers. Inspect wear and fit.',true):'')+
    (fit.wide||fit.tight||fit.sticky?hint('Uneven joins can make a frame harder to lift. Correcting them takes two hours.')+b('care','Refit joints • $7.50','square'):'')+
    (affected?hint('Renew worn exterior protection in two hours.')+b('care','Refresh finish • $6.50','refinish'):'');
}
export function workshopParts(g,h){
  const inTransit=sum(g.orders.map(o=>o.qty));
  const parts=box('Source compatible parts',optionsFor(g,false)+
    hint('Freight is $3.50 per order. Realistic adds two days. Bad weather can delay a delivery once.')+
    fold('Grade, reviews & returns',hint('Fictional reviews. A grade is a supplier target. Each delivered unit has its own condition and fit.')+Object.entries(VENDORS).map(([k,[name,mult,,grade,copy]])=>line(name,copy+' Grade '+grade+' • '+Math.round(mult*100)+'% of list. '+vendorNotes[k])).join('')+Object.entries(PARTS).map(([k,[name,cost,depth]])=>line(name,depth+' • '+dollars(cost))).join(''))+
    fold('Wood, comb & clearance',Object.values(woods).concat(Object.values(starters)).map(v=>line(v.label,v.note)).join('')+
      hint('In this scenario 6–9 mm is the clear band. Tight joints collect propolis. Wide gaps may fill with wax or leave a seam exposed. You can refit an uneven spare, which voids its return. Badly distorted parts cannot go on a hive.')+
      hint('Filling out new comb takes workers, flight time and forage. Empty sections add usable room gradually. Used kits and ready-to-fit boxes have drawn comb. A shallow super weighs less and holds less. A match requires both width and depth.'))+
    fold('Build in the workshop',hint('Build one at a time. Pay 56% of the adjusted list price plus any finish. Skill improves fit and condition.')+optionsFor(g,true))+
    (g.orders.length?fold('In transit',g.orders.map(o=>line(namedPart(o.key,o)+' × '+o.qty,stamp(o.due)+' • '+o.width+' frames'+(o.late?' • delayed by weather':''))).join(''),true):''));
  const store=box('Spare parts',hint(g.spares.length+' on hand + '+inTransit+' incoming • 150 storage spaces.')+
    (g.spares.length?g.spares.map(p=>{
      const issue=h&&!h.dead?partGate(h,p,upperBrood(h)):'Select a living colony for a fit check.';
      const vendor=VENDORS[p.vendor]?.[0]||(p.vendor==='self'?'Workshop':'Recovered');
      const refundable=defective(p)&&p.returnBy>=g.day,fix=repairable(p);
      const sale=Math.floor(Math.min(PARTS[p.key][1],p.paid)*p.condition/205);
      return fold('#'+p.id+' • '+namedPart(p.key,p)+' • '+p.width+' frames',hint(esc(details(p.key,p)))+gauge(p)+
        hint(vendor+' • '+(p.returnBy>=g.day?'defect returns through '+stamp(p.returnBy):'final sale'))+
        (issue?hint(esc(issue),true):hint((fix?'Width matches, but the clearance needs attention on ':'Fits ')+hiveName(h.name)+'. Fitting takes an hour plus any travel.',fix))+
        (fix?hint('Refitting takes an hour and ends return rights.'): '')+
        row(issue?'':partButton(p,'install','Fit','primary'),refundable?partButton(p,'return','Return • '+dollars(p.paid)):'',
          fix?partButton(p,'refit','Refit • $2.75'):'',partButton(p,'sell','Sell • '+dollars(sale),'quiet')),
        g.spares.length<=4||refundable);
    }).join(''):hint('No loose parts. Kits for new colonies stay with shared equipment.')));
  return {parts,store};
}

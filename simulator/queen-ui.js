import {lessonLink} from './reader.js?v=1-23-4';
// A teaching plate, a notebook of past visits, and a decision. Keep all
// hidden clocks and pollen, age or mating scores in Developer Options.
import {PEG,QUEENS} from './data.js?v=1-23-4';
import {clamp,countLabel,dollars,stamp,travel} from './core.js?v=1-23-4';
import {button as b,icon,esc,hiveName,nav,sub,select,list,lead,hint,row,fold,box,tag,line} from './ui.js?v=1-23-4';
import {exchangePlan} from './apiary.js?v=1-23-4';
import {castes,cases,phaseAt,development,example} from './queen-art.js?v=1-23-4';
import {cupNames} from './face-log.js?v=1-23-4';

const pick=(key,title,active)=>b('qPick',title,key,active?'primary':'','aria-pressed="'+active+'"');
const ageOf=u=>clamp(Math.floor(u.qDay??PEG.queen),0,28);
const dayAt=(day,active)=>b('qDay',String(day),day,active?'primary':'','aria-label="Day '+day+'" aria-pressed="'+active+'"');
const presets=[0,3,8,9,16,21,24];
function timeLesson(age){
  if(age<3)return 'A fertilized egg can give rise to a worker or a queen. The food and care a female larva receives shape her development. A drone usually develops from an unfertilized egg.';
  if(age<8)return 'A newly hatched larva depends on nurse bees. A colony that loses its queen needs eggs or very young female larvae to raise another on its own.';
  if(age<10)return 'Capping is a transition. Some teaching tables put worker capping near day 8, others near day 9. This model uses day 9.';
  if(age<12)return 'Under the wax cap, the larva stretches along the cell and spins a cocoon. This stage is called a prepupa. The illustration cuts through the wall to show what a closed cell hides.';
  if(age<16)return 'The eyes of a pupa begin to darken before the rest of its body. Color changes take time. They cannot give you an exact age for the bee inside.';
  if(age<21)return 'The young queen has emerged in this example. Orientation and mating flights still lie ahead. Weather and drones nearby can change the outcome.';
  if(age<24)return 'The first workers from a day of laying are only now emerging. A change of queen takes much longer to change the behavior of the whole workforce.';
  return 'The drone has emerged. A young queen may have mated by now, but time since the egg was laid cannot establish mating success. Look for a new pattern of laying.';
}
function ageImage(age){
  const line=(c)=>[PEG.egg,c.cap,c.pupa,c.adult,28].map((v,j,a)=>
    `<i class="qs${j}" style="flex-basis:${(v-(a[j-1]||0))/28*100}%"></i>`).join('');
  return `<div class="qHeading" aria-hidden="true">${castes.map(c=>`<b>${c.name}</b>`).join('')}</div>${development(age)}
    <div class="qPhases" aria-live="polite"><strong class="visuallyHidden">Day ${age}</strong>${castes.map(c=>`<div data-phase="${c.key}">
      <span class="visuallyHidden">${c.name}</span><strong>${phaseAt(c,age)}</strong>
      <div class="qTrack" aria-hidden="true">${line(c)}<i style="left:${age/28*100}%"></i></div>
      <small>${age<c.adult?'Emergence around day '+c.adult:'Emerged around day '+c.adult}</small></div>`).join('')}</div>`;
}
function clockPlate(u){
  const age=ageOf(u);
  return `<div class="qAge"><label for="qRange">Days since the egg was laid</label><output id="qNumber" for="qRange">${age}</output></div>
    <div id="qIllustration">${ageImage(age)}</div>
    <div class="qSlider">${b('qStep',icon('minus'),-1,'','aria-label="One day earlier"')}
      <input type="range" id="qRange" min="0" max="28" step="1" value="${age}" aria-describedby="qNote">
      ${b('qStep',icon('plus'),1,'','aria-label="One day later"')}</div>
    <div class="qDays">${presets.map(n=>dayAt(n,n===age)).join('')}</div>
    <p class="qLesson" id="qNote">${timeLesson(age)}</p>
    ${hint('Typical timing from egg to adult. Enlarged cutaways show a simplified sequence. Moving this slider does not advance game time.')}`;
}
export function showAge(u,n){
  u.qDay=clamp(Math.round(n),0,28);
  const el=document.getElementById('qRange');
  if(!el)return;
  el.value=String(u.qDay);
  document.getElementById('qNumber').textContent=String(u.qDay);
  document.getElementById('qIllustration').innerHTML=ageImage(u.qDay);
  document.getElementById('qNote').textContent=timeLesson(u.qDay);
  for(const btn of document.querySelectorAll('.qDays button')){
    const on=+btn.dataset.key===u.qDay;
    btn.classList.toggle('primary',on);btn.setAttribute('aria-pressed',String(on));
  }
}
function plate(u){
  const index=cases.findIndex(o=>o.key===u.qTopic),c=cases[index];
  const tabs=row(pick('clock','Brood calendar',!c),...cases.map(t=>pick(t.key,t.title,t===c)));
  const art=c?`<figure>${example(index)}<figcaption><h4>${c.title}</h4>${c.caption}</figcaption></figure>
    <p class="qLesson">${c.check}</p>${hint('These are teaching examples. Position and appearance suggest possibilities. They cannot identify the reason for a cell on their own.')}`:clockPlate(u);
  return box('',tabs+`<div id="qPlate">${art}</div>`+lessonLink('queen')+`<a class="qSource" href="field-guide.html#queens" target="_blank" rel="noopener">How we know • Sources and uncertainty</a>`,'qStudy');
}
function chooseReadings(g,h){
  const latest=h.reading;
  if(!latest&&g.lab)return [];
  const records=(h.history||[]).filter(r=>r.day<=g.day&&r.central);
  if(latest?.central&&latest.day<=g.day&&(!records.length||records[0].day!==latest.day||records[0].text!==latest.text))records.unshift(latest);
  const first=records[0];
  return [first,records.find(r=>r.day<first?.day)].filter(Boolean);
}
function visitRecord(g,r){
  const queens=r.records?.filter(f=>f.seen&16).length||0;
  const detail=queens>1?'Queen sightings on two faces may reflect movement or coexistence.':queens?'Queen sighted on a frame. Mating status unknown.':'';
  return `<div class="qSlip"><div class="sectionHead"><strong>${stamp(r.day,true)}</strong>
    <small>${r.day===g.day?'Today':countLabel(g.day-r.day,'day')+' ago'}</small></div>
    <p>${esc(r.text)}</p>${detail?hint(detail):''}${r.cell===3?row(b('qPick',cases[2].title,'emergency','quiet'),b('qPick',cases[3].title,'change','quiet')):r.cell?b('qPick',cupNames[r.cell],cases[r.cell-1].key,'quiet'):''}</div>`;
}
function compare(g,h){
  const [r,prior]=chooseReadings(g,h),x=h.exchange;
  const past=prior?fold('Compare with the prior day visited',visitRecord(g,prior)):'';
  const caveat=!r?'A central frame check gives you a starting point. Watching the entrance alone cannot establish queen status.':
    r.transferred?'The frame carried brood from another colony. Its eggs are unreliable evidence of local laying.':
    r.uneven?'A patchy pattern has several explanations. Compare food, pests, recent handling, weather and the next patch of brood.':
    r.cell===3?'A cell among the brood can accompany sudden queen loss or quiet replacement. The timing of eggs can help distinguish them.':
    r.cell===2?'Crowding and lower cells can go together before swarming. Check how much space is usable and whether a group has left.':
    r.cell===1?'An empty cup can be part of ordinary comb. Look for a change in occupancy before drawing conclusions.':
    r.eggs?'Eggs suggest recent laying. They do not establish how long a queen will keep laying or whether she is still present.':
    prior?.eggs?'Laying evidence has changed. A brood break, a new queen on a flight or simply the frames you chose can explain a gap.':
    'Missing eggs on one visit are inconclusive. Weather, time of year and the frames examined matter.';
  const latest=h.reading;
  const newOuter=latest&&!latest.central&&latest.day<=g.day;
  return box('Evidence from this hive',
    (newOuter?hint('The most recent visit missed the brood nest. Earlier evidence may be stale.',true):'')+
    (r?visitRecord(g,r):hint('No recorded central frames yet.'))+
    past+(x?line(x.sent?'Brood sent':'Brood received',x.warped?'Before a calendar jump':stamp(x.day,true)):'')+
    `<p class="qLesson">${caveat}</p>`+row(b('inspect',icon('eye')+' Inspect hive','','primary'),nav('journal','Journal')),'qEvidence');
}
function review(g,h){
  const due=h.eggCheck?.due;
  return box('Look again later',(due!==undefined?line('Queen notebook review',stamp(due,true),tag(due<=g.day?'When conditions allow':'Planned')):'')+
    hint('Add a game calendar reminder. A central check on or after that day clears it. It never opens a hive or penalizes you for waiting.')+
    row(...[7,14,24,28].map(n=>b('eggCheck',countLabel(n,'day'),n)),due!==undefined?b('eggCheck','Clear reminder',0,'plain'):''));
}
export function queenQuote(g,h,key){
  const trip=travel(g,h.site),price=QUEENS[key][1];
  return [dollars(price+trip.cost),(trip.hours+2)+' h',trip.cost?'Travel included':''].filter(Boolean).join(' • ');
}
function options(g,h,u){
  const local=g.hives.filter(d=>d!==h&&!d.dead&&d.site===h.site);
  const donor=local.find(d=>d.id===u.qDonor)||local[0];
  const plan=donor?exchangePlan(g,h,donor):null;
  const eligible=plan&&!plan.issue;
  const choices=plan?select('chooseDonor','Donor on this property',Object.fromEntries(local.map(d=>[d.id,d.name])),donor.id)+
    (eligible?line('Exchange cost',[dollars(plan.cost),plan.time+' h',plan.trip.cost?'Travel included':''].filter(Boolean).join(' • '),b('giveBrood','Review exchange',donor.id,'primary')):hint(plan.issue,true)):
    hint('You need a second living colony on this property.');
  const breeders=Object.entries(QUEENS).map(([k,[name,,,,copy]])=>line(name,copy,b('requeen',queenQuote(g,h,k),k))).join('');
  return box('Choices for the next visit',
    hint('Consider waiting while a successor develops. Early action can interrupt a replacement that is already under way.')+
    fold('Exchange a frame of brood',
      hint('A strong colony trades a frame of brood for open comb. Both hives are disturbed. The donor loses future workers and no adult queen moves with the frame.')+
      hint('The game checks compatibility, recent central observations and samples. These simplified checks cannot rule out disease or make real transfers safe.')+choices,
      !!eligible)+
    fold('Introduce a mated queen',hint('An introduction ends any developing replacement. Acceptance can fail. Existing workers keep their traits until new generations emerge.')+breeders)+
    row(sub('health','Health & stores'),b('watch','Watch entrance')));
}
function developer(g,h){
  if(!g.lab)return '';
  const q=h.royal;
  const current={laying:'Laying queen',absent:'Queen absent',raising:'Queen in cell',virgin:'Young queen'};
  const stage={cell:'Queen in cell',virgin:'Before flights',flights:'Flight window',mated:'After mating'};
  const rows=[['Primary',current[h.queen]],['Queen age in days',['laying','virgin'].includes(h.queen)?h.queenAge:'—'],['Developing candidate',q?stage[q.step]:'None']];
  if(q)rows.push(['Age from egg',countLabel(q.age,'day')],['Mother present',q.mother?'Yes':'No'],['Flight days used',q.trips],['Next stage check',stamp(h.queenDue,true)]);
  if(h.family)rows.push(['Generations raised',h.family.depth],['Worker eggs laid',h.family.first?'Yes':'No']);
  if(h.exchange)rows.push([h.exchange.sent?'Brood sent':'Brood received',h.exchange.count]);
  return box('',fold('Developer Options • Queen state',hint('Hidden test values. These counts describe the game only.')+list(rows)),'qDebug');
}
export function queenDesk(g,h,u){
  return `<section class="page qDesk">
    <div class="sectionHead"><div>${lead(hiveName(h.name),'Queen notebook')}</div>
    ${b('scoutBack',icon('back')+' Back to yard')}</div>
    <div class="qGrid"><div>${plate(u)}${developer(g,h)}${review(g,h)}</div>
    <div>${compare(g,h)}${options(g,h,u)}</div></div>
  </section>`;
}

import {GEAR,SITES} from './data.js?v=1-23-1';
import {hive,choice,amount,clamp,dollars,stamp} from './core.js?v=1-23-1';
import {row,line,box,lead,tag,fold,button as b,esc,hiveName,list,hint,nav} from './ui.js?v=1-23-1';
import {lessonLink} from './reader.js?v=1-23-1';
import {nucPlan} from './apiary.js?v=1-23-1';
import {conditions,observed,woodCredit} from './loss-record.js?v=1-23-1';
import {examples,paths,measures,replay,length} from './loss-trial.js?v=1-23-1';

const titles={dead:'Colony lost',left:'Swarm moved on',removed:'Official removal',joined:'Colonies joined',test:'Developer test loss'};
const topics={notes:'Field records',model:'Model history',plan:'Recovery budget',trial:'Compare decisions'};
const tagLine=x=>'<span>'+esc(x)+'</span>';
const parts=(...a)=>a.filter(Boolean).map(tagLine).join(' · ');
const two=(a,b)=>'<div class="outcomePair"><div>'+a+'</div><div>'+b+'</div></div>';
const control=(key,v,title,on,attrs='')=>b('caseControl',title,key,on?'active':'',
  'data-value="'+esc(v)+'"'+(typeof on==='boolean'?' aria-pressed="'+on+'"':'')+attrs);
const endpoint=(a,b,units='')=>a+' → '+b+units;
const shortDate=d=>stamp(d).split(', ')[1]||stamp(d);
export function caseLink(h){
  return b('caseDesk',h?.dead?'Review colony history':'Colony history','current');
}
export function archiveLink(entry){
  return entry.caseFile?row(b('caseDesk','Open colony record',entry.caseFile.id)):'';
}
export function archiveInfo(g){
  const t=g.outcomes||[0,0,0,0,0];
  return fold('Colony outcomes',list([['Deaths',t[0]],['Swarms that left after capture',t[1]],['Official removals',t[2]],
    ['Consolidations',t[3]],...(g.lab?[['Developer test losses',t[4]]]:[])])+
    hint('Totals start with the dated history feature. A captured swarm can move on. A joined colony continues in another box. Neither counts as a colony death.')+
    hint('The latest 50 cleared stands retain a record. Earlier versions keep their original notes without a reconstructed timeline.')+
    row(b('caseDesk','Compare decisions','trial')));
}
export function openCase(g,key){
  const ref=key==='current'||key==='trial'?0:amount(key,1,g.serial);
  const source=ref?g.archive.find(a=>a.caseFile?.id===ref):hive(g);
  const last=Math.max(0,(source?.caseFile?.weeks.length||1)-1);
  return {ref,origin:key==='trial'?'trial':'current',last,
    tab:key==='trial'?'trial':'notes',week:last,example:'seam',action:'repair',metric:'food',day:19};
}
export function caseControl(state,key,value){
  if(key==='tab')state.tab=choice(value,topics);
  if(key==='week')state.week=amount(value,0,25);
  if(key==='interval')state.week=clamp(state.week+amount(value,-1,1),0,state.last);
  if(key==='example')state.example=choice(value,examples);
  if(key==='action')state.action=choice(value,paths);
  if(key==='metric')state.metric=choice(value,measures);
  if(key==='day')state.day=amount(value,0,length);
  if(key==='step')state.day=clamp(state.day+amount(value,-1,1),0,length);
}
export function clearPrompt(h){
  const value=woodCredit(h);
  return ['Clear this equipment?',(value?dollars(value)+' • ':'')+
    (value?'Woodware credit only. Remaining stores cannot be sold.':'No salvage credit. No equipment or stores will be returned.')+
    ' The journal keeps a record and the stand becomes available.','Clear the stand'];
}

function evidenceRow([day,type,a,b,c,d]){
  let title,body;
  if(type===0){
    title='Frame check';
    body=parts('Approximate worker frame equivalents')+' '+a+' · '+b+' lb · '+
      parts(c===2?'Eggs recorded':c?'No eggs seen':'No central view')+
      (c?'<br>'+tagLine('Brood face equivalents')+' '+d:'');
  }else if(type===1){
    title='Adult sample';
    body=a+' / 300 · '+parts('Mites counted',b?'During management':'');
  }else{
    title='Entrance record';
    body=parts(a&1?'Gap observed':'No gap recorded',a&2?'Sticky surface':'',a&4?'Fighting seen':'',
      a&8?'Wax debris':'',a&16?'Narrow entrance':'');
  }
  return '<li data-observation="'+type+'"><strong>'+stamp(day,true)+'</strong><h4>'+title+'</h4><p>'+body+'</p></li>';
}
function clues(evidence){
  const visible=test=>evidence.some(test);
  const door=visible(a=>a[1]===2&&(a[2]&1));
  const flight=visible(a=>a[1]===2&&(a[2]&4));
  const sample=visible(a=>a[1]===1);
  const seen=visible(a=>a[1]===0&&a[4]);
  return two(box('What was on file?',hint('The latest six records of each kind are shown, newest first. Frame and food estimates are approximate. An unrecorded day gives no evidence either way.')+
      (evidence.length?'<ol class="caseLog">'+evidence.map(evidenceRow).join('')+'</ol>':hint('No frame, sample or entrance record was available.'))),
    box('Questions for the next visit',
      hint(door?'There was a gap at the entrance or cover. Was forage scarce when the bees could fly? Did the stores change afterward?':
        'A gap can go unnoticed. Look for dated entrance observations before connecting activity to a food loss.')+
      hint(flight?'Fighting was observed. Look for changes in weight, exposed food or wax fragments. A fight does not identify a source colony.':
        'Traffic alone cannot distinguish a busy nectar flow from visitors taking stores.')+
      hint(sample?'A sample describes one group on a specific day. A later decline can have several contributing factors.':
        'No adult sample here. Seeing a mite, or failing to see one, cannot establish the burden.')+
      hint(seen?'Compare brood at different visits. Some cells can be empty as workers emerge. A quiet period can follow a swarm or seasonal change.':
        'Without a central view these notes cannot establish a lack of brood.')+
      row(lessonLink('robbing'),lessonLink('mites'))));
}

const signs=[
  ['gap','A seam, poor fit or lean exposed an opening.'],
  ['lean','Flying conditions coincided with little incoming nectar.'],
  ['raid','Some food actually left with visitors.'],
  ['hunger','The cluster drew less energy than it needed.'],
  ['position','Some food remained out of reach during a shortfall.'],
  ['wet','Moisture added to the strain.'],
  ['brood','A nursing shortage affected younger larvae.'],
  ['pressure','Earlier mite pressure was still affecting the workforce.'],
  ['pause','At some point the colony lacked an active laying queen.'],
  ['depart','A swarm carried away workers and food.'],
  ['snow','The lower entrance was obstructed. Another exit can matter.'],
  ['hold','The game restricted movement during a brood concern.']
];
function eventList(r){
  const dates=[];
  for(const [slot,title] of [[13,'Exposed opening'],[12,'Food taken'],[11,'First unmet energy need'],[17,'Food present during a shortfall']]){
    const w=r.weeks.find(row=>row[slot]);
    if(w)dates.push([w[0]+w[slot]-1,title,r.weeks.indexOf(w)]);
  }
  dates.sort((a,b)=>a[0]-b[0]);
  dates.push([r.day,titles[r.kind],r.weeks.length-1]);
  return '<ol class="storyStops">'+dates.map(([day,title,i])=>
    '<li>'+control('week',i,'<strong>'+stamp(day,true)+'</strong>'+tagLine(title))+'</li>').join('')+'</ol>';
}
function reconstruction(r,state,reason){
  if(!r)return box('No reconstruction',hint('Only closed colonies with a saved history have a model replay. Check the dated field records or compare teaching copies.'));
  const last=r.weeks.length-1,chosen=state.week<0?last:Math.min(last,state.week);
  const q=r.weeks[chosen];
  const cause=box('At the end',tag(titles[r.kind])+hint(esc(reason))+
    list([['Adults just before closure',r.end[0]],['Developing bees',r.end[1]],['Honey left',r.end[2]+' oz'],['Other energy feed',r.end[3]+' oz']])+
    hint('A closure is a game event. The colony could no longer sustain itself, left, was removed or joined another colony. Adults remaining at closure are counted before the box is cleared.')+
    (r.held?hint('A brood concern restricted movement. In the game, none of this equipment is released. A real concern needs a qualified local assessment.',true):''));
  if(!q)return cause+hint('There were no completed days to reconstruct.');
  const index=box('First events in this window',eventList(r)+
    hint('These are the earliest recorded occurrences in the retained weeks. A signal can have begun earlier. The order can support an explanation without proving it.')+
    fold('All recorded weeks',row(...r.weeks.map((a,i)=>control('week',i,shortDate(a[0]),i===chosen)))));
  const count=key=>r.weeks.reduce((n,w)=>n+w[key],0);
  const totals=box('Across the retained weeks',
    hint(stamp(r.weeks[0][0],true)+' – '+stamp(r.weeks[last][1],true))+
    list([['Food taken by visitors',count(7)+' oz'],['Defenders lost',count(8)],
      ['Days short of energy',count(9)],['Younger larvae lost to shortage',count(10)]])+
    hint('Totals cover the dates shown here. They exclude losses from before the first saved day. Stories can start earlier.'),'periodTotals');
  const signals=signs.filter(([k])=>q[2]&conditions[k]).map(([,s])=>'<li>'+s+'</li>').join('');
  const panel=box('Inside this interval',
    '<div class="caseDate" role="status">'+stamp(q[0],true)+(q[1]===q[0]?'':' – '+stamp(q[1],true))+'</div>'+
    row(control('interval',-1,'Earlier',undefined,chosen===0?' disabled':''),
      control('interval',1,'Later',undefined,chosen===last?' disabled':''))+
    (signals?'<ul class="storySigns">'+signals+'</ul>':hint('None of the tracked pressures was flagged in this interval.'))+
    list([['Adult workers and drones',endpoint(q[3],q[4])],['Developing bees',endpoint(q[15],q[16])],
      ['Honey and energy feed',endpoint(q[5],q[6],' oz')],['Adults emerged',q[14]],
      ['Food taken by visitors',q[7]+' oz'],['Defenders lost',q[8]],
      ['Days short of energy',q[9]],['Younger larvae lost to shortage',q[10]]])+
    hint('Arrows compare the opening and closing values. Foraging, consumption, visits and transfers can change the balance too. Weekly totals include each simulated day once.'),'intervalCard');
  return hint('This reconstruction uses the underlying simulation. It is available after closure. The field record is the evidence your keeper had at the time.')+two(index+cause,panel+totals);
}

function budget(g,h,entry,file){
  const dead=!entry&&h?.dead,credit=dead?woodCredit(h):0;
  const plan=nucPlan(g),kit=g.gear.spare?0:GEAR.spare[1];
  const total=kit+plan.cost,available=g.cash+credit;
  const space=dead||plan.plot!==undefined;
  const settled=entry?.clearance;
  const money=box('Money and equipment',
    (file?list([['Wallet at closure',dollars(file.end[5])],['Harvested before closure',file.end[4]+' oz'],
       ['Honey left on the stand',file.end[2]+' oz'],['Separate energy feed',file.end[3]+' oz']]):'')+
    (settled?line('Already credited',stamp(settled[0],true)+' · '+dollars(settled[2])+
       (settled[1]?' · '+tagLine('Ledger entry')+' #'+settled[1]:'')):'')+
    (dead?line('Woodware credit if cleared',dollars(credit),b('retireBox','Clear the stand','','danger')):'')+
    (dead||settled?hint('The game clears this stand permanently. Remaining comb, accessories and stores are excluded from the credit. Jars and previously extracted lots remain available.'):'')+
    (file?.held||h?.quarantine&&!entry?hint('No salvage is available while the game records a brood concern.',true):'')+
    (entry?.kind==='joined'?hint('The receiving colony kept its queen and the incoming food. The workshop may have returned parts. The budget below is for a separate colony.'):'')+
    row(nav('office','Business desk'),nav('work','Workshop')));
  const planCard=box('Cost of a new start',tagLine(SITES[g.location].name)+
    hint('This estimate uses the currently selected property. It prices one new nuc and a compatible empty hive. You can also keep the yard smaller.')+
    list([['New kit needed',dollars(kit)],['Local nuc with queen',dollars(plan.price)],
      ['Trip cost now',dollars(plan.trip.cost)],['Hours with travel',plan.time+' h'],
      ['Total today',dollars(total)],['Cash now',dollars(g.cash)],
      ...(credit?[['After clearing',dollars(available)]]:[]),
      [available<total?'Funding gap':'Cash left after purchase',dollars(Math.abs(available-total))]])+
    (!space?hint('There is no free stand on this property.',true):'')+
    (available<total?hint(g.sideTrade?'Consider a paid parts job, selling unused gear or waiting for an existing order. The game does not replace a colony for free.':
      'This career excludes paid equipment work. Check for unused gear or a remaining crop in storage. A new career leaves this save separate.'):
      hint('Allow for the next care costs, open bills and travel. Enough cash today does not guarantee a strong start.'))+
    (!dead&&space&&g.cash>=total&&!g.retired?row(kit?b('buy','Buy empty kit • '+dollars(kit),'spare'):b('nuc','Review nuc purchase')):''));
  return two(money,planCard);
}

function trace(pair,day,key){
  const largest=Math.max(1,...pair.flatMap(v=>v.rows.map(r=>r[key])));
  const step=10**Math.max(0,Math.floor(Math.log10(largest))-1);
  const max=Math.ceil(largest/(2*step))*2*step,x=i=>62+i*10.5,y=n=>150-n*124/max;
  const paths=pair.map((p,j)=>{
    const points=p.rows.map((r,i)=>x(i)+','+y(r[key])).join(' ');
    const a=x(day),b=y(p.rows[day][key]);
    return `<g stroke="var(--line${j})" fill="none">
      <polyline points="${points}" stroke-linejoin="round" stroke-width="${j?2.7:3.7}" ${j?'stroke-dasharray="7 4"':''}/>
      ${j?`<path d="M${a} ${b-5}l5 5-5 5-5-5Z" fill="var(--line1)"/>`:`<circle cx="${a}" cy="${b}" r="7" stroke-width="2.5" fill="var(--cream)"/>`}</g>`;
  });
  return `<svg viewBox="0 0 414 194" class="compareYard" aria-hidden="true">
    <g fill="currentColor" font-size="14">
    ${[0,.5,1].map(v=>`<path d="M60 ${y(v*max)}H408" stroke="var(--line)"/>
      <text text-anchor="end" x="54" y="${y(v*max)+5}">${v*max}</text>`).join('')}
    ${[0,4,8,12,16,20,24,28,32].map(i=>`<text class="${i%8?'minorTick':'majorTick'}" text-anchor="middle" x="${x(i)}" y="179">${i}</text>`).join('')}</g>
    <path d="M${x(day)} 14V156" stroke="currentColor" stroke-dasharray="3 3"/>${paths.join('')}</svg>`;
}
function practice(state){
  const {day,example,action,metric}=state;
  const pair=[replay(example,'watch'),replay(example,action)];
  const here=pair.map(p=>p.rows[day]);
  const menu=(key,set,value)=>row(...Object.entries(set).map(([k,v])=>control(key,k,Array.isArray(v)?v[0]:v,k===value)));
  const select=box('Same start, different decision',tag('Practice only')+
    hint('Each pair starts with the same gap, bees, food and recorded inspection. The first copy gets no more visits. Change the second copy. Both follow the same weather within a pair. Your save stays untouched.')+
    '<h4>Choose a case</h4>'+menu('example',Object.fromEntries(Object.entries(examples).map(([k,v])=>[k,v[1]])),example)+
    '<h4>Choose one response</h4>'+menu('action',{repair:paths.repair,reduce:paths.reduce,both:paths.both},action)+
    line('Cost of this response',dollars(pair[1].price)+' · '+pair[1].work+' h')+
    hint('All work happens on day zero. Across examples the random seed also changes. The size of a real risk cannot be learned from these four cases.'));
  const steps=row(control('day',0,'Start'),control('step',-1,'Previous day',undefined,day?'':' disabled'),
    control('step',1,'Next day',undefined,day===length?' disabled':''),control('day',length,'Last day'));
  const figure=box('Follow the next 32 days',menu('metric',measures,metric)+
    '<div class="caseDate">'+tagLine('Day')+' '+day+' · '+stamp(here[0].day,true)+'</div>'+
    '<div class="traceUnits">'+tagLine(measures[metric])+(metric==='food'||metric==='taken'?' (oz)':'')+' · '+tagLine('Days since the decision')+'</div>'+
    trace(pair,day,metric)+
    '<div class="caseLegend" role="status">'+here.map((r,i)=>`<strong>${tagLine(paths[pair[i].key][0])} · ${r[metric]}${metric==='food'||metric==='taken'?' oz':''}</strong>`).join('')+'</div>'+
    hint('The solid line with circles shows observation alone. The dashed line with diamonds follows your response.')+
    steps+row(...[0,4,8,12,16,20,24,28,32].map(i=>control('day',i,''+i,i===day))),'intervalCard');
  const data=[
    ['Stand',r=>tagLine(!r.alive?'Colony lost':r.short?'Short of food':r.raid?'Food taken today':'Occupied')],
    ['Energy stores',r=>r.food+' oz'],['Workers present',r=>r.workers],
    ['Stores taken',r=>r.taken+' oz'],['Defenders lost',r=>r.guards]
  ];
  const table=`<table class="weekTable"><thead><tr><th scope="col">${tagLine('Day')} ${day}</th>
    ${pair.map(p=>'<th scope="col">'+tagLine(paths[p.key][0])+'</th>').join('')}</tr></thead>
    <tbody>${data.map(([title,f])=>'<tr><th scope="row">'+title+'</th><td>'+f(here[0])+'</td><td>'+f(here[1])+'</td></tr>').join('')}</tbody></table>`;
  const diff=here[0].taken-here[1].taken;
  const message=!here[1].alive?'The colony with your chosen response failed. Check when stores first went down and what changed after fighting eased.':
    here[1].food<50?'The colony is present, but little food remains in this run. Survival today does not settle the season.':
    diff>0?'Less food has been carried away on the second path. Look at the workers too. Fewer defenders lost today can leave more workers tomorrow.':
    'Look at both dates and both copies. A gap increases exposure. It cannot tell us whether visitors will arrive or what the colony can defend.';
  return two(select,figure+box('Read the evidence',table+hint(message)+
    hint('Stores taken and defenders lost accumulate from the start. Loss of a colony ends its changes. A repair can affect more than one mechanism.')+
    row(lessonLink('robbing'))));
}

export function caseDesk(g,h,state){
  const entry=state.ref?g.archive.find(a=>a.caseFile?.id===state.ref):null;
  if(state.ref&&!entry)return box('Review this record',hint('That record is no longer on file.')+row(nav('journal','Back to Journal')));
  const source=entry||h,r=source?.caseFile;
  const evidence=r?.evidence||(h?observed(h,h.dead?h.deathDay:g.day):[]);
  const tabs=Object.entries(topics).filter(([key])=>key!=='model'||r).map(([k,title])=>control('tab',k,title,k===state.tab));
  const name=source?hiveName(source.name):tagLine('No selected hive');
  const result=r?parts(titles[r.kind],stamp(r.day,true)):source?.dead?'Earlier record':'';
  const lesson=lessonLink('history');
  const selected=r&&r.day<=g.day?lesson.replace('data-read=',`data-sheet="${r.id}" data-read=`):lesson;
  const body=state.tab==='model'?reconstruction(r,state,entry?.reason||h?.dead):
    state.tab==='plan'?budget(g,h,entry,r):state.tab==='trial'?practice(state):clues(evidence);
  return `<section class="page caseDesk">
    <div class="sectionHead">${b('caseBack','Back to Journal')}${selected}</div>
    ${lead('Colony history',name,result)}
    <div class="outcomeTabs">${row(...tabs)}</div>${body}
  </section>`;
}

// Yard observations, fictional teaching controls and Developer Options
// are separate. Only confirmed actions spend money or keeper time.
import {SITES,IMPROVEMENTS} from './data.js?v=1-23-1';
import {site,travel,careerDays,stamp,choice,amount,check,dollars} from './core.js?v=1-23-1';
import {button as b,esc,hiveName,row,lead,fold,box,list,line,hint,tag,select} from './ui.js?v=1-23-1';
import {banks,bankPlan,summerRules} from './summer.js?v=1-23-1';
import {summerScene} from './summer-art.js?v=1-23-1';
import {comparison,contrasts,phases} from './summer-trial.js?v=1-23-1';
import {watchReport,sameWatch} from './gate-ecology.js?v=1-23-1';
import {lessonLink} from './reader.js?v=1-23-1';

const tabs={stand:'At the stand',trial:'Compare hot days'};
const stopNames=['No station','No visits seen','A few visits','Frequent visits','Waiting at the rim'];
const fanNames=['No fanning seen','Scattered fanning','Rows of fanners'];
const pick=(key,value,name,on)=>b('summerControl',name,key,on?'active':'',
  'data-value="'+esc(value)+'" aria-pressed="'+on+'"');
const label=t=>'<span>'+esc(t)+'</span>';
const ml=n=>n+' mL';
const history=h=>(h.wild?.observed||[]).filter(e=>e.sun);
export const summerStart=()=>({tab:'stand',key:'nights',day:4,phase:0,record:0});
export function summerControl(g,h,v,key,value){
  if(key==='tab')v.tab=choice(value,tabs);
  else if(key==='key')v.key=choice(value,contrasts);
  else if(key==='day')v.day=amount(value,1,6);
  else if(key==='phase')v.phase=amount(value,0,3);
  else if(key==='record')v.record=choice(Number(value),history(h).map(e=>e.id));
}
export function summerOrder(g,key){
  const l=site(g),trip=travel(g,l.key);
  const fixed=['water','shade'].includes(key);
  if(fixed)check(!l.improved[key],'Already fitted.');
  const [title,cost,work]=fixed?IMPROVEMENTS[key]:['More water basins'];
  const q=fixed?{cost,work}:bankPlan(l,key);
  const action=fixed?{type:'improve',key}:{type:'addBasins',key:q.count};
  const total=q.cost+trip.cost,hours=q.work+trip.hours;
  const bill=[SITES[l.key].name,q.count?'× '+q.count:'',dollars(total),hours+' h',trip.cost?'Travel included':''].filter(Boolean).join(' • ');
  return {action,total,hours,title,question:[title,bill,'Confirm']};
}
function station(g){
  const l=site(g),n=banks(l),cap=SITES[l.key].cap;
  const order=k=>{
    const q=summerOrder(g,k);
    return line(label(q.title)+(q.action.type==='addBasins'?' × '+k:''),q.hours+' h',
      b('summerBuy',dollars(q.total),k));
  };
  const tools=n?[1,4,20,100].filter(k=>k+n<=cap).map(order).join(''):order('water');
  return box('Water & shelter',
    list([['Basins in service',n],['Living colonies',g.hives.filter(h=>!h.dead&&h.site===l.key).length],
      ['Shared limit per hot day',ml(n*summerRules.station)],['Afternoon shade',l.improved.shade?'Fitted':'None']])+
    hint('All colonies here share this water. The station refills automatically. Capacity and travel costs are game settings.')+
    (n?hint('Watch again after several hot days. It takes time for bees to learn a route. An empty rim on one visit tells you little.'):'')+
    (travel(g,l.key).cost?hint('Quotes include one trip. Visiting once covers the site for today.'):'')+
    tools+(l.improved.shade?'':order('shade'))+
    row(b('gateTo','Ground & repairs','site'),b('gateTo','Monitor','monitor')),'summerStation');
}
function observation(r){
  const s=r.sun;
  if(!s)return hint('No summer record for these conditions. The yard still needs a water source in milder weather.');
  return list([['Site',SITES[s.site].name],['Daytime high',s.high+'°F'],['Outdoor humidity',s.rh+'%'],
    ['Dry spell',s.dry?'Yes':'No'],['Basins in service',s.places],['At the rim',stopNames[s.stops]],
    ['At the entrance',fanNames[s.fan]],['Hanging group',r.mode==='fan'?'Seen':'None seen'],
    ['Afternoon shade',r.shade?'Fitted':'None'],['Opening',r.reduced?'Reduced':'Open']]);
}
function probe(g,h){
  const s=h.monitor,r=s?.readout;
  if(!r)return '';
  if(s.broken||!s.battery||s.preJump||r.day!==g.day)
    return hint('Stale monitor. There is no current inside reading.',true);
  return line('Inside air',r.temp+'°F • '+stamp(r.day,true))+
    hint('One probe measures the air at its own position. Brood temperature can be different.');
}
function glance(g,h){
  const trip=travel(g,h.site);
  if(trip.cost)return box('Away from this stand',
    hint('Review the trip before recording new signs. You can still look at saved visits and the monitor.')+
    probe(g,h)+row(b('watch','Review trip','','primary')));
  const r=watchReport(g,h),s=r.sun,done=sameWatch(h.wild?.observed[0],r);
  const controls=s?b('outside',done?'Saved in journal':'Record observation','record','primary',done?'disabled':''):'';
  return box('At the entrance today',
    tag(stamp(r.day,true))+observation(r)+probe(g,h)+
    (s?.stops===4?hint('Bees are waiting at a shared source. Compare another visit, then weigh the cost of extra space or shade.',true):'')+
    (r.mode==='fan'?hint('A beard can persist well after dark. Watch how bees settle and move. A hanging group alone cannot diagnose overheating or a swarm.'):'')+
    row(controls,b('watch','Watch entrance')),'summerVisit');
}
function archive(h,v){
  const items=history(h);
  if(!items.length)return box('Previous visits',hint('Save an outside observation when the yard is hot or a station is present. The hive stays closed.'));
  const current=items.find(r=>r.id===v.record)||items[0];
  const choices=items.map(r=>pick('record',r.id,stamp(r.day,true)+' · #'+r.id,r.id===current.id));
  return box('Saved at the entrance',
    row(...choices)+observation(current)+
    hint('The journal keeps the last twelve entrance visits. A basin can attract bees from other yards. Visits cannot tell you the water use of one colony.'),'summerArchive');
}
function hiddenDay(g,h){
  const s=h.summer;
  if(!g.lab||!s||s.age!==careerDays(g)||s.site!==h.site)return '';
  const [store,station,distant,used,spread,other,missing]=s.flow;
  const [before,incoming,absorb,fan,evaporate,left,release]=s.heat;
  return fold('Developer Options • Last modeled day',
    hint('The test save can show the model’s internal values. Purchases made after this day do not change its numbers.')+
    ledgers({q:{store,station,distant,used,spread,carry:s.water,other,missing},before,incoming,absorb,fan,evaporate,left,release,warm:s.warm})+
    list([['Cooling effort',s.work],['Heat stress',s.stress],['Route familiarity',s.learned+' / 3']])+
    hint('Heat, effort and stress are game points. Water amounts are invented for this exercise.'));
}
function live(g,h,v){
  return '<div class="summerPair">'+glance(g,h)+archive(h,v)+'</div>'+
    station(g)+hiddenDay(g,h)+
    hint('Fanning can also help exchange air and dry nectar. Check the weather, the opening and traffic before drawing conclusions.');
}
function ledgers(a){
  const q=a.q;
  return '<h4>Heat for this colony</h4>'+list([
    ['At dawn',a.before],['Incoming heat',a.incoming],['Taken up by the hive',a.absorb],
    ['Removed by airflow',a.fan],['Removed by evaporation',a.evaporate],
    ['Heat still to manage',a.left],['Held at dusk',a.before+a.absorb],['Released at night',a.release],
    ['Next morning',a.warm]])+
    '<h4>Water for this colony</h4>'+list([
    ['Small reserve at dawn',ml(q.store)],['Collected nearby',ml(q.station)],['Collected farther away',ml(q.distant)],
    ['Drinking & brood care',ml(q.used)],['Spread for cooling',ml(q.spread)],['Other use',ml(q.other)],
    ['Small reserve at night',ml(q.carry)],['Unmet demand',ml(q.missing)]]);
}
const phaseHelp=[
  'First look at heat left from yesterday. Less free space in the heat buffer means more heat to manage later today.',
  'Some returning workers carry plain water. Look for the separate costs of traveling and evaporating water.',
  'Bees can hang outside after peak heat. Look at how much heat the hive took up and how much still needs to escape.',
  'Overnight cooling frees room to absorb heat again. The number at the end of this night becomes the next morning’s starting point.'
];
function card(a,i,v){
  const name=contrasts[v.key][i+1];
  const stored=v.phase===0?a.before:v.phase===3?a.warm:a.before+a.absorb;
  const signals=[
    [['At dawn',a.before],['Room to absorb heat',Math.max(0,a.room-a.before)],['Small reserve at dawn',ml(a.q.store)]],
    [['Incoming heat',a.incoming],['Collected nearby',ml(a.q.station)],['Collected farther away',ml(a.q.distant)]],
    [['Taken up by the hive',a.absorb],['Held at dusk',a.before+a.absorb],['Heat still to manage',a.left]],
    [['Night low',a.low+'°F'],['Released at night',a.release],['Next morning',a.warm]]
  ];
  return `<article class="summerPanel">
    <h4>${name}</h4>
    ${summerScene(a,v.phase,'summer-'+i)}
    <div class="summerBar" aria-hidden="true"><i style="width:${stored/10}%"></i></div>
    ${list(signals[v.phase])}
  </article>`;
}
function detail(a,name){
  return box(name,
    list([['Daytime high',a.high+'°F'],['Night low',a.low+'°F'],['Outdoor humidity',a.rh+'%'],
      ['Living colonies',a.count],['Honey per colony',a.honey/16+' lb'],['Afternoon shade',a.shade?'Fitted':'None'],
      ['Opening',a.reduced?'Reduced':'Open'],['Room when cool',a.room]])+
    '<h4>Whole yard</h4>'+list([
      ['Basins in service',a.stations],['Shared limit per hot day',ml(a.supply)],
      ['Requested nearby',ml(a.ask)],['Taken near the stand',ml(a.total)]])+
    ledgers(a)+list([['Nearby route',a.stations?a.near+' m':'—'],['Farther route',a.far+' m'],
      ['Water needed for care',ml(a.care)],['Water needed for cooling',ml(a.cool)],['Cooling effort',a.effort]]));
}
const clues={
  nights:[['At dawn',a=>a.before],['Heat still to manage',a=>a.left],['Next morning',a=>a.warm]],
  mass:[['Room when cool',a=>a.room],['Taken up by the hive',a=>a.absorb],['Heat still to manage',a=>a.left]],
  drink:[['Collected farther away',a=>ml(a.q.distant)],['Unmet demand',a=>ml(a.q.missing)],['Cooling effort',a=>a.effort]],
  crowd:[['Taken near the stand',a=>ml(a.total)],['Collected nearby',a=>ml(a.q.station)],['Collected farther away',a=>ml(a.q.distant)]],
  shade:[['Incoming heat',a=>a.incoming],['Spread for cooling',a=>ml(a.q.spread)],['Heat still to manage',a=>a.left]],
  opening:[['Removed by airflow',a=>a.fan],['Removed by evaporation',a=>a.evaporate],['Heat still to manage',a=>a.left]],
  damp:[['Outdoor humidity',a=>a.rh+'%'],['Spread for cooling',a=>ml(a.q.spread)],['Removed by evaporation',a=>a.evaporate]]
};
function table(pair,v,names){
  const columns=names.slice(1,3).map(n=>'<th scope="col">'+n+'</th>').join('');
  const body=clues[v.key].map(([what,f])=>'<tr><th scope="row">'+what+'</th>'+
    pair.map(a=>'<td>'+f(a)+'</td>').join('')+'</tr>').join('');
  return '<table class="summerTable"><caption>One day side by side</caption><thead><tr><th scope="col">Measure</th>'+
    columns+'</tr></thead><tbody>'+body+'</tbody></table>';
}
function trial(v){
  const pair=comparison(v.key,v.day),names=contrasts[v.key];
  const conditions=Object.entries(contrasts).map(([k,a])=>pick('key',k,a[0],v.key===k));
  const days=Array.from({length:6},(_,i)=>pick('day',i+1,i+1,v.day===i+1));
  const buttons=phases.map((name,i)=>pick('phase',i,name,v.phase===i));
  return '<div class="summerTrial">'+
    box('Change one condition',hint('These two teaching yards hold bee numbers and weather steady except for your choice. Nothing here spends money or moves your calendar.')+
      row(...conditions)+line(names[0],names[3]))+
    '<div class="summerControls"><div><strong>Day of the heat wave</strong>'+row(...days)+'</div>'+
      '<div><strong>Time of day</strong>'+row(...buttons)+'</div></div>'+
    '<div class="summerSequence" aria-live="polite" aria-atomic="true">'+
      line(label('Day')+' '+v.day+' • '+label(phases[v.phase]),phaseHelp[v.phase])+
      '<div class="summerPair">'+pair.map((a,i)=>card(a,i,v)).join('')+'</div></div>'+
    hint('Orange shows the heat held in the hive on a scale of 0 to 1,000 game points. The drawings are illustrative. Only air readings use degrees.')+
    box('',table(pair,v,names)+hint(names[4]))+
    fold('Follow all the water and heat',
      hint('Each new heat load is split between the hive, airflow, evaporation and heat still to manage. Only heat taken up by the hive carries into the night. The reserve holds a little water for the next day.')+
      hint('Water amounts, distances and heat points are invented examples. This is one way to explore a mechanism. Do not size a real station from these figures.')+
      '<div class="summerPair">'+pair.map((a,i)=>detail(a,names[i+1])).join('')+'</div>')+
    row(lessonLink('overnight'))+'</div>';
}
export function summerDesk(g,h,u){
  const v=u.summer||summerStart(),local=g.hives.filter(q=>!q.dead&&q.site===h.site);
  const choose=local.length>1?select('jumpHive','Colony',Object.fromEntries(local.map(q=>[q.id,q.name])),h.id):hiveName(h.name);
  const saved=history(h).find(r=>r.id===v.record&&r.day>=0&&r.day<=g.day);
  const read=lessonLink('overnight');
  const source=v.tab==='stand'&&saved?read.replace('data-read=',`data-sheet="${saved.id}" data-read=`):read;
  const controls=Object.entries(tabs).map(([key,title])=>pick('tab',key,title,v.tab===key));
  return `<section class="page summerDesk">
    <div class="sectionHead">${b('summerBack','Back to hive')}${source}</div>
    ${lead('Summer notebook','Where does the heat go?','Check the landing board and the water source together. Then try two identical afternoons with different nights.')}
    <div class="summerTabs">${row(...controls)}<strong>${v.tab==='stand'?choose:tag('Teaching yards')}</strong></div>
    ${v.tab==='stand'?live(g,h,v):trial(v)}
  </section>`;
}

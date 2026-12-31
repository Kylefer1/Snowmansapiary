// Render fixed observations only. A pin remains a historical snapshot even
// after the viewer switches hives, sells a business or moves a test clock.
import {esc,hiveName} from './ui.js?v=1-23-4';
import {dollars,stamp} from './core.js?v=1-23-4';
import {index,modes,traffic} from './study-notes.js?v=1-23-4';

const missing={
  outcome:'No dated closure on file. You can still compare the examples.',
  grid:'No sampled face on file. Lift a frame in a deep box and save the visit.',
  loads:'No dated group of arrivals here. Record a live entrance observation to compare it.',
  kit:'No timed visit on this hive. A practice graph does not count as a visit.',
  coverage:'No filed worker estimate. Choose a drawing from Journal and file an estimate for one observed side.',
  sample:'No adult sample on this date. A practice count cannot fill the gap.',
  lid:'No saved lid observation. Look under the cover during a visit and record the hive when you finish.',
  rack:'Visit the Frame bench and check a box to save an observation.',
  summer:'Record a hot day or an installed water station in the Summer notebook first.',
  gate:'No entrance entry yet. Use Watch entrance and record a live observation.',
  visit:'No frame check on file here. Finish a visit to record what you found.',
  stores:'No estimate of stores here yet. Look back after an inspection.',
  sensor:'No dated estimate available here. Check the monitor and its last reading.'
};
const value=(label,data)=>`<div><dt>${label}</dt><dd>${data}</dd></div>`;
const cup=['No conspicuous cell','Empty cups','Developing cells near the edge','A cell among brood'];
const number=n=>n.toLocaleString('en-US');
export const rate=n=>Math.round(n/3*100)/100;
const countRate=n=>`<span>${rate(n)}</span> <span>${n===3?'mite per 100 adults':'mites per 100 adults'}</span>`;
export function recordCard(g,key,r,label){
  const kind=key==='spider'&&r?.values.length===4?'gate':index[key].kind;
  if(!r)return `<section class="caseRecord"><h4>${label}</h4><p>${missing[kind]||'No record for this date.'}</p></section>`;
  const [a,b,c,d,e,f,z,traces,minutes,rough,chilled]=r.values;
  const lines=[],notes=[];
  const add=(term,v)=>lines.push(value(term,v));
  const item=s=>notes.push(s);
  const food=(lbs,sides)=>{
    add('Estimated stores',lbs+' lb');add('Worker frame equivalents',sides);
  };
  const name=r.stand?g.hives.find(x=>x.id===r.stand):null;
  if(r.stand)add('Colony record',(name?hiveName(name.name):'<span>Past stand</span>')+' · #'+r.stand);
  add('Observation date',stamp(r.when,true));
  if(r.when>g.day)item('This pin was made before a test clock moved back.');
  if(kind==='sample'){
    add('Adult sample',a+' <span>'+(a===1?'mite found on 300 adults':'mites found on 300 adults')+'</span>');
    add('Sample rate',countRate(a));
    if(b)item('This sample has already informed a management choice.');
    if(c)item('Recorded during a management window.');
    if(!a)item('Zero counted leaves uncertainty about mites elsewhere.');
  }else if(kind==='visit'){
    add('Brood area',a?'Central check':'Outside comb only');
    if(a){
      add('Egg evidence',b?'Eggs seen':'No eggs seen');
      add('Queen structures',cup[c]);
      if(e)item('Eggs may have arrived on a donor frame.');
      if(d)item('The check recorded gaps among capped brood.');
    }
    if(traces&1)item('Silken tunnels were recorded.');
    if(traces&2)item('Dark beetles were recorded near the rim.');
    if(key==='pests'&&!traces)item('Neither trace was recorded here. A missed pest remains possible.');
    if(minutes){
      add('Visit time',minutes+' min');
      if(rough)item('Rough handling recorded.');
      if(chilled)item('Chilling recorded.');
    }
    food(f,z);
  }else if(kind==='kit'){
    add('At the hive',['You','Mae','Crew member'][a]);add('Visit length',b+' min');
    add('Clothing',c?'Full suit and veil':'Jacket and veil');add('Gloves',d?'Long cuff gloves':'Fitted gloves');
    add('Smoke events',f);add('Sting reported',traces?'Yes':'No');
    if(e)item('The clothing was worn on this visit.');
    if(z)item('Rough handling recorded.');
    item('A single visit cannot establish equipment effectiveness.');
  }else if(kind==='coverage'){
    add('Observed side','<span>'+['Lower deep','Upper deep','Honey super'][c]+'</span> '+a+(b?'B':'A'));
    add('Drawing count',d);add('Your estimate',e);
    add('Absolute error',Math.abs(e-d));
    item('This is the first filed side in the latest visit with an estimate. It describes the drawing only.');
  }else if(kind==='stores')food(a,b);
  else if(kind==='lid'){
    add('Under the cover',['Active jumper','Silk retreat','Jumper and cast skin','Cast skin only'][a]);
    if(b)add('Decision',['','Left in place','Relocated','Removed'][b]);
    add('Workers caught in 7 days',e);add('Flies caught in 7 days',f);
    add('Workers caught in 30 days',c);add('Flies caught in 30 days',d);
    item('Game records through this visit. The week is part of the month. These counts do not measure a natural feeding rate.');
  }else if(kind==='outcome'){
    add('At closure',['Colony lost','Swarm moved on','Official removal','Colonies joined','Developer test loss'][a]);
    add('Frame checks on file',b);add('Samples on file',c);add('Entrance checks on file',d);
    if(e)item('There was a movement hold when this record closed.');
    item('Counts cover up to six records of each kind. Check the full sequence in Journal.');
  }else if(kind==='grid'){
    const counts=r.values.slice(3);
    add('Frame position','<span>'+(c?'Upper deep':'Lower deep')+'</span> '+a+(b?'B':'A'));
    for(const [i,label] of ['Eggs','Open larvae','Brood caps','Stored pollen','Honey caps','Open cells','Undrawn'].entries())add(label,counts[i]);
    item('The grid includes 144 places on one illustrated face. A zero in a category means the sample missed it.');
  }else if(kind==='loads'){
    const clear=a+b+c+d,loads=b+c+d;
    add('Observed pattern',modes[f]);add('Traffic',traffic[z]);
    add('Approaches',clear+e);add('Legs obscured',e);
    if(clear){
      add('Visible loads',loads+' / '+clear);
      add('No obvious load',a);
      add('Gold · orange · pale',b+' · '+c+' · '+d);
      item('Only the approaches with a clear view of the legs enter the comparison. Color alone cannot identify the plant.');
    }else item('No clear view of a returning worker. This observation cannot measure pollen supply.');
  }else if(kind==='rack'){
    add('Frame position','<span>'+['Lower deep','Upper deep','Honey super'][a]+'</span> '+b+' / '+c);
    add('Frame depth',['Deep','Medium','Shallow'][d]);
    add('Visible comb',['Just started','Under half','Half or more','Nearly complete','Fully drawn'][e]);
    add('Frame edge',f?'Worn':'Sound');
    add('Earlier use',z?'Unknown':'Recorded');
    item('A service record can identify this frame. It cannot tell you the age of every cell.');
  }else if(kind==='summer'){
    add('Outdoor high',a+'°F');add('Humidity',b+'%');add('Water basins',c);
    add('At the water',['No station','No visits seen','A few visits','Frequent visits','Waiting at the rim'][d]);
    add('Fanning',['Not seen','Scattered','In groups'][e]);
    add('Shade cloth',f?'Fitted':'Absent');add('Beard seen',z?'Yes':'No');
    item('This is an entrance check. It cannot tell how many workers in one colony brought water back.');
  }else if(kind==='gate'){
    if(key==='spider')item('Older pin with an entrance observation. It contains no record of the lid.');
    add('Observed pattern',modes[d]);add('Traffic',traffic[c]);
    add('Outside air',a+'°F');add('Wind',b+' mph');
  }else if(kind==='sensor'){
    add('Estimated adults',number(a));add('Illustrative range',number(b)+'–'+number(c));
    add('Scale reading',e+' lb');if(f>=0)add('Traffic index',f+' / 100');
    if(d||r.when!==g.day)item('Historical reading. Check the date, battery and instrument.');
  }else if(kind==='weather'){
    add('Outside air',a+'°F');add('Wind',b+' mph');add('Humidity',c+'%');add('Daylight',d/10+' h');
  }else if(kind==='honey'){
    add('Extracted stock',number(a)+' oz');add('Jars on hand',number(b));add('Market jars sold to date',number(c));
  }else if(kind==='bills'){
    add('Available cash',dollars(a));add('Customers owe',dollars(b));add('Owed to suppliers',dollars(c));
    add('Open invoices to pay',d);if(d)add('Days before the first bill',e);
    item('A zero day count includes overdue bills. Check the calendar for payroll, property costs and other charges.');
  }else if(kind==='money'){
    add('Available cash',dollars(a));add('Sales to date',dollars(b));add('Expenses to date',dollars(c));add('Principal owed',dollars(d));
  }else if(kind==='brand'){
    add('Business filing',a?'On file':'No filing');
    add('Trademark record',c?'Registered':b?'Application on file':'No filing');
  }
  return `<section class="caseRecord"><h4>${label}</h4><dl>${lines.join('')}</dl>${notes.map(s=>'<p>'+esc(s)+'</p>').join('')}</section>`;
}

export function practiceCount(n){
  return `<div><strong>${n}</strong> <span>${n===1?'mite counted':'mites counted'}</span></div>
    <div class="mitenumber"><strong>${rate(n)}</strong> <span>${n===3?'mite per 100 adults':'mites per 100 adults'}</span></div>`;
}
export function countLesson(n,record){
  const picks=[0,1,6,9].map(i=>`<button data-counter="${i}" type="button">${i}</button>`).join('');
  return `<section class="tryCount" aria-labelledby="countTitle">
    <h3 id="countTitle">Try a 300-bee sample</h3>
    <p>Divide the mite count by 300 and multiply by 100. The example below counts mites. Several can ride on one bee.</p>
    <div id="mathCount" aria-live="polite" aria-atomic="true">${practiceCount(n)}</div>
    <label for="miteCount">Practice mite count</label>
    <input type="range" id="miteCount" min="0" max="300" step="1" value="${n}">
    <div class="countPicks">${picks}${record?`<button data-counter="${record.values[0]}" type="button">Use recorded count</button>`:''}</div>
    <small>This exercise stops at 300 mites. That limit belongs to the slider. It is not a biological maximum.</small>
    <small>Zero counted can still miss mites. This exercise never takes bees, records a sample or recommends a treatment.</small>
  </section>`;
}

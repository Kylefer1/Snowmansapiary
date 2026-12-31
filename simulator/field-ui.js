import {lessonLink} from './reader.js?v=1-23-1';
import {SITES,MONTHS} from './data.js?v=1-23-1';
import {stamp,site,sky,clamp,dollars,sum} from './core.js?v=1-23-1';
import {box,fold,icon,list,button as b,row,hint,tag,line,esc} from './ui.js?v=1-23-1';
import {fieldReport,plots,plotType,field,abundance,groundName,districts} from './flora.js?v=1-23-1';
import {fieldImage} from './field-art.js?v=1-23-1';
import {quoteBed} from './habitat.js?v=1-23-1';

const eventName={cut:'Hay cutting',risk:'Possible exposure',shelter:'Work finished',loss:'Fewer returning foragers'};
const noticeName={cut:'Hay cutting planned',drift:'Crop work near flowers'};
const monthAt=j=>new Date(Date.UTC(2027,0,j)).getUTCMonth();
export function fieldButton(l){
  const f=l.field;
  return row(b('landscape',icon('eye')+' Forage map'),f?.next?tag(noticeName[f.next.type]+' • '+stamp(f.next.day),'gold'):
    f?.drift?tag('Possible exposure','gold'):f?.closed?tag('Hay field resting'):'');
}
function graph(r,chosen){
  const months=MONTHS.map(k=>`<span title="${k}">${k}</span>`).join('');
  const rows=r.sources.map((q,i)=>{
    const {name,key}=q.p,start=monthAt(q.start),end=monthAt(q.end);
    const caption=MONTHS[start]+' – '+MONTHS[end];
    return `<div class="bloomRow">
      ${b('plantRow',`<i>${i+1}</i>${esc(name)}`,key,key===chosen?'primary':'','aria-pressed="'+(key===chosen)+'"')}
      <div class="stripLine" title="${caption}"><span class="stripInk${q.weight?' live':''}" style="left:${(q.start-1)/3.65}%;width:${(q.end-q.start+1)/3.65}%"></span><span class="stripNow" style="left:${clamp(r.j/365)*100}%"></span><span class="fieldPeriod">${caption}</span></div>
    </div>`;
  }).join('');
  return box('Bloom calendar',hint('Select a row or a map number. The vertical mark is today. A bloom can run short in a dry spell.')+
    `<div class="bloomRows"><div class="bloomMonths" aria-hidden="true">${months}</div>${rows}</div>`+
    hint('These are seasonal estimates for this fictional landscape. The direction and length of each flight path are illustrative.'),'fieldCalendar');
}
function selectedPlant(q){
  const p=q.p,distance=q.reach.toFixed(1);
  const title=`<div class="plantTitle"><div><p class="kicker">${p.patch}</p><h3>${p.name}</h3></div>
      ${tag(q.cut?'Cut':q.weight?'In bloom':q.bloom?'Dry flowers':'Out of bloom',q.bloom?'gold':'')}</div>`;
  const contribution=q.near?hint('An established planting is flowering close to the yard.'):'';
  return `<article class="patchStudy" aria-live="polite" data-source="${q.key}">${title}
    <div class="botanyData"><span>${abundance(q.flow)} <small>Nectar</small></span><span>${abundance(q.pollen)} <small>Pollen</small></span><span>≈ ${distance} mi <small>Field distance</small></span></div>
    <p>${q.cut?'The cut hay field is resting. Flowers can return later in its bloom window.':p.note}</p>${contribution}
  </article>`;
}
function today(g,l,f,r,w){
  const messages=[];
  if(r.hardStop)messages.push('The testing control has shut off all incoming pollen and nectar. Unripe nectar already in the hive can still ripen.');
  else{
    if(!r.blooms.length)messages.push('No major patch is flowering. Watch accessible stores and the forecast.');
    if(w.drought||r.dry>.38)messages.push('Dry ground is limiting the crop. Flowers can stay visible after the nectar slows.');
    if(w.wet&&!w.snow)messages.push('Rain is helping soil moisture but limiting flights and today’s nectar.');
    if(w.flight<.06)messages.push('Little flight is possible in this weather. Flowers alone cannot fill a super.');
    if(f.closed)messages.push('The hay field was cut. Other patches can soften the gap.');
    if(r.strain)messages.push('Many colonies are working the same flowers. A legal stand can still have too little forage.');
    if(!messages.length)messages.push('Check brood and stores before planning a harvest. Young colonies use much of what comes in.');
  }
  const flight=w.flight<.06?'Quiet':w.flight<.65?'Limited':'Good';
  const data=list([['Nectar',abundance(r.flow)],['Pollen',abundance(r.pollen)],['Ground',groundName(f.moisture)],['Flight',flight],
    ['Living hives',r.density],['Estimated forage capacity','≈ '+r.capacity],['Search distance',r.capacity&&w.flight?'≈ '+r.distance.toFixed(1)+' mi':'No flights'],['Water for bees',l.improved.water?'Available':'No station']]);
  const raw=g.lab?fold('Testing indices',list([['Nectar',r.flow.toFixed(3)],['Pollen',r.pollen.toFixed(3)],['Soil moisture',Math.round(f.moisture)+' / 100'],['Competition',Math.round(r.strain*100)+' / 100'],['Missed returns',f.loss],['Dry pressure',f.dry+' / 42']])):'';
  return box('Conditions today',data+messages.map(t=>hint(t)).join('')+raw,'fieldNow');
}
function care(g,l,key){
  const q=quoteBed(g,key,l);
  return line(q.name,[q.note,q.wait,q.warning,q.cost?dollars(q.cost):'No fee',q.time+' h',q.trip.cost?'Travel included':''].filter(Boolean).join(' • '),
    q.issue?tag(q.issue):b('habitat',key==='call'?'Ask':key==='clear'?'Clear':key==='water'?'Water':key==='tend'?'Renew':'Plant',key));
}
function beds(g,l,f){
  const n=f.beds.filter(b=>b.key!=='border').length;
  const present=f.beds.map(bed=>{
    const p=plotType(bed.key);
    const state=bed.spent?'Spent':bed.growth<p.days?'Establishing':bed.growth===p.peak?'Established':'Young';
    const note=bed.spent?'Clear this bed before planting again.':
      [bed.growth+' / '+p.peak+' growing days','Condition '+Math.round(bed.condition)+' / 100',
        bed.growth<p.days?(p.days-bed.growth)+(p.days-bed.growth===1?' growing day':' growing days')+' to first possible bloom':''].filter(Boolean).join(' • ');
    return line(p.name,note,tag(state));
  }).join('');
  return box('Habitat beds',
    `<div class="bedScore"><strong>${n} / ${districts[l.key].beds}</strong> <span>planted beds</span>${f.water?tag(f.water+(f.water===1?' day of water':' days of water')):''}</div>`+
    hint('Each bed represents a strip planted across this property. A large site needs more materials and work. The border has its own space.')+
    (present||hint('Choose a planting for an early or late gap. Cold or drought can stall growth.'))+
    (l.improved.blooms?'':line('Plant a border','$8 • 2 h • A mix of clover, sunflower and aster. Extra travel may apply. • 35 growing days to first possible bloom',b('improve','Review','blooms')))+
    fold('Compare plantings',Object.keys(plots).map(k=>care(g,l,k)).join('')+hint('Growing days need warmth, daylight and moisture. New beds first contribute after a short growing period, then build toward full size. No bed flowers all year.'),!n)+
    (f.beds.length?fold('Bed care',care(g,l,'water')+care(g,l,'tend')+(f.beds.some(b=>b.spent)?care(g,l,'clear'):''),true):''),'fieldBeds');
}
function neighbor(g,l,f){
  const next=f.next;
  const notice=next?line(noticeName[next.type],stamp(next.day,true),tag('Upcoming','gold')):'';
  const detail=f.drift?hint('Possible pesticide exposure near flowering crops. A drop in returning flights has several possible causes. This game cannot diagnose a real loss.',true):'';
  const recent=f.events.map(e=>line(eventName[e.k],stamp(e.day,true),g.lab&&e.affected?tag(e.affected+' workers'):'')).join('');
  return box('Neighboring fields',notice+detail+(f.coordination?tag('Grower contacted'):care(g,l,'call'))+
    hint('Hay cutting closes a field temporarily. Crop work can expose foragers visiting flowers. Notices and calls stay in this fictional county.')+
    (recent?fold('Field records',recent):''),'fieldNeighbors');
}
function history(g,f){
  const days=f.history;
  if(!days.length)return box('Field journal',hint('Advance a day to start recording weather and forage at this site.'),'fieldHistory');
  const groups=[];
  for(let i=0;i<days.length;i+=7){
    const span=days.slice(i,i+7),average=k=>sum(span.map(x=>x[k]))/span.length;
    const wet=span.filter(x=>x.rain).length,flight=Math.round(average('flight'));
    const value=average('flow')/100,pollen=average('pollen')/100;
    const last=stamp(span.at(-1).day),end=stamp(span[0].day);
    groups.push(`<div class="pastRow"><div><strong>${last===end?last:last+' – '+end}</strong><small>${wet} / ${span.length} <span>rain days</span></small></div>
      <div><small>${abundance(value)}</small><i style="--amount:${clamp(value/2)*100}%"></i></div>
      <div><small>${abundance(pollen)}</small><i style="--amount:${clamp(pollen/2)*100}%"></i></div>
      <div><small>${flight>65?'Good':flight>5?'Limited':'Quiet'}</small><i style="--amount:${flight}%"></i></div></div>`);
  }
  return box('Field journal',hint('Most recent stretch first. Each row summarizes up to seven days. The bars describe field conditions. Check the honey house for harvest totals.')+
    `<div class="pastHead"><span>Dates</span><span>Nectar</span><span>Pollen</span><span>Flight</span></div>${groups.join('')}`,'fieldHistory');
}
export function forageView(g,u){
  const l=site(g),w=sky(g),f=field(g,l);
  const r={...fieldReport(g,l,w),j:w.j};
  const pick=r.sources.find(q=>q.key===u.patch)||r.sources.find(q=>q.key===r.dominant)||r.sources[0];
  const title=`<div class="sectionHead watchHead"><div><p class="kicker">${SITES[l.key].name}</p><h2>Forage map</h2></div>${b('fieldReturn',icon('back')+' Back to yard')}</div>`;
  return `<div class="yardGrid forageDesk"><div class="fieldLeft">
    ${box('',title+fieldImage(g,w,r,pick.key)+selectedPlant(pick)+lessonLink('dearth'),'fieldHero')}
    ${graph(r,pick.key)}
    ${history(g,f)}
    </div><div class="fieldRight">${today(g,l,f,r,w)}${neighbor(g,l,f)}${beds(g,l,f)}</div></div>`;
}

// The player sees trends and routes, not a faultless tally of individual
// scouts. The full test data is restricted to the developer view.
import {SITES} from './data.js?v=1-23-1';
import {sky,stamp,travel,dollars,clamp} from './core.js?v=1-23-1';
import {box,row,button as b,icon,esc,nav,hiveName,fold,hint,tag,list,line,select} from './ui.js?v=1-23-1';
import {cavities,perches,band,leader,searchOf,stageOf,stages,sourceOf,reviewCatch,labels,outcomes} from './scouts.js?v=1-23-1';

const member=(g,s)=>s.visitor?'Visiting swarm':sourceOf(g,s)?hiveName(sourceOf(g,s).name):'From this yard';
const current=(g,key)=>g.swarms.find(s=>s.id===key&&s.site===g.location);
const past=(g,key)=>g.swarmBook?.find(s=>s.id===key);
const mainList=g=>g.swarms.filter(s=>s.site===g.location);
const openButtons=(g,s)=>{
  const q=reviewCatch(g,s);
  return row(b('scouts',icon('eye')+' Follow scouts',s.id,'primary'),
    !q.issue?b('catch','Try to catch swarm',s.id):s.reachable&&!s.attempted&&(!g.gear.net||!g.gear.spare)?nav('work','Find gear'):'');
};
function overview(g,s){
  const q=searchOf(g,s),p=reviewCatch(g,s);
  return box(member(g,s)+' • '+perches[q.perch].name,
    hint(s.attempted?'The attempted catch failed. The group is moving on.':
      !s.reachable?'Beyond safe reach. Let it move on.':'Opportunity through '+stamp(s.until)+'.',true)+
    (s.reachable&&!s.attempted?hint(p.issue||'One empty kit and two work hours. Extra travel may apply. The group can still leave.'):'')+
    openButtons(g,s),'clusterNotice');
}
function picker(g,id){
  return select('chooseCluster','Sightings at this property',Object.fromEntries(mainList(g).map(s=>[s.id,'#'+s.id+' • '+perches[searchOf(g,s).perch].name])),id);
}
export function clusterList(g){
  const away=[...new Set(g.swarms.filter(x=>x.site!==g.location).map(x=>SITES[x.site].name))];
  const here=mainList(g);
  return (away.length?hint('Switch property to review a swarm at '+away.join(' or ')+'.',true):'')+
    here.slice(0,2).map(s=>overview(g,s)).join('')+
    (here.length>2?picker(g,here[0].id):'');
}
export function arrivalNote(g,h){
  if(!h.arrival||!h.pending||h.dead)return '';
  const trip=travel(g,h.site);
  return box('First days on a new stand',
    hint('The bees may stay or lift off again. Watch the entrance. A calm visit cannot guarantee a laying queen.')+
    line('New stand check',stamp(h.pending,true),h.arrival.checked?tag('Visit recorded'):b('settleCluster','Quiet check • 1 h'))+
    (trip.cost&&!h.arrival.checked?hint('Travel included'+' • '+dollars(trip.cost)+' • '+(trip.hours+1)+' h'):'')+
    row(past(g,h.arrival.from)?b('scouts','Review move',h.arrival.from):'',b('watch','Watch entrance')),'arrivalNote');
}
const timing=(g,s)=>!s.reachable?'Outside the safe area':s.attempted?'Attempt finished':stamp(s.until,true);
function decisions(g,s,u){
  const q=reviewCatch(g,s),paid=reviewCatch(g,s,true);
  const width=[8,10].map(n=>b('swarmWidth',n+' frames',n,(u.catchWidth||10)===n?'primary':'',
    'aria-pressed="'+((u.catchWidth||10)===n)+'"')).join('');
  const tools=list([['Swarm carrier',g.gear.net?'Ready':'Missing'],['Spare kits',g.gear.spare||0],
    ['Catch window',timing(g,s)],['Work left',g.hours+' h']]);
  const cost=(plan)=>[dollars(plan.cost),plan.time+' h',plan.trip.cost?'Travel included':''].filter(Boolean).join(' • ');
  const controls=q.issue?hint(q.issue,true)+(s.reachable&&!s.attempted&&(!g.gear.net||!g.gear.spare)?nav('work','Find gear'):''):
    hint('One empty kit can be assembled to either width. It is used only when the group moves in.')+
    row(width)+line('Try on your own',cost(q),b('catch','Try to catch swarm',s.id,'primary'))+
    line('Ask Mae to help',cost(paid),b('assistCatch','With help',s.id))+
    hint('The helper fee pays for an attempt. It saves one hour and can reduce the chance of losing the group. A catch can fail either way.');
  return box('Your decision',tools+controls+
    (q.late&&s.reachable&&!s.attempted?hint('Scouts are gathering. The chance of a missed catch has increased.',true):'')+
    row(b('leaveCluster',s.attempted?'Close sighting':'Let it pass',s.id,'plain'))+
    hint('Only a low, reachable cluster can be caught here. Watch high branches and structures from a distance. All choices stay in the game.'),'swarmChoices');
}
function history(g,q){
  const rows=q.trail.map(e=>line('Day '+e.age,e.fly?'Scouts flying':'Sheltering',
    '<span class="swarmCounts">'+e.interest.map((x,i)=>'<i title="'+cavities[i].name+'" style="--intensity:'+clamp(x/100)+'">'+(i+1)+'</i>').join('')+'</span>')).join('');
  const raw=g.lab?fold('Testing indices',list([
    ['Interest',q.interest.join(' / ')],['Activity',q.visits.join(' / ')],
    ['Original food',q.initial+' oz'],['Food used',q.consumed+' oz'],['Weather delays',q.weatherDelay]
  ])):'';
  return box('Search history',hint('Each number is a possible home. A deeper color means stronger activity on that route. The latest day comes first.')+
    (rows||hint('No full day has passed since this group arrived.'))+raw,'swarmTrail');
}
export function swarmBook(g){
  const events=g.swarmBook||[];
  if(!events.length)return '';
  return box('Swarm journal',fold('Recent moves',events.map(e=>line(outcomes[e.result],stamp(e.day,true)+' • '+SITES[e.site].name,
    b('scouts','Review move',e.id))).join(''),true),'swarmHistory');
}
export function scoutData(g,u){
  const s=current(g,u.clusterId),old=s?null:past(g,u.clusterId);
  if(!s&&!old)return null;
  const q=s?searchOf(g,s):old,w=sky(g,old?.day??g.day);
  const picked=Number.isInteger(u.scoutPick)&&u.scoutPick>=0&&u.scoutPick<=2?u.scoutPick:leader(q);
  const phase=old?old.colony?'installed':'airborne':s.attempted?'airborne':stageOf(q,w);
  return {s,old,q,w,picked,phase,tag:perches[q.perch].name};
}
function study(data){
  const {phase,picked,q,old}=data;
  const [title,body]=old?.result==='left'?['Left a new stand','The group stayed briefly and then moved on. The scene shows the original arrival.']:
    old?.result==='lost'?['Colony lost','This new colony failed to establish. Review the journal for the cause. The scene shows the original arrival.']:
    old?.result==='stayed'?['Group stayed','The group stayed through its first few days. The scene shows the original arrival.']:
    stages[phase];
  const choices=cavities.map((p,i)=>{
    const intensity=band(q.interest[i]),active=picked===i;
    const bars=Array.from({length:4},(_,n)=>'<i class="'+(n<intensity?'lit':'')+'"></i>').join('');
    const html=`<i>${i+1}</i><span>${p.name}<small>${labels[intensity]}</small></span><span class="signalBars" aria-hidden="true">${bars}</span>`;
    return b('scoutPick',html,i,'routeChoice'+(active?' chosen':''),'aria-pressed="'+active+'"');
  }).join('');
  const [k,note]=[cavities[picked].name,cavities[picked].note];
  return `<div class="scoutCue"><strong>${title}</strong><p>${body}</p></div>
    <div class="scoutChoices">${choices}</div>
    <div class="scoutDescription" aria-live="polite"><h3>${k}</h3><p>${note}</p></div>`+
    hint(old?'A replay uses the last route observations and never changes the colony.':'Routes and activity are an illustrated model. A search can change direction. The number of drawings is not a head count.');
}
function receipt(g,e){
  const h=g.hives.find(h=>h.id===e.colony);
  const activity=e.winner<0?'No clear choice':cavities[e.winner].name;
  return box('Recorded move',hint(outcomes[e.result],true)+list([['Sighting',SITES[e.site].name],['Decision',stamp(e.day,true)],
    ...(e.colony?[['Box width',e.width+' frames']]:[]),
    ...(e.resolved!==undefined?[['Follow-up',stamp(e.resolved,true)]]:[]),
    ['Scout interest',activity],['Assistance',e.help?'With help':'No helper']])+
    (g.lab?fold('Testing indices',list([['Workers',e.count],['Original food',e.carried+' oz'],['Food used',e.consumed+' oz'],['Remaining',e.remaining+' oz']])):'')+
    (h?row(b('select','Visit stand',h.id,'primary')):'')+row(nav('journal','Swarm journal')),'swarmChoices');
}
export function swarmDesk(g,u){
  const data=scoutData(g,u);
  if(!data)return box('Sighting closed',row(b('scoutBack','Back to yard'),nav('journal','Swarm journal')));
  const {q,s,old,picked}=data;
  const stopped=!!u.scoutPause;
  const title=`<div class="sectionHead watchHead"><div><p class="kicker">${data.tag}</p><h2>${old?'Review move':'Follow scouts'}</h2></div>
      ${b('scoutBack',icon('back')+' Back to yard')}</div>`;
  const pins=cavities.map((x,i)=>b('routePin',String(i+1),i,'scoutPin'+(i===picked?' chosen':''),
    `aria-pressed="${i===picked}" aria-label="${esc(x.name)}"`)).join('');
  const stage=`<div id="scoutStage" data-phase="${data.phase}" data-picked="${picked}"><canvas id="scoutCanvas" role="img" aria-label="Scouts comparing nest sites near a hanging swarm"></canvas>
      ${pins}${g.settings.motion?b('scoutPause',stopped?'Play scene':'Pause scene','','small','aria-pressed="'+!!stopped+'"'):''}</div>`;
  const help=fold('How scouts choose',hint('Several groups can visit different openings. Scouts can recruit nestmates with dances and interrupt competing dances. When enough scouts gather at a cavity, the cluster can prepare for flight.')+
    hint('The old queen can leave with many workers. Look back at the donor for developing queen cells. Good flying weather is important for a successor.')+
    hint('The game stretches a temporary stop into a decision window. A new sighting interrupts time advancement. Turn on vacation at sightings in Saves & settings to hold real time until you resume.'));
  return `<div class="yardGrid swarmDesk"><div class="swarmLeft">${box('',title+stage+(data.phase==='airborne'&&g.settings.motion?row(b('scoutReplay','Replay flight')):'')+study(data),'swarmHero')}
      ${box('Field notes',help+(s&&mainList(g).length>1?picker(g,s.id):''),'swarmGuide')}</div>
    <div class="swarmRight">${s?decisions(g,s,u)+history(g,q):receipt(g,old)}</div></div>`;
}

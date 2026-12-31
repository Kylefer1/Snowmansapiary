import {stamp,travel,dollars,clamp} from './core.js?v=1-23-1';
import {button as b,sub,lead,tag,hint,fold,box,list,row,hiveName} from './ui.js?v=1-23-1';
import {lessonLink} from './reader.js?v=1-23-1';
import {marks,col,phases,conditions,probeLabels,testResult} from './instruments.js?v=1-23-1';
import {probeBoard,scalePlot} from './scale-art.js?v=1-23-1';

const pounds=n=>(n/100).toFixed(2)+' lb';
const signed=(n,unit=' lb')=>(n>0?'+':n<0?'−':'')+Math.abs(n/100).toFixed(2)+unit;
const temp=n=>n+'°F';
const pct=n=>n+'%';
const button=(k,key,title,active,extra='')=>b(k,title,key,'scaleKey '+extra+(active?' active':''),'aria-pressed="'+active+'"');
const label=(i,text)=>'<span class="plateNumber">'+(i+1)+'</span><span>'+text+'</span>';
const groups={equipment:'Equipment on the stand',feed:'Feeding decision',harvest:'Honey removed',move:'Stand or location work',
  transfer:'Bees or comb moved',service:'Monitor service',study:'Scale check',lab:'Test control',crew:'Crew visit'};
const timestamp=d=>'<time>'+stamp(d,true)+'</time>';
const fault=(s,g)=>!s?'No monitor fitted':s.preJump?'Reading before a calendar jump':s.broken?'Sensor offline':!s.battery?'Battery empty':
  s.readout.day<g.day?'Reading is out of date':'';
export function scaleEntry(s){
  return row(b('scaleDesk',s?'Open scale notebook':'Try the scale exercise','','primary'))+
    (s?.trace?.length&&s.series?.some(r=>r[0]<s.trace[0][0])&&s.trace.length<14?
    hint('Earlier daily readings may use the older weight model. Start comparisons with the first trace in the notebook.'):'');
}
function chooseDay(rows,d,following){
  const i=rows.indexOf(d),options=rows.map((r,j)=>button('scaleDay',r[0],stamp(r[0]).split(', ')[1],i===j,'small')).join('');
  return `<div class="traceDay"><div>${timestamp(d[0])} ${following?tag('Latest reading'):tag('Earlier reading')}</div>
    ${row(i?b('scaleDay','Earlier day',rows[i-1][0],'small'):'',
        i+1<rows.length?b('scaleDay','Later day',rows[i+1][0],'small'):'',
        !following?b('scaleDay','Follow latest','latest','small'):'')}
    </div>${rows.length>1?fold('Choose a recorded day',row(options)):''}`;
}
export function balanceCard(values,u,compare,labelText,comparison){
  const stage=values[1]===null?Math.max(4,u.phase??5):u.phase??(values[5]!==values[6]?5:1);
  const index=clamp(stage,0,5),value=values[index+1];
  const ref=compare?.[index+1],delta=Number.isInteger(ref)?value-ref:null;
  return `<div class="scaleSummary" aria-live="polite">
    <div><span class="kicker">${phases[index]}</span><strong>${pounds(value)}</strong></div>
    ${delta===null?'':'<div><span>Difference</span><strong>'+signed(delta)+'</strong></div>'}
    </div>
    <div class="scaleKeyline"><span>${labelText}</span>${compare?'<span>'+comparison+'</span>':''}</div>
    ${scalePlot(values,index,compare)}
    <div class="scalePhases">${phases.map((p,i)=>values[i+1]===null?'':button('phase',i,
      label(i,p)+'<small>'+pounds(values[i+1])+'</small>',i===index)).join('')}</div>`;
}
function dayTrace(d,u,prev){
  const start=d[col.dawn],close=d[col.close],after=d[col.now],before=prev?.[col.now];
  const field=start!==null;
  const tags=Object.entries(groups).filter(([k])=>marks[k]&d[col.work]).map(([,v])=>tag(v)).join('');
  const earlier=u.overlay?prev:null;
  const dates=prev?row(button('scaleOverlay','toggle',earlier?'Hide previous day':'Overlay previous day',!!earlier)):'';
  const graph=box('Weight during the day',balanceCard(d,u,earlier,'Selected day','Previous day')+
    dates+hint(field?'Points 1–4 are a possible path reconstructed from two days of game data. Points 5 and 6 show the evening reading before and after work.':
      'Only evening readings are available. A new or interrupted series needs a second consecutive day to draw a possible path.')+
    hint('The vertical scale fits the readings. Small changes can look large. Check the numbers in pounds.'),'traceCard');
  const facts=box('What changed?',list([
    ['Evening before work',pounds(close)],['After work',pounds(after)],
    ['Since last evening',field&&prev?signed(close-before):'—'],['During recorded work',signed(after-close)],
    ['Departures vs first light',field?signed(d[col.out]-start):'—'],['Traffic index',d[col.traffic]+' / 100'],
    ['Conditions',conditions[d[col.weather]]],['Wind',d[col.wind]+' mph']])+
    '<div class="workTags">'+(tags||tag('No recorded weight intervention'))+'</div>'+
    hint(tags?'Work tags record events on this date. Several actions can share the same change. They do not explain every ounce.':
      'The reading includes wood, bees, brood, water and stores. A gain can include unripe nectar or rain.')+
    hint(d[col.weather]?'Wet wood or water on a cover can add weight without a crop. Compare a dry day with similar traffic.':
      'A morning dip can reflect departing foragers. Check for a return before assuming that workers were lost.')+
    row(b('scaleTab','Compare probes','probes'),b('scaleTab','Check the instrument','bench')),'traceCard');
  return '<div class="scaleGrid">'+graph+facts+'</div>';
}
function probeView(h,d,u,prev){
  const i=u.probe||0,air=d[col.center+i],rh=d[col.rh+i];
  const controls=probeLabels.map((name,n)=>button('probe',n,label(n,name),i===n)).join('');
  const pins=probeLabels.map((name,n)=>b('probePin','<span>'+name+'</span>',n,'probePin','aria-pressed="'+(i===n)+'"')).join('');
  const view=box('Air around the comb',
    '<div class="probeStage"><div class="probeMap">'+probeBoard(h.width,i)+pins+'</div><div class="probeKeys">'+controls+'</div></div>'+
    '<div aria-live="polite"><h4>'+probeLabels[i]+'</h4>'+list([['Air temperature',temp(air)],['Relative humidity',pct(rh)],
    ...(prev?[['Previous temperature',temp(prev[col.center+i])],['Previous humidity',pct(prev[col.rh+i])]]:[])])+'</div>'+
    hint('The drawing locates the two air probes above the frames and a weather reference outside. The bees illustrate scale. Their positions do not map the brood.'),'traceCard');
  const facts=box('Read the two probes together',list(probeLabels.map((name,k)=>[name,temp(d[col.center+k])+' · '+pct(d[col.rh+k])]))+
    hint('Bees can warm or cool the nest. The cluster can move, so a fixed sensor near the middle may be some distance from the brood.')+
    hint('Cool air near a wall does not establish brood loss. Compare several days, weather and your last central frame check.')+
    hint('Relative humidity depends on temperature. Two equal percentages at different temperatures can represent different amounts of water vapor.')+
    hint('Probe responses and placement are simplified here. These readings cannot confirm a live queen or rule out a pest problem.')+
    row(b('scaleTab','See the weight trace','trace'),lessonLink('condensation')),'traceCard');
  return '<div class="scaleGrid">'+view+facts+'</div>';
}
function bench(g,h){
  const s=h.monitor,c=s?.reference,offline=fault(s,g),trip=travel(g,h.site);
  const saved=c?tag(testResult(c),testResult(c)==='Within the game tolerance'?'':'warn')+
    '<h4>'+timestamp(c[0])+'</h4>'+list([['Zero reading',pounds(c[1])],['20 lb reading',pounds(c[2])],
      ['Change on the scale',pounds(c[2]-c[1])],['Difference from 20 lb',signed(c[2]-c[1]-2000)]])+
    hint('The zero tells you about a baseline shift. Subtract zero from the second reading to check how the scale responds to a known change.'):
    hint('No reference result on file. This check compares two simulated reference loads in an isolated test. It does not move the bees.');
  return '<div class="scaleGrid">'+box('Reference check',saved+
    (s?list([['Work time including travel',1+trip.hours+' h'],['Check including travel',dollars(trip.cost)],['Service including travel',dollars(trip.cost+950)]]):'')+
    row(s&&!offline&&c?.[0]!==g.day?b('care','Check zero and 20 lb','reference','primary'):'',
      s?b('care','Service monitor','service',offline?'primary':''):sub('monitor','View monitor requirements'))+
    hint(s?'Service includes calibration and a new battery. It clears the last reference result. Past observations keep their original values.':
      'Install a monitor on this hive to check it. You can try the examples first.'),'traceCard')+
    box('What this check can tell you',hint('A constant offset can affect both readings equally. A span error changes the size of the reported gain. Both can occur together.')+
      hint('The test flags an offset above 0.15 lb or a difference above 0.09 lb across the 20 lb interval. These are game settings.')+
      hint('A check at two points cannot establish accuracy under every other load. Weather, stability, installation and other sources of error can still matter.')+
      hint('A good scale cannot prove that extra weight is honey. A failed check changes the confidence you place in the instrument. It does not change the bees.')+
      row(b('scaleTab','Explore the examples','practice')),'traceCard')+'</div>';
}

export const examples={
  flight:{title:'A quiet morning',main:[8020,8018,8026,8142,8117,8117],other:[8020,7954,8013,8177,8117,8117],compare:'Earlier flights',
    ask:'Both hives end at the same weight. Did their foragers follow the same schedule?',
    evidence:'The first entrance stayed quiet until the day warmed. A nearby hive had returning workers before the first check.',
    meaning:'The same evening change can hide a different morning. A dip can include bees leaving to forage. Traffic, wind and temperature give context.'},
  rain:{title:'A wet roof',main:[8140,8128,8189,8250,8205,8205],other:[8140,8128,8155,8180,8145,8145],compare:'Dry cover',
    ask:'Both scales began at the same weight. There is a gain but little traffic. Is there more honey to sell?',
    evidence:'It rained in the afternoon. One cover stayed wet. The other had shelter. The difference faded the next dry day.',
    meaning:'Water on the box can conceal a day of low collection. Even a gain in dry weather can include unripe nectar. Check the stores before harvesting.'},
  gear:{title:'An evening drop',main:[9843,9782,9850,9956,9934,8234],other:[9843,9782,9850,9956,9934,9934],compare:'Box left on',
    ask:'Is a loss of 17 lb after the last flight enough evidence of a swarm?',
    evidence:'The equipment log records removal of an empty medium super. Traffic was ordinary the next morning.',
    meaning:'The change matches the box in this example. Compare the last reading before work with the new one before drawing conclusions about the colony.'},
  drift:{title:'Two rising scales',main:[7925,7864,7930,8040,8028,8293],other:[7925,7864,7930,8040,8028,8028],compare:'Second scale',
    ask:'Why did only one instrument show an extra 2.65 lb after the evening reading?',
    evidence:'There was no field visit. The first instrument reads 1.05 lb when empty. A 20 lb reference reads 21.45 lb.',
    meaning:'The zero is high. The change is 20.40 lb, so the span is high too. An instrument problem is plausible. A check can flag a problem without identifying the whole cause.'},
  swarm:{title:'A missing return',main:[9479,9401,9103,9087,9055,9055],other:[9479,9401,9451,9548,9511,9511],compare:'Usual return',
    ask:'A rapid loss continues through evening. How would you check for a swarm?',
    evidence:'A distant cluster was reported. No box was removed. The landing board stayed quieter and the last visit showed developing queen cells.',
    meaning:'A cluster and a lasting loss together merit a closer look. The scale alone cannot tell you where the workers went, whether a queen left or which colony formed the cluster.'}
};
function practice(u){
  const e=examples[u.scaleCase]||examples.flight;
  const options=Object.entries(examples).map(([k,x])=>button('caseWeight',k,x.title,x===e,'small')).join('');
  const examplesOn=u.pair===true;
  return `<div class="practiceDeck">${row(options)}</div>
    <div class="scaleGrid">${box(e.title,balanceCard([0,...e.main],u,examplesOn?[0,...e.other]:null,'Example',e.compare)+
      row(button('scalePair','pair',examplesOn?'Hide comparison':'Show comparison',examplesOn))+
      hint('All six points in this exercise are fictional. Nothing here spends money, changes your hive or creates a sensor reading.'),'traceCard')}
    ${box('Look for another clue','<p>'+e.ask+'</p>'+hint(e.evidence)+
      fold('One way to read it',hint(e.meaning))+
      hint('The same weight change can have several causes. Try a second case and compare when the change began.')+
      row(lessonLink(({flight:'weather',rain:'water',gear:'space',drift:'sensor',swarm:'swarm'})[u.scaleCase]||'weather')),'traceCard')}</div>`;
}
export function scaleDesk(g,h,u){
  const s=h.monitor,offline=fault(s,g),rows=s?.trace||[],last=rows.at(-1);
  const d=rows.find(v=>v[0]===u.scaleDay)||last;
  const prev=d?rows.find(v=>v[0]===d[0]-1):null;
  const tab=u.scaleTab||(!s?'practice':'trace'),live=tab==='trace'||tab==='probes';
  const pages={trace:'Weight trace',probes:'Probes',bench:'Reference',practice:'Practice'};
  const controls=Object.entries(pages).map(([k,v])=>button('scaleTab',k,v,tab===k)).join('');
  const empty=box('No trace yet',hint(!s?'Fit a monitor on this stand or explore a practice case.':
    'Earlier daily readings are still on the Monitor screen. A trace starts with the next working reading.')+
    row(sub('monitor','Return to monitor'),b('scaleTab','Explore the examples','practice')),'traceCard');
  const content=tab==='practice'?practice(u):tab==='bench'?bench(g,h):!d?empty:tab==='probes'?probeView(h,d,u,prev):dayTrace(d,u,prev);
  return `<section class="page scaleDesk"><div class="sectionHead">${sub('monitor','Return to monitor','plain')}${lessonLink('sensor')}</div>
    ${lead('Remote readings','Scale notebook','Compare what the instruments recorded with weather, work and changes at the entrance.')}
    <div class="scaleHead"><strong>${hiveName(h.name)}</strong>
      ${s&&offline?tag('Stale reading','warn')+hint(offline):!s?tag(offline):tag('Reporting')}
    </div>
    <div class="scaleTabs">${controls}</div>
    ${live&&d?chooseDay(rows,d,d===last):''}
    ${content}
    ${live&&d?hint('The notebook keeps each working reading from the latest 14 days of the series. Missing dates stay blank. Daily charts on the Monitor screen keep up to 31 days.'):''}
  </section>`;
}

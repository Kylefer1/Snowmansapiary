import {clamp,stamp,sky,weight,dollars,travel,check} from './core.js?v=1-24-0';
import {eat,workers} from './colony.js?v=1-24-0';
import {FEEDERS} from './data.js?v=1-24-0';
import {winterSigns,winterState,drawFood,gridReason,arrangeReason,canChangeFeed} from './winter.js?v=1-24-0';
import {winterDrawing} from './winter-art.js?v=1-24-0';
import {lessonLink} from './reader.js?v=1-24-0';
import {button as b,row,form,number,fold,hint,box,lead,tag,hiveName,icon,list,sub,select,fields} from './ui.js?v=1-24-0';

const ventName={standard:'Standard cover',upper:'Upper entrance',quilt:'Moisture quilt'};
const cases={above:'Food above',side:'Across a gap',thaw:'A mild break',solid:'Solid food'};
const play=(key,caption,classes='')=>b('care',caption,key,classes);
const stampDay=d=>`<time>${stamp(d)}</time>`;
const withUnit=(n,unit)=>`<span>${n} ${unit}</span>`;
// Controlled teaching exercise. Use the live access and food debit functions
// on a throwaway stand. Hold demand and size fixed to isolate one question.
export function foodTrial(key,days){
  check(Object.hasOwn(cases,key)&&Number.isInteger(days)&&days>=0&&days<=14,'Invalid cold example.');
  const h={honey:640,feed:key==='solid'?32:0,feeder:key==='solid'?'solid':null,
    crop:0,consumed:0,tilt:0,parts:{}};
  const c=winterState(h,{temp:17});c.path=key==='above'?180:-180;
  const daysFed=[];
  let temp=17;
  for(let i=1;i<=days;i++){
    temp=key==='thaw'&&i===7?55:17;
    const {short}=drawFood(null,h,{temp},6300,3,eat);
    daysFed.push(3-short);
  }
  return {used:h.consumed,honey:h.honey,feed:h.feed,short:days*3-h.consumed,daysFed,temp};
}
function plate(u){
  const k=u.iceCase||'above',days=clamp(u.iceDays??10,0,14),v=foodTrial(k,days);
  const explanation={
    above:'As the patch shrinks, the cluster can move up through stores. It meets the full daily demand in this example.',
    side:'A few ounces are nearby. Once those run out, the cluster cannot move sideways in this freeze. The rest of the honey stays in the box.',
    thaw:'A mild seventh day lets the cluster shift sideways. It can reach another patch. Earlier unmet needs still count.',
    solid:v.feed?'Here the cluster can reach a separate supply of solid food. It draws that down first. None of it becomes floral honey.':
      'The white supplement is gone. The cluster draws on the small honey patch nearby. The outer stores are still out of reach.'
  }[k];
  const bars=Array.from({length:14},(_,i)=>{
    const n=v.daysFed[i],bar=n===undefined?'future':n===3?'fed':n>0?'some':'short';
    return `<i class="${bar} ${k==='thaw'&&i===6?'mild':''}">${n??'·'}</i>`;
  }).join('');
  return `<article class="card coldPlate">
    ${lead('Practice hive','Can they reach it?','Four views of the same 40 lb of honey. Change one condition and follow food use for two weeks.')}
    <div class="iceModes">${Object.entries(cases).map(([key,t])=>b('iceCase',t,key,'','aria-pressed="'+(k===key)+'"')).join('')}</div>
    <figure>
      ${winterDrawing(k,days,v)}
      <figcaption>${explanation}</figcaption>
    </figure>
    <div class="iceDays">
      ${b('iceDays',icon('back'),days-1,'','aria-label="Previous practice day"'+(days?'':' disabled'))}
      <strong><span>Day</span> ${days} / 14</strong>
      ${b('iceDays',icon('next'),days+1,'','aria-label="Next practice day"'+(days===14?' disabled':''))}
      ${b('iceDays','Start','start','quiet')+b('iceDays','End','end','quiet')}
    </div>
    <div id="coldResults" aria-live="polite" aria-atomic="true">
      <div class="iceBars" aria-hidden="true">${bars}</div>
      <p class="iceScale"><span>Ounces reached each day</span> · <span>Goal of 3</span></p>
      ${list([['Honey left',withUnit(v.honey,'oz')],['Supplement left',withUnit(v.feed,'oz')],['Consumed',withUnit(v.used,'oz')],['Unmet need',withUnit(v.short,'oz')]])}
    </div>
    ${hint('Practice holds 6,300 workers and daily demand fixed. The freeze is 17°F. The mild day is 55°F. A solid rim starts with 32 extra ounces. These are invented teaching conditions. Live bees also lose workers, tend brood and adjust demand.')}
    ${lessonLink('stores')}
  </article>`;
}
function snapshot(x){
  return list([['Lower entrance',x.door],['Rim',x.rim],['Heft',x.heft],['Flight window',x.flight]]);
}
const conditions=x=>`<div class="iceWeather">${tag(ventName[x.vent])}${tag(x.insulated?'Insulated':'Uninsulated')}<span>${x.temp}°F</span><span>${x.wind} mph</span>${tag(x.wet?'Precipitation':'Dry weather')}</div>`;
export function winterWatch(g){
  return fold('Pause at winter warnings',
    hint('Stop a Season advance or put Real time on vacation at a new persistent blockage or a cold food shortfall. Covers all sites. No messages leave this device.')+
    b('pauseOnCold',g.pauseOnCold?'Stop pausing for winter':'Pause for winter care','','','aria-pressed="'+!!g.pauseOnCold+'"'));
}
function record(g,h){
  const c=h.cold,notes=c?.notes||[],v=winterSigns(h,sky(g)),trip=travel(g,h.site);
  const latest=notes[0];
  const caveat=v.flight==='Obstructed'?'The usual exit is covered. A hard seal differs from loose snow. Look for ice, damp and signs that the blockage persists.':
    v.flight==='Possible'?'Brief cleansing flights may be possible. Returning bees do not prove nectar is coming in.':
    'Little flight is expected in these conditions. A quiet landing board alone cannot confirm a loss.';
  const signal=v.rim!=='Dry'?'Water is visible at the rim. Look for leaks and trapped moisture. The rim cannot show where condensation is falling.':
    v.heft==='Very light'||v.heft==='Light'?'The box feels light. Compare food estimates and weather. Spring brood can raise demand before flowers yield.':
    'The box has weight. Wood, comb and distant honey make a poor test of food within reach.';
  const series=notes.map(n=>`<div class="iceEntry"><strong>${stampDay(n.day)}</strong>${conditions(n)}${snapshot(n)}</div>`).join('');
  const action=latest?.day===g.day?tag('Recorded today'):play('inspectWinter','Record outside check • 1 h','primary');
  return box('At the stand',conditions(v)+snapshot(v)+hint(caveat,v.flight==='Obstructed')+hint(signal,v.rim==='Wet')+
    row(action,b('watch','Watch entrance'))+
    (trip.hours?hint('Allow for travel on the first visit.')+row(tag(dollars(trip.cost)),tag(trip.hours+' h')):'')+
    hint('An outside check records visible signs and a broad heft estimate. It uses a work hour without opening the hive or measuring the cluster.')+
    winterWatch(g)+(notes.length?fold('Compare outside checks',series,true):hint('No outside checks recorded yet. Keep up to eight for comparison.')),'winterNow');
}
function supplies(g,h){
  const frame=arrangeReason(h,sky(g)),grid=gridReason(g,h);
  const current=h.feeder;
  const reserve=h.cold?.path>0?tag('Stores arranged'):tag('No recent arrangement');
  const early=h.parts.excluder?hint('An excluder divides the boxes. Workers can cross. A queen may be left behind as the cluster moves up.')+
    (grid?hint(grid):play('storeGrid','Store excluder • 1 h')):'';
  const expense=h.feed?play('emptyFeed','Empty feeder • 1 h','quiet'):'';
  const solid=current==='solid'?form('feed',number('qty','Pounds of solid food',1,1,4),'Refill • $2.40 / lb'):
    canChangeFeed(h,'solid')?b('feeder','Fit solid rim • $8','solid'):hint('Use or empty the liquid before switching to a solid rim.');
  return box('Food and access',reserve+hint('On a suitable day, position existing stores above the cluster. This takes two hours and disturbs the colony. No food is added.')+
    (frame?hint(frame):play('arrange','Arrange stores • 2 h'))+early+
    list([['Feeder',current?FEEDERS[current][0]:'None'],['Supplement',weight(h.feed)]])+
    hint('Cold limits liquid access in this game. The breakpoints are fictional. A solid rim costs more and has room for 4 lb.')+
    row(solid,expense)+sub('health','Health & stores','quiet'))+
    box('Air and moisture',hint('An upper opening offers another way out and can cost heat. A quilt can buffer moisture. Bees still need a flight path. Keep checking a standard cover after storms.')+
      row((h.snow||h.cold?.ice)?play('snow','Clear snow & ice • 1 h'):'',!h.insulated?play('winter','Wrap • $17'):'',
        h.vent!=='quilt'?play('quilt','Quilt • $8.50'):'',h.vent!=='upper'?play('upper','Upper exit • $5.50'):'',
        h.vent!=='standard'?play('standard','Restore standard cover • 1 h','quiet'):'')+
      hint('Changing the cover replaces this stand’s last cover option. Clearing the exit does not dry a wet hive immediately.')+
      lessonLink('condensation'));
}
function cohort(g,h){
  const tests=[h.sample,...(h.previousSamples||[])].filter(x=>x&&x.day<=g.day).slice(0,3);
  return box('The generation that lasts',hint('Some autumn workers can live for months. Changing forage and nursing work matter. Late mite pressure can leave a mark on the workers that will raise the first spring brood.')+
    (tests.length?`<ol class="iceSamples">${tests.map(s=>`<li>${stampDay(s.day)} <strong>${s.count} / 300</strong></li>`).join('')}</ol>`+
      hint('Counts show mites found on samples of 300 adults. A low result now cannot reconstruct past exposure.'):hint('No past adult samples are available for comparison.'))+
    hint('In the simulation, development under pressure affects how many workers join the long-lived group and how well they survive. Warming may restart brood and raise demand before reliable flight.')+
    row(lessonLink('winter'),lessonLink('mites'))+sub('monitor','Monitor','quiet'));
}
export function winterDesk(g,h,u){
  return `<section class="page iceDesk"><div class="iceLead">
    <div>${lead('Winter notebook',hiveName(h.name))}</div>${row(sub('home','Back to hive'),sub('health','Health & stores'))}</div>
    <div class="iceColumns">
      <div class="iceSide">${record(g,h)}<div class="iceActions">${supplies(g,h)}</div></div>
      <div class="iceSide">${plate(u)}<div class="iceGeneration">${cohort(g,h)}</div></div>
    </div></section>`;
}
export function winterControls(h){
  if(h.dead)return '';
  const c=h.cold,mode=c?.path>0?'above':c?.path<0?'side':'usual';
  return fold('Test winter conditions',
    hint('Move existing workers into the long-lived group. Exposure is a fictional 0–1,000 index. The test resets access to the selected food placement without changing food or population.')+
    form('developer',fields(number('long','Long-lived workers',h.adult[4],0,workers(h)),number('damage','Earlier exposure',c?.debt||0,0,1000))+
      fields(select('reserve','Food position',{usual:'Usual pattern',above:'Food above',side:'Across a gap'},mode),
        select('door','Lower entrance',{clear:'Clear',snow:'Snow',ice:'Ice'},c?.ice?'ice':h.snow>=3?'snow':'clear'))+
      number('moisture','Damp index in tenths',Math.round(h.damp*10),0,60),'Set winter conditions','winterState')+
    list([['Recent exposure',c?.scar||0],['Earlier exposure',c?.debt||0],['Cold draw',weight(c?.draw||0)],['Air restriction',c?.load||0]])+
    b('winterDesk','Winter notebook'));
}

import {localSky} from './flora.js?v=1-23-2';
import {TREATMENTS} from './data.js?v=1-23-2';
import {stamp,travel,dollars,countLabel} from './core.js?v=1-23-2';
import {trayReady,repeatLesson,trayIssues,perDay,samples} from './mites.js?v=1-23-2';
import {sectionName,trayPaint,trayLayout,sectionArt,singleItem} from './tray-art.js?v=1-23-2';
import {sampleState,managementGate} from './crew-care.js?v=1-23-2';
import {button as b,row,tag,box,fold,lead,list,hint,hiveName,sub,line} from './ui.js?v=1-23-2';
import {lessonLink} from './reader.js?v=1-23-2';

const care=(key,t,c='')=>b('care',t,key,c);
const sample=()=>care('sample','Sample • $3','primary');
const press=(action,t,key,on,c='')=>b(action,t,key,c,'aria-pressed="'+on+'"');
const stampOnly=day=>' <time>'+stamp(day,true)+'</time>';
const heading=(k,t)=>`<p class="kicker">${k}</p><h3>${t}</h3>`;
const cue={
  none:'A sighting can establish presence. A count needs a denominator.',
  clear:'No mites in this sample. Low burdens can be missed and some mites may be under cappings.',
  positive:'Review the count with its date, brood and recent management. The number alone does not pick an intervention.',
  follow:'A new adult sample is needed after management or a transfer. Earlier records stay below.',
  old:'More than 16 game days have passed. Collect new evidence before a management decision.',
  active:'The current window is still open. A count during this period cannot stand in for a later check.',
  hold:'The brood review is separate from the mite record. Wait for the review before choosing management.'
};
const rate=x=>(x.count*100/samples.size).toFixed(1);
const methodName=x=>x.method?TREATMENTS[x.method][0]:x.inProgress?'During management':x.used?'Used for review':'';
function adultCard(g,h){
  const current=h.sample,records=[current,...(h.previousSamples||[])].filter(Boolean);
  const last=records.slice(current?1:0)[0];
  const state=sampleState(g,h),w=localSky(g,g.sites.find(site=>site.key===h.site));
  const latest=current?
    list([['Collection',stampOnly(current.day)],['Mites counted',current.count+' / 300'],['Per 100 adults',rate(current)],['Previous per 100',last?rate(last):'—']]):
    hint('No adult sample on file for this colony.');
  const history=records.map(r=>`<li>
      <div>${stampOnly(r.day)} ${r.crew?tag('Crew'):''}
      ${methodName(r)?'<small>'+methodName(r)+'</small>':''}
      ${r.managed!==undefined?'<small><span>Started</span>'+stampOnly(r.managed)+'</small>':''}</div>
      <div class="miteValue"><strong>${r.count} / 300</strong><small>${rate(r)} <span>per 100</span></small></div></li>`).join('');
  return box('',heading('Adult workers','What was on the bees?')+
    latest+hint(cue[state]||cue.none,state==='old'||state==='hold')+
    (w.temp<55||w.wet||w.snow?hint('Cold, rain or snow at this site. The game allows a simulated check. Consider the disturbance of opening a colony before choosing a method.',true):'')+
    row(current?.day===g.day?tag('Sampled today'):sample(),lessonLink('mites'))+
    hint('Each $3 check uses one game hour and adds disturbance. The game models a tally on 300 adults without assigning worker deaths to a particular collection method.')+
    (records.length?fold('Compare adult samples','<ol class="miteHistory">'+history+'</ol>',records.length>1):'')+
    fold('Management choices',Object.entries(TREATMENTS).map(([key,[t,cost,d,copy]])=>{
      const issue=managementGate(g,h,key);
      return line(t,'<span>'+copy+'</span> '+(issue?'<span>'+issue+'</span>':'<span>'+countLabel(d,'game day')+'</span>'),issue?tag(dollars(cost)):b('treat',dollars(cost),key));
    }).join('')+hint('Eligibility, prices and windows here belong to the game. For real decisions, consult the current approved label and qualified local guidance.')),'adultChecks');
}
function paperStatus(g,h){
  const v=h.miteTray,active=v?.live,ready=trayReady(h),t=travel(g,h.site);
  const button=!v?care('drawer','Fit drawer • $9','primary'):
    ready?care('countTray','Read tray • 1 h','primary'):
    active?tag('Collecting'):row(care('shortTray','3 days • $1.25','primary'),care('longTray','7 days • $1.25'));
  const notes=v?.notes||[],latest=notes[0];
  const work=active?list([['Start',stampOnly(active.start)],['Window ends',stampOnly(active.start+active.days)]])+
    `<div class="trayTime" aria-hidden="true">${Array.from({length:active.days},(_,i)=>'<i class="'+(i<active.elapsed?'filled':'')+'"></i>').join('')}</div>`+
    hint(ready?'Collection has stopped. Read the sheet when convenient. Waiting adds no more days.':'The selected window closes automatically. The sheet can wait for your next visit.'):
    hint(v?'The drawer is ready for another sheet. A longer window averages more days and can collect more debris.':
      'An insert below a screen catches falling mites. It can show a pattern over several days without opening brood frames.');
  return box('',heading('Fallen mites','What reached the drawer?')+
    work+button+hint('Budget one game hour to fit the drawer, one to start a sheet and one to read it. An outside check does not count as an adult sample.')+
    (t.hours?hint('Allow for travel on the first visit.')+row(tag(dollars(t.cost)),tag(t.hours+' h')):'')+
    (latest?list([['Last sheet closed',stampOnly(latest.start+latest.days)],['Observed per day',perDay(latest)]])+
      fold('Compare collection windows','<ol class="miteHistory">'+notes.map(r=>`<li><div>${stampOnly(r.start+r.days)}
        <small>${r.full?'≥ ':''}${r.count} / ${countLabel(r.days,'day')}</small>
        <small>${perDay(r)} <span>per day</span></small>${trayIssues(r).map(k=>tag(k)).join('')}</div>
        ${b('pickSheet','View sheet',r.id)}</li>`).join('')+'</ol>'):'')+
    fold('Why the units differ',hint('Mites on adults are reported per 100 bees in the sample. This sheet reports fallen mites per day. Never convert one into the other with a fixed multiplier.')+
      hint('Mites can be sheltering under cappings. Many emerging workers can change the daily fall even when the colony has received no management.')+
      hint('Ants can remove mites. Debris can hide some from view. A sheet covering a management window may include effects of that intervention.')+lessonLink('mites')),'paperStatus');
}
// A teaching sheet exists even in a new game. It never becomes evidence.
const practice={id:88,start:0,days:3,count:13,ants:false,managed:false,debris:true,full:false};
const issues={
  'Ant tracks':'Ants reached the sheet. They may have carried off some of the evidence.',
  'Debris on sheet':'There is loose material on the sheet. Some fallen mites may be missing from the tally.',
  'Management overlap':'Management or a hold overlapped collection. This is not a clean baseline.',
  'Counting limit':'At least one day reached the game display limit. Treat this as a lower bound.'
};
// Join saved observations by collection date. Opening an old tray does
// not sample the current colony or infer an emergence count from eggs.
export function sameWindow(h,r){
  const within=x=>x&&x.day>=r.start&&x.day<=r.start+r.days;
  const workers=[h.sample,...(h.previousSamples||[])].filter(within);
  const frames=(h.history?.length?h.history:[h.reading]).filter(x=>within(x)&&x.central);
  return {workers,frames};
}
function compared(h,r){
  const {workers,frames}=sameWindow(h,r);
  const adults=workers.map(x=>`<li><div>${stampOnly(x.day)}
    <small>${x.crew?'Crew':'Adult sample'}</small></div>
    <div class="miteValue"><strong>${x.count} / 300</strong><small>${rate(x)} <span>per 100</span></small></div></li>`).join('');
  const framesSeen=frames.map(x=>`<li><div>${stampOnly(x.day)}
    <small>${x.crew?'Crew':'Brood nest'}</small></div>
    <div class="miteValue">${x.eggs?tag('Eggs seen'):tag('No eggs seen')}
      ${x.transferred?'<small>Possible transfer</small>':''}
      ${x.records?.some(f=>f.types&4)?'<small>Capped brood on a lifted face</small>':''}</div></li>`).join('');
  return `<section class="trayContext"><h4>Compare the same dates</h4>
    <p>${stampOnly(r.start)} – ${stampOnly(r.start+r.days)}</p>
    ${adults?'<ul class="miteHistory pairedAdults">'+adults+'</ul>':hint('No adult check on file for these dates.')}
    ${framesSeen?'<ul class="miteHistory pairedFrames">'+framesSeen+'</ul>':hint('No brood nest check on file for these dates.')}
    ${hint('Only retained checks from setup through closing day appear here. Same-day entries may come in either order. A later reading does not extend the window.')}
    ${hint('A capped cell may shelter mites. Seeing a cap cannot tell you if mites are inside or when a bee will emerge.')}
  </section>`;
}
function specimenSheet(h,u){
  const notes=h.miteTray?.notes||[];
  const r=u.sheetId===0?practice:notes.find(m=>m.id===u.sheetId)||notes[0]||practice;
  const tiles=trayLayout(r),k=Number.isInteger(u.miteTile)&&tiles[u.miteTile]?u.miteTile:4,show=!!u.miteMark;
  const study=r===practice;
  const photo=`<div class="traySheet">${tiles.map((_,i)=>press('tile',sectionArt(r,tiles,i,show,true)+'<span>'+sectionName(i)+'</span>',i,k===i)).join('')}</div>`;
  const focused=`<figure class="trayLarge">${sectionArt(r,tiles,k,show)}
    <figcaption aria-live="polite"><strong>${sectionName(k)}</strong>
      ${show?'<span><span>Marked here</span> · '+tiles[k].length+'</span>':'<span>Magnified sector</span>'}
    </figcaption></figure>`;
  return box('',heading(study?'Practice sheet':'Filed observation','Find the reddish ovals')+
    (study?hint('Practice only. This illustrated tray never enters your colony records.'):
      list([['Window ends',stampOnly(r.start+r.days)],['Read on',stampOnly(r.day)]]))+
    trayPaint()+`<div class="trayGallery">${photo}${focused}</div>`+
    `<ul class="trayKeys">${[['tOval','Varroa'],['tPollen','Pollen'],['tDust','Wax'],...(r.ants?[['tAnt','Ant']]:[])].map(([kind,label])=>'<li>'+singleItem(kind)+'<span>'+label+'</span></li>').join('')}</ul>`+
    row(press('miteMark',show?'Hide marks':'Outline mites','',show,'primary'),
      notes.length?b('pickSheet',study?'Latest tray':'Practice sheet',study?notes[0].id:0):'')+
    hint('Select a square to enlarge it. The sheet is a reconstruction of the count. Positions, colors and relative sizes are illustrative.')+
    list([['Count on sheet',(r.full?'≥ ':'')+r.count],['Collection period',countLabel(r.days,'day')],['Fallen mites per day',perDay(r)],['Notes',trayIssues(r).length?trayIssues(r).map(i=>tag(i)).join(' '):'No flags recorded']])+
    trayIssues(r).map(i=>hint(issues[i],true)).join('')+hint('This count cannot unlock a management action or tell you the number of mites per 100 adults.')+
    (study?'':compared(h,r)),'trayStudy');
}
function practiceSamples(u){
  const k=[0,1,2].includes(u.miteExample)?u.miteExample:0,n=repeatLesson(k,u.miteRound||0);
  const largest=Math.max(1,...n.draws);
  const bars=`<ol class="miteBars" aria-live="polite">${n.draws.map(j=>`<li><strong>${j}</strong><i aria-hidden="true" style="height:${Math.round(j*67/largest)}px"></i></li>`).join('')}</ol>`;
  return box('',heading('Free practice','Same average, different counts')+
    hint('Choose an average number of mites per 100 adults. Each column shows a new count on 300 hypothetical workers. All sixteen share the same average.')+
    `<div class="miteModes">${[.25,1.5,4].map((x,i)=>press('miteExample',x+' <span>per 100</span>',i,k===i)).join('')}</div>`+
    bars+
    list([['Zero counts',n.zeros+' / 16'],['Mean in this set',(n.draws.reduce((a,b)=>a+b,0)/16).toFixed(2)],['Expected per 300',(n.expected*3).toFixed(2)],['Model chance of zero',n.zeroOdds<.0005?'&lt; 0.1%':(n.zeroOdds*100).toFixed(1)+'%']])+
    row(b('miteRepeat','Draw 16 more','','primary'),b('miteReset','First set'))+
    hint('No bees, hours, money or simulated days are spent. The colony and its saved records stay the same.')+
    fold('How this example works',hint('In this simplified Poisson model, a count is drawn around a fixed average. Dividing a count from 300 workers by three gives mites per 100 adults in that sample.')+
      hint('A real sample may favor some frames, ages or bees. Mites can cluster, and recovery varies. The chance shown here describes only the practice model.')+lessonLink('mites')),'mitePractice');
}
export function miteDesk(g,h,u){
  return `<section class="page miteDesk">
    <div class="doorHead"><div>${lead('Sampling bench',hiveName(h.name))}</div>
      ${row(sub('home','Back to hive'),sub('health','Health & stores'))}</div>
    <div class="miteGrid"><div>${adultCard(g,h)}${practiceSamples(u)}</div>
        <div>${paperStatus(g,h)}${specimenSheet(h,u)}</div></div>
    </section>`;
}
export function benchButton(h){
  return row(b('miteDesk','Sampling bench'),trayReady(h)?tag('Tray ready'):h.miteTray?.live?tag('Collecting'):'');
}

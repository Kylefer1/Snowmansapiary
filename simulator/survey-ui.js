import {stamp,check,amount,hive,clamp,sum} from './core.js?v=1-23-2';
import {button as b,number,tag,form,hint,row,box,fold,lead,line,list,esc,hiveName} from './ui.js?v=1-23-2';
import {lessonLink} from './reader.js?v=1-23-2';
import {surveyLedger,panels,maxGuess,tiles,errorStats,comparisons,sketchArea} from './worker-survey.js?v=1-23-2';
import {exerciseFace,exercises,trialNames,pairedSheets,layout} from './survey-plates.js?v=1-23-2';
import {paintSurvey} from './survey-paint.js?v=1-23-2';

const press=(key,title,on,kind='')=>b('sheetControl',title,key,kind+(on?' active':''),typeof on==='boolean'?'aria-pressed="'+on+'"':'');
const areaLine=f=>sketchArea(f.depth).toFixed(1)+' cm²';
const depthName={shallow:'Shallow',medium:'Medium',deep:'Deep'};
const levels={body:'Lower deep',expansion:'Upper deep',super:'Honey super'};
const busy={still:'Little flight',some:'Some flight',busy:'Strong flight'};
const sideName=f=>f.side?'B':'A';
const coord=n=>'ABCDE'[n%5]+(n<5?1:2);
const faceTitle=f=>'<span>'+levels[f.layer]+'</span> '+f.frame+sideName(f);
const signed=n=>(n<0?'−':n>0?'+':'')+Math.abs(n);
const integerText=(m,max=maxGuess)=>{
  const val=String(m??'').trim();
  check(/^\d+$/.test(val),'Enter a whole worker count.');
  return amount(val,0,max);
};
export function surveyStart(h,from='journal',preferred=null){
  const rows=surveyLedger(h);
  return {from,page:rows.length?'visits':'practice',group:'density',side:0,round:0,grid:true,
    tile:null,log:{},dateKey:rows.find(q=>q.id===preferred)?.key||rows[0]?.key};
}
export function sheetInfo(h,state){
  const entries=surveyLedger(h);
  const live=state.page==='visits';
  const selected=live?entries.find(q=>q.key===state.dateKey)||entries[0]:null;
  const f=live?selected?.f:exerciseFace(state.group,state.side,state.round);
  const key=live?'visit-'+selected?.key:['practice',state.group,state.round,state.side].join('-');
  const part=state.log[key]||{counts:Array(tiles).fill(''),draft:'',dots:false};
  const recorded=Number.isInteger(f?.guess);
  const guess=recorded?f.guess:part.guess;
  const open=recorded||part.open;
  return {entries,live,selected,f,key,part,recorded,open,guess};
}
function draft(state,info){
  return state.log[info.key]??=info.part;
}
export function changeNumber(h,state,target){
  const info=sheetInfo(h,state),record=draft(state,info);
  if(target.name==='workerTotal')record.draft=target.value;
  else if(target.name==='sector'&&state.tile!==null)record.counts[state.tile]=target.value;
}
export function checkGuess(h,state,value){
  const info=sheetInfo(h,state);
  check(info.f&&!info.open,'Choose a fresh drawing first.');
  const result=integerText(value);
  const record=draft(state,info);
  record.open=true;record.guess=result;record.shown=info.f.shown;
  record.draft=String(result);record.dots=true;
}
export function sheetControl(g,state,key){
  const h=hive(g),info=sheetInfo(h,state);
  const rec=draft(state,info);
  if(key==='file'){
    const q=info.selected;
    check(q&&info.open&&Number.isInteger(info.guess)&&!info.recorded,'Choose a recorded drawing first.');
    return {type:'fileCount',stand:q.stand,id:q.id,index:q.index,guess:info.guess};
  }
  if(key==='grid'){state.grid=!state.grid;state.tile=null;return}
  if(key==='dots'&&info.open){rec.dots=!rec.dots;return}
  if(key==='answer'&&!info.open){rec.open=true;rec.dots=true;return}
  if(key==='reset'&&!info.recorded){delete state.log[info.key];state.tile=null;return}
  if(key==='whole'){state.tile=null;return}
  if(key==='sum'&&!info.open){
    const total=sum(rec.counts.map(n=>integerText(n)));
    rec.draft=String(amount(total,0,maxGuess));return;
  }
  if(key==='plus'||key==='minus'){
    rec.draft=String(clamp(integerText(rec.draft||'0')+(key==='plus'?25:-25),0,maxGuess));return;
  }
  if(key.startsWith('tile-')){state.grid=true;state.tile=amount(key.slice(5),0,9);return}
  if(key==='left'||key==='right'){state.tile=(state.tile+(key==='left'?9:1))%10;return}
  if(key==='visits'||key==='practice'||key==='method')state.page=key;
  if(key==='A'||key==='B')state.side=key==='B'?1:0;
  if(key==='next'){
    state.round=(state.round+1)%32;state.side=0;
    for(const id of Object.keys(state.log))if(id.startsWith('practice-'+state.group+'-'+state.round+'-'))delete state.log[id];
  }
  if(key.startsWith('pick-')&&Object.hasOwn(exercises,key.slice(5))){state.group=key.slice(5);state.side=0}
  if(key.startsWith('record-')){
    const picked=info.entries.find(v=>v.key===key.slice(7));
    check(picked,'This entry is no longer available.');state.dateKey=picked.key;state.page='visits';
  }
  state.tile=null;
}
export function surveyEntry(h,where='journal'){
  const n=surveyLedger(h).length;
  return row(b('workerDesk',n?'Study worker sketches':'Practice a worker count',where,n?'primary':''));
}
function exerciseHead(state){
  const lesson=exercises[state.group];
  const choices=trialNames.map(k=>press('pick-'+k,exercises[k].title,k===state.group,'small')).join('');
  return `<div class="studyShelf">${row(choices)}</div>
    <div class="surveyIntro"><div><strong>${lesson.title}</strong> <span>·</span> <span>${state.round+1}</span>
    ${hint(lesson.tip)}</div>
    ${row(press('A','Drawing A',state.side===0),press('B','Drawing B',state.side===1),press('next','New pair'))}</div>`;
}
function visitHead(info){
  const s=info.selected;
  const choices=info.entries.filter(e=>e.id===s.id).map(e=>press('record-'+e.key,faceTitle(e.f),s.key===e.key,'small')).join('');
  const days=info.entries.filter(e=>e.index===0);
  const other=days.map(e=>press('record-'+e.key,stamp(e.day,true)+' · #'+e.id,s.id===e.id,'small')).join('');
  return `<div class="surveyIntro"><div>
    <strong>${stamp(s.day,true)} · #${s.id}</strong>
    <p><span>${busy[s.traffic]}</span> · ${s.temp}°F</p>
    </div>${days.length>1?fold('Choose a visit',row(other)):''}</div>
    <div class="studyShelf">${row(choices)}</div>`;
}
function faceMap(state,info,group){
  const {f,part,open}=info;
  const active=state.tile;
  const cells=group.map((n,i)=>{
    const chosen=active===i;
    const mark=part.counts[i]!==''?' counted':'';
    return press('tile-'+i,'<span>'+coord(i)+'</span>',chosen,'binKey'+mark);
  }).join('');
  return `<div class="workerMap">
    <div class="surveyToolbar">
      <strong>${info.live?faceTitle(f):'<span>Drawing</span> '+sideName(f)}</strong>
      <span><span>${depthName[f.depth]}</span> · ${areaLine(f)}</span>
    </div>
    <figure class="workerTimber ${f.depth==='deep'?'':'compact'}">
      <canvas id="workerPlate" width="1700" height="${panels[f.depth].height*4}" aria-label="Illustrated workers on one comb face"></canvas>
      ${state.grid?'<div class="workerGrid">'+cells+'</div>':''}
    </figure>
    <div class="surveyToolbar">
      <div class="ruleBar"><i></i>50 mm</div>
      ${row(press('grid',state.grid?'Hide grid':'Show grid',state.grid,'small'),
        open?press('dots',part.dots?'Hide count marks':'Mark each worker',!!part.dots,'small'):'')}
    </div>
    ${hint(state.grid?'Select a section to enlarge it. The ten rectangles divide the visible comb into equal areas. Count a worker where the center of its thorax falls.':
      'Estimate the whole face or show the grid to check the drawing one section at a time.')}
    ${hint(info.live?'This drawing reconstructs likely worker coverage from your visit. The moving bees on the interactive frame are a smaller sample. Cell contents are omitted.':
      'These are fictional drawings. A and B form a pair. Study them freely without opening a hive or spending time.')}
  </div>`;
}
const cleanTally=counts=>counts.map(x=>/^\d+$/.test(x)&&Number(x)<=maxGuess?Number(x):null);
function tileView(state,info,group){
  const i=state.tile;
  if(i===null)return '';
  const {part,open,f}=info;
  const tally=cleanTally(part.counts),n=tally.filter(x=>x!==null).length;
  const y=tiles/5;
  return `<section class="countWindow">
    <div class="surveyToolbar">${row(press('left','Previous section'),press('right','Next section'),press('whole','Whole face'))}</div>
    <div class="workerDetail">
      <div><canvas id="workerTile" width="680" height="${Math.round(680*panels[f.depth].height/y/85)}" aria-label="Magnified section of the drawing"></canvas>
       <div class="ruleBar enlarged"><i></i>10 mm</div></div>
      <div class="tileValues"><h4><span>Section</span> ${coord(i)}</h4>
       ${open?list([['Illustrated workers',group[i]],['Your section',tally[i]??'—']]):
        number('sector','Section count',part.counts[i],0,maxGuess)}
       ${hint('The enlarged window shows the same workers in place. Ignore bodies whose centers are outside the boundary.')}
       ${open?'':row(press('right','Continue tally',undefined,'primary'))}
      </div>
    </div>
    <div class="tileTable">${group.map((v,j)=>press('tile-'+j,'<span>'+coord(j)+'</span><b>'+
      (open?v:tally[j]??'—')+'</b>',j===i,'tileIndex')).join('')}</div>
    ${open?hint('Each illustrated worker belongs to one section. The ten counts add up to the drawing total.'):
      hint('Your current sections are kept while you compare drawings. Enter zero for an empty section.')+
      '<div class="tileWork"><span id="tileProgress">'+n+' / 10</span>'+b('sheetControl','Use the sum','sum','small',n===tiles?'':'disabled')+'</div>'}
  </section>`;
}
function estimate(state,info){
  const {f,part,open,guess,live,recorded}=info;
  if(!open)return box('Your estimate',
    hint('Estimate the number of workers on this face. Look at the compact patches as well as the gaps.')+
    form('workerGuess',number('workerTotal','Workers on this side',part.draft,0,maxGuess)+
      row(press('minus','−25'),press('plus','+25')),'Check estimate')+
    row(press('answer','Show without guessing'))+
    hint('No points or deadlines. Revealing the illustration does not change your skill or your colony.'),'tallyCard');
  const has=Number.isInteger(guess),measured=[['Drawing count',f.shown]];
  if(has)measured.push(['Your estimate',guess],['Your estimate minus count',signed(guess-f.shown)]);
  const notes=live?'This is the number of workers drawn on one side. It excludes other frames, hidden workers and bees out on flights.':
    exercises[state.group].lesson;
  return box('Compare your count','<div aria-live="polite" class="surveyResult">'+list(measured)+hint(notes)+'</div>'+
    (recorded?tag('Filed with this visit'):row(live&&has?press('file','File estimate with visit',undefined,'primary'):'',
      press('reset','Try again')))+
    hint('The marked positions are centers in this illustration. They are a teaching key, with no guarantee of an accurate field count.'),'tallyCard');
}
function historyLine(info,state){
  const rows=info.live?info.entries.map(e=>e.f):Object.entries(state.log).filter(([k])=>k.startsWith('practice-')).map(([,p])=>p);
  const notes=errorStats(rows),paired=pairedSheets(info.entries);
  const saved=info.live?paired.map(([x,y])=>line(stamp(x.day,true)+' · '+faceTitle(x.f)+' + '+sideName(y.f),
    '<span>Two estimates combined</span> · '+(x.f.guess+y.f.guess)+'<br><span>Drawing total</span> · '+(x.f.shown+y.f.shown))).join(''):'';
  const explain=info.live?'Only estimates filed with recent visits are included. Check a second side instead of doubling the first side.':
      'This practice record lasts while this notebook is open. Trying a drawing again replaces your previous attempt.';
  return box(info.live?'Your recorded sides':'Your practice record',hint(explain)+
    (notes.n?list([['Sides estimated',notes.n],['Mean signed error',signed(+notes.signed.toFixed(1))],['Mean absolute error',notes.absolute.toFixed(1)]])+
      hint('A positive mean means you counted high overall. Large errors in opposite directions can cancel. Absolute error keeps the size of every miss.'):hint('Check an estimate to compare your counts.'))+
    (saved?fold('Both sides together',saved):''),'tallyCard');
}
function method(){
  const refs=[['north','North American deep'],['europe','European Langstroth'],['shallow','North American shallow']];
  return `<div class="surveyColumns">
    ${box('One side at a time',
      hint('The Liebefeld method estimates the number of adult workers on each face. Observers account for worker density, overlap and bees inside cells. They estimate the comb area of brood and stores separately.')+
      hint('Start with one small group. Look across the same face for similar groups. Repeat for the other side. Count the bodies in your patch before assuming every patch is equally crowded.')+
      hint('Flying workers can be away during a visit. Some bees can be on walls, the lid or other combs. The timing and the set of faces inspected affect comparisons.')+
      hint('The game uses a coarse colony index in the old journal. Each unit there represents about 2,200 workers across both faces of a deep frame. That rough estimate and a monitor reading serve different purposes.')+
      hint('Brood estimates in the game use about 3,000 brood cells per face equivalent. They do not count adult bees. The monitor includes adult drones in its population estimate. The drawings focus on workers.')+
      row(lessonLink('sensor'),lessonLink('handling')),'tallyCard')}
    ${box('Reference values',
      hint('The COLOSS methods paper lists the following reference figures for fully occupied faces. They depend on frame type and the original counting assumptions.')+
      refs.map(([k,label])=>line(label,'<span>Area of one face</span> · '+comparisons[k].area+' cm²<br><span>Workers per full side</span> · '+comparisons[k].bees)).join('')+
      hint('For example, half a side at half the reference density gives roughly a quarter of the full-side figure. Two patches of the same size can contain very different numbers.')+
      hint('Here the illustrated deep comb is 425 by 202 mm, or 858.5 cm². The artwork has its own frame dimensions. Never use a reference figure as a hard limit or a universal multiplier.')+
      hint('One section is a tenth of this drawing. It may be a dense cluster or a sparse corner. Counting the whole face avoids multiplying one unusual section by ten.'),'tallyCard')}
  </div>`;
}
export function surveyDesk(g,h,u){
  const state=u.survey,info=sheetInfo(h,state);
  const cells=state.page!=='method'&&info.f?layout(info.f).group:null;
  const nav=row(press('practice','Practice pairs',state.page==='practice'),press('visits','Your visits',state.page==='visits'),
    press('method','How to estimate',state.page==='method'));
  const empty=box('Make a first drawing',
    hint('Inspect a hive and lift a frame. Choose Sketch workers before brushing. Flip for a second side if needed. Each drawing adds one simulated minute while the frame is out.')+
    hint('Return the frame and close the hive. You can study your sketches in Journal at any time. You do not need a monitor or another inspection to review them.')+
    row(press('practice','Try the examples'),b('nav','Back to apiary','yard')),'tallyCard');
  return `<section class="page surveyDesk">
    <div class="sectionHead">${press('back',state.from==='monitor'?'Return to monitor':'Return to journal')}${lessonLink('coverage')}</div>
    ${lead('Field practice','Estimating workers','Compare the bees on a single face. Check your eye against a detailed drawing.')}
    <div class="surveyToolbar studyTabs">${nav}<strong>${hiveName(h.name)}</strong></div>
    ${state.page==='method'?method():!info.f?empty:
      (info.live?visitHead(info):exerciseHead(state))+
      '<div class="surveyColumns"><div class="card tallyCard">'+faceMap(state,info,cells)+tileView(state,info,cells)+'</div>'+
       '<div class="countAside">'+estimate(state,info)+historyLine(info,state)+'</div></div>'}
  </section>`;
}
export function refreshSection(h,state){
  const parts=sheetInfo(h,state).part.counts,values=cleanTally(parts);
  const n=values.filter(x=>x!==null).length;
  const status=document.querySelector('#tileProgress');
  if(!status)return;
  status.textContent=n+' / 10';
  document.querySelector('.tileWork button').disabled=n!==10;
  document.querySelectorAll('.tileIndex b').forEach((el,i)=>el.textContent=values[i]??'—');
  document.querySelectorAll('.workerGrid .binKey').forEach((el,i)=>el.classList.toggle('counted',values[i]!==null));
}
export function mountSurvey(g,u){
  const state=u.survey;
  if(!state||!document.querySelector('#workerPlate'))return;
  const {f,part,open}=sheetInfo(hive(g),state);
  if(f)paintSurvey(f,{tile:state.tile,dots:!!(open&&part.dots)});
}

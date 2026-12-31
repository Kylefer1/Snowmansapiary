import {watchLine,incoming} from './pollen-ui.js?v=1-24-0';
import {lessonLink} from './reader.js?v=1-24-0';
import {fieldControls} from './gate-lens.js?v=1-24-0';
import {visitorNames,watchReport,fixtures,activeGuard,outsideQuote,sameWatch} from './gate-ecology.js?v=1-24-0';
import {lessons} from './gate-traffic.js?v=1-24-0';
import {dollars,stamp,sky,countLabel} from './core.js?v=1-24-0';
import {travel} from './operations.js?v=1-24-0';
import {button as b,esc,hiveName,icon,tag,line,nav,row,box,fold,list,hint} from './ui.js?v=1-24-0';

export const clues={
  worker:['Returning worker','Some workers come straight home. Look for paired pollen loads on the back legs. Traffic alone cannot tell you how many bees live inside.'],
  circuit:['Short flights near home','Young workers learn the hive and its surroundings over several flights. Watch the short, widening loops. A crowd alone is weak evidence of robbing.'],
  rush:['Nectar traffic','Direct trips toward and away from the entrance can make a busy stretch of good weather look chaotic. Look for purposeful returns and pollen loads. Pollen does not prove that a colony has spare honey.'],
  struggle:['Fighting at the door','Look for searching flights along the seams, workers grappling and wax debris. Together these support a concern about robbing. A weak colony or exposed food can raise the risk.'],
  quiet:['Quiet entrance','Cold, wind or snow can slow traffic. A quiet entrance alone does not prove a colony is lost. Check the weather, the opening and any recent monitor readings.'],
  fan:['Heat & bearding','Workers can gather outside a hot hive. This hanging group differs from a departing swarm. Check heat, nearby water, shade and ventilation before opening.'],
  wasp:['Yellowjacket','Look for a narrow waist, dark bands, bright yellow markings and much less visible hair than on the workers. These scavengers also hunt insects. Repeated visits can strain a weak colony, especially in a dry spell.'],
  ant:['Ant trail','Follow the workers back to the stand. Spilled food and a bridge of grass can keep an ant route open. A few ants need not mean a serious problem.'],
  mouse:['Mouse signs','Grass near the opening and chewed wax can point to a sheltered nest. A guard helps exclude newcomers. Ask the simulated wildlife helper to check fresh signs before fitting one.'],
  skunk:['Night scratches','Scratches and disturbed guards can follow a skunk visit. Other causes are possible. A low stand is easier to reach. Use a barrier in the game and leave real wildlife alone.'],
  bird:['Barn swallow','A forked tail and low, sweeping flight are useful clues. Barn swallows catch flying insects over fields and water. A passing bird gives no reliable count of bee losses.'],
  feed:['Exposed food','Spills and exposed feeders can attract other colonies, wasps and ants. Check food needs and feeder capacity before spending more. Feeding never adds a floral crop.'],
  crack:['Open seam','A gap can admit rain and give visitors another way into the stack. Check the fit and condition of the cover in Ground.'],
  frost:['Snow bank','Snow can block the lower route. Look at all available openings, moisture and insulation together. Keep the hive closed while reading these signs.']
};
const learn=key=>b('pattern',visitorNames[key],key);
const signButton=(key,active,i)=>b('trace','<span aria-hidden="true">'+(i+1)+'</span>'+visitorNames[key],key,active?'primary':'', 'aria-pressed="'+!!active+'"');
const setup=(v,k)=>!v?.[k]?'Absent':v[k]<20?'Worn':v[k]+'%';
const act=(k,q)=>b('outside',q.title+' • '+(q.cost?dollars(q.cost)+' • ':'')+q.work+' h',k);
export function traceBook(h,open=false){
  const v=h.wild;
  if(!v?.observed?.length)return '';
  return fold('Landing board • '+v.observed.length,v.observed.map(r=>
    line(stamp(r.day,true)+' • '+r.temp+'°F • '+r.weather,r.signs.map(k=>visitorNames[k]).join(' • ')+
      '<br><small>'+[r.traffic,r.reduced?'Reduced':'Full width',r.guard?'Mouse guard':'',r.screen?'Robbing screen':'',
        r.water?'Water station':'',r.shade?'Shade cloth':''].filter(Boolean).join(' • ')+'</small>'+watchLine(r))).join(''),open);
}
function yardTools(g,h){
  const v=h.wild;
  const tools=Object.keys(fixtures).map(k=>{
    const q=outsideQuote(g,h,k);
    if(k==='support'&&!v?.mouse||q.issue==='Already fitted.'||k==='service'&&q.issue)return '';
    return '<div class="visitorTask">'+hint(q.help)+(q.issue?hint(q.issue,true):act(k,q))+'</div>';
  });
  return box('Protect the entrance',list([['Robbing screen',setup(v,'shield')],['Wildlife barrier',setup(v,'fence')],
      ['Mouse guard',activeGuard(h)?'Fitted':h.parts.guard?'Worn':'Absent'],['Entrance',h.reduced?'Reduced':'Full width']])+
    (sky(g).temp>86?hint('A narrower opening helps against robbing, but can make cooling harder. Check water and shade in Ground.',h.reduced):'')+
    row(b('care',h.reduced?'Restore full width • 1 h':'Reduce & clear spills • 1 h',h.reduced?'open':'reduce'),
        h.snow>=3?b('care','Clear snow • 1 h','snow'):'')+
    fold('Compare barriers & cleanup',tools.join(''),!!v?.mouse)+
    row(b('doorDesk','Entrance notebook'),b('summerDesk','Summer notebook'),b('gateTo','Food & conflict','health'),b('gateTo','Ground & repairs','site')),'guardTools');
}
function fieldNotes(g,h){
  const v=h.wild;
  const book=traceBook(h,true);
  const entries=(v?.events||[]).map(e=>{
    const key=e.key==='skunk'?'Disturbed guards':e.key==='mouse'?'Nesting damage':'Yellowjacket';
    const note=g.lab||g.difficulty==='easy'?countLabel(e.n,'worker')+' • '+e.oz+' oz':e.n&&e.oz?'Workers and stores lost':e.n?'Workers lost':e.oz?'Stores lost':'Traces only';
    return line(stamp(e.day,true)+' • '+key,note);
  });
  return box('Outside notebook',book||hint('Record a watch to compare this stand across seasons. A frame inspection has a separate record.'),'fieldReports')+
    box('Wildlife log',hint('Recent simulated visits. A passing bird or a single wasp does not imply a loss. These counts belong to this yard.')+
      (v&&(g.lab||g.difficulty==='easy')?list([['Workers lost to wasps',v.waspLoss],['Guard losses at night',v.skunkLoss],['Stores taken',v.taken+' oz'],['Nesting damage',v.gnawed+' oz']]):'')+
      (entries.length?fold('Visitor traces',entries.join('')):hint('No recent losses or traces recorded.')));
}

export function watchBoard(g,h){
  const trip=travel(g,h.site),weather=sky(g);
  const head=`<div class="sectionHead watchHead"><div><p class="kicker">Landing board</p><h2>${hiveName(h.name)}</h2></div>${b('gateTo',icon('back')+' Back to yard','home')}</div>`;
  if(trip.cost)return box('',head+hint('A new day needs another trip to this site.')+row(b('watch','Review trip','','primary')));
  return `<div class="yardGrid gateGrid"><div class="yardColumn">
    <section class="card gateDesk">${head}
      <div id="gateStage" class="gateStage">
        <canvas id="gateLens" tabindex="0" aria-label="Landing board. Drag to look around or use arrows and plus or minus to zoom."></canvas>
        <div id="gateTargets"></div>
        <div class="gateScale" title="Approximate scale at the camera’s focus"><span>10 mm</span><i></i></div>
        <span class="gateWeather">${weather.temp}°F • ${weather.name}</span>
        <span class="gateTitle" hidden>Visitor study</span>
        <span class="gateDemo" hidden>Practice view</span>
        <button type="button" class="gateMode" aria-label="Inspection graphics" title="Inspection graphics" disabled>Illustrated</button>
      </div>
      <div class="gateCamera">${row(b('camera','−','out','','aria-label="Zoom out"'),b('camera','+','in','','aria-label="Zoom in"'),
        b('camera',icon('back'),'left','','aria-label="Look left"'),b('camera',icon('arrow'),'right','','aria-label="Look right"'),
        b('camera','Reset','reset'),b('camera','Pause view','pause'))}</div>
      <div id="gateReadout" aria-live="polite"></div>
      ${fold('Compare flight patterns',hint('Replay a teaching example. It cannot create an observation or change the hive.')+row(...lessons.map(learn),b('pattern','Live entrance','today','quiet')))}
    </section>
    ${fieldNotes(g,h)}
  </div>
  <div class="watchCare">
    <p class="hint warning gateCareNote" hidden>Care actions always affect the live hive.</p>
    ${box('See without opening',hint('Observing does not use work hours, smoke or inspection minutes. The scene represents this stand. Use the buttons to identify a visitor or follow a sign.')+
      list([['Wind',weather.wind+' mph'],['Light',weather.light+' h'],['Entrance traffic',watchReport(g,h,weather).traffic],['Last opening',h.reading?stamp(h.reading.day):'None']])+
      row(b('inspect',icon('eye')+' Inspect hive'),nav('journal','Journal')))}
    ${yardTools(g,h)}
  </div></div>`;
}
const birdCard=`<svg class="gateBird" viewBox="0 0 156 127" aria-hidden="true">
  <rect width="156" height="127" fill="#a1cfc9"/>
  <path fill="#d1e3c6" d="M0 70Q84 52 156 6V127H0Z"/>
  <path fill="#f3dda2" d="M0 101L156 75V127H0Z"/>
  <path fill="#658568" d="M0 117L50 92L17 127M75 127L109 101L93 127M114 127L156 86V127"/>
  <path fill="#203847" d="M70 56Q84 27 142 9Q119 25 114 45Q85 68 70 56M61 65L12 99L45 86L26 113L69 80Z"/>
  <path fill="#122c36" d="M45 80Q76 68 88 43Q98 30 116 37L131 41L116 44Q105 64 78 77Q65 82 45 80"/>
  <path fill="#f7cf93" d="M51 79Q81 72 97 50L110 52Q89 78 51 79"/>
  <path fill="#c05f36" d="M89 49Q102 55 117 41L111 39L105 34Q101 47 89 49"/>
  <path fill="#203652" d="M88 65Q47 60 32 49L9 12Q39 24 82 45L94 55Z"/>
  <path fill="#39556a" d="M83 62L39 49L14 17L63 48L89 55Z"/>
  <path fill="#182e43" d="M45 45L21 25L50 44L31 31L62 48Z"/>
  <circle cx="108" cy="39.2" r="2" fill="#090f0d"/><circle cx="108.4" cy="38.7" r=".74" fill="#fff"/>
</svg>`;
export function setObservation(parent,report,selected,h){
  const [title,copy]=clues[selected];
  const saved=h.wild?.observed[0];
  const same=sameWatch(saved,report);
  const result=report.example?b('pattern','Return to live entrance','today','primary'):
    b('outside',same?'Saved in journal':'Record observation','record','primary',same?'disabled':'');
  parent.innerHTML=`<div class="gateIntro">${tag(report.example?'Practice view':'Current entrance',report.example?'warn':'')}${result}</div>
    <div class="gateSigns">${report.signs.map((k,i)=>signButton(k,k===selected,i)).join('')}</div>
    <article class="reading">${selected==='bird'?birdCard:''}<h3>${esc(title)}</h3><p>${esc(copy)}</p>${lessonLink(selected==='fan'?'water':selected==='spider'?'spider':'robbing')}</article>${fieldControls(report,selected)}${incoming(report)}`;
}

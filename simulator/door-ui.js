import {stamp,sky,travel,weight,dollars} from './core.js?v=1-14';
import {FEEDERS} from './data.js?v=1-14';
import {doorSigns,fitted,feederWear,guardable,accounting,reserveNotice} from './robbery.js?v=1-14';
import {localSky} from './flora.js?v=1-14';
import {flightPlate} from './door-art.js?v=1-14';
import {lessonLink} from './reader.js?v=1-14';
import {button as b,row,form,number,fold,hint,box,lead,tag,hiveName,list,sub,fields} from './ui.js?v=1-14';

const modeNames={struggle:'Probing and fighting',circuit:'Short loops',rush:'Direct returns',worker:'Ordinary traffic',fan:'Bearding',quiet:'Little flight'};
const caption={
  circuit:'Watch the arcs near the opening. Young workers learning the area can make a busy entrance. The group may face the hive and fan out on longer paths.',
  rush:'A direct path to and from the opening fits foraging. Some incoming bees have pollen on their hind legs. Pollen traffic alone cannot tell you how much nectar is coming in.',
  struggle:'Watch the edges. Visitors probe seams, pairs grapple and wax flakes collect on the board. Taken together during a dearth, these signs raise concern about robbing.'
};
const care=(key,t,c='')=>b('care',t,key,c);
const oz=n=>n+' oz';
const traffic=r=>r.traffic==='Light'?'Light traffic':r.traffic;
const feeder=k=>k?FEEDERS[k][0]:'None';
const stand=h=>b('doorStand',hiveName(h.name),h.id);
function evidence(r){
  const clues=[r.sticky?'Sticky board':'',r.gap?'Exposed seam':'',r.crumbs?'Wax fragments':'',
    r.wasp?'Yellowjackets':'',r.challenges?'Extra guard checks':'',r.screen?'Robbing screen':'',r.reduced?'Reduced':''];
  return row(...clues.filter(Boolean).map(x=>tag(x)));
}
function record(r){
  return `<div class="doorPiece"><strong>${stamp(r.day)}</strong>
    ${list([['Flight pattern',modeNames[r.mode]],['Traffic',traffic(r)],['Feeder',feeder(r.feeder)],['Supplement',oz(r.fill)],['Condition',r.condition],['Entrance',r.reduced?'Reduced':'Full width']])}
    ${evidence(r)}</div>`;
}
export function fightPause(g){
  return fold('Pause at new fights',hint('Stop a Season advance or put Real time on vacation when a new fight starts at any stand. No outside notification.')+
    b('pauseOnFight',g.pauseOnFight?'Stop pausing for fights':'Pause for a new fight','','','aria-pressed="'+!!g.pauseOnFight+'"'));
}
function outside(g,h){
  const v=doorSigns(g,h),t=travel(g,h.site),notes=h.conflict?.notes||[];
  const l=g.sites.find(x=>x.key===h.site),w=localSky(g,l),hot=sky(g).temp>86;
  const close=g.hives.filter(x=>x.site===h.site&&x.id!==h.id&&!x.dead)
    .sort((a,b)=>Math.abs(a.plot-h.plot)-Math.abs(b.plot-h.plot)||a.plot-b.plot).slice(0,4);
  const now=v.mode==='struggle'?'Check for spilled food and unguarded seams. A busy entrance by itself does not prove robbing.':
    v.mode==='quiet'?'The board is quiet. Compare the weather and an earlier watch before inferring a loss.':
    v.challenges?'Guards are taking a closer look at arrivals. The source of a visitor cannot be read from flight direction alone.':
    v.mode==='fan'?'A warm colony may gather outside to help with cooling. Look for fighting and probing separately.':
      'Look at the paths as well as the number of bees. Repeated checks can separate a passing burst of traffic from a sustained fight.';
  const forecast=Array.from({length:5},(_,i)=>{
    const s=sky(g,g.day+i+1);
    return `<li><time>${stamp(g.day+i+1)}</time><strong>${s.name}</strong><span>${s.temp}°F</span></li>`;
  }).join('');
  const recordButton=notes[0]?.day===g.day?tag('Recorded today'):care('doorCheck','Record entrance • 1 h','primary');
  return box('Read this entrance',
    list([['Flight pattern',modeNames[v.mode]],['Traffic',traffic(v)],['Local nectar',w.flow<.55?'Scarce':w.flow>.95?'Abundant':'Mixed'],
      ['Entrance',h.reduced?'Reduced':'Full width']])+evidence(v)+
    hint(now,v.mode==='struggle')+
    row(recordButton,b('watch','Watch entrance'))+
    (t.hours?hint('Allow for travel on the first visit.')+row(tag(dollars(t.cost)),tag(t.hours+' h')):'')+
    hint('One check a day at most. It records the board and the feeder reading without taking a mite sample or lifting a frame.')+
    (close.length?fold('Other stands nearby',hint('Choose a stand to compare its entrance. This cannot identify which colony sent a visitor.')+row(...close.map(stand)),v.mode==='struggle'||v.challenges):'')+
    fightPause(g)+
    fold('Five days ahead',`<ul class="doorWeather">${forecast}</ul>`+hint('Weather covers the district. Check the forage map for local flowering and drought.')+b('landscape','Forage map'))+
    (notes.length?fold('Compare entrance checks',notes.map(record).join(''),true):hint('Up to eight dated checks can be compared here.'))+
    (hot?hint('A narrower opening can constrain cooling in hot weather. Compare water and shade.',h.reduced):''),'doorWatch');
}
function examples(u){
  const mode=Object.hasOwn(caption,u.pathStudy)?u.pathStudy:'circuit';
  const buttons=Object.keys(caption).map(key=>b('pathStudy',modeNames[key],key,'','aria-pressed="'+(mode===key)+'"')).join('');
  return box('',lead('Flight study','Where are they going?','Compare three patterns above the same landing board. The dashed lines are teaching examples.')+
    `<div class="doorChoices">${buttons}</div><figure>${flightPlate(mode)}<figcaption aria-live="polite">${caption[mode]}</figcaption></figure>`+
    hint('Several patterns can overlap. Use Watch entrance to look at this stand. Switching these examples does not change the colony or save an observation.')+
    row(lessonLink('robbing'),lessonLink('dearth')),'doorStudy');
}
function carePanel(h){
  const v={condition:feederWear(h),kit:fitted(h)?'Fitted':guardable(h)?h.conflict?.kit?'Worn':'Absent':'N/A',screen:(h.wild?.shield||0)>=20};
  const mounted=h.feeder,solid=mounted==='solid',tagged=reserveNotice(h);
  const next=mounted?form('feed',number('qty','Pounds to add',1,1,Math.max(1,Math.floor((FEEDERS[mounted][2]-h.feed)/16))),solid?'Refill • $2.40 / lb':'Refill • $1.28 / lb'):'';
  const choices=Object.entries(FEEDERS).map(([k,[t,c,cap,,desc]])=>
    `<li><div><strong>${t}</strong><span>${cap/16} lb</span><small>${desc}</small></div>${k===mounted?tag('Fitted'):b('feeder',dollars(c),k)}</li>`).join('');
  return box('Feeder and defenses',
    list([['Feeder',feeder(mounted)],['Supplement',oz(h.feed)],['Condition',v.condition],['Guard at the liquid',v.kit],
      ['Robbing screen',v.screen?'Fitted':h.wild?.shield?'Worn':'Absent'],['Days with feed',h.feed?h.conflict?.elapsed||0:0]])+
    (h.feed?hint('Harvest is on hold while supplement remains. Incoming food can support the colony. It cannot earn a crop credit during feeding.',true):'')+
    (mounted&&tagged?hint('A refill commits the unextracted crop to the bees. You can cancel and review the Honey house first.',true):'')+
    (mounted&&FEEDERS[mounted][2]-h.feed>=16?next:mounted?hint('Less than one pound of space remains.'):'')+
    row(h.feed?care('emptyFeed','Empty feeder • 1 h','quiet'):mounted&&(h.fouling||h.spill)?care('washTray','Wash empty feeder • 1 h'):'',
      guardable(h)&&!fitted(h)?care('trayGuard','Fit feeder guard • $3.25'):'')+
    row(care(h.reduced?'open':'reduce',h.reduced?'Restore full width • 1 h':'Reduce & clear spills • 1 h'),care('trim','Clear spills'),
      !h.wild?.shield?b('outside','Robbing screen • $8.50','shield'):
        h.wild.shield<95?b('outside','Service barriers • $2.25','service'):'',care('repair','Repair joints • $11'))+
    (h.fouling&&h.feed?hint('Care at the stand removes spilled food. Residue inside a full feeder stays until it is emptied and washed.'):'')+
    fold('Feeder choices',hint('Replacing the feeder retires its guard. Spills on the stand still need attention. A guard at the liquid can reduce drowning. It cannot keep all visitors out.')+
      `<ul class="doorShop">${choices}</ul>`,!mounted)+lessonLink('honey'),'doorCare');
}

function compareMites(h){
  const prior=[h.sample,...(h.previousSamples||[])].filter(Boolean).slice(0,3);
  return box('What the guards cannot tell you',
    hint('Fighting can cost both sides workers. Guards may challenge returning nestmates too. A large loss can leave too few workers to protect the next day’s stores.')+
    hint('One field study found mite surges as weakening colonies were robbed. Another linked mite growth with visits from other hives without finding the same evidence for one particular route.')+
    hint('This game allows several possible outcomes during contact. A new sample estimates burden on adults. Even two samples cannot tell you how mites arrived.')+
    (prior.length?`<ol class="doorWeather">${prior.map(r=>`<li><time>${stamp(r.day)}</time><strong>${r.count} / 300</strong></li>`).join('')}</ol>`:hint('No past adult samples are available for comparison.'))+
    row(sub('health','Health & stores'),b('miteDesk','Sampling bench'),lessonLink('mites')),'doorMites');
}
function totals(h){
  const v=h.conflict;if(!v)return hint('The first feeding or encounter starts the local record.');
  const {input,output}=accounting(h);
  return list([['At start',oz(v.opening)],['Purchased',oz(v.charged)],['Received',oz(v.moved)],['Adjustments',oz(v.adjustUp-v.adjustDown)],
    ['Used by colony',oz(v.drawn)],['Other visitors',oz(v.otherFeed)],['Leaked',oz(v.spillOz)],['Taken in raids',oz(v.feedOz)],
    ['Discarded',oz(v.removed)],['Supplement left',oz(h.feed)]])+
    hint('Supplement balance')+list([['Start, inputs and adjustments',oz(input-v.adjustDown)],['Used, lost, discarded or left',oz(output-v.adjustDown)]])+
    list([['Honey taken in raids',oz(v.honeyOz)],['Honey taken by other visitors',oz(v.otherHoney)],['Crop reserved at refill',oz(v.held)],
      ['Defenders lost',v.defenders],['Visitors lost',v.travelers],['Drowned',v.drowned]])+
    hint('Losses are already in the colony totals. Worker and food figures are model values for this stand since tracking started. A visitor’s origin cannot be diagnosed at the door.');
}
export function doorDesk(g,h,u){
  return `<section class="page doorDesk">
    <div class="doorHead"><div>${lead('Entrance notebook',hiveName(h.name))}</div>
    ${row(sub('home','Back to hive'),sub('health','Health & stores'))}</div>
    <div class="doorGrid"><div>${outside(g,h)}${carePanel(h)}</div>
    <div>${examples(u)}${compareMites(h)}${g.lab?box('Simulated loss record',totals(h),'doorLedger'):''}</div></div>
  </section>`;
}
export function doorControls(h){
  if(h.dead)return '';
  const v=h.conflict;
  return fold('Test entrance pressure',
    hint('Adjust fictional pressure and guard effort without spending, taking stores or adding visitors to the adult count.')+
    form('developer',
      fields(number('level','Fight index in tenths',Math.round(h.rob*10),0,50),number('recruit','Recruitment in tenths',Math.round((v?.recruits||0)*10),0,30))+
      fields(number('defence','Guard effort',Math.round((v?.guards||0)*100),0,100),number('residue','Feeder residue',Math.round(h.fouling*100),0,100))+
      number('spill','Spill index in tenths',Math.min(20,Math.round(h.spill*10)),0,20),'Set entrance pressure','fightState')+
    b('doorDesk','Entrance notebook')+fold('Simulated loss record',totals(h)));
}

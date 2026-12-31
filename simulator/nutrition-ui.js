import {choice,clamp,amount,stamp,dollars,travel} from './core.js?v=1-23-2';
import {row,line,box,lead,tag,fold,form,fields,number,select,button as b,esc,hiveName,list,hint} from './ui.js?v=1-23-2';
import {lessonLink} from './reader.js?v=1-23-2';
import {inventory} from './pollen-watch.js?v=1-23-2';
import {observedGrids} from './face-log.js?v=1-23-2';
import {dietRules as rules,sealedUnits} from './nutrition.js?v=1-23-2';
import {versions,compareTrial,trialLength} from './nursing-trial.js?v=1-23-2';
import {marks,marker,cells,measures,trajectories} from './nutrition-art.js?v=1-23-2';

const tabs={frame:'Frame records',replay:'Compare two choices',food:'Food & supplies'};
const label=v=>'<span>'+esc(v)+'</span>';
const pick=(key,v,title,on,kind='small')=>b('dietControl',title,key,kind+(on?' active':''),
  'data-value="'+esc(v)+'"'+(typeof on==='boolean'?' aria-pressed="'+on+'"':''));
export const dietStart=tab=>({tab:tab||'frame',sheet:0,focus:3,branch:'thin',day:6,axis:'loss'});
export function dietControl(g,h,u,key,v){
  if(key==='tab')u.tab=choice(v,tabs);
  else if(key==='sheet')u.sheet=amount(v,0,observedGrids(h,g.day).length-1);
  else if(key==='focus')u.focus=amount(v,-1,6);
  else if(key==='branch')u.branch=choice(v,versions);
  else if(key==='day')u.day=amount(v,0,trialLength);
  else if(key==='axis')u.axis=choice(v,measures);
}
const faceTitle=f=>label(f.layer==='body'?'Lower deep':'Upper deep')+' '+f.frame+(f.side?'B':'A');
function windowCard(entry,focus,now,previous=false){
  const {face,counts,day}=entry;
  const tie=counts[1]&&!counts[3]?
    'Larvae appear here, but the grid missed pollen. Compare other faces, the entrance and bloom before deciding why.':
    counts[1]&&counts[3]?'Open larvae and stored pollen were both visible. The grid cannot tell you how long that food will last.':
    counts[3]?'Some pollen appeared here. A patch without open larvae cannot settle what is happening elsewhere.':
    'The sample missed open larvae and pollen. An outside frame can give a very different view from the middle.';
  const name=previous?'Earlier view':day===now?'Recorded today':'Saved view';
  return box(label(name)+' · '+stamp(day,true),`<div class="bandHeading">${faceTitle(face)}
    ${tag('144')}</div>`+cells(face,focus)+
    `<dl class="bandLegend">${counts.map((n,i)=>`<div class="${focus===i?'chosen':''}">
      <dt>${marker(i)}${label(marks[i])}</dt><dd>${n}</dd></div>`).join('')}</dl>`+
      hint(tie),'bandCard');
}
function lastFlight(g,h){
  const r=h.wild?.observed.find(x=>x.arrivals&&x.day<=g.day);
  const a=r&&inventory(r.arrivals);
  return box('At the landing board',(a?line(stamp(r.day,true),a.clear?
    label('Visible loads')+' '+a.loaded+' / '+a.clear+' · '+label('Obscured')+' '+a.count[4]:label('No clear leg views')):hint('Save a watch at the entrance to bring a dated group here.'))+
    hint('A return trip shows what came in. A face shows what was still visible when you looked. Compare dates before connecting the clues.')+
    row(b('watch','Watch entrance'),lessonLink('pollen')),'bandCard');
}
function album(g,h,state){
  const all=observedGrids(h,g.day),which=clamp(state.sheet,0,Math.max(0,all.length-1));
  const here=all[which],older=here&&all.find(x=>x.key===here.key&&x.day<here.day);
  const explain=fold('How was the frame sampled?',
    hint('We keep one point every fifth cell and every fifth row on a deep face you lifted. A cross marks a place with no drawn cell. The screen spreads these points apart so they are easier to compare.')+
    hint('The points come from the simulated comb when the frame came up. Each count describes just that sample. It cannot measure the whole colony or detect pollen quality.')+
    hint('We match the same box, frame position and side in an earlier visit. Changed equipment can put different comb in that position. Older saves keep their notes without invented samples.'));
  const intro=row(b('inspect','Inspect hive','','primary'),b('dietControl','Try a teaching colony','tab','','data-value="replay"'));
  if(!here)return `<div class="dietPair">
    ${box('Find the pollen band',hint('Lift a frame from a deep box and save the visit. The notebook keeps the cells that were there when you looked.')+
    hint('Look near the edge of the brood patch. An outside frame or a honey super alone can give you a different impression.')+intro+explain,'bandCard')}
    ${lastFlight(g,h)}</div>`;
  const indices=all.map((q,i)=>q.day===here.day?i:-1).filter(n=>n>=0);
  const other=all.map((q,i)=>q.day!==here.day&&all.findIndex(x=>x.day===q.day)===i?i:-1).filter(n=>n>=0);
  const picker=i=>pick('sheet',i,stamp(all[i].day,true)+' · '+faceTitle(all[i].face),i===which);
  const lens=`<div class="bandLens">${row(pick('focus',-1,'All cells',state.focus<0),...[3,1,4,0,2,5,6].map(i=>
    pick('focus',i,marker(i)+label(marks[i]),state.focus===i)))}</div>`;
  return box('',row(...indices.map(picker))+(other.length?fold('Other dates',row(...other.map(picker))):'')+lens,'dietPicker')+
    `<div class="dietPair">${windowCard(here,state.focus,g.day)}
      ${older?windowCard(older,state.focus,g.day,true):box('No earlier match',hint('A previous sample from this box, frame position and side will appear here if available. There is no need to open a hive just to fill a gap.')+explain,'bandCard')}
    </div>
    <div class="dietPair">${box('Read the pattern',hint('The game shows a selection from one illustrated face. A blank in the count does not imply a colony shortage.')+
      (older?explain:'')+intro,'bandCard')}${lastFlight(g,h)}</div>`;
}

const arms=['No purchase','One portion'];
const circumstances={
  thin:'Both hives start with little pollen and six more days without a field supply. The honey reserve is substantial.',
  rich:'Give both copies the same additional stored pollen before six days without a field supply. No honey was added.',
  sun:'The initial pollen band is thin. Change the next six days to fair flying weather. Other effects of that weather change too.'
};
function replayPanel(state){
  const {day,branch,axis}=state,pair=compareTrial(branch),current=pair.map(a=>a[day]);
  const rows=[
    ['Honey in ounces','honey'],['Stored pollen index','pollen'],['Field intake so far','incoming'],
    ['Living open larvae','larvae'],['Younger larvae lost to shortage','loss'],['Eggs in newest group','eggs'],
    ['Adults emerged since day zero','emerged'],
    ['Cost of the pack','cost'],['Sealed portions left','shelf'],['Portion consumed','consumed']
  ];
  const cell=(p,k)=>k==='cost'?dollars(p.cost):k==='consumed'?p.consumed+'%':p[k];
  const data=`<table class="weekTable"><thead><tr><th scope="col">${label('Day')} ${day}</th>
    ${arms.map((a,i)=>`<th scope="col" class="arm${i}">${label(a)}</th>`).join('')}</tr></thead><tbody>
    ${rows.map(([name,k])=>`<tr data-result="${k}"><th scope="row">${name}</th>${current.map(p=>`<td>${cell(p,k)}</td>`).join('')}</tr>`).join('')}
    </tbody></table>`;
  const days=row(...Array.from({length:trialLength+1},(_,i)=>pick('day',i,''+i,i===day)));
  const legend=`<div class="bandHeading" role="status">${current.map((p,i)=>
    `<strong class="arm${i}">${label(arms[i])} · ${p[axis]}</strong>`).join('')}</div>`;
  const change=current[0].loss-current[1].loss;
  const note=change>0?'The purchased portion covered part of the gap. Some young larvae were still lost over the full run.':
    branch==='thin'?'Check the next few days. A temporary gap can pass before it costs young larvae.':
    'Both copies met the modeled need without help. Handling a portion still used time and disturbed the colony. Follow the newest eggs as well as the losses.';
  return `<div class="dietPicker">
     ${tag('Practice only')}${hint('Two copies of one colony. The only difference within a pair is the purchase and placement of one portion on day zero. Your hive, calendar and wallet stay untouched.')}
     ${row(...Object.entries(versions).map(([k,title])=>pick('branch',k,title,k===branch)))}
     ${hint(circumstances[branch])}
    </div>
    <div class="dietPair">
     ${box('Trace twelve days',row(...Object.entries(measures).map(([k,name])=>pick('axis',k,name,k===axis)))+
       `<div class="bandHeading"><strong>${measures[axis]}</strong><span>${label('Day')} ${day}</span></div>`+
       trajectories(pair,day,axis)+legend+`<div class="dietDays">${days}</div>`+
       hint('Solid line with circles for observation alone. Dashed line with diamonds for a portion. Where the two overlap, use the numbers.')+
       hint(note),'bandCard')}
     ${box('Read both colonies',data+hint('The index and intake use the same made-up units. A loss counts only younger larvae removed for this shortage since day zero.')+
       hint('Watch the new adults. Shortages here affect the youngest larvae first. The bees emerging today were already further along when the exercise began.')+
       hint('Brood still ages, weather changes and adults use food. More larvae can increase tomorrow’s demand. Eating a portion does not prove a benefit.')+
       fold('What can the studies tell us?',hint('Early brood can increase after spring supplementation. Studies in other settings found little benefit, and some reported worse outcomes. Formulation, forage, colony and season differ.')+
       hint('The game handles one fictional product. The response rule and the size and timing of these effects are game settings. Use the field library to check what the studies actually compared.')+
       lessonLink('nutrition')),'bandCard')}
    </div>`;
}

export function dietControls(h){
  const d=h.diet;
  return !h.dead?fold('Test the food supply',
    hint('These are hidden game values. Resetting them starts a new pollen balance for this stand. Your existing records keep their dates.')+
    form('developer',fields(number('value','Stored pollen index',h.pollen,0,rules.shelf,.001),number('pressure','Nursing stress',d?.pressure||0,0,100)),'Reset pollen balance','diet')+
    (d?list([['Opening index',d.opening/rules.scale],['Received',d.received/rules.scale],['Natural food used',d.used/rules.scale],
      ['Net transfers',d.transferred/rules.scale],['Younger larvae lost to shortage',d.lost],['Active portion',h.portion?h.portion.left+'%':'—']]):'')+
    row(b('dietDesk','Pollen & brood'))):'';
}
function supplies(g,h){
  const p=g.protein,v=h.portion,t=travel(g,h.site),onHand=sealedUnits(g);
  const opened=g.hives.reduce((sum,q)=>sum+(q.portion?.left||0),0);
  const used=units=>Number(((units||0)/rules.units).toFixed(2));
  const rows=[['Packs purchased',p?.packs||0],['Sealed portions left',onHand],
    ['Portions placed',p?.placed||0],['Still on hives',used(opened)],['Used by workers',used(p?.used)],['Removed or wasted',used(p?.removed)]];
  const issue=h.quarantine?'Finish the review before opening this hive for protein feed.':!onHand?'The shelf is empty. You can leave the hive alone.':'';
  const q=v?line('Portion on the hive',label('Days since placement')+' · '+v.age,b('protein','Remove leftovers','remove')):
    issue?hint(issue):row(b('protein','Place one portion','place','primary'));
  return `<div class="dietPair">
   ${box('A choice for this hive',line(hiveName(h.name),label('Handling with travel')+' · '+dollars(t.cost)+' · '+(1+t.hours)+' h')+
     hint('A portion can help with a temporary pollen gap. It cannot replace the energy in honey. Disturbance can reduce laying and incoming food.')+
     (h.crop?hint(label('Unextracted crop')+' · '+h.crop+' oz. '+label('Placement commits that crop to colony use. No stored lot or jar will change.'),true):'')+
     hint('The game keeps all new honey for the colony while a portion is present. The crop rule is a precaution in this simulation.')+
     q+
     hint('In warm weather, uneaten food can give beetles another opportunity. Old portions leave play automatically. Removed material has no resale value.')+
     row(pick('tab','frame','Check the frame records'),pick('tab','replay','Try the comparison first')),'bandCard')}
   ${box('Supply shelf',line('Pollen substitute',label('Four sealed portions per pack')+' · 1 lb · '+dollars(rules.packCost))+
     hint('A local pickup takes one game hour. This is a fictional product and package size. The full cost goes into expenses at purchase.')+
     form('buyProtein',number('qty','Packs to buy',1,1,24),'Buy packs')+
     list(rows)+hint('Figures below one portion represent fractions of a portion. This shelf covers all sites. Disappearing food alone tells us little about the brood.'),'bandCard')}
   </div>`;
}
export function portionPrompt(g,h,key){
  const t=travel(g,h.site);
  if(key==='place'&&h.crop)return ['Reserve the unextracted crop?',h.crop+' oz • This food stays with the colony. Existing jars and stored lots are unchanged. Harvest pauses while supplement remains.','Reserve and place'];
  const line=key==='remove'?'Unused food will leave the hive and cannot be returned to the shelf.':'This opens the hive and commits one portion from the shelf.';
  return [key==='remove'?'Discard the remainder?':'Offer a pollen substitute?',line+' '+(t.hours+1)+' h · '+dollars(t.cost),key==='remove'?'Remove leftovers':'Place one portion'];
}
export function dietDesk(g,h,u){
  const state=u.diet||dietStart();
  const local=g.hives.filter(q=>q.site===h.site&&!q.dead);
  const choose=local.length>1?select('jumpHive','Colony',Object.fromEntries(local.map(q=>[q.id,q.name])),h.id):hiveName(h.name);
  const views=state.tab==='frame'?observedGrids(h,g.day):[];
  const reading=lessonLink('nutrition');
  const source=views.length?reading.replace('data-read=',`data-sheet="${clamp(state.sheet,0,views.length-1)}" data-read=`):reading;
  const buttons=Object.entries(tabs).map(([key,name])=>pick('tab',key,name,state.tab===key,''));
  return `<section class="page dietDesk">
    <div class="sectionHead">${b('dietBack','Back to Health')}${source}</div>
    ${lead('Food in the brood nest','Pollen & brood','A heavy hive can still run short of food for its nurses. Look for open larvae and pollen on the same face.')}
    <div class="dietTabs">${row(...buttons)}<strong>${choose}</strong></div>
    ${state.tab==='replay'?replayPanel(state):state.tab==='food'?supplies(g,h):album(g,h,state)}
  </section>`;
}

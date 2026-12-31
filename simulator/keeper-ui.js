import {check,choice,clamp,dollars,stamp,profile,crewHours} from './core.js?v=1-23-2';
import {button as b,hint,line,tag,list,box,lead,fold,row,hiveName,mentor,meter} from './ui.js?v=1-23-2';
import {lessonLink} from './reader.js?v=1-23-2';
import {courses,clothes,roles,gloves,mendPrice,gearUp,serviceable,role} from './keeper.js?v=1-23-2';
import {bellows,trail,playbacks,previewPlan} from './bellows.js?v=1-23-2';
import {gearDrawing,chart} from './keeper-art.js?v=1-23-2';

const pages={kit:'What to wear',practice:'Practice with Mae',smoke:'Smoke and signals',review:'Visit replay'};
const label=s=>'<span>'+s+'</span>';
const tab=(key,text,value,active,kind='small')=>b('keeperControl',text,key,kind+(active?' active':''),
  'data-value="'+value+'"'+(typeof active==='boolean'?' aria-pressed="'+active+'"':''));
const mins=n=>n+' min';
const smokeLevels=x=>x<=0?'None':x<.4?'Low':x<.8?'Moderate':'High';
const strength=x=>x<=0?'None':x<.4?'Faint':x<.8?'Fading':'Present';
const cap=n=>n>=80?'Frayed':n>=60?'Seams need attention':n>=24?'Used':'Sound';
const tone=n=>n>=60?'warn':'';

export function fieldTime(g){
  const who=role(g),reserve=who==='owner'?2:1;
  check(who!=='off','Use a helper or take a confidence break.');
  check(!g.retired&&g.hours>=reserve,reserve===2?'Keep two work hours for an inspection.':'Keep one hour to arrange this visit.');
  return reserve;
}
export function coverageHelp(g){
  if(g.restUntil<=g.day)return '';
  const who=role(g);
  const note=who==='mae'?'Mae is covering visits. Your confidence break continues.':
    who==='staff'?'A crew member can cover this inspection. Hours count against the crew.':
    'A few confidence recovery days remain. Shop and paperwork stay open.';
  return hint(note,true)+(who==='mae'?tag('Help already booked'):b('mentor','Ask Mae to cover visits • $12.50'));
}
export function kitNote(g,k){
  return `<div class="onDuty">${label(roles[k.who])} · ${label(clothes[+k.suit])} · ${label(clothes[2+Number(k.heavy)])}
    <br>${label(g.gear.rest?'Frame rest':'Lid stand')} · ${label(g.gear.precision?'Fine hive tool':'Hive tool')}</div>`+
    (k.helper?hint(k.oneHour?'One crew hour remains. Close by minute 45.':'The helper is at the hive. You use one work hour for coordination.'):k.trouble?
      hint('Worn seams reduce coverage in this simulation. Review clothing at the keeper’s bench.',true):'');
}
export function bellowsPanel(effect,fuel,cue,times){
  const any=times.length>0;
  const live=any?effect.label:fuel?'Ready':'Empty';
  return `<div class="smokerInfo"><span>${label(live)} • ${fuel} ${label('fuel left')}</span>
    <label>${label('Heat')} <meter min="0" max="1" value="${effect.heat}" high=".78" optimum=".35"></meter></label></div>
    <div class="guardWatch">${tag(cue,cue==='Veil bumps'?'warn':'')}
      ${any?'<span>'+label('Burn window')+' · '+mins(effect.burn)+'</span>':''}</div>`+
    (any?hint(effect.excess?'Heat warning in this simulation. Repeated smoke can increase disturbance.':
      effect.cover?'The effect is temporary. Guards can still respond.':'The smoke has dispersed. Check the guard response.',effect.excess):'')+
    (effect.restart&&fuel>0&&times.length<3?hint('A refresh costs one fuel unit and two simulated minutes.'):'' )+
    fold('What can smoke change?',hint('The meter, fuel units and minutes are invented. Smoke does not make a bee unable to sting. No real smoker settings are represented.')+
      row(lessonLink('handling'),lessonLink('protection')));
}
export function keeperControl(g,u,key,value){
  if(key==='tab'){
    u.tab=choice(value,pages);
    if(u.tab==='review')u.point=(g.keeper?.visits.find(r=>r.id===u.record)||g.keeper?.visits[0])?.duration||0;
    if(u.tab==='smoke')u.point=8;
    return;
  }
  if(key==='case'){
    u.case=choice(value,playbacks);u.point=8;return;
  }
  if(key==='record'){
    const v=g.keeper?.visits.find(r=>String(r.id)===value);
    check(v,'This visit is no longer available.');u.record=v.id;u.point=v.duration;return;
  }
  if(key==='time'){
    const duration=u.tab==='smoke'?32:(g.keeper?.visits.find(r=>r.id===u.record)||g.keeper?.visits[0])?.duration;
    check(duration,'Choose a recorded visit.');
    const current=clamp(u.point??0,0,duration);
    const time=value==='next'?current+1:value==='earlier'?current-1:Number(value);
    check(Number.isInteger(time),'Choose a whole minute.');u.point=clamp(time,0,duration);
  }
}
function closet(g,k){
  const chosen=g.keeper?.choice||'auto',long=!!(g.gear.suit||g.gear.gauntlets);
  const buttons=Object.keys(gloves).filter(key=>key!=='heavy'||long).map(key=>key===chosen?tag(gloves[key]):b('gloves',gloves[key],key,'small'));
  const worn=g.keeper?.wear||[0,0,0,0];
  const pieces=clothes.map((name,i)=>{
    if(!serviceable(g,i))return '';
    return line(name,tag(cap(worn[i]),tone(worn[i]))+' '+meter(100-worn[i])+' '+(100-worn[i])+' / 100',
      worn[i]?b('repairGear',label('Service')+' · '+dollars(mendPrice[i])+' · 1 h',i,'small'):'');
  }).join('');
  return `<div class="keeperGrid">
    ${box('At the stand',gearDrawing(k)+kitNote(g,k)+
      hint(k.slow?'Long cuffs give added protection. Each gentle lift takes four simulated minutes until you learn the movement.':
        k.heavy?'Long cuffs and practiced handling. Each gentle lift takes three simulated minutes.':
        'Fitted gloves give more freedom of movement. A gentle lift takes three simulated minutes.')+
      hint('Neither clothing nor experience prevents every sting. Seams and fit matter.')+
      row(b('inspect','Inspect hive','','primary'),b('watch','Watch entrance')),'keeperCard')}
    <div class="keeperStack">
    ${box('Choose your gloves',row(...buttons)+
      hint('The starter kit includes fitted gloves, a jacket and a veil. A full suit comes with long cuff gloves. Your preference applies when you are doing the work.')+
      (!long?line('Long cuff gloves','One separate pair',b('buy','Buy gloves · $20','gauntlets')):'')+
      (!g.gear.suit?line('Full suit & gloves',g.gear.gauntlets?'Uses the existing long cuffs in this game.':'Long cuffs included',b('buy','Buy suit · $82','suit')):'')+
      row(b('nav','Visit workshop','work','small')),'keeperCard')}
    ${box('Clothing condition',pieces+hint('The score records wear from your game visits. A repaired set still leaves some risk. Helpers bring their own gear.'),'keeperCard')}
    </div></div>`;
}
function practice(g){
  const used=g.keeper?.lessons||[];
  const plans=Object.entries(courses).map(([key,v])=>{
    const done=used.find(r=>r.key===key);
    return box(v.name,hint(v.copy)+
      (done?row(tag('Completed'),stamp(done.day,true)):row(b('learn',label('Take lesson')+' · '+dollars(v.fee)+' · '+v.time+' h',key,'primary'))),'keeperCard');
  });
  const recent=g.keeper?.visits.find(r=>r.person==='owner'&&r.stung&&r.day<=g.day&&g.day-r.day<7);
  return mentor('Practice on empty equipment first. Spend what you can spare. Experience on a live colony takes its own time.')+
    `<div class="lessonOptions">${plans.join('')}</div>
    <div class="keeperGrid">
    ${box('Hands-on experience',list([['Skill',g.skill+' / 30'],['Lessons completed',used.length+' / 3'],['Confidence',g.confidence+' / 100'],['Your stings',g.stings]])+
      hint('One careful visit with a lifted frame per game day can build experience. Repeating a visit for points can disrupt a colony. A lesson does not replace the experience needed to unlock a monitor.')+
      hint('Each lesson is optional and charged once. No bees, fuel or travel are used.'),'keeperCard')}
    ${box('Confidence and time away',coverageHelp(g)+
      (g.restUntil>g.day?line('Return to hive work',stamp(g.restUntil,true)):
        recent&&g.keeper.recovered!==recent.id?row(b('break','Take a two-day break','','small')):'')+
      hint(profile(g).rest?'A loss of confidence after repeated stings can trigger a three-day break. You can still run the office or sell products.':
      'Automatic confidence breaks are off at this difficulty. You can choose time away after a recent sting.')+
      (g.staff.count?line('Unused crew hours',Math.max(0,crewHours(g)-(g.staff.used||0))+' h'):'')+
      hint('Confidence is a story mechanic. It says nothing about a real reaction to venom. A severe allergic reaction is an emergency and needs immediate medical care.',true)+
      row(lessonLink('protection')),'keeperCard')}
    </div>`;
}
const comments={
  none:'No smoke is shown here. Guards can still respond to vibration, weather, movement and forage conditions.',
  early:'The response falls away during a long inspection. Notice the change while the box is still open.',
  late:'The last point shows a strong effect. The early part of the visit was already over. Later actions cannot erase earlier disturbance.',
  spaced:'Two separated events have different histories. The simulated burn window and the effect on guards end at different times.',
  excess:'Close events raise the heat index and can disturb the colony. A warning remains in the record even when the display has cooled down.'
};
const dateTitle=(g,v)=>{
  const h=g.hives.find(x=>x.id===v.stand);
  return (h?hiveName(h.name):label('Former hive'))+' · '+stamp(v.day,true)+' · #'+v.id;
};
function replay(times,duration,opened,p,practice=false){
  const point=clamp(p,0,duration),v=bellows(times,point),i=trail(times,duration,opened);
  const points=[...new Set([0,...times,Math.round(duration*.5),duration])].sort((a,b)=>a-b);
  const jumps=points.map(n=>tab('time',mins(n),n,n===point)).join('');
  const view=v.age===null?'No smoke yet':v.excess?'Overused':v.label;
  const steps=row(tab('time','Previous minute','earlier'),tab('time','Next minute','next'));
  const message=opened<0?'The lid stayed closed. No frame was examined.':i.hot?'A heat warning is part of this visit.':i.contact>0?'Part of the open interval overlapped a change in defense.':'The open interval has no modeled smoke cover.';
  const signals=times.map(n=>mins(n)).join(' · ');
  return box(practice?'Practice timeline':'Recorded timeline',
    `<div class="chartLabels"><span>${label('Effect on guards')}</span><span>${label('Smoker heat')}</span></div>`+
    chart(times,duration,opened,point)+
    hint('Bottom axis in game minutes. Triangles show smoke events. Shading shows the open interval. Both tracks use game units.')+
    row(jumps)+steps+
    `<div class="pointRead" aria-live="polite"><h4>${label('Minute')} ${point} · ${label(point===duration?'End of visit':opened<0||point<opened?'Lid closed':'Lid open')}</h4>
    ${list([['Effect on guards',strength(v.cover)],['Smoker heat',smokeLevels(v.heat)],['Burn window',mins(v.burn)],['Last signal',view]])}</div>`+
    (times.length?line('Smoke events',signals):line('Smoke events','None'))+
    hint(message,i.hot>0)+hint('A stronger effect suggests some interference with defense. It never guarantees a safe opening. Heat is a separate equipment warning.'),'keeperCard');
}
function smokeCase(u){
  const buttons=Object.entries(playbacks).map(([key,[title]])=>tab('case',title,key,u.case===key));
  const result=previewPlan(u.case);
  return `<div class="caseRow">${row(...buttons)}</div>
   <div class="keeperGrid">
   ${replay(result.times,32,1,u.point,true)}
   <div class="keeperStack">
   ${box('Read the whole visit',hint(comments[u.case])+
     hint('Each fictional example lasts 32 game minutes. The graphs use the same response curves as inspections. No equipment, skill, fuel or work hours are spent.')+
     hint('No point on this graph tells you when or how to use a real smoker. The game does not model fuel materials, a flame or safe operating conditions.',true),'keeperCard')}
   ${box('Three different measurements',
      line('Antenna','Exposure temporarily changed electrical responses to alarm odors and a floral odor.')+
      line('Group behavior','In a lab study, groups given an unfamiliar bee showed reduced aggression soon after exposure. The effect wore off.')+
      line('Sting reflex','In a separate test, workers were as likely to extend a sting. The release of a venom droplet changed.')+
      hint('The studies tested different responses. None provides a sting probability or a safe window for your own hive.')+
      row(lessonLink('handling'),lessonLink('protection')),'keeperCard')}
   </div></div>`;
}
function review(g,u){
  const rows=g.keeper?.visits||[],v=rows.find(x=>x.id===u.record)||rows[0];
  if(!v)return box('No timed visits yet',hint('Close a hive after an inspection to record its timeline. Earlier journal entries are preserved. They have no minute-by-minute replay.')+
    row(tab('tab','Try a practice timeline','smoke'),b('inspect','Inspect hive','','primary')),'keeperCard');
  const picks=rows.map(q=>tab('record',dateTitle(g,q),q.id,q===v));
  const hintLines=[];
  if(v.cold)hintLines.push('Cool conditions increased the cost of prolonged exposure.');
  if(v.wind)hintLines.push('Wind added to handling pressure.');
  if(v.dearth)hintLines.push('Limited forage made this a more sensitive visit.');
  if(v.rough)hintLines.push('A forced movement raised disturbance and the chance of injury.');
  if(v.cleared)hintLines.push('Brushing reduced the number of workers at a working edge.');
  if(v.covered)hintLines.push('A cloth reduced exposure for some of the waiting combs.');
  if(Math.max(v.fabric,v.cuff)>=60)hintLines.push('The clothing was worn on this visit.');
  if(v.slow)hintLines.push('Long cuffs added time to gentle lifts.');
  if(v.order)hintLines.push('The keeper knew how to make better use of a cover or rest.');
  if(v.watch)hintLines.push('The keeper had practice reading the guards.');
  const figures=[['Frame lifts',v.frames],['Visit length',mins(v.duration)],['Contact losses',v.losses-v.heatLost],['Heat losses',v.heatLost],['Sting reported',v.stung?'Yes':'No'],['Guard lost',v.guardLost]];
  return `<div class="visitPicker"><strong>${dateTitle(g,v)}</strong>${rows.length>1?fold('Other visits',row(...picks)):''}</div>
    <div class="keeperGrid">${replay(v.times,v.duration,v.opened,u.point)}
    <div class="keeperStack">
    ${box('Who was at the hive?',line(roles[v.person],label(clothes[+v.suit])+' · '+label(clothes[2+Number(v.heavy)]))+
      line('Condition on arrival',label(cap(v.fabric))+' · '+label(cap(v.cuff)))+
      line('Activity near closing',v.signal)+list(figures)+
      (v.stung?hint('The game records a single worker lost after a sting involving a person. Actual outcomes depend on how the sting engages the target.'): '')+
      (v.person!=='owner'?hint('The helper handled the colony. Your personal inspection experience, confidence and sting count did not change.'):'')+
      row(lessonLink('protection')),'keeperCard')}
    ${box('What mattered here?',(hintLines.length?hintLines.map(v=>hint(v)).join(''):hint('No unusually difficult conditions were recorded. A quiet visit can still change colony activity.'))+
      hint('These are contributing factors. The record cannot say which one alone caused an outcome.')+
      row(b('nav','Return to journal','journal'),lessonLink('handling')),'keeperCard')}
    </div></div>
    ${hint('The most recent twelve timed visits across your apiary are kept here. Older observations can still appear in the hive journal.') }`;
}
export function keeperDesk(g,h,u){
  const state=u.keeper||{tab:'kit',case:'early',point:8,record:null};
  const buttons=Object.entries(pages).map(([key,name])=>tab('tab',name,key,state.tab===key,''));
  return `<section class="page keeperDesk">
    <div class="sectionHead">${b('nav','Back to apiary','yard')}${lessonLink('protection')}</div>
    ${lead('Field equipment','Keeper’s bench','Compare equipment, rehearse a visit and review what happened at the hive.')}
    <div class="keeperTabs">${row(...buttons)}<strong>${hiveName(h.name)}</strong></div>
    ${state.tab==='review'?review(g,state):state.tab==='practice'?practice(g):state.tab==='smoke'?smokeCase(state):closet(g,gearUp(g))}
  </section>`;
}

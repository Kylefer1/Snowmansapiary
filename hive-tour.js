/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com */
import {cells,combArt,beesOnFrame,clamp} from './hive-art.js?v=field1';
import {visits,inspectFrame,cellLabels,cellDetail,nearest,newVisit,record,nextFrame,visitReport} from './hive-inspections.js?v=field2';
import {story} from './hive-swarm.js?v=field2';
import {makeFlat} from './hive-flat.js?v=health1';
import {readHD,bindScreen} from './hive-screen.js?v=hd2';
import {layers,life,stageForDay,clues,newQuiz,answer,nextCell,examples} from './hive-lessons.js?v=hd2';
import {cases,beginCheck,checkFrame,onTarget,markAnswer,enlarged,labScale} from './hive-pests.js?v=health1';
import {clinic} from './hive-clinic.js?v=health1';
import {workerIndex} from './hive-health.js?v=health1';
import {hiveGestures} from './hive-touch.js?v=touch1';
const $=id=>document.getElementById(id);
const stage=$('viewport'), canvas=$('model'), markers=$('hotspots');
const chapters=['hive','comb','anatomy','queen'];
const starts=[0,5,6,7], castes=['Worker','Queen','Drone'];
const steps=[
  ['At the entrance','Watch the bees come and go. The landing board leads to the entrance. I’ll start at the top of this eight-frame Langstroth hive and work down to the brood nest.','Lift the lid','The metal cap sheds rain. Underneath is a second, thinner cover.'],
  ['Under the lid','The inner cover sits just over the frames. That opening in the middle gives bees a passage through the board. Let’s set this cover and the honey super aside.','Lift the honey super','The upper box is a honey super. It gives the colony more space to store honey during a nectar flow.'],
  ['The queen excluder','The honey super is off. See the metal grid? Workers can squeeze through its gaps, but a laying queen is usually too large. That helps keep eggs out of the honey super.','Remove the excluder','Not every hive has an excluder. On this one, lift it off before you try to pull a brood frame.'],
  ['The brood box','See those wooden bars? Each one is the top of a removable frame. Bees build comb inside it. This deeper box is where the colony raises young bees.','Pull out a frame','Tap a top bar to lift a frame. For this tour they all lead to the same example of a brood frame.'],
  ['A frame of bees','Look for the pale band across the top. Now look toward the warmer brown cells in the middle. You’re seeing food stores and the nursery on one piece of comb.','Inspect the comb','The cells and bees are enlarged so you can see the details. Patterns in a real hive vary.']
];
const parts=['Eyes','Antennae','Wings','Legs','Thorax','Abdomen'];
const creatures=[
 {intro:'Workers are the females that tend the brood, build wax comb, guard the entrance and forage for food. This one is carrying pollen.',parts:[
 'Two large compound eyes sit apart on the sides of her head. Three tiny simple eyes sit on top.',
 'The two elbowed antennae pick up scents and touch. A worker can move them independently.',
 'The larger wing in front has a fine network of veins. Tiny hooks on the smaller hindwing catch the forewing so the pair can beat together.',
 'Each of her six legs attaches to the thorax. The golden loads are pollen packed into baskets on her hind legs.',
 'All six legs and four wings attach here. Some of those fine hairs branch like little feathers and help catch pollen.',
 'Wax glands on the underside of a worker’s abdomen produce tiny scales of wax. Workers use the wax to build comb.']},
 {intro:'The queen is the colony’s principal egg layer. Her long abdomen is usually the best clue when you’re searching a frame.',parts:[
 'Her compound eyes are separated, like a worker’s. Compare them with the huge eyes of the drone.',
 'The queen uses her antennae to sense her surroundings as she walks over the comb and checks cells.',
 'She has four wings. On a laying queen, the end of her abdomen usually extends well past her folded wings.',
 'The queen has six legs. She doesn’t have the pollen baskets you saw on the worker’s hind legs.',
 'The thorax is often smoother and more exposed than a worker’s. All four wings attach here.',
 'A queen has six visible abdominal segments, like a worker. Her long, tapered abdomen contains her ovaries. Look for that outline on the comb.']},
 {intro:'A drone is a male honeybee. Notice his broad build and large eyes. His reproductive role is to mate with a queen.',parts:[
 'A drone’s compound eyes meet at the top of his head. His large eyes help him spot a queen in flight.',
 'A drone’s antennae are sensitive to scent, including signals from a queen. Each has one more segment than a worker’s.',
 'Four wings carry the drone on flights in search of a queen. Compare their reach with his short, broad abdomen.',
 'Drones have six legs, but no pollen baskets. Workers do the pollen gathering.',
 'His broad thorax houses the flight muscles. Compare its width with a worker’s.',
 'A drone has seven visible abdominal segments. Compare his blunt tip with the queen’s tapered abdomen. A drone has no stinger.']}
];
const names=['The hive','The hive','The hive','The hive','The hive','Read the comb','Anatomy','Find the queen'];
const preferred=window.matchMedia('(prefers-reduced-motion: reduce)');
const sideLessons={layers:0,life:5,quiz:5,sizes:6,inspect:5,pests:3,health:3,mites:3,swarm:0};
const requested=location.hash.slice(1);
const activities=$('activityList');
let step=Object.hasOwn(sideLessons,requested)?sideLessons[requested]:starts[Math.max(0,chapters.indexOf(requested))],previousStep=step;
const seed=Math.floor(Math.random()*4294967296);
const state={step,guided:requested==='tour'||step>0,hd:readHD(),lesson:'',layer:0,day:1,quiz:null,winter:false,still:preferred.matches,kind:0,cell:-1,spot:null,part:-1,hint:0,found:false,misses:0,feedback:'',seed,bees:beesOnFrame(seed),comb:combArt(),focus:false,frame:3,cursor:-1};
let viewer,flat=false,no3d=false,busy=false,active=true,time=0,last=0,dirty=true,raf=0;
let pin,ring,layerTags=[],workerTags=[];
const shell=$('tourShell'),reading=$('reading');
const screen=bindScreen(on=>{ state.hd=on; refresh(null,state.step===6); },resize);
const chapter=()=>step<5?'hive':chapters[step-4];
const label=(el,t)=>{el.textContent=t;};
const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
const action=(name,fn,selected)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;b.addEventListener('click',fn);
 if(selected!==undefined)press(b,selected);return b;
};
function announce(title,copy,tip){
 label($('stepTitle'),title);label($('stepCopy'),copy);label($('detailNote'),tip);
}
function setMarker(text,onClick){
 pin=action('',onClick);pin.className='pin';pin.setAttribute('aria-label',step===6?'Clear '+text+' label':text);pin.tabIndex=-1;
 const tag=document.createElement('span');tag.textContent=text;pin.append(tag);markers.append(pin);
}
function meter(value,total){
 const progress=$('progress');
 progress.replaceChildren();
 for(let i=0;i<total;i++){
   const segment=document.createElement('i');
   if(i<=value)segment.classList.add('filled');
   progress.append(segment);
 }
}
function outline(title,index,total){
 label($('stageLabel'),title);
 label($('count'),String(index+1).padStart(2,'0')+' / '+String(total).padStart(2,'0'));
 meter(index,total);
}
const originalComb=state.comb,records=visits.map(()=>newVisit());
let trip=0,compare=false;
const inspection=()=>records[trip];
function combToggle(){
 const name=state.bareComb?'Show bees':'Hide bees';
 const b=action(name,()=>{
   state.bareComb=!state.bareComb;
   if(state.bareComb&&state.pickedWorker!==undefined){
     if(state.health){clinicGuide.hideWorker();return;}
     const bee=state.study.bees[state.pickedWorker];
     state.pickedWorker=undefined;
     state.spot=nearest(state.comb.spots,bee.u,bee.v);
     state.cell=state.spot.what;
   }
   refresh();
   document.querySelector('.combToggle')?.focus({preventScroll:true});
   showModel();
 });
 b.className='combToggle';b.setAttribute('aria-controls','model');
 return b;
}
function restoreComb(){
 state.bareComb=false;
 state.pickedWorker=undefined;state.study=null;state.pest=null;state.health=null;state.comb=originalComb;compare=false;
}
function loadFrame(){
 const page=inspection();
 state.study=inspectFrame(compare?1-trip:trip,page.frame);
 state.comb=state.study.art;
 state.pickedWorker=undefined;state.cell=-1;state.spot=null;state.focus=false;
}
function setFrame(i,focus){
 const page=inspection();
 compare=false;page.summary=false;page.frame=i;
 loadFrame();refresh(null,true);reading.scrollTop=0;showModel();
 focus?.();
}
function switchVisit(i){
 trip=i;compare=false;
 loadFrame();refresh(null,true);reading.scrollTop=0;showModel();
}
function checkCell(spot){
 if(inspection().summary)return;
 state.pickedWorker=undefined;
 state.spot=nearest(state.comb.spots,spot.x,spot.y);
 state.cell=state.spot.what;
 state.focus=true;
 refresh(null,!viewer?.nearComb?.());showModel();
}
function reportFile(){
 const doc=visitReport(trip,inspection()),link=document.createElement('a');
 link.download='Snowmans-Apiary-'+(trip?'summer':'spring')+'-practice.txt';
 const lang=globalThis.ApiaryLanguage;
 const content=lang?.language==='es'?doc.text.split('\n').map(line=>lang.text(line)).join('\n'):doc.text;
 if(lang?.language==='es')link.download='Snowmans-Apiary-'+(trip?'verano':'primavera')+'-practica.txt';
 const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
 link.href=url;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function startSwarmStep(i){
 state.swarmStep=i;state.swarmAt=time;
 refresh(null,true);reading.scrollTop=0;showModel();
}
function activityLink(where,name,href){
 const link=document.createElement('a');link.textContent=name;link.href=href;where.append(link);
}
function swarmPanel(opts,next,extra){
 const i=state.swarmStep,[title,body,note,button]=story[i];
 outline('Swarming',i,story.length);announce(title,body,note);
 ['Cluster','Scouts','Flight','Nest'].forEach((name,j)=>opts.append(action(name,()=>{
   startSwarmStep(j);$('choices').children[j].focus({preventScroll:true});
 },i===j)));
 if(i===2&&!state.still)extra.append(action('Replay flight',()=>startSwarmStep(2)));
 activityLink(extra,'Play Hive Migration →','queen-survivor.html#migration');
 label(next,button+' →');
 return ['A temporary cluster','Watch between the branch and tree','From branch to hollow','At the entrance'][i];
}
function updatePest(focus){
 previousStep=step;
 refresh(focus,true);reading.scrollTop=0;showModel();
}
function resetPest(index,blind=false){
 restoreComb();
 state.pest=beginCheck(index);state.pest.blind=blind;
 state.spot=null;state.focus=false;state.cell=-1;
 state.frame=visits[0].frames[cases[index].frame].n-1;
 state.step=3;
}
function pestMode(mode){
 const p=state.pest;
 if(mode==='scan'&&p.mode==='rack'){
   state.study=checkFrame(p);
   state.comb=state.study.art;
 }
 p.mode=mode;p.part=-1;p.message='';p.hint=false;
 state.step=5;state.spot=mode==='close'?p.site:null;state.focus=mode==='close';
 updatePest();
}
function pestTap(hit){
 const p=state.pest;
 if(hit.pestPart!==undefined&&p.mode==='specimen'){
   p.part=hit.pestPart;updatePest(cases[p.index].parts[p.part][0]);return;
 }
 if(p.mode==='rack'){
   if(hit.action){
     if(hit.frame!==undefined)state.frame=hit.frame;
     pestMode('scan');
   }
 }else if(hit.spot&&p.mode==='scan'){
   if(onTarget(p,hit.spot)){pestMode('close');return;}
   p.message='That spot is clear in this example. Try another part of the frame or choose Show hint.';
   refresh();showModel();
 }
}
function advancePest(){
 const p=state.pest;
 if(p.mode==='rack')pestMode('scan');
 else if(p.mode==='scan')pestMode('close');
 else if(p.mode==='brood')pestMode('specimen');
 else if(p.mode==='close'&&p.guess!==null)pestMode('specimen');
 else if(p.mode==='specimen'){
   const remaining=cases.map((_,j)=>(j+p.index+1)%cases.length).find(i=>!seenPests.has(i));
   if(remaining===undefined){startLesson('inspect');return;}
   resetPest(remaining,p.blind);updatePest();
 }
}
const seenPests=new Set();
let scaleLabel=null;
const clinicGuide=clinic(state,{
 original:originalComb,action,refresh,label,announce,marker:setMarker,showModel,reading,markers,
 advance:$('advance'),startLesson,link:activityLink,toggleBees:combToggle,near:()=>viewer?.nearComb(),
 lid(){go(0);},
 visited(visit,n){
   label($('stageLabel'),'Practice hive');label($('count'),n+' / 8 checked');meter(-1,8);
   visit.forEach((f,i)=>{if(f.answer!==null)$('progress').children[i].classList.add('filled');});
 },
 progress(value,total){
   label($('stageLabel'),'Health check');label($('count'),value+' / '+total+' reviewed');meter(value-1,total);
 },
 numberWorkers(){
   const h=state.health;
   workerTags=state.study.bees.map((b,i)=>{
     const m=action(String(i+1),()=>clinicGuide.tap({bee:i}));
     m.className='beeNumber'+(h.found&&b.carriesMite?' hasMite':h.checked.has(i)?' viewed':'');
     m.tabIndex=-1;m.title='Examine worker '+(i+1);m.setAttribute('aria-label',m.title);
     m.hidden=true;markers.append(m);return m;
   });
 },
 addRing(){ring=document.createElement('div');ring.className='ring';markers.append(ring);},
 setScale(){scaleLabel=document.createElement('span');scaleLabel.className='measure';markers.append(scaleLabel);},
 miteLesson(){
   restoreComb();state.lesson='pests';resetPest(0);
   state.study=checkFrame(state.pest);state.comb=state.study.art;
   // A demonstration doesn't count as an answer in the separate pest quiz.
   state.pest.guess=null;
   history.replaceState(null,'','#pests');pestMode('specimen');
 }
});
function pestPanel(opts,next,extra){
 const p=state.pest,spec=cases[p.index],lab=enlarged(p),seen=p.guess!==null;
 const badge=document.createElement('div');badge.className='frameBadge';
 const header=p.mode==='rack'?'Open brood box':lab?p.mode==='brood'?'Inside a capped cell':'Enlarged specimen':'Frame '+(state.frame+1);
 label(badge,header+' · Simulation');markers.append(badge);
 label($('stageLabel'),'Pest check');label($('count'),seenPests.size+' / 4 reviewed');meter(seenPests.size-1,4);
 if(p.mode==='rack'){
   announce('What’s on the frame?','I’ve set the covers, honey super and excluder aside. Choose a practice case, then tap a top bar to lift a frame.', 'These are teaching models. In a real hive, a single frame can’t tell you how many pests are in the colony.');
   const menu=document.createElement('div');menu.className='caseMenu';
   cases.forEach(({short},i)=>{
     const text=(seenPests.has(i)?'✓ ':'')+short;
     menu.append(action(text,()=>{resetPest(i);updatePest(text);},!p.blind&&p.index===i));
   });
   opts.append(menu,action('Mystery frame',()=>{
     const remaining=cases.map((_,i)=>i).filter(i=>!seenPests.has(i));
     const other=remaining.length?remaining:cases.map((_,i)=>i);
     resetPest(other[Math.floor(Math.random()*other.length)],true);updatePest('Mystery frame');
   },!!p.blind));
   setMarker('Pull frame',advancePest);
   extra.append(action('Brood health',()=>startLesson('health')),action('Mites on workers',()=>startLesson('mites')),action('Seasonal inspections',()=>startLesson('inspect')));
   label(next,'Pull a frame →');
   return 'Tap a top bar · Drag to turn';
 }
 const tools=document.createElement('div');tools.className='fieldTools';
 function rack(){resetPest(p.index,p.blind);updatePest();}
 if(p.mode==='scan'){
   announce('Scan the comb',p.message||'Look over the workers and the edges of the comb. Tap the clue when you find it.',p.hint?spec.hint:'Zoom in and drag to pan. You can also go straight to the close-up.');
   if(p.hint){ring=document.createElement('div');ring.className='ring';markers.append(ring);}
   tools.append(action(p.hint?'Hide hint':'Show hint',()=>{
     p.message='';p.hint=!p.hint;refresh(null,true);showModel();
   }),action('Change case',rack));
   opts.append(tools);label(next,'Show close-up →');
   return p.hint?'Tap inside the ring':'Find the clue';
 }
 if(p.mode==='close'){
   announce('What do you see?',spec.clue,seen?spec.lesson:'Choose the closest match. Then you can examine the specimen on its own.');
   const choices=document.createElement('div');choices.className='caseMenu';
   const answers=['Varroa mite','Small hive beetle','Wax moth larva','Pollen load'];
   answers.forEach((name,i)=>{
     const b=action(name,()=>{
       markAnswer(p,i);seenPests.add(p.index);updatePest();
       $('advance').focus({preventScroll:true});
     });
     if(seen){b.disabled=true;if(i===p.index)b.className='correct';else if(i===p.guess)b.className='incorrect';}
     choices.append(b);
   });
   opts.append(choices);
   tools.append(action('Whole frame',()=>pestMode('scan')),action('Change case',rack));
   opts.append(tools);
   ring=document.createElement('div');ring.className='ring';markers.append(ring);
   label(next,seen?'View specimen →':'Choose a match');next.disabled=!seen;
   return 'Clue in the ring · Drag to pan';
 }
 const brood=p.mode==='brood';
 const right=p.guess===p.index;
 const feedback=!seen?'':right?'Correct. ':'You picked “'+cases[p.guess].title+'.” Look again. ';
 announce(brood?'Under the cap':spec.title,brood?spec.brood:p.part<0?feedback+spec.lesson:spec.parts[p.part][1],
   brood?'A teaching cutaway. You can’t see through an intact wax cap.':spec.limits);
 const tag=document.createElement('div');tag.className='lensReadout';
 const species=document.createElement('strong');label(species,spec.latin);
 tag.append(species,spec.size);opts.append(tag);
 scaleLabel=document.createElement('span');scaleLabel.className='measure';markers.append(scaleLabel);
 label(scaleLabel,labScale(p)+' mm');
 if(brood){
   setMarker('Varroa',()=>pestMode('specimen'));
   pin.classList.add('windowPin');
 }
 else{
   spec.parts.forEach(([name],i)=>opts.append(action(name,()=>{
     p.part=p.part===i?-1:i;updatePest(name);
   },p.part===i)));
   if(p.part>=0){
     setMarker(spec.parts[p.part][0],()=>pestMode('specimen'));
     pin.classList.add('windowPin');
   }
   if(p.index===0){
     tools.append(action('Under the cap',()=>pestMode('brood')));
     extra.append(action('Check six workers for mites',()=>startLesson('mites')));
   }
 }
 tools.append(action('On the frame',()=>pestMode('close')),action('Cases',rack));
 opts.append(tools);
 if(!brood){
   if(seenPests.size===4)extra.append(action('Practice again',()=>{seenPests.clear();resetPest(0);updatePest();}));
   activityLink(extra,'Read about hive pests →','parasites.html');
 }
 label(next,brood?'Back to the mite →':seenPests.size===4?'Seasonal inspections →':'Next case →');
 return flat?'Choose a detail below':'Drag to turn · Pick a detail';
}
function inspectPanel(opts,next,extra){
 const visit=inspection(),data=visits[trip],visible=visits[compare?1-trip:trip],f=data.frames[visit.frame];
 const tabs=document.createElement('div');tabs.className='visitTabs';
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Choose a practice visit');
 visits.forEach((v,i)=>tabs.append(action(v.name,()=>{
   switchVisit(i);document.querySelectorAll('.visitTabs button')[i].focus({preventScroll:true});
 },i===trip)));
 tabs.append(action('Pest check',()=>startLesson('pests')),action('Health',()=>startLesson('health')));
 markers.append(tabs);
 const viewed=visit.log.filter(Number.isInteger).length,answers=visit.log[visit.frame];
 const done=answers!==undefined;
 label($('stageLabel'),data.name+' visit');
 label($('count'),viewed+' / '+data.frames.length+' recorded');
 meter(-1,data.frames.length);
 const rack=document.createElement('div');rack.className='frameRack';rack.setAttribute('role','group');rack.setAttribute('aria-label','Practice frames');
 data.frames.forEach((frame,i)=>{
   const recorded=visit.log[i]!==undefined;
   if(recorded)$('progress').children[i].classList.add('filled');
   const b=action((recorded?'✓ ':'')+frame.n,()=>{
      setFrame(i,()=>document.querySelectorAll('.frameRack button')[i].focus({preventScroll:true}));
   },!visit.summary&&i===visit.frame);
   b.setAttribute('aria-label','Frame '+frame.n+(recorded?', recorded':''));
   rack.append(b);
 });
 if(visit.summary){
   const report=visitReport(trip,visit);
   announce('Inspection notes',report.score+' of '+data.frames.length+' correct. Select a frame to review it.',data.summary);
   data.frames.forEach((item,i)=>{
     const ok=visit.log[i]===item.answer;
     const btn=action((ok?'✓ ':'↻ ')+'Frame '+item.n+' · '+item.report,()=>setFrame(i));
     btn.className='visitNote';btn.setAttribute('aria-label',(ok?'Correct. ':'Review. ')+btn.textContent.slice(2));opts.append(btn);
   });
   extra.append(action('Save notes (.txt)',reportFile),action('Try again',()=>{
      records[trip]=newVisit();setFrame(0);
   }),action('Follow a swarm',()=>startLesson('swarm')));
   label(next,records[1-trip].summary?'Return to the tour →':'Inspect in '+visits[1-trip].name.toLowerCase()+' →');
   return 'Practice report · '+data.name;
 }
 const badge=document.createElement('div');badge.className='frameBadge';
 label(badge,visible.name+' · Frame '+f.n);markers.append(badge);
 opts.append(rack);
 const tools=document.createElement('div');tools.className='fieldTools';
 tools.append(action(state.spot?'Whole frame':'Look closer',()=>{
   if(state.spot){state.pickedWorker=undefined;state.cell=-1;state.spot=null;state.focus=false;refresh(null,true);}
   else checkCell(state.study.focus);
   document.querySelector('.fieldTools button')?.focus({preventScroll:true});
 }),combToggle(),action(compare?'Return to '+data.name.toLowerCase():'Compare '+visits[1-trip].name.toLowerCase(),()=>{
   compare=!compare;loadFrame();refresh(null,true);reading.scrollTop=0;showModel();
   document.querySelector('.fieldTools button:last-child')?.focus({preventScroll:true});
 },compare));
 opts.append(tools);
 if(state.spot){
   ring=document.createElement('div');ring.className='ring';markers.append(ring);
   const readout=document.createElement('div');readout.className='lensReadout';readout.setAttribute('role','status');
   const name=document.createElement('strong');
   if(state.pickedWorker!==undefined){
     label(name,'Worker bee');
     readout.append(name,'Her abdomen ends close to her wingtips. Tap a cell beside her to check the comb.');
   }else{
     label(name,cellLabels[state.cell]);readout.append(name,' ',cellDetail[state.cell]);
   }
   opts.append(readout);
 }
 if(compare){
   const comparison=visible.frames[visit.frame];
   announce('Same frame, '+visible.name.toLowerCase(),'Look at the pattern on frame '+f.n+' during the other visit. Try tapping a cell.',comparison.hint);
   label(next,'Return to '+data.name.toLowerCase()+' →');
   return 'Comparing two visits';
 }
 announce(done?(answers===f.answer?'Good eye!':'Look at this clue'):f.title,done?f.why:f.question,done?'Frame '+f.n+' · '+f.report:f.hint);
 f.choices.forEach((name,i)=>{
   const button=action(name,()=>{
     record(visit,i);refresh();reading.scrollTop=0;showModel();$('advance').focus({preventScroll:true});
   });
   button.className='fieldAnswer';
   if(done){
     button.disabled=true;
     if(i===f.answer)button.classList.add('correct');
     else if(i===answers)button.classList.add('incorrect');
   }
   opts.append(button);
 });
 const n=nextFrame(visit);
 label(next,n<0?'Read my notes →':done?'Inspect frame '+data.frames[n].n+' →':'Choose a finding');
 next.disabled=!done;
 return state.pickedWorker!==undefined?'Worker bee · Drag to pan':state.spot?cellLabels[state.cell]+' · Drag to pan':state.bareComb?'Tap a cell':'Tap a bee or cell';
}
function advanceInspection(){
 const v=inspection();
 if(compare){setFrame(v.frame);return;}
 if(v.summary){
   if(records[1-trip].summary)backToTour();else switchVisit(1-trip);
   return;
 }
 if(v.log[v.frame]===undefined)return;
 const n=nextFrame(v);
 if(n>=0)setFrame(n);
 else{
   v.summary=true;state.pickedWorker=undefined;state.focus=false;state.spot=null;state.cell=-1;
   refresh(null,true);reading.scrollTop=0;showModel();
 }
}
function startLesson(key,fromHash=false){
 const wasPractice=!!state.health?.visit;
 restoreComb();
 const returnPoint=wasPractice?0:fromHash?sideLessons[key]:key==='quiz'?5:step;
 state.lesson=key;state.winter=false;state.step=sideLessons[key];
 state.from=returnPoint;
 state.layer=0;state.day=1;state.cell=-1;state.spot=null;state.focus=key==='quiz';
 if(key==='inspect')loadFrame();
 if(key==='pests')resetPest(0);
 if(key==='health'||key==='mites'){
   state.lesson='health';clinicGuide.choose(key==='mites'?workerIndex:1);
 }
 if(key==='swarm'){state.swarmStep=0;state.swarmAt=time;}
 if(key==='quiz'){state.quiz=newQuiz();state.cell=state.quiz.order[0];}
 if(!fromHash)history.replaceState(null,'','#'+key);
 refresh(null,true);
 reading.scrollTop=0;
 if(!screen.isOpen()&&(!fromHash||viewer))shell.scrollIntoView({block:'start'});
}
function backToTour(){go(state.from??sideLessons[state.lesson]);}
function chooseLayer(i){
 state.layer=i;refresh(layers[i][0]);showModel();
 reading.scrollTop=0;
}
function positionLayers(){
 const w=stage.clientWidth,h=stage.clientHeight;
 const gap=Math.min(43,(h-49)/layers.length);
 // Keep names in a separate column so a rotation never puts one label over another.
 const start=(h-gap*(layers.length-1))/2-(h<390?20:2);
 for(let i=0;i<layerTags.length;i++){
   const target=viewer.layerPoint(i);if(!target)continue;
   const {badge,line}=layerTags[i],y=start+gap*i;
   badge.style.left=(w<420?5:13)+'px';
   badge.style.top=y+'px';
   badge.style.minHeight=Math.min(36,Math.max(22,Math.floor(gap-2)))+'px';
   const x=(w<420?5:13)+badge.offsetWidth;
   const dx=x-target.x,dy=y-target.y;
   line.hidden=target.x<x||target.x>w||target.y<0||target.y>h;
   line.style.left=target.x+'px';line.style.top=target.y+'px';
   line.style.width=Math.hypot(dx,dy)+'px';
   line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
 }
}
function setDay(number){
 state.day=clamp(number,1,21);
 const day=state.day,stage=stageForDay(day),data=life[stage];
 if($('stepTitle').textContent!==data[2]||!$('day').hasAttribute('aria-valuetext')){
   outline('Worker life cycle',stage,life.length);
   announce(data[2],data[3],data[4]);
 }
 const slider=$('day');
 slider.value=day;
 slider.setAttribute('aria-valuetext','Day '+day+', '+data[1]);
 label($('dayLabel'),'Day '+day+' of 21');
 for(const [i,b] of Array.from(document.querySelectorAll('.stages button')).entries())press(b,stage===i);
 label($('advance'),stage===life.length-1?'Return to the tour →':'Next · '+life[stage+1][1]+' →');
}
function selectDay(day){
 setDay(day);updateView(step,false);kick();
}
function advanceLesson(){
 if(state.health){clinicGuide.advance();return;}
 if(state.lesson==='inspect'){advanceInspection();return;}
 if(state.lesson==='pests'){advancePest();return;}
 if(state.lesson==='swarm'){
   if(state.swarmStep===story.length-1)backToTour();else startSwarmStep(state.swarmStep+1);
   return;
 }
 if(state.lesson==='sizes'){
   state.part=-1;backToTour();
 }else if(state.lesson==='layers'){
   if(state.layer<layers.length-1)chooseLayer(state.layer+1);
   else backToTour();
 }else if(state.lesson==='life'){
   const next=life[stageForDay(state.day)+1];
   if(next){selectDay(next[0]);reading.scrollTop=0;showModel();}
   else backToTour();
 }else if(state.lesson==='quiz'){
   const q=state.quiz;
   if(q.finished){backToTour();return;}
   if(q.guess===null)return;
   nextCell(q);
   state.cell=q.finished?-1:q.order[q.index];
   state.focus=!q.finished;
   refresh(null,true);reading.scrollTop=0;showModel();
 }
}
function lessonPanel(opts,next,extra){
 if(state.health)return clinicGuide.panel(opts,next,extra);
 if(state.lesson==='pests')return pestPanel(opts,next,extra);
 if(state.lesson==='inspect')return inspectPanel(opts,next,extra);
 if(state.lesson==='swarm')return swarmPanel(opts,next,extra);
 if(state.lesson==='sizes'){
   const entry=examples[state.kind];
   outline('Bee size',state.kind,examples.length);
   announce(entry.name+' · '+entry.mm+' mm','These three bees share one scale. A '+entry.name.toLowerCase()+' is typically '+entry.range+' mm long, measured from the head to the tip of the abdomen.',entry.tip+' Sizes overlap, so check more than length.');
   examples.forEach(({name,mm},i)=>{
     const select=()=>{state.kind=i;refresh(name);reading.scrollTop=0;showModel();};
     const tag=action(name+' · '+mm+' mm',select,state.kind===i);
     tag.className='sizeTag';tag.tabIndex=-1;markers.append(tag);
     layerTags.push({badge:tag});
     opts.append(action(name,select,state.kind===i));
   });
   label(next,'Inspect '+entry.name.toLowerCase()+' →');
   return 'Example lengths · Same scale';
 }
 if(state.lesson==='layers'){
   const n=state.layer,data=layers[n];
   outline('Hive layers',n,layers.length);
   announce(data[0],data[1],data[2]);
   for(const [i,[name]] of layers.entries()){
     const line=document.createElement('div');line.className='leader'+(n===i?' activeLine':'');
     const badge=action(name,()=>chooseLayer(i),n===i);
     badge.className='layerLabel';badge.tabIndex=-1;
     badge.setAttribute('aria-hidden','true');
     markers.append(line,badge);layerTags.push({badge,line});
     opts.append(action(name,()=>chooseLayer(i),n===i));
   }
   label(next,n===layers.length-1?'Reassemble hive →':'Next layer →');
   if(n<layers.length-1)extra.append(action('Reassemble hive',backToTour));
   return flat?'Select a layer':'Drag to turn · Select a layer';
 }
 if(state.lesson==='life'){
   const timeline=document.createElement('div'),ticks=document.createElement('div');
   timeline.className='lifeTimeline';ticks.className='stages';
   const caption=document.createElement('label'),day=document.createElement('b'),tip=document.createElement('span');
   day.id='dayLabel';caption.htmlFor='day';label(tip,'Drag to change day');caption.append(day,tip);
   const range=document.createElement('input');range.type='range';range.min=1;range.max=21;range.step=1;range.id='day';
   range.oninput=()=>selectDay(Number(range.value));
   for(const [d,title] of life)ticks.append(action(title,()=>selectDay(d)));
   timeline.append(caption,range,ticks);opts.append(timeline);
   setDay(state.day);
   extra.append(action('Return to the tour',backToTour));
   return flat?'Cutaway · Approximate days':'Cutaway · Drag to turn';
 }
 const q=state.quiz,n=q.order[q.index],result=q.guess!==null;
 outline('Cell challenge',q.index,q.order.length);
 if(q.finished){
   announce(q.score+' out of '+q.order.length,q.score===5?'You read all five patches correctly. Ready to find the queen on a busy frame?':'Try the comb again. Look at whether a cell is open or sealed, then check its color and what’s inside.','These colors are clues. On a real frame, the shade of the wax can vary from cell to cell.');
   opts.append(action('Play again',()=>startLesson('quiz')),action('Find the queen',()=>go(7)));
   label(next,'Return to the comb →');return 'Challenge complete';
 }
 ring=document.createElement('div');ring.className='ring';markers.append(ring);
 const success=q.guess===n;
 announce(result?(success?'That’s right!':'Take another look'):'What’s in the ring?',
   result?cells[n].name+'. '+cells[n].text:clues[n],
   result?'Score so far · '+q.score+' of '+(q.index+1):'Pick one answer. You can zoom in to check.');
 cells.forEach((item,i)=>{
   const b=action(item.name,()=>{
     answer(q,i);refresh();reading.scrollTop=0;
     $('advance').focus({preventScroll:true});showModel();
   });
   if(result){
     b.disabled=true;
     if(i===n)b.className='correct';
     else if(i===q.guess)b.className='incorrect';
   }
   opts.append(b);
 });
 label(next,q.index===q.order.length-1?'See my score →':'Next cell →');
 next.disabled=!result;
 extra.append(action('Back to the comb',backToTour));
 return 'Inspect the circled cells';
}
function drawGuide(focusKey){
 const extra=$('activities');
 extra.replaceChildren();
 layerTags=[];workerTags=[];
 $('advance').disabled=false;
 step=state.step;
 $('experience').dataset.chapter=chapter();
 $('experience').dataset.lesson=state.lesson;
 const practice=state.health?.visit,opening=!state.lesson&&step<=2&&!state.guided&&!state.winter;
 const current=practice||opening?'practice':state.health?.index===workerIndex?'mites':state.lesson;
 for(const link of document.querySelectorAll('.hiveActivities a')){
   if(link.hash==='#'+current)link.setAttribute('aria-current','step');
   else link.removeAttribute('aria-current');
 }
 for(const b of document.querySelectorAll('[data-chapter]')){
   if(!['inspect','pests','health','swarm'].includes(state.lesson)&&b.dataset.chapter===chapter())b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 if(state.lesson==='inspect'||state.lesson==='pests'||state.health)$('inspectFrames').setAttribute('aria-current','step');else $('inspectFrames').removeAttribute('aria-current');
 $('seasonSwitch').hidden=step>4||!!state.lesson;
 reading.dataset.lesson=state.lesson||chapter();
 for(const b of document.querySelectorAll('[data-season]'))press(b,(b.dataset.season==='winter')===state.winter);
 $('previous').disabled=!step&&!state.winter&&!state.lesson;
 const back=practice&&state.health.mode==='rack'?'Back to the queen excluder':state.health&&state.health.mode!=='rack'?(state.health.mode==='scan'||state.health.mode==='report'?'Choose a frame':'Whole frame'):state.lesson?'Back to walkthrough':'Previous step';
 $('previous').setAttribute('aria-label',back);$('previous').title=back;
 const opts=$('choices'),next=$('advance'),progress=$('progress');opts.replaceChildren();markers.replaceChildren();pin=ring=scaleLabel=null;
 const titles=state.winter?['Seasonal view','Winter']:step<5?[names[step], '0'+(step+1)+' / 05']:[names[step], '0'+(step-4)+' / 03'];
 label($('stageLabel'),titles[0]);label($('count'),titles[1]);progress.replaceChildren();
 if(!state.winter)meter(step<5?step:step-5,step<5?5:3);
 const pinLabels=['Lift lid','Lift super','Lift excluder','Pull frame','Look closer'];
 let hint=flat?'Use the labels to explore':'Drag to turn · Pinch to zoom';
 if(state.lesson){
   hint=lessonPanel(opts,next,extra);
 }else if(state.winter){
   announce('A winter cluster','The bees huddle between the frames, using stored honey to fuel the heat they make with their flight muscles. See how the cluster sits close to its food.',
     'Look between the boxes. The queen excluder is gone for winter so the queen can move up with the cluster as the bees eat their way through the honey.');
   label(next,'Return to summer →');hint='Winter cutaway · Cluster inside';
 }else if(step<5){
   const [title,copy,button,tip]=steps[step];
   if(step===0&&!state.guided){
     announce('Lift the lid to inspect the hive',
       'Take off the covers, honey super and queen excluder. Then pick any of the eight frames. Some look healthy. Can you spot the ones that need a closer look?',
       'The frames change each time you load the page. Your observations stay with each frame during this visit.');
     opts.append(action('Guided tour with a healthy frame',()=>{state.guided=true;go(0);}));
     hint='Start an inspection · Tap the lid';
   }else{
     announce(title,copy,tip);
     if(step===0)opts.append(action('Switch to practice inspection',()=>{state.guided=false;go(0);}));
   }
   label(next,button+' →');
   setMarker(pinLabels[step],advance);
   if(step===0)extra.append(action('Seasonal inspections',()=>startLesson('inspect')),action('Hive layers',()=>startLesson('layers')));
   if(step===1||step===2)extra.append(action('Explore hive layers',()=>startLesson('layers')));
   if(step>2)extra.append(action('Worker life cycle',()=>startLesson('life')),action('Pest check',()=>startLesson('pests')),action('Brood health',()=>startLesson('health')),action('Seasonal inspections',()=>startLesson('inspect')));
   if(step===4)hint='Tap the comb to inspect it';
 }else if(step===5){
   const selected=cells[state.cell];
   announce(selected?.name || (state.cell===5?'An open cell':'What’s in a cell?'),
    selected?.text || (state.cell===5?'This open cell has no visible egg, larva or cap. Try the cells beside it.':(state.bareComb?'Tap a cell to see what’s underneath. Choose Show bees to bring the bees back.':'Tap a cell to identify it or a bee to see its anatomy. Choose Hide bees to inspect the cells underneath.')),
    state.focus?'Drag to pan. Use the reset arrow to see the whole frame.':'Pale caps, brown caps and open cells each tell a different part of the story.');
   cells.forEach((c,i)=>opts.append(action(c.name,()=>chooseCell(i),state.cell===i)));
   if(state.cell<0||state.cell===5&&!state.spot)opts.append(action('Show me',()=>chooseCell(0)));
   else opts.append(action(state.focus?'Full frame':'Show me',()=>{
     if(state.spot){state.cell=-1;state.spot=null;state.focus=false;refresh(null,true);showModel();}
     else chooseCell(state.cell,!state.focus);
   }));
   opts.append(combToggle());
   if(selected||state.spot){ring=document.createElement('div');ring.className='ring';markers.append(ring);}
   extra.append(action('Worker life cycle',()=>startLesson('life')),action('Cell challenge',()=>startLesson('quiz')),action('Practice an inspection',()=>startLesson('inspect')),action('Brood health',()=>startLesson('health')));
   label(next,'Meet the bees →');hint=state.spot?cellLabels[state.cell]+' · Drag to pan':state.focus?'Drag to pan · Tap a cell':state.bareComb?'Tap a cell · Pinch to zoom':'Tap a cell or bee · Pinch to zoom';
 }else if(step===6){
   const data=creatures[state.kind];
   announce(castes[state.kind]+(state.kind===2?'':' bee'),data.intro,state.part===-1?'Tap the model or choose a body part. Switch bees to compare the same feature.':parts[state.part]+'. '+data.parts[state.part]);
   const line=document.createElement('div');line.className='chooser';
   castes.forEach((name,i)=>{
     const b=action(name,()=>{state.kind=i;refresh(name,true);if(state.part>=0)revealNote();},state.kind===i);
     const img=new Image();img.src='guide-art/'+name.toLowerCase()+'.webp';img.alt='';b.prepend(img);line.append(b);
   });
   opts.append(line);
   parts.forEach((name,i)=>opts.append(action(name,()=>choosePart(i),state.part===i)));
   if(state.part!==-1)setMarker(parts[state.part],()=>choosePart(-1));
   if(state.part!==-1)extra.append(action('Show whole bee',()=>choosePart(-1)));
   extra.append(action('Compare sizes',()=>startLesson('sizes')));
   label(next,'Find the queen →');hint=flat?'Choose a bee or body part':state.part!==-1?'Drag to turn · Tap label to clear':'Drag to turn · Tap a body part';
 }else{
   const found=state.found;
   announce(found?(state.hint===2?'There she is!':'You found her!'):'Where’s the queen?',
     found?'Look at the long, tapered abdomen reaching past her wings. That’s the clue to look for on your next frame.':'One queen is walking among the workers. Tap her on the frame. Try looking for a longer abdomen that extends beyond the wings.',
     state.feedback||(state.hint?'She’s in the '+(state.bees[0].v<.5?'upper':'lower')+' '+(state.bees[0].u<.5?'left':'right')+' part of the comb.':'You can zoom in and drag the frame. Take as long as you like.'));
   if(found){
     ring=document.createElement('div');ring.className='ring';markers.append(ring);
     opts.append(action('New challenge',shuffle),action('Inspect queen',()=>{state.kind=1;state.part=5;go(6);}));
   }else{
     if(state.cursor!==-1){ring=document.createElement('div');ring.className='ring';markers.append(ring);}
     opts.append(action(state.hint?'Show the queen':'Give me a hint',()=>{
       state.feedback='';state.hint++;state.cursor=-1;
       if(state.hint===2)state.found=true;
       viewer?.reset();refresh();showModel();
     }),action('New challenge',shuffle));
   }
   label(next,found?'Visit the hive again ↻':'Back to the hive ↻');
   hint=found?'Queen marked in gold':state.feedback?(state.cursor!==-1?'Worker · Try again':'Try tapping a bee'):state.cursor!==-1?'Arrows to choose · Enter to guess':'Tap the queen · Pinch to zoom';
 }
 if(focusKey){
    const choice=Array.from(opts.querySelectorAll('button')).find(b=>b.textContent===focusKey);
    choice?.focus({preventScroll:true});
    if(choice&&reading.scrollHeight>reading.clientHeight){
      const r=reading.getBoundingClientRect(),b=choice.getBoundingClientRect();
      if(b.top<r.top||b.bottom>r.bottom)reading.scrollTop+=b.top-r.top-8;
    }
 }
 canvas.setAttribute('aria-label',step===7?'Find the queen. Use arrow keys to select a bee and Enter to guess. Use plus and minus to zoom.':'Drag to explore or use arrow keys. Pinch or use plus and minus to zoom. All tour stops are also available in the text controls.');
 label($('viewHint'),hint);dirty=true;
}
function showModel(){
 if(screen.isOpen())return;
 if(!window.matchMedia('(max-width:825px), (max-height:580px)').matches)return;
 const r=stage.getBoundingClientRect();
 if(r.top < -10 || r.bottom>innerHeight+10||state.health&&r.top>innerHeight*.26) shell.scrollIntoView({block:'start'});
}
function updateView(prev,reset){
 try{viewer?.update(prev,reset);}
 catch(err){
   if(flat)throw err;
   console.warn('Could not draw this 3D lesson. Using the illustrated guide.',err);
   no3d=true;busy=false;switchRenderer(true);
 }
}
function refresh(focusKey,reset=false){
 const last=reading.dataset.lesson;
 drawGuide(focusKey);
 if(last!==reading.dataset.lesson||previousStep!==step)reading.scrollTop=0;
 updateView(previousStep,reset);previousStep=step;
 if(focusKey)showModel();
 request();
}
function go(n,fromHash=false){
 restoreComb();
 previousStep=step;state.lesson='';state.step=clamp(n,0,7);state.winter=false;state.focus=false;
 if(state.step>=3)state.guided=true;
 if(state.step===5){state.cell=-1;state.spot=null;}
 if(state.step===7){state.hint=0;state.found=false;state.feedback='';state.misses=0;state.cursor=-1;}
 refresh(null,true);
 if(!fromHash)history.replaceState(null,'','#'+(state.step<=2?(state.guided?'tour':'practice'):chapter()));
 // Keep the model in view after advancing from a panel below it on phones.
 const r=stage.getBoundingClientRect();
 if(!fromHash&&!screen.isOpen()&&(r.top< -10||r.bottom>innerHeight+24||innerWidth<=825))shell.scrollIntoView({block:'start'});
 reading.scrollTop=0;
 if(state.step===6&&state.part!==-1)revealNote();
}
function season(winter){restoreComb();state.winter=winter;state.step=0;state.lesson='';refresh(null,true);showModel();reading.scrollTop=0;}
function advance(){
 if(state.lesson){advanceLesson();return;}
 if(state.winter){season(false);return;}
 if(step===2&&!state.guided){
   restoreComb();state.lesson='health';state.from=2;
   clinicGuide.box();
   return;
 }
 if(step===7)state.guided=false;
 go(step===7?0:step+1);
}
function chooseCell(index,focus=true,spot=null){
 // Mark the actual cell, including an empty one. Only zoom from the wide view.
 const tapped=!!spot;
 if(tapped)spot=nearest(state.comb.spots,spot.x,spot.y);
 else if(focus&&cells[index])spot=nearest(state.comb.spots,cells[index].x,cells[index].y,index);
 state.cell=spot?.what??index;state.spot=spot;state.focus=focus;
 refresh(!tapped&&index<5?cells[index].name:null,!tapped||!viewer?.nearComb?.());
 showModel();
}
function revealNote(){
 if(reading.scrollHeight>reading.clientHeight){
   const note=$('detailNote').getBoundingClientRect(),bottom=reading.getBoundingClientRect().bottom;
   if(note.bottom>bottom)reading.scrollTop+=note.bottom-bottom+8;
 }
}
function choosePart(i){
 state.part=i;refresh(parts[i],true);
 if(i<0)reading.scrollTop=0;
 else revealNote();
 showModel();
}
function shuffle(){
 state.seed+=37;state.bees=beesOnFrame(state.seed);go(7);
}
function tap(hit){
 if(!hit||state.winter||busy)return;
 if(state.lesson){
   if(state.health){clinicGuide.tap(hit);return;}
   if(state.lesson==='pests')pestTap(hit);
   if(state.lesson==='inspect'&&!inspection().summary){
     if(hit.bee!==undefined){
       const b=state.study.bees[hit.bee];
       state.pickedWorker=hit.bee;state.spot={x:b.u,y:b.v};state.cell=-1;state.focus=true;
       refresh(null,!viewer?.nearComb?.());showModel();
     }else if(hit.spot)checkCell(hit.spot);
   }
   if(state.lesson==='layers'&&hit.layer!==undefined)chooseLayer(hit.layer);
   if(state.lesson==='sizes'&&hit.kind!==undefined){state.kind=hit.kind;refresh(castes[hit.kind]);reading.scrollTop=0;}
   return;
 }
 if(step<5){
   if(step===3&&hit.frame!==undefined)state.frame=hit.frame;
   if(hit.action)advance();
 }else if(step===5){
   if(hit.bee!==undefined){state.kind=hit.bee===0?1:0;state.part=-1;go(6);}
   else if(hit.cell!==undefined)chooseCell(hit.cell,true,hit.spot);
 }else if(step===6&&hit.part!==undefined)choosePart(hit.part);
 else if(step===7&&!state.found){
   state.cursor=-1;
   if(hit.bee===0){state.found=true;state.feedback='You spotted her in '+(state.misses+1)+' '+(state.misses===0?'try':'tries')+'. Try a new frame to practice again.';}
   else if(hit.bee!==undefined){state.cursor=hit.bee;state.misses++;state.feedback='That’s a worker. Look for a longer body and a smooth, copper-colored abdomen.';}
   else state.feedback='Look for a bee on the comb. You can zoom in for a closer look.';
   refresh();showModel();
 }
}
function drawMarkers(){
 if(!viewer)return;
 if(state.lesson==='layers'){positionLayers();return;}
 if(state.lesson==='sizes'){
   for(const [i,{badge}] of layerTags.entries()){
      const p=viewer.sizePoint(i);
      badge.hidden=p.y<0||p.y>stage.clientHeight;
      badge.style.top=p.y+'px';
   }
   return;
 }
 if(scaleLabel){
   let value=labScale(state.pest),width=viewer.scaleBar();
   if(!Number.isFinite(width)||width<=0)return;
   const max=Math.max(57,Math.min(166,stage.clientWidth*.32));
   while(width>max){const next=value>=2?value===5?2:1:value===1?.5:value===.5?.2:value*.5;width*=next/value;value=next;}
   const text=value+' mm';
   if(scaleLabel.textContent!==text)label(scaleLabel,text);
   scaleLabel.style.width=width+'px';
 }
 if(workerTags.length){
   const width=stage.clientWidth,height=stage.clientHeight;
   for(const [i,b] of workerTags.entries()){
     const xy=viewer.workerPoint(i,time);
     const where=xy?xy.y-Math.max(19,xy.size*.55+11):0;
     b.hidden=!xy||xy.x<15||xy.x>width-15||where<14||where>height-14||xy.size>height*.4;
     if(!b.hidden)b.style.transform='translate('+Math.round(xy.x-14)+'px,'+Math.round(where-14)+'px)';
   }
 }
 if(!pin&&!ring)return;
 const target=viewer.marker(time);
 if(!target)return;
 const x=target.x,y=target.y,w=stage.clientWidth,h=stage.clientHeight;
 if(pin){
   pin.hidden=x<0||y<0||x>w||y>h;
   // Keep the hotspot on the hive while a background tab is waiting to repaint at a new size.
   pin.style.left=(100*x/w)+'%';pin.style.top=(100*y/h)+'%';
   const badge=pin.firstChild;
   // Watch the label as well as the screen. The language can change after this point was drawn.
   if(pin.measured!==badge.textContent){pin.half=null;pin.measured=badge.textContent;}
   if(!pin.half&&!pin.hidden)pin.half=badge.offsetWidth/2+6;
   const half=pin.half||0;
   badge.style.marginLeft=(clamp(x,half,w-half)-x)+'px';
   pin.classList.toggle('below',y<86);
 }
 if(ring){
   ring.style.left=x+'px';ring.style.top=y+'px';
   ring.style.width=ring.style.height=Math.max(22,target.size||35)+'px';
 }
}
function resize(){
 if(pin)pin.half=null;
 if(!viewer||!stage.clientWidth||!stage.clientHeight)return;
 viewer.resize(stage.clientWidth,stage.clientHeight);
 if(step===6&&!state.lesson&&state.part>=0)revealNote();
 dirty=true;request();
}
function request(){if(!raf&&active&&!document.hidden&&viewer)raf=requestAnimationFrame(loop);}
function resumeView(){
 // A tab restored from the background may have a queued frame from
 // before its canvas was resized. Schedule a fresh paint on re-entry.
 if(raf)cancelAnimationFrame(raf);
 raf=0;last=0;
 const r=stage.getBoundingClientRect();
 active=r.bottom>0&&r.top<innerHeight;
 kick();
}
function loop(stamp){
 raf=0;
 if(!active||document.hidden||!viewer)return;
 const dt=Math.min(.055,(stamp-last)/1000);
 if(dt<.028&&!dirty){request();return;}
 last=stamp;if(!state.still)time+=dt;
 let moving;
 try{moving=viewer.render(time,dt,dirty);}
 catch(err){
   if(flat)throw err;
   console.warn('Switched to the illustrated guide after a 3D rendering error.',err);
   no3d=true;switchRenderer(true);return;
 }
 drawMarkers();dirty=false;
 const animateBees=!flat&&!state.winter&&!state.bareComb&&
   (!state.lesson||state.lesson==='quiz'||state.lesson==='inspect'||(state.lesson==='pests'||state.health&&step===5)&&!enlarged(state.pest));
 if(moving||!state.still&&(state.lesson==='swarm'||animateBees))request();
}
function kick(){dirty=true;request();}
const local=p=>{const r=canvas.getBoundingClientRect();return {x:p.x-r.left,y:p.y-r.top};};
const gestures=hiveGestures({
 press:id=>{try{canvas.setPointerCapture(id);}catch{}},
 release:id=>{try{canvas.releasePointerCapture(id);}catch{}},
 drag:(dx,dy)=>{viewer.drag(dx,dy);kick();},
 pinch:(ratio,a,b)=>{viewer.zoom(ratio,local(a),local(b));kick();},
 pick:(x,y,reach,button)=>{
   if(!viewer||busy)return;
   const p=local({x,y});
   if(button){
     if(!button.isConnected)return;
     // A thumb-sized marker can span neighboring bars. Prefer the actual
     // slot directly under a tap on its dot. The label keeps its shortcut.
     if(step===3&&button===pin){
       const label=button.firstChild.getBoundingClientRect();
       if(y<label.top||y>label.bottom){
         const frameHit=viewer.hit(p.x,p.y,time,0);
         if(frameHit?.action&&frameHit.frame!==undefined){tap(frameHit);return;}
       }
     }
     button.click();return;
   }
   const hit=viewer.hit(p.x,p.y,time,reach);
   if(hit)tap(hit);
   else if(step===7&&!state.found)tap({});
 }
});
stage.addEventListener('pointerdown',e=>{
 if(!viewer||busy)return;
 // A drag or pinch can start on a moving label too. Keyboard clicks
 // on that label keep their native behavior.
 const marker=e.target.closest('.pin,.beeNumber');
 if(e.target!==canvas&&!marker)return;
 if(gestures.start(e,marker))e.preventDefault();
});
stage.addEventListener('pointermove',gestures.move);
for(const ev of ['pointerup','pointercancel'])stage.addEventListener(ev,gestures.end);
// Touch devices transfer implicit capture from a pin to the canvas.
canvas.addEventListener('lostpointercapture',gestures.end);
window.addEventListener('blur',gestures.clear);
document.addEventListener('visibilitychange',gestures.clear);
canvas.addEventListener('wheel',e=>{
 if(!viewer||!(e.ctrlKey||e.metaKey))return;
 e.preventDefault();const p=local({x:e.clientX,y:e.clientY});viewer.zoom(Math.exp(-e.deltaY*.004),p,p);kick();
},{passive:false});
canvas.addEventListener('keydown',e=>{
 if(!viewer||e.ctrlKey||e.altKey||e.metaKey)return;
 const keys={ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]};
 if(step===7&&!state.found&&keys[e.key]){
   state.feedback='';
   const total=state.bees.length;
   if(state.cursor===-1)state.cursor=state.seed%total;
   else state.cursor=(state.cursor+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+total)%total;
   viewer.reset();drawGuide();
 }
 else if(step===7&&e.key==='Enter'&&state.cursor!==-1)tap({bee:state.cursor});
 else if(keys[e.key])viewer.drag(...keys[e.key]);
 else if(e.key==='+'||e.key==='=')viewer.zoom(1.2);
 else if(e.key==='-')viewer.zoom(1/1.2);
 else if(e.key==='Home')$('resetCamera').click();
 else if(e.key==='Enter'&&step<5&&(!state.lesson||state.pest||state.health))advance();
 else if(e.key==='Escape'&&state.health&&!screen.isOpen()&&clinicGuide.undo())kick();
 else return;
 e.preventDefault();kick();
});
$('zoomIn').onclick=()=>{viewer?.zoom(1.3);kick();};
$('zoomOut').onclick=()=>{viewer?.zoom(1/1.3);kick();};
$('resetCamera').onclick=()=>{
 if(state.health&&state.health.mode==='cell'){clinicGuide.whole();return;}
 state.focus=state.lesson==='quiz'&&!state.quiz.finished;
 if(state.study||!state.lesson&&step===5){state.pickedWorker=undefined;state.spot=null;state.cell=-1;}
 if(step===6)state.part=-1;
 if(state.pest){
   state.pest.part=-1;
   if(state.pest.mode==='close'){state.spot=state.pest.site;state.focus=true;}
 }
 viewer?.reset();refresh(null,true);
};
$('still').checked=state.still;
$('still').onchange=e=>{state.still=e.target.checked;kick();};
$('inspectFrames').onclick=()=>startLesson('inspect');
$('previous').onclick=()=>{
 if(state.health&&clinicGuide.undo())return;
 if(state.health?.visit){go(2);return;}
 if(state.lesson)backToTour();else if(state.winter)season(false);else go(step-1);
};
$('advance').onclick=advance;
document.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>season(b.dataset.season==='winter'));
document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{
 if(b.dataset.chapter==='hive')state.guided=false;
 go(starts[chapters.indexOf(b.dataset.chapter)]);
});
function followActivity(key,fromHash){
 if(key==='practice'||key==='tour'){
   state.guided=key==='tour';go(0,fromHash);
 }else if(Object.hasOwn(sideLessons,key))startLesson(key,fromHash);
 else{
   const i=chapters.indexOf(key);
   if(i!==-1||!key){state.guided=i>0;go(starts[Math.max(0,i)],true);}
 }
}
const closeActivities=()=>{activities.open=false;};
for(const a of document.querySelectorAll('.hiveActivities a')){
 a.addEventListener('click',event=>{
   if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   const key=a.hash.slice(1);
   closeActivities();
   followActivity(key,false);
   if(a.closest('details'))activities.querySelector('summary').focus({preventScroll:true});
 });
}
document.addEventListener('pointerdown',e=>{if(activities.open&&!activities.contains(e.target))closeActivities();});
activities.addEventListener('focusout',e=>{if(e.relatedTarget&&!activities.contains(e.relatedTarget))closeActivities();});
activities.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&activities.open){
   event.preventDefault();event.stopPropagation();closeActivities();
   activities.querySelector('summary').focus();
 }
});
window.addEventListener('hashchange',()=>followActivity(location.hash.slice(1),true));
document.addEventListener('visibilitychange',resumeView);
window.addEventListener('pageshow',resumeView);
window.addEventListener('focus',resumeView);
new ResizeObserver(resize).observe(stage);
document.addEventListener('apiarylanguagechange',()=>{
  if(pin)pin.half=null;
  kick();
});
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{active=entries[entries.length-1].isIntersecting;if(active)kick();}).observe(stage);
let model3D,modelFlat;
async function switchRenderer(useFlat){
 if(busy)return;busy=true;
 try{
   if(!useFlat){
     if(!model3D){
       if(!window.WebGL2RenderingContext)throw new Error('WebGL2 unavailable');
       const {make3D}=await import('./hive-model.js?v=health1');
       model3D=make3D(canvas,$('meadow'),state,kick);
     }
     viewer=model3D;
   }
 }catch(err){console.warn('Using the illustrated hive view.',err);useFlat=true;no3d=true;}
 flat=useFlat;
 if(flat){
   if(!modelFlat)modelFlat=makeFlat($('meadow'),state,kick);
   viewer=modelFlat;
 }
 canvas.style.opacity=flat?'0':'1';
 $('flatToggle').hidden=no3d;
 label($('flatToggle'),flat?'Use 3D view':'Use 2D view');
 $('hd').disabled=flat;
 $('hd').checked=!flat&&state.hd;
 label($('displayMode'),flat?'2D guide. HD is available in 3D.':'Switch HD off for the original illustrated look.');
 if(no3d)label($('displayMode'),'2D guide. Your browser could not start 3D. All the lessons are still here.');
 resize();refresh(null,true);
 $('loading').hidden=true;busy=false;
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();no3d=true;switchRenderer(true);});
$('flatToggle').onclick=()=>{screen.closeOptions();$('settingsButton').focus({preventScroll:true});switchRenderer(!flat);};
if(Object.hasOwn(sideLessons,requested))startLesson(requested,true);
drawGuide();
switchRenderer(false);

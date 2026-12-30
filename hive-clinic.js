/* Interactive frame practice | Kyle Fer, Snowman's Apiary */
import {frames,workerIndex,practiceHive,healthFrame,cellOnFrame,closestWorker} from './hive-health.js?v=health1';
import {cellLabels,cellDetail} from './hive-inspections.js?v=field2';

export function clinic(s,ui){
 const {action,refresh,label,announce,marker,showModel,reading,addRing,setScale,markers,progress,link,startLesson,toggleBees,near}=ui;
 const done=new Set();
 let round=0;
 const health=()=>s.health;
 const make=(cls,parent,tag='div')=>{
   const el=document.createElement(tag);el.className=cls;parent.append(el);return el;
 };
 function update(reset=true,focus){
   refresh(focus,reset);
   if(!focus)reading.scrollTop=0;
   showModel();
 }
 function clearLens(){
   s.pest=null;s.cell=-1;s.spot=null;s.focus=false;s.pickedWorker=undefined;
 }
 // A visit belongs to the box. Each top bar gets one stable sample and
 // one observation. Only the frame in hand needs an actual canvas.
 let visit=practiceHive(s.seed);
 function newBox(){
   const last=visit.find(f=>f.index)?.index;
   visit=practiceHive(Math.floor(Math.random()*4294967296),last);
   s.guided=false;
   ui.lid();
 }
 function unopened(after=-1){
   for(let n=1;n<=visit.length;n++){
     const i=(after+n)%visit.length;
     if(visit[i].answer===null)return i;
   }
   return -1;
 }
 function box(preferred=unopened(),redraw=true){
   const frame=preferred<0?0:preferred;
   choose(visit[frame].index,true);
   s.frame=frame;
   s.health.visit=visit;
   if(redraw)update();
 }
 function chooseBar(bar){
   if(!Number.isInteger(bar)||bar<0||bar>=visit.length)return;
   const item=visit[bar];
   choose(item.index,true);
   const h=health();
   h.visit=visit;h.guess=item.answer;
   s.study=healthFrame(item.index,item.seed);
   s.comb=s.study.art;s.step=5;s.frame=bar;h.mode='scan';update();
 }
 function report(){
   box(0,false);health().mode='report';update();
 }
 function recordProgress(){
   const n=visit.filter(item=>item.answer!==null).length;
   ui.visited(visit,n);
 }
 function rackPanel(opts,next,extra){
   const i=unopened(),complete=i<0;
   announce('Choose a brood frame',
     complete?'You’ve looked at all eight frames. Pull one again to check your observations, or see your notes.':
     'Tap a wooden bar or pick a number below. Look for a pattern in the brood and choose the closest match. A check mark means you’ve recorded that frame.',
     'This is a practice hive. The signs repeat across some frames. A real colony needs a closer assessment.');
   const row=make('frameRack boxFrames',opts);
   row.setAttribute('role','group');row.setAttribute('aria-label','Choose one of eight frames');
   visit.forEach((item,j)=>{
     const seen=item.answer!==null;
     const b=action(String(j+1),()=>chooseBar(j));
     b.setAttribute('aria-label','Frame '+(j+1)+(seen?', recorded':''));
     if(seen)b.className='recorded';
     row.append(b);
   });
   marker('Pull frame '+(s.frame+1),()=>chooseBar(s.frame));
   label(next,complete?'See my notes →':'Pull frame '+(s.frame+1)+' →');
   extra.append(action('Study brood signs',()=>startLesson('health')),action('Pest check',()=>startLesson('pests')));
   return 'Tap a top bar';
 }
 function reportPanel(opts,next,extra){
   const correct=visit.filter(o=>o.index===o.answer).length;
   const spots=visit.map((o,i)=>o.index?i+1:null).filter(Boolean);
   const problem=frames[visit[spots[0]-1].index];
   announce('Your inspection notes',correct+' of 8 matches. Frames '+spots.slice(0,-1).join(', ')+' and '+spots.at(-1)+' showed '+problem.label.toLowerCase()+'. The other frames looked healthy.',
     problem.name+' was the example in this simulation. '+problem.caution);
   const list=make('boxReport',opts);
   visit.forEach((o,i)=>{
     const ok=o.index===o.answer;
     const b=action((i+1)+' · '+frames[o.index].name,()=>chooseBar(i));
     b.className=ok?'matched':'review';
     b.setAttribute('aria-label','Review frame '+(i+1)+', '+frames[o.index].name+(ok?', correct':', compare again'));
     list.append(b);
   });
   label(next,'New inspection →');
   extra.append(action('Back to the box',()=>box()),action('Check for Varroa',()=>startLesson('mites')));
   return 'Select a frame to review';
 }
 function choose(index=1,blind=false){
   s.health={index,blind,guess:null,reference:false,chosen:null,mode:'rack',
     sample:-1,checked:new Set(),found:false,bee:-1,tip:''};
   clearLens();s.bareComb=false;s.step=3;s.frame=blind?Math.floor(Math.random()*8):index===workerIndex?3:2+index;
   s.study=null;s.comb=ui.original;
 }
 function rack(index=health().index,blind=false){
   choose(index,blind);
   history.replaceState(null,'',index===workerIndex?'#mites':'#health');
   update();
 }
 function surprise(){
   const left=frames.map((_,i)=>i).filter(i=>!done.has(i));
   const pool=left.length?left:frames.map((_,i)=>i);
   rack(pool[Math.floor(Math.random()*pool.length)],true);
 }
 function pull(bar=s.frame){
   const h=health();
   if(h.visit){chooseBar(bar);return;}
   s.study=healthFrame(h.index,s.seed+371*++round);s.comb=s.study.art;
   s.frame=bar;s.step=5;h.mode='scan';update();
 }
 function whole(){
   const h=health();
   h.mode='scan';h.reference=false;h.chosen=null;h.tip='';h.sample=-1;
   clearLens();s.comb=s.study.art;update();
 }
 function cell(o,reframe=true){
   const h=health();
   h.chosen=o;h.mode='cell';h.tip='';
   s.spot={x:o.u,y:o.v};s.cell=s.comb.spots[o.number].what;
   s.pickedWorker=undefined;s.focus=true;
   update(reframe);
 }
 function nextClue(){
   const h=health();h.reference=false;s.comb=s.study.art;
   h.sample=(h.sample+1)%s.study.samples.length;cell(s.study.samples[h.sample]);
 }
 function compare(){
   const h=health();
   h.reference=!h.reference;s.comb=h.reference?s.study.reference():s.study.art;
   s.cell=s.comb.spots[h.chosen.number].what;update(false);
 }
 function openWorker(i){
   const h=health();
   h.bee=i;h.mode='worker';h.tip='';clearLens();
   s.pest={mode:'worker',index:0,infested:!!s.study.bees[i].carriesMite,turned:false,part:-1,highlight:false};
   update();
 }
 function turn(){
   const p=s.pest,h=health();
   p.turned=!p.turned;p.highlight=false;h.tip='';
   if(p.turned)h.checked.add(h.bee);
   update();
 }
 function highlight(){
   const h=health(),p=s.pest;
   p.turned=true;h.checked.add(h.bee);
   if(p.infested){
     p.highlight=true;h.found=true;done.add(workerIndex);h.tip='';
   }else h.tip='There’s no visible mite on this worker in the model. Try another bee.';
   update();
 }
 function showMite(){
   const h=health(),i=s.study.bees.findIndex(b=>b.carriesMite);
   if(i===-1)return;
   h.bee=i;h.mode='worker';clearLens();
   s.pest={mode:'worker',index:0,infested:true,turned:true,part:-1,highlight:true};
   highlight();
 }
 function advance(){
   const h=health();
   if(h.mode==='report'){newBox();return;}
   if(h.mode==='rack'){
     if(h.visit&&unopened()<0)report();else pull();
     return;
   }
   if(h.index===workerIndex){
     if(h.found){choose(workerIndex);pull();return;}
     if(h.mode==='worker'&&!s.pest.turned){turn();return;}
     const bees=s.study.bees;
     const next=bees.map((b,i)=>(i+h.bee+1)%bees.length).find(i=>!h.checked.has(i));
     if(next===undefined){showMite();return;}
     if(next===h.bee){turn();return;}
     openWorker(next);return;
   }
   if(h.guess===null){nextClue();return;}
   if(h.visit){
     const fresh=unopened(s.frame);
     if(fresh===-1)report();else box(fresh);
     return;
   }
   if(h.blind){surprise();pull();return;}
   rack((h.index+1)%(workerIndex+1));
 }
 function tap(hit){
   const h=health();
   if(h.mode==='rack'||h.mode==='report'){if(hit.action)pull(hit.frame);return;}
   if(h.mode==='worker'){if(hit.pestPart===0)highlight();return;}
   if(h.index===workerIndex){
     const i=hit.bee??(hit.spot?closestWorker(s.study,hit.spot.x,hit.spot.y):-1);
     if(i>=0)openWorker(i);
     else{h.tip='Look for the six workers on the comb. Tap a bee or choose a number below.';update(false);}
     return;
   }
   if(hit.bee!==undefined){
     const b=s.study.bees[hit.bee];
     s.pickedWorker=hit.bee;s.focus=true;s.spot={x:b.u,y:b.v};s.cell=-1;
     h.mode='cell';h.chosen=null;h.tip='That’s a worker. Choose Hide bees to inspect the cell beneath her.';
     h.reference=false;s.comb=s.study.art;update();return;
   }
   if(hit.spot){
     const close=near();
     cell(cellOnFrame(s.study,hit.spot.x,hit.spot.y,!close&&!h.reference),!close);
   }
 }
 function ringIfNeeded(){
   if(s.spot||s.pest?.highlight)addRing();
 }
 function roster(opts){
   const h=health(),row=make('frameRack workerList',opts);
   row.setAttribute('role','group');row.setAttribute('aria-label','Six workers on this frame');
   s.study.bees.forEach((b,i)=>{
     const found=h.found&&b.carriesMite,checked=h.checked.has(i);
     const name=(found?'◆ ':checked?'✓ ':'')+(i+1);
     const button=action(name,()=>openWorker(i),h.mode==='worker'&&i===h.bee);
     button.setAttribute('aria-label','Worker '+(i+1)+(found?', mite found':checked?', underside viewed':''));
     row.append(button);
   });
 }
 function workerPanel(opts,next,extra){
   const h=health(),p=s.pest,scanning=h.mode==='scan',reveal=p?.highlight;
   const rem=s.study.bees.length-h.checked.size;
   if(scanning){
     ui.numberWorkers();
     announce('Where’s the mite?',h.tip||'One of these six workers has a mite tucked under her abdomen. Tap a bee on the frame or pick a number. Turn her over and look between the plates.',
       'This is a practice group. The number of mites here says nothing about a real colony.');
   }else{
     const title=(reveal?'Varroa found':'Worker '+(h.bee+1))+' · '+(p.turned?'Underside':'Back');
     const hint=p.turned?'Look for a flattened reddish brown oval between the bands of her abdomen. Tap it if you see one.':'Her wings and back are easy to see from the comb. Turn her over to check the hidden side.';
     announce(title,reveal?'The ring marks a female Varroa mite tucked between two abdominal plates. From above, the worker’s body hides the mite.':h.tip||hint,
       'A visual check can miss mites. Use a separate mite count to assess a colony.');
     setScale();ringIfNeeded();
   }
   roster(opts);
   const tools=make('fieldTools',opts);
   if(!scanning){
     tools.append(action(p.turned?'View back':'Turn over',turn));
     if(p.turned)tools.append(action(reveal?'Whole bee':'Check this bee',reveal?()=>{p.highlight=false;update();}:highlight));
     tools.append(action('Whole frame',whole));
   }
   if(!scanning&&reveal){
     const info=make('lensReadout',opts);label(make('',info,'strong'),'Varroa destructor');
     info.append('Adult female · about 1.5 mm across and 1.1 mm long. Notice the broad oval shield.');
   }else if(!scanning){
     const seen=make('checkedCount',opts);
     label(seen,h.checked.size+' of 6 undersides viewed');
   }
   if(!reveal)(scanning?tools:extra).append(action(h.found?'Return to mite':'Show mite',showMite));
   (scanning?tools:extra).append(action('Other frames',()=>rack(1)));
   if(reveal)extra.append(action('Study the mite',()=>ui.miteLesson()));
   label(next,h.found?'New group →':scanning&&h.bee<0?'Examine a worker →':p&&!p.turned?'Check underside →':rem?'Next worker →':'Reveal the mite →');
   return scanning?'Tap a worker':reveal?'Female Varroa mite':p.turned?'Tap the mite if you see it':'Check her underside';
 }

 function answer(i){
   const h=health();
   if(h.guess!==null)return;
   h.guess=i;
   if(h.visit)visit[s.frame].answer=i;else done.add(h.index);
   if(h.reference||s.pickedWorker!==undefined||!h.chosen||(!h.chosen.sign&&h.index!==0)||h.index===0&&h.chosen.what!==1){
     h.sample=-1;nextClue();
   }else update(false);
   ui.advance.focus({preventScroll:true});
 }
 function panel(opts,next,extra){
   const h=health(),spec=frames[h.index],worker=h.index===workerIndex,had=h.guess!==null;
   if(h.visit)recordProgress();else progress(done.size,workerIndex+1);
   const badge=make('frameBadge healthBadge',markers);
   label(badge,((h.mode==='rack'||h.mode==='report')?'Brood box':s.pest?'Worker '+(h.bee+1):h.reference?'Healthy example':'Frame '+(s.frame+1))+' · Simulation');
   if(h.visit&&h.mode==='rack')return rackPanel(opts,next,extra);
   if(h.mode==='report')return reportPanel(opts,next,extra);
   if(h.mode==='rack'){
     announce(worker?'Check the workers':h.blind?'Mystery frame':'Brood health',
       worker?'Pull a frame and check six bees for a hidden Varroa mite. You can turn each worker over.':
       h.blind?'I’ve picked a frame for you. Look at the brood and wax caps before you choose a match.':
       'Choose a practice frame, then tap a top bar to pull it. I’ve already removed the covers, honey super and queen excluder.',
       'These are teaching models. Several problems can look alike, so a real colony may need an expert check.');
     const menu=make('caseMenu healthMenu',opts);
     [...frames,{name:'Varroa on bees'}].forEach(({name},i)=>{
       const b=action((done.has(i)?'✓ ':'')+name,()=>rack(i),!h.blind&&h.index===i);
       menu.append(b);
     });
     const tools=make('fieldTools',opts);
     tools.append(action('Mystery frame',surprise,h.blind),action('Pest check',()=>startLesson('pests')));
     marker('Pull frame',advance);label(next,'Pull a frame →');
     if(done.size===workerIndex+1)extra.append(action('Practice again',()=>{done.clear();rack(0);}));
     extra.append(action('Seasonal inspections',()=>startLesson('inspect')));
     return 'Tap a top bar';
   }
   if(worker)return workerPanel(opts,next,extra);
   const cellView=h.mode==='cell',selected=h.chosen;
   const onSign=selected?.sign&&!h.reference;
   const title=had?(h.guess===h.index?'Good eye! ':'')+spec.title:
     h.blind?'What do you notice?':spec.title;
   const finding=onSign?spec.clue:s.pickedWorker!==undefined?h.tip:cellView?cellDetail[s.cell]:
     'Look across the brood first. Tap a cell to inspect it, then choose a match below. You can ask for a clue.';
   announce(title,had?spec.note:finding,
     had?spec.caution:h.blind?'Match the signs on the whole practice frame. A single odd cell can be misleading.':'Which description best fits the brood on this frame?');
   if(cellView){
     ringIfNeeded();
     const note=make('lensReadout',opts);
     const text=s.pickedWorker!==undefined?'Worker bee':h.reference?'Healthy comparison · '+cellLabels[s.cell]:onSign?spec.label:cellLabels[s.cell];
     label(make('',note,'strong'),text);
     if(had)note.append(finding);
   }
   const tools=make('fieldTools',opts);
   if(cellView)tools.append(action('Whole frame',whole));
   tools.append(toggleBees());
   if(selected&&(h.index!==0||h.blind))
     tools.append(action(h.reference?'Back to sample':'Compare healthy',compare,h.reference));
   if(had)tools.append(action('Next clue',nextClue));
   if(!had){
     const answers=make('caseMenu healthAnswers',opts);
     answers.setAttribute('role','group');answers.setAttribute('aria-label',h.blind?'Which case fits?':'Which signs do you see?');
     for(const [i,item] of frames.entries())answers.append(action(h.blind?item.name:item.label,()=>answer(i)));
   }else if(h.guess!==h.index){
     const note=make('lensReadout',opts);
     const missed=frames[h.guess];
     note.append(h.blind?'You chose '+missed.name+'. Look for '+missed.label.toLowerCase()+' in that example.':
       'You chose “'+missed.label+'.” That clue belongs with '+missed.name+'.');
   }
   if(h.visit){
     extra.append(action('Return to box',()=>box(s.frame)));
     if(had)link(extra,'Read more →',spec.link);
   }else{
     extra.append(action('Change frame',()=>rack(h.index,h.blind)));
     if(had){link(extra,'Read more →',spec.link);if(h.index!==workerIndex-1||h.blind)extra.append(action('Check for Varroa',()=>rack(workerIndex)));}
   }
   const proceed=h.visit?(unopened()===-1?'See my notes →':'Choose another frame →'):h.blind?'Another mystery →':h.index===workerIndex-1?'Check for Varroa →':'Next frame →';
   label(next,had?proceed:cellView?'Next clue →':'Show a clue →');
   return h.reference?'Same cell · Healthy example':s.pickedWorker!==undefined?'Worker bee':cellView?'Selected cell · Drag to pan':s.bareComb?'Tap a cell':'Tap a cell or bee';
 }
 function undo(){
   if(health().mode==='rack')return false;
   if(health().visit&&['scan','report'].includes(health().mode))box(s.frame);
   else if(health().mode==='scan')rack(health().index,health().blind);
   else whole();
   return true;
 }
 function hideWorker(){
   if(s.pickedWorker===undefined)return;
   const b=s.study.bees[s.pickedWorker];
   cell(cellOnFrame(s.study,b.u,b.v));
 }
 return {choose,advance,tap,panel,undo,whole,hideWorker,box};
}

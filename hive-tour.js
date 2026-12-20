/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com */
import {cells,combArt,beesOnFrame,clamp} from './hive-art.js';
import {makeFlat} from './hive-flat.js?v=hd2';
import {readHD,bindScreen} from './hive-screen.js?v=hd2';
import {layers,life,stageForDay,clues,newQuiz,answer,nextCell,examples} from './hive-lessons.js?v=hd2';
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
 'There are two wings on each side. Tiny hooks couple the hindwings to the forewings in flight.',
 'Each of her six legs attaches to the thorax. The golden loads are pollen packed into baskets on her hind legs.',
 'This hairy middle section anchors all six legs and four wings. Powerful muscles inside it drive flight.',
 'Wax glands on the underside of a worker’s abdomen produce tiny scales of wax. Workers use the wax to build comb.']},
 {intro:'The queen is the colony’s principal egg layer. Her long abdomen is usually the best clue when you’re searching a frame.',parts:[
 'Her compound eyes are separated, like a worker’s. Compare them with the huge eyes of the drone.',
 'The queen uses her antennae to sense her surroundings as she walks over the comb and checks cells.',
 'She has four wings. On a laying queen, the end of her abdomen usually extends well past her folded wings.',
 'The queen has six legs. She doesn’t have the pollen baskets you saw on the worker’s hind legs.',
 'The thorax is often smoother and more exposed than a worker’s. All four wings attach here.',
 'A laying queen has a long, tapered abdomen containing her ovaries. Follow that outline when you try to find her on the comb.']},
 {intro:'A drone is a male honeybee. Notice his broad build and large eyes. His reproductive role is to mate with a queen.',parts:[
 'A drone’s compound eyes meet at the top of his head. His large eyes help him spot a queen in flight.',
 'A drone’s antennae are sensitive to scent, including signals from a queen. Each has one more segment than a worker’s.',
 'Four wings carry the drone on flights in search of a queen. Compare their reach with his short, broad abdomen.',
 'Drones have six legs, but no pollen baskets. Workers do the pollen gathering.',
 'His broad thorax houses the flight muscles. Compare its width with a worker’s.',
 'The drone’s abdomen has a rounded, blunt end. He has no stinger.']}
];
const names=['The hive','The hive','The hive','The hive','The hive','Read the comb','Anatomy','Find the queen'];
const preferred=window.matchMedia('(prefers-reduced-motion: reduce)');
const sideLessons={layers:0,life:5,quiz:5,sizes:6};
const requested=location.hash.slice(1);
let step=Object.hasOwn(sideLessons,requested)?sideLessons[requested]:starts[Math.max(0,chapters.indexOf(requested))],previousStep=step;
const seed=Math.floor(Math.random()*1000000);
const state={step,hd:readHD(),lesson:'',layer:0,day:1,quiz:null,winter:false,still:preferred.matches,kind:0,cell:-1,spot:null,part:-1,hint:0,found:false,misses:0,feedback:'',seed,bees:beesOnFrame(seed),comb:combArt(),focus:false,frame:3,cursor:-1};
let viewer,flat=false,no3d=false,busy=false,active=true,time=0,last=0,dirty=true,raf=0;
let pin,ring,layerTags=[];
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
function startLesson(key,fromHash=false){
 const returnPoint=fromHash?sideLessons[key]:key==='quiz'?5:step;
 state.lesson=key;state.winter=false;state.step=sideLessons[key];
 state.from=returnPoint;
 state.layer=0;state.day=1;state.cell=-1;state.spot=null;state.focus=key==='quiz';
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
 layerTags=[];
 $('advance').disabled=false;
 step=state.step;
 $('experience').dataset.chapter=chapter();
 $('experience').dataset.lesson=state.lesson;
 for(const b of document.querySelectorAll('[data-chapter]')){
   if(b.dataset.chapter===chapter())b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 $('seasonSwitch').hidden=step>4||!!state.lesson;
 reading.dataset.lesson=state.lesson||chapter();
 for(const b of document.querySelectorAll('[data-season]'))press(b,(b.dataset.season==='winter')===state.winter);
 $('previous').disabled=!step&&!state.winter&&!state.lesson;
 $('previous').setAttribute('aria-label',state.lesson?'Back to walkthrough':'Previous step');
 const opts=$('choices'),next=$('advance'),progress=$('progress');opts.replaceChildren();markers.replaceChildren();pin=ring=null;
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
   const [title,copy,button,tip]=steps[step];announce(title,copy,tip);label(next,button+' →');
   setMarker(pinLabels[step],advance);
   if(step<4)extra.append(action('Explore hive layers',()=>startLesson('layers')));
   else extra.append(action('Worker life cycle',()=>startLesson('life')));
   if(step===4)hint='Tap the comb to inspect it';
 }else if(step===5){
   const selected=cells[state.cell];
   announce(selected?.name || (state.cell===5?'An open cell':'What’s in a cell?'),
    selected?.text || (state.cell===5?'This open cell has no visible egg, larva or cap. Try the cells beside it.':'Tap a cell to identify it, or choose an example below. Tap a bee to see its anatomy.'),
    state.focus?'Drag to pan. Use the reset arrow to see the whole frame.':'Pale caps, brown caps and open cells each tell a different part of the story.');
   cells.forEach((c,i)=>opts.append(action(c.name,()=>chooseCell(i),state.cell===i)));
   if(state.cell<0||state.cell===5)opts.append(action('Show me',()=>chooseCell(0)));
   else opts.append(action(state.focus?'Full frame':'Show me',()=>chooseCell(state.cell,!state.focus)));
   if(selected||state.spot){ring=document.createElement('div');ring.className='ring';markers.append(ring);}
   extra.append(action('Worker life cycle',()=>startLesson('life')),action('Cell challenge',()=>startLesson('quiz')));
   label(next,'Meet the bees →');hint=state.focus?'Drag to pan · Tap a cell':'Tap a cell or bee · Pinch to zoom';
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
   hint=found?'Queen marked in gold':state.cursor!==-1?'Arrows to choose · Enter to guess':'Tap the queen · Pinch to zoom';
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
 if(r.top < -10 || r.top > 115) shell.scrollIntoView({block:'start'});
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
 previousStep=step;state.lesson='';state.step=clamp(n,0,7);state.winter=false;state.focus=false;
 if(state.step===5){state.cell=-1;state.spot=null;}
 if(state.step===7){state.hint=0;state.found=false;state.feedback='';state.misses=0;state.cursor=-1;}
 refresh(null,true);
 if(!fromHash)history.replaceState(null,'','#'+chapter());
 // Keep the model in view after advancing from a panel below it on phones.
 const r=stage.getBoundingClientRect();
 if(!fromHash&&!screen.isOpen()&&(r.top< -10||r.bottom>innerHeight+24||innerWidth<=825))shell.scrollIntoView({block:'start'});
 reading.scrollTop=0;
 if(state.step===6&&state.part!==-1)revealNote();
}
function season(winter){state.winter=winter;state.step=0;state.lesson='';refresh(null,true);showModel();reading.scrollTop=0;}
function advance(){
 if(state.lesson){advanceLesson();return;}
 if(state.winter){season(false);return;}
 go(step===7?0:step+1);
}
function chooseCell(index,focus=true,spot=null){
 state.cell=index;state.spot=spot;state.focus=focus&&index<5;
 refresh(index<5?cells[index].name:null,!spot);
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
   if(state.lesson==='layers'&&hit.layer!==undefined)chooseLayer(hit.layer);
   if(state.lesson==='sizes'&&hit.kind!==undefined){state.kind=hit.kind;refresh(castes[hit.kind]);reading.scrollTop=0;}
   return;
 }
 if(step<5){
   if(step===3&&hit.frame!==undefined)state.frame=hit.frame;
   if(hit.action)advance();
 }else if(step===5){
   if(hit.bee!==undefined){state.kind=hit.bee===0?1:0;state.part=-1;go(6);}
   else if(hit.cell!==undefined)chooseCell(hit.cell,false,hit.spot);
 }else if(step===6&&hit.part!==undefined)choosePart(hit.part);
 else if(step===7&&!state.found){
   state.cursor=-1;
   if(hit.bee===0){state.found=true;state.feedback='You spotted her in '+(state.misses+1)+' '+(state.misses===0?'try':'tries')+'. Try a new frame to practice again.';}
   else if(hit.bee!==undefined){state.misses++;state.feedback='That’s a worker. Look for a longer body and a smooth, copper-colored abdomen.';}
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
 if(!pin&&!ring)return;
 const target=viewer.marker(time);
 if(!target)return;
 const x=target.x,y=target.y,w=stage.clientWidth,h=stage.clientHeight;
 if(pin){
   pin.hidden=x<0||y<0||x>w||y>h;
   pin.style.left=x+'px';pin.style.top=y+'px';
   const badge=pin.firstChild;
   const half=pin.half??(pin.half=badge.offsetWidth/2+6);
   badge.style.marginLeft=(clamp(x,half,w-half)-x)+'px';
   pin.classList.toggle('below',y<86);
 }
 if(ring){
   ring.style.left=x+'px';ring.style.top=y+'px';
   ring.style.width=ring.style.height=Math.max(22,target.size||35)+'px';
 }
}
function resize(){
 if(!viewer||!stage.clientWidth||!stage.clientHeight)return;
 viewer.resize(stage.clientWidth,stage.clientHeight);
 if(step===6&&!state.lesson&&state.part>=0)revealNote();
 dirty=true;request();
}
function request(){if(!raf&&active&&!document.hidden&&viewer)raf=requestAnimationFrame(loop);}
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
 if(moving||(!state.still&&!flat&&!state.winter&&(!state.lesson||state.lesson==='quiz')))request();
}
function kick(){dirty=true;request();}
const touches=new Map();let past=null,gesture=false;
function distance(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y);}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!viewer)return;
 canvas.setPointerCapture(e.pointerId);
 if(!touches.size)gesture=false;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
 if(touches.size>1){gesture=true;past=distance();}
});
canvas.addEventListener('pointermove',e=>{
 const t=touches.get(e.pointerId);if(!t||!viewer)return;
 const dx=e.clientX-t.x,dy=e.clientY-t.y;t.x=e.clientX;t.y=e.clientY;
 if(touches.size>1){const d=distance();if(past>4&&d>4)viewer.zoom(d/past);past=d;}
 else{if(Math.hypot(t.x-t.x0,t.y-t.y0)>5)gesture=true;if(gesture)viewer.drag(dx,dy);}
 kick();
});
function release(e){
 const t=touches.get(e.pointerId);if(!t)return;
 touches.delete(e.pointerId);
 if(!gesture&&e.type==='pointerup'&&viewer){
   const r=canvas.getBoundingClientRect();
   tap(viewer.hit(e.clientX-r.left,e.clientY-r.top,time));
 }
 if(touches.size<2)past=null;
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,release);
canvas.addEventListener('wheel',e=>{
 if(!viewer||!(e.ctrlKey||e.metaKey))return;
 e.preventDefault();viewer.zoom(Math.exp(-e.deltaY*.004));kick();
},{passive:false});
canvas.addEventListener('keydown',e=>{
 if(!viewer||e.ctrlKey||e.altKey||e.metaKey)return;
 const keys={ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]};
 if(step===7&&!state.found&&keys[e.key]){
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
 else if(e.key==='Enter'&&step<5&&!state.lesson)advance();
 else return;
 e.preventDefault();kick();
});
$('zoomIn').onclick=()=>{viewer?.zoom(1.3);kick();};
$('zoomOut').onclick=()=>{viewer?.zoom(1/1.3);kick();};
$('resetCamera').onclick=()=>{
 state.focus=state.lesson==='quiz'&&!state.quiz.finished;
 if(step===6)state.part=-1;
 viewer?.reset();refresh(null,true);
};
$('still').checked=state.still;
$('still').onchange=e=>{state.still=e.target.checked;kick();};
$('previous').onclick=()=>state.lesson?backToTour():state.winter?season(false):go(step-1);
$('advance').onclick=advance;
document.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>season(b.dataset.season==='winter'));
document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>go(starts[chapters.indexOf(b.dataset.chapter)]));
window.addEventListener('hashchange',()=>{
 const key=location.hash.slice(1),i=chapters.indexOf(key);
 if(Object.hasOwn(sideLessons,key))startLesson(key,true);
 else if(i!==-1||!key)go(starts[Math.max(0,i)],true);
});
document.addEventListener('visibilitychange',request);
new ResizeObserver(resize).observe(stage);
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active){kick();}}).observe(stage);
let model3D,modelFlat;
async function switchRenderer(useFlat){
 if(busy)return;busy=true;
 try{
   if(!useFlat){
     if(!model3D){
       if(!window.WebGL2RenderingContext)throw new Error('WebGL2 unavailable');
       const {make3D}=await import('./hive-model.js?v=hd2');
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

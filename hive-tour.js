/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com */
import {cells,combArt,beesOnFrame,clamp} from './hive-art.js';
import {makeFlat} from './hive-flat.js';
const $=id=>document.getElementById(id);
const stage=$('viewport'), canvas=$('model'), markers=$('hotspots');
const chapters=['hive','comb','anatomy','queen'];
const starts=[0,4,5,6], castes=['Worker','Queen','Drone'];
const steps=[
  ['At the entrance','Watch the bees come and go. The landing board leads to the entrance. I’ll start at the top of this eight-frame Langstroth hive and work down to the brood nest.','Lift the lid','The metal cap sheds rain. Underneath is a second, thinner cover.'],
  ['Under the lid','The inner cover sits just over the frames. That opening in the middle gives bees a passage through the board. Let’s set both covers and the top box aside.','Lift the honey super','The upper box is a honey super. It gives the colony more space to store honey during a nectar flow.'],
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
const names=['The hive','The hive','The hive','The hive','Read the comb','Anatomy','Find the queen'];
const preferred=window.matchMedia('(prefers-reduced-motion: reduce)');
const requested=location.hash.slice(1);
let step=starts[Math.max(0,chapters.indexOf(requested))],previousStep=step;
const seed=Math.floor(Math.random()*1000000);
const state={step,winter:false,still:preferred.matches,kind:0,cell:-1,spot:null,part:-1,hint:0,found:false,misses:0,feedback:'',seed,bees:beesOnFrame(seed),comb:combArt(),focus:false,frame:3,cursor:-1};
let viewer,flat=false,no3d=false,busy=false,active=true,time=0,last=0,dirty=true,raf=0;
let pin,ring;
const chapter=()=>step<4?'hive':chapters[step-3];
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
 pin=action('',onClick);pin.className='pin';pin.setAttribute('aria-label',step===5?'Clear '+text+' label':text);pin.tabIndex=-1;
 const tag=document.createElement('span');tag.textContent=text;pin.append(tag);markers.append(pin);
}
function drawGuide(focusKey){
 step=state.step;
 $('experience').dataset.chapter=chapter();
 for(const b of document.querySelectorAll('[data-chapter]')){
   if(b.dataset.chapter===chapter())b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 $('seasonSwitch').hidden=step>3;
 for(const b of document.querySelectorAll('[data-season]'))press(b,(b.dataset.season==='winter')===state.winter);
 $('previous').disabled=!step&&!state.winter;
 const opts=$('choices'),next=$('advance'),progress=$('progress');opts.replaceChildren();markers.replaceChildren();pin=ring=null;
 const titles=state.winter?['Seasonal view','Winter']:step<4?[names[step], '0'+(step+1)+' / 04']:[names[step], {4:'01 / 03',5:'02 / 03',6:'03 / 03'}[step]];
 label($('stageLabel'),titles[0]);label($('count'),titles[1]);progress.replaceChildren();
 if(!state.winter)for(let j=0;j<(step<4?4:3);j++){
   const meter=document.createElement('i');if(j<=(step<4?step:step-4))meter.className='filled';progress.append(meter);
 }
 const pinLabels=['Lift lid','Lift super','Pull frame','Look closer'];
 let hint=flat?'Use the labels to explore':'Drag to turn · Pinch to zoom';
 if(state.winter){
   announce('A winter cluster','The bees huddle between the frames, using stored honey to fuel the heat they make with their flight muscles. See how the cluster sits close to its food.',
     'This cutaway lets us peek inside without opening a real hive in cold weather. Switch back to summer to inspect a frame.');
   label(next,'Return to summer →');hint='Winter cutaway · Cluster inside';
 }else if(step<4){
   const [title,copy,button,tip]=steps[step];announce(title,copy,tip);label(next,button+' →');
   setMarker(pinLabels[step],advance);
   if(step===3)hint='Tap the comb to inspect it';
 }else if(step===4){
   const selected=cells[state.cell];
   announce(selected?.name || (state.cell===5?'An open cell':'What’s in a cell?'),
    selected?.text || (state.cell===5?'This open cell has no visible egg, larva or cap. Try the cells beside it.':'Tap a cell to identify it, or choose an example below. Tap a bee to see its anatomy.'),
    state.focus?'Drag to pan. Use the reset arrow to see the whole frame.':'Pale caps, brown caps and open cells each tell a different part of the story.');
   cells.forEach((c,i)=>opts.append(action(c.name,()=>chooseCell(i),state.cell===i)));
   if(state.cell<0||state.cell===5)opts.append(action('Show me',()=>chooseCell(0)));
   else opts.append(action(state.focus?'Full frame':'Show me',()=>chooseCell(state.cell,!state.focus)));
   if(selected||state.spot){ring=document.createElement('div');ring.className='ring';markers.append(ring);}
   label(next,'Meet the bees →');hint=state.focus?'Drag to pan · Tap a cell':'Tap a cell or bee · Pinch to zoom';
 }else if(step===5){
   const data=creatures[state.kind];
   announce(castes[state.kind]+(state.kind===2?'':' bee'),data.intro,state.part===-1?'Tap the model or choose a body part. Switch bees to compare the same feature.':parts[state.part]+'. '+data.parts[state.part]);
   const line=document.createElement('div');line.className='chooser';
   castes.forEach((name,i)=>{
     const b=action(name,()=>{state.kind=i;refresh(name,true);},state.kind===i);
     const img=new Image();img.src='guide-art/'+name.toLowerCase()+'.webp';img.alt='';b.prepend(img);line.append(b);
   });
   opts.append(line);
   parts.forEach((name,i)=>opts.append(action(name,()=>choosePart(i),state.part===i)));
   if(state.part!==-1)setMarker(parts[state.part],()=>choosePart(-1));
   label(next,'Find the queen →');hint=flat?'Choose a bee or body part':'Drag to turn · Tap a body part';
 }else{
   const found=state.found;
   announce(found?(state.hint===2?'There she is!':'You found her!'):'Where’s the queen?',
     found?'Look at the long, tapered abdomen reaching past her wings. That’s the clue to look for on your next frame.':'One queen is walking among the workers. Tap her on the frame. Try looking for a longer abdomen that extends beyond the wings.',
     state.feedback||(state.hint?'She’s in the '+(state.bees[0].v<.5?'upper':'lower')+' '+(state.bees[0].u<.5?'left':'right')+' part of the comb.':'You can zoom in and drag the frame. Take as long as you like.'));
   if(found){
     ring=document.createElement('div');ring.className='ring';markers.append(ring);
     opts.append(action('New challenge',shuffle),action('Inspect queen',()=>{state.kind=1;state.part=5;go(5);}));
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
 if(focusKey)Array.from(opts.querySelectorAll('button')).find(b=>b.textContent===focusKey)?.focus({preventScroll:true});
 canvas.setAttribute('aria-label',step===6?'Find the queen. Use arrow keys to select a bee and Enter to guess. Use plus and minus to zoom.':'Drag to explore or use arrow keys. Pinch or use plus and minus to zoom. All tour stops are also available in the text controls.');
 label($('viewHint'),hint);dirty=true;
}
function showModel(){
 if(!window.matchMedia('(max-width:825px)').matches)return;
 const r=stage.getBoundingClientRect();
 if(r.top < -10 || r.top > 72) $('experience').scrollIntoView({block:'start'});
}
function refresh(focusKey,reset=false){
 drawGuide(focusKey);
 viewer?.update(previousStep,reset);previousStep=step;
 if(focusKey)showModel();
 request();
}
function go(n,fromHash=false){
 previousStep=step;state.step=clamp(n,0,6);state.winter=false;state.focus=false;
 if(state.step===4){state.cell=-1;state.spot=null;}
 if(state.step===6){state.hint=0;state.found=false;state.feedback='';state.misses=0;state.cursor=-1;}
 refresh(null,true);
 if(!fromHash)history.replaceState(null,'','#'+chapter());
 // Keep the model in view after advancing from a panel below it on phones.
 const r=stage.getBoundingClientRect();
 if(!fromHash&&(r.top< -10||r.bottom>innerHeight+24||innerWidth<=825))$('experience').scrollIntoView({block:'start'});
 if(matchMedia('(max-height:520px) and (min-width:700px)').matches)document.querySelector('.guidePanel').scrollTop=0;
}
function season(winter){state.winter=winter;state.step=0;refresh(null,true);showModel();}
function advance(){if(state.winter){season(false);return;}go(step===6?0:step+1);}
function chooseCell(index,focus=true,spot=null){
 state.cell=index;state.spot=spot;state.focus=focus&&index<5;
 refresh(index<5?cells[index].name:null,!spot);
 showModel();
}
function choosePart(i){state.part=i;refresh(parts[i],true);showModel();}
function shuffle(){
 state.seed+=37;state.bees=beesOnFrame(state.seed);go(6);
}
function tap(hit){
 if(!hit||state.winter||busy)return;
 if(step<4){
   if(hit.frame!==undefined)state.frame=hit.frame;
   if(hit.action)advance();
 }else if(step===4){
   if(hit.bee!==undefined){state.kind=hit.bee===0?1:0;state.part=-1;go(5);}
   else if(hit.cell!==undefined)chooseCell(hit.cell,false,hit.spot);
 }else if(step===5&&hit.part!==undefined)choosePart(hit.part);
 else if(step===6&&!state.found){
   state.cursor=-1;
   if(hit.bee===0){state.found=true;state.feedback='You spotted her in '+(state.misses+1)+' '+(state.misses===0?'try':'tries')+'. Try a new frame to practice again.';}
   else if(hit.bee!==undefined){state.misses++;state.feedback='That’s a worker. Look for a longer body and a smooth, copper-colored abdomen.';}
   else state.feedback='Look for a bee on the comb. You can zoom in for a closer look.';
   refresh();showModel();
 }
}
function drawMarkers(){
 if(!viewer||(!pin&&!ring))return;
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
 if(!viewer)return;
 viewer.resize(stage.clientWidth,stage.clientHeight);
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
 if(moving||(!state.still&&!flat&&!state.winter))request();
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
 if(step===6&&!state.found&&keys[e.key]){
   const total=state.bees.length;
   if(state.cursor===-1)state.cursor=state.seed%total;
   else state.cursor=(state.cursor+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+total)%total;
   viewer.reset();drawGuide();
 }
 else if(step===6&&e.key==='Enter'&&state.cursor!==-1)tap({bee:state.cursor});
 else if(keys[e.key])viewer.drag(...keys[e.key]);
 else if(e.key==='+'||e.key==='=')viewer.zoom(1.2);
 else if(e.key==='-')viewer.zoom(1/1.2);
 else if(e.key==='Home')viewer.reset();
 else if(e.key==='Enter'&&step<4)advance();
 else return;
 e.preventDefault();kick();
});
$('zoomIn').onclick=()=>{viewer?.zoom(1.3);kick();};
$('zoomOut').onclick=()=>{viewer?.zoom(1/1.3);kick();};
$('resetCamera').onclick=()=>{state.focus=false;viewer?.reset();drawGuide();kick();};
$('still').checked=state.still;
$('still').onchange=e=>{state.still=e.target.checked;kick();};
$('previous').onclick=()=>state.winter?season(false):go(step-1);
$('advance').onclick=advance;
document.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>season(b.dataset.season==='winter'));
document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>go(starts[chapters.indexOf(b.dataset.chapter)]));
window.addEventListener('hashchange',()=>{const i=chapters.indexOf(location.hash.slice(1));if(i!==-1)go(starts[i],true);});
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
       const {make3D}=await import('./hive-model.js?v=1');
       model3D=make3D(canvas,$('meadow'),state);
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
 label($('displayMode'),flat?'2D guide · Details enlarged for learning':'3D model · Details enlarged for learning');
 resize();refresh(null,true);
 $('loading').hidden=true;busy=false;
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();no3d=true;switchRenderer(true);});
$('flatToggle').onclick=()=>switchRenderer(!flat);
drawGuide();
switchRenderer(false);

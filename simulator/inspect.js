import {esc,icon,button,row,hint,tag,hiveName} from './ui.js?v=1-3';
import {clamp,hive,sky} from './core.js?v=1-3';
import {entrance,smokeState} from './colony.js?v=1-3';
import {frameGrip} from './lift-control.js?v=1-3';
import {illustrated,species,frameData,cellNames,cellInfo} from './observations.js?v=1-3';

const title=['Entrance','Open hive','Frame'];
const act=(k,text,cls='',extra='')=>button('view',text,k,cls,extra);
const description=['Approach from the yard. Choose how to lift the cover.','Set the lid aside, loosen the top bars, then lift one frame.','Tap a bee or cell. Use the pointer to turn the frame, pinch to zoom, or use the buttons.'];
export async function inspect(g,commit,buzz){
  const h=hive(g),w=sky(g),dialog=document.querySelector('#inspect');
  const abort=new AbortController(),signal=abort.signal;
  const boxes={body:'Lower deep',expansion:'Upper deep',super:h.parts.super?.depth==='shallow'?'Shallow super':'Honey super'};
  const s={stage:'closed',layer:'body',subject:null,frame:Math.floor(h.width/2),side:0,width:h.width,spider:h.spider,flight:w.flight,rim:false,replay:0,hunt:h.prey.find(p=>p[0]===g.day)?.[1]||'',
    pull:0,ready:false,cover:0,startPull:0,zoom:1,pitch:0,yaw:0,x:0,y:0,motion:g.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches};
  let camera=null,frame=null,scene,marks=[],dirty=true,last=0,request=0,closing=false,pan=false,
    minutes=0,lifts=0,rough=false,smoke=0,lastSmoke=0,tool=false,spiderChoice='',message=entrance(h,w),recordFailed=false;
  const seen=new Set(),faces=new Set();
  let sketch=null,centralSeen=false,storageOnly=true,upperSeen=false;
  const layers=new Set();
  dialog.innerHTML=`<div class="visit"><div class="visitHead"><div><p class="kicker">${hiveName(h.name)} • ${w.temp}°F • ${w.name}</p><h2 id="viewTitle">At the entrance</h2></div><span id="elapsed"></span>${act('finish',icon('close')+'<span>End visit</span>','close')}</div>
  <div class="visitBody"><div class="stage"><canvas tabindex="0" aria-label="Hive model. Arrow keys turn. Plus and minus zoom. F flips the frame. R resets the view."></canvas><div class="modelStatus">Opening field kit…</div><div class="ruler"></div><div class="smoke" aria-hidden="true"></div>
  <div class="orbit">${act('left','↶','', 'aria-label="Turn left"')}${act('right','↷','','aria-label="Turn right"')}${act('out',icon('minus'),'','aria-label="Zoom out"')}${act('in',icon('plus'),'','aria-label="Zoom in"')}${act('pan','Pan')}${act('reset','Reset')}</div></div>
  <section class="visitPanel"><div id="viewTools"></div><div id="viewNote" role="status"></div></section></div></div>`;
  const $=v=>dialog.querySelector(v);
  let canvas=$('canvas');
  dialog.showModal();document.body.classList.add('modal');
  let preview=null;
  const placeGrip=frameGrip($('.stage'),s,signal,{
    move(progress){
      if(progress>0&&!preview){
        preview=frameData(g,h,s.frame,0,s.layer);scene?.showPull?.(preview);
      }
      s.pull=progress;dirty=true;
    },
    lift(){action('lift')},
    cancel(){inform('Frame seated. Drag farther or tap the arrow to lift gently.')}
  });
  function refresh(){
    const index=['closed','open','frame'].indexOf(s.stage);
    const lab=s.subject!==null,effect=smokeState(smoke,minutes-lastSmoke);
    s.ready=tool&&index===1&&!lab&&!s.rim;s.cover=effect.cover;
    if(!s.ready){s.pull=0;placeGrip(null)}
    $('#viewTitle').textContent=lab?species[s.subject].name:s.stage==='frame'?`Frame ${s.frame} • face ${s.side?'B':'A'}`:title[index];
    $('#elapsed').innerHTML=tag(minutes+' min • '+(rough||smoke===3?'Agitated':minutes>23?'Restless':'Calm'),rough||smoke===3?'warn':'');
    $('[data-key="pan"]').classList.toggle('active',pan);
    let html='';
    if(lab){
      const a=species[s.subject];
      html=act('back',icon('back')+'Return to '+(s.stage==='frame'?'frame':'hive'),'primary')+`<p class="kicker">Field guide</p><h3>${esc(a.name)}</h3><p>${esc(a.size)}</p><p><strong>${esc(a.features)}</strong></p><p>${esc(a.body)}</p>`;
      if(s.subject===5&&h.spider){
        const prey=h.prey.filter(p=>p[0]>g.day-30);
        html+=hint('Past 30 game days here • '+prey.filter(p=>p[1]==='bee').length+' bees and '+prey.filter(p=>p[1]==='fly').length+' flies.')+row(act('leave','Leave it'),act('move','Relocate'),act('remove','Remove','danger'));
      }
    }else{
      html=`<p class="kicker">Step ${index+1} / 3</p><p>${description[index]}</p>`;
      if(!index)html+=row(act('open','Lift lid gently','primary'),act('quick','Pull quickly','quiet'))+
        hint((g.gear.suit?'Suit, veil & gloves':'Veil & jacket')+' • '+(g.gear.rest?'frame rest':'clean lid stand')+' • hive tool ready.');
      if(index===1){
        if(s.spider){
          html+=row(act('species5','Little visitor under the lid','visitor'),
            scene?.mode.startsWith('3D')?act('watch',s.rim?'Back to hive':s.motion&&s.hunt?'Replay today’s catch':'Watch the rim','small'):'');
          if(s.rim)html+=row(act(s.hunt==='bee'?'species3':'species7',s.hunt==='bee'?'Study worker':'Study fly','small'),s.motion?act('replay','Replay','small'):'');
        }
        if(h.parts.super||h.parts.expansion)html+=row(...Object.keys(boxes).filter(k=>h.parts[k]).map(k=>act('box-'+k,boxes[k],s.layer===k?'active small':'small')));
        html+=`<div class="frames" aria-label="Choose a frame">${Array.from({length:h.width},(_,i)=>act('frame'+(i+1),i+1,i+1===s.frame?'active':'',`aria-label="Frame ${i+1}"`)).join('')}</div>`;
        html+=row(!tool?act('tool','Loosen with hive tool','primary'):act('lift','Lift frame '+s.frame,'primary'),act('yank','Force it','quiet'));
        if(tool&&!s.rim)html+=hint('Drag the gold arrow up or tap it. The Lift button is equally gentle. There is no timer.');
        html+=act('finish','Replace lid & record','wide');
      }
      if(index===2){
        const present=[...frame.pests.map(p=>p.index),...(frame.queen?[4]:[]),3];
        const wood=h.parts[s.layer==='body'?'frames':s.layer];
        if(wood?.drawn!==undefined)html+=hint(wood.drawn+'% of the new comb is drawn. '+(wood.drawn<100?'Building wax takes time and a good flow.':'These frames can carry a full load.'));
        html+=tag(boxes[s.layer])+(frame.upper?hint('Brood on a honey frame. Leave the two center frames for the bees.',true):'');
        html+=row(act('flip',icon('flip')+'Flip frame','primary'),act('return','Set frame back'));
        html+=`<p class="kicker">Look closer</p>`+row(...present.map(i=>act('species'+i,species[i].name,'small')));
        if(frame.cup)html+=act('cup',esc(frame.cup.kind),'visitor');
        const cells=[...new Set(frame.comb.spots.map(x=>x.what))].sort();
        html+=`<div class="cellList">${cells.map(i=>act('cell'+i,`<i class="swatch c${i}"></i>${cellNames[i]}`,'plain')).join('')}</div>`;
        html+=act('finish','Return frame & close hive','wide');
      }
      html+=`<div class="tools">${act('smoke','Smoker • '+smoke+'/3','small',smoke>=Math.min(3,g.fuel)?'disabled':'')}${act('study','Study +5 min','small',!index?'disabled':'')}</div>`;
      html+=`<div class="smokerInfo"><span>${!smoke&&!g.fuel?'Empty':effect.label} • ${g.fuel-smoke} fuel left</span><label>Heat <meter min="0" max="1" value="${effect.heat}" high=".85" optimum=".35"></meter></label></div>`;
      if(smoke)html+=hint(smoke===3?'Excess smoke unsettled the colony.':effect.cover?'The effect is temporary. Guards can still respond.':'The smoke has dispersed. Check the guard response.',smoke===3);
      if(!index&&w.temp<50)html+=hint('Chilly day. Consider an outside check only.',true);
    }
    $('#viewTools').innerHTML=(recordFailed?act('discardVisit','Leave unsaved visit','danger'):'')+html;
    $('#viewNote').textContent=message;
    dirty=true;
  }
  function reset(){
    Object.assign(s,{rim:false,zoom:1,pitch:0,yaw:0,x:0,y:0});pan=false;dirty=true;
  }
  function inform(txt){message=txt;$('#viewNote').textContent=txt}
  function zoom(n){s.zoom=clamp(n,.7,s.subject!==null?3.2:s.rim?16:6);dirty=true}
  function turn(dx,dy){
    if(pan){s.x=clamp(s.x+dx,-canvas.clientWidth,canvas.clientWidth);s.y=clamp(s.y+dy,-canvas.clientHeight,canvas.clientHeight)}
    else{
      s.yaw+=dx*.009;s.pitch+=dy*.009;
      if(s.subject===null){s.yaw=clamp(s.yaw,-1.32,1.32);s.pitch=clamp(s.pitch,-1.25,1.25)}
    }
    dirty=true;
  }
  function identify(index){
    if(index===6)return action('cup');
    seen.add(index);
    if(s.subject!==null)return;
    camera={rim:s.rim,zoom:s.zoom,pitch:s.pitch,yaw:s.yaw,x:s.x,y:s.y,pan};
    s.subject=index;reset();message='Drag to rotate the specimen. The scale bar follows magnification.';refresh();
  }
  function back(){
    s.subject=null;Object.assign(s,camera);pan=camera.pan;message='Returned to the same view.';refresh();
  }
  function prepare(){
    frame=preview&&!s.side?preview:frameData(g,h,s.frame,s.side,s.layer);
    preview=null;
    upperSeen||=frame.upper;layers.add(s.layer);centralSeen||=!frame.outside;
    if(s.layer!=='super')storageOnly=false;
    const face=s.frame+'-'+s.side;
    faces.add(face);
    // Keep one 24 × 10 thumbnail from the actual comb the visitor saw.
    if(!sketch||!frame.outside){
      const pixels=Array(240).fill(5);
      for(const p of frame.comb.spots){
        const a=Math.floor(p.u*24),b=Math.floor(p.v*10);
        if(a>=0&&a<24&&b>=0&&b<10)pixels[b*24+a]=p.what;
      }
      sketch={face,pixels:pixels.join(''),layer:s.layer};
    }
    scene?.setFrame(frame);
  }
  async function finish(discard=false){
    if(closing)return;
    closing=true;
    if(!discard&&(s.stage!=='closed'||smoke)){
      try{
        const result=await commit({type:'inspection',minutes:clamp(minutes+2,2,80),frames:lifts,smoke,smokeAge:smoke?Math.max(0,clamp(minutes+2,2,80)-lastSmoke):0,rough,spiderChoice,faces:[...faces],seen:[...seen],sketch,layers:[...layers],centralSeen,storageOnly,upperSeen});
        if(result===false)throw new Error('Visit could not be recorded. Check the save status.');
      }catch(e){
        closing=false;recordFailed=true;inform(e.message+' You can leave without recording this visit.');
        if(!$('[data-key="discardVisit"]'))$('#viewTools').insertAdjacentHTML('afterbegin',act('discardVisit','Leave unsaved visit','danger'));
        return;
      }
    }
    cancelAnimationFrame(request);abort.abort();scene?.dispose();dialog.close();dialog.innerHTML='';document.body.classList.remove('modal');
  }
  function action(key){
    if(closing)return;
    if(key==='finish')return finish();
    if(key==='discardVisit'&&recordFailed)return finish(true);
    if(!scene)return;
    if(preview&&key!=='lift'&&(key.startsWith('box-')||key.startsWith('frame')||['return','reset','yank'].includes(key))){
      preview=null;s.pull=0;scene.showPull?.(null);
    }
    if(key==='back')return back();
    if(key==='reset'){reset();return refresh()}
    if(key==='pan'){pan=!pan;return refresh()}
    if(key==='left'||key==='right'){const was=pan;pan=false;turn(key==='left'?-34:34,0);pan=was;return}
    if(key==='in'||key==='out')return zoom(s.zoom*(key==='in'?1.35:1/1.35));
    if(key==='watch'||key==='replay'){
      if(s.rim&&key==='watch'){reset();message='Back to the whole box.'}
      else{
        reset();s.rim=true;s.replay++;s.pitch=-.37;s.yaw=.24;s.zoom=10;
        message=s.hunt?'Today’s record • one '+(s.hunt==='bee'?'worker':'fly')+' caught. Watching again costs no bees.':'A visitor rests near the rim. No catch recorded today.';
      }
      return refresh();
    }
    if(key==='cup'&&frame?.cup){
      seen.add(6);
      return inform(frame.cup.kind+' • '+(frame.cup.full?(h.queen==='raising'?'A replacement cell among brood can follow a queen loss. Position alone does not settle the reason.':'Developing cells along a crowded lower edge can suggest swarm preparation. Other causes are possible.'):'An empty cup on its own does not predict a swarm.'));
    }
    if(key.startsWith('species'))return identify(+key.slice(7));
    if(key.startsWith('cell')){const n=+key.slice(4);return inform(cellNames[n]+' • '+cellInfo[n])}
    if(['leave','move','remove'].includes(key)){
      spiderChoice=key;s.spider=key==='leave';back();if(!s.spider&&s.rim){reset();refresh()}return inform('Choice noted. It takes effect when you close the hive.');
    }
    if(key==='open'||key==='quick'){
      s.stage='open';rough=key==='quick';minutes+=rough?1:2;message=rough?'The guard buzz rises.':(h.parts.super||h.parts.expansion?'Lid and upper boxes supported on the rest. Choose a box and a numbered bar.':'Lid set on the rest. Pick a numbered bar.');reset();buzz(rough?1:.4);
    }else if(key.startsWith('box-')){
      const layer=key.slice(4);if(!h.parts[layer]||s.layer===layer)return;
      s.layer=layer;tool=false;minutes+=2;reset();
      message=boxes[layer]+' in reach. Other boxes are supported on the rest. Check the bars before lifting.';
    }else if(key.startsWith('frame')){
      s.frame=Number(key.slice(5));message='Selected frame '+s.frame+'.';tool=false;
    }else if(key==='tool'){
      tool=true;minutes++;message='The propolis seal gave way cleanly.';
    }else if(key==='lift'||key==='yank'){
      if(lifts>=20)return inform('Close this visit before lifting any more frames.');
      s.startPull=s.pull;s.stage='frame';s.side=0;rough=rough||key==='yank';reset();lifts++;minutes+=key==='yank'?1:3;
      prepare();message=frame.upper?'A brood patch among honey cells. Examine the middle frames.':s.layer==='super'?'This is the honey super. Compare empty cells to pale caps. Check the brood box for eggs.':'Tap a cell to identify its contents. Look for a patch of young brood.';buzz(rough?1:.35);
    }else if(key==='flip'&&s.stage==='frame'&&s.subject===null){
      s.side=1-s.side;minutes++;prepare();message='Face '+(s.side?'B':'A')+'. Compare the pattern on both sides.';
      if(s.motion&&scene.mode==='Illustrated')canvas.animate([{transform:'perspective(700px) rotateY(85deg)'},{transform:'perspective(700px) rotateY(0)'}],{duration:290,easing:'ease-out'});
    }else if(key==='return'){
      s.stage='open';tool=false;minutes++;reset();message='Frame seated. Choose another or close gently.';
    }else if(key==='study'){
      minutes+=5;message='A longer look costs simulated time. There is no real-world timer.';
    }else if(key==='smoke'&&smoke<Math.min(g.fuel,3)){
      minutes++;smoke++;lastSmoke=Math.min(78,minutes);message=smoke===3?'Too much smoke. Agitation is rising.':'Smoke drifts away. Defenses can still rise.';
      if(s.motion)$('.smoke').animate([{opacity:.6,transform:'translateY(0)'},{opacity:0,transform:'translateY(-120px)'}],{duration:1500});
    }
    minutes=Math.min(78,minutes);refresh();
    const next={open:'tool',quick:'tool',tool:'lift',lift:'flip',yank:'flip',return:'tool'}[key];
    if(next)$('[data-key="'+next+'"]')?.focus({preventScroll:true});
  }
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-action="view"]');if(b)action(b.dataset.key)},{signal});
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(s.subject!==null)back();else finish()},{signal});
  const pointers=new Map();let origin=null,dist=0,travel=0;
  function distance(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  function bind(){
    const point=e=>({x:e.clientX,y:e.clientY});
    canvas.addEventListener('pointerdown',e=>{
      if(!scene)return;
      canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));
      if(pointers.size===1){origin=point(e);travel=0}else{dist=distance();travel=22}
    },{signal});
    canvas.addEventListener('pointermove',e=>{
      const old=pointers.get(e.pointerId);if(!old)return;
      const dx=e.clientX-old.x,dy=e.clientY-old.y;travel+=Math.hypot(dx,dy);pointers.set(e.pointerId,point(e));
      if(pointers.size>1){const next=distance();zoom(s.zoom*next/Math.max(1,dist));dist=next;return}
      turn(dx,dy);
    },{signal});
    canvas.addEventListener('pointerup',e=>{
      pointers.delete(e.pointerId);if(!origin||travel>8||s.subject!==null)return;
      const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      const targets=marks.map(p=>({...p,d:Math.hypot(x-p.x,y-p.y)})).filter(p=>p.d<(p.index===3?11:24));
      targets.sort((a,b)=>(a.d+(a.index===3?14:0))-(b.d+(b.index===3?14:0)));
      if(targets.length)return identify(targets[0].index);
      if(s.stage==='frame'){const i=scene.hit(x,y);if(i!==null)action('cell'+i)}
      if(s.stage==='open'){
        const bar=scene.pickBar?.(x,y);if(bar)action('frame'+bar);
      }
      if(s.stage==='closed')action('open');
    },{signal});
    canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId),{signal});
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(s.zoom*Math.exp(-e.deltaY*.0018))},{signal,passive:false});
    canvas.addEventListener('keydown',e=>{
      const d={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowDown:[0,28],ArrowUp:[0,-28]}[e.key];
      if(d){e.preventDefault();turn(...d);return}
      const k={'+':'in','=':'in','-':'out',r:'reset',f:'flip'}[e.key.toLowerCase()];
      if(k){e.preventDefault();action(k)}
    },{signal});
    const resize=new ResizeObserver(()=>dirty=true);resize.observe(canvas);
    signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
  }
  function fallback(){
    if(s.rim)reset();preview=null;s.pull=0;const old=canvas;canvas=old.cloneNode(false);old.replaceWith(canvas);scene=illustrated(canvas);
    if(frame)scene.setFrame(frame);$('.modelStatus').textContent=scene.mode+' • reduced graphics';
  }
  // The scene loads lazily. Leave End visit and the immediate illustrated
  // alternative usable, without displaying a lid control that drops clicks.
  const stage=$('.stage'),orbit=$('.orbit');
  stage.setAttribute('aria-busy','true');orbit.hidden=true;canvas.tabIndex=-1;
  $('#viewNote').textContent=message;
  let timeout;
  try{
    if(g.settings.quality==='flat')scene=illustrated(canvas);
    else{
      $('#viewTools').innerHTML=hint('Loading the 3D model. You can inspect the same hive in the illustrated view.')+
        act('flatNow','Use illustrated view now');
      const skip=new Promise(resolve=>{
        const useFlat=()=>resolve(null);
        $('[data-key="flatNow"]').addEventListener('click',useFlat,{once:true,signal});
        signal.addEventListener('abort',useFlat,{once:true});
        timeout=setTimeout(useFlat,7500);
      });
      const model=await Promise.race([import('./view3d.js?v=1-3'),skip]);
      if(closing)return;
      scene=model?model.threeView(canvas,h,g.settings.quality==='high'||(g.settings.quality==='auto'&&innerWidth>720&&navigator.hardwareConcurrency>=4)):illustrated(canvas);
    }
    $('.modelStatus').textContent=scene.mode;
  }catch{
    if(closing)return;
    fallback();
  }finally{clearTimeout(timeout)}
  if(closing)return;
  stage.removeAttribute('aria-busy');orbit.hidden=false;canvas.tabIndex=0;
  bind();refresh();
  function draw(ms){
    request=requestAnimationFrame(draw);
    if(document.hidden||(!dirty&&(!s.motion||ms-last<1000/26)))return;
    dirty=false;last=ms;
    try{
      const out=scene.draw(s,s.motion?ms*.001:0);marks=out.marks;
      placeGrip(out.grip);
      const mm=s.subject!==null?species[s.subject].scale:(s.zoom>2?10:25);
      const ruler=$('.ruler');ruler.hidden=s.stage!=='frame'&&s.subject===null&&!s.rim;
      const len=mm*out.scale;
      ruler.style.width=Math.min(145,len)+'px';ruler.textContent=(len>145?(mm*145/len).toFixed(1):mm)+' mm';
      const key=marks.find(p=>p.index===5||p.index===0);
      if(key&&s.subject===null){
        let target=$('.spot');
        if(!target){target=document.createElement('button');target.className='spot';target.dataset.action='view';$('.stage').append(target)}
        target.classList.toggle('rim',s.rim);target.dataset.key='species'+key.index;target.setAttribute('aria-label','Magnify '+species[key.index].name);
        target.style.left=key.x+'px';target.style.top=key.y+'px';
      }else $('.spot')?.remove();
    }catch(e){
      if(scene.mode!=='Illustrated'){scene.dispose();fallback();bind();dirty=true;inform('Illustrated mode is active. The same frame findings remain available.')}
      else{cancelAnimationFrame(request);inform('View unavailable. Close the visit and try again.')}
    }
  }
  request=requestAnimationFrame(draw);
}

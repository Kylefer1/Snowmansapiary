import {diagramView} from './gate-plate.js?v=1-24-0';
import {lenses,showSpecimen,studyFrame,referenceCamera} from './gate-lens.js?v=1-24-0';
import {clamp} from './core.js?v=1-24-0';
import {visitorNames,watchReport} from './gate-ecology.js?v=1-24-0';
import {setObservation} from './gate-ui.js?v=1-24-0-q2';
import {activity,evidenceFor,lessons} from './gate-traffic.js?v=1-24-0';
import {framing,marksFor,defaultCamera,focusGate,adjust} from './gate-stage.js?v=1-24-0';
import {flatEntrance} from './gate-flat.js?v=1-24-0';

// All view state lives outside the campaign. On lost context or slow loading,
// the illustration is fully operable with the same notes, time and targets.
export function mountGate(g,h,u,setQuality){
  const stage=document.querySelector('#gateStage'),panel=stage.closest('.gateDesk');
  const readout=panel.querySelector('#gateReadout'),targetLayer=stage.querySelector('#gateTargets');
  const scale=stage.querySelector('.gateScale'),scaleBar=scale.querySelector('i'),scaleText=scale.querySelector('span');
  const liveNote=panel.closest('.gateGrid').querySelector('.gateCareNote');
  const label=stage.querySelector('.gateMode'),demo=stage.querySelector('.gateDemo'),weather=stage.querySelector('.gateWeather');
  const practice=panel.querySelector('#gatePractice')||panel.querySelector('.gateDesk details'),studyLabel=stage.querySelector('.gateTitle');
  const stop=panel.querySelector('[data-key="pause"][data-action="camera"]');
  const current=watchReport(g,h),motion=g.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const identity=[u.slot,h.id,g.seed,g.day].join('-');
  if(u.gate?.identity!==identity)u.gate={...defaultCamera,identity,time:1.244,paused:!motion,lesson:'today'};
  const s=u.gate,pressed=new Map(),events=new AbortController();
  let heldPin=null;
  // A canvas cannot change from WebGL to 2D. A color change reuses this
  // panel, so give its quick illustration a clean surface on every remount.
  const oldCanvas=stage.querySelector('canvas');
  let canvas=oldCanvas.cloneNode(false);
  oldCanvas.replaceWith(canvas);delete stage.dataset.renderer;
  label.textContent='Illustrated';
  let scene=flatEntrance(canvas,h),r=evidenceFor(current,s.lesson);
  let frame,ready=false,dead=false,raf=0,prev=0,dirty=true,shown=true,cues=[],pins=[],finger=null;
  function returnToBoard(){
    if(!s.before)return;
    const prior=s.before;
    for(const key of Object.keys(s))delete s[key];
    Object.assign(s,prior);
    if(!r.signs.includes(s.selected)){s.selected=r.mode;Object.assign(s,defaultCamera)}
    prev=0;
  }
  if(s.study&&!(s.study==='worker'?r.mode!=='quiet':r.signs.includes(s.study)))returnToBoard();
  if(!r.signs.includes(s.selected))s.selected=r.mode;
  const listen=(on,k,fn,opts={})=>on.addEventListener(k,fn,{...opts,signal:events.signal});
  function refresh(){
    const focus=document.activeElement,moveFocus=readout.contains(focus);
    const key=focus?.dataset?.key;
    const item=lenses[s.study];
    if(item)showSpecimen(readout,s);
    else setObservation(readout,r,s.selected,h);
    stage.classList.toggle('gateClose',!!item);
    stage.dataset.specimen=s.study||'';
    studyLabel.hidden=!item;stop.hidden=practice.hidden=!!item;
    studyLabel.textContent=item?.parts[s.part]?.[0]||'Visitor study';
    canvas.setAttribute('aria-label',item?'Turn the insect with the arrows. Plus or minus zooms. Escape returns to the entrance.':
      'Landing board. Drag to look around or use arrows and plus or minus to zoom.');
    if(moveFocus)readout.querySelector(`[data-key="${key}"]`)?.focus({preventScroll:true});
    const keys=item?item.parts.map((part,i)=>String(i)):r.signs;
    pins=keys.map((key,i)=>{
      const pin=document.createElement('button');
      pin.type='button';pin.dataset.action=item?'visitorPart':'trace';pin.dataset.key=key;
      const title=item?item.parts[i][0]:visitorNames[key];
      pin.setAttribute('aria-label',title);pin.title=title;
      if(item&&i===s.part)pin.className='highlight';
      pin.innerHTML='<span aria-hidden="true">'+(i+1)+'</span>';pin.hidden=true;
      return pin;
    });
    targetLayer.replaceChildren(...pins);
    for(const btn of panel.querySelectorAll('[data-action="pattern"]')){
      btn.setAttribute('aria-pressed',String(btn.dataset.key===s.lesson));
    }
    liveNote.hidden=!r.example;
    demo.hidden=!r.example;weather.hidden=!!r.example||!!item;
    stage.dataset.pattern=r.mode;
    stop.textContent=s.paused?'Play view':'Pause view';
    stop.setAttribute('aria-pressed',String(s.paused));
    dirty=true;
  }
  function command(type,key){
    if(type==='fieldLens'){
      if(key==='back')returnToBoard();
      else if(key==='whole'&&s.study)Object.assign(s,referenceCamera,{part:-1});
      else if(!r.example&&Object.hasOwn(lenses,key)&&(key==='worker'?r.mode!=='quiet':r.signs.includes(key))){
        if(!s.study)s.before={...s};
        Object.assign(s,referenceCamera,{study:key,part:-1,paused:true,hasWorker:r.mode!=='quiet'});
      }else return;
      refresh();canvas.focus({preventScroll:true});
      if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'});
    }
    if(type==='visitorPart'&&s.study&&lenses[s.study].parts[key]){
      const fromPin=targetLayer.contains(document.activeElement);
      Object.assign(s,{part:+key,zoom:1.62});
      refresh();
      if(fromPin)readout.querySelector(`[data-key="${key}"]`)?.focus({preventScroll:true});
      if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'});
    }
    if(type==='trace'&&!s.study&&r.signs.includes(key)){
      s.selected=key;
      if(key!=='bird'){
        s.paused=true;focusGate(s,key,frame||activity(r,h,s.time));
      }else Object.assign(s,defaultCamera);
      const fromPin=targetLayer.contains(document.activeElement);
      refresh();
      if(fromPin)readout.querySelector(`[data-key="${key}"]`)?.focus({preventScroll:true});
    }
    if(type==='pattern'&&!s.study&&(key==='today'||lessons.includes(key))){
      const follow=readout.contains(document.activeElement);
      if(key!=='today'&&!r.example)s.live={...s};
      if(key==='today'&&s.live){Object.assign(s,s.live);delete s.live}
      else Object.assign(s,defaultCamera,{time:1.244,paused:!motion,selected:null});
      s.lesson=key;r=evidenceFor(current,key);
      if(!r.signs.includes(s.selected))s.selected=r.mode;
      refresh();
      if(follow)canvas.focus({preventScroll:true});
      if(stage.getBoundingClientRect().top<4)stage.scrollIntoView({block:'center'});
    }
    if(type==='camera'){
      if(key==='reset'){
        if(s.study){Object.assign(s,referenceCamera,{part:-1});refresh()}
        else Object.assign(s,defaultCamera);
      }
      if(key==='pause'&&!s.study){
        s.paused=!s.paused;prev=0;
        stop.textContent=s.paused?'Play view':'Pause view';
        stop.setAttribute('aria-pressed',String(s.paused));
      }
      if(key==='left'||key==='right')adjust(s,(key==='left'?-.18:.18)*(s.study?2.5:1));
      if(key==='in'||key==='out')adjust(s,0,0,key==='in'?1.24:1/1.24);
    }
    invalidate();
  }
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const span=()=>pressed.size===2?dist(...pressed.values()):0;
  const pos=e=>({x:e.clientX,y:e.clientY});
  listen(stage,'pointerdown',e=>{
    const pin=e.target.closest('#gateTargets button');
    if(pin){
      pin.setPointerCapture(e.pointerId);heldPin=pin;return;
    }
    if(e.target!==canvas||e.button!==0)return;
    if(pressed.size<2){
      pressed.set(e.pointerId,pos(e));finger=pressed.size===1?pos(e):null;
      canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
    }
  });
  listen(stage,'pointermove',e=>{
    const last=pressed.get(e.pointerId);if(!last)return;
    const next=pos(e),p=span();
    if(finger&&dist(next,finger)<5)return;
    finger=null;pressed.set(e.pointerId,next);
    if(p>0)adjust(s,0,0,span()/p);
    else adjust(s,(last.x-next.x)*.007,(next.y-last.y)*.006);
    invalidate();
  });
  function release(e){
    if(heldPin){heldPin=null;invalidate()}
    if(!pressed.delete(e.pointerId))return;
    if(finger&&dist(pos(e),finger)<6&&e.type==='pointerup'){
      const box=canvas.getBoundingClientRect(),pt={x:e.clientX-box.left,y:e.clientY-box.top};
      let nearest=24,key='';
      for(const q of cues){
        const d=dist(pt,q);
        if(d<nearest){nearest=d;key=q.key}
      }
      if(key)command(s.study?'visitorPart':'trace',key);
    }
    finger=null;
  }
  for(const k of ['pointercancel','pointerup','lostpointercapture'])listen(stage,k,release);
  listen(stage,'wheel',e=>{
    if(document.activeElement!==canvas&&!e.ctrlKey)return;
    e.preventDefault();adjust(s,0,0,Math.exp(clamp(-e.deltaY*.0018,-.28,.28)));invalidate();
  },{passive:false});
  listen(stage,'keydown',e=>{
    if(e.target!==canvas||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'&&s.study){e.preventDefault();command('fieldLens','back');return}
    if(e.key==='ArrowUp'||e.key==='ArrowDown')adjust(s,0,e.key==='ArrowUp'?.1:-.1);
    else{
      const k=({ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out','_':'out','0':'reset',Home:'reset',' ':'pause'})[e.key];
      if(!k)return;command('camera',k);
    }
    e.preventDefault();invalidate();
  });
  function invalidate(){
    dirty=true;
    if(!raf&&!dead&&!document.hidden&&shown)raf=requestAnimationFrame(draw);
  }
  function install(next,view){
    const focus=canvas===document.activeElement;
    pressed.clear();finger=null;
    const old=scene;
    canvas.replaceWith(next);canvas=next;scene=view;
    if(focus)canvas.focus({preventScroll:true});
    label.textContent=view.mode;
    try{old.dispose()}catch{}
    invalidate();
  }
  function fallback(){
    if(dead||scene.mode==='Illustrated')return;
    const next=canvas.cloneNode(false);
    install(next,flatEntrance(next,h));stage.dataset.renderer='flat';
  }
  function draw(ms){
    raf=0;if(dead||document.hidden||!shown)return;
    const w=stage.clientWidth,b=stage.clientHeight;
    if(w<10||b<10)return;
    if(!s.paused)raf=requestAnimationFrame(draw);
    if(!dirty&&ms-prev<1000/24)return;
    if(!s.paused&&!heldPin&&prev)s.time+=clamp((ms-prev)*.001,0,.12);
    prev=ms;dirty=false;frame=activity(r,h,s.time);
    const a=s.study?studyFrame(s):s;
    const spatial=framing(w,b,a);
    const view=s.study&&scene.mode==='Illustrated'?diagramView(w,b,a,spatial):spatial;
    const unit=b/view.span;
    const number=unit>120 ? .25:unit>70 ? .5:unit>35?1:unit>17?2:unit>7?5:unit>3?10:20;
    const pixels=Math.round(number*unit)+'px';
    if(scaleBar.style.width!==pixels)scaleBar.style.width=pixels;
      const scaleLabel=number+' mm';
      if(scaleText.textContent!==String.fromCharCode(8776)+' '+scaleLabel)scaleText.textContent=String.fromCharCode(8776)+' '+scaleLabel;
    try{
      scene.draw(w,b,a,r,frame,view);
    }catch(e){
      if(scene.mode==='Illustrated')throw e;
      fallback();return;
    }
    const {marks,taps}=s.study?{taps:[],marks:lenses[s.study].parts.map((part,i)=>{
      const point=view.anchors?.[i]||view.project({x:part[2],y:part[3],z:part[4]});
      return {key:String(i),...point};
    })}:marksFor(view,r,frame);
    cues=[...taps,...marks];
    if(s.study&&s.part>=0)pins.sort((x,y)=>Number(y.dataset.key===String(s.part))-Number(x.dataset.key===String(s.part)));
    const drawn=[];
    for(const pin of pins){
      if(pin===heldPin)continue;
      const m=marks.find(m=>m.key===pin.dataset.key);
      const hide=!m||m.x<23||m.y<43||m.x>w-23||m.y>b-23||m.x<118&&m.y>b-52||drawn.some(q=>dist(m,q)<44)||(!s.study&&s.zoom>1.5&&pin.dataset.key===s.selected);
      if(pin.hidden!==hide)pin.hidden=hide;
      if(!hide){
        drawn.push(m);
        pin.style.left=Math.round(m.x)+'px';pin.style.top=Math.round(m.y)+'px';
      }
    }
    if(ready)stage.dataset.renderer=scene.mode==='Illustrated'?'flat':'three';
  }
  const resize=new ResizeObserver(invalidate);resize.observe(stage);
  const visible=new IntersectionObserver(rows=>{
    shown=!!rows[0].isIntersecting;prev=0;
    if(shown)invalidate();
  });visible.observe(stage);
  listen(document,'visibilitychange',()=>{prev=0;invalidate()});
  refresh();invalidate();
  async function enhance(){
    let made;
    try{
      if(g.settings.quality==='flat')return;
      const lib=await import('./gate-three.js?v=1-24-0');
      if(dead)return;
      const next=canvas.cloneNode(false);
      const high=g.settings.quality!=='low';
      made=lib.threeEntrance(next,h,high);
      if(dead){made.dispose();return}
      listen(next,'webglcontextlost',e=>{e.preventDefault();if(next===canvas)fallback()});
      install(next,made);
    }catch{fallback()}
    finally{ready=true;if(!dead)label.disabled=false;invalidate()}
  }
  listen(label,'click',async()=>{
    if(dead||!ready||label.disabled)return;
    const next=scene.mode.includes('high')?'low':'high';
    label.disabled=true;
    try{await setQuality(next)}
    finally{if(!dead)label.disabled=false}
  });
  enhance();
  return {command,dispose(){
    dead=true;cancelAnimationFrame(raf);resize.disconnect();visible.disconnect();events.abort();scene.dispose();
  }};
}

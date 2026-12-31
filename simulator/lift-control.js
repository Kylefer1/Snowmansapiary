import {clamp} from './core.js?v=1-24-0';

// Optional pointer equivalent to the gentle lift button. Input distance alone
// controls travel. Slow drags, taps and keyboard activation have the same cost.
export function frameGrip(stage,state,signal,{move,lift,cancel}){
  const grip=document.createElement('button');
  grip.type='button';grip.className='grip';grip.hidden=true;
  grip.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M6 11L12 5L18 11M12 5V19M4 19V21H20V19"/></svg>';
  stage.append(grip);let drag=null;
  const valid=()=>state.stage==='open'&&state.ready&&state.subject===null&&!state.rim;
  grip.addEventListener('pointerdown',e=>{
    if(drag||!valid()||e.button!==0)return;
    e.preventDefault();grip.setPointerCapture(e.pointerId);
    const room=e.clientY-stage.getBoundingClientRect().top;
    drag={id:e.pointerId,y:e.clientY,x:e.clientX,distance:clamp(Math.min(stage.clientHeight*.24,room-12),42,142)};
    grip.classList.add('drawing');
  },{signal});
  function track(e){
    if(!drag||drag.id!==e.pointerId||!valid())return;
    const progress=clamp((drag.y-e.clientY)/drag.distance);
    grip.classList.toggle('ready',progress>=.78);
    move(progress);
  }
  function release(e,complete=false){
    if(!drag||e.pointerId!==drag.id)return;
    if(complete)track(e);
    const go=complete&&valid()&&(state.pull>=.78||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6);
    drag=null;grip.classList.remove('drawing','ready');
    if(grip.hasPointerCapture(e.pointerId))grip.releasePointerCapture(e.pointerId);
    if(go)lift();else{move(0);if(valid())cancel()}
  }
  grip.addEventListener('pointermove',track,{signal});
  grip.addEventListener('pointerup',e=>release(e,true),{signal});
  for(const event of ['pointercancel','lostpointercapture'])grip.addEventListener(event,e=>release(e),{signal});
  grip.addEventListener('click',e=>{if(!e.detail&&valid())lift()},{signal});
  return point=>{
    const visible=valid()&&point&&point.x>0&&point.x<stage.clientWidth&&point.y>=0&&point.y<stage.clientHeight;
    grip.hidden=!visible&&!drag;
    if(grip.hidden||!point)return;
    const label='Lift frame '+state.frame+' gently. Drag up or activate.';
    if(grip.getAttribute('aria-label')!==(globalThis.ApiaryLanguage?.text(label)??label))grip.setAttribute('aria-label',label);
    grip.style.left=clamp(point.x,25,stage.clientWidth-25)+'px';
    grip.style.top=clamp(point.y,26,stage.clientHeight-62)+'px';
  };
}

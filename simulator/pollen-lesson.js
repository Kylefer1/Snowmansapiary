import {loadAngle,pollenSteps,pollenEnd,loadIndex} from './pellet-poses.js?v=1-23-4';
import {button,esc} from './ui.js?v=1-23-4';
import {lessonLink} from './reader.js?v=1-23-4';
const describe=i=>'<strong>'+esc(pollenSteps[i][0])+'</strong><span>'+esc(pollenSteps[i][2])+'</span>';
const caption=s=>s.loadPlay?'Pause unloading':s.loadHeld?'Continue unloading':'Watch unloading';
export const pollenView=s=>s.subject===3&&s.detail===3;
export function loadPanel(s){
  const n=loadIndex(s.loadTime);
  return `<section class="loadPanel">
    <p class="kicker">From basket to cell</p>
    <div class="loadSteps" role="group" aria-label="Pollen study poses">
      ${pollenSteps.map(([name],i)=>button('view',esc(name),'pellet'+i,n===i?'active':'','aria-pressed="'+(n===i)+'"')).join('')}
    </div>
    ${s.motion?button('view',caption(s),'playLoad','loadPlay','aria-pressed="'+s.loadPlay+'"'):''}
    <p class="loadReading" role="status">${describe(n)}</p>
    <p class="subtle">One worker and one cutaway cell. The slowed replay shows unloading. Packing at the back of the cell comes later. Studying these poses takes no hive time.</p>
    ${lessonLink('pollen','What do loaded legs tell us?')}
  </section>`;
}
export function chooseLoad(s,step,flat){
  if(!pollenSteps[step])return false;
  s.loadTime=pollenSteps[step][1];s.loadPlay=false;s.loadHeld=false;
  [s.pitch,s.yaw,s.zoom]=flat?[0,0,1]:loadAngle(s.loadTime);
  s.x=0;s.y=0;
  return true;
}
export function playLoad(s,flat){
  if(!s.motion)return;
  if(s.loadPlay){s.loadPlay=false;s.loadHeld=true;return}
  if(!s.loadHeld)chooseLoad(s,2,flat);
  s.loadPlay=true;s.loadHeld=false;
}
// Playback updates the caption and selected pose in place. Remounting the
// whole panel in mid-flight loses keyboard focus and the viewport position.
export function stepLoad(s,seconds,$){
  if(!s.motion||!s.loadPlay||!pollenView(s))return;
  const was=loadIndex(s.loadTime);
  s.loadTime=Math.min(pollenEnd,s.loadTime+Math.min(.132,Math.max(0,seconds)));
  const now=loadIndex(s.loadTime);
  if(was!==now){
    const note=$('.loadReading');
    if(note)note.innerHTML=describe(now);
    for(const i of [was,now]){
      const step=$('[data-key="pellet'+i+'"]');
      if(!step)continue;
      step.classList.toggle('active',i===now);
      step.setAttribute('aria-pressed',i===now?'true':'false');
    }
  }
  if(s.loadTime===pollenEnd){
    s.loadPlay=false;
    const control=$('.loadPlay');
    if(control){
      control.setAttribute('aria-pressed','false');control.textContent=caption(s);
    }
  }
}

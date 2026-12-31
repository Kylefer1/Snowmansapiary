import {PREP,GRADES,cross,pitch,moveCost,moveHours} from './ground.js?v=1-23-3';
import {PLOTS} from './data.js?v=1-23-3';
import {dollars,clamp,site} from './core.js?v=1-23-3';
import {button as b,fold,hint,select,form,row,list} from './ui.js?v=1-23-3';

const labels=Object.fromEntries(PLOTS.map((p,i)=>[i,(i+1)+' • '+p[0]]));
const reading=(v,x)=>Math.abs(v)<.05?'Level':Math.abs(v).toFixed(1)+'° '+(x?v>0?'right low':'left low':v>0?'front low':'rear low');
const centers=[[19,47],[43,61],[65,42],[85,59]];
// An original overhead sketch. The four buttons follow the same left-to-right
// order as the full scene and have a separate text equivalent.
function sketch(selected,occupied=[]){
  return `<div class="survey" role="group" aria-label="Home lot plan">
    <svg aria-hidden="true" viewBox="0 0 400 154" preserveAspectRatio="none" width="100%" height="100%">
    <defs>
      <pattern id="plots" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M2 7l1.5-2.6L5 7" fill="none" stroke="#739557" stroke-width=".9"/></pattern>
      <pattern id="rowcrop" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><rect width="8" height="8" fill="#a88055"/><path d="M1 0v8" stroke="#466c43" stroke-width="4"/></pattern>
    </defs>
    <path fill="#a4bd78" d="M0 0h400v154H0z"/>
    <path fill="#cbd890" d="M10 131Q127 114 175 139T389 96V37Q259 3 206 28T8 31Z"/>
    <path fill="url(#plots)" opacity=".55" d="M0 0H400V154H0z"/>
    <path fill="none" stroke="#815d3a" stroke-width="6" d="M14 130V18H367V141H186M145 141H14z"/>
    <path fill="none" stroke="#f6d8a0" stroke-width="2.5" stroke-dasharray="10 2" d="M14 130V18H367V141H186M145 141H14z"/>
    <path fill="none" stroke="#eee0b1" stroke-width="14" d="M166 160Q189 79 145 60T38 49M174 110Q265 87 381 122"/>
    <path fill="#535c59" d="M378 0H400V154H378z"/><path d="M389 0V154" stroke-width="2" stroke="#f5e2ad" stroke-dasharray="9 6"/>
    <path fill="url(#rowcrop)" d="M205 29H311V51H205zM223 60H310V82H223z"/>
    <ellipse cx="292" cy="114" rx="22" ry="13" fill="#7baeb2" stroke="#f3ecc9" stroke-width="4"/>
    <path stroke="#ecffed" stroke-width="2" d="M280 113h8m3 6h12"/>
    ${[[29,31,21],[54,37,14],[23,84,18],[37,112,23],[314,17,15],[339,20,21],[100,117,10]].map(([x,y,r])=>`<circle fill="#385d42" cx="${x}" cy="${y}" r="${r}"/><circle fill="#608455" cx="${x-4}" cy="${y-5}" r="${r*.83}"/>`).join('')}
    <path stroke="#f1db70" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 9" d="M81 134Q115 120 134 132M199 134Q250 111 257 134"/>
    <g stroke="#395f49" stroke-width="2" fill="none" stroke-linecap="round"><path d="M84 25h58l-5-5m5 5-5 5M87 32h35m-22 6h30"/></g>
    </svg>
    ${centers.map(([x,y],i)=>{
      const current=i===selected,busy=occupied.includes(i),move=occupied.length;
      const label=(move?current?'Current stand at ':busy?'Occupied stand at ':'Move to ':'Preview ')+PLOTS[i][0];
      return b(move?'shift':'plot',i+1,i,'plotMarker',`aria-label="${label}" title="${label}" style="left:${x}%;top:${y}%" ${move&&busy?'disabled':''} aria-pressed="${current}"`);
    }).join('')}
  </div>`;
}
export function survey(u){
  const p=PLOTS[u.plot],s=GRADES[u.plot];
  return `<div class="lotPreview">${select('plot','Location on the lawn',labels,u.plot)}
  ${sketch(u.plot)}
  <div aria-live="polite"><strong>${p[1]}</strong><small>${reading(p[2]*s.side,true)} • ${reading(s.pitch,false)}</small></div></div>`;
}
export const preparation=u=>select('prep','Ground preparation',Object.fromEntries(Object.entries(PREP).map(([k,v])=>[k,v.title+' • '+dollars(v.price)+' / '+v.hours+' h'])),u.prep);
export function relocate(g,h){
  if(h.site!=='yard')return '';
  const l=site(g),occupied=g.hives.filter(a=>a.site==='yard').map(a=>a.plot);
  return fold('Move within the home lot',sketch(h.plot,occupied)+hint('Choose an open stand. '+dollars(moveCost)+' • '+moveHours(l)+' h. This shifts the whole hive onto the local grade. Guards take time to settle.')+
  list(PLOTS.map(([name],i)=>[labels[i],i===h.plot?'Here':occupied.includes(i)?'Occupied':'Open'])));
}
const left=(n,x)=>clamp(50-n*(x?9:12),6,94)+'%';
function axis(name,title,n){
  const x=name==='cross',max=x?120:60,v=reading(n,x);
  return `<div class="spirit"><label for="gauge-${name}">${title} <output for="gauge-${name}">${v}</output></label>
  <div class="level" aria-hidden="true"><i style="left:${left(n,x)}"></i></div>
  <input id="gauge-${name}" type="range" min="-${max}" max="${max}" step="1" name="${name}" value="${Math.round(n*10)}" aria-valuetext="${v}">
  <small>${x?'Left low <span>Right low</span>':'Rear low <span>Front low</span>'}</small></div>`;
}
export function levelView(h){
  const x=cross(h),y=pitch(h);
  return list([['Cross-slope',reading(x,true)],['Entrance pitch',reading(y,false)],['Ground',h.puddle>=1?'Standing water':h.puddle>0?'Soft':'Clear']])+
    (h.puddle>=1||y<-.3?hint((h.puddle>=1?'Water at the feet speeds settling. Gravel & drains can help. ':'')+(y<-.3?'Rain can run back inside the entrance.':''),true):'')+
    fold('Adjust with the spirit level',hint('Level side to side. A slight drop toward the entrance can let water drain. The bubble floats toward the higher end. Sliders show a preview until you confirm.')+
    form('levelStand',axis('cross','Side to side',x)+axis('pitch','Back to front',y)+
      row(b('centerLevel','Both level','flat'),b('centerLevel','Slight forward fall','fall'))+
      hint('The example 0.5° pitch and risk ranges are game settings. Changes cost $3 and two hours, plus travel if due.'),'Review adjustment'));
}
export function levelDetails(form){
  const [x,y]=['cross','pitch'].map(k=>Number(form.elements[k].value)/10);
  const risk=Math.abs(x)>1?' The cross-slope may still cause uneven loading.':y<0?' Water may run back in.':y>1.5?' The entrance end may be too low.':'';
  return 'Side to side • '+reading(x,true)+'. Back to front • '+reading(y,false)+'.'+risk;
}
export function updateLevel(form,preset){
  if(preset){form.elements.cross.value=0;form.elements.pitch.value=preset==='fall'?5:0}
  for(const name of ['cross','pitch']){
    const el=form.elements[name],box=el.closest('.spirit'),n=Number(el.value)/10,x=name==='cross',v=reading(n,x);
    box.querySelector('i').style.left=left(n,x);box.querySelector('output').value=v;
    el.setAttribute('aria-valuetext',v);
  }
}

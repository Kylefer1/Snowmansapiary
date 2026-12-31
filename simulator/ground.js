// Plot coordinates, grades, prices and change rates are game parameters.
// Keep cross-slope magnitude in tilt for older saves. A positive reading
// means the right or front (entrance) end is lower. See SOURCES.md.
import {PLOTS,STANDS,IMPROVEMENTS} from './data.js?v=1-23-3';
import {amount,choice,check,cash,hours,clamp,log} from './core.js?v=1-23-3';

export const GRADES=[
  {side:-1,pitch:-1.1,retention:1.35},
  {side:1,pitch:.5,retention:.27},
  {side:1,pitch:-.6,retention:1.02},
  {side:-1,pitch:.1,retention:.54}
];
export const PREP={
  found:{price:0,hours:0,title:'Use the ground as it is'},
  level:{price:300,hours:2,title:'Clear & level the base'},
  drains:{price:300+IMPROVEMENTS.gravel[1],hours:2+IMPROVEMENTS.gravel[2],title:'Level + lot gravel & drains'}
};
export const moveCost=800;
export const moveHours=l=>l.improved.access?2:3;
export const grade=h=>GRADES[h.plot%4];
export const cross=h=>h.tilt*(h.downhill??grade(h).side);
export const pitch=h=>h.pitch??(h.tilt<.4?.5:grade(h).pitch);
export function setLevel(h,x=.15,y=.5){
  h.tilt=Math.abs(x);h.downhill=Math.sign(x)||grade(h).side;h.pitch=y;
}
export function resetGround(h,plot){
  h.plot=plot;h.weeds=plot%4===2?36:8;h.puddle=0;
  setLevel(h,PLOTS[plot%4][2]*grade(h).side,grade(h).pitch);
}
export function prepare(g,h,l,key){
  const p=PREP[choice(key,PREP)];
  if(key==='found')return;
  hours(g,p.hours);cash(g,-PREP.level.price,'Level and clear • '+PLOTS[h.plot][0]);
  if(key==='drains'){
    check(!l.improved.gravel,'Gravel is already in place.');
    cash(g,-IMPROVEMENTS.gravel[1],IMPROVEMENTS.gravel[0]);
    l.improved.gravel=g.day+1;
  }
  h.weeds=0;setLevel(h);
  log(g,p.title+' before installation. Check the base after rain.',h,'yard');
}
export function adjust(g,h,a){
  const x=amount(a.cross,-120,120)/10,y=amount(a.pitch,-60,60)/10;
  check(Math.abs(cross(h)-x)>.001||Math.abs(pitch(h)-y)>.001,'The stand already has those readings.');
  hours(g,PREP.level.hours);cash(g,-PREP.level.price,'Stand adjustment • '+h.name);
  setLevel(h,x,y);
  const note='Stand reset. Cross-slope '+x.toFixed(1)+'°, entrance pitch '+y.toFixed(1)+'°. ';
  const risk=Math.abs(x)>1?'Watch for side loading.':y<0?'Water may run toward the back.':y>1.5?'The entrance end is low. Check the supports.':'Check again after rain.';
  log(g,note+risk,h,'yard');return note+risk;
}
export function shift(g,h,l,key){
  const to=amount(key,0,3);
  check(l.key==='yard'&&h.site===l.key,'Choose a home stand.');
  check(!h.quarantine,'Wait for the brood review before moving.');
  check(!g.hives.some(x=>x.site===l.key&&x.plot===to),'That stand is already occupied.');
  hours(g,moveHours(l));cash(g,-moveCost,'Move '+h.name+' to '+PLOTS[to][0]);
  resetGround(h,to);h.stress+=.3;
  const text=h.name+' moved to '+PLOTS[to][0]+'. Guards are unsettled. The new ground needs checking.';
  log(g,text,h,'yard');return text;
}
export function settlement(g,h,w,imp,overload){
  const stand=STANDS[h.stand],before=h.tilt,gradeHere=grade(h);
  const thaw=h.snow>0&&!w.snow&&w.temp>33,wet=(w.wet&&!w.snow)||thaw;
  const water=h.puddle||0;
  const soak=thaw||w.inches===undefined?1:clamp(3*w.inches,.08,2.8);
  h.puddle=clamp(water+(wet?gradeHere.retention*(imp.gravel?.22:1)*soak:0)-(imp.gravel?.94:w.temp>68?.61:.4),0,5);
  if(h.puddle>=1&&water<1)log(g,'Water is collecting by the feet at '+PLOTS[h.plot%4][0]+'. The softened soil is settling faster.',h,'yard');
  const y=pitch(h),wasLoose=100-h.wear;
  if(w.wet||thaw||overload||h.puddle>=1){
    const sinking=stand.settle*(imp.gravel?.014:.057)*(overload?1.9:1)*(1+h.puddle*.4+wasLoose*.004);
    const delta=gradeHere.side*sinking;
    setLevel(h,clamp(cross(h)+delta,-12,12),clamp(y+Math.sign(gradeHere.pitch)*sinking*.17,-6,6));
  }
  h.weeds=clamp(h.weeds+(w.temp>55?.57:-.35),0,100);
  h.wear=Math.max(0,h.wear-((w.wet?.17:.025)+h.puddle*.05+Math.max(0,Math.abs(y)-2)*.07)*(h.stand==='metal'?.45:1));
  if((w.wind>26||w.gust>=32&&h.plot%4===3)&&!h.parts.strap&&!imp.hedge){
    setLevel(h,clamp(cross(h)+gradeHere.side*.32,-12,12),pitch(h));
    if(h.tilt<4||g.day%7===0)log(g,'A '+w.gust+' mph gust shifted the exposed stack. A strap or flight screen can limit movement.',h,'yard');
  }
  if(before<=3&&h.tilt>3)log(g,'The stack is leaning far enough to open a seam. Check the base and cover.',h,'yard');
  // Simulated surface water, independent of the snow blockage or vent style.
  return wet&&pitch(h)<-.3?Math.min(.34,.08+Math.abs(pitch(h))*.1):0;
}

import {icon,button,hint,fold,esc} from './ui.js?v=1-23-4';
import {fuels,charges,remaining,litLoad,canPuff} from './smoker.js?v=1-23-4';
const act=(k,text,cls='',extra='')=>button('view',text,k,cls,extra);
// Small hand-drawn silhouettes remain legible against the dark tool belt.
const artwork={
 smoker:'<path fill="#cbc6b3" d="M10 12h13v16H10zM9 12l5-7 10-3-5 6 5 4z"/><path fill="#b97945" d="M6 11l4 2v13l-6 3z"/><path d="M11 17h11m-11 6h11M15 13v14m4-14v14M25 6q4 0 3-4"/>',
 tool:'<path fill="#d8d4c2" d="M25 2l5 6-4 5-4 1L9 28l-7-2 4-6 4 1 11-13z"/><path fill="#d04722" d="M10 19l9-10 5 5-10 10z"/>',
 grip:'<path fill="#bdc1b5" d="M2 24v-5L12 8h8l10 11v5l-4 4h-4v-3l4-2v-3l-8-8h-4l-8 8v3l4 2v3H6z"/><path fill="#ee9e4e" d="M7 3h18v6H7zM7 14h18v4H7z"/><circle cx="16" cy="11" r="2" fill="#554c43"/>',
 brush:'<path fill="#e9b966" d="M4 12l20-9 2 4L6 16z"/><path fill="#fff4bc" d="M8 16l16-8 6 12-18 9z"/><path d="M12 17l4 10m0-13 4 11m0-13 4 11"/>',
 hand:'<path fill="#ecba64" d="M8 27L3 15l3-2 5 6V5q2-3 4 0v9V3q2-3 4 0v11-9q2-2 4 0v11-7q4-2 4 3v10l-5 7z"/>'
};
const pict=k=>artwork[k]?'<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#49351d" stroke-width="1.35" stroke-linejoin="round" fill="none">'+artwork[k]+'</svg>':icon(k,24);
export const smokerLesson='Cool smoke can briefly reduce how strongly bees sense alarm pheromones. Some workers fill their honey stomachs. The idea that they are preparing to flee a fire is one explanation. They can still sting.';
export const smokerSafety='Use clean, untreated fuel and cool smoke. Avoid sparks, follow local fire restrictions, keep water handy and fully extinguish the smoker before leaving. Fuel times and costs here are game values.';
export const cellCare='Keep the top bar up and the queen cell hanging downward. Never shake or invert this frame. You can set it back without turning it.';
export function queenLesson(cup){
  const context=cup.kind==='Replacement cell'?'A failing queen may be replaced while she is still laying. After sudden queen loss, workers can enlarge cells around young worker larvae. Compare earlier eggs and the queen history.':
    cup.full?'In a crowded colony during spring buildup, several developing cells may suggest swarming. Check the space, the brood pattern and the queen history.':'A wax cup may stay empty for weeks. Look for signs of development before drawing conclusions.';
  return hint(context)+hint('Position alone cannot distinguish swarm, supersedure and emergency cells.');
}
export const handlingNotes=guide=>(guide?hint(smokerLesson):'')+fold(guide?'Smoker safety':'Why use smoke?',
  (guide?'':hint(smokerLesson))+hint(smokerSafety)+
  '<p class="smokeRefs"><a href="https://extensionentomology.tamu.edu/wp-content/uploads/2021/01/Beekeeping-Equipment-Tools-ENTO-095.pdf#page=2" target="_blank" rel="noopener noreferrer">Texas A&amp;M AgriLife</a> · <a href="https://offices.ext.vt.edu/content/dam/carroll_ext_vt_edu/beg_beekeeping_penn_state_2004.pdf#page=25" target="_blank" rel="noopener noreferrer">Penn State Extension</a></p>');
export function toolbelt({g,s,kit,minutes,smoke,budget,loose,done,queen,paired,guide}){
  const {stage,subject,swept,rim,table}=s,lab=subject!==null,closed=stage==='closed',open=stage==='open',frame=stage==='frame';
  const active=litLoad(kit,minutes),stock=g.fuel-charges(kit.loads),charge=remaining(active,minutes);
  const pressing=kit.pick,wait=closed&&kit.wait,progress=closed&&!smoke;
  const tool=(k,label,image,disabled=false,next=false)=>act(k,pict(image)+'<span>'+label+'</span>',(next?'suggested ':'')+(pressing===image?'equipped':''),'aria-pressed="'+(pressing===image)+'" '+(disabled?'disabled':''));
  const panel=tool('notes','Notes','journal');
  if(lab)return {belt:act('back',icon('back')+(frame?'Return to frame':'Back to hive'),'primary')+panel,target:'',popover:'',cue:'Drag to rotate. Open Notes for identification.',next:'back',status:''};
  const limited=minutes>=budget;
  const status=active?pict('smoker')+'<span>'+fuels[active.kind].name+'</span><b>'+charge+' min</b><meter min="0" max="'+fuels[active.kind].burn+'" value="'+charge+'"></meter>':kit.filled?pict('smoker')+'<span>Ready to light</span>':'';
  const smoker=tool('burner','Smoker','smoker',(limited||frame)&&!active,progress);
  let belt=smoker,caption='',action='',cue='',next='',popover='';
  if(kit.closing){
    popover='<strong>Extinguish before leaving</strong>'+hint('The visit and used fuel will be recorded together.')+act('putOutFinish','Extinguish & end visit','primary')+act('keepWorking','Continue inspection');
    next='putOutFinish';
  }else if(kit.tray){
    if(active){
      const aim=canPuff(active,minutes)&&smoke<3&&!limited&&!frame&&!wait;
      popover='<strong>'+fuels[active.kind].name+'</strong>'+hint('Smoke only when needed. Watch the guards.')+
        (aim?act('aimSmoke','Aim smoker','primary'):'')+act('putOut','Extinguish');
      next=aim?'aimSmoke':'putOut';
    }else if(kit.filled){
      popover='<strong>'+fuels[kit.filled].name+'</strong>'+hint('Check local fire rules and keep water nearby. Use only cool smoke without sparks.')+act('light','Light smoker','primary')+act('unfill','Change fuel');
      next='light';
    }else if(kit.loads.length>=12||smoke>=3||minutes+2>budget){
      popover=hint('End this visit before using more smoke.');
    }else{
      popover='<strong>Choose fuel to fill the smoker</strong>'+
        act('fill-pine','<span>Dry pine needles</span><small>'+stock+' <span>left</span> · 20 min</small>',stock?'primary':'',stock?'':'disabled')+
        act('fill-grass','<span>Dry yard grass</span><small><span>Free</span> · 5 min</small>',stock?'':'primary')+
        hint('In this game, a charge of pine lasts longer. Grass gives one puff. The clock moves only when you act.');
      next=stock?'fill-pine':'fill-grass';
    }
    popover+=act('hideKit','Back to hive','quiet');
  }
  if(closed){
    belt+=tool('pick-hand','Lift lid','hand',progress||wait||limited,!progress&&!wait);
    cue=progress?'Select the smoker and fill it before opening.':'Lift the outer cover gently.';
    if(wait){action='settle';caption='Wait a moment';cue='Let the bees settle. This skips ahead in game time.'}
    else if(!progress&&pressing==='hand'){action='open';caption='Lift lid gently'}
    else if(!progress)next||='pick-hand';
    else next||='burner';
  }else if(open){
    if(rim||table){belt+=act(rim?'watch':'table','Back to hive','primary');next||=rim?'watch':'table'}
    else{
      belt+=tool('pick-tool','Hive tool','tool',limited||loose,!loose&&!done)+tool('pick-grip','Grippers','grip',limited||!loose,loose);
      cue=loose?'Center the grippers on the loosened bar. Lift straight up.':'Select the hive tool, then tap a bar to break the propolis seal.';
      if(pressing==='tool'&&!loose){action='tool';caption='Loosen'}
      else if(pressing==='grip'&&loose){action='lift';caption='Lift frame '+s.frame;cue='Tap the center grip or drag it upward.'}
      else if(done&&!loose){action='finish';caption='Record visit';cue='Close the hive to save your inspection.'}
      else next||=loose?'pick-grip':'pick-tool';
    }
  }else{
    if(g.gear.rest)belt+=tool('pick-brush','Brush','brush',limited||swept||queen);
    if(!queen)belt+=tool('flip','Flip frame','flip',limited,!paired);
    if(swept||!g.gear.rest||queen)belt+=tool('probe',s.probe?'Bees':'Cells','eye');
    belt+=tool('return','Set back','back',false,queen||paired);
    cue=queen?'Queen cell. Keep upright and return gently.':paired?'Both faces checked. Set the frame back.':'Compare both faces. Tap a bee or a cell to study it.';
    next||=queen||paired?'return':'flip';
    if(pressing==='brush'&&!swept&&!queen){action='brush';caption='Brush edges';cue='Brush gently at the edge. The worker count will change.'}
  }
  if(!frame&&pressing==='smoker'&&active&&canPuff(active,minutes)&&!wait&&!limited&&smoke<3&&!rim&&!table){
    action='smoke';caption=closed?'Puff at entrance':'Puff across top';
    cue=closed?'Use a light puff at the entrance.':'A little cool smoke under the cover is optional. Watch the guards.';
  }
  if(action&&!popover)next=action;
  return {belt:belt+panel,target:action&&!popover?act(action,esc(caption),'sceneTool primary'):'',popover,cue,next,status};
}

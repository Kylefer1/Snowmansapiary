import {pollenView,loadPanel,chooseLoad,playLoad,stepLoad} from './pollen-lesson.js?v=1-24-0';
import {kitState,litLoad,ignite,remaining,canPuff,charges,fuels,putOut} from './smoker.js?v=1-24-0';
import {cellCare,handlingNotes,queenLesson,toolbelt} from './toolbelt.js?v=1-24-0';
import {workingFrame,frameKey} from './frame-rack.js?v=1-24-0';
import {reveal} from './playfield.js?v=1-24-0';
import {highlightInspection} from './tutorial.js?v=1-24-0';
import {bellows} from './bellows.js?v=1-24-0';
import {gearUp,guardSign} from './keeper.js?v=1-24-0';
import {localSky} from './flora.js?v=1-24-0';
import {kitNote,bellowsPanel} from './keeper-ui.js?v=1-24-0';
import {sign} from './lid.js?v=1-24-0';
import {moments,rimEnd} from './jump-motion.js?v=1-24-0';
import {movement,lidHistory,currentTrace} from './lid-ui.js?v=1-24-0';
import {lessonLink} from './reader.js?v=1-24-0';
import {esc,icon,button,row,hint,tag,hiveName} from './ui.js?v=1-24-0';
import {clamp,hive} from './core.js?v=1-24-0';
import {entrance} from './colony.js?v=1-24-0';
import {frameGrip} from './lift-control.js?v=1-24-0';
import {isBee,isCell,studyDays,cutawayDefault,studyParts} from './field-lens.js?v=1-24-0';
import {freshWork,recordForce,workMinutes,exposure} from './visit-work.js?v=1-24-0';
import {recordFace} from './face-log.js?v=1-24-0';
import {illustrated,species,frameData,cellNames,cases} from './observations.js?v=1-24-0';

const title=['Entrance','Open hive','Frame'];
const foldCaution=(title,body)=>'<details><summary>'+title+'</summary>'+hint('Forcing parts can injure bees and damage equipment.',true)+body+'</details>';
const act=(k,text,cls='',extra='')=>button('view',text,k,cls,extra);
const description=['Fill and light the smoker. Give the entrance a light puff, pause, then lift the cover.','If needed, use a little cool smoke under the cover. Loosen a bar with the hive tool. Center the grippers and lift gently.','Tap a bee or cell. Drag to rotate, pinch to zoom. Keep queen cells upright.'];
export function inspectionArt(site,snow,depth=0){return snow||depth>=3?'winter':site==='orchard'?'orchard':site==='yard'?'backyard':'prairie'}
export async function inspect(g,commit,buzz,guide=false){
  const h=hive(g),w=localSky(g,g.sites.find(l=>l.key===h.site)),kit=gearUp(g);
  const puffs=[];let unsealed=-1;
  const budget=kit.oneHour?43:78;
  const dialog=document.querySelector('#inspect');
  const abort=new AbortController(),signal=abort.signal;
  const boxes={body:'Lower deep',expansion:'Upper deep',super:h.parts.super?.depth==='shallow'?'Shallow super':'Honey super'};
  const s={stage:'closed',layer:'body',subject:null,detail:-1,loadTime:0,loadPlay:false,loadHeld:false,study:0,table:false,cloth:false,swept:false,probe:false,frame:Math.floor(h.width/2),side:0,width:h.width,spider:h.spider,flight:w.flight,rim:false,rimTime:0,frozen:false,focusPose:-1,trace:sign(h),hunt:h.prey.find(p=>p[0]===g.day)?.[1]||'',
    pull:0,ready:false,cover:0,startPull:0,zoom:1,pitch:0,yaw:0,x:0,y:0,motion:g.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches};
  let camera=null,toolsScroll=0,frame=null,scene,marks=[],dirty=true,last=0,request=0,closing=false,pan=false,
    minutes=0,lifts=0,rough=false,smoke=0,lastSmoke=0,tool=false,spiderChoice='',message=entrance(g,h,w),recordFailed=false;
  const seen=new Set(),faces=new Set(),recorded=new Map(),brushed=new Set();
  const barKey=()=>s.layer+'/'+s.frame;
  let currentFace=null,pins=[],forcedLift=false;
  const work=freshWork();
  function spend(n){
    const used=Math.min(budget-minutes,n);
    workMinutes(work,used,s.stage,s.layer,!!h.parts.super);
    minutes+=used;
  }
  function closingWork(){
    const saved={...work};
    workMinutes(saved,2,s.stage,s.layer,!!h.parts.super);
    return saved;
  }
  let sketch=null,centralSeen=false,storageOnly=true,upperSeen=false;
  const layers=new Set();
  dialog.classList.add('beltVisit');dialog.classList.remove('noNotes','hasTray');
  dialog.innerHTML=`<div class="visit"><div class="visitHead"><div><p class="kicker">${hiveName(h.name)} • ${w.temp}°F • ${w.name}</p><h2 id="viewTitle">At the entrance</h2></div><span id="elapsed"></span>${act('finish',icon('close')+'<span>End visit</span>','close','aria-label="End visit"')}</div>
  <div class="visitBody"><div class="stage"><canvas tabindex="0" aria-label="Hive model. Arrow keys turn. Plus and minus zoom. F flips the frame. R resets the view."></canvas><button type="button" class="modelStatus" data-action="view" data-key="graphics" aria-label="Inspection graphics" title="Inspection graphics" disabled>Opening field kit…</button><div class="ruler"></div><div class="smoke" aria-hidden="true"></div>
  <div class="orbit">${act('left','↶','', 'aria-label="Turn left"')}${act('right','↷','','aria-label="Turn right"')}${act('out',icon('minus'),'','aria-label="Zoom out"')}${act('in',icon('plus'),'','aria-label="Zoom in"')}${act('pan','Pan')}${act('reset','Reset')}</div><div class="burnGauge" hidden></div><div class="toolTarget"></div><div class="fuelTray" role="group" aria-label="Smoker" hidden></div></div>
  <section class="visitPanel" aria-label="Inspection controls" tabindex="0"><div id="viewNote" role="status"></div><div id="viewTools"></div></section></div><div class="toolCue" aria-live="polite"></div><div class="inspectionHud" role="group" aria-label="Hive tools" hidden></div></div>`;
  const $=v=>dialog.querySelector(v);
  let canvas=$('canvas');
  dialog.showModal();document.body.classList.add('modal');
  let preview=null;
  const placeGrip=frameGrip($('.stage'),s,signal,{
    move(progress){
      if(progress>0&&!preview){
        preview=frameData(g,h,s.frame,0,s.layer,scene?.waxPixels);scene?.showPull?.(preview);
      }
      s.pull=progress;dirty=true;
    },
    lift(){action('lift')},
    cancel(){inform('Frame seated. Drag farther or tap the arrow to lift gently.')}
  });
  function specimenPanel(){
    const index=s.subject,card=species[index],parts=studyParts(index,cases);
    const title=index===6?frame.cup.kind:card.name;
    let html=act('back',icon('back')+'Return to '+(s.stage==='frame'?'frame':'hive'),'primary')+
      `<p class="kicker">${isCell(index)?'Cell study':'Field guide'}</p><h3>${esc(title)}</h3>`;
    if(index===6)html+=(frame.cup.full?hint(cellCare,true):'')+queenLesson(frame.cup);
    if(isCell(index)){
      html+=`<p>${esc(card.body)}</p>`;
      if(index<12){
        const [day,stage,detail]=studyDays[s.study];
        html+=`<div class="ageStrip"><p class="kicker">Worker development example</p>
          <div role="group" aria-label="Choose an example day">${studyDays.map(([n],i)=>
            act('age'+i,n,s.study===i?'active':'',`aria-pressed="${s.study===i}" aria-label="Day ${n}"`)).join('')}</div>
          <p><strong>Day ${day} · ${stage}</strong></p><p>${detail}</p>
          <small>This cutaway is a lesson. You cannot see through a wax cap. Changing the example leaves the hive and the calendar alone.</small></div>`;
      }else html+=hint('This section shows one possible interior. The cutaway changes nothing in the hive.');
      html+=`<p class="subtle">${esc(card.size)}</p>`;
    }else{
      html+=`<p>${esc(card.size)}</p>`;
      if(parts.length){
        html+=`<div class="lensBody"><div class="lensParts" role="group" aria-label="Anatomy">${parts.map(([name],i)=>
          act('part'+i,esc(name),s.detail===i?'active':'',`aria-pressed="${s.detail===i}"`)).join('')}</div>`;
        html+=s.detail>=0?`<p class="lensNote" role="status"><strong>${esc(parts[s.detail][0])}</strong> ${esc(parts[s.detail][1])}</p>`:'';
        if(pollenView(s))html+=loadPanel(s);
        html+='</div>';
      }else html+=`<p><strong>${esc(card.features)}</strong></p>`;

      html+=`<p>${esc(card.body)}</p>`;
    }
    const lessons=['mites','pests','pests','handling','queen','spider','queen','spider','gap','brood','brood','brood','dearth','honey','space'];
    return html+lessonLink(lessons[index]||'brood');
  }
  function focusPart(index){
    if(s.subject===null||!studyParts(s.subject,cases)[index])return;
    const same=s.detail===index;
    reset();s.detail=same?-1:index;
    if(pollenView(s))chooseLoad(s,2,scene.mode==='Illustrated');
    else if(!same&&scene.mode!=='Illustrated'){
      // The underside (especially a mite's legs) needs a different first view.
      const angle=[
        [[.17,.12],[-2.91,.16,.91],[.11,-.6]],
        [[-.38,.28],[.48,.38],[2.93,-.16,1.08]],
        [[-.34,.15,1.86],[-2.33,-.21,2.14],[-2.48,.12,1.94]]
      ][s.subject]?.[index]||(
        isBee(s.subject)?[[.47,.4],[.29,.05],[.84,.17],[-.46,-.2],[.73,-.12],[.12,-.17]][index]:
        s.subject===5?[[.01,-.02,2.14],[-.5,-.19,2.25],[.41,-.83,1.78],[.51,-1.61,2.16],[-.56,-.29,2.38],[-.62,-2.9,2.33],[1.12,-.26,1.92]][index]:
        s.subject===7?[[.04,-.14],[.94,.52,.85],[-1.72,.45,.99]][index]:[0,-.11]);
      s.pitch=angle[0];s.yaw=angle[1];s.zoom=angle[2]??(s.subject<3?1.54:1.84);
    }
    refresh();$('[data-key="part'+index+'"]')?.focus({preventScroll:true});
    if(pollenView(s))reveal($('.loadPanel'),'start');
    else reveal($('.lensNote'));
  }
  // No time passes while reading, moving the camera or selecting tools.
  const burner=kitState();
  const protectedBars=new Set();
  let completedFrame=false,notes=true;
  function gripReady(){return tool&&burner.pick==='grip'&&s.stage==='open'&&!s.rim&&!s.table&&s.subject===null}
  function onBar(n){
    if(s.stage!=='open'||s.rim||s.table||s.subject!==null)return;
    if(gripReady()&&n!==s.frame)return inform('Lift the loosened bar, or select a different frame in Notes.');
    if(n!==s.frame)action('frame'+n);
    if(burner.pick==='tool'&&!tool)return action('tool');
    if(gripReady())return action('lift');
  }
  function choose(key){
    const load=litLoad(burner,minutes);
    if(key==='notes'){
      notes=!notes;dialog.classList.toggle('noNotes',!notes);
      $('.inspectionHud [data-key=notes]')?.setAttribute('aria-expanded',String(notes));
      if(notes)$('.visitPanel').scrollTop=0;
      dirty=true;return true;
    }
    if(key==='burner'){
      burner.tray=!burner.tray;burner.pick='';
    }else if(key==='hideKit'||key==='keepWorking'){
      burner.tray=false;burner.closing=false;
    }else if(key==='unfill'){
      burner.filled='';burner.tray=true;
    }else if(key.startsWith('fill-')){
      const kind=key.slice(5);
      if(load||!Object.hasOwn(fuels,kind)||charges(burner.loads)+fuels[kind].units>g.fuel)return true;
      burner.filled=kind;burner.tray=true;
    }else if(key==='light'){
      if(minutes+2>budget||!ignite(burner,minutes+1,g.fuel))return true;
      spend(1);s.rim=s.table=false;reset();message='Smoker lit. The game clock only advances when you work.';
    }else if(key==='aimSmoke'){
      if(!load||burner.wait||s.stage==='frame')return true;
      burner.tray=false;burner.pick='smoker';s.rim=s.table=false;reset();
    }else if(key==='settle'){
      if(!burner.wait||s.stage!=='closed')return true;
      // One simulation tick includes observing the entrance and preparing the cover.
      spend(1);burner.wait=false;burner.pick='';message='Check the guards, then select the lid.';
    }else if(key==='putOut'||key==='putOutFinish'){
      putOut(burner,minutes);burner.closing=false;
      message='Smoker extinguished.';
      if(key==='putOutFinish'){finish();return true}
    }else if(key.startsWith('pick-')){
      const toolName=key.slice(5);
      if(toolName==='grip'&&!tool||toolName==='tool'&&tool||toolName==='hand'&&(!smoke||burner.wait))return true;
      burner.tray=false;burner.pick=burner.pick===toolName?'':toolName;
      message=burner.pick==='grip'?'The grippers hold the top bar securely for a straight lift.':'';
      if(burner.pick==='hand')reset();
    }else return false;
    refresh();return true;
  }
  function placeTool(point){
    const el=$('.sceneTool');if(!el||el.classList.contains('gripCommand'))return;
    const x=point?.x??canvas.clientWidth*.5,y=point?.y??canvas.clientHeight*.52;
    const pending=el.hidden;
    if(pending)el.hidden=false;
    const hw=Math.min(canvas.clientWidth/2,el.offsetWidth/2+4);
    const px=clamp(x,hw,canvas.clientWidth-hw),py=clamp(y,28,Math.max(28,canvas.clientHeight-68));
    const left=Math.round(px)+'px',top=Math.round(py)+'px';
    if(el.style.left!==left)el.style.left=left;
    if(el.style.top!==top)el.style.top=top;
    // Do not expose a tap target at a temporary position while waiting for the projection.
    if(pending&&guide)highlightInspection(s.stage,tool,s.subject,s.side,guide,completedFrame,el.dataset.key);
    if(el.dataset.key==='smoke'){
      const puff=$('.smoke');puff.style.left=(px-canvas.clientWidth*.18)+'px';puff.style.top=(py-canvas.clientHeight*.14)+'px';
    }
  }
  function drawKit(lab){
    const frameHeld=s.stage==='frame',queen=frameHeld&&protectedBars.has(barKey());
    const paired=frameHeld&&recorded.has(barKey()+'-0')&&recorded.has(barKey()+'-1');
    const ui=toolbelt({g,s,kit:burner,minutes,smoke,budget,loose:tool,done:completedFrame,queen,paired,guide});
    const hud=$('.inspectionHud'),tray=$('.fuelTray'),badge=$('.burnGauge');
    hud.hidden=false;hud.innerHTML=ui.belt;
    hud.querySelector('[data-key=notes]')?.setAttribute('aria-expanded',String(notes));
    const bubble=$('.toolTarget');bubble.innerHTML=ui.target;
    // The draggable grip is centered on the same real bar as the accessible lift command.
    if(bubble.firstElementChild){
      if(gripReady())bubble.firstElementChild.classList.add('gripCommand');
      else bubble.firstElementChild.hidden=true;
    }
    tray.hidden=!ui.popover;tray.innerHTML=ui.popover;
    badge.hidden=!ui.status;badge.innerHTML=ui.status;
    const line=$('.toolCue');
    line.innerHTML='<span>'+esc(ui.cue)+'</span>';
    if(frameHeld&&!lab){
      const faces=[0,1].map(i=>(i?'B':'A')+(recorded.has(barKey()+'-'+i)?' ✓':' ·')).join('  ');
      line.insertAdjacentHTML('afterbegin','<b>'+faces+'</b>');
    }
    if(ui.popover)line.innerHTML='<span>'+(burner.closing?'Extinguish before leaving':'Smoker')+'</span>';
    stage.classList.toggle('hasFuel',!!ui.status);stage.classList.toggle('hasHud',!lab);
    stage.classList.toggle('keeperView',!lab&&!frameHeld&&!s.table&&!s.rim);
    stage.classList.toggle('frameView',!lab&&frameHeld);
    stage.classList.toggle('specimenView',lab);
    dialog.classList.toggle('hasTray',!!ui.popover);
    for(const el of [hud,$('.visitPanel'),$('.orbit'),canvas])el.inert=!!ui.popover;
    if(ui.popover)tray.querySelector('button.primary:enabled,button:enabled')?.focus({preventScroll:true});
    return ui.next;
  }
  function refresh(){
    const index=['closed','open','frame'].indexOf(s.stage);
    const lab=s.subject!==null,effect=bellows(puffs,minutes);
    const cue=guardSign(h,w,minutes,rough,effect,!!lifts);
    s.ready=gripReady();s.held=burner.pick;s.showCup=frame?.cup?.full;s.cover=effect.cover;
    if(!s.ready){s.pull=0;placeGrip(null)}
    $('#viewTitle').textContent=lab?(s.subject===6?frame.cup.kind:species[s.subject].name):s.stage==='frame'?`Frame ${s.frame} • face ${s.side?'B':'A'}`:title[index];
    $('#elapsed').innerHTML=tag(minutes+' min • '+(rough||effect.excess||cue==='Veil bumps'?'Agitated':cue==='More guards in flight'||minutes>23?'Restless':'Calm'),rough||effect.excess||cue==='Veil bumps'?'warn':'');
    $('[data-key="pan"]').classList.toggle('active',pan);
    const nextTool=drawKit(lab);
    let html='';
    if(lab){
      html=specimenPanel();
      if(s.subject===5){
        html+=currentTrace(s.trace);
        if(s.spider)html+=row(act('leave','Leave it'),act('move','Relocate'),act('remove','Remove','danger'));
        html+=lidHistory(g,h,true);
      }
    }else{
      html=`<p class="kicker">Step ${index+1} / 3</p><p>${description[index]}</p>`;
      if(!index)html+=handlingNotes(guide)+
        (guide?'':foldCaution('Open without smoke',act('quick','Pull quickly','danger')))+kitNote(g,kit);
      if(index===1){
        if(s.spider||s.trace==='traces'){
          const cover=s.trace==='silk'||s.trace==='traces';
          const closer=s.trace==='silk'?'See the silk':s.trace==='traces'?'See the cast skin':
            s.motion&&s.hunt?'Replay today’s catch':'Watch the rim';
          html+=row(act('species5',cover?'Study a jumper':'Little visitor under the lid','visitor'),
            act('watch',s.rim?'Back to hive':closer,'small'));
          if(s.rim)html+=movement(s);
          else if(s.trace!=='jumper')html+=currentTrace(s.trace);
        }
        if(!s.rim){
          const stand=scene.mode.startsWith('3D')?act('table',s.table?'Back to the bars':'Show box stands',s.table?'active small':'small'):'';
          html+=row(stand,work.fitted?tag('Spare bars covered'):act('cloth','Cover spare bars · 2 min','small'));
          if(s.table)html+=hint('Tap a box to work there. The upper boxes and lid sit on a clean rest. Looking around takes no game time.');
        }
        if(!s.rim){
          if(h.parts.super||h.parts.expansion)html+=row(...Object.keys(boxes).filter(k=>h.parts[k]).map(k=>act('box-'+k,boxes[k],s.layer===k?'active small':'small')));
          html+=`<div class="frames" aria-label="Choose a frame">${Array.from({length:h.width},(_,i)=>act('frame'+(i+1),i+1,i+1===s.frame?'active':'',`aria-label="Frame ${i+1}"`)).join('')}</div>`;
          if(!guide&&!protectedBars.has(barKey()))html+=foldCaution('Force it',act('yank','Force it','danger'));
          if(tool&&kit.slow&&!s.rim&&!s.table)html+=hint('The long cuffs add one game minute to a gentle lift.');
          if(tool&&!s.rim&&!s.table)html+=hint('Grippers hold the center of a loose top bar. Tap or drag up to lift without forcing it.');
        }
        html+=act('finish','Replace lid & record','wide');
      }
      if(index===2){
        const present=[...frame.pests.map(p=>p.index),...(frame.queen?[4]:[]),3,...(frame.drone?[8]:[])];
        const wood=workingFrame(h.parts[frameKey(s.layer)],s.frame);
        if(frame.cup)html=act('cup',esc(frame.cup.kind),'visitor')+(frame.cup.full?hint(cellCare,true):'')+html;
        if(recorded.has(barKey()+'-0')&&recorded.has(barKey()+'-1'))html+=tag('Frame record ready for Workshop');
        if(wood?.drawn!==undefined)html+=hint(wood.drawn+'% of the new comb is drawn. '+(wood.drawn<100?'Building wax takes time and a good flow.':'These frames can carry a full load.'));
        html+=tag(boxes[s.layer])+(frame.upper?hint('Brood on a honey frame. Leave the two center frames for the bees.',true):'');
        html+=`<p class="kicker">Look closer</p>`+row(...present.map(i=>act('species'+i,species[i].name,'small')));
        html+=currentFace.sketchWorkers?row(tag('Worker sketch saved for closing')):
          brushed.has(barKey())?hint('The brush moved workers. Choose an undisturbed side for a drawing.'):
            row(act('sketchWorkers','Sketch workers · 1 min','small',minutes>=budget?'disabled':''));

        const cells=cellNames.map((_,n)=>n).filter(n=>currentFace.types&(1<<n));
        html+=`<div class="cellList">${cells.map(i=>act('cell'+i,`<i class="swatch c${i}"></i>${cellNames[i]}`,'plain')).join('')}</div>`;
        html+=act('finish','Return frame & close hive','wide');
        html+=row(act('probe',s.probe?'Tap bees & cells':'Focus on cells',s.probe?'active small':'small'),
          g.gear.rest&&s.swept?tag('Edges brushed'):'',
          !guide&&!protectedBars.has(barKey())?act('press','Press frame down quickly','quiet small'):'');
        if(s.probe)html+=hint('Tap through the bees to study the cell under them. The list works at any zoom.');
      }
      html+=`<div class="tools">${act('study','Study +5 min','small',!index?'disabled':'')}</div>`;
      html+=bellowsPanel({...effect,burn:remaining(litLoad(burner,minutes),minutes),restart:false},g.fuel-charges(burner.loads),cue,puffs);
      const cold=exposure(closingWork(),w);
      if(!index&&w.temp<55)html+=hint('Chilly day. Consider an outside check only.',true);
      if(index&&w.temp<57)html+=hint(Math.max(cold.deep,cold.upper)>0?
        'Cold air is reaching the brood. More time open can cost developing bees.':
        'Cold weather. A cloth protects other bars. A lifted frame is still exposed.',Math.max(cold.deep,cold.upper)>0);
      if(minutes>=budget)html+=hint('End this visit to make another lift.',true);
    }
    $('#viewTools').innerHTML=(recordFailed?act('discardVisit','Leave unsaved visit','danger'):'')+html;
    $('#viewNote').textContent=message;
    if(guide&&!$('.sceneTool[hidden]'))highlightInspection(s.stage,tool,s.subject,s.side,guide,completedFrame,nextTool);
    dirty=true;
  }
  function reset(){
    Object.assign(s,{rim:false,detail:-1,loadTime:0,loadPlay:false,loadHeld:false,zoom:1,pitch:0,yaw:0,x:0,y:0});pan=false;dirty=true;
  }
  function inform(txt){message=txt;$('#viewNote').textContent=txt}
  function zoom(n){s.zoom=clamp(n,.7,pollenView(s)&&scene.mode!=='Illustrated'?7.5:s.subject!==null?3.2:s.rim?16:6);dirty=true}
  function turn(dx,dy){
    if(pan){s.x=clamp(s.x+dx,-canvas.clientWidth,canvas.clientWidth);s.y=clamp(s.y+dy,-canvas.clientHeight,canvas.clientHeight)}
    else{
      s.yaw+=dx*.009;s.pitch+=dy*.009;
      if(s.subject===null){
        const over=s.stage!=='frame'&&!s.table&&!s.rim;
        const gentle=s.stage==='frame'&&protectedBars.has(barKey());
        s.yaw=clamp(s.yaw,over?-.32:-1.32,over?.32:1.32);
        const tilt=gentle?.22:1.25;
        s.pitch=clamp(s.pitch,over?-.21:-tilt,over?.17:tilt);
      }
    }
    dirty=true;
  }
  function identify(index){
    if(s.subject!==null||!species[index])return;
    if(index===6&&!frame?.cup)return;
    if(!isCell(index)){
      seen.add(index);
      if(s.stage==='frame'&&currentFace)currentFace.seen|=1<<index;
    }
    toolsScroll=$('.visitPanel').scrollTop;
    notes=true;dialog.classList.remove('noNotes');burner.pick='';
    camera={table:s.table,rim:s.rim,zoom:s.zoom,pitch:s.pitch,yaw:s.yaw,x:s.x,y:s.y,pan};
    s.subject=index;reset();s.study=cutawayDefault[index-9]??0;
    message=isCell(index)?'Rotate the cutaway or choose another example. The hive clock stays still.':
      scene.mode==='Illustrated'?'Use the anatomy buttons for identification.':'Drag to rotate the specimen. The scale bar follows magnification.';
    refresh();$('[data-key="back"]')?.focus({preventScroll:true});
    $('.visitPanel').scrollTop=0;
    if(innerWidth<=720)dialog.scrollTop=0;
  }
  function back(){
    const id=s.subject;s.detail=-1;s.subject=null;s.loadPlay=s.loadHeld=false;Object.assign(s,camera);pan=camera.pan;
    message='Returned to the same view.';refresh();$('.visitPanel').scrollTop=toolsScroll;
    const key=isCell(id)?'cell'+(id-9):id===6?'cup':'species'+id;
    $('[data-key="'+key+'"]')?.focus({preventScroll:true});
  }
  function prepare(){
    frame=preview&&!s.side?preview:frameData(g,h,s.frame,s.side,s.layer,scene?.waxPixels);
    preview=null;
    currentFace=recordFace(recorded,frame,s.frame,s.side);
    if(frame.cup?.full){
      protectedBars.add(barKey());
      s.pitch=clamp(s.pitch,-.22,.22);
    }
    completedFrame||=protectedBars.has(barKey())||(recorded.has(barKey()+'-0')&&recorded.has(barKey()+'-1'));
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
    if(closing||changingGraphics)return;
    if(!discard&&litLoad(burner,minutes)){
      if(s.subject!==null)back();
      burner.closing=true;burner.tray=false;burner.pick='';refresh();return;
    }
    putOut(burner,minutes);
    closing=true;
    if(!discard&&(s.stage!=='closed'||smoke||burner.loads.length)){
      try{
        const result=await commit({type:'inspection',opened:s.stage!=='closed',minutes:clamp(minutes+2,2,80),frames:lifts,puffs,unsealed,smoke,fuelLoads:burner.loads,smokeAge:smoke?Math.max(0,clamp(minutes+2,2,80)-lastSmoke):0,rough,work:closingWork(),spiderChoice,records:[...recorded.values()],faces:[...faces],seen:[...seen],sketch,layers:[...layers],centralSeen,storageOnly,upperSeen});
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
    if(closing||changingGraphics)return;
    if(key==='finish')return finish();
    if(key==='discardVisit'&&recordFailed)return finish(true);
    if(key==='graphics')return changeGraphics();
    if(!scene)return;
    if(burner.closing&&!['putOutFinish','keepWorking'].includes(key))return;
    if(burner.tray&&!['hideKit','unfill','light','fill-pine','fill-grass','aimSmoke','putOut'].includes(key))return;
    if(choose(key))return;
    if(burner.closing||burner.tray)return;
    if(key==='smoke'&&(!canPuff(litLoad(burner,minutes),minutes)||burner.pick!=='smoker'||smoke>=3||s.stage==='frame'||burner.wait))return;
    if(key==='lift'&&!gripReady())return;
    if(key==='tool'&&(s.stage!=='open'||tool||burner.pick!=='tool'))return;
    if(key==='open'&&(burner.pick!=='hand'||!smoke||burner.wait))return;
    if(key==='flip'&&s.stage==='frame'&&protectedBars.has(barKey()))return inform(cellCare);
    if(['press','brush','yank'].includes(key)&&protectedBars.has(barKey()))return inform(cellCare);
    if(key==='brush'&&burner.pick!=='brush')return;
    if(key==='quick'&&guide||key==='yank'&&guide)return;
    if(key.startsWith('frame')&&s.stage!=='open')return;
    if(key==='return'&&s.stage!=='frame')return;
    if(key.startsWith('box-')||['table','watch','cloth','study','sketchWorkers','probe'].includes(key))burner.pick='';
    if(preview&&key!=='lift'&&(key.startsWith('box-')||key.startsWith('frame')||['return','reset','yank'].includes(key))){
      preview=null;s.pull=0;scene.showPull?.(null);
    }
    if(key==='back')return s.subject!==null&&back();
    if(key==='reset'){reset();return refresh()}
    if(key==='pan'){pan=!pan;return refresh()}
    if(key==='left'||key==='right'){const was=pan;pan=false;turn(key==='left'?-34:34,0);pan=was;return}
    if(key==='in'||key==='out')return zoom(s.zoom*(key==='in'?1.35:1/1.35));
    if(key==='table'&&s.stage==='open'){
      const next=!s.table;reset();s.table=next;
      message=next?'The gold bar marks your active box. Select another box to move it into reach.':'Back to the numbered bars.';
      return refresh();
    }
    if(key==='probe'&&s.stage==='frame'){
      s.probe=!s.probe;return refresh();
    }
    if(key.startsWith('freeze')&&s.rim){
      const n=+key.slice(6);
      if(!moments[n])return;
      s.focusPose=n;s.frozen=true;s.rimTime=moments[n][1];refresh();
      $('[data-key="'+key+'"]')?.focus({preventScroll:true});return;
    }
    if(key==='holdRim'&&s.rim&&s.motion){
      s.frozen=!s.frozen;s.focusPose=-1;
      if(!s.frozen){last=performance.now();if(s.rimTime>=rimEnd)s.rimTime=0}
      refresh();$('[data-key="holdRim"]')?.focus({preventScroll:true});return;
    }
    if(key==='watch'||key==='replay'){
      s.table=false;
      if(s.rim&&key==='watch'){reset();message='Back to the whole box.'}
      else{
        reset();s.rim=true;last=performance.now();s.pitch=-.37;s.yaw=.24;s.zoom=10;
        const covered=s.trace==='silk'||s.trace==='traces';
        s.frozen=!s.motion||covered;s.focusPose=s.frozen&&!covered?0:-1;s.rimTime=s.frozen?moments[0][1]:0;
        if(scene.mode==='Illustrated'){s.pitch=0;s.yaw=0}
        if(covered){message='Study the signs under the cover. The game clock stays still.';return refresh()}
        message=s.hunt?'Today’s record • one '+(s.hunt==='bee'?'worker':'fly')+' caught. Watching again costs no bees.':'A visitor rests near the rim. No catch recorded today.';
      }
      return refresh();
    }
    if(key==='cup'&&s.stage==='frame'&&frame?.cup)return identify(6);
    if(pollenView(s)&&(key.startsWith('pellet')||key==='playLoad')){
      const flat=scene.mode==='Illustrated',play=key==='playLoad';
      if(play)playLoad(s,flat);
      else if(!chooseLoad(s,Number(key.slice(6)),flat))return;
      if(!play||s.loadPlay&&!s.loadTime)pan=false;
      refresh();$('[data-key="'+key+'"]')?.focus({preventScroll:true});
      reveal($('.loadPanel'));return;
    }
    if(key.startsWith('part')&&s.subject!==null)return focusPart(+key.slice(4));
    if(key.startsWith('age')&&s.subject>=9&&s.subject<12){
      const step=+key.slice(3);if(!studyDays[step])return;
      reset();s.study=step;refresh();$('[data-key="'+key+'"]')?.focus({preventScroll:true});
      return;
    }
    if(key.startsWith('species'))return identify(+key.slice(7));
    if(key.startsWith('cell')&&s.stage==='frame'){
      const n=+key.slice(4);if(currentFace?.types&(1<<n))return identify(9+n);
    }
    if(['leave','move','remove'].includes(key)){
      spiderChoice=key;s.spider=key==='leave';
      if(!s.spider)s.trace=s.trace==='cast'?'traces':'';
      back();if(!s.spider&&s.rim){reset();refresh()}return inform('Choice noted. It takes effect when you close the hive.');
    }
    if(minutes>=budget&&key!=='return')return inform('End this visit to make another lift.');
    if(key==='cloth'&&s.stage==='open'&&!work.fitted){
      spend(2);s.cloth=work.fitted=true;
      message='Cloth over the unused bars. The working gap stays clear.';
    }else if(key==='sketchWorkers'&&s.stage==='frame'&&!brushed.has(barKey())&&!currentFace.sketchWorkers){
      spend(1);currentFace.sketchWorkers=true;
      message='This side is marked. Close the hive to study a denser drawing in Journal. The moving workers are a small sample.';
    }else if(key==='brush'&&s.stage==='frame'&&!s.swept&&g.gear.rest){
      burner.pick='';spend(1);s.swept=true;brushed.add(barKey());s.clearAt=performance.now()*.001;work.cleared++;
      message='The workers move away from the wood. Return the frame gently.';
    }else if(key==='open'||key==='quick'){
      if(s.stage!=='closed')return;
      burner.pick='';burner.wait=false;
      unsealed=minutes;s.stage='open';rough=key==='quick';if(rough)recordForce(work,'cover');spend(rough?1:2);message=rough?'The guard buzz rises.':(h.parts.super||h.parts.expansion?'Lid and upper boxes supported on the rest. Choose a box and a numbered bar.':'Lid set on the rest. Pick a numbered bar.');reset();buzz(rough?1:.4);
    }else if(key.startsWith('box-')){
      const layer=key.slice(4);if(!h.parts[layer]||s.layer===layer)return;
      spend(2);work.moves++;s.layer=layer;tool=false;reset();
      message=boxes[layer]+' in reach. Other boxes are supported on the rest. Check the bars before lifting.';
    }else if(key.startsWith('frame')){
      if(burner.pick==='grip')burner.pick='';
      s.table=false;s.frame=Number(key.slice(5));message='Selected frame '+s.frame+'.';tool=false;
    }else if(key==='tool'){
      burner.pick='';s.table=false;tool=true;spend(1);message='The propolis seal gave way cleanly.';
    }else if(key==='lift'||key==='yank'){
      if(lifts>=20)return inform('Close this visit before lifting any more frames.');
      if(key==='lift'&&minutes+kit.lift>budget)return inform('Close this visit before lifting any more frames.');
      forcedLift=key==='yank';if(forcedLift)recordForce(work,s.layer);
      burner.pick='';s.table=false;s.swept=false;s.probe=false;s.startPull=s.pull;s.stage='frame';s.side=0;
      rough=rough||forcedLift;reset();lifts++;spend(forcedLift?1:kit.lift);
      prepare();message=frame.upper?'A brood patch among honey cells. Examine the middle frames.':s.layer==='super'?'This is the honey super. Compare empty cells to pale caps. Check the brood box for eggs.':'Tap a cell to identify its contents. Look for a patch of young brood.';buzz(rough?1:.35);
    }else if(key==='flip'&&s.stage==='frame'&&s.subject===null){
      s.side=1-s.side;spend(1);prepare();message='Face '+(s.side?'B':'A')+'. Compare the pattern on both sides.';
      if(s.motion&&scene.mode==='Illustrated')canvas.animate([{transform:'perspective(700px) rotateY(85deg)'},{transform:'perspective(700px) rotateY(0)'}],{duration:290,easing:'ease-out'});
    }else if(key==='return'||key==='press'){
      if(key==='press'){
        if(!forcedLift)recordForce(work,s.layer);
        rough=true;buzz(1);message='Workers scatter at the edge. The hard return can injure bees.';
      }else{spend(1);message='Frame seated. Choose another or close gently.'}
      burner.pick='';s.stage='open';s.probe=false;s.swept=false;tool=false;reset();
    }else if(key==='study'){
      spend(5);message='A longer look costs simulated time. There is no real-world timer.';
    }else if(key==='smoke'&&smoke<3){
      const time=1,load=litLoad(burner,minutes);
      if(minutes+time>budget)return inform('End this visit to make another lift.');
      load.used++;burner.pick='';burner.wait=s.stage==='closed';
      spend(time);smoke++;lastSmoke=minutes;puffs.push(minutes);
      message=bellows(puffs,minutes).excess?'Too much smoke. Agitation is rising.':'Smoke drifts away. Defenses can still rise.';
      if(s.motion)$('.smoke').animate([{opacity:0,transform:'translateY(0) scale(.35)'},{opacity:.9,offset:.18},{opacity:0,transform:'translateY(-86px) scale(1.8)'}],{duration:1750});
    }
    minutes=Math.min(budget,minutes);refresh();
    const next={sketchWorkers:'flip',open:'pick-tool',quick:'pick-tool',tool:'pick-grip',lift:frame?.cup?.full?'return':'flip',yank:'return',return:'pick-tool'}[key];
    if(next){
      const target=$('[data-key="'+next+'"]');
      target?.focus({preventScroll:true});
      if(['lift','open','quick','yank','return','press'].includes(key))$('.visitPanel').scrollTop=0;
      else reveal(target);
    }
  }
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-action="view"]');if(b&&b.isConnected&&!b.disabled){
      if(/^frame\d+$/.test(b.dataset.key)&&burner.pick==='tool')onBar(+b.dataset.key.slice(5));
      else action(b.dataset.key);
    }},{signal});
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(burner.tray||burner.closing)choose('hideKit');else if(s.subject!==null)back();else finish()},{signal});
  const pointers=new Map();let origin=null,dist=0,travel=0;
  function distance(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  function bind(){
    const point=e=>({x:e.clientX,y:e.clientY});
    const start=e=>{
      if(!scene||changingGraphics||burner.tray||burner.closing||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));
      if(pointers.size===1){origin=point(e);travel=0}else{dist=distance();travel=22}
    };
    canvas.addEventListener('pointerdown',start,{signal});
    // A large specimen target can cover the start of a pan. Capture it
    // on the canvas too. An unmatched release is never a cell selection.
    const surface=canvas;
    stage.addEventListener('pointerdown',e=>{
      if(surface===canvas&&e.target.closest('.spot'))start(e);
    },{signal});
    canvas.addEventListener('pointermove',e=>{
      const old=pointers.get(e.pointerId);if(!old)return;
      const dx=e.clientX-old.x,dy=e.clientY-old.y;travel+=Math.hypot(dx,dy);pointers.set(e.pointerId,point(e));
      if(pointers.size>1){const next=distance();zoom(s.zoom*next/Math.max(1,dist));dist=next;return}
      turn(dx,dy);
    },{signal});
    function inspectCell(x,y){
      const cell=scene.hit(x,y);
      if(cell===-1)return inform('No comb here yet. Look closer to the top bar for drawn cells.');
      if(cell!=null)action('cell'+cell);
    }
    canvas.addEventListener('pointerup',e=>{
      if(!pointers.delete(e.pointerId)||!origin)return;
      const moved=travel>8||Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>8;
      if(!pointers.size)origin=null;
      if(moved||pointers.size)return;
      const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      if(s.subject!==null){
        const nearest=pins.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.d-b.d)[0];
        if(nearest?.d<=Math.max(26,Math.min(51,r.width*.065)))focusPart(nearest.i);
        return;
      }
      if(burner.tray||burner.closing)return;
      if(s.stage==='closed')return;
      if(s.stage==='open'&&!s.rim&&!s.table&&(burner.pick==='tool'||burner.pick==='grip')){
        const n=scene.pickBar?.(x,y);
        if(n)return onBar(n);
      }
      if(s.stage==='frame'&&s.probe){
        return inspectCell(x,y);
      }
      if(s.stage==='open'&&s.table){
        const selected=scene.pickBox?.(x,y);
        if(selected&&selected!==s.layer)action('box-'+selected);
        else if(selected)action('table');
        return;
      }
      const targets=marks.map(p=>({...p,d:Math.hypot(x-p.x,y-p.y)})).filter(p=>p.d<(s.rim?30:p.index===3?11:24));
      targets.sort((a,b)=>(a.d+(a.index===3?14:0))-(b.d+(b.index===3?14:0)));
      if(targets.length)return identify(targets[0].index);
      if(s.stage==='frame')return inspectCell(x,y);
      if(s.stage==='open'&&!s.rim){
        const bar=scene.pickBar?.(x,y);if(bar)onBar(bar);
      }

    },{signal});
    const release=e=>{pointers.delete(e.pointerId);if(!pointers.size)origin=null};
    canvas.addEventListener('pointercancel',release,{signal});
    canvas.addEventListener('lostpointercapture',release,{signal});
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(s.zoom*Math.exp(-e.deltaY*.0018))},{signal,passive:false});
    canvas.addEventListener('keydown',e=>{
      const d={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowDown:[0,28],ArrowUp:[0,-28]}[e.key];
      if(d){e.preventDefault();turn(...d);return}
      const k={'+':'in','=':'in','-':'out',r:'reset',f:'flip'}[e.key.toLowerCase()];
      if(k){e.preventDefault();action(k)}
    },{signal});
    const resize=new ResizeObserver(()=>dirty=true);resize.observe(canvas);resize.observe($('.modelStatus'));
    signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
  }
  function fallback(){
    if(s.rim)reset();s.table=false;preview=null;s.pull=0;const old=canvas;canvas=old.cloneNode(false);old.replaceWith(canvas);scene=illustrated(canvas);
    if(frame)scene.setFrame(frame);$('.modelStatus').textContent=scene.mode+' • reduced graphics';
  }
  async function changeGraphics(){
    if(!scene||changingGraphics||closing||burner.tray||burner.closing||s.pull>0)return;
    const toggle=$('.modelStatus'),next=scene.mode.includes('high')?'low':'high';
    changingGraphics=true;toggle.disabled=true;
    try{
      graphicsModel??=await import('./view3d.js?v=1-24-0');
      if(closing)return;
      const old=canvas;
      scene.dispose();canvas=old.cloneNode(false);old.replaceWith(canvas);pointers.clear();origin=null;
      try{
        scene=graphicsModel.threeView(canvas,h,next==='high');
        if(frame)scene.setFrame(frame);
        if(preview)scene.showPull?.(preview);
        toggle.textContent=scene.mode;
      }catch(e){fallback();}
      bind();refresh();dirty=true;
      if(scene.mode.startsWith('3D')){
        try{await commit({...g.settings,type:'settings',quality:next})}
        catch(e){inform('Graphics changed for this visit. Your preference could not be saved.')}
      }else inform('Illustrated mode is active. The same frame findings remain available.');
    }catch(e){inform('3D view unavailable. The current inspection remains open.')}
    finally{changingGraphics=false;if(!closing)toggle.disabled=false}
  }
  // The scene loads lazily. Leave End visit and the immediate illustrated
  // alternative usable, without displaying a lid control that drops clicks.
  const stage=$('.stage'),orbit=$('.orbit');
  stage.dataset.yardArt=inspectionArt(h.site,w.snow,h.snow);
  stage.setAttribute('aria-busy','true');orbit.hidden=true;canvas.tabIndex=-1;
  $('#viewNote').textContent=message;
  let timeout,changingGraphics=false,graphicsModel=null;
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
      const model=await Promise.race([import('./view3d.js?v=1-24-0'),skip]);graphicsModel=model;
      if(closing)return;
      scene=model?model.threeView(canvas,h,g.settings.quality==='high'||(g.settings.quality==='auto'&&navigator.hardwareConcurrency>=4&&(innerWidth>720||(navigator.deviceMemory||0)>=4))):illustrated(canvas);
    }
    $('.modelStatus').textContent=scene.mode;
  }catch{
    if(closing)return;
    fallback();
  }finally{clearTimeout(timeout)}
  if(closing)return;
  stage.removeAttribute('aria-busy');orbit.hidden=false;canvas.tabIndex=0;
  $('.modelStatus').disabled=false;
  bind();refresh();
  function draw(ms){
    request=requestAnimationFrame(draw);
    if(changingGraphics||document.hidden||document.getElementById('library')?.open){last=ms;return}
    if(!dirty&&(!s.motion||s.rim&&s.frozen||ms-last<1000/26))return;
    if(s.loadPlay)stepLoad(s,(ms-last)*.001,$);
    if(s.rim&&s.motion&&!s.frozen){
      s.rimTime=Math.min(rimEnd,s.rimTime+Math.min(.15,Math.max(0,ms-last)*.001));
      if(s.rimTime>=rimEnd){s.frozen=true;refresh()}
    }
    dirty=false;last=ms;
    try{
      const out=scene.draw(s,s.motion?ms*.001:0);marks=out.marks;
      pins=out.pins||[];
      const pin=pins[s.detail];
      if(pin&&s.subject!==null){
        let mark=$('.studyPin');
        if(!mark){
          mark=document.createElement('span');mark.className='studyPin';mark.setAttribute('aria-hidden','true');stage.append(mark);
        }
        mark.style.left=pin.x+'px';mark.style.top=pin.y+'px';
      }else $('.studyPin')?.remove();
      placeGrip(out.grip);placeTool(out.tool);
      const qc=s.stage==='frame'&&s.subject===null&&marks.find(p=>p.index===6);
      let pinCell=$('.queenMarker');
      if(qc&&!s.probe){
        if(!pinCell){
          pinCell=document.createElement('button');pinCell.type='button';pinCell.className='queenMarker';
          pinCell.dataset.action='view';pinCell.dataset.key='cup';stage.append(pinCell);
        }
        pinCell.setAttribute('aria-label',globalThis.ApiaryLanguage?.text(frame.cup.kind)??frame.cup.kind);
        pinCell.style.left=qc.x+'px';pinCell.style.top=qc.y+'px';
      }else pinCell?.remove();
      const mm=s.subject!==null?species[s.subject].scale:(s.zoom>2?10:25);
      const ruler=$('.ruler');ruler.hidden=s.stage!=='frame'&&s.subject===null&&!s.rim;
      // Reserve room for the translated renderer name, even on small phones.
      const cap=Math.min(145,Math.max(60,canvas.clientWidth-$('.modelStatus').offsetWidth-58));
      const size=out.scale>0&&mm*out.scale>cap?Math.floor(cap/out.scale*10)/10:mm;
      const len=size*out.scale;ruler.classList.toggle('short',len<55);
      ruler.style.width=len+'px';ruler.textContent=size+' mm';
      const key=marks.find(p=>p.index===5||p.index===0);
      if(key&&s.subject===null&&!s.probe&&!s.table){
        let target=$('.spot');
        if(!target){target=document.createElement('button');target.className='spot';target.dataset.action='view';$('.stage').append(target)}
        target.classList.toggle('rim',s.rim);target.dataset.key='species'+key.index;target.setAttribute('aria-label','Magnify '+species[key.index].name);
        target.style.left=key.x+'px';target.style.top=key.y+'px';
      }else $('.spot')?.remove();
    }catch(e){
      if(scene.mode!=='Illustrated'){scene.dispose();fallback();bind();dirty=true;
        if(pollenView(s)){s.zoom=1;s.x=s.y=s.yaw=s.pitch=0}
        inform('Illustrated mode is active. The same frame findings remain available.')}
      else{cancelAnimationFrame(request);inform('View unavailable. Close the visit and try again.')}
    }
  }
  request=requestAnimationFrame(draw);
}

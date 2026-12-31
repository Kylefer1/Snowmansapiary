import {openCase,caseControl,clearPrompt} from './loss-ui.js?v=1-23-4';
import {dietStart,dietControl,portionPrompt} from './nutrition-ui.js?v=1-23-4';
import {fieldTime,keeperControl} from './keeper-ui.js?v=1-23-4';
import {surveyStart,sheetControl,mountSurvey,changeNumber,checkGuess,refreshSection} from './survey-ui.js?v=1-23-4';
import {atPlan} from './outlook.js?v=1-23-4';
import {weatherNotice} from './weather-ui.js?v=1-23-4';
import {bindLibrary,libraryShelf,lessonLink} from './reader.js?v=1-23-4';
import {deliveryQuestion,updateBuyer} from './buyers-ui.js?v=1-23-4';
import {storageQuestion} from './lots-ui.js?v=1-23-4';
import {moveHours,moveCost} from './ground.js?v=1-23-4';
import {updateLevel,levelDetails} from './ground-ui.js?v=1-23-4';
import {showAge,queenQuote} from './queen-ui.js?v=1-23-4';
import {nucPlan,exchangePlan} from './apiary.js?v=1-23-4';
import {workPrompt} from './frame-work.js?v=1-23-4';
import {reviewCatch} from './scouts.js?v=1-23-4';
import {mountSwarm} from './swarm-art.js?v=1-23-4';
import {quoteBed} from './habitat.js?v=1-23-4';
import {VERSION,IMPROVEMENTS,PROFILES,PLOTS,SITES,STOCK,VENDORS,EPOCH,DAY,GEAR,QUEENS,STANDS} from './data.js?v=1-23-4';
import {budgetStart,budgetChange,paymentQuestion,updateOrder,deferredQuote,supplierReminder} from './cash-ui.js?v=1-23-4';
import {billWindow} from './supplier-bills.js?v=1-23-4';
import {fightWatch,reserveNotice} from './robbery.js?v=1-23-4';
import {coldWatch} from './winter.js?v=1-23-4';
import {stamp,sky,date,localSeasonDay,dollars,season,profile,check,hive,site,active,clamp,marketIn,countLabel} from './core.js?v=1-23-4';
import {fresh,scenario,sandbox,nextEnterprise} from './engine.js?v=1-23-4';
import {runAction} from './runner.js?v=1-23-4';
import {DB,Vault,SLOTS,encode,decode,MAX_FILE,Conflict} from './vault.js?v=1-23-4';
import {inspect} from './inspect.js?v=1-23-4';
import {mountGate} from './gate-view.js?v=1-23-4';
import {summerStart,summerControl,summerOrder} from './summer-ui.js?v=1-23-4';
import {outsideQuote} from './gate-ecology.js?v=1-23-4';
import {paintYard} from './yard.js?v=1-23-4';
import {picked,updateFollowUp,routeConfirmation} from './crew-ui.js?v=1-23-4';
import {plan,travel} from './operations.js?v=1-23-4';
import {combineCheck,mergeFee,mergeHours} from './recovery.js?v=1-23-4';
import {counterQuestion,orderNote} from './shop-ui.js?v=1-23-4';
import {claims,claimWindow,serviceReserve} from './counter-service.js?v=1-23-4';
import {buyout,tradeQuote,pollinationPlan} from './business.js?v=1-23-4';
import {partPlan} from './woodware.js?v=1-23-4';
import {reviewPart} from './craft-ui.js?v=1-23-4';
import {showProof,bindStudio} from './labels.js?v=1-23-4';
import {reviewReading} from './trends.js?v=1-23-4';
import {harvestPlan} from './extraction.js?v=1-23-4';
import {drainConfirm,planText,updateHarvest} from './harvest-ui.js?v=1-23-4';
import {packCost,cashPackCost,marketCost,forecastDemand} from './honey.js?v=1-23-4';
import {esc,icon,tag,nav,button as b,row,hiveName} from './ui.js?v=1-23-4';
import {startView,apiary,landscape,yardActions} from './yard-ui.js?v=1-23-4';
import {tutorial,moveTutorial,resetTutorial,highlightTutorial,tutorialActive,maybeLossTutorial,recoveryTarget,hideRecovery} from './tutorial.js?v=1-23-4';
import {workshop,honeyHouse,marketView,office,journal} from './trade-ui.js?v=1-23-4';
import {marketScene,dockMarket,refreshMarketDisplay} from './market-scene.js?v=1-23-4';
import {developer,saves,pretty} from './settings-ui.js?v=1-23-4';

import {bindHud,attachHud,setDesk,reveal,useStation} from './playfield.js?v=1-23-4';
import {houseScene,houseStep,benchScene,revealSlot} from './stations.js?v=1-23-4';
const $=s=>document.querySelector(s);
const head=$('#head'),main=$('#main'),foot=$('#foot'),alerts=$('#alerts'),dialog=$('#confirm'),toast=$('#toast');
let g=fresh(),rev=0,slot='campaign-1',lastCampaign=slot,vault=null,channel=null,locked=false,blocked=false,recoverable=false,loading=true;
let gateControl=null,animEnd=null,observer=null,toastEnd=0,automatic=0,audio=null,drone=null,ambientGain=null;
const tabs={yard:'Apiary',work:'Workshop',honey:'Honey house',market:'Market',office:'Business',journal:'Journal'};
const pages={yard:apiary,work:workshop,honey:honeyHouse,market:marketView,office,journal,save:saves,developer};
const u={page:'yard',section:'home',intro:0,climate:g.climate,name:g.name,offer:'field',plot:1,stand:'blocks',prep:'found',refit:false,difficulty:g.difficulty,seed:g.seed,mode:'season',strict:false,sideTrade:true,size:16,vault:false,slot,meta:{}};
function tell(text,warning=false){
  if(!text)return;
  clearTimeout(toastEnd);toast.className=warning?'on warning':'on';toast.textContent=text;
  toastEnd=setTimeout(()=>toast.className='',warning?8500:5100);
}
function caution(text,conflict=false){
  alerts.innerHTML=`<div>${esc(text)} ${conflict?b('load','Load latest',slot):''} ${b('export','Export current',slot)}</div>`;
}
function confirmChoice(title,details,action='Continue'){
  halt();
  if(dialog.open)return Promise.resolve(false);
  dialog.innerHTML=`<h2 id="question">${esc(title)}</h2><p>${esc(details)}</p><div class="actions"><button type="button" value="no">Cancel</button><button type="button" value="yes" class="primary">${esc(action)}</button></div>`;
  return new Promise(resolve=>{
    // A queued close event can arrive after the player has already opened
    // the next confirmation. Resolve the actual click before reusing the dialog.
    const finish=accepted=>{
      dialog.removeEventListener('click',choose);
      dialog.removeEventListener('cancel',cancel);
      dialog.removeEventListener('close',close);
      if(dialog.open)dialog.close(accepted?'yes':'no');
      resolve(accepted);
    };
    const choose=e=>{const button=e.target.closest('button');if(button)finish(button.value==='yes')};
    const cancel=e=>{e.preventDefault();finish(false)};
    const close=()=>{if(!dialog.open)finish(false)};
    dialog.returnValue='no';
    dialog.addEventListener('click',choose);
    dialog.addEventListener('cancel',cancel);
    dialog.addEventListener('close',close);
    dialog.showModal();
  });
}
function initAudio(){
  if(!window.AudioContext)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    if(!drone){
      drone=audio.createOscillator();ambientGain=audio.createGain();ambientGain.gain.value=0;
      drone.type='triangle';drone.frequency.value=171;drone.connect(ambientGain).connect(audio.destination);drone.start();
    }
    ambience();
  }catch{}
}
function ambience(){
  if(!ambientGain)return;
  const audible=g.settings.ambient&&!document.hidden&&g.started&&!g.paused&&u.page==='yard'&&sky(g).flight>0;
  ambientGain.gain.setTargetAtTime(audible?.008:0,audio.currentTime,.14);
  drone.frequency.setTargetAtTime(155+Math.min(34,g.hives.length*3),audio.currentTime,.5);
}
function buzz(level){
  if(!g.settings.sound||!audio)return;
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type='sawtooth';osc.frequency.setValueAtTime(153,t);osc.frequency.linearRampToValueAtTime(180+level*70,t+.24);osc.frequency.linearRampToValueAtTime(145,t+.86);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.016*level,t+.12);gain.gain.exponentialRampToValueAtTime(.0001,t+.98);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+1);
}
function header(){
  const link=(key,text)=>nav(key,icon(key)+`<span>${text}</span>`,u.page===key?'headLink current':'headLink');
  const accessible=g.started||u.page!=='yard';
  head.innerHTML=`<div class="mast"><a class="logo" href="../games.html" aria-label="Back to Snowman's Apiary Games"><img alt="" src="../apiary-mark.svg" width="40" height="43"><div><small>Snowman’s Apiary</small><strong>Beekeeping Simulator</strong></div></a>
    ${tag('Beta','beta')}<div class="headLinks"><button type="button" class="headLink modeToggle" data-theme-toggle title="Switch display theme"><span class="whenLight">${icon('moon')}<i>Dark mode</i></span><span class="whenDark">${icon('sun')}<i>Light mode</i></span></button>${b('tutorial','Tutorial','start','headLink')}${link('developer','Developer Options')}${link('save','Saves & settings')}<a class="headLink games" href="../games.html">${icon('back')}Games</a></div></div>
    ${g.lab?`<div class="labBar">${icon('developer')} Developer test save • ${g.infinite?'Infinite money':'Separate from campaign'} ${b('campaign','Return to campaign','','plain')}</div>`:''}
    ${accessible?`<nav class="bar" aria-label="Game sections"><div class="navTabs">${Object.entries(tabs).filter(([k])=>g.started||k==='yard').map(([k,v])=>nav(k,icon(k)+esc(g.started?v:'Back to setup'),u.page===k?'on':'')).join('')}</div>
    <div class="cashStrip"><strong>${icon('cash')}${dollars(g.cash)}</strong><span>${icon('clock',16)} ${g.hours} h left</span></div></nav>`:''}`;
}
function timebar(){
  const clock=g.mode==='season';
  return `<div class="timebar"><div class="when">${icon('calendar',21)} <div><strong>${stamp(g.day,true)}</strong><small>${season(g.day)} • ${clock?'Season mode':'Real time'} • ${profile(g).title}${g.custom.risk?' (custom)':''}</small></div></div>
    <div class="timeActions">${g.retired?tag('Career closed','warn'):g.paused?b('pause',icon('play')+' End vacation','','primary'):
      (clock?row(b('advance','+1 day',1),b('advance','+7 days',7),b('advance','+28 days',28),b('run',automatic?icon('pause')+' Stop':icon('play')+' Run','','primary')):tag('1 day per 24 h'))+
      b('pause',icon('pause')+'<span>Vacation</span>','','quiet','aria-label="Vacation pause"')}</div></div>`;
}
function shopAlert(){
  if(u.page==='work'&&u.section==='shop')return '';
  const n=claims(g).length;
  return n?`<div class="serviceAlert"><strong>${countLabel(n,'open claim')}</strong>${b('reviewShop','Review customer claims')}</div>`:'';
}
function fightNotice(){
  if(!fightWatch(g)||u.page!=='yard')return '';
  const group=g.hives.filter(h=>!h.dead&&h.conflict?.alert===g.day);
  return `<div class="serviceAlert doorAlert">
    <strong><span>New entrance fight</span> · ${group.length}</strong>
    ${row(...group.slice(0,4).map(h=>b('fightVisit',hiveName(h.name),h.id)),group.length>4?b('section','All stands','map'):'')}
  </div>`;
}
function coldNotice(){
  if(!coldWatch(g)||u.page!=='yard'||u.section!=='home')return '';
  const group=g.hives.filter(h=>!h.dead&&h.cold?.alert===g.day);
  return `<div class="serviceAlert">
    <strong><span>Winter warning</span> · ${group.length}</strong>
    ${row(...group.slice(0,4).map(h=>b('coldStand',hiveName(h.name),h.id)),group.length>4?b('section','All stands','map'):'')}
  </div>`;
}
function returnNote(){
  const r=g.returnNote;
  if(!r||u.page!=='yard'||u.section!=='home'||r.day!==g.day)return '';
  const sighting=g.swarms.find(x=>x.id>r.ref&&x.site===g.location)||g.swarms.find(x=>x.id>r.ref);
  const held=r.suggestion.startsWith('A swarm arrived. Vacation pause is on.');
  const showAdvice=(!r.suggestion.startsWith('Weather stop reached.')||g.paused&&atPlan(g))&&(!r.suggestion.startsWith('Fighting at the entrance. Vacation')||g.paused)&&(!r.suggestion.startsWith('Winter warning.')||g.paused)&&(!held||g.paused&&sighting)&&(!r.suggestion.startsWith('Supplier payment in three days.')||g.paused&&billWindow(g))&&(!r.suggestion.startsWith('Look for a reachable cluster')||g.swarms.length);
  return `<aside class="returnNote card" aria-label="While away">
    <p class="kicker">Welcome back • ${stamp(r.from)} to ${stamp(r.day)}</p>
    <p>${esc(r.summary)}</p>
    ${r.news.length?'<ul>'+r.news.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':''}
    ${showAdvice?'<p><strong>'+esc(r.suggestion)+'</strong></p>':''}
    ${row(sighting?b('returnScout','Follow scouts',sighting.id,'primary'):'',
      b('readReturn','Back to the yard','',sighting?'':'primary'),nav('journal','View journal'))}</aside>`;
}
function mountLandscape(){
  if($('#workerPlate')){mountSurvey(g,u);return}
  if($('#scoutStage')){animEnd=mountSwarm(g,u);return}
  if($('#gateStage')){
    gateControl=mountGate(g,hive(g),u);
    animEnd=()=>{gateControl?.dispose();gateControl=null};
    return;
  }
  const canvas=$('#yard');if(!canvas)return;
  const box=$('#stands');
  function render(){
    animEnd?.();
    const visible=!g.started&&u.intro?{...g,climate:u.climate,seed:u.seed,day:u.firstDay||0,stand:u.stand,prep:u.prep,offer:u.offer}:g;
    animEnd=paintYard(canvas,visible,(marks,perch)=>{
      box.innerHTML=marks.map(({h,x,y,label})=>{
        if(!g.started&&u.intro!==2)return '';
        return b(g.started?'select':'focusPlot',g.started?hiveName(label):esc(label),h.id||u.plot,'standTag '+(g.selected===h.id?'selected':''),`style="left:${x*100}%;top:min(${y*100+2}%,calc(100% - 35px))"`);
      }).join('');
      if(perch){
        const x=clamp(perch.x,.265,.735);
        box.insertAdjacentHTML('beforeend',b('scouts','Follow scouts',perch.id,'standTag scoutTag',
          `style="left:${x*100}%;top:${(perch.y+.065)*100}%"`));
      }
    },u.plot);
  }
  render();
  let width=canvas.clientWidth,height=canvas.clientHeight;
  observer=new ResizeObserver(()=>{
    if(width!==canvas.clientWidth||height!==canvas.clientHeight){width=canvas.clientWidth;height=canvas.clientHeight;render()}
  });observer.observe(canvas);
}
// Switching colors leaves unsaved forms, focus, and the running clock alone.
document.addEventListener('simulator-theme',()=>{
  if($('#yard,#gateStage,#scoutStage')){animEnd?.();observer?.disconnect();mountLandscape()}
});
// Keep open folds across redraws even when the displayed captions change language.
const captions=new WeakMap();
// Preserve a live playfield while the player browses or scrolls the work desk.
function arrangeGameScreen(){
  const clock=main.querySelector('.timebar'),coach=main.querySelector('.tutorialCard'),notices=main.querySelector('.gameNotices');
  const nativeView=main.querySelector('#gateStage,#scoutStage,#workerPlate');
  const regular=main.querySelector('.yardGrid:not(.gateGrid) .landscape');
  const gate=main.querySelector('#gateStage'),marketForm=main.querySelector('form[data-form=market]');
  const enabled=g.started;
  document.body.classList.toggle('gameActive',enabled);
  main.classList.toggle('playMode',enabled);
  if(!enabled){document.body.append(toast);return;}
  const create=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;return el};
  const deskOpen=u.deskOpen??!((u.page==='yard'&&u.section==='home'&&hive(g)&&!hive(g).dead)||marketForm);
  const shell=create('div','gameShell'+(gate?' gateGrid gateDesk gateShell':marketForm?' marketShell':regular?' yardGrid':' businessShell')+(deskOpen?'':' deskCollapsed'));
  const desk=create('section','gameDesk');desk.setAttribute('aria-label','Game work desk');desk.tabIndex=0;
  let stage=regular,quick,calendar,feed,marketDock;
  if(gate){
    const old=gate.closest('.gateDesk'),grid=old.closest('.gateGrid'),column=old.closest('.yardColumn'),watch=old.querySelector('.watchHead'),camera=old.querySelector('.gateCamera'),readout=old.querySelector('#gateReadout'),practice=old.querySelector('details');
    stage=create('section','landscape gateScreen');
    stage.append(watch);
    const extra=create('button','primary');extra.type='button';extra.dataset.action='inspect';extra.textContent='Inspect hive';watch.append(extra);
    gate.classList.add('sceneViewport');stage.append(gate);
    if(coach){coach.classList.add('screenCoach');const copy=coach.querySelector('p');if(copy&&!coach.classList.contains('recoveryCard')){const fold=create('details','coachDetails'),summary=create('summary','');summary.textContent=document.documentElement.lang==='es'?'Instrucciones':'Lesson details';copy.replaceWith(fold);fold.append(summary,copy)}stage.append(coach)}
    stage.append(camera);stage.classList.add('gameScreen');
    if(clock)desk.append(clock);if(notices?.childElementCount)desk.append(notices);
    const report=create('section','card');practice.id='gatePractice';report.append(readout,practice);desk.append(report);
    for(const el of [...column.children])if(el!==old)desk.append(el);
    desk.append(grid.querySelector('.watchCare'));
    const deskLabel=create('div','deskLabel');deskLabel.innerHTML='<span>ENTRANCE NOTES</span><small>Scroll here for details</small>'+b('deskToggle',deskOpen?'Close panel':'Open panel','','deskToggle','aria-expanded="'+deskOpen+'"');desk.prepend(deskLabel);
    shell.append(stage,desk);main.replaceChildren(shell);gate.append(toast);return;
  }
  if(regular){
    const grid=regular.closest('.yardGrid'),column=regular.closest('.yardColumn');
    quick=column.querySelector('.yardQuick');calendar=column.querySelector('.calendar');feed=column.querySelector('.yardRecentMobile');
    if(notices?.childElementCount)desk.append(notices);
    desk.append(grid.querySelector('.workspace'));if(calendar)desk.append(calendar);
  }else{
    const temp=create('div','');
    if(nativeView){
      stage=create('section','landscape specialScene');
      const board=nativeView.id==='workerPlate'?nativeView.closest('.workerTimber'):nativeView;
      stage.append(board);
      stage.classList.add(nativeView.id==='workerPlate'?'surveyShell':'scoutShell');
    }
    else if(marketForm){temp.innerHTML=marketScene(g,u);stage=temp.querySelector('.marketScene');marketDock=create('div','marketDock');dockMarket(g,u,marketForm,marketDock);}
    else{temp.innerHTML=landscape(g,u)+yardActions(g,hive(g));stage=temp.querySelector('.landscape');quick=temp.querySelector('.yardQuick');}
    if(u.page==='honey'&&u.section==='home'){
      stage.innerHTML=houseScene(g,u);stage.classList.add('houseScene');
    }else if(u.page==='work'){
      stage.innerHTML=benchScene(g,u);stage.classList.add('benchScene');
    }
    if(notices?.childElementCount)desk.append(notices);
    for(const item of [...main.children])if(![clock,coach,notices].includes(item))desk.append(item);
  }
  const view=create('div','sceneViewport');for(const element of [...stage.children])view.append(element);
  if(feed)view.append(feed);else{
    const recent=view.querySelector('.yardRecentScene');if(recent){const other=recent.cloneNode(true);other.className='yardRecent yardRecentMobile';view.append(other)}
  }
  stage.classList.add('gameScreen');stage.setAttribute('aria-label',marketForm?'Farmers market playfield':u.page==='honey'?'Honey house':u.page==='work'?'Workshop':nativeView?.id==='workerPlate'?'Count workers':nativeView?'Follow scouts':'Live apiary playfield');
  if(clock)stage.append(clock);
  stage.append(view);view.append(toast);
  if(coach){
    coach.classList.add('screenCoach');
    // The objective stays visible; the longer lesson is expandable.
    const copy=coach.querySelector('p');
    if(copy&&!coach.classList.contains('recoveryCard')){
      const fold=create('details','coachDetails'),summary=create('summary','');summary.textContent=document.documentElement.lang==='es'?'Instrucciones':'Lesson details';
      copy.replaceWith(fold);fold.append(summary,copy);
    }
    stage.append(coach);
  }
  if(quick)stage.append(quick);if(marketDock)stage.append(marketDock);
  const deskLabel=create('div','deskLabel');deskLabel.innerHTML='<span>WORK DESK</span><small>Scroll here for details</small>'+b('deskToggle',deskOpen?'Close panel':'Open panel','','deskToggle','aria-expanded="'+deskOpen+'"');
  desk.prepend(deskLabel);
  shell.append(stage,desk);main.replaceChildren(shell);if(marketForm)refreshMarketDisplay(g,u,marketForm);
}

function repaint(reset=false){
  const caption=x=>(x.closest('[data-box]')?.dataset.box||'')+'|'+(x.querySelector('summary')?.textContent||'');
  const previous=reset||main.dataset.view!==u.page+'/'+u.section?[]:[...document.querySelectorAll('main details[open]')].map(x=>captions.get(x)??caption(x));
  const focused=document.activeElement?.dataset;
  const scroll=document.querySelector('.navTabs')?.scrollLeft||0;
  const subScroll=document.querySelector('.tabs')?.scrollLeft||0;
  const setupScroll=!reset?main.querySelector('.startPane')?.scrollTop||0:0;
  const deskScroll=!reset&&main.dataset.view===u.page+'/'+u.section?main.querySelector('.gameDesk')?.scrollTop||0:0;
  animEnd?.();observer?.disconnect();animEnd=null;observer=null;
  u.slot=slot;header();
  const intro=!g.started&&u.page==='yard';
  main.innerHTML=(g.started?timebar()+'<div class="gameNotices">'+returnNote()+weatherNotice(g)+fightNotice()+coldNotice()+supplierReminder(g,u)+shopAlert()+'</div>':'')+tutorial(g,u)+(intro?startView(g,u):pages[u.page](g,u));
  arrangeGameScreen();attachHud(g,u,head,main,automatic);main.dataset.view=u.page+'/'+u.section;
  main.querySelectorAll('details').forEach(x=>captions.set(x,caption(x)));
  if(!reset){
    document.querySelectorAll('main details').forEach(x=>{if(previous.includes(caption(x)))x.open=true});
    if(focused?.action)Array.from(document.querySelectorAll('button[data-action]')).find(x=>x.dataset.action===focused.action&&x.dataset.key===focused.key&&x.dataset.id===focused.id&&x.dataset.value===focused.value)?.focus({preventScroll:true});
  }
  if($('.navTabs'))$('.navTabs').scrollLeft=scroll;
  if($('.tabs'))$('.tabs').scrollLeft=subScroll;
  if($('.startPane'))$('.startPane').scrollTop=setupScroll;
  if($('.gameDesk'))$('.gameDesk').scrollTop=u.focusStation?0:deskScroll;
  u.focusStation=false;
  foot.innerHTML=`<span>${vault&&!blocked?icon('check',15)+' '+(rev?'Saved locally • ':'Local saves ready • ')+pretty(slot):'Export to keep a copy'}</span><span>Beta ${esc($('meta[name=simulator-build]').content)}</span>${lessonLink('mites','Field library')}<a href="field-guide.html">Field notes & beta limits</a><a href="../games.html">Back to Games</a>`;
  if($('.gameDesk')){const extra=document.createElement('div');extra.className='gameLinks';extra.innerHTML=foot.innerHTML;$('.gameDesk').append(extra)}
  mountLandscape();ambience();highlightTutorial(g,u);checkLossGuide();
}
function checkLossGuide(){maybeLossTutorial(g,u,id=>{if(id&&g.hives.some(h=>h.id===id&&h.dead))action({type:'select',id}).catch(handleError);else repaint()},halt)}
document.addEventListener('close',e=>{if(e.target.id!=='lossWalkthrough')setTimeout(()=>{highlightTutorial(g,u);checkLossGuide()},0)},true);
function clearReceipt(){
  if(!toast.classList.contains('warning')){clearTimeout(toastEnd);toast.className=''}
}
function halt(){
  clearInterval(automatic);automatic=0;
}
function meta(row){return row?{name:row.name,day:row.day,rev:row.rev}:null}
// The newest navigation wins. A slow catalog read may finish after a
// different tab, a game action or a slot switch has already been chosen.
let navigation=0;
async function getMeta(request=navigation){
  if(!vault)return;
  const current=slot,rows={},earlier=[];
  for(const k of SLOTS){
    rows[k]=meta(await vault.get(k));
    if(request!==navigation)return;
  }
  const legacy=!!await vault.get(current+':legacy');
  if(legacy)for(let n=1;n<VERSION;n++){
    if(request!==navigation)return;
    if(await vault.get(current+':pre-v'+n))earlier.push(n);
  }
  if(request!==navigation||slot!==current)return;
  Object.assign(u,{meta:rows,hasLegacy:legacy,earlier});
}
async function storeGame(game,backup=false,target=slot,expected=rev){
  check(!blocked||target!==slot||(recoverable&&backup==='recovery'),'Load the latest save first.');
  if(vault){
    const revision=await vault.commit(target,game,expected,backup);
    rev=revision;
    // Notifications are optional. An IndexedDB commit has already succeeded.
    try{channel?.postMessage({slot:target,rev})}catch{channel=null}
    u.meta[target]={name:game.name,day:game.day,rev};
  }else{
    check(target===slot,'Export your game first. Browser storage is unavailable for switching slots.');
    encode(game);rev++;
  }
  g=game;slot=target;u.slot=slot;
  if(vault){blocked=recoverable=false;alerts.innerHTML=''}
  if(!g.lab)lastCampaign=slot;
  try{if(vault){localStorage.setItem(DB+'.active',slot);localStorage.setItem(DB+'.campaign',lastCampaign)}}catch{}
}
function handleError(e){
  halt();
  if(e instanceof Conflict){blocked=true;recoverable=false;caution(e.message,true)}
  else if(e?.name==='QuotaExceededError'||e?.name==='InvalidStateError')caution('Device storage could not save the change. Your old save remains. Export before continuing.');
  else tell(e.message||'Action unavailable.',true);
}
async function catchUp(){
  if(!g.started||g.retired||g.mode!=='calendar'||g.paused||Date.now()-g.clock<DAY||blocked)return;
  const {game:next,result:summary}=await runAction(g,null);
  if(summary){await storeGame(next,true);if(u.page!=='yard')tell(summary);u.section='home'}
}
async function loadSlot(target,go=true){
  check(SLOTS.includes(target),'Unknown slot.');
  check(vault,'Browser storage is unavailable. Export the current game before changing slots.');
  halt();
  navigation++;
  const wasLoading=loading;loading=true;
  try{
    const record=vault?await vault.read(target):null;
    u.meta[target]=meta(record);
    if(!record&&target==='developer'){u.page='developer';repaint(true);return}
    slot=target;rev=record?.rev||0;g=record?.game||fresh();blocked=recoverable=false;alerts.innerHTML='';
    if(!g.lab)lastCampaign=slot;
    try{localStorage.setItem(DB+'.active',slot);localStorage.setItem(DB+'.campaign',lastCampaign)}catch{}
    Object.assign(u,{gate:null,survey:null,deskOpen:undefined,station:null,housePulse:null,slot,offset:0,pickedDay:null,page:g.lab&&go?'developer':'yard',section:'home',intro:0,firstDay:0,prep:'found',stand:'blocks',offer:'field',plot:1,refit:false,align:false,climate:g.climate,name:g.name,mode:g.mode,seed:g.seed,difficulty:g.difficulty,strict:g.strict,sideTrade:g.sideTrade});
    await catchUp();repaint(true);
  }finally{loading=wasLoading}
}
async function action(a,backup=false){
  check(!locked&&!loading,'Saving your previous action.');locked=true;navigation++;
  try{
    const {game,result}=await runAction(g,a);
    if(game.day!==g.day){u.pickedDay=null;u.offset=0;u.budget=null}
    if(a.type==='vendorBill'&&a.key!=='pause')u.budget=null;
    await storeGame(game,backup||a.type==='developer');
    if(a.type==='market')u.marketPulse=g.receipt?.day;
    if(u.page==='honey'&&['harvest','brand','jars','bottle'].includes(a.type)){
      u.station=a.type==='bottle'?'bottle':houseStep(g);u.focusStation=true;u.deskOpen=true;
      u.housePulse=a.type;
    }
    if(a.type==='newCareer')resetTutorial(g,u);
    if(['start','newCareer','select','location','split','combine','catch','nuc','retireBox'].includes(a.type)){
      u.page='yard';u.section='home';u.deskOpen=undefined;
    }
    if(a.type==='settings'&&(g.settings.sound||g.settings.ambient))initAudio();
    if(a.type==='advance'&&(billWindow(game)||atPlan(game)||coldWatch(game)||fightWatch(game)||game.swarms.length||game.log[0]?.kind==='loss'))halt();
    if(a.type==='retire'||a.type==='sellBusiness'){u.page='save';u.section='home';u.deskOpen=true}
    // Leave unfinished journal entries and market forms intact behind the reader.
    if(a.type==='pinReading'){
      const shelf=$('#readingShelf');if(shelf)shelf.outerHTML=libraryShelf(g);
      return true;
    }
    repaint(a.type==='newCareer');if(a.type==='market'&&$('.stallReceipt')){clearTimeout(toastEnd);toast.className=''}else if(!automatic||a.type!=='advance')tell(result);return true;
  }finally{locked=false}
}
async function visit(){
  halt();const h=hive(g);check(h&&!h.dead,'Select a living hive.');
  const reserve=fieldTime(g);
  const place=SITES[h.site];
  if(place.miles&&g.routes[h.site]!==g.day){
    const cost=Math.round(place.miles*(g.gear.truck?39:85));check(g.cash>=cost||g.infinite,'Insufficient travel money.');
    check(g.hours>=reserve+(place.miles>20?2:1),'Allow enough time for travel and inspection.');
    if(!await confirmChoice('Travel to '+place.name+'?',dollars(cost)+' for today’s round trip if the hive is opened.','Visit'))return;
  }
  return inspect(g,async a=>{try{return await action(a)}catch(e){handleError(e);throw e}},buzz,tutorialActive(g,u,1));
}
function download(raw,key){
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='beekeeping-'+key+'-'+new Date().toISOString().slice(0,10)+'.json';
  link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function launchLab(next,question){
  halt();
  check(vault,'A separate saved slot requires browser storage.');
  const expected=u.meta.developer?.rev||0;
  if(expected&&!await confirmChoice(question,'This replaces the developer slot only. A local recovery copy will be kept.','Replace test copy'))return;
  await storeGame(next,true,'developer',expected);
  u.page='developer';u.section='home';repaint(true);tell('Developer save active. Campaign unchanged.');
}
async function restore(key){
  check(vault,'No local vault available.');
  const r=await vault.read(slot+':'+key);check(r,'No snapshot available yet.');
  if(!await confirmChoice('Restore '+pretty(slot)+'?',r.game.name+' • '+stamp(r.game.day,true)+'. The existing save is kept for recovery.','Restore'))return;
  r.game.clock=Math.max(Date.now(),r.game.clock);
  await storeGame(r.game,recoverable?'recovery':false);u.page='save';repaint();tell('Snapshot restored.');
}
async function jump(page,section='home'){
  halt();clearReceipt();
  const request=++navigation;
  // An active developer slot already knows its own revision. Render that
  // panel immediately. The return control stays usable from the keyboard.
  if(page==='save'||page==='developer'&&!g.lab){
    await getMeta(request);
    if(request!==navigation)return;
  }
  if(section!=='watch')u.gate=null;
  if(section!=='estimate')u.survey=null;
  u.page=page;u.section=section;u.deskOpen=undefined;
  if(page==='honey')u.station=houseStep(g);
  repaint(true);
}
async function clicked(el){
  if(loading||locked||dialog.open)return;
  navigation++;
  const {action:k,key,id,value}=el.dataset;
  if(k!=='run')halt();
  if(g.settings.sound||g.settings.ambient)initAudio();
  if(k==='tutorial'){
    if(key==='show'){highlightTutorial(g,u,true);return}
    if(key==='recover-hide'){hideRecovery(g,u);repaint();return}
    if(key==='loss-yard'){const r=recoveryTarget(g,u);if(r&&g.hives.some(h=>h.id===r.id&&h.dead))return action({type:'select',id:r.id});return jump('yard','map')}
    if(key==='loss-stand'){const r=recoveryTarget(g,u);if(r&&r.site!==g.location&&g.sites.some(s=>s.key===r.site))await action({type:'location',key:r.site});return jump('yard','map')}
    if(key==='loss-work')return jump('work');
    if(key==='health')return jump('yard','health');
    if(key==='register'||key==='web')return jump('office',key);
    moveTutorial(g,u,key);
    if(key==='start'&&!g.started&&u.page!=='yard')return jump('yard');
    repaint();if(!$('.gameShell'))reveal(document.querySelector('.tutorialCard'),'nearest');return;
  }
  if(k==='deskToggle'){const shell=el.closest('.gameShell');setDesk(shell,shell.classList.contains('deskCollapsed'),u);return}
  if(k==='hudAlerts'){setDesk(el.closest('.gameShell'),true,u);$('.gameDesk').scrollTop=0;return}
  if(k==='station'){useStation(key,u);return}
  if(k==='boxFocus'){u.boxFocus=key;repaint();return}
  if(k==='frameSlot'){revealSlot(el,u);return}
  if(k==='bench'){if(u.section!==key)await jump('work',key);else setDesk($('.gameShell'),true,u);return}
    if(k==='nav')return jump(key);
  if(k==='caseDesk'){
    u.caseBook=openCase(g,key);return jump('journal','caseBook');
  }
  if(k==='caseBack'){
    const {ref,origin}=u.caseBook;
    await jump('journal');
    const target=$('[data-action=caseDesk][data-key="'+(ref||origin)+'"]')||$('[data-action=caseDesk]');
    for(let p=target;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    target?.focus({preventScroll:true});reveal(target,'center');return;
  }
  if(k==='caseControl'&&u.section==='caseBook'){
    caseControl(u.caseBook,key,value);repaint();
    if(key==='tab')reveal($('.outcomeTabs'),'start');
    if(key==='week'){
      const target=$('.intervalCard h3');
      if(target){
        target.tabIndex=-1;target.focus({preventScroll:true});
        reveal(target,'start');
      }
    }
    if(key==='interval'&&!$('.intervalCard')?.contains(document.activeElement)){
      $('.intervalCard button:enabled')?.focus({preventScroll:true});
    }
    return;
  }
  if(k==='summerDesk'){
    u.summer=summerStart();return jump('yard','summerDesk');
  }
  if(k==='summerBack'){
    await jump('yard');
    const el=$('[data-action=summerDesk]')||$('[data-action=section][data-key=site]');
    el?.focus({preventScroll:true});reveal(el,'center');return;
  }
  if(k==='summerControl'&&u.section==='summerDesk'){
    summerControl(g,hive(g),u.summer,key,value);repaint();
    if(key==='tab')reveal($('.summerTabs'),'nearest');
    return;
  }
  if(k==='summerBuy'&&u.section==='summerDesk'){
    const q=summerOrder(g,key);
    if(!await confirmChoice(...q.question))return;
    if(await action(q.action,true)){
      reveal($('.summerStation'),'nearest');
      $('.summerStation button')?.focus({preventScroll:true});
    }
    return;
  }
  if(k==='dietDesk'){
    u.diet=dietStart(key);return jump('yard','dietDesk');
  }
  if(k==='dietBack'){
    await jump('yard','health');
    const target=$('[data-action=dietDesk]');
    target?.focus({preventScroll:true});reveal(target,'center');return;
  }
  if(k==='dietControl'&&u.section==='dietDesk'){
    dietControl(g,hive(g),u.diet,key,value);repaint();
    if(key==='tab')reveal($('.dietTabs'),'nearest');
    return;
  }
  if(k==='protein'){
    const h=hive(g);
    if(!await confirmChoice(...portionPrompt(g,h,key)))return;
    return action({type:k,key,reserve:true},true);
  }
  if(k==='keeperDesk'){
    u.keeper={tab:key||'kit',case:'early',point:key==='review'?g.keeper?.visits[0]?.duration||8:8,record:null};return jump('yard','keeperDesk');
  }
  if(k==='keeperControl'&&u.section==='keeperDesk'){
    keeperControl(g,u.keeper,key,value);repaint();
    if(key==='tab')reveal($('.keeperTabs'),'nearest');
    return;
  }
  if(k==='workerDesk'){
    const h=hive(g);check(h,'Select a hive.');
    u.survey=surveyStart(h,key==='monitor'?'monitor':'journal',id?+id:null);
    return jump('journal','estimate');
  }
  if(k==='sheetControl'&&u.section==='estimate'&&u.survey){
    if(key==='back')return u.survey.from==='monitor'?jump('yard','monitor'):jump('journal');
    const status=sheetControl(g,u.survey,key);
    if(status)return action(status);
    repaint();
    if(key.startsWith('tile-')||key==='left'||key==='right'){
      const zoom=$('.countWindow');
      if(zoom)reveal(zoom,innerWidth<480?'start':'nearest');
    }
    if(['sum','answer','reset'].includes(key))reveal($('.countAside'),'nearest');
    if(key==='whole')reveal($('.workerMap'),'nearest');
    return;
  }
  if(k==='scaleDesk'){
    const h=hive(g);check(h&&!h.dead,'Select a living hive.');
    Object.assign(u,{scaleDay:null,scaleTab:h.monitor?'trace':'practice',phase:null,probe:0,overlay:false,scaleCase:'flight',pair:false});
    return jump('yard','scaleDesk');
  }
  if(['scaleTab','scaleDay','scaleOverlay','phase','probe','probePin','caseWeight','scalePair'].includes(k)){
    if(k==='scaleTab'){u.scaleTab=key;u.phase=null}
    if(k==='scaleDay'){u.scaleDay=key==='latest'?null:+key}
    if(k==='scaleOverlay')u.overlay=!u.overlay;
    if(k==='phase')u.phase=+key;
    if(k==='probe'||k==='probePin')u.probe=+key;
    if(k==='caseWeight'){u.scaleCase=key;u.pair=false;u.phase=null}
    if(k==='scalePair')u.pair=!u.pair;
    repaint();
    if(innerWidth<870){
      const show=k==='probe'||k==='probePin'?'.probeStage':k==='scalePair'||k==='scaleOverlay'?'.scaleSummary':null;
      if(show)reveal(document.querySelector(show),'center');
    }
    return;
  }
  if(k==='weatherDesk'){
    Object.assign(u,{weatherDay:g.day+clamp(+key,0,6),weatherTab:'week',weatherMonth:null,readIssue:null,wxScore:1});
    return jump('yard','weatherDesk');
  }
  if(['weatherTab','wxLead','weatherMonth','readIssue','scoreLead'].includes(k)){
    if(k==='weatherTab')u.weatherTab=key;
    if(k==='wxLead')u.weatherDay=+key;
    if(k==='weatherMonth')u.weatherMonth=+key;
    if(k==='readIssue')u.readIssue=+key;
    if(k==='scoreLead')u.wxScore=+key;
    repaint();
    if(k==='wxLead'&&innerWidth<=940)reveal(document.querySelector('.skyChosen'),'center');
    return;
  }
  if(k==='saveOutlook'){
    u.readIssue=g.day;
    return action({type:k});
  }
  if(k==='miteDesk'){
    const h=hive(g);check(h&&!h.dead,'Select a living hive.');
    Object.assign(u,{miteTile:4,miteMark:false,sheetId:null,miteExample:0,miteRound:0});
    return jump('yard','miteDesk');
  }
  if((k==='care'&&key==='countTray')||k==='pickSheet'){
    if(k==='care')await action({type:'care',key});
    u.sheetId=k==='care'?null:+key;u.miteTile=4;u.miteMark=false;
    repaint();
    const card=document.querySelector('.trayStudy');
    card?.querySelector('[data-action=tile][aria-pressed=true]')?.focus({preventScroll:true});
    reveal(card,'start');
    return;
  }
  if(['tile','miteMark','miteExample','miteRepeat','miteReset'].includes(k)){
    if(k==='tile')u.miteTile=+key;
    if(k==='miteMark')u.miteMark=!u.miteMark;
    if(k==='miteExample'){u.miteExample=+key;u.miteRound=0}
    if(k==='miteRepeat')u.miteRound=((u.miteRound||0)+1)%10000;
    if(k==='miteReset')u.miteRound=0;
    repaint();return;
  }
  if(['doorStand','doorDesk','fightVisit'].includes(k)){
    if(k!=='doorDesk'&&+key!==g.selected)await action({type:'select',id:+key});
    const h=hive(g);check(h&&!h.dead,'Select a living hive.');
    u.pathStudy='circuit';
    return jump('yard','doorDesk');
  }
  if(k==='pathStudy'){
    u.pathStudy=key;repaint();return;
  }
  if(k==='coldStand'){
    await action({type:'select',id:+key});
    u.iceCase='above';u.iceDays=10;
    return jump('yard','winterDesk');
  }
  if(k==='winterDesk'){
    const h=hive(g);check(h&&!h.dead,'Select a living hive.');
    u.iceCase='above';u.iceDays=10;
    return jump('yard','winterDesk');
  }
  if(k==='iceCase'||k==='iceDays'){
    if(k==='iceCase')u.iceCase=key;
    else u.iceDays=key==='start'?0:key==='end'?14:clamp(+key,0,14);
    repaint();return;
  }
  if(k==='queenDesk'){
    u.qDay=16;u.qTopic='clock';u.qDonor=null;
    return jump('yard','queenDesk');
  }
  if(k==='qPick'){
    u.qTopic=key;const remote=el.closest('.qEvidence');
    repaint();
    if(remote)reveal($('#qPlate'),'center');
    return;
  }
  if(k==='qDay'||k==='qStep')return showAge(u,k==='qStep'?(u.qDay??16)+Number(key):Number(key));
  if(k==='giveBrood'){
    const h=hive(g),donor=g.hives.find(d=>d.id===+key);
    const q=exchangePlan(g,h,donor);check(!q.issue,q.issue);
    const bill=[donor.name+' → '+h.name,dollars(q.cost),q.time+' h',q.trip.cost?'Travel included':'',
      'Both sample records will be used. This transfer can fail to produce a laying queen.'].filter(Boolean).join(' • ');
    if(!await confirmChoice('Exchange a brood frame?',bill,'Exchange brood'))return;
    return action({type:k,id:donor.id},true);
  }
  if(k==='requeen'){
    const h=hive(g);check(h&&!h.dead,'Select a living colony first.');
    check(!h.quarantine&&!h.course,'Wait for the current review or management window to finish.');
    const bill=[QUEENS[key][0],queenQuote(g,h,key),'This replaces the current queen or developing successor. Acceptance can fail.'].join(' • ');
    if(!await confirmChoice('Introduce a new queen?',bill,'Confirm'))return;
    return action({type:k,key},true);
  }
  if(k==='scouts'||k==='returnScout'){
    if(k==='returnScout'){
      const s=g.swarms.find(x=>x.id===+key);check(s,'The group is no longer here.');
      if(s.site!==g.location)await action({type:'location',key:s.site});
    }
    u.clusterId=+key;u.scoutPick=null;u.scoutPause=false;u.catchWidth=10;u.scoutElapsed=null;
    return jump('yard','scouts');
  }
  if(k==='scoutBack')return jump('yard','home');
  if(k==='scoutPick'||k==='routePin'){
    u.scoutPick=+key;repaint();
    if(k==='scoutPick')reveal($('#scoutStage'),'center');
    return;
  }
  if(k==='scoutPause'){u.scoutPause=!u.scoutPause;repaint();return}
  if(k==='scoutReplay'){u.scoutPause=false;u.scoutElapsed=null;repaint();return}
  if(k==='swarmWidth'){u.catchWidth=+key;repaint();return}
  if(k==='catch'||k==='assistCatch'){
    const s=g.swarms.find(x=>x.id===+key),help=k==='assistCatch';
    check(s,'The group is no longer here.');
    const q=reviewCatch(g,s,help),width=u.section==='scouts'?u.catchWidth||10:10;
    check(!q.issue,q.issue);
    if(q.cost){
      const bill=[dollars(q.cost),q.time+' h',q.trip.cost?'Travel included':'',
        'Costs apply even if the catch fails. The kit is only used for a successful move.'].filter(Boolean).join(' • ');
      if(!await confirmChoice('Attempt a catch?',bill,'Confirm'))return;
    }
    return action({type:'catch',id:s.id,help,width},true);
  }
  if(k==='leaveCluster'){
    if(!await confirmChoice('Close this sighting?','The group leaves the yard. No bees or gear will be added to a stand.','Let it pass'))return;
    return action({type:k,id:+key},true);
  }
  if(k==='settleCluster'){
    const h=hive(g),trip=h&&travel(g,h.site);
    if(trip?.cost&&!await confirmChoice('Quiet check',dollars(trip.cost)+' • '+(trip.hours+1)+' h • Travel included','Confirm'))return;
    return action({type:k});
  }
  if(k==='landscape'){u.patch=null;return jump('yard','forage')}
  if(k==='fieldReturn')return jump('yard','home');
  if(k==='patch'||k==='plantRow'){
    u.patch=key;repaint();
    if(k==='plantRow')reveal($('.patchStudy'),'center');
    else if($('.patchStudy')?.getBoundingClientRect().bottom>innerHeight)reveal($('#forageMap'),'center');
    return;
  }
  if(k==='habitat'||k==='improve'&&(travel(g,g.location).cost||key==='blooms')){
    const trip=travel(g,g.location);
    const [name,cost,time,note]=k==='improve'?IMPROVEMENTS[key]:[];
    const q=k==='habitat'?quoteBed(g,key):{name,note,cost:cost+trip.cost,time:time+trip.hours,trip};
    check(!q.issue,q.issue);
    const bill=[q.note,q.wait,q.warning,dollars(q.cost),q.time+' h',q.trip.cost?'Travel included':''].filter(Boolean).join(' • ');
    if(!await confirmChoice(q.name,bill,'Confirm'))return;
    return action({type:k,key},true);
  }
  if(k==='watch'){
    const h=hive(g);check(h&&!h.dead,'Select a living hive.');
    const trip=travel(g,h.site);
    if(trip.cost){
      const info=dollars(trip.cost)+' • '+trip.hours+' h • '+SITES[h.site].name;
      if(!await confirmChoice('Review trip',info,'Visit'))return;
      await action({type:'approach'},true);
    }
    return jump('yard','watch');
  }
  if(k==='gateTo')return jump('yard',key);
  if(['trace','camera','pattern','fieldLens','visitorPart'].includes(k))return gateControl?.command(k,key);
  if(k==='outside'){
    if(key==='record')return action({type:k,key});
    const h=hive(g),q=outsideQuote(g,h,key);check(!q.issue,q.issue);
    if(q.cost&&!await confirmChoice(q.title,q.help+' '+dollars(q.cost)+' • '+q.work+' h','Confirm'))return;
    return action({type:k,key},!!q.cost);
  }
  if(k==='cashDesk'){
    u.budget=budgetStart();await jump('office','budget');
    const title=$('.budgetTop h3');
    if(title){title.tabIndex=-1;title.focus({preventScroll:true});reveal(title,'start')}
    return;
  }
  if(k==='budgetControl'&&u.section==='budget'){
    budgetChange(g,u,key,value);repaint();
    if(key==='mark'){
      const target=$('.budgetPlot [data-id="'+id+'"]');
      target?.focus({preventScroll:true});
      reveal($('.budgetDay'),'nearest');
    }
    if(key==='preview'){
      const heading=$('.budgetTop h3');
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});reveal(heading,'start')}
    }
    return;
  }
  if(k==='vendorBill'&&key!=='pause'){
    const a={type:k,key,id:+id};
    if(!await confirmChoice(...paymentQuestion(g,a)))return;
    if(await action(a,true)){
      const next=$('.budgetTop h3');
      if(next){next.tabIndex=-1;next.focus({preventScroll:true});reveal(next,'start')}
    }
    return;
  }
  if(k==='reviewShop')return jump('work','shop');
  if(k==='section'){
    if(el.closest('.yardQuick')&&(u.page!=='yard'||!el.closest('.gameShell')?.querySelector('.workspace')))return jump('yard',key);
    clearReceipt();u.section=key;u.deskOpen=undefined;if(key==='budget')u.budget=budgetStart();repaint();
    if(innerWidth<860&&u.page==='yard'&&!$('.gameShell'))reveal($('.workspace'),'start');
    return;
  }
  if(k==='introBack'){u.intro=+key;repaint(true);return}
  if(!g.started&&(k==='offer'||k==='stand')){u[k]=key;repaint();return}
  if(k==='toPlot'){u.intro=2;repaint(true);return}
  if(k==='plot'){u.plot=+key;repaint();return}
  if(k==='focusPlot'){const field=$('[name=plot]');field?.focus({preventScroll:true});reveal(field);return}
  if(k==='centerLevel'){updateLevel(el.form,key);return}
  if(k==='shift'){
    if(!await confirmChoice('Move to '+PLOTS[key][0]+'?',PLOTS[key][1]+'. '+dollars(moveCost)+' and '+moveHours(site(g))+' work hours. The stand will take on the new slope. Guards need time to settle.','Move hive'))return;
    return action({type:k,key},true);
  }
  if(k==='contract'){
    const a={type:'contract',key,id,task:value};
    if(!await confirmChoice(...deliveryQuestion(g,a)))return;
    return action(a,true);
  }
  if(k==='storage'){
    if(!await confirmChoice(...storageQuestion(g,key,id)))return;
    return action({type:'storage',key,id},true);
  }
  if(k==='inspect')return visit();
  if(k==='metric'){u.metric=key;repaint();return}
  if(k==='month'){u.offset=clamp((u.offset||0)+Number(key),0,11);u.pickedDay=null;repaint();return}
  if(k==='pickDay'){u.pickedDay=Number(key);repaint();return}
  if(k==='untilDay'){
    const days=Number(key)-g.day;
    check(days>0&&days<=31&&g.mode==='season'&&!g.paused,'Pick a date in the next 31 game days.');
    if(!await confirmChoice('Play through '+stamp(Number(key),true)+'?','Daily colony events, scheduled payments and any delegated work will run. An urgent swarm or loss can stop time early.','Advance'))return;
    return action({type:'advance',days},true);
  }
  if(k==='advance')return action({type:k,days:+key});
  if(k==='run'){
    if(automatic){halt();repaint();return}
    check(!g.paused&&g.mode==='season','Resume Season mode first.');
    automatic=setInterval(async()=>{
      if(locked||document.hidden||dialog.open||$('#inspect').open||$('#library').open){halt();repaint();return}
      try{
        const day=g.day;
        await action({type:'advance',days:1});
        if(billWindow(g)){halt();repaint();tell('Supplier bill in three days. Check the cash calendar.');return}
        if(atPlan(g)){halt();repaint();tell('Weather stop reached. Check conditions before opening the hive.');return}
        if(g.day===day||claimWindow(g)||!marketIn(g.day)||g.swarms.length||g.log.some(x=>x.day===g.day&&['loss','warning'].includes(x.kind))){halt();repaint();tell('Time stopped for a market or care window.')}
      }catch(e){handleError(e)}
    },({slow:2100,regular:1150,fast:430})[g.settings.speed]||1150);repaint();return;
  }
  if(k==='load')return loadSlot(key);
  if(k==='backup'){check(!blocked,'Load a valid game before backing up.');check(vault&&rev,'Start a local save first.');await vault.backup(slot,rev);tell('Recovery snapshot saved.');return}
  if(k==='prior'){
    check(u.earlier?.includes(+key),'Unknown previous version.');
    const record=await vault?.get(slot+':pre-v'+Number(key));
    check(record,'No original pre-update save here.');
    return download(record.raw,slot+'-schema-'+Number(key));
  }
  if(k==='legacy'){
    const prior=await vault?.get(slot+':legacy');
    check(prior,'No original pre-update save here.');
    return download(prior.raw,slot+'-original');
  }
  if(k==='export'){
    const target=key||slot;
    const raw=target===slot&&!recoverable?encode(g):(await vault?.get(target))?.raw;check(raw,'The save is empty.');return download(raw,target);
  }
  if(k==='restore')return restore(key);
  if(k==='import'){$('#import').click();return}
  if(k==='restart'){
    check(vault,'Export first. Local storage unavailable.');
    if(!await confirmChoice('Start over in '+pretty(key)+'?','A backup of the current slot will be kept. You can also use an empty slot instead.','Back up & restart'))return;
    await storeGame(fresh(),true,key,u.meta[key]?.rev||0);return loadSlot(key);
  }
  if(k==='enterprise'){
    const target=SLOTS.slice(0,3).find(x=>!u.meta[x]);check(target,'Choose an empty campaign slot for the new business.');
    await storeGame(nextEnterprise(g),false,target,0);return loadSlot(target);
  }
  if(k==='fork')return launchLab(sandbox(g),'Replace the previous developer save?');
  if(k==='scenario')return launchLab(scenario(key),'Load the '+key+' scenario?');
  if(k==='campaign'){await loadSlot(lastCampaign);return}
  if(k==='resetLab')return launchLab(scenario('spring'),'Reset the test save?');
  if(k==='season'){
    const year=date(g.day).getUTCFullYear();
    let day=(Date.UTC(year,+key-1,15)-EPOCH)/DAY;
    if(day<g.day)day=(Date.UTC(year+1,+key-1,15)-EPOCH)/DAY;
    if(day>36500)day=(Date.UTC(date(day).getUTCFullYear()-1,+key-1,15)-EPOCH)/DAY;
    return action({type:'developer',key:'date',value:day});
  }
  if(k==='nuc'||k==='nucWidth'){
    const q=nucPlan(g,k==='nucWidth'?Number(key):10);check(!q.issue,q.issue);
    const bill=[SITES[g.location].name,dollars(q.cost),q.time+' h',q.trip.cost?'Travel included':'',
      q.width===8?'Use one spare kit for an eight-frame stand with bees and a queen.':'Use one spare kit for a ten-frame stand with bees and a queen.', 'Five deep frames fit the deep box. The new colony is installed immediately.'].filter(Boolean).join(' • ');
    if(!await confirmChoice('Install this nuc?',bill,'Confirm'))return;
    return action({type:'nuc',width:q.width},true);
  }
  if(k==='pollinate'){
    const p=pollinationPlan(g);check(!p.issue,p.issue);
    const bill=[hive(g).name,dollars(p.cost),p.time+' h',p.trip.cost?'Travel included':'',
      'Fewer foragers will work at home for 14 days. Payment depends on the returning colony.'].filter(Boolean).join(' • ');
    if(!await confirmChoice('Book a grower route?',bill,'Confirm'))return;
    return action({type:k},true);
  }
  const confirm={
    drain:k==='drain'?drainConfirm(g,key):null,
    resell:['Sell equipment?',GEAR[key]?.[0]+' will be removed from the workshop.'],
    sellBusiness:['Accept buyout?',dollars(buyout(g))+' plus cash. Your current business will close.'],
    retire:['Retire this career?',(serviceReserve(g)?'Transfer remaining warranties for '+dollars(serviceReserve(g))+'. ':'')+'The journal stays available. Continuing requires another save.'],
    sellLand:['Close property?','The site will be released at its current used value, less arrears.'],
    land:['Acquire site?',SITES[key]?.name+' • '+dollars(SITES[key]?.price||0)+' now, plus '+dollars(SITES[key]?.upkeep||0)+' every 30 days.'],
    retireBox:k==='retireBox'?clearPrompt(hive(g)):null,
    stand:['Move to '+STANDS[key]?.name+'?',dollars(STANDS[key]?.cents||0)+' for a new stand. The old base, ant barrier and wildlife barrier go. The screen and mouse guard stay on the hive.'],
    sellQueen:['Sell the laying queen?','The selected colony loses its queen and six workers. Its own successor may fail. Allow $6 for delivery, with $44 paid by the buyer.'],
    part:key==='refit'?['Refit this spare?','Spend $2.75 and one work hour. A modified part can no longer be returned.']:key==='install'?['Install this component?','Allow one hour plus any travel. The old component goes into spare parts. The new one can no longer be returned.']:key==='sell'?['Sell this component?','The spare leaves inventory at its listed used value.']:null,
    putAway:['Store the extra box?','This takes two work hours. The box stays in your spare inventory.'],
    split:['Split this colony?','This transfers workers, brood and stores. The successor queen can fail.'],
    bees:['Sell a starter?','Workers, brood and food leave the donor permanently.'],
    loan:['Apply for secured credit?','If eligible, the loan funds immediately and repayments begin in 30 days.'],
    discard:['Discard bulk inventory?','Only the open tank is discarded. Other lots stay in place.'],
    mail:key==='pay'?['Pay an unverified demand?','This one-time charge uses game money. It may be fraudulent. Check the registry first.']:null,
    registry:key==='abandon'?['Abandon this filing?','Your application fee will not be refunded.']:null,
    care:key==='emptyFeed'?['Empty the feeder?','Remaining supplement is discarded for no refund. Floral honey stays in place.']:
      key==='arrange'?['Arrange existing stores?','Allow two work hours plus travel. Opening the stack adds disturbance. The exercise is separate from this action.']:
      key==='storeGrid'?['Store the queen excluder?','Allow one hour plus travel. The grid returns to Workshop. Brood and stores stay with the hive.']:
      key==='expansion'?['Add a second deep for $36.50?','Extra space can help with congestion. A weak colony has more comb to protect. Allow two hours and a 34 lb increase in stand load.']:key==='queen'?['Introduce a new queen?','The current queen or developing successor is replaced for $42.']:null
  }[k];
  if(confirm&&!await confirmChoice(...confirm))return;
  const extra=['select','catch','fulfill'].includes(k)?{id:+key}:id?{id:+id}:{};
  return action({type:k,key,value,...extra},!!confirm);
}
function data(form){
  const a=Object.fromEntries(new FormData(form));for(const input of form.querySelectorAll('input[type=checkbox]'))a[input.name]=input.checked;
  return a;
}
async function submitted(form){
  halt();const key=form.dataset.form;
  const a={...data(form),type:key};
  if(key==='frameWork'){
    if(!await confirmChoice(...workPrompt(g,a)))return;
    return action(a,true);
  }
  if(key==='workerGuess'&&u.section==='estimate'){
    checkGuess(hive(g),u.survey,a.workerTotal);repaint();
    reveal($('.surveyResult'),'nearest');return;
  }
  if(key==='intro'){
    Object.assign(u,{name:a.name,climate:a.climate,difficulty:a.difficulty,seed:+a.seed,mode:a.mode,align:a.align,firstDay:a.mode==='calendar'&&a.align?localSeasonDay():0,strict:a.strict,sideTrade:a.sideTrade,intro:1});repaint(true);return;
  }
  if(key==='purchase')return action({type:'newCareer',climate:u.climate,key:u.offer,stand:u.stand,plot:u.plot,prep:u.prep,difficulty:u.difficulty,name:u.name,seed:u.seed,mode:u.mode,align:u.align,strict:u.strict,sideTrade:u.sideTrade,refit:u.refit});
  if(key==='feed'&&reserveNotice(hive(g))){
    const h=hive(g);
    if(!await confirmChoice('Reserve the unextracted crop?',h.crop+' oz • This food stays with the colony. Existing jars and stored lots are unchanged. Harvest pauses while supplement remains.','Reserve and refill'))return;
    return action({...a,reserve:true},true);
  }
  if(key==='levelStand'){
    const t=travel(g,g.location);
    if(!await confirmChoice('Adjust '+hive(g).name+'?',levelDetails(form)+' Allow '+dollars(300+t.cost)+' and '+(2+t.hours)+' work hours including travel.','Adjust base'))return;
    return action(a,true);
  }
  if(key==='warp')return action({type:'developer',key:'date',value:(Date.parse(a.date+'T00:00:00Z')-EPOCH)/DAY});
  if(key==='developer'){
    if(a.money!==undefined)a.value=Math.round(a.money*100);
    if(a.key==='colony'){a.mites=Math.round(a.mites*10);a.viral=Math.round(a.viral*10)}
    if(a.key==='scale'&&!await confirmChoice('Add ranch colonies?',a.value+' simulated colonies will be added to the test copy.','Add colonies'))return;
  }
  if(a.price!==undefined)a.price=Math.round(Number(a.price)*100);
  if(a.size)u.size=+a.size;
  let charge=null;
  if(key==='combine'){
    const donor=g.hives.find(h=>h.id===+a.id),reason=combineCheck(g,donor);
    check(!reason,reason);
    const t=travel(g,g.location),home=hive(g);
    const details=donor.name+' leaves its stand. '+home.name+' keeps its queen and receives the other colony’s workers, brood and stores. The smaller hive goes into the journal archive. This takes '+(mergeHours+t.hours)+' work hours and '+dollars(mergeFee+t.cost)+' including travel. A pre-change snapshot will be kept.';
    if(!await confirmChoice('Consolidate into '+home.name+'?',details,'Consolidate'))return;
    return action(a,true);
  }
  if(['bench','service','shopPolicy','supplies'].includes(key)){
    if(key==='shopPolicy')a.reserve=Math.round(a.reserve*100);
    const q=key==='supplies'?(a.payment==='terms'?deferredQuote(g,a):orderNote(g,a)):counterQuestion(g,a);
    if(q&&!await confirmChoice(...q))return;
    return action(a,!!q);
  }
  if(key==='restock'){
    a.limit=Math.round(a.limit*100);a.reserve=Math.round(a.reserve*100);
    const estimate=tradeQuote(g,a.key,a.vendor,+a.qty).charge;
    const note=STOCK[a.key][0]+' • '+countLabel(a.qty,'unit')+' when '+a.low+' or fewer remain. Today’s quote is '+dollars(estimate)+' including freight. Each order can spend up to '+dollars(a.limit)+' and must leave '+dollars(a.reserve)+' in cash. Daily checks continue in real time until canceled.';
    if(!await confirmChoice('Enable simulated reorders?',note,'Enable'))return;
  }
  if(key==='agreement'||key==='wholesale'){
    if(!await confirmChoice(...deliveryQuestion(g,a)))return;
    return action(a,true);
  }
  if(key==='route'||key==='followUp'){
    if(key==='followUp')Object.assign(a,{type:'route',key:'review',picks:picked(form)});
    const q=plan(g,a.key,a.qty,a);
    check(!q.issue,q.issue);
    a.expected={day:g.day,serial:g.serial,site:g.location,fee:q.fee,stops:q.stops.map(s=>s.id)};
    if(!await confirmChoice('Send the crew?',routeConfirmation(g,a,q),'Dispatch'))return;
    return action(a,true);
  }
  if(key==='installLot')charge=24700*a.qty+travel(g,g.location).cost;
  if(key==='orderPart'||key==='build'){
    const q=partPlan(a,g);
    const detail=countLabel(q.spec.qty,'unit')+' • '+q.line+'. '+q.when+'. '+(key==='build'?'Materials only. Skill affects the final fit.':'Includes $3.50 freight. Check each part when it arrives.');
    if(!await confirmChoice('Confirm '+dollars(q.cost)+'?',detail,key==='build'?'Build part':'Place order'))return;
  }
  if(key==='harvest'){
    const h=hive(g),p=harvestPlan(g,h,a.method,a.qty);
    check(!p.issue,p.issue);
    if(!await confirmChoice('Review '+h.name+' harvest',planText(g,h,p),'Extract honey'))return;
    return action(a,true);
  }
  if(key==='jars')charge=cashPackCost(+a.size,a.key)*a.qty;
  if(key==='move')charge=800+SITES[a.key].miles*(g.gear.truck?35:85);
  if(key==='registry'&&a.key==='file')charge=35000;
  if(charge!==null){
    const note=key==='jars'?' • '+countLabel(a.qty,'packaging set'):'';
    if(!await confirmChoice('Confirm '+dollars(charge)+'?',pretty(slot)+note+'. Only simulated funds will be used.','Confirm'))return;
  }
  return action(a);
}
async function uploaded(file){
  if(!file)return;check(vault,'Enable browser storage to import a slot.');
  check(file.size<=MAX_FILE,'That file is too large.');
  const next=decode(await file.text());
  const target=next.lab?'developer':slot==='developer'?lastCampaign:slot;
  const expected=target===slot?rev:(u.meta[target]?.rev||0);
  if(!await confirmChoice('Import into '+pretty(target)+'?',next.name+' • '+stamp(next.day,true)+'. Replaces only this slot and keeps a local backup.','Import'))return;
  next.clock=Math.max(next.clock,Date.now());
  await storeGame(next,recoverable&&target===slot?'recovery':true,target,expected);await loadSlot(target);tell('Validated import complete.');
}
function updateInput(e){
  clearReceipt();
  if(u.section==='estimate'&&['sector','workerTotal'].includes(e.target.name)){
    changeNumber(hive(g),u.survey,e.target);refreshSection(hive(g),u.survey);return;
  }
  if(e.target.id==='qRange')return showAge(u,e.target.valueAsNumber);
  if(e.target.id==='readingPicker')return reviewReading(e.target);
  const form=e.target.form;if(!form)return;
  const a=data(form),k=form.dataset.form;
  if(k==='supplies')return updateOrder(g,form,a);
  if(k==='agreement'||k==='wholesale')return updateBuyer(g,form,a);
  if(k==='followUp')return updateFollowUp(g,form,e.target);
  if(k==='levelStand')return updateLevel(form);
  if(k==='harvest')return updateHarvest(g,form,e.target.name);
  if(k==='orderPart'||k==='build')return reviewPart(g,form,{...a,type:k});
  if(k==='combine'){
    const donor=g.hives.find(h=>h.id===+a.id);
    $('#mergeReason').textContent=combineCheck(g,donor)||'Eligible for a simulated review and transfer.';
  }
  if(k==='intro'){
    $('#profile').textContent=PROFILES[a.difficulty].detail;
    $('#anchorSeason').hidden=a.mode!=='calendar';
  }
  if(k==='brand'||k==='jars'){
    if(k==='brand'&&a.art==='Custom')form.querySelector('details').open=true;
    showProof($('[data-form=brand]'));
  }
  if(k==='market')refreshMarketDisplay(g,u,form);
  if(k==='jars')$('#packQuote').textContent=dollars(packCost(+a.size,a.key));
}
document.addEventListener('click',e=>{
  // Dialog controls can replace themselves during the click. The original
  // propagation path still records where the player pressed the button.
  const el=e.target.closest('button[data-action]');
  if(!el||!el.isConnected||e.composedPath().some(node=>node.nodeName==='DIALOG'))return;
  clicked(el).catch(handleError);
});
bindLibrary({
  game:()=>g,
  available:()=>!loading&&!locked&&!dialog.open,
  writable:()=>!!(g.started&&!g.retired&&!locked&&!blocked&&!$('#inspect').open),
  inspecting:()=>$('#inspect').open,
  enter:()=>{
    clearReceipt();
    if(automatic){
      halt();
      const run=$('button[data-action="run"]');
      if(run)run.innerHTML=icon('play')+' Run';
    }
  },
  leave:tick,
  pin:async a=>{
    try{return await action(a)}
    catch(e){handleError(e);throw e}
  }
});
bindStudio(main);
main.addEventListener('submit',e=>{e.preventDefault();if(!locked&&!loading)submitted(e.target).catch(handleError)});
main.addEventListener('input',updateInput);
main.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.target.name!=='sector'||u.section!=='estimate'||!u.survey)return;
  e.preventDefault();
  if(locked||e.repeat||!e.target.reportValidity())return;
  const total=$('.tileWork button');
  if(!total)return;
  if(!total.disabled){total.focus();return}
  const next=$('.tileValues [data-key=right]');
  if(!next)return;
  next.click();
  const field=$('[name=sector]');if(field){field.focus();field.select()}
});
main.addEventListener('change',e=>{
  const el=e.target;
  if(el.name==='quality'&&el.form?.dataset.form==='settings'){
    if(!locked&&!loading)submitted(el.form).catch(handleError);
    return;
  }
  if(['plot','prep'].includes(el.name)){
    u[el.name]=el.name==='plot'?+el.value:el.value;repaint();$('[name='+el.name+']')?.focus({preventScroll:true});
  }
  if(el.name==='refit'){u.refit=el.checked;repaint()}
  if(el.name==='chooseDonor'){
    halt();u.qDonor=Number(el.value);repaint();$('[name=chooseDonor]')?.focus({preventScroll:true});return;
  }
  if(el.name==='chooseCluster'){
    halt();u.clusterId=+el.value;u.scoutPick=null;u.scoutPause=false;u.catchWidth=10;u.scoutElapsed=null;
    jump('yard','scouts').catch(handleError);return;
  }
  if(el.name==='jumpHive'||el.name==='location'){
    const section=u.section,page=u.page;
    if(section==='summerDesk')u.summer=summerStart();
    if(section==='dietDesk')u.diet=dietStart(u.diet?.tab);
    action(el.name==='jumpHive'?{type:'select',id:+el.value}:{type:'location',key:el.value}).then(()=>{
      if(page!=='yard'){u.page=page;u.section=section;repaint()}else if(section!=='map'){u.section=section;repaint()}
    }).catch(handleError);
  }
});
$('#import').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';uploaded(f).catch(handleError)});
async function tick(){
  if(locked||loading||document.hidden||dialog.open||$('#inspect').open||$('#library').open||blocked||g.mode!=='calendar'||g.paused||!g.started||Date.now()-g.clock<DAY)return;
  locked=true;try{await catchUp();repaint()}catch(e){handleError(e)}finally{locked=false}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&automatic){halt();repaint()}else tick();ambience()});
setInterval(tick,60000);
async function init(){
  try{
    vault=await Vault.open();u.vault=true;await getMeta();
  }catch{
    vault=null;u.vault=false;caution('Private or restricted storage. Play in memory and export a copy before closing the tab.');
  }
  try{
    if(vault&&'BroadcastChannel' in window){
      channel=new BroadcastChannel(DB);
      channel.onmessage=e=>{
        if(e.data?.slot===slot&&e.data.rev>rev&&!locked){
          halt();blocked=true;recoverable=false;caution('This slot changed in another tab. Reload to continue.',true);
        }
      };
    }
  }catch{
    // Revision checks in Vault.commit still reject stale writes without this API.
    channel=null;
  }
  let target=slot;
  try{
    const selected=localStorage.getItem(DB+'.active'),previous=localStorage.getItem(DB+'.campaign');
    if(SLOTS.includes(selected))target=selected;
    if(SLOTS.slice(0,3).includes(previous))lastCampaign=previous;
  }catch{}
  try{
    if(vault&&u.meta[target])await loadSlot(target,false);
    else repaint(true);
  }catch(e){
    slot=target;rev=u.meta[slot]?.rev||0;blocked=recoverable=true;u.page='save';
    caution('That save could not be opened. Nothing was overwritten. Open another slot or restore a snapshot. '+e.message);
    repaint();
  }
  loading=false;
}
bindHud(tell,u);
init();

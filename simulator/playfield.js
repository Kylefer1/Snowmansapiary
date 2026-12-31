// Keep one set of real controls. Resizing or opening a sheet never dispatches a game action.
import {icon,button,esc,hiveName} from './ui.js?v=1-24-0';
import {hive,dollars,stamp} from './core.js?v=1-24-0';
const narrow=globalThis.matchMedia?.('(max-width: 940px), (max-height: 600px)');
const root=globalThis.document?.documentElement;
const make=(tag,cl)=>{const el=document.createElement(tag);el.className=cl;return el};
const html=(tag,cl,content)=>{const el=make(tag,cl);el.innerHTML=content;return el};
const trigger=(id,label,caption,style='')=>'<button type="button" class="hudButton '+style+'" data-tray="'+id+'" aria-label="'+esc(label)+'" aria-controls="'+id+'" aria-expanded="false">'+caption+'</button>';
const closeButton=()=>'<button type="button" class="hudClose" data-close-tray aria-label="Close panel">'+icon('close',20)+'</button>';
const names={yard:'Apiary',work:'Workshop',honey:'Honey house',market:'Market',office:'Business',journal:'Journal',save:'Saves & settings',developer:'Developer Options'};
const short={yard:'Apiary',work:'Tools',honey:'Honey',market:'Market',office:'Business',journal:'Journal'};
let active,opener;
function arrangeSize(){
  const clock=document.getElementById('hudTime'),cash=document.querySelector('#head .cashStrip');
  const mast=document.querySelector('#head .mast'),status=mast?.querySelector('.hudStatus'),bar=document.querySelector('#head .bar');
  if(clock&&mast){
    const home=document.getElementById('clockHome');
    if(narrow.matches)mast.append(clock);else if(home)home.after(clock);
  }
  if(cash&&status&&bar){
    if(narrow.matches)status.insertBefore(cash,status.querySelector('.hudDate'));
    else bar.append(cash);
  }
}
function dismiss(focus=false){
  if(!active)return;
  active.classList.remove('raised');
  opener?.setAttribute('aria-expanded','false');
  if(focus&&opener?.isConnected)opener.focus({preventScroll:true});
  active=opener=null;
}
function toggle(el){
  const pane=document.getElementById(el.dataset.tray);
  if(!pane)return;
  const same=pane===active;dismiss();if(same)return;
  active=pane;opener=el;pane.classList.add('raised');pane.scrollTop=0;el.setAttribute('aria-expanded','true');
  if(!pane.contains(document.activeElement))pane.querySelector('button:not([disabled]),a')?.focus({preventScroll:true});
}
function tray(pane,id,title){
  pane.classList.add('hudTray');pane.id=id;
  if(title)pane.prepend(html('div','trayCaption','<strong>'+title+'</strong>'+closeButton()));
}
function fullscreenAvailable(){
  return !!((document.fullscreenEnabled&&root.requestFullscreen)||(document.webkitFullscreenEnabled&&root.webkitRequestFullscreen));
}
function fullscreenIcon(){
  const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
  for(const el of document.querySelectorAll('[data-fullscreen]')){
    el.innerHTML=icon(full?'reduce':'full',21)+'<span>'+(full?'Exit full screen':'Full screen')+'</span>';
    el.setAttribute('aria-pressed',String(full));
  }
}
async function fullscreen(tell){
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{tell('This browser does not allow full screen. Use Add to Home Screen if available.',true)}
}
function onScreen(){
  // The soft keyboard changes the visual viewport on mobile. Never scroll the document to a field.
  const v=window.visualViewport;
  if(!v||Math.abs(v.scale-1)>.02){root.style.removeProperty('--viewH');root.style.removeProperty('--viewY');return}
  root.style.setProperty('--viewH',Math.round(v.height)+'px');
  root.style.setProperty('--viewY',Math.round(v.offsetTop)+'px');
  root.classList.toggle('typing',innerHeight-v.height>120&&!!document.activeElement?.matches('input,textarea,select'));
}
export function bindHud(tell,u){
  root.classList.add('simApp');
  document.addEventListener('fullscreenchange',fullscreenIcon);document.addEventListener('webkitfullscreenchange',fullscreenIcon);
  window.visualViewport?.addEventListener('resize',onScreen);
  window.visualViewport?.addEventListener('scroll',onScreen);
  window.addEventListener('resize',onScreen);onScreen();
  narrow.addEventListener('change',()=>{dismiss();arrangeSize()});
  document.addEventListener('click',event=>{
    if(event.target.closest('dialog'))return;
    const el=event.target.closest('button,a');
    if(el?.hasAttribute('data-tray')){toggle(el);return}
    if(el?.hasAttribute('data-fullscreen')){dismiss();fullscreen(tell);return}
    if(el?.hasAttribute('data-close-tray')){dismiss(true);return}
    if(el?.hasAttribute('data-desk-jump')){
      const item=document.getElementById(el.dataset.deskJump);
      if(item){if(item.matches('details'))item.open=true;reveal(item,'start')}
    }
    if(active&&(!active.contains(event.target)||el)&&el?.dataset.key!=='show')dismiss();
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||document.querySelector('dialog[open]'))return;
    if(active){dismiss(true);event.preventDefault();return}
    if(!narrow.matches||event.target.matches('input,select,textarea'))return;
    const shell=document.querySelector('.gameShell:not(.deskCollapsed)');
    if(shell){setDesk(shell,false,u);event.preventDefault()}
  });
  document.addEventListener('focusin',event=>{
    if(active&&!active.contains(event.target)&&event.target!==opener)dismiss();
  });
}
function renderDeskButton(btn,show){
  const caption=show?'Close panel':'Open panel';
  btn.setAttribute('aria-label',caption);
  btn.setAttribute('aria-expanded',String(show));
  btn.innerHTML=icon(show?'close':'plus',18)+'<span>'+caption+'</span>';
}
export function setDesk(shell,show,u){
  if(!shell)return;
  u.deskOpen=show;shell.classList.toggle('deskCollapsed',!show);
  const btn=shell.querySelector('[data-action=deskToggle]');
  if(!btn)return;
  renderDeskButton(btn,show);
  if(show){const desk=btn.closest('.gameDesk');desk.scrollTop=Number(desk.dataset.position||0)}
  else {const desk=btn.closest('.gameDesk');desk.dataset.position=desk.scrollTop;desk.scrollTop=0}
}
// Scrolling must stop at the inner desk, even when a field is near its lower edge.
export function reveal(target,where='nearest',u){
  if(!target)return;
  if(u){
    const collapsed=target.closest('.deskCollapsed');
    if(collapsed&&target.closest('.gameDesk'))setDesk(collapsed,true,u);
    const tr=target.closest('.hudTray');
    if(tr&&!target.getClientRects().length){const ctl=document.querySelector('[data-tray="'+tr.id+'"]');if(ctl)toggle(ctl)}
    const station=target.closest('[data-station]');
    if(station&&station.hidden)useStation(station.dataset.station,u);
  }
  const scroller=target.closest('.tabs');
  if(scroller&&scroller.scrollWidth>scroller.clientWidth){
    const r=target.getBoundingClientRect(),p=scroller.getBoundingClientRect();
    if(r.left<p.left||r.right>p.right)scroller.scrollLeft+=r.left-p.left;
  }
  const pane=target.closest('.gameDesk,.startPane,.visitPanel,.hudTray,.auxPane');
  if(!pane||!target.getClientRects().length)return;
  const p=pane.getBoundingClientRect(),r=target.getBoundingClientRect(),top=p.top+(pane.querySelector('.deskLabel,.trayCaption')?.offsetHeight||0)+10;
  if(where==='nearest'&&r.top>=top&&r.bottom<=p.bottom-6)return;
  pane.scrollTop+=r.top-top-(where==='center'?Math.max(0,(p.bottom-top-r.height)/2):0);
}
export function guideTo(selectors,u){
  for(const selector of selectors){
    const item=document.querySelector(selector);if(!item||item.disabled)continue;
    if(item.closest('details:not([open])')&&!item.matches('summary'))continue;
    reveal(item,'center',u);
    if(item.getClientRects().length)return item;
  }
}
// Rebuild only the coaching card when changing languages. Leave the field, forms and clock untouched.
export function arrangeLesson(lesson){
  if(!lesson||lesson.classList.contains('recoveryCard'))return;
  const info=make('div','lessonHelp'),status=lesson.querySelector('.coachStatus');
  const body=lesson.querySelector('p'),title=lesson.querySelector('h3');
  if(!body||!title)return;
  if(status)info.append(status);
  body.replaceWith(info);info.append(body);
  const hide=lesson.querySelector('[data-key=hide]'),back=lesson.querySelector('[data-key=back]');
  if(back)info.append(back);
  if(hide){hide.textContent='Hide tutorial';info.append(hide)}
  tray(info,'hudLesson','Lesson details');
  title.insertAdjacentHTML('afterend',trigger('hudLesson','Lesson details',icon('help',19),'lessonButton'));
  if(status?.classList.contains('specific'))lesson.classList.add('needHint');
}
export function refreshLesson(main,markup){
  const old=main.querySelector('.tutorialCard');
  if(!old||!markup)return;
  const fresh=html('div','',markup).firstElementChild;
  if(!fresh)return;
  const keepOpen=active&&old.contains(active);
  if(keepOpen)dismiss();
  if(old.classList.contains('screenCoach')){
    fresh.classList.add('screenCoach');
    arrangeLesson(fresh);
  }
  old.replaceWith(fresh);
  const more=fresh.querySelector('[data-tray="hudLesson"]');
  if(keepOpen&&more)toggle(more);
}
export function attachHud(g,u,head,main,automatic){
  dismiss();
  const mast=head.querySelector('.mast'),links=head.querySelector('.headLinks');
  const shell=main.querySelector('.gameShell'),intro=main.querySelector('.intro');
  const clock=main.querySelector('.timebar'),cash=head.querySelector('.cashStrip'),nav=head.querySelector('.navTabs');
  document.body.classList.toggle('preGame',!g.started);
  document.body.classList.toggle('startGame',!!intro);
  document.body.classList.toggle('labActive',!!g.lab);
  document.body.classList.toggle('clockRunning',!!automatic);
  head.classList.toggle('hasNavigation',!!nav);
  const full=fullscreenAvailable()?'<button type="button" class="headLink fullControl" data-fullscreen></button>':'';
  const right=html('div','hudControls',full+trigger('hudMenu','Game menu',icon('menu',22)));
  mast.append(right);fullscreenIcon();
  tray(links,'hudMenu','Game menu');
  const identity=html('div','hudStatus','');
  if(g.started){
    const current=hive(g);
    identity.innerHTML='<span class="currentName">'+(current?hiveName(current.name):'All stands')+'</span>';
    if(cash)identity.append(cash);
    if(clock){
      const actions=clock.querySelector('.timeActions');
      tray(clock,'hudTime','Manage time');
      identity.append(html('div','hudDate',trigger('hudTime','Manage time',icon('calendar',18)+'<span>'+stamp(g.day)+'</span>','dateButton')));
      const home=document.createElement('span');home.hidden=true;home.id='clockHome';clock.before(home);
      const fast=actions?.querySelector(automatic?'[data-action=run]':'[data-action=advance][data-key="1"]');
      if(fast){
        const key=automatic?'run':'advance',label=automatic?'Stop':'+1 day';
        identity.insertAdjacentHTML('beforeend',button(key,label,automatic?'':1,'hudDay '+(automatic?'danger':'primary')));
      }
    }
  }else identity.innerHTML='<strong>Beekeeping Simulator</strong><span class="beta">Beta</span>';
  mast.insertBefore(identity,right);
  arrangeSize();
  if(nav)for(const b of nav.querySelectorAll('button')){
    const original=b.lastChild;
    const long=make('span','wideNav'),small=make('span','shortNav');small.textContent=short[b.dataset.key];
    if(original.nodeType===Node.TEXT_NODE){original.replaceWith(long,small);long.append(original)}
    if(b.classList.contains('on'))b.setAttribute('aria-current','page');
  }
  main.classList.remove("auxPane");
  if(intro){
    const coach=main.querySelector('.tutorialCard');if(coach)intro.querySelector('.startPane').prepend(coach);
    return;
  }
  if(!shell){main.classList.add('auxPane');return}
  main.classList.remove('auxPane');
  const screen=shell.querySelector('.gameScreen'),desk=shell.querySelector('.gameDesk'),label=desk.querySelector('.deskLabel');
  const quick=screen.querySelector('.yardQuick');
  renderDeskButton(label.querySelector('[data-action=deskToggle]'),!shell.classList.contains('deskCollapsed'));
  const selectedHive=hive(g);
  if(selectedHive&&['work','yard','honey'].includes(u.page)){
    const current=html('span','deskHive',hiveName(selectedHive.name));
    label.insertBefore(current,label.lastElementChild);
  }
  shell.dataset.page=u.page;shell.dataset.section=u.section;
  label.firstElementChild.classList.add('deskName');label.firstElementChild.textContent=names[u.page]||'Work desk';
  label.querySelector('small')?.remove();
  const notice=desk.querySelector('.gameNotices');
  if(notice?.childElementCount){
    const alarm=html('button','noticeButton',icon('help',16)+'<span>'+notice.childElementCount+'</span>');
    alarm.type='button';alarm.setAttribute('aria-label','Yard alerts');alarm.dataset.action='hudAlerts';label.insertBefore(alarm,label.lastElementChild);
  }
  if(u.page!=='yard'||u.section!=='home'){
    label.insertAdjacentHTML('afterbegin',button('nav',icon('back',17)+'<span>Apiary</span>','yard','backYard','aria-label="Back to apiary"'));
  }
  if(quick&&quick.children.length>4){
    const more=make('div','hudMore');
    for(const b of [...quick.children].slice(3))more.append(b);
    tray(more,'hudCare','Hive actions');quick.append(more);
    quick.insertAdjacentHTML('beforeend',trigger('hudCare','More hive actions',icon('more',17)+'<span>More</span>','moreButton'));
  }
  arrangeLesson(screen.querySelector('.screenCoach'));
  const work=desk.querySelector('.page'),tabs=work?.querySelector(':scope > .tabs');
  if(u.page==='work'&&tabs){
    const holder=make('nav','stationRail');holder.setAttribute('aria-label','Workshop');
    holder.append(tabs);screen.insertBefore(holder,quick||null);
    shell.classList.add('workShop');
  }
  if(u.page==='honey'&&u.section==='home'&&work){
    const stations=work.querySelector('.houseStations');
    if(stations){screen.insertBefore(stations,quick||null);shell.classList.add('honeyRoom')}
  }
  if(quick&&['workShop','honeyRoom'].some(c=>shell.classList.contains(c))){
    // The same close-up scene still offers access to the colony without another set of controls.
    quick.classList.add('stationQuick');
    const more=quick.querySelector('.hudMore');
    if(more){
      for(const b of [...quick.children].filter(el=>el.tagName==='BUTTON'&&el.dataset.action!=='inspect'&&!el.dataset.tray))more.append(b);
    }
  }
  if(desk.querySelector('.workspace .tabs'))desk.classList.add('withYardTabs');
  const headline=desk.querySelector('.page > h2');
  if(headline&&['work','honey','market','office','journal'].includes(u.page)){
    desk.querySelector('.page').classList.add('compactPage');
    if(headline.textContent!==names[u.page])label.querySelector('.deskName').textContent=headline.textContent;
  }
}
export function useStation(key,u){
  const desk=document.querySelector('.gameDesk');if(!desk)return;
  const actual=desk.querySelector('[data-station="'+key+'"]');
  if(!actual)return;
  u.station=key;
  for(const item of desk.querySelectorAll('[data-station]'))item.hidden=item!==actual;
  for(const el of document.querySelectorAll('[data-action=station]')){
    el.classList.toggle('active',el.dataset.key===key);
    el.setAttribute('aria-pressed',String(el.dataset.key===key));
  }
  setDesk(desk.closest('.gameShell'),true,u);desk.scrollTop=0;
}

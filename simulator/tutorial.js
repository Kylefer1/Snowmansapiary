// The walkthrough is device-local guidance only, never a game action or a source of money.
import {guideTo,reveal} from './playfield.js?v=1-24-0';
import {button,tag,esc,nav,sub} from './ui.js?v=1-24-0';
import {sky,hive,dollars,forecast,weight} from './core.js?v=1-24-0';
import {nucPlan} from './apiary.js?v=1-24-0';
import {woodCredit} from './loss-record.js?v=1-24-0';
import {recommended} from './colony.js?v=1-24-0';
const total=9,db='snowmans-apiary.tutorial.v1';
const progress=(g,u)=>{
  const key=db+'.'+u.slot;
  if(u.tutorialSlot===key&&u.tutorialState)return u.tutorialState;
  let saved;try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
  u.tutorialSlot=key;
  return u.tutorialState={lossSeen:saved?.lossSeen===true,recovery:saved?.recovery||null,observed:!!saved?.observed,healthSeen:!!saved?.healthSeen,webSeen:!!saved?.webSeen,advanceFrom:Number.isInteger(saved?.advanceFrom)?saved.advanceFrom:(g.founded||0),step:Number.isInteger(saved?.step)?Math.max(0,Math.min(total-1,saved.step)):0,hidden:saved?.hidden===true||(!saved&&(g.lab||g.started&&g.day>(g.founded||0)+30))};
};
export function moveTutorial(g,u,key){
  const t=progress(g,u);
  if(key==='start'){t.step=0;t.hidden=false;t.observed=false;t.healthSeen=false;t.webSeen=false;t.advanceFrom=g.day}
  else if(key==='back')t.step=Math.max(0,t.step-1);
  else if(key==='next'&&lessonDone(g,u,t)){t.step=Math.min(total-1,t.step+1);if(t.step===3)t.advanceFrom=g.day;}
  else if(key==='hide'||key==='finish'&&lessonDone(g,u,t))t.hidden=true;
  try{localStorage.setItem(u.tutorialSlot,JSON.stringify(t))}catch{}
}
export function resetTutorial(g,u){u.tutorialSlot=db+'.'+u.slot;u.tutorialState={step:0,hidden:false,lossSeen:false,recovery:null,observed:false,healthSeen:false,webSeen:false,advanceFrom:g.day};saveGuide(u)}
const labels={
 en:[
  ['Read the yard','Select your hive in the picture. Watch the entrance before opening it: notice flights, guards and weather. A quiet entrance alone does not prove a loss.','Watch entrance'],
  ['Your first inspection','On a mild day, select the smoker, fill and light it. Puff at the entrance, wait briefly and lift the cover. Loosen a bar with the hive tool, then use the grippers. Check both faces unless you see a developing queen cell. Keep that frame upright.','Inspect hive'],
  ['Food and health','Open Health. Compare stores with the season, check space and sample for mites when appropriate. Do not harvest needed reserves; supplement only when the colony needs it.','Health & stores'],
  ['Let the colony grow','Use +1 day or +7 days in Season mode. Real-time mode advances with days in real life. Read the forecast and return to the hive; do not skip a whole season without checking food and health.','Back to yard'],
  ['Harvest only surplus','Open Honey house. Inspect and compare the reserve first. A small first-year colony may have nothing to harvest; wait for enough floral honey and a safe reserve.','Honey house'],
  ['Brand, jars and labels','In Honey house, proof your name and label, buy a complete set of jars, lids and labels, then bottle a lot. Keep cash for the stall and trip. A consistent name matters.','Prepare jars'],
  ['Make your first local sale','The farmers market opens on simulated Saturdays. Select jar size and price, allow four work hours, stall and travel costs, and check the estimated demand. Realistic mode requires a simulated permit. Unsold jars stay in stock.','Market'],
  ['Search and file your trademark','The business desk Registry lets you search your name and optionally record the trade name. An in-use honey mark needs a proofed label, at least one completed market sale, $350 and 2 work hours. Reinvest earned profits until you can afford it. An intent filing has later requirements. A filing can fail.','Open registry'],
  ['Look beyond the local market','After your first local sale, the fictional Website catalog can accept remote orders. A trademark is separate from a trade name, permit and the right to sell. Check the in-game Registry and Inbox for document matches before paying demands. Keep records and reinvest carefully.','Open business desk']
 ],
 es:[
  ['Observa el apiario','Selecciona la colmena. Observa la piquera antes de abrir: vuelos, guardianas y clima. Una piquera tranquila no demuestra una pérdida.','Observar piquera'],
  ['Tu primera inspección','En un día templado, carga y enciende el ahumador. Aplica un poco de humo en la piquera, espera y levanta la tapa. Separa un cuadro con la palanca y usa las pinzas. Mira ambas caras salvo si hay una celda real en desarrollo. Mantén ese cuadro vertical.','Inspeccionar colmena'],
  ['Alimento y salud','Abre Salud. Compara reservas con la estación, revisa el espacio y toma una muestra de varroa cuando convenga. No extraigas las reservas necesarias; alimenta solo cuando haga falta.','Salud y reservas'],
  ['Deja crecer la colonia','Avanza un día o siete días en modo Estación. En tiempo real, los días reales avanzan el juego. Revisa el pronóstico y la colmena antes de saltar una estación.','Volver al apiario'],
  ['Cosecha solo el excedente','Abre la sala de miel. Revisa las reservas primero. Una colonia de primer año puede no producir excedentes; espera suficiente miel floral y reservas seguras.','Sala de miel'],
  ['Marca, frascos y etiquetas','En la sala de miel, aprueba el nombre y etiqueta, compra frascos, tapas y etiquetas, y envasa un lote. Guarda dinero para el puesto y el transporte.','Preparar frascos'],
  ['Primera venta local','El mercado abre los sábados simulados. Selecciona tamaño, precio, cuatro horas de trabajo y gastos del puesto y viaje. El modo realista exige permiso simulado. Los frascos sin vender se conservan.','Mercado'],
  ['Busca y solicita tu marca','En Registro, busca el nombre y, opcionalmente, registra el nombre comercial. Una marca en uso requiere etiqueta aprobada, una venta de mercado, $350 y 2 horas. Reinvierte ganancias hasta poder pagar. Una solicitud puede ser rechazada.','Abrir registro'],
  ['Más allá del mercado local','Tras la primera venta, el catálogo ficticio puede aceptar pedidos remotos. La marca es distinta del nombre comercial, permiso y derecho a vender. Comprueba Registro y Bandeja de entrada antes de pagar demandas. Reinvierte con cuidado.','Abrir negocio']
 ]
};
const words=()=>document.documentElement.lang==='es';
function lessonDone(g,u,t){
 if(u.page==='yard'&&u.section==='watch'&&!t.observed){t.observed=true;saveGuide(u)}
 if(u.page==='yard'&&u.section==='health'&&!t.healthSeen){t.healthSeen=true;saveGuide(u)}
 if(u.page==='office'&&u.section==='web'&&!t.webSeen){t.webSeen=true;saveGuide(u)}
 return [!!t.observed,g.hives.some(h=>!!h.reading),!!t.healthSeen,g.day>(t.advanceFrom??g.founded??0),g.harvested>0,!!g.proof&&(g.batches.some(b=>b.qty>0)||g.marketSales>0),g.marketSales>0,!!g.mark,!!t.webSeen][t.step];
}
export function tutorial(g,u){
 const t=progress(g,u),es=words();
 const recovery=recoveryCard(g,u);
 if(recovery)return recovery;
 if(t.hidden)return '';
 if(!g.started){
   const steps=es?['Elige el ritmo y la dificultad.','Compara el equipo usado de Mae y lo que incluye.','Elige un soporte estable sin gastar todo tu dinero.']:['Choose your pace and difficulty.','Compare Mae’s used hive kits and what is included.','Choose a stable stand and leave money for supplies.'];
   return '<aside class="tutorialCard" aria-label="Tutorial"><div class="tutorialTop"><strong>'+(es?'Tutorial · Primer apiario':'Tutorial · First apiary')+'</strong>'+button('tutorial','×','hide','quiet','aria-label="Hide tutorial"')+'</div><p>'+esc(steps[u.intro||0])+'</p><button type="button" data-action="tutorial" data-key="show" class="quiet">Show me where</button></aside>';
 }
 const h=hive(g),live=h&&!h.dead,step=t.step,[title,details,caption]=labels[es?'es':'en'][step],w=sky(g);
 const mild=step===1&&w.temp<55&&g.mode==='season'&&!g.paused?forecast(g).slice(1).find(d=>d.temp>=55&&d.wet<50&&d.gust<32):null;
 const wait=step===1&&w.temp<55&&g.mode==='season'&&!g.paused?button('advance',mild?((es?'Previsión templada +':'Mild forecast +')+(mild.day-g.day)+(es?' d':'d')):(es?'Mañana':'Check tomorrow'),mild?mild.day-g.day:1,'primary'):'';
 const action=step===0?(live?button('watch',caption,'','primary'):''):step===1?(live&&w.temp>=55?button('inspect',caption,'','primary'):live?(wait||button('watch',es?'Observar hasta que haga calor':'Watch until a warmer day','','primary')):''):
   step===2?(live?button('tutorial',caption,'health','primary'):''):step===3?nav('yard',caption,'primary'):step===4||step===5?nav('honey',caption,'primary'):step===6?nav('market',caption,'primary'):button('tutorial',caption,step===7?'register':'web','primary');
 const done=lessonDone(g,u,t);
 const short=step===1&&!done&&w.temp<55?(es?'Espera un día templado; el pronóstico no garantiza el clima.':'Wait for mild weather; forecasts are uncertain and care alerts can stop time.'):step===4&&!done&&h&&h.reading&&g.day-h.reading.day<=21&&recommended(h)<16?(es?'Sin excedente seguro · '+weight(h.honey)+' de miel floral. Avanza una semana.':'No safe surplus • '+weight(h.honey)+' floral honey. Advance a week and recheck.'):step===4&&!done&&h&&(!h.reading||g.day-h.reading.day>21)?(es?'Inspecciona la colmena de nuevo.':'Check the frames again before weighing the crop.'):step===7&&!g.mark&&g.cash<35000?((es?'Faltan ':'Earn another ')+dollars(35000-g.cash)+(es?' para solicitar.': ' before filing. Return to the market or workshop to earn it.')):step===7&&g.hours<2?(es?'Necesitas 2 horas de trabajo.':'You need 2 work hours. Advance a day when ready.'):'';
 const status=done?(es?'✓ Actividad completada. Continúa.':'✓ Activity completed. Continue to the next lesson.'):(es?'Haz la actividad indicada para desbloquear la siguiente lección.':'Complete the highlighted activity to unlock the next lesson.');
 return '<aside class="tutorialCard" aria-label="Tutorial"><div class="tutorialTop"><strong>'+(es?'Tutorial':'Tutorial')+' · '+(step+1)+' / '+total+'</strong><progress max="'+total+'" value="'+(step+1)+'" aria-label="Tutorial lesson"></progress>'+button('tutorial','×','hide','quiet','aria-label="Hide tutorial"')+'</div><h3>'+esc(title)+'</h3><p>'+esc(details)+'</p><small class="coachStatus '+(short?'specific':'')+'">'+esc(status+' '+short)+'</small><div class="tutorialActions">'+action+button('tutorial',es?'Mostrar botón':'Show me where','show','quiet')+(step>0?button('tutorial',es?'Anterior':'Back','back','quiet'):'')+button('tutorial',step===total-1?(es?'Cerrar tutorial':'Finish tutorial'):(es?'Siguiente lección':'Next lesson'),step===total-1?'finish':'next',done?'primary':'quiet',done?'':'disabled')+'</div></aside>';
}


// Visible, keyboard-safe coach cues name actual game controls. They do not trap clicks.
let highlighted=null;
export function setTutorialTarget(el,scroll=false){
 if(highlighted&&highlighted!==el)highlighted.classList.remove('tutorialTarget');
 highlighted=el||null;
 if(!el)return;
 el.classList.add('tutorialTarget');
 if(scroll)reveal(el,'center');
}
function visibleTarget(selectors){
 for(const selector of selectors){
  const el=[...document.querySelectorAll(selector)].find(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
  if(el)return el;
 }return null;
}
export function tutorialActive(g,u,step){const t=progress(g,u);return !t.hidden&&t.step===step}
export function highlightTutorial(g,u,scroll=false){
 const t=progress(g,u),r=t.recovery;
 if(document.querySelector('dialog[open]'))return;
 let selectors=[];
 if(r&&!r.hidden&&!r.completed){
  const lost=g.hives.find(h=>h.id===r.id&&h.dead);
  if(lost)selectors=hive(g)?.id===lost.id?['.workspace [data-action=retireBox]','.recoveryCard [data-key=loss-yard]']:['.recoveryCard [data-key=loss-yard]'];
  else if(g.location!==r.site||u.page!=='yard'||u.section!=='map')selectors=['.recoveryCard [data-key=loss-stand]'];
  else if(!g.gear.spare)selectors=['.workspace [data-action=buy][data-key=spare]','.recoveryCard [data-key=loss-work]'];
  else if(g.cash<nucPlan(g).cost&&!g.infinite)selectors=['.recoveryCard [data-key=loss-work]'];
  else selectors=['.workspace [data-action=nuc]'];
 }else if(!t.hidden){
  if(g.started&&lessonDone(g,u,t))selectors=['.tutorialCard [data-key=next]:enabled','.tutorialCard [data-key=finish]:enabled'];
  else if(!g.started)selectors=u.intro===0?['form[data-form=intro] button[type=submit]']:u.intro===1?['[data-action=toPlot]']:['form[data-form=purchase] button[type=submit]'];
  else switch(t.step){
   case 0:selectors=['[data-action=gateTo][data-key=home]','.yardQuick [data-action=watch]','.tutorialCard [data-action=watch]'];break;
   case 1:selectors=sky(g).temp<55?['.tutorialCard [data-action=advance]','.hudDay[data-action=advance]','.timeActions [data-action=advance][data-key="1"]','.yardQuick [data-action=watch]']:['.yardQuick [data-action=inspect]','.tutorialCard [data-action=inspect]'];break;
   case 2:selectors=u.section==='health'&&u.page==='yard'?['.workspace [data-action=care][data-key=sample]','.tutorialCard [data-key=next]']:['.yardQuick [data-key=health]','.tutorialCard [data-key=health]'];break;
   case 3:selectors=['.hudDay[data-action=advance]','.timeActions [data-action=advance][data-key="1"]','.tutorialCard [data-key=yard]','.tutorialCard [data-key=next]'];break;
   case 4:{const h=hive(g);selectors=u.page==='honey'?(!h?.reading||g.day-h.reading.day>21?['.gameDesk [data-action=inspect]','.yardQuick [data-action=inspect]']:recommended(h)<16?['.timeActions [data-action=advance][data-key="7"]','.hudDay[data-action=advance]','.timeActions [data-action=advance][data-key="1"]']:['form[data-form=harvest] button[type=submit]','.yardQuick [data-action=inspect]']):['header [data-key=honey]','.tutorialCard [data-key=honey]'];break;}
   case 5:selectors=u.page==='honey'?(!g.proof?['form[data-form=brand] button[type=submit]']:!g.packs.length?['form[data-form=jars] button[type=submit]']:['form[data-form=bottle] button[type=submit]']):['header [data-key=honey]','.tutorialCard [data-key=honey]'];break;
   case 6:selectors=u.page==='market'?['[data-action=advance][data-key]:not(.timeActions *)','form[data-form=market] button[type=submit]','.marketTools [data-key=honey]','.marketTools [data-key=permit]','.tutorialCard [data-key=next]']:['header [data-key=market]','.tutorialCard [data-key=market]'];break;
   case 7:selectors=u.page==='office'&&u.section==='register'?(g.mark?['.tutorialCard [data-key=next]']:g.search!==g.name?['[data-action=registry][data-key=search]']:g.cash>=35000&&g.hours>=2&&g.proof&&g.marketSales?['form[data-form=registry] button[type=submit]']:g.cash<35000?['header [data-key=market]','header [data-key=yard]']:g.hours<2?['.hudDay[data-action=advance]','.timeActions [data-action=advance][data-key="1"]']:['header [data-key=honey]']):['.tutorialCard [data-key=register]'];break;
   case 8:selectors=u.page==='office'&&u.section==='web'?['form[data-form=web] button[type=submit]','[data-action=web][data-key=page]','[data-action=web][data-key=photo]','[data-action=web][data-key=shop]','.tutorialCard [data-key=finish]']:['.tutorialCard [data-key=web]'];break;
  }
 }
 setTutorialTarget((scroll&&guideTo(selectors,u))||visibleTarget(selectors),scroll);
}
export function highlightInspection(stage,ready,subject,side,guide,reviewed=false,next=''){
 if(!guide||subject!==null){setTutorialTarget(null);return}
 if(next){
   const selector='#inspect [data-key="'+next+'"]:enabled';
   const target=visibleTarget([selector]);
   if(target){setTutorialTarget(target);return}
 }
 const selectors=stage==='closed'?['#inspect .inspectionHud [data-key=open]:enabled','#inspect .inspectionHud [data-key=smoke]:enabled']:
   stage==='open'?(reviewed?['#inspect .visitHead [data-key=finish]']:ready?['#inspect .inspectionHud [data-key=lift]']:['#inspect .inspectionHud [data-key=tool]']):side===0?['#inspect .inspectionHud [data-key=flip]']:['#inspect .inspectionHud [data-key=return]'];
 setTutorialTarget(visibleTarget(selectors));
}
function saveGuide(u){try{localStorage.setItem(u.tutorialSlot,JSON.stringify(u.tutorialState))}catch{}}
export function recoveryTarget(g,u){return progress(g,u).recovery}
export function hideRecovery(g,u){const r=progress(g,u).recovery;if(r){r.hidden=true;saveGuide(u)}}
function recoveryCard(g,u){
 const t=progress(g,u),r=t.recovery;
 if(!r||r.hidden||!r.seen)return '';
 const es=words(),lost=g.hives.find(h=>h.id===r.id&&h.dead),replacement=g.hives.find(h=>h.site===r.site&&!h.dead&&!r.original.includes(h.id));
 let title,body,action;
 if(replacement){r.completed=true;saveGuide(u);title=es?'Colonia nueva instalada':'A new colony is established';body=es?'Observa la piquera, las reservas y el clima.':'Watch the entrance, food reserves and weather. Use what you learned from the previous colony.';action=button('tutorial',es?'Finalizar':'Finish recovery','recover-hide','primary')}
 else if(lost){title=es?'1 · Libera el soporte':'1 · Review and clear the stand';body=es?'Revisa la historia y confirma la retirada del equipo.':'Review the colony history, then select Clear the stand. The loss is archived and any safe salvage credit is shown before confirmation.';action=button('tutorial',es?'Ver colmena perdida':'View lost hive','loss-yard','primary')}
 else if(g.location!==r.site||u.page!=='yard'||u.section!=='map'){title=es?'2 · Prepara un soporte':'2 · Prepare the empty stand';body=es?'Abre el mapa de soportes en la propiedad de la colmena.':'Open All stands at the original apiary to prepare an empty kit and replacement nuc.';action=button('tutorial',es?'Abrir mapa':'Open stand map','loss-stand','primary')}
 else{
  const q=nucPlan(g),need=q.cost+(g.gear.spare?0:8800),short=Math.max(0,need-g.cash);
  title=g.gear.spare?(es?'3 · Instala el núcleo':'3 · Install a replacement nuc'):(es?'2 · Compra un kit vacío':'2 · Obtain an empty hive kit');
  body=(es?'Costo total estimado: ':'Estimated total now: ')+dollars(need)+(es?'. Efectivo: ':'. Cash: ')+dollars(g.cash)+(short?(es?'. Ahorra ':'. Earn another ')+dollars(short)+(es?' antes de comprar.':' before buying. Paid repair work may help if enabled; otherwise consider a new save.'):'')+(g.gear.spare?(es?' Confirma el núcleo en el mapa.':' Select Install nuc and review the price and work time before confirming.'):(es?' Usa Comprar kit vacío.':' Select Buy spare kit, then Install nuc. A nuc contains a queen and workers.'));
  action=short?button('tutorial',es?'Ver taller':'See workshop','loss-work','primary'):button('tutorial',es?'Mostrar botón':'Show me where','show','primary');
 }
 return '<aside class="tutorialCard recoveryCard" aria-label="Recovery guide"><div class="tutorialTop"><strong>'+(es?'Recuperación de colonia':'Colony recovery')+'</strong>'+button('tutorial','×','recover-hide','quiet','aria-label="Hide recovery guide"')+'</div><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="tutorialActions">'+action+'</div></aside>';
}
export function maybeLossTutorial(g,u,onBegin,onPause){
 const t=progress(g,u);
 const lost=g.hives.find(h=>h.dead);
 if(!g.started||g.retired||!lost||t.lossSeen||g.lab&&t.hidden||document.querySelector('dialog[open]'))return;
 const es=words(),credit=woodCredit(lost);
 let step=0;const r={id:lost.id,site:lost.site,original:g.hives.map(h=>h.id),seen:true,hidden:false,completed:false};
 t.lossSeen=true;t.recovery=r;saveGuide(u);
 const slides=es?[
  ['Perdiste una colonia',lost.name+': '+lost.dead+'. Perder abejas es difícil. Revisa qué cambió antes de volver a empezar.'],
  ['Revisa y libera el soporte','La historia queda en el diario. Crédito de equipo seguro: '+dollars(credit)+'. No reutilices equipo contaminado. Confirma Retirar soporte cuando estés listo.'],
  ['Prepara el equipo nuevo','Compra un kit vacío compatible ($88 si no tienes uno), deja un soporte libre y revisa el costo del núcleo ($165 más viaje si corresponde).'],
  ['Vuelve a iniciar','Si necesitas dinero, usa trabajo de reparación si está habilitado o ahorra las ganancias existentes. Instala el núcleo desde el mapa y observa clima, reservas y piquera. No necesitas reiniciar toda la partida.']
 ]:[
  ['A colony has been lost',lost.name+': '+lost.dead+'. Loss is a real part of beekeeping. Look at the recorded signs and decide what you can change next time.'],
  ['Review and clear the stand','The colony’s story remains in the journal. Safe salvage credit shown now: '+dollars(credit)+'. Contaminated equipment has no salvage value. Review the loss, then confirm Clear the stand.'],
  ['Prepare the replacement','You need one compatible empty hive kit ($88 if you have no spare), an open stand and a replacement nuc ($165 plus travel where applicable). The nuc includes bees and a queen; never pay until you review the actual quote.'],
  ['Establish your next colony','If funds are short, use paid equipment repair when enabled or reinvest existing earnings. You can also start another save without losing this record. On All stands, buy the spare kit if needed, install the nuc, and observe the new colony.']
 ];
 const dialog=document.createElement('dialog');dialog.id='lossWalkthrough';dialog.setAttribute('aria-labelledby','lossWalkthroughTitle');dialog.className='lossWalkthrough';dialog.dataset.yardArt=lost.snow>=3?'winter':lost.site==='orchard'?'orchard':lost.site==='yard'?'backyard':'prairie';
 const render=()=>{
  const [title,body]=slides[step];
  dialog.innerHTML='<section class="lossWalkthroughInner"><div class="lossGuideTop"><span>'+(es?'GUÍA DE RECUPERACIÓN':'RECOVERY WALKTHROUGH')+' · '+(step+1)+' / '+slides.length+'</span><button type="button" data-loss-step="skip" aria-label="Close walkthrough">×</button></div><div class="lossIllustration" aria-hidden="true"><span>'+ (es?'Revisar / Recuperar / Reconstruir':'Study / Salvage / Rebuild') +'</span></div><h1 id="lossWalkthroughTitle">'+esc(title)+'</h1><p>'+esc(body)+'</p><progress max="'+slides.length+'" value="'+(step+1)+'" aria-label="Recovery walkthrough lesson"></progress><div class="lossGuideActions">'+(step?'<button type="button" data-loss-step="back">'+(es?'Anterior':'Back')+'</button>':'')+'<button type="button" class="primary tutorialTarget" data-loss-step="'+(step===slides.length-1?'begin':'next')+'">'+(step===slides.length-1?(es?'Recuperar colonia':'Start recovery'):(es?'Continuar':'Continue'))+'</button></div></section>';
 };
 let ended=false;const close=begin=>{
  if(ended)return;ended=true;dialog.close();dialog.remove();setTutorialTarget(null);onBegin(begin?r.id:null);
 };
 dialog.addEventListener('click',e=>{const key=e.target.closest('[data-loss-step]')?.dataset.lossStep;if(key==='next'){step=Math.min(slides.length-1,step+1);render()}else if(key==='back'){step=Math.max(0,step-1);render()}else if(key==='begin'||key==='skip')close(key==='begin')});
 dialog.addEventListener('cancel',e=>{e.preventDefault();close(false)});
 onPause();document.body.append(dialog);render();dialog.showModal();
}

// The walkthrough is device-local guidance only, never a game action or a source of money.
import {button,tag,esc,nav,sub} from './ui.js?v=1-23-1';
import {sky,hive} from './core.js?v=1-23-1';
const total=9,db='snowmans-apiary.tutorial.v1';
const progress=(g,u)=>{
  const key=db+'.'+u.slot;
  if(u.tutorialSlot===key&&u.tutorialState)return u.tutorialState;
  let saved;try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
  u.tutorialSlot=key;
  return u.tutorialState={step:Number.isInteger(saved?.step)?Math.max(0,Math.min(total-1,saved.step)):0,hidden:saved?.hidden===true||(!saved&&(g.lab||g.started&&g.day>(g.founded||0)+30))};
};
export function moveTutorial(g,u,key){
  const t=progress(g,u);
  if(key==='start'){t.step=0;t.hidden=false}
  else if(key==='back')t.step=Math.max(0,t.step-1);
  else if(key==='next')t.step=Math.min(total-1,t.step+1);
  else if(key==='hide'||key==='finish')t.hidden=true;
  try{localStorage.setItem(u.tutorialSlot,JSON.stringify(t))}catch{}
}
export function resetTutorial(g,u){u.tutorialState=null;u.tutorialSlot=null;moveTutorial(g,u,'start')}
const labels={
 en:[
  ['Read the yard','Select your hive in the picture. Watch the entrance before opening it: notice flights, guards and weather. A quiet entrance alone does not prove a loss.','Watch entrance'],
  ['Your first inspection','Choose a mild day. Use the smoker gently, lift the lid, loosen a middle frame with the hive tool, then look at both sides. Replace the frame and close the visit to save your observations.','Inspect hive'],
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
  ['Tu primera inspección','Elige un día templado. Usa el ahumador con cuidado, levanta la tapa, afloja un cuadro central y observa ambos lados. Devuelve el cuadro y termina la visita para guardar las observaciones.','Inspeccionar colmena'],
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
export function tutorial(g,u){
 const t=progress(g,u),es=words();
 if(t.hidden)return '';
 if(!g.started){
   const steps=es?['Elige el ritmo y la dificultad.','Compara el equipo usado de Mae y lo que incluye.','Elige un soporte estable sin gastar todo tu dinero.']:['Choose your pace and difficulty.','Compare Mae’s used hive kits and what is included.','Choose a stable stand and leave money for supplies.'];
   return '<aside class="tutorialCard" aria-label="Tutorial"><div class="tutorialTop"><strong>'+(es?'Tutorial · Primer apiario':'Tutorial · First apiary')+'</strong>'+button('tutorial','×','hide','quiet','aria-label="Hide tutorial"')+'</div><p>'+esc(steps[u.intro||0])+'</p></aside>';
 }
 const h=hive(g),live=h&&!h.dead,step=t.step,[title,details,caption]=labels[es?'es':'en'][step],w=sky(g);
 const action=step===0?(live?button('watch',caption,'','primary'):''):step===1?(live&&w.temp>=55?button('inspect',caption,'','primary'):live?button('watch',es?'Observar hasta que haga calor':'Watch until a warmer day','','primary'):''):
   step===2?(live?button('tutorial',caption,'health','primary'):''):step===3?nav('yard',caption,'primary'):step===4||step===5?nav('honey',caption,'primary'):step===6?nav('market',caption,'primary'):button('tutorial',caption,step===7?'register':'web','primary');
 const milestones=[false,g.hives.some(h=>!!h.reading),g.hives.some(h=>!!h.sample),g.day>(g.founded||0),g.harvested>0,g.batches.length>0||g.marketSales>0,g.marketSales>0,!!g.mark,!!g.web?.shop];
 const status=milestones[step]?(es?'✓ Hay progreso en tu partida':'✓ Progress recorded in your campaign'):(es?'A tu ritmo; no es obligatorio.':'Take your time; you can return to this lesson.');
 return '<aside class="tutorialCard" aria-label="Tutorial"><div class="tutorialTop"><strong>'+(es?'Tutorial':'Tutorial')+' · '+(step+1)+' / '+total+'</strong><progress max="'+total+'" value="'+(step+1)+'" aria-label="Tutorial lesson"></progress>'+button('tutorial','×','hide','quiet','aria-label="Hide tutorial"')+'</div><h3>'+esc(title)+'</h3><p>'+esc(details)+'</p><small>'+esc(status)+'</small><div class="tutorialActions">'+action+(step>0?button('tutorial',es?'Anterior':'Back','back','quiet'):'')+button('tutorial',step===total-1?(es?'Cerrar tutorial':'Finish tutorial'):(es?'Siguiente lección':'Next lesson'),step===total-1?'finish':'next','quiet')+'</div></aside>';
}

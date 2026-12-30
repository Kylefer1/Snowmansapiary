// Only translate simulator-owned strings. Never replace the player's notes.
(() => {
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const extra={
    'Install this nuc?':'¿Instalar este núcleo?','Use one spare kit for a ten-frame stand with bees and a queen.':'Usa un equipo de repuesto para un soporte de diez cuadros con abejas y reina.',
    'The group stayed briefly and then moved on. The scene shows the original arrival.':'El grupo se quedó poco tiempo y volvió a irse. La escena muestra la llegada inicial.',
    'This new colony failed to establish. Review the journal for the cause. The scene shows the original arrival.':'La nueva colonia no se estableció. Consulta la causa en el diario. La escena muestra la llegada inicial.',
    'The group stayed through its first few days. The scene shows the original arrival.':'El grupo se quedó los primeros días. La escena muestra la llegada inicial.',
    'Box width':'Ancho de caja','Follow-up':'Seguimiento',
    'Field notes':'Notas de campo',
    'The scouts decide':'Las exploradoras deciden','Beyond reach':'Fuera de alcance',
    'Cottonwood hollow':'Hueco del álamo','Old shed':'Cobertizo antiguo','Creek willow':'Sauce del arroyo',
    'Repeated trips to a tree opening can draw more scouts. Individual scouts explore before the group moves.':'Las visitas a la abertura de un árbol pueden atraer a más exploradoras. Cada una investiga antes de que se desplace el grupo.',
    'An opening under a roof can attract scouts. A structure is outside the catch area. Watch from the simulated observation point.':'Un hueco bajo el techo puede atraer exploradoras. Las estructuras quedan fuera del área de captura. Observa desde el punto simulado.',
    'A scout may switch sites. Signals on the cluster can recruit more visitors to one place and interrupt dances for another.':'Una exploradora puede cambiar de sitio. Las señales en el enjambre pueden atraer a más visitantes a un lugar e interrumpir bailes a favor de otro.',
    'Low orchard limb':'Rama baja del huerto','Garden trellis':'Enrejado del jardín','High in the crown':'En lo alto de la copa','Across the fence':'Al otro lado de la cerca',
    'New stand under observation':'Soporte nuevo en observación','Group stayed':'El grupo se quedó','Left a new stand':'Abandonó el nuevo soporte','Colony lost':'Colonia perdida',
    'Let it pass':'Dejarlo ir','Moved to a new site':'Traslado a otro sitio','Catch missed':'Falló la captura','Lost sight of the cluster':'Enjambre perdido de vista',
    'No traffic yet':'Todavía sin tráfico','Occasional scouts':'Visitas esporádicas','Repeated visits':'Visitas repetidas','Strong recruitment':'Reclutamiento intenso','Scouts gathering':'Se reúnen exploradoras',
    'Sheltering':'A resguardo','Exploring':'Explorando','Recruiting':'Reclutando','Preparing to lift':'Preparándose para volar','Moving on':'De camino','New stand':'Soporte nuevo',
    'Few scouts can fly in this weather. A cluster can wait as the weather changes.':'Con este tiempo vuelan pocas exploradoras. El enjambre puede esperar a que mejore.',
    'Watch for short departures and returning dancers on the cluster. Different scouts can favor different places.':'Fíjate en las salidas cortas y en los bailes al regresar. Cada exploradora puede preferir un lugar distinto.',
    'Repeated visits are building along a route. One busy route alone does not establish the final choice.':'Una ruta recibe más visitas. El mayor tráfico por sí solo no indica una decisión definitiva.',
    'Scouts have gathered at a candidate site. Worker piping can help warm the group before liftoff.':'Las exploradoras se reúnen en un lugar posible. Las señales sonoras de las obreras ayudan a calentar al grupo antes de volar.',
    'The group is leaving or has gone out of sight. The kit and carrier stayed with you.':'El grupo se va o se ha perdido de vista. Conservas el equipo y el transportador.',
    'The group has moved into a box. Quiet entrance checks over the next few days can show whether it stays.':'El grupo ocupa una caja. Una observación tranquila de la entrada en los próximos días puede indicar si se queda.',
    'Scouts are gathering at one opening. Check the cluster before the next good flight.':'Las exploradoras se concentran en una abertura. Revisa el enjambre antes del próximo buen día de vuelo.',
    'This group has already lifted off.':'Este grupo ya emprendió el vuelo.',
    'This colony is on a movement hold.':'Esta colonia tiene el traslado suspendido.',
    'No stand is free here.':'Aquí no quedan soportes disponibles.',
    'You left the cluster to continue its search.':'Dejaste que el enjambre siguiera buscando.',
    'The catch did not hold. The cluster moved on.':'La captura no funcionó. El enjambre siguió su camino.',
    'The cluster is no longer in sight. Its destination is uncertain.':'El enjambre se ha perdido de vista. No sabemos su destino.',
    'The swarm may leave after today. Review safe access and available gear.':'El enjambre puede irse después de hoy. Revisa el acceso seguro y el equipo disponible.',
    'Swarm helper':'Ayuda para el enjambre','The group is no longer here.':'El grupo ya no está aquí.',
    'No new arrival needs a check.':'Ninguna colonia recién llegada necesita revisión.',
    'Quiet check complete. Follow the returning flights until the group settles.':'Revisión tranquila terminada. Observa los vuelos de regreso hasta que se asiente el grupo.',
    'A swarm arrived. Vacation pause is on. Review the sighting and resume when ready.':'Llegó un enjambre. Se activó la pausa por vacaciones. Revisa el avistamiento y reanuda cuando quieras.',
    'Real time will pause at a new swarm.':'El tiempo real se pausará al llegar un enjambre.',
    'Automatic vacation at sightings is off.':'Se desactivó la pausa por avistamientos.',
    'Vacation at sightings':'Pausa por avistamientos','Pause at new swarms':'Pausar al llegar un enjambre','Stop automatic vacation':'Desactivar pausa automática',
    'Optional in real time. A new swarm can start vacation pause automatically. Resume from the yard when you are ready.':'Opcional en tiempo real. Un enjambre puede activar la pausa por vacaciones. Reanuda desde el apiario cuando quieras.',
    'Visiting swarm':'Enjambre visitante','From this yard':'De este apiario','Follow scouts':'Seguir exploradoras','Sightings at this property':'Avistamientos en la propiedad',
    'One empty kit and two work hours. Extra travel may apply. The group can still leave.':'Un equipo vacío y dos horas de trabajo. Puede haber gastos de viaje. El grupo aún puede irse.',
    'First days on a new stand':'Primeros días en el soporte','New stand check':'Revisión del nuevo soporte','Visit recorded':'Visita anotada','Quiet check':'Revisión tranquila','Quiet check • 1 h':'Revisión tranquila • 1 h','Review move':'Revisar traslado',
    'The bees may stay or lift off again. Watch the entrance. A calm visit cannot guarantee a laying queen.':'Las abejas pueden quedarse o volver a volar. Observa la entrada. Una visita tranquila no garantiza que haya una reina en postura.',
    'Outside the safe area':'Fuera de la zona segura','Attempt finished':'Intento terminado','Ready':'Listo','Missing':'Falta',
    'Spare kits':'Equipos de repuesto','Catch window':'Plazo de captura','Work left':'Trabajo restante','8 frames':'8 cuadros','10 frames':'10 cuadros',
    'One empty kit can be assembled to either width. It is used only when the group moves in.':'El equipo vacío permite armar cualquiera de los dos anchos. Solo se utiliza si entra el grupo.',
    'Try on your own':'Intentarlo sin ayuda','Ask Mae to help':'Pedir ayuda a Mae','With help':'Con ayuda',
    'The helper fee pays for an attempt. It saves one hour and can reduce the chance of losing the group. A catch can fail either way.':'La tarifa cubre un intento. Ahorra una hora y puede reducir el riesgo de perder al grupo. La captura puede fallar en ambos casos.',
    'Your decision':'Tu decisión','Close sighting':'Cerrar avistamiento','Scouts are gathering. The chance of a missed catch has increased.':'Se reúnen las exploradoras. Aumentó el riesgo de fallar la captura.',
    'Only a low, reachable cluster can be caught here. Watch high branches and structures from a distance. All choices stay in the game.':'Aquí solo se puede capturar un enjambre bajo y accesible. Observa las ramas altas y las estructuras a distancia. Todas las decisiones se quedan en el juego.',
    'Scouts flying':'Exploradoras en vuelo','Interest':'Interés','Activity':'Actividad','Original food':'Reservas iniciales','Food used':'Alimento consumido','Weather delays':'Demoras','Search history':'Historial de búsqueda',
    'Each number is a possible home. A deeper color means stronger activity on that route. The latest day comes first.':'Cada número representa un posible hogar. El color intenso indica más actividad en esa ruta. El día más reciente aparece primero.',
    'No full day has passed since this group arrived.':'Todavía no ha pasado un día completo desde la llegada.',
    'Swarm journal':'Diario de enjambres','Recent moves':'Traslados recientes',
    'A replay uses the last route observations and never changes the colony.':'La repetición usa las últimas observaciones. La colonia no cambia.',
    'Routes and activity are an illustrated model. A search can change direction. The number of drawings is not a head count.':'Las rutas y la actividad son ilustrativas. La búsqueda puede cambiar de rumbo. Las figuras no representan el recuento real.',
    'No clear choice':'Sin decisión clara','Recorded move':'Traslado registrado','Sighting':'Avistamiento','Decision':'Decisión','Scout interest':'Interés de exploradoras','Assistance':'Ayuda','No helper':'Sin ayuda',
    'Remaining':'Restante','Visit stand':'Visitar soporte','Sighting closed':'Avistamiento cerrado','Play scene':'Reanudar escena','Pause scene':'Pausar escena','Replay flight':'Repetir vuelo',
    'Scouts comparing nest sites near a hanging swarm':'Exploradoras comparando sitios de anidación cerca de un enjambre colgante',
    'How scouts choose':'Cómo eligen las exploradoras',
    'Several groups can visit different openings. Scouts can recruit nestmates with dances and interrupt competing dances. When enough scouts gather at a cavity, the cluster can prepare for flight.':'Varios grupos pueden visitar distintas aberturas. Las exploradoras reclutan compañeras mediante bailes e interrumpen bailes rivales. Cuando se reúnen suficientes exploradoras en una cavidad, el enjambre se prepara para volar.',
    'The old queen can leave with many workers. Look back at the donor for developing queen cells. Good flying weather is important for a successor.':'La reina anterior puede salir con muchas obreras. Busca celdas reales en desarrollo en la colonia de origen. La sucesora necesita buen tiempo para volar.',
    'The game stretches a temporary stop into a decision window. A new sighting interrupts time advancement. Turn on vacation at sightings in Saves & settings to hold real time until you resume.':'El juego amplía una parada temporal para darte tiempo de decidir. Un avistamiento interrumpe el avance del reloj. Activa Pausa por avistamientos en Guardado y ajustes para detener el tiempo real hasta que lo reanudes.',
    'Costs apply even if the catch fails. The kit is only used for a successful move.':'Se cobra incluso si falla la captura. Solo se utiliza el equipo si se logra el traslado.',
    'Attempt a catch?':'¿Intentar la captura?','Close this sighting?':'¿Cerrar este avistamiento?',
    'The group leaves the yard. No bees or gear will be added to a stand.':'El grupo abandona el apiario. No se añadirán abejas ni equipo a un soporte.',
    'When a swarm lands':'Cuando se posa un enjambre',
    'Choose Follow scouts from the yard. Tap a number or select a route to see which possible homes are drawing more interest. The workers in flight already belong to this group. The scouts can recruit others and redirect attention when they disagree. The game lengthens this temporary stop so you can make a decision.':'Elige Seguir exploradoras en el apiario. Toca un número o elige una ruta para ver qué sitios interesan más. Las obreras en vuelo ya forman parte del grupo. Las exploradoras reclutan a otras y pueden redirigir su atención si no coinciden. El juego alarga esta parada para que puedas decidir.',
    'Try The scouts decide or Beyond reach in Developer Options. Only a low cluster has a catch option. A carrier and a spare kit are needed. Assistance saves time and costs money even on a miss. Visit a new stand to see whether the group stays. Check the original hive separately for signs of a successor queen.':'Prueba Las exploradoras deciden o Fuera de alcance en Opciones de desarrollo. Solo los enjambres bajos permiten intentar la captura. Necesitas un transportador y un equipo de repuesto. La ayuda ahorra tiempo y cuesta dinero aunque falle el intento. Revisa el nuevo soporte y busca señales de una reina sucesora en la colonia de origen.',
    'In Saves & settings, turn on Vacation at sightings to hold real time when a new swarm arrives. Swarm journal lets you revisit decisions without repeating a catch or payment. These are observations and choices in a game. Never climb to a swarm or attempt to reach a nest in a structure.':'En Guardado y ajustes, activa Pausa por avistamientos para detener el tiempo real al llegar un enjambre. El diario permite repasar decisiones sin repetir capturas ni cobros. Son observaciones y elecciones de un juego. Nunca trepes para llegar a un enjambre ni intentes alcanzar un nido en una estructura.'
  };
  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^Install nuc • (\$[\d,.]+)$/)))return 'Instalar núcleo • '+m[1];
    if((m=s.match(/^Travel included • (\$[\d,.]+) • (\d+) h$/)))return 'Traslado incluido • '+m[1]+' • '+m[2]+' h';
    if((m=s.match(/^Load the (scouts|high) scenario\?$/)))return '¿Cargar el escenario '+t(m[1]==='high'?'Beyond reach':'The scouts decide')+'?';
    if((m=s.match(/^#(\d+) • (Low orchard limb|Garden trellis|High in the crown|Across the fence)$/)))return '#'+m[1]+' • '+t(m[2]);
    if(s.includes(' • ')&&s.split(' • ').some(k=>['Low orchard limb','Garden trellis','High in the crown','Across the fence','Costs apply even if the catch fails. The kit is only used for a successful move.','Use one spare kit for a ten-frame stand with bees and a queen.'].includes(k)))return s.split(' • ').map(t).join(' • ');
  });
})();

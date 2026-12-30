// Commercial visits and keeper records. Keep player names verbatim.
(() => {
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const extra={
    'Crew desk':'Panel del equipo',
    'Crew':'Equipo',
    'Select a living colony first.':'Primero elige una colonia viva.',
    'Wait for the brood review before starting management.':'Espera la revisión de la cría antes de intervenir.',
    'Sample again after the active management window ends.':'Al terminar la intervención, toma otra muestra.',
    'Positive counts to review':'Recuentos positivos por revisar',
    'Review after management':'Revisión tras la intervención',
    'Old samples':'Muestras antiguas',
    'No sample on record':'Sin muestra registrada',
    'In progress':'En curso',
    'Movement hold':'Traslado suspendido',
    'No mites counted':'Sin ácaros en el recuento',
    'Vacant equipment':'Equipo vacío',
    'Review sampled hives':'Revisar colmenas muestreadas',
    'Review your selection of colonies.':'Comprueba la selección de colonias.',
    'The list of eligible hives changed. Review it again.':'Cambió la lista de colmenas aptas. Vuelve a revisarla.',
    'The route changed. Review it again.':'El recorrido cambió. Vuelve a revisarlo.',
    'No eligible stops for this job today.':'Hoy no hay paradas aptas para esta tarea.',
    'Not enough unused crew hours.':'Al equipo no le quedan suficientes horas.',
    'Choose at least one hive for the route.':'Elige al menos una colmena para el recorrido.',
    'The route exceeds the available cash. Replan with fewer stops.':'El recorrido cuesta más de lo que tienes. Prueba con menos paradas.',
    'Review queue':'Revisiones pendientes',
    'No hives on this property.':'No hay colmenas en este terreno.',
    'Oldest records first':'Primero los registros más antiguos',
    'Showing the first 12 records.':'Se muestran los primeros 12 registros.',
    'Monitor without intervening, or review positive samples. Once work ends, use Mite monitoring for a fresh check.':'Puedes seguir observando o revisar muestras positivas. Al terminar, usa el monitoreo de ácaros para tomar una nueva muestra.',
    'Plan monitoring or hire staff':'Planear el monitoreo o contratar personal',
    'Choose an option':'Elige una opción',
    'Follow up on samples':'Seguimiento de muestras',
    'A count alone cannot tell you when to act in a real hive. These filters only plan visits in the game. No automatic treatments.':'Un recuento por sí solo no indica cuándo intervenir en una colmena real. Estos filtros solo sirven para planear visitas en el juego. No hay tratamientos automáticos.',
    'Simulated management':'Manejo simulado',
    'Minimum count per 300':'Recuento mínimo por 300',
    'Review unused positive samples up to 16 game days old, starting with the oldest. Changing a filter rebuilds the selection.':'Revisa las muestras positivas sin usar de los últimos 16 días del juego, empezando por las más antiguas. Si cambias un filtro, se reinicia la selección.',
    'Review dispatch':'Revisar salida',
    'Unavailable for this option':'No disponibles para esta opción',
    'Selected colonies':'Colonias seleccionadas',
    'Sample history':'Historial de muestras',
    'Count filter':'Filtro de recuento',
    'Management recorded':'Intervención registrada',
    'Taken during management':'Tomada durante una intervención',
    'Change from previous sample':'Cambio desde la muestra anterior',
    'Each count is a noisy estimate from one simulated sample. A change can have several causes.':'Cada recuento es una estimación imprecisa de una muestra simulada. Un cambio puede tener varias causas.',
    'Route receipts':'Recibos de recorridos',
    'The last twelve dispatches will appear here.':'Aquí verás los doce recorridos más recientes.',
    'Visits':'Visitas',
    'Harvest':'Cosecha',
    'Crew hours':'Horas del equipo',
    'Keeper hours':'Horas del apicultor',
    'Travel':'Viaje',
    'Supplies':'Materiales',
    'Sample follow-up & route receipts':'Seguimiento y recibos de recorridos',
    'Export schema':'Exportar formato',
    'Unknown previous version.':'Versión anterior desconocida.',
    'Only the selected hives will be visited. A new sample is needed after the window.':'Solo se visitarán las colmenas seleccionadas. Al final del período hará falta una nueva muestra.'
  };
  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^(\d+) × (.+)$/)))return m[1]+' × '+t(m[2]);
    if((m=s.match(/^(\d+) eligible colonies$/)))return m[1]+(m[1]==='1'?' colonia apta':' colonias aptas');
    if((m=s.match(/^(.+?) • (\$[\d.,]+) per hive\. (.+?) (Laying pauses|Harvest on hold) for (\d+) game days?\.(.*)$/)))
      return t(m[1])+' • '+m[2]+' por colmena. '+t(m[3])+' '+(m[4]==='Laying pauses'?'Se detiene la puesta':'Cosecha suspendida')+' durante '+m[5]+' días del juego.'+(m[6]?' '+t(m[6]):'');
    if((m=s.match(/^(.*?) • ((?:Sun|Mon|Tue|Wed|Thu|Fri|Sat), [A-Z][a-z]+ \d+, \d{4})\. (.+)$/)))return t(m[1])+' • '+t(m[2])+'. '+t(m[3]);
    if((m=s.match(/^(\d+) visits? • (\d+) crew hours? • (\$[\d.,]+) including travel\.(.*)$/)))return m[1]+(m[1]==='1'?' visita':' visitas')+' • '+m[2]+(m[2]==='1'?' hora':' horas')+' del equipo • '+m[3]+' con viaje incluido.'+(m[4]?' '+t(m[4]):'');
    if((m=s.match(/^Expected extraction (\d+) lb\.$/)))return 'Extracción prevista de '+m[1]+' lb.';
  });
})();

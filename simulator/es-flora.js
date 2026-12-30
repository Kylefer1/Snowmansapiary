// Spanish field notebook and seasonal notices. Keep user input untouched.
(() => {
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const extra={
    'Book a grower route?':'¿Reservar una ruta de polinización?',
    'This colony is already on a grower route.':'Esta colonia ya trabaja en una ruta de polinización.',
    'Too little local bloom for a grower route. Check the forage map.':'Hay pocas flores para una ruta de polinización. Revisa el mapa de pecoreo.',
    'Fewer foragers will work at home for 14 days. Payment depends on the returning colony.':'Durante 14 días habrá menos recolectoras en casa. El pago depende del estado de la colonia a su regreso.',
    'Last day of irrigation':'Último día de riego',
    'No flights':'Sin vuelos','Annual planting opens in spring.':'La siembra anual se abre en primavera.',
    'This sowing is too late to flower before the season ends.':'Ya es tarde para que este cultivo florezca esta temporada.',
    'Forage map':'Mapa de pecoreo','Review':'Revisar','Nectar':'Néctar',
    'A map for the foragers':'Un mapa para las recolectoras',
    'Choose Forage map under the seven-day outlook. Pick a numbered field or a calendar row to see what may be flowering, how far away it is and whether the bees can collect nectar or pollen. Compare the recent weeks in the field journal. This illustrated county uses no location data.':'Elige Mapa de pecoreo debajo del pronóstico semanal. Selecciona un campo numerado o una fila del calendario para ver qué florece, a qué distancia y si aporta néctar o polen. Compara las últimas semanas en el diario de campo. El condado ilustrado no utiliza datos de ubicación.',
    'A planting must grow before it can help. A dry spell may stall a young bed or reduce nectar even among bright flowers. Water for the beds is separate from drinking water for the bees. Cutting a hay field temporarily removes its flowers. Try Dry meadow or Crop alert in Developer Options. Calls and field notices are entirely fictional.':'Las plantas necesitan tiempo para crecer. Una racha seca puede detener un cultivo joven o reducir el néctar incluso entre flores vistosas. El agua de riego y el bebedero de las abejas son independientes. La siega retira las flores temporalmente. Prueba Pradera seca o Alerta agrícola en Opciones de desarrollo. Las llamadas y los avisos son ficticios.',
    'Dry meadow':'Pradera seca','Crop alert':'Alerta agrícola',
    'Hay cutting':'Siega','Hay cutting planned':'Siega prevista','Crop work near flowers':'Labores agrícolas cerca de las flores',
    'Possible exposure':'Posible exposición','Work finished':'Trabajo terminado','Fewer returning foragers':'Regresan menos recolectoras',
    'Upcoming':'Próximamente','Hay field resting':'Campo segado','Bloom calendar':'Calendario floral',
    'Select a row or a map number. The vertical mark is today. A bloom can run short in a dry spell.':'Elige una fila o un número del mapa. La línea vertical marca hoy. La sequía puede acortar la floración.',
    'These are seasonal estimates for this fictional landscape. The direction and length of each flight path are illustrative.':'Son estimaciones estacionales de este paisaje ficticio. La dirección y la longitud de cada vuelo son ilustrativas.',
    'An established planting is flowering close to the yard.':'Un cultivo ya establecido florece cerca del apiario.',
    'Field distance':'Distancia al campo','Search distance':'Radio de búsqueda','Cut':'Segado','Dry flowers':'Flores secas','Out of bloom':'Sin floración',
    'The cut hay field is resting. Flowers can return later in its bloom window.':'El campo segado está en reposo. Puede volver a florecer dentro de su temporada.',
    'Stream bank':'Ribera','Orchard rows':'Huerto frutal','Prairie rise':'Loma de pradera','Hay field':'Campo de heno',
    'Field edge':'Linde del campo','Old pasture':'Antiguo pastizal','Road verge':'Borde del camino',
    'Hanging catkins offer an early pollen source. Cold can keep the foragers inside.':'Los amentos ofrecen polen temprano. El frío puede retener a las recolectoras en la colmena.',
    'Short-lived blossoms supply nectar and pollen early in brood rearing. A warm week can move the peak.':'Estas flores efímeras ofrecen néctar y polen al principio de la cría. Una semana cálida puede adelantar el máximo.',
    'Look for small florets circling each spike. This patch bridges spring and summer.':'Busca florecillas que rodean la espiga. Esta zona enlaza la primavera con el verano.',
    'A hay cutting can interrupt flowering. Leave room in your plans for the field to regrow.':'La siega puede interrumpir la floración. Cuenta con el tiempo de rebrote.',
    'The flower head holds many small florets. A field of bright petals can still have little nectar.':'Cada capítulo reúne muchas florecillas. Puede haber poco néctar incluso en un campo de pétalos brillantes.',
    'Golden clusters may help rebuild stores in fall. Check the soil and the returning flights.':'Los racimos dorados pueden reponer las reservas en otoño. Observa el suelo y los vuelos de regreso.',
    'Late flowers can offer nectar and pollen until the weather closes the season.':'Las flores tardías ofrecen néctar y polen hasta que el tiempo pone fin a la temporada.',
    'Willow row':'Fila de sauces','Prairie strip':'Franja de pradera','Annual sunflowers':'Girasoles anuales','Autumn plugs':'Plantines de otoño','Flower border':'Borde floral',
    'A slow investment for early pollen. The row takes more than one growing season to reach its full potential.':'Inversión a largo plazo para obtener polen temprano. La fila requiere más de una temporada de crecimiento para alcanzar su potencial.',
    'An established stand can bridge part of the summer gap. The first season is usually modest.':'La pradera puede aliviar la escasez del verano una vez establecida. La primera temporada suele ser modesta.',
    'A quick crop with one flowering season. A late sowing can miss its window. Clear the spent bed to plant again.':'Cultivo rápido de una sola temporada. Una siembra tardía puede perder la floración. Retira los restos para volver a sembrar.',
    'Established nursery plants settle faster than seed. They contribute only during the local fall bloom.':'Las plantas de vivero arraigan antes que las semillas. Solo aportan durante la floración otoñal local.',
    'The testing control has shut off all incoming pollen and nectar. Unripe nectar already in the hive can still ripen.':'El control de prueba ha detenido la entrada de polen y néctar. El néctar de la colmena aún puede madurar.',
    'No major patch is flowering. Watch accessible stores and the forecast.':'No hay floraciones importantes. Vigila las reservas accesibles y el pronóstico.',
    'Dry ground is limiting the crop. Flowers can stay visible after the nectar slows.':'El suelo seco limita la cosecha. Las flores aún pueden verse cuando el néctar escasea.',
    'Rain is helping soil moisture but limiting flights and today’s nectar.':'La lluvia humedece el suelo, pero hoy limita los vuelos y el néctar.',
    'Little flight is possible in this weather. Flowers alone cannot fill a super.':'Con este tiempo apenas se vuela. Las flores solas no llenan el alza.',
    'The hay field was cut. Other patches can soften the gap.':'Se segó el campo de heno. Otras zonas pueden aliviar la escasez.',
    'Many colonies are working the same flowers. A legal stand can still have too little forage.':'Muchas colonias visitan las mismas flores. El lugar puede tener poco alimento aunque admita más colmenas.',
    'Check brood and stores before planning a harvest. Young colonies use much of what comes in.':'Revisa la cría y las reservas antes de planificar la cosecha. Las colonias jóvenes consumen buena parte de lo que entra.',
    'Parched':'Muy seco','Dry soil':'Suelo seco','Moist soil':'Suelo húmedo','Saturated':'Saturado',
    'Sparse':'Escaso','Moderate':'Moderado','Abundant':'Abundante',
    'Conditions today':'Condiciones de hoy','Living hives':'Colmenas vivas','Estimated forage capacity':'Capacidad floral estimada',
    'Water for bees':'Agua para las abejas','No station':'Sin bebedero','Testing indices':'Índices de prueba','Soil moisture':'Humedad del suelo',
    'Competition':'Competencia','Missed returns':'Bajas de recolectoras','Dry pressure':'Presión de sequía','Travel included':'Viaje incluido',
    'Ask':'Consultar','Clear':'Retirar','Renew':'Renovar','Plant':'Plantar','No fee':'Sin costo',
    'Spent':'Agotado','Establishing':'Arraigando','Established':'Establecido','Young':'Joven','Habitat beds':'Parcelas florales','planted beds':'parcelas plantadas',
    'Each bed represents a strip planted across this property. A large site needs more materials and work. The border has its own space.':'Cada parcela representa una franja plantada en esta propiedad. Un lugar grande requiere más materiales y trabajo. El borde tiene su propio espacio.',
    'Choose a planting for an early or late gap. Cold or drought can stall growth.':'Elige un cultivo para la escasez temprana o tardía. El frío o la sequía pueden detener el crecimiento.',
    'First flowers after at least 35 growing days, in season only.':'Primeras flores tras un mínimo de 35 días de crecimiento, solo en temporada.',
    'A mix of clover, sunflower and aster. Extra travel may apply.':'Una mezcla de trébol, girasol y áster. Puede haber gastos de viaje.',
    'Compare plantings':'Comparar cultivos','Bed care':'Cuidar parcelas',
    'Growing days need warmth, daylight and moisture. New beds first contribute after a short growing period, then build toward full size. No bed flowers all year.':'El crecimiento requiere calor, luz y humedad. Las parcelas nuevas necesitan tiempo para aportar recursos y alcanzar su potencial. Ninguna florece todo el año.',
    'Clear this bed before planting again.':'Limpia la parcela antes de volver a plantar.',
    'Water the beds':'Regar las parcelas','Renew the beds':'Renovar las parcelas','Coordinate with the grower':'Coordinar con el agricultor','Clear the spent bed':'Retirar las plantas agotadas',
    'Covers the planted beds for ten game days. Water for the bees is a separate improvement.':'Riega las parcelas durante diez días de juego. El bebedero para abejas se instala aparte.',
    'Restores some worn planting. This cannot bring back an annual whose season has ended.':'Recupera parte del cultivo deteriorado. No revive las plantas anuales al terminar su temporada.',
    'Ask the fictional grower to flag field work and avoid exposed flowers. Coordination lowers risk. It cannot guarantee safe forage.':'Pide al agricultor ficticio que avise de las labores y evite flores expuestas. La coordinación reduce el riesgo, pero no garantiza un pecoreo seguro.',
    'Remove the spent annual. A replacement needs its own growing days.':'Retira las plantas anuales agotadas. El nuevo cultivo necesita sus propios días de crecimiento.',
    'Already planted.':'Ya se plantó.','The available beds are full.':'No quedan parcelas libres.','The planted beds still have water.':'Las parcelas aún tienen agua.',
    'Plant a bed or a border first.':'Planta primero una parcela o un borde.','No beds need renewal.':'Ninguna parcela necesita renovarse.',
    'The grower is already coordinating.':'La coordinación ya está activa.','No spent annual to clear.':'No hay plantas anuales agotadas que retirar.',
    'Neighboring fields':'Campos vecinos','Grower contacted':'Agricultor contactado','Field records':'Anotaciones agrícolas','Field journal':'Diario de campo','Dates':'Fechas','rain days':'días de lluvia',
    'Hay cutting closes a field temporarily. Crop work can expose foragers visiting flowers. Notices and calls stay in this fictional county.':'La siega cierra el campo temporalmente. Las labores agrícolas pueden exponer a las recolectoras que visitan flores. Los avisos y llamadas solo existen en el condado ficticio.',
    'Advance a day to start recording weather and forage at this site.':'Avanza un día para empezar a registrar el tiempo y los recursos de este lugar.',
    'Most recent stretch first. Each row summarizes up to seven days. The bars describe field conditions. Check the honey house for harvest totals.':'Lo más reciente aparece primero. Cada fila resume hasta siete días. Las barras indican condiciones del campo. Consulta la sala de miel para ver la cosecha.',
    'Possible pesticide exposure near flowering crops. A drop in returning flights has several possible causes. This game cannot diagnose a real loss.':'Posible exposición a plaguicidas cerca de cultivos en flor. La reducción de vuelos de regreso puede tener varias causas. El juego no puede diagnosticar una pérdida real.',
    'Flowers are open but the beds are dry. Compare the forage map before and after rain.':'Hay flores abiertas pero las parcelas están secas. Compara el mapa de pecoreo antes y después de la lluvia.',
    'There is already a field notice for this site.':'Ya hay un aviso agrícola para este lugar.',
    'The hay field has been cut. Watch for flowers returning.':'Se cortó el heno. Observa si vuelven las flores.',
    'Fewer foragers returned during the crop alert. Other causes are possible.':'Regresaron menos recolectoras durante la alerta agrícola. Hay otras causas posibles.',
    'Check the forage map.':'Consulta el mapa de pecoreo.',
    'Possible pesticide exposure near flowering crops. Check returning flights.':'Posible exposición a plaguicidas cerca de los cultivos en flor. Revisa los vuelos de regreso.',
    'Crop work finished. No exposure reported.':'Terminaron las labores agrícolas. No se informó de exposición.',
    'landscape':'paisaje'
  };
  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^Load the (meadow|alert) scenario\?$/)))return '¿Cargar el escenario '+t(m[1]==='alert'?'Crop alert':'Dry meadow')+'?';
    if((m=s.match(/^(\d+) days? of water$/)))return m[1]+(+m[1]===1?' día de riego':' días de riego');
    if(s.includes(' • ')&&(s.includes('growing day')||s.includes('Condition ')))return s.split(' • ').map(t).join(' • ');
    if((m=s.match(/^(\d+) growing days? to first possible bloom$/)))return m[1]+(+m[1]===1?' día de crecimiento':' días de crecimiento')+' para poder florecer';
    if((m=s.match(/^Condition (\d+ \/ 100)$/)))return 'Estado '+m[1];
    if((m=s.match(/^(\d+ \/ \d+) growing days$/)))return m[1]+' días de crecimiento';
    // Match calendar captions only. Supply agreements contain a date
    // range inside a much longer, separately translated offer.
    if((m=s.match(/^([A-Z][a-z]{2}) – ([A-Z][a-z]{2})$/)))return t(m[1])+' – '+t(m[2]);
    if((m=s.match(/^([A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}) – ([A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2})$/)))return t(m[1])+' – '+t(m[2]);
    if((m=s.match(/^(.+) (\d+) h\.$/))&&extra[m[1]])return t(m[1])+' '+m[2]+' h.';
    if(s.includes(' • ')&&s.split(' • ').some(k=>Object.hasOwn(extra,k)))return s.split(' • ').map(t).join(' • ');
  });
})();

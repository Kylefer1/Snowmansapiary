// Local additions to the site's simulator dictionary. Load before language.js.
// Leave labels and notes written by players in their original language.
(() => {
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const extra={
    "Loading the 3D model. You can inspect the same hive in the illustrated view.": "Cargando el modelo 3D. Puedes revisar la misma colmena en la vista ilustrada.",
    "Use illustrated view now": "Usar la vista ilustrada ahora",
    "Level": "A nivel",
    "left low": "lado izquierdo más bajo",
    "front low": "frente más bajo",
    "rear low": "parte trasera más baja",
    "Ground preparation": "Preparación del terreno",
    "Move within the home lot": "Mover dentro del patio",
    "Choose an open stand.": "Elige un puesto libre.",
    "Here": "Aquí",
    "Occupied": "Ocupado",
    "Entrance pitch": "Inclinación de la entrada",
    "Standing water": "Agua acumulada",
    "Soft": "Blando",
    "Water at the feet speeds settling. Gravel & drains can help.": "El agua al pie del soporte acelera el hundimiento. La grava y el drenaje pueden ayudar.",
    "Adjust with the spirit level": "Ajustar con el nivel de burbuja",
    "Level side to side. A slight drop toward the entrance can let water drain. The bubble floats toward the higher end. Sliders show a preview until you confirm.": "Nivela de lado a lado. Una ligera caída hacia la entrada puede facilitar el drenaje. La burbuja se mueve hacia el lado más alto. Los controles muestran una vista previa hasta que confirmes.",
    "Side to side": "De lado a lado",
    "Back to front": "De atrás hacia delante",
    "Both level": "Nivelar ambos ejes",
    "Slight forward fall": "Ligera caída hacia delante",
    "The example 0.5° pitch and risk ranges are game settings. Changes cost $3 and two hours, plus travel if due.": "La inclinación de 0.5° y los márgenes de riesgo son parámetros del juego. El ajuste cuesta $3 y dos horas, más el viaje si hace falta.",
    "Review adjustment": "Revisar ajuste",
    "The cross-slope may still cause uneven loading.": "La caída lateral todavía puede distribuir mal el peso.",
    "Water may run back in.": "El agua podría volver a entrar.",
    "The entrance end may be too low.": "La entrada podría quedar demasiado baja.",
    "Use the ground as it is": "Usar el terreno tal como está",
    "Clear & level the base": "Despejar y nivelar la base",
    "Level + lot gravel & drains": "Nivelar y poner grava y drenaje",
    "Gravel is already in place.": "Ya hay grava en el terreno.",
    "The stand already has those readings.": "El soporte ya tiene esas medidas.",
    "Watch for side loading.": "Vigila la distribución lateral del peso.",
    "Water may run toward the back.": "El agua podría correr hacia atrás.",
    "The entrance end is low. Check the supports.": "La entrada está baja. Revisa los apoyos.",
    "Check again after rain.": "Vuelve a revisar después de la lluvia.",
    "Choose a home stand.": "Elige un puesto en casa.",
    "Wait for the brood review before moving.": "Espera a que revisen la cría antes del traslado.",
    "That stand is already occupied.": "Ese puesto ya está ocupado.",
    "The stack is leaning far enough to open a seam. Check the base and cover.": "La inclinación puede abrir una junta. Revisa la base y la tapa.",
    "Honey super & frames": "Alza de miel y cuadros",
    "Super depth": "Altura del alza",
    "Medium • more storage": "Mediana • mayor capacidad",
    "Shallow • lighter load": "Baja • menos peso",
    "Exterior": "Exterior",
    "Finished exterior • $2.60 each": "Acabado exterior • $2.60 por unidad",
    "Comb": "Panal",
    "Review build": "Revisar fabricación",
    "Choose a quantity from 1 to 40.": "Elige una cantidad de 1 a 40.",
    "Tight": "Estrecho",
    "Joints can build up propolis.": "Puede acumularse propóleo en las juntas.",
    "Wide": "Ancho",
    "Bees may bridge the space with wax.": "Las abejas pueden llenar el hueco con puentes de cera.",
    "Within the modeled fit band.": "Dentro del margen de ajuste del juego.",
    "Worn": "Desgastado",
    "A weathered seam can let in rain or robbers. Inspect wear and fit.": "Una junta deteriorada puede dejar pasar la lluvia o facilitar el pillaje. Revisa el desgaste y el ajuste.",
    "Uneven joins can make a frame harder to lift. Correcting them takes two hours.": "Las juntas disparejas pueden dificultar la extracción de un cuadro. Corregirlas lleva dos horas.",
    "Refit joints • $7.50": "Ajustar juntas • $7.50",
    "Renew worn exterior protection in two hours.": "Renueva la protección exterior desgastada en dos horas.",
    "Refresh finish • $6.50": "Renovar acabado • $6.50",
    "Freight is $3.50 per order. Realistic adds two days. Bad weather can delay a delivery once.": "El envío cuesta $3.50 por pedido. El modo Realista añade dos días. El mal tiempo puede retrasar una vez cada entrega.",
    "Grade, reviews & returns": "Calidad, reseñas y devoluciones",
    "Fictional reviews. A grade is a supplier target. Each delivered unit has its own condition and fit.": "Las reseñas son ficticias. La calidad anunciada es la meta del proveedor. El estado y el ajuste varían de una pieza a otra.",
    "Wood, comb & clearance": "Madera, panal y separación",
    "In this scenario 6–9 mm is the clear band. Tight joints collect propolis. Wide gaps may fill with wax or leave a seam exposed. You can refit an uneven spare, which voids its return. Badly distorted parts cannot go on a hive.": "En este escenario el margen es de 6 a 9 mm. Las juntas estrechas acumulan propóleo. Si son anchas pueden llenarse de cera o quedar abiertas. Puedes rectificar un repuesto irregular, pero ya no podrás devolverlo. Las piezas muy deformadas no se pueden instalar.",
    "Filling out new comb takes workers, flight time and forage. Empty sections add usable room gradually. Used kits and ready-to-fit boxes have drawn comb. A shallow super weighs less and holds less. A match requires both width and depth.": "Construir panales nuevos exige obreras, tiempo de vuelo y recursos florales. Las secciones vacías ofrecen espacio poco a poco. Los equipos usados y las cajas listas para instalar ya tienen panal estirado. Un alza baja pesa menos y tiene menor capacidad. El ancho y la altura deben coincidir.",
    "Build one at a time. Pay 56% of the adjusted list price plus any finish. Skill improves fit and condition.": "Fabrica una unidad a la vez. Pagas el 56% del precio de lista ajustado más el acabado. La experiencia mejora el ajuste y el estado de las piezas.",
    "Select a living colony for a fit check.": "Selecciona una colonia viva para comprobar el ajuste.",
    "Recovered": "Recuperado",
    "final sale": "Venta definitiva",
    "Refit • $2.75": "Rectificar • $2.75",
    "Pine": "Pino",
    "Low upfront cost. Watch the finish.": "Cuesta poco al principio. Vigila el acabado.",
    "Cypress": "Ciprés",
    "More weather resistance for exterior wood.": "Mayor resistencia de la madera exterior a la intemperie.",
    "Wax foundation": "Lámina de cera estampada",
    "A partial head start on new comb.": "Facilita el inicio de un panal nuevo.",
    "Starter guide • no foundation": "Guía inicial • sin lámina",
    "Less material, slower and more variable development.": "Menos material y desarrollo más lento y variable.",
    "Reinforced foundation": "Lámina reforzada",
    "Costs more. Less edge damage in the extractor.": "Cuesta más. Los bordes sufren menos daños en el extractor.",
    "Shallow super & frames": "Alza baja y cuadros",
    "Movement hold. Review the brood concern before changing parts.": "Traslado suspendido. Revisa el problema de la cría antes de cambiar piezas.",
    "Too damaged to carry a stack. Return or rebuild this component.": "La pieza está demasiado dañada para soportar las cajas. Devuélvela o constrúyela de nuevo.",
    "Add a honey super first.": "Añade primero un alza de miel.",
    "Remove the in-hive collection module before replacing this super.": "Retira el módulo de recolección interno antes de cambiar esta alza.",
    "This super still holds floral stores or brood. Leave it in place until it is clear.": "Esta alza todavía contiene miel floral o cría. Déjala en su lugar hasta que quede libre.",
    "Store the existing extra deep first. The capacity check protects bees, brood and food.": "Guarda primero la segunda cámara profunda. Revisar la capacidad protege a las abejas, la cría y las reservas.",
    "The deep has developing brood. Wait for a brood gap.": "La cámara profunda contiene cría en desarrollo. Espera a que haya una pausa de cría.",
    "right low": "lado derecho más bajo",
    "Home lot plan": "Plano del patio",
    "Left low": "Izquierda baja",
    "Right low": "Derecha baja",
    "Rear low": "Parte trasera baja",
    "Front low": "Frente bajo",
    "Rain can run back inside the entrance.": "La lluvia puede entrar por la piquera.",
    "Level and clear": "Nivelar y despejar",
    "Stand adjustment": "Ajuste del soporte",
    "This joint is too far out of fit. True the spare or return it first.": "Esta junta no encaja. Rectifica el repuesto o devuélvelo antes de instalarlo.",
    "Refitting takes an hour and ends return rights.": "Rectificar lleva una hora y anula la devolución.",
    "delayed by weather": "retraso por mal tiempo",
    "Refit": "Rectificar",
    "Fitting takes an hour plus any travel.": "El montaje tarda una hora, más el viaje si hace falta.",
    "shallow": "baja",
    "“They exchanged a bent box. Orders arrive together, though a storm once slowed mine.”": "“Me cambiaron una caja deformada. El pedido llega junto, aunque una vez se retrasó por una tormenta.”",
    "“Some real bargains alongside uneven edges. I check every delivery.”": "“Hay verdaderas gangas y también bordes disparejos. Reviso cada entrega.”",
    "“Well matched corners and a longer exchange window. I still check the fit.”": "“Las esquinas encajan bien y hay más tiempo para cambios. Aun así reviso el ajuste.”",
    "Another run needs a separate cleaning.": "Antes de repetir hay que hacer otra limpieza.",
    "This uses part of your winter reserve.": "Esto consume parte de las reservas de invierno.",
    "Extraction method": "Método de extracción",
    "Keep a planning reserve of 60 lb. The bees may need more or less as conditions change.": "Para planificar, reserva 60 lb. Las abejas pueden necesitar más o menos según las condiciones.",
    "A fictional in-hive collection system. Only a recent frame check can release a crop. Acceptance, weather and texture can limit a run. Crystals can slow collection without spoiling honey.": "Módulo ficticio de recolección dentro de la colmena. Para cosechar hace falta una revisión reciente de los cuadros. La aceptación, el clima y la textura pueden limitar la recolección. Los cristales pueden reducir el flujo sin estropear la miel.",
    "In this game the equipment fits a ten-frame, fully drawn medium super with a sound excluder. Install before a flow. Allow $385 and three hours.": "En el juego, el equipo requiere un alza mediana de diez cuadros, panal totalmente estirado y rejilla excluidora en buen estado. Instálalo antes de la floración. Cuesta $385 y lleva tres horas.",
    "Seal condition": "Estado de las juntas",
    "Clean": "Limpio",
    "Completed runs": "Ciclos completos",
    "Past spills": "Derrames anteriores",
    "Acceptance": "Aceptación",
    "Granulation": "Cristalización",
    "A worn seal will leak. Review the projected loss or service the unit.": "Una junta desgastada tendrá fugas. Revisa la pérdida prevista o repara el módulo.",
    "Available when the crop clears its normal checks.": "Disponible cuando la cosecha cumpla los controles habituales.",
    "Clean • $2.75": "Limpiar • $2.75",
    "Service • $18.50": "Revisar y reparar • $18.50",
    "Select a living colony.": "Selecciona una colonia viva.",
    "Fitting costs $385 and three hours. The bees may take time to accept the equipment.": "La instalación cuesta $385 y lleva tres horas. Las abejas pueden tardar en aceptar el equipo.",
    "Allow $2.75 and one hour. Cleaning leaves seal wear unchanged.": "Cuesta $2.75 y lleva una hora. La limpieza no corrige el desgaste de las juntas.",
    "Allow $18.50 and two hours to clean and renew the seals.": "Cuesta $18.50 y lleva dos horas limpiar el módulo y cambiar las juntas.",
    "Allow two hours. The module leaves the hive at its current used value.": "Tarda dos horas. Se retira el módulo y se vende por su valor actual de segunda mano.",
    "Review collection equipment": "Revisar equipo de recolección",
    "Processing": "Procesamiento",
    "Taken": "Retirado",
    "To storage": "Al almacén",
    "Spilled": "Derrame",
    "Recovered wax": "Cera recuperada",
    "Compare extraction costs": "Comparar costos de extracción",
    "Hand extractor owned": "Ya tienes un extractor manual",
    "Buy hand model • $248": "Comprar extractor manual • $248",
    "Powered model owned": "Ya tienes un extractor eléctrico",
    "Buy powered model • $850": "Comprar extractor eléctrico • $850",
    "In-hive collection module": "Módulo de recolección interno",
    "Club extractor": "Extractor compartido del club",
    "Shared extractor, sieve and food buckets. Intact comb returns to the bees.": "Extractor, tamiz y cubetas de uso alimentario compartidos. El panal se devuelve intacto a las abejas.",
    "Crush & strain": "Triturar y colar",
    "Lower outlay. Breaks down part of the drawn comb, so the bees must build it again. Recovers additional wax.": "Menor desembolso. Destruye parte del panal estirado, que las abejas deben volver a construir. Permite recuperar más cera.",
    "Hand extractor": "Extractor manual",
    "Cleaning and power included. Supports a paid crew route.": "Incluye la limpieza y la electricidad. Permite asignar la extracción a una cuadrilla.",
    "In-hive drain": "Drenaje interno",
    "A fictional collection module. Needs a current visit, accepted frames and free-flowing honey. No wax credit. Cleaning costs extra.": "Módulo de recolección ficticio. Requiere una visita reciente, cuadros aceptados y miel fluida. No se recupera cera y la limpieza se paga aparte.",
    "A module is already installed.": "Ya hay un módulo instalado.",
    "Wait for the health review and management holds to finish.": "Espera a que terminen la revisión sanitaria y las restricciones de manejo.",
    "Requires a ten-frame medium honey super.": "Requiere un alza de miel mediana de diez cuadros.",
    "The simulated kit needs a sound queen excluder.": "El equipo del juego requiere una rejilla excluidora de reina en buen estado.",
    "Wait for fully drawn comb in a sound super.": "Espera a tener un alza en buen estado con el panal totalmente estirado.",
    "The super must be free of crop and brood before installation.": "El alza debe estar libre de cosecha y cría antes de la instalación.",
    "Fit a compatible drain module first.": "Instala primero un módulo de drenaje compatible.",
    "Clean the collection unit before another run.": "Limpia el módulo de recolección antes de volver a usarlo.",
    "The collection seals need servicing.": "Hay que revisar las juntas del módulo.",
    "Wait for enough comb to be rebuilt after pressing.": "Espera a que las abejas reconstruyan suficiente panal después de triturarlo.",
    "The bees have not accepted enough of the new frames yet.": "Las abejas aún no han aceptado suficientes cuadros nuevos.",
    "Check the grid, wood condition and mixed brood frames.": "Revisa la rejilla, el estado de la madera y los cuadros con cría mezclada.",
    "Cold, wet or windy game conditions block this outdoor run.": "El frío, la lluvia o el viento del juego impiden esta recolección al aire libre.",
    "Granulation is restricting flow. Choose an extractor or leave these stores with the bees.": "La cristalización está restringiendo el flujo. Usa un extractor o deja estas reservas a las abejas.",
    "Clear the movement hold before working on a collection unit.": "Resuelve la restricción de traslado antes de trabajar en el módulo.",
    "Install simulated in-hive collection unit": "Instalación del módulo ficticio de recolección interna",
    "No module installed.": "No hay ningún módulo instalado.",
    "The unit is already clean.": "El módulo ya está limpio.",
    "Collection unit cleaning": "Limpieza del módulo de recolección",
    "The seals are fresh.": "Las juntas están como nuevas.",
    "Collection unit repair and cleaning": "Reparación y limpieza del módulo de recolección",
    "Clean the unit before selling it.": "Limpia el módulo antes de venderlo.",
    "Used collection unit": "Módulo de recolección usado",
    "Unknown collection unit service.": "Servicio de recolección desconocido.",
    "Collection unit fitted. Look for signs of acceptance during a flow.": "Módulo de recolección instalado. Observa si lo aceptan durante la mielada.",
    "Unit clean. Seal wear and honey texture are unchanged.": "Módulo limpio. El desgaste de las juntas y la textura de la miel no han cambiado.",
    "Unit cleaned and seals replaced. Honey texture is unchanged.": "Módulo limpio y juntas cambiadas. La textura de la miel no ha cambiado.",
    "Collection unit removed. Honey remained in the hive.": "Módulo retirado. La miel quedó en la colmena.",
    "Bees are using the collection frames. Inspect the super and reserve before harvesting.": "Las abejas usan los cuadros de recolección. Revisa el alza y las reservas antes de cosechar.",
    "Buy or fit this equipment first.": "Primero compra o instala este equipo.",
    "This spare does not need refitting.": "Este repuesto no necesita rectificación.",
    "Spare refitted. Modified parts are final sale.": "Repuesto rectificado. Las piezas modificadas no se pueden devolver.",
    "Stores would not fit on the available comb. Choose a larger or drawn box.": "Las reservas no cabrían en el panal disponible. Elige una caja más grande o con panal estirado.",
    "Too little drawn comb for this population.": "No hay suficiente panal estirado para esta población.",
    "This feeder cannot hold the remaining food. Wait until stores fit.": "El alimento restante no cabe en este alimentador. Espera a que se consuma una parte.",
    "Renew exterior finish": "Renovar el acabado exterior",
    "No unfinished or worn exterior panels on this stand.": "Este puesto no tiene paneles exteriores sin acabado o desgastados.",
    "Ease sticky joints and correct spacers": "Aflojar las juntas pegajosas y corregir los separadores",
    "No sticky or uneven parts need attention.": "No hay piezas pegajosas o mal ajustadas.",
    "Water pooling around the base.": "Hay agua acumulada alrededor de la base.",
    "Twelve pounds per run. Low cleaning cost, three work hours, reusable comb.": "Doce libras por ciclo. Limpieza barata, tres horas de trabajo y panal reutilizable.",
    "Equipment trial funds": "Fondos para probar equipo",
    "The worn drain unit may leak. Review the yield before choosing a method, or service it first.": "El módulo de drenaje desgastado puede tener fugas. Revisa el rendimiento antes de elegir un método o repara el módulo.",
    "Remove the smaller hive’s collection unit before consolidating.": "Retira el módulo de recolección de la colmena más pequeña antes de unirlas.",
    "Invalid component depth.": "Altura de componente no válida.",
    "Wood choice on a non-exterior part.": "Se eligió madera para una pieza que no es exterior.",
    "Unexpected finish.": "Acabado inesperado.",
    "Foundation requires frames.": "La lámina requiere cuadros.",
    "Invalid comb progress.": "Avance del panal no válido.",
    "The pending order price or component size is invalid.": "El precio del pedido pendiente o el tamaño del componente no son válidos.",
    "Collection module needs a compatible honey super.": "El módulo requiere un alza de miel compatible.",
    "Invalid extraction charge.": "Cargo de extracción no válido.",
    "Invalid extraction totals.": "Totales de extracción no válidos.",
    "Inconsistent harvest receipt.": "El comprobante de extracción no coincide.",
    "Move hive": "Mover colmena",
    "No original pre-update save here.": "No hay una partida original anterior a la actualización.",
    "Refit this spare?": "¿Rectificar este repuesto?",
    "Spend $2.75 and one work hour. A modified part can no longer be returned.": "Cuesta $2.75 y una hora de trabajo. Una pieza modificada ya no se puede devolver.",
    "Install this component?": "¿Instalar este componente?",
    "Allow one hour plus any travel. The old component goes into spare parts. The new one can no longer be returned.": "Tarda una hora más el viaje si hace falta. El componente anterior pasa a repuestos. Ya no se podrá devolver el nuevo.",
    "Sell this component?": "¿Vender este componente?",
    "The spare leaves inventory at its listed used value.": "El repuesto sale del inventario por su valor indicado de segunda mano.",
    "Adjust base": "Ajustar la base",
    "Materials only. Skill affects the final fit.": "Solo materiales. Tu experiencia afecta el ajuste final.",
    "Includes $3.50 freight. Check each part when it arrives.": "Incluye $3.50 de envío. Revisa cada pieza cuando llegue.",
    "Build part": "Fabricar pieza",
    "Place order": "Hacer pedido",
    "Extract honey": "Extraer miel",
    "Your original pre-update file is still available. Download it to open with the earlier version.": "Tu archivo original anterior a la actualización sigue disponible. Descárgalo para abrirlo con la versión anterior.",
    "Export pre-update save": "Exportar partida anterior",
    "Harvest with worn seals": "Cosecha con juntas desgastadas",
    "No living colony selected.": "No hay una colonia viva seleccionada.",
    "Setup time": "Tiempo de instalación",
    "Peak gust": "Ráfaga máxima",
    "Quick level • $3 / 2 h": "Nivelación rápida • $3 / 2 h",
    "Cleanliness": "Limpieza",
    "Needs cleaning": "Hay que limpiar",
    "Remove & sell": "Retirar y vender",
    "Install": "Instalar",
    "Last extraction": "Última extracción",
    "Hours left": "Horas disponibles",
    "Kit, base & prep": "Equipo, base y preparación",
    "Straighten and refit": "Enderezar y rectificar",
    "Extraction": "Extracción",
    "Gust risk": "Riesgo de ráfagas",
    "Check exposed stands for movement. A flight screen or strap can help.": "Revisa si los soportes expuestos se movieron. Una barrera de vuelo o una correa puede ayudar.",
    "The stand will take on the new slope. Guards need time to settle.": "El soporte adoptará la nueva pendiente. Las guardianas necesitan tiempo para calmarse.",
    "This shifts the whole hive onto the local grade. Guards take time to settle.": "La colmena completa adoptará la pendiente del nuevo lugar. Las guardianas tardarán en calmarse.",
    "Your own hand-cranked basket. Slower, with a small cleanup cost.": "Extractor propio con cesta de accionamiento manual. Es más lento y la limpieza cuesta poco.",
    "Starter guide": "Guía inicial",
    "no foundation": "sin lámina",
    "Fits": "Encaja en",
    "Fits.": "Encaja.",
    "Width matches, but the clearance needs attention on": "El ancho coincide, pero revisa la separación en",
    "Weathered wood": "Madera desgastada",
    "150 storage spaces.": "150 espacios de almacenamiento.",
    "Clean up": "Limpiar",
    "hours left": "horas disponibles",
    "Guards take time to settle.": "Las guardianas tardan en calmarse.",
    "Plan the ground": "Planifica el terreno",
    "On Mae’s setup screen, select a numbered stand or use the location list. Compare shade, traffic, ground slope and the cash and hours left after installation. The four home stands are fixed. A move uses an empty stand and changes the slope.": "Al instalar la colmena de Mae, elige un puesto numerado o usa la lista de ubicaciones. Compara la sombra, el tráfico, la inclinación, el dinero y las horas que te quedarán. El patio tiene cuatro puestos fijos. Un traslado ocupa un puesto libre y cambia la pendiente.",
    "Open Ground to check the base after rain. Try both axes of the spirit level or pay for a quick adjustment. The bubble floats toward the high side. A slight fall toward the entrance can help water drain. The example angles and storm effects are game settings.": "Abre Suelo para revisar la base después de la lluvia. Prueba los dos ejes del nivel de burbuja o paga por un ajuste rápido. La burbuja se mueve al lado alto. Una ligera caída hacia la entrada puede facilitar el drenaje. Los ángulos de ejemplo y los efectos de las tormentas son parámetros del juego.",
    "A part that looks new can still fit poorly. In Workshop, check width, depth, spacing and the return date. Fitting or altering a part ends its return rights. Bees need time and forage to build new comb.": "Una pieza que parece nueva puede encajar mal. En Taller, revisa el ancho, la altura, la separación y el plazo de devolución. Si instalas o modificas la pieza, ya no podrás devolverla. Las abejas necesitan tiempo y recursos florales para construir panal.",
    "Compare a harvest": "Compara métodos de cosecha",
    "Try Harvest with worn seals in Developer Options. Compare an 8 lb run using club gear, a hand extractor or crushing and straining. Crushing yields more wax but costs comb. The in-hive collector is fictional. Check its projected spill and the cost of service before choosing.": "Prueba Cosecha con juntas desgastadas en Opciones de desarrollo. Compara un lote de 8 lb con el equipo del club, el extractor manual y el método de triturar y colar. Triturar da más cera pero destruye panal. El recolector interno es ficticio. Revisa el derrame previsto y el costo de reparación antes de elegir.",
    "After upgrading an older local save, open Restore a local snapshot and choose Export pre-update save to download the old file. Use it with the earlier build. Export a new copy as well to keep later progress.": "Tras actualizar una partida local antigua, abre la sección para restaurar una copia local y elige Exportar partida anterior para descargar el archivo antiguo. Úsalo con la versión anterior. Exporta también una copia nueva para conservar los avances posteriores."
  };
  for(const [key,value] of Object.entries(extra)){
    if(!Object.hasOwn(locale.copy,key))locale.copy[key]=value;
  }
  locale.rules.unshift((s,t)=>{
    let m;
    const name=v=>/^Hive \d+$/.test(v)?t(v):v;
    if((m=s.match(/^Choose an open stand\. (\$[\d.,]+) • (\d+) h\. This shifts the whole hive/)))return 'Elige un puesto libre. '+m[1]+' • '+m[2]+' h. La colmena adoptará la nueva pendiente. Las guardianas tardan en calmarse.';
    if((m=s.match(/^(.+?\.) Up to (\d+) lb\. An 8 lb run takes (\d+) hours? and costs (\$[\d.,]+) before travel\.$/)))return t(m[1])+' Hasta '+m[2]+' lb. Un lote de 8 lb lleva '+(m[3]==='1'?'1 hora':m[3]+' horas')+' y cuesta '+m[4]+' sin contar el viaje.';
    if((m=s.match(/^(.+?)\. ((?:Expected .+? before any freight delays|\d+ work hours?))\. (Materials only\. Skill affects the final fit\.|Includes \$3\.50 freight\. Check each part when it arrives\.)$/)))return t(m[1])+'. '+t(m[2])+'. '+t(m[3]);
    if((m=s.match(/^(.+) • (\$[\d.,]+) and (\d+) work hours\. The stand will take on the new slope\./)))return t(m[1])+' • '+m[2]+' y '+m[3]+' horas de trabajo. El soporte adoptará la nueva pendiente. Las guardianas necesitan tiempo para calmarse.';
    if((m=s.match(/^(Fits|Width matches, but the clearance needs attention on) (.+?)\. Fitting takes an hour plus any travel\.$/)))return t(m[1])+' '+name(m[2])+'. '+t('Fitting takes an hour plus any travel.');
    if((m=s.match(/^(.+?) with freight$/)))return t(m[1])+' con envío';
    if((m=s.match(/^(.+?) • (\d+) • (.+)$/)))return t(m[1])+' • '+m[2]+' • '+t(m[3]);
    const hours=n=>n==='1'?'1 hora':n+' horas';
    if((m=s.match(/^(Current stand at|Occupied stand at|Preview|Move to) (West fence|Clover rise|Garden edge|Road corner)$/)))return ({'Current stand at':'Puesto actual en ','Occupied stand at':'Puesto ocupado en ',Preview:'Ver puesto en ','Move to':'Mover a '})[m[1]]+t(m[2]);
    if((m=s.match(/^([\d.]+°) (right low|left low|front low|rear low)$/)))return m[1]+' '+t(m[2]);
    if((m=s.match(/^(\d+) of (\d+) h$/)))return m[1]+' de '+m[2]+' h';
    if((m=s.match(/^Choose a different kit, base or ground plan to save (\$[\d.,]+)\.$/)))return 'Elige otro equipo, base o preparación para ahorrar '+m[1]+'.';
    if((m=s.match(/^Adjust (.+)\?$/)))return '¿Ajustar la base de '+name(m[1])+'?';
    if((m=s.match(/^Allow (\$[\d.,]+) and (\d+) work hours including travel\.$/)))return 'Calcula '+m[1]+' y '+hours(m[2])+' de trabajo con el viaje incluido.';
    if((m=s.match(/^(\$[\d.,]+) and (\d+) work hours\.$/)))return m[1]+' y '+hours(m[2])+' de trabajo.';
    if((m=s.match(/^(.+) before installation\.$/)))return t(m[1])+' antes de la instalación.';
    if((m=s.match(/^Stand reset\. Cross-slope ([-.\d]+)°, entrance pitch ([-.\d]+)°\. (.+)$/)))return 'Soporte ajustado. Inclinación lateral de '+m[1]+'° y de la entrada de '+m[2]+'°. '+t(m[3]);
    if((m=s.match(/^Move (.+) to (West fence|Clover rise|Garden edge|Road corner)$/)))return 'Traslado de '+name(m[1])+' a '+t(m[2]);
    if((m=s.match(/^(.+?) moved to (.+?)\. Guards are unsettled\./)))return name(m[1])+' se trasladó a '+t(m[2])+'. Las guardianas están inquietas. Revisa el nuevo terreno.';
    if((m=s.match(/^Water is collecting by the feet at (.+?)\. The softened soil/)))return 'Se está acumulando agua al pie del soporte en '+t(m[1])+'. El suelo blando se hunde más rápido.';
    if((m=s.match(/^A (\d+) mph gust shifted the exposed stack\./)))return 'Una ráfaga de '+m[1]+' mph movió las cajas expuestas. Una correa o barrera de vuelo puede limitar el movimiento.';
    if((m=s.match(/^(\d+) on hand \+ (\d+) incoming$/)))return m[1]+' en stock y '+m[2]+' en camino';
    if((m=s.match(/^150 storage spaces\.$/)))return '150 espacios de almacenamiento.';
    if((m=s.match(/^(\d+)% (finish|drawn|resin buildup|wax bridging)$/)))return ({finish:'acabado',drawn:'panal estirado','resin buildup':'resina acumulada','wax bridging':'puentes de cera'})[m[2]]+' '+m[1]+'%';
    if((m=s.match(/^(Cypress|Pine) with finish$/)))return t(m[1])+' con acabado';
    if((m=s.match(/^(\$[\d.,]+) (with freight|for materials)$/)))return m[1]+(m[2]==='with freight'?' con envío':' en materiales');
    if((m=s.match(/^(\d+) work hours?$/)))return hours(m[1])+' de trabajo';
    if((m=s.match(/^Expected (.+?) before any freight delays\.?$/)))return 'Entrega prevista el '+t(m[1])+' si no hay retrasos'+(s.endsWith('.')?'.':'');
    if((m=s.match(/^Order placed\. Expected in (\d+) game days?\.$/)))return 'Pedido realizado. Llegará en '+m[1]+(m[1]==='1'?' día':' días')+' del juego.';
    if((m=s.match(/^(.+?) shipment delayed by weather\. Revised delivery (.+?)\. Freight was already paid\.$/)))return 'El mal tiempo retrasó el envío de '+t(m[1])+'. Nueva fecha de entrega, '+t(m[2])+'. El envío ya está pagado.';
    if((m=s.match(/^(.+?) is fully drawn\. More comb is available\.$/)))return t(m[1])+' tiene el panal estirado al 100%. Ya hay más espacio.';
    if((m=s.match(/^(.+?) fitted\. Condition (\d+)%\.$/)))return 'Instalación de '+t(m[1])+'. Estado del '+m[2]+'%.';
    if((m=s.match(/^Built (.+?)\. Check the fit in Spare parts\.$/)))return 'Se fabricó '+t(m[1])+'. Comprueba el ajuste en Repuestos.';
    if((m=s.match(/^Grade (\d+)$/)))return 'Calidad '+m[1];
    if((m=s.match(/^(\d+)% of list\.(.*)$/)))return m[1]+'% del precio de lista.'+(m[2]?' '+t(m[2]):'');
    if((m=s.match(/^defect returns through (.+)$/)))return 'devoluciones por defectos hasta el '+t(m[1]);
    if((m=s.match(/^Review (.+?) harvest$/)))return 'Revisar la cosecha de '+name(m[1]);
    if((m=s.match(/^Choose a whole number up to (\d+) lb\.$/)))return 'Elige un número entero de hasta '+m[1]+' lb.';
    if((m=s.match(/^(up to|Up to) (\d+) lb(\.?)$/)))return (m[1]==='up to'?'hasta ':'Hasta ')+m[2]+' lb'+m[3];
    if((m=s.match(/^(\$[\d.,]+) including travel$/)))return m[1]+' con el viaje incluido';
    if((m=s.match(/^(\d+) work hours?\. Take ([\d.]+ lb) and store ([\d.]+ lb)\. Leave ([\d.]+ lb) of floral stores\.(.*)$/)))return hours(m[1])+' de trabajo. Retira '+m[2]+' y almacena '+m[3]+'. Deja '+m[4]+' de reservas florales.'+(m[5]?' '+t(m[5]):'');
    if((m=s.match(/^Worn seals lose (\d+) oz to a spill\. This can attract robbers\.(.*)$/)))return 'Las juntas desgastadas dejan escapar '+m[1]+' oz. Esto puede atraer a abejas pilladoras.'+(m[2]?' '+t(m[2]):'');
    if((m=s.match(/^The bees will need to rebuild (\d+)% of this super’s comb\.(.*)$/)))return 'Las abejas tendrán que reconstruir el '+m[1]+'% del panal de esta alza.'+(m[2]?' '+t(m[2]):'');
    if((m=s.match(/^Travel adds (\$[\d.,]+) and (\d+) hours?\.$/)))return 'El viaje añade '+m[1]+' y '+hours(m[2])+'.';
    if((m=s.match(/^Processing (\$[\d.,]+)$/)))return 'Procesamiento '+m[1];
    if((m=s.match(/^(\d+) hours? before travel$/)))return hours(m[1])+' antes del viaje';
    if((m=s.match(/^An 8 lb run takes (\d+) hours? and costs (\$[\d.,]+) before travel\.$/)))return 'Un lote de 8 lb lleva '+hours(m[1])+' y cuesta '+m[2]+' sin contar el viaje.';
    if((m=s.match(/^For 8 lb runs, the hand extractor recovers its purchase cost after (\d+) runs versus club fees\. The powered model takes (\d+)\./)))return 'En lotes de 8 lb, el extractor manual recupera su costo frente a las tarifas del club tras '+m[1]+' lotes. El eléctrico necesita '+m[2]+'. El cálculo excluye el trabajo, los viajes, el desgaste y la reventa.';
    if((m=s.match(/^(.+?) and supplies$/)))return t(m[1])+' y materiales';
    if((m=s.match(/^([\d.]+ lb) to storage\. (?:(\d+) oz lost to leaks\. )?([\d.]+ lb) floral stores remain, plus ([\d.]+ lb) supplemental food\.$/)))return m[1]+' al almacén. '+(m[2]?'Pérdida por fugas de '+m[2]+' oz. ':'')+'Quedan '+m[3]+' de reservas florales y '+m[4]+' de alimento suplementario.';
  });
})();

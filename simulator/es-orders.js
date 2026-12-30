// Local buyer, inventory and invoice text.
(() => {
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const extra={
    "Wholesale buyers": "Compradores mayoristas",
    "Back to market": "Volver al mercado",
    "Available to ship": "Listo para enviar",
    "Open tank": "Depósito abierto",
    "Buyer score": "Puntuación del comprador",
    "Stored apart": "Almacenado aparte",
    "Awaiting payment": "Por cobrar",
    "Only the open tank is available. Sealed lots stay put until you reopen them. Scores are fictional buying terms.": "Solo puedes usar el depósito abierto. Los lotes sellados quedan guardados hasta que los vuelvas a abrir. Las puntuaciones son condiciones de compra ficticias.",
    "Review stored lots": "Revisar los lotes guardados",
    "Agreements": "Acuerdos",
    "Delivery schedule and crew": "Calendario de entregas y equipo",
    "Use the season calendar to plan. Time stops for a pending deadline. Vacation also pauses deliveries.": "Consulta el calendario de temporada. El tiempo se detiene cuando se acerca una fecha límite. Las vacaciones también pausan las entregas.",
    "Staff can ship during a window if the open tank, cash and hours cover the order. Saturday market shifts come first. No deliveries occur outside the game.": "El personal puede entregar los pedidos durante el plazo si hay suficiente miel en el depósito abierto, dinero y horas de trabajo. El mercado de los sábados tiene prioridad. Todas las entregas son simuladas.",
    "Six reputation lost per missed load. Two misses end the agreement. There is no charge for an unshipped load.": "Pierdes seis puntos de reputación por cada entrega fallida. Dos incumplimientos terminan el acuerdo. No pagas el transporte si no se envía la carga.",
    "Delivery receipts": "Recibos de entrega",
    "The ledger books sales when paid. Unpaid invoices count as assets. Margin excludes payroll and fixed overhead.": "Las ventas se anotan al cobrar. Las facturas pendientes cuentan como activos. El margen excluye salarios y gastos fijos.",
    "No deliveries yet.": "Todavía no hay entregas.",
    "County grocer": "Tienda del condado",
    "Up to one load per seven game days. A small local order earns a higher rate.": "Una entrega como máximo cada siete días del juego. Los pedidos locales pequeños se pagan mejor.",
    "Pounds per load": "Libras por entrega",
    "Freight": "Transporte",
    "Work hours": "Horas de trabajo",
    "Margin": "Margen",
    "Freight and lot costs included. Paid on delivery.": "Incluye transporte y costos del lote. Cobras al entregar.",
    "Review load": "Revisar carga",
    "Co-op loading dock": "Muelle de la cooperativa",
    "One load per game day. The co-op quote changes weekly. A truck raises capacity to 2,000 lb.": "Una entrega por día del juego. La oferta de la cooperativa cambia cada semana. Con un camión puedes entregar hasta 2000 lb.",
    "Wheat Ridge bakery": "Panadería Wheat Ridge",
    "Three deliveries, 14 days apart. Each pays seven game days later.": "Tres entregas cada 14 días. Cobras siete días del juego después de cada entrega.",
    "Assign a paid crew to ship automatically": "Asignar los envíos automáticos a personal contratado",
    "Total commitment": "Cantidad comprometida",
    "Gross per load": "Ingreso bruto por entrega",
    "Freight per load": "Transporte por entrega",
    "Work per load": "Trabajo por entrega",
    "First delivery window": "Primer plazo de entrega",
    "Allow one hour to sign. Each delivery uses the open tank.": "Firmar toma una hora. Cada entrega usa el depósito abierto.",
    "Review agreement": "Revisar acuerdo",
    "Prairie Pantry stores": "Tiendas Prairie Pantry",
    "Four deliveries, 21 days apart. Each pays 14 game days later. Keep the trade name, packing house and truck.": "Cuatro entregas cada 21 días. Cobras 14 días del juego después de cada una. Conserva el nombre comercial, la planta de envasado y el camión.",
    "Sell 12 jars at the farmers market and reach 10 reputation to open wholesale. The local buyer pays $7.05 per pound for small orders.": "Vende 12 frascos en el mercado y alcanza 10 puntos de reputación para vender al por mayor. El comprador local paga $7.05 por libra en pedidos pequeños.",
    "Compare buyers & deliveries": "Comparar compradores y entregas",
    "Unpaid invoices": "Facturas por cobrar",
    "Two lots & delivery terms": "Dos lotes y condiciones de entrega",
    "Completed every scheduled delivery": "Todas las entregas programadas",
    "Open tank honey lb": "Miel en el depósito abierto (lb)",
    "Separate lots": "Lotes separados",
    "Only the open tank supplies bottling and sales. Seal a lot before the next extraction to keep it separate. Reopening a lot swaps it with the current tank.": "Solo se envasa o se vende miel del depósito abierto. Sella un lote antes de extraer más miel para mantenerlo separado. Al reabrirlo, intercambiarás su contenido con el depósito actual.",
    "Earlier crop": "Cosecha anterior",
    "Sealed positions": "Espacios para lotes sellados",
    "Open lot": "Abrir lote",
    "Open tank empty.": "Depósito abierto vacío.",
    "Scores are fictional buyer preferences. A failed lot stays out of sales. No real grading or food safety assessment is performed.": "Las puntuaciones representan preferencias ficticias. Los lotes rechazados quedan fuera de la venta. El juego no evalúa la clasificación ni la inocuidad de alimentos reales.",
    "Packing house sorting": "Clasificación en la planta de envasado",
    "Pool passing lots": "Mezclar los lotes aprobados",
    "Separate scores below 75": "Separar puntuaciones inferiores a 75",
    "Separate scores below 88": "Separar puntuaciones inferiores a 88",
    "Sorting applies to future runs only. The second tank pools lower scoring lots that pass the game check.": "La clasificación solo se aplica a extracciones futuras. El segundo depósito agrupa los lotes aprobados con menor puntuación.",
    "Save sorting": "Guardar clasificación",
    "Sealed lot": "Lote sellado",
    "Second tank": "Segundo depósito",
    "Withheld": "Retenido",
    "Seal": "Sellar",
    "Discard": "Desechar",
    "Per load": "Por entrega",
    "Completed": "Completadas",
    "Cover": "Responsable",
    "Keeper": "Apicultor",
    "The delivery window has not opened.": "El plazo de entrega aún no ha comenzado.",
    "That delivery window has closed.": "Terminó el plazo de entrega.",
    "Send this load": "Enviar esta carga",
    "Stop cover": "Retirar al equipo",
    "Change this agreement": "Modificar el acuerdo",
    "One extension adds seven days. Cancellation costs four reputation.": "Una prórroga añade siete días. Cancelar cuesta cuatro puntos de reputación.",
    "Extend • $15": "Prorrogar • $15",
    "Extension used": "Prórroga utilizada",
    "End agreement": "Terminar acuerdo",
    "Lot cost": "Costo del lote",
    "Payment due": "Fecha de cobro",
    "Paid": "Pagada",
    "Sign a supply agreement?": "¿Firmar un acuerdo de suministro?",
    "Sign agreement": "Firmar acuerdo",
    "Send honey?": "¿Enviar miel?",
    "Send load": "Enviar carga",
    "This agreement is no longer active.": "Este acuerdo ya no está activo.",
    "This buyer already has an agreement.": "Ya tienes un acuerdo con este comprador.",
    "The store route requires a truck and a packing house.": "La ruta de tiendas requiere un camión y una planta de envasado.",
    "Record the current trade name in the fictional registry.": "Anota el nombre comercial actual en el registro ficticio.",
    "Build 25 reputation for the store route.": "Alcanza 25 puntos de reputación para la ruta de tiendas.",
    "Hire a paid crew before delegating.": "Contrata personal antes de delegar.",
    "Allow one work hour for the agreement.": "Reserva una hora de trabajo para el acuerdo.",
    "Sign a delivery agreement first.": "Primero firma un acuerdo de entrega.",
    "Check the truck, packing house and recorded name.": "Revisa el camión, la planta de envasado y el nombre registrado.",
    "Not enough honey in the open tank.": "Falta miel en el depósito abierto.",
    "The open lot is below this buyer’s score.": "El lote abierto no alcanza la puntuación que pide el comprador.",
    "Set aside the delivery charge first.": "Reserva primero el dinero para el transporte.",
    "No free crew shift.": "El equipo no tiene horas disponibles.",
    "Allow time for delivery.": "Reserva tiempo para la entrega.",
    "Ready to ship.": "Listo para enviar.",
    "Last crew report": "Último informe del equipo",
    "Assign crew": "Asignar equipo",
    "Enter a quantity within the buyer’s range.": "Escribe una cantidad dentro del intervalo que acepta el comprador.",
    "Stop crew cover?": "¿Dejar de delegar?",
    "Remaining deliveries become your responsibility.": "Te encargarás de las entregas pendientes.",
    "Take over": "Encargarme",
    "Assign the crew?": "¿Asignar el equipo?",
    "End this agreement?": "¿Terminar este acuerdo?",
    "Lose four reputation. Payments for completed loads still arrive.": "Pierdes cuatro puntos de reputación. Las entregas completadas se seguirán cobrando.",
    "Cancel agreement": "Cancelar acuerdo",
    "Extend once for $15?": "¿Solicitar una prórroga por $15?",
    "Move this deadline and all later windows back by seven game days. No extra delivery is added.": "Aplaza esta fecha límite y los siguientes plazos siete días del juego. No se añade otra entrega.",
    "Extend deadline": "Ampliar plazo",
    "Agreement closed": "Acuerdo cerrado",
    "Delivery cover starts next game day.": "El equipo comenzará el próximo día del juego.",
    "Future deliveries are manual.": "Ahora las entregas son manuales.",
    "This agreement has already been extended.": "Ya se concedió una prórroga.",
    "The current deadline and remaining deliveries move back seven game days.": "La fecha límite actual y las próximas entregas se retrasan siete días del juego.",
    "Agreement closed. Existing invoices still count.": "Acuerdo cerrado. Se mantienen las facturas existentes.",
    "A delivery deadline is close. Review the contract and open tank in Market.": "Se acerca una fecha de entrega. Revisa el contrato y el depósito abierto en Mercado.",
    "Finish agreements and collect outstanding invoices before retiring.": "Cierra los acuerdos y cobra las facturas pendientes antes de jubilarte.",
    "Complete or cancel active supply agreements before selling.": "Completa o cancela los acuerdos de suministro antes de vender.",
    "A packing house adds storage, sorting and protection against heat in the game.": "La planta de envasado aporta más espacio, clasificación y protección contra el calor en el juego.",
    "Seal the current crop?": "¿Sellar la cosecha actual?",
    "Seal lot": "Sellar lote",
    "This takes one work hour.": "Se necesita una hora de trabajo.",
    "That stored lot is no longer here.": "Ese lote ya no está guardado aquí.",
    "This lot passed the game quality check.": "Este lote superó la prueba de calidad del juego.",
    "A failed lot cannot be reopened for sale.": "Un lote rechazado no se puede reabrir para la venta.",
    "There is no open lot to seal.": "No hay ningún lote abierto para sellar.",
    "Remove the failed open lot before using the tank.": "Retira el lote rechazado antes de usar el depósito.",
    "No free storage positions. Empty the open tank first.": "No queda espacio libre. Vacía primero el depósito abierto.",
    "Not enough cash to seal this lot.": "No tienes suficiente dinero para sellar este lote.",
    "Allow one work hour to move the honey.": "Reserva una hora de trabajo para mover la miel.",
    "The packing house is required for sorting.": "Necesitas la planta de envasado para clasificar.",
    "Sorting stopped. Existing lots stay separate.": "Clasificación detenida. Los lotes existentes siguen separados.",
    "The selected lot is in the open tank.": "El lote elegido está en el depósito abierto.",
    "Sealed separately. Future harvests start a new lot.": "Sellado por separado. Las próximas cosechas forman un nuevo lote.",
    "A separate lot failed the game quality check. It cannot be sold.": "Un lote separado no superó la prueba de calidad del juego. No se puede vender.",
    "Lower scoring honey is going into the second tank.": "La miel de menor puntuación va al segundo depósito.",
    "Heat in the shed is reducing buyer scores. Review each lot before packing.": "El calor del cobertizo reduce las puntuaciones. Revisa cada lote antes de envasarlo.",
    "Only the open tank is discarded. Other lots stay in place.": "Solo se desechará el depósito abierto. Los otros lotes se conservan.",
    "Withheld from sale.": "Retenido para impedir la venta.",
    "Two buyer scores, two lots. Check the open tank in Honey house and visit Market to compare delivery terms.": "Dos puntuaciones y dos lotes. Revisa el depósito abierto en la sala de miel y compara los acuerdos de entrega en Mercado.",
    "Running a larger yard": "Cómo dirigir un apiario más grande",
    "In Business desk, use Land & team to hire staff and plan mite monitoring. Open Crew desk to review observations. Select a simulated method, vary the count filter and remove any hives you want to leave alone. You always choose whether to dispatch. The filter has no real-world treatment meaning.": "En Administración, usa Terrenos y equipo para contratar personal y planear el monitoreo de ácaros. Abre el Panel del equipo para revisar las observaciones. Elige un método simulado, ajusta el filtro de recuento y quita las colmenas que prefieras dejar en paz. Tú decides si envías al equipo. El filtro no indica cuándo tratar una colmena real.",
    "Try Two lots & delivery terms in Developer Options. Open Honey house and look at Separate lots. Only honey in the open tank goes into jars or shipments. Compare the co-op quote in Market with a supply agreement. The bakery pays seven game days after delivery. The sale appears in the cash ledger when the invoice is paid.": "Prueba Dos lotes y condiciones de entrega en Opciones de desarrollo. Abre la sala de miel y revisa Lotes separados. Solo la miel del depósito abierto se envasa o se envía. Compara la oferta de la cooperativa en Mercado con un acuerdo de suministro. La panadería paga siete días del juego después de la entrega. La venta se registra al cobrar la factura.",
    "USDA • 2025 honey report": "USDA • Informe sobre la miel de 2025",
    "gives national price examples for different sales channels. The simulator’s buyers and payment delays are fictional.": "ofrece ejemplos de precios nacionales para diferentes canales de venta. Los compradores y los plazos de pago del simulador son ficticios.",
    "USDA • Extracted honey standards": "USDA • Normas para miel extraída",
    "describe real grading. The game uses a separate fictional buyer score.": "describen la clasificación real. El juego usa una puntuación ficticia del comprador."
  };
  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^(.+?) • (\d+) × (\d+) lb, (\d+) lb total\. First window (.+?) – (.+?)\. (\$[\d.,]+) per delivery, paid (\d+) game days later\. (Staff|You) .+$/)))
      return t(m[1])+' • '+m[2]+' × '+m[3]+' lb, '+m[4]+' lb en total. Primer plazo del '+t(m[5])+' al '+t(m[6])+'. '+m[7]+' por entrega. Cobras '+m[8]+' días del juego después. '+(m[9]==='Staff'?'El equipo puede enviar miel del depósito abierto y pagar el transporte automáticamente.':'Tú te encargarás de todas las cargas.')+' Pierdes seis puntos de reputación por cada incumplimiento. Con dos se termina el acuerdo. Se guardará una copia previa.';
    if((m=s.match(/^(.+?) • (\d+) lb · (\$[\d.,]+) gross\. (\$[\d.,]+) freight now\. (\d+) work hours?\. (?:Paid on delivery|Payment due (.+?))\. Margin after freight and lot costs • (\$[\d.,]+)\.$/)))
      return t(m[1])+' • '+m[2]+' lb · '+m[3]+' brutos. Ahora pagas '+m[4]+' de transporte. '+m[5]+' horas de trabajo. '+(m[6]?'Cobro el '+t(m[6])+'.':'Cobras al entregar.')+' Margen tras transporte y costos del lote • '+m[7]+'.';
    if((m=s.match(/^(.+?) • (\d+) lb per trip\. Staff will .+$/)))return t(m[1])+' • '+m[2]+' lb por viaje. El equipo usará el depósito abierto y cobrará el transporte cuando haya una carga lista dentro del plazo.';
    if((m=s.match(/^The buyer returns (.+)\.$/)))return 'El comprador vuelve el '+t(m[1])+'.';
    if((m=s.match(/^Score (\d+)\+$/)))return 'Puntuación '+m[1]+'+';
    if((m=s.match(/^Freight now • (.+)$/)))return 'Transporte ahora • '+m[1];
    if((m=s.match(/^(Agreement|Lot|Open tank|Second tank|Withheld|Sealed lot) (#\d+)(.*)$/)))return (m[1]==='Agreement'?'Acuerdo':m[1]==='Lot'?'Lote':t(m[1]))+' '+m[2]+(m[3]?' '+t(m[3]):'');
    if((m=s.match(/^(.+?) • first delivery (.+?) – (.+)\.$/)))return t(m[1])+' • primera entrega del '+t(m[2])+' al '+t(m[3])+'.';
    if((m=s.match(/^(.+?) • (\d+) lb due by (.+)\.$/)))return t(m[1])+' • entregar '+m[2]+' lb antes del '+t(m[3])+'.';
    if((m=s.match(/^(.+?) • (\d+ lb) · (\$[\d.,]+) (?:paid|due (.+?))\.$/)))return t(m[1])+' • '+m[2]+' · '+m[3]+(m[4]?' para el '+t(m[4]):' cobrados')+'.';
    if((m=s.match(/^(.+?) • (\d+) \/ (\d+) deliveries completed\.$/)))return t(m[1])+' • '+m[2]+' de '+m[3]+' entregas completadas.';
    if((m=s.match(/^(.+?) • missed delivery\. Six reputation lost\..+$/)))return t(m[1])+' • entrega incumplida. Pierdes seis puntos de reputación. Revisa las reservas, el equipo y el transporte.';
    if((m=s.match(/^(.+?) • (\d+ lb) • delivery (deadline|opens)$/)))return t(m[1])+' • '+m[2]+' • '+(m[3]==='opens'?'abre el plazo':'vence el plazo');
    if((m=s.match(/^Invoice (#\d+) • (\$[\d.,]+) due$/)))return 'Factura '+m[1]+' • cobro de '+m[2];
    if((m=s.match(/^Payment received • (.+)$/)))return 'Cobro recibido • '+m[1];
    if((m=s.match(/^Buyer rescheduling • (.+)$/)))return 'Cambio del plazo • '+m[1];
    if((m=s.match(/^Canceled agreement (#\d+) • four reputation lost\.$/)))return 'Acuerdo '+m[1]+' cancelado • pierdes cuatro puntos de reputación.';
    if((m=s.match(/^Bulk (delivery|sale) • (.+) (#\d+)$/)))return (m[1]==='sale'?'Venta':'Entrega')+' a granel • '+t(m[2])+' '+m[3];
    if((m=s.match(/^(.+?) • (The open lot .+|Not enough honey .+|Set aside the delivery .+|No free crew .+|Check the truck, .+)$/)))return t(m[1])+' • '+t(m[2]);
    if((m=s.match(/^(Open|Discard) lot (#\d+)\?$/)))return '¿'+(m[1]==='Open'?'Abrir':'Desechar')+' lote '+m[2]+'?';
    if((m=s.match(/^([\d.]+ lb) will be sealed for (\$[\d.,]+)\. (.+)$/)))return 'Se sellarán '+m[1]+' por '+m[2]+'. '+t(m[3]);
    if((m=s.match(/^([\d.]+ lb) will be available for packing and deliveries\. (.+)$/)))return m[1]+' disponibles para envasar y entregar. '+t(m[2]);
    if((m=s.match(/^([\d.]+ lb) will be recorded as waste\..+$/)))return 'Se registrarán '+m[1]+' como merma. Los otros lotes se conservan.';
    if((m=s.match(/^(\$[\d.,]+) in lot costs$/)))return m[1]+' de costos del lote';
    if((m=s.match(/^(\d+) runs?$/)))return m[1]+(m[1]==='1'?' extracción':' extracciones');
    if((m=s.match(/^Last run • (.+?) → (.+)$/)))return 'Última extracción • '+m[1]+' → '+t(m[2]);
    if((m=s.match(/^Storage & seals • lot (#\d+)$/)))return 'Almacenamiento y sellado • lote '+m[1];
    if((m=s.match(/^Reopened lot (#\d+) for sale or bottling\.$/)))return 'Lote '+m[1]+' reabierto para vender o envasar.';
    if((m=s.match(/^Future runs below (\d+) go to the second tank\.$/)))return 'Las próximas extracciones por debajo de '+m[1]+' irán al segundo depósito.';
    if((m=s.match(/^(.+?) • ([\d.]+ lb) • (\$[\d.,]+) storage\.$/)))return t(m[1])+' • '+m[2]+' • almacenamiento por '+m[3]+'.';
    if((m=s.match(/^Removed lot (#\d+) • ([\d.]+ lb) withheld, (\$[\d.,]+) of costs written off\.$/)))return 'Lote '+m[1]+' retirado • '+m[2]+' retenidas y '+m[3]+' de costos dados de baja.';
    if((m=s.match(/^Open lot removed from sale • ([\d.]+ lb) recorded as waste\.$/)))return 'Lote retirado de la venta • '+m[1]+' registradas como merma.';
  });
})();

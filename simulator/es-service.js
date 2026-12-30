// Equipment quality and optional simulated service policies.
(() => {
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const extra={
    "Own workshop": "Taller propio",
    "Crew": "Equipo",
    "Owner": "Titular",
    "Repair": "Reparar",
    "Replace": "Cambiar",
    "Refund": "Reembolsar",
    "Held": "Retenido",
    "Needs grading": "Sin revisar",
    "Check lot": "Revisar lote",
    "Ready to sell": "Listo para vender",
    "The counter skips faulty units and any below the chosen grade. A refit ends supplier returns for that unit.": "La tienda aparta las piezas defectuosas o de calidad inferior a la elegida. El proveedor no acepta piezas modificadas.",
    "No supplier return available.": "No se puede devolver al proveedor.",
    "Made in the workshop.": "Fabricado en el taller.",
    "Open claims": "Reclamaciones abiertas",
    "Overdue": "Vencido",
    "Review customer claims": "Ver reclamaciones",
    "The feeder leaks at the seam.": "El alimentador tiene una fuga en la unión.",
    "A joint has opened on this frame.": "Se ha abierto una unión del cuadro.",
    "The seam is coming apart.": "Se está descosiendo la costura.",
    "The rim is too uneven for a close fit.": "El borde es irregular y no ajusta bien.",
    "The handle is loose.": "El mango está suelto.",
    "The display cuts out.": "La pantalla se apaga sola.",
    "The basket catches on one side.": "La cesta se atasca de un lado.",
    "A replacement needs a checked unit matching the original grade.": "Para cambiarlo, revisa otro artículo de calidad igual o superior a la original.",
    "Response time runs in game days. Late replies cost trust. Choose a repair, an exchange from your own stock or a full refund. Only one is needed.": "El plazo se mide en días del juego. La demora reduce la confianza. Puedes reparar el producto, cambiarlo por otro del inventario o devolver el importe.",
    "The eight oldest claims are shown first.": "Se muestran las ocho reclamaciones más antiguas.",
    "Shop standards": "Criterios de la tienda",
    "Standard counter": "Venta normal",
    "Checked stock": "Artículos revisados",
    "Select stock": "Calidad superior",
    "At sale only": "Solo al vender",
    "14 game days": "14 días de juego",
    "30 game days": "30 días de juego",
    "The standard counter can sell unchecked lots. A hidden fault can cost a sale. Checked and select stock require grades of 60 and 85. Stronger promises attract buyers and can cost you later.": "La venta normal permite lotes sin revisar. Una falla oculta puede costarte la venta. La calidad revisada exige 60 puntos y la superior, 85. Una buena garantía atrae compradores y puede generarte gastos.",
    "Change terms & crew cover": "Cambiar condiciones y delegar",
    "Minimum stock grade": "Calidad mínima",
    "Warranty on new sales": "Garantía de ventas nuevas",
    "Have counter staff grade lots and repair claims": "Delegar revisiones y reparaciones al personal de tienda",
    "Keep in cash after staff repairs • $": "Reserva tras reparaciones del personal • $",
    "Warranties need a tested grade. Only new receipts change. Crew repairs use cash and paid hours before new sales. Set the team to Serve equipment counter in Land & team.": "Para ofrecer garantía, primero revisa los productos. El cambio solo afecta a nuevas ventas. El personal usa dinero y horas de trabajo para las reparaciones antes de vender. Asígnalo al mostrador en Terrenos y personal.",
    "Review terms": "Revisar condiciones",
    "Customer trust": "Confianza del cliente",
    "Covered items": "Artículos con garantía",
    "Open claim value": "Monto reclamado",
    "Transfer reserve": "Reserva para traspaso",
    "Staff cover enabled. The crew never replaces or refunds automatically.": "Servicio delegado. Los cambios y reembolsos dependen de ti.",
    "Manual service. Check the calendar for response dates.": "Atención manual. Consulta las fechas límite en el calendario.",
    "Check a lot or save terms to start keeping detailed receipts.": "Revisa un lote o guarda condiciones para empezar a registrar recibos detallados.",
    "Visitors": "Visitantes",
    "Stock cost": "Costo del inventario",
    "Gross margin": "Margen bruto",
    "On time": "A tiempo",
    "Late": "Tarde",
    "Receipts & service": "Recibos y servicio",
    "Counter receipts": "Recibos de tienda",
    "Gross margin subtracts the purchase cost of stock used, including any immediate write-offs. Check the ledger for freight, wages, rent and later claims. Up to 32 recent sessions.": "El margen bruto descuenta el costo de los artículos utilizados, incluidas las bajas inmediatas. Consulta fletes, salarios, renta y reclamaciones posteriores en el libro de cuentas. Se guardan las últimas 32 jornadas.",
    "No receipts yet.": "Todavía no hay recibos.",
    "Active warranties": "Garantías vigentes",
    "Next 12 expirations. The date is the last covered game day.": "Los próximos 12 vencimientos. La fecha indica el último día de cobertura en el juego.",
    "No unclaimed warranties.": "No hay garantías sin reclamar.",
    "Closed claims": "Reclamaciones resueltas",
    "Repaired": "Reparados",
    "Exchanged": "Cambiados",
    "Refunded": "Reembolsados",
    "Cash spent on service & refits": "Gasto en servicio y reparaciones",
    "Stock reconciliation": "Control de existencias",
    "Initial stock & new lots": "Existencias iniciales y nuevos lotes",
    "Returned to suppliers": "Devueltos a proveedores",
    "Given in exchange": "Entregados en cambio",
    "Immediate losses": "Pérdidas inmediatas",
    "On hand & in transit": "Disponibles y en camino",
    "Counts start when you first check stock or set terms. A refund leaves the failed item out of stock.": "La cuenta empieza con la primera revisión o al definir las condiciones. Los reembolsos no devuelven artículos defectuosos al inventario.",
    "Compare suppliers": "Comparar proveedores",
    "Supplier credit applies automatically to goods from the same supplier. You still pay freight. The history reflects your own inspections.": "El saldo a favor se aplica automáticamente a los productos del mismo proveedor. El flete se paga aparte. El historial refleja tus revisiones.",
    "Settle overdue rent before trading.": "Paga la renta pendiente antes de vender.",
    "Already served today.": "Ya atendiste hoy.",
    "All 600 service places are in use. Resolve a claim, wait or pause new warranties.": "Las 600 plazas de servicio están ocupadas. Resuelve una reclamación, espera o deja de ofrecer nuevas garantías.",
    "Review arrival dates and check delivered stock.": "Consulta las entregas y revisa la mercancía recibida.",
    "One counter shift per game day. Helpers can handle the shift.": "Un turno de venta por día de juego. Puedes delegarlo al personal.",
    "Inventory value": "Valor del inventario",
    "Supplier credit": "Saldo a favor",
    "Purchase records": "Historial de compras",
    "Credits earned": "Saldo acumulado",
    "Applied to orders": "Aplicado a pedidos",
    "Place order": "Hacer pedido",
    "Select a tested grade before offering a warranty.": "Elige una calidad revisada antes de ofrecer garantía.",
    "Change shop standards?": "¿Cambiar las condiciones de venta?",
    "Manual service.": "Atención manual.",
    "Save terms": "Guardar condiciones",
    "Existing warranties keep their original promises.": "Las garantías actuales conservan las condiciones acordadas.",
    "Choose a delivered lot.": "Elige un lote recibido.",
    "Return items": "Devolver artículos",
    "Refit items": "Reparar artículos",
    "That claim is already closed or unavailable.": "La reclamación está cerrada o no disponible.",
    "Close claim": "Resolver reclamación",
    "The original item stays out of inventory.": "El artículo original no vuelve al inventario.",
    "Equipment service": "Servicio de equipo",
    "Noncash supplier credit": "Saldo a favor del comprador",
    "Assets include supplier credit. Liabilities include open claims at full refund value. Close them before selling or retiring. The transfer reserve comes out of a buyout offer or is paid on retirement.": "Los activos incluyen el saldo a favor con proveedores. Los pasivos incluyen el reembolso total de reclamaciones abiertas. Resuélvelas antes de vender o jubilarte. La reserva se descuenta del traspaso o se paga al jubilarte.",
    "Feeder returns & warranties": "Devoluciones y garantías de alimentadores",
    "Load the returns scenario?": "¿Cargar la prueba de garantías?",
    "A feeder order arrived. Check the lot before selling. Compare supplier returns, repairs and the cost of a warranty.": "Llegó un pedido de alimentadores. Revisa el lote antes de vender. Compara devoluciones al proveedor, reparaciones y gastos de garantía.",
    "No eligible supplier return.": "El proveedor no admite la devolución.",
    "Grade a matching replacement first.": "Primero revisa un repuesto compatible.",
    "This lot is already graded.": "Ya revisaste este lote.",
    "No held stock to repair.": "No hay artículos retenidos para reparar.",
    "Open the counter first.": "Abre la tienda primero.",
    "New sales use these terms. Existing warranties keep their original promises.": "Estas condiciones rigen las nuevas ventas. Las garantías anteriores siguen vigentes.",
    "Resolve open customer claims first.": "Primero resuelve las reclamaciones pendientes.",
    "Check delivered lots or repair held stock first.": "Revisa las entregas o repara los artículos retenidos.",
    "Open Equipment shop to review customer claims.": "Abre la tienda de equipo para ver las reclamaciones.",
    "Prepaid warranty transfer": "Traspaso anticipado de garantías",
    "Supplier credit used": "Saldo de proveedor aplicado",
    "Repaired stock": "Inventario reparado",
    "Service complete": "Reclamación resuelta",
    "New warranty claim": "Nueva reclamación de garantía",
    "Open Equipment shop.": "Abre la tienda de equipo.",
    "Stock repair": "Reparación de mercancía",
    "No charge made.": "No se ha cobrado.",
    "Existing warranties keep their original promises. Manual service.": "Las garantías anteriores siguen vigentes. Atención manual.",
    "Equipment grades and warranties are fictional. Try Feeder returns & warranties in Developer Options. Check the lot, return the faulty units, then serve customers. Skip ahead a week to compare repair, exchange and refund costs. A supplier credit pays for future goods from that supplier. You still pay freight.": "Las garantías y las calificaciones son ficticias. En Opciones de desarrollo, elige Devoluciones y garantías de alimentadores. Revisa el lote, devuelve las piezas defectuosas y atiende al público. Avanza una semana y compara el costo de reparar, cambiar o reembolsar. El saldo a favor sirve para futuras compras al mismo proveedor. El flete se paga aparte."
  };

  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^(\d+) (faulty|select|regular|ready|held|refitted|written off|open claims?)\.?$/)))return m[1]+' '+({
      faulty:'con falla',select:'de primera',regular:'de calidad normal',ready:'a la venta',held:'en espera',refitted:'con reparación','written off':'de baja','open claim':'reclamación abierta','open claims':'reclamaciones abiertas'
    })[m[2]]+(s.endsWith('.')?'.':'');
    if((m=s.match(/^(\d+)\/100 average$/)))return 'Media de '+m[1]+'/100';
    if((m=s.match(/^(\$[\d.,]+) (on books|credit|per frame|per feeder|each)$/)))return m[1]+' '+({'on books':'en libros',credit:'de saldo','per frame':'por cuadro','per feeder':'por alimentador',each:'por unidad'})[m[2]];
    if((m=s.match(/^Return by (.+?) for supplier credit\.$/)))return 'Devuelve las piezas a más tardar el '+t(m[1])+' para obtener saldo a favor.';
    if((m=s.match(/^(Return|Refit) (\d+) units?\?$/)))return '¿'+(m[1]==='Return'?'Devolver':'Reparar')+' '+m[2]+' '+(+m[2]===1?'unidad':'unidades')+'?';
    if((m=s.match(/^(Return|Refit|Expected grade|Lot|Close claim|Receipt|Replace from) (#?\d+)(\??)$/)))return (m[3]?'¿':'')+({Return:'Devolver',Refit:'Reparar','Expected grade':'Calidad prevista',Lot:'Lote','Close claim':'Resolver reclamación',Receipt:'Recibo','Replace from':'Cambio del lote'})[m[1]]+' '+m[2]+m[3];
    if((m=s.match(/^Refund (\$[\d.,]+)$/)))return 'Reembolsar '+m[1];
    if((m=s.match(/^Reply by (.+)$/)))return 'Responder antes del fin del '+t(m[1]);
    if((m=s.match(/^Lot (\d+) checked$/)))return 'Lote '+m[1]+' revisado';
    if((m=s.match(/^Returned to (.+)$/)))return 'Devuelto a '+t(m[1]);
    if((m=s.match(/^(\$[\d.,]+) supplier credit\.(.*)$/)))return m[1]+' de saldo con el proveedor.'+(m[2]?' Los artículos defectuosos salen del inventario. Reserva una hora.':'');
    if((m=s.match(/^(\d+) h\. Altered units lose supplier return rights\.$/)))return m[1]+' h. El proveedor no acepta artículos modificados.';
    if((m=s.match(/^(\d+) (?:day|days) shipping$/)))return m[1]+(+m[1]===1?' día de envío':' días de envío');
    if((m=s.match(/^(\d+) expected\.(?: (\d+) tested)?$/)))return m[1]+' previstos.'+(m[2]?' '+m[2]+' revisados':'');
    if((m=s.match(/^(\$[\d.,]+) goods, (\$[\d.,]+) credit and \$5 freight\. Only simulated funds will be used\.$/)))return m[1]+' de mercancía, '+m[2]+' de saldo y $5 de flete. Solo se usa dinero del juego.';
    if((m=s.match(/^Staff can grade and repair with a cash reserve of (\$[\d.,]+)\.$/)))return 'El personal puede revisar y reparar dejando una reserva de '+m[1]+'.';
    if((m=s.match(/^(Owner|Crew:?)$/)))return m[1]==='Owner'?'Titular':'Personal';
    if((m=s.match(/^(?:Owner|Crew) (Repair|Replace|Refund) #(\d+)$/)))return t(s.split(' ')[0])+' • '+t(m[1])+' #'+m[2];
    if((m=s.match(/^Claim (\d+) is overdue\. Service can still restore trust\.$/)))return 'La reclamación '+m[1]+' venció. Todavía puedes recuperar la confianza.';
    if((m=s.match(/^(Last supplier return|Customer reply due) • (lot|claim) (\d+)$/)))return (m[2]==='lot'?'Última devolución al proveedor • lote ':'Último día para responder • reclamación ')+m[3];
    if((m=s.match(/^(Warranty parts|Shop refund) (\d+)$/)))return (m[1]==='Warranty parts'?'Piezas de garantía ':'Reembolso de tienda ')+m[2];
    if((m=s.match(/^Transfer remaining warranties for (\$[\d.,]+)\.$/)))return 'Traspasa las garantías restantes por '+m[1]+'.';
    if((m=s.match(/^One checked unit from lot #(\d+)$/)))return 'Una unidad revisada del lote #'+m[1];
    if((m=s.match(/^(.+?) (#\d+)$/)))return t(m[1])+' '+m[2];
  });
})();

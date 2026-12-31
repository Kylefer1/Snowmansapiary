/* Snowman’s Apiary · Deutsch · service */
(() => {
  'use strict';
  const locale = globalThis.SnowmansGerman;
  if (!locale) return;
  const extra={
    "Own workshop": "Eigene Werkstatt",
    "Crew": "Personal",
    "Owner": "Inhaber",
    "Repair": "Reparieren",
    "Replace": "Ersetzen",
    "Refund": "Erstatten",
    "Held": "Zurückgehalten",
    "Needs grading": "Qualitätsprüfung erforderlich",
    "Check lot": "Charge prüfen",
    "Ready to sell": "Verkaufsbereit",
    "The counter skips faulty units and any below the chosen grade. A refit ends supplier returns for that unit.": "Im Laden werden defekte und unterhalb der gewählten Qualitätsstufe liegende Artikel übersprungen. Bei Nachbearbeitung entfällt die Rückgabemöglichkeit beim Lieferanten.",
    "No supplier return available.": "Keine Rückgabe beim Lieferanten möglich.",
    "Made in the workshop.": "In der Werkstatt hergestellt.",
    "Open claims": "Offene Reklamationen",
    "Overdue": "Überfällig",
    "Review customer claims": "Kundenreklamationen prüfen",
    "The feeder leaks at the seam.": "Der Fütterer ist an der Naht undicht.",
    "A joint has opened on this frame.": "Eine Verbindung dieses Rähmchens hat sich gelöst.",
    "The seam is coming apart.": "Die Naht löst sich.",
    "The rim is too uneven for a close fit.": "Der Rand ist zu uneben für einen passgenauen Sitz.",
    "The handle is loose.": "Der Griff ist locker.",
    "The display cuts out.": "Die Anzeige fällt aus.",
    "The basket catches on one side.": "Der Korb bleibt an einer Seite hängen.",
    "A replacement needs a checked unit matching the original grade.": "Ein Ersatz erfordert ein geprüftes Exemplar der ursprünglichen Qualitätsstufe.",
    "Response time runs in game days. Late replies cost trust. Choose a repair, an exchange from your own stock or a full refund. Only one is needed.": "Die Antwortfrist läuft in Spieltagen. Verspätete Antworten kosten Vertrauen. Wähle eine Reparatur, einen Austausch aus deinem Bestand oder eine vollständige Rückerstattung. Eine Möglichkeit genügt.",
    "The eight oldest claims are shown first.": "Die acht ältesten Reklamationen werden zuerst angezeigt.",
    "Shop standards": "Ladenstandards",
    "Standard counter": "Standardverkauf",
    "Checked stock": "Geprüfter Bestand",
    "Select stock": "Ausgewählter Qualitätsbestand",
    "At sale only": "Nur beim Verkauf",
    "14 game days": "14 Spieltage",
    "30 game days": "30 Spieltage",
    "The standard counter can sell unchecked lots. A hidden fault can cost a sale. Checked and select stock require grades of 60 and 85. Stronger promises attract buyers and can cost you later.": "Im Standardverkauf dürfen auch ungeprüfte Chargen verkauft werden. Ein versteckter Mangel kann einen Verkauf kosten. Geprüfter Bestand und ausgewählter Qualitätsbestand erfordern Bewertungen von 60 bzw. 85. Bessere Zusagen locken Kunden an, können dich aber später Geld kosten.",
    "Change terms & crew cover": "Bedingungen & Personalvertretung ändern",
    "Minimum stock grade": "Mindestbewertung des Bestands",
    "Warranty on new sales": "Garantie auf Neuverkäufe",
    "Have counter staff grade lots and repair claims": "Verkaufspersonal Chargen prüfen und Reklamationen reparieren lassen",
    "Keep in cash after staff repairs • $": "Bargeldreserve nach Personalreparaturen • $",
    "Warranties need a tested grade. Only new receipts change. Crew repairs use cash and paid hours before new sales. Set the team to Serve equipment counter in Land & team.": "Garantien erfordern eine geprüfte Qualitätsstufe. Nur neue Belege ändern sich. Personalreparaturen verbrauchen Geld und bezahlte Arbeitsstunden vor Neuverkäufen. Setze das Team unter „Land & Personal“ auf „Ausrüstungsladen bedienen“.",
    "Review terms": "Bedingungen prüfen",
    "Customer trust": "Kundenvertrauen",
    "Covered items": "Abgedeckte Artikel",
    "Open claim value": "Wert offener Reklamationen",
    "Transfer reserve": "Übertragungsrücklage",
    "Staff cover enabled. The crew never replaces or refunds automatically.": "Personalvertretung aktiv. Das Personal nimmt nie automatisch Umtausch oder Rückerstattungen vor.",
    "Manual service. Check the calendar for response dates.": "Manuelle Kundenbetreuung. Prüfe den Kalender auf Antwortfristen.",
    "Check a lot or save terms to start keeping detailed receipts.": "Prüfe eine Charge oder speichere Bedingungen, um detaillierte Belege zu führen.",
    "Visitors": "Besucher",
    "Stock cost": "Warenkosten",
    "Gross margin": "Bruttomarge",
    "On time": "Pünktlich",
    "Late": "Verspätet",
    "Receipts & service": "Belege & Kundenservice",
    "Counter receipts": "Verkaufsbelege",
    "Gross margin subtracts the purchase cost of stock used, including any immediate write-offs. Check the ledger for freight, wages, rent and later claims. Up to 32 recent sessions.": "Die Bruttomarge zieht die Anschaffungskosten der eingesetzten Waren einschließlich sofortiger Abschreibungen ab. Prüfe das Kassenbuch auf Fracht, Löhne, Miete und spätere Reklamationen. Bis zu 32 letzte Verkaufsschichten.",
    "No receipts yet.": "Noch keine Belege.",
    "Active warranties": "Aktive Garantien",
    "Next 12 expirations. The date is the last covered game day.": "Die nächsten 12 Ablaufdaten. Das Datum bezeichnet den letzten abgedeckten Spieltag.",
    "No unclaimed warranties.": "Keine noch nicht in Anspruch genommenen Garantien.",
    "Closed claims": "Abgeschlossene Reklamationen",
    "Repaired": "Repariert",
    "Exchanged": "Umgetauscht",
    "Refunded": "Erstattet",
    "Cash spent on service & refits": "Ausgaben für Kundenservice & Nachbearbeitungen",
    "Stock reconciliation": "Bestandsabgleich",
    "Initial stock & new lots": "Anfangsbestand & neue Chargen",
    "Returned to suppliers": "An Lieferanten zurückgegeben",
    "Given in exchange": "Im Austausch abgegeben",
    "Immediate losses": "Sofortige Verluste",
    "On hand & in transit": "Vorrätig & unterwegs",
    "Counts start when you first check stock or set terms. A refund leaves the failed item out of stock.": "Die Zählung beginnt mit der ersten Bestandsprüfung oder Festlegung der Bedingungen. Bei Rückerstattung bleibt der mangelhafte Artikel aus dem Bestand.",
    "Compare suppliers": "Lieferanten vergleichen",
    "Supplier credit applies automatically to goods from the same supplier. You still pay freight. The history reflects your own inspections.": "Lieferantenguthaben wird automatisch auf Waren desselben Lieferanten angewendet. Die Frachtkosten zahlst du weiterhin. Die Historie beruht auf deinen eigenen Prüfungen.",
    "Settle overdue rent before trading.": "Begleiche überfällige Miete vor dem Verkauf.",
    "Already served today.": "Heute bereits bedient.",
    "All 600 service places are in use. Resolve a claim, wait or pause new warranties.": "Alle 600 Serviceplätze sind belegt. Bearbeite eine Reklamation, warte oder pausiere neue Garantien.",
    "Review arrival dates and check delivered stock.": "Prüfe Liefertermine und gelieferte Waren.",
    "One counter shift per game day. Helpers can handle the shift.": "Eine Verkaufsschicht pro Spieltag. Helfer können die Schicht übernehmen.",
    "Inventory value": "Bestandswert",
    "Supplier credit": "Lieferantenguthaben",
    "Purchase records": "Einkaufsprotokoll",
    "Credits earned": "Erworbenes Guthaben",
    "Applied to orders": "Auf Bestellungen angewendet",
    "Place order": "Bestellung aufgeben",
    "Select a tested grade before offering a warranty.": "Wähle eine geprüfte Qualitätsstufe, bevor du eine Garantie anbietest.",
    "Change shop standards?": "Ladenstandards ändern?",
    "Manual service.": "Manuelle Kundenbetreuung.",
    "Save terms": "Bedingungen speichern",
    "Existing warranties keep their original promises.": "Bestehende Garantien behalten ihre ursprünglichen Zusagen.",
    "Choose a delivered lot.": "Wähle eine gelieferte Charge aus.",
    "Return items": "Artikel zurückgeben",
    "Refit items": "Artikel nachbearbeiten",
    "That claim is already closed or unavailable.": "Diese Reklamation ist bereits abgeschlossen oder nicht verfügbar.",
    "Close claim": "Reklamation abschließen",
    "The original item stays out of inventory.": "Der ursprüngliche Artikel bleibt außerhalb des Bestands.",
    "Equipment service": "Ausrüstungsservice",
    "Noncash supplier credit": "Nicht auszahlbares Lieferantenguthaben",
    "Assets include supplier credit. Liabilities include open claims at full refund value. Close them before selling or retiring. The transfer reserve comes out of a buyout offer or is paid on retirement.": "Zu den Vermögenswerten gehört Lieferantenguthaben. Zu den Verbindlichkeiten gehören offene Reklamationen mit dem vollen Erstattungswert. Schließe sie vor dem Verkauf oder Ruhestand ab. Die Übertragungsrücklage wird vom Übernahmeangebot abgezogen oder beim Ruhestand gezahlt.",
    "Feeder returns & warranties": "Füttererrückgaben & Garantien",
    "Load the returns scenario?": "Rückgabeszenario laden?",
    "A feeder order arrived. Check the lot before selling. Compare supplier returns, repairs and the cost of a warranty.": "Eine Füttererbestellung ist eingetroffen. Prüfe die Charge vor dem Verkauf. Vergleiche Lieferantenrückgaben, Reparaturen und Garantiekosten.",
    "No eligible supplier return.": "Keine zulässige Rückgabe beim Lieferanten.",
    "Grade a matching replacement first.": "Prüfe zuerst einen passenden Ersatz.",
    "This lot is already graded.": "Diese Charge ist bereits bewertet.",
    "No held stock to repair.": "Kein zurückgehaltener Bestand zur Reparatur vorhanden.",
    "Open the counter first.": "Öffne zuerst den Laden.",
    "New sales use these terms. Existing warranties keep their original promises.": "Für neue Verkäufe gelten diese Bedingungen. Bestehende Garantien behalten ihre ursprünglichen Zusagen.",
    "Resolve open customer claims first.": "Bearbeite zuerst offene Kundenreklamationen.",
    "Check delivered lots or repair held stock first.": "Prüfe zuerst gelieferte Chargen oder repariere zurückgehaltene Waren.",
    "Open Equipment shop to review customer claims.": "Öffne den Ausrüstungsladen, um Kundenreklamationen zu prüfen.",
    "Prepaid warranty transfer": "Vorausbezahlte Garantieübertragung",
    "Supplier credit used": "Verwendetes Lieferantenguthaben",
    "Repaired stock": "Reparierte Waren",
    "Service complete": "Kundenservice abgeschlossen",
    "New warranty claim": "Neue Garantiereklamation",
    "Open Equipment shop.": "Öffne den Ausrüstungsladen.",
    "Stock repair": "Bestandsreparatur",
    "No charge made.": "Es wurde nichts berechnet.",
    "Existing warranties keep their original promises. Manual service.": "Bestehende Garantien behalten ihre ursprünglichen Zusagen. Manuelle Kundenbetreuung.",
    "Equipment grades and warranties are fictional. Try Feeder returns & warranties in Developer Options. Check the lot, return the faulty units, then serve customers. Skip ahead a week to compare repair, exchange and refund costs. A supplier credit pays for future goods from that supplier. You still pay freight.": "Ausrüstungsbewertungen und Garantien sind fiktiv. Probiere „Füttererrückgaben & Garantien“ in den Entwickleroptionen aus. Prüfe die Charge, gib fehlerhafte Artikel zurück und bediene dann die Kunden. Springe eine Woche vor, um Reparatur-, Austausch- und Erstattungskosten zu vergleichen. Ein Lieferantenguthaben gilt für künftige Waren desselben Lieferanten. Frachtkosten zahlst du weiterhin."
  };
  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^(\d+) (faulty|select|regular|ready|held|refitted|written off|open claims?)\.?$/)))return m[1]+' '+({
      faulty:'mangelhaft',select:'ausgewählt',regular:'Standardqualität',ready:'verkaufsbereit',held:'zurückgehalten',refitted:'nachbearbeitet','written off':'abgeschrieben','open claim':'offene Reklamation','open claims':'offene Reklamationen'
    })[m[2]]+(s.endsWith('.')?'.':'');
    if((m=s.match(/^(\d+)\/100 average$/)))return 'Durchschnitt '+m[1]+'/100';
    if((m=s.match(/^(\$[\d.,]+) (on books|credit|per frame|per feeder|each)$/)))return m[1]+' '+({'on books':'Buchwert',credit:'Guthaben','per frame':'pro Rähmchen','per feeder':'pro Fütterer',each:'pro Stück'})[m[2]];
    if((m=s.match(/^Return by (.+?) for supplier credit\.$/)))return 'Für Lieferantenguthaben bis '+t(m[1])+' zurückgeben.';
    if((m=s.match(/^(Return|Refit) (\d+) units?\?$/)))return m[2]+' '+(+m[2]===1?'Artikel':'Artikel')+(m[1]==='Return'?' zurückgeben?':' nachbearbeiten?');
    if((m=s.match(/^(Return|Refit|Expected grade|Lot|Close claim|Receipt|Replace from) (#?\d+)(\??)$/)))return ({Return:'Rückgabe',Refit:'Nachbearbeitung','Expected grade':'Erwartete Bewertung',Lot:'Charge','Close claim':'Reklamation abschließen',Receipt:'Beleg','Replace from':'Ersatz aus Charge'})[m[1]]+' '+m[2]+m[3];
    if((m=s.match(/^Refund (\$[\d.,]+)$/)))return m[1]+' erstatten';
    if((m=s.match(/^Reply by (.+)$/)))return 'Antwort bis '+t(m[1]);
    if((m=s.match(/^Lot (\d+) checked$/)))return 'Charge '+m[1]+' geprüft';
    if((m=s.match(/^Returned to (.+)$/)))return 'Zurückgegeben an '+t(m[1]);
    if((m=s.match(/^(\$[\d.,]+) supplier credit\.(.*)$/)))return m[1]+' Lieferantenguthaben.'+(m[2]?' Die mangelhaften Artikel werden aus dem Bestand entfernt. Plane eine Stunde ein.':'');
    if((m=s.match(/^(\d+) h\. Altered units lose supplier return rights\.$/)))return m[1]+' h. Veränderte Artikel können nicht beim Lieferanten zurückgegeben werden.';
    if((m=s.match(/^(\d+) (?:day|days) shipping$/)))return m[1]+(+m[1]===1?' Versandtag':' Versandtage');
    if((m=s.match(/^(\d+) expected\.(?: (\d+) tested)?$/)))return m[1]+' erwartet.'+(m[2]?' '+m[2]+' geprüft':'');
    if((m=s.match(/^(\$[\d.,]+) goods, (\$[\d.,]+) credit and \$5 freight\. Only simulated funds will be used\.$/)))return m[1]+' Warenwert, '+m[2]+' Guthaben und $5 Fracht. Es werden nur Spielgelder verwendet.';
    if((m=s.match(/^Staff can grade and repair with a cash reserve of (\$[\d.,]+)\.$/)))return 'Das Personal kann bei einer Bargeldreserve von '+m[1]+' prüfen und reparieren.';
    if((m=s.match(/^(Owner|Crew:?)$/)))return m[1]==='Owner'?'Inhaber':'Personal';
    if((m=s.match(/^(?:Owner|Crew) (Repair|Replace|Refund) #(\d+)$/)))return t(s.split(' ')[0])+' • '+t(m[1])+' #'+m[2];
    if((m=s.match(/^Claim (\d+) is overdue\. Service can still restore trust\.$/)))return 'Reklamation '+m[1]+' ist überfällig. Mit guter Betreuung lässt sich Vertrauen noch zurückgewinnen.';
    if((m=s.match(/^(Last supplier return|Customer reply due) • (lot|claim) (\d+)$/)))return (m[2]==='lot'?'Letzte Lieferantenrückgabe • Charge ':'Antwortfrist • Reklamation ')+m[3];
    if((m=s.match(/^(Warranty parts|Shop refund) (\d+)$/)))return (m[1]==='Warranty parts'?'Garantieteile ':'Ladenerstattung ')+m[2];
    if((m=s.match(/^Transfer remaining warranties for (\$[\d.,]+)\.$/)))return 'Übrige Garantien für '+m[1]+' übertragen.';
    if((m=s.match(/^One checked unit from lot #(\d+)$/)))return 'Ein geprüftes Exemplar aus Charge #'+m[1];
    if((m=s.match(/^(.+?) (#\d+)$/)))return t(m[1])+' '+m[2];
  });
})();

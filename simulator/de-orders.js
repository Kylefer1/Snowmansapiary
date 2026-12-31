/* Snowman’s Apiary · Deutsch · orders */
(() => {
  'use strict';
  const locale = globalThis.SnowmansGerman;
  if (!locale) return;
  const extra={
    "Wholesale buyers": "Großabnehmer",
    "Back to market": "Zurück zum Markt",
    "Available to ship": "Versandbereit",
    "Open tank": "Offener Tank",
    "Buyer score": "Abnehmerbewertung",
    "Stored apart": "Getrennt gelagert",
    "Awaiting payment": "Zahlung ausstehend",
    "Only the open tank is available. Sealed lots stay put until you reopen them. Scores are fictional buying terms.": "Nur der offene Tank ist verfügbar. Versiegelte Chargen bleiben unverändert, bis du sie wieder öffnest. Die Bewertungen sind fiktive Abnahmekriterien.",
    "Review stored lots": "Gelagerte Chargen prüfen",
    "Agreements": "Lieferverträge",
    "Delivery schedule and crew": "Lieferplan und Personal",
    "Use the season calendar to plan. Time stops for a pending deadline. Vacation also pauses deliveries.": "Nutze den Saisonkalender zur Planung. Bei einer anstehenden Frist stoppt die Zeit. Urlaub unterbricht ebenfalls Lieferungen.",
    "Staff can ship during a window if the open tank, cash and hours cover the order. Saturday market shifts come first. No deliveries occur outside the game.": "Das Personal kann innerhalb eines Lieferzeitraums versenden, wenn der offene Tank, Geld und Arbeitsstunden für den Auftrag ausreichen. Die Samstagsschichten auf dem Markt haben Vorrang. Es erfolgen keine Lieferungen außerhalb des Spiels.",
    "Six reputation lost per missed load. Two misses end the agreement. There is no charge for an unshipped load.": "Jede verpasste Lieferung kostet sechs Rufpunkte. Zwei Verstöße beenden den Vertrag. Für eine nicht versandte Lieferung entstehen keine Kosten.",
    "Delivery receipts": "Lieferscheine",
    "The ledger books sales when paid. Unpaid invoices count as assets. Margin excludes payroll and fixed overhead.": "Die Buchhaltung erfasst Verkäufe bei Zahlungseingang. Offene Rechnungen zählen als Vermögenswerte. Die Marge enthält keine Löhne und Fixkosten.",
    "No deliveries yet.": "Noch keine Lieferungen.",
    "County grocer": "Regionaler Lebensmittelhändler",
    "Up to one load per seven game days. A small local order earns a higher rate.": "Bis zu eine Lieferung je sieben Spieltage. Kleine regionale Bestellungen erzielen einen höheren Preis.",
    "Pounds per load": "Pfund pro Lieferung",
    "Freight": "Fracht",
    "Work hours": "Arbeitsstunden",
    "Margin": "Marge",
    "Freight and lot costs included. Paid on delivery.": "Fracht- und Chargenkosten einbezogen. Zahlung bei Lieferung.",
    "Review load": "Lieferung prüfen",
    "Co-op loading dock": "Verladerampe der Genossenschaft",
    "One load per game day. The co-op quote changes weekly. A truck raises capacity to 2,000 lb.": "Eine Lieferung pro Spieltag. Das Angebot der Genossenschaft ändert sich wöchentlich. Mit einem Lkw steigt die Kapazität auf 2.000 lb.",
    "Wheat Ridge bakery": "Bäckerei Wheat Ridge",
    "Three deliveries, 14 days apart. Each pays seven game days later.": "Drei Lieferungen im Abstand von 14 Tagen. Zahlung jeweils sieben Spieltage später.",
    "Assign a paid crew to ship automatically": "Bezahltes Personal mit dem automatischen Versand beauftragen",
    "Total commitment": "Gesamtverpflichtung",
    "Gross per load": "Bruttoerlös pro Lieferung",
    "Freight per load": "Fracht pro Lieferung",
    "Work per load": "Arbeitszeit pro Lieferung",
    "First delivery window": "Erstes Lieferfenster",
    "Allow one hour to sign. Each delivery uses the open tank.": "Eine Arbeitsstunde für die Unterzeichnung einplanen. Jede Lieferung nutzt den offenen Tank.",
    "Review agreement": "Vertrag prüfen",
    "Prairie Pantry stores": "Prairie Pantry-Filialen",
    "Four deliveries, 21 days apart. Each pays 14 game days later. Keep the trade name, packing house and truck.": "Vier Lieferungen im Abstand von 21 Tagen. Zahlung jeweils 14 Spieltage später. Der eingetragene Geschäftsname, die Abfüllstation und der Lkw müssen erhalten bleiben.",
    "Sell 12 jars at the farmers market and reach 10 reputation to open wholesale. The local buyer pays $7.05 per pound for small orders.": "Verkaufe 12 Gläser auf dem Bauernmarkt und erreiche 10 Rufpunkte, um den Großhandel freizuschalten. Der lokale Abnehmer zahlt 7,05 $ pro Pfund bei kleinen Bestellungen.",
    "Compare buyers & deliveries": "Abnehmer & Lieferbedingungen vergleichen",
    "Unpaid invoices": "Offene Rechnungen",
    "Two lots & delivery terms": "Zwei Chargen & Lieferbedingungen",
    "Completed every scheduled delivery": "Alle geplanten Lieferungen abgeschlossen",
    "Open tank honey lb": "Honig im offenen Tank (lb)",
    "Separate lots": "Getrennte Chargen",
    "Only the open tank supplies bottling and sales. Seal a lot before the next extraction to keep it separate. Reopening a lot swaps it with the current tank.": "Nur der offene Tank liefert Honig zum Abfüllen und Verkaufen. Versiegele vor dem nächsten Schleudern eine Charge, um sie getrennt zu halten. Beim Wiederöffnen einer Charge wird sie mit dem aktuellen Tank getauscht.",
    "Earlier crop": "Frühere Ernte",
    "Sealed positions": "Versiegelte Lagerplätze",
    "Open lot": "Offene Charge",
    "Open tank empty.": "Offener Tank leer.",
    "Scores are fictional buyer preferences. A failed lot stays out of sales. No real grading or food safety assessment is performed.": "Die Bewertungen stellen fiktive Abnehmerpräferenzen dar. Eine durchgefallene Charge bleibt vom Verkauf ausgeschlossen. Es erfolgt keine echte Qualitäts- oder Lebensmittelsicherheitsprüfung.",
    "Packing house sorting": "Sortierung in der Abfüllstation",
    "Pool passing lots": "Bestandene Chargen zusammenführen",
    "Separate scores below 75": "Chargen mit Bewertung unter 75 trennen",
    "Separate scores below 88": "Chargen mit Bewertung unter 88 trennen",
    "Sorting applies to future runs only. The second tank pools lower scoring lots that pass the game check.": "Die Sortierung gilt nur für künftige Schleudervorgänge. Im zweiten Tank werden niedriger bewertete Chargen gesammelt, die die Spielprüfung bestehen.",
    "Save sorting": "Sortierung speichern",
    "Sealed lot": "Versiegelte Charge",
    "Second tank": "Zweiter Tank",
    "Withheld": "Zurückgehalten",
    "Seal": "Versiegeln",
    "Discard": "Entsorgen",
    "Per load": "Pro Lieferung",
    "Completed": "Abgeschlossen",
    "Cover": "Vertretung",
    "Keeper": "Imker",
    "The delivery window has not opened.": "Das Lieferfenster ist noch nicht geöffnet.",
    "That delivery window has closed.": "Das Lieferfenster ist bereits geschlossen.",
    "Send this load": "Diese Lieferung versenden",
    "Stop cover": "Vertretung beenden",
    "Change this agreement": "Diesen Vertrag ändern",
    "One extension adds seven days. Cancellation costs four reputation.": "Eine Verlängerung bringt sieben zusätzliche Tage. Eine Kündigung kostet vier Rufpunkte.",
    "Extend • $15": "Verlängern • $15",
    "Extension used": "Verlängerung genutzt",
    "End agreement": "Vertrag beenden",
    "Lot cost": "Chargenkosten",
    "Payment due": "Zahlung fällig",
    "Paid": "Bezahlt",
    "Sign a supply agreement?": "Liefervertrag unterzeichnen?",
    "Sign agreement": "Vertrag unterzeichnen",
    "Send honey?": "Honig versenden?",
    "Send load": "Lieferung versenden",
    "This agreement is no longer active.": "Dieser Vertrag ist nicht mehr aktiv.",
    "This buyer already has an agreement.": "Mit diesem Abnehmer besteht bereits ein Vertrag.",
    "The store route requires a truck and a packing house.": "Die Filialbelieferung erfordert einen Lkw und eine Abfüllstation.",
    "Record the current trade name in the fictional registry.": "Trage den aktuellen Geschäftsnamen in das fiktive Register ein.",
    "Build 25 reputation for the store route.": "Erreiche 25 Rufpunkte für die Filialbelieferung.",
    "Hire a paid crew before delegating.": "Stelle bezahltes Personal ein, bevor du Aufgaben delegierst.",
    "Allow one work hour for the agreement.": "Plane eine Arbeitsstunde für den Vertrag ein.",
    "Sign a delivery agreement first.": "Unterzeichne zunächst einen Liefervertrag.",
    "Check the truck, packing house and recorded name.": "Überprüfe den Lkw, die Abfüllstation und den eingetragenen Geschäftsnamen.",
    "Not enough honey in the open tank.": "Nicht ausreichend Honig im offenen Tank.",
    "The open lot is below this buyer’s score.": "Die offene Charge liegt unter der Mindestbewertung dieses Abnehmers.",
    "Set aside the delivery charge first.": "Lege zunächst die Lieferkosten zurück.",
    "No free crew shift.": "Keine freie Personalschicht verfügbar.",
    "Allow time for delivery.": "Plane Zeit für die Lieferung ein.",
    "Ready to ship.": "Versandbereit.",
    "Last crew report": "Letzter Personalbericht",
    "Assign crew": "Personal beauftragen",
    "Enter a quantity within the buyer’s range.": "Gib eine Menge innerhalb des Abnahmebereichs ein.",
    "Stop crew cover?": "Personalvertretung beenden?",
    "Remaining deliveries become your responsibility.": "Die verbleibenden Lieferungen liegen in deiner Verantwortung.",
    "Take over": "Übernehmen",
    "Assign the crew?": "Personal beauftragen?",
    "End this agreement?": "Diesen Vertrag beenden?",
    "Lose four reputation. Payments for completed loads still arrive.": "Du verlierst vier Rufpunkte. Zahlungen für abgeschlossene Lieferungen gehen weiterhin ein.",
    "Cancel agreement": "Vertrag kündigen",
    "Extend once for $15?": "Einmalig für $15 verlängern?",
    "Move this deadline and all later windows back by seven game days. No extra delivery is added.": "Verschiebe diese Frist und alle späteren Lieferfenster um sieben Spieltage. Es kommt keine zusätzliche Lieferung hinzu.",
    "Extend deadline": "Frist verlängern",
    "Agreement closed": "Vertrag beendet",
    "Delivery cover starts next game day.": "Die Liefervertretung beginnt am nächsten Spieltag.",
    "Future deliveries are manual.": "Künftige Lieferungen erfolgen manuell.",
    "This agreement has already been extended.": "Dieser Vertrag wurde bereits verlängert.",
    "The current deadline and remaining deliveries move back seven game days.": "Die aktuelle Frist und die übrigen Lieferungen verschieben sich um sieben Spieltage.",
    "Agreement closed. Existing invoices still count.": "Vertrag beendet. Bestehende Rechnungen zählen weiterhin.",
    "A delivery deadline is close. Review the contract and open tank in Market.": "Eine Lieferfrist rückt näher. Prüfe den Vertrag und den offenen Tank im Markt.",
    "Finish agreements and collect outstanding invoices before retiring.": "Schließe Verträge ab und ziehe offene Rechnungen ein, bevor du in den Ruhestand gehst.",
    "Complete or cancel active supply agreements before selling.": "Erfülle oder kündige laufende Lieferverträge vor dem Verkauf.",
    "A packing house adds storage, sorting and protection against heat in the game.": "Eine Abfüllstation bietet im Spiel zusätzlichen Lagerraum, Sortierung und Hitzeschutz.",
    "Seal the current crop?": "Aktuelle Ernte versiegeln?",
    "Seal lot": "Charge versiegeln",
    "This takes one work hour.": "Das dauert eine Arbeitsstunde.",
    "That stored lot is no longer here.": "Diese gelagerte Charge ist nicht mehr vorhanden.",
    "This lot passed the game quality check.": "Diese Charge hat die Qualitätsprüfung im Spiel bestanden.",
    "A failed lot cannot be reopened for sale.": "Eine durchgefallene Charge kann nicht für den Verkauf wieder geöffnet werden.",
    "There is no open lot to seal.": "Es gibt keine offene Charge zum Versiegeln.",
    "Remove the failed open lot before using the tank.": "Entferne die durchgefallene offene Charge, bevor du den Tank nutzt.",
    "No free storage positions. Empty the open tank first.": "Keine freien Lagerplätze. Leere zuerst den offenen Tank.",
    "Not enough cash to seal this lot.": "Nicht genug Geld zum Versiegeln dieser Charge.",
    "Allow one work hour to move the honey.": "Plane eine Arbeitsstunde zum Umlagern des Honigs ein.",
    "The packing house is required for sorting.": "Für die Sortierung wird die Abfüllstation benötigt.",
    "Sorting stopped. Existing lots stay separate.": "Sortierung beendet. Bestehende Chargen bleiben getrennt.",
    "The selected lot is in the open tank.": "Die gewählte Charge befindet sich im offenen Tank.",
    "Sealed separately. Future harvests start a new lot.": "Separat versiegelt. Künftige Ernten beginnen eine neue Charge.",
    "A separate lot failed the game quality check. It cannot be sold.": "Eine getrennte Charge hat die Qualitätsprüfung im Spiel nicht bestanden. Sie darf nicht verkauft werden.",
    "Lower scoring honey is going into the second tank.": "Niedriger bewerteter Honig fließt in den zweiten Tank.",
    "Heat in the shed is reducing buyer scores. Review each lot before packing.": "Die Hitze im Schuppen senkt die Abnehmerbewertungen. Prüfe jede Charge vor dem Abfüllen.",
    "Only the open tank is discarded. Other lots stay in place.": "Nur der offene Tank wird verworfen. Andere Chargen bleiben unverändert.",
    "Withheld from sale.": "Vom Verkauf ausgeschlossen.",
    "Two buyer scores, two lots. Check the open tank in Honey house and visit Market to compare delivery terms.": "Zwei Abnehmerbewertungen, zwei Chargen. Prüfe den offenen Tank im Schleuderraum und vergleiche die Lieferbedingungen im Markt.",
    "Running a larger yard": "Einen größeren Bienenstand führen",
    "In Business desk, use Land & team to hire staff and plan mite monitoring. Open Crew desk to review observations. Select a simulated method, vary the count filter and remove any hives you want to leave alone. You always choose whether to dispatch. The filter has no real-world treatment meaning.": "Stelle in der Betriebsverwaltung unter „Land & Personal“ Mitarbeiter ein und plane die Milbenkontrolle. Öffne die Personalzentrale, um Beobachtungen zu prüfen. Wähle eine simulierte Methode, ändere den Zählfilter und entferne alle Völker, die du in Ruhe lassen möchtest. Du entscheidest immer, ob du das Personal losschickst. Der Filter hat keine Bedeutung für eine echte Behandlung.",
    "Try Two lots & delivery terms in Developer Options. Open Honey house and look at Separate lots. Only honey in the open tank goes into jars or shipments. Compare the co-op quote in Market with a supply agreement. The bakery pays seven game days after delivery. The sale appears in the cash ledger when the invoice is paid.": "Probiere „Zwei Chargen & Lieferbedingungen“ in den Entwickleroptionen aus. Öffne den Schleuderraum und sieh dir die getrennten Chargen an. Nur Honig aus dem offenen Tank kommt in Gläser oder Lieferungen. Vergleiche das Angebot der Genossenschaft im Markt mit einem Liefervertrag. Die Bäckerei zahlt sieben Spieltage nach der Lieferung. Der Verkauf erscheint im Kassenbuch, sobald die Rechnung beglichen ist.",
    "USDA • 2025 honey report": "USDA • Honigbericht 2025",
    "gives national price examples for different sales channels. The simulator’s buyers and payment delays are fictional.": "liefert nationale Preisbeispiele für verschiedene Vertriebskanäle. Die Abnehmer und Zahlungsfristen des Simulators sind fiktiv.",
    "USDA • Extracted honey standards": "USDA • Standards für geschleuderten Honig",
    "describe real grading. The game uses a separate fictional buyer score.": "beschreiben die tatsächliche Güteklassifizierung. Das Spiel verwendet eine separate fiktive Abnehmerbewertung."
  };
  for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(locale.copy,k))locale.copy[k]=v;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^(.+?) • (\d+) × (\d+) lb, (\d+) lb total\. First window (.+?) – (.+?)\. (\$[\d.,]+) per delivery, paid (\d+) game days later\. (Staff|You) .+$/)))
      return t(m[1])+' • '+m[2]+' × '+m[3]+' lb, insgesamt '+m[4]+' lb. Erstes Lieferfenster: '+t(m[5])+' bis '+t(m[6])+'. '+m[7]+' pro Lieferung, Zahlung '+m[8]+' Spieltage später. '+(m[9]==='Staff'?'Das Personal kann automatisch aus dem offenen Tank versenden und die Fracht zahlen.':'Du übernimmst alle Lieferungen.')+' Sechs Rufpunkte Verlust pro verpasster Lieferung. Zwei Verstöße beenden den Vertrag. Ein vorheriger Spielstand wird gesichert.';
    if((m=s.match(/^(.+?) • (\d+) lb · (\$[\d.,]+) gross\. (\$[\d.,]+) freight now\. (\d+) work hours?\. (?:Paid on delivery|Payment due (.+?))\. Margin after freight and lot costs • (\$[\d.,]+)\.$/)))
      return t(m[1])+' • '+m[2]+' lb · '+m[3]+' Bruttoerlös. Jetzt '+m[4]+' Frachtkosten. '+m[5]+' Arbeitsstunden. '+(m[6]?'Zahlung fällig '+t(m[6])+'.':'Zahlung bei Lieferung.')+' Marge nach Fracht- und Chargenkosten • '+m[7]+'.';
    if((m=s.match(/^(.+?) • (\d+) lb per trip\. Staff will .+$/)))return t(m[1])+' • '+m[2]+' lb pro Fahrt. Das Personal nutzt den offenen Tank und zahlt die Fracht, sobald eine Lieferung innerhalb des Zeitfensters bereitsteht.';
    if((m=s.match(/^The buyer returns (.+)\.$/)))return 'Der Abnehmer kommt zurück am '+t(m[1])+'.';
    if((m=s.match(/^Score (\d+)\+$/)))return 'Bewertung '+m[1]+'+';
    if((m=s.match(/^Freight now • (.+)$/)))return 'Fracht jetzt • '+m[1];
    if((m=s.match(/^(Agreement|Lot|Open tank|Second tank|Withheld|Sealed lot) (#\d+)(.*)$/)))return (m[1]==='Agreement'?'Vertrag':m[1]==='Lot'?'Charge':t(m[1]))+' '+m[2]+(m[3]?' '+t(m[3]):'');
    if((m=s.match(/^(.+?) • first delivery (.+?) – (.+)\.$/)))return t(m[1])+' • erste Lieferung '+t(m[2])+' bis '+t(m[3])+'.';
    if((m=s.match(/^(.+?) • (\d+) lb due by (.+)\.$/)))return t(m[1])+' • '+m[2]+' lb fällig bis '+t(m[3])+'.';
    if((m=s.match(/^(.+?) • (\d+ lb) · (\$[\d.,]+) (?:paid|due (.+?))\.$/)))return t(m[1])+' • '+m[2]+' · '+m[3]+(m[4]?' fällig '+t(m[4]):' bezahlt')+'.';
    if((m=s.match(/^(.+?) • (\d+) \/ (\d+) deliveries completed\.$/)))return t(m[1])+' • '+m[2]+' von '+m[3]+' Lieferungen abgeschlossen.';
    if((m=s.match(/^(.+?) • missed delivery\. Six reputation lost\..+$/)))return t(m[1])+' • Lieferung verpasst. Sechs Rufpunkte verloren. Prüfe Vorräte, Personal und Transport.';
    if((m=s.match(/^(.+?) • (\d+ lb) • delivery (deadline|opens)$/)))return t(m[1])+' • '+m[2]+' • '+(m[3]==='opens'?'Lieferfenster öffnet':'Lieferfrist');
    if((m=s.match(/^Invoice (#\d+) • (\$[\d.,]+) due$/)))return 'Rechnung '+m[1]+' • '+m[2]+' fällig';
    if((m=s.match(/^Payment received • (.+)$/)))return 'Zahlung erhalten • '+m[1];
    if((m=s.match(/^Buyer rescheduling • (.+)$/)))return 'Abnehmer verschiebt Termin • '+m[1];
    if((m=s.match(/^Canceled agreement (#\d+) • four reputation lost\.$/)))return 'Vertrag '+m[1]+' gekündigt • vier Rufpunkte verloren.';
    if((m=s.match(/^Bulk (delivery|sale) • (.+) (#\d+)$/)))return (m[1]==='sale'?'Großhandelsverkauf':'Großhandelslieferung')+' • '+t(m[2])+' '+m[3];
    if((m=s.match(/^(.+?) • (The open lot .+|Not enough honey .+|Set aside the delivery .+|No free crew .+|Check the truck, .+)$/)))return t(m[1])+' • '+t(m[2]);
    if((m=s.match(/^(Open|Discard) lot (#\d+)\?$/)))return 'Charge '+m[2]+(m[1]==='Open'?' öffnen?':' entsorgen?');
    if((m=s.match(/^([\d.]+ lb) will be sealed for (\$[\d.,]+)\. (.+)$/)))return m[1]+' werden für '+m[2]+' versiegelt. '+t(m[3]);
    if((m=s.match(/^([\d.]+ lb) will be available for packing and deliveries\. (.+)$/)))return m[1]+' stehen zum Abfüllen und Liefern bereit. '+t(m[2]);
    if((m=s.match(/^([\d.]+ lb) will be recorded as waste\..+$/)))return m[1]+' werden als Verlust verbucht. Andere Chargen bleiben erhalten.';
    if((m=s.match(/^(\$[\d.,]+) in lot costs$/)))return m[1]+' Chargenkosten';
    if((m=s.match(/^(\d+) runs?$/)))return m[1]+(m[1]==='1'?' Schleudervorgang':' Schleudervorgänge');
    if((m=s.match(/^Last run • (.+?) → (.+)$/)))return 'Letztes Schleudern • '+m[1]+' → '+t(m[2]);
    if((m=s.match(/^Storage & seals • lot (#\d+)$/)))return 'Lagerung & Dichtungen • Charge '+m[1];
    if((m=s.match(/^Reopened lot (#\d+) for sale or bottling\.$/)))return 'Charge '+m[1]+' zum Verkauf oder Abfüllen wieder geöffnet.';
    if((m=s.match(/^Future runs below (\d+) go to the second tank\.$/)))return 'Künftige Schleudervorgänge unter '+m[1]+' landen im zweiten Tank.';
    if((m=s.match(/^(.+?) • ([\d.]+ lb) • (\$[\d.,]+) storage\.$/)))return t(m[1])+' • '+m[2]+' • Lagerung für '+m[3]+'.';
    if((m=s.match(/^Removed lot (#\d+) • ([\d.]+ lb) withheld, (\$[\d.,]+) of costs written off\.$/)))return 'Charge '+m[1]+' entfernt • '+m[2]+' zurückgehalten, '+m[3]+' Kosten abgeschrieben.';
    if((m=s.match(/^Open lot removed from sale • ([\d.]+ lb) recorded as waste\.$/)))return 'Offene Charge vom Verkauf ausgeschlossen • '+m[1]+' als Verlust verbucht.';
  });
})();

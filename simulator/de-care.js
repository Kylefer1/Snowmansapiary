// German localization for care — simulator UI.
(()=>{
  "use strict";
  const locale=globalThis.SnowmansGerman;
  if(!locale)return;
  Object.assign(locale.copy,{
  "Crew desk": "Teamzentrale",
  "Crew": "Team",
  "Select a living colony first.": "Wähle zuerst ein lebendes Bienenvolk aus.",
  "Wait for the brood review before starting management.": "Warte auf die Brutkontrolle, bevor du mit der Maßnahme beginnst.",
  "Sample again after the active management window ends.": "Nimm nach Ablauf des Maßnahmenzeitraums eine weitere Probe.",
  "Positive counts to review": "Positive Befunde zur Überprüfung",
  "Review after management": "Kontrolle nach Maßnahme",
  "Old samples": "Alte Proben",
  "No sample on record": "Keine Probe erfasst",
  "In progress": "In Bearbeitung",
  "Movement hold": "Verbringungssperre",
  "No mites counted": "Keine Milben gezählt",
  "Vacant equipment": "Unbesetzte Ausrüstung",
  "Review sampled hives": "Beprobte Völker prüfen",
  "Review your selection of colonies.": "Überprüfe deine Auswahl an Völkern.",
  "The list of eligible hives changed. Review it again.": "Die Liste geeigneter Völker hat sich geändert. Prüfe sie erneut.",
  "The route changed. Review it again.": "Die Route hat sich geändert. Prüfe sie erneut.",
  "No eligible stops for this job today.": "Heute gibt es keine geeigneten Stopps für diese Aufgabe.",
  "Not enough unused crew hours.": "Es stehen nicht genügend Arbeitsstunden des Teams zur Verfügung.",
  "Choose at least one hive for the route.": "Wähle mindestens ein Volk für die Route aus.",
  "The route exceeds the available cash. Replan with fewer stops.": "Die Route übersteigt das verfügbare Geld. Plane mit weniger Stopps.",
  "Review queue": "Warteschlange für Kontrollen",
  "No hives on this property.": "Auf diesem Grundstück stehen keine Bienenstöcke.",
  "Oldest records first": "Älteste Protokolle zuerst",
  "Showing the first 12 records.": "Die ersten zwölf Protokolle werden angezeigt.",
  "Monitor without intervening, or review positive samples. Once work ends, use Mite monitoring for a fresh check.": "Kontrolliere ohne Eingriff oder überprüfe positive Proben. Nutze nach Abschluss der Arbeit die Milbenkontrolle für eine neue Überprüfung.",
  "Plan monitoring or hire staff": "Kontrollen planen oder Personal einstellen",
  "Choose an option": "Wähle eine Option",
  "Follow up on samples": "Proben nachverfolgen",
  "A count alone cannot tell you when to act in a real hive. These filters only plan visits in the game. No automatic treatments.": "Ein Zählergebnis allein sagt nicht, wann in einem echten Bienenstock eingegriffen werden sollte. Diese Filter planen nur Besuche im Spiel. Es erfolgen keine automatischen Behandlungen.",
  "Simulated management": "Simulierte Maßnahme",
  "Minimum count per 300": "Mindestanzahl pro 300",
  "Review unused positive samples up to 16 game days old, starting with the oldest. Changing a filter rebuilds the selection.": "Prüfe noch nicht ausgewertete positive Proben, die höchstens 16 Spieltage alt sind, beginnend mit den ältesten. Eine Filteränderung erstellt die Auswahl neu.",
  "Review dispatch": "Einsatz prüfen",
  "Unavailable for this option": "Für diese Option nicht verfügbar",
  "Selected colonies": "Ausgewählte Völker",
  "Sample history": "Probenhistorie",
  "Count filter": "Zählwertfilter",
  "Management recorded": "Maßnahme erfasst",
  "Taken during management": "Während einer Maßnahme entnommen",
  "Change from previous sample": "Änderung gegenüber vorheriger Probe",
  "Each count is a noisy estimate from one simulated sample. A change can have several causes.": "Jeder Zählwert ist eine ungenaue Schätzung aus einer simulierten Probe. Eine Änderung kann mehrere Ursachen haben.",
  "Route receipts": "Routenbelege",
  "The last twelve dispatches will appear here.": "Hier erscheinen die letzten zwölf Einsätze.",
  "Visits": "Besuche",
  "Harvest": "Ernte",
  "Crew hours": "Teamstunden",
  "Keeper hours": "Imkerstunden",
  "Travel": "Anfahrt",
  "Supplies": "Material",
  "Sample follow-up & route receipts": "Probennachverfolgung und Routenbelege",
  "Export schema": "Exportschema",
  "Unknown previous version.": "Unbekannte vorherige Version.",
  "Only the selected hives will be visited. A new sample is needed after the window.": "Nur die ausgewählten Völker werden besucht. Nach dem Zeitraum ist eine neue Probe erforderlich."
});
  locale.rules.unshift((s,t)=>{
let m;
if((m=s.match(/^(\d+) × (.+)$/)))return m[1]+' × '+t(m[2]);
if((m=s.match(/^(\d+) eligible colonies$/)))return m[1]+(m[1]==='1'?' geeignetes Volk':' geeignete Völker');
if((m=s.match(/^(.+?) • (\$[\d.,]+) per hive\. (.+?) (Laying pauses|Harvest on hold) for (\d+) game days?\.(.*)$/)))return t(m[1])+' • '+m[2]+' pro Volk. '+t(m[3])+' '+(m[4]==='Laying pauses'?'Eiablage pausiert':'Ernte ausgesetzt')+' für '+m[5]+' Spieltage.'+(m[6]?' '+t(m[6]):'');
if((m=s.match(/^(.*?) • ((?:Sun|Mon|Tue|Wed|Thu|Fri|Sat), [A-Z][a-z]+ \d+, \d{4})\. (.+)$/)))return t(m[1])+' • '+t(m[2])+'. '+t(m[3]);
if((m=s.match(/^(\d+) visits? • (\d+) crew hours? • (\$[\d.,]+) including travel\.(.*)$/)))return m[1]+(m[1]==='1'?' Besuch':' Besuche')+' • '+m[2]+(m[2]==='1'?' Teamstunde':' Teamstunden')+' • '+m[3]+' inklusive Anfahrt.'+(m[4]?' '+t(m[4]):'');
if((m=s.match(/^Expected extraction (\d+) lb\.$/)))return 'Voraussichtliche Schleuderernte: '+m[1]+' lb.';
});
})();

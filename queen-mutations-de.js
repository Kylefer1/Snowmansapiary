/* After the Bloom • Queen of the Meadow 2.1 | German. Loaded after the base game dictionary. */
(()=>{
  'use strict';
  const locale=globalThis.SnowmansGerman;
  if(!locale)return;
  const additions={
  "Mutation arenas & upgrades": "Arenen & Mutationen",
  "View permanent mutations": "Dauerhafte Mutationen anzeigen",
  "Locked": "Gesperrt",
  "READY · Open a boss chest.": "BEREIT · Öffne eine Bosstruhe.",
  "Combine both fusions in a boss chest in Crownfall or a mutation arena.": "Kombiniere beide Fusionen mit einer Bosstruhe in der Kronenfall-Arena oder einer Mutationsarena.",
  "In Crownfall and the three mutation arenas, open a boss chest while you have both fusions to forge a super weapon.": "Öffne in der Kronenfall-Arena und den drei Mutationsarenen eine Bosstruhe, sobald du beide Fusionen hast. So schmiedest du eine Superwaffe.",
  "Blood Lacewing": "Blutflorfliege",
  "Darts across your path in a red zigzag. Change direction before the pack closes.": "Die roten Schwärme kreuzen deinen Weg im Zickzack. Wechsle die Richtung, bevor sie dich umzingeln.",
  "Thorn Weevil": "Dornrüssler",
  "Its shell absorbs a full health bar of damage. Get clear when it breaks. The shell sprays acid in four directions.": "Sein Panzer hält so viel aus wie ein voller Lebensbalken. Halte Abstand, wenn er bricht und Säure in vier Richtungen spritzt.",
  "Bloodmoon Moth": "Blutmondfalter",
  "Marks the ground under you. Leave the solid pink circle before the white rim closes.": "Markiert den Boden unter dir. Verlasse die rosa Fläche, bevor sich der weiße Rand schließt.",
  "Rimebreaker": "Eisbrecher",
  "A plated beetle that fractures the ground. Step sideways out of the blue strip before it splits.": "Dieser gepanzerte Käfer lässt den Boden aufbrechen. Weiche seitlich aus dem blauen Streifen aus, bevor er reißt.",
  "Eclipse Matriarch": "Finsternismatriarchin",
  "Spits acid and scorches a ring. Stay in the open center or escape past the outer edge.": "Spuckt Säure und brennt einen Ring in den Boden. Bleib in der freien Mitte oder flieh über den äußeren Rand.",
  "Bloodmoon Hollow": "Blutmondsenke",
  "Red lacewings hunt in packs. Keep moving out of the moths’ marked circles.": "Rote Florfliegen jagen im Schwarm. Weiche den markierten Kreisen der Falter aus.",
  "The Glass Burrow": "Der Glasbau",
  "Armored weevils burst into acid. Dodge the fracture lines while the moths hunt you.": "Gepanzerte Rüssler verspritzen Säure. Weiche den Rissen aus, während die Falter dich jagen.",
  "Eclipse Throne": "Thron der Finsternis",
  "All three broods attack together. Hold the center of the hollow rings or get outside them.": "Alle drei Schwärme greifen gemeinsam an. Bleib in der freien Mitte oder außerhalb der Ringe.",
  "Hornet Allegiance": "Hornissenbund",
  "Your guard volleys become homing hornets with triple damage and three extra strikes. Crown Hornets below 15% health switch sides and send out a loyal flight. Mutant bosses resist taming.": "Deine Wächterinnen werden zu zielsuchenden Hornissen mit dreifachem Schaden und drei weiteren Treffern. Kronenhornissen unter 15 % Leben wechseln die Seite und schicken Verstärkung. Mutierte Bosse bleiben feindlich.",
  "Glacier Heart": "Gletscherherz",
  "Every snowball volley adds seven ice blades. Each blade tears through six targets for 190 damage and deals triple damage to armor.": "Jede Schneeballsalve feuert sieben Eisklingen ab. Jede durchschlägt sechs Ziele, verursacht 190 Schaden und trifft Panzer dreifach.",
  "Pheromone Pulse": "Pheromonwelle",
  "Royal Call and Blizzard also clear incoming acid and stun every enemy already in the arena for 10 seconds. Mutant bosses recover after 2 seconds. New arrivals can still attack.": "Königlicher Ruf und Schneesturm beseitigen fliegende Säure und betäuben alle anwesenden Gegner 10 Sekunden lang. Mutierte Bosse erholen sich nach 2 Sekunden. Neu eintreffende Gegner greifen weiter an.",
  "Amber Carapace": "Bernsteinpanzer",
  "A golden shield absorbs one hit, then shatters for 480 damage nearby. It grows back after 24 seconds.": "Ein goldener Schild fängt einen Treffer ab und zerspringt. Gegner in der Nähe erleiden 480 Schaden. Nach 24 Sekunden wächst der Schild nach.",
  "Survive five campaign stages and unlock three mutation arenas. Earn beeswax, tame hornets and fight as the Queen Bee or Snowman.": "Überlebe fünf Stufen und schalte drei Mutationsarenen frei. Sammle Bienenwachs, zähme Hornissen und kämpfe als Königin oder Schneemann.",
  "ENDGAME · AFTER THE BLOOM": "ENDSPIEL · NACH DER BLÜTE",
  "Mutation arenas": "Mutationsarenen",
  "Clear The Last Apiary to enter": "Schließe „Der letzte Bienenstand“ ab",
  "All three arenas cleared": "Alle drei Arenen geschafft",
  "← Back": "← Zurück",
  "Arenas": "Arenen",
  "Mutations": "Mutationen",
  "After the Bloom": "Nach der Blüte",
  "Survive the waves. Break both shields by hunting the gold-marked wardens. Defeat the last boss and clear the field.": "Überlebe die Wellen. Besiege die goldmarkierten Wächter, um beide Schilde zu brechen. Besiege den Endboss und alle übrigen Gegner.",
  "This older record shows wave 45 without a clear. Win The Last Apiary again to open the first arena.": "Dieser ältere Spielstand zeigt Welle 45 ohne bestätigten Sieg. Gewinne in „Der letzte Bienenstand“, um die erste Arena zu öffnen.",
  "CLEARED": "GESCHAFFT",
  "OPEN": "OFFEN",
  "LOCKED": "GESPERRT",
  "Waves": "Wellen",
  "Base wax": "Grundwachs",
  "Per mutant boss": "Je mutiertem Boss",
  "Clear bonus": "Siegbonus",
  "Replay arena": "Erneut spielen",
  "Enter arena": "Arena betreten",
  "Start with a rank-five main weapon, rank-three fusion partner and rank-two Nectar Reach. Boss chests can forge super weapons. You keep all earned wax after a loss.": "Du beginnst mit der Hauptwaffe auf Rang 5, der passenden Fusionswaffe auf Rang 3 und Nektarreichweite auf Rang 2. Aus Bosstruhen kannst du Superwaffen schmieden. Auch nach einer Niederlage behältst du dein Wachs.",
  "Permanent in every campaign stage and mutation arena. No weapon slot needed. Shared traits work for both defenders.": "Dauerhaft in allen Kampagnenstufen und Mutationsarenen. Kein Waffenplatz nötig. Gemeinsame Merkmale gelten für beide Figuren.",
  "Both defenders": "Beide Figuren",
  "Active": "Aktiv",
  "Save more wax": "Wachs ansparen",
  "Unlock mutation": "Freischalten",
  "Permanent mutation": "Dauerhafte Mutation",
  "Mutation active. It will carry into your next run.": "Mutation aktiv. Sie wirkt ab deiner nächsten Runde.",
  "Purchase could not be saved. No beeswax spent.": "Kauf konnte nicht gespeichert werden. Kein Wachs ausgegeben.",
  "Break the shield · Defeat the gold wardens": "Brich den Schild · Besiege die goldenen Wächter",
  "Shield down · Attack the boss": "Schild weg · Greif den Boss an",
  "Finish the remaining enemies": "Besiege die übrigen Gegner",
  "Final battle": "Endkampf",
  "Final boss health": "Leben des Endbosses",
  "Pheromone Pulse · Swarm stunned": "Pheromonwelle · Schwarm betäubt",
  "A Crown Hornet joined your guard": "Eine Kronenhornisse schließt sich deiner Wache an",
  "Amber shield absorbed the hit": "Bernsteinpanzer hat den Treffer abgefangen",
  "Mutation treasure": "Mutationsschatz",
  "Leave the circle": "Verlasse den Kreis",
  "Sidestep the fracture": "Weiche dem Riss seitlich aus",
  "Stay inside the eye or outside the ring": "Bleib in der Mitte oder außerhalb des Rings",
  "Warden": "Wächter",
  "Cancel": "Abbrechen"
};
  for(const [key,value] of Object.entries(additions))if(!Object.hasOwn(locale.copy,key))locale.copy[key]=value;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^LOCKED · Beat (The Last Apiary|Bloodmoon Hollow|The Glass Burrow) to unlock$/)))return 'GESPERRT · Schließe „'+t(m[1])+'“ ab';
    if((m=s.match(/^Boss chest · Replaces (.+)$/)))return 'Bosstruhe · Ersetzt '+t(m[1]);
    if((m=s.match(/^(.+) · Open a boss chest$/)))return t(m[1])+' · Öffne eine Bosstruhe';
    if((m=s.match(/^(\d+) more beeswax$/)))return 'Noch '+m[1]+' Bienenwachs';
    if((m=s.match(/^(\d+) mutant boss(?:es)? defeated$/)))return 'Besiegte Mutantenbosse · '+m[1];
    if((m=s.match(/^Wave (\d+) · (.+)$/)))return 'Welle '+m[1]+' · '+t(m[2]);
    if((m=s.match(/^BEESWAX · (\d+) → (\d+)$/)))return 'BIENENWACHS · '+m[1]+' → '+m[2];
    if((m=s.match(/^(.+) · (\d+ mutant boss(?:es)? defeated)$/)))return t(m[1])+' · '+t(m[2]);
    if((m=s.match(/^(Pheromone Pulse|Amber Carapace) · (\d+)s$/)))return t(m[1])+' · '+m[2]+' s';
  });
})();

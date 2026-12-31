/* After the Bloom • Queen of the Meadow 2.1 | Spanish. Loaded after the base game dictionary. */
(()=>{
  'use strict';
  const locale=globalThis.SnowmansSpanish;
  if(!locale)return;
  const additions={
  "Mutation arenas & upgrades": "Arenas y mutaciones",
  "View permanent mutations": "Ver mutaciones permanentes",
  "Locked": "Bloqueada",
  "READY · Open a boss chest.": "LISTAS · Abre un cofre de jefe.",
  "Combine both fusions in a boss chest in Crownfall or a mutation arena.": "Combina ambas fusiones en un cofre de jefe en la Arena de la corona caída o en una arena mutante.",
  "In Crownfall and the three mutation arenas, open a boss chest while you have both fusions to forge a super weapon.": "En la Arena de la corona caída y las tres arenas mutantes, abre un cofre de jefe cuando tengas ambas fusiones para forjar una superarma.",
  "Blood Lacewing": "Crisopa de sangre",
  "Darts across your path in a red zigzag. Change direction before the pack closes.": "Vuela en zigzag con su enjambre rojo. Cambia de rumbo antes de que te rodeen.",
  "Thorn Weevil": "Gorgojo espinoso",
  "Its shell absorbs a full health bar of damage. Get clear when it breaks. The shell sprays acid in four directions.": "Su coraza absorbe el equivalente a una barra de salud. Apártate cuando se rompa. Lanza ácido en cuatro direcciones.",
  "Bloodmoon Moth": "Polilla de la luna roja",
  "Marks the ground under you. Leave the solid pink circle before the white rim closes.": "Marca el suelo a tus pies. Sal del círculo rosa antes de que se cierre el borde blanco.",
  "Rimebreaker": "Rompehielos",
  "A plated beetle that fractures the ground. Step sideways out of the blue strip before it splits.": "Este escarabajo acorazado agrieta el suelo. Sal de la franja azul por un lado antes de que se abra.",
  "Eclipse Matriarch": "Matriarca del eclipse",
  "Spits acid and scorches a ring. Stay in the open center or escape past the outer edge.": "Escupe ácido y quema el suelo en forma de anillo. Quédate en el centro vacío o sal del anillo.",
  "Bloodmoon Hollow": "Hondonada de la luna roja",
  "Red lacewings hunt in packs. Keep moving out of the moths’ marked circles.": "Las crisopas rojas cazan en grupo. Esquiva los círculos que marcan las polillas.",
  "The Glass Burrow": "La madriguera de cristal",
  "Armored weevils burst into acid. Dodge the fracture lines while the moths hunt you.": "Los gorgojos lanzan ácido al perder la coraza. Esquiva las grietas mientras te persiguen las polillas.",
  "Eclipse Throne": "Trono del eclipse",
  "All three broods attack together. Hold the center of the hollow rings or get outside them.": "Las tres crías atacan juntas. Quédate en el centro de los anillos o sal de ellos.",
  "Hornet Allegiance": "Alianza de avispones",
  "Your guard volleys become homing hornets with triple damage and three extra strikes. Crown Hornets below 15% health switch sides and send out a loyal flight. Mutant bosses resist taming.": "Tus guardianas se convierten en avispones que persiguen a su presa, infligen el triple de daño y atacan tres veces más. Los avispones de la corona con menos del 15 % de salud cambian de bando y envían refuerzos. Los jefes mutantes resisten.",
  "Glacier Heart": "Corazón de glaciar",
  "Every snowball volley adds seven ice blades. Each blade tears through six targets for 190 damage and deals triple damage to armor.": "Cada ráfaga de bolas de nieve lanza siete cuchillas de hielo. Cada una atraviesa seis enemigos, inflige 190 de daño y hace el triple de daño a las corazas.",
  "Pheromone Pulse": "Pulso de feromonas",
  "Royal Call and Blizzard also clear incoming acid and stun every enemy already in the arena for 10 seconds. Mutant bosses recover after 2 seconds. New arrivals can still attack.": "El Llamado real y la Ventisca también eliminan el ácido en vuelo y aturden a todos los enemigos presentes durante 10 segundos. Los jefes mutantes se recuperan en 2 segundos. Los recién llegados pueden atacar.",
  "Amber Carapace": "Caparazón de ámbar",
  "A golden shield absorbs one hit, then shatters for 480 damage nearby. It grows back after 24 seconds.": "Un escudo dorado absorbe un golpe y estalla. Inflige 480 de daño a los enemigos cercanos y se regenera en 24 segundos.",
  "Survive five campaign stages and unlock three mutation arenas. Earn beeswax, tame hornets and fight as the Queen Bee or Snowman.": "Sobrevive a cinco etapas y desbloquea tres arenas mutantes. Gana cera, doma avispones y lucha como la Reina o el Muñeco de nieve.",
  "ENDGAME · AFTER THE BLOOM": "DESAFÍO FINAL · TRAS LA FLORACIÓN",
  "Mutation arenas": "Arenas mutantes",
  "Clear The Last Apiary to enter": "Supera El último apiario para entrar",
  "All three arenas cleared": "Superaste las tres arenas",
  "← Back": "← Volver",
  "Arenas": "Arenas",
  "Mutations": "Mutaciones",
  "After the Bloom": "Tras la floración",
  "Survive the waves. Break both shields by hunting the gold-marked wardens. Defeat the last boss and clear the field.": "Sobrevive a las oleadas. Para romper cada escudo, derrota a los custodios marcados en dorado. Vence al jefe final y acaba con los demás enemigos.",
  "This older record shows wave 45 without a clear. Win The Last Apiary again to open the first arena.": "Esta partida antigua llegó a la oleada 45, pero no registró una victoria. Gana en El último apiario para abrir la primera arena.",
  "CLEARED": "SUPERADA",
  "OPEN": "ABIERTA",
  "LOCKED": "BLOQUEADA",
  "Waves": "Oleadas",
  "Base wax": "Cera base",
  "Per mutant boss": "Por jefe mutante",
  "Clear bonus": "Por victoria",
  "Replay arena": "Volver a jugar",
  "Enter arena": "Entrar",
  "Start with a rank-five main weapon, rank-three fusion partner and rank-two Nectar Reach. Boss chests can forge super weapons. You keep all earned wax after a loss.": "Empiezas con tu arma al nivel 5, su pareja de fusión al 3 y Alcance del néctar al 2. Los cofres de los jefes permiten forjar superarmas. Conservas la cera aunque pierdas.",
  "Permanent in every campaign stage and mutation arena. No weapon slot needed. Shared traits work for both defenders.": "Permanentes en toda la campaña y las arenas. No ocupan espacios de armas. Los rasgos compartidos sirven para ambos personajes.",
  "Both defenders": "Ambos personajes",
  "Active": "Activa",
  "Save more wax": "Ahorra más cera",
  "Unlock mutation": "Desbloquear",
  "Permanent mutation": "Mutación permanente",
  "Mutation active. It will carry into your next run.": "Mutación activa. Se aplicará en tu próxima partida.",
  "Purchase could not be saved. No beeswax spent.": "No se pudo guardar la compra. Conservas toda tu cera.",
  "Break the shield · Defeat the gold wardens": "Rompe el escudo · Vence a los custodios dorados",
  "Shield down · Attack the boss": "Sin escudo · Ataca al jefe",
  "Finish the remaining enemies": "Elimina a los enemigos que quedan",
  "Final battle": "Batalla final",
  "Final boss health": "Salud del jefe final",
  "Pheromone Pulse · Swarm stunned": "Pulso de feromonas · Enjambre aturdido",
  "A Crown Hornet joined your guard": "Un avispón de la corona se unió a tu guardia",
  "Amber shield absorbed the hit": "El escudo de ámbar absorbió el golpe",
  "Mutation treasure": "Tesoro mutante",
  "Leave the circle": "Sal del círculo",
  "Sidestep the fracture": "Esquiva la grieta",
  "Stay inside the eye or outside the ring": "Ve al centro o sal del anillo",
  "Warden": "Custodio",
  "Cancel": "Cancelar"
};
  for(const [key,value] of Object.entries(additions))if(!Object.hasOwn(locale.copy,key))locale.copy[key]=value;
  locale.rules.unshift((s,t)=>{
    let m;
    if((m=s.match(/^Boss chest · Replaces (.+)$/)))return 'Cofre de jefe · Reemplaza '+t(m[1]);
    if((m=s.match(/^(.+) · Open a boss chest$/)))return t(m[1])+' · Abre un cofre de jefe';
    if((m=s.match(/^(\d+) more beeswax$/)))return 'Faltan '+m[1]+' de cera';
    if((m=s.match(/^(\d+) mutant boss(?:es)? defeated$/)))return 'Jefes mutantes derrotados · '+m[1];
    if((m=s.match(/^Wave (\d+) · (.+)$/)))return 'Oleada '+m[1]+' · '+t(m[2]);
    if((m=s.match(/^BEESWAX · (\d+) → (\d+)$/)))return 'CERA · '+m[1]+' → '+m[2];
    if((m=s.match(/^(.+) · (\d+ mutant boss(?:es)? defeated)$/)))return t(m[1])+' · '+t(m[2]);
    if((m=s.match(/^(Pheromone Pulse|Amber Carapace) · (\d+)s$/)))return t(m[1])+' · '+m[2]+' s';
  });
})();

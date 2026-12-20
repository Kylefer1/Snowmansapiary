/* Inside the Hive · field observations and self checks · Kyle Fer */
export const layers=[
 ['Outer cover','The metal roof hangs over the edges of the boxes. Rain runs off the rim instead of soaking into the wood underneath.','Lift the outer cover first. Look for the second cover tucked inside.'],
 ['Inner cover','This thin board separates the hive from the metal roof. The bees can use the hole in the middle as a passage.','Bees sometimes seal the edges with propolis, a sticky material they make from plant resins.'],
 ['Honey super','This shallow box holds frames of comb. During a nectar flow, workers carry nectar up here and turn it into honey.','A full box of honey is heavy. A shallow super is easier for a beekeeper to lift.'],
 ['Queen excluder','Workers can fit between these wires. A laying queen is usually too large, so she stays with the brood below.','This grate helps keep brood out of the honey super. Some beekeepers leave it out.'],
 ['Brood box','The colony raises its young here. Eggs, growing larvae and capped brood often share a frame with pollen and honey.','The eight wooden bars across the top are part of eight separate frames.'],
 ['Bottom board','The floor projects past the front of the hive to form a landing board. Look just above it for the narrow entrance.','The stand underneath keeps the hive up off the ground.']
];
// Example lengths in millimeters. Body lengths exclude legs and antennae.
export const examples=[
  {name:'Worker',mm:13,range:'11 to 15',tip:'Look for a smaller, compact body. This worker is carrying two orange loads of pollen.'},
  {name:'Queen',mm:18,range:'15 to 20',tip:'Follow the abdomen beyond the ends of her wings. A laying queen often has the longest body.'},
  {name:'Drone',mm:16,range:'15 to 17',tip:'The drone has a broad body and unusually large eyes. His blunt abdomen helps distinguish him from the queen.'}
];
export const life=[
 [1,'Egg','An egg','Look at the far end of the cell. The queen laid one tiny white egg there. Over about three days it tips over and hatches.','The wax cell is cut open along one side so you can see inside.'],
 [4,'Larva','A growing larva','The little white curl is a larva. Nurse bees visit the open cell to feed it. By the end of this stage the larva fills much of the space.','Try moving the day slider from 4 to 8. Notice how much the larva grows before the cell is sealed.'],
 [9,'Capping','Under a wax cap','Around day nine, workers seal the cell with wax. Inside, the larva stretches out and spins a fine cocoon.','A cap tells you the cell is sealed. A young bee still has a lot of growing to do underneath.'],
 [12,'Pupa','Taking shape','The young bee now has a head, legs and developing wings. The eyes darken first, then the rest of the body takes on its adult colors.','Drag the slider toward day 20 and watch the eyes and body change. The timing in this model is approximate.'],
 [21,'Adult','A worker emerges','About three weeks after the egg was laid, the new worker chews an opening in the wax cap and climbs out.','This worker can start by cleaning cells, leaving space for the next generation.']
];
export function stageForDay(day){
  return life.reduce((stage,entry,i)=>day>=entry[0]?i:stage,0);
}
export const clues=[
 'A single, fine white line sits at the bottom of each open cell.',
 'Look for a pearly white curl tucked inside an open cell.',
 'A group of slightly domed, tan lids covers the middle of the frame.',
 'Several open cells contain tightly packed granules in shades of orange and gold.',
 'Pale, sealed cells form an arc along the top of the comb.'
];
export function newQuiz(rng=Math.random){
  const order=clues.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  return {order,index:0,guess:null,score:0,finished:false};
}
export function answer(q,i){
  if(q.guess!==null||q.finished||!q.order.includes(i))return;
  q.guess=i;
  if(i===q.order[q.index])q.score++;
}
export function nextCell(q){
  if(q.guess===null||q.finished)return;
  if(q.index+1===q.order.length)q.finished=true;
  else {q.index++;q.guess=null;}
}

// Specimen indices 0–7 are shared with earlier visit records. Indices 9–14
// represent the actual cell category at a tap, not an age measurement.
export const droneCard={
  name:'Drone honey bee',size:'Male • about 15 mm in this model',
  features:'Large meeting eyes · broad abdomen · no sting',
  body:'Drones mate with queens. They do not gather pollen. A few on a spring comb are ordinary. Their presence alone tells you little about the queen.',
  scale:5,span:22
};
export const queenCard={
  name:'Queen cup or cell',size:'Illustrative queen structure',
  features:'Broad base · downward opening',
  body:'A queen cup may stay empty. A developed queen cell can be associated with swarming, replacement of a failing queen or sudden queen loss. Check timing, crowding and recent brood as well as location.',
  scale:5,span:24
};
export const cellNames=['Fresh egg','Curled larva','Capped brood','Pollen stores','Capped honey','Empty cell'];
export const cellInfo=[
  'A tiny upright egg suggests recent laying. It cannot confirm that a queen is still present.',
  'A nurse feeds a growing larva here. Look for a pale, curved body in the open cell.',
  'This rounded tan cap covers developing brood. Its contents and age are hidden. Compare the surrounding pattern.',
  'Workers pack pollen into cells. It helps supply the colony with protein for rearing brood.',
  'A wax lid seals the honey. A pale patch can be part of the colony’s own reserve. Look at the whole hive before taking surplus.',
  'A dark opening can be newly vacated, unused, or part of a patchy brood pattern. One gap is inconclusive.'
];
export const cellCards=cellNames.map((name,i)=>({
  name,body:cellInfo[i],size:'Representative worker cell • about 5.3 mm across',
  features:['Egg at the base','Open brood','Wax over brood','Packed grains','Light wax over stores','Open wax walls'][i],
  scale:2,span:12
}));
export const studyDays=[
  [1,'Egg','A worker egg is attached at the base. Its angle changes before the larva hatches.'],
  [6,'Feeding larva','A curled larva grows on food brought by nurses. The cell is still open.'],
  [10,'Sealed larva','The cap is in place. The larva stretches out before changing into a pupa.'],
  [16,'Pupa','The eyes darken as the head, legs and wing buds become more distinct beneath the cap.'],
  [21,'Emergence','A young worker opens the cap and joins the adults. This schedule is an example. Queens and drones develop on different timelines.']
];
export const cutawayDefault=[0,1,3];
export const isBee=n=>n===3||n===4||n===8;
export const isCell=n=>n>=9&&n<=14;
const beeParts=[
  ['Compound eye','Many tiny facets make up one large eye. Look for the separate simple eyes on the crown.'],
  ['Antenna','The two jointed antennae gather chemical and touch cues.'],
  ['Wing pairs','Each side has a larger forewing and a smaller hindwing attached to the thorax.'],
  ['Hind leg','A worker packs pollen onto the outer face of each hind leg. Queens and drones lack these baskets.'],
  ['Thorax','The legs and wings meet here. Powerful muscles drive flight.'],
  ['Abdomen','Flexible plates overlap. The narrow waist connects this section to the thorax.']
];
export function studyParts(index,cases){
  if(index<3)return cases[index].parts;
  if(isBee(index)){
    const parts=beeParts.slice();
    if(index===4)parts[5]=['Long abdomen','A laying queen’s long tapered abdomen often extends well beyond her folded wing tips.'];
    if(index===8){
      parts[0]=['Meeting eyes','These two large compound eyes touch at the crown. Turn the head toward you to see them.'];
      parts[5]=['Blunt abdomen','A drone is wide and blunt at the rear. Unlike the females, he has no sting.'];
    }
    if(index===3)parts[3]=['Pollen basket','A worker’s pollen basket, or corbicula, lies on the outer face of the hind tibia. This forager is an example.'];
    return parts;
  }
  if(index===5)return [
    ['Front eyes','The two largest eyes resolve fine detail. Their lenses stay fixed while the retinas can move inside the head.',.93,.75,4.27],
    ['Palps','The little mittens are pedipalps. They help sense and handle prey. They are separate from the eight legs.',1.31,-.87,4.3],
    ['Walking legs','Count four pairs. In a jump, the third and fourth pairs can help push off. Their roles vary by species.',4.62,1.4,2.25],
    ['Side eyes','There are eight eyes in all. The front lateral pair helps detect moving targets. The pin marks a smaller eye farther back.',2.21,1.52,.45],
    ['Chelicerae','These paired mouthparts bear fangs. Some bold jumpers show a green sheen here. Color alone cannot identify the species.',.47,-.49,3.95],
    ['Spinnerets','Silk leaves the spinnerets near the rear. A jumper can use it for a safety line or a shelter without weaving a prey trap.',.37,-.36,-5.03],
    ['Abdomen','A narrow waist connects the abdomen to the front body. The pale markings on this model suggest one regional pattern.',0,1.8,-2.22]
  ];
  if(index===7)return [
    ['Eye','Large eyes occupy much of the fly’s head.',.66,.26,2.81],
    ['One wing pair','Compare the fly’s two flight wings with a bee’s four.',1.86,1.02,-1.71],
    ['Six legs','Like bees, flies are insects. Count three pairs of legs on the thorax.',1.94,-1.16,.31]
  ];
  if(index===6)return [
    ['Base','A queen structure hangs down from its attachment to the comb.',-.23,1.62,.46],
    ['Tip','A cup can remain empty. An elongated closed end is a different clue. Compare the rest of the comb.',0,-1.65,.12]
  ];
  return [];
}

// This low-power diagram uses the same select and back controls. Its
// labels are text alternatives to the pin locations on the full model.
export function drawSection(c,subject,step,full){
  const dot=(x,y,a,b,color,rot=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,rot,0,Math.PI*2);c.fill();
  };
  const path=(color,...coords)=>{
    c.beginPath();for(let n=0;n<coords.length;n+=2)c.lineTo(coords[n],coords[n+1]);
    c.closePath();c.fillStyle=color;c.fill();
  };
  if(subject===6){
    const y=full?132:35;
    path('#b97838',-66,-99,68,-99,54,y-19,full?24:53,y,-45,y,-68,-24);
    for(let j=-86;j<y-11;j+=18)for(let i=0;i<5;i++)
      dot(-49+24*i+6*Math.sin(j),j,11,8,i%2?'#c9924d':'#edb664',.11);
    dot(0,-96,78,22,'#ffd381');
    if(!full){dot(3,y,58,24,'#fac26d');dot(3,y,49,18,'#7c461b')}
    else dot(0,y-7,43,18,'#c5873f');
    return;
  }
  c.save();
  if(step===4){c.translate(-24,0);c.scale(.8,.8)}
  path('#99521b',-169,-87,166,-87,166,87,-169,87);
  path('#713415',-158,-62,164,-62,164,62,-158,62);
  for(let i=-1;i<=1;i+=2)path('#ffcf79',-175,i*90,171,i*90,171,i*74,-175,i*74);
  path('#dd944c',-174,-92,-155,-92,-155,92,-174,92);
  if(subject===12){
    for(let i=0;i<15;i++)for(let j=0;j<9;j++)dot(-141+i*14+4*Math.sin(j+i),-61+15*j,10,9,['#e4990e','#fcce42','#c95f26','#f9b842'][(i+3*j)%4]);
  }else if(subject===13){
    dot(0,0,164,69,'#e99418');
    path('#e99418',-150,-63,145,-63,145,63,-150,63);
    dot(124,0,14,51,'#ffc85a');dot(152,0,16,82,'#ffe6aa');
  }else if(subject!==14){
    if(step===0)dot(-124,3,28,7,'#fffce7',.15);
    else if(step===1)for(let i=0;i<13;i++){
      const a=.53+i*.425;dot(-91+43*Math.cos(a),44*Math.sin(a),17,15,i%2?'#ffe3b8':'#fff1d5',a);
    }
    else if(step===2)for(let i=0;i<13;i++)dot(-119+i*20,15*Math.cos(i*.5),24,36+i*.85,i%2?'#f4d9aa':'#fff0cd');
    else{
      const d=step===4?100:0;
      for(let i=0;i<7;i++)dot(-102+i*19+d,0,24,29+Math.sin(i*.52)*8,step===4?i%2?'#442412':'#dc9022':i%2?'#ffdcaf':'#fff3d7');
      dot(42+d,1,45,41,step===4?'#96502a':'#fff4de');
      dot(103+d,0,33,36,step===4?'#663d29':'#ffedd1');
      dot(107+d,-4,15,21,step===4?'#23120d':'#8d4c4e');
      dot(14+d,-16,59,14,'#ffe9caac',-.15);
      for(let j=0;j<3;j++)dot(13+j*27+d,33,28,4,step===4?'#be804b':'#eed09e',.74);
    }
    if(step>=2&&step<4)dot(160,0,13,83,'#ce864c');
  }
  c.restore();
}
export function droneEyes(c,x,y,length,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(length/100,length/100);
  for(const sign of [-1,1]){
    c.fillStyle='#221a19';c.beginPath();c.ellipse(-37,sign*8,13,9,0,0,Math.PI*2);c.fill();
    c.fillStyle='#ad9077';c.beginPath();c.arc(-42,sign*10,1.6,0,Math.PI*2);c.fill();
  }
  c.restore();
}

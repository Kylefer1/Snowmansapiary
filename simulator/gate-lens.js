// Optional comparison plates for animals actually visible at a live stand.
// The anatomy pins use the local axes of the models, in illustrative mm.
import {positions} from './pellet-poses.js?v=1-23-4';
import {studyParts} from './field-lens.js?v=1-23-4';
import {esc,button as b,row,tag} from './ui.js?v=1-23-4';
export const lenses={
  wasp:{name:'Yellowjacket',length:13.4,span:23,parts:[
    ['Compound eye','The large curved eyes sit on the sides of the head. Look for a smaller group of simple eyes above.',-5.21,.37,1.94],
    ['Narrow waist','Follow the slim link to the striped abdomen. Color alone can be misleading.',.18,.06,.49],
    ['Wing pairs','A smaller hindwing lies beside each forewing. The wings can fold lengthwise at rest.',1.32,4.31,4.87],
    ['Dark bands','The yellow and dark pattern varies among species. This smooth model represents a group of wasps.',3.47,.21,1.69],
    ['Six legs','The legs hang below the body in flight. Compare the rear leg with the pollen basket of a worker bee.',2.1,-2.55,2.81]
  ]},
  ant:{name:'Worker ant',length:4.2,span:6.7,parts:[
    ['Bent antennae','Each antenna bends like an elbow. Ants use chemical and touch signals to follow a trail.',2.04,.71,.67],
    ['Waist node','The narrow link has a raised node here. Other ant groups have two.',-.29,.07,.26],
    ['Six legs','Count the three pairs on the middle section. These workers walk to food along the stand.',.48,-.12,.88],
    ['Rear segment','The rounded section behind the narrow waist is the gaster. A wingless forager like this is a worker.',-1.39,.18,.56]
  ]},
  worker:{name:'Worker honey bee',length:13,span:24,parts:studyParts(3,[]).map((pair,i)=>{
    const q=[[-1.32,.23,.637],[-2.238,.767,.393],[1.11,.656,-1.925],positions(0).pellet,[-.347,.655,.11],[.22+2.045*.58,.097,.51]][i];
    return [...pair,...q.map(x=>x*13/3.96)];
  })}
};
export const referenceCamera={yaw:-.23,pitch:.34,x:0,y:0,z:0,zoom:1};
export function studyFrame(s){
  const lens=lenses[s.study],part=lens.parts[s.part];
  return {...s,x:part?.[2]||0,y:part?.[3]||0,z:part?.[4]||0,
    span:lens.span,rad:lens.span*2.4};
}
export function showSpecimen(el,s){
  const m=lenses[s.study],item=m.parts[s.part];
  el.innerHTML=`<div class="gateIntro">${tag('Visitor study')}${b('fieldLens','Return to entrance','back','primary')}</div>
    <div class="gateSpecies"><h3>${esc(m.name)}</h3><small>≈ ${m.length} mm</small></div>
    <div class="gateSigns" role="group" aria-label="Anatomy">${m.parts.map(([title],i)=>
      b('visitorPart','<span aria-hidden="true">'+(i+1)+'</span>'+esc(title),i,i===s.part?'primary':'','aria-pressed="'+(s.part===i)+'"')).join('')}
    </div>
    <article class="reading">${item?'<h3>'+esc(item[0])+'</h3><p>'+esc(item[1])+'</p>':'<p>Turn the model and select a feature. Lengths describe the example, excluding antennae.</p>'}</article>
    ${row(s.study!=='worker'&&s.hasWorker?b('fieldLens','Compare worker','worker'):'',b('fieldLens','Whole insect','whole'))}`;
}
export function fieldControls(r,selected){
  if(r.example)return '';
  const visitors=r.signs.filter(k=>k==='wasp'||k==='ant');
  if(r.mode!=='quiet')visitors.push('worker');
  if(!visitors.length)return '';
  const title={wasp:'Study yellowjacket',ant:'Study ant',worker:'Study worker'};
  const first=visitors.includes(selected)?selected:null;
  return row(...[first,...visitors.filter(k=>k!==first)].filter(Boolean).map(k=>b('fieldLens',title[k],k)));
}

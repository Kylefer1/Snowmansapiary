// A single tracked successor stands for the colony's viable candidate.
// Worker and drone cohorts remain separate from this queen. The player's
// evidence comes from visits, not from this hidden state. See SOURCES.md.
import {PEG} from './data.js?v=1-24-0';
import {award,check,clamp,log,roll,sum} from './core.js?v=1-24-0';

export const queenTimings={
  firstFlight:6,finalWindow:9,settling:2,lateSeason:233,
  oldEnough:450,firstWarning:520
};
const viable=(h,i)=>h.eggs[i]-(h.superCells?.[i]||0)>0;
const indexOfYoung=h=>[3,4,2,1,0].find(i=>viable(h,i));
const carers=h=>h.adult[0]+h.adult[1]+h.adult[4];
const stockOf=h=>({
  family:h.family?.family||h.line?.key||'open',
  depth:Math.min(999,(h.family?.depth||0)+1),
  behavior:clamp(h.family?.target??h.line?.target??h.temperament,.3,2),
  selection:h.family?.selection??(h.line?.key==='hygienic'?h.line.expression:0),
  output:clamp(h.fecundity,.5,1.4)
});
function replaceOne(h,index){
  // A tag never produces extra brood. Guard the deep/super partition.
  h.eggs[index]--;
  if(h.superCells)h.superCells[index]=Math.min(h.superCells[index],h.eggs[index]);
}
export function forgetQueen(h){
  delete h.family;delete h.decline;h.line=null;
}
export function discardCandidate(h){
  if(!h.royal)return;
  h.candidatesLost=(h.candidatesLost||0)+1;
  delete h.royal;
}
export function resetQueens(h){
  discardCandidate(h);forgetQueen(h);h.cells=0;h.queenDue=0;
}
function begin(g,h,kind,source,id,age,mother){
  const cellAge=clamp(age,0,PEG.queen-1);
  h.royal={id,kind,step:'cell',mother,age:cellAge,startAge:cellAge,
    waiting:0,trips:0,support:0,seed:source};
  h.queenDue=g.day+PEG.queen-cellAge;
  h.candidates=(h.candidates||0)+1;
  h.cells=0;
  if(!mother){forgetQueen(h);h.queen='raising'}
}
export function succession(g,h,reason,advanced=false,kind=advanced?'swarm':'loss',donor=h,transfer=null){
  // A living daughter already in progress can outlast her mother.
  if(h.royal?.mother){
    h.royal.mother=false;h.queen=h.royal.step==='cell'?'raising':'virgin';
    forgetQueen(h);log(g,reason+' A replacement is already developing.',h,'queen');return;
  }
  const stock=stockOf(donor);
  resetQueens(h);h.queen='absent';
  // A prepared swarm cell was provisioned days earlier. Its age-matched
  // slot was still included in our aggregate female brood count.
  let i=advanced?[10,9,8,7,11,6].find(n=>viable(h,n)):undefined;
  if(i===undefined)i=transfer?[3,4,2,1,0].find(n=>transfer[n]>0):indexOfYoung(h);
  if(i===undefined||sum(h.adult)<2200){
    log(g,reason+' No young brood or workforce for a replacement.',h,'queen');return;
  }
  replaceOne(h,i);
  const entry=log(g,reason+' Look for developing cells and a gap in fresh eggs.',h,'queen');
  begin(g,h,kind,stock,entry.id,i,false);
}
export function quietChange(g,h,force=false){
  if(h.queen!=='laying'||h.breakDays||h.royal||h.pending||h.quarantine||h.cells>=4)return false;
  if(!force&&(h.queenAge<queenTimings.oldEnough||h.course||h.trip||(h.decline||0)<.2))return false;
  const index=indexOfYoung(h);
  if(index===undefined||sum(h.adult)<4500||carers(h)<1700)return false;
  replaceOne(h,index);
  const entry=log(g,'The brood pattern has been uneven. Compare eggs, developing cells, stores and recent pressure before replacing a queen.',h,'queen');
  begin(g,h,'change',stockOf(h),entry.id,index,true);return true;
}
function loseCandidate(g,h,message){
  const keeps=h.royal.mother;
  discardCandidate(h);h.queenDue=0;
  if(!keeps){h.queen='absent';forgetQueen(h)}
  log(g,message+(keeps?' Look for continued laying from the earlier queen.':' Watch the next brood pattern. A replacement may be needed.'),h,'queen');
}
function emerge(g,h,q,risk){
  const poor=carers(h)<1300||h.starved>0||h.viral>1.7||h.stress>3;
  if(poor&&roll(g,h,2731)<.23*risk)return loseCandidate(g,h,'Development stalled after a difficult brood period.');
  q.step='virgin';
  if(q.mother&&roll(g,h,2732)<.31){
    q.mother=false;forgetQueen(h);
  }
  if(!q.mother){h.queen='virgin';h.queenAge=0}
  h.queenDue=g.day+queenTimings.firstFlight;
  log(g,'A young queen may be out of her cell by now. Weather and available drones can change the timing of new eggs.',h,'queen');
}
export function matingWeather(w){
  return !w.wet&&w.flight>=.34&&w.temp>=61&&w.wind<=20;
}
// Seasonal drone opportunity represents unrelated colonies in the
// district. A queen does not depend on drones living in her own box.
function droneOpportunity(w){
  return clamp((w.j-76)/35)*clamp((queenTimings.lateSeason-w.j)/30);
}
function flightDay(g,h,w,risk,q){
  q.step='flights';q.waiting++;
  const possible=matingWeather(w),drones=droneOpportunity(w);
  if(possible&&drones>0){
    q.trips++;
    const trouble=(.025+.043*(1-w.flight)+.03*h.stress/5)*risk;
    if(roll(g,h,2733)<trouble)return loseCandidate(g,h,'Good weather returned, but the new laying pattern did not follow.');
    const delta=Math.round((37+40*roll(g,h,2734))*drones*(.63+.37*w.flight));
    q.support=Math.min(100,q.support+delta);
  }
  if(q.support>=74||q.support>=42&&(q.trips>=3||q.waiting===queenTimings.finalWindow)){
    q.step='mated';h.queenDue=g.day+queenTimings.settling;return;
  }
  if(q.waiting>=queenTimings.finalWindow){
    return loseCandidate(g,h,drones<.3?'Little seasonal drone activity coincided with the mating window.':'Flight opportunities ran short during the mating window.');
  }
  if(q.waiting===3&&q.trips===0)log(g,'Poor flight conditions or few drones can extend the brood gap. Check the outlook before drawing conclusions.',h,'queen');
  h.queenDue=g.day+1;
}
function establish(g,h,q){
  const maternal=q.seed,v=roll(g,h,2735)-.5;
  const quality=(q.support-74)/100;
  // This is a variable stock tendency, not a pedigree or a breeding value.
  h.fecundity=clamp(maternal.output*.4+.6+v*.2+quality*.21,.64,1.28);
  const target=clamp(maternal.behavior*.39+.61+(roll(g,h,2736)-.5)*.48,.53,1.52);
  const selection=clamp(maternal.selection*(.36+.28*roll(g,h,2737)));
  h.family={family:maternal.family,depth:maternal.depth,age:0,first:false,target,selection};
  h.queen='laying';h.queenAge=q.age-PEG.queen;h.queenDue=0;
  h.line=null;h.cells=0;h.successors=(h.successors||0)+1;
  delete h.royal;delete h.decline;
}
function advanceDaughter(g,h,w,risk){
  const q=h.royal;
  q.age++;if(!q.mother&&q.step!=='cell')h.queenAge++;
  if(g.day<h.queenDue)return;
  if(q.step==='cell')emerge(g,h,q,risk);
  else if(q.step==='mated')establish(g,h,q);
  else flightDay(g,h,w,risk,q);
}
export function confirmLaying(g,h,n){
  if(!h.family||h.family.first||!n)return;
  h.family.first=true;
  log(g,'The brood cycle is starting again. Compare fresh eggs with the next patch of larvae.',h,'queen');
  award(g,'queen');
}
export function workerSelection(h){
  if(h.line?.key==='hygienic')return clamp((h.line.age-PEG.worker)/36)*h.line.expression;
  if(h.family)return clamp((h.family.age-PEG.worker)/36)*h.family.selection;
  return 0;
}
export function updateQueen(g,h,w,risk){
  if(h.queen==='laying'){
    h.queenAge++;
    const line=h.line,work=line||h.family;
    if(work){
      if(line||work.first)work.age++;
      if(line?.age===3&&roll(g,h,405)<(.045+.018*h.stress)*risk){
        succession(g,h,'The new queen was not accepted.');return;
      }
      if(work.age>PEG.worker)h.temperament+=(work.target-h.temperament)*.037;
    }
    if(h.queenAge>queenTimings.oldEnough){
      const excess=Math.max(0,h.queenAge-queenTimings.firstWarning);
      if(excess||h.decline){
        h.decline=clamp((h.decline||0)+.00012+Math.min(1,excess/430)*.00195+roll(g,h,2738)*.00053,0,.8);
      }
      if(!h.royal&&h.queenAge>630&&roll(g,h,81)<.003*risk){
        succession(g,h,'An aging queen disappeared.');return;
      }
      if(!h.royal&&h.decline>=.2&&w.j>83&&w.j<218&&roll(g,h,2739)<.01+h.decline*.054&&quietChange(g,h))return;
    }
  }
  if(h.royal)return advanceDaughter(g,h,w,risk);
  // Prior saves and manual test states already partway through a brood
  // break keep their older due date. Never debit a second worker larva.
  if(h.queenDue&&g.day>=h.queenDue){
    if(h.queen==='raising'){
      h.queen='virgin';h.queenDue=g.day+7;log(g,'A virgin queen emerged. Good flying weather matters now.',h,'queen');
    }else if(h.queen==='virgin'){
      if(w.flight<.16&&g.day<h.queenDue+8)return;
      if(w.flight<.16||roll(g,h,83)<.13*risk){
        h.queen='absent';h.queenDue=0;log(g,'The mating window passed with no new laying. Consider a purchased queen.',h,'queen');
      }else{
        h.queen='laying';h.queenAge=1;h.queenDue=0;
        h.temperament=.6+roll(g,h,80)*.8;
        h.family={family:'open',depth:1,age:0,first:false,target:h.temperament,selection:0};
      }
    }
  }
}

export const cellClue=h=>h.royal?.step==='cell'?(h.royal.kind==='swarm'?2:3):
  h.queen==='raising'?3:h.cells>=4?2:h.cells>0?1:0;
export const suspectPattern=h=>h.decline>.19||h.viral>.8||h.starved>0||h.stress>3.1;
export function isCupFace(h,n,side,layer){
  if(layer!=='body')return false;
  const k=cellClue(h),center=Math.floor(h.width/2);
  if(!k)return false;
  if(k===3)return n===center&&side===0;
  if(k===2)return n===center||n===center+2&&side===1||n===center-1&&side===0;
  return n===center||n===center+1&&side===1;
}
export function queenFeatures(h){
  return h.family?{family:{...h.family},...(h.decline?{decline:h.decline}:{})}:h.decline?{decline:h.decline}:{};
}
export const freshTransfer=h=>!!h.exchange&&!h.exchange.sent&&h.exchange.elapsed<PEG.egg;
export function follow(g,h,days){
  check(h&&!h.dead,'Select a living colony first.');
  check([0,7,14,24,28].includes(days),'Choose a review interval.');
  if(days===0){
    check(h.eggCheck,'No review is scheduled.');delete h.eggCheck;return 'Observation reminder cleared.';
  }
  check(g.day+days<=36524,'Choose an earlier date before the end of this calendar.');
  const event=log(g,'A brood review was added to the game calendar. No visit will happen automatically.',h,'care');
  h.eggCheck={id:event.id,due:g.day+days};
  return 'Review added. There is no penalty for waiting.';
}
export function noteReview(g,h){
  if(h.eggCheck?.due===g.day)log(g,'Brood review on your calendar. Look at the weather and prior evidence first.',h,'care');
}

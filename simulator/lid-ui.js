import {stamp} from './core.js?v=1-24-0';
import {catchBook} from './lid.js?v=1-24-0';
import {moments} from './jump-motion.js?v=1-24-0';
import {button,row,hint,fold,tag} from './ui.js?v=1-24-0';

const act=(k,label,style='',attrs='')=>button('view',label,k,style,attrs);
const signs={jumper:'Active jumper',silk:'Silk retreat',cast:'Jumper and cast skin',traces:'Cast skin only'};
const action={move:'Relocated',leave:'Left in place',remove:'Removed'};
const under={
  silk:'A pale silk shelter covers part of the wood. A jumper may rest or molt inside. Silk alone cannot tell you what is happening inside.',
  cast:'A pale, hollow skin lies near the visitor. Spiders shed the old exoskeleton as they grow. The game does not track the identity of each visitor.',
  traces:'The old skin is still here, but no jumper is visible. The close-up shows an example of the kind of visitor that left it.'
};
export const currentTrace=k=>under[k]?hint(under[k]):'';
export function movement(s){
  if(['silk','traces'].includes(s.trace))return currentTrace(s.trace);
  const datum=moments[s.focusPose];
  const controls=moments.map(([label],i)=>act('freeze'+i,label,'small'+(s.focusPose===i?' active':''),
    'aria-pressed="'+(s.focusPose===i)+'"')).join('');
  return `<div class="rimStudy">
    <p class="kicker">Movement study</p>
    <div class="rimSteps" role="group" aria-label="Study a moment">${controls}</div>
    ${datum?'<p class="rimClue" role="status">'+datum[2]+'</p>':hint('Choose any moment to stop the replay there. Timing and posture are illustrative.')}
    ${row(s.motion?act('holdRim',s.frozen?'Continue':'Pause replay','small'):'',
      s.motion?act('replay','Replay','small'):'',
      act(s.hunt==='bee'?'species3':'species7',s.hunt==='bee'?'Study worker':'Study fly','small'))}
    ${s.hunt?tag(s.hunt==='fly'?'One fly recorded':'One worker recorded'):tag('No catch recorded')}
  </div>`;
}
export function lidHistory(g,h,compact=false){
  const {list,bees,flies,recentBees,recentFlies,visits}=catchBook(h,g.day);
  const total=hint('<span>Past 30 game days here</span> • <span>Workers</span> '+bees+' · <span>Flies</span> '+flies);
  const table=`<table class="lidCounts"><thead><tr><th>Game days</th><th>Workers</th><th>Flies</th></tr></thead>
    <tbody><tr><th>7</th><td>${recentBees}</td><td>${recentFlies}</td></tr>
    <tr><th>30</th><td>${bees}</td><td>${flies}</td></tr></tbody></table>`;
  const events=list.map(([day,kind])=>`<li><time>${stamp(day,true)}</time>
    ${tag(kind==='bee'?'One worker':'One fly')}</li>`).join('');
  const sightings=visits.map(v=>`<li><time>${stamp(v.day,true)}</time><span>${signs[v.kind]}</span>
    ${v.decision?tag(action[v.decision]):''}</li>`).join('');
  const book=table+hint('The week is included in the month. Counts belong to this stand. They cannot tell you how much a wild spider eats.')+
    (events?'<ul class="lidList">'+events+'</ul>':hint('No catch in the last 30 game days.'))+
    (sightings?'<h4>Saved lid checks</h4><ul class="lidList">'+sightings+'</ul>':hint('Record the hive after lifting the lid to keep a sighting.'))+
    hint('A day without a catch in this game tells us nothing about unobserved prey. Different visitors can use the same shelter.')+
    hint('A small change in simulated beetle pressure is a game assumption. Never count on a spider to manage hive pests.');
  return compact?total+fold('Catch records',book):book;
}

import {inventory,pelletColors} from './pollen-watch.js?v=1-23-3';
import {row,esc,hint,list} from './ui.js?v=1-23-3';
import {lessonLink} from './reader.js?v=1-23-3';

const label=v=>'<span>'+esc(v)+'</span>';
const noCount=r=>r.mode==='struggle'?'Fighting at the entrance obscures incoming trips.':r.mode==='quiet'?'No inbound traffic to compare.':'No distinct returning foragers in this view.';
const pair=['Bare','Gold','Orange','Pale','Hidden'];
// A still for every approach in the short comparison sample. A visible
// pellet is a clue. Its hue does not identify a type of flower.
export function legBadge(code,i){
  const tint=pelletColors[code];
  const side=d=>`<g transform="translate(45 0) scale(${d} 1)">
      <path d="M5 6L24 12 17 29 32 44" stroke="#c08d5b" fill="none" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M24 13Q18 18 13 30Q24 35 26 14Z" fill="#261e1b" stroke="#ddb589" stroke-width="1.2"/>
      ${tint?`<path d="M22 15C13 14 8 28 15 33Q26 38 28 25Q29 17 22 15" fill="${tint}" stroke="#5f351c" stroke-width="1.5"/>
       <path d="M19 18L22 17M16 24L18 21M17 28L18 29" fill="none" stroke="#fff3bf" stroke-width="1.8"/>`:''}
      <path d="M32 44L35 48 32 47" fill="#261e1b" stroke="#eda65d" stroke-width="1.5"/>
    </g>`;
  return `<div class="legBadge" data-leg="${code}">
    <svg aria-hidden="true" viewBox="0 0 90 55" width="90" height="55">
    <rect x="0" y="0" width="90" height="55" rx="8" fill="#284c41"/>${side(1)}${side(-1)}
    <path d="M37 0Q31 23 45 40Q59 26 53 0" fill="#2f2119" stroke="#100f0c"/>
    <path d="M37 8Q44 11 53 8M37 17Q46 20 53 17M40 26Q45 29 50 26" stroke="#d6973e" stroke-width="4" fill="none"/>
    ${code===4?'<path d="M0 11Q26 1 55 12L90 0V46L61 38 28 53 2 40Z" fill="#7a9b8c" opacity=".92"/><path d="M9 20L61 11M28 34L71 21M38 43L79 29" fill="none" stroke="#e0f5ed" opacity=".65" stroke-width="3"/>':''}
    </svg>
    <small>${i+1} · ${label(pair[code])}</small>
  </div>`;
}
export function watchLine(r){
  if(!r.arrivals)return '';
  const a=inventory(r.arrivals);
  return '<br><small>'+(a.clear?label('Visible loads')+' '+a.loaded+' / '+a.clear+' · '+label('Obscured')+' '+a.count[4]:a.size?label('All legs obscured'):label(noCount(r)))+'</small>';
}
export function incoming(r){
  if(!r.arrivals||r.example)return '';
  const a=inventory(r.arrivals);
  const details=a.size?
    `<div class="returnGroup">${r.arrivals.map(legBadge).join('')}</div>`+
      list([['Approaches',a.size],['Legs obscured',a.count[4]],['No obvious load',a.count[0]],['Visible loads',a.loaded]])+
      hint(a.clear===0?'The group was too hard to see. A missing view is different from two bare legs.':
        a.loaded?'Different plants can give similarly colored pellets. Check the comb and nearby bloom.':
          'No clear loads in this group. Look again on another flight day. A worker can bring water or nectar without visible pellets.')+
      hint('One short sample. The moving bees replay the pattern. Counting the same passes again gives no new evidence.'):
    hint(noCount(r)) + hint('Look at the weather, the entrance and previous visits before drawing a conclusion.');
  return `<section class="incomingGroup">
    <h3>Incoming workers</h3>
    ${details}
    ${a.size?hint('The journal keeps this group with the entrance observation. A bare leg here means no load could be seen.'):''}
    ${row(lessonLink('pollen','What do loaded legs tell us?'))}
  </section>`;
}

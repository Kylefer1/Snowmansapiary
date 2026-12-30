// Original plan-view drawings. The dashed curves illustrate common paths,
// not an automatic identification of a colony, disease or worker origin.
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const bee=(x,y,a,pollen=false,z=1)=>`<use href="#door-${pollen?'pollen':'bee'}" transform="translate(${x} ${y}) rotate(${a}) scale(${z})"/>`;
function panel(key){
  const fighting=key==='struggle';
  const shadows=many(28,i=>`<path d="M${10+(i*183)%398} ${8+(i*5)%76}q18 ${4-i%9} 49 0t28 -1" stroke="#995a38" opacity="${.15+.05*(i%4)}" fill="none"/>`);
  const petals=many(46,i=>`<path transform="translate(${(i*143+15)%480} ${133+i*47%139}) rotate(${(i*143)%360})" d="M0 12Q-10 1 0-17Q9 0 0 12" fill="${['#72a172','#99b167','#386c55','#659350'][i%4]}" opacity=".48"/>`);
  const splinters=many(38,i=>`<path transform="translate(${(i*93+47)%421+22} ${(i*23)%72+49}) rotate(${i*71})" d="M0-3l5 4-4 2-3-3Z" fill="${['#f5dc88','#fff1a9','#d99740'][i%3]}" stroke="#ae7842" stroke-width=".6"/>`);
  return `<rect width="480" height="260" fill="url(#door-grass)"/>${petals}
    <path d="M-4 132H480V164L16 157Z" opacity=".35" fill="#1e392c"/>
    <path d="M-5-5H485V117H-5Z" fill="url(#door-wood)"/>
    <rect y="110" height="19" width="480" fill="#754731"/>
    ${shadows}
    <rect width="480" y="32" height="12" fill="#72351c" opacity=".43"/>
    <rect x="48" y="28" width="384" height="20" rx="6" fill="#21160d"/>
    <path d="M0 24H480V0H0Z" fill="#f5cc89"/>
    <path d="M0 0v20M480 0v20" stroke="#946547" stroke-width="44"/>
    ${fighting?' <path d="M470 1l-13 10 6 18-12 8 17 20-7 7 5 24" fill="none" stroke="#4a291e" stroke-width="5"/> '+splinters:''}
    ${many(3,i=>`<g transform="translate(${70+170*i} 105)"><circle r="3.6" fill="#594539"/><path d="M-2-1l5 2" stroke="#e2d4b8"/></g>`)}`;
}
function routes(key){
  const path=(d,color='#fcf6da')=>`<path d="${d}" stroke="#19362e" stroke-width="5" opacity=".38" fill="none"/><path d="${d}" fill="none" stroke="${color}" stroke-dasharray="6 5" stroke-width="2.4" marker-end="url(#door-tip)"/>`;
  if(key==='struggle')return path('M138 228Q98 158 68 183T50 89T27 24','#ffe196')+
    path('M374 222Q413 184 386 146T416 95T452 55','#ffe196')+
    path('M249 211Q284 163 275 135T307 66')+
    bee(60,171,224)+bee(29,46,255)+bee(405,92,303)+bee(445,62,316)+bee(284,110,288)+
    bee(157,62,28)+bee(185,78,217)+bee(236,119,25)+bee(260,120,161)+
    bee(345,60,82)+bee(340,90,274)+bee(140,183,265)+bee(198,203,314);
  if(key==='rush')return path('M13 215Q81 186 154 69')+path('M180 225L230 66')+
    path('M319 62Q378 158 464 224')+path('M272 229L293 71')+
    bee(68,177,322,true)+bee(132,103,303,true)+bee(152,66,277)+bee(228,80,280,true)+
    bee(194,177,287,true)+bee(322,63,54)+bee(388,147,44)+bee(433,197,36)+
    bee(282,159,278,true)+bee(288,103,281);
  return path('M237 60C425 82 425 207 232 180S23 53 209 100')+
    path('M203 56C88 64 60 166 192 214S439 219 436 99')+
    bee(323,84,188)+bee(378,133,199)+bee(254,181,253)+bee(124,148,320)+bee(112,95,349)+
    bee(154,64,355)+bee(117,161,311)+bee(237,226,268)+bee(396,205,222)+bee(434,120,185);
}
export function flightPlate(key){
  return `<svg class="flightMap" viewBox="0 0 480 260" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="door-grass" x2="0" y2="1"><stop stop-color="#254f4d"/><stop offset="1" stop-color="#437658"/></linearGradient>
    <linearGradient id="door-wood" x2="0" y2="1"><stop stop-color="#af6237"/><stop offset=".65" stop-color="#e7b070"/><stop offset="1" stop-color="#e1a666"/></linearGradient>
    <linearGradient id="door-fur" x2="0" y2="1"><stop stop-color="#f6cf72"/><stop offset=".5" stop-color="#ab6024"/><stop offset="1" stop-color="#4a261e"/></linearGradient>
    <marker id="door-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5 0 10 2 5Z" fill="#fffce5"/></marker>
    <g id="door-bee">
      <ellipse cx="-2" cy="5" rx="18" ry="9" fill="#172b20" opacity=".36"/>
      <g fill="none" stroke="#321b15" stroke-width="1.8" stroke-linecap="round">
        <path d="M1-2l-6-8-9-2M0 2l-4 8-10 2M5 0l1 9-3 5M5 0l1-9-3-5M6 0l5 7 5 1M6 0l5-7 5-1M12 0l6 2 2 3M12 0l6-2 2-3"/>
      </g>
      <path d="M1-6Q-11-10-19 0Q-10 10 1 6Z" fill="url(#door-fur)" stroke="#2c170f" stroke-width="1.6"/>
      <path d="M-5-6q4 6 0 12M-10-6q4 6 0 12M-15-3q2 3 0 6" fill="none" stroke="#382114" stroke-width="2.6"/>
      <ellipse cx="4" rx="7.5" ry="7.9" fill="#5b351b" stroke="#352112"/>
      ${many(13,i=>`<path d="M${(i*7)%10-1} ${i%9-4}l-2 -1" stroke="#f7bf60" opacity=".65" stroke-width=".9"/>`)}
      <ellipse cx="13" rx="4.6" ry="5.5" fill="#362315"/>
      ${[-1,1].map(i=>`<g transform="scale(1 ${i})">
        <ellipse cx="13" cy="3.5" rx="3.4" ry="2.1" fill="#151921"/><circle cx="14" cy="3.5" r=".8" fill="#e5f1dc"/>
        <path d="M5 3Q-5 14-17 15Q-20 7 5 3Z" fill="#d6f4f3" fill-opacity=".69" stroke="#65838a" stroke-width=".8"/>
        <path d="M4 4l-11 6-8 2m9-2-5 4m3-5-5-1" fill="none" stroke="#486466" stroke-width=".65"/>
      </g>`).join('')}
    </g>
    <g id="door-pollen"><use href="#door-bee"/><ellipse cx="-6" cy="11" rx="4.6" ry="3.7" fill="#ffc934" stroke="#ae600e"/><ellipse cx="-6" cy="-11" rx="4.6" ry="3.7" fill="#ffc934" stroke="#ae600e"/></g>
  </defs>
  ${panel(key)}${routes(key)}
  </svg>`;
}

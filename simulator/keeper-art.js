// Original equipment drawings. Timeline axes are a game index and
// simulated minutes. The apparatus is decorative, with no working parts.
import {bellows} from './bellows.js?v=1-23-3';
const pile=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pt=n=>+(n.toFixed(2));
const path=(d,fill,edge='none',wide=1)=>`<path d="${d}" fill="${fill||'none'}" stroke="${edge}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
const seam=(d,tone='#75522e',wide=1.2)=>`<path fill="none" stroke="${tone}" d="${d}" stroke-dasharray="2 3" stroke-width="${wide}" stroke-linecap="round"/>`;
function glove(heavy,fade){
  const base=heavy?'#dfa354':'#d2c4a0',light=heavy?'#ffcf83':'#ece4c5';
  const cuff=heavy?'M17 111L3 202Q43 216 92 201L84 109':'M17 111L15 152Q44 161 87 151L84 109';
  const hand='M17 118Q7 97 10 77L12 37Q19 26 25 35L25 64 29 18Q37 8 43 18L41 60 48 9Q56 0 62 12L57 63 68 23Q78 16 82 29L74 77Q96 48 104 58C115 67 92 87 84 111L79 121Z';
  return path(cuff+'Z',light,'#86633a',1.4)+
    path(heavy?'M78 122L83 200 63 204 68 143':'M75 125L78 150 61 153','#87602f35')+
    seam(heavy?'M11 195Q54 208 85 195':'M21 146Q50 153 79 145')+
    path(hand,base,'#563a23',1.7)+path('M13 79L17 41M32 56L34 21M51 49L56 13M66 58L74 27',null,light,3)+
    path('M16 112Q47 119 83 105L80 120Q46 132 18 121Z','#452c184a')+
    path('M87 78Q56 82 58 113L68 109Q68 83 91 78','#5837164f')+
    path('M18 88Q30 84 39 92M44 69L53 71M21 65L29 67M61 74L69 75M25 97L38 99',null,'#4d361f66',1.2)+
    seam('M16 64L17 41M29 61L33 27M47 51L53 15M62 66L74 30M16 106Q52 118 79 103')+
    path('M11 115Q48 123 85 111L86 128Q50 140 12 130Z','#79502e','#5a3c26',1)+
    seam('M15 121Q46 130 81 118','#f9dfaa')+
    (fade?path('M30 121l5-4 5 8 3-3 4 8 7-7 2 8M35 113l5 6 2-10 4 13',null,'#fff2cd',2):'');
}
function hat(suit,wear){
  const body=suit?'#fff3cf':'#ded9b7';
  const trousers=suit?path('M35 202L37 275 30 319Q51 330 83 325L97 246 112 326Q138 333 164 323L158 271 164 203Z',body,'#b9a077',2)+
    path('M38 219Q89 239 165 216L162 235 120 237 120 295 106 275 99 247 86 290 73 273 78 240 37 237Z','#b7a27c4a')+
    path('M30 318L83 324 82 337Q55 340 31 333ZM111 324L164 322 163 337 113 337Z','#e2d8b0','#8f805d',1.5)+
    seam('M42 231L45 271 39 310M154 232L150 275 156 315M34 327L79 332M116 332L157 330')+
    path('M42 284L71 279M53 287L72 290M118 282L150 288M124 287L142 293',null,'#b4a27977',2):'';
  const arms=path('M51 96L13 112Q-2 116-4 138L-13 177-19 213Q-5 222 14 221L32 158 33 215Q101 230 165 213L163 157 183 219Q204 223 218 212L206 169 199 130Q197 115 180 110L140 94Z',body,'#b9a077',2)+
    path('M28 122L21 160 6 210 16 212 34 154ZM172 118L179 162 194 211 182 214 161 150Z','#94745544')+
    path('M-16 204Q1 212 17 210L13 229Q-6 231-20 222ZM181 209Q197 212 216 202L221 218Q210 227 185 227Z','#d4c596','#96835f',1.6)+
    seam('M-16 214Q2 220 12 219M187 218Q199 219 215 212M39 171L39 208Q107 224 159 207L154 166M27 124L19 154 17 166M173 122L179 154 184 169')+
    path('M-7 171L7 177M10 169L18 165M-8 187L9 183M197 174L205 168M188 179L207 182M183 162L195 169',null,'#927e5c75',1.7)+
    path('M13 121L0 170-9 202M188 123L203 173 208 197',null,'#fff6da70',3);
  return trousers+arms+
    path('M99 113L98 220',null,'#695c44',5)+seam('M99 116L98 216','#ffedaf',3)+
    path('M50 152H86L85 188 67 194 49 188Z','#b58c4a38','#bc9f74')+
    path('M50 152H87V161L68 168 50 161Z',body,'#c4a277')+
    path('M53 48Q49-7 105-9Q148-7 149 49Z','#e6bc72','#b3803c',2)+
    path('M59 28Q81 18 142 26L147 45H50Z','#996338')+
    path('M42 43L46 105Q94 163 157 109L159 47Z','url(#veil-mesh)','#c5b384',5)+
    path('M36 48Q70 14 162 34C217 49 197 62 150 55Q83 44 40 63C18 68 11 60 36 48Z','#ffdc94','#9e763e',1.7)+
    path('M41 60Q110 32 179 52M57 56L60 96 74 115M151 57L150 100',null,'#f3e1b687',2.1)+
    (wear?path('M74 128l2-5 4 8 1-13 5 11 3-6 4 11 5-2',null,'#ae4c22',2.7):'');
}
export function gearDrawing(kit){
  const grain=pile(7,i=>path('M0 '+(i*40+12)+'Q234 '+(i*40+5)+' 550 '+(i*40+8),null,'#ffe6a610',1.3));
  return `<svg viewBox="0 0 540 272" class="gearDrawing" aria-hidden="true">
   <defs>
     <pattern id="veil-mesh" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#1a302c"/><path d="M0 0H4V4M0 0L4 4" stroke="#78948a" stroke-width=".45" fill="none"/></pattern>
     <linearGradient id="gear-light" x2="1" y2="1"><stop stop-color="#41655b"/><stop offset="1" stop-color="#183b36"/></linearGradient>
   </defs>
   <rect width="540" height="272" rx="14" fill="url(#gear-light)"/>${grain}
   <ellipse cx="138" cy="151" rx="124" ry="106" fill="#10282361"/>
   <g transform="${kit.suit?'translate(63 21) scale(.704) rotate(-3 100 160)':'translate(42 26) scale(.96) rotate(-4 100 110)'}">${hat(kit.suit,kit.fabric>=60)}</g>
   <g transform="translate(268 20) rotate(-8 55 110)">${glove(kit.heavy,kit.cuff>=60)}</g>
   <g transform="translate(495 29) scale(-1 1) rotate(-7 55 110)">${glove(kit.heavy,false)}</g>
   ${!kit.heavy?path('M273 218L434 218 464 206 479 230H453L436 238H273L261 232V219Z','#c7d1c5','#2a433e',2)+path('M267 219H353V236H267Z','#a84631')+path('M276 227H293',null,'#112e27',7):''}
  </svg>`;
}
export function chart(times,duration,opened,point){
  const x=t=>36+428*t/duration,y=v=>126-97*v;
  const series=which=>Array.from({length:duration+1},(_,i)=>{
    const v=bellows(times,i);return pt(x(i))+','+pt(y(v[which]));
  }).join(' ');
  const cases=[...new Set([0,Math.round(duration/2),duration])];
  const guides=[0,.5,1].map(v=>path('M36 '+y(v)+'h428',null,'currentColor',.55)).join('');
  const moments=times.map(t=>`<path d="M${pt(x(t))} 15l-5 -8h10Z" fill="currentColor"/>`).join('');
  const ticks=cases.map(t=>`<text x="${pt(x(t))}" y="148">${t}</text>`).join('');
  const current=bellows(times,point),cx=pt(x(point));
  const marker=(value,fill)=>`<circle cx="${cx}" cy="${pt(y(value))}" r="4.8" stroke="var(--cream)" stroke-width="1.5" fill="${fill}"/>`;
  return `<svg class="keeperTrace" viewBox="0 0 494 157" aria-hidden="true">
    ${opened>=0?' <rect x="'+pt(x(opened))+'" y="24" width="'+pt(x(duration)-x(opened))+'" height="102" opacity=".068" fill="currentColor"/>':''}
    <g opacity=".48">${guides}</g>${moments}
    <g class="timingWords" text-anchor="middle" fill="currentColor">${ticks}</g>
    <polyline points="${series('cover')}" fill="none" stroke="var(--coolTrack)" stroke-width="3.7" stroke-linejoin="round"/>
    <polyline points="${series('heat')}" fill="none" stroke="var(--hotTrack)" stroke-width="3.3" stroke-dasharray="7 4" stroke-linejoin="round"/>
    ${path('M'+cx+' 22v107',null,'currentColor',1.4)}
    ${marker(current.cover,'var(--coolTrack)')}${marker(current.heat,'var(--hotTrack)')}
  </svg>`;
}

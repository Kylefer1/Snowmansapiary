// Schematic collection sheet. The same reading and sector always give
// the same item positions. Every recorded mite appears exactly once.
// No extra random calls are made in the live simulation.
import {noise} from './core.js?v=1-23-4';

export const sectionName=i=>'ABC'[Math.floor(i/3)]+(i%3+1);
export function trayLayout(record){
  const groups=Array.from({length:9},()=>[]);
  const start=Math.floor(noise(record.id,record.start,378)*504);
  // 241 and 504 are co-prime, so no two mites occupy the same cell.
  for(let i=0;i<record.count;i++){
    const pos=(start+241*i)%504;
    groups[Math.floor(pos/56)].push(pos%56);
  }
  return groups;
}
export function trayPaint(){
  return `<svg aria-hidden="true" class="trayDefs" width="0" height="0">
    <defs>
      <radialGradient id="tCarapace" cx=".3" cy=".24" r=".78">
        <stop stop-color="#df9256"/><stop offset=".56" stop-color="#a93f22"/><stop offset=".86" stop-color="#75220f"/><stop offset="1" stop-color="#41160a"/>
      </radialGradient>
      <radialGradient id="tGold" cx=".30" cy=".26">
        <stop stop-color="#fff68b"/><stop offset="1" stop-color="#d8941d"/>
      </radialGradient>
      <g id="tOval">
        <ellipse cx=".6" cy=".95" rx="5.9" ry="4.1" fill="#5c2e1b" opacity=".32"/>
        <path d="M-1-2l-1-3 1-1m-1 4-2-3-1 .3M-4-1l-2-2-1 1M-4 0l-2 1-1 2M1-2l1-3-1-1m1 4 2-3 1 .3M4-1l2-2 1 1M4 0l2 1 1 2" fill="none" stroke="#562615" stroke-width=".75" stroke-linejoin="round"/>
        <path d="M-5.7 0C-5.9-2.8-2.7-4.1 0-4C3-4.1 5.9-2.6 5.7 0C5.6 2.6 2.9 3.95 0 4C-3 4-5.6 2.7-5.7 0Z" fill="url(#tCarapace)" stroke="#48190b" stroke-width=".43"/>
        <path d="M-4.8-.6Q-4.3-3-1-3M-4.5 1Q-.5 4.9 4.5 1" fill="none" stroke="#ffd187" opacity=".7" stroke-width=".32"/>
        <path d="M-5-2l-.7-.4m.1 2.7-.8.2m1.5 1.5-.5.5m2 0-.1.7m8.4-5.1.7-.3M5.4.6l.8.2M4 2.8l.4.6M2 3.6l.1.7" stroke="#684026" stroke-width=".18"/>
        <ellipse cx="-2.5" cy="-2" rx="1.3" ry=".53" fill="#ffdfae" opacity=".72"/>
      </g>
      <g id="tDust"><path d="M-6-2-2-4 5-3 7 1 1 3-3 3Z" fill="#dfa949" stroke="#986429" stroke-width=".25"/><path d="M-5-2-3-3 4-2 3 1-2 2Z" fill="#ffeaaf"/></g>
      <g id="tPollen"><circle r="3.2" fill="url(#tGold)" stroke="#b47419" stroke-width=".4"/><path d="M-2-1.5l.4-.3M1 1l.7-.5" stroke="#896025" stroke-width=".5"/></g>
      <g id="tAnt" fill="#563e29" stroke="#392919" stroke-width=".5">
        <path d="M-1-2-3-4-5-3M-1 0-4-1-5 1M-1 1-3 2-3 5M1-2 3-4 5-3M1 0 4-1 5 1M1 1 3 2 3 5M-1-5-2-7-4-8M1-5 2-7 4-8" fill="none"/>
        <circle cy="-4" r="1.6"/><ellipse cy="-.8" rx="1.1" ry="2"/><ellipse cy="3.6" rx="1.8" ry="2.5"/>
      </g>
    </defs>
  </svg>`;
}
const round=x=>Math.round(x*10)/10;
const position=(x,y,a,s=1)=>`translate(${round(x)} ${round(y)}) rotate(${Math.floor(a)}) scale(${round(s)})`;
export function sectionArt(r,tiles,k,marks=false,small=false){
  const dots=tiles[k],seed=r.id+117*k;
  const v=i=>noise(seed,r.start,i);
  const dust=small?(r.debris?23:6):r.debris?80:25;
  let body='<rect width="176" height="154" fill="#fff1cb"/>';
  body+='<path d="M44 0V154M88 0V154M132 0V154M0 44H176M0 88H176M0 132H176" stroke="#b39b6d" stroke-width=".5" opacity=".56"/>';
  for(let t=0;t<dust;t++){
    const i=200+t*5;
    const at=position(v(i)*175,v(i+1)*153,v(i+2)*360,.24+v(i+3)*.84);
    body+=`<use href="#${v(i+4)>.23?'tDust':'tPollen'}" transform="${at}" />`;
  }
  if(r.ants&&[0,4,7].includes(k))body+=`<use href="#tAnt" transform="translate(${k===7?65:23} 22) rotate(32) scale(1.3)" />`;
  for(const p of dots){
    const i=640+p*3,x=(p%8)*22+8+v(i)*6,y=Math.floor(p/8)*22+8+v(i+1)*6;
    body+=`<use href="#tOval" transform="${position(x,y,v(i+2)*360)}" />`;
    if(marks)body+=`<circle cx="${round(x)}" cy="${round(y)}" r="8.4" stroke="#075d54" stroke-width="1.1" fill="none"/>`;
  }
  return `<svg viewBox="0 0 176 154" aria-hidden="true">${body}</svg>`;
}
export const singleItem=k=>`<svg viewBox="-11 -11 22 22" aria-hidden="true"><use href="#${k}"/></svg>`;

// Original inline cutaway for the teaching yards. Daylight, direction
// arrows and warming colors serve as a key, never a real thermal image.
import {clamp} from './core.js?v=1-23-1';
const loop=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
const f=x=>Math.round(10*x)/10;
const mix=(a,b,k)=>{
  const parts=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const from=parts(a),to=parts(b);
  return 'rgb('+from.map((x,i)=>Math.round(x+(to[i]-x)*clamp(k))).join(',')+')';
};
const p=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const l=(d,c,w=2)=>p(d,'none',c,w);
const r=(x,y,w,h,color,k=0)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${k}" fill="${color}"/>`;
const e=(x,y,a,b,color)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${a}" ry="${b}" fill="${color}"/>`;
const t=(x,y,v,s=1,a=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${a}) scale(${s})">${v}</g>`;
const palettes=[
  ['#7183ad','#ffd9a1','#b58850','#6e745a','#3e5c4e','#fff4d3'],
  ['#65afd2','#fff0b1','#d7ab53','#89965b','#306650','#ffefac'],
  ['#914c6a','#ffba6d','#ae653c','#78434d','#273c40','#ffd59b'],
  ['#101e32','#425c79','#334956','#294654','#122e38','#d6f4fb']
];
function scene(phase,id){
  const [top,edge,bloom,hill,green,sun]=palettes[phase];
  const night=phase===3;
  const light=t([434,436,77,416][phase],[113,56,113,48][phase],
    e(0,0,52,52,sun+'17')+e(0,0,37,37,sun+'2f')+e(0,0,23,23,sun)+
    (night?e(-10,-7,20,20,top):''));
  const distant=loop(23,i=>{
    const x=i*24-3,y=157+9*Math.cos(i*.5),h=13+13*Math.abs(Math.sin(i*35));
    return t(x,y,p(`M-8 7Q-6 ${-2*h} 4 ${-h*1.3}T10 5Z`,hill)+e(6,-h*.46,11,15,hill));
  });
  const stars=night?loop(52,i=>e((i*97)%520,6+(i*i*11)%102,i%3===1?1.1:.6,.8,'#f3ffdbbd')):'';
  const far=p('M0 148q104 -43 196 -16t180 7q94 -26 164 -15v100H0Z',hill+'b8');
  const trees=p('M0 178Q86 146 210 164T540 147V288H0Z',green);
  const field=p('M0 203Q81 161 203 184T540 178V292H0Z',bloom);
  const grass=loop(80,i=>{
    const x=(i*379)%548,y=190+(i*67)%102;
    return t(x,y,l('M0 0l4 -12M0 0l-3 -9',green+'87',1.4)+
      (i%3===0?e(-4,-11,2.7,2.1,night?'#b8cddd':'#fae5ad'):''),
    .4+(i%9)*.10);
  });
  return `<linearGradient id="${id}-air" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${top}"/><stop offset=".58" stop-color="${edge}"/></linearGradient>`+
    r(0,0,540,290,'url(#'+id+'-air)')+stars+light+far+distant+trees+field+grass;
}
function insect(id){
  return `<g id="${id}-worker">`+
    l('M-2 0L-7 8M1 0L4 9M3 0L8 6M-2 0L-7 -8M1 0L4 -9M3 0L8 -6','#261c17',1.4)+
    e(-4,0,8,4.7,'#37241b')+
    l('M-9 -3q-2 3 0 6M-6 -4q-2 4 0 8M-3 -4q-2 4 0 8','#f4a832',1.95)+
    e(2,0,4.8,5.1,'#99632b')+e(7,0,3.3,3.8,'#251e17')+
    l('M8 0l5 -4M8 0l5 4','#291f17',.8)+
    p('M1 -1Q-19 -11 -6 -11Q1 -10 3 -2M1 1Q-19 11 -6 11Q1 10 3 2','#f5ffffc4','#705d4f',.5)+
    l('M-7 9l8 -7M-7 -9l8 7','#756a5780',.65)+'</g>';
}
const bee=(id,x,y,k,a)=>t(x,y,'<use href="#'+id+'-worker"/>',k,a);
function comb(id,fill,plenty,stage){
  const honey='#f4cb75',wax='#ffe6ac';
  let rows='';
  for(let j=0;j<8;j++)for(let i=0;i<14-j%2;i++){
    const x=155+(i+j%2*.5)*13.3,y=91+j*11.5;
    const amber=fill*Math.max(.14,.96-.42*Math.abs(i-6)/7);
    const packed=(j<plenty+Math.sin(i*.65)||i===0||i===13-j%2);
    const tint=packed?mix(wax,'#ff7c42',amber):mix('#3e655d','#e66334',amber);
    rows+=t(x,y,p('M0 -7.3l6.32 3.65v7.3L0 7.3l-6.32 -3.65v-7.3Z',tint,honey,.85)+
       (packed?l('M-3 3l6 -6',wax+'bd',1.5):l('M-4 2v-4l4 -2', '#4a2b2269',2)));
  }
  // Fixed positions let both illustrations follow the same workers.
  // Leave a small gap around each so the orientation is visible.
  const positions=[
    [162,118,57],[173,158,-71],[191,100,166],[207,136,-116],[221,165,19],
    [240,107,-8],[252,142,75],[276,121,-109],[289,161,33],[305,100,-35]
  ];
  return rows+positions.map(([x,y,a],i)=>bee(id,x+3*Math.sin(2*i+stage),
    y+4*Math.cos(3*i-stage),.83+(i%3)*.04,a+6*stage*(i%2?1:-1))).join('');
}
function hive(id,a,stage){
  const wood='#b9733d',edge='#ebc98c',dark='#6b422e',pine='#263734';
  const stored=stage===0?a.before:stage===3?a.warm:a.before+a.absorb;
  const amount=clamp(stored/Math.max(1,a.room));
  const wooden=r(112,195,13,60,dark)+r(364,197,12,48,dark)+r(332,191,16,65,wood)+
    p('M106 72L136 55h247v132l-36 16H106Z',wood)+
    p('M346 72l37 -17v132l-37 17Z',dark)+
    r(110,71,237,125,'#e7af65',2)+r(115,77,227,112,edge,2)+
    r(127,79,206,108,wood,2)+r(136,82,191,101,'#86542c')+
    loop(5,i=>r(109,84+i*19,7,3,dark,2)+r(349,83+i*21,19,1,'#fdc47d55'))+
    p('M355 98l21 -9v9l-21 9Z','#382b24');
  const roof=p('M95 62l32 -18h269l-37 18Z','#f2e8c4')+r(95,61,264,12,'#d7d6be')+
    p('M359 61l37 -17v11l-37 18Z','#818b81')+l('M97 65h259','#fff7d3',2);
  const base=p('M101 199h252l35 -11v12l-35 16H101Z',dark)+
    p('M94 214l13 -15h242l-15 15Z',edge)+r(94,214,240,6,wood)+
    r(148,190,a.reduced?44:153,9,pine,2)+r(128,78,207,5,'#fff1b1');
  const cloth=a.shade?
    l('M73 234V47m339 189V44','#4a5142',5)+
    p('M62 41l45 -23h342l-28 21q-137 -9 -193 0t-166 2Z','#447a6e','#285e50',3)+
    l('M84 38Q258 15 399 32M103 25l256 1','#9cc9a4',2):'';
  const band=(stage===1||stage===2)?(stage===2?31:14):stage===3&&a.low>80?18:0;
  const beard=loop(band,i=>{
    const row=Math.floor(i/8),slot=i%8;
    const x=156+slot*16+row*(8-slot*1.4)+3*Math.sin(11*i);
    const y=197+row*9+5*Math.cos(2.3*i)+3*Math.sin(slot*.49);
    return bee(id,x,y,.58+(i%3)*.045,(i%4?64:-122)+i*29%59);
  });
  return e(233,249,175,13,'#170a1f45')+cloth+wooden+
    comb(id,amount,a.honey/215,stage)+roof+base+beard;
}
function basin(id,a,stage){
  if(!a.stations)return '';
  const visitors=stage===1?3:0;
  const rim=(x,y,s)=>t(x,y,
    p('M-53 -6l8 17q50 22 90 0l8 -17Z','#934c38')+e(0,-5,54,15,'#f9c482')+
    e(0,-4,48,11,'#65bbc2')+l('M-34 -6q12 -5 32 -4M6 1q15 0 24 -2','#d5fbf3')+
    loop(6,i=>e(-32+13*i,3-6*Math.sin(i*15),8,4,['#746f61','#ccaf89','#807c66'][i%3])),s);
  return (a.stations>1?rim(466,183,.55)+rim(417,194,.66):'')+
    rim(438,226,1)+loop(visitors,i=>bee(id,417+i*24,211+(i%2)*6,.85,i*38));
}
function cues(id,a,stage){
  if(stage===0)return '';
  if(stage===1)return loop(3,i=>t(264+i*25,193,p('M0 -9q-12 15 0 16q12 0 0 -16Z','#72ddea','#25585e',1.5)))+
    bee(id,380,161,1.18,-146)+
    `<path d="M400 201Q380 128 333 154" fill="none" stroke="#e1fdfd" stroke-width="2.4" stroke-dasharray="4 6"/>`;
  if(stage===2)return '';
  return loop(Math.max(1,Math.round(a.release/126)),i=>t(137+i*44,9,
    l('M0 39Q-11 27 0 19T0 2M-7 10L0 2l6 7','#f9d788',2.6)));
}
export function summerScene(a,stage,id){
  const dark=stage===3?'#08213662':stage===0?'#4a345b20':'none';
  return `<svg viewBox="0 0 540 290" aria-hidden="true" class="summerScene" stroke-linejoin="round" stroke-linecap="round">
    <defs>${insect(id)}</defs>
    ${scene(stage,id)}${hive(id,a,stage)}${basin(id,a,stage)}${r(0,0,540,290,dark)}${cues(id,a,stage)}
  </svg>`;
}

// Comparative illustrations, never a view of hidden biology. The style,
// relative pose, development intervals and limitations are in SOURCES.md.
import {PEG} from './data.js?v=1-23-4';
import {noise} from './core.js?v=1-23-4';

export const castes=[
  {key:'queen',name:'Queen',cap:8,pupa:10,adult:PEG.queen,ink:'#b17a35'},
  {key:'worker',name:'Worker',cap:PEG.workerCap,pupa:11,adult:PEG.worker,ink:'#776634'},
  {key:'drone',name:'Drone',cap:10,pupa:14,adult:PEG.drone,ink:'#664630'}
];
export function phaseAt(c,age){
  return age<PEG.egg?'Egg':age<c.cap?'Open larva':age<c.pupa?'Prepupa':age<c.adult?'Pupa under cap':'Emerged';
}
const ellipse=(x,y,a,b,fill,tilt=0,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" transform="rotate(${tilt} ${x} ${y})" ${extra}/>`;
const path=(d,color,stroke='none',weight=1)=>`<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/>`;
const stroke=(d,color,w=1.5)=>path(d,'none',color,w);
const fill=id=>'url(#q-'+id+')';
const numbers=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function defs(){
  const rad=(id,...colors)=>`<radialGradient id="q-${id}" cx=".42" cy=".36" r=".68">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</radialGradient>`;
  return `<defs>${rad('wax','#ffed9f','#e8ae4a','#965925')}${rad('cell','#5e2d16','#44220e','#855223')}${rad('gold','#ffde77','#ca8227','#6d3f26')}${rad('shell','#fff7dd','#f1d8a7','#ae805b')}${rad('larva','#fffdf6','#f5edce','#be976f')}${rad('hair','#f1b047','#99541e','#372412')}${rad('eye','#55544b','#27221d','#110f0e')}${rad('black','#4a3727','#241814','#140d0b')}${rad('air','#49735e','#315340','#143b33')}
    <linearGradient id="q-wing" x2="0.2" y2="1"><stop stop-color="#fffcef" stop-opacity=".93"/><stop offset="1" stop-color="#b8e0d9" stop-opacity=".44"/></linearGradient>
    <linearGradient id="q-board" x2=".1" y2="1"><stop stop-color="#234e41"/><stop offset="1" stop-color="#112f2a"/></linearGradient>
  </defs>`;
}
function larva(scale){
  const beads=numbers(14,i=>{
    const angle=(45+i*21)*Math.PI/180;
    return ellipse((Math.cos(angle)*20).toFixed(1),(Math.sin(angle)*22).toFixed(1),10-i*.3,10.2-i*.21,fill('larva'),i*21+45);
  });
  return `<g transform="scale(${scale})">${ellipse(0,3,32,33,'#f9df8d88')}${beads}${ellipse(15,-15,4,5,'#f1e8cd')}${ellipse(16,-16,1.4,1,'#977855')}</g>`;
}
// Artistic interpolation between published stages. Eye and cuticle tones
// are useful landmarks, never a precise dating key for an individual pupa.
function prepupa(c){
  const body=path('M0 -43C-19 -45 -22 -16 -19 8C-17 35 -10 45 1 45C15 45 20 27 20 2C19 -31 15 -43 0 -43Z',fill('larva'),'#ecdbbc',1);
  const folds=numbers(11,i=>{
    const y=34-i*6.4,w=18.2-i*.08-(i-5)*(i-5)*.19;
    return stroke(`M${-w} ${y}Q-3 ${y+5} ${w} ${y-1}`,'#af926c72',1.3)+
      stroke(`M${1-w} ${y-1.4}Q-6 ${y+3.1} 7 ${y+1}`,'#fffbec91',1);
  });
  return `<g transform="scale(1 ${c.key==='queen' ? -1 : 1})">
    ${numbers(5,i=>ellipse(0,1,25+i*1.7,50+i,'none',i*2.5-4,'stroke="#ebd6b53b" stroke-width=".8"'))}
    ${body}${folds}${ellipse(-2,-36,11,8.2,fill('larva'))}
    ${stroke('M-6 -39Q-3 -41 1 -39','#b89e81',1.4)}${ellipse(-8,3,3,24,'#fffdea83',-7)}
  </g>`;
}
function foldedLegs(mature){
  const tint=mature?'#996038':'#e6cca4';
  const lines=['M-10 -21Q-20 -7 -8 -4L-6 5','M-12 -14Q-20 -1 -12 8L-8 19','M-14 -6Q-22 12 -16 15L-11 29'];
  return numbers(2,i=>`<g transform="scale(${i?1:-1} 1)">
    ${path('M-11 -19C-23 -16 -27 6 -18 18Q-13 21 -12 15L-9 -11Z','#fff6d9a5','#af825e',1)}
    ${stroke('M-5 -41C-11 -40 -11 -28 -8 -18','#c6ae91',2)}
    ${lines.map(d=>stroke(d,'#8157359b',4.6)+stroke(d,tint,3.45)+stroke(d,'#fff8da8a',1.6)).join('')}
  </g>`);
}
function bee(c,progress=null){
  const asPupa=progress!==null,mature=!asPupa||progress>=.7;
  const iris=progress<.18?'#eee3c4':progress<.39?'#b6808c':progress<.65?'#593348':'#442225';
  const queen=c.key==='queen',drone=c.key==='drone',h=queen?49:drone?37:35;
  const legs=[['M-9 -16L-21 -23L-25 -36L-32 -40','M-23 -27L-26 -25'],
    ['M-9 -9L-26 -3L-31 9L-36 14','M-28 4L-33 4'],
    ['M-8 -1L-21 9L-30 26L-34 33','M-31 27L-36 24']];
  const limb=color=>numbers(2,i=>`<g transform="scale(${i?1:-1},1)">${legs.map(([d,e],j)=>stroke(d,color,j===2?3.8:2.8)+stroke(e,color,1.2)).join('')}
    ${stroke('M-4 -39Q-8 -50 -18 -49L-21 -55',color,2)}</g>`);
  const skin=mature?fill('hair'):fill('larva');
  const back=mature?fill(queen?'gold':drone?'black':'hair'):fill('shell');
  const w=drone?21:queen?14:16;
  const abdomen=`M0 -6C${-w*1.4} -7 ${-w*1.2} ${h*.68} -4 ${h}Q0 ${h+3} 4 ${h}C${w*1.2} ${h*.68} ${w*1.4} -7 0 -6Z`;
  const bands=numbers(5,i=>{
    const y=(i*.165+.12)*h,width=w*(1-i*i*.025)*.88;
    return stroke(`M${-width} ${y}Q0 ${y+7} ${width} ${y}`,!mature?'#cdac84':queen?'#6e3922':drone?'#b39865':'#342016',asPupa?1.1:queen?1.9:3.35);
  });
  const eyeRadius=drone?8.1:4.9;
  const eyes=numbers(2,i=>{
    const x=(drone?7.4:9.8)*(i?1:-1);
    return ellipse(x,-34,eyeRadius,drone?12:8.6,asPupa?iris:fill('eye'),x*.8)+ellipse(x-1.2,-37,1.5,2.5,'#fff9e468',18);
  });
  const fuzz=numbers(75,i=>{
    const a=noise(17,i,h)*Math.PI*2,r=4+noise(93,i,h)*12;
    const x=Math.cos(a)*r,y=-11+Math.sin(a)*r;
    return stroke('M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(x*.2).toFixed(1)+' '+((y+23)*.24).toFixed(1),['#ffdb786b','#ffb95689','#754f2577'][i%3],.9);
  });
  const wings=numbers(2,i=>`<g transform="scale(${i?1:-1} 1) rotate(${queen?10:0})">
    ${path('M11 -9Q29 21 39 20Q47 8 11 -9Z',fill('wing'),'#e4c989',.8)}
    ${path('M11 -18C23 -13 60 5 60 18Q60 26 46 22C31 18 22 3 11 -18Z',fill('wing'),'#eadaba',1)}
    ${stroke('M12 -16L44 9L39 17M19 -7L20 -12M37 4L44 -1M34 2L31 9M43 9L55 9M48 9L56 20M22 -9L35 -4L44 0L51 9','#63482c9c',.8)}
  </g>`);
  return (asPupa?'':limb('#352117'))+path(abdomen,back,asPupa?'#7d5b38':'#352013',1)+bands+
    ellipse(0,-32,drone?17:13.6,14,mature?fill('black'):fill('larva'))+eyes+
    ellipse(0,-10,drone?20:17.4,18,skin)+
    (asPupa?ellipse(0,-16,10,6,'#fffae378'):fuzz)+
    (queen&&!asPupa?ellipse(0,-11,10,12,fill('black'))+ellipse(-3,-16,3,4,'#d5c49d77'):'')+
    (asPupa?foldedLegs(mature):wings);
}
function cell(c,age){
  if(age>=c.adult)return `<g transform="translate(0 3) scale(1.19)">${bee(c)}</g>`;
  const queen=c.key==='queen',drone=c.key==='drone',closed=age>=c.cap;
  const shape=queen?'M-41 -63L38 -63Q49 -53 41 -6T26 58Q0 84 -26 58Q-42 35 -43 0T-41 -63Z':
    'M-37 -47Q-39 -59 -27 -63H27Q39 -58 37 -47V50L0 64L-37 50Z';
  const edge=queen?'M-24 57Q0 80 24 57':drone?'M-36 -50Q0 -97 36 -50':'M-36 -51Q0 -60 36 -51';
  return path(shape,fill('cell'),'#c58c32',7)+
    stroke(queen?'M-33 -54Q-37 12 -22 45':'M-32 44V-44','#f3c063',3)+
    (age<PEG.egg?ellipse(0,queen?-25:27,4.3,17,fill('larva'),(queen?1:-1)*age*31):
    age<c.cap?larva(Math.min(1,.35+(age-2)*.14)):age<c.pupa?prepupa(c):
    `<g transform="scale(1 ${queen ? -.98 : 1.04})">${bee(c,(age-c.pupa)/(c.adult-c.pupa))}</g>`)+
    (closed?stroke(edge,'#855533',12)+stroke(edge,'#e2a94a',6.2):stroke(edge,'#633917',3));
}
export function development(age){
  return `<svg class="queenPlate" viewBox="0 0 675 212" role="img" aria-label="Illustrated queen, worker and drone at the selected age">${defs()}
    <rect width="675" height="212" fill="${fill('board')}"/>
    ${castes.map((c,i)=>`<g transform="translate(${112.5+225*i} 104)">
      ${ellipse(0,0,86,86,fill('air'))}${ellipse(0,0,90,90,'none',0,'stroke="#f8dc8a85" stroke-dasharray="1 5" stroke-width="2"')}
      ${cell(c,age)}
    </g>`).join('')}
    ${stroke('M225 23V189M450 23V189','#a9c7ad5a')}
  </svg>`;
}

export const cases=[
  {key:'cup',title:'Empty queen cup',caption:'A wax cup hangs open. It may remain unused. One empty cup alone is weak evidence for a coming swarm.',check:'Does a later visit show an occupied or lengthening cell? Are the central frames crowded?'},
  {key:'edge',title:'Swarm preparation',caption:'Several occupied cells near a lower bar and crowded brood comb fit a swarm hypothesis. Sometimes cells for other purposes occur here too.',check:'Compare space and laying history. Did a large group just leave? A missing queen is harder to interpret in a single frame.'},
  {key:'emergency',title:'Emergency rearing',caption:'After a sudden queen loss, workers can remodel cells around very young female brood. Eggs from earlier laying can still be present.',check:'Check dates, earlier visits and whether young brood was available. One frame without eggs is inconclusive.'},
  {key:'change',title:'Supersedure',caption:'A colony can replace its queen without dividing. A daughter may briefly coexist with her mother. Laying can continue or pause.',check:'Look at brood on more than one visit. Empty cells can also reflect poor nutrition, brood disease, removal of unhealthy brood or cells that just emptied.'}
];
function queenCell(x,y,scale,empty=false,open=false){
  const coat='M-28 -36C-39 -20 -22 1 -22 13Q-17 51 -1 54Q19 51 23 13C26 -2 36 -23 27 -36Q-1 -46 -28 -36Z';
  const detail=numbers(52,i=>{
    const u=i%7,v=Math.floor(i/7),r=noise(8,i,x);
    const left=(u-3)*(7.6-v*.53)+r*4;
    const top=v*10-31+r*3;
    return ellipse(left,top,2+r*1.8,2.3+r*2,i%3?'#6a381b65':'#f4cb6f86',u*6)+
      stroke('M'+(left-1)+' '+(top-3)+'l3 1','#ffe3a461',1);
  });
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    ${empty?path('M-28 -19Q-43 11 -31 21Q0 45 31 21Q43 11 26 -19Q-3 -32 -28 -19Z',fill('gold'),'#784524',2):
    path(coat,fill('gold'),'#784524',2)+detail}
    ${empty||open?ellipse(0,empty?17:43,empty?28:17,empty?15:12,'#f4bc63')+
      ellipse(0,empty?17:43,empty?23:13,empty?11:8,fill('cell'))+(open?ellipse(1,42,7,3.8,'#ead8b2'):''):''}
  </g>`;
}
export function example(i){
  const comb=numbers(12,j=>numbers(22,k=>{
    const x=(k-.3)*32+j%2*16,y=11+j*27,r=noise(301*i,j,k+700);
    const near=Math.hypot((x-337)*.56,y-150)<143;
    const gap=r<(i===3 ? .41 : .1);
    const dark=!near||gap;
    const fillTone=dark?fill('cell'):r>.91?fill('shell'):fill('gold');
    const rim=path('M0 -18L15.6 -9V9L0 18L-15.6 9V-9Z',fillTone,'#d59236',1.8);
    const inside=dark?ellipse(0,1,12.2,13.2,'#351d0e75')+stroke('M-11 -4L0 -11L10 -4','#e0a2525e'):
      stroke('M-10 -3Q-2 -14 9 -5','#fff7b236',3)+ellipse(4,5,2,2,'#8956374f');
    const brood=near&&dark&&r<.088&&i!==3?larva(.33):'';
    const egg=near&&gap&&r>.31&&i===3?ellipse(1,-1,1.5,5.6,'#f5eed8',22):'';
    return `<g transform="translate(${x.toFixed(1)} ${y})">${rim}${inside}${brood}${egg}</g>`;
  }));
  const cells=[
    queenCell(314,222,1.26,true),
    queenCell(214,221,.99)+queenCell(286,209,1.1,false,true)+queenCell(442,224,1.04),
    queenCell(237,99,.86,false,true)+queenCell(303,155,1.18)+queenCell(466,78,.85),
    queenCell(302,116,1.28,false,true)
  ];
  const insect=`<g transform="translate(531 145) rotate(45) scale(.57)">${bee(castes[1])}</g>`;
  return `<svg class="queenPlate" viewBox="0 0 675 296" role="img" aria-label="${cases[i].title}">
    ${defs()}<rect width="675" height="296" fill="#613a20"/>${comb}
    ${path('M0 225Q95 223 197 226T350 224T675 226V296H0Z','#25180e')}
    ${path('M0 253H675V296H0Z','#c28441')}${stroke('M0 255H675','#ffc862',4)}
    ${numbers(58,j=>{const x=noise(878,j,4)*636,y=noise(877,j,3)*32+259;return stroke(`M${x.toFixed()} ${y.toFixed()}l${(14+noise(740,j,2)*50).toFixed()} -1`,'#6b371959',1+j%2)})}
    ${cells[i]}${insect}
    <g transform="translate(137 69) rotate(-56) scale(.53)">${bee(castes[1])}</g>
  </svg>`;
}

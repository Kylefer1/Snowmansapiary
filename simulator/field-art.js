// Original miniature, drawn in a single perspective for comparison. All
// coordinates refer to the fictional district. No maps or geolocation API.
import {noise} from './core.js?v=1-24-0';
import {field,plotType} from './flora.js?v=1-24-0';
import {button as b,esc} from './ui.js?v=1-24-0';

const plots={
  willow:[94,128],fruit:[266,91],clover:[460,91],alfalfa:[626,159],
  sunflower:[550,314],goldenrod:[290,340],aster:[103,275]
};
const colors={
  willow:['#ffde70','#edd5a3'],fruit:['#fff3ea','#f3bdbd'],clover:['#efd9f6','#b677bb'],
  alfalfa:['#e7d0ee','#9573a4'],sunflower:['#ffda58','#d98813'],
  goldenrod:['#ffde64','#edaf17'],aster:['#dcc6fb','#986baf']
};
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const sprig=(x,y,s,name)=>`<use href="#fm-${name}" transform="translate(${x} ${y}) scale(${s})"/>`;
function miniature(g,w,r,chosen){
  const winter=w.snow||w.j<56||w.j>317,straw=w.drought||r.moisture<20;
  const [meadow,grass,bush,crop,woods,bank]=winter?
    ['#d5ded7','#e8ece1','#819882','#c2c8bf','#527565','#a5b6aa']:
    straw?['#c4ad62','#d6bb70','#8a924c','#b59041','#496947','#987546']:
    w.j>242?['#b3a259','#d8bf75','#959849','#afb352','#537142','#948854']:
    ['#95b777','#c5d590','#769556','#aabd62','#356952','#77925b'];
  const patch=Object.fromEntries(r.sources.map(o=>[o.key,o]));
  function flower(k,x,y,s=1){
    const q=patch[k];
    if(winter||!q.bloom)return '';
    const [light,dark]=colors[k];
    const visible=q.flow>.1?'1':'.52';
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${visible}"><ellipse cx="0" cy="1" rx="3.4" ry="1.25" fill="#1f513651"/>
      <path d="M0 0L-1 -7M0 -2L3 -5" stroke="#406334" stroke-width="1.4" fill="none"/>
      <ellipse cx="-1" cy="-7" rx="${k==='clover'?1.4:3.2}" ry="${k==='clover'?4:2.7}" fill="${light}"/>
      <ellipse cx="-1" cy="-6.8" rx="1.6" ry="1.36" fill="${k==='sunflower'?'#754520':dark}"/></g>`;
  }
  // Schematic planted strips below the home stands. Flowering and spent
  // beds use the same crop window and growth state as the field report.
  const f=field(g);
  const strips=f.beds.map((bed,i)=>{
    const p=plotType(bed.key),k=p.plants.find(name=>patch[name].bloom);
    const ready=k&&!winter&&!bed.spent&&bed.growth>=p.days;
    const tone=winter?'#a9b2a0':bed.spent?'#bfa066':f.water?'#674432':'#906043';
    const sprout=i=>ready?flower(k,i*4.2,0,.86):bed.spent||winter||!bed.growth?'':
      `<path d="M${i*4.2} 0l-1.7 -3m1.7 3l2.5 -4" stroke="${bed.condition>60?'#52723d':'#b88438'}" stroke-width="1.6"/>`;
    return `<g data-bed="${bed.key}" transform="translate(${263+i%3*55} ${270+Math.floor(i/3)*16})">
      <path d="M-6 3L-1 -5H46L43 3Z" fill="${tone}" stroke="#654933aa"/>
      ${repeat(11,sprout)}
      ${f.water&&!bed.spent?'<path d="M-5 3H43" stroke="#74cfdf" stroke-width="2"/>':''}
    </g>`;
  }).join('');
  const random=(i,a)=>noise(963,i,a);
  function flecks(k,n,x,y,width,depth,skew=0){
    let shape='';
    for(let i=0;i<n;i++){
      const a=random(i,x),b=random(i,y);
      const xx=Math.round(x+a*width),yy=Math.round(y+b*depth+a*skew);
      if(i/Math.max(1,n)<Math.min(1,patch[k].bloom*(.4+patch[k].base))){
        shape+=flower(k,xx,yy,(i%3+4)*.17);
      }else shape+=`<path d="M${xx} ${yy}l1 -3 2 2" fill="none" stroke="${bank}" stroke-width="1.6"/>`;
    }
    return shape;
  }
  const canopy=patch.fruit.bloom&&!winter?'#f8ded2':bush;
  const [x,y]=plots[chosen];
  const d=`M350 217Q${Math.round((x+350)/2+22)} ${Math.round((y+217)/2-70)} ${x} ${y}`;
  const motion=g.settings.motion&&w.flight>.08&&patch[chosen].weight>0;
  return `<svg viewBox="0 0 720 418" aria-hidden="true" class="districtArt" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <g id="fm-tree">
        <ellipse cx="4" cy="2" rx="17" ry="5" fill="#26452c42"/>
        <path d="M0 2L1 -13" stroke="#76502e" stroke-width="4"/>
        <path d="M-12 -10Q-22 -19 -12 -28Q-14 -43 -2 -44Q11 -49 13 -34Q23 -24 15 -12Q5 -4 -12 -10Z" fill="${woods}"/>
        <path d="M-13 -14Q-21 -20 -10 -30Q-13 -37 -3 -41Q7 -44 8 -34Q17 -22 8 -19Q4 -11 -13 -14Z" fill="${bush}"/>
        <path d="M-12 -26Q-11 -39 1 -38Q8 -30 0 -28Z" fill="#f4ebae55"/>
      </g>
      <g id="fm-orchard">
        <ellipse cx="8" cy="1" rx="16" ry="5" fill="#2f55393f"/>
        <path d="M0 1L1 -16M0 -7L-5 -14" fill="none" stroke="#633d2e" stroke-width="3"/>
        <path d="M-12 -7Q-20 -13 -12 -23Q-12 -31 0 -32Q10 -34 13 -23Q20 -12 11 -8Q-2 -4 -12 -7" fill="${woods}"/>
        <path d="M-12 -12Q-20 -18 -10 -24Q-12 -30 -1 -33Q9 -35 10 -25Q18 -14 6 -11Q-5 -9 -12 -12" fill="${canopy}"/>
        <path d="M-9 -20L-4 -20M-3 -26L2 -26M4 -16L6 -16" stroke="#fff8d882" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g id="fm-hive"><path d="M-12 -9L10 -10 18 -6 -2 -4Z" fill="#65482e66"/>
        <path d="M-10 -8V-30H6V-8" fill="#ffefc9" stroke="#8e693e" stroke-width="1.4"/>
        <path d="M-10 -19H6M-10 -14H6" stroke="#4b7e6c" stroke-width="6"/>
        <path d="M6 -30L12 -34V-12L6 -8Z" fill="#436856"/>
        <path d="M-12 -27L-12 -32 -4 -35H13V-30L6 -26Z" fill="#435755"/>
        <path d="M-12 -32L-4 -36H13L6 -32Z" fill="#ecf2dd"/>
        <path d="M-10 -8H6" stroke="#473b2e" stroke-width="2"/>
      </g>
      <linearGradient id="fm-brush" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4c2" stop-opacity=".19"/><stop offset="1" stop-color="#153f36" stop-opacity=".19"/></linearGradient>
      <clipPath id="fm-hay"><path d="M512 6L742 51V220L469 192Z"/></clipPath>
    </defs>
    <rect width="720" height="418" fill="${meadow}"/>
    <path d="M0 2L180 10 236 149 6 250Z" fill="${grass}"/>
    <path d="M142 15L358 8 344 128 213 151Z" fill="${bush}"/>
    <path d="M328 8L550 0 462 182 342 169Z" fill="${grass}"/>
    <path d="M0 233L224 217 267 341 128 421H0Z" fill="${grass}"/>
    <path d="M151 420L276 272 454 232 492 425Z" fill="${crop}"/>
    <path d="M430 258L733 223V420H478Z" fill="${patch.sunflower.bloom&&!winter?'#947d33':bank}"/>
    <g clip-path="url(#fm-hay)"><rect x="435" width="315" height="235" fill="${patch.alfalfa.cut?'#c8ac71':crop}"/>
      ${repeat(17,i=>`<path d="M${465+i*21} -8l-66 242" stroke="${patch.alfalfa.cut?'#90724c':bush}" stroke-width="12" opacity=".6"/>`)}
    </g>
    <path d="M52 -9C69 61 177 84 135 145C109 194 36 156 1 237M18 179Q32 228 142 285T200 430" fill="none" stroke="${bank}" stroke-width="33"/>
    <path d="M52 -9C69 61 177 84 135 145C109 194 36 156 1 237M18 179Q32 228 142 285T200 430" fill="none" stroke="${winter?'#9ababf':'#6cabb8'}" stroke-width="${straw?12:23}"/>
    <path d="M57 -9C74 61 182 84 140 145C114 194 41 156 6 237M18 179Q32 228 142 285T200 430" fill="none" stroke="#daeacf9c" stroke-width="3" stroke-dasharray="26 16"/>
    ${repeat(27,i=>sprig(i*28,18+Math.round(7*Math.sin(i*1.5)),1.18,'tree'))}
    ${repeat(24,i=>sprig(173+i%6*28+Math.floor(i/6)*9,60+Math.floor(i/6)*25-2*(i%6),.84,'orchard'))}
    ${repeat(13,i=>sprig(12+Math.round(random(i,11)*88),43+i*10,(88+i*2)*.01,'tree'))}
    ${flecks('willow',42,63,66,49,91)}
    ${flecks('clover',108,359,30,115,95,11)}
    ${patch.alfalfa.cut?repeat(6,i=>`<g transform="translate(${546+i%3*63} ${89+Math.floor(i/3)*79})"><path d="M0 0V-17L13 -20 24 -14V0Z" fill="#936434"/><ellipse rx="9" ry="10" cy="-9" fill="#edc477"/></g>`):flecks('alfalfa',65,539,68,170,84,22)}
    <path d="M-60 323Q170 320 296 214Q348 146 434 196C543 238 663 219 762 194M278 221L441 -15" fill="none" stroke="${bank}" stroke-width="24"/>
    <path d="M-60 323Q170 320 296 214Q348 146 434 196C543 238 663 219 762 194M278 221L441 -15" fill="none" stroke="${winter?'#b6bcb4':'#e4cf99'}" stroke-width="17"/>
    <path d="M141 294L185 279" stroke="#89613d" stroke-width="25"/><path d="M141 294L185 279" stroke="#bd9160" stroke-width="23" stroke-dasharray="4 1"/>
    ${flecks('aster',56,13,241,123,42,5)}
    ${flecks('goldenrod',105,263,311,162,75,-16)}
    ${repeat(8,j=>`<path d="M${472+j*4} ${265+j*21}l255 -20" stroke="${winter?'#9caa91':'#585d26'}" stroke-width="11" opacity=".19"/>`)}
    ${repeat(8,j=>repeat(11,i=>flower('sunflower',476+i*22+j*4,264+j*21-i*1.74,1.22)))}
    ${repeat(12,i=>sprig(446+i*25,269-Math.round(2.7*i),.93,'tree'))}
    ${repeat(9,i=>sprig(238+i*21,414+Math.round(10*Math.sin(i)),1.17,'tree'))}
    <path d="M244 252Q292 165 372 171Q432 176 448 256Q332 295 244 252" fill="${grass}"/>
    <path d="M265 229L265 246 357 259 418 245V219" fill="none" stroke="#647553" stroke-width="5" stroke-dasharray="3 3"/>
    ${repeat(Math.min(5,r.density),i=>sprig(345+[0,-30,27,-16,18][i],231+[0,3,1,18,20][i],1.09,'hive'))}
    ${strips}
    <g transform="translate(185 219)"><path d="M-19 -28H29V5H-19Z" fill="#a2482e"/><path d="M-19 -27L5 -48 29 -27Z" fill="#c46c45"/>
      <path d="M29 -27L5 -48H48L76 -31Z" fill="#526d6b"/>
      <path d="M29 -27L76 -31V-3L29 5Z" fill="#773e2e"/>
      <path d="M-23 -23L5 -48 31 -24M-7 5V-15H15V5M-7 -14L15 5M15 -14L-7 5" stroke="#f6edc8" fill="none" stroke-width="3.4"/></g>
    <rect width="720" height="418" fill="url(#fm-brush)"/>
    ${r.density&&patch[chosen].weight>0?`<path d="${d}" stroke="#223f34" stroke-opacity=".5" stroke-width="5" fill="none"/><path d="${d}" stroke="#fffde4" stroke-width="3" stroke-dasharray="7 8" stroke-linecap="round" fill="none"/>
    ${motion?`<g class="mapFlight"><ellipse rx="12" ry="8" fill="#efb638" stroke="#393221" stroke-width="3"/><path d="M-4 -7V7M4 -7V7" stroke="#37291c" stroke-width="4"/><ellipse cy="-8" rx="6" ry="8" fill="#ffffffbb"/><animateMotion path="${d}" dur="5s" repeatCount="indefinite" rotate="auto"/></g>`:''}`:''}
  </svg>`;
}
export function fieldImage(g,w,r,key){
  return `<div class="districtMap" id="forageMap">${miniature(g,w,r,key)}
    ${r.sources.map(({p,weight},i)=>{
      const [x,y]=plots[p.key],is=p.key===key;
      return b('patch',String(i+1),p.key,'fieldMark'+(weight?' on':'')+(is?' picked':''),
        `aria-label="${esc(p.name)}" aria-pressed="${is}" title="${esc(p.name)}" style="left:${x/7.2}%;top:${y/4.18}%"`);
    }).join('')}
  </div>`;
}

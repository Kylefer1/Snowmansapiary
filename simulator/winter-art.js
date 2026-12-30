// Hand-built cross-section of a teaching hive. Geometry belongs to the
// exercise only. No rendering code can look up colony state or seeded rolls.
const many=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('');
const mark=(i,k=1)=>(Math.sin(i*14.317+k*4.56)+1)*.5;

function trees(){
  return many(14,i=>{
    const x=5+i*37,y=214+mark(i)*31,r=22+mark(i,3)*44;
    return `<g transform="translate(${x},${y}) scale(${r/55})"><path stroke="#284c51" stroke-width="6" d="M0 8V-38"/><path fill="#365a5a" d="M0-100l-20 43h8l-14 25h10l-17 24q33 8 66 0L16-32h10L12-57h8z"/><path fill="#dcf1eb" d="M0-100l-20 43 13-7 4 3 5-7 14 8zm-12 43-14 25 17-6-9 2zm-4 25-17 24 20-7-10 1z"/></g>`;
  });
}
function flakes(){
  return many(57,i=>`<circle cx="${(i*117)%480}" cy="${(i*83)%226}" r="${mark(i)*1.7+.48}" fill="#fff" opacity=".52"/>`);
}
function grains(){
  return many(28,i=>{
    const h=78+(i*17)%162;
    return `<path d="M${i%2===0?93:383} ${h}q3 5 0 14" stroke="#875130" stroke-width="1.3" opacity=".54"/>`;
  });
}
function knot(count){
  return many(count,i=>{
    const t=i*2.39996,d=Math.sqrt((i+.4)/count);
    const x=Math.round(235+77*Math.cos(t)*d+mark(i*8)*6),y=Math.round(181+44*Math.sin(t)*d+mark(i*3)*4);
    const angle=50*Math.sin(4*i)+70*Math.cos(t*.38)+(i%2?180:0);
    return `<use href="#frost-worker" transform="translate(${x} ${y}) rotate(${Math.round(angle)}) scale(${(.76+.25*mark(i,3)).toFixed(2)})" color="${['#dc9835','#b66223','#edb755','#b27b3d','#c57c28'][i%5]}"/>`;
  });
}
export function winterDrawing(key,days,{feed,honey}){
  const gap=key!=='above',solid=key==='solid',mild=key==='thaw'&&days===7;
  const shifted=key==='thaw'&&days>=7;
  // Show the small accessible patch separately. The honey and supplemental
  // food are the remainders from foodTrial, not another consumption model.
  const patch=gap?Math.max(0,honey-630):0;
  const lifted=shifted?77:0;
  const climb=Math.round((gap?630-honey:640-honey)*.22);
  const rim=solid?`<path d="M189 125v18h97v-18" fill="none" stroke="#64bebb" stroke-width="5"/>
    ${feed?`<g class="solidReserve" transform="translate(238 140) scale(${Math.sqrt(feed/32).toFixed(2)})"><path d="M-45-5q9-10 19-4t16-6q11-7 18-1t20 2q13-4 17 9v5h-90z" fill="#fbfbeb" stroke="#b9d4d9" stroke-width="2"/></g>`:''}`:'';
  const cells=many(8,i=>{
    const x=105+34*i;
    const outer=i<2||i>5;
    const full=gap?outer:!outer;
    const spent=full&&(!gap||shifted&&i>5)?climb:0;
    const top=full?66:105;
    return `<g transform="translate(${x} 0)"><rect x="0" y="58" width="30" height="185" rx="5" fill="#a86d3b" stroke="#dda866" stroke-width="1.7"/>
      <rect x="3" y="63" width="24" height="174" rx="4" fill="#69452d"/>
      ${full?`<rect x="3" y="${top}" width="24" height="${78-spent}" rx="3" fill="url(#frost-nectar)"/>`:''}
      <rect x="3" y="64" width="24" height="171" rx="3" fill="url(#frost-hex)"/>
      <path d="M0 61h30" stroke="#f2c58d" stroke-width="5"/></g>`;
  });
  const nearby=patch?`<g class="nearReserve" transform="translate(238 ${solid?115:137}) scale(${Math.sqrt(patch/10).toFixed(2)})"><rect x="-20" width="40" y="-12" height="12" rx="5" fill="url(#frost-nectar)" stroke="#8d450f"/><rect x="-20" width="40" y="-12" height="12" rx="5" fill="url(#frost-hex)"/></g>`:'';
  const route=gap&&!shifted?
    `<path d="M217 120H152l7-7m-7 7 7 7M260 120h65l-7-7m7 7-7 7" stroke-dasharray="5 4" stroke-width="3" stroke="#ffce9b" fill="none"/>
      <path d="M180 109l17 21m-17 0 17-21M280 109l17 21m-17 0 17-21" stroke="#ffede1" stroke-width="4"/>`:
    `<path d="M${shifted?324:238} 160V105m-10 10 10-10 10 10" stroke="#fff" stroke-width="4" fill="none"/>`;
  return `<svg viewBox="0 0 480 292" class="frostDrawing" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="frost-sky" x2="0" y2="1"><stop stop-color="${mild?'#599793':'#294763'}"/><stop offset="1" stop-color="#d4e4dc"/></linearGradient>
      <linearGradient id="frost-nectar" x2="0" y2="1"><stop stop-color="#fff1a5"/><stop offset=".75" stop-color="#ffb234"/><stop offset="1" stop-color="#ed8424"/></linearGradient>
      <linearGradient id="frost-wood" x2="0" y2="1"><stop stop-color="#efc681"/><stop offset="1" stop-color="#ae6841"/></linearGradient>
      <pattern id="frost-hex" width="14" height="8" patternUnits="userSpaceOnUse"><path d="M-2 0l2 4h5l2-4-2-4H0zm7 4 2 4h5l2-4-2-4H7z" stroke="#59331b" fill="none" stroke-width=".85" opacity=".58"/></pattern>
      <g id="frost-worker"><path d="M-4-3q-6-2-10 3 5 5 10 3h3v-6Z" fill="currentColor" stroke="#321e16"/>
        <path d="M-6-3v6m-4-6v6" stroke="#372216" stroke-width="1.8"/>
        <ellipse rx="4.7" ry="3.7" fill="#513423"/><circle cx="5" r="2.75" fill="#211e17"/>
        <path d="M1-1q-8-9-12-5Q-13-2 1 0Q-13 2-11 6 0 5 1 1Z" fill="#ebf4e9" opacity=".58"/>
      </g>
    </defs>
    <rect width="480" height="292" fill="url(#frost-sky)"/>
    <circle cx="423" cy="54" r="25" fill="${mild?'#ffe8a9':'#deede9'}" opacity=".86"/>
    <path d="M0 136Q78 93 171 151T480 111V245H0Z" fill="#c9dddc"/>
    <g opacity=".86">${trees()}</g>${mild?'':flakes()}
    <path d="M0 217Q80 203 174 231T480 213V292H0Z" fill="#e8f3f2"/>
    <ellipse cx="247" cy="278" rx="197" ry="9" fill="#719da3" opacity=".47"/>
    <path d="M104 247h25v32h-25zm241 0h25v32h-25z" fill="#4a4134"/>
    <rect x="84" y="47" width="307" height="211" rx="3" fill="url(#frost-wood)" stroke="#512c1d" stroke-width="2"/>
    ${grains()}
    <rect x="99" y="55" width="277" height="193" fill="#402e22"/>
    ${cells}
    ${route}
    ${shifted?'<ellipse cx="238" cy="183" rx="79" ry="47" fill="none" stroke="#ffead2" stroke-width="2" stroke-dasharray="5 6" opacity=".78"/>':''}
    <g transform="translate(${lifted} ${-Math.max(0,climb)})"><ellipse cx="238" cy="183" rx="79" ry="47" fill="#301e16"/>${knot(149)}</g>
    ${nearby}${rim}
    <rect x="72" y="35" width="331" height="20" rx="4" fill="#364644" stroke="#718581" stroke-width="2"/>
    <path d="M69 39q0-12 13-15 26-14 55-7 85-15 180 1 94-7 87 21z" fill="#f4faf9"/>
    <path d="M75 253H401V266H75Z" fill="#6c4533"/><path d="M105 253H252" stroke="#261c17" stroke-width="6"/>
    <path d="M0 278q61-23 98-18 45 1 60 21l70 11H0Z" fill="#d4e8ea"/>
  </svg>`;
}

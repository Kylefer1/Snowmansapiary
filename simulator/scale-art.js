// Original diagrams. All labels and numeric values are duplicated in HTML.
const columns=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function bee(x,y,t){
  return `<g transform="translate(${x} ${y}) rotate(${t})">
   <ellipse cx="1" cy="2" rx="11" ry="6" fill="#583912" opacity=".29"/>
   <path d="M-3 2l-4 6m8-6 3 5m-4-9 3-5m-6 5-4-6M6 0l3-6M6 0l3 6" fill="none" stroke="#382714" stroke-width="1.6"/>
   <path d="M3 0C2-6-8-7-12 0C-9 6 1 6 3 0" fill="#51331c"/>
   <path d="M-5-4q-2 4 0 8m-3-7q-2 3 0 6m7-7q-2 4 0 8" stroke="#e4a448" stroke-width="2" fill="none"/>
   <circle cx="2" r="4.8" fill="#755032"/><circle cx="7" r="3.2" fill="#3c301f"/>
   <path d="M3-2C-6-14-14-9-8-5L2-1M3 2C-6 14-14 9-8 5L2 1" fill="#eaf8f1" opacity=".76" stroke="#766542"/>
  </g>`;
}
export function probeBoard(width,focus){
  const n=width===8?8:10,bar=358/n;
  const plugs=[[219,133],[62,116],[446,65]];
  const frames=columns(n,i=>{
    const x=i*bar+39,paint=['#c78e4a','#e6b86e','#ddb269','#be7c43','#e7b274'][i%5];
    return `<g transform="translate(${x} 38)">
      <rect width="${bar-5}" height="175" rx="3" fill="${paint}"/>
      <path d="M2 0h${bar-9}M2 1v171" fill="none" stroke="#ffda8a" stroke-width="2" opacity=".76"/>
      ${columns(4,j=>`<path d="M${5+j*bar*.19} 8q${(i+j)%5-3} 36 0 71t0 86" fill="none" stroke="#6c4023" opacity=".34"/>`)}
      <circle cx="${(bar-5)/2}" cy="6" r="1.9" fill="#645344"/>
    </g>`;
  });
  return `<svg class="probeBoard" viewBox="0 0 500 266" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="500" height="266" rx="18" fill="#315849"/>
    <path d="M18 40H407V244H18Z" fill="#203e37"/>
    <rect x="17" y="20" width="400" height="212" fill="#b77c4d" rx="9"/>
    <rect x="24" y="26" width="386" height="198" rx="5" fill="#f7ce81"/>
    <rect x="33" y="34" width="368" height="184" fill="#392a20"/>
    ${frames}
    ${[[56,164,50],[110,70,82],[118,130,96],[156,98,-53],[179,160,40],[233,61,87],[270,137,24],[218,180,-120],[311,103,11],[318,194,-54],[350,61,77],[389,158,-30]].map(a=>bee(...a)).join('')}
    <path d="M420 196C380 175 270 230 219 133M420 199C397 242 47 283 62 116M472 174Q483 123 446 65" fill="none" stroke="#203d3b" stroke-width="5" stroke-linecap="round"/>
    <path d="M420 196C380 175 270 230 219 133M420 199C397 242 47 283 62 116M472 174Q483 123 446 65" fill="none" stroke="#c2d2ca" stroke-width="1.5" opacity=".64"/>
    <rect x="415" y="166" width="71" height="59" rx="7" fill="#152e30" stroke="#84aa94" stroke-width="2"/>
    <rect x="423" y="175" width="55" height="23" rx="3" fill="#8abcaf"/>
    <path d="M427 188h10l5-7 5 12 6-8 6 5 9-10 5 5" fill="none" stroke="#254845" stroke-width="2"/>
    <circle cx="427" cy="211" r="4" fill="#d9ea85"/>
    ${plugs.map(([x,y],i)=>`<g transform="translate(${x} ${y})">
      ${focus===i?'<circle r="30" fill="#ffdf92" opacity=".38"/><circle r="25" fill="none" stroke="#fff6d7" stroke-width="3"/>':''}
      <circle r="18" fill="${focus===i?'#f5c265':'#fff2d7'}" stroke="#233c33" stroke-width="3"/>
      <text x="0" y="7" font-size="21" font-weight="800" text-anchor="middle" fill="#15372f">${i+1}</text>
    </g>`).join('')}
  </svg>`;
}
export function scalePlot(row,index,compare){
  const values=r=>r?.slice(1,7)||[],live=values(row),ref=values(compare);
  const all=[...live,...ref].filter(x=>x!==null);
  const lo=Math.min(...all),hi=Math.max(...all);
  const pad=Math.max(6,Math.round((hi-lo)*.21));
  const min=lo-pad,max=hi+pad;
  const x=i=>76+86*i,y=n=>Math.round(188-156*(n-min)/(max-min));
  const line=(a,from,to)=>a.map((n,i)=>i<from||i>to||n===null?'':x(i)+','+y(n)).join(' ');
  const labels=[max,Math.round((min+max)/2),min];
  const axis=labels.map(v=>`<path d="M62 ${y(v)}H535" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="57" y="${y(v)+5}" text-anchor="end" fill="var(--muted)">${(v/100).toFixed(1)}</text>`).join('');
  return `<svg class="scalePlot" viewBox="0 0 550 242" aria-hidden="true" focusable="false">
    <rect x="${x(index)-23}" y="11" width="46" height="194" rx="11" fill="var(--soft)"/>
    ${axis}
    ${ref.length?`<polyline points="${line(ref,0,5)}" stroke="var(--secondLine)" stroke-width="3.6" fill="none" stroke-dasharray="3 6" stroke-linecap="round"/>`:''}
    ${live[0]!==null?`<polyline points="${line(live,0,4)}" stroke="var(--scaleLine)" stroke-width="4" fill="none" stroke-dasharray="10 5"/>`:''}
    <polyline points="${line(live,4,5)}" stroke="var(--scaleLine)" stroke-width="4" fill="none"/>
    ${live.map((n,i)=>n===null?'':`<circle cx="${x(i)}" cy="${y(n)}" r="${index===i?10:6}" fill="${index===i?'var(--yellow)':'var(--cream)'}" stroke="var(--scaleLine)" stroke-width="3"/><text x="${x(i)}" y="228" fill="var(--ink)" text-anchor="middle">${i+1}</text>`).join('')}
  </svg>`;
}

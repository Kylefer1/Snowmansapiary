// The chart is read-only. Never use hidden cohort values for the plot or cursor.
import {stamp,clamp} from './core.js?v=1-23-3';
import {button,esc,hint,fold} from './ui.js?v=1-23-3';

const metrics={
  adults:{name:'Adults',i:1,units:' bees',line:'Modeled range • shaded'},
  weight:{name:'Weight',i:4,units:' lb',line:'Hive, equipment and food'},
  flight:{name:'Traffic',i:5,units:' / 100',line:'Relative entrance activity'},
  air:{name:'Air',i:6,units:'°F',line:'Inside air temperature'},
  humidity:{name:'Humidity',i:7,units:'%',line:'Inside humidity'}
};
const number=n=>n.toLocaleString('en-US');
function summary(row,m){
  const [day,,low,high]=row;
  return stamp(day)+' • '+number(row[m.i])+m.units+(m.i===1?' ('+number(low)+'–'+number(high)+')':'');
}
export function trendView(sensor,metric='adults'){
  const rows=sensor.series||[];
  if(!rows.length)return hint(sensor.preJump?'The disconnected monitor’s last reading belongs to the previous calendar. Service it to start a fresh series.':'A new trend starts with the next working reading.');
  if(rows.length===1)return hint('First data point saved. Watch the trend here after another game day.');
  const m=Object.hasOwn(metrics,metric)?metrics[metric]:metrics.adults,first=rows[0][0],last=rows.at(-1)[0];
  const lo=Math.min(...rows.map(r=>r[m.i===1?2:m.i])),hi=Math.max(...rows.map(r=>r[m.i===1?3:m.i]));
  const pad=Math.max(1,Math.round((hi-lo)*.12)),fixed=m.i===5||m.i===7;
  const bottom=fixed?0:Math.max(m.i===6?-100:0,lo-pad),top=fixed?100:hi+pad;
  const x=r=>+(46+254*(r[0]-first)/Math.max(1,last-first)).toFixed(2);
  const y=n=>+(106-92*(n-bottom)/(top-bottom)).toFixed(2);
  const path=(points,i)=>points.map(r=>x(r)+','+y(r[i])).join(' ');
  const groups=[];
  for(const r of rows){
    if(!groups.length||r[0]!==groups.at(-1).at(-1)[0]+1)groups.push([]);
    groups.at(-1).push(r);
  }
  const curves=groups.map(group=>{
    const band=m.i===1&&group.length>1?`<polygon points="${path(group,3)} ${path([...group].reverse(),2)}" fill="currentColor" fill-opacity=".16"/>`:'';
    return band+(group.length===1?`<circle cx="${x(group[0])}" cy="${y(group[0][m.i])}" r="3" fill="currentColor"/>`:
      `<polyline points="${path(group,m.i)}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.5" stroke-linejoin="round"/>`);
  }).join('');
  const firstLabel=stamp(first).split(', ')[1],lastLabel=stamp(last).split(', ')[1];
  const labels=[top,Math.round((top+bottom)/2),bottom].map(n=>`<line x1="46" x2="300" y1="${y(n)}" y2="${y(n)}" stroke="var(--line)"/><text x="41" y="${y(n)+4}" text-anchor="end">${number(n)}</text>`).join('');
  const label=summary(rows.at(-1),m);
  return `<section class="trends" aria-label="Monitor history">
    <div class="trendHeading"><strong>${rows.length} readings</strong><small>${m.line}</small></div>
    <div class="metrics">${Object.entries(metrics).map(([k,v])=>button('metric',v.name,k,m===v?'primary':'quiet','aria-pressed="'+(m===v)+'"')).join('')}</div>
    <svg class="trendPlot" viewBox="0 0 312 137" role="img" aria-label="${esc(m.name)} from ${firstLabel} to ${lastLabel}. ${esc(label)}">
      ${labels}${curves}
      <text x="46" y="126">${firstLabel}</text><text x="300" y="126" text-anchor="end">${lastLabel}</text>
      <line data-cursor x1="300" x2="300" y1="10" y2="110" stroke="var(--muted)" stroke-dasharray="3 3"/>
      <circle data-dot cx="300" cy="${y(rows.at(-1)[m.i])}" r="4.4" stroke="var(--ink)" stroke-width="1.7" fill="var(--yellow)"/>
    </svg>
    <output for="readingPicker">${esc(label)}</output>
    <input id="readingPicker" type="range" min="0" max="${rows.length-1}" step="1" value="${rows.length-1}" aria-label="Review monitor readings" aria-valuetext="${esc(label)}">
    ${hint('Drag the slider or use arrow keys to review up to 31 days.'+(groups.length>1?' A gap marks a day without a reading.':''))}
    ${fold('Daily sensor log',`<ol class="notes">${[...rows].reverse().map(r=>`<li><strong>${stamp(r[0])} • ${number(r[1])} estimated adults</strong><small>Range ${number(r[2])}–${number(r[3])} • ${r[4]} lb • traffic ${r[5]}/100 • ${r[6]}°F • ${r[7]}% humidity</small></li>`).join('')}</ol>`)}
    ${rows.map((r,i)=>`<span hidden data-point="${i}" data-x="${x(r)}" data-y="${y(r[m.i])}">${esc(summary(r,m))}</span>`).join('')}
  </section>`;
}
export function reviewReading(el){
  const chart=el.closest('.trends'),i=clamp(Number(el.value),0,Number(el.max));
  const point=chart?.querySelector('[data-point="'+i+'"]');
  if(!point)return;
  chart.querySelector('output').textContent=point.textContent;
  el.setAttribute('aria-valuetext',point.textContent);
  const bar=chart.querySelector('[data-cursor]'),dot=chart.querySelector('[data-dot]');
  for(const key of ['x1','x2'])bar.setAttribute(key,point.dataset.x);
  dot.setAttribute('cx',point.dataset.x);dot.setAttribute('cy',point.dataset.y);
}

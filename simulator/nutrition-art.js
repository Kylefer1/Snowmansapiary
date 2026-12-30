// Sampled wax cells, not a guessed picture of what might be elsewhere.
// Use shape as well as color. The visible tally acts as the text version.
export const marks=['Eggs','Open larvae','Brood caps','Stored pollen','Honey caps','Open cells','Undrawn'];
const wax=['#613222','#572d22','#bd6530','#ffae2c','#f8d78b','#45271b','#272c25'];
const details=[
  '<path d="M-1 2L1-2.5" stroke="ivory" stroke-width="2.3" stroke-linecap="round"/>',
  '<path d="M3.8-1C2-5.4-4.6-4.3-4.3.2S2 6 3.4 2L2 .6" stroke="#fff3d1" stroke-width="2.7" fill="none" stroke-linecap="round"/>',
  '<path d="M-3-1L1-4M-4 3L4-3M0 4L4 1" stroke="#813b1c" stroke-width="1.35" stroke-linecap="round"/>',
  '<path d="M-2-1.6h.2M2.5-1.3h.2M0 2.6h.2" stroke="#763713" stroke-width="3.2" stroke-linecap="round"/>',
  '<path d="M-4 0H4" stroke="#fff8d1" stroke-width="3.1" stroke-linecap="round"/>',
  '<circle r="3.6" fill="none" stroke="#a26536" stroke-width="1.1"/>',
  '<path d="M-2.5-2.5L2.5 2.5M2.5-2.5L-2.5 2.5" stroke="#dcdacf" stroke-width="1.25"/>'
];
const hex='M0-9L7.8-4.5V4.5L0 9-7.8 4.5V-4.5Z';
const symbol=k=>'<path fill="'+wax[k]+'" stroke="#be854a" stroke-width=".8" d="'+hex+'"/>'+details[k];
export const marker=k=>'<svg class="bandKey" width="24" height="24" viewBox="-10 -10 20 20" aria-hidden="true">'+symbol(k)+'</svg>';
export function cells(record,focus){
  const name='food-grid-'+record.layer+'-'+record.frame+'-'+record.side;
  const drawing=[...record.bands].map((k,i)=>{
    const row=Math.floor(i/16);
    const x=15+(i%16)*16+8*(row%2),y=17+row*14;
    const faded=focus>=0&&+k!==focus;
    return `<g transform="translate(${x},${y})" opacity="${faded?.16:1}">${symbol(+k)}</g>`;
  }).join('');
  return `<svg viewBox="0 0 278 146" class="bandGrid" data-face="${name}" aria-hidden="true">
    <rect width="278" height="146" rx="6" fill="#b47640"/>
    <path d="M2 4H273M3 142H273" stroke="#f5c77c" stroke-width="2"/>
    <rect x="5" y="7" width="268" height="132" fill="#302118"/>${drawing}</svg>`;
}
export const measures={loss:'Younger larvae lost to shortage',larvae:'Living open larvae',honey:'Honey in ounces',pollen:'Stored pollen index'};
export function trajectories(pair,day,key){
  const last=pair[0].length-1;
  const maximum=Math.max(1,...pair.flatMap(a=>a.map(r=>r[key])));
  const tick=10**Math.max(0,Math.floor(Math.log10(maximum))-1);
  const top=Math.ceil(maximum/tick)*tick;
  const x=n=>52+28*n,y=v=>139-116*v/top;
  const curve=(a,i)=>{
    const point=a[day],px=x(day),py=y(point[key]);
    return `<g stroke="var(--arm${i})" fill="none">
      <polyline stroke-width="${i?2.6:3.6}" points="${a.map(p=>x(p.day)+','+y(p[key])).join(' ')}"
       stroke-linejoin="round" ${i?'stroke-dasharray="6 4"':''}/>
      ${i?`<path d="M${px} ${py-4}l4 4-4 4-4-4Z" fill="var(--arm1)"/>`:`<circle cx="${px}" cy="${py}" r="7" fill="var(--cream)" stroke-width="2.4"/>`}</g>`;
  };
  return `<svg viewBox="0 0 402 168" class="foodGraph" aria-hidden="true">
    <g fill="currentColor" font-size="14" font-family="inherit" text-anchor="end">
    ${[0,.5,1].map(k=>`<path d="M50 ${y(top*k)}H392" stroke="var(--line)"/>
    <text x="44" y="${y(top*k)+5}">${top*k}</text>`).join('')}</g>
    <path d="M${x(day)} 13V144" stroke="currentColor" stroke-dasharray="3 3"/>
    ${pair.map(curve).join('')}
    <g fill="currentColor" font-size="14" text-anchor="middle">
    ${[0,2,4,6,8,10,last].map(k=>`<text x="${x(k)}" y="161">${k}</text>`).join('')}</g></svg>`;
}

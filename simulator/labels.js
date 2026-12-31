// One-bit artwork only. Saved labels never contain paths, URLs or HTML.
import {dollars} from './core.js?v=1-23-3';
import {printingCost} from './honey.js?v=1-23-3';
import {fold,hidden,hint,line,number,row,jar} from './ui.js?v=1-23-3';

export const seedStamp=['00011000','00100100','01011010','10111101','01100110','00111100','00100100','00011000'].join('');
export function costBreakdown(qty){
  const n=Number(qty);
  if(!Number.isSafeInteger(n)||n<1||n>100000)return hint('Choose between 1 and 100,000 labels.');
  const c=printingCost(n);
  return Object.entries({hand:'Handwritten',printed:'Supplier',inkjet:'Inkjet',thermal:'Thermal'}).map(([k,name])=>
    line(name,dollars(c[k])+' total • '+(c[k]/n).toFixed(1)+'¢ each')).join('')+
    hint('Buying a printer now would '+(Math.min(c.inkjet,c.thermal)<c.printed?'save ':'cost ')+
      dollars(Math.abs(c.printed-Math.min(c.inkjet,c.thermal)))+
      (Math.min(c.inkjet,c.thermal)<c.printed?' compared with a supplier.':' more than ordering printed labels.')+
      ' Includes full packs and required service. Excludes jars, lids and owner time.');
}
export const compareLabels=()=>fold('Compare print costs',number('compare','Labels to make',500,1,100000)+
  '<div id="printEstimate" aria-live="polite">'+costBreakdown(500)+'</div>');

function editorCells(bits){
  return Array.from(bits,(v,i)=>`<button type="button" data-pixel="${i}" aria-pressed="${v==='1'}" aria-label="Row ${1+(i>>3)}, column ${1+(i%8)}" tabindex="${i?'-1':'0'}"></button>`).join('');
}
export function studio(g){
  const motif=g.motif||seedStamp;
  return hidden('motif',motif)+fold('Draw a custom stamp',
    hint('Tap a square or use arrows and Space. Your stamp appears on the jar. Approve the proof to save it.')+
    `<div class="stampGrid" role="group" aria-label="Eight by eight label stamp">${editorCells(motif)}</div>`+
    row('<button type="button" data-stamp="clear">Clear grid</button>','<button type="button" data-stamp="seed">Starter design</button>'),g.art==='Custom');
}
export function showProof(form){
  if(!form)return;
  const x=form.elements,preview=document.querySelector('#jarPreview');
  const oz=document.querySelector('[data-form=jars] select[name=size]')?.value||16;
  if(preview)preview.innerHTML=jar(x.namedItem('name').value,x.art.value,x.ink.value,+oz,x.motif.value);
}
export function bindStudio(container){
  container.addEventListener('click',e=>{
    const cell=e.target.closest('button[data-pixel],button[data-stamp]');
    if(!cell)return;
    const form=cell.form,x=form.elements,bits=x.motif.value.split('');
    const index=Number(cell.dataset.pixel);
    if(Number.isInteger(index))bits[index]=bits[index]==='1'?'0':'1';
    else bits.splice(0,64,...(cell.dataset.stamp==='seed'?seedStamp:'0'.repeat(64)));
    x.art.value='Custom';x.motif.value=bits.join('');
    form.querySelectorAll('[data-pixel]').forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(bits[i]==='1'));
      if(Number.isInteger(index))el.tabIndex=index===i?0:-1;
    });
    showProof(form);
  });
  container.addEventListener('keydown',e=>{
    const v=e.target.dataset.pixel;if(v===undefined)return;
    const d=({ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1})[e.key];if(!d)return;
    e.preventDefault();
    const next=e.target.form.querySelector('[data-pixel="'+((+v+d+64)%64)+'"]');
    e.target.tabIndex=-1;next.tabIndex=0;next.focus();
  });
  container.addEventListener('input',e=>{
    if(e.target.name==='compare')document.querySelector('#printEstimate').innerHTML=costBreakdown(e.target.value);
  });
}

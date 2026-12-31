// Small launcher shared by the game and the standalone guide. The artwork
// and full reference catalog load on demand. Only an explicit pin can write.
import {esc,icon} from './ui.js?v=1-23-3';
import {stamp} from './core.js?v=1-23-3';
import {index} from './study-notes.js?v=1-23-3';

export const lessonLink=(key,label=index[key].title)=>
  `<button class="lessonLink" type="button" data-read="${key}" aria-haspopup="dialog">${icon('journal',16)}<span>${esc(label)}</span></button>`;
export function libraryShelf(g){
  const pins=g.studyPins||[];
  return `<section class="readingShelf" id="readingShelf" aria-labelledby="shelfName">
    <div class="shelfTitle"><div><p class="kicker">Field library</p>
    <h3 id="shelfName">${pins.length?'Your pinned examples':'Learn from your observations'}</h3></div>
    ${lessonLink(pins[0]?.key||'mites','Open field library')}</div>
    ${pins.length?`<div class="shelfPins">${pins.map(p=>`<button data-read="${p.key}" type="button" aria-haspopup="dialog"><small>${stamp(p.day,true)}</small><span>${esc(index[p.key].title)}</span></button>`).join('')}</div>`:
    '<p>Compare two cases, read the evidence and pin an example alongside your notes.</p>'}
  </section>`;
}
export function bindLibrary(context={}){
  const dialog=document.querySelector('#library');
  if(!dialog)return;
  let returnTo=null,request=0,session=null;
  const close=()=>{
    if(session?.busy)return;
    if(!dialog.open)return;
    dialog.close();
    // The native close event is queued. Finish while the click or Escape
    // is still being handled, including when pinning replaced the opener.
    finish();
  };
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  function finish(){
    if(dialog.open||!returnTo)return;
    ++request;session?.dispose();session=null;
    document.body.classList.remove('readingOpen');
    dialog.querySelector('.reader')?.remove();
    const button=returnTo;returnTo=null;
    const prev=button?.isConnected?button:document.querySelector('#readingShelf .lessonLink')||
      [...document.querySelectorAll('[data-read]')].find(b=>b.dataset.read===button?.dataset.read);
    prev?.focus({preventScroll:true});
    context.leave?.();
  }
  dialog.addEventListener('close',finish);
  dialog.addEventListener('click',event=>{
    if(event.target.closest('button[data-lesson=close]'))close();
  });
  document.addEventListener('click',async event=>{
    const button=event.target.closest('button[data-read]');
    if(!button||dialog.open||context.available?.()===false)return;
    const key=button.dataset.read;
    if(!Object.hasOwn(index,key))return;
    const own=++request;
    returnTo=button;
    context.enter?.();
    dialog.innerHTML=`<div class="reader">
      <div class="readerHead"><h2 id="libraryTitle">Field library</h2>
        <button type="button" data-lesson="close" aria-label="Close field library">${icon('close',16)}<span>Close</span></button>
      </div><div class="readerContent"><p role="status">Opening the field library…</p></div>
    </div>`;
    dialog.showModal();document.body.classList.add('readingOpen');
    try{
      const {createReader}=await import('./library-view.js?v=1-23-3');
      if(own!==request||!dialog.open)return;
      session=createReader(dialog,key,context,button.dataset.sheet);
    }catch{
      if(own===request&&dialog.open)dialog.querySelector('.readerContent').innerHTML=
        '<p role="alert">The library could not load. Close it to continue playing. Your records are unchanged.</p>';
    }
  });
}

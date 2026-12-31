"use strict";
const scene=document.querySelector('.seasonScene');
const controls=document.querySelector('.seasonControls');
if(scene&&controls){
  const buttons=Array.from(controls.querySelectorAll('button'));
  const panels=Array.from(document.querySelectorAll('.seasonPanel')),chapters=document.querySelector('#seasonChapters');
  function choose(key,userAction=false){
    scene.dataset.season=key;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.seasonButton===key)));
    panels.forEach(p=>p.classList.toggle('seasonSelected',p.id===key));
    const selected=panels.find(p=>p.id===key);
    if(chapters&&selected){chapters.replaceChildren(selected,...panels.filter(p=>p!==selected));if(userAction)selected.scrollIntoView({block:'start',behavior:'auto'});}
  }
  controls.hidden=false;
  buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.seasonButton,true)));
  const hash=location.hash.slice(1);
  choose(buttons.some(b=>b.dataset.seasonButton===hash)?hash:'spring');
}
const search=document.querySelector('#termSearch');
if(search){
  const terms=Array.from(document.querySelectorAll('[data-term]'));
  const count=document.querySelector('#termCount');
  search.closest('.glossarySearch').hidden=false;
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const english=terms.map(t=>fold(t.textContent));
  let spanish=[],german=[];
  function filter(){
    if(document.documentElement.lang==='es')spanish=terms.map(t=>fold(t.textContent));
    if(document.documentElement.lang==='de')german=terms.map(t=>fold(t.textContent));
    const query=fold(search.value.trim());let visible=0;
    terms.forEach((t,i)=>{t.hidden=!(english[i].includes(query)||spanish[i]?.includes(query)||german[i]?.includes(query));if(!t.hidden)visible++;});
    count.textContent=visible?`${visible} of ${terms.length} terms shown`:'No matching terms. Try a shorter word or clear the search.';
  }
  search.addEventListener('input',filter);
  document.addEventListener('apiarylanguagechange',filter);
  filter();
}

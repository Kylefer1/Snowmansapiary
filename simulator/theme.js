// Loaded before the first paint. This device preference has no access to game slots.
(() => {
  const key='snowmans-apiary.simulator.v1.theme';
  const root=document.documentElement,system=matchMedia('(prefers-color-scheme: dark)');
  const normalize=v=>['light','dark'].includes(v)?v:'system';
  function apply(value,persist=false){
    const mode=normalize(value),previous=root.dataset.theme;
    const dark=mode==='dark'||(mode==='system'&&system.matches);
    root.dataset.appearance=mode;root.dataset.theme=dark?'dark':'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#090909':'#282017');
    for(const field of document.querySelectorAll('[data-appearance-picker]'))field.value=mode;
    if(persist)try{localStorage.setItem(key,mode)}catch{/* Memory-only mode */}
    if(previous!==undefined&&previous!==root.dataset.theme)document.dispatchEvent(new Event('simulator-theme'));
  }
  let stored;
  try{stored=localStorage.getItem(key)}catch{}
  apply(stored??'dark');
  system.addEventListener?.('change',()=>{if(root.dataset.appearance==='system')apply('system')});
  window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue)});
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-theme-toggle]'))apply(root.dataset.theme==='dark'?'light':'dark',true);
  });
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-appearance-picker]'))apply(e.target.value,true);
  });
})();

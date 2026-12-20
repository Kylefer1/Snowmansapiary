/* Inside the Hive · Kyle Fer · Snowman's Apiary */
const $ = id => document.getElementById(id);
const prefKey = 'snowmans.hive.hd';
export function readHD(){
  try { return localStorage.getItem(prefKey) !== 'off'; }
  catch { return true; }
}
export function bindScreen(onQuality, resize){
  const shell = $('tourShell'), button = $('fullscreen'), settings = $('settingsPanel');
  const display = $('settingsButton'), hd = $('hd');
  const outside = document.querySelectorAll('.siteNav, .skipLink, .hiveIntro, .extraLessons, .further');
  function options(open){
    settings.hidden = !open;
    display.setAttribute('aria-expanded',String(open));
  }
  display.onclick = () => options(settings.hidden);
  document.addEventListener('pointerdown', e => {
    if(!settings.hidden && !display.parentNode.contains(e.target)) options(false);
  });
  shell.addEventListener('focusout',e=>{
    if(e.relatedTarget && !display.parentNode.contains(e.relatedTarget)) options(false);
  });
  hd.checked = readHD();
  hd.onchange = () => {
    try { localStorage.setItem(prefKey, hd.checked ? 'on' : 'off'); } catch {}
    onQuality(hd.checked);
  };
  const current = () => document.fullscreenElement || document.webkitFullscreenElement;
  let expanded = false, pending = false, fallback = false, oldScroll = 0;
  function layout(open){
    if (expanded===open) return;
    expanded = open;
    options(false);
    shell.classList.toggle('expanded',open);
    document.documentElement.classList.toggle('inHive',open);
    for(const el of outside)el.inert=open;
    const label = open ? 'Exit fullscreen' : 'Fullscreen';
    button.setAttribute('aria-pressed',String(open));
    button.setAttribute('aria-label',label);
    button.title=label;
    button.querySelector('span').textContent=open?'Exit':label;
    button.focus({preventScroll:true});
    requestAnimationFrame(() => {
      resize();
      if(!expanded) window.scrollTo(0,oldScroll);
    });
  }
  function sync(){
    if(current()===shell){ fallback=false;layout(true); }
    else if(!fallback)layout(false);
    pending=false;
  }
  // Use the available screen in a regular tab when element fullscreen is unavailable.
  function fillWindow(){
    pending=false;fallback=true;layout(true);
  }
  async function toggle(){
    if(pending)return;
    if(expanded){
      if(current()===shell){
        try {await (document.exitFullscreen || document.webkitExitFullscreen).call(document);}
        catch {sync();}
      }else{
        fallback=false;layout(false);
      }
      return;
    }
    oldScroll=window.scrollY;
    const enter = shell.requestFullscreen || shell.webkitRequestFullscreen;
    if(!enter || document.fullscreenEnabled===false && !document.webkitFullscreenEnabled){
      fillWindow();return;
    }
    pending=true;
    try{
      const result=enter.call(shell);
      if(result?.then){ await result;sync(); }
      else if(pending)window.setTimeout(()=>{ if(pending && !current()) fillWindow(); },550);
    }catch{fillWindow();}
  }
  button.onclick=toggle;
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync);
  for(const name of ['fullscreenerror','webkitfullscreenerror'])shell.addEventListener(name,()=>{if(pending)fillWindow();});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(!settings.hidden){ options(false);display.focus(); }
    else if(fallback)toggle();
  });
  // Browser chrome and notches can change the usable area several times after a rotation.
  const adapt=()=>requestAnimationFrame(resize);
  window.visualViewport?.addEventListener('resize',adapt);
  window.addEventListener('orientationchange',adapt);
  window.addEventListener('pageshow',sync);
  return {closeOptions:()=>options(false),isOpen:()=>expanded};
}

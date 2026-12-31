/* Snowman's Apiary · locally authored English / Spanish interface.
   Keep the original DOM nodes, game state, links and form values when switching. */
(() => {
  'use strict';
  const shared = globalThis.SnowmansSpanish;
  if (!shared) return;
  const german=globalThis.SnowmansGerman;
  const locales={es:shared,...(german?{de:german}:{})};
  const own = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
  const compact = x => x.replace(/\s+/g,' ').trim();
  const uppers=Object.fromEntries(Object.entries(locales).map(([lang,loc])=>[lang,new Map(Object.entries(loc.copy).map(([key,value])=>[key.toUpperCase(),value.toUpperCase()]))]));
  // Existing markup sometimes uses straight punctuation while dictionaries use smart quotes.
  const normalizedQuotes = value => compact(value).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"');
  const aliases=Object.fromEntries(Object.entries(locales).map(([lang,loc])=>{
    const index=new Map();
    for(const [raw,translated] of Object.entries(loc.copy)){
      const key=normalizedQuotes(raw);
      if(!index.has(key))index.set(key,translated);
      else if(index.get(key)!==translated)index.set(key,null);
    }
    return [lang,index];
  }));
  const cache = new Map();
  let activeLang = 'en';
  function translate(s,depth=0,lang=activeLang){
    const locale=locales[lang];if(!locale)return s;
    const {copy,rules}=locale,upper=uppers[lang],cacheKey=lang+'\u0000'+s;
    if (!s || !/[a-z]/i.test(s) || depth > 7) return s;
    if (own(copy,s)) return copy[s];
    const alias=aliases[lang].get(normalizedQuotes(s));if(alias!=null)return alias;
    if (upper.has(s)) return upper.get(s);
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    const part = word => translate(word.trim(),depth+1,lang);
    let out, m;
    for (const format of rules) {
      out = format(s,part);
      if (out != null && out !== s) break;
    }
    if (out == null || out === s) {
      if ((m=s.match(/^(.*?)( →| ↗| ↻| ↓| ↑|…| \+| ✓)$/))) out = part(m[1])+m[2];
      else if ((m=s.match(/^(← |↻ |✓ |▶ |✦ |☀ |⛶ |♥ |[0-9]+[.)] )(.+)$/))) out = m[1]+part(m[2]);
      else if (s.includes(' · ')) out = s.split(' · ').map(part).join(' · ');
      else if (s.includes(' → ')) out = s.split(' → ').map(part).join(' → ');
      else if ((m=s.match(/^(.+?): (.+)$/))) out=part(m[1])+': '+part(m[2]);
      else if ((m=s.match(/^(.*?) ([-+]?\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?[%×]?)$/))) out=part(m[1])+' '+m[2];
      else if ((m=s.match(/^(.*[A-Za-z])[.]$/))) {const t=part(m[1]);if(t!==m[1])out=t+'.';}
    }
    if (cache.size > 1200) cache.clear();
    const translated = out || s;
    cache.set(cacheKey,translated);
    return translated;
  }
  const text = value => (activeLang!=='en' && typeof value === 'string') ? translate(compact(value)) : value;
  globalThis.ApiaryLanguage = Object.freeze({text,spanish:value=>translate(compact(String(value)),0,'es'),german:value=>translate(compact(String(value)),0,'de'),get language(){return activeLang;}});
  if (typeof document === 'undefined') return;
  const doc=document, html=doc.documentElement, body=doc.body;
  const page=doc.currentScript.dataset.section, key='snowmans.language';
  html.dataset.apiaryPage=page;
  function languageValue(v){return v==='es'||v==='de'&&german?v:'en';}
  function preference(){
    try {return languageValue(localStorage.getItem(key));} catch {
      try {return languageValue(sessionStorage.getItem(key));} catch {return null;}
    }
  }
  const explicit = new URLSearchParams(location.search).get('lang');
  const toggle = doc.createElement(german?'div':'button');
  const spanishButton=german?doc.createElement('button'):toggle;
  const germanButton=german?doc.createElement('button'):null;
  toggle.id='apiaryLanguage';
  if(!german)toggle.type='button';else{toggle.classList.add('multiLanguage');toggle.setAttribute('role','group');toggle.setAttribute('aria-label','Language');for(const b of [spanishButton,germanButton]){b.type='button';b.className='apiaryLangOption';b.setAttribute('translate','no');}toggle.append(spanishButton,germanButton);html.classList.add('hasGerman');}
  toggle.setAttribute('translate','no');
  const globe = doc.createElementNS('http://www.w3.org/2000/svg','svg');
  globe.setAttribute('viewBox','0 0 24 24');
  globe.setAttribute('aria-hidden','true');
  const path=doc.createElementNS(globe.namespaceURI,'path');
  path.setAttribute('d','M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-5.4 5-5.4 15 0 20 5.4-5 5.4-15 0-20Z');
  globe.append(path);
  const title=doc.createTextNode('');
  spanishButton.append(globe,title);
  // A dialog in the top layer makes siblings inert. Keep the same button
  // inside that layer and inside the hive when it enters native fullscreen.
  const hive=doc.getElementById('tourShell');
  const hud=doc.querySelector('.hudTop');
  const gameDialog=doc.querySelector('#dialog[aria-modal="true"]');
  const overlay=gameDialog?.parentElement;
  function dock(){
    const open=doc.querySelectorAll('dialog[open]');
    const topDialog=open[open.length-1];
    let parent=topDialog||body;
    if(!topDialog && hive?.classList.contains('expanded')) parent=hive.querySelector('.tools');
    else if(!topDialog && hud) parent=gameDialog&&!overlay.hidden?gameDialog:hud;
    if (parent && toggle.parentNode!==parent) parent.append(toggle);
  }
  const dockWatch=new MutationObserver(dock);
  doc.querySelectorAll('dialog').forEach(d=>dockWatch.observe(d,{attributes:true,attributeFilter:['open'],childList:true}));
  if(hive)dockWatch.observe(hive,{attributes:true,attributeFilter:['class']});
  if(overlay){
    dockWatch.observe(overlay,{attributes:true,attributeFilter:['hidden']});
    dockWatch.observe(gameDialog,{childList:true});
  }
  dock();
  const records=new WeakMap();
  const attrs=['aria-label','aria-description','aria-valuetext','aria-roledescription','title','alt','placeholder'];
  function apply(node,k,value,write){
    if (!value) return;
    const saved=records.get(node);
    const previous=saved?.get(k);
    if(previous && value===previous.shown){
      if(previous.lang===activeLang)return;
      value=previous.raw;write(value);saved.delete(k);
    }else if(previous)saved.delete(k);
    if(activeLang==='en' || !/[a-z]/i.test(value))return;
    const raw=compact(value);
    if(page==='simulator' && !k && node.parentElement?.matches('select[name="jumpHive"] option, form[data-form="combine"] select[name="id"] option') && !/^Hive \d+/.test(raw))return;
    const output=activeLang==='es'&&page==='simulator'&&raw==='Light'&&node.parentElement?.closest('[data-appearance-picker]')?'Claro':translate(raw);
    if(output===raw)return;
    const shown=value.match(/^\s*/)[0]+output+value.match(/\s*$/)[0];
    if(!saved)records.set(node,new Map());
    records.get(node).set(k,{raw:value,shown,lang:activeLang});
    write(shown);
  }
  function attribute(el,key){
    apply(el,key,el.getAttribute(key),v=>el.setAttribute(key,v));
  }
  function visit(node){
    if(node.nodeType===3){
      const parent=node.parentElement;
      if (!parent || parent===toggle || toggle.contains(parent) || parent.closest('.gameName,[data-player-copy],.trends [data-point]') || parent.parentElement?.id==='welcomeTitle' ||
          /^(?:SCRIPT|STYLE|NOSCRIPT|CODE|TEXTAREA|PRE)$/.test(parent.tagName))return;
      apply(node,'',node.data,v=>{node.data=v;});
      return;
    }
    if(node.nodeType!==1 || (node===toggle||toggle.contains(node)) || node.hasAttribute('data-player-copy') ||
       /^(?:SCRIPT|STYLE|LINK|BASE|NOSCRIPT|CODE|TEXTAREA|PRE|path|circle|line|rect|ellipse|use|image)$/.test(node.tagName))return;
    if(node.tagName==='META' && node.name==='description')attribute(node,'content');
    if(node.hasAttributes())for(const name of attrs)if(node.hasAttribute(name))attribute(node,name);
    for(let c=node.firstChild;c;c=c.nextSibling)visit(c);
  }
  const watch=new MutationObserver(changes=>{
    for(const c of changes){
      if((c.target===toggle||toggle.contains(c.target))||!c.target.isConnected)continue;
      if(c.type==='attributes')attribute(c.target,c.attributeName);
      else if(c.type==='characterData')visit(c.target);
      else for(const node of c.addedNodes)if(node.isConnected)visit(node);
    }
  });
  function change(value,remember=false){
    watch.disconnect();
    const previousLang=activeLang;
    const lang=languageValue(value);activeLang=lang;
    if(remember){
      let persisted=true;
      try {localStorage.setItem(key,lang);} catch {try{sessionStorage.setItem(key,lang);}catch{persisted=false;}}
      if(persisted&&explicit){
        try {const url=new URL(location.href);url.searchParams.delete('lang');history.replaceState(history.state,'',url);}catch{}
      }
    }
    html.lang=lang;
    title.data=lang==='es'?'English':'Español';
    spanishButton.lang=lang==='es'?'en':'es';
    spanishButton.title=lang==='es'?'Switch to English':'Cambiar a español';
    if(germanButton){germanButton.textContent=lang==='de'?'English':'Deutsch';germanButton.lang=lang==='de'?'en':'de';germanButton.title=lang==='de'?'Switch to English':'Auf Deutsch wechseln';}
    if (lang!=='en' || previousLang!=='en') {
      visit(doc.head);
      visit(body);
    }
    if(lang!=='en')watch.observe(html,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
    doc.dispatchEvent(new CustomEvent('apiarylanguagechange',{detail:lang}));
  }
  // If privacy settings block both stores, carry the selection only on internal page links.
  if(preference()===null) {
    const forward = event=>{
      const link=event.target.closest?.('a[href]');
      if(!link||link.hasAttribute('download')||link.getAttribute('href').startsWith('#'))return;
      let u;
      try{u=new URL(link.href);}catch{return;}
      if (u.origin!==location.origin || !/(?:\/|\.html)$/.test(u.pathname))return;
      if(activeLang!=='en')u.searchParams.set('lang',activeLang);else u.searchParams.delete('lang');
      link.href=u.href;
    };
    doc.addEventListener('click',forward,true);
    doc.addEventListener('auxclick',forward,true);
  }
  spanishButton.addEventListener('click',event=>{event.stopPropagation();change(activeLang==='es'?'en':'es',true);});
  if(germanButton)germanButton.addEventListener('click',event=>{event.stopPropagation();change(activeLang==='de'?'en':'de',true);});
  const explicitKnown=['en','es','de'].includes(explicit);change(explicitKnown?explicit:(preference()||'en'),explicitKnown);
  window.addEventListener('pageshow',e=>{
    if(e.persisted){const pref=preference();if(pref!==null&&pref!==activeLang)change(pref);}
  });
})();

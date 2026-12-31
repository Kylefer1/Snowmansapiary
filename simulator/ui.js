import {dollars,stamp,clamp} from './core.js?v=1-23-4';
export const esc=v=>String(v??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
// User-entered labels and journal notes stay verbatim in either interface.
export const playerCopy=s=>'<span data-player-copy translate="no">'+esc(s)+'</span>';
export const hiveName=s=>/^Hive [0-9]+$/.test(s)?esc(s):playerCopy(s);
const paths={
  menu:'M3 6h18M3 12h18M3 18h18',full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  reduce:'M10 4v6H4m16 0h-6V4m0 16v-6h6m-16 0h6v6',
  more:'M5 11v2h1v-2zM11 11v2h1v-2zM17 11v2h1v-2z',
  grip:'M4 20v-9l5-6h6l5 6v9m-16-3h4m8 0h4M8 5h8m-10 7h12',
  yard:'M3 9h18v11H3zM2 9l2-5h16l2 5M4 14h16m-10-2h4m-4 5h4M5 20v2m14-2v2',
  work:'M14 7a5 5 0 0 0-6-5l3 3-3 3-3-3a5 5 0 0 0 6 6l9 10 2-2-9-10M3 21l6-6m6-9 3-3 3 3-3 3',
  honey:'M7 6V3h10v3M7 6h10l3 4v9q0 2-2 2H6q-2 0-2-2v-9zM5 11h14M5 17h14M12 12l2 2-2 2-2-2z',
  market:'M4 12v9h16v-9M2 10l3-7h14l3 7q-2 5-5 0-2 5-5 0-2 5-5 0-2 5-5 0M9 21v-6h6v6',
  office:'M3 20h18M5 17V9m5 8V9m4 8V9m5 8V9M2 6l10-4 10 4v1H2z',
  journal:'M6 4h15v17H6q-3 0-3-3V6q0-2 3-2zm1 0v17M3 9h3m-3 6h3m5-6h6m-6 4h6',
  save:'M5 3h11l5 5v13H3V3zM7 3v6h9V3M7 21v-8h10v8',
  developer:'M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3M12 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z',
  arrow:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6 6-6-6 6-6', pause:'M8 5v14m8-14v14', play:'M6 4l13 8-13 8z',
  next:'M3 5l9 7-9 7zM12 5l9 7-9 7z',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-14 4h2m3 0h2m3 0h1m-11 3h2m3 0h2',
  eye:'M2 12q10-14 20 0-10 14-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  moon:'M21 12.8A9.25 9.25 0 1 1 11.2 3 7.2 7.2 0 0 0 21 12.8Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  rain:'M6 16a5 5 0 0 1 0-10q5-8 11 0a5 5 0 0 1 0 10H6m2 2-1 3m6-3-1 3m6-3-1 3',
  snow:'M12 2v20M3 7l18 10M3 17l18-10M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1V5M3 14l4 1v4M21 10l-4-1V5M21 14l-4 1v4',
  cloud:'M7 19a5 5 0 0 1-1-10q2-9 10-4l2 4a5 5 0 0 1 0 10H7',
  wind:'M2 8h13a3 3 0 1 0-3-3m-9 7h16a3 3 0 1 0-2-5M6 16h8a3 3 0 1 1-3 3',
  close:'M6 6l12 12M6 18 18 6',plus:'M12 4v16M4 12h16',minus:'M4 12h16',
  flip:'M3 8q10-8 18 2m-4 0h4V6M21 16q-10 8-18-2m4 0H3v4',
  pin:'M12 22S4 15 4 9a8 8 0 0 1 16 0q0 6-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  check:'M4 12l5 5L20 6',cash:'M2 6h20v12H2zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 12h.5m13 0h.5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 3',
  mail:'M2 5h20v14H2zM2 6l10 8L22 6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.01'
};
export const icon=(key,size=18)=>`<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]||paths.check}"/></svg>`;
export const weatherIcon=name=>icon(({Rain:'rain',Snow:'snow',Freeze:'snow',Gusts:'wind',Mixed:'cloud',Fair:'cloud'})[name]||'sun',23);
export function button(action,caption,key='',kind='',attrs=''){
  return `<button type="button" data-action="${esc(action)}" data-key="${esc(key)}" class="${esc(kind)}" ${attrs}>${caption}</button>`;
}
export const nav=(key,caption,kind='')=>button('nav',caption,key,kind);
export const sub=(key,caption,kind='')=>button('section',caption,key,kind);
export const tag=(s,kind='')=>`<span class="tag ${kind}">${esc(s)}</span>`;
export const opts=(map,s)=>Object.entries(map).map(([k,v])=>`<option value="${esc(k)}" ${String(s)===k?'selected':''}>${esc(v)}</option>`).join('');
export const options=arr=>Object.fromEntries(arr.map(v=>[v,v]));
export const select=(name,title,map,s)=>`<label>${title}<select name="${name}">${opts(map,s)}</select></label>`;
export const input=(name,title,value,attrs='')=>`<label>${title}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
export const number=(name,title,value,min=1,max=100000,step=1)=>input(name,title,value,`type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" required`);
export const tick=(name,title,selected=false)=>`<label class="tick"><input type="checkbox" name="${name}" ${selected?'checked':''}>${title}</label>`;
export const hidden=(name,value)=>`<input type="hidden" name="${name}" value="${esc(value)}">`;
export const submit=(caption,kind='primary')=>`<button type="submit" class="${kind}">${caption}</button>`;
export const form=(action,inputs,caption,key='',kind='primary')=>`<form data-form="${action}">${key!==''?hidden('key',key):''}${inputs}${submit(caption,kind)}</form>`;
export const fields=(...inputs)=>`<div class="fields">${inputs.join('')}</div>`;
export const row=(...els)=>`<div class="actions">${els.join('')}</div>`;
export const hint=(s,warning=false)=>`<p class="hint${warning?' warning':''}">${s}</p>`;
export const fold=(title,content,open=false)=>`<details ${open?'open':''}><summary>${title}</summary>${content}</details>`;
export const box=(title,content,classes='')=>`<section class="card ${classes}">${title?'<h3>'+title+'</h3>':''}${content}</section>`;
export const lead=(k,title,copy='')=>`<p class="kicker">${k}</p><h2>${title}</h2>${copy?'<p>'+copy+'</p>':''}`;
export const list=entries=>`<dl class="stats">${entries.map(([key,v])=>`<div><dt>${key}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
export const meter=(v,max=100)=>`<meter min="0" max="${max}" value="${clamp(v,0,max)}">${Math.round(v)}</meter>`;
export const line=(title,extra,control='')=>`<div class="line"><div><strong>${title}</strong>${extra?'<small>'+extra+'</small>':''}</div>${control}</div>`;
export const tabs=(items,selected)=>`<div class="tabs">${Object.entries(items).map(([k,v])=>button('section',v,k,k===selected?'active':'',k===selected?'aria-current="true"':'')).join('')}</div>`;
export const entries=items=>items.length?`<ol class="notes">${items.map(x=>`<li><small>${stamp(x.day,true)} • ${esc(x.kind)}</small>${x.kind==='note'&&!/^.{1,18} is now called .{1,18}\.$/.test(x.text)?playerCopy(x.text):esc(x.text)}</li>`).join('')}</ol>`:hint('No entries yet.');
export const portrait=`<svg viewBox="0 0 82 82" class="mae" aria-hidden="true"><circle cx="41" cy="41" r="40" fill="#f2ca78"/><path d="M9 63Q11 53 29 50H53Q71 53 73 63Q42 98 9 63" fill="#537859"/><path d="M18 39Q9 58 27 56L39 61L59 53Q74 55 61 33" fill="#eee2c5"/><path d="M34 48V58L41 67L50 57V48" fill="#aa603d"/><path d="M22 30Q22 56 41 57Q59 56 60 30Q41 19 22 30" fill="#d99059"/><path d="M20 29Q24 12 30 10Q41 5 54 11L62 29" fill="#9e592d"/><path d="M23 19L58 17L61 26L20 27" fill="#3d664d"/><ellipse cx="41" cy="28" rx="36" ry="7.4" fill="#b67138"/><path d="M6 28Q39 20 76 28Q68 31 41 29Q15 34 6 28" fill="#e6a85a"/><path d="M25 32Q16 45 26 54L20 53L16 43L18 33M57 32Q66 46 57 54L65 51L66 35" fill="#fcf0d6"/><g stroke="#4c3726" stroke-width="1.5" fill="none"><circle cx="32" cy="39" r="6"/><circle cx="50" cy="39" r="6"/><path d="M38 38H44M35 49Q41 54 47 49M28 39Q32 36 35 39M47 39Q50 36 53 39"/></g><path d="M27 55L40 65L31 70L22 57M54 55L41 65L51 70L61 57" fill="#ede4c9"/></svg>`;
export const mentor=copy=>`<aside class="mentor">${portrait}<div><strong>Mae • Retiring beekeeper</strong><p>${copy}</p></div></aside>`;
export const emblems={
  Sprig:'<path d="M30 53Q24 29 45 12M31 42Q11 43 12 23Q30 23 31 42M35 33Q36 15 55 22Q51 36 35 33M31 47Q39 34 52 42Q45 54 31 47Z"/>',
  Sunrise:'<path d="M10 43H54M15 49H49M22 55H42M14 36A18 18 0 0 1 50 36M32 6V14M7 17L14 22M57 17L50 22"/>',
  Honeycomb:'<path d="M21 10L32 16V29L21 35L10 29V16ZM43 10L54 16V29L43 35L32 29V16ZM32 29L43 35V48L32 54L21 48V35Z"/>',
  Wing:'<ellipse cx="32" cy="34" rx="9" ry="17"/><path d="M23 28H41M23 36H41M24 43H40M23 34C-4 39 2 5 23 28M41 34C68 39 62 5 41 28M28 19L22 10M36 19L42 10"/>'
};
export function emblem(art,motif){
  if(art!=='Custom')return emblems[art]||emblems.Sprig;
  let path='';
  for(let i=0;i<64;i++)if(motif?.[i]==='1')path+='M'+(4+7*(i%8))+' '+(4+7*(i>>3))+'h7v7h-7z';
  return '<path fill="currentColor" stroke="none" d="'+path+'"/>';
}
export function jar(name,art,ink,size=16,motif){
  return `<div class="jar" style="--ink:${({Clover:'#365944',Indigo:'#344f71',Rust:'#98482c',Plum:'#693850'})[ink]||'#365944'}"><div class="lid"></div><div class="paper"><svg viewBox="0 0 64 64" width="39" height="39" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${emblem(art,motif)}</svg><strong data-player-copy translate="no">${esc(name)}</strong><span>Floral honey</span><small>NET WT ${size} OZ (${Math.round(size*28.3495)} g)</small><small>1 Fictional Lane • Prairie, KS</small></div></div>`;
}

// Dialog-local navigation. Search and case choices stay in memory. Clicking
// a source is the sole route out of the local reader.
import {icon,esc} from './ui.js?v=1-24-0';
import {stamp} from './core.js?v=1-24-0';
import {index,shelves,reference} from './study-notes.js?v=1-24-0';
import {topics,papers,scopes} from './library-data.js?v=1-24-0';
import {recordCard,practiceCount,countLesson} from './library-compare.js?v=1-24-0';
import {sceneFor} from './library-art.js?v=1-24-0';

const foldText=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const allKeys=Object.keys(shelves).flatMap(s=>Object.keys(index).filter(k=>index[k].group===s));
const countOf=k=>String(allKeys.indexOf(k)+1).padStart(2,'0');
const sourceList=key=>topics[key].refs.map(code=>{
  const [name,url,scope]=papers[code];
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span><small>${scopes[scope]}</small><span>${esc(name)}</span></span>${icon('arrow',17)}</a>`;
}).join('');
const labelForCase=(key,i)=>{
  if(key==='winter')return 'Illustrative mite counts from late summer to autumn. Both end at the same level.';
  if(key==='sensor')return i?'No readings follow the gap on the right.':'Example weight over time. The arrow marks a change of equipment.';
  if(key==='debt')return 'Cash on the left and outstanding principal on the right. Amounts in game dollars.';
  if(key==='mites'&&i)return 'Three groups of 100 adults. Six mites shown below them. Their distribution on the bees is unknown.';
  return 'Illustrative case • size and spacing vary';
};
const compareButton=(v,i,selected)=>`<button type="button" data-example="${i}" aria-pressed="${selected===i}">
  <span aria-hidden="true">${i?'B':'A'}</span><span>${esc(v[0])}</span></button>`;
const topicLink=k=>`<button type="button" data-topic="${k}"><span>${esc(index[k].title)}</span>${icon('arrow',16)}</button>`;
const evidence=(title,copy,extra='')=>`<section class="readingBlock ${extra}"><h3>${title}</h3><p>${esc(copy)}</p></section>`;
const factPanel=key=>`<div class="factPair">${evidence('What the evidence supports',topics[key].read)}
  ${evidence('What remains uncertain',topics[key].limit,'limits')}</div>`;
const casePanel=(key,i)=>{
  const [,description,result]=topics[key].choices[i];
  return `<figure>${sceneFor(key,i)}<figcaption>${labelForCase(key,i)}</figcaption></figure>
    <div class="caseText"><p>${esc(description)}</p><h4>How to read it</h4><p>${esc(result)}</p></div>`;
};
const noteList=()=>Object.entries(shelves).map(([code,title])=>{
  const buttons=allKeys.filter(k=>index[k].group===code).map(k=>
    `<button data-topic="${k}" type="button"><span aria-hidden="true">${countOf(k)}</span><span>${esc(index[k].title)}</span></button>`).join('');
  return `<section><h3>${esc(title)}</h3>${buttons}</section>`;
}).join('');
const searchText=k=>{
  const s=[index[k].title,shelves[index[k].group],topics[k].tags,...topics[k].choices.map(v=>v[0]),...topics[k].refs.map(r=>papers[r][0])];
  return foldText(s.concat(s.map(x=>globalThis.ApiaryLanguage?.spanish(x)||''),s.map(x=>globalThis.ApiaryLanguage?.german(x)||'')).join(' '));
};

export function createReader(dialog,first,context,sheet){
  const root=dialog.querySelector('.readerContent'),abort=new AbortController();
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal});
  const game=()=>context.game?.();
  const find=sel=>root.querySelector(sel);
  let key=first,current=0,count=6,busy=false;
  const cache={},words=new Map(allKeys.map(k=>[k,searchText(k)]));
  const pinned=()=>game()?.studyPins?.find(p=>p.key===key);
  root.innerHTML=`<div class="readerBar">
    <button data-lesson="browse" type="button" aria-controls="readerIndex" aria-expanded="false">${icon('journal',17)}<span>Browse topics</span></button>
    <button data-lesson="return" type="button">${icon('back',16)}<span>Return to lesson</span></button>
    <span class="readProgress"></span></div>
    <div class="readerSpread">
      <div id="readerIndex">
        <div class="topicSearch"><label for="findTopics">Search field notes</label>
          <div><input type="search" id="findTopics" placeholder="Try swarms or winter" maxlength="60" autocomplete="off" spellcheck="false">
          <button data-lesson="clear" type="button" aria-label="Clear search">${icon('close',16)}</button></div>
        </div>
        <nav aria-label="Field topics">${noteList()}<p hidden class="emptyTopics" role="status">No matching topic. Try a shorter word.</p></nav>
      </div>
      <article id="readerPage" aria-labelledby="readerTitle"></article>
    </div>`;
  const page=find('#readerPage'),menu=find('#readerIndex'),query=find('#findTopics');
  const buttons=[...menu.querySelectorAll('button[data-topic]')];
  function search(){
    const terms=foldText(query.value).split(/\s+/).filter(Boolean);
    for(const b of buttons)b.hidden=!terms.every(t=>words.get(b.dataset.topic).includes(t));
    for(const section of menu.querySelectorAll('section'))section.hidden=!section.querySelector('button:not([hidden])');
    find('.emptyTopics').hidden=buttons.some(b=>!b.hidden);
  }
  function selection(){
    const set=new Set((game()?.studyPins||[]).map(p=>p.key));
    for(const button of buttons){
      const k=button.dataset.topic;
      if(k===key)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
      button.classList.toggle('stuck',set.has(k));
    }
    find('.readProgress').textContent=countOf(key)+' / '+allKeys.length;
  }
  function browsing(open){
    root.classList.toggle('onIndex',open);
    find('[data-lesson=browse]').setAttribute('aria-expanded',String(open));
    if(open)query.focus({preventScroll:true});
    else find('#readerTitle')?.focus({preventScroll:true});
  }
  function pagePins(){
    const g=game(),saved=pinned();
    if(!g?.started)return `<p class="libraryAlone">You can read every example before starting. Pin examples in an active game to keep them in Journal.</p>`;
    const selected=key===first&&sheet!==undefined;
    const now=reference(g,key,selected?sheet:undefined);
    const old=saved?`<div class="priorExample"><p class="kicker">Pinned example</p>
      <strong>${esc(topics[key].choices[saved.example][0])}</strong>
      <span>${stamp(saved.day,true)}</span>
      ${key==='mites'?`<span><span>Practice mite count</span> · ${saved.count}</span>`:''}
      <button type="button" data-lesson="recall">Show pinned example</button></div>`:'';
    const action=context.writable?.()?`<button type="button" class="${saved?'':'primary'}" data-lesson="pin">${saved?'Remove pin':'Pin example in Journal'}</button>`:
      context.inspecting?.()?'<small>Finish the inspection before pinning a new example. Reading adds no visit time.</small>':'<small>This record is read only.</small>';
    return `<section class="yourEvidence"><div class="shelfTitle"><h3>Compare with your records</h3>${action}</div>${old}
      <div class="recordPair">${saved?recordCard(g,key,saved.record,'When pinned'):''}
        ${recordCard(g,key,now,selected&&key==='nutrition'?'Selected face':selected&&key==='history'?'Selected colony record':selected&&key==='overnight'?'Selected entrance visit':selected&&key==='grain'?'Selected frame':'Latest on file')}</div>
      <small>These are observations already in your records. Opening a lesson takes no new measurements.</small></section>`;
  }
  function pageBody(){
    const meta=index[key],t=topics[key],place=allKeys.indexOf(key);
    const adjacent=t.adjacent.map(topicLink).join('');
    const countBox=key==='mites'?countLesson(count,reference(game(),key)):'';
    page.innerHTML=`<div class="topicLead"><p class="kicker"><span>${esc(shelves[meta.group])}</span> · ${countOf(key)}</p>
        <h2 id="readerTitle" tabindex="-1">${esc(meta.title)}</h2><p class="topicSignal">${esc(t.signal)}</p></div>
      <section class="pairedLesson" aria-label="Compare two cases">
        <div class="caseTabs" role="group" aria-label="Compare two cases">${t.choices.map((v,i)=>compareButton(v,i,current)).join('')}</div>
        <div class="caseExample" aria-live="polite" aria-atomic="true">${casePanel(key,current)}</div>
      </section>
      ${factPanel(key)}${countBox}
      ${evidence('What to check next',t.compare,'nextCheck')}
      <div class="pinZone">${pagePins()}</div><p class="pinStatus" role="status"></p>
      ${evidence('How the game simplifies this',t.model,'gameNote')}
      <section class="caseSources"><h3>Evidence &amp; sources</h3>
      <p>References open in a new tab. Most sources are in English.</p>
      <div>${sourceList(key)}</div></section>
      <section class="relatedTopics"><h3>Related questions</h3>${adjacent}</section>
      <div class="topicTurn"><button data-lesson="back" type="button" ${place===0?'disabled':''}>${icon('back',16)}<span>Previous topic</span></button>
        <button data-lesson="next" type="button" ${place===allKeys.length-1?'disabled':''}><span>Next topic</span>${icon('arrow',16)}</button></div>`;
  }
  function show(next){
    if(!Object.hasOwn(index,next))return;
    key=next;
    const values=cache[key]||pinned();
    current=values?.example??0;count=values?.count??6;
    selection();pageBody();browsing(false);page.scrollTop=0;
    const chosen=menu.querySelector('[aria-current=page]');
    if(chosen&&!chosen.hidden){
      const nav=menu.querySelector('nav'),at=chosen.getBoundingClientRect(),area=nav.getBoundingClientRect();
      if(at.bottom>area.bottom||at.top<area.top)nav.scrollTop+=at.top-area.top-64;
    }
  }
  function setCount(next){
    if(!Number.isInteger(next)||next<0||next>300||key!=='mites')return;
    count=next;
    cache[key]={example:current,count};
    find('#miteCount').value=String(next);
    find('#mathCount').innerHTML=practiceCount(next);
  }
  function setCase(i){
    if(i!==0&&i!==1)return;
    current=i;cache[key]={example:i,count};
    for(const b of page.querySelectorAll('[data-example]'))b.setAttribute('aria-pressed',String(+b.dataset.example===i));
    find('.caseExample').innerHTML=casePanel(key,i);
  }
  async function togglePin(b){
    if(busy||!context.writable?.()){
      find('.pinStatus').textContent='This record is read only.';return;
    }
    const remove=!!pinned();
    busy=true;b.disabled=true;page.setAttribute('aria-busy','true');
    try{
      await context.pin({type:'pinReading',key,example:current,count,remove,...(key===first&&['nutrition','history','overnight','grain'].includes(key)&&sheet!==undefined?{sheet}:{})});
      selection();
      find('.pinZone').innerHTML=pagePins();
      find('.pinStatus').textContent=remove?'Pin removed. Your journal entries are unchanged.':'Example pinned in Journal.';
      find('button[data-lesson=pin]')?.focus({preventScroll:true});
    }catch{
      find('.pinStatus').textContent='Could not update this pin. Check your saved game and try again.';
      b.disabled=false;
    }finally{
      busy=false;page.removeAttribute('aria-busy');
    }
  }
  listen(query,'input',search);
  listen(query,'keydown',e=>{
    if(e.key==='Enter'&&!busy){
      e.preventDefault();const selected=buttons.find(b=>!b.hidden);if(selected)show(selected.dataset.topic);
    }
  });
  listen(page,'input',e=>{if(e.target.id==='miteCount'&&!busy)setCount(+e.target.value)});
  listen(root,'click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||busy)return;
    const d=b.dataset;
    if(d.topic){
      if(!menu.contains(b)){query.value='';search()}
      show(d.topic);return;
    }
    if(d.example!==undefined){setCase(+d.example);return}
    if(d.counter!==undefined){setCount(+d.counter);return}
    switch(d.lesson){
      case 'clear':query.value='';search();query.focus();break;
      case 'browse':browsing(true);break;
      case 'return':browsing(false);break;
      case 'pin':togglePin(b);break;
      case 'recall':{
        const saved=pinned();if(!saved)return;
        setCase(saved.example);if(key==='mites')setCount(saved.count);
        page.scrollTop=0;find('[data-example][aria-pressed=true]').focus({preventScroll:true});break;
      }
      case 'back':case 'next':{
        query.value='';search();
        show(allKeys[allKeys.indexOf(key)+(d.lesson==='next'?1:-1)]);break;
      }
    }
  });
  show(first);
  return {get busy(){return busy},dispose:()=>abort.abort()};
}

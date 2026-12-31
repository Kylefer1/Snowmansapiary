// Playfield shortcuts share the transaction forms and the actual inventory.
import {hive,weight} from './core.js?v=1-23-4';
import {jar,button,icon,hiveName} from './ui.js?v=1-23-4';
import {allJars} from './honey.js?v=1-23-4';
import {activeFrameRecord,frameBoxes,frameStock} from './frame-rack.js?v=1-23-4';
import {reveal,setDesk} from './playfield.js?v=1-23-4';
const names={crop:'Weigh',brand:'Label',jars:'Supplies',bottle:'Bottle'};
export const houseStep=g=>!g.bulk?'crop':!g.proof?'brand':!g.packs.length?'jars':'bottle';
export function houseStations(g,u,contents){
  const key=Object.hasOwn(names,u.station)?u.station:houseStep(g);
  return '<nav class="houseStations" aria-label="Honey house">'+Object.entries(names).map(([k,title],i)=>
    button('station','<b>'+(i+1)+'</b><span>'+title+'</span>',k,key===k?'active':'','aria-pressed="'+(key===k)+'"')).join('')+'</nav>'+
    Object.entries(contents).map(([k,body])=>'<div data-station="'+k+'"'+(key===k?'':' hidden')+'>'+body+'</div>').join('');
}
export function houseScene(g,u){
  const h=hive(g),n=allJars(g),pulse=g.settings.motion&&u.housePulse;
  u.housePulse=null;
  let stock='',i=0;
  for(const batch of g.batches){
    for(let j=0;j<batch.qty&&i<6;j++,i++){
      stock+='<span class="marketJar" style="--jar:'+i+'">'+jar(batch.name,batch.art,batch.ink,batch.size,batch.motif)+'</span>';
    }
    if(i===6)break;
  }
  return '<div class="stationTop"><strong>'+(h?hiveName(h.name):'Honey house')+'</strong><span>'+weight(g.bulk)+' · '+n+' <span>sealed jars</span></span></div>'+
    '<div class="houseInventory '+(pulse==='bottle'?'bottled':'')+'" aria-hidden="true">'+stock+'</div>'+
    (pulse==='harvest'?'<div class="honeyStream"></div>':'')+
    '<div class="housePins">'+button('station',icon('honey')+'<span>Weigh</span>','crop','scenePin')+
    button('station',icon('check')+'<span>Bottle</span>','bottle','scenePin')+'</div>';
}
function barScene(g,h,k){
  const p=h.parts[k];
  const slots=Array.from({length:h.width},(_,i)=>{
    const f=p.rack?.[i],seen=f&&activeFrameRecord(g,h,k,p,f);
    const mark=p.turn?.n===i+1?'◆':!seen?'?':f.seen>=35?'!':'✓';
    return button('frameSlot','<b>'+(i+1)+'</b><i>'+mark+'</i>',k,'frameBar '+(mark==='!'?'rough':mark==='◆'?'marked':''),'data-id="'+(i+1)+'" aria-label="'+frameBoxes[k]+' · Frame '+(i+1)+'"');
  });
  return '<div class="woodenRack" data-rack="'+k+'" style="--bars:'+h.width+'">'+slots.join('')+'</div>';
}
export function benchScene(g,u){
  const h=hive(g),boxes=h&&!h.dead?Object.keys(frameBoxes).filter(k=>h.parts[k]):[];
  const k=boxes.includes(u.boxFocus)?u.boxFocus:'frames';
  const records=boxes.length&&u.section==='frames';
  return '<div class="stationTop"><strong>'+(h?hiveName(h.name):'Workshop')+'</strong><span>'+frameStock(g).length+' <span>Loose frames</span></span></div>'+
    (records?'<div class="rackStand"><div class="boxSwitch">'+(boxes.length>1?boxes.map(key=>button('boxFocus',frameBoxes[key],key,key===k?'active':'')).join(''):'<strong>'+frameBoxes[k]+'</strong>')+'</div>'+
      barScene(g,h,k)+'</div>':'<div class="benchPins">'+button('bench',icon('grip')+'<span>Frames</span>','frames','scenePin')+button('bench',icon('work')+'<span>Parts & orders</span>','parts','scenePin')+'</div>');
}
export function revealSlot(el,u){
  const key=el.dataset.key,n=Number(el.dataset.id);
  const box=document.querySelector('[data-box="'+key+'"]'),row=box?.querySelector('[data-slot="'+n+'"]');
  if(!box)return;
  setDesk(box.closest('.gameShell'),true,u);
  for(const b of document.querySelectorAll('.frameBar'))b.setAttribute('aria-pressed',String(el===b));
  box.open=true;
  for(const r of document.querySelectorAll('.frameDesk [data-slot]'))r.open=r===row;
  if(row)row.parentElement.prepend(row);
  reveal(row||box,'start',u);
}

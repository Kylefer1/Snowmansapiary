// The stall visualizes the existing inventory and receipt. It does not create sales.
import {marketIn,dollars} from './core.js?v=1-23-4';
import {jarCount,allJars,marketCost,forecastDemand,sizes} from './honey.js?v=1-23-4';
import {jar,playerCopy,nav,icon} from './ui.js?v=1-23-4';

export function marketIssue(g,size,price){
  if(g.retired)return 'This career is closed.';
  if(marketIn(g.day))return 'The market opens on Saturday.';
  if(g.lastMarket===g.day)return 'This Saturday’s market is complete.';
  if(!sizes.includes(size)||!jarCount(g,size))return 'Bottle honey in this size before taking a stall.';
  if(g.difficulty==='realistic'&&g.permitUntil<g.day)return 'Renew your simulated market permit in the work desk.';
  if(g.hours<4)return 'Allow four work hours for the stall.';
  if(g.cash<marketCost(g)&&!(g.lab&&g.infinite))return 'Earn '+dollars(marketCost(g)-g.cash)+' more to cover the stall fee.';
  if(!Number.isFinite(price)||price<100||price>7500)return 'Choose a price from $1 to $75 per jar.';
  return '';
}
export function marketCounter(g,size){
  const batches=g.batches.filter(b=>b.size===size&&b.qty>0),count=jarCount(g,size),display=[];
  for(const batch of batches){
    const show=Math.min(batch.qty,Math.max(0,8-display.length));
    for(let i=0;i<show;i++){
      display.push('<span class="marketJar" aria-hidden="true">'+jar(batch.name,batch.art,batch.ink,batch.size,batch.motif)+'</span>');
    }
    if(display.length>=8)break;
  }
  return '<div class="stallInventory" aria-label="Selected jar size and stock"><div class="stallInventoryLabel"><strong>'+count+' × '+size+' oz</strong><small>'+allJars(g)+' sealed jars in stock</small></div>'+
    (count?'<div class="stallJars" aria-hidden="true">'+display.join('')+(count>8?'<span class="moreJars">+'+(count-8)+'</span>':'')+'</div>':'<div class="stallEmpty">No sealed jars of this size</div>')+'</div>';
}
export function marketScene(g,u){
  const next=marketIn(g.day),closed=g.lastMarket===g.day,r=g.receipt?.day===g.day?g.receipt:null;
  const pulse=u.marketPulse===g.day&&r?.sales>0;u.marketPulse=null;
  const title=closed?'Market complete':next?'Market preview':'Market open';
  const detail=closed?'Next Saturday':next?'Opens in '+next+' days':'Saturday · 9 am–1 pm';
  const receipt=r?'<aside class="stallReceipt '+(pulse?'newReceipt':'')+'" aria-live="polite"><span>Saturday receipt</span><strong>'+r.sales+' of '+r.stock+' sold</strong><div><span>Gross <b>'+dollars(r.price*r.sales)+'</b></span><span>Margin <b>'+dollars(r.margin)+'</b></span><span>'+Math.max(0,r.stock-r.sales)+' left</span></div></aside>':'';
  const trail=pulse?'<div class="soldTrail" aria-hidden="true">'+Array.from({length:Math.min(8,r.sales)},(_,i)=>'<span style="--i:'+i+'"></span>').join('')+'</div>':'';
  return '<section class="landscape marketScene" aria-label="Farmers market stall"><div class="marketBackdrop" role="img" aria-label="Warm outdoor market and an empty wooden stall counter"></div><div class="stallSign"><strong>'+playerCopy(g.name)+'</strong><small>Prairie County farmers market</small></div><div class="stallDay '+(next||closed?'marketClosed':'marketOpen')+'"><strong>'+title+'</strong><small>'+detail+'</small></div>'+receipt+
    '<div id="marketDisplay">'+marketCounter(g,u.size)+'</div>'+trail+'</section>';
}
// Retain exactly one existing market form. The on-stage controls use its real submit.
export function dockMarket(g,u,form,dock){
  const parent=form.parentElement,go=parent.querySelector('[data-action=advance]');
  const warnings=form.querySelectorAll('.hint');
  if(warnings[1])form.after(warnings[1]);
  form.classList.add('stallForm');
  const reason=document.createElement('div');reason.id='marketReady';reason.className='marketReady';reason.setAttribute('aria-live','polite');
  dock.append(reason,form);
  const tools=document.createElement('div');tools.className='marketTools';
  tools.innerHTML=nav('yard',icon('back')+' Apiary')+nav('honey','Prepare honey')+(g.difficulty==='realistic'&&g.permitUntil<g.day?'<button type="button" data-action="registry" data-key="permit">Renew permit · $12</button>':'');
  if(go)tools.append(go);
  dock.append(tools);
}
export function refreshMarketDisplay(g,u,form){
  if(!form)return;const size=Number(form.elements.size.value),price=Math.round(Number(form.elements.price.value)*100);
  if(!sizes.includes(size))return;u.size=size;
  const count=document.querySelector('#marketDisplay');if(count)count.innerHTML=marketCounter(g,size);
  const demand=form.querySelector('#demand');if(demand){demand.textContent=Number.isFinite(price)&&price>=100&&price<=7500?forecastDemand(g,size,price):'-';const hint=demand.closest('.hint');if(hint)hint.hidden=!!marketIn(g.day)||g.lastMarket===g.day}
  const issue=marketIssue(g,size,price),ready=document.querySelector('#marketReady'),take=form.querySelector('button[type=submit]');
  if(ready){
    ready.textContent=issue||('Ready • 4 work hours • '+dollars(marketCost(g))+' stall cost, even if no jars sell.');
    ready.classList.toggle('available',!issue);
  }
  if(take){take.disabled=!!issue;take.title=issue}
}

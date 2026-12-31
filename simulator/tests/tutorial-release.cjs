
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,form,screen})=>{
 for(const phone of [false,true]){
  const p=await newPage(phone);const label=phone?'phone':'desktop';
  try{
   if(phone)await p.setViewportSize({width:320,height:740});
   await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
   await enter(p);await p.locator('.tutorialCard').waitFor();
   assert.match(await p.locator('.tutorialCard').innerText(),/First apiary/i);
   await begin(p);let initial=await record(p);
   assert.equal(initial.g.settings.quality,'high');
   const tour=p.locator('.tutorialCard'),next=()=>tour.locator('[data-key=next]').click();
   const title=t=>tour.locator('h3').filter({hasText:t}).waitFor();
   await title('Read the yard');await noOverflow(p);
   const feed=p.locator(phone?'.yardRecentMobile':'.yardRecentScene');
   await feed.waitFor();assert.match(await feed.innerText(),/Recent changes/i);
   await tour.locator('[data-action=watch]').click();await p.locator('#gateStage').waitFor();
   await p.locator('[data-action=gateTo][data-key=home]').click();await next();await title('Your first inspection');
   // Move through the guidance without adding fictitious rewards.
   await next();await title('Food and health');await tour.locator('[data-key=health]').click();
   await p.getByRole('heading',{name:'Read the signs'}).waitFor();
   await next();await title('Let the colony grow');
   await next();await title('Harvest only surplus');await tour.locator('[data-key=honey]').click();
   await p.getByRole('heading',{name:'Honey house',exact:true}).waitFor();
   await next();await title('Brand, jars and labels');
   await next();await title('Make your first local sale');await tour.locator('[data-key=market]').click();
   await p.getByRole('heading',{name:'Market',exact:true}).waitFor();
   await next();await title('Search and file your trademark');await tour.locator('[data-key=register]').click();
   await p.getByRole('heading',{name:'Trademark register',exact:true}).waitFor();
   assert.match(await tour.innerText(),/\$350/);
   await next();await title('Look beyond the local market');await tour.locator('[data-key=web]').click();
   await p.getByRole('heading',{name:'Build a storefront',exact:true}).waitFor();
   await p.reload();await title('Look beyond the local market');
   await tour.locator('[data-key=finish]').click();assert.equal(await tour.count(),0);
   assert.deepEqual((await record(p)).g,initial.g);
   await p.locator('header [data-action=tutorial]').click();await title('Read the yard');
   await tour.locator('[data-key=hide]').click();
   // A single graphics selection must apply without pressing the old Apply button.
   await click(p,'nav','save');
   for(const [quality,mode] of [['low',/3D.*light/i],['flat',/Illustrated/i],['high',/3D.*high/i]]){
     const before=await record(p);
     await changed(p,()=>p.locator('[name=quality]').selectOption(quality));
     assert.equal((await record(p)).g.settings.quality,quality);
     await click(p,'nav','yard');await p.locator('.yardQuick [data-action=inspect]').click();
     await p.locator('.modelStatus').filter({hasText:mode}).waitFor({timeout:12000});
     await p.locator('#inspect .visitHead [data-key=finish]').click();
     await p.locator('#inspect').waitFor({state:'hidden'});await click(p,'nav','save');
   }
   await click(p,'nav','yard');await screen(p,label+'-tutorial-yard');await noOverflow(p);
   console.log(label+' all 9 lessons, real navigation, persistence/dismiss, no tutorial economy mutation, high/light/illustrated graphics confirmed.');
  }catch(e){await screen(p,label+'-tutorial-failure');throw e}finally{await p.context().close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

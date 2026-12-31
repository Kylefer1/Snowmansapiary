
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,form,screen})=>{
 for(const phone of [false,true]){
  const p=await newPage(phone),label=phone?'phone':'desktop';
  try{
   if(phone)await p.setViewportSize({width:320,height:740});
   await p.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});
   await enter(p);await p.locator('form[data-form=intro] button.tutorialTarget').waitFor();
   await begin(p);let initial=await record(p);
   const tour=p.locator('.tutorialCard'),next=()=>tour.locator('[data-key=next]').click();
   const title=t=>tour.locator('h3').filter({hasText:t}).waitFor();
   await title('Read the yard');assert.equal(await tour.locator('[data-key=next]').isDisabled(),true);
   assert.ok(await p.locator('.yardQuick [data-action=watch].tutorialTarget').isVisible());await noOverflow(p);
   await tour.locator('[data-action=watch]').click();await p.locator('#gateStage').waitFor();assert.equal(await tour.locator('[data-key=next]').isEnabled(),true);
   await p.locator('[data-action=gateTo][data-key=home]').click();await next();await title('Your first inspection');
   assert.equal(await tour.locator('[data-key=next]').isDisabled(),true);
   let tries=0;
   while(parseInt(await p.locator('.skyLabel strong').innerText())<55&&tries++<14)await changed(p,()=>click(p,'advance',1));
   await p.locator('.yardQuick [data-action=inspect]').click();await p.locator('.inspectionHud').waitFor();
   await p.locator('.inspectionHud [data-key=smoke].tutorialTarget').waitFor();
   await p.locator('.inspectionHud [data-key=smoke]').click();await p.locator('.inspectionHud [data-key=open].tutorialTarget').click();
   await p.locator('.inspectionHud [data-key=tool].tutorialTarget').click();await p.locator('.inspectionHud [data-key=lift].tutorialTarget').click();
   await p.locator('.inspectionHud [data-key=flip].tutorialTarget').click();await p.locator('.inspectionHud [data-key=return].tutorialTarget').click();await changed(p,()=>p.locator('#inspect .visitHead [data-key=finish].tutorialTarget').click());
   await title('Your first inspection');assert.equal(await tour.locator('[data-key=next]').isEnabled(),true);
   await next();await title('Food and health');assert.ok(await tour.locator('[data-key=next]').isDisabled());
   await tour.locator('[data-key=health]').click();await p.getByRole('heading',{name:'Read the signs'}).waitFor();assert.ok(await tour.locator('[data-key=next]').isEnabled());
   await next();await title('Let the colony grow');assert.ok(await tour.locator('[data-key=next]').isDisabled());
   await changed(p,()=>click(p,'advance',1));assert.ok(await tour.locator('[data-key=next]').isEnabled());await next();await title('Harvest only surplus');assert.ok(await tour.locator('[data-key=next]').isDisabled());
   await p.reload();await title('Harvest only surplus');assert.ok(await tour.locator('[data-key=next]').isDisabled());
   await screen(p,label+'-guided-tutorial');
   await tour.locator('[data-key=hide]').click();assert.equal(await tour.count(),0);await p.locator('header [data-action=tutorial]').click();await title('Read the yard');await tour.locator('[data-key=hide]').click();
   // First loss in an isolated test copy, not the original campaign.
   const original=await record(p);await click(p,'nav','developer');await p.locator('[data-action=fork]').click();await p.locator('.labBar').waitFor();
   const money=p.locator('form[data-form=developer]').filter({has:p.locator('input[name=money]')});await money.locator('[name=money]').fill('30');await changed(p,()=>money.locator('button[type=submit]').click(),'developer');
   await p.locator('header [data-action=tutorial]').click();await p.locator('.tutorialCard').waitFor();
   await changed(p,()=>p.locator('[data-action=developer][data-key=event][data-value=loss]').click(),'developer');
   const loss=p.locator('#lossWalkthrough[open]');await loss.waitFor();
   const r=await loss.boundingBox();assert.ok(r.width>=p.viewportSize().width-1&&r.height>=p.viewportSize().height-1,JSON.stringify(r));
   await screen(p,label+'-first-loss');
   for(let i=0;i<3;i++)await loss.locator('[data-loss-step=next]').click();
   await loss.locator('[data-loss-step=begin]').click();
   await p.locator('.recoveryCard').waitFor();await p.locator('.workspace [data-action=retireBox].tutorialTarget').waitFor();
   await changed(p,async()=>{await p.locator('.workspace [data-action=retireBox]').click();await p.locator('#confirm button[value=yes]').click()},'developer');
   await p.locator('.recoveryCard [data-key=loss-stand]').click();
   await p.locator('.recoveryCard [data-key=loss-work]').waitFor();assert.match(await p.locator('.recoveryCard').innerText(),/Earn another/i);
   await p.reload();await p.locator('.recoveryCard').waitFor();assert.equal(await p.locator('#lossWalkthrough[open]').count(),0);
   assert.deepEqual(await record(p),original);
   // Fresh funding in this isolated developer copy lets us check the usual paid setup path.
   await click(p,'nav','developer');const money2=p.locator('form[data-form=developer]').filter({has:p.locator('input[name=money]')});await money2.locator('[name=money]').fill('500');await changed(p,()=>money2.locator('button[type=submit]').click(),'developer');
   await p.locator('.recoveryCard [data-key=loss-stand]').click();await p.locator('.workspace [data-action=buy][data-key=spare].tutorialTarget').waitFor();
   await changed(p,()=>p.locator('.workspace [data-action=buy][data-key=spare]').click(),'developer');
   await p.locator('.workspace [data-action=nuc].tutorialTarget').waitFor();
   let result=await changed(p,async()=>{await p.locator('.workspace [data-action=nuc]').click();await p.locator('#confirm button[value=yes]').click()},'developer');
   assert.ok(result.hives.some(h=>!h.dead));assert.ok(result.archive.length>0);
   await p.locator('.recoveryCard').getByText('A new colony is established',{exact:true}).waitFor();
   assert.deepEqual(await record(p),original);await noOverflow(p);
   await screen(p,label+'-recovery-complete');
   console.log(label+' guided gates, real highlights, first-loss fullscreen, no duplicate on reload, low-cash fallback, paid spare kit/nuc and original campaign isolation passed.');
  }catch(e){await screen(p,label+'-guided-fail');throw e}finally{await p.context().close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

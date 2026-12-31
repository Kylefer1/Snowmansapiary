
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,form})=>{
 const p=await newPage(false);
 const save=(fn,slot='campaign-1')=>changed(p,fn,slot),yes=()=>p.locator('#confirm button[value=yes]').click();
 const submit=(k,confirm=false,slot='campaign-1')=>save(async()=>{await form(p,k);if(confirm)await yes()},slot);
 const inspect=async()=>{
   await p.locator('.yardQuick [data-action=inspect]').click();
   await p.locator('.inspectionHud [data-key=smoke]').waitFor();
   if(await p.locator('.inspectionHud [data-key=open]').isDisabled())await p.locator('.inspectionHud [data-key=smoke]').click();
   await p.locator('.inspectionHud [data-key=open]').click();
   await p.locator('.inspectionHud [data-key=tool]').click();
   await p.locator('.inspectionHud [data-key=lift]').click();
   return save(()=>p.locator('#inspect .visitHead [data-key=finish]').click());
 };
 try{
 await p.emulateMedia({reducedMotion:'reduce'});
 await enter(p);await begin(p);
 const tour=p.locator('.tutorialCard'),next=()=>tour.locator('[data-key=next]').click(),title=t=>tour.locator('h3').filter({hasText:t}).waitFor();
 await tour.locator('[data-action=watch]').click();await p.locator('#gateStage').waitFor();await p.locator('[data-action=gateTo][data-key=home]').click();await next();await title('Your first inspection');
 let g=(await record(p)).g;
 while(parseInt(await p.locator('.skyLabel strong').innerText())<55&&g.day<14)g=await save(()=>click(p,'advance',1));
 g=await inspect();await next();await title('Food and health');await tour.locator('[data-key=health]').click();await next();await title('Let the colony grow');
 g=await save(()=>click(p,'advance',1));await next();await title('Harvest only surplus');
 while(g.day<100){const n=100-g.day>=28?28:100-g.day>=7?7:1;g=await save(()=>click(p,'advance',n))}

 assert.equal(g.day,100);
 await inspect();await click(p,'nav','honey');
 g=await submit('harvest',true);assert.ok(g.bulk>0);await next();await title('Brand, jars and labels');
 await p.locator('[name=art]').selectOption('Wing');await p.locator('[name=ink]').selectOption('Indigo');await submit('brand');
 await submit('jars',true);g=await submit('bottle');assert.ok(g.batches.some(b=>b.qty>0));await next();await title('Make your first local sale');
 await click(p,'nav','market');g=await submit('market');assert.ok(g.marketSales>0&&g.receipt.sales>0);await next();await title('Search and file your trademark');await tour.locator('[data-key=register]').click();assert.ok(await tour.locator('[data-key=next]').isDisabled());assert.match(await tour.innerText(),/Earn another/);
 console.log('Normal campaign first sale',g.marketSales,'cash',g.cash,'no outside funds');
 // Fund a separate test copy, keeping the genuine first-market campaign intact.
 const original=await record(p);
 await click(p,'nav','developer');
 await p.locator('[data-action=fork]').click();
 await p.locator('.labBar').waitFor();
 await p.evaluate(()=>{const key='snowmans-apiary.tutorial.v1.developer';const campaign=JSON.parse(localStorage.getItem('snowmans-apiary.tutorial.v1.campaign-1'));localStorage.setItem(key,JSON.stringify(campaign));});await p.reload();await title('Search and file your trademark');await click(p,'nav','developer');
 const money=p.locator('form[data-form=developer]').filter({has:p.locator('input[name=money]')});
 await money.locator('[name=money]').fill('500');await save(()=>money.locator('button[type=submit]').click(),'developer');
 await click(p,'nav','office');await save(()=>click(p,'advance',1),'developer');await click(p,'section','register');
 await save(()=>click(p,'registry','search'),'developer');
 const filed=await save(async()=>{await p.locator('form[data-form=registry]').locator('button[type=submit]').click();await yes()},'developer');
 assert.equal(filed.mark.stage,'review');assert.equal(filed.cash,15000);assert.ok(filed.records.length);
 await next();await title('Look beyond the local market');await tour.locator('[data-key=web]').click();await tour.locator('[data-key=finish]').click();await tour.waitFor({state:'hidden'});
 assert.deepEqual(await record(p),original);
 console.log('Trademark filed in separately funded developer copy only; original earned-money campaign unchanged.');
 }finally{await p.context().close()}
}).catch(e=>{console.error(e);process.exitCode=1});

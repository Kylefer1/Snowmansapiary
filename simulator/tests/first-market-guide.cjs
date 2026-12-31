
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
 await enter(p);await begin(p);await p.locator('.tutorialCard [data-key=hide]').click();
 let g=await inspect();
 for(const n of [28,28,28,7,7,1,1])g=await save(()=>click(p,'advance',n));
 assert.equal(g.day,100);
 await inspect();await click(p,'nav','honey');
 g=await submit('harvest',true);assert.ok(g.bulk>0);
 await p.locator('[name=art]').selectOption('Wing');await p.locator('[name=ink]').selectOption('Indigo');await submit('brand');
 await submit('jars',true);g=await submit('bottle');assert.ok(g.batches.some(b=>b.qty>0));
 await click(p,'nav','market');g=await submit('market');assert.ok(g.marketSales>0&&g.receipt.sales>0);
 console.log('Normal campaign first sale',g.marketSales,'cash',g.cash,'no outside funds');
 // Fund a separate test copy, keeping the genuine first-market campaign intact.
 const original=await record(p);
 await click(p,'nav','developer');
 await p.locator('[data-action=fork]').click();
 await p.locator('.labBar').waitFor();
 const money=p.locator('form[data-form=developer]').filter({has:p.locator('input[name=money]')});
 await money.locator('[name=money]').fill('500');await save(()=>money.locator('button[type=submit]').click(),'developer');
 await click(p,'nav','office');await save(()=>click(p,'advance',1),'developer');await click(p,'section','register');
 await save(()=>click(p,'registry','search'),'developer');
 const filed=await save(async()=>{await p.locator('form[data-form=registry]').locator('button[type=submit]').click();await yes()},'developer');
 assert.equal(filed.mark.stage,'review');assert.equal(filed.cash,15000);assert.ok(filed.records.length);
 assert.deepEqual(await record(p),original);
 console.log('Trademark filed in separately funded developer copy only; original earned-money campaign unchanged.');
 }finally{await p.context().close()}
}).catch(e=>{console.error(e);process.exitCode=1});

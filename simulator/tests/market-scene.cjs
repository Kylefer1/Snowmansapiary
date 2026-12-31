const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen})=>{
 for(const width of [1440,390,320]){
  const p=await newPage(width<821);const height=width===1440?940:740;
  await p.setViewportSize({width,height});await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
  try{
   await enter(p);await begin(p);const original=await record(p);
   const sale=p.locator('.marketDock form[data-form=market]'),take=sale.locator('button[type=submit]');
   await click(p,'nav','market');await sale.waitFor();
   assert.ok(await take.isDisabled());assert.match(await p.locator('#marketReady').innerText(),/Saturday/);assert.equal(await sale.locator('#demand').isVisible(),false);
   assert.equal(await p.locator('#marketDisplay .marketJar').count(),0);
   const actual=p.locator('.marketScene .sceneViewport');
   const b=await actual.boundingBox();assert.ok(b&&b.height>=100&&b.y>=0&&b.y+b.height<height);
   await noOverflow(p);await screen(p,width+'-market-preview');
   // Prepare stock and an eligible day in an isolated developer campaign.
   await click(p,'nav','developer');await p.locator('[data-action=fork]').click();await p.locator('.labBar').waitFor();
   const before=await changed(p,()=>click(p,'developer','market'),'developer');
   await click(p,'nav','market');await sale.waitFor();assert.equal(await p.locator('#marketDisplay .marketJar').count(),8);
   assert.match(await p.locator('.stallInventoryLabel strong').innerText(),/12/);
   await sale.locator('[name=size]').selectOption('8');assert.ok(await take.isDisabled());
   assert.match(await p.locator('#marketReady').innerText(),/Bottle honey/);
   await sale.locator('[name=size]').selectOption('16');assert.ok(await take.isEnabled());
   await sale.locator('[name=price]').fill('12');assert.ok(await take.isEnabled());
   const beforeScreen=await actual.boundingBox();
   await screen(p,width+'-market-ready');
   const result=await changed(p,()=>take.click(),'developer');
   assert.ok(result.receipt.sales>0);assert.equal(result.cash,before.cash-result.receipt.fee+result.receipt.price*result.receipt.sales);
   assert.equal(result.receipt.stock,12);assert.equal(await take.isDisabled(),true);
   assert.equal(await p.locator('.stallReceipt>strong').innerText(),result.receipt.sales+' of 12 sold');
   const remaining=result.receipt.stock-result.receipt.sales;
   assert.equal(await p.locator('#marketDisplay .marketJar').count(),Math.min(remaining,8));
   assert.match(await p.locator('#marketReady').innerText(),/complete/);assert.equal(await sale.locator('#demand').isVisible(),false);assert.equal(await p.locator('#toast.on').count(),0);
   assert.ok(await p.getByRole('button',{name:'Go to next Saturday',exact:true}).isVisible());
   await screen(p,width+'-market-receipt');await noOverflow(p);
   const afterScreen=await actual.boundingBox();assert.ok(afterScreen.height>90&&afterScreen.y>=0&&afterScreen.y+afterScreen.height<=height);
   assert.deepEqual(await record(p),original);
   console.log(width+'px market: closed-day gating, 12 actual jars, size/price controls, real receipt and shelf depletion; campaign unaffected.');
  }catch(e){await screen(p,width+'-market-failure');throw e}finally{await p.context().close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

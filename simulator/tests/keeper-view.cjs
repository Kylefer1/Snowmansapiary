
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,noOverflow,changed}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen})=>{
 for(const phone of [false,true]){
  const p=await newPage(phone);const label=phone?'phone':'desktop';
  try{
   if(phone)await p.setViewportSize({width:390,height:844});
   await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
   await enter(p);await begin(p);
   const initial=await record(p);
   await p.locator('.yardQuick [data-action=inspect]').click();
   await p.locator('.modelStatus').filter({hasText:/3D|Illustrated/}).waitFor();
   const hud=p.locator('.inspectionHud'),action=k=>hud.locator('[data-key="'+k+'"]');
   await hud.waitFor();
   assert.equal(await action('open').isDisabled(),initial.g.fuel>0);
   assert.equal(await action('smoke').isVisible(),true);
   assert.equal(await p.locator('#inspect .stage').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(0, 0, 0)');
   assert.match(await p.locator('#inspect .stage').evaluate(e=>getComputedStyle(e,'::before').backgroundImage),/inspection-backyard.webp/);
   assert.equal(await p.locator('#inspect .stage').evaluate(e=>getComputedStyle(e,'::before').pointerEvents),'none');
   await screen(p,label+'-keeper-closed');
   if(initial.g.fuel>0)await action('smoke').click();
   assert.equal(await action('open').isEnabled(),true);
   await action('open').click();
   await p.getByRole('heading',{name:'Open hive',exact:true}).waitFor();
   await p.waitForTimeout(400);
   assert.equal(await p.locator('.stage').evaluate(e=>e.classList.contains('keeperView')),true);
   assert.equal(await p.locator('.orbit [data-key=left]').isVisible(),false);
   await noOverflow(p);
   const dims=await hud.locator('button').evaluateAll(a=>a.map(e=>({height:e.getBoundingClientRect().height,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom})));
   assert.ok(dims.every(d=>d.height>=44&&d.left>=0&&d.right<=p.viewportSize().width+1&&d.bottom<=p.viewportSize().height+1),JSON.stringify(dims));
   await screen(p,label+'-keeper-open');
   await p.locator('.frames [data-key=frame5]').click();
   await action('tool').click();
   await action('lift').click();
   await p.locator('#viewTitle').filter({hasText:'Frame 5'}).waitFor();
   await action('flip').click();
   assert.match(await p.locator('#viewTitle').innerText(),/face B/);
   assert.deepEqual(await record(p),initial);
   await screen(p,label+'-keeper-frame');
   await action('return').click();
   const after=await changed(p,()=>p.locator('#inspect .visitHead [data-key=finish]').click());
   assert.equal(after.hives[0].inspections,1);
   assert.equal(after.fuel,initial.g.fuel-(initial.g.fuel?1:0));
   console.log(label+' smoker-first, top-down, high contrast, all primary tools visible, lift, flip, return, saved exact fuel once.');
  }catch(e){await screen(p,label+'-keeper-failed');throw e}finally{await p.context().close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {noOverflow,record}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen,click})=>{
 for(const [w,h] of [[1440,940],[390,844],[320,740]]){
  const phone=w<821,p=await newPage(phone);await p.setViewportSize({width:w,height:h});await p.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});
  try{
   await enter(p);await begin(p);await p.locator('.gameScreen').waitFor();
   const playfield=p.locator('.sceneViewport'),desk=p.locator('.gameDesk'),bar=p.locator('.yardQuick');
   const visible=async el=>{const b=await el.boundingBox();assert.ok(b&&b.x>=-.5&&b.y>=-.5&&b.x+b.width<=w+1&&b.y+b.height<=h+1,JSON.stringify(b));return b};
   const initial=await visible(playfield);assert.ok(initial.height>=(phone?225:350),JSON.stringify(initial));
   await visible(bar);assert.equal(await bar.locator('button[data-action]').count(),7);await visible(p.locator(phone?'[data-tray=hudTime]':'.timebar'));await visible(p.locator('.screenCoach'));
   const tag=p.locator('.standTag').first();await visible(tag);await noOverflow(p);
   assert.equal(await p.locator('body').evaluate(e=>e.scrollTop),0);
   assert.equal(await p.locator('html').evaluate(e=>e.scrollTop),0);
   const original=await record(p);
   if(phone){assert.ok(await p.locator('.gameShell.deskCollapsed').count());await desk.locator('[data-action=deskToggle]').click();assert.equal(await p.locator('.gameShell.deskCollapsed').count(),0);await desk.locator('[data-action=deskToggle]').click();assert.ok(await p.locator('.gameShell.deskCollapsed').count())}
   await screen(p,w+'-game-hud');
   await bar.locator('[data-key=health]').click();await p.getByRole('heading',{name:'Read the signs'}).waitFor();
   const before=await visible(playfield);await desk.evaluate(e=>e.scrollTop=e.scrollHeight);const after=await visible(playfield);assert.deepEqual(after,before);
   assert.ok(await desk.evaluate(e=>e.scrollTop>0));assert.equal(await p.evaluate(()=>scrollY),0);await noOverflow(p);
   if(phone)await bar.locator('[data-tray=hudCare]').click();
   await bar.locator('[data-key=monitor]').click();assert.ok(await p.locator('.workspace').count());
   await click(p,'nav','honey');await p.getByRole('heading',{name:'Honey house',exact:true}).waitFor();await visible(playfield);await visible(p.locator('.houseStations'));await screen(p,w+'-game-honey');
   await click(p,'nav','yard');
   await bar.locator('[data-action=watch]').click();await p.locator('#gateStage').waitFor();await visible(p.locator('#gateStage'));assert.ok(await p.locator('.gateShell .gameDesk').count());
   const gateBefore=await visible(p.locator('#gateStage'));await p.locator('.gameDesk').evaluate(e=>e.scrollTop=e.scrollHeight);assert.deepEqual(await visible(p.locator('#gateStage')),gateBefore);await screen(p,w+'-game-entrance');
   await click(p,'gateTo','home');await bar.locator('[data-action=inspect]').click();await p.locator('.inspectionHud').waitFor();await p.locator('#inspect .visitHead [data-key=finish]').click();await p.locator('#inspect').waitFor({state:'hidden'});
   assert.deepEqual(await record(p),original);
   console.log(w+'px primary scene remains visible during work desk scrolling, business navigation, entrance watch, and unsaved inspection; original campaign unchanged.');
  }catch(e){await screen(p,w+'-game-hud-fail');throw e}finally{await p.context().close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

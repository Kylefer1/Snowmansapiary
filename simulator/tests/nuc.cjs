const run=require('./harness.cjs'),assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen})=>{
 for(const mobile of [false,true]){
  const p=await newPage(mobile);if(mobile)await p.setViewportSize({width:320,height:700});
  const hit=el=>mobile?el.tap():el.click(),yes=v=>hit(p.locator('#confirm button[value='+v+']'));
  const rec=()=>record(p,'developer'),save=fn=>changed(p,fn,'developer');
  await enter(p);await begin(p);const campaign=await record(p);
  await click(p,'nav','developer');await save(()=>click(p,'scenario','commercial'));
  await click(p,'nav','developer');const before=await save(()=>p.locator('button[data-action=developer][data-key=unlock]').first().click());
  await click(p,'nav','yard');await click(p,'section','map');
  assert.match(await p.locator('.workspace').innerText(),/five deep frames/);
  assert.match(await p.locator('.workspace').innerText(),/medium box is too shallow/);
  await noOverflow(p);
  await hit(p.locator('#apiaryLanguage'));await p.waitForFunction(()=>document.documentElement.lang==='es');
  await hit(p.locator('[data-action=nucWidth][data-key="8"]'));
  assert.match(await p.locator('#confirm').innerText(),/ocho cuadros/);
  await yes('no');assert.deepEqual((await rec()).g,before);
  await hit(p.locator('#apiaryLanguage'));await p.waitForFunction(()=>document.documentElement.lang==='en');
  await hit(p.locator('[data-action=nucWidth][data-key="8"]'));
  assert.match(await p.locator('#confirm').innerText(),/eight-frame stand/);
  assert.match(await p.locator('#confirm').innerText(),/installed immediately/);
  await yes('no');assert.deepEqual((await rec()).g,before);
  await hit(p.locator('[data-action=nucWidth][data-key="8"]'));
  const after=await save(()=>yes('yes'));
  assert.equal(after.hives.length,before.hives.length+1);
  assert.equal(after.hives.at(-1).width,8);
  assert.equal(after.hives.at(-1).parts.frames.depth,'deep');
  assert.equal(after.selected,after.hives.at(-1).id);
  assert.equal(after.cash,before.cash-18294);
  assert.equal(after.gear.spare,before.gear.spare-1);
  assert.equal(after.hours,before.hours-4);
  await p.locator('[data-action=inspect]').waitFor();await noOverflow(p);
  assert.deepEqual(await record(p),campaign);
  await screen(p,(mobile?'touch':'desktop')+'-nuc-installed');
  console.log((mobile?'touch':'desktop')+' nuc compatibility, cancel, install, auto-select, cash/hours/kit, campaign isolated');
  await p.context().close();
 }
}).catch(e=>{console.error(e);process.exitCode=1});

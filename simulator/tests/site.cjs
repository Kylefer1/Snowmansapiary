// Read-only navigation in new profiles. Older games are opened at the title page only.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
run(async({newPage,base,screen,click,begin})=>{
  const p=await newPage(false);
  await p.goto(base+'/',{waitUntil:'domcontentloaded'});
  const games=p.locator('a[href="games.html"]:visible').first();
  if(await games.count())await games.click();else await p.goto(base+'/games.html',{waitUntil:'domcontentloaded'});
  await p.waitForURL('**/games.html');
  const links=p.locator('a.honeyBtn[href]');
  const collection=await links.evaluateAll(nodes=>nodes.map(x=>x.getAttribute('href')));
  for(const path of ['simulator/','queen-survivor.html','apiary-defense.html','snow-game.html','solar-system.html']){
    assert.equal(collection.filter(x=>x===path).length,1,'Missing or duplicated entry '+path);
    const r=await p.request.get(base+'/'+path);
    assert.equal(r.status(),200);assert.match(await r.text(),/<title>.+?<\/title>/i);
  }
  const card=p.locator('.gameCard').filter({hasText:'Beekeeping Simulator'});
  await card.scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('img[src="simulator/preview.webp"]')?.naturalWidth===960);
  await p.waitForTimeout(350);await screen(p,'games-entry');
  for(const path of ['queen-survivor.html','apiary-defense.html','inside-the-hive.html#inspect']){
    if(path.includes('#'))await p.goto(base+'/'+path,{waitUntil:'domcontentloaded'});
    else await p.locator('a.honeyBtn[href="'+path+'"]').click();
    await p.waitForURL('**/'+path);
    await p.waitForTimeout(700);
    const title=await p.title();assert.match(title,/Queen of the Meadow|Apiary Defense|Inside the Hive/);
    assert.ok(await p.locator('body').innerText().then(s=>s.trim().length>30));
    console.log('Title loaded',title);
    await p.goto(base+'/games.html',{waitUntil:'domcontentloaded'});
  }
  const otherKeys=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>/queen|meadow|defense|hive/i.test(k)&&!k.includes('.simulator.')).sort().map(k=>[k,localStorage.getItem(k)]));
  const before=await otherKeys();
  await card.locator('.gamePreview').click();await p.waitForURL('**/simulator/');await p.locator('[data-form=intro]').waitFor();
  const requests=[];p.on('request',req=>{if(!req.url().startsWith(base+'/')&&!req.url().startsWith('data:'))requests.push(req.url())});
  await begin(p);await click(p,'nav','developer');await p.locator('[data-action=fork]').waitFor();
  await click(p,'scenario','office');await p.locator('.labBar').waitFor();await click(p,'nav','office');await click(p,'section','mail');
  assert.equal(await p.locator('main a[href^=http]').count(),0);assert.equal(requests.length,0);
  assert.deepEqual(await otherKeys(),before);
  await p.locator('a.logo').click();await p.waitForURL('**/games.html');
  assert.equal(await p.locator('.gameCard').filter({hasText:'Beekeeping Simulator'}).count(),1);
  console.log('Five Games links, preview image, simulator asset requests, isolated local storage, registry and return navigation passed.');
  await p.context().close();
}).catch(e=>{console.error(e);process.exitCode=1});

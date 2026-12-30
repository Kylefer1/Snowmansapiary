const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen,form})=>{
  const p=await newPage(true);
  const save=(act,key,slot)=>changed(p,()=>click(p,act,key),slot);
  const menu=title=>p.locator('summary').filter({hasText:title}).first().click();
  try{
    await enter(p);await menu('More campaign settings');
    await p.locator('input[name=seed]').fill('4');
    await form(p,'intro');await click(p,'offer','patched');await click(p,'toPlot');await form(p,'purchase');
    await p.locator('#yard').waitFor();
    await menu('Hive name');await p.locator('form[data-form=nameHive] input').fill('Pepper');
    await changed(p,()=>form(p,'nameHive'));await p.getByRole('heading',{name:'Pepper',exact:true}).waitFor();
    await click(p,'section','map');await menu('Neighborhood swarm reports');
    await save('swarmWatch');await save('buy','net');await save('buy','spare');
    await save('advance',28);const g=await save('advance',7);
    assert.equal(g.day,29);assert.equal(g.cash,3500);assert.equal(g.swarms.length,1);assert.ok(g.swarms[0].visitor);
    const catchBtn=p.locator('[data-action=catch]');await catchBtn.scrollIntoViewIfNeeded();
    await screen(p,'touch-passing-swarm');await noOverflow(p);
    const kept=await save('catch',g.swarms[0].id);
    assert.equal(kept.hives.length,2);assert.equal(kept.gear.spare,0);assert.equal(kept.hives[0].name,'Pepper');
    assert.deepEqual(kept.hives[1].adult,g.swarms[0].adult);assert.equal(kept.cash,3500);
    await p.reload();await p.locator('#yard').waitFor();const campaign=await record(p);
    await click(p,'nav','developer');const before=await save('scenario','recovery','developer');
    await click(p,'nav','yard');await click(p,'section','health');
    const join=p.locator('form[data-form=combine]');
    await join.waitFor();await join.scrollIntoViewIfNeeded();await noOverflow(p);
    await screen(p,'touch-join');
    await form(p,'combine');await p.locator('#confirm button[value=no]').click();
    assert.deepEqual((await record(p,'developer')).g,before);
    const after=await changed(p,async()=>{await form(p,'combine');await p.locator('#confirm button[value=yes]').click()},'developer');
    assert.equal(after.cash,before.cash-1400);assert.equal(after.hives.length,1);
    assert.equal(after.gear.spare,1);assert.equal(after.archive.length,1);
    assert.deepEqual((await record(p,'developer:safety')).g.hives,before.hives);
    await click(p,'nav','journal');await menu('Archived colonies');
    await menu('Hive 2 •');await p.getByText(/Joined Hive 1 by keeper/).first().waitFor();
    await click(p,'nav','developer');
    const undo=await changed(p,async()=>{await click(p,'restore','safety');await p.locator('#confirm button[value=yes]').click()},'developer');
    assert.deepEqual(undo.hives,before.hives);assert.equal(undo.cash,before.cash);
    const testSaved=await record(p,'developer');
    // Delay just the catalog read in our own synthetic browser profile.
    // Keep the slot switch and both saved campaigns on the real code path.
    const holdCatalog=async()=>{
      await p.evaluate(async()=>{
        const url=performance.getEntriesByType('resource').find(r=>r.name.includes('/vault.js')).name;
        const {Vault}=await import(url),get=Vault.prototype.get;
        window.holding=false;
        Vault.prototype.get=async function(slot){
          const result=await get.call(this,slot);
          if(slot.endsWith(':legacy')){
            Vault.prototype.get=get;
            await new Promise(release=>{window.resumeCatalog=release;window.holding=true});
          }
          return result;
        };
      });
      await click(p,'nav','save');await p.waitForFunction(()=>window.holding);
    };
    const release=async()=>{
      await p.evaluate(()=>window.resumeCatalog());
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    };
    await holdCatalog();
    await p.locator('.labBar button').press('Enter');
    await p.locator('.labBar').waitFor({state:'hidden'});await release();
    await p.locator('#yard').waitFor();assert.deepEqual(await record(p),campaign);
    await holdCatalog();await click(p,'nav','journal');await release();
    assert.ok(await p.locator('button.on[data-key=journal]').isVisible());
    assert.deepEqual(await record(p,'developer'),testSaved);
    await click(p,'nav','save');await p.locator('form[data-form=settings]').waitFor();
    console.log('Delayed catalog reads respected keyboard return, later navigation and both saved games.');
    console.log('Earned guest swarm, stop on day 29, named stand, canceled and accepted consolidation, archive, rollback and isolated campaign passed.');
  }catch(e){await screen(p,'failed-recovery');throw e}
  finally{await p.context().close()}
}).catch(e=>{console.error(e);process.exitCode=1});

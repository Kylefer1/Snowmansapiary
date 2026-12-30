const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
const assert=require('node:assert/strict');
run(async({newPage,screen,enter,click,form,begin})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),size=mobile?'touch':'desktop',lab='developer';
    const tab=k=>click(p,'nav',k),site=k=>click(p,'section',k);
    const change=fn=>changed(p,fn,lab);
    const yes=ok=>p.locator('#confirm button[value='+(ok?'yes':'no')+']').click();
    const shot=async key=>{await noOverflow(p);await screen(p,size+'-crew-'+key)};
    const switchLang=async lang=>{
      await p.locator('#apiaryLanguage').click();
      await p.waitForFunction(lang=>document.documentElement.lang===lang,lang);
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await begin(p);
      const campaign=await record(p);
      await tab(lab);const start=await change(()=>click(p,'scenario','commercial'));
      await tab('office');await site('sites');
      const route=p.locator('[data-form=route]');
      await route.locator('[name=key]').selectOption('sample');
      await route.locator('[name=qty]').fill('16');
      const samples=await change(async()=>{await form(p,'route');await yes(true)});
      assert.equal(samples.cash,start.cash-46*39-16*300);
      assert.equal(samples.hours,start.hours-2);assert.equal(samples.staff.used,16);
      assert.equal(samples.routeHistory[0].stops.length,16);
      await site('crew');const deck=p.locator('[data-form=followUp]');
      const review=deck.locator('[type=submit]'),method=deck.locator('[name=method]');
      assert.ok(await review.isDisabled());
      await method.selectOption('oxalic');
      assert.ok(await review.isDisabled());
      await method.selectOption('break');
      await deck.locator('[name=minimum]').fill('300');
      assert.ok(await review.isDisabled());
      await deck.locator('[name=minimum]').fill('1');
      await deck.locator('[name=qty]').fill('5');
      const picks=deck.locator('[data-hive]');
      assert.equal(await picks.count(),5);
      const dropped=+(await picks.first().getAttribute('data-hive'));
      if(mobile)await picks.first().tap();else await picks.first().press('Space');
      const expected=await deck.locator('[data-hive]:checked').evaluateAll(nodes=>nodes.map(n=>+n.dataset.hive));
      assert.equal(expected.length,4);assert.match(await deck.locator('[data-estimate]').innerText(),/\$26(?:[.]00)? including travel/);
      await review.scrollIntoViewIfNeeded();
      if(mobile){
        await switchLang('es');
        assert.equal(await deck.locator('[data-hive]:checked').count(),4);
        assert.equal(await review.innerText(),'Revisar salida');
        await shot('es');await switchLang('en');
      }
      await shot('quote');
      await review.click();assert.match(await p.locator('#confirm').innerText(),/4 visits/);
      await yes(false);assert.deepEqual((await record(p,lab)).g,samples);
      const done=await change(async()=>{await review.click();await yes(true)});
      assert.equal(done.cash,samples.cash-2600);assert.equal(done.hours,samples.hours);assert.equal(done.staff.used,20);
      assert.equal(done.routeHistory[0].trip,0);assert.deepEqual(done.routeHistory[0].stops,expected);
      assert.equal(done.hives.filter(h=>h.course).length,4);
      assert.ok(!done.hives.find(h=>h.id===dropped).sample.used);
      const receipt=p.locator('.crewDesk details').filter({hasText:/Managed brood break/}).first();
      await receipt.locator('summary').click();await shot('receipt');
      assert.deepEqual((await record(p,lab+':safety')).g,samples);
      await p.reload();await p.locator('.labBar').waitFor();assert.deepEqual((await record(p,lab)).g,done);
      await tab('office');await site('crew');
      await change(()=>p.locator('select[name=jumpHive]').first().selectOption(String(expected[0])));
      await tab('journal');const book=p.locator('details').filter({hasText:/Sample history/}).first();
      await book.locator('summary').click();assert.match(await book.innerText(),/Managed brood break/);
      await shot('notebook');assert.deepEqual(await record(p),campaign);
      console.log(size,'• 16 sampled, four selected, one excluded, one trip. Canceled and confirmed $26.00, pre-change copy, route receipt and journal after reload passed.');
    }catch(e){await screen(p,'failed-'+size+'-crew');throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

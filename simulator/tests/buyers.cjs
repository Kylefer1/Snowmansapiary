const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,click,begin,screen})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),device=mobile?'touch':'desktop',lab='developer';
    const tab=k=>click(p,'nav',k),board=async()=>{await tab('market');await click(p,'section','buyers');await p.locator('.buyers').waitFor()};
    const save=fn=>changed(p,fn,lab),confirm=yes=>p.locator('#confirm [value='+(yes?'yes':'no')+']').click();
    const field=k=>p.locator('form').filter({has:p.locator('input[name=key][value='+k+']')});
    const submit=k=>field(k).locator('button[type=submit]').click();
    const shot=async k=>{await noOverflow(p);await screen(p,device+'-buyers-'+k)};
    const step=async days=>{
      await tab('developer');
      return save(()=>p.locator('[data-action=developer][data-key=step][data-value="'+days+'"]').click());
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await begin(p);const original=await record(p);
      await tab('developer');const start=await save(()=>click(p,'scenario','delivery'));
      assert.equal(start.bulk,420*16);assert.equal(start.vats[0].oz,160*16);
      await board();
      const bakery=field('bakery');
      await bakery.locator('[name=qty]').fill('40');
      if(mobile)await bakery.locator('[name=auto]').tap();else await bakery.locator('[name=auto]').press('Space');
      const quote=await bakery.locator('[data-quote]').innerText();assert.match(quote,/120 lb/);assert.match(quote,/\$187[.]20/);
      await submit('bakery');assert.match(await p.locator('#confirm').innerText(),/\$187[.]20/);await confirm(false);
      assert.deepEqual((await record(p,lab)).g,start);
      await submit('bakery');await shot('agreement');
      if(mobile){
        await p.locator('#apiaryLanguage').tap();await p.locator('html[lang=es]').waitFor();
        assert.match(await p.locator('#confirm').innerText(),/Panadería Wheat Ridge/);
        assert.match(await p.locator('#confirm').innerText(),/reputación/);
        assert.match(await p.locator('#confirm').innerText(),/Primer plazo/);
        assert.doesNotMatch(await p.locator('#confirm').innerText(),/First window|per delivery|Staff can/);
        assert.equal(await bakery.locator('[name=qty]').inputValue(),'40');
        await shot('es-agreement');
        await p.locator('#apiaryLanguage').tap();await p.locator('html[lang=en]').waitFor();
      }
      const contract=await save(()=>confirm(true));assert.equal(contract.agreements[0].opens,93);assert.equal(contract.cash,start.cash);
      const dispatched=await step(7);assert.equal(dispatched.wholesaleLog.length,1);
      const slip=dispatched.wholesaleLog[0];
      assert.equal(slip.gross,18720);assert.equal(slip.freight,850);assert.equal(slip.margin,15718);
      assert.ok(!slip.payment&&slip.crew);assert.equal(dispatched.income,0);assert.equal(dispatched.bulk,380*16);
      assert.equal(dispatched.cash,start.cash-850);assert.equal(dispatched.vats[0].oz,160*16);
      await p.reload();await p.locator('.labBar').waitFor();
      assert.deepEqual((await record(p,lab)).g,dispatched);
      await board();
      const receipt=p.locator('summary').filter({hasText:/Wheat Ridge/}).first();
      await receipt.click();await p.getByText('Payment due',{exact:true}).first().scrollIntoViewIfNeeded();
      await shot('receivable');
      if(mobile){
        await p.locator('#apiaryLanguage').tap();await p.locator('html[lang=es]').waitFor();
        assert.match(await p.locator('.buyers').innerText(),/Fecha de cobro/);
        const windows=await p.locator('.buyers p').filter({hasText:' – '}).allTextContents();
        assert.ok(windows.some(s=>s.includes('2027')));
        for(const w of windows)assert.doesNotMatch(w,/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat),/);
        await shot('es-invoice');
        await p.locator('#apiaryLanguage').tap();await p.locator('html[lang=en]').waitFor();
      }
      const cover=p.locator('[data-action=contract][data-key=bakery][data-value=cover]');
      const manual=await save(async()=>{await cover.click();await confirm(true)});
      assert.equal(manual.agreements[0].auto,false);
      const paid=await step(7);
      assert.equal(paid.income,18720);assert.equal(paid.cash,start.cash-850+18720);assert.equal(paid.wholesaleLog[0].paid,100);
      await p.reload();await p.locator('.labBar').waitFor();
      const copy=(await record(p,lab)).g;assert.deepEqual(copy,paid);
      assert.equal(copy.ledger.filter(r=>r.id===paid.wholesaleLog[0].payment).length,1);
      await board();
      const load=await save(async()=>{await submit('corner');await confirm(true)});
      assert.equal(load.income,paid.income+7050);assert.equal(load.soldOz,50*16);assert.equal(load.nextBuyer.corner,load.day+7);
      await field('corner').getByText(/buyer returns/).waitFor();
      assert.deepEqual(await record(p),original);
      console.log(device+' • canceled quote, crew agreement, separate lot, delayed invoice, manual switch, reload, one payment and fresh grocer receipt passed.');
    }catch(e){await screen(p,'failed-'+device+'-buyers');throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

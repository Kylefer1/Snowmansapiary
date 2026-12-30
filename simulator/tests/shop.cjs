// All shop decisions use game actions and only a temporary browser profile.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({enter,newPage,click,form,screen})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),size=mobile?'touch':'desktop',lab='developer';
    if(process.env.SIM_CASE&&size!==process.env.SIM_CASE){await p.context().close();continue}
    let slot='campaign-1';
    const press=el=>mobile?el.tap():el.press('Enter');
    const submit=(k,key)=>press(p.locator('form[data-form='+k+']'+(key?':has([name=key][value='+key+'])':'')+' button[type=submit]').first());
    const save=fn=>changed(p,fn,slot);
    const act=(k,v)=>save(()=>click(p,k,v));
    const confirm=ok=>press(p.locator('#confirm button[value='+(ok?'yes':'no')+']'));
    const agree=(type,k)=>save(async()=>{await submit(type,k);await confirm(true)});
    const nav=k=>click(p,'nav',k);
    const shot=async k=>{await noOverflow(p);await screen(p,size+'-shop-'+k)};
    const shop=async()=>{await nav('work');await click(p,'section','shop');await noOverflow(p)};
    const details=async title=>{
      const el=p.locator('summary').filter({hasText:title}).first();
      if(!await el.evaluate(n=>n.parentElement.open))await press(el);
    };
    const scroll=async selector=>p.locator(selector).first().evaluate(n=>n.scrollIntoView({block:'center'}));
    const tr=async lang=>{
      await press(p.locator('#apiaryLanguage'));
      await p.waitForFunction(v=>document.documentElement.lang===v,lang);await noOverflow(p);
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await form(p,'intro');await click(p,'offer','patched');await click(p,'toPlot');await form(p,'purchase');
      await p.locator('#yard').waitFor();await shop();await act('openShop');await act('craft');
      await details('Change terms & crew cover');
      const policy=p.locator('form[data-form=shopPolicy]');
      await policy.locator('[name=floor]').selectOption('60');
      await policy.locator('[name=term]').selectOption('14');
      const before=await record(p);await submit('shopPolicy');await confirm(false);
      assert.deepEqual(await record(p),before);
      // A native dialog's close event is queued. A new review can already
      // be visible when the previous cancellation finally emits that event.
      await save(async()=>{
        await p.evaluate(async()=>{
          const review=document.querySelector('form[data-form=shopPolicy] button');
          review.click();document.querySelector('#confirm button[value=no]').click();review.click();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        });
        await confirm(true);
      });
      assert.ok(await p.locator('[data-action=counter]').isDisabled());
      let g=await save(()=>submit('bench','inspect'));
      assert.equal(g.shop.service.inspected,5);assert.equal(g.cash,900);
      await act('advance',1);
      g=await act('counter');assert.equal(g.shop.service.covered,g.shop.sales);assert.ok(g.shop.sales);
      assert.equal(g.lab,false);assert.equal(g.shop.service.receipts[0].term,14);
      const normal=await record(p);await nav('developer');slot=lab;
      const start=await act('scenario','returns');assert.equal(start.day,2);await shop();
      g=await save(()=>submit('bench','inspect'));
      assert.equal(g.shop.stock[0].grades.filter(v=>v<60).length,3);
      await scroll('.gradeTiles');await shot('grades');
      assert.ok(await p.locator('#apiaryLanguage').evaluate(el=>el.parentElement===document.body&&
        getComputedStyle(el).position==='absolute'&&el.getBoundingClientRect().height>=44&&
        (!window.scrollY||el.getBoundingClientRect().bottom<=0||el.getBoundingClientRect().top+window.scrollY<80)));
      const inspected=await record(p,lab);
      await submit('bench','return');assert.match(await p.locator('#confirm p').innerText(),/\$27\.21/);await confirm(false);
      assert.deepEqual(await record(p,lab),inspected);
      g=await agree('bench','return');assert.equal(g.shop.service.credits.coop,2721);
      assert.equal(g.cash,start.cash);assert.equal(g.shop.stock[0].qty,12);
      assert.deepEqual((await record(p,lab+':safety')).g,inspected.g);
      g=await act('counter');assert.equal(g.cash,start.cash+10800);assert.equal(g.shop.sales,6);
      assert.equal(g.shop.service.receipts[0].revenue,10800);
      await details('Counter receipts');await details('#16');await scroll('.shopHistory');await shot('sales');
      await nav('yard');g=await act('advance',7);assert.equal(g.day,3);
      await click(p,'reviewShop');await p.locator('.ticket').waitFor();
      await scroll('.ticket');await shot('claim');
      {
        await tr('es');await p.locator('.claimBoard h3').filter({hasText:'Reclamaciones'}).waitFor();
        await scroll('.ticket');await shot('es');
        assert.match(await p.locator('.ticket').innerText(),/\$18/);
        assert.deepEqual((await record(p,lab)).g,g);await tr('en');
      }
      const open=await record(p,lab);await submit('service','refund');await confirm(false);
      assert.deepEqual(await record(p,lab),open);
      g=await agree('service','replace');assert.equal(g.shop.stock[0].qty,5);
      assert.equal(g.cash,open.g.cash);assert.equal(g.shop.service.replaced,1);
      assert.equal(await p.locator('.ticket').count(),0);g=await act('advance',7);assert.equal(g.day,6);
      await p.reload();await p.locator('.labBar').waitFor();await click(p,'reviewShop');
      const second=g.cash;g=await agree('service','repair');
      assert.equal(g.shop.service.serviced,1);assert.equal(g.cash,second-219);assert.equal(g.shop.service.jobs.length,2);
      const buy=p.locator('[data-form=supplies]');
      await buy.locator('[name=key]').selectOption('box');await buy.locator('[name=qty]').fill('4');
      await submit('supplies');assert.match(await p.locator('#confirm h2').innerText(),/\$76\.15/);
      assert.match(await p.locator('#confirm p').innerText(),/\$27\.21/);
      const prior=g.cash;g=await save(()=>confirm(true));
      assert.equal(g.cash,prior-7615);assert.equal(g.shop.service.credits.coop,0);
      assert.equal(g.shop.service.creditUsed,2721);
      await details('Closed claims');await scroll('.shopHistory');await shot('closed');
      await nav('save');await formExport();
      async function formExport(){
        const [d]=await Promise.all([p.waitForEvent('download'),click(p,'export',lab)]);
        const data=require('node:fs').readFileSync(await d.path());
        assert.deepEqual(JSON.parse(data.toString()),g);
      }
      await p.reload();await p.locator('.labBar').waitFor();
      assert.deepEqual((await record(p,lab)).g,g);assert.deepEqual(await record(p),normal);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual(await record(p),normal);
      console.log(size+' • earned shop, six insured units, canceled refund, exchange, repair, $27.21 credit, export, reload and save isolation passed.');
    }catch(e){await shot('failed');throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

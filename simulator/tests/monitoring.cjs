// Through Games and a clean, private profile. Only the test slot changes after setup.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen,form})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),slot='developer',prefix=mobile?'touch':'desktop';
    const saved=(a,k)=>changed(p,()=>click(p,a,k),slot);
    const dev=(key,value)=>changed(p,()=>p.locator('[data-action=developer][data-key="'+key+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).click(),slot);
    const monitor=async()=>{
      await click(p,'nav','yard');await click(p,'section','monitor');
      await p.getByRole('heading',{name:'Colony estimates',exact:true}).waitFor();
      await noOverflow(p);
    };
    const jump=async d=>{
      await p.locator('form[data-form=warp] [name=date]').fill(d);
      return changed(p,()=>form(p,'warp'),slot);
    };
    try{
      await enter(p);await begin(p);
      const campaign=await record(p);
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await click(p,'nav','developer');await saved('scenario','spring');await dev('unlock');
      assert.equal((await jump('2127-03-01')).day>36000,true);
      assert.equal((await jump('2027-04-01')).day,0);
      const state=await dev('step',30);assert.equal(state.day,30);
      const before=await record(p,slot);await monitor();
      const range=p.locator('#readingPicker');await range.waitFor();
      assert.equal(await range.getAttribute('max'),'30');
      for(const key of ['weight','flight','air','humidity','adults']){
        const b=p.locator('[data-action=metric][data-key="'+key+'"]');
        if(mobile)await b.tap();else await b.click();
        await p.locator('[data-action=metric][data-key="'+key+'"][aria-pressed=true]').waitFor();
        await noOverflow(p);
      }
      assert.equal(await p.locator('.metrics button').evaluateAll(bs=>bs.some(b=>b.scrollWidth>b.clientWidth+1||b.clientHeight>48)),false);
      await range.press('Home');assert.match(await range.getAttribute('aria-valuetext'),/Apr 1/);
      await range.press('ArrowRight');assert.match(await p.locator('.trends output').innerText(),/Apr 2/);
      assert.ok(Number(await p.locator('[data-dot]').getAttribute('cx'))<100);
      await range.press('End');assert.equal(await p.locator('[data-dot]').getAttribute('cx'),'300');
      await p.locator('.trends').scrollIntoViewIfNeeded();await screen(p,prefix+'-monitor');
      await p.locator('.trends details summary').click();assert.equal(await p.locator('.trends .notes li').count(),31);
      assert.deepEqual(await record(p,slot),before,'Viewing trends must not change a saved observation');
      await click(p,'nav','developer');await dev('event','sensor');await dev('step',7);
      await monitor();await p.getByText(/STALE.*sensor fault/).waitFor();
      assert.equal((await record(p,slot)).g.hives[0].monitor.readout.day,30);
      const resumed=await saved('care','service');
      assert.equal(resumed.cash,before.g.cash-950);assert.equal(resumed.hives[0].monitor.readout.day,37);
      await p.getByText(/A gap marks/).waitFor();
      assert.equal(await p.locator('.trendPlot polyline').count(),1);
      await p.reload();await p.locator('.labBar').waitFor();await monitor();
      await p.getByText(/A gap marks/).waitFor();await noOverflow(p);
      await click(p,'nav','developer');await dev('event','sensor');await jump('2027-04-03');await monitor();
      await p.getByText(/STALE.*before jump/).waitFor();assert.equal(await range.count(),0);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual(await record(p),campaign);
      console.log(prefix+' • Full-range jump, five charts, gap and replay, fresh service, keyboard and campaign isolation passed.');
    }catch(e){await screen(p,'failed-'+prefix+'-monitor');throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

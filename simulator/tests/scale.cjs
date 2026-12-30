// No existing browser profile or real instrument is used.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen,click,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),lab='developer',desk=p.locator('.scaleDesk'),requests=[];
    const read=()=>record(p,lab),save=fn=>changed(p,fn,lab);
    const press=async b=>{await b.waitFor({state:'visible'});await b.scrollIntoViewIfNeeded();if(mobile)await b.tap();else await b.press('Enter')};
    const select=(k,key)=>p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first();
    const choose=(k,key)=>press(select(k,key));
    const nav=k=>click(p,'nav',k),tab=k=>choose('scaleTab',k);
    const lang=async code=>{await press(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code)};
    const open=async()=>{await nav('yard');await choose('section','monitor');await choose('scaleDesk');await desk.waitFor()};
    const event=name=>save(()=>press(p.locator('[data-action=developer][data-key=event][data-value="'+name+'"]')));
    const shot=async(suffix,selector='.scaleDesk')=>{
      const target=p.locator(selector).first();await target.waitFor();
      await target.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(190);await noOverflow(p);
      const bad=await desk.evaluate(el=>[el,...el.querySelectorAll('button,.stats,.traceCard,.traceDay,.scaleTabs,.scaleGrid,.probeMap')].filter(b=>b.clientWidth&&
        (b.scrollWidth>b.clientWidth+2||b.matches('button')&&(b.offsetWidth<44||b.offsetHeight<44))).map(b=>b.className+' '+b.textContent.slice(0,25)+' '+b.offsetWidth+'x'+b.offsetHeight));
      assert.deepEqual(bad,[]);assert.doesNotMatch(await desk.innerText(),/NaN|undefined|Infinity/);
      await screen(p,kind+'-scale-'+suffix);
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const campaign=await record(p);await open();
      assert.equal(await desk.locator('[data-action=caseWeight]').count(),5);
      assert.equal(await desk.locator('[data-action=care]').count(),0);
      for(const k of ['flight','rain','gear','drift','swarm']){
        await choose('caseWeight',k);await choose('scalePair');await choose('phase',5);
        assert.equal(await desk.locator('.scalePlot polyline').count(),3);
        const compare=await desk.locator('.scaleSummary').innerText();
        if(k==='flight')assert.match(compare,/0\.00 lb/);
        if(k==='rain')assert.match(compare,/\+0\.60 lb/);
        if(k==='gear')assert.match(compare,/−17\.00 lb/);
        if(k==='drift')assert.match(compare,/\+2\.65 lb/);
        if(k==='swarm')assert.match(compare,/−4\.56 lb/);
        const summary=desk.locator('.traceCard summary');
        if(!await summary.evaluate(s=>s.parentElement.open))await press(summary);
        if(k==='gear')await shot('example','.scaleGrid');
        await noOverflow(p);
      }
      await tab('trace');assert.match(await desk.innerText(),/No trace yet/);
      await tab('bench');assert.equal(await desk.locator('[data-action=care]').count(),0);
      assert.deepEqual(await record(p),campaign);
      await nav('developer');const g=await save(()=>choose('scenario','scale'));
      assert.equal(g.day,55);assert.ok(g.hives[0].monitor.offZero);assert.equal(g.hives[0].monitor.trace.length,10);
      await open();const initial=await read(),s=g.hives[0].monitor,last=s.trace.at(-1);
      assert.equal(await desk.locator('.scalePlot circle').count(),6);
      assert.match(await desk.locator('.scaleSummary').innerText(),/After work/i);
      assert.match(await desk.innerText(),/Test control/);
      const show=async i=>assert.ok((await desk.locator('.scaleSummary').innerText()).includes((last[i+1]/100).toFixed(2)+' lb'));
      await show(5);await shot('trace','.scaleTabs');
      await choose('scaleOverlay');
      for(let i=0;i<6;i++){await choose('phase',i);await show(i)}
      await shot('pair','.scaleGrid');
      await choose('scaleDay',54);await desk.getByText('Earlier reading',{exact:true}).waitFor();
      await press(desk.locator('summary').filter({hasText:'Choose a recorded day'}));
      await press(desk.locator('details [data-action=scaleDay][data-key="46"]'));
      assert.equal(await desk.locator('.scalePlot circle').count(),2);
      assert.equal(await desk.locator('.scalePhases button').count(),2);
      await choose('scaleDay','latest');await tab('probes');
      const pins=desk.locator('.probePin');
      for(const k of [2,0,1]){
        await press(pins.nth(k));assert.equal(await pins.nth(k).getAttribute('aria-pressed'),'true');
        assert.equal(await select('probe',k).getAttribute('aria-pressed'),'true');
        const detail=await desk.locator('.traceCard [aria-live=polite]').innerText();
        assert.ok(detail.includes(last[10+k]+'°F')&&detail.includes(last[13+k]+'%'));
      }
      await shot('probes','.scaleGrid');await lang('es');
      assert.match(await desk.innerText(),/Cuaderno de la báscula/);assert.match(await desk.innerText(),/Junto a la pared/);
      await shot('es-probes','.scaleGrid');
      if(mobile){
        await p.setViewportSize({width:320,height:680});await shot('small-probes','.probeMap');
        await tab('trace');await shot('small-trace','.scaleSummary');
        await tab('practice');await choose('caseWeight','gear');await choose('scalePair');await shot('small-gear','.scaleGrid');
        await p.setViewportSize({width:390,height:844});
      }
      await press(desk.locator('[data-read=sensor]').first());
      const page=p.locator('#library #readerPage');await page.locator('#readerTitle').waitFor();
      assert.equal(await page.locator('.caseSources a').count(),16);
      assert.match(await page.innerText(),/sonda fija/);
      await press(p.locator('#library [data-lesson=close]'));await tab('bench');
      await shot('es-reference','.scaleGrid');await lang('en');
      assert.deepEqual(await read(),initial);
      const err=await save(()=>choose('care','reference'));
      assert.equal(err.cash,g.cash);assert.equal(err.hours,g.hours-1);
      assert.match(await desk.innerText(),/Zero and span need review/);
      const ref=err.hives[0].monitor.reference;assert.deepEqual(ref,[55,155,2206]);assert.equal(ref[2]-ref[1],2051);
      assert.equal(await select('care','reference').count(),0);await shot('offset','.scaleGrid');
      const serviced=await save(()=>choose('care','service'));assert.equal(serviced.cash,g.cash-950);
      const done=await save(()=>choose('care','reference'));assert.equal(done.cash,serviced.cash);
      assert.equal(done.hours,g.hours-3);assert.equal(done.hives[0].honey,g.hives[0].honey);
      assert.deepEqual(done.hives[0].adult,g.hives[0].adult);
      assert.match(await desk.innerText(),/Within the game tolerance/);
      await p.reload();await p.locator('.labBar').waitFor();await open();await tab('bench');
      assert.deepEqual((await read()).g,done);assert.match(await desk.innerText(),/Within the game tolerance/);
      await nav('developer');await event('tare');await event('sensor');await save(()=>choose('advance',7));
      await open();assert.match(await desk.innerText(),/Stale reading/);
      await tab('bench');assert.equal(await select('care','reference').count(),0);
      await save(()=>choose('care','service'));await tab('trace');
      assert.equal(await desk.locator('.scalePlot circle').count(),2);
      assert.match(await desk.innerText(),/Only evening/);
      await save(()=>choose('advance',1));assert.equal(await desk.locator('.scalePlot circle').count(),6);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),campaign);
      console.log(kind,'• five comparisons, 14-day chart controls, probe locations, service, gap, translations, reload and campaign isolation passed.');
    }catch(e){await screen(p,'failed-'+kind+'-scale');throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

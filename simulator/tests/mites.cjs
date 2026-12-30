// Uses the same Games card and UI as a player. Writes only to isolated profiles.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen,click,form})=>{
  for(const kind of ['desktop','touch']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const mobile=kind==='touch',p=await newPage(mobile);
    let slot='campaign-1';
    const read=()=>record(p,slot);
    const save=fn=>changed(p,fn,slot);
    const press=async x=>{
      await x.waitFor({state:'visible'});
      if(mobile)await x.tap();else await x.press('Enter');
    };
    const hit=(k,v)=>press(p.locator('[data-action="'+k+'"]'+(v===undefined?'':'[data-key="'+v+'"]')).first());
    const confirm=async yes=>press(p.locator('#confirm button[value='+(yes?'yes':'no')+']'));
    const tab=v=>click(p,'nav',v);
    const step=v=>save(()=>hit('advance',v));
    const care=k=>save(()=>hit('care',k));
    const summary=t=>press(p.locator('summary').filter({hasText:t}).first());
    const desk=p.locator('.miteDesk'),lesson=p.locator('.mitePractice');
    const checks=async()=>{
      await noOverflow(p);
      const spill=await desk.evaluate(r=>[r,...r.querySelectorAll('.card,.miteGrid,.miteModes,.trayGallery,.stats,.actions,.traySheet,.miteHistory,.miteBars,.trayLarge,button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className||el.id));
      assert.deepEqual(spill,[]);
    };
    const shot=async(sel,key)=>{
      await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(140);
      await checks();await screen(p,kind+'-mite-'+key);
    };
    const open=async()=>{await hit('section','health');await hit('miteDesk');await desk.waitFor();await checks()};
    const scenario=async key=>{
      await tab('developer');slot='developer';const prev=await read();
      const g=await save(async()=>{await click(p,'scenario',key);if(prev)await confirm(true)});
      await tab('yard');return g;
    };
    const lang=async code=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(c=>document.documentElement.lang===c,code);await checks();
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      await enter(p);await begin(p);const before=await read();
      await open();const sheet=p.locator('.trayStudy');
      const visual=async qty=>{
        assert.equal(await sheet.locator('[data-action=tile]').count(),9);
        assert.equal(await sheet.locator('.traySheet use[href="#tOval"]').count(),qty);
        const wrong=await sheet.locator('use').evaluateAll(all=>all.filter(e=>e.getBBox().width<=0||!document.getElementById(e.getAttribute('href').slice(1))).length);
        assert.equal(wrong,0);
      };
      await visual(13);await shot('.trayGallery','practice');
      assert.equal(await lesson.locator('.miteBars li').count(),16);const first=await lesson.locator('.miteBars').innerText();
      await hit('miteRepeat');assert.notEqual(await lesson.locator('.miteBars').innerText(),first);
      await hit('miteReset');assert.equal(await lesson.locator('.miteBars').innerText(),first);
      for(const key of [2,1,0]){
        await hit('miteExample',key);
        assert.equal(await lesson.locator('.miteModes [aria-pressed=true]').getAttribute('data-key'),String(key));
      }
      await shot('.mitePractice','repeats');await hit('miteMark');
      for(const key of [0,3,4,8]){
        await hit('tile',key);
        const selected=sheet.locator('.traySheet button[aria-pressed=true]');
        assert.equal(await selected.getAttribute('data-key'),String(key));
        const count=await selected.locator('use[href="#tOval"]').count();
        assert.equal(await sheet.locator('.trayLarge circle').count(),count);
        if(!mobile)assert.ok(await selected.evaluate(b=>document.activeElement===b));
      }
      await lang('es');assert.match(await desk.innerText(),/Mesa de muestreo/i);
      assert.match(await sheet.innerText(),/Lámina de práctica/i);
      for(const [width,height] of mobile?[[320,640],[768,1024],[390,844]]:[[925,750],[1200,850],[1440,934]]){
        await p.setViewportSize({width,height});await shot('.trayGallery','es-'+width);
        for(const b of await desk.locator('.traySheet button,.miteModes button').all()){
          const xy=await b.boundingBox();assert.ok(xy.width>=44&&xy.height>=44);
        }
      }
      await press(p.locator('.adultChecks [data-read=mites]'));await p.locator('#library #readerTitle').waitFor();
      assert.equal(await p.locator('#library .caseSources a').count(),12);
      await p.keyboard.press('Escape');await p.locator('#library').waitFor({state:'hidden'});
      await lang('en');assert.deepEqual(await read(),before);
      console.log(kind,'• tile navigation, magnifier, practice counts, 12 research links and responsive controls passed.');
      const fit=await care('drawer');assert.equal(fit.cash,7000);
      const start=await care('shortTray');assert.equal(start.cash,6875);assert.equal(start.hives[0].inspections,0);
      const firstDay=await step(1);assert.equal(firstDay.hives[0].miteTray.live.elapsed,1);
      await p.reload();await p.locator('#yard').waitFor();assert.deepEqual((await read()).g,firstDay);
      await open();await step(1);const ready=await step(1);
      const live=ready.hives[0].miteTray.live;assert.equal(live.elapsed,3);
      const later=await step(7);assert.deepEqual(later.hives[0].miteTray.live,live);
      const counted=await care('countTray');assert.equal(counted.cash,later.cash);assert.equal(counted.hours,later.hours-1);
      const saved=counted.hives[0].miteTray.notes[0];assert.equal(saved.id,live.id);assert.equal(saved.count,live.count);
      assert.equal(counted.hives[0].sample,null);await visual(live.count);
      assert.match(await sheet.innerText(),/Filed observation/i);assert.equal(await desk.locator('[data-action=treat]').count(),0);
      const observation=await care('sample');assert.equal(observation.cash,counted.cash-300);
      assert.ok(observation.hives[0].sample.id);assert.deepEqual(observation.hives[0].miteTray.notes[0],saved);
      assert.equal(await sheet.locator('.pairedAdults').count(),0);
      assert.match(await sheet.innerText(),/No adult check on file/);
      await care('longTray');const second=await step(7);assert.equal(second.hives[0].miteTray.live.elapsed,7);
      await care('countTray');
      const dates=sheet.locator('.trayContext .pairedAdults');
      assert.equal(await dates.locator('li').count(),1);
      assert.match(await dates.innerText(),new RegExp(observation.hives[0].sample.count+' / 300'));
      await shot('.trayContext','paired');await lang('es');await shot('.trayContext','paired-es');
      assert.match(await sheet.innerText(),/Compara las mismas fechas/);
      await lang('en');await summary('Compare collection windows');
      await press(p.locator('.miteHistory button[data-key="'+saved.id+'"]'));await visual(saved.count);
      assert.equal(await dates.count(),0);await shot('.trayGallery','archive');
      const earned=await record(p);
      console.log(kind,'• paid drawer and two sheets, late reading, reload, independent sample and history passed.');
      const replay=async clear=>{
        await scenario('tray');await open();
        if(clear){
          await hit('section','health');await care('trim');await hit('miteDesk');
        }
        await care('drawer');await care('shortTray');await step(1);await step(1);await step(1);
        return (await care('countTray')).hives[0].miteTray.notes[0];
      };
      const raw=await replay(false);assert.equal(raw.ants,true);await visual(raw.count);
      await hit('miteMark');await shot('.trayGallery','trail');await lang('es');await shot('.trayStudy .stats:last-of-type','flags');
      assert.match(await sheet.innerText(),/Rastros de hormigas/i);
      await lang('en');const clean=await replay(true);
      assert.equal(clean.ants,false);assert.ok(clean.count>raw.count);await visual(clean.count);
      await tab('developer');await hit('campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),earned);
      console.log(kind,'• replayed ant case through Games, observed',raw.count,'then',clean.count,'and preserved the campaign.');
    }catch(e){
      console.log('At',p.url(),(await p.locator('#toast').textContent())?.slice(0,120),
        await p.locator('main').innerText().then(x=>x.slice(0,200)));
      await screen(p,kind+'-failed-mite');throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

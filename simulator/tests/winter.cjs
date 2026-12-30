// All tasks use fresh, synthetic browser profiles. The exercise never writes.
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
    const press=x=>mobile?x.tap():x.press('Enter');
    const hit=(k,v)=>press(p.locator('[data-action="'+k+'"]'+(v===undefined?'':'[data-key="'+v+'"]')).first());
    const confirm=async yes=>press(p.locator('#confirm button[value='+(yes?'yes':'no')+']'));
    const tab=v=>click(p,'nav',v);
    const step=v=>save(()=>hit('advance',v));
    const care=k=>save(()=>hit('care',k));
    const summary=t=>press(p.locator('summary').filter({hasText:t}).first());
    const board=p.locator('.iceDesk'),lesson=p.locator('.coldPlate');
    const checks=async()=>{
      await noOverflow(p);
      const spill=await board.evaluate(r=>[r,...r.querySelectorAll('.card,.iceSide,.iceDays,.iceModes,.iceEntry,.stats,.actions,.iceBars,button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className||el.id));
      assert.deepEqual(spill,[]);
    };
    const shot=async(sel,key)=>{
      await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(120);
      await checks();await screen(p,kind+'-winter-'+key);
    };
    const winter=async()=>{await hit('winterDesk');await board.waitFor();await checks()};
    const scenario=async key=>{
      await tab('developer');slot='developer';const prev=await read();
      const g=await save(async()=>{await click(p,'scenario',key);if(prev)await confirm(true)});
      await tab('yard');return g;
    };
    const use=async k=>{await hit('iceCase',k);assert.equal(await lesson.locator('[aria-pressed=true]').getAttribute('data-key'),k)};
    const amounts=async(...values)=>{
      const items=await p.locator('#coldResults dd').allInnerTexts();
      assert.deepEqual(items.map(v=>parseInt(v)),values);
    };
    const language=async code=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(c=>document.documentElement.lang===c,code);await checks();
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      await enter(p);await begin(p);
      const baseline=await read();
      await click(p,'section','health');await summary('Winter preparation');await winter();
      await amounts(610,0,30,0);await shot('.coldPlate figure','above');
      await use('side');await amounts(630,0,10,20);
      await hit('iceDays','end');await amounts(630,0,10,32);
      await shot('.coldPlate figure','side');
      await use('thaw');await amounts(606,0,34,8);await shot('#coldResults','mild');
      await use('solid');await amounts(630,0,42,0);
      assert.equal(await lesson.locator('.solidReserve,.nearReserve').count(),0);
      await shot('.coldPlate figure','empty');
      await hit('iceDays','start');await amounts(640,32,0,0);
      await hit('iceDays','1');await amounts(640,29,3,0);
      assert.equal(await lesson.locator('.solidReserve,.nearReserve').count(),2);
      const sizes=mobile?[[320,620],[768,1024],[390,844]]:[[901,780],[1190,820],[1440,940]];
      await language('es');
      for(const [width,height] of sizes){
        await p.setViewportSize({width,height});await shot('.coldPlate figure','spanish-'+width);
        for(const btn of await lesson.locator('.iceDays button,.iceModes button').all()){
          const size=await btn.boundingBox();assert.ok(size.height>=44&&size.width>=44);
        }
      }
      assert.match(await lesson.innerText(),/Colmena de práctica/i);
      await use('side');await hit('iceDays','end');await amounts(630,0,10,32);
      await press(lesson.locator('[data-read=stores]'));
      await p.locator('#library #readerTitle').waitFor();
      assert.equal(await p.locator('#library .caseSources a').count(),6);
      await p.keyboard.press('Escape');await p.locator('#library').waitFor({state:'hidden'});
      await language('en');await amounts(630,0,10,32);
      assert.deepEqual(await read(),baseline);
      const visit=await care('inspectWinter');
      assert.equal(visit.hours,baseline.g.hours-1);assert.equal(visit.cash,7900);
      assert.equal(visit.hives[0].inspections,0);assert.equal(visit.hives[0].cold.notes.length,1);
      assert.equal(visit.hives[0].reading,null);assert.equal(visit.hives[0].sample,null);
      await shot('.winterNow','check');
      await p.reload();await p.locator('#yard').waitFor();
      assert.deepEqual((await read()).g,visit);
      const retained=await read();
      console.log(kind,'• four food placements, 14-day totals, six links, keyboard and touch controls, outside evidence and reload passed.');
      const before=await scenario('gap');await winter();
      assert.equal(before.hives[0].honey,740);assert.equal(before.hives[0].cold.path,-180);
      await summary('Pause at winter warnings');
      const watch=await save(()=>hit('pauseOnCold'));assert.ok(watch.pauseOnCold);
      await hit('section','home');
      const held=await step(28);
      assert.equal(held.day,272);assert.equal(held.hives[0].starved,1);assert.equal(held.hives[0].honey,730);
      await hit('coldStand',held.selected);await board.waitFor();
      await shot('.iceActions','hold');
      const bought=await save(()=>hit('feeder','solid'));assert.equal(bought.cash,7100);
      await board.locator('[name=qty]').fill('3');
      const filled=await save(()=>form(p,'feed'));assert.equal(filled.cash,6380);assert.equal(filled.hives[0].feed,48);
      await hit('care','emptyFeed');await confirm(false);assert.deepEqual((await read()).g,filled);
      await step(7);const survived=await step(7);
      assert.equal(survived.day,286);assert.equal(survived.hives[0].dead,'');
      assert.equal(survived.hives[0].crop,0);assert.equal(survived.hives[0].honey,730);
      const after=await save(async()=>{await hit('care','emptyFeed');await confirm(true)});
      assert.equal(after.hives[0].feed,0);assert.equal(after.hives[0].feedRemoved,survived.hives[0].feed);
      assert.equal(after.cash,6380);assert.equal(after.hives[0].crop,0);
      await scenario('gap');const lost=await step(28);
      assert.match(lost.hives[0].dead,/Food/);assert.equal(lost.hives[0].honey,730);
      await scenario('winter');await winter();
      const snow=await care('inspectWinter');assert.equal(snow.hives[0].cold.notes[0].door,'Snow');
      await care('snow');await care('quilt');await step(1);const next=await care('inspectWinter');
      assert.equal(next.hives[0].cold.notes.length,2);assert.equal(next.hives[0].cold.notes[0].vent,'quilt');
      assert.equal(next.hives[0].cold.notes[1].vent,'standard');
      await shot('.iceEntry','history');
      await tab('developer');await summary('Test winter conditions');
      const formW=p.locator('form[data-form=developer]').filter({has:p.locator('[name=long]')});
      await formW.locator('[name=long]').fill('12500');
      await formW.locator('[name=damage]').fill('390');
      await formW.locator('[name=reserve]').selectOption('above');
      await formW.locator('[name=door]').selectOption('ice');
      await formW.locator('[name=moisture]').fill('24');
      await noOverflow(p);await formW.evaluate(el=>el.scrollIntoView({block:'center'}));await screen(p,kind+'-winter-lab');
      const applied=await save(()=>press(formW.locator('[type=submit]')));
      const h=applied.hives[0],count=x=>x.adult.reduce((a,b)=>a+b,0);
      assert.equal(count(h),count(next.hives[0]));assert.equal(h.adult[4],12500);
      assert.equal(h.cold.debt,390);assert.equal(h.cold.path,210);assert.equal(h.cold.ice,4);assert.equal(h.damp,2.4);
      assert.equal(h.honey,next.hives[0].honey);
      await p.reload();await p.locator('main button').first().waitFor();assert.deepEqual((await read()).g,applied);
      await tab('developer');await hit('campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),retained);
      console.log(kind,'• winter stop, untreated loss, solid rescue, protected discard, weather history and isolated lab controls passed.');
    }catch(e){
      console.log('At',p.url(),(await p.locator('#toast').textContent())?.slice(0,120),
        await p.locator('main').innerText().then(x=>x.slice(0,200)));
      await screen(p,kind+'-failed-winter');throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

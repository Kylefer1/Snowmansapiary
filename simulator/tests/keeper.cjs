// Follow the Games link in independent profiles. The desktop test drives
// controls with Enter. The touch test taps controls in dark mode.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen,click,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),desk=p.locator('.keeperDesk'),requests=[];
    const read=()=>record(p),save=fn=>changed(p,fn),lab=fn=>changed(p,fn,'developer');
    const press=async b=>{
      await b.waitFor({state:'visible'});await b.scrollIntoViewIfNeeded();
      if(mobile)await b.tap();else await b.press('Enter');
    };
    const select=(k,key)=>p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first();
    const choose=(k,key)=>press(select(k,key)),nav=k=>click(p,'nav',k),view=k=>choose('view',k);
    const ctl=(key,value)=>(key==='tab'?desk.locator('.keeperTabs'):desk).locator('[data-action=keeperControl][data-key="'+key+'"][data-value="'+value+'"]');
    const tab=k=>press(ctl('tab',k)),time=k=>press(ctl('time',k));
    const at=()=>p.locator('.pointRead h4').innerText(),minutes=async()=>parseInt(await p.locator('#elapsed').innerText(),10);
    const lang=async code=>{await press(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code)};
    const bench=async()=>{await nav('yard');await choose('keeperDesk');await desk.waitFor()};
    const journal=async()=>{await nav('journal');await choose('keeperDesk','review');await desk.waitFor()};
    const inspect=async()=>{
      await choose('inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
      await p.locator('#inspect .onDuty').waitFor();await p.locator('.guardWatch').waitFor();
    };
    const lesson=async()=>{
      await press(desk.locator('[data-read=protection]').first());
      const page=p.locator('#library #readerPage');await page.locator('#readerTitle').waitFor();
      assert.equal(await page.locator('.caseSources a').count(),8);return page;
    };
    const close=async()=>{await press(p.locator('#library [data-lesson=close]'));await p.locator('#library').waitFor({state:'hidden'})};
    const shot=async(suffix,selector='.keeperDesk')=>{
      const target=p.locator(selector).first();await target.waitFor();
      await target.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(170);await noOverflow(p);
      const bad=await desk.evaluate(el=>[el,...el.querySelectorAll('button,.stats,.keeperTabs,.keeperCard,.pointRead,.chartLabels,.visitPicker,.line')].filter(b=>b.clientWidth&&
        (b.scrollWidth>b.clientWidth+2||b.matches('button')&&(b.offsetWidth<44||b.offsetHeight<44))).map(b=>b.className+' '+b.textContent.slice(0,25)+' '+b.offsetWidth+'x'+b.offsetHeight));
      assert.deepEqual(bad,[]);assert.doesNotMatch(await desk.innerText(),/NaN|undefined|Infinity/);
      await screen(p,kind+'-keeper-'+suffix);
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const start=await read();assert.equal(start.g.cash,7900);
      await bench();await shot('closet');
      const fit=await desk.locator('.gearDrawing').innerHTML();
      assert.doesNotMatch(fit,/null|Infinity|NaN/);
      await tab('review');assert.match(await desk.innerText(),/No timed visits/);
      await tab('smoke');
      if(!mobile)assert.equal(await ctl('tab','smoke').evaluate(el=>el===document.activeElement),true);
      const cases=new Set();
      for(const key of ['none','early','late','spaced','excess']){
        await press(ctl('case',key));assert.match(await at(),/Minute 8/);
        cases.add(await desk.locator('.keeperTrace').innerHTML());
        await time('earlier');assert.match(await at(),/Minute 7/);
        await time('next');assert.match(await at(),/Minute 8/);
        await time(32);assert.match(await at(),/End of visit/);
      }
      assert.equal(cases.size,5);assert.match(await desk.innerText(),/heat warning/);
      await time(3);assert.match(await desk.innerText(),/Overused/);
      await shot('practice','.caseRow');
      const before=await lesson();assert.match(await before.innerText(),/No timed visit/);await close();
      await lang('es');
      if(mobile)await p.setViewportSize({width:320,height:680});
      assert.match(await desk.innerText(),/Humo y señales/);
      await shot('small-smoke','.caseRow');
      await tab('kit');assert.match(await desk.innerText(),/Guantes ajustados/);
      await shot('small-kit','.keeperTabs');await tab('practice');await shot('small-learn','.lessonOptions');
      const topic=await lesson();assert.match(await topic.innerText(),/guardianas/);await close();
      if(mobile)await p.setViewportSize({width:390,height:844});
      await lang('en');await tab('kit');assert.deepEqual(await read(),start);
      const gloves=await save(()=>choose('buy','gauntlets'));
      assert.equal(gloves.cash,5900);assert.equal(gloves.gear.gauntlets,1);
      assert.notEqual(await desk.locator('.gearDrawing').innerHTML(),fit);
      assert.match(await desk.innerText(),/four simulated minutes/);
      await save(()=>choose('gloves','flex'));assert.equal(await desk.locator('.gearDrawing').innerHTML(),fit);
      await save(()=>choose('gloves','heavy'));
      await tab('practice');const training=await save(()=>choose('learn','touch'));
      assert.equal(training.cash,5250);assert.equal(training.hours,4);assert.equal(training.skill,0);
      assert.equal(training.keeper.lessons.length,1);await shot('lesson','.lessonOptions');
      await tab('kit');assert.match(await desk.innerText(),/three simulated minutes/);
      const old=await read();await inspect();
      assert.match(await p.locator('#inspect .onDuty').innerText(),/Long cuff gloves/);
      for(let i=0;i<3;i++)await view('smoke');
      assert.match(await p.locator('#viewTools').innerText(),/Heat warning/);
      await screen(p,kind+'-keeper-at-lid');
      await view('open');await view('tool');const pre=await minutes();await view('lift');
      assert.equal(await minutes(),pre+3);for(let j=0;j<5;j++)await view('study');
      assert.match(await p.locator('.smokerInfo').innerText(),/Dispersed/);
      assert.deepEqual(await read(),old);
      const log=await save(()=>view('finish')),v=log.keeper.visits[0];
      assert.deepEqual(v.times,[1,2,3]);assert.equal(v.opened,3);assert.equal(v.duration,36);
      assert.equal(v.person,'owner');assert.equal(v.frames,1);assert.equal(v.slow,false);
      assert.equal(log.hives[0].history[0].handling.hot,true);assert.equal(log.fuel,9);
      assert.equal(log.skill,1);assert.ok(log.keeper.wear[3]>0);
      await journal();assert.match(await at(),/Minute 36/);
      assert.match(await desk.innerText(),/heat warning/);await time(3);await shot('record','.visitPicker');
      const reader=await lesson();assert.match(await reader.innerText(),/36 min/);
      const pinned=await save(()=>press(p.locator('#library [data-lesson=pin]')));await close();
      assert.deepEqual(pinned.studyPins[0].record.values,[0,36,0,1,0,3,0,+v.stung]);
      await p.reload();await p.locator('#yard').waitFor();await journal();assert.match(await at(),/Minute 36/);
      await tab('kit');const repaired=await save(()=>choose('repairGear','3'));
      assert.equal(repaired.keeper.wear[3],0);assert.equal(repaired.cash,4900);
      await nav('work');await choose('resell','gauntlets');const sale=await save(()=>press(p.locator('#confirm button[value=yes]')));
      assert.equal(sale.cash,5820);assert.equal(sale.keeper.choice,'auto');assert.equal(sale.gear.gauntlets,0);
      const campaign=await read();
      await nav('developer');const trial=await lab(()=>choose('scenario','keeper'));assert.equal(trial.difficulty,'realistic');
      await bench();await shot('worn','.keeperGrid');
      assert.match(await desk.innerText(),/Worn seams/);
      const fixed=await lab(()=>choose('repairGear','0'));assert.equal(fixed.keeper.wear[0],0);
      await nav('developer');const hurt=await lab(()=>press(p.locator('[data-action=developer][data-key=event][data-value=sting]')));
      await nav('yard');const mae=await lab(()=>choose('mentor'));assert.equal(mae.cash,hurt.cash-1250);
      assert.equal(await select('mentor').count(),0);await inspect();
      assert.match(await p.locator('#inspect .onDuty').innerText(),/Mae/);
      await view('smoke');await view('open');await view('tool');await view('lift');
      for(let j=0;j<3;j++)await view('study');
      const elapsed=await minutes();assert.match(await select('view','smoke').innerText(),/Refresh/);
      await view('smoke');assert.equal(await minutes(),elapsed+2);
      const report=await lab(()=>view('finish'));
      assert.equal(report.keeper.visits[0].person,'mae');assert.equal(report.hours,mae.hours-1);
      assert.deepEqual(report.keeper.wear,mae.keeper.wear);
      assert.deepEqual([report.stings,report.skill,report.confidence],[mae.stings,mae.skill,mae.confidence]);
      await journal();assert.match(await desk.innerText(),/The helper handled/);
      await lang('es');await shot('mae-es','.visitPicker');await lang('en');
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await read(),campaign);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      console.log(kind,'• five timelines, both gloves, lessons, heat, visit history, service, resale, help, refresh, source pin, language and campaign isolation passed.');
    }catch(e){await screen(p,'failed-'+kind+'-keeper');throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

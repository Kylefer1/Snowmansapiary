// District weather, forecast accuracy and keeper stops through Games.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {changed,record,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen,click,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),desk=p.locator('.weatherDesk'),lab='developer',req=[];
    const read=()=>record(p,lab),save=fn=>changed(p,fn,lab);
    const tap=async b=>{await b.waitFor({state:'visible'});await b.scrollIntoViewIfNeeded();if(mobile)await b.tap();else await b.press('Enter')};
    const choose=(k,key)=>tap(p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first());
    const nav=k=>click(p,'nav',k),tab=k=>choose('weatherTab',k);
    const lang=async code=>{await tap(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code)};
    const shot=async(suffix,selector='.weatherDesk')=>{
      const target=p.locator(selector).first();await target.waitFor();
      await target.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(240);await noOverflow(p);
      assert.equal(await p.locator('#toast.warning.on').count(),0,await p.locator('#toast').textContent());
      const bad=await desk.evaluate(el=>[el,...el.querySelectorAll('button,.stats,.skyScores,.skyCard,.weatherRows,.stations,.weatherTabs,.skyChosen')].filter(b=>b.clientWidth&&b.scrollWidth>b.clientWidth+2).map(b=>b.className+' '+b.textContent.slice(0,27)));
      assert.deepEqual(bad,[]);await screen(p,kind+'-outlook-'+suffix);
    };
    const dev=async(k,value,days)=>{
      const form=p.locator('form[data-form=developer]:has(input[name=key][value='+k+'])');
      await form.locator('select[name=value]').selectOption(value);
      if(days)await form.locator('input[name=days]').fill(String(days));
      return save(()=>tap(form.locator('button[type=submit]')));
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      await enter(p);p.on('request',r=>{if(/^https?:/.test(r.url()))req.push(r.url())});
      const intro=p.locator('form[data-form=intro]');
      await tap(intro.locator('summary').filter({hasText:'More campaign settings'}));
      const climate=intro.locator('select[name=climate]');
      assert.equal(await climate.inputValue(),'prairie');
      await climate.selectOption('liberal');await begin(p);
      assert.equal((await record(p)).g.climate,'liberal');
      await noOverflow(p);await choose('weatherDesk',1);
      assert.equal(await p.locator('.skyDays button').count(),7);
      await tab('archive');assert.match(await desk.innerText(),/A place for your forecasts/);
      await tab('week');await changed(p,()=>choose('saveOutlook'));
      await changed(p,()=>choose('weatherStop',1));await p.reload();await p.locator('#yard').waitFor();
      assert.equal((await record(p)).g.weatherStop,1);
      await choose('run');await p.locator('[data-action=weatherStop][data-key=clear]').first().waitFor();
      await p.waitForTimeout(1550);
      const paused=await record(p);assert.equal(paused.g.day,1);assert.equal(paused.g.outlooks[0].seen.length,1);
      assert.match(await p.locator('[data-action=run]').innerText(),/Run/);
      await changed(p,()=>choose('weatherStop','clear'));
      const earned=await record(p);assert.equal(earned.g.weatherStop,undefined);
      await nav('developer');const g=await save(()=>choose('scenario','outlook'));
      assert.equal(g.day,51);assert.equal(g.climate,'liberal');
      await nav('yard');await choose('weatherDesk',3);await desk.waitFor();
      assert.equal(await desk.locator('[data-action=wxLead][aria-pressed=true]').getAttribute('data-key'),'54');
      const active=desk.locator('.skyChosen');assert.match(await active.innerText(),/29%/);
      await shot('week');await choose('wxLead',52);assert.match(await active.innerText(),/82%/);
      await choose('wxLead',54);await shot('day','.skyChosen');
      const issued=await save(()=>choose('saveOutlook'));
      assert.deepEqual(issued.outlooks[0].days.slice(0,3).map(f=>f.wet),[82,3,29]);
      assert.equal(issued.cash,g.cash);assert.equal(issued.hours,g.hours);
      assert.equal(await desk.locator('[data-action=saveOutlook]').count(),0);
      await save(()=>choose('weatherStop',54));await tab('archive');
      assert.equal(await desk.locator('.weatherRows li').count(),6);
      assert.match(await desk.innerText(),/Awaiting day/);
      const observed=await save(()=>choose('advance',7));assert.equal(observed.day,54);
      assert.deepEqual(observed.outlooks[0].seen.map(d=>d.wet),[true,false,true]);
      assert.deepEqual(observed.outlooks[0].days,issued.outlooks[0].days);
      await choose('scoreLead',3);assert.match(await desk.innerText(),/0\.504/);
      const row=desk.locator('.weatherRows li').nth(2);
      assert.match(await row.innerText(),/47°F/);assert.match(await row.innerText(),/Rain/);
      await tap(row.locator('summary'));assert.match(await row.innerText(),/Flight weather/);
      await shot('scores');await shot('table','.leadChoices');
      await lang('es');assert.match(await desk.innerText(),/Cuaderno del tiempo/);
      await shot('es-scores','.leadChoices');

      await tab('stations');await choose('weatherMonth',4);
      const stations=p.locator('.stations article');assert.equal(await stations.count(),2);
      assert.match(await stations.nth(0).innerText(),/6\.1\b/);assert.match(await stations.nth(1).innerText(),/11\.3\b/);
      assert.match(await desk.innerText(),/Dodge City/);
      await shot('es-points','.monthChoices');
      await choose('weatherMonth',0);
      assert.match(await stations.nth(0).innerText(),/2\.2\b/);assert.match(await stations.nth(1).innerText(),/4\.8\b/);
      if(mobile){
        await p.setViewportSize({width:320,height:680});await shot('small-points','.monthChoices');
        await tab('week');await shot('small-week','.skyGraph');
        assert.equal(await desk.locator('.skyTicks span:visible').count(),7);assert.match(await desk.locator('.skyTicks').innerText(),/mié/);
        await tab('archive');await shot('small-table','.leadChoices');
        await p.setViewportSize({width:390,height:844});
      }
      await tab('week');await choose('wxLead',54);
      assert.match(await active.innerText(),/0\.46/);
      await shot('es-day','.skyChosen');
      await tap(active.locator('summary').filter({hasText:'Vuelo a lo largo del día'}));
      assert.equal(await active.locator('.skyCells span').count(),9);
      await shot('es-trace','.skyTrace');
      await tap(desk.locator('[data-read=weather]').first());
      const page=p.locator('#library #readerPage');await page.locator('#readerTitle').waitFor();
      assert.equal(await page.locator('.caseSources a').count(),17);
      for(const n of [0,1]){
        await tap(page.locator('[data-example="'+n+'"]'));await noOverflow(p);
        assert.match(await page.locator('.caseText').innerText(),/Cómo interpretarlo/);
        await page.locator('.caseExample').evaluate(e=>e.scrollIntoView({block:'center'}));
        await p.waitForTimeout(150);await screen(p,kind+'-outlook-lesson'+n);
      }
      await lang('en');await tap(p.locator('#library [data-lesson=close]'));
      await active.waitFor();assert.match(await active.innerText(),/0\.46/);assert.match(await active.innerText(),/35 – 59°F/);
      await save(()=>choose('weatherStop','clear'));await nav('developer');
      const moved=await dev('climate','wichita');
      assert.equal(moved.climate,'wichita');assert.equal(moved.outlooks[0].climate,'liberal');
      await dev('weather','snow',2);await nav('yard');await choose('weatherDesk',1);
      assert.match(await active.innerText(),/Fixed by developer/i);
      const fixed=await save(()=>choose('saveOutlook'));assert.equal(fixed.outlooks[0].days[0].snow,39);
      await save(()=>choose('advance',1));await tab('archive');
      assert.match(await desk.innerText(),/Test conditions excluded/);
      await p.reload();await p.locator('#yard').waitFor();await choose('weatherDesk',1);await tab('archive');
      const restored=(await read()).g;
      assert.equal(restored.day,55);assert.equal(restored.outlooks.length,2);
      assert.equal(restored.outlooks[0].seen[0].test,true);
      assert.deepEqual(restored.outlooks[1].days,issued.outlooks[0].days);
      assert.deepEqual(await record(p),earned);
      assert.ok(req.every(url=>url.startsWith(base+'/')));
      console.log(kind,'• Games, independent districts, Run, one saved miss, score, lesson, change of climate, test exclusions and reload passed.');
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

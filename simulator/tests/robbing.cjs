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
    const desk=p.locator('.doorDesk'),lesson=p.locator('.doorStudy');
    const checks=async()=>{
      await noOverflow(p);
      const spill=await desk.evaluate(r=>[r,...r.querySelectorAll('.card,.doorGrid,.doorChoices,.doorPiece,.stats,.actions,.doorShop,.doorWeather,button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className||el.id));
      assert.deepEqual(spill,[]);
    };
    const shot=async(sel,key)=>{
      await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(140);
      await checks();await screen(p,kind+'-door-'+key);
    };
    const open=async()=>{await hit('doorDesk');await desk.waitFor();await checks()};
    const scenario=async key=>{
      await tab('developer');slot='developer';const prev=await read();
      const g=await save(async()=>{await click(p,'scenario',key);if(prev)await confirm(true)});
      await tab('yard');return g;
    };
    const study=async k=>{
      await hit('pathStudy',k);
      assert.equal(await lesson.locator('[aria-pressed=true]').getAttribute('data-key'),k);
      const total=await lesson.locator('.flightMap').evaluate(el=>[...el.children].filter(x=>x.tagName==='use'&&x.getBBox().height>8).length);
      assert.ok(total>=9);
    };
    const lang=async code=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(c=>document.documentElement.lang===c,code);await checks();
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      await enter(p);await begin(p);const before=await read();
      await hit('section','health');await open();
      assert.equal(await p.locator('.doorLedger').count(),0);
      await shot('.flightMap','loops');await study('rush');await shot('.flightMap','rush');
      await study('struggle');await shot('.flightMap','fight');
      assert.deepEqual(before,await read());
      await lang('es');assert.match(await desk.innerText(),/Cuaderno de piquera/i);
      for(const [width,height] of mobile?[[320,620],[768,1024],[390,844]]:[[901,780],[1190,820],[1440,940]]){
        await p.setViewportSize({width,height});await shot('.flightMap','spanish-'+width);
        for(const btn of await lesson.locator('.doorChoices button').all()){
          const size=await btn.boundingBox();assert.ok(size.height>=44&&size.width>=44);
        }
      }
      await press(lesson.locator('[data-read=robbing]'));await p.locator('#library #readerTitle').waitFor();
      assert.equal(await p.locator('#library .caseSources a').count(),10);
      await p.keyboard.press('Escape');await p.locator('#library').waitFor({state:'hidden'});
      await lang('en');assert.deepEqual(before,await read());
      const note=await care('doorCheck');assert.equal(note.hives[0].conflict.notes.length,1);
      assert.equal(note.hives[0].inspections,0);assert.equal(note.cash,7900);
      assert.equal(note.hours,before.g.hours-1);
      await save(()=>hit('feeder','frame'));const guard=await care('trayGuard');
      assert.equal(guard.cash,6375);assert.equal(guard.hives[0].conflict.kit,100);
      const fill=await save(()=>form(p,'feed'));assert.equal(fill.cash,6247);assert.equal(fill.hives[0].feed,16);
      await shot('.doorCare','feed');await p.reload();await p.locator('#yard').waitFor();
      assert.deepEqual((await read()).g,fill);
      const retained=await read();
      console.log(kind,'• three flight studies, English and Spanish, ten sources, read-only study checks and paid feeding passed.');
      const initial=await scenario('raids');await open();assert.equal(initial.hives.length,2);
      await summary('Pause at new fights');await save(()=>hit('pauseOnFight'));
      const checked=await care('doorCheck');assert.equal(checked.hives[0].conflict.notes[0].mode,'circuit');
      await hit('section','home');const held=await step(28),target=held.hives[0];
      assert.equal(held.day,139);assert.ok(target.conflict.defenders>0&&target.conflict.feedOz>0);
      assert.equal(held.hives[1].conflict.travelers>0,true);
      await hit('fightVisit',target.id);await desk.waitFor();
      const notes=await care('doorCheck');
      assert.deepEqual(notes.hives[0].conflict.notes.map(x=>x.mode),['struggle','circuit']);
      assert.equal(notes.hives[0].sample,null);
      await shot('.doorPiece','compare');await shot('.doorLedger','ledger');
      await save(()=>hit('doorStand',held.hives[1].id));await desk.waitFor();
      assert.equal((await read()).g.selected,held.hives[1].id);
      await hit('fightVisit',target.id);await desk.waitFor();
      await care('reduce');const screened=await save(async()=>{await hit('outside','shield');await confirm(true)});
      assert.equal(screened.cash,7050);assert.equal(screened.hives[0].wild.shield,100);
      if(!await p.locator('.doorShop').isVisible())await summary('Feeder choices');
      await save(()=>hit('feeder','sealed'));const helped=await step(7);
      assert.ok(!helped.hives[0].rob);assert.equal(helped.hives[0].crop,0);
      await scenario('raids');const bare=await step(7);assert.ok(bare.hives[0].conflict.defenders>helped.hives[0].conflict.defenders);
      await tab('developer');await summary('Test entrance pressure');
      const test=p.locator('form[data-form=developer]').filter({has:p.locator('[name=recruit]')});
      await test.locator('[name=level]').fill('34');await test.locator('[name=defence]').fill('84');
      await noOverflow(p);await test.evaluate(e=>e.scrollIntoView({block:'center'}));await screen(p,kind+'-door-lab');
      const lab=await save(()=>press(test.locator('[type=submit]')));
      assert.equal(lab.hives[0].rob,3.4);assert.equal(lab.hives[0].conflict.guards,.84);
      assert.equal(lab.hives[0].honey,bare.hives[0].honey);
      await scenario('harvest');await open();
      const list=p.locator('.doorShop');if(!await list.isVisible())await summary('Feeder choices');
      const installed=await save(()=>hit('feeder','sealed'));
      assert.equal(installed.hives[0].crop,560);
      await form(p,'feed');assert.match(await p.locator('#question').innerText(),/Reserve/);
      assert.match(await p.locator('#confirm p').innerText(),/560 oz/);
      await confirm(false);assert.deepEqual((await read()).g,installed);
      const fed=await save(async()=>{await form(p,'feed');await confirm(true)});
      assert.equal(fed.hives[0].crop,0);assert.equal(fed.hives[0].conflict.held,560);
      assert.equal(fed.hives[0].honey,installed.hives[0].honey);assert.equal(fed.cash,installed.cash-128);
      await tab('honey');assert.match(await p.locator('main').innerText(),/Harvest is on hold while supplement remains/);
      await p.reload();await p.locator('main button').first().waitFor();assert.deepEqual((await read()).g,fed);
      await tab('developer');await hit('campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),retained);
      console.log(kind,'• fight warning, paired stands, no automatic mite diagnosis, response, sandbox tuning and crop safeguards passed.');
    }catch(e){
      console.log('At',p.url(),(await p.locator('#toast').textContent())?.slice(0,120),
        await p.locator('main').innerText().then(x=>x.slice(0,200)));
      await screen(p,kind+'-failed-door');throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

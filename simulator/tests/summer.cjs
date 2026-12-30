// The Games link is the only entry point. Read only synthetic browser profiles.
const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({enter,newPage,click,screen,begin,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),desk=p.locator('.summerDesk'),requests=[];
    const hit=async el=>{
      await el.waitFor();await el.scrollIntoViewIfNeeded();
      if(mobile)await el.tap();else await el.press('Enter');
    };
    const choice=(k,key)=>hit(p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first());
    const pick=(k,v)=>hit(desk.locator('[data-action=summerControl][data-key="'+k+'"][data-value="'+v+'"]'));
    const trial=()=>pick('tab','trial'),board=()=>pick('tab','stand'),open=()=>choice('summerDesk');
    const nav=k=>click(p,'nav',k),slot=()=>record(p,'developer'),lab=fn=>changed(p,fn,'developer');
    const answer=ok=>hit(p.locator('#confirm button[value='+(ok?'yes':'no')+']'));
    const language=async k=>{await hit(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,k)};
    const book=p.locator('#library');
    const lesson=async()=>{await hit(desk.locator('[data-read=overnight]').first());await book.locator('#readerTitle').waitFor()};
    const close=async()=>{await hit(book.locator('[data-lesson=close]'));await book.waitFor({state:'hidden'})};
    const table=()=>desk.locator('.summerTable').innerText(),ledger=desk.locator('details').last();
    const visit=desk.locator('.summerVisit'),archive=desk.locator('.summerArchive');
    const shot=async (key,s='.summerTabs')=>{
      await p.locator(s).first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(90);await noOverflow(p);
      const tight=await desk.locator('button,summary,.stats>div,th,td,select,.card,.summerPanel').evaluateAll(els=>
        els.filter(n=>n.offsetWidth>0&&(n.scrollWidth>n.clientWidth+3||n.matches('button,select')&&Math.min(n.offsetWidth,n.offsetHeight)<44))
          .map(n=>[n.tagName,n.textContent.trim().slice(0,36),n.offsetWidth,n.offsetHeight,n.scrollWidth]));
      assert.deepEqual(tight,[]);await screen(p,kind+'-summer-'+key);
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:mobile?'reduce':'no-preference'});
      if(mobile)await p.setViewportSize({width:320,height:690});
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const original=await record(p);
      await choice('section','site');await open();await desk.waitFor();await shot('spring');
      assert.equal(await desk.locator('details').count(),0);
      assert.doesNotMatch(await desk.innerText(),/Route familiarity|Cooling effort|Water for this colony/);
      await choice('summerBuy','water');await answer(false);
      await trial();await shot('dawn','.summerSequence');
      const cells=await desk.locator('.summerPanel').evaluateAll(cards=>cards.map(n=>Array.from(n.querySelectorAll('dd')).map(x=>x.getBoundingClientRect().top)));
      assert.deepEqual(cells[0],cells[1]);
      if(!mobile)assert.equal(new Set(cells[0]).size,1);
      assert.match(await table(),/418/);assert.match(await table(),/219/);
      await pick('day',1);assert.match(await table(),/374/);
      await pick('phase',2);await shot('dusk','.summerSequence');
      await pick('phase',3);await shot('night','.summerSequence');
      if(!mobile){
        await p.keyboard.press('Enter');
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.value),'3');
      }
      await pick('day',4);
      for(const key of ['mass','drink','crowd','shade','opening','damp','nights']){
        await pick('key',key);
        for(const phase of [0,1,2,3]){
          await pick('phase',phase);await noOverflow(p);
          assert.equal(await desk.locator('.summerScene').count(),2);
          assert.equal(await desk.locator('.summerScene').evaluateAll(nodes=>nodes.every(s=>s.getBoundingClientRect().width>100)),true);
          assert.equal(await desk.locator('.summerPanel h4').count(),2);
        }
        if(key==='crowd'){
          assert.match(await table(),/1632 mL/);assert.match(await table(),/243 mL/);
          await pick('day',1);assert.match(await table(),/882 mL/);
          await pick('day',4);await pick('phase',1);await shot('crowd','.summerSequence');
        }
        if(key==='damp'){assert.match(await table(),/436/);assert.match(await table(),/285/)}
      }
      await hit(ledger.locator('summary'));await shot('detail','.summerTrial details[open]');
      assert.match(await ledger.innerText(),/Drinking & brood care/);
      await language('es');assert.match(await desk.innerText(),/¿Adónde va el calor/);
      await pick('key','crowd');await pick('phase',1);await shot('shared-es','.summerSequence');
      await shot('table-es','.summerTable');assert.match(await table(),/Tres bebederos/);
      await pick('key','opening');await shot('air-es','.summerControls');
      await lesson();assert.equal(await book.locator('.caseSources a').count(),11);
      assert.match(await book.locator('#readerTitle').innerText(),/enfriarse la colmena/);await close();
      await board();await language('en');
      await choice('summerBack');assert.deepEqual(await record(p),original);
      await nav('developer');const g=await lab(()=>choice('scenario','cooling'));
      assert.equal(g.day,113);assert.equal(g.cash,7900);assert.equal(g.hives.length,3);
      const latest=()=>desk.locator('.summerArchive button').first();
      const oldID=g.hives[0].wild.observed[0].id;
      await nav('yard');await open();await desk.waitFor();
      await shot('start');assert.match(await visit.innerText(),/Rows of fanners/);
      await choice('summerBuy','water');await answer(false);assert.deepEqual((await slot()).g,g);
      const buy=async k=>{await choice('summerBuy',k);return lab(()=>answer(true))};
      const bought=await buy('water');
      assert.equal(bought.cash,7400);assert.equal(bought.hours,9);
      assert.deepEqual((await record(p,'developer:safety')).g,g);
      assert.match(await visit.innerText(),/No visits seen/);
      const saveVisit=()=>lab(()=>choice('outside','record'));
      const visit1=await saveVisit();
      assert.equal(visit1.hives[0].wild.observed[0].sun.stops,1);assert.equal(visit1.cash,7400);
      assert.ok(await visit.locator('button[data-key=record]').isDisabled());
      await pick('record',oldID);await lesson();
      assert.match(await book.innerText(),/Selected entrance visit/);
      const pin=await lab(()=>hit(book.locator('[data-lesson=pin]')));
      assert.deepEqual(pin.studyPins[0].record.values.slice(2,5),[0,0,2]);assert.equal(pin.studyPins[0].record.when,111);
      await lab(()=>hit(book.locator('[data-lesson=pin]')));await close();
      await hit(latest());await lesson();assert.match(await book.innerText(),/Selected entrance visit/);
      const again=await lab(()=>hit(book.locator('[data-lesson=pin]')));
      assert.deepEqual(again.studyPins[0].record.values,[104,41,1,1,2,0,1]);await close();
      const step=async()=>{
        await nav('developer');return lab(()=>hit(p.locator('[data-action=developer][data-key=step][data-value="1"]')));
      };
      let later;
      for(let i=0;i<4;i++)later=await step();
      assert.equal(later.day,117);assert.equal(later.sites[0].basinActivity,4);
      await nav('yard');await open();assert.match(await visit.innerText(),/Waiting at the rim/);
      const visit2=await saveVisit();
      assert.deepEqual(visit2.hives.map(h=>h.summer.flow[1]),[299,300,299]);
      assert.deepEqual(visit2.hives.map(h=>h.summer.flow[2]),[253,253,253]);
      assert.equal(visit2.studyPins[0].record.when,113);
      await shot('line');await hit(ledger.locator('summary'));await shot('account','.summerDesk details[open]');
      assert.match(await ledger.innerText(),/253 mL/);
      await pick('record',oldID);assert.match(await archive.innerText(),/No station/);
      await language('es');await shot('calor');await shot('costo','.summerStation');
      assert.match(await visit.innerText(),/Esperando en el borde/);
      await choice('summerBuy',1);await answer(false);await language('en');
      assert.deepEqual((await slot()).g,visit2);
      const expanded=await buy(1);assert.equal(expanded.cash,visit2.cash-500);assert.equal(expanded.sites[0].extraBasins,1);
      const shade=await buy('shade');assert.equal(shade.cash,expanded.cash-1100);assert.ok(shade.sites[0].improved.shade);
      const next=await lab(()=>desk.locator('select[name=jumpHive]').selectOption(String(g.hives[1].id)));
      assert.equal(next.selected,g.hives[1].id);assert.equal(await desk.locator('.summerArchive').count(),0);
      await p.reload();await p.locator('.labBar').waitFor();assert.deepEqual((await slot()).g,next);
      await nav('yard');await choice('watch');await open();await desk.waitFor();
      assert.match(await desk.locator('.summerStation').innerText(),/1800 mL/);
      await noOverflow(p);
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual((await record(p)).g,original.g);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      console.log(kind,'• summer diary, 28 paired scenes, earlier pin, water costs, site capacity, reload, local isolation passed.');
    }catch(e){
      await screen(p,kind+'-summer-failure');console.error((await p.locator('body').innerText()).slice(-660));throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});
// A closed colony's evidence and the financial recovery remain connected,
// including after an archived record, language change or reader visit.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),requests=[];
    const desk=p.locator('.caseDesk'),book=p.locator('#library');
    const hit=async el=>{
      await el.waitFor();await el.scrollIntoViewIfNeeded();
      if(mobile)await el.tap();else await el.press('Enter');
    };
    const target=(k,key)=>p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first();
    const choose=(k,key)=>hit(target(k,key)),nav=k=>click(p,'nav',k);
    const pick=(key,v)=>hit(desk.locator('[data-action="caseControl"][data-key="'+key+'"][data-value="'+v+'"]').first());
    const tab=v=>pick('tab',v),dialog=v=>hit(p.locator('#confirm button[value='+v+']'));
    const lab=f=>changed(p,f,'developer');
    const lang=async code=>{
      await hit(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code);
    };
    const shot=async(suffix,selector='.outcomeTabs')=>{
      await desk.locator(selector).first().evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(100);await noOverflow(p);
      const errors=await desk.evaluate(el=>Array.from(el.querySelectorAll('button,summary,li,table,th,td,.stats>div,.card,.outcomeTabs'))
        .filter(b=>b.offsetWidth&&(b.scrollWidth>b.clientWidth+3||b.matches('button')&&Math.min(b.offsetWidth,b.offsetHeight)<44))
        .map(e=>[e.className,e.innerText.slice(0,45),e.offsetWidth,e.scrollWidth,e.offsetHeight]));
      assert.deepEqual(errors,[]);await screen(p,kind+'-history-'+suffix);
    };
    const close=async()=>{await hit(book.locator('[data-lesson=close]'));await book.waitFor({state:'hidden'})};
    const card=()=>desk.locator('.intervalCard'),table=()=>desk.locator('.weekTable');
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:mobile?'reduce':'no-preference'});
      if(mobile)await p.setViewportSize({width:320,height:690});
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const original=await record(p);
      await nav('journal');await choose('caseDesk','current');
      assert.equal(await desk.locator('[data-value="model"]').count(),0);
      assert.match(await desk.innerText(),/No frame, sample/);
      await tab('trial');await shot('compare','.compareYard');
      assert.match(await table().innerText(),/287 oz/);
      await pick('day',32);assert.match(await table().innerText(),/217 oz/);
      for(const [example,action,units] of [['edge','repair',24],['hard','reduce',0],['hard','both',238],['mild','both',232]]){
        await pick('example',example);await pick('action',action);
        const values=await table().locator('tr').nth(2).locator('td').allTextContents();
        assert.equal(values[1],units+' oz');
      }
      await pick('step',-1);assert.match(await card().innerText(),/Day 31/);
      if(!mobile){
        await p.keyboard.press('Enter');assert.match(await card().innerText(),/Day 30/);
      }
      await pick('metric','workers');await shot('workforce','.compareYard');
      await pick('metric','guards');await lang('es');await shot('choices-es','.compareYard');
      assert.match(await table().innerText(),/Defensoras perdidas/);
      await lang('en');await choose('caseBack');
      assert.deepEqual(await record(p),original);
      await nav('developer');
      const initial=await lab(()=>choose('scenario','seam'));
      assert.equal(initial.cash,7600);assert.ok(initial.lab);assert.equal(initial.day,134);
      await nav('journal');await choose('caseDesk','current');
      assert.equal(await desk.locator('[data-observation]').count(),4);
      assert.equal(await desk.locator('[data-value="model"]').count(),0);
      await shot('field');
      await nav('yard');
      let lost=initial;
      for(let n=0;n<5&&!lost.hives[0].dead;n++)lost=await lab(()=>choose('advance',28));
      const h=lost.hives[0],ref=h.caseFile.id;
      assert.equal(h.deathDay,153);assert.deepEqual(lost.outcomes,[1,0,0,0,0]);
      await choose('caseDesk','current');await tab('model');
      await shot('weeks');await hit(desk.locator('.storyStops li').nth(1).locator('button'));
      assert.match(await card().innerText(),/76 oz/);
      assert.ok(await card().locator('h3').evaluate(n=>document.activeElement===n));
      await pick('interval',1);assert.match(await card().innerText(),/211 oz/);
      if(!mobile){
        await p.keyboard.press('Enter');assert.match(await card().innerText(),/Aug 25/);
        await p.keyboard.press('Enter');assert.match(await card().innerText(),/Sep 1/);
        await p.keyboard.press('Enter');assert.match(await card().innerText(),/Aug 25/);
      }
      await hit(desk.locator('.storyStops li').nth(2).locator('button'));
      assert.match(await card().innerText(),/211 oz/);
      await lang('es');await shot('interval-es','.intervalCard');
      assert.match(await card().innerText(),/Defensoras perdidas/);
      assert.match(await card().locator('.caseDate').innerText(),/mié, 18 ago 2027 – mar, 24 ago 2027/);
      assert.match(await desk.locator('.periodTotals').innerText(),/mié, 11 ago 2027 – mié, 1 sep 2027/);
      await tab('plan');await shot('cost-es');
      await choose('retireBox');assert.match(await p.locator('#confirm').innerText(),/Solo se abona la madera/);
      await dialog('no');await lang('en');
      assert.match(await desk.innerText(),/\$156\.89/);assert.match(await desk.innerText(),/\$96\.11/);
      await choose('retireBox');await dialog('no');
      assert.deepEqual((await record(p,'developer')).g,lost);
      await choose('retireBox');assert.match(await p.locator('#confirm').innerText(),/\$20\.11/);
      const paid=await lab(()=>dialog('yes'));assert.equal(paid.cash,9611);assert.equal(paid.income,0);
      assert.equal(paid.hives.length,0);assert.equal(paid.archive[0].caseFile.id,ref);

      await nav('journal');
      const read=target('caseDesk',ref);
      await read.evaluate(e=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true});
      await hit(read);await tab('plan');
      assert.match(await desk.innerText(),/Already credited/);
      assert.match(await desk.innerText(),/\$20\.11/);assert.equal(await desk.locator('[data-action=retireBox]').count(),0);
      await hit(desk.locator('.sectionHead [data-read=history]'));
      await book.locator('#readerTitle').waitFor();assert.match(await book.innerText(),/Selected colony record/);
      const pin=await lab(()=>hit(book.locator('[data-lesson=pin]')));
      assert.equal(pin.studyPins[0].record.when,153);
      assert.deepEqual(pin.studyPins[0].record.values,[0,1,1,2,0]);
      assert.equal(pin.studyPins[0].record.stand,h.id);assert.equal(pin.cash,9611);
      await screen(p,kind+'-history-lesson');
      for(const k of ['nutrition','history']){
        if(!await book.locator('#findTopics').isVisible())await hit(book.locator('[data-lesson=browse]'));
        await hit(book.locator('#readerIndex [data-topic="'+k+'"]'));
        assert.equal(await book.locator('[aria-current="page"]').getAttribute('data-topic'),k);
      }
      assert.match(await book.innerText(),/Selected colony record/);
      await close();await choose('caseBack');
      await p.waitForFunction(v=>document.activeElement?.dataset.key===String(v),ref);
      assert.equal(await read.isVisible(),true);
      await p.reload();
      await p.locator('[data-action="nav"][data-key="journal"]').first().waitFor();
      assert.deepEqual((await record(p,'developer')).g,pin);
      await nav('journal');
      await read.evaluate(e=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true});
      await hit(read);await tab('model');await shot('archived');
      const period=await desk.locator('.periodTotals').innerText();
      assert.match(period,/287 oz/);assert.match(period,/1326/);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual((await record(p)).g,original.g);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      console.log(kind,'• observations, replay choices, loss, credit, archive, pin, keyboard return and campaign isolation passed.');
    }catch(e){
      await screen(p,kind+'-history-failure');console.error((await p.locator('body').innerText()).slice(-810));throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

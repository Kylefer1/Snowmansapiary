// Exercise an actual visit and the separate notebook from Games. Desktop
// uses keyboard activation. Touch also covers the no-WebGL renderer.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen,click,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),desk=p.locator('.surveyDesk'),requests=[];
    const read=()=>record(p),save=fn=>changed(p,fn);
    const press=async b=>{await b.waitFor({state:'visible'});await b.scrollIntoViewIfNeeded();if(mobile)await b.tap();else await b.press('Enter')};
    const select=(k,key)=>p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first();
    const choose=(k,key)=>press(select(k,key));
    const nav=k=>click(p,'nav',k),tab=k=>choose('sheetControl',k);
    const lang=async code=>{await press(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code)};
    const open=async()=>{await nav('journal');await choose('workerDesk','journal');await desk.waitFor()};
    const view=k=>choose('view',k),minutes=async()=>parseInt(await p.locator('#elapsed').innerText(),10);
    const post=async n=>{
      const field=p.locator('[name=workerTotal]');
      if(n!==undefined)await field.fill(String(n));
      if(mobile)await press(desk.locator('button[type=submit]'));else await field.press('Enter');
      await desk.locator('.surveyResult').waitFor();
    };
    const shot=async(suffix,selector='.surveyDesk')=>{
      const target=p.locator(selector).first();await target.waitFor();
      await target.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(160);await noOverflow(p);
      const bad=await desk.evaluate(el=>[el,...el.querySelectorAll('button,.stats,.workerMap,.surveyColumns,.studyTabs,.studyShelf,.workerDetail,.tileTable,.countAside')].filter(b=>b.clientWidth&&
        (b.scrollWidth>b.clientWidth+2||b.matches('button')&&(b.offsetWidth<44||b.offsetHeight<44))).map(b=>b.className+' '+b.textContent.slice(0,25)+' '+b.offsetWidth+'x'+b.offsetHeight));
      assert.deepEqual(bad,[]);assert.doesNotMatch(await desk.innerText(),/NaN|undefined|Infinity/);
      await screen(p,kind+'-survey-'+suffix);
    };
    const checkPlate=async(id,expectedWidth)=>{
      const result=await desk.locator('#'+id).evaluate(el=>{
        const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
        let fitted=0,low=0,high=0,dots=0;
        for(let i=0;i<data.length;i+=4){
          if(data[i+3]>0)fitted++;
          if(data[i]<90)low++;
          if(data[i]>170)high++;
          if(data[i+2]>220&&data[i+1]>245&&data[i]<200)dots++;
        }
        return [el.width,el.height,fitted,low,high,dots];
      });
      const [w,h,filled,dark,light,dots]=result;
      assert.equal(w,expectedWidth);assert.ok(filled>w*h*.99&&dark>100&&light>100,String(result));
      return dots;
    };
    const score=async n=>assert.ok((await desk.locator('.surveyResult').innerText()).includes(String(n)));
    const lesson=async()=>{
      await press(desk.locator('[data-read=coverage]').first());
      const page=p.locator('#library #readerPage');await page.locator('#readerTitle').waitFor();
      assert.equal(await page.locator('.caseSources a').count(),6);return page;
    };
    const close=async()=>{await press(p.locator('#library [data-lesson=close]'));await p.locator('#library').waitFor({state:'hidden'})};
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'reduce'});
      if(mobile)await p.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...a){return type.startsWith('webgl')?null:get.call(this,type,...a)};
      });
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const start=await read();
      await nav('yard');await choose('section','monitor');await choose('workerDesk','monitor');
      await tab('visits');assert.match(await desk.innerText(),/Make a first drawing/);
      await tab('back');await choose('workerDesk','monitor');
      assert.equal(await desk.locator('.workerGrid button').count(),10);
      const plain=await checkPlate('workerPlate',1785);
      await shot('practice','.surveyIntro');
      await tab('grid');assert.equal(await desk.locator('.workerGrid button').count(),0);await tab('grid');
      await press(desk.locator('.workerGrid .binKey').nth(0));
      assert.ok(await select('sheetControl','sum').isDisabled());
      for(let i=0;i<10;i++){
        await desk.locator('[name=sector]').fill(String(i*10));
        if(i===3){
          await shot('section','.countWindow');await checkPlate('workerTile',680);
          assert.equal(await desk.locator('#tileProgress').textContent(),'4 / 10');
        }
        if(mobile){
          if(i!==9)await press(desk.locator('.tileValues [data-key=right]'));
        }else{
          await desk.locator('[name=sector]').press('Enter');
          assert.ok(await desk.locator(i===9?'.tileWork button':'[name=sector]').evaluate(b=>b===document.activeElement));
        }
      }
      await tab('sum');assert.equal(await desk.locator('[name=workerTotal]').inputValue(),'450');
      await tab('plus');await tab('minus');await post();await score(379);
      assert.match(await desk.locator('.surveyResult').innerText(),/\+71/);
      assert.ok(await checkPlate('workerPlate',1785)>plain+500);
      const counts=await desk.locator('.tileIndex b').allTextContents();
      assert.equal(counts.reduce((n,v)=>n+Number(v),0),379);
      assert.equal(await select('sheetControl','file').count(),0);
      await tab('dots');assert.equal(await checkPlate('workerPlate',1785),plain);
      await tab('B');await tab('answer');await score(782);
      await tab('A');await score(379);await tab('next');
      assert.equal(await desk.locator('.surveyResult').count(),0);
      for(const group of ['return','spread','rim','depth']){
        await tab('pick-'+group);await tab('B');await tab('answer');
        await checkPlate('workerPlate',1785);await shot(group,'.surveyColumns');
        if(group==='rim'){
          await tab('tile-7');await shot('marked','.countWindow');
          await checkPlate('workerTile',680);await tab('whole');
        }
      }
      await lang('es');
      assert.match(await desk.innerText(),/Estimación de obreras/);
      assert.match(await desk.innerText(),/Un cuadro bajo/);
      if(mobile){
        await p.setViewportSize({width:320,height:680});await shot('small','.surveyColumns');
        await tab('tile-3');await shot('small-section','.countWindow');
      }
      await tab('method');await shot('method','.surveyColumns');
      assert.match(await desk.innerText(),/Liebefeld/);assert.match(await desk.innerText(),/858,5/);
      const topic=await lesson();assert.match(await topic.innerText(),/obreras/);await close();
      if(mobile)await p.setViewportSize({width:390,height:844});
      await lang('en');await tab('back');
      assert.deepEqual(await read(),start);
      await nav('yard');await choose('inspect');
      const model=p.locator('.modelStatus');
      await model.filter({hasText:mobile?'Illustrated':'3D'}).waitFor();
      await view('open');await view('tool');await view('lift');
      const count=await minutes();await view('sketchWorkers');
      assert.equal(await minutes(),count+1);assert.equal(await select('view','sketchWorkers').count(),0);
      await view('flip');const second=await minutes();await view('sketchWorkers');
      assert.equal(await minutes(),second+1);await view('flip');
      assert.equal(await select('view','sketchWorkers').count(),0);
      assert.deepEqual(await read(),start);await screen(p,kind+'-survey-inspection');
      const seen=await save(()=>view('finish')),v=seen.hives[0].reading;
      assert.equal(v.survey.sheets.length,2);
      assert.deepEqual(v.survey.sheets.map(f=>f.side),[0,1]);
      assert.equal(seen.hours,start.g.hours-1);
      const summary=p.locator('.reading small').first();
      assert.match(await summary.innerText(),/Worker frame equivalents/);
      await lang('es');assert.match(await summary.innerText(),/Cuadros equivalentes de obreras/);
      await lang('en');
      const before=await read();await open();
      const a=v.survey.sheets[0],b=v.survey.sheets[1];
      await shot('observed','.surveyIntro');
      await post(333);await score(a.shown);assert.deepEqual(await read(),before);
      const first=await save(()=>tab('file'));
      assert.equal(first.hives[0].history[0].survey.sheets[0].guess,333);
      assert.equal(first.hours,seen.hours);assert.equal(first.cash,seen.cash);
      assert.equal(await select('sheetControl','file').count(),0);
      await tab('record-'+v.survey.id+'-1');await tab('answer');await score(b.shown);
      assert.equal(await select('sheetControl','file').count(),0);
      await tab('reset');await post(444);const filed=await save(()=>tab('file'));
      assert.deepEqual(filed.hives[0].reading.survey.sheets.map(f=>f.guess),[333,444]);
      await press(desk.locator('summary').filter({hasText:'Both sides together'}));
      assert.match(await desk.innerText(),/777/);await shot('filed','.countAside');
      const history=await lesson();assert.match(await history.innerText(),/333/);
      const final=await save(()=>press(p.locator('#library [data-lesson=pin]')));await close();
      assert.deepEqual(final.studyPins[0].record.values,[a.frame,0,0,a.shown,333]);
      await p.reload();await p.locator('#yard').waitFor();await open();
      assert.match(await desk.innerText(),/Filed with this visit/);await score(a.shown);await score(333);
      await tab('back');assert.match(await p.locator('main').innerText(),/worker frame equivalents/);
      const prior=await read();assert.deepEqual(prior.g,final);
      await nav('developer');const lab=await changed(p,()=>choose('scenario','survey'),'developer');
      await open();const [late,early]=lab.hives[0].history;
      assert.equal(late.day,42);assert.equal(early.day,37);
      await tab('record-'+late.survey.id+'-3');
      assert.match(await desk.innerText(),/Honey super/);await tab('answer');await score(late.survey.sheets[3].shown);
      await press(desk.locator('summary').filter({hasText:'Choose a visit'}));
      await press(desk.locator('details [data-key="record-'+early.survey.id+'-0"]'));
      await tab('record-'+early.survey.id+'-2');await post(222);
      const saved=await changed(p,()=>tab('file'),'developer');
      assert.deepEqual(saved.hives[0].reading,lab.hives[0].reading);
      assert.equal(saved.hives[0].history[1].survey.sheets[2].guess,222);
      await lang('es');await shot('visit-es','.surveyIntro');await lang('en');
      // A drawn side can be kept after brushing. The opposite face,
      // even after lowering and lifting again, is no longer undisturbed.
      await nav('developer');await changed(p,()=>click(p,'developer','unlock'),'developer');
      await nav('yard');await choose('inspect');await model.filter({hasText:mobile?'Illustrated':'3D'}).waitFor();
      await view('open');await view('tool');await view('lift');await view('sketchWorkers');
      await view('brush');await view('flip');assert.equal(await select('view','sketchWorkers').count(),0);
      await view('return');await view('tool');await view('lift');await view('flip');
      assert.equal(await select('view','sketchWorkers').count(),0);
      await view('return');await view('box-super');await view('tool');await view('lift');
      await view('sketchWorkers');
      const closeup=await changed(p,()=>view('finish'),'developer');
      const report=closeup.hives[0].reading;
      assert.deepEqual(report.survey.sheets.map(f=>[f.layer,f.side]),[['body',0],['super',0]]);
      assert.equal(report.handling.work.cleared,1);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await read(),prior);
      console.log(kind,'• 5 practice pairs, 10 section tally, marks, 2 actual frame sketches, separate history, signed errors, source pin and campaign isolation passed.');
    }catch(e){await screen(p,'failed-'+kind+'-survey');throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

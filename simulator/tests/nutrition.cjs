// Follow a saved frame through the library, compare the same nutrition
// choices and verify that the shelf, costs and developer slot stay local.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop',p=await newPage(mobile);
    const requests=[];
    const press=async b=>{
      await b.waitFor();await b.scrollIntoViewIfNeeded();
      if(mobile)await b.tap();else await b.press('Enter');
    };
    const target=(k,id)=>p.locator('[data-action="'+k+'"]'+(id===undefined?'':'[data-key="'+id+'"]')).first();
    const choose=(k,id)=>press(target(k,id)),nav=k=>click(p,'nav',k),view=id=>choose('view',id);
    const desk=p.locator('.dietDesk'),book=p.locator('#library');
    const pick=(key,v)=>press(desk.locator('[data-action=dietControl][data-key="'+key+'"][data-value="'+v+'"]').first());
    const tab=v=>pick('tab',v),yes=()=>press(p.locator('#confirm button[value=yes]'));
    const save=fn=>changed(p,fn),lab=fn=>changed(p,fn,'developer');
    const language=async code=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code);
    };
    const open=async()=>{await choose('section','health');await choose('dietDesk');await desk.waitFor()};
    const close=async()=>{await press(book.locator('[data-lesson=close]'));await book.waitFor({state:'hidden'})};
    const shot=async(suffix,selector='.dietTabs')=>{
      await p.locator(selector).first().evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(155);await noOverflow(p);
      const errors=await desk.evaluate(el=>Array.from(el.querySelectorAll('button,.bandLegend,table,th,td,.bandCard,select,.dietTabs,.dietPicker'))
        .filter(b=>b.offsetWidth&&(b.clientWidth+3<b.scrollWidth||b.matches('button')&&Math.min(b.offsetWidth,b.offsetHeight)<44))
        .map(e=>[e.className,e.innerText.slice(0,30),e.offsetWidth,e.scrollWidth]));
      assert.deepEqual(errors,[]);await screen(p,kind+'-food-'+suffix);
    };
    const checkRow=async(k,a,b)=>{
      const cells=desk.locator('[data-result="'+k+'"] td');
      assert.deepEqual(await cells.allTextContents(),[String(a),String(b)]);
    };
    const total=async()=>desk.locator('.bandLegend').evaluateAll(list=>list.map(el=>[...el.querySelectorAll('dd')].map(c=>+c.textContent)));
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:mobile?'reduce':'no-preference'});
      if(mobile)await p.setViewportSize({width:320,height:690});
      await enter(p);await begin(p);p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      await open();const without=await record(p);
      assert.equal(without.g.cash,7900);assert.equal(await desk.locator('.bandGrid').count(),0);
      await tab('replay');await checkRow('loss',1003,476);await shot('paired');
      await pick('day',12);await checkRow('honey',534,528);
      await pick('axis','pollen');await checkRow('pollen',38.267,38.749);
      for(const change of ['sun','rich']){
        await pick('branch',change);await checkRow('loss',0,0);await checkRow('consumed','0%','100%');
      }
      assert.deepEqual(await record(p),without);
      await choose('dietBack');await p.locator('.workspace').waitFor();
      await choose('dietDesk');await press(desk.locator('[data-action=inspect]'));
      await view('open');await view('tool');await view('lift');await p.waitForTimeout(570);
      await view('flip');await p.waitForTimeout(310);
      const inspected=await save(()=>view('finish'));
      const faces=inspected.hives[0].history[0].records;assert.equal(faces.length,2);
      assert.ok(faces.every(r=>/^[0-6]{144}$/.test(r.bands)));
      await nav('journal');await choose('dietDesk');await desk.waitFor();
      const actual=face=>[0,1,2,3,4,5,6].map(i=>face.bands.split(String(i)).length-1);
      assert.deepEqual(await total(),[actual(faces[0])]);
      await pick('sheet',1);await pick('focus',1);assert.deepEqual(await total(),[actual(faces[1])]);
      assert.equal(await desk.locator('.bandGrid g[opacity="1"]').count(),actual(faces[1])[1]);
      await shot('notebook','.bandGrid');
      await press(desk.locator('.sectionHead [data-read=nutrition]'));
      await book.locator('#readerTitle').waitFor();assert.equal(await book.locator('.caseSources a').count(),14);
      assert.match(await book.innerText(),/Selected face/);const pin=await save(()=>press(book.locator('[data-lesson=pin]')));
      assert.deepEqual(pin.studyPins[0].record.values,[faces[1].frame,1,0,...actual(faces[1])]);await close();
      await tab('food');const buy=()=>press(desk.locator('[data-form=buyProtein] [type=submit]'));
      const bought=await save(buy);assert.equal(bought.cash,7150);assert.equal(bought.protein.packs,1);
      await choose('protein','place');await press(p.locator('#confirm button[value=no]'));
      assert.deepEqual((await record(p)).g,bought);
      await choose('protein','place');const placed=await save(yes);
      assert.equal(placed.hives[0].portion.left,100);assert.equal(placed.protein.placed,1);
      assert.equal(placed.cash,bought.cash);assert.equal(placed.hours,inspected.hours-2);
      await p.reload();await p.locator('#yard').waitFor();assert.deepEqual((await record(p)).g,placed);
      await open();await tab('food');await shot('portion');
      await choose('protein','remove');const kept=await save(yes);assert.equal(kept.protein.removed,100);
      assert.equal(kept.cash,bought.cash);assert.equal(kept.hives[0].portion,undefined);

      await nav('developer');const source=await lab(()=>choose('scenario','bands'));
      assert.equal(source.day,94);assert.ok(source.lab);const [first,second]=source.hives;
      await nav('yard');await open();const firstPair=await total();
      assert.deepEqual(firstPair.map(a=>a[3]),[0,3]);await shot('two-visits');
      const select=()=>desk.locator('select[name=jumpHive]');
      await lab(()=>select().selectOption(String(second.id)));
      assert.deepEqual((await total()).map(a=>a[3]),[27,29]);
      const review=desk.locator('details').filter({hasText:'Other dates'});
      await press(review.locator('summary'));await pick('sheet',2);
      assert.deepEqual((await total()).map(a=>a[3]),[29]);
      await press(desk.locator('.sectionHead [data-read=nutrition]'));await book.locator('#readerTitle').waitFor();
      const pinned=await lab(()=>press(book.locator('[data-lesson=pin]')));
      assert.deepEqual(pinned.studyPins[0].record.values.slice(0,7),[5,0,0,12,20,47,29]);assert.equal(pinned.studyPins[0].record.when,89);
      await press(book.locator('[data-example="1"]'));await language('es');
      assert.match(await book.locator('#readerTitle').innerText(),/faltar polen/);
      await screen(p,kind+'-food-example-es');await close();
      assert.match(await desk.innerText(),/Polen y cría/);await shot('band-es');
      await tab('replay');await pick('axis','larvae');await pick('day',8);await shot('practice-es','.foodGraph');
      await tab('food');await shot('stock-es');await language('en');
      await lab(()=>select().selectOption(String(first.id)));
      await nav('developer');const form=p.locator('[data-form=developer]').filter({has:p.locator('[name=key][value=diet]')});
      const tools=form.locator('xpath=ancestor::details[1]');
      if(!await tools.evaluate(e=>e.open))await press(tools.locator('summary').first());
      await form.locator('[name=value]').fill('14');await form.locator('[name=pressure]').fill('74');
      const changedDiet=await lab(()=>press(form.locator('[type=submit]')));
      assert.equal(changedDiet.hives[0].pollen,14);assert.equal(changedDiet.hives[0].diet.pressure,74);
      await choose('scenario','harvest');const harvest=await lab(yes);assert.equal(harvest.hives[0].crop,560);
      await nav('yard');await open();await tab('food');await lab(buy);
      await choose('protein','place');assert.match(await p.locator('#question').innerText(),/Reserve/);
      await screen(p,kind+'-food-hold');const reserved=await lab(yes);
      assert.equal(reserved.hives[0].crop,0);assert.equal(reserved.hives[0].conflict.held,560);
      const next=await lab(()=>choose('advance','1'));
      assert.equal(next.hives[0].crop,0);assert.equal(next.protein.placed,1);
      assert.equal(next.hives[0].portion.left+next.protein.used,100);
      await nav('honey');assert.match(await p.locator('main').innerText(),/Harvest is on hold/);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual((await record(p)).g,kept);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      console.log(kind,'• systematic face samples, paired replay, pin, supply accounting, revisits, crop hold, language and slot checks passed.');
    }catch(e){
      await screen(p,kind+'-food-failure');console.error((await p.locator('body').innerText()).slice(-670));throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

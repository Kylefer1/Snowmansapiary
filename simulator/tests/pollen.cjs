// Exercise the notebook, both render paths and six poses through Games.
// Each browser context is disposable and never uses an existing player slot.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen,base})=>{
  for(const kind of ['desktop','touch','flat']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const flat=kind==='flat',mobile=kind!=='desktop',p=await newPage(mobile);
    const requests=[];
    const press=async b=>{
      await b.waitFor();await b.scrollIntoViewIfNeeded();
      if(mobile)await b.tap();else await b.press('Enter');
    };
    const key=(k,id)=>p.locator('[data-action="'+k+'"]'+(id===undefined?'':'[data-key="'+id+'"]')).first();
    const choose=(k,id)=>press(key(k,id)),view=id=>choose('view',id),nav=k=>click(p,'nav',k);
    const watch=async()=>{await choose('watch');await group.waitFor()};
    const group=p.locator('#gateReadout .incomingGroup'),book=p.locator('#library'),desk=p.locator('.loadPanel');
    const painted=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));
    const list=()=>group.locator('[data-leg]').evaluateAll(rows=>rows.map(n=>Number(n.dataset.leg)));
    const save=fn=>changed(p,fn),lab=fn=>changed(p,fn,'developer');
    const language=async code=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code);
    };
    const study=async place=>{
      const b=place.locator('[data-read="pollen"]');await press(b);
      await book.locator('#readerTitle').waitFor();assert.match(await book.locator('#readerTitle').innerText(),/loaded legs/);
      assert.equal(await book.locator('.caseSources a').count(),9);
    };
    const close=async()=>{
      await press(book.locator('[data-lesson=close]'));await book.waitFor({state:'hidden'});
    };
    const shot=async(suffix,target=null)=>{
      if(target)await target.evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(230);await noOverflow(p);
      const issues=await p.evaluate(()=>Array.from(document.querySelectorAll('.loadSteps button,.loadPlay,.loadPanel,.incomingGroup,.returnGroup,.legBadge,.loadReading'))
        .filter(el=>el.offsetWidth>0&&(el.clientWidth+2<el.scrollWidth||el.matches('button')&&(el.offsetHeight<44||el.offsetWidth<44)))
        .map(e=>[e.className,e.innerText.slice(0,35),e.offsetWidth,e.scrollWidth]));
      assert.deepEqual(issues,[]);
      const ruler=p.locator('#inspect .ruler');
      if(await ruler.isVisible()){
        const bar=await ruler.boundingBox(),status=await p.locator('.modelStatus').boundingBox();
        assert.ok(bar.width>0&&status.x+status.width+4<=bar.x,'The graphics caption and the scale must remain separate.');
        assert.match(await ruler.innerText(),/[0-9]+.*mm/);
      }
      await screen(p,kind+'-pollen-'+suffix);
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:flat?'reduce':'no-preference'});
      if(flat){
        await p.setViewportSize({width:320,height:693});
        await p.addInitScript(()=>{
          const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(k,...a){return k.startsWith('webgl')?null:get.call(this,k,...a)};
        });
      }
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const start=await record(p);await watch();
      const arrival=await list();
      assert.ok(arrival.length>0);
      await shot('approaches',group);
      await study(group);assert.match(await book.innerText(),/No dated group/);
      await close();await press(p.locator('#gatePractice summary'));
      await press(p.locator('#gatePractice [data-key=rush]'));
      assert.equal(await group.count(),0);await press(p.locator('#gateReadout [data-key=today]'));
      assert.deepEqual(await list(),arrival);assert.deepEqual(await record(p),start);
      const first=await save(()=>choose('outside','record'));
      assert.deepEqual(first.hives[0].wild.observed[0].arrivals,arrival);
      assert.deepEqual([first.cash,first.hours,first.fuel],[start.g.cash,start.g.hours,start.g.fuel]);
      assert.ok(await key('outside','record').isDisabled());
      await choose('gateTo','home');await choose('inspect');
      const live=p.locator('.modelStatus').filter({hasText:flat?'Illustrated':'3D'});
      await live.waitFor();if(await key('view','open').isDisabled())await view('smoke');await view('open');await view('tool');await view('lift');await p.waitForTimeout(630);
      await view('flip');await view('right');await view('in');await p.waitForTimeout(500);
      const elapsed=await p.locator('#elapsed').innerText();
      const width=await p.locator('.ruler').evaluate(el=>el.style.width);
      await view('species3');await view('part3');await desk.waitFor();
      assert.equal(await desk.locator('.loadSteps button').count(),6);
      assert.match(await desk.locator('.loadReading').innerText(),/Packed load/);
      await shot('packed',desk);
      const scenes=new Set();
      for(const i of [0,1,2,3,4,5]){
        await view('pellet'+i);await live.waitFor();
        const ctl=key('view','pellet'+i);
        assert.equal(await ctl.getAttribute('aria-pressed'),'true');
        assert.ok(await ctl.evaluate(e=>document.activeElement===e));
        await p.locator('.studyPin').waitFor();
        await shot('pose'+i,desk);
        const visible=await p.locator('.stage canvas').screenshot();
        scenes.add(visible.toString('base64'));
        if(i===1||i===4){
          await language('es');
          assert.match(await desk.locator('.loadReading').innerText(),i===1?/Cepillo interno/:/Desprendimiento/);
          await shot('es'+i,desk);await language('en');
          assert.equal(await ctl.getAttribute('aria-pressed'),'true');
        }
      }
      assert.equal(scenes.size,6);
      if(flat)assert.equal(await key('view','playLoad').count(),0);
      else{
        await view('playLoad');await p.waitForTimeout(390);await view('playLoad');
        assert.match(await key('view','playLoad').innerText(),/Continue/);
        await view('playLoad');
        await p.waitForFunction(()=>document.querySelector('.loadPlay')?.getAttribute('aria-pressed')==='false',null,{timeout:30000});
        assert.match(await key('view','playLoad').innerText(),/Watch/);
        assert.equal(await key('view','pellet5').getAttribute('aria-pressed'),'true');
        assert.ok(await key('view','playLoad').evaluate(el=>document.activeElement===el));
      }
      await view('pellet1');await view('left');await view('in');
      await painted();
      const viewScale=()=>p.locator('.ruler').evaluate(r=>[r.innerText,r.style.width]);
      const zoom=await viewScale(),canvas=p.locator('.stage canvas');
      // Read the illustrated canvas alone. The browser's focus outline
      // deliberately moves from Zoom to the reader link on return.
      const bitmap=()=>canvas.evaluate(c=>c.toDataURL());
      const brushBefore=flat?await bitmap():null;
      await study(desk);await close();await desk.waitFor();
      assert.equal(await key('view','pellet1').getAttribute('aria-pressed'),'true');
      await painted();assert.deepEqual(await viewScale(),zoom);
      if(flat)assert.ok(brushBefore===await bitmap(),'The exact turned and zoomed illustration returns.');
      assert.equal(await p.locator('#elapsed').innerText(),elapsed);
      assert.deepEqual((await record(p)).g,first);
      await view('back');await p.locator('#viewTitle').filter({hasText:'face B'}).waitFor();await p.waitForTimeout(130);
      assert.equal(await p.locator('.ruler').evaluate(el=>el.style.width),width);
      assert.equal(await p.locator('#elapsed').innerText(),elapsed);
      const closed=await save(()=>view('finish'));
      assert.equal(closed.hives[0].inspections,1);
      await nav('journal');
      const summary=p.locator('summary').filter({hasText:'Landing board'}).first();
      if(!await summary.evaluate(e=>e.parentElement.open))await press(summary);
      assert.match(await summary.evaluate(e=>e.parentElement.innerText),/Visible loads/);
      await p.reload();await p.locator('#yard').waitFor();
      assert.deepEqual((await record(p)).g,closed);
      await nav('developer');const source=await lab(()=>choose('scenario','pollen'));
      assert.equal(source.day,52);assert.equal(source.hives[0].wild.observed.length,2);
      await nav('yard');await watch();assert.deepEqual(await list(),[0,0,1,1,1,1,3,4,0,3,1,2]);
      await shot('sun',group);await study(group);
      assert.match(await book.innerText(),/0 [/] 9/);
      const pinned=await lab(()=>press(book.locator('[data-lesson=pin]')));
      assert.deepEqual(pinned.studyPins[0].record.values,[9,0,0,0,3,5,3]);
      await close();
      const report=await lab(()=>choose('outside','record'));
      assert.equal(report.hives[0].wild.observed.length,3);
      await study(group);assert.match(await book.innerText(),/8 [/] 11/);assert.match(await book.innerText(),/0 [/] 9/);
      await shot('example',book.locator('.caseExample'));
      await press(book.locator('[data-example="1"]'));await language('es');
      await shot('cell-es',book.locator('.caseExample'));
      assert.match(await book.innerText(),/corbícula externa/);
      await language('en');await close();
      await language('es');await shot('entries-es',group);
      assert.match(await group.innerText(),/Obreras que llegan/);await language('en');
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual((await record(p)).g,closed);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      console.log(kind,'• six pollen poses, live arrivals, recorded groups, practice, sources, language, reload, angle, clock and slot checks passed.');
    }catch(e){
      await screen(p,kind+'-pollen-failure');console.error((await p.locator('body').innerText()).slice(-515));throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

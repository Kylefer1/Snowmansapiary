// Fresh non-persistent contexts only. Never load a user's browser profile.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const run=require('./harness.cjs');
const {record,noOverflow,changed,db}=require('./browser-utils.cjs');
const lab='developer';
run(async({newPage,screen,enter,click,form,begin,base,browser})=>{
  const yes=p=>p.locator('#confirm button[value=yes]').click();
  const open=async(p,name)=>{
    await click(p,'nav',name);
    if(name==='yard')await p.locator('#yard').waitFor();
    else await p.locator('.headLinks .current[data-key='+name+'],.navTabs .on[data-key='+name+']').first().waitFor();
    await noOverflow(p);
  };
  async function snapshots(p){
    // Create and damage only our own synthetic row. Export must still return its original bytes.
    await enter(p);await p.locator('[name=name]').fill('Snapshot Test');await begin(p);
    const first=await record(p);assert.equal(first.g.name,'Snapshot Test');
    await open(p,'save');await click(p,'backup');await p.locator('#toast').filter({hasText:'snapshot saved'}).waitFor();
    await changed(p,()=>click(p,'advance',1));const second=await record(p);
    await changed(p,()=>click(p,'advance',7));
    assert.deepEqual(await record(p,'campaign-1:backup'),first);
    assert.deepEqual(await record(p,'campaign-1:previous'),second);
    await p.evaluate(async db=>new Promise((ok,fail)=>{
      const req=indexedDB.open(db);req.onerror=()=>fail(req.error);
      req.onsuccess=()=>{
        const conn=req.result,tx=conn.transaction('slots','readwrite'),store=tx.objectStore('slots'),read=store.get('campaign-1');
        read.onsuccess=()=>{
          if(read.result?.name!=='Snapshot Test'){tx.abort();return}
          store.put({...read.result,raw:'{"truncated":'},'campaign-1');
        };
        tx.oncomplete=()=>{conn.close();ok()};tx.onabort=()=>fail(new Error('Unexpected test data.'));
      };
    }),db);
    await p.reload();await p.locator('#alerts').filter({hasText:'Nothing was overwritten'}).waitFor();
    await screen(p,'save-recovery');
    const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#alerts button[data-action=export]').click()]);
    assert.equal(fs.readFileSync(await download.path(),'utf8'),'{"truncated":');
    await p.getByText('Restore a local snapshot',{exact:true}).click();
    await click(p,'restore','previous');await yes(p);await p.locator('#toast').filter({hasText:'Snapshot restored'}).waitFor();
    const recovered=await record(p);assert.equal(recovered.g.day,1);
    assert.deepEqual(recovered.g.ledger,second.g.ledger);
    assert.deepEqual(await record(p,'campaign-1:backup'),first);
    await changed(p,async()=>{await click(p,'restore','backup');await yes(p)});
    assert.equal((await record(p)).g.day,0);
    await p.reload();await p.locator('#yard').waitFor();await noOverflow(p);
    console.log('Recovered from a damaged primary. Download preserved the invalid bytes. Manual snapshot survived automatic recovery.');
  }
  async function illustrated(p){
    await p.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:get.call(this,type,...args)};
    });
    await p.emulateMedia({reducedMotion:'reduce'});
    await enter(p);await begin(p);
    await open(p,'developer');await changed(p,()=>click(p,'scenario','pests'),lab);
    await open(p,'yard');await click(p,'inspect');
    await p.locator('.modelStatus').filter({hasText:'Illustrated'}).waitFor();
    const view=key=>click(p,'view',key),canvas=p.locator('#inspect canvas');
    await canvas.tap();await p.locator('.spot[data-key=species5]').tap();
    await p.locator('#viewTitle').filter({hasText:'Jumping spider'}).waitFor();
    await view('leave');await view('tool');await view('lift');
    const target=p.locator('.spot[data-key=species0]');
    await target.tap();await p.locator('#viewTitle').filter({hasText:'Varroa'}).waitFor();await view('back');
    await view('in');await canvas.focus();await p.keyboard.press('f');await p.keyboard.press('ArrowRight');
    await p.locator('#viewTitle').filter({hasText:'face B'}).waitFor();
    await screen(p,'low-power');
    await view('reset');await view('return');await view('frame1');await view('tool');await view('lift');
    await changed(p,()=>view('finish'),lab);
    const result=(await record(p,lab)).g.hives[0];
    assert.deepEqual(result.reading.faces,['5-0','5-1','1-0']);assert.equal(result.reading.sketch.face,'5-1');
    assert.ok(result.reading.text.includes('Varroa'));assert.equal(result.sample,null);
    console.log('Simulated WebGL failure, touch, zoom, face B, frame selection and no false mite diagnosis passed.');
  }
  async function specimen(p){
    await p.emulateMedia({reducedMotion:'reduce'});
    await enter(p);await begin(p);await open(p,'developer');
    await changed(p,()=>click(p,'scenario','pests'),lab);await open(p,'yard');
    await click(p,'inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    const view=key=>click(p,'view',key),canvas=p.locator('#inspect canvas');
    await canvas.click();await view('tool');await view('lift');await view('flip');
    await p.locator('#viewTitle').filter({hasText:'face B'}).waitFor();
    await view('in');await view('right');await view('pan');
    const box=await canvas.boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;
    await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+27,cy-9,{steps:4});await p.mouse.up();
    const t=p.locator('.spot[data-key=species0]');
    await p.waitForTimeout(250);const coords=await t.boundingBox(),before=await p.locator('.ruler').evaluate(el=>el.style.width);
    // Start the next pan directly on a small target and finish outside
    // it. The release must not open either the mite or a cell beneath it.
    const tx=coords.x+coords.width/2,ty=coords.y+coords.height/2;
    await p.mouse.move(tx,ty);await p.mouse.down();await p.mouse.move(tx-50,ty+24,{steps:5});await p.mouse.up();
    await p.waitForTimeout(110);
    assert.match(await p.locator('#viewTitle').innerText(),/face B/);
    const moved=await t.boundingBox();
    assert.ok(Math.abs(moved.x-coords.x+50)<1&&Math.abs(moved.y-coords.y-24)<1);
    await p.mouse.down();await p.mouse.move(tx,ty,{steps:5});await p.mouse.up();
    await p.waitForTimeout(110);assert.deepEqual(await t.boundingBox(),coords);
    await t.click();await p.locator('#viewTitle').filter({hasText:'Varroa'}).waitFor();
    await view('right');await view('in');await p.keyboard.press('Escape');
    await p.locator('#viewTitle').filter({hasText:'face B'}).waitFor();await t.waitFor();await p.waitForTimeout(200);
    assert.deepEqual(await t.boundingBox(),coords);assert.equal(await p.locator('.ruler').evaluate(el=>el.style.width),before);
    await view('reset');await p.waitForTimeout(250);
    await canvas.click({position:{x:box.width*.5,y:box.height*.5}});
    const note=await p.locator('#viewNote').textContent();
    assert.match(note,/cell|capping|bee|rotat|wax|brood|pollen|egg|larva|store/i);
    if(await p.locator('[data-key=back]').count())await view('back');
    await changed(p,()=>view('finish'),lab);
    console.log('Magnification, camera, touch target and face restored at exactly the same projected position.');
  }
  async function layout(p){
    await enter(p);const widths=[320,360,390,600,667,768,820,900,960,1024,1080,1100,1220,1440];
    for(const w of widths){await p.setViewportSize({width:w,height:810});await noOverflow(p)}
    await begin(p);
    for(const w of widths){await p.setViewportSize({width:w,height:810});await noOverflow(p)}
    await p.setViewportSize({width:320,height:640});
    for(const tab of ['work','honey','market','office','journal','save','developer'])await open(p,tab);
    await p.setViewportSize({width:844,height:390});await open(p,'yard');await click(p,'inspect');
    await p.locator('.modelStatus').filter({hasText:/3D|Illustrated/}).waitFor();
    await click(p,'view','open');await click(p,'view','tool');await click(p,'view','lift');await screen(p,'phone-landscape');
    await changed(p,()=>click(p,'view','finish'));
    console.log('No page overflow at 14 widths from 320 to 1440. Landscape phone inspection passed.');
  }
  async function commercial(p){
    let workerCount=0;p.on('worker',w=>{if(new URL(w.url()).pathname.endsWith('/simulation-worker.js'))workerCount++});
    await enter(p);await begin(p);const original=await record(p);await open(p,lab);
    await changed(p,()=>click(p,'scenario','commercial'),lab);
    await open(p,'office');await click(p,'section','sites');
    const task=p.locator('form[data-form=assignment] [name=key]');await task.selectOption('none');
    await changed(p,()=>form(p,'assignment'),lab);await open(p,lab);
    const devform=k=>p.locator('form[data-form=developer]').filter({has:p.locator('input[name=key][value='+k+']')});
    const weather=devform('weather');await weather.locator('select').selectOption('sun');
    await changed(p,()=>weather.locator('[type=submit]').click(),lab);
    const scale=devform('scale');await scale.locator('[name=value]').fill('800');
    const start=Date.now();let state=await changed(p,async()=>{await scale.locator('[type=submit]').click();await yes(p)},lab);
    assert.equal(state.hives.length,1001);const installed=Date.now();
    await open(p,'yard');await click(p,'section','map');await screen(p,'commercial-stand-map');
    await changed(p,()=>p.locator('select[name=jumpHive]').first().selectOption(String(state.hives.at(-1).id)),lab);
    assert.equal((await record(p,lab)).g.selected,state.hives.at(-1).id);
    await open(p,'office');await click(p,'section','sites');
    await p.locator('form[data-form=route] [name=qty]').fill('12');
    state=await changed(p,async()=>{await form(p,'route');await yes(p)},lab);
    assert.equal(state.staff.used,12);assert.equal(state.hives.filter(h=>h.reading).length,12);
    await screen(p,'commercial-routes');
    await open(p,lab);
    const next=Date.now();state=await changed(p,()=>p.locator('[data-action=developer][data-key=step][data-value="30"]').click(),lab);
    const elapsed=Date.now()-next;assert.equal(state.day,30);assert.ok(workerCount>=2,'Large simulations should use workers');
    await p.reload();await p.locator('#yard').waitFor();
    const loaded=await record(p,lab);assert.equal(loaded.g.hives.length,1001);assert.equal(loaded.g.cash,state.cash);
    console.log('Chrome • 1,001 hives. Install and save',installed-start,'ms. 30-day step, save and UI',elapsed,'ms. 12 crew visits and drill-down passed.');
    await open(p,lab);await changed(p,async()=>{await click(p,'resetLab');await yes(p)},lab);
    assert.equal((await record(p,lab)).g.hives.length,1);await click(p,'restore','safety');await yes(p);
    await p.locator('#toast').filter({hasText:'Snapshot restored'}).waitFor();assert.equal((await record(p,lab)).g.hives.length,1001);
    await click(p,'campaign');await p.locator('.labBar').waitFor({state:'detached'});assert.deepEqual(await record(p),original);
  }
  async function boxes(p){
    await enter(p);await begin(p);
    await click(p,'section','health');await p.getByText('Room to grow',{exact:true}).click();
    let g=await changed(p,async()=>{await click(p,'care','expansion');await yes(p)});
    assert.equal(g.cash,4250);assert.equal(g.hives[0].parts.expansion.depth,'deep');
    await click(p,'section','home');await click(p,'inspect');
    await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    await p.waitForTimeout(320);await screen(p,'three-boxes');
    for(const key of ['open','box-super','tool','lift'])await click(p,'view',key);
    await p.getByText('Honey super',{exact:true}).waitFor();assert.equal(await p.locator('[data-key=cell0]').count(),0);
    g=await changed(p,()=>click(p,'view','finish'));
    assert.equal(g.hives[0].reading.central,false);assert.equal(g.milestones.brood,undefined);
    assert.match(g.hives[0].reading.text,/super only/);
    await click(p,'inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    for(const key of ['open','box-expansion','tool','lift','return','box-body','tool','lift'])await click(p,'view',key);
    g=await changed(p,()=>click(p,'view','finish'));
    assert.equal(g.milestones.brood,0);assert.deepEqual(g.hives[0].reading.layers,['expansion','body']);
    await p.reload();await p.locator('#yard').waitFor();assert.equal((await record(p)).g.hives[0].parts.expansion.width,10);
    console.log('Second deep installed. Three box views, super-only evidence, lower brood visit and saved stack passed.');
  }
  async function calendar(p){
    await enter(p);await begin(p);
    const first=await record(p);
    await p.getByText('Season calendar',{exact:true}).click();
    assert.equal(await p.locator('.dayCell').count(),30);
    await click(p,'month',1);await noOverflow(p);assert.equal(await p.locator('.dayCell').count(),31);
    await click(p,'month',-1);await click(p,'pickDay',2);
    assert.equal(await p.locator('[data-action=untilDay]').count(),1);
    await click(p,'untilDay',2);await p.locator('#confirm button[value=no]').click();
    assert.deepEqual(await record(p),first);await noOverflow(p);
    await p.locator('.monthTools').scrollIntoViewIfNeeded();await screen(p,'phone-calendar');
    const g=await changed(p,async()=>{await click(p,'untilDay',2);await yes(p)});
    assert.equal(g.day,2);assert.equal(g.lastMarket,-1);
    assert.deepEqual(await record(p,'campaign-1:safety'),first);
    await open(p,'save');
    await p.locator('select[name=speed]').selectOption('fast');
    await changed(p,()=>form(p,'settings'));
    await p.reload();await p.locator('#yard').waitFor();await open(p,'save');
    assert.equal(await p.locator('select[name=speed]').inputValue(),'fast');
    await open(p,'yard');await click(p,'run');
    await p.locator('#toast').filter({hasText:'Time stopped'}).waitFor();
    const stopped=await record(p);assert.ok(stopped.g.day>2&&stopped.g.day<=9);
    await p.waitForTimeout(650);assert.deepEqual(await record(p),stopped);
    console.log('Mobile calendar navigation, cancellation, exact day, saved speed and automatic stop passed.');
  }
  async function wildlife(p){
    await enter(p);await begin(p);await open(p,'developer');
    await changed(p,()=>click(p,'scenario','pests'),lab);
    const event=what=>changed(p,()=>p.locator('button[data-key=event][data-value='+what+']').click(),lab);
    let g=await event('fly');
    assert.equal(g.hives[0].spiderFlies,1);
    const view=key=>click(p,'view',key);
    for(const prey of ['fly','bee']){
      const before=await record(p,lab);
      await open(p,'yard');await click(p,'inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
      await view('open');await view('watch');await p.waitForTimeout(1350);
      await screen(p,'spider-rim-'+prey);
      await view(prey==='fly'?'species7':'species3');
      await p.locator('#viewTitle').filter({hasText:prey==='fly'?'Fly':'Worker honey bee'}).waitFor();
      await view('right');await view('in');await view('back');await view('replay');
      await p.waitForTimeout(6200);await screen(p,'spider-catch-'+prey);
      await view('species5');await p.getByText(/Past 30 game days here/).waitFor();
      await view(prey==='fly'?'leave':'move');
      assert.deepEqual(await record(p,lab),before);
      g=await changed(p,()=>view('finish'),lab);
      assert.equal(g.hives[0].spiderFlies,1);assert.equal(g.hives[0].spiderBees,prey==='bee'?1:0);
      if(prey==='fly'){
        await changed(p,()=>click(p,'advance',1),lab);await open(p,'developer');g=await event('bee');
      }
    }
    assert.equal(g.hives[0].spider,false);
    console.log('Spider observed two alternative prey, replays did not duplicate losses, and relocation persisted.');
  }
  async function mixed(p){
    await enter(p);await begin(p);
    const view=k=>click(p,'view',k);
    await click(p,'inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    for(const key of ['smoke','open','tool','lift'])await view(key);
    await changed(p,()=>view('finish'));
    let g;
    for(const n of [28,28,7,1,1,1,1,1])g=await changed(p,()=>click(p,'advance',n));
    assert.equal(g.day,68);assert.ok(g.hives[0].superCells[0]);
    await click(p,'inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    for(const key of ['open','box-super','tool','lift'])await view(key);
    await p.getByText(/Brood on a honey frame/).waitFor();
    await view('cell0');await screen(p,'mixed-frames');
    g=await changed(p,()=>view('finish'));assert.equal(g.hives[0].reading.upper,true);
    await open(p,'honey');await p.getByText(/The two center frames stay/).waitFor();
    await open(p,'yard');await click(p,'section','health');
    const grid=p.locator('[data-action=care][data-key=excluder]');
    if(!await grid.isVisible())await p.getByText('Room to grow',{exact:true}).click();
    g=await changed(p,()=>grid.click());assert.equal(g.hives[0].parts.excluder.depth,'grid');
    console.log('3D super brood matched the journal, protected frames and optional excluder.');
  }
  async function memory(p){
    await p.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw new Error('Storage not available in this test')}}));
    await enter(p);await p.locator('#alerts').filter({hasText:'in memory'}).waitFor();await begin(p);
    await open(p,'save');const [file]=await Promise.all([p.waitForEvent('download'),click(p,'export','campaign-1')]);
    const g=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.equal(g.cash,7900);
    console.log('With IndexedDB unavailable, playable memory-only mode and explicit export passed.');
  }
  const suite={snapshots,illustrated,specimen,layout,commercial,boxes,calendar,mixed,wildlife,memory};
  for(const [name,fn] of Object.entries(suite)){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==name)continue;
    const p=await newPage(['illustrated','layout','calendar'].includes(name));
    try{await fn(p)}catch(e){await screen(p,'failed-'+name);throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

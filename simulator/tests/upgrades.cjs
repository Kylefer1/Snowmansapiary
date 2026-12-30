// Reproduce a prior public build in a fresh, synthetic browser profile.
// The original Git commit must be available locally. Never use personal files.
const run=require('./harness.cjs');
const {record,changed}=require('./browser-utils.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const builds={
  '1.0':'0ffb24964f637221b033abf11beb8943f4b49c9a',
  '1.1':'13bf79961ef43a9c9f375922235c1da4af6ed871',
  '1.2':'c8cc464c983ab636e625e7a6cbd5bb2e74655c74',
  '1.3':'1a731c118d1cf08f6c9e583284f9d370b2a75ff6'
};
const chain=process.env.SIM_EARLIER==='chain';
const earlier=chain?'1.1':process.env.SIM_EARLIER||'1.0',first=builds[earlier];
assert.ok(first&&/^[a-f0-9]{40}$/.test(first));
run(async({newPage,screen,enter,click,begin,root})=>{
  const git=(...args)=>execFileSync('git',args,{cwd:root});
  const historical=new Map();
  function readBuild(first){
    historical.clear();
    const types={html:'text/html',js:'text/javascript',css:'text/css'};
    for(const file of git('ls-tree','--name-only',first+':simulator').toString().trim().split('\n')){
      const ext=file.split('.').pop();
      if(types[ext])historical.set('/simulator/'+file,{body:git('show',first+':simulator/'+file),contentType:types[ext]+'; charset=utf-8'});
    }
    assert.ok(historical.has('/simulator/app.js'));
  }
  readBuild(first);
  const p=await newPage(false);
  const tab=k=>click(p,'nav',k),lab='developer';
  const dev=(k,n)=>changed(p,()=>p.locator('[data-action=developer][data-key="'+k+'"]'+(n?'[data-value="'+n+'"]':'')).first().click(),lab);
  const file=async slot=>{
    const [d]=await Promise.all([p.waitForEvent('download'),click(p,'export',slot)]);
    const buffer=fs.readFileSync(await d.path());
    assert.deepEqual(JSON.parse(buffer.toString()),(await record(p,slot)).g);
    return {name:slot+'.json',mimeType:'application/json',buffer};
  };
  const restore=async(f,slot)=>{
    await tab('save');
    return changed(p,async()=>{
      await p.locator('#import').setInputFiles(f);
      await p.locator('#confirm button[value=yes]').click();
    },slot);
  };
  try{
    // Historic simulator files come from Git until the route is removed.
    // Shared assets and Games come from the target host throughout.
    const path='**/simulator/**';
    await p.route(path,r=>{
      const file=new URL(r.request().url()).pathname.replace(/\/$/,'/index.html');
      return historical.has(file)?r.fulfill(historical.get(file)):r.continue();
    });
    await p.emulateMedia({colorScheme:'light'});
    await enter(p);await p.locator('[data-theme-toggle]').click();
    await begin(p);await changed(p,()=>click(p,'advance',7));
    const career=await record(p);
    await tab('developer');await changed(p,()=>click(p,'fork'),lab);
    await dev('unlock');await dev('infinite');await dev('step',7);
    let old,middle;
    if(chain){
      old=await record(p,lab);
      readBuild(builds['1.2']);
      await p.reload();await p.locator('.labBar').waitFor();
      await tab('developer');await dev('step',7);
      assert.equal((await record(p,lab)).g.version,3);
      assert.deepEqual(await record(p,lab+':legacy'),old);
      middle=await record(p,lab);
      readBuild(builds['1.3']);
      await p.reload();await p.locator('.labBar').waitFor();
      await tab('developer');await dev('step',7);
      assert.equal((await record(p,lab)).g.version,4);
      assert.deepEqual(await record(p,lab+':legacy'),old);
      assert.deepEqual(await record(p,lab+':pre-v3'),middle);
    }
    const original=await record(p,lab);
    const initialRows=original.g.hives[0].monitor.series?.length||0;
    assert.equal(initialRows,chain?22:earlier==='1.0'?0:8);
    assert.equal(original.g.version,chain||earlier==='1.3'?4:earlier==='1.2'?3:2);
    await tab('save');const a=await file('campaign-1'),b=await file(lab);
    await p.unroute(path);
    // Losing the optional notification channel must not disable IndexedDB.
    await p.addInitScript(()=>{window.BroadcastChannel=class{constructor(){throw Error('Channel unavailable')}}});
    await p.reload();await p.locator('.labBar').waitFor();
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
    assert.deepEqual(await record(p,lab),original);assert.deepEqual(await record(p),career);
    await tab('yard');await click(p,'section','monitor');if(initialRows)await p.locator('#readingPicker').waitFor();else await p.getByText(/A new trend starts/).waitFor();
    await tab('developer');const stepped=await dev('step',7);
    assert.equal(stepped.hives[0].monitor.series.length,initialRows+7);
    assert.equal(stepped.version,5);
    assert.deepEqual(await record(p,lab+':legacy'),old||original);
    if(chain){assert.deepEqual(await record(p,lab+':pre-v3'),middle);assert.deepEqual(await record(p,lab+':pre-v4'),original)}
    await tab('save');await p.getByText('Restore a local snapshot').click();
    const [legacy]=await Promise.all([p.waitForEvent('download'),chain?click(p,'prior','4'):click(p,'legacy')]);
    assert.deepEqual(fs.readFileSync(await legacy.path()),b.buffer);
    if(chain){
      const [early]=await Promise.all([p.waitForEvent('download'),click(p,'legacy')]);
      const [prior]=await Promise.all([p.waitForEvent('download'),click(p,'prior','3')]);
      assert.deepEqual(fs.readFileSync(await early.path()),Buffer.from(JSON.stringify(old.g)));
      assert.deepEqual(fs.readFileSync(await prior.path()),Buffer.from(JSON.stringify(middle.g)));
    }
    assert.equal(stepped.day,original.g.day+7);assert.ok(stepped.infinite);
    await click(p,'campaign');await p.locator('#yard').waitFor();
    assert.deepEqual(await record(p),career);
    await tab('save');await click(p,'load','campaign-2');
    await p.locator('form[data-form=intro]').waitFor();
    const copy=await restore(a,'campaign-2');
    assert.deepEqual(copy,{...career.g,version:5,clock:copy.clock});assert.ok(copy.clock>=career.g.clock);
    const labCopy=await restore(b,lab);
    assert.deepEqual(labCopy,{...original.g,version:5,clock:labCopy.clock});
    assert.deepEqual((await record(p,'developer:safety')).g,stepped);
    assert.deepEqual(await record(p),career);
    assert.deepEqual((await record(p,'campaign-2')).g,copy);
    await p.reload();await p.locator('.labBar').waitFor();
    assert.deepEqual((await record(p,lab)).g,labCopy);
    assert.deepEqual(await record(p,lab+':legacy'),old||original);
    if(chain){assert.deepEqual(await record(p,lab+':pre-v3'),middle);assert.deepEqual(await record(p,lab+':pre-v4'),original)}
    console.log(chain?'1.1 through 1.3':earlier,'Original public campaign and developer files, in-place upgrade, manual import, theme and storage without BroadcastChannel passed.');
  }catch(e){await screen(p,'failed-upgrade');throw e}
  finally{await p.context().close()}
}).catch(e=>{console.error(e);process.exitCode=1});

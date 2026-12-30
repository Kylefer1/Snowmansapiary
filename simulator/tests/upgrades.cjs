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
// Extra locally tested builds can be replayed before they have public IDs.
// Example syntax for SIM_LOCAL_BUILDS is 1.4=<full Git SHA>,1.5=<full Git SHA>.
for(const entry of (process.env.SIM_LOCAL_BUILDS||'').split(',').filter(Boolean)){
  const match=/^(1\.\d+)=([a-f0-9]{40})$/.exec(entry);assert.ok(match);
  assert.ok(!Object.hasOwn(builds,match[1]));builds[match[1]]=match[2];
}
const chain=process.env.SIM_EARLIER==='chain';
const earlier=chain?'1.1':process.env.SIM_EARLIER||'1.0',first=builds[earlier];
assert.ok(first&&/^[a-f0-9]{40}$/.test(first));
run(async({newPage,screen,enter,click,begin,root})=>{
  const {VERSION:current}=await import('../data.js');
  const git=(...args)=>execFileSync('git',args,{cwd:root});
  const historical=new Map();
  function readBuild(first){
    historical.clear();
    const types={html:'text/html',js:'text/javascript',css:'text/css'};
    // Read only the HTML, CSS and JS for this historical stand-alone
    // build. A single batch avoids starting a process for every module.
    const rows=git('ls-tree','-z',first+':simulator').toString().split('\0');
    const files=rows.map(row=>/^100[67]\d\d blob ([0-9a-f]{40})\t([\w.-]+\.(html|css|js))$/.exec(row)).filter(Boolean);
    assert.ok(files.length);
    const stream=execFileSync('git',['cat-file','--batch'],{
      cwd:root,input:files.map(row=>row[1]+'\n').join(''),maxBuffer:32*1024*1024
    });
    let cursor=0;
    for(const [,sha,file,ext] of files){
      const end=stream.indexOf(10,cursor);assert.ok(end>cursor);
      const [id,type,size]=stream.toString('ascii',cursor,end).split(' ');
      assert.equal(id,sha);assert.equal(type,'blob');assert.ok(/^\d+$/.test(size));
      const body=stream.subarray(end+1,end+1+Number(size));
      assert.equal(body.length,Number(size));
      cursor=end+1+body.length;
      assert.equal(stream[cursor++],10);
      historical.set('/simulator/'+file,{body,contentType:types[ext]+'; charset=utf-8'});
    }
    assert.equal(cursor,stream.length);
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
    const previous=[];
    const checkPrior=async()=>{
      for(const [index,row] of previous.entries()){
        const key=index?':pre-v'+row.g.version:':legacy';
        assert.deepEqual(await record(p,lab+key),row);
      }
    };
    const labels=chain?Object.keys(builds).filter(k=>k!=='1.0'):[earlier];
    const schema=k=>Math.max(2,Number(k.split('.')[1])+1);
    for(const k of labels.slice(1)){
      previous.push(await record(p,lab));
      readBuild(builds[k]);
      await p.reload();await p.locator('.labBar').waitFor();
      await tab('developer');await dev('step',7);
      assert.equal((await record(p,lab)).g.version,schema(k));
      await checkPrior();
    }
    const original=await record(p,lab);
    const initialRows=original.g.hives[0].monitor.series?.length||0;
    assert.equal(initialRows,earlier==='1.0'?0:Math.min(31,1+labels.length*7));
    assert.equal(original.g.version,schema(labels.at(-1)));
    previous.push(original);
    await tab('save');const a=await file('campaign-1'),b=await file(lab);
    await p.unroute(path);
    // Losing the optional notification channel must not disable IndexedDB.
    await p.addInitScript(()=>{window.BroadcastChannel=class{constructor(){throw Error('Channel unavailable')}}});
    await p.reload();await p.locator('.labBar').waitFor();
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
    assert.deepEqual(await record(p,lab),original);assert.deepEqual(await record(p),career);
    await tab('yard');await click(p,'section','monitor');if(initialRows)await p.locator('#readingPicker').waitFor();else await p.getByText(/A new trend starts/).waitFor();
    await tab('developer');const stepped=await dev('step',7);
    assert.equal(stepped.hives[0].monitor.series.length,Math.min(31,initialRows+7));
    assert.equal(stepped.version,current);
    await checkPrior();
    await tab('save');await p.getByText('Restore a local snapshot').click();
    for(const [i,row] of previous.entries()){
      const [dl]=await Promise.all([p.waitForEvent('download'),i?click(p,'prior',String(row.g.version)):click(p,'legacy')]);
      assert.deepEqual(fs.readFileSync(await dl.path()),row===original?b.buffer:Buffer.from(JSON.stringify(row.g)));
    }
    assert.equal(stepped.day,original.g.day+7);assert.ok(stepped.infinite);
    await click(p,'campaign');await p.locator('#yard').waitFor();
    assert.deepEqual(await record(p),career);
    await tab('save');await click(p,'load','campaign-2');
    await p.locator('form[data-form=intro]').waitFor();
    const copy=await restore(a,'campaign-2');
    // Schema 16 adds only an explicit model and an empty forecast history to pre-weather saves.
    // Schema 23 also starts an empty supplier account. No old purchase
    // becomes a payable. Enumerate every field independently of the app.
    const defaults={climate:'prairie',outlooks:[],vendorBook:{
      stop:true,issued:0,total:0,paid:0,missed:0,revised:0,carry:[0,0,0,0],opening:0,rows:[]
    }};
    assert.deepEqual(copy,{...defaults,...career.g,version:current,clock:copy.clock});assert.ok(copy.clock>=career.g.clock);
    const labCopy=await restore(b,lab);
    assert.deepEqual(labCopy,{...defaults,...original.g,version:current,clock:labCopy.clock});
    assert.deepEqual((await record(p,'developer:safety')).g,stepped);
    assert.deepEqual(await record(p),career);
    assert.deepEqual((await record(p,'campaign-2')).g,copy);
    await p.reload();await p.locator('.labBar').waitFor();
    assert.deepEqual((await record(p,lab)).g,labCopy);
    await checkPrior();
    console.log(chain?labels.join(' to '):earlier,'Original campaign and developer files, in-place upgrade, manual import, theme and storage without BroadcastChannel passed.');
  }catch(e){await screen(p,'failed-upgrade');throw e}
  finally{await p.context().close()}
}).catch(e=>{console.error(e);process.exitCode=1});

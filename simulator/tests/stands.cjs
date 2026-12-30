const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {changed,noOverflow,record}=require('./browser-utils.cjs');
run(async({newPage,screen,enter,click,begin})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop',slot='developer';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile);
    const act=k=>click(p,'view',k),tab=k=>click(p,'nav',k);
    const ok=()=>p.locator('#confirm button[value=yes]').click();
    const select=async key=>changed(p,async()=>{
      const current=await record(p,slot);
      await click(p,'scenario',key);if(current)await ok();
    },slot);
    const model=()=>p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    const shot=async n=>{
      await p.waitForTimeout(350);await model();await noOverflow(p);
      await screen(p,kind+'-stands-'+n);
    };
    const pointer=async(x,y)=>{
      const canvas=p.locator('#inspect canvas');
      const b=await canvas.boundingBox();
      const at={position:{x:b.width*x,y:b.height*y}};
      if(mobile)await canvas.tap(at);else await canvas.click(at);
    };
    const source=async name=>{
      await tab(slot);const g=await select(name);await tab('yard');return g;
    };
    const open=async()=>{
      await click(p,'inspect');await model();await act('open');await p.waitForTimeout(530);
    };
    const finish=async()=>changed(p,()=>act('finish'),slot);
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await begin(p);const campaign=await record(p);
      const first=await source('nursery');assert.equal(first.seed,133);
      await open();await act('table');await shot('full');
      const translate=async lang=>{
        await p.locator('#apiaryLanguage').click();
        await p.waitForFunction(lang=>document.documentElement.lang===lang,lang);await noOverflow(p);
      };
      await translate('es');await p.getByText('Volver a los cabezales',{exact:true}).waitFor();
      await screen(p,kind+'-es-stands');await translate('en');
      const canvas=p.locator('#inspect canvas'),b=await canvas.boundingBox();
      await pointer(.712,.5-.111*b.width/b.height);
      await p.locator('[data-key=box-super].active').waitFor({timeout:2800});
      await shot('top');
      await act('box-body');await act('cloth');await shot('cloth');
      await act('table');await act('tool');await shot('covered');
      await act('lift');await p.locator('[data-key=cup]').filter({hasText:'Empty queen cup'}).waitFor();
      await act('cup');await act('part1');await shot('cup');
      await act('back');await act('probe');await p.waitForTimeout(110);
      await pointer(.5,.5);await p.locator('.kicker').filter({hasText:'Cell study'}).waitFor();
      await act('back');await act('probe');await act('brush');
      await p.getByText('Edges brushed',{exact:true}).first().waitFor();
      await shot('brushed');
      assert.deepEqual((await record(p,slot)).g,first);
      await act('return');const done=await finish();
      const h=done.hives[0],v=h.reading.handling;
      assert.equal(v.work.moves,2);assert.ok(v.work.fitted);
      assert.equal(v.work.cleared,1);assert.equal(v.rough,false);assert.equal(v.minutes,16);
      assert.ok(h.reading.records[0].seen&(1<<6));
      assert.equal(h.reading.records[0].cup,1);
      assert.equal(h.broodLost,0);assert.equal(done.cash,first.cash);
      await p.reload();await p.locator('#yard').waitFor();assert.deepEqual((await record(p,slot)).g,done);

      await tab(slot);
      await changed(p,()=>p.locator('[data-key=event][data-value=charged]').click(),slot);
      await tab('yard');await open();await act('tool');await act('lift');await act('cup');
      await p.locator('#viewTitle').filter({hasText:'Developing queen cell'}).waitFor();
      await shot('charged');await translate('es');
      await p.locator('#viewTitle').filter({hasText:'Celda real en desarrollo'}).waitFor();
      await p.getByText(/Hay otras causas posibles/).waitFor();
      await screen(p,kind+'-es-charged');await translate('en');await act('back');
      for(let i=0;i<6;i++)await act('study');
      await p.getByText(/Cold air is reaching/).waitFor();
      await act('press');const cold=await finish(),last=cold.hives[0].reading.handling;
      assert.equal(last.work.forced,1);assert.deepEqual(last.work.forcedParts,['frames']);assert.ok(last.rough);assert.ok(last.work.chilled);
      assert.ok(cold.hives[0].broodLost>0);
      await tab('journal');await p.getByText('Brood chilled',{exact:true}).first().scrollIntoViewIfNeeded();
      await shotJournal();
      const swarm=await source('swarm');assert.equal(swarm.hives[0].queen,'raising');
      assert.equal(swarm.hives[0].royal.kind,'swarm');
      await open();await act('tool');await act('lift');await act('cup');
      await p.locator('#viewTitle').filter({hasText:'Developing queen cell'}).waitFor();
      await shot('post-swarm');const after=await finish();
      assert.equal(after.swarms.length,1);
      assert.equal(after.hives[0].reading.records[0].cup,2);
      const change=await source('change');assert.equal(change.hives[0].royal.mother,true);
      await open();await act('tool');await act('lift');await act('cup');
      await p.locator('#viewTitle').filter({hasText:'Replacement cell'}).waitFor();
      await shot('replacement');const replaced=await finish();
      assert.equal(replaced.hives[0].reading.records[0].cup,3);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual(await record(p),campaign);
      console.log(kind+' • selected super on 3D rest, covered idle bars, brushed, identified three queen structures, recorded cold exposure and preserved campaign.');
    }catch(e){await screen(p,'failed-stands-'+kind);throw e}finally{await p.context().close()}
    async function shotJournal(){await noOverflow(p);await screen(p,kind+'-stands-visit')}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

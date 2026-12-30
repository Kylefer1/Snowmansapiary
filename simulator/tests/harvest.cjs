const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,noOverflow,changed}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,form,screen})=>{
  for(const mobile of [true,false]){
    const p=await newPage(mobile),slot='developer',size=mobile?'touch':'desktop';
    const tab=k=>click(p,'nav',k),yes=()=>p.locator('#confirm button[value=yes]').click();
    const saved=(act,k,ok=false)=>changed(p,async()=>{await click(p,act,k);if(ok)await yes()},slot);
    const reset=async()=>{
      await tab('developer');await saved('scenario','harvest',!!await record(p,slot));await tab('honey');
    };
    const crop=p.locator('form[data-form=harvest]'),quantity=crop.locator('[name=qty]'),method=crop.locator('[name=method]'),quote=crop.locator('output');
    const choose=async k=>{await method.selectOption(k);await quantity.fill('8');await noOverflow(p)};
    const take=()=>changed(p,async()=>{await form(p,'harvest');await yes()},slot);
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await begin(p);const career=await record(p);
      await reset();await choose('drain');assert.match(await quote.innerText(),/12 oz/);
      const before=await record(p,slot);await form(p,'harvest');await p.locator('#confirm button[value=no]').click();
      assert.deepEqual(await record(p,slot),before);
      await crop.scrollIntoViewIfNeeded();await screen(p,size+'-harvest-preview');
      const worn=await take();
      assert.deepEqual([worn.bulk,worn.discarded,worn.harvested,worn.cash],[116,12,128,68235]);
      await p.locator('summary').filter({hasText:'Last extraction'}).click();await p.getByText('12 oz',{exact:true}).first().waitFor();
      await choose('drain');assert.match(await quote.innerText(),/Clean/);
      const repaired=await saved('drain','restore',true);assert.equal(repaired.cash,worn.cash-1850);
      await choose('drain');assert.doesNotMatch(await quote.innerText(),/spill/);
      const tight=await take();assert.equal(tight.bulk,244);assert.equal(tight.discarded,12);
      assert.equal(tight.hives[0].drain.runs,8);
      await p.reload();await p.locator('.labBar').waitFor();assert.deepEqual((await record(p,slot)).g,tight);
      await reset();await choose('press');assert.equal(await quantity.getAttribute('max'),'8');assert.match(await quote.innerText(),/rebuild/);
      const mashed=await take();assert.equal(mashed.hives[0].parts.super.drawn,87);assert.equal(mashed.wax,6);
      await p.locator('summary').filter({hasText:'Compare extraction costs'}).click();await noOverflow(p);
      await p.getByText(/recovers its purchase cost/).scrollIntoViewIfNeeded();await screen(p,size+'-cost-table');
      await reset();await choose('hand');const spun=await take();assert.equal(spun.lastExtraction.work,3);assert.equal(spun.bulkCost,177);
      await reset();await choose('club');
      const one=await take(),label=one.tank.id;
      await p.locator('summary').filter({hasText:/Separate lots/}).click();
      await click(p,'storage','seal');await p.locator('#confirm button[value=no]').click();
      assert.deepEqual((await record(p,slot)).g,one);
      const inventory=await saved('storage','seal',true);assert.equal(inventory.vats[0].id,label);assert.equal(inventory.cash,67346);
      await method.selectOption('club');await quantity.fill('6');const second=await take();
      assert.equal(second.bulk,96);assert.equal(second.vats[0].oz,128);
      await p.locator('[data-action=storage][data-key=open]').scrollIntoViewIfNeeded();
      await noOverflow(p);await screen(p,size+'-lot-swap');
      const swap=await saved('storage','open',true);assert.equal(swap.tank.id,label);
      assert.equal(swap.bulkCost,1054);assert.equal(swap.hours,0);assert.equal(swap.cash,66328);
      assert.equal(swap.vats[0].oz,96);assert.equal(swap.vats[0].cost,1018);
      await p.reload();await p.locator('.labBar').waitFor();assert.deepEqual((await record(p,slot)).g,swap);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual(await record(p),career);
      console.log(size+' • Canceled quote, spill, seal service, clean run, press, hand extraction, sealed lot exchange, balances and isolation passed.');
    }catch(e){await screen(p,'failed-'+size+'-harvest');throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

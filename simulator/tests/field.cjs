// Exercise real map and desk controls in separate synthetic saves.
const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen})=>{
  for(const kind of ['desktop','touch']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const mobile=kind==='touch',p=await newPage(mobile);
    let slot='campaign-1';
    const press=async el=>mobile?el.tap():el.press('Enter');
    const agree=(yes=true)=>press(p.locator('#confirm button[value='+(yes?'yes':'no')+']'));
    const save=fn=>changed(p,fn,slot);
    const nav=k=>click(p,'nav',k);
    const map=async()=>{
      await press(p.locator('[data-action=landscape]'));
      await p.locator('#forageMap').waitFor();await noOverflow(p);
    };
    const center=selector=>p.locator(selector).first().evaluate(e=>e.scrollIntoView({block:'center'}));
    const shot=async(selector,label)=>{
      await center(selector);await noOverflow(p);await p.waitForTimeout(160);
      await screen(p,kind+'-forage-'+label);
    };
    const section=async sel=>{
      const el=p.locator(sel);
      if(!await el.evaluate(n=>n.parentElement.open))await press(el);
    };
    const purchase=(key,k='habitat')=>save(async()=>{await click(p,k,key);await agree()});
    const fast=n=>save(()=>click(p,'advance',String(n)));
    const trial=async k=>{
      await nav('developer');slot='developer';const old=await record(p,slot);
      const g=await save(async()=>{await click(p,'scenario',k);if(old)await agree()});
      await nav('yard');await map();return g;
    };
    const button=(key,k='patch')=>p.locator('[data-action='+k+'][data-key='+key+']');
    const choose=async(key,k='patch')=>{
      await press(button(key,k));
      await p.locator('.patchStudy[data-source='+key+']').waitFor();
      assert.equal(await button(key).getAttribute('aria-pressed'),'true');
      assert.equal(await button(key,'plantRow').getAttribute('aria-pressed'),'true');
      assert.equal(await p.locator('.fieldMark[aria-pressed=true]').count(),1);
      if(!mobile)assert.ok(await button(key,k).evaluate(e=>document.activeElement===e));
      await noOverflow(p);
    };
    const language=async lang=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(l=>document.documentElement.lang===l,lang);
      await noOverflow(p);
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
      await enter(p);await begin(p);
      const initial=await record(p);await map();
      const keys=['willow','fruit','clover','alfalfa','sunflower','goldenrod','aster'];
      assert.equal(await p.locator('.fieldMark').count(),keys.length);
      assert.equal(await p.locator('.bloomRow').count(),keys.length);
      assert.equal(await p.locator('.fieldNow details').count(),0);
      await shot('#forageMap','spring');
      for(const key of keys){
        const rect=await button(key).boundingBox();assert.ok(rect.width>=44&&rect.height>=44);
        await choose(key);await choose(key,'plantRow');
      }
      await choose('fruit');assert.match(await p.locator('.patchStudy').innerText(),/Fruit trees/);
      await p.locator('[data-theme-toggle]').click();
      assert.equal(await button('fruit').getAttribute('aria-pressed'),'true');
      await p.locator('[data-theme-toggle]').click();
      await click(p,'habitat','meadow');
      assert.match(await p.locator('#confirm').innerText(),/\$14\.50/);
      assert.match(await p.locator('#confirm').innerText(),/48 growing days/);
      await agree(false);assert.deepEqual((await record(p)).g,initial.g);
      let g=await purchase('blooms','improve');
      assert.equal(g.cash,7100);assert.equal(g.hours,4);
      g=await purchase('meadow');assert.equal(g.cash,5650);assert.equal(g.hours,1);
      assert.equal(await p.locator('#forageMap [data-bed]').count(),2);
      assert.match(await p.locator('.fieldBeds').innerText(),/Condition 100/);
      g=await purchase('water');assert.equal(g.hours,0);assert.equal(g.cash,5525);
      assert.equal(g.sites[0].field.water,10);
      await fast(28);g=await fast(28);
      assert.equal(g.sites[0].field.history.length,56);
      assert.equal(g.sites[0].field.water,0);
      assert.equal(await p.locator('.pastRow').count(),8);
      await choose('clover');
      assert.match(await p.locator('.patchStudy').innerText(),/established planting/);
      await shot('#forageMap','clover');
      await shot('.fieldHistory','journal');await language('es');
      assert.match(await p.locator('.fieldHero').innerText(),/Mapa de pecoreo/);
      assert.match(await p.locator('.fieldBeds').innerText(),/días de crecimiento/);
      assert.match(await p.locator('.fieldBeds').innerText(),/Estado/);
      assert.match(await p.locator('.fieldCalendar').innerText(),/Calendario floral/);
      await choose('sunflower','plantRow');await shot('.fieldCalendar','calendario');
      await language('en');
      await click(p,'fieldReturn');await p.locator('#yard').waitFor();
      const earned=await record(p);await p.reload();await p.locator('#yard').waitFor();
      assert.deepEqual((await record(p)).g,earned.g);
      await map();await choose('clover');assert.equal(await p.locator('.pastRow').count(),8);
      const dry=await trial('meadow');assert.equal(dry.day,127);
      const irrigated=await purchase('water');assert.equal(irrigated.cash,7775);
      await choose('sunflower');await shot('#forageMap','dry');
      g=await fast(7);assert.equal(g.sites[0].field.beds[1].growth,33);
      assert.equal(g.sites[0].field.water,3);
      await section('.fieldNow summary');await shot('.fieldNow','indices');
      for(const ask of [false,true]){
        const alert=await trial('alert'),id=alert.sites[0].field.next.id;
        assert.match(await p.locator('.fieldNeighbors').innerText(),/Crop work near flowers/);
        if(ask){const call=await purchase('call');assert.equal(call.hours,alert.hours-1);assert.equal(call.cash,alert.cash)}
        const outcome=await fast(7),f=outcome.sites[0].field;
        assert.equal(f.events.find(e=>e.id===id).k,ask?'shelter':'risk');
        assert.equal(f.loss,ask?0:1589);assert.equal(f.history.length,7);
        assert.equal(outcome.hives[0].fieldLoss||0,f.loss);
        await section('.fieldNeighbors summary');
        assert.match(await p.locator('.fieldNeighbors').innerText(),ask?/Work finished/:/Fewer returning foragers/);
        if(!ask){
          await language('es');assert.match(await p.locator('.fieldNeighbors').innerText(),/Regresan menos recolectoras/);
          await language('en');
        }
        await shot('.fieldNeighbors',ask?'coordinated':'alert');
      }
      const crop=await trial('harvest');await nav('developer');
      await save(()=>click(p,'developer','unlock'));await nav('market');
      await click(p,'pollinate');assert.match(await p.locator('#confirm').innerText(),/\$22/);
      await agree(false);assert.equal((await record(p,slot)).g.cash,crop.cash);
      let job=await save(async()=>{await click(p,'pollinate');await agree()});
      assert.equal(job.hives[0].trip,106);assert.equal(job.cash,crop.cash-2200);
      await p.getByText('Grower payment check',{exact:true}).first().waitFor();
      await fast(7);job=await fast(7);
      assert.equal(job.cash,crop.cash+9600);assert.equal(job.hives[0].trip,0);
      const ranch=await trial('commercial');await click(p,'habitat','heads');
      assert.match(await p.locator('#confirm').innerText(),/Travel included/);
      assert.match(await p.locator('#confirm').innerText(),/\$133\.94/);
      await agree(false);assert.deepEqual((await record(p,slot)).g,ranch);
      const paid=await purchase('heads');assert.equal(paid.cash,ranch.cash-13394);assert.equal(paid.hours,0);
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),earned);
      console.log(kind+' • seven patches and calendar, plots, water, history, translation, crop work, pollination, ranch travel and campaign isolation passed.');
    }catch(e){
      await screen(p,'failed-field-'+kind);
      console.log(kind,await p.locator('#toast').innerText());throw e;
    }finally{await p.context().close()}
  }
});

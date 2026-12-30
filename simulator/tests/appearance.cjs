const run=require('./harness.cjs');
const assert=require('node:assert/strict');
run(async({newPage,screen,enter,click,begin,base})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),prefix=mobile?'night-phone-':'night-';
    const check=async expected=>{
      const data=await p.evaluate(()=>({
        value:document.documentElement.dataset.theme,
        overflow:document.documentElement.scrollWidth-innerWidth,
        scheme:getComputedStyle(document.documentElement).colorScheme,
        theme:document.querySelector('meta[name=theme-color]')?.content,
        box:document.querySelector('[data-theme-toggle]').getBoundingClientRect().width
      }));
      assert.equal(data.value,expected);assert.equal(data.scheme,expected);
      assert.ok(data.overflow<=1,'Overflow at '+p.viewportSize().width+' by '+data.overflow);
      assert.equal(data.theme,expected==='dark'?'#0c201f':'#163e35');
      assert.ok(data.box>=43);
    };
    const toggle=async label=>{
      const b=p.getByRole('button',{name:label,exact:true}).first();
      if(mobile)await b.tap();else{await b.focus();await p.keyboard.press('Enter')}
    };
    try{
      await p.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
      await enter(p);await check('light');
      await p.locator('input[name=name]').fill('Evening Primrose');
      await toggle('Dark mode');await check('dark');
      assert.equal(await p.locator('input[name=name]').inputValue(),'Evening Primrose');
      await screen(p,prefix+'intro',{fullPage:true});
      await begin(p);await check('dark');await screen(p,prefix+'yard',{fullPage:true});
      const current=async()=>p.evaluate(async()=>new Promise((ok,fail)=>{
        const req=indexedDB.open('snowmans-apiary.simulator.v1');req.onsuccess=()=>{
          const db=req.result,q=db.transaction('slots').objectStore('slots').get('campaign-1');
          q.onsuccess=()=>{db.close();ok(q.result)};q.onerror=()=>fail(q.error);
        };
      }));
      const snapshot=await current();assert.equal(JSON.parse(snapshot.raw).name,'Evening Primrose');
      await toggle('Light mode');await check('light');await toggle('Dark mode');await check('dark');
      assert.deepEqual(await current(),snapshot);
      await p.reload();await p.locator('#yard').waitFor();await check('dark');assert.deepEqual(await current(),snapshot);
      await click(p,'inspect');await p.waitForFunction(()=>/3D|Illustrated/.test(document.querySelector('.modelStatus')?.textContent||''));
      for(const k of ['open','tool','lift','flip'])await click(p,'view',k);
      await p.waitForTimeout(450);await screen(p,prefix+'inspection');await check('dark');
      await click(p,'view','finish');await p.locator('#inspect').waitFor({state:'hidden'});
      for(const tab of ['journal','honey','work','market','office','developer','save']){
        await click(p,'nav',tab);
        await p.locator('.headLinks .current[data-key='+tab+'],.navTabs .on[data-key='+tab+']').first().waitFor();
        await check('dark');if(['journal','developer','honey','save'].includes(tab))await screen(p,prefix+tab);
      }
      await p.locator('main a[href="field-guide.html"]').first().click();
      await p.locator('.guide h1').waitFor();await check('dark');
      await toggle('Light mode');await check('light');
      await p.locator('header a.headLink[href="./"]').click();await p.locator('#yard').waitFor();await check('light');
      await click(p,'nav','save');await p.locator('[data-appearance-picker]').selectOption('system');
      await p.emulateMedia({colorScheme:'dark'});await p.waitForSelector('html[data-theme="dark"]');await check('dark');
      await p.emulateMedia({colorScheme:'light'});await p.waitForSelector('html[data-theme="light"]');await check('light');
      console.log(prefix+'appearance, keyboard/touch, first paint, field notes, save isolation and system colors passed.');
    }catch(e){await screen(p,prefix+'failure');throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

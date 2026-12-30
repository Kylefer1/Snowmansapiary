const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');

run(async({newPage,click,form,screen,base})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),size=mobile?'touch':'desktop';
    const toggle=async lang=>{
      const b=p.locator('#apiaryLanguage');await b.waitFor();
      if(mobile)await b.tap();else await b.press('Enter');
      await p.waitForFunction(s=>document.documentElement.lang===s,lang);
      await noOverflow(p);
    };
    const tab=k=>click(p,'nav',k),confirm=ok=>p.locator('#confirm [value='+(ok?'yes':'no')+']').click();
    const shot=async key=>{await noOverflow(p);await screen(p,size+'-es-'+key)};
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await p.goto(base+'/games.html',{waitUntil:'domcontentloaded'});
      await toggle('es');
      await p.locator('a[href*="simulator/"]').first().click();
      await p.locator('[data-form=intro]').waitFor();
      assert.equal(await p.locator('html').getAttribute('lang'),'es');
      assert.match(await p.locator('[data-action=nav][data-key=developer]').first().innerText(),/Opciones de desarrollo/);
      const draft=p.locator('[name=name]');
      await draft.fill('Weather');await toggle('en');await toggle('es');
      assert.equal(await draft.inputValue(),'Weather');
      await form(p,'intro');await click(p,'toPlot');
      await click(p,'plot','0');await p.locator('[name=prep]').selectOption('level');
      await shot('setup');assert.match(await p.locator('.lotPreview').innerText(),/izquierdo/);
      const bought=await changed(p,()=>form(p,'purchase'));assert.equal(bought.name,'Weather');assert.equal(bought.cash,7600);
      assert.equal(await p.locator('.previewNote [data-player-copy]').innerText(),'Weather');
      await click(p,'section','site');await p.locator('summary').filter({hasText:/nivel de burbuja/}).click();
      await click(p,'centerLevel','flat');await form(p,'levelStand');
      assert.match(await p.locator('#question').innerText(),/Ajustar la base/);
      await p.locator('#confirm #apiaryLanguage').waitFor();await toggle('en');await toggle('es');
      await shot('dialog');await confirm(false);assert.deepEqual((await record(p)).g,bought);
      await tab('work');await click(p,'section','parts');
      const order=p.locator('form[data-form=orderPart]'),title=order.locator('output');
      await order.locator('[name=depth]').selectOption('shallow');
      await order.locator('[name=wood]').selectOption('cypress');await order.locator('[name=finish]').check();
      await order.locator('[name=foundation]').selectOption('guide');
      const quote=await title.innerText();assert.match(quote,/Alza baja/);assert.match(quote,/Ciprés con acabado/);
      assert.match(quote,/con envío/);assert.match(quote,/sin lámina/);assert.doesNotMatch(quote,/Expected|delay|Starter guide/);
      await toggle('en');assert.match(await title.innerText(),/Shallow/);
      await toggle('es');assert.equal(await title.innerText(),quote);
      assert.equal(await order.locator('[name=wood]').inputValue(),'cypress');
      await order.scrollIntoViewIfNeeded();await shot('order');
      await form(p,'orderPart');await shot('offer');assert.match(await p.locator('#confirm').innerText(),/Incluye .*envío/);await confirm(false);assert.deepEqual((await record(p)).g,bought);
      await tab('developer');
      await changed(p,()=>click(p,'scenario','harvest'),'developer');await tab('honey');
      const crop=p.locator('[data-form=harvest]'),output=crop.locator('output');
      await crop.locator('[name=method]').selectOption('drain');await crop.locator('[name=qty]').fill('8');
      assert.match(await output.innerText(),/12 oz/);assert.match(await output.innerText(),/juntas desgastadas/);
      assert.doesNotMatch(await output.innerText(),/seals|spill|retain|store|hour|Take/);
      await crop.scrollIntoViewIfNeeded();await shot('crop');
      const comparison=p.locator('details').filter({has:p.locator('summary').filter({hasText:'Comparar costos'})}).last();
      assert.doesNotMatch(await comparison.textContent(),/cleanup|sieve|Recovery|power included|comb|collection module/);
      const pressed=await changed(p,async()=>{await form(p,'harvest');await confirm(true)},'developer');
      assert.equal(pressed.discarded,12);assert.equal(pressed.bulk,116);
      await p.reload();await p.locator('.labBar').waitFor();
      assert.equal(await p.locator('html').getAttribute('lang'),'es');
      await click(p,'campaign');await p.locator('#yard').waitFor();
      await click(p,'inspect');await p.locator('#inspect #apiaryLanguage').waitFor();
      await click(p,'view','open');await click(p,'view','tool');await click(p,'view','lift');
      await p.locator('#viewTitle').filter({hasText:/cara A/i}).waitFor();
      await toggle('en');assert.match(await p.locator('#viewTitle').innerText(),/face A/i);
      await toggle('es');assert.match(await p.locator('#viewTitle').innerText(),/cara A/i);
      await shot('comb');assert.deepEqual((await record(p)).g,bought);
      await changed(p,()=>click(p,'view','finish'));
      await p.locator('footer a[href*="field-guide"]').first().click();await p.waitForURL('**/field-guide.html*');
      await p.getByText('Planifica el terreno',{exact:true}).waitFor();await p.getByText('Compara métodos de cosecha',{exact:true}).waitFor();
      await p.getByText('¿Falló el pronóstico?',{exact:true}).waitFor();
      await p.getByText('El cuadro en tus manos',{exact:true}).waitFor();
      assert.equal(await p.locator('html').getAttribute('lang'),'es');await noOverflow(p);
      await toggle('en');
      console.log(size+' • Spanish Games entry, user name, quote, theme, confirmations, harvest, camera, notes and campaign isolation passed.');
    }catch(e){await screen(p,'failed-'+size+'-language');throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

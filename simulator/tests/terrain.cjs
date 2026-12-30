const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
const run=require('./harness.cjs');

run(async({newPage,enter,click,form,screen})=>{
  for(const mobile of [true,false]){
    const p=await newPage(mobile),size=mobile?'touch':'desktop';
    const select=(k,v)=>p.locator('[name='+k+']').selectOption(v);
    const fold=label=>p.locator('summary').filter({hasText:label}).first().click();
    const confirm=ok=>p.locator('#confirm button[value='+(ok?'yes':'no')+']').click();
    const site=()=>click(p,'section','site');
    const tap=async(k,v)=>{
      const el=p.locator('[data-action='+k+'][data-key="'+v+'"]').first();
      if(mobile)await el.tap();else await el.press('Enter');
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await form(p,'intro');await click(p,'toPlot');
      await noOverflow(p);await tap('plot','0');
      const lot=p.locator('.lotPreview');
      assert.match(await lot.innerText(),/1\.8° left low/);
      assert.match(await lot.innerText(),/1\.1° rear low/);
      await select('plot','2');assert.match(await lot.innerText(),/Water nearby/);
      await tap('plot','0');await select('prep','drains');await noOverflow(p);
      assert.match(await p.locator('form[data-form=purchase]').innerText(),/Cash left\s+\$62\b/);
      await screen(p,size+'-lawn-plan',{fullPage:true});
      const yard=await changed(p,()=>form(p,'purchase'));
      assert.deepEqual([yard.cash,yard.hours,yard.hives[0].plot,yard.sites[0].improved.gravel],[6200,1,0,1]);
      await changed(p,()=>click(p,'advance','1'));await site();await fold('Move within');
      const before=await record(p);
      assert.ok(await p.locator('[data-action=shift][data-key="0"]').isDisabled());
      await tap('shift','2');await confirm(false);assert.deepEqual(await record(p),before);
      const next=await changed(p,async()=>{await tap('shift','2');await confirm(true)});
      assert.equal(next.hives[0].plot,2);assert.equal(next.cash,5400);assert.equal(next.hours,7);
      await fold('spirit level');const level=p.locator('[data-form=levelStand]');
      await level.scrollIntoViewIfNeeded();await noOverflow(p);
      const slider=level.locator('[name=cross]'),pitch=level.locator('[name=pitch]');
      await slider.press('ArrowLeft');assert.equal(await slider.inputValue(),'11');
      assert.equal(await slider.getAttribute('aria-valuetext'),'1.1° right low');
      await tap('centerLevel','flat');assert.deepEqual([await slider.inputValue(),await pitch.inputValue()],['0','0']);
      await tap('centerLevel','fall');
      assert.equal(await pitch.getAttribute('aria-valuetext'),'0.5° front low');
      await screen(p,size+'-spirit-level');
      await form(p,'levelStand');await confirm(false);assert.deepEqual((await record(p)).g,next);
      const paid=await changed(p,async()=>{await form(p,'levelStand');await confirm(true)});
      assert.deepEqual([paid.cash,paid.hours,paid.hives[0].tilt,paid.hives[0].pitch],[5100,5,0,.5]);
      await p.reload();await site();await noOverflow(p);
      assert.match(await p.locator('.workspace').innerText(),/0\.5° front low/);
      assert.deepEqual((await record(p)).g,paid);
      await screen(p,size+'-terrain',{fullPage:true});
      console.log(size+' • Lot survey, grade, funded installation, relocation, native sliders, cancel, ledger and reload passed.');
    }catch(e){await screen(p,'failed-'+size+'-terrain');throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

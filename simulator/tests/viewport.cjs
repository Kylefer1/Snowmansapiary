const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {changed,noOverflow,record}=require('./browser-utils.cjs');

// Change orientation with a living view open. An internal scrolling tray
// is OK. A lost model or controls hidden under the language switch aren't.
run(async({newPage,enter,begin,screen,click})=>{
  const p=await newPage(true),act=k=>click(p,'view',k);
  const change=async lang=>{
    await p.locator('#apiaryLanguage').tap();
    await p.waitForFunction(l=>document.documentElement.lang===l,lang);
  };
  const inspect=async name=>{
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const metrics=await p.evaluate(()=>{
      const el=sel=>document.querySelector(sel),rect=sel=>el(sel).getBoundingClientRect();
      const all=['.visitHead','.stage','.visitPanel','.visitHead .close','#apiaryLanguage','.orbit'];
      const visible=all.every(k=>{
        const r=rect(k);
        return r.width>0&&r.height>0&&r.left>=-.5&&r.right<=innerWidth+.5&&r.top>=-.5&&r.bottom<=innerHeight+.5;
      });
      const language=rect('#apiaryLanguage'),close=rect('.visitHead .close');
      const headerGap=Math.max(close.left-language.right,language.left-close.right,close.top-language.bottom,language.top-close.bottom);
      const tray=el('.visitPanel'),model=rect('.stage'),bar=rect('.orbit'),dlg=el('#inspect');
      return {visible,headerGap,overflow:tray.scrollWidth-tray.clientWidth,hidden:dlg.scrollHeight-dlg.clientHeight,
        modelWidth:Math.round(model.width),modelHeight:Math.round(model.height),trayHeight:tray.clientHeight,
        orbit:bar.right<=model.right+1&&bar.left>=model.left-1,scrollTop:dlg.scrollTop};
    });
    await noOverflow(p);
    const msg=name+' '+JSON.stringify(metrics);
    assert.ok(metrics.visible&&metrics.headerGap>=0&&metrics.overflow<=1&&metrics.orbit,msg);
    assert.ok(metrics.hidden<=1&&metrics.scrollTop===0&&metrics.trayHeight>=120&&metrics.modelHeight>=164,msg);
    await screen(p,'tray-'+name);
  };
  const sizes=[[320,568],[360,740],[390,844],[430,932],[667,375],[844,390],[760,1024],[761,1024],[768,1024],[820,1180],[821,1180],[1024,768]];
  try{
    await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
    await enter(p);await begin(p);const campaign=await record(p);
    await click(p,'inspect');await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor();
    for(const k of ['open','tool','lift','species3','part3'])await act(k);
    await change('es');
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      await p.locator('.lensNote').scrollIntoViewIfNeeded();
      await inspect(width+'-es');
      await p.locator('[data-key=part2]').tap();
      await p.locator('.studyPin').waitFor();
      assert.match(await p.locator('.lensNote').innerText(),/Pares de alas/);
      await p.locator('[data-key=part3]').tap();
    }
    await change('en');await act('back');await act('probe');
    for(const [width,height] of sizes.slice(0,6)){
      await p.setViewportSize({width,height});
      await p.locator('#viewNote').scrollIntoViewIfNeeded();await inspect(width+'-en');
    }
    await p.setViewportSize({width:390,height:844});
    assert.deepEqual(await record(p),campaign);
    const done=await changed(p,()=>p.locator('.visitHead button.close').tap());
    assert.equal(done.hives[0].reading.handling.frames,1);
    assert.equal(done.hives[0].reading.records.length,1);
    console.log('Portrait, tablet and landscape at twelve sizes kept tray, lens and close targets available. One saved inspection.');
  }catch(e){await screen(p,'failed-tray');throw e}
  finally{await p.context().close()}
}).catch(e=>{console.error(e);process.exitCode=1});

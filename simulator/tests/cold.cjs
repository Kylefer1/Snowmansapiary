// Delay only the simulator's lazy scene module in a new profile. A blocked
// network must leave a way out, and a late reply must not replace a visit.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {changed,record,noOverflow}=require('./browser-utils.cjs');

run(async({newPage,enter,begin,click,screen})=>{
  for(const mode of ['close','immediate','timeout','slow']){
    const p=await newPage(mode==='immediate'||mode==='slow');
    let allow,responded;
    const block=new Promise(r=>allow=r),response=new Promise(r=>responded=r);
    const view=k=>click(p,'view',k);
    const modal=p.locator('dialog#inspect'),stage=modal.locator('.stage');
    const button=k=>modal.locator('[data-action=view][data-key="'+k+'"]');
    try{
      await p.route(/\/simulator\/view3d\.js(?:\?.*)?$/,async route=>{
        await block;
        try{await route.continue()}finally{responded()}
      });
      await enter(p);await begin(p);const prior=await record(p);
      await click(p,'inspect');await button('flatNow').waitFor();
      assert.equal(await stage.getAttribute('aria-busy'),'true');
      assert.equal(await button('open').count(),0);
      assert.ok(!await modal.locator('.orbit').isVisible());
      assert.ok(await button('finish').isEnabled());await noOverflow(p);
      if(mode==='close'){
        await p.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
        allow();await response;await p.waitForTimeout(300);
        assert.equal(await modal.locator('canvas').count(),0);assert.deepEqual(await record(p),prior);
      }else{
        if(mode==='immediate'){
          await screen(p,'delayed-model');await button('flatNow').tap();
        }else if(mode==='slow')allow();
        const ready=button('open');await ready.waitFor({timeout:14000});
        assert.ok(!await stage.getAttribute('aria-busy'));
        assert.ok(await modal.locator('.orbit').isVisible());
        assert.match(await modal.locator('.modelStatus').innerText(),mode==='slow'?/3D/:/Illustrated/);
        await ready.click();await view('tool');await view('lift');await view('flip');
        allow();await response;await p.waitForTimeout(650);
        assert.match(await modal.locator('#viewTitle').innerText(),/face B/);
        assert.match(await modal.locator('.modelStatus').innerText(),mode==='slow'?/3D/:/Illustrated/);
        const result=await changed(p,()=>view('finish'));
        assert.equal(result.hives[0].inspections,prior.g.hives[0].inspections+1);
        assert.ok(result.hives[0].reading.handling.minutes<=45);
        assert.equal(result.hours,prior.g.hours-1);assert.equal(result.cash,prior.g.cash);
      }
      console.log(mode+' • Cold inspection, safe loading and no duplicate visit passed.');
    }catch(e){await screen(p,'failed-cold-'+mode);throw e}finally{allow();await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

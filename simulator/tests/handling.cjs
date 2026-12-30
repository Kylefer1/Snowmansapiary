const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');

run(async({newPage,enter,begin,click,screen,form})=>{
  for(const mode of ['desktop','touch','illustrated']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==mode)continue;
    const mobile=mode!=='desktop',flat=mode==='illustrated',p=await newPage(mobile);
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark',reducedMotion:flat?'reduce':'no-preference'});
      await enter(p);await begin(p);
      if(flat){
        await click(p,'nav','save');
        await p.locator('select[name=quality]').selectOption('flat');
        await changed(p,()=>form(p,'settings'));await click(p,'nav','yard');
      }
      const start=await record(p),action=k=>click(p,'view',k);
      await click(p,'inspect');
      await p.locator('.modelStatus').filter({hasText:flat?'Illustrated':'3D'}).waitFor();
      await action('smoke');await p.locator('.smokerInfo').filter({hasText:'Drifting'}).waitFor();
      await action('open');await p.waitForTimeout(690);await action('tool');
      const grip=p.locator('button.grip');await grip.waitFor();await noOverflow(p);
      await p.waitForTimeout(280);await screen(p,mode+'-grip');
      const frame=()=>p.locator('#viewTitle').filter({hasText:'Frame 5 • face A'}).waitFor();
      const center=async()=>{const b=await grip.boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}};
      if(flat){
        await grip.focus();await p.keyboard.press('Enter');
      }else if(mobile){
        const input=await p.context().newCDPSession(p);
        const emit=(type,points)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points});
        const {x,y}=await center();
        await emit('touchStart',[{x,y}]);
        for(let i=1;i<=6;i++)await emit('touchMove',[{x,y:y-17*i}]);
        await p.locator('.grip.ready').waitFor();await screen(p,'touch-grip-raised');
        await emit('touchEnd',[]);await input.detach();
      }else{
        const {x,y}=await center();
        await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-22);
        await p.mouse.up();await p.locator('#viewNote').filter({hasText:'Drag farther'}).waitFor();
        assert.deepEqual(await record(p),start);
        await p.waitForTimeout(300);await p.mouse.move(x,y);await p.mouse.down();
        await p.mouse.move(x,y-84,{steps:6});await p.waitForTimeout(280);await screen(p,'desktop-partial-lift');
        await p.mouse.move(x,y-135,{steps:3});await p.locator('.grip.ready').waitFor();await p.mouse.up();
      }
      await frame();await p.waitForTimeout(700);
      await p.locator('.modelStatus').filter({hasText:flat?'Illustrated':'3D'}).waitFor();
      await action('species3');await action('back');await action('flip');await action('return');
      await p.waitForTimeout(570);await action('frame3');await action('tool');
      if(mobile)await grip.tap();else await grip.click();
      await p.getByRole('heading',{name:'Frame 3 • face A'}).waitFor();
      for(let i=0;i<4;i++)await action('study');
      await p.locator('.smokerInfo').filter({hasText:'Dispersed'}).waitFor();
      await p.locator('.visitHead button[data-key=finish]').focus();
      const g=await changed(p,()=>p.keyboard.press('Enter'));
      assert.equal(g.fuel,start.g.fuel-1);assert.equal(g.hives[0].inspections,1);
      const v=g.hives[0].history[0].handling;assert.equal(v.frames,2);assert.equal(v.smoke,1);assert.ok(v.smokeAge>24);
      assert.deepEqual(g.hives[0].history[0].faces,['5-0','5-1','3-0']);assert.equal(v.rough,false);
      await p.reload();await p.locator('#yard').waitFor();await click(p,'nav','journal');
      await p.getByText(/2 lifts.*careful.*smoke/).first().waitFor();await noOverflow(p);
      console.log(mode+' • lift, rotation, return, smoke, one visit and journal passed.');
    }catch(e){await screen(p,'failed-'+mode+'-lift');throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

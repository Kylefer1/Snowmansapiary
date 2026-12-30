// The same colony can wait, settle, or be lost. All clicks start at Games.
const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen,form})=>{
  for(const kind of ['desktop','touch']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const mobile=kind==='touch',p=await newPage(mobile);
    let slot='campaign-1';
    const press=el=>mobile?el.tap():el.press('Enter');
    const agree=(yes=true)=>press(p.locator('#confirm button[value='+(yes?'yes':'no')+']'));
    const save=fn=>changed(p,fn,slot);
    const nav=k=>click(p,'nav',k);
    const phase=k=>p.locator('#scoutStage[data-phase='+k+']').waitFor();
    const shoot=async(sel,k)=>{
      await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));
      await noOverflow(p);await p.waitForTimeout(180);await screen(p,kind+'-swarm-'+k);
    };
    const fast=n=>save(()=>click(p,'advance',String(n)));
    const trial=async k=>{
      await nav('developer');slot='developer';const old=await record(p,slot);
      const g=await save(async()=>{await click(p,'scenario',k);if(old)await agree()});
      await nav('yard');return g;
    };
    const open=async()=>{
      await press(p.locator('.scoutTag'));
      await p.locator('#scoutStage').waitFor();await noOverflow(p);
    };
    const language=async lang=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(l=>document.documentElement.lang===l,lang);
      await noOverflow(p);
    };
    const button=(k,key)=>p.locator('[data-action='+k+']'+(key===undefined?'':'[data-key="'+key+'"]'));
    const pick=async(k,i)=>{
      const el=button(k,i),rect=await el.boundingBox();assert.ok(rect.width>=44&&rect.height>=44);
      await press(el);
      await p.locator('#scoutStage[data-picked="'+i+'"]').waitFor();
      assert.equal(await button('routePin',i).getAttribute('aria-pressed'),'true');
      assert.equal(await button('scoutPick',i).getAttribute('aria-pressed'),'true');
      assert.equal(await p.locator('.scoutPin.chosen').count(),1);
      if(!mobile)assert.ok(await el.evaluate(e=>document.activeElement===e));
      await noOverflow(p);
    };
    const picture=async()=>p.locator('#scoutCanvas').evaluate(c=>c.toDataURL());
    const visitAgain=async()=>{
      await p.reload();await p.locator('[data-action=campaign]').first().waitFor();
      await nav('yard');await open();
    };
    const saved=async()=>record(p,slot);
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'no-preference'});
      await enter(p);await begin(p);
      const earned=await record(p);
      const a=await trial('scouts'),s=a.swarms[0];
      assert.equal(a.day,44);assert.equal(s.honey,17);
      await shoot('#yard','trellis');await open();await phase('explore');
      await shoot('#scoutStage','routes');
      assert.equal(await p.locator('.scoutPin').count(),3);
      for(let i=0;i<3;i++){
        await pick('routePin',i);
        await pick('scoutPick',(i+1)%3);
      }
      const motion=await button('scoutPause').count();
      if(motion){
        const before=await picture();await p.waitForTimeout(250);assert.notEqual(before===await picture(),true);
        await press(button('scoutPause'));
        const still=await picture();await p.waitForTimeout(300);assert.equal(still===await picture(),true);
        await pick('routePin',1);assert.equal(await button('scoutPause').getAttribute('aria-pressed'),'true');
        assert.equal(still===await picture(),false);
        await press(button('scoutPause'));
      }
      assert.deepEqual((await saved()).g,a);
      let g=await fast(1);await phase('rally');
      assert.deepEqual(g.swarms[0].search.interest,[40,19,13]);
      await visitAgain();await phase('rally');
      assert.deepEqual((await saved()).g,g);
      g=await fast(1);await phase('warm');
      assert.equal(g.swarms[0].search.winner,0);assert.equal(g.swarms[0].honey,13);
      await pick('routePin',0);
      await p.locator('[data-theme-toggle]').click();await phase('warm');
      assert.equal(await button('scoutPick',0).getAttribute('aria-pressed'),'true');
      await p.locator('[data-theme-toggle]').click();await language('es');
      const panel=p.locator('.swarmDesk');
      for(const msg of ['Hueco del álamo','Enrejado del jardín','Preparándose para volar','Sauce del arroyo'])assert.ok((await panel.textContent()).includes(msg),msg);
      await shoot('#scoutStage','preparacion');await language('en');
      await press(button('swarmWidth',8));assert.equal(await button('swarmWidth',8).getAttribute('aria-pressed'),'true');
      await shoot('.swarmChoices','decision');
      await press(button('assistCatch'));assert.match(await p.locator('#confirm').innerText(),/\$9/);
      await agree(false);assert.deepEqual((await saved()).g,g);
      g=await save(async()=>{await press(button('assistCatch'));await agree()});
      assert.equal(g.cash,7000);assert.equal(g.hours,9);assert.equal(g.gear.spare,0);assert.equal(g.swarms.length,0);
      const received=g.hives[1],move=g.swarmBook[0];
      assert.equal(received.width,8);assert.deepEqual(received.adult,s.adult);
      assert.equal(received.honey,13);assert.equal(move.carried,17);assert.equal(move.consumed,4);
      assert.equal(received.arrival.from,s.id);assert.equal(move.result,'housed');assert.equal(move.id,s.id);
      await shoot('.arrivalNote','check');
      await press(button('scouts'));await phase('installed');await shoot('#scoutStage','stand');
      await click(p,'scoutBack');
      g=await save(()=>press(button('settleCluster')));
      assert.equal(g.hours,8);assert.equal(g.hives[1].arrival.checked,true);
      assert.equal(await button('settleCluster').count(),0);
      g=await fast(7);assert.equal(g.swarmBook[0].result,'stayed');
      assert.equal(g.swarmBook[0].resolved,50);assert.equal(g.ledger.filter(x=>x.text==='Swarm helper').length,1);
      await nav('journal');await shoot('.swarmHistory','book');
      await language('es');assert.match(await p.locator('.swarmHistory').innerText(),/Diario de enjambres/);await language('en');
      await press(p.locator('.swarmHistory [data-action=scouts]'));await phase('installed');
      await pick('routePin',2);assert.deepEqual((await saved()).g,g);
      await trial('scouts');await open();g=await fast(7);
      assert.equal(g.swarmBook[0].result,'gone');assert.equal(g.swarmBook[0].winner,0);
      assert.equal(g.gear.spare,1);assert.equal(g.departed,move.count);
      await phase('airborne');await shoot('#scoutStage','flight');
      if(motion)await press(button('scoutReplay'));
      await shoot('#scoutStage','replay');assert.deepEqual((await saved()).g,g);
      const unsafe=await trial('high');await open();await phase('explore');
      assert.equal(await button('catch').count(),0);assert.equal(await button('assistCatch').count(),0);
      assert.match(await panel.innerText(),/Beyond safe reach/);await shoot('#scoutStage','fence');
      await press(button('leaveCluster'));await agree(false);assert.deepEqual((await saved()).g,unsafe);
      g=await save(async()=>{await press(button('leaveCluster'));await agree()});
      assert.equal(g.cash,unsafe.cash);assert.equal(g.swarmBook[0].result,'passed');
      assert.deepEqual(g.gear,unsafe.gear);assert.equal(g.swarmBook[0].id,unsafe.swarms[0].id);
      await phase('airborne');await p.reload();await nav('journal');
      await press(p.locator('.swarmHistory [data-action=scouts]'));await phase('airborne');
      assert.deepEqual((await saved()).g,g);
      await trial('swarm');await open();await fast(1);await fast(1);
      g=await save(()=>press(button('catch')));
      assert.equal(g.swarms[0].attempted,true);assert.equal(g.gear.spare,1);
      assert.equal(g.cash,7900);assert.equal(await button('catch').count(),0);
      await open();await phase('airborne');assert.equal(await button('assistCatch').count(),0);
      g=await fast(1);assert.equal(g.swarmBook[0].result,'missed');assert.equal(g.hives.length,1);
      await trial('commercial');await nav('developer');
      const dev=(k,v)=>save(()=>p.locator('button[data-action=developer][data-key="'+k+'"]'+(v?'[data-value="'+v+'"]':'')).first().click());
      await dev('unlock');const ranch=await dev('event','swarm');await nav('yard');
      await open();await press(button('assistCatch'));
      assert.match(await p.locator('#confirm').innerText(),/\$26\.94/);
      assert.match(await p.locator('#confirm').innerText(),/Travel included/);
      await agree(false);assert.deepEqual((await saved()).g,ranch);
      g=await save(async()=>{await press(button('assistCatch'));await agree()});
      assert.equal(g.cash,ranch.cash-2694);assert.equal(g.routes.range,g.day);assert.equal(g.hours,ranch.hours-3);
      if(g.hives.length===202){
        const check=await save(()=>press(button('settleCluster')));
        assert.equal(check.cash,g.cash);assert.equal(check.hours,g.hours-1);
      }
      await trial('commercial');await nav('developer');
      const start=await dev('unlock');await nav('yard');await click(p,'section','map');
      await language('es');await press(button('nuc'));
      assert.match(await p.locator('#confirm').innerText(),/Instalar este núcleo/);
      assert.match(await p.locator('#confirm').innerText(),/\$182\.94/);
      await agree(false);assert.deepEqual((await saved()).g,start);await language('en');
      g=await save(async()=>{await press(button('nuc'));await agree()});
      assert.equal(g.hives.length,202);assert.equal(g.cash,start.cash-18294);
      assert.equal(g.hours,start.hours-4);assert.equal(g.gear.spare,start.gear.spare-1);
      await click(p,'section','map');await press(button('nuc'));
      assert.match(await p.locator('#confirm').innerText(),/\$165/);await agree(false);
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),earned);
      console.log(kind+' • trellis, scout routes, saved trajectory, theme, translation, width, helper, journal, no catch, no access, failure, paid trip and campaign isolation passed. Motion '+!!motion);
    }catch(e){
      await screen(p,'failed-swarm-'+kind);
      console.log(kind,(await p.locator('#toast').innerText()).slice(0,240));throw e;
    }finally{await p.context().close()}
  }
  if(!process.env.SIM_CASE){
    const p=await newPage(true),now=Date.UTC(2027,3,1),day=86400000;
    const save=(k,id)=>changed(p,()=>click(p,k,id));
    const menu=title=>p.locator('summary').filter({hasText:title}).first().click();
    const back=async n=>{
      await p.clock.setFixedTime(now+n*day);await p.reload();await p.locator('#yard').waitFor();
      return (await record(p)).g;
    };
    try{
      await p.clock.setFixedTime(now);await enter(p);await menu('More campaign settings');
      await p.locator('input[name=seed]').fill('4');
      await form(p,'intro');await click(p,'offer','patched');await click(p,'toPlot');await form(p,'purchase');
      await p.locator('#yard').waitFor();
      await click(p,'section','map');await menu('Neighborhood swarm reports');
      await save('swarmWatch');await save('buy','net');await save('buy','spare');
      await click(p,'nav','save');await menu('Vacation at sightings');
      let g=await save('pauseOnSwarm');assert.equal(g.pauseOnSwarm,true);
      g=await save('mode','calendar');assert.equal(g.mode,'calendar');assert.equal(g.day,0);
      g=await back(41);assert.equal(g.day,29);assert.equal(g.paused,true);
      const visitor=g.swarms[0];assert.equal(visitor.visitor,true);
      await p.locator('.returnNote').waitFor();
      assert.equal(await p.locator('#toast.on').count(),0);
      await screen(p,'touch-swarm-vacation');
      const held=await back(300);assert.equal(held.day,29);assert.deepEqual(held.swarms,[visitor]);
      await p.locator('.returnNote [data-action=returnScout]').tap();await noOverflow(p);
      await p.locator('#scoutStage').waitFor();assert.equal(await p.locator('.returnNote').count(),0);
      assert.equal(await p.locator('.swarmTrail details').count(),0);
      assert.doesNotMatch(await p.locator('.swarmDesk').innerText(),/Testing indices|Original food|Food used/);
      await save('pause');
      const resumed=await back(301);assert.equal(resumed.day,30);assert.equal(resumed.swarms[0].search.round,3);
      assert.deepEqual((await back(301)).swarms,resumed.swarms);
      console.log('Optional real-time pause held a guest through day 300 of an absence. Only one day passed after resuming. No developer indices in the campaign.');
    }catch(e){await screen(p,'failed-swarm-vacation');throw e}
    finally{await p.context().close()}
  }
});

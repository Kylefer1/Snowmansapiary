// Exercise both renderers through Games using disposable browser contexts.
const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,form,screen})=>{
  for(const kind of ['desktop','touch','illustrated']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const mobile=kind!=='desktop',flat=kind==='illustrated',p=await newPage(mobile);
    const show=async (renderer=flat?'flat':'three')=>{
      await p.locator('#gateStage').scrollIntoViewIfNeeded();
      await p.locator('#gateStage[data-renderer='+renderer+']').waitFor();
      await noOverflow(p);
    };
    const press=el=>mobile?el.tap():el.press('Enter');
    const nav=k=>click(p,'nav',k),camera=k=>click(p,'camera',k);
    const canvas=p.locator('#gateLens'),stage=p.locator('#gateStage');
    const cue=k=>p.locator('.gateSigns [data-key='+k+']');
    const focus=async()=>{await stage.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(160)};
    const shot=async name=>{await focus();await noOverflow(p);await screen(p,kind+'-gate-'+name)};
    const width=()=>p.locator('.gateScale i').evaluate(e=>parseFloat(e.style.width));
    const pause=p.locator('[data-action=camera][data-key=pause]');
    let slot='campaign-1';
    const save=fn=>changed(p,fn,slot);
    const agree=(yes=true)=>press(p.locator('#confirm button[value='+(yes?'yes':'no')+']'));
    const watch=async()=>{await press(p.locator('[data-action=watch]').first());await show()};
    const simulate=async k=>{
      await nav('developer');slot='developer';
      const old=await record(p,slot);
      const g=await save(async()=>{await click(p,'scenario',k);if(old)await agree()});
      await nav('yard');return g;
    };
    const shields=async()=>{
      const el=p.locator('.guardTools summary');
      if(!await el.evaluate(n=>n.parentElement.open))await press(el);
    };
    const purchase=k=>save(async()=>{await click(p,'outside',k);await agree()});
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
      if(flat)await p.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(k,...a){return k.startsWith('webgl')?null:get.call(this,k,...a)};
      });
      await enter(p);await begin(p);
      const initial=await record(p);
      await watch();
      assert.equal(await pause.getAttribute('aria-pressed'),mobile?'true':'false');
      if(!mobile)await camera('pause');
      const start=await width();
      await canvas.press('ArrowRight');await canvas.press('ArrowUp');await canvas.press('=');
      await p.waitForFunction(prev=>parseFloat(document.querySelector('.gateScale i').style.width)!==prev,start);
      await canvas.press('Home');
      await p.waitForFunction(prev=>parseFloat(document.querySelector('.gateScale i').style.width)===prev,start);
      const lesson=p.locator('.gateDesk summary');await press(lesson);
      for(const mode of ['quiet','struggle','rush','fan','circuit']){
        await press(p.locator('.gateDesk details [data-key='+mode+']'));
        assert.equal(await stage.getAttribute('data-pattern'),mode);
        assert.ok(await p.locator('.gateDemo').isVisible());
        assert.equal(await p.locator('[data-action=outside][data-key=record]').count(),0);
        assert.ok(await cue(mode).isVisible());
        if(['struggle','fan'].includes(mode))await shot(mode);
      }
      await press(p.locator('#gateReadout [data-key=today]'));
      assert.equal(await pause.getAttribute('aria-pressed'),'true');
      assert.deepEqual(await record(p),initial);
      const logged=await save(()=>click(p,'outside','record'));await show();
      assert.equal(logged.hives[0].wild.observed.length,1);
      assert.equal(logged.hives[0].reading,null);assert.equal(logged.hives[0].inspections,0);
      assert.equal(logged.hours,initial.g.hours);assert.equal(logged.cash,initial.g.cash);
      assert.equal(logged.hives[0].stress,initial.g.hives[0].stress);
      assert.ok(await p.locator('[data-action=outside][data-key=record]').isDisabled());
      await nav('journal');await p.locator('summary').filter({hasText:/Landing board/}).waitFor();
      await p.reload();await p.locator('#yard').waitFor();
      assert.deepEqual((await record(p)).g,logged);
      const earned=await record(p);
      const bird=await simulate('gate');assert.equal(bird.day,73);await watch();
      await press(cue('bird'));await p.locator('.gateBird').waitFor();
      assert.match(await p.locator('.gateDesk .reading').innerText(),/forked tail/);
      await shot('bird');await click(p,'gateTo','home');
      const trial=await simulate('wasps');assert.equal(trial.day,137);await watch();
      await focus();if(!mobile)await camera('pause');
      const pin=p.locator('#gateTargets [data-key=wasp]');
      if(!await pin.isVisible()){await camera('reset');await focus()}
      await pin.waitFor();
      assert.ok((await pin.boundingBox()).width>=44);await shot('wasps');
      await press(pin);await p.locator('.gateSigns [data-key=wasp][aria-pressed=true]').waitFor();
      assert.match(await p.locator('.gateDesk .reading').innerText(),/narrow waist/);
      assert.equal(await pause.getAttribute('aria-pressed'),'true');
      await shot('yellowjacket');
      await press(p.locator('#apiaryLanguage'));
      await p.waitForFunction(()=>document.documentElement.lang==='es');
      assert.match(await p.locator('.gateDesk .reading').innerText(),/cintura estrecha/);
      assert.match(await p.locator('.gateDesk .kicker').innerText(),/tabla de vuelo/i);
      assert.match(await p.locator('.guardTools').innerText(),/malla antipillaje/i);
      await shot('avispas');
      await press(p.locator('#apiaryLanguage'));
      await p.waitForFunction(()=>document.documentElement.lang==='en');
      // A translated panel or an offscreen lens can redraw on the next
      // visible frame. Read and compare only the repainted entrance.
      await show();await focus();
      const keep=await width();
      const units=await p.locator('.gateScale span').innerText();
      const restored=async()=>{
        await focus();
        await p.waitForFunction(([width,text])=>{
          const stage=document.querySelector('#gateStage');
          return stage.dataset.specimen===''&&parseFloat(stage.querySelector('.gateScale i').style.width)===width&&
            stage.querySelector('.gateScale span').innerText===text;
        },[keep,units],{timeout:5000});
        assert.equal(await width(),keep);
      };
      // The same 15 features are reachable without hitting a tiny moving animal.
      const lens=k=>press(p.locator('[data-action=fieldLens][data-key='+k+']'));
      const aligned=async i=>{
        await stage.scrollIntoViewIfNeeded();
        await p.waitForFunction(key=>{
          const box=document.getElementById('gateStage').getBoundingClientRect();
          const btn=document.querySelector('#gateTargets .highlight');
          if(!btn||btn.dataset.key!==String(key))return false;
          const pin=btn.getBoundingClientRect();
          return pin.width>=44&&Math.abs(pin.x+pin.width/2-box.x-box.width/2)<2&&
            Math.abs(pin.y+pin.height/2-box.y-box.height/2)<2;
        },i);
      };
      for(const [key,n] of [['wasp',5],['ant',4],['worker',6]]){
        await lens(key);await show();
        assert.equal(await stage.getAttribute('data-specimen'),key);
        assert.equal(await p.locator('.gateSigns [data-action=visitorPart]').count(),n);
        assert.match(await p.locator('.gateSpecies').innerText(),/mm/);
        assert.ok(await pause.isHidden());
        await shot('lens-'+key);
        const firstPin=p.locator('#gateTargets [data-action=visitorPart]:visible').first();
        const index=Number(await firstPin.getAttribute('data-key'));
        await press(firstPin);await aligned(index);
        await canvas.press('ArrowRight');await canvas.press('ArrowUp');
        await canvas.press('=');await aligned(index);
        await canvas.press('Home');
        assert.equal(await p.locator('#gateTargets .highlight').count(),0);
        for(let i=0;i<n;i++){
          const part=p.locator('.gateSigns [data-key="'+i+'"]');
          await press(part);await aligned(i);
          assert.equal(await part.getAttribute('aria-pressed'),'true');
          assert.equal(await p.locator('.gateTitle').innerText(),await p.locator('#gateReadout .reading h3').innerText());
          if(key==='ant'&&i===1){
            await press(p.locator('#apiaryLanguage'));
            await p.waitForFunction(()=>document.documentElement.lang==='es');
            await p.locator('.gateTitle').filter({hasText:/Nudo de la cintura/i}).waitFor();
            assert.match(await p.locator('.gateDesk .reading').innerText(),/hormigas/);
            assert.match(await canvas.getAttribute('aria-label'),/Gira el insecto/);
            await aligned(i);await shot('hormiga');
            await press(p.locator('#apiaryLanguage'));
            await p.waitForFunction(()=>document.documentElement.lang==='en');
            await p.locator('.gateTitle').filter({hasText:/Waist node/i}).waitFor();
          }
        }
        if(key==='wasp'){
          await lens('worker');assert.match(await p.locator('.gateSpecies').innerText(),/Worker honey bee/);
          await canvas.press('Escape');
        }else{
          await lens('whole');assert.equal(await p.locator('#gateTargets .highlight').count(),0);
          await lens('back');
        }
        await restored();
        assert.equal(await stage.getAttribute('data-specimen'),'');
        assert.equal(await cue('wasp').getAttribute('aria-pressed'),'true');
        assert.equal(await pause.getAttribute('aria-pressed'),'true');
      }
      assert.deepEqual((await record(p,slot)).g,trial);
      await p.locator('[data-theme-toggle]').click();await show();await restored();
      assert.equal(await cue('wasp').getAttribute('aria-pressed'),'true');
      await p.locator('[data-theme-toggle]').click();await show();
      await press(cue('ant'));await shot('ants');
      assert.match(await p.locator('.gateDesk .reading').innerText(),/Spilled food/);
      if(!mobile){
        await focus();
        const rect=await canvas.boundingBox();
        await p.mouse.move(rect.x+44,rect.y+82);await p.mouse.down();
        await p.mouse.move(rect.x+142,rect.y+126,{steps:6});await p.mouse.up();
        const scale=await width();
        await p.mouse.wheel(0,-145);
        await p.waitForFunction(old=>parseFloat(document.querySelector('.gateScale i').style.width)!==old,scale);
        // A real renderer reset must leave the clue, location and buttons intact.
        await canvas.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
        await show('flat');assert.equal(await cue('ant').getAttribute('aria-pressed'),'true');
        await shot('context-loss');
      }
      assert.deepEqual((await record(p,slot)).g,trial);
      await camera('reset');await shields();
      await click(p,'outside','shield');await agree(false);
      assert.deepEqual((await record(p,slot)).g,trial);
      const fitted=await purchase('shield');assert.equal(fitted.cash,7050);
      assert.equal(fitted.hours,5);assert.equal(fitted.hives[0].wild.shield,100);
      await show();await shot('shield');
      const small=await save(()=>click(p,'care','reduce'));assert.ok(small.hives[0].reduced);
      await show();await shot('reduced');
      await click(p,'gateTo','health');await p.locator('[data-action=care][data-key=open]').waitFor();
      const tracks=await simulate('tracks');assert.equal(tracks.day,245);await watch();
      await shields();assert.equal(await p.locator('[data-key=guard][data-action=outside]').count(),0);
      await press(cue('mouse'));await shot('mouse');await press(cue('skunk'));await shot('tracks');
      const clear=await purchase('support');assert.equal(clear.cash,6950);await show();
      await shields();const safe=await purchase('guard');assert.equal(safe.cash,6450);
      assert.equal(safe.hives[0].parts.guard.condition,100);assert.equal(safe.hives[0].wild.mouse,0);
      const rem=await simulate('commercial');
      await click(p,'watch');await agree(false);assert.deepEqual((await record(p,slot)).g,rem);
      const paid=await save(async()=>{await click(p,'watch');await agree()});await show();
      assert.equal(paid.cash,rem.cash-1794);assert.equal(paid.hours,rem.hours-2);
      await click(p,'gateTo','home');await watch();
      assert.deepEqual((await record(p,slot)).g,paid);
      await save(()=>click(p,'advance','1'));await p.locator('[data-action=watch]').waitFor();
      assert.equal(await p.locator('#gateStage').count(),0);
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),earned);
      await nav('save');await p.selectOption('[name=quality]','flat');await changed(p,()=>form(p,'settings'));
      await nav('yard');await click(p,'watch');await show('flat');
      assert.ok(await p.locator('[data-key=record][data-action=outside]').isDisabled());
      console.log(kind+' • entrance, pause, projection, practice, live watch, 15 anatomy features, visitors, barriers, travel and isolated saves passed.');
    }catch(e){
      await screen(p,'failed-gate-'+kind);console.log('Screen '+kind+' • '+await p.locator('#toast').innerText());throw e;
    }finally{await p.context().close()}
  }
});

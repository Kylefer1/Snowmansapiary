const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {changed,noOverflow,record}=require('./browser-utils.cjs');

run(async({newPage,enter,begin,click,screen})=>{
  for(const kind of ['desktop','touch','illustrated']){
    if(process.env.SIM_CASE&&kind!==process.env.SIM_CASE)continue;
    const mobile=kind!=='desktop',flat=kind==='illustrated',p=await newPage(mobile);
    const view=k=>click(p,'view',k),model=p.locator('.modelStatus');
    const active=()=>model.filter({hasText:flat?'Illustrated':'3D'}).waitFor({timeout:4500});
    const shot=async name=>{
      await active();await noOverflow(p);await p.waitForTimeout(270);
      await screen(p,kind+'-study-'+name);
    };
    const translate=async lang=>{
      await p.locator('#apiaryLanguage').click();
      await p.waitForFunction(lang=>document.documentElement.lang===lang,lang);
      await noOverflow(p);
    };
    const inspect=async()=>{
      await click(p,'inspect');await active();
      await view('open');await view('tool');await view('lift');await p.waitForTimeout(540);
    };
    const point=async n=>{
      await view('part'+n);
      await p.locator('.lensNote').waitFor();
      if(!flat){
        await p.locator('.studyPin').waitFor({timeout:2300});
        const a=await p.locator('.stage').boundingBox(),b=await p.locator('.studyPin').boundingBox();
        assert.ok(Math.abs(a.x+a.width/2-b.x-b.width/2)<3);
        assert.ok(Math.abs(a.y+a.height/2-b.y-b.height/2)<3);
      }
      await active();
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      if(flat){
        await p.emulateMedia({reducedMotion:'reduce'});
        await p.addInitScript(()=>{
          const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(type,...a){return type.startsWith('webgl')?null:get.call(this,type,...a)};
        });
      }
      await enter(p);await begin(p);
      const first=await record(p);await inspect();
      const title=p.locator('#viewTitle');
      const time=await p.locator('#elapsed').innerText();
      await shot('brood-frame');
      await view('in');await view('right');await p.waitForTimeout(190);
      const ruler=await p.locator('.ruler').evaluate(r=>r.style.width);
      await view('species8');await title.filter({hasText:'Drone honey bee'}).waitFor();
      await point(0);await shot('drone');
      const pinBox=flat?null:await p.locator('.studyPin').boundingBox();
      await translate('es');
      await p.locator('#viewTitle').filter({hasText:'Zángano'}).waitFor();
      assert.match(await p.locator('.lensNote').innerText(),/Ojos unidos/);
      if(!flat)assert.deepEqual(await p.locator('.studyPin').boundingBox(),pinBox);
      await screen(p,kind+'-es-drone');await translate('en');
      await p.keyboard.press('Escape');await title.filter({hasText:'face A'}).waitFor();
      await p.waitForTimeout(95);assert.equal(await p.locator('.ruler').evaluate(r=>r.style.width),ruler);
      await view('species3');await point(3);await shot('pollen-basket');
      await view('reset');assert.equal(await p.locator('.lensNote').count(),0);await view('back');
      await view('species4');await point(5);await shot('queen');await view('back');
      for(const n of [0,1,2,3,4,5]){
        await view('cell'+n);await p.locator('[data-key=back]').waitFor();
        assert.equal(await p.locator('.ageStrip').count(),n<3?1:0);
        await shot('cell'+n);
        if(n===2){
          for(const age of [0,1,2,4,3]){
            await view('age'+age);await active();
            assert.equal(await p.locator('[data-key=age'+age+']').getAttribute('aria-pressed'),'true');
          }
          await view('right');await view('in');await shot('pupa');
          await translate('es');
          await p.locator('.ageStrip').filter({hasText:'Día 16'}).waitFor();
          assert.match(await p.locator('.ageStrip').innerText(),/Los ojos se oscurecen/);
          assert.equal(await p.locator('[data-key=age3]').getAttribute('aria-pressed'),'true');
          await screen(p,kind+'-es-pupa');await translate('en');
        }
        await view('back');
      }
      assert.equal(await p.locator('#elapsed').innerText(),time);
      assert.deepEqual(await record(p),first,'A reference view must not spend hours or change the save.');
      await view('flip');await view('flip');await view('return');
      await view('box-super');await view('tool');await view('lift');
      assert.equal(await p.locator('[data-key=cell0]').count(),0);
      await view('cell5');await view('back');
      const done=await changed(p,()=>view('finish'));
      const visit=done.hives[0].reading;
      assert.equal(visit.records.length,3);
      assert.deepEqual(visit.records.map(r=>[r.layer,r.frame,r.side]),[['body',5,0],['body',5,1],['super',5,0]]);
      assert.ok(visit.records[0].seen&(1<<8));assert.equal(visit.records[2].types,32);
      assert.equal(visit.handling.frames,2);assert.equal(visit.handling.minutes,17);
      assert.ok(visit.eggs);assert.equal(done.day,0);
      await p.reload();await p.locator('#yard').waitFor();assert.deepEqual((await record(p)).g,done);
      await click(p,'nav','journal');
      await p.locator('.faceReport').first().scrollIntoViewIfNeeded();
      await p.locator('.faceReport summary').first().click();await noOverflow(p);
      await screen(p,kind+'-study-notebook');
      assert.match(await p.locator('.faceReport').first().innerText(),/Drone honey bee/);
      await translate('es');const face=await p.locator('.faceReport').first().innerText();
      assert.match(face,/Cuadros observados/i);assert.match(face,/Zángano/i);
      assert.match(await p.locator('.sketch figcaption').first().innerText(),/Cámara inferior 5A/i);
      assert.doesNotMatch(face,/honey bee|Capped brood|Cell types/i);
      await screen(p,kind+'-es-notebook');await translate('en');
      console.log(kind+' • worker lesson, six cell types, anatomy, return scale, same frame in two boxes and journal after reload passed.');
    }catch(e){await screen(p,'failed-study-'+kind);throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

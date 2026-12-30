const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,noOverflow,changed}=require('./browser-utils.cjs');

run(async({newPage,enter,begin,click,screen})=>{
  for(const mobile of [true,false]){
    const kind=mobile?'touch':'desktop',slot='developer';
    if(process.env.SIM_CASE&&kind!==process.env.SIM_CASE)continue;
    const p=await newPage(mobile);
    const view=k=>click(p,'view',k),tab=k=>click(p,'nav',k);
    const model=()=>p.locator('.modelStatus').filter({hasText:'3D'}).waitFor({timeout:3700});
    const stabilized=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const shot=async n=>{
      await stabilized();await model();await noOverflow(p);
      await screen(p,kind+'-pins-'+n);
    };
    const elapsed=()=>p.locator('#elapsed').innerText();
    const scale=()=>p.locator('.ruler').evaluate(el=>[el.style.width,el.innerText]);
    const study=async(index,labels,photo,exit='back')=>{
      const title=await p.locator('#viewTitle').innerText(),clock=await elapsed(),ruler=await scale();
      await view('species'+index);
      for(const [i,label] of labels.entries()){
        await view('part'+i);
        await p.locator('.lensNote strong').filter({hasText:label}).waitFor();
        await p.locator('.studyPin').waitFor({timeout:2200});
        await stabilized();await model();
        const d=await p.evaluate(()=>{
          const center=sel=>{const b=document.querySelector(sel).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]};
          const a=center('.stage'),b=center('.studyPin');
          return Math.hypot(a[0]-b[0],a[1]-b[1]);
        });
        assert.ok(d<3,'The pin for '+label+' drifted by '+d+'px');
        if(i===photo)await shot(index+'-'+i);
      }
      await view('right');await view('in');await stabilized();await model();
      if(exit==='Escape')await p.keyboard.press('Escape');else await view(exit);
      await stabilized();assert.equal(await elapsed(),clock);assert.equal(await p.locator('#viewTitle').innerText(),title);
      assert.deepEqual(await scale(),ruler,'The magnification changed on return');
    };
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await begin(p);const normal=await record(p);
      await tab(slot);await changed(p,()=>click(p,'scenario','pests'),slot);
      const g=await changed(p,()=>p.locator('[data-key=event][data-value=fly]').click(),slot);
      await tab('yard');await click(p,'inspect');await model();await view('open');await view('watch');
      await stabilized();await study(7,['Eye','One wing pair','Six legs'],1);
      await study(5,['Front eyes','Palps','Walking legs'],0,'leave');
      await view('watch');await view('tool');await view('lift');await p.waitForTimeout(630);
      await view('in');await view('right');await shot('before');
      await study(0,['Shield','Legs','Hairs'],1,'Escape');
      await study(1,['Antennae','Wing covers','Legs'],0);
      await study(2,['Head','True legs','Prolegs'],2);
      await study(3,['Compound eye','Antenna','Wing pairs','Pollen basket','Thorax','Abdomen'],2);
      await study(4,['Compound eye','Antenna','Wing pairs','Hind leg','Thorax','Long abdomen'],5);
      await study(8,['Meeting eyes','Antenna','Wing pairs','Hind leg','Thorax','Blunt abdomen'],0);
      await shot('after');assert.deepEqual((await record(p,slot)).g,g);
      const done=await changed(p,()=>view('finish'),slot),h=done.hives[0];
      assert.equal(h.reading.records[0].seen,287);
      assert.equal(h.spiderFlies,1);assert.equal(h.spiderBees,0);assert.ok(h.spider);
      await click(p,'campaign');await p.locator('#yard').waitFor();assert.deepEqual(await record(p),normal);
      console.log(kind+' • 33 anatomical markers on 8 models held focus. Ruler, visitor counts, visit clock and normal save passed.');
    }catch(e){await screen(p,'failed-pins-'+kind);throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

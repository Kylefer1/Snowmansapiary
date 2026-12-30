// Separate notebook trials through the Games card. Saved campaigns stay untouched.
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
    const shoot=async(sel,k)=>{
      await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));
      await noOverflow(p);await p.waitForTimeout(180);await screen(p,kind+'-queen-'+k);
    };
    const fast=n=>save(()=>click(p,'advance',String(n)));
    const trial=async k=>{
      await nav('developer');slot='developer';const old=await record(p,slot);
      const g=await save(async()=>{await click(p,'scenario',k);if(old)await agree()});
      await nav('yard');return g;
    };
    const open=async()=>{
      await press(p.locator('[data-action=queenDesk]').first());
      await p.locator('#qPlate').waitFor();await noOverflow(p);
    };
    const pick=k=>press(p.locator('.qStudy [data-action=qPick][data-key='+k+']'));
    const button=(k,key)=>p.locator('[data-action='+k+']'+(key===undefined?'':'[data-key="'+key+'"]'));
    const language=async lang=>{
      await press(p.locator('#apiaryLanguage'));await p.waitForFunction(l=>document.documentElement.lang===l,lang);
      await noOverflow(p);
    };
    const saved=async()=>record(p,slot);
    const see=k=>press(p.locator('#inspect [data-key="'+k+'"]').first());
    const face=(i,side)=>p.locator('#viewTitle').filter({hasText:'Frame '+i+' • face '+side}).waitFor();
    const lift=async()=>{
      await press(button('inspect'));
      await p.waitForFunction(()=>/3D|Illustrated/.test(document.querySelector('.modelStatus')?.textContent||''));
      await see('open');await see('tool');await see('lift');await face(5,'A');
    };
    const finish=async()=>{
      const result=await save(()=>see('finish'));await p.locator('#inspect').waitFor({state:'hidden'});return result;
    };
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:'no-preference'});
      await enter(p);await begin(p);
      const earned=await record(p);
      await open();
      const desk=p.locator('.qDesk'),plate=p.locator('#qPlate');
      const range=p.locator('#qRange');
      const at=async(n,q,w,d)=>{
        assert.equal(await range.inputValue(),String(n));
        assert.deepEqual(await p.locator('.qPhases div[data-phase] strong').allTextContents(),[q,w,d]);
        assert.equal(await p.locator('.qDays .primary').count(),[0,3,8,9,16,21,24].includes(n)?1:0);
        assert.ok(await p.locator('#qIllustration svg').evaluate(el=>!/(NaN|undefined|Infinity)/.test(el.outerHTML)));
      };
      const pupa='Pupa under cap',out='Emerged',larva='Open larva',sealed='Prepupa';
      await at(16,out,pupa,pupa);
      assert.equal(await p.locator('.qDebug').count(),0);
      await shoot('#qRange','calendar');
      await range.focus();await p.keyboard.press('Home');await at(0,'Egg','Egg','Egg');
      await press(button('qStep',-1));await at(0,'Egg','Egg','Egg');
      await press(button('qDay',3));await at(3,larva,larva,larva);
      await press(button('qDay',8));await at(8,sealed,larva,larva);
      assert.match(await plate.innerText(),/day 8.+day 9/);await shoot('#qPlate','capping');
      await press(button('qStep',1));await at(9,sealed,sealed,larva);
      await range.focus();await p.keyboard.press('ArrowRight');await at(10,pupa,sealed,sealed);
      assert.ok(await range.evaluate(el=>document.activeElement===el));
      await range.fill('11');await at(11,pupa,pupa,sealed);await shoot('#qPlate','contrast');
      await range.fill('14');await at(14,pupa,pupa,pupa);
      await press(button('qDay',21));await at(21,out,out,pupa);
      await press(button('qDay',24));await at(24,out,out,out);await shoot('#qPlate','adults');
      await range.focus();await p.keyboard.press('End');await press(button('qStep',1));await at(28,out,out,out);
      for(const [key,word] of [['cup','unused'],['edge','lower bar'],['emergency','young female'],['change','daughter']]){
        await pick(key);
        const active=p.locator('.qStudy [aria-pressed=true]');
        assert.equal(await active.getAttribute('data-key'),key);
        if(!mobile)assert.ok(await active.evaluate(e=>document.activeElement===e));
        assert.ok((await plate.innerText()).includes(word));
        assert.equal(await p.locator('svg.queenPlate').count(),1);await shoot('#qPlate',key);
      }
      await pick('clock');await at(28,out,out,out);await press(button('qDay',9));
      await language('es');
      await desk.filter({hasText:'Cuaderno de la reina'}).waitFor();
      assert.match(await plate.innerText(),/día 9/);await pick('change');
      assert.match(await plate.innerText(),/La hija/);await shoot('#qPlate','es');
      await pick('clock');
      if(mobile){
        await p.setViewportSize({width:320,height:750});await noOverflow(p);await shoot('#qPlate','small');
        await p.setViewportSize({width:390,height:844});
      }
      await language('en');await at(9,sealed,sealed,larva);
      for(const sel of ['.qStudy button','.qDesk [data-action=eggCheck]']){
        const controls=p.locator(sel);
        for(const el of await controls.all()){
          const r=await el.boundingBox();assert.ok(r.width>=44&&r.height>=44);
        }
      }
      const [source]=await Promise.all([p.context().waitForEvent('page'),p.locator('.qSource').click()]);
      await source.waitForURL('**/field-guide.html#queens');await source.waitForLoadState();
      const article=source.locator('#queens');
      assert.match(await article.innerText(),/five to eight days/);
      assert.equal(await article.locator('a[href^="https://"]').count(),12);
      await noOverflow(source);await screen(source,kind+'-queen-reading');
      await source.locator('#apiaryLanguage').click();
      await article.filter({hasText:'Dos maneras de contar'}).waitFor();await noOverflow(source);
      await source.locator('#apiaryLanguage').click();await article.filter({hasText:'Two ways of counting'}).waitFor();
      await source.close();await p.waitForFunction(()=>document.documentElement.lang==='en');
      assert.deepEqual(await record(p),earned);
      const planned=await save(()=>press(button('eggCheck',7)));
      assert.equal(planned.hives[0].eggCheck.due,7);assert.equal(planned.hives[0].inspections,0);
      assert.equal(planned.cash,7900);assert.equal(planned.hours,earned.g.hours);
      await p.reload();await p.locator('#yard').waitFor();await open();
      assert.match(await desk.innerText(),/Queen notebook review/);
      await save(()=>press(button('eggCheck',0)));
      const base=await record(p);assert.equal(base.g.hives[0].eggCheck,undefined);
      await trial('change');await open();
      await save(()=>press(button('eggCheck',14)));
      await lift();await see('cup');
      assert.match(await p.locator('#inspect').innerText(),/sudden queen loss or quiet replacement/);
      await see('back');await see('flip');await face(5,'B');
      assert.equal(await p.locator('#inspect [data-key=cup]').count(),0);
      const first=await finish();
      assert.equal(first.hives[0].reading.cell,3);assert.equal(first.hives[0].reading.uneven,true);
      await fast(7);const second=await fast(7);
      assert.equal(second.hives[0].royal.mother,true);assert.equal(second.hives[0].royal.step,'virgin');
      await lift();await see('species4');await see('back');await face(5,'A');await see('return');
      await see('frame6');await see('tool');await see('lift');await face(6,'A');
      await see('flip');await face(6,'B');await see('species4');await see('back');
      const third=await finish();
      assert.equal(third.hives[0].eggCheck,undefined);
      const records=third.hives[0].reading.records;
      assert.deepEqual(records.filter(x=>x.seen&16).map(r=>[r.frame,r.side]),[[5,0],[6,1]]);
      await p.locator('.qEvidence').filter({hasText:'two faces'}).waitFor();
      await shoot('.qEvidence','coexistence');
      const fourth=await fast(7);
      assert.equal(fourth.milestones.queen,64);assert.ok(fourth.hives[0].family.first);
      console.log(kind,'mother passed');
      const start=await trial('rescue');await open();
      const already=await saved();
      await press(button('giveBrood'));await agree(false);assert.deepEqual(await saved(),already);
      await language('es');await press(button('giveBrood'));
      const bill=await p.locator('#confirm').innerText();
      assert.match(bill,/Intercambiar un cuadro de cría/);assert.match(bill,/muestras|muestreo/);
      assert.match(bill,/\$6\.25/);assert.match(bill,/3 h/);
      await agree(false);await language('en');assert.deepEqual(await saved(),already);
      const a=await save(async()=>{await press(button('giveBrood'));await agree()});
      const h=a.hives[1],d=a.hives[0];
      assert.equal(a.hours,7);assert.equal(a.cash,6675);assert.equal(a.cash,start.cash-625);
      assert.equal(h.royal.kind,'gift');assert.equal(d.broodOut,1843);assert.equal(h.broodIn,d.broodOut);
      const eggs=g=>g.hives.flatMap(x=>x.eggs).reduce((a,x)=>a+x,0);
      assert.equal(eggs(a)+1,eggs(start));
      for(let i=0;i<2;i++){
        assert.deepEqual(a.hives[i].adult,start.hives[i].adult);
        assert.deepEqual(a.hives[i].parts,start.hives[i].parts);
        assert.equal(a.hives[i].sample.used,true);
      }
      assert.equal(await button('giveBrood').count(),0);
      await lift();const b=await finish();
      assert.equal(b.hives[1].reading.transferred,true);
      const info=p.locator('.qEvidence');
      assert.match(await info.innerText(),/unreliable evidence/);
      await press(info.locator('summary'));await shoot('.qEvidence','gift');
      await press(info.locator('[data-key=emergency]').first());
      assert.match(await plate.innerText(),/young female/);
      await press(info.locator('[data-key=change]').first());
      assert.match(await plate.innerText(),/daughter/);
      await language('es');assert.match(await info.innerText(),/prueba fiable/);
      await shoot('.qEvidence','es-gift');await language('en');
      await press(p.locator('.qDebug summary'));await shoot('.qDebug','hidden');
      assert.match(await p.locator('.qDebug').innerText(),/1843/);
      const backup=await saved();await p.reload();
      await p.locator('[data-action=campaign]').first().waitFor();await nav('yard');await open();
      assert.deepEqual((await saved()).g,backup.g);
      await fast(7);await fast(7);await fast(7);const c=await fast(1);
      assert.equal(c.milestones.queen,76);assert.ok(c.hives[1].eggs[0]>0);
      assert.equal(c.ledger.filter(r=>r.text==='Brood frame exchange').length,1);
      assert.match(await info.innerText(),/unreliable evidence/);
      await lift();const after=await finish();assert.ok(after.hives[1].reading.eggs);
      assert.equal(after.hives[1].reading.transferred,undefined);
      assert.doesNotMatch(await info.innerText(),/unreliable evidence/);
      await shoot('.qEvidence','laying');
      await trial('flight');await open();await fast(7);const missed=await fast(7);
      assert.equal(missed.hives[0].queen,'absent');assert.equal(missed.milestones.queen,undefined);
      const firstFlight=await trial('flight');await nav('developer');
      const devForm=k=>p.locator('form[data-form=developer]').filter({has:p.locator('input[type=hidden][value="'+k+'"]')});
      const weather=devForm('weather');await weather.locator('[name=value]').selectOption('sun');
      await save(()=>press(weather.locator('button[type=submit]')));
      await nav('yard');await open();await fast(7);const calm=await fast(7);
      assert.equal(calm.seed,firstFlight.seed);assert.equal(calm.day,missed.day);
      assert.equal(calm.hives[0].queen,'laying');assert.ok(calm.milestones.queen);
      const trialRecord=await trial('spring');await nav('developer');
      const condition=devForm('queenCondition');
      await press(p.locator('summary').filter({hasText:'Test an aging queen'}));
      await condition.locator('[name=value]').fill('910');await condition.locator('[name=wear]').fill('53');
      const old=await save(()=>press(condition.locator('button[type=submit]')));
      assert.equal(old.hives[0].queenAge,910);assert.equal(old.hives[0].decline,.53);
      assert.equal(old.cash,trialRecord.cash);
      const event=key=>save(()=>press(p.locator('button[data-action=developer][data-value="'+key+'"]')));
      const underway=await event('change');assert.ok(underway.hives[0].royal.mother);
      const missing=await event('orphan');assert.equal(missing.hives[0].royal.mother,false);
      assert.equal(missing.hives[0].royal.id,underway.hives[0].royal.id);
      await nav('yard');await open();
      await press(p.locator('summary').filter({hasText:'Introduce a mated queen'}));
      await press(button('requeen','local'));assert.match(await p.locator('#confirm').innerText(),/\$42/);
      await agree(false);assert.deepEqual((await saved()).g,missing);
      const arrival=await save(async()=>{await press(button('requeen','local'));await agree()});
      assert.equal(arrival.cash,missing.cash-4200);assert.equal(arrival.hours,missing.hours-2);
      assert.equal(arrival.hives[0].line.key,'local');assert.equal(arrival.hives[0].royal,undefined);
      await press(button('scoutBack'));await p.locator('#yard').waitFor();
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual(await record(p),base);
      console.log(kind+' • aging, two sightings, donated eggs, reassessment, breeder, weather, keyboard, guides and campaign isolation passed.');
    }catch(e){
      await screen(p,kind+'-queen-error').catch(()=>{});
      throw e;
    }finally{await p.context().close()}
  }
});

// A fresh browser profile per quality. No local play sessions are touched.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {changed,noOverflow,record}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,click,screen})=>{
  for(const kind of ['desktop','touch','illustrated']){
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const mobile=kind!=='desktop',flat=kind==='illustrated',p=await newPage(mobile),lab='developer';
    const read=()=>record(p,lab),save=fn=>changed(p,fn,lab),nav=k=>click(p,'nav',k);
    const tap=async x=>{await x.waitFor({state:'visible'});if(mobile)await x.tap();else await x.press('Enter')};
    const pick=k=>p.locator('#inspect button[data-key="'+k+'"]:not(.spot)').first();
    const view=k=>tap(pick(k)),canvas=p.locator('#inspect canvas'),stage=p.locator('#inspect .stage');
    const mode=p.locator('#inspect .modelStatus').filter({hasText:flat?/Illustrated|Ilustrada/:'3D'});
    const freeze=async i=>{
      await view('freeze'+i);
      await p.locator('.rimClue').waitFor();
      assert.equal(await pick('freeze'+i).getAttribute('aria-pressed'),'true');
      await p.waitForTimeout(200);
    };
    const shot=async suffix=>{
      await mode.waitFor({timeout:3000});await noOverflow(p);
      assert.equal(await p.locator('#toast.warning.on').count(),0,await p.locator('#toast').textContent());
      await p.waitForTimeout(205);
      const spill=await p.locator('#inspect').evaluate(el=>[el,...el.querySelectorAll('.visitPanel,.lensParts,.rimStudy,.rimSteps,.lidCounts,.lidList,button')].filter(b=>b.clientWidth&&b.scrollWidth>b.clientWidth+2).map(b=>b.className||b.id));
      assert.deepEqual(spill,[]);await screen(p,kind+'-jump-'+suffix);
    };
    const lang=async code=>{await tap(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,code)};
    const event=k=>save(()=>p.locator('button[data-key=event][data-value='+k+']').click());
    const open=async()=>{
      await nav('yard');await click(p,'inspect');await mode.waitFor();
      await view('open');await p.waitForTimeout(500);
    };
    const finish=()=>save(()=>view('finish'));
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:mobile?'reduce':'no-preference'});
      if(flat)await p.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:get.call(this,type,...args)};
      });
      await enter(p);await begin(p);const earned=await record(p);
      await nav('developer');const start=await save(()=>click(p,'scenario','jumper'));
      assert.equal(start.hives[0].spiderFlies,1);
      const before=await read();await open();
      const time=await p.locator('#elapsed').innerText();
      await p.evaluate(()=>{
        window.inspectionWarnings=[];
        const t=document.getElementById('toast');
        new MutationObserver(()=>{if(t.classList.contains('warning'))inspectionWarnings.push(t.textContent)})
          .observe(t,{attributes:true,childList:true});
      });
      await view('watch');await p.locator('.rimStudy').waitFor();
      assert.equal(await p.locator('.rimStudy [data-key^=freeze]').count(),6);
      if(mobile)assert.equal(await pick('holdRim').count(),0);
      else{
        await view('holdRim');assert.match(await pick('holdRim').innerText(),/Continue/);
        await view('holdRim');assert.match(await pick('holdRim').innerText(),/Pause/);
      }
      for(const i of [0,1,2,3,4,5]){
        await freeze(i);
        const b=await pick('freeze'+i).boundingBox();
        assert.ok(b.width>=44&&b.height>=44);
        if(!mobile||i===3)await shot('pose'+i);
      }
      await freeze(3);await view('in');await view('right');
      const marker=p.locator('.spot[data-key=species5]');
      await marker.waitFor();await p.waitForTimeout(180);
      const placed=()=>marker.evaluate(b=>[b.style.left,b.style.top]);
      const pixel=await placed(),ruler=async()=>p.locator('.ruler').evaluate(b=>b.style.width),scale=await ruler();
      await tap(marker);
      await p.locator('#viewTitle').filter({hasText:'Jumping spider'}).waitFor();
      await shot('portrait');assert.equal(await p.locator('.lensParts button').count(),7);
      for(let i=0;i<7;i++){
        await view('part'+i);await p.locator('.lensNote').waitFor();
        const pin=p.locator('#inspect .studyPin');await pin.waitFor({timeout:2450});await p.waitForTimeout(170);
        const a=await stage.boundingBox(),b=await pin.boundingBox();
        const dx=a.x+a.width/2-b.x-b.width/2,dy=a.y+a.height/2-b.y-b.height/2;
        assert.ok(Math.abs(dx)<(flat?a.width/2:4)&&Math.abs(dy)<(flat?a.height/2:4));
        if(!mobile||i===4)await shot('part'+i);
        if(i===4){
          await lang('es');assert.match(await p.locator('.lensNote').innerText(),/Quelíceros/);
          assert.match(await p.locator('.visitPanel').innerText(),/Últimos 30 días de juego aquí • Obreras 0 · Moscas 1/);
          if(mobile){
            await p.setViewportSize({width:320,height:640});await shot('small-es');
            await p.setViewportSize({width:390,height:844});
          }
          await lang('en');
        }
      }
      await view('reset');await canvas.focus();await p.keyboard.press('ArrowRight');await view('in');await shot('rotate');
      await view('back');await p.waitForTimeout(245);
      assert.equal(await pick('freeze3').getAttribute('aria-pressed'),'true');
      assert.deepEqual(await placed(),pixel);assert.equal(await ruler(),scale);
      await lang('es');await shot('flight-es');assert.match(await p.locator('.rimClue').innerText(),/hileras/);await lang('en');
      if(!mobile){await view('replay');await freeze(4)}
      await view('species7');await p.locator('#viewTitle').filter({hasText:'Fly'}).waitFor();await view('back');
      assert.deepEqual(await read(),before);assert.equal(await p.locator('#elapsed').innerText(),time);
      await view('species5');await view('leave');
      assert.deepEqual(await p.evaluate(()=>window.inspectionWarnings),[]);
      const first=await finish();
      assert.equal(first.hives[0].lid.visits[0].kind,'jumper');assert.equal(first.hives[0].spiderFlies,1);
      console.log(kind,'• six moments, seven anatomy anchors, independent clock, saved catch, translation and return passed.');
      await click(p,'section','monitor');
      await tap(p.locator('main summary').filter({hasText:'Wildlife log'}));await noOverflow(p);
      assert.match(await p.locator('main .lidList').first().innerText(),/One fly/);
      await tap(p.locator('main [data-read=spider]'));
      const book=p.locator('#library');await book.locator('#readerTitle').waitFor();
      assert.equal(await book.locator('.caseSources a').count(),15);
      assert.match(await book.locator('.caseRecord').first().innerText(),/Active jumper/);
      const pinned=await save(()=>tap(book.locator('[data-lesson=pin]')));
      assert.deepEqual(pinned.studyPins[0].record.values,[0,1,0,1,0,1]);
      await tap(book.locator('[data-lesson=close]'));await book.waitFor({state:'hidden'});
      await save(()=>click(p,'advance',1));await nav('developer');
      const silk=await event('molt');assert.equal(silk.hives[0].lid.days,3);await open();
      await view('watch');await shot('silk');assert.equal(await p.locator('.rimSteps').count(),0);
      await view('species5');await view('leave');
      const checked=await finish();assert.equal(checked.hives[0].lid.visits[0].kind,'silk');
      for(let i=0;i<3;i++)await save(()=>click(p,'advance',1));
      await p.reload();await p.locator('#yard').waitFor();
      const today=(await read()).g;assert.equal(today.hives[0].lid.cast,5);assert.deepEqual(today.studyPins,pinned.studyPins);
      await open();await view('watch');await freeze(0);await shot('skin');
      await view('species5');await view('move');
      const moved=await finish();
      assert.equal(moved.hives[0].spider,false);assert.equal(moved.hives[0].lid.visits[0].kind,'cast');
      await open();await view('watch');await shot('traces');
      await view('species5');assert.equal(await pick('move').count(),0);await view('back');
      const end=await finish();
      assert.equal(end.hives[0].lid.visits[0].kind,'traces');assert.equal(end.hives[0].spiderBees,0);
      assert.equal(end.hives[0].spiderFlies,1);assert.deepEqual(await record(p),earned);
      console.log(kind,'• wildlife log, pinned evidence, quiet shelter, cast skin, relocation and migration across reload passed.');
    }catch(e){
      console.log((await p.locator('#toast').textContent())?.slice(0,140),await p.locator('.modelStatus').allInnerTexts());
      await screen(p,kind+'-failed-jump');throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

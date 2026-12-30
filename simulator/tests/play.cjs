const run=require('./harness.cjs');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,screen,enter,click,form,begin,base,build})=>{
  const saved=(p,k,key,slot)=>changed(p,()=>click(p,k,key),slot);
  const submitted=(p,k,confirm=false,slot)=>changed(p,async()=>{await form(p,k);if(confirm)await p.locator('#confirm button[value=yes]').click()},slot);
  async function tab(p,which){
    await click(p,'nav',which);
    if(which==='yard')await p.locator('#yard').waitFor();
    else await p.getByRole('heading',{name:({work:'Workshop',honey:'Honey house',market:'Market',office:'Business desk',journal:'Journal',save:'Saves & settings',developer:'Developer Options'})[which],exact:true}).first().waitFor();
    await noOverflow(p);
  }
  async function open(p,mobile=false){
    await click(p,'inspect');
    await p.waitForFunction(()=>/3D|Illustrated/.test(document.querySelector('.modelStatus')?.textContent||''));
    const tool=k=>p.locator('#inspect [data-key="'+k+'"]').first();
    if(mobile){await tool('open').tap();await tool('tool').tap();await tool('lift').tap()}
    else{await tool('open').focus();await p.keyboard.press('Enter');await tool('tool').click();await tool('lift').click()}
    await p.locator('#viewTitle').filter({hasText:'face A'}).waitFor();
    return tool;
  }
  async function end(p,slot){
    const g=await saved(p,'view','finish',slot);await p.locator('#inspect').waitFor({state:'hidden'});return g;
  }
  async function season(mobile){
    const prefix=mobile?'phone-':'pc-',p=await newPage(mobile);
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await noOverflow(p);assert.equal(await p.locator('html').getAttribute('data-theme'),mobile?'dark':'light');
      await p.evaluate(()=>{localStorage.setItem('queen.test.compatibility','preserve');localStorage.setItem('apiary.test.compatibility','preserve')});
      await begin(p);await noOverflow(p);
      assert.equal((await record(p)).g.cash,7900);
      const tool=await open(p,mobile);
      assert.match(await p.locator('.modelStatus').innerText(),/3D/);
      await p.locator('#inspect canvas').focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('+');
      await tool('flip').click();await p.getByText('Frame 5 • face B',{exact:true}).waitFor();
      await tool('species3').click();await p.getByText('Worker honey bee',{exact:true}).first().waitFor();
      await tool('back').click();await p.getByText('Frame 5 • face B',{exact:true}).waitFor();await tool('flip').click();
      await tool('species4').click();await tool('right').click();await tool('reset').click();await tool('back').click();
      let g=await end(p);assert.equal(g.hives[0].inspections,1);assert.ok(g.hives[0].reading.eggs);assert.equal(g.hives[0].history[0].sketch.pixels.length,240);
      for(const n of [28,28,28,7,7,1,1])g=await saved(p,'advance',n);
      assert.equal(g.day,100);await open(p,mobile);await end(p);
      await tab(p,'honey');g=await submitted(p,'harvest',true);
      assert.equal(g.bulk,160);assert.equal(g.cash,7120);
      await p.locator('[name=art]').selectOption('Wing');await p.locator('[name=ink]').selectOption('Indigo');await submitted(p,'brand');
      g=await submitted(p,'jars',true);assert.equal(g.cash,6200);assert.equal(g.packs.length,1);
      g=await submitted(p,'bottle');assert.equal(g.batches[0].qty,10);assert.equal(g.bulk,0);
      await tab(p,'market');g=await submitted(p,'market');assert.equal(g.receipt.sales,8);assert.equal(g.cash,14300);assert.equal(g.batches[0].qty,2);
      await screen(p,prefix+'first-market',{fullPage:true});
      console.log(prefix+'first market',g.receipt,'cash cents',g.cash);
      const previous=await record(p);await p.reload();await p.locator('#yard').waitFor();assert.deepEqual(await record(p),previous);
      await click(p,'section','health');g=await saved(p,'care','sample');assert.ok(g.hives[0].sample.count>0);
      g=await saved(p,'advance',1);let tries=0;
      while(await p.locator('.skyLabel strong').innerText().then(t=>parseInt(t)>84||parseInt(t)<52)){
        assert.ok(++tries<16);g=await saved(p,'advance',1);
      }
      const rotate=p.locator('button[data-action=treat][data-key=rotation]');
      if(!await rotate.isVisible())await p.getByText('Management choices',{exact:true}).click();
      g=await saved(p,'treat','rotation');
      await p.getByText('Winter preparation',{exact:true}).click();g=await saved(p,'care','provision');assert.equal(g.cash,6700);
      while(g.day<365){const n=g.day<338?28:g.day<359?7:1;g=await saved(p,'advance',n)}
      assert.ok(g.hives[0].wintered);assert.equal(g.hives[0].dead,'');
      await tab(p,'journal');assert.equal(await p.locator('.sketch svg').count(),2);await screen(p,prefix+'spring-return');
      console.log(prefix+'spring return',g.day,g.cash,g.hives[0].adult.reduce((a,b)=>a+b),g.hives[0].honey);
      assert.equal(await p.evaluate(()=>localStorage.getItem('queen.test.compatibility')),'preserve');
      assert.equal(await p.evaluate(()=>localStorage.getItem('apiary.test.compatibility')),'preserve');
      await tab(p,'save');
      const [download]=await Promise.all([p.waitForEvent('download'),click(p,'export','campaign-1')]);
      const exported=fs.readFileSync(await download.path(),'utf8');
      assert.deepEqual(JSON.parse(exported),g);
      await click(p,'load','campaign-2');await p.locator('form[data-form=intro]').waitFor();await tab(p,'save');
      await p.locator('#import').setInputFiles({name:'game.json',mimeType:'application/json',buffer:Buffer.from(exported)});
      await p.locator('#confirm button[value=yes]').click();await p.locator('#yard').waitFor();
      const r=await record(p,'campaign-2');assert.equal(r.g.cash,6700);assert.deepEqual(r.g.ledger,g.ledger);
      await tab(p,'save');await p.locator('#import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')});
      await p.locator('#toast.warning').waitFor();assert.deepEqual(await record(p,'campaign-2'),r);
      console.log(prefix+'export/import/reload and malformed file protection passed.');
    }catch(e){await screen(p,prefix+'failure');throw e}finally{await p.context().close()}
  }
  async function developer(){
    const p=await newPage(),lab='developer';
    try{
      await enter(p);await begin(p);const original=await record(p);
      await tab(p,'developer');let g=await saved(p,'fork','',lab);assert.ok(g.lab);assert.equal(g.infinite,false);
      await screen(p,'developer-copy',{fullPage:true});
      const controls=(key,value)=>p.locator('button[data-action=developer][data-key="'+key+'"]'+(value!==undefined?'[data-value="'+value+'"]':'')).first();
      const dev=(k,v)=>changed(p,()=>controls(k,v).click(),lab);
      g=await dev('infinite');assert.equal(g.infinite,true);
      const money=p.locator('[name=money]');await money.fill('932.47');g=await submitted(p,'developer',false,lab);assert.equal(g.cash,93247);
      g=await saved(p,'season','12',lab);assert.equal(new Date(Date.UTC(2027,3,1+g.day)).getUTCMonth(),11);
      g=await dev('step','7');assert.equal(g.day,265);g=await dev('unlock');assert.ok(g.hives[0].monitor);
      g=await dev('event','ants');assert.equal(g.hives[0].ants,5);
      g=await dev('event','clear');assert.equal(g.hives[0].ants,0);
      await p.reload();await p.locator('.labBar').waitFor();g=(await record(p,lab)).g;assert.equal(g.infinite,true);assert.equal(g.cash,93247);
      await tab(p,'developer');await click(p,'scenario','pests');await p.locator('#confirm button[value=yes]').click();
      await p.waitForFunction(()=>document.querySelector('input[name=mites]')?.value==='6.5');await tab(p,'yard');
      await click(p,'inspect');await p.waitForFunction(()=>document.querySelector('.modelStatus')?.textContent.includes('3D'));
      await click(p,'view','open');await click(p,'view','species5');await p.waitForTimeout(950);await screen(p,'spider');
      await click(p,'view','move');await click(p,'view','tool');await click(p,'view','lift');
      for(const [n,label] of [[0,'Varroa mite'],[1,'Small hive beetle'],[2,'Wax moth larva'],[3,'Worker honey bee'],[4,'Queen honey bee']]){
        await click(p,'view','left');await click(p,'view','in');
        await click(p,'view','species'+n);await p.locator('#viewTitle').filter({hasText:label}).waitFor();
        await click(p,'view','right');await p.waitForTimeout(640);await screen(p,'model-'+n);
        assert.match(await p.locator('.modelStatus').innerText(),/3D/);
        await click(p,'view','back');assert.match(await p.locator('#viewTitle').textContent(),/Frame 5/);await click(p,'view','reset');
      }
      g=await end(p,lab);assert.equal(g.hives[0].spider,false);await tab(p,'developer');
      await dev('market');await tab(p,'market');g=await submitted(p,'market',false,lab);assert.ok(g.marketSales);
      await tab(p,'developer');await dev('paper','scam');await tab(p,'office');await click(p,'section','mail');
      g=await saved(p,'mail','verify',lab);assert.ok(g.mail[0].verified);
      await tab(p,'developer');await click(p,'resetLab');await p.locator('#confirm button[value=no]').click();
      assert.deepEqual((await record(p,lab)).g,g);
      await click(p,'campaign');await p.locator('.labBar').waitFor({state:'detached'});assert.deepEqual(await record(p),original);
      assert.equal(await p.locator('.cashStrip strong').innerText(),'$79');
      console.log('All six specimens, developer scenario, reset cancellation, sandbox persistence and campaign isolation passed.');
    }catch(e){await screen(p,'developer-failure');throw e}finally{await p.context().close()}
  }
  async function calendar(){
    const p=await newPage();const now=Date.UTC(2027,2,7);
    await p.clock.setFixedTime(now);await enter(p);await p.locator('input[value=calendar]').check({force:true});await begin(p);
    await p.clock.setFixedTime(now+7*86400000);await p.reload();await p.locator('#yard').waitFor();
    assert.equal((await record(p)).g.day,7);await p.locator('.returnNote').waitFor();await p.reload();await p.locator('#yard').waitFor();assert.equal((await record(p)).g.day,7);
    await p.locator('.returnNote').waitFor();await saved(p,'readReturn');await p.locator('.returnNote').waitFor({state:'detached'});
    await saved(p,'pause');await p.clock.setFixedTime(now+19*86400000);await p.reload();await p.locator('#yard').waitFor();
    assert.equal((await record(p)).g.day,7);await saved(p,'pause');const other=await p.context().newPage();await other.clock.setFixedTime(now+19*86400000);
    await other.goto(base+'/simulator/');await other.locator('#yard').waitFor();
    const after=await saved(p,'pause');await other.locator('#alerts').filter({hasText:'another tab'}).waitFor();
    await click(other,'pause');await other.waitForTimeout(180);assert.deepEqual((await record(other)).g,after);
    await other.locator('#alerts [data-action=load]').click();await other.locator('#alerts').filter({hasText:'another tab'}).waitFor({state:'hidden'});
    console.log('Real-time reload, vacation, bounded clock and cross-tab conflict passed.');
    await p.context().close();
  }
  const only=process.env.SIM_CASE;
  if(!only||only==='pc')await season(false);
  if(!only||only==='mobile')await season(true);
  if(!only||only==='dev')await developer();
  if(!only||only==='time')await calendar();
}).catch(e=>{console.error(e);process.exitCode=1});

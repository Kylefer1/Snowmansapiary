// Commerce exercises through the Games card. The checks never touch an existing browser profile.
const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
const lab='developer';
run(async({newPage,enter,click,form,screen,begin,base})=>{
  const yes=p=>p.locator('#confirm button[value=yes]').click();
  async function nav(p,name,tab){
    await click(p,'nav',name);
    if(tab)await click(p,'section',tab);
    await noOverflow(p);
  }
  const saved=(p,action,key,slot=lab)=>changed(p,()=>click(p,action,key),slot);
  const submit=(p,which,check=false,slot=lab)=>changed(p,async()=>{
    await form(p,which);if(check)await yes(p);
  },slot);
  const preset=async(p,name)=>{
    await enter(p);await begin(p);await nav(p,'developer');
    return saved(p,'scenario',name);
  };
  const details=async(p,title)=>{
    const summary=p.locator('summary').filter({hasText:title}).first();
    if(!await summary.evaluate(n=>n.parentElement.open))await summary.click();
  };
  const totals=g=>{
    assert.equal(g.cash,g.broughtForward+g.ledger.reduce((a,b)=>a+b.cents,0));
    assert.equal(g.harvested,g.bulk+g.soldOz+g.discarded+g.batches.reduce((a,b)=>a+b.qty*b.size,0));
  };

  async function anchor(p){
    const january=Date.UTC(2027,0,20,1,32);
    await p.clock.setFixedTime(january);await enter(p);
    await p.locator('input[value=calendar]').check({force:true});
    await p.locator('[name=align]').check();await begin(p);
    const initial=await record(p),g=initial.g;
    assert.equal(g.day,g.founded);assert.equal(g.hives[0].crop,0);assert.equal(g.cash,7900);
    await p.locator('.timebar').getByText('Wed, Jan 19, 2028',{exact:true}).waitFor();
    await screen(p,'aligned-handover');await noOverflow(p);
    await p.clock.setFixedTime(january+7*86400000);await p.reload();
    await p.locator('.returnNote').waitFor();const after=await record(p);
    assert.equal(after.g.day,g.day+7);assert.equal(after.g.hives[0].crop,0);
    await p.reload();await p.locator('.returnNote').waitFor();
    assert.deepEqual(await record(p),after);totals(after.g);
    console.log('Winter handover in the Kansas time zone, reserved stores, one elapsed week and refresh passed.');
  }

  async function startup(p){
    await enter(p);await form(p,'intro');await click(p,'offer','patched');await click(p,'toPlot');await form(p,'purchase');
    await p.locator('[data-action=inspect]').waitFor();assert.equal((await record(p)).g.cash,13900);
    const act=(k,v)=>saved(p,k,v,'campaign-1');
    await nav(p,'work','shop');
    assert.equal((await act('openShop')).cash,1900);
    assert.equal((await act('craft')).cash,900);
    let g=await act('counter');assert.ok(g.income>0&&g.shop.sales>0&&g.marketSales===0);totals(g);
    await details(p,'Set a reorder rule');await p.locator('[name=limit]').fill('5');
    await submit(p,'restock',true,'campaign-1');
    g=await act('advance',1);assert.match(g.shop.plans[0].wait,/limit/);assert.equal(g.shop.plans[0].orders,0);
    await noOverflow(p);await screen(p,'shop-reserve');
    await act('cancelOrder','stop');assert.equal((await record(p)).g.shop.plans.length,0);
    assert.equal(await record(p,lab),null);console.log('Self-financed equipment counter, first sale, spending cap and cancel passed.');
  }

  async function trade(p){
    await preset(p,'shop');await nav(p,'work','shop');
    await details(p,'Set a reorder rule');await submit(p,'restock',true);
    const day1=await saved(p,'advance',1);assert.equal(day1.shop.plans[0].orders,1);
    assert.equal(day1.shop.stock.at(-1).due,3);
    await p.reload();await p.locator('.labBar').waitFor();
    await nav(p,'work','shop');assert.deepEqual((await record(p,lab)).g,day1);
    let g=await saved(p,'advance',1);assert.equal(g.shop.plans[0].orders,1);
    await nav(p,'office','sites');await saved(p,'research','orchard');
    g=await changed(p,async()=>{await click(p,'land','orchard');await yes(p)},lab);
    assert.equal(g.sites.length,2);g=await saved(p,'advance',28);
    assert.equal(g.day,30);assert.ok(g.shop.sales>5);assert.ok(g.shop.plans[0].orders>=2);
    for(const term of ['upkeep','payroll','rent'])assert.equal(g.ledger.filter(l=>l.text.includes(term)).length,1);
    totals(g);await noOverflow(p);await screen(p,'counter-and-lease');
    console.log('Paid shop staff, recurring orders, stock in transit, lease, rent and payroll passed.');
  }

  async function desk(p){
    const external=[];
    const g=await preset(p,'office'),initial=await record(p),fake=g.mail.find(m=>m.tag==='unverified');
    p.on('request',r=>{if(!r.url().startsWith(base+'/')&&!r.url().startsWith('data:'))external.push(r.url())});
    await nav(p,'office','mail');
    const origin=p.locator('details').filter({hasText:'Unverified payment demand'}).first();
    await details(p,'Unverified payment demand');
    const cmd=key=>origin.locator('[data-key='+key+'][data-id="'+fake.id+'"]');
    await changed(p,()=>cmd('verify').click(),lab);
    await origin.getByText(/No registry match/).waitFor();assert.equal(await origin.locator('a').count(),0);
    await screen(p,'local-inbox');
    const paid=await changed(p,async()=>{await cmd('pay').click();await yes(p)},lab);
    assert.equal(g.cash-paid.cash,7900);assert.equal(await cmd('pay').count(),0);
    const official=paid.mail.find(m=>m.tag==='record');
    await details(p,official.subject);
    await changed(p,()=>p.locator('[data-action=mail][data-key=verify][data-id="'+official.id+'"]').click(),lab);
    await p.getByText(/Registry match\. Respond/).waitFor();
    await click(p,'section','register');let state=await saved(p,'registry','respond');
    assert.equal(state.mark.stage,'publication');assert.equal(state.mark.due-state.day,30);
    await saved(p,'advance',1);
    await click(p,'section','web');await p.locator('[name=host]').selectOption('plus');
    await p.locator('[data-form=web] input[name=name]').fill('field-and-flower');
    state=await submit(p,'web');assert.equal(state.web.domain,'field-and-flower.example');
    for(const key of ['page','photo','shop','ads'])state=await saved(p,'web',key);
    assert.ok(state.web.page&&state.web.photo&&state.web.shop);await screen(p,'local-store');
    await nav(p,'developer');state=await saved(p,'developer','market');
    for(let week=0;week<6&&!state.webOrders.length;week++)state=await saved(p,'advance',7);
    const o=state.webOrders[0];assert.ok(o);await nav(p,'market');
    const after=await saved(p,'fulfill',o.id);
    assert.equal(after.cash-state.cash,o.qty*o.price-o.shipping);assert.equal(after.soldOz,o.qty*16);
    assert.equal(after.ledger.filter(l=>l.text.includes('Invalid listing')).length,1);totals(after);
    await p.reload();await p.locator('.labBar').waitFor();assert.deepEqual((await record(p,lab)).g,after);
    assert.deepEqual(external,[]);assert.deepEqual(await record(p),initial);
    console.log('Official vs fake notices, one simulated fee, publication, private shop and parcel fulfillment passed.');
  }

  async function artwork(p){
    await preset(p,'shop');const initial=await record(p);
    const stock=p.locator('form[data-form=developer]').filter({has:p.locator('input[value=inventory]')});
    await stock.locator('[name=value]').fill('50');
    await changed(p,()=>stock.locator('button[type=submit]').click(),lab);
    await nav(p,'honey');
    await details(p,'Draw a custom stamp');await p.locator('[data-stamp=clear]').tap();
    const cell=i=>p.locator('[data-pixel="'+i+'"]');
    await cell(2).tap();await cell(2).focus();await p.keyboard.press('ArrowDown');await p.keyboard.press('Space');
    assert.equal(await cell(10).getAttribute('aria-pressed'),'true');
    for(const i of [11,14,17,20,22,23,26,29,30,34,38,42,46,50,51,52,53,54])await cell(i).tap();
    await p.locator('[name=ink]').selectOption('Rust');await noOverflow(p);await screen(p,'stamp-phone');
    const branded=await submit(p,'brand');assert.equal(branded.art,'Custom');assert.ok(branded.motif.includes('1'));
    await details(p,'Compare print costs');await p.locator('[name=compare]').fill('1000');
    assert.match(await p.locator('#printEstimate').innerText(),/\$139 total/);
    await details(p,'Inkjet printer');await saved(p,'buy','inkjet');
    const jars=p.locator('form[data-form=jars]');
    await jars.locator('[name=key]').selectOption('inkjet');await jars.locator('[name=size]').selectOption('8');
    assert.match(await p.locator('#jarPreview').innerText(),/8 OZ/);
    const sets=await submit(p,'jars',true);assert.equal(sets.sheetStock,30);assert.equal(sets.inkPrints,10);
    const bottled=await submit(p,'bottle');assert.equal(bottled.bulk,720);assert.equal(bottled.batches[0].motif,branded.motif);
    await p.locator('[name=art]').selectOption('Sunrise');await submit(p,'brand');
    await p.reload();await p.locator('.labBar').waitFor();await nav(p,'honey');
    const state=(await record(p,lab)).g;assert.equal(state.art,'Sunrise');assert.equal(state.batches[0].art,'Custom');
    await details(p,'View label');assert.equal(await p.locator('details .jar svg path[fill=currentColor]').count(),1);
    totals(state);await noOverflow(p);assert.deepEqual(await record(p),initial);
    console.log('Touch and keyboard custom stamp, inkjet stock, half-pound proof, retained sealed label and reload passed.');
  }

  for(const [name,test] of Object.entries({anchor,startup,trade,desk,artwork})){
    if(process.env.SIM_CASE&&name!==process.env.SIM_CASE)continue;
    const p=await newPage(['artwork','anchor','startup'].includes(name));
    try{await test(p)}catch(e){await screen(p,'failed-'+name);throw e}finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

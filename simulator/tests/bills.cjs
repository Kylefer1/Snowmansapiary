// Play the public path in clean, disposable profiles. Previews, actual
// deposits, failed payments and settled supplier invoices have distinct effects.
const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({enter,newPage,click,screen,begin,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),cash=p.locator('.cashCalendar'),requests=[];
    const hit=async el=>{
      await el.waitFor();await el.scrollIntoViewIfNeeded();
      if(mobile)await el.tap();else await el.press('Enter');
    };
    const choice=(k,key)=>hit(p.locator('[data-action="'+k+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first());
    const select=(key,v)=>hit(cash.locator('[data-action=budgetControl][data-key="'+key+'"][data-value="'+v+'"]').first());
    const nav=k=>click(p,'nav',k),slot=()=>record(p,'developer'),lab=fn=>changed(p,fn,'developer');
    const answer=ok=>hit(p.locator('#confirm button[value='+(ok?'yes':'no')+']'));
    const summary=()=>cash.locator('.budgetTotals').innerText(),renew=()=>choice('scenario','terms');
    const language=async k=>{await hit(p.locator('#apiaryLanguage'));await p.waitForFunction(x=>document.documentElement.lang===x,k)};
    const shot=async (key,s='.budgetTop')=>{
      await p.locator(s).first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      await p.waitForTimeout(110);await noOverflow(p);
      const small=await p.locator('.cashCalendar,.orderBudget').evaluateAll(els=>els.flatMap(el=>
        [...el.querySelectorAll('button,.line,.stats>div,dt,dd,summary,.budgetKey,.budgetItem,h3,article')].filter(n=>n.offsetWidth&&
        (n.scrollWidth>n.clientWidth+3||n.matches('button')&&Math.min(n.offsetWidth,n.offsetHeight)<44))
        .map(n=>[n.className,n.textContent.slice(0,38),n.offsetWidth,n.scrollWidth,n.offsetHeight])));
      assert.deepEqual(small,[]);await screen(p,kind+'-bills-'+key);
    };
    const action=k=>choice('vendorBill',k);
    const read=async()=>{await nav('office');await choice('section','budget');await cash.waitFor()};
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light',reducedMotion:mobile?'reduce':'no-preference'});
      if(mobile)await p.setViewportSize({width:320,height:690});
      await enter(p);await begin(p);
      p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
      const original=await record(p);
      await read();assert.match(await summary(),/\$79/);await select('days',90);await select('late',1);
      assert.match(await summary(),/\$79/);assert.match(await cash.innerText(),/no unpaid customer invoices/i);
      assert.deepEqual(await record(p),original);
      await nav('developer');const g=await lab(renew);
      const id=g.vendorBook.rows[0].id;
      assert.ok(g.lab);assert.equal(g.day,126);assert.equal(g.cash,11000);
      assert.equal(g.vendorBook.total,17360);assert.equal(g.wholesaleLog[0].gross,37440);
      await choice('cashDesk');await cash.waitFor();await shot('start');
      assert.match(await summary(),/\$98\.80/);assert.match(await summary(),/\$385\.60/);
      await select('late',1);await shot('gap');
      assert.match(await summary(),/−\$63\.60/);assert.match(await summary(),/\$98\.80/);
      const date=cash.locator('.budgetDay');assert.match(await date.innerText(),/Aug 12/);
      const later=cash.locator('[data-id=next]');
      await hit(later);assert.match(await date.innerText(),/Aug 25/);
      if(!mobile){
        await p.keyboard.press('Enter');assert.match(await date.innerText(),/Aug 29/);
      }
      await shot('receipt','.budgetPlot');
      await select('days',60);assert.match(await summary(),/−\$113\.20/);
      await select('days',90);assert.match(await summary(),/−\$325\.20/);
      await select('days',30);await shot('invoice','.supplierBill');
      await select('preview',id);assert.match(await summary(),/\$23\.20/);assert.doesNotMatch(await summary(),/−\$/);
      await shot('plan');await shot('compare','.budgetPlot');
      assert.deepEqual((await slot()).g,g);
      await action('split');assert.match(await p.locator('#confirm').innerText(),/\$86\.80/);
      await answer(false);assert.deepEqual((await slot()).g,g);
      await language('es');assert.match(await cash.innerText(),/Calendario de caja/);
      assert.match(await cash.innerText(),/\$86\.80/);await shot('idioma');
      assert.doesNotMatch(await cash.innerText(),/supplier|pay now|days from|unpaid|defaults|preview only|cash on hand|lowest balance/i);
      await shot('factura','.supplierBill');await action('split');
      assert.match(await p.locator('#confirm').innerText(),/una prórroga/);
      await answer(false);await language('en');assert.deepEqual((await slot()).g,g);
      const book=p.locator('#library');
      const lesson=async()=>{await hit(cash.locator('[data-read=terms]').first());await book.locator('#readerTitle').waitFor()};
      const close=async()=>{await hit(book.locator('[data-lesson=close]'));await book.waitFor({state:'hidden'})};
      const step=async n=>{
        await nav('developer');return lab(()=>hit(p.locator('[data-action=developer][data-key=step][data-value="'+n+'"]')));
      };
      const reset=async()=>{await nav('developer');await renew();return lab(()=>answer(true))};
      const delay=async()=>{await nav('developer');return lab(()=>choice('developer','lateBuyer'))};
      const supply=p.locator('form[data-form=supplies]'),option=(k,v)=>supply.locator('[name='+k+']').selectOption(v);
      const shop=async()=>{await nav('work');await choice('section','shop');await supply.waitFor()};
      const submit=()=>hit(supply.locator('button[type=submit]'));
      await lesson();
      assert.match(await book.innerText(),/What if the customer pays late/);
      const pinned=await lab(()=>hit(book.locator('[data-lesson=pin]')));
      const note=pinned.studyPins[0].record;
      assert.deepEqual(note.values,[11000,37440,17360,1,7]);await close();
      const slipped=await delay();assert.equal(slipped.wholesaleLog[0].due,146);assert.equal(slipped.cash,11000);
      await read();assert.match(await summary(),/−\$63\.60/);
      await action('split');const half=await lab(()=>answer(true));
      assert.equal(half.vendorBook.paid,8680);assert.equal(half.cash,2320);assert.equal(half.vendorBook.revised,1);
      assert.match(await summary(),/\$98\.80/);await shot('accepted','.supplierBill');
      await p.reload();await p.locator('.labBar').waitFor();assert.deepEqual((await slot()).g,half);
      const paid=await step(30);await read();
      assert.equal(paid.cash,9880);assert.equal(paid.day,156);
      assert.deepEqual(paid.vendorBook.rows[0].payments.map(m=>[m.age,m.cents]),[[126,8680],[147,8680]]);
      assert.equal(paid.vendorBook.total,paid.vendorBook.paid);assert.equal(paid.vendorBook.missed,0);
      assert.equal(paid.wholesaleLog[0].paid,146);assert.equal(await cash.locator('.supplierBill').count(),0);
      await lesson();assert.deepEqual(paid.studyPins[0].record,note);await screen(p,kind+'-bills-pin');await close();
      const twin=await reset();assert.equal(twin.cash,g.cash);assert.deepEqual(twin.vendorBook,g.vendorBook);
      await delay();const stop=await lab(()=>choice('advance',28));
      assert.equal(stop.day,130);assert.equal(stop.cash,11000);
      assert.match(await p.locator('.billReminder').innerText(),/\$173\.60/);
      const missed=await lab(()=>choice('advance',7));
      assert.equal(missed.day,137);assert.equal(missed.cash,11000);assert.equal(missed.reputation,46);
      assert.equal(missed.vendorBook.missed,1);assert.equal(missed.vendorBook.paid,0);
      await read();await shot('missed','.supplierBill');assert.match(await cash.innerText(),/Payment failed/);
      await shop();assert.equal(await supply.locator('[name=payment]').inputValue(),'cash');
      assert.match(await supply.locator('.orderBudget').innerText(),/overdue/);
      await option('payment','terms');await option('vendor','mill');
      assert.match(await supply.locator('.orderBudget').innerText(),/overdue/);await shot('hold','.orderBudget');
      await step(7);await step(1);const late=await step(1);
      assert.equal(late.day,146);assert.equal(late.cash,48440);assert.equal(late.vendorBook.paid,0);
      await read();await action('pay');assert.match(await p.locator('#confirm').innerText(),/\$173\.60/);
      const cleared=await lab(()=>answer(true));assert.equal(cleared.cash,31080);
      assert.equal(cleared.vendorBook.rows[0].payments[0].kind,'pay');
      assert.equal(cleared.vendorBook.missed,1);assert.equal(cleared.vendorBook.paid,17360);
      const off=await lab(()=>action('pause'));assert.equal(off.vendorBook.stop,false);
      const on=await lab(()=>action('pause'));assert.equal(on.vendorBook.stop,true);
      await reset();const regular=await step(30);assert.equal(regular.cash,9880);
      assert.equal(regular.vendorBook.rows[0].payments[0].kind,'auto');
      await shop();await option('vendor','mill');await option('payment','terms');
      assert.match(await supply.locator('.orderBudget').innerText(),/\$18\.25/);
      await shot('checkout','.orderBudget');await submit();
      assert.match(await p.locator('#confirm').innerText(),/\$18\.25/);await answer(false);
      assert.deepEqual((await slot()).g,regular);
      await language('es');
      await option('payment','terms');await option('vendor','mill');
      await submit();assert.match(await p.locator('#confirm').innerText(),/Paga hoy/);
      await screen(p,kind+'-bills-credito');await answer(false);await language('en');
      await option('payment','terms');await option('vendor','mill');
      await submit();const ordered=await lab(()=>answer(true));
      assert.equal(ordered.vendorBook.issued,2);assert.equal(ordered.cash,9380);
      assert.equal(ordered.vendorBook.total-ordered.vendorBook.paid,1825);
      assert.equal(ordered.shop.stock.at(-1).id,ordered.vendorBook.rows[0].lot);
      await read();await shot('new','.supplierBill');
      assert.equal((await slot()).g.vendorBook.rows[0].issued,156);
      await click(p,'campaign');await p.locator('#yard').waitFor();
      assert.deepEqual((await record(p)).g,original.g);
      assert.ok(requests.every(r=>r.startsWith(base+'/')));
      console.log(kind,'• cash budget, terms, calendar, supplier pause, paid and overdue invoices, keyboard, local isolation passed.');
    }catch(e){
      await screen(p,kind+'-bills-failure');console.error((await p.locator('body').innerText()).slice(-660));throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

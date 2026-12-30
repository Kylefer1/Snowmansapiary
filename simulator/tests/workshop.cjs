const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,screen,enter,click,form})=>{
  for(const mobile of [false,true]){
    const p=await newPage(mobile),name=mobile?'phone':'desktop';
    const tab=k=>click(p,'nav',k);
    const action=(k,v)=>changed(p,()=>click(p,k,v));
    const yes=()=>p.locator('#confirm button[value=yes]').click();
    const order=p.locator('form[data-form=orderPart]');
    const field=n=>order.locator('[name='+n+']');
    const choose=(n,v)=>field(n).selectOption(v);
    const button=(id,k)=>p.locator('button[data-action=part][data-id="'+id+'"][data-key="'+k+'"]');
    const parts=async()=>{await tab('work');await click(p,'section','parts');await order.waitFor()};
    try{
      if(mobile)await p.emulateMedia({colorScheme:'dark'});
      await enter(p);await p.locator('summary').filter({hasText:'More campaign settings'}).click();
      await p.locator('input[name=seed]').fill('2');await form(p,'intro');await click(p,'offer','patched');
      await click(p,'toPlot');await form(p,'purchase');await p.locator('#yard').waitFor();
      const start=await record(p);assert.equal(start.g.cash,13900);await parts();
      await choose('key','strap');assert.equal(await field('wood').isVisible(),false);
      await choose('key','super');assert.ok(await field('wood').isVisible());
      await choose('depth','shallow');await choose('wood','cypress');await field('finish').check();
      await choose('foundation','guide');await field('qty').fill('3');
      assert.match(await order.locator('output').innerText(),/\$104\.06/);
      await noOverflow(p);await order.scrollIntoViewIfNeeded();await screen(p,name+'-wood-order');
      await form(p,'orderPart');await p.locator('#confirm button[value=no]').click();
      assert.deepEqual(await record(p),start);
      const paid=await changed(p,async()=>{await form(p,'orderPart');await yes()});
      assert.equal(paid.cash,3494);assert.equal(paid.orders[0].due,2);
      await action('advance',1);const delivered=await action('advance',1);
      const [good,defect,spare]=delivered.spares;
      assert.equal(defect.condition,100);assert.equal(defect.gap,93);
      await button(defect.id,'return').scrollIntoViewIfNeeded();await screen(p,name+'-fit-check');await noOverflow(p);
      const returned=await changed(p,()=>button(defect.id,'return').click());
      assert.equal(returned.cash,6846);assert.equal(returned.spares.length,2);assert.equal(returned.income,0);
      const fitted=await changed(p,async()=>{await button(good.id,'install').click();await yes()});
      assert.equal(fitted.hives[0].parts.super.drawn,8);assert.equal(fitted.hours,9);
      const grown=await action('advance',28);assert.equal(grown.hives[0].parts.super.drawn,59);
      assert.equal(await button(spare.id,'install').count(),0);
      await p.getByText(/still holds floral stores/).first().waitFor();
      await p.reload();await p.locator('#yard').waitFor();assert.deepEqual((await record(p)).g,grown);await noOverflow(p);
      await click(p,'inspect');await p.waitForFunction(()=>document.querySelector('.modelStatus')?.textContent.includes('3D'));
      await click(p,'view','open');await click(p,'view','box-super');
      await p.getByRole('button',{name:'Shallow super'}).waitFor();await p.waitForTimeout(660);
      await screen(p,name+'-shallow-box');
      await click(p,'view','tool');await click(p,'view','lift');
      await p.getByText(/59% of the new comb/).first().waitFor();await noOverflow(p);
      const v=k=>click(p,'view',k),canvas=p.locator('#inspect canvas');
      await v('probe');for(let f=0;f<3;f++)await v('in');await p.waitForTimeout(620);
      const b=await canvas.boundingBox();
      const scale=await p.locator('.ruler').evaluate(e=>parseFloat(e.style.width)/parseFloat(e.textContent));
      const touch=async (dx,dy)=>{
        const position={x:b.width/2+scale*dx,y:b.height/2+scale*dy};
        if(mobile)await canvas.tap({position});else await canvas.click({position});
      };
      await screen(p,name+'-shallow-guide');
      await touch(0,29);
      await p.locator('#viewNote').filter({hasText:'No comb here yet'}).waitFor({state:'attached'});
      assert.equal(await p.locator('[data-key=back]').count(),0);
      await touch(0,-20);
      await p.locator('#viewTitle').filter({hasText:/Empty cell|Capped honey|Fresh egg|Curled larva|Capped brood/}).waitFor();
      await v('back');
      assert.deepEqual((await record(p)).g,grown);
      await action('view','finish');await p.locator('#inspect').waitFor({state:'hidden'});
      await parts();const build=p.locator('form[data-form=build]');
      await p.getByText('Build in the workshop',{exact:true}).click();
      await build.locator('[name=key]').selectOption('body');
      await build.locator('[name=width]').selectOption('10');
      await build.locator('[name=finish]').check();
      const built=await changed(p,async()=>{await form(p,'build');await yes()});
      assert.equal(built.cash,6846-2164);assert.equal(built.spares.at(-1).finish,100);
      await p.getByText(/Width or depth mismatch/).first().waitFor();await noOverflow(p);
      console.log(name+' • Shallow order, canceled quote, refund, fit, growth, inspection and incompatible build passed.');
    }catch(e){await screen(p,'failed-wood-'+name);throw e}
    finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

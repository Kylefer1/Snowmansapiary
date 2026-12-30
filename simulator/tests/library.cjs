// Use separate fresh profiles. No source links are followed in the test.
// The two cases, dates, count calculator and specimen return are exercised
// via the same Games entry that visitors use.
const run=require('./harness.cjs');
const assert=require('node:assert/strict');
const {record,changed,noOverflow}=require('./browser-utils.cjs');

run(async({newPage,enter,screen,begin,click,base})=>{
  for(const mobile of [false,true]){
    const kind=mobile?'touch':'desktop';
    if(process.env.SIM_CASE&&process.env.SIM_CASE!==kind)continue;
    const p=await newPage(mobile),book=p.locator('#library');
    const button=k=>book.locator('[data-lesson="'+k+'"]');
    const hit=b=>mobile?b.tap():b.press('Enter');
    const go=k=>hit(button(k));
    const save=fn=>changed(p,fn);
    const nav=k=>click(p,'nav',k);
    const page=p.locator('#readerPage'),title=page.locator('#readerTitle');
    const keyOf=()=>book.locator('[aria-current="page"]').getAttribute('data-topic');
    const open=async(sel,key)=>{
      await hit(p.locator(sel).first());await title.waitFor();
      assert.equal(await keyOf(),key);
      assert.equal(await book.locator('#apiaryLanguage').count(),1);
      assert.ok(await title.evaluate(n=>document.activeElement===n));
    };
    const close=async()=>{
      if(mobile)await go('close');else await p.keyboard.press('Escape');
      await book.waitFor({state:'hidden'});await p.waitForTimeout(75);
      assert.equal(await p.locator('#apiaryLanguage').count(),1);
    };
    const search=book.locator('#findTopics');
    const browse=async()=>{if(!await search.isVisible())await go('browse')};
    async function turn(k){
      await browse();await hit(book.locator('#readerIndex [data-topic="'+k+'"]'));
      assert.equal(await keyOf(),k);await top();
    }
    const set=async i=>{
      await hit(book.locator('[data-example="'+i+'"]'));
      assert.equal(await book.locator('[aria-pressed=true][data-example]').getAttribute('data-example'),String(i));
    };
    const language=async lang=>{
      await hit(p.locator('#apiaryLanguage'));
      await p.waitForFunction(s=>document.documentElement.lang===s,lang);
    };
    const top=async()=>{await p.waitForTimeout(40);assert.ok(await page.evaluate(n=>n.scrollTop<2),'Start each new question at the top')};
    const fit=async()=>{
      await noOverflow(p);
      const spill=await book.evaluate(r=>[r,...r.querySelectorAll('.readerContent,#readerPage,#readerIndex,.caseExample,.recordPair,.topicTurn,.caseSources,nav,.caseTabs,.readerHead,.tryCount')].filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.id));
      assert.deepEqual(spill,[],'All visible panels should fit');
      const overlaps=await book.evaluate(r=>{const a=r.querySelector('[data-lesson=close]').getBoundingClientRect(),b=r.querySelector('#apiaryLanguage').getBoundingClientRect();return a.right>b.left+1});
      assert.ok(!overlaps);
    };
    const shot=async id=>{await fit();await screen(p,kind+'-library-'+id)};
    const center=async sel=>p.locator(sel).first().evaluate(el=>el.scrollIntoView({block:'center'}));
    const visibleArt=async()=>{
      const state=await book.locator('figure svg').evaluate(svg=>{
        const nodes=[...document.querySelectorAll('[id]')].map(e=>e.id);
        const duplicates=[...svg.querySelectorAll('[id]')].filter(el=>nodes.filter(i=>i===el.id).length>1);
        const paint=[...svg.querySelectorAll('use')].every(el=>el.getBBox().height>0&&el.getBBox().width>0);
        return [svg.getBoundingClientRect().height>75,duplicates.length,paint,!/undefined|NaN|Infinity/.test(svg.outerHTML)];
      });
      assert.deepEqual(state,[true,0,true,true]);
    };
    const counter=book.locator('#miteCount');
    const rate=async(n,text)=>{
      assert.equal(await counter.inputValue(),String(n));
      assert.equal(await page.locator('.mitenumber strong').innerText(),text);
    };
    const view=k=>click(p,'view',k);
    try{
      await p.emulateMedia({colorScheme:mobile?'dark':'light'});
      await enter(p);
      await open('#foot [data-read]','mites');
      await shot('intro');assert.equal(await button('pin').count(),0);await close();
      await begin(p);
      const original=await record(p);
      await nav('journal');
      const draft=p.locator('form[data-form=note] input[name=text]');
      await draft.fill('A small patch of brood and returning workers.');
      await open('#readingShelf .lessonLink','mites');
      await top();await visibleArt();await shot('count');
      await set(1);await visibleArt();
      await hit(page.locator('[data-counter="1"]'));await rate(1,'0.33');
      await counter.focus();await p.keyboard.press('End');await rate(300,'100');
      await p.keyboard.press('Home');await rate(0,'0');
      await hit(page.locator('[data-counter="9"]'));await rate(9,'3');
      await center('#mathCount');await shot('practice');
      const pinned=await save(()=>go('pin'));
      const record1=structuredClone(pinned);
      assert.deepEqual(record1.studyPins,[{key:'mites',example:1,day:0,record:null,count:9}]);
      delete record1.studyPins;assert.deepEqual(record1,original.g);
      await language('es');assert.match(await title.innerText(),/recuento de ácaros/);
      await shot('es-pin');
      await browse();await search.fill('recuento de acaros');
      await search.press('Enter');await top();assert.equal(await keyOf(),'mites');
      await browse();await search.fill('zwxyabcd');
      assert.equal(await book.locator('#readerIndex button[data-topic]:visible').count(),0);
      await book.locator('.emptyTopics').waitFor();await go('clear');
      if(mobile)await p.setViewportSize({width:320,height:640});
      await search.fill('invierno');await shot('search');await turn('winter');
      await shot('es-winter');assert.match(await title.innerText(),/obreras/);
      await browse();await go('clear');await turn('mites');await rate(9,'3');
      await language('en');await close();
      assert.equal(await draft.inputValue(),'A small patch of brood and returning workers.');
      assert.ok(await p.locator('#readingShelf .lessonLink').evaluate(e=>e===document.activeElement));
      assert.equal(await p.locator('#readingShelf .shelfPins button').count(),1);
      await p.reload();await p.locator('#yard').waitFor();
      assert.deepEqual((await record(p)).g,pinned);
      await click(p,'section','health');
      const sampled=await save(()=>click(p,'care','sample'));
      assert.equal(sampled.cash,original.g.cash-300);const n=sampled.hives[0].sample.count;
      await open('main [data-read=mites]','mites');await rate(9,'3');
      await hit(book.locator('.countPicks button').last());await rate(n,String(Math.round(n/3*100)/100));
      assert.match(await book.locator('.recordPair').innerText(),/No adult sample/);
      assert.match(await book.locator('.recordPair').innerText(),/Adult sample/);
      await center('.recordPair');await shot('past-today');
      await go('recall');await rate(9,'3');await top();
      const without=await save(()=>go('pin'));assert.equal(without.studyPins,undefined);
      await set(0);await hit(page.locator('[data-counter="6"]'));
      const withObservation=await save(()=>go('pin'));
      assert.equal(withObservation.studyPins[0].record.values[0],n);
      assert.equal(withObservation.studyPins[0].count,6);
      assert.equal(withObservation.hives[0].sample.count,n);
      await close();
      console.log(kind,'• dated sample, practice slider, draft, search in two languages and persistence passed.');
      if(mobile)await p.setViewportSize({width:390,height:844});
      await nav('yard');
      await click(p,'inspect');
      await p.locator('.modelStatus').filter({hasText:'3D'}).waitFor({timeout:5000});
      await view('open');await view('tool');await view('lift');await p.waitForTimeout(520);
      await view('cell2');await view('age3');await view('right');await view('in');await p.waitForTimeout(300);
      const viewState=async()=>p.evaluate(()=>({
        title:document.querySelector('#viewTitle').textContent,
        ruler:document.querySelector('#inspect .ruler').style.width,
        elapsed:document.querySelector('#elapsed').innerText,
        age:document.querySelector('#inspect .ageStrip [aria-pressed=true]').dataset.key,
        note:document.querySelector('#inspect .ageStrip').innerText
      }));
      const held=await viewState();
      assert.equal(held.age,'age3');
      await open('#inspect [data-read=brood]','brood');
      assert.equal(await button('pin').count(),0);await shot('specimen');
      await set(1);await visibleArt();await turn('pests');await set(1);await shot('beetle');
      await language('es');await turn('spider');await shot('spider');
      await language('en');await close();await p.waitForTimeout(210);
      assert.deepEqual(await viewState(),held);
      assert.ok(await p.locator('#inspect [data-read=brood]').evaluate(e=>e===document.activeElement));
      assert.deepEqual((await record(p)).g,withObservation);
      await view('back');await p.locator('#viewTitle').filter({hasText:'Frame 5'}).waitFor();
      const checked=await save(()=>view('finish'));assert.ok(checked.hives[0].reading.handling.minutes>0);
      await click(p,'queenDesk');
      await open('main [data-read=queen]','queen');await set(1);
      await visibleArt();await shot('cell');
      await go('next');await top();await go('back');await top();
      assert.equal(await keyOf(),'queen');
      await close();
      const earned=await record(p);
      assert.deepEqual(earned.g,checked);
      console.log(kind,'• specimen, magnification, lesson, time, focus, unique paint IDs, journal and evidence passed.');
      if(mobile)await p.setViewportSize({width:320,height:640});
      const requests=[];
      p.on('request',r=>requests.push(r.url()));
      await p.goto(base+'/simulator/field-guide.html');
      // Exercise each lesson shortcut below the main launcher. Never
      // select the first of multiple buttons without checking its topic.
      const shortcuts=p.locator('main [data-read]:not([data-read=mites])');
      const topics=await shortcuts.evaluateAll(nodes=>nodes.map(e=>e.dataset.read));
      assert.ok(topics.includes('stores')&&topics.includes('weather')&&topics.includes('sensor')&&topics.includes('coverage')&&topics.includes('protection')&&topics.includes('pollen')&&topics.includes('nutrition')&&topics.includes('history'));
      for(const k of topics){
        const link='main [data-read="'+k+'"]';
        assert.equal(await p.locator(link).count(),1);
        await open(link,k);await visibleArt();await close();
        assert.ok(await p.locator(link).evaluate(el=>el===document.activeElement));
      }
      await open('main [data-read=mites]','mites');
      assert.equal(await button('pin').count(),0);
      if(mobile)await language('es');
      const keys=await book.locator('#readerIndex button[data-topic]').evaluateAll(els=>els.map(e=>e.dataset.topic));
      const urls=new Set();
      assert.equal(keys.length,28);
      for(const k of keys){
        await turn(k);await fit();await visibleArt();
        const first=await page.locator('.caseText').innerText();
        await set(1);await visibleArt();await fit();
        const second=await page.locator('.caseText').innerText();assert.notEqual(first,second);
        const refs=await page.locator('.caseSources a').evaluateAll(els=>els.map(e=>[e.href,e.rel,e.target]));
        assert.ok(refs.length>=2);for(const [href,rel,target] of refs){
          assert.match(href,/^https:\/\//);assert.match(rel,/noopener/);assert.match(rel,/noreferrer/);assert.equal(target,'_blank');urls.add(href);
        }
        if(mobile)assert.match(second,/Cómo interpretarlo/);
        if(['robbing','dearth','stores','debt','brand','weather'].includes(k)){
          await center('.caseExample');await shot('example-'+k);
        }
      }
      assert.equal(urls.size,185);
      assert.ok(requests.every(url=>url.startsWith(base+'/')));
      await center('.caseSources');await shot('references');
      if(mobile)await language('en');
      await close();
      assert.deepEqual(await record(p),earned);
      console.log(kind,'• 28 topics, 56 illustrated examples, 185 distinct source links, responsive guide and no off-site requests passed.');
    }catch(e){
      await screen(p,kind+'-failed-library');
      // The standalone guide has no game toast. Never mask the failure
      // behind a new timeout while collecting diagnostics for that page.
      console.log(p.url(),(await book.allTextContents()).join('').slice(0,340),
        (await p.locator('#toast').allTextContents()).join('').slice(0,160));throw e;
    }finally{await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});

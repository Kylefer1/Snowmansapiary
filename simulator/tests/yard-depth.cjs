const assert=require('node:assert/strict');
const run=require('./harness.cjs');
const {record,noOverflow}=require('./browser-utils.cjs');
run(async({newPage,enter,begin,screen})=>{
 for(const mobile of [false,true]){
   const p=await newPage(mobile);
   try{
     if(mobile)await p.setViewportSize({width:320,height:740});
     await p.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
     await enter(p);await begin(p);
     const saved=await record(p);
     const bar=p.locator('.yardQuick');
     assert.equal(await bar.locator('button').count(),7);
     const sizes=await bar.locator('button').evaluateAll(a=>a.map(b=>b.getBoundingClientRect().height));
     assert.ok(sizes.every(h=>h>=44),JSON.stringify(sizes));
     const order=await p.evaluate(()=>{const a=document.querySelector('.gameScreen').getBoundingClientRect(),b=document.querySelector('.yardQuick').getBoundingClientRect(),c=document.querySelector('.sceneViewport').getBoundingClientRect();return b.top>=c.bottom-1&&b.bottom<=a.bottom+1&&a.top>=0&&a.bottom<=innerHeight});
     assert.ok(order);await noOverflow(p);
     await bar.locator('[data-key=health]').click();await p.getByRole('heading',{name:'Read the signs'}).waitFor();
     await bar.locator('[data-key=site]').click();await p.locator('.workspace [data-key=site]').waitFor();
     await bar.locator('[data-key=map]').click();await p.locator('.workspace [data-key=map]').waitFor();
     await bar.locator('[data-action=watch]').click();await p.locator('#gateStage').waitFor();
     await p.locator('[data-action=gateTo][data-key=home]').first().click();
     await p.locator('.yardQuick [data-action=inspect]').click();await p.locator('#inspect[open]').waitFor();
     assert.deepEqual(await record(p),saved);
     await p.locator('#inspect .close').first().click();
     await p.locator('#yard').waitFor();await screen(p,(mobile?'touch':'desktop')+'-yard-quick');
     // Paint a rear-row hive using an isolated canvas and a copied campaign.
     const result=await p.evaluate(async g=>{
       const v=document.querySelector('meta[name=simulator-build]').content.replaceAll('.','-');
       const {paintYard}=await import('./yard.js?v='+v);
       const {sky}=await import('./core.js?v='+v);
       g.hives[0].plot=5;g.hives[0].parts.super={depth:'medium'};g.hives[0].parts.expansion={};
       g.settings.motion=true;
       for(let day=0;day<365;day++){g.day=day;const w=sky(g);if(w.temp>40&&w.temp<93&&!w.wet&&w.name!=='Gusts')break;}
       const canvas=document.createElement('canvas');canvas.style.cssText='width:1100px;height:760px;position:absolute;left:-1200px;top:0';document.body.append(canvas);
       const orig=CanvasRenderingContext2D.prototype.drawImage,raf=window.requestAnimationFrame,mq=window.matchMedia,ca=window.cancelAnimationFrame;
       let step,layer=0,pre,covered={truck:0,walker:0},visible={truck:0,walker:0},mismatch=0,frames=0;
       const colors={truck:[166,79,55],walker:[163,73,50]};
       window.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:false}:mq(q);
       window.requestAnimationFrame=fn=>{step=fn;return 1};window.cancelAnimationFrame=()=>{};
       CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
         if(this.canvas!==canvas)return orig.call(this,src,...args);
         layer++;
         if(layer===1)return orig.call(this,src,...args);
         // The first layer is opaque; the second should be transparent over the road
         // except where the front fence, plants, or hive intersect the movers.
         const r=canvas.height/760,y=Math.floor(345*r),height=Math.floor(54*r),width=canvas.width;
         const mask=src.getContext('2d').getImageData(0,y,width,height).data;
         const before=this.getImageData(0,y,width,height).data;
         orig.call(this,src,...args);
         const after=this.getImageData(0,y,width,height).data;
         for(let i=0;i<before.length;i+=4){
           for(const [key,color] of Object.entries(colors)){
             if(before[i]===color[0]&&before[i+1]===color[1]&&before[i+2]===color[2]){
               if(mask[i+3]===255){
                 covered[key]++;if(Math.abs(after[i]-mask[i])>4||Math.abs(after[i+1]-mask[i+1])>4||Math.abs(after[i+2]-mask[i+2])>4)mismatch++;
               } else if(mask[i+3]<230){const a=mask[i+3]/255;visible[key]++;for(let j=0;j<3;j++)if(Math.abs(after[i+j]-(mask[i+j]*a+before[i+j]*(1-a)))>5)mismatch++;}
             }
           }
         }
         frames++;
       };
       try{const stop=paintYard(canvas,g,()=>{});for(let t=300;t<90000;t+=500){layer=0;step(t)}stop()}finally{CanvasRenderingContext2D.prototype.drawImage=orig;window.requestAnimationFrame=raf;window.cancelAnimationFrame=ca;window.matchMedia=mq;canvas.remove()}
       return {covered,visible,mismatch,frames};
     },saved.g);
     console.log(mobile?'touch':'desktop',result);
     assert.ok(result.covered.truck>0&&result.covered.walker>0&&result.visible.truck>0&&result.visible.walker>0);
     assert.equal(result.mismatch,0);
   }finally{await p.context().close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

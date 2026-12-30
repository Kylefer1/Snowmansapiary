const run=require('./harness.cjs');
const path=require('node:path'),fs=require('node:fs');
run(async({newPage,screen,enter,click,begin,root})=>{
  const p=await newPage();await enter(p);
  await screen(p,'welcome');
  await begin(p);await p.waitForTimeout(220);await screen(p,'yard');
  if(process.env.BUILD_PREVIEW==='1'){
    const img=await p.locator('#yard').evaluate(c=>{
      const out=document.createElement('canvas');out.width=960;out.height=540;
      const d=out.getContext('2d');d.drawImage(c,0,0,960,540);return out.toDataURL('image/webp',.95);
    });
    fs.writeFileSync(path.join(root,'simulator','preview.webp'),Buffer.from(img.split(',')[1],'base64'));
  }
  await click(p,'inspect');await p.waitForFunction(()=>document.querySelector('.modelStatus')?.textContent.includes('3D')||document.querySelector('.modelStatus')?.textContent.includes('Illustrated'));
  console.log('Viewer',await p.locator('.modelStatus').textContent());
  await p.waitForTimeout(1300);await screen(p,'entrance');
  for(const key of ['open','tool','lift'])await click(p,'view',key);
  await p.waitForTimeout(1500);await screen(p,'frame');
  console.log('Frame',await p.locator('#viewTools').innerText());
  await click(p,'view','species3');await p.waitForTimeout(1400);await screen(p,'bee');await click(p,'view','back');await click(p,'view','finish');
  for(const tab of ['work','honey','market','office','journal','save','developer']){await click(p,'nav',tab);await p.waitForFunction(tab=>document.querySelector('main .page>h2')?.textContent===({work:'Workshop',honey:'Honey house',market:'Market',office:'Business desk',journal:'Journal',save:'Saves & settings',developer:'Developer Options'})[tab],tab);await screen(p,tab)}
  const m=await newPage(true);await enter(m);await screen(m,'mobile-welcome',{fullPage:true});await begin(m);await screen(m,'mobile-yard',{fullPage:true});
  await click(m,'inspect');await m.waitForTimeout(1300);await click(m,'view','open');await click(m,'view','tool');await click(m,'view','lift');await m.waitForTimeout(1000);await screen(m,'mobile-frame');
  console.log('Finish',await m.locator('.modelStatus').textContent());
}).catch(e=>{console.error(e);process.exitCode=1});

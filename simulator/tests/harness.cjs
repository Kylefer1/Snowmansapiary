// Run with the Playwright package available to Node. No external requests or existing browser profiles.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.webmanifest':'application/manifest+json','.json':'application/json','.mp4':'video/mp4','.mp3':'audio/mpeg'};
const root=path.resolve(__dirname,'../..');
const build=path.resolve(root,'../simulator-evidence');
module.exports=async function run(task){
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1'),sub=decodeURIComponent(url.pathname);
    const file=path.resolve(root,'.'+sub+(sub.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+path.sep)||!types[path.extname(file)]||!fs.existsSync(file)){res.writeHead(404);res.end('Missing');return}
    res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store'});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=process.env.SIM_PREVIEW==='1'?'http://127.0.0.1:48473':process.env.SIM_PUBLIC==='1'?'https://snowmansapiary.com':'http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    fs.mkdirSync(build,{recursive:true});
    browser=await chromium.launch({headless:true,channel:process.env.SIM_BROWSER||'chrome'});
    const errors=[];
    async function newPage(mobile=false){
      const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:940},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,acceptDownloads:true});
      const p=await ctx.newPage();p.setDefaultTimeout(12000);
      p.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
      p.on('console',m=>{if(m.type()==='error')console.log('Console',m.text().slice(0,160),m.location().url)});
      p.on('response',r=>{if(r.status()>=400){console.log('HTTP',r.status(),r.url());errors.push(r.url())}});
      return p;
    }
    const screen=async(p,n,opts={})=>p.screenshot({path:path.join(build,n+'.png'),animations:'disabled',...opts});
    const enter=async p=>{
      await p.goto(base+'/games.html',{waitUntil:'domcontentloaded'});
      await p.getByRole('link',{name:/Play Beekeeping Simulator.*Beta/i}).first().click();
      await p.waitForURL('**/simulator/');
      await p.locator('form[data-form="intro"]').waitFor();
    };
    const click=async(p,act,key)=>{
      const selector='[data-action="'+act+'"]'+(key===undefined?'':'[data-key="'+key+'"]');
      const btn=p.locator(selector+':visible').first();
      if(!await btn.count()){
        const tray=act==='advance'?'hudTime':act==='nav'&&['developer','save'].includes(key)?'hudMenu':'';
        if(tray&&await p.locator('[data-tray="'+tray+'"]:visible').count())await p.locator('[data-tray="'+tray+'"]').click();
      }
      return btn.click();
    };
    const form=async(p,k)=>p.locator('form[data-form="'+k+'"] button[type=submit]').first().click();
    const begin=async p=>{
      await form(p,'intro');await click(p,'toPlot');await form(p,'purchase');await p.locator('#yard').waitFor();await p.locator('[data-action=inspect]').waitFor();
    };
    const settle=async p=>p.waitForFunction(()=>!document.querySelector('#toast.warning')?.classList.contains('on'));
    await task({browser,errors,newPage,screen,enter,click,form,begin,settle,base,root,build});
    if(errors.length)throw new Error(errors.join(', '));
  }finally{await browser?.close();server.close()}
};

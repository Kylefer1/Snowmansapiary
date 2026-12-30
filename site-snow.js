/* Snowman's Apiary · Kyle Fer. A snowbank to shovel while browsing. */
(() => {
  'use strict';
  const doc = document, body = doc.body, stage = doc.getElementById('stage');
  const shell = doc.querySelector('.contentShell, .solarShell');
  if (!shell) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = doc.getElementById('reduceMotion');
  const read = name => { try { return localStorage.getItem(name); } catch { return null; } };
  const key = 'snowmans_site_snow';
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
  const rand = (lo,hi) => lo + Math.random()*(hi-lo);
  const canvas = name => {
    const el = doc.createElement('canvas');
    el.className = name;
    el.setAttribute('aria-hidden','true');
    return el;
  };
  const sky = canvas('siteFlakes'), drift = canvas('siteBank'), spray=canvas('siteSpray');
  const air = sky.getContext('2d'), ground = drift.getContext('2d'), powder=spray.getContext('2d');
  if (!air || !ground || !powder) return;
  spray.hidden=true;
  (stage || body).prepend(sky);
  body.append(drift,spray);
  const controls = doc.createElement('div'), toggle = doc.createElement('button');
  const clear = doc.createElement('button'), tip = doc.createElement('span');
  controls.className = 'winterControls';
  clear.type = toggle.type = 'button';
  clear.textContent = 'Shovel snow';
  tip.textContent = 'Snow piles up as you browse. Tap a drift to clear a patch.';
  controls.append(tip,clear,toggle);
  shell.append(controls);
  let off = read(key)==='off', active = false, raf = 0, last = 0, t = 0, nextEdge = 0;
  let w = 0, h = 0, bankH = 0, pitch = 0, depth = [], limit = [], fall = [], puff = [];
  const root = doc.documentElement;
  // The tab remembers a small profile of the snowbank, never browsing history.
  // Time away from the page doesn't bury it. A new visit starts with fresh snow.
  const driftKey = key + '_bank2';
  let settled = 0, remembered = 0;
  function saveBank(){
    if(!w||!depth.length)return;
    try{
      const profile=Array.from({length:101},(_,i)=>Math.round(10000*depth[Math.round(i*(depth.length-1)/100)]/h));
      sessionStorage.setItem(driftKey,JSON.stringify([Date.now(),Math.min(600,settled),profile]));
    }catch{}
  }
  function resumeBank(){
    try{
      const [when,elapsed,profile]=JSON.parse(sessionStorage.getItem(driftKey));
      if(!Number.isFinite(when)||when>Date.now()||Date.now()-when>1800000||
         !Number.isFinite(elapsed)||elapsed<0||elapsed>600||!Array.isArray(profile)||
         profile.length!==101||!profile.every(p=>Number.isFinite(p)&&p>=0&&p<3000))return;
      settled=elapsed;
      for(let i=0;i<depth.length;i++){
        const x=i/(depth.length-1)*100,j=Math.floor(x),f=x-j;
        depth[i]=Math.min(limit[i],(profile[j]*(1-f)+profile[Math.min(100,j+1)]*f)*h/10000);
      }
      paintBank(true);
    }catch{}
  }
  // Depth in screen heights per second. The first dusting is fast and the
  // long tail is steady. A patch that was just cleared drifts back in slowly.
  function accumulation(i){
    const d=depth[i]/h;
    return Math.min(1080,h)*(.00022+.00105*Math.exp(-settled/29))*
      (.83+limit[i]/bankH*.38)*(1-.28*Math.min(1,d/.14));
  }
  function dimensions(el, ctx, width, height, dpr) {
    el.width = Math.round(width*dpr);
    el.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function resize(){
    const oldDepth = depth, oldLimit = limit;
    w = Math.max(1,root.clientWidth);
    h = Math.max(1,innerHeight);
    bankH = Math.max(1,Math.round(Math.min(h*.265,256)));
    controls.style.setProperty('--snow-clearance',bankH+'px');
    const dpr = Math.min(1.5,devicePixelRatio||1);
    dimensions(sky,air,w,h,dpr);
    dimensions(drift,ground,w,bankH,dpr);
    dimensions(spray,powder,w,bankH,dpr);
    spray.style.height = drift.style.height = bankH+'px';
    const n = Math.ceil(w/5);
    pitch = w/n; depth = []; limit = [];
    const margin = Math.max(16,(w-(body.classList.contains('homePage')?1240:1160))/2);
    for(let i=0;i<=n;i++){
      const x = pitch*i, edge = Math.min(x,w-x);
      const slope = Math.max(0,1-edge/(margin+16));
      const hill = .5+.24*Math.sin(x*.018)+.14*Math.cos(x*.051)+.1*Math.sin(x*.084);
      const max = bankH*(.669+.148*hill+slope*slope*.168);
      const prev = Math.round(i/n*(oldDepth.length-1));
      limit.push(max);
      const start=.035+hill*.036+slope*slope*.112;
      depth.push(max*(oldDepth.length ? oldDepth[prev]/oldLimit[prev] : start));
    }
    if(!oldDepth.length)resumeBank();
    const count = Math.round(clamp(w*h/7400,54,225));
    fall = Array.from({length:count},(_,i)=>{
      const layer=Math.random();
      return {atRest:i>=density(count),x:rand(0,w),y:rand(-12,h),r:.65+layer*1.9,speed:22+layer*52,phase:rand(0,6.28),alpha:.2+layer*.54};
    });
    puff = [];
    paintBank(true);
  }
  function paintBank(refreshEdge=false){
    const c=ground;
    c.clearRect(0,0,w,bankH);
    // Only visible snow receives taps. If a link scrolls underneath the drift,
    // tapping the snow won't follow the link. Native scrolling still works.
    if(refreshEdge||t>=nextEdge){
      const edge=['0 100%'];
      for(let i=0;i<depth.length;i+=2)edge.push((i*pitch).toFixed(1)+'px '+(bankH-depth[i]).toFixed(1)+'px');
      edge.push('100% '+(bankH-depth.at(-1)).toFixed(1)+'px','100% 100%');
      drift.style.clipPath='polygon('+edge.join(',')+')';
      nextEdge=t+.2;
    }
    // The clipped bank and the thrown snow occupy separate layers.
    // Small rolling ridges in the snow catch cold blue shadows and warm light.
    for(let layer=0;layer<3;layer++){
      c.beginPath();c.moveTo(-1,bankH+1);
      for(let i=0;i<depth.length;i++){
        const x=i*pitch, d=depth[i];
        const factor=layer===0?1:layer===1?.75+.13*Math.sin(.036*x):.39+.12*Math.cos(.023*x);
        c.lineTo(x,bankH-d*factor);
      }
      c.lineTo(w+1,bankH+1);c.closePath();
      c.fillStyle=['#f7fbff','#d8e6f1','#b5cbde'][layer];c.fill();
    }
    if(!puff.length&&!spray.hidden){powder.clearRect(0,0,w,bankH);spray.hidden=true;}
    if(puff.length){
      spray.hidden=false;
      powder.clearRect(0,0,w,bankH);
      for(const p of puff){
        powder.globalAlpha=Math.min(1,p.life*3);
        powder.fillStyle='#fff';powder.beginPath();powder.arc(p.x,bankH-p.y,p.r,0,Math.PI*2);powder.fill();
      }
    }
  }
  function scoop(x,all=false){
    if(!active)return;
    const radius=clamp(w*.14,65,118);
    let lifted=0;
    for(let i=0;i<depth.length;i++){
      const d=Math.abs(i*pitch-x)/radius;
      if(!all&&d>=1)continue;
      const remove=depth[i]*(all?1:d<.4?1:.5+.5*Math.cos((d-.4)*Math.PI/.6));
      depth[i]-=remove;lifted+=remove;
    }
    if(lifted>1){
      for(let i=0;i<(all?40:19)&&puff.length<100;i++){
        const vx=rand(-104,104);
        puff.push({x:all?rand(0,w):x+vx*.23,y:rand(2,9),vx,vy:rand(75,205),r:rand(1,3.1),life:rand(.24,.58)});
      }
    }
    paintBank(true);saveBank();
  }
  const density=count=>Math.max(20,Math.round(count*(.44+.56*Math.exp(-settled/42))));
  function frame(now){
    if(!active)return;
    raf=requestAnimationFrame(frame);
    if(now-last<32)return;
    const dt=Math.min(.08,(now-last)/1000);
    t+=dt;last=now;settled=Math.min(600,settled+dt);
    // A brisk opening settles into a persistent flurry. Keep each flake
    // alive until it lands rather than removing it halfway down the page.
    const pace=.55+.45*Math.exp(-settled/38);
    const nextCount=density(fall.length);
    air.clearRect(0,0,w,h);air.fillStyle='#fffefa';
    const breeze=Math.sin(t*.61)*13;
    for(let n=0;n<fall.length;n++){
      const f=fall[n];if(f.atRest)continue;
      f.x+=(breeze+Math.cos(t*1.43+f.phase)*12)*dt; f.y+=f.speed*pace*dt;
      if(f.x<0)f.x+=w;if(f.x>w)f.x-=w;
      const idx=clamp(Math.round(f.x/pitch),0,depth.length-1);
      if(f.y>=h-depth[idx]){
        for(let j=Math.max(0,idx-4);j<=Math.min(depth.length-1,idx+4);j++){
          depth[j]=Math.min(limit[j],depth[j]+f.r*.15*pace*(1-Math.abs(idx-j)/5));
        }
        if(n>=nextCount){f.atRest=true;continue;}
        f.y=-5;f.x=rand(0,w);
      }
      air.globalAlpha=f.alpha;
      air.beginPath();air.arc(f.x,f.y,f.r,0,Math.PI*2);air.fill();
    }
    for(let i=0;i<depth.length;i++){
      depth[i]=Math.min(limit[i],depth[i]+dt*accumulation(i));
    }
    if(t-remembered>=12){saveBank();remembered=t;}
    for(const p of puff){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=445*dt;p.life-=dt;}
    puff=puff.filter(p=>p.life>0&&p.y>0);
    if(t>=nextEdge||puff.length||!spray.hidden)paintBank();
  }
  function sync(){
    const saved=read('snowmans_reduced_motion');
    const reduced=reduce?reduce.checked:saved===null?motion.matches:saved==='true';
    const enabled=!reduced&&!off;
    const playing=stage&&!stage.classList.contains('game-hidden');
    const open=doc.fullscreenElement||doc.webkitFullscreenElement||root.classList.contains('inHive');
    controls.hidden=!!(playing||open);
    controls.classList.toggle('snowing',enabled&&!playing&&!open);
    toggle.textContent=reduced?'Snowfall off (reduced motion)':off?'Snowfall off':'Snowfall on';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.disabled=reduced;
    tip.hidden=clear.hidden=!enabled;
    const next=!!(enabled&&!playing&&!open&&!doc.hidden);
    sky.hidden=drift.hidden=!next;
    if(active===next)return;
    active=next;
    if(!active){saveBank();spray.hidden=true;puff=[];cancelAnimationFrame(raf);return;}
    if(!w||w!==root.clientWidth||h!==innerHeight)resize();
    last=performance.now();raf=requestAnimationFrame(frame);
  }
  // A little forgiveness for fingers just above the snow on empty background.
  doc.addEventListener('click',e=>{
    if(!active||e.defaultPrevented||e.detail===0||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(e.target!==drift&&e.target.closest('a,button,input,select,textarea,summary,label,video,audio,canvas,svg,[role="button"],[contenteditable],#tourShell'))return;
    const x=clamp(e.clientX,0,w),level=depth[Math.round(x/pitch)];
    if(h-e.clientY<=Math.max(36,level+13))scoop(x);
  },{passive:true});
  clear.addEventListener('click',()=>scoop(w/2,true));
  toggle.addEventListener('click',()=>{
    off=!off;
    try{localStorage.setItem(key,off?'off':'on');}catch{}
    sync();
  });
  addEventListener('resize',()=>{if(active)resize();});
  addEventListener('pagehide',saveBank);
  addEventListener('pageshow',event=>{sync();if(event.persisted&&active)resumeBank();});
  addEventListener('storage',e=>{if(e.key===key)off=e.newValue==='off';sync();});
  for(const name of ['visibilitychange','fullscreenchange','webkitfullscreenchange'])doc.addEventListener(name,sync);
  motion.addEventListener?.('change',sync);
  reduce?.addEventListener('change',sync);
  const watcher=new MutationObserver(sync);
  if(stage)watcher.observe(stage,{attributes:true,attributeFilter:['class']});
  watcher.observe(root,{attributes:true,attributeFilter:['class']});
  body.classList.add('snowReady');
  sync();
})();

// A distinct illustrated view for tablets, graphics resets and devices
// without WebGL. It shares the same animal paths and projected hit areas.
import {pelletColors} from './pollen-watch.js?v=1-23-1';
import {drawDiagram} from './gate-plate.js?v=1-23-1';
import {noise} from './core.js?v=1-23-1';
import {scuffs} from './gate-traffic.js?v=1-23-1';
import {activeGuard} from './gate-ecology.js?v=1-23-1';
const tau=Math.PI*2;
export function flatEntrance(canvas,h){
  const c=canvas.getContext('2d',{alpha:false}),back=document.createElement('canvas'),ink=back.getContext('2d');
  const dpi=Math.min(devicePixelRatio,1.6),night=document.documentElement.dataset.theme==='dark';
  let key='',p,ctx;
  const color=v=>ctx.fillStyle=v;
  function line(a,b,k,width=1){
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=k;ctx.lineWidth=width;ctx.stroke();
  }
  function ellipse(x,y,a,b,k,t=0){
    ctx.beginPath();ctx.ellipse(x,y,a,b,t,0,tau);color(k);ctx.fill();
  }
  function segment(a,b,k,r=.22){
    const i=p(...a),j=p(...b);line(i,j,k,Math.max(.6,i.scale*r));
  }
  function panel(k,...points){
    ctx.beginPath();
    for(const [x,y,z] of points){const a=p(x,y,z);ctx.lineTo(a.x,a.y)}
    ctx.closePath();color(k);ctx.fill();
  }
  function wall(x,y,z,w,h,k){panel(k,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z])}
  function dot(x,y,z,a,b,k,rot=0){
    const q=p(x,y,z);ellipse(q.x,q.y,q.scale*a,q.scale*b,k,rot);
  }
  function paint(w,b,r,f,h){
    const wind=night?['#162c35','#805234','#172f2b']:['#83c2ca','#efdbaa','#6c904e'];
    const grad=ctx.createLinearGradient(0,0,0,b);
    wind.forEach((v,i)=>grad.addColorStop(i*.5,v));color(grad);ctx.fillRect(0,0,w,b);
    for(let i=0;i<64;i++)ellipse(noise(88,i)*w,noise(22,i)*b,5+i*.59,4+i*.54,i%2?'#50714843':'#fff3ba29');
    const half=f.landing/2,has=k=>r.signs.includes(k),dark=night?'#8ba996':'#b6caa9';
    wall(-186,0,-9,372,13,'#332421');
    wall(-186,12,0,372,210,night?'#a49e7e':'#e6ce9d');
    wall(-186,54,0,372,1.2,'#70502f');
    wall(-186,55,0,372,155,dark);
    wall(-186,12,.2,372,1.7,'#8a6038');
    wall(-186,13.7,.2,372,.5,'#fff6c6');
    for(let i=0;i<264;i++){
      const y=13+noise(344,i,5)*117,x=-183+noise(722,i,2)*344;
      segment([x,y,.3],[x+5+noise(355,i,4)*66,y+Math.sin(i)*.56,.3],i%3?'#43301a29':'#ffffde69',.07+i%5*.045);
    }
    for(const d of [-1,1]){
      wall(d===1?half:-186,.1,.1,186-half,11.9,'#bf8f55');
      wall(d===1?half:-186,1,.2,186-half,1.1,'#906234');
      for(let i=0;i<2;i++){
        const x=d*68,y=20+i*28;
        dot(x,y,1,2,2,'#805733');dot(x-.2,y+.2,2,1.54,1.54,'#beb399');
        segment([x-1,y+.6,2],[x+1,y-.6,2],'#473527',.46);
      }
    }
    panel(night?'#b38b5a':'#d8a86b',[-186,0,-9],[186,0,-9],[186,0,42],[-186,0,42]);
    wall(-186,-15,42,372,15,night?'#825a3f':'#ac7542');wall(-186,-1,42,372,1,'#e9bd7c');
    for(let i=0;i<195;i++){
      const z=noise(400,i)*42,x=-173+noise(366,i)*293;
      segment([x,.12,z],[x+(i%49),.12,z+.3],i%3?'#6d371e4a':'#ffe6b582',.12+i%4*.08);
    }
    panel('#2c15113b',[-186,.1,-9],[186,.1,-9],[186,.1,5],[-186,.1,5]);
    if(has('skunk'))for(const groove of scuffs){
      for(let i=1;i<groove.length;i++){
        const {x,z,d}=groove[i],a=groove[i-1];
        segment([a.x-a.d*.65,.12,a.z],[x-d*.65,.12,z],'#ffe4a7',d*.61);
        segment([a.x,.12,a.z],[x,.12,z],'#67341c',d);
      }
    }
    if(has('crack'))for(let i=0;i<7;i++)segment([60+Math.sin(i)*2,21+i*2,1],[60+Math.sin(i+1)*2,23+i*2,1],'#59422c',.86);
    if(has('mouse')||f.mode==='struggle')for(let i=0;i<45;i++){
      const x=has('mouse')?-30+Math.cos(i*71)*12:Math.cos(i*12)*51,z=16+Math.sin(i*41)*9;
      dot(x,.35,z,1.3,.48,i%3?'#fce49a':'#9f5e2b',i);
      if(i%2&&has('mouse'))segment([x-7,1,z+2],[x+1,3,z],i%3?'#9a7e41':'#dcc479',.75);
    }
    if(has('feed')){
      dot(-38,.5,25,6,2.9,'#a95514bd');dot(-39,1,26,3,.46,'#fff8ce',-.05);
      dot(-28,.5,29,1.4,.84,'#ab571bb0');
    }
    if(activeGuard(h)&&!r.example)for(let i=2-half;i<=half;i+=7)segment([i,.3,1],[i,11.5,1],'#85877a',1.15);
    if(f.outside){
      for(let i=-half-4;i<=half+4;i+=2.6)segment([i,0,5],[i,14,5],'#394f4b',.38);
      for(let i=0;i<=14;i+=2.8)segment([-half-4,i,5],[half+4,i,5],'#65766a',.4);
      wall(-half-6,14,5,f.landing+12,1.45,'#4b6867');
    }
    if(h.wild?.fence&&!r.example){
      for(let x=-164;x<165;x+=18)segment([x,-23,47],[x,-4,47],'#47473c',1.35);
      segment([-170,-5,47],[170,-5,47],'#7f8c7a',1.65);
    }
    if(has('frost'))for(let i=0;i<43;i++)dot(-76+i*3.4,7+Math.sin(i*7)*4,7+i%4,13,5+Math.sin(i),i%3?'#fffef1':'#dfedf1');
  }
  function bug(q,type){
    const {x,y,z,phase:t=0,a}=q,here=p(x,y,z);
    const ant=type==='ant',wasp=type==='wasp',fly=wasp||q.at==='air',dark='#261e1b',gold=wasp?'#ffdb32':'#efaa43';
    if(x>220||z<-3||here.x<-66||here.x>canvas.clientWidth+66)return;
    ctx.save();ctx.translate(here.x,here.y);ctx.scale(here.scale,here.scale);
    const there=q.at==='wall'?p(x+Math.cos(a),y+Math.sin(a),z):p(x+Math.cos(a),y,z-Math.sin(a));
    ctx.rotate(Math.atan2(there.y-here.y,there.x-here.x)+(ant?Math.PI:0));
    if(ant)ctx.scale(.32,.32);else if(wasp)ctx.scale(1.22,1.15);
    for(const d of [-1,1]){
      for(let j=0;j<3;j++){
        const u=(j-1)*2.7,v=u-1.25+Math.sin(t*1.9+j)*.38;
        line({x:-1+u*.47,y:0},{x:v,y:d*2.6},dark,.39);
        line({x:v,y:d*2.6},{x:v+u*.44,y:d*(fly?3.25:4)},dark,.28);
      }
      line({x:-4,y:0},{x:-6.3,y:1.1*d},dark,.24);line({x:-6.3,y:1.1*d},{x:-6.9,y:2*d},dark,.18);
      if(q.load)ellipse(1.48,d*2.9,1.35,.87,pelletColors[q.load],d*.36);
    }
    ellipse(2.93,0,3.5,1.84,dark);
    if(!ant){
      for(let j=0;j<4;j++){
        ctx.beginPath();ctx.ellipse(1.44+j*1.14,0,.62,1.71-Math.abs(j-1)*.3,0,-1.6,1.6);
        ctx.strokeStyle=gold;ctx.lineWidth=.71;ctx.stroke();
      }
    }
    ellipse(-1.47,0,2.12,1.97,dark);ellipse(-1.6,-.2,1.86,1.58,wasp||ant?'#3d3223':'#a56630');
    ellipse(-4.66,0,1.47,1.65,dark);
    for(const d of [-1,1]){
      ellipse(-4.44,d,1,.62,'#14191a');ellipse(-4.62,d,.3,.18,'#93a393');
      if(!ant){
        const flap=fly?Math.sin(t)*.39+.59:.08;
        ctx.save();ctx.translate(-1,.99*d);ctx.rotate(d*(.21+flap));
        ellipse(3.2,0,3.49,wasp?.72:1.09,fly?'#fffcdf90':'#fcf5d3bf');
        line({x:0,y:0},{x:6,y:.35*d},'#54453194',.146);line({x:2,y:0},{x:4,y:-.61*d},'#544531aa',.093);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  return {mode:'Illustrated',draw(w,b,s,r,f,view){
    if(s.study){
      if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(b*dpi)){
        canvas.width=Math.round(w*dpi);canvas.height=Math.round(b*dpi);key='';
      }
      c.setTransform(dpi,0,0,dpi,0,0);drawDiagram(c,w,b,s,view);return;
    }
    p=(x,y,z)=>view.project({x,y,z});
    const id=[w,b,s.x,s.y,s.z,s.yaw,s.pitch,s.zoom,r.signs,f.outside,f.landing,!!r.example].join('|');
    if(key!==id){
      canvas.width=back.width=Math.round(w*dpi);canvas.height=back.height=Math.round(b*dpi);
      ink.scale(dpi,dpi);ctx=ink;
      paint(w,b,r,f,h);key=id;
    }
    ctx=c;c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0);c.scale(dpi,dpi);
    for(const q of f.bees){
      if(q.z<0)continue;
      if(q.at==='wall')dot(q.x+1,q.y-1,0,2.8,5,'#21180f44',-.05);
      else if(q.z<40)dot(q.x+q.y*.22,.4,q.z+q.y*.1,5,1.9,q.y>5?'#43291c35':'#24170d53');
    }
    for(const q of f.ants)bug(q,'ant');
    for(const q of [...f.bees].sort((a,b)=>a.z-b.z))bug(q,'worker');
    if(f.wasp)bug(f.wasp,'wasp');
  },dispose(){back.width=1;back.height=1}};
}

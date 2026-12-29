/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com
 * A shared field illustration, wax texture and deterministic queen challenge. */
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
export function random(seed=82){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function sheet(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c;
}
function fill(ctx,color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function oval(ctx,x,y,rx,ry,angle,color){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
}
function ramp(ctx,h,colors){
  const gradient=ctx.createLinearGradient(0,0,0,h);
  colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
  return gradient;
}
export function paintPrairie(canvas,w,h,winter=false,studio=false){
  const c=canvas.getContext('2d'),rnd=random(370);
  const W=canvas.width=Math.round(w),H=canvas.height=Math.round(h);
  c.save();c.scale(W/1200,H/860);
  if(studio){
    const g=c.createRadialGradient(535,348,35,625,390,720);
    g.addColorStop(0,'#57432a');g.addColorStop(.52,'#332717');g.addColorStop(1,'#16120c');
    fill(c,g,0,0,1200,860);
    for(let k=0;k<210;k++)oval(c,rnd()*1200,rnd()*860,.6+1.1*rnd(),.8,0,'#ffc96633');
    c.restore();return;
  }
  const sky=winter?['#527698','#b6d2de','#ffe6be']:['#76aac1','#bdd3ca','#ffdfa6'];
  fill(c,ramp(c,460,sky),0,0,1200,860);
  let sun=c.createRadialGradient(938,186,5,938,186,310);
  sun.addColorStop(0,'#fff5cc');sun.addColorStop(.19,'#ffe0a27a');sun.addColorStop(1,'#fff3bb00');
  fill(c,sun,0,0,1200,550);
  oval(c,938,186,39,39,0,'#fff5d9');
  for(let i=0;i<15;i++){
    const x=rnd()*1320-100,y=58+rnd()*230;
    for(let k=0;k<12;k++)oval(c,x+k*16,y-16*Math.sin(k*.28),30+rnd()*55,6+rnd()*12,0,'#fffcf42b');
  }
  const bands=winter?['#8d9da0','#a0aba8','#bec9ca','#e6e6dc','#e3edee']:['#9a9b78','#a7a66b','#cbbb77','#97a058','#6d843d'];
  for(let i=0;i<5;i++){
    c.beginPath();c.moveTo(0,860);
    for(let x=0;x<=1210;x+=10)c.lineTo(x,323+i*49+Math.sin(.006*x+i*1.85)*23+Math.cos(.016*x-i)*5);
    c.lineTo(1210,860);c.fillStyle=bands[i];c.fill();
    if(i===1){
      for(let n=0;n<92;n++){
        const x=80+rnd()*1100,y=382+23*Math.sin(.006*x+1.85),s=6+rnd()*12;
        if(x>820&&x<1130||x<180)oval(c,x,y-s*.65,s*1.1,s,0,winter?'#828986':'#7e8650');
      }
      // A windmill and fence along the horizon.
      c.strokeStyle=winter?'#526378':'#555a43';c.lineWidth=2;
      c.beginPath();c.moveTo(149,387);c.lineTo(162,264);c.lineTo(174,387);
      for(let j=0;j<4;j++){c.moveTo(151+j*2,373-j*22);c.lineTo(171-j*2,353-j*22);}
      c.moveTo(162,264);c.lineTo(210,247);c.stroke();
      c.fillStyle='#867562';c.fillRect(197,241,15,14);
      c.save();c.translate(162,263);c.strokeStyle='#656455';
      for(let j=0;j<15;j++){c.rotate(Math.PI*2/15);c.beginPath();c.moveTo(0,0);c.lineTo(-4,33);c.lineTo(5,32);c.lineTo(0,13);c.fillStyle='#6f7366';c.fill();c.stroke();}
      c.restore();
    }
  }
  for(let n=0;n<16;n++){const x=75*n,y=483-14*Math.sin(n*.45);fill(c,'#53412b88',x,y-42,4,48);c.strokeStyle='#5c45298c';c.lineWidth=1;c.beginPath();c.moveTo(x,y-29);c.lineTo(x+75,454-14*Math.sin((n+1)*.45));c.stroke();}
  for(let i=0;i<3400;i++){
    const x=1200*rnd(),y=516+344*rnd(),size=1+(y-512)*.024;
    c.lineWidth=rnd()*2.7+.5;c.strokeStyle=winter?'#7e90a025':rnd()<.52?'#4e662c59':'#eac56566';
    c.beginPath();c.moveTo(x,y);c.lineTo(x+size*rnd(),y-size*(1+rnd()));c.stroke();
    if(!winter&&i%6===0)oval(c,x,y-size,size*.67,size*.4,0,rnd()<.63?'#e4b443':'#ffedb3');
  }
  if(winter)for(let i=0;i<165;i++)oval(c,rnd()*1200,rnd()*860,1.5,1.5,0,'#fff9f18e');
  c.restore();
}
export function woodGrain(){
  const c=sheet(768,320),p=c.getContext('2d'),rnd=random(948);
  fill(p,'#ead8b9',0,0,768,320);
  for(let i=0;i<490;i++){
    const y=rnd()*320,x=-40+rnd()*735;
    p.beginPath();p.lineWidth=.2+rnd()*2.6;p.strokeStyle=rnd()<.64?'#77400028':'#fff5bb52';
    p.moveTo(x,y);p.bezierCurveTo(x+40,y+rnd()*5,x+120,y-6,x+80+rnd()*430,y+rnd()*14-6);p.stroke();
  }
  for(const [x,y] of [[126,211],[585,55],[432,302]]){
    for(let i=0;i<5;i++){p.beginPath();p.ellipse(x,y,7+7*i,2+2*i,-.02,0,Math.PI*2);p.strokeStyle='#67351b50';p.lineWidth=2-i*.25;p.stroke();}
  }
  return c;
}
export const cells=[
  {key:'egg',name:'Eggs',x:.39,y:.55,text:'Look for a tiny white line in the bottom of an open cell. A honeybee egg usually hatches in about three days.'},
  {key:'larva',name:'Larvae',x:.61,y:.48,text:'The white curls are larvae. Nurse bees visit these open cells again and again to feed the growing young.'},
  {key:'brood',name:'Capped brood',x:.47,y:.76,text:'Under these tan wax lids, young bees finish developing. A worker usually takes about 21 days to go from egg to adult.'},
  {key:'pollen',name:'Pollen',x:.18,y:.42,text:'These ochre and orange patches are pollen packed into cells. Pollen supplies protein and other nutrients for raising young bees.'},
  {key:'honey',name:'Capped honey',x:.74,y:.13,text:'These pale wax caps cover stored honey. On a brood frame you’ll often see an arc of honey along the top, above the growing bees.'}
];
export function combArt(field=null){
  const w=1792,h=768,canvas=sheet(w,h),c=canvas.getContext('2d'),rnd=random(2025);
  const r=21,dx=Math.sqrt(3)*r,dy=r*1.5;
  const spots=[];
  function hex(x,y,size){
    c.beginPath();
    for(let k=0;k<6;k++){let a=(k+.5)*Math.PI/3;c.lineTo(x+Math.cos(a)*size,y+Math.sin(a)*size);}
    c.closePath();
  }
  fill(c,'#ab5c19',0,0,w,h);
  for(let row=0;row<=h/dy+1;row++){
    for(let col=-1;col<=w/dx+1;col++){
      const x=col*dx+(row%2)*dx*.5,y=row*dy,u=x/w,v=y/h;
      const d=Math.hypot((u-.5)*2.27,(v-.69)*1.91)+.105*(rnd()-.45);
      let what=d>1.026?4:d>.79?3:2;
      if(d<.78&&Math.hypot((u-.39)*7.4,(v-.55)*4.8)<.91)what=0;
      if(d<.78&&Math.hypot((u-.61)*7.1,(v-.48)*4.3)<.91)what=1;
      if(rnd()<.058)what=5;
      for(let n=0;n<cells.length;n++)if(Math.hypot(u-cells[n].x,(v-cells[n].y)*.44)<.041)what=n;
      if(field)what=field(u,v,row,col);
      spots.push({u,v,what});
      const color=[['#5e3415','#351704'],['#875223','#45210c'],['#bb6d26','#d99043','#c37c30','#d59a52'],['#e98618','#f8c037','#ca631e','#ffb136','#b44813'],['#f4d18b','#ffe3ac','#edd093','#edd6a2'],['#301509','#613614']][what];
      const colr=color[Math.floor(rnd()*color.length)];
      hex(x,y,r);c.fillStyle='#b26923';c.fill();c.strokeStyle='#ffcf6b';c.lineWidth=2;c.stroke();
      hex(x,y,r-1.4);c.fillStyle=colr;c.fill();
      const capped=what===2||what===4;
      c.save();c.clip();
      const g=c.createLinearGradient(x-r*.45,y-r,x+r*.45,y+r);
      g.addColorStop(0,capped?'#fff4ad8a':'#120600bd');g.addColorStop(.48,'#c7752106');g.addColorStop(1,capped?'#58260e70':'#ffb23574');fill(c,g,x-r,y-r,2*r,2*r);
      if(capped||what===3){
        for(let m=0;m<25;m++)oval(c,x+(rnd()-.5)*r*1.8,y+(rnd()-.5)*r*1.82,rnd()*2+.3,rnd()*1.2,0,rnd()<.5?'#74330830':'#ffefbe50');
      }else if(what===0){
        oval(c,x,y,2.45,7.1,.32+rnd()*.38,'#f8f1d9');
      }else if(what===1){
        c.save();c.translate(x,y);c.rotate(rnd()*6);
        for(let j=0;j<11;j++){
          const a=j*.48;oval(c,Math.cos(a)*8,Math.sin(a)*8,4.8,4.9,a,'#c69965');
          oval(c,Math.cos(a)*8,Math.sin(a)*8-.68,4.5,4.4,a,'#ffedc3');
        }
        c.restore();
      }
      c.restore();
    }
  }
  return {canvas,spots};
}
export function cellAt(spots,u,v){
  let best=Infinity,result=5;
  for(const s of spots){const d=(s.u-u)**2+((s.v-v)*.43)**2;if(d<best){best=d;result=s.what;}}
  return result;
}
// Same arrangement in both renderers. Keep the marked examples clear.
export function beesOnFrame(seed=81){
  const rnd=random(seed),list=[];
  for(let i=0;i<2600&&list.length<51;i++){
    let u=.06+rnd()*.88,v=.105+rnd()*.79;
    if(!list.length&&(u<.2||u>.8||v<.22||v>.77))continue;
    if(cells.some(s=>Math.hypot(s.x-u,(s.y-v)*.43)<.061))continue;
    // Relax spacing in dense areas, keeping the whole queen and example cells clear.
    const space=i<1300?.059:i<2000?.054:.049;
    if(list.some(b=>Math.hypot(b.u-u,(b.v-v)*.43)<(b.queen?.087:space)))continue;
    list.push({u,v,angle:rnd()*Math.PI*2,phase:rnd()*7,queen:!list.length});
  }
  return list;
}
export function beePose(bee,time){
  return {u:bee.u+.004*Math.sin(bee.phase+time*.9),v:bee.v+.009*Math.sin(bee.angle+time*.81),angle:bee.angle+.21*Math.sin(time*1.11+bee.phase)};
}
export function flatBee(c,x,y,size,angle,queen,flap=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/100,size/100);
  oval(c,4,4,49,18,0,'#3214057a');
  c.strokeStyle='#291609';c.lineWidth=2.5;
  for(let s of [-1,1]){
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(-21+10*i,8*s);c.lineTo(i*16-29,20*s);c.lineTo(i*29-40,25*s);c.stroke();}
    c.beginPath();c.moveTo(-35,s*3);c.lineTo(-50,9*s);c.lineTo(-53,16*s);c.stroke();
  }
  oval(c,20,0,queen?40:28,queen?13:16,0,queen?'#9e4819':'#362010');
  for(let j=0;j<4;j++)oval(c,5+j*(queen?12:10),0,queen?5:3,Math.max(4,(queen?12:16)-Math.abs(j-1)*2),0,queen?'#d87d27':'#eeac33');
  oval(c,-13,0,17,17,0,'#b5701e');oval(c,-14,0,11,13,0,'#513115');
  oval(c,-36,0,12,14,0,'#231812');
  for(let s of [-1,1]){oval(c,6,s*(14+flap),23,7,s*.28,'#fff6d9b9');oval(c,-39,s*8,4,4,0,'#110c07');}
  c.restore();
}

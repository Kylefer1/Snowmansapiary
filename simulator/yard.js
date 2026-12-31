import {perchOf} from './scouts.js?v=1-23-1';
import {fieldReport} from './flora.js?v=1-23-1';
// A layered prairie cutaway. The static landscape is painted once per change.
// Flight paths, the farm road and the selected stand share the same coordinates.
import {watchReport} from './gate-ecology.js?v=1-23-1';
import {cross,pitch} from './ground.js?v=1-23-1';
import {season,sky,noise} from './core.js?v=1-23-1';
import {PLOTS,OFFERS} from './data.js?v=1-23-1';

const PI=Math.PI;
export function layout(g,preview=1){
  const lot=g.hives.filter(h=>h.site===g.location);
  const page=Math.max(0,Math.floor((lot.find(h=>h.id===g.selected)?.plot||0)/8));
  const slots=lot.filter(h=>Math.floor(h.plot/8)===page);
  if(!g.started){
    const kit=OFFERS[g.offer]||OFFERS.field;
    slots.push({id:0,plot:preview,tilt:g.prep&&g.prep!=='found'?.15:PLOTS[preview][2],stand:g.stand||'blocks',parts:{super:!!kit.super},width:kit.width});
  }
  return slots.map(h=>{
    const i=h.plot%8;
    const [x,y]=[[.22,.695],[.457,.76],[.68,.71],[.849,.78],[.31,.59],[.51,.58],[.658,.575],[.81,.61]][i];
    return {h,x,y,scale:(i>3?.62:i===1?1:.86)*(slots.length>4?.87:1)};
  }).sort((a,b)=>a.y-b.y);
}
export function paintYard(canvas,g,update,preview=1){
  const bounds=canvas.getBoundingClientRect(),aspect=bounds.width/Math.max(1,bounds.height);
  const H=760,W=H*aspect,ratio=Math.min(2,Math.max(.76,canvas.clientHeight/H*devicePixelRatio));
  if(W<10)return ()=>{};
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
  const back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;
  const front=document.createElement('canvas');front.width=canvas.width;front.height=canvas.height;
  const ctx=canvas.getContext('2d',{alpha:false});
  let c=back.getContext('2d',{alpha:false});
  ctx.scale(ratio,ratio);c.scale(ratio,ratio);
  const w=sky(g),winter=season(g.day)==='Winter',fall=season(g.day)==='Fall',snow=w.snow||g.hives.some(h=>h.site===g.location&&h.snow>=3);
  const warm=fall||w.drought,storm=w.wet||w.name==='Gusts';
  const sun=!storm&&!snow,dark=document.documentElement.dataset.theme==='dark';
  const imp=g.sites.find(s=>s.key===g.location)?.improved||{};
  const flowers=fieldReport(g,undefined,w).sources;
  const yardFlowers=Math.min(194,Math.floor(66*flowers.reduce((n,x)=>n+x.bloom*(.42+x.near*7),0)));
  const hives=layout(g,preview),k=Math.min(W/970,1.32),yard=g.location==='yard',m=Math.max(.82,Math.min(1.12,k));
  let seed=11;
  const rnd=()=>noise(91,seed++,53);
  function fill(color){c.fillStyle=color;c.fill()}
  function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
  function grad(y0,y1,...colors){const t=c.createLinearGradient(0,y0,0,y1);colors.forEach((s,i)=>t.addColorStop(i/(colors.length-1),s));return t}
  function oval(x,y,a,b,color,rot=0){c.beginPath();c.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),rot,0,PI*2);fill(color)}
  function line(x,y,a,b,color,size=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=size;c.stroke();
  }
  function poly(color,...args){
    c.beginPath();c.moveTo(args[0],args[1]);
    for(let i=2;i<args.length;i+=2)c.lineTo(args[i],args[i+1]);c.closePath();fill(color);
  }
  function group(x,y,size,draw){
    c.save();c.translate(x,y);c.scale(size,size);draw();c.restore();
  }
  const palette=snow?['#b7cdd1','#d5dfe0','#f7f1df','#9eb8bb','#597d7c','#355a52']:winter?['#92b3ba','#bdc9b7','#e8d5ae','#bda17b','#958462','#555c43']:warm?['#8cab9d','#a6b090','#ecd090','#dbab58','#aa8b42','#525e36']:['#82ae9c','#a3bf83','#ced573','#a9b548','#748f40','#315f39'];
  const leaves=fall?['#724132','#94452b','#b5662a','#d38c32','#edb84a']:['#214f3c','#326744','#4d7e41','#79a047','#acbf55'];
  const stroke=()=>rnd()<.5?'#fff9de14':'#1c342614';
  // Dawn sky and distant moisture bands
  rect(0,0,W,H,grad(0,378,...(dark?(storm?['#0d2631','#2d4751','#74736d']:['#103142','#355a64','#cd8256']):storm?['#9cb3bc','#c7d4d1','#e6dbc2']:snow?['#96bac9','#d5e2dd','#f4e9d3']:['#77baca','#b2dcdb','#f7e5b7'])));
  const sx=W*.71,sy=dark?246:196;
  if(sun){
    const glow=c.createRadialGradient(sx,sy,20,sx,sy,240);
    glow.addColorStop(0,dark?'#ffac5a85':'#fff5b591');glow.addColorStop(1,'#fff5b500');rect(0,0,W,450,glow);
    oval(sx,sy,53,53,dark?'#ffd48a':'#fff4bc');
  }
  function cloud(x,y,s){
    group(x,y,s,()=>{
      for(let i=0;i<24;i++){
        const a=rnd()*185-92,b=24+23*Math.cos(a/38);
        oval(a,y*.005-rnd()*b,32+rnd()*56,5+rnd()*13,dark?'#ffd2a523':storm?'#d7e0df57':'#fff9dc8a');
      }
      rect(-115,0,240,2,'#fffdf031');
    });
  }
  cloud(W*.17,204,1);cloud(W*.91,150,.74);cloud(W*.49,276,.69);cloud(W*.76,244,.46);
  for(let i=0;i<118;i++){
    const x=rnd()*W,y=rnd()*320;line(x,y,x+3+rnd()*58,y-2,'#fff6d633',.7);
  }
  // Rolling pasture, distant windbreak and cultivated fields.
  function ground(base,amp,shade,phase){
    c.beginPath();c.moveTo(0,H);
    for(let x=-5;x<W+7;x+=5)c.lineTo(x,base+Math.sin(x*.007+phase)*amp+Math.sin(x*.013+phase)*amp*.21);
    c.lineTo(W,H);fill(shade);
  }
  ground(316,12,palette[0],1);ground(330,9,palette[1],3);ground(345,17,palette[2],5);
  for(let x=-24;x<W+30;x+=5+rnd()*7){
    const y=339+Math.sin(x*.007+3)*11;
    oval(x,y,8+rnd()*15,5+rnd()*11,palette[rnd()<.5?0:1]);
  }
  ground(365,12,palette[3],8);
  for(let i=0;i<90;i++){const x=rnd()*W,y=348+rnd()*42;line(x,y,x+rnd()*85,y+3,stroke(),2)}
  function house(x,y,size,red=false){
    group(x,y,size,()=>{
      const col=red?'#ae4c31':'#f4dcb3';
      rect(-51,-53,80,55,col);rect(29,-53,52,55,red?'#783e2c':'#ac875d');
      poly('#f2d6a2',-51,-52,-12,-92,29,-52);poly('#624f3e',-16,-94,44,-94,89,-52,26,-52);
      poly(snow?'#f3ebdb':'#425e5d',-60,-51,-15,-98,33,-51,26,-51,-15,-88,-52,-51);
      rect(55,-102,11,32,'#8d664c');rect(53,-104,15,5,'#663c2e');
      for(let j=0;j<6;j++)line(36+j*8,-48,36+j*8,-2,'#4e453323',1);
      rect(-25,-43,26,45,'#523c32');rect(-22,-40,19,42,red?'#804431':'#487161');
      if(red){line(-22,-39,-3,-2,'#f1dcac',3);line(-3,-39,-22,-2,'#f1dcac',3)}
      for(const dx of [-45,8,42,63]){rect(dx,-41,12,17,'#fff0c7');rect(dx+2,-39,8,13,dark?'#ffbf55':'#40585c');line(dx+6,-39,dx+6,-25,'#fff0c7',1)}
      line(-54,0,85,0,'#694e3d',3);
    });
  }
  function tree(x,y,s){
    group(x,y,s,()=>{
      oval(8,0,58,8,'#213e3036');
      poly('#614432',-12,0,-5,-100,-18,-123,0,-105,12,-151,7,-74,12,0);
      for(let i=0;i<9;i++)line(0,-46-i*8,(i%2?1:-1)*(22+rnd()*46),-102-rnd()*52,'#604d31',5);
      if(!winter||snow)for(let i=0;i<88;i++){
        const a=rnd()*PI*2,r=Math.sqrt(rnd());
        const x=Math.sin(a)*r*75,y=-130+Math.cos(a)*r*54;
        const v=Math.max(0,Math.min(4,Math.floor(1.6-y*.006-x*.012-(y+130)*.021+rnd()*1.2)));
        const shade=snow?['#335951','#456c5e','#607f6f','#bdcfc3','#e1e3d4'][v]:leaves[v];
        oval(x,y,11+rnd()*22,11+rnd()*25,shade);
        for(let i=0;i<6;i++)oval(x+rnd()*42-17,y+rnd()*28-16,2+rnd()*5,2+rnd()*3,stroke(),rnd()*PI);
      }
    });
  }
  house(W*.79,353,.68*m,true);house(W*.12,357,.58*m);tree(W*.70,363,.4*m);
  if(!yard)house(W*.33,360,.8*m,true);
  const wx=W*.605,wy=351;
  group(wx,wy,.84*m,()=>{
    line(-18,0,0,-125,'#586b5f',3);line(18,0,0,-125,'#586b5f',3);
    for(let i=1;i<5;i++){line(-i*3,-123+i*22,i*3+3,-101+i*22,'#5b6656',2);line(i*3,-123+i*22,-i*3-3,-101+i*22,'#5b6656',2)}
    rect(-17,-100,34,4,'#465852');
    poly('#a85942',0,-126,45,-145,44,-122,0,-129);
    c.translate(0,-130);
    for(let i=0;i<16;i++){c.rotate(PI/8);poly('#67756c',0,0,31,0,35,7,14,3);line(13,1,36,5,'#f1ead4',1)}
    oval(0,0,5,5,'#604331');
  });
  for(let i=0;i<19;i++){
    const x=rnd()*W;tree(x,363+rnd()*10,(.08+rnd()*.12)*m);
  }
  rect(0,370,W,26,snow?'#a1b2b2':'#a59577');rect(0,374,W,15,snow?'#a3b2b0':'#7c7867');
  for(let i=0;i<W;i+=48)rect(i,381,20,1,'#f6d89d');
  // Cache the near pasture, fence and apiary on a transparent layer.
  // Road users are composited behind this layer, even when a hive roof overlaps the road.
  c=front.getContext('2d',{alpha:true});c.scale(ratio,ratio);
  // Near pasture, cast shadows and fence rails.
  ground(398,4,grad(390,780,palette[2],palette[3],palette[4],palette[5]),0);
  for(let i=0;i<2500;i++){
    const x=rnd()*W,y=400+rnd()*355;
    oval(x,y,rnd()*6+.5,rnd()*1.8+.4,stroke(),rnd()*.13);
  }
  if(imp.access||yard){
    c.beginPath();c.moveTo(W*.16,391);c.bezierCurveTo(W*.16,466,W*.53,473,W*.78,780);
    c.lineTo(W*1.11,780);c.bezierCurveTo(W*.66,511,W*.25,464,W*.193,391);fill(snow?'#c4ccc250':'#f4d79771');
  }
  for(let j=0;j<2;j++){
    const Y=398+j*16;
    rect(0,Y,W,7,'#906e4c');rect(0,Y,W,4,'#d9b77d');rect(0,Y,W,1,'#ffdfa3');
  }
  for(let x=2;x<W;x+=64*m){
    rect(x,384,9,50,'#815a38');rect(x,384,6,50,'#c99a61');poly('#f3d596',x,384,x+4,380,x+9,384);
    for(let y of [399,415])oval(x+3,y,1,1,'#4c4736');
  }
  for(let i=0;i<W;i+=9)oval(i,431+rnd()*4,4+rnd()*9,1+rnd()*(imp.hedge?47:8),snow?'#e4e6d8':leaves[1+Math.floor(rnd()*3)]);
  tree(-12,465,1.44*m);tree(W+38,445,1.57*m);
  if(imp.gravel||!g.started&&g.prep==='drains')for(let i=0;i<720;i++){const x=W*(.11+rnd()*.78);oval(x,465+rnd()*135,1+rnd()*6,2+rnd()*2,rnd()<.5?'#93836799':'#f8ddb18a')}
  if(imp.water)group(W*.333,604,m,()=>{
    oval(11,2,41,6,'#182c2838');rect(-6,-56,12,56,'#937355');rect(-18,-4,36,5,'#aa8d67');
    oval(0,-56,40,13,'#78624c');oval(0,-61,42,11,'#edcd8c');oval(0,-62,37,8,'#71abc0');oval(-7,-65,18,1,'#fff1cb');
  });
  function flower(x,y,size,kind){
    group(x,y,size,()=>{
      const stem=Math.sin(x)*8;
      line(0,0,stem,-37,'#426237',1.7);
      oval(6,-13,10,3,'#4c7736',-.58);oval(-6,-19,10,3,'#749338',.65);
      c.translate(stem,-38);
      if(kind===0){
        for(let j=0;j<12;j++){c.rotate(PI/6);oval(0,-8,2.55,6.1,j%2?'#fff1a5':'#f8ba35')}
        oval(0,0,6,6,'#6d4122');oval(-1,-1,4,4,'#985a20');
        for(let i=0;i<10;i++)oval(rnd()*7-3.5,rnd()*7-3.5,.6,.65,'#ffdb74');
      }else if(kind===1){
        for(let i=0;i<7;i++){c.rotate(2*PI/7);oval(0,-4,2.1,4,'#fff2cb')}
        oval(0,0,2.8,2.8,'#e49b27');
      }else for(let i=0;i<9;i++)oval(Math.sin(i*2.4)*3,-i*1.9,3,2.2,i%2?'#a092d8':'#786095',i%2?-.46:.46);
    });
  }
  for(let i=0;i<820;i++){
    const x=rnd()*W,y=425+rnd()*237,dist=(y-395)/245;
    if(!snow)line(x,y,x+4*dist,y-rnd()*14*dist,rnd()<.5?'#5a762d88':'#fee08077',.55+dist);
    if(!winter&&!snow&&i<yardFlowers)flower(x,y,dist*(.25+.54*rnd()),i%3);
  }
  function paintedBox(x,y,s,side,tone,shade,height=49){
    const width=128;
    rect(x,y,width,height,tone);
    poly(shade,x+width,y,x+width+side,y-17,x+width+side,y+height-17,x+width,y+height);
    for(let i=0;i<19;i++){
      const dy=rnd()*height;
      line(x+2+rnd()*60,y+dy,x+68+rnd()*57,y+dy+rnd()*1.5,'#80581e17',.4+rnd());
    }
    rect(x,y+height-2,width,2,'#5839249e');
    rect(x+41,y+13,46,9,'#97642e83');rect(x+42,y+14,44,4,'#46372499');
    rect(x+42,y+21,44,1,'#fff5cc');
    for(const dx of [4,123])for(const dy of [6,height-8])oval(x+dx,y+dy,1.6,1.6,'#72513f');
    for(let i=0;i<height-5;i+=9){rect(x+121,y+i,7,5,'#a0682e33');rect(x,y+i,6,5,'#9c69352a')}
  }
  function drawHive(o){
    const {x,y,scale:s,h}=o;
    group(x*W,y*H,m*s,()=>{
      if(h.puddle>.2&&!snow){
        const r=Math.min(1,h.puddle*.56);
        oval(-42,8,64*r,10*r,'#82aabaad');oval(-3,6,70*r,13*r,'#78a2a798');
        oval(-45,9,27*r,1.6*r,'#d1efdf');oval(-72,4,14*r,1.2*r,'#d1efdf');
      }
      c.rotate(Math.max(-.14,Math.min(.14,cross(h)*.01745)));
      oval(21,4,124,18,'#30413140',-.055);oval(14,0,98,10,'#263d3250');
      const stand=h.stand;
      if(stand!=='ground'){
        for(const side of [-1,1]){
          const d=side*50;
          if(h.barrier)oval(d+2,1,stand==='blocks'?28:19,5,'#cc9a44');
          if(stand==='blocks'){
            poly('#686b60',d+12,-23,d+42,-35,d+42,-13,d+12,0);
            rect(d-20,-23,32,23,'#a9a993');rect(d-17,-19,11,13,'#62665c');rect(d-3,-19,11,13,'#62665c');
          }else{
            rect(d-5,-40,11,41,stand==='metal'?'#3d5453':'#875835');rect(d-12,-4,25,5,'#354c44');
          }
        }
      }
      c.translate(0,stand==='ground'?23:stand==='blocks'?0:-13);
      c.save();
      c.scale(1,1+pitch(h)*.012);
      rect(-79,-33,145,10,'#956132');
      poly('#dfb67b',-79,-33,-43,-52,102,-52,66,-33);
      rect(-71,-40,130,8,'#3d2f22');
      c.restore();
      const dark=h.dead,box=dark?'#a79877':'#f9efd3',edge=dark?'#756651':'#cbb681';
      paintedBox(-71,-97,s,34,box,edge,57);
      let top=-97;
      if(h.parts.expansion){top-=53;paintedBox(-71,top,s,34,dark?'#897e68':'#78b0a1',dark?'#695a4c':'#376f63',53)}
      if(h.parts.super){const height=h.parts.super.depth==='shallow'?30:39;top-=height;paintedBox(-71,top,s,34,dark?'#b29f76':'#f7c34c',dark?'#786749':'#cc8c30',height)}
      if(h.drain){
        rect(-30,top+5,48,17,'#34504b');rect(-27,top+8,42,11,'#f1ddaa');
        for(let i=0;i<4;i++)rect(-24+10*i,top+9,6,9,h.drain.residue?'#bc6829':'#df9a36');
      }
      if(h.feeder==='top'||h.feeder==='sealed'){top-=12;rect(-71,top,128,12,'#518576')}
      if(h.insulated){rect(-71,top,128,-41-top,'#416556ba');rect(-69,top+3,5,-48-top,'#a0b798')}
      rect(-77,top-11,140,13,'#55747a');
      poly('#395051',63,top-11,99,top-29,99,top-16,63,top+2);
      poly(snow?'#f8f5e8':'#e0e0cb',-77,top-11,-41,top-30,99,top-30,63,top-11);
      line(-77,top-10,62,top-10,'#fbf4d2',2);
      if(h.parts.strap)rect(-50,top-12,7,-17-top,'#c96b3c');
      if(h.monitor){rect(18,-70,26,16,'#224d47');rect(22,-67,18,10,h.monitor.broken?'#de6b42':'#b8cd85')}
      if(h.vent==='upper')oval(30,top+10,5,4,'#563d25');
      if(h.reduced){rect(-71,-40,53,7,'#b77e43');rect(15,-40,44,7,'#b77e43')}
      if(h.parts.guard)for(let i=-67;i<=57;i+=8)rect(i,-39,2,6,'#b6c7bd');
      if(h.wild?.shield){
        rect(-32,-50,53,18,h.wild.shield<20?'#744e30':'#496266');
        for(let i=-30;i<=19;i+=4)rect(i,-48,.88,15,'#c0d3c8');
        for(let j=-48;j<-33;j+=5)rect(-32,j,53,1,'#c0d3c8');
      }
      if(h.wild?.fence){
        rect(-78,-26,143,4,'#6f5741');
        for(let i=-76;i<=63;i+=13)rect(i,-31,2,20,'#695741');
      }
      if(h.snow>2)oval(-10,-22,83,22,'#edeedf');
      if(h.feeder==='open'||h.feeder==='entrance'){rect(-61,-54,24,25,'#adcab8');rect(-64,-35,30,7,'#624a2f')}
      if(h.weeds>44&&!snow){
        for(const end of [-1,1])for(let i=0;i<13;i++){
          const p=(50+i*2)*end,start=stand==='ground'?-20:stand==='blocks'?1:11;
          const high=(h.weeds-30)*(.37+.48*noise(17,i,91));
          poly(i%2?'#527139':'#7e923c',p-2,start,p+Math.sin(i)*11,start-high,p+2,start);
        }
      }
      if(h.ants>1)for(let i=0;i<16;i++)oval(-50+rnd()*5,-3-i*2.4,1,.8,'#3d2c1c');
      if(imp.shade){line(-93,-4,-93,-208,'#564336',5);line(104,-15,104,-218,'#564336',5);poly('#396f5dcc',-97,-205,101,-222,145,-253,-63,-233)}
    });
  }
  for(const o of hives)drawHive(o);
  if(g.gear.warehouse)house(W*.295,408,.68*m,true);
  if(g.shop.open)group(W*.13,522,.7*m,()=>{
    rect(-53,-45,105,41,'#bf8a4f');rect(-48,-106,6,67,'#744b28');rect(41,-106,6,67,'#744b28');
    for(let j=0;j<7;j++){rect(-64+j*18,-106,18,30,j%2?'#ece1be':'#bc553b');oval(-55+j*18,-76,9,5,j%2?'#ece1be':'#bc553b')}
  });
  if(!snow)for(let i=0;i<350;i++){
    const x=rnd()*W,y=654+rnd()*164,mag=Math.min(1.4,(Math.abs(x-W/2)/W+.25)*1.93);
    line(x,y,x-9+rnd()*23,y-rnd()*74*mag,['#385f35','#628340','#73933b','#9ca443','#1d5239'][i%5],1+rnd()*4);
    if(!winter&&i%6===0)flower(x,y,(.75+rnd()*1.25)*mag,i%4===0?0:i%4===2?2:1);
  }
  for(let i=0;i<W*7;i++){
    const x=rnd()*W,y=rnd()*H;
    line(x,y,x+rnd()*3,y+1,stroke(),.5);
  }
  if(dark){
    rect(0,273,W,H-273,grad(273,760,'#0d252b00','#0c293895','#06232b73','#061f27b0'));
    for(const o of hives){
      const halo=c.createRadialGradient(o.x*W,o.y*H-113,8,o.x*W,o.y*H-113,148);
      halo.addColorStop(0,'#ffb85526');halo.addColorStop(1,'#ffb85500');rect(0,0,W,H,halo);
    }
  }
  const swarms=g.swarms.filter(s=>s.site===g.location);
  const perch=swarms.length?perchOf(g,swarms[0]):null;
  let animation=0,last=-1000;
  const motion=g.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function neighbor(t){
    // On the public side of the fence. This is scenery, with no random draws.
    const x=W+64-(t*19+W*.31)%(W+238),step=t*4.8;
    if(x<-52||x>W+105)return;
    group(x,394,.79*m,()=>{
      c.lineCap='round';
      const bounce=Math.abs(Math.cos(step))*2;
      oval(1,0,17,3,'#21392d54');
      for(const d of [-1,1]){
        const p=d*Math.sin(step),k=7*p;
        line(0,-21-bounce,-3+k*.65,-11, d===1?'#364956':'#293944',5);
        line(-3+k*.65,-11,k,-2-Math.max(0,Math.cos(step)*d)*4,'#2a3f4c',4);
        line(k-3,-1-Math.max(0,Math.cos(step)*d)*4,k+1,-1-Math.max(0,Math.cos(step)*d)*4,'#413830',3);
      }
      group(0,-bounce,1,()=>{
        oval(1,-30,6,13,'#a34932',-.09);
        oval(-1,-45,5,6,'#c99165');oval(.2,-48,5.7,4,'#394339');
        line(-9,-47,1,-47,'#29423b',2);
        line(1,-35,-1,-28,'#e48343',4);line(-1,-28,-10,-27,'#d79b76',3);
        line(-10,-27,-33,-9,'#503c2f',1);
      });
      const dog=step*1.8;
      oval(-36,0,16,2,'#21392d45');
      for(const d of [-1,1])for(const dx of [-6,6])line(-36+dx,-7,-36+dx+d*Math.sin(dog+dx*.1)*4,-1,'#763f27',2);
      oval(-36,-8,10,4.7,'#985533');oval(-46,-13,5,5,'#b26a36');
      oval(-50,-12,4,2.6,'#eed2a3');oval(-46,-14,1.8,3.7,'#613721');oval(-48.5,-15,.8,.8,'#202b24');
      line(-28,-8,-23,-14+Math.sin(dog)*3,'#945635',3);line(-43,-13,-44,-9,'#286459',2);
    });
  }
  const passingBird=g.started&&hives.some(({h})=>!h.dead&&watchReport(g,h,w).signs.includes('bird'));
  function swallow(t){
    const u=(t*.052+.32)%1,flap=Math.sin(t*13)*8,x=u*(W+175)-80;
    group(x,210+46*Math.sin(u*7.5)+Math.sin(t*2.6)*7,Math.max(.7,m),()=>{
      c.rotate(.28*Math.cos(u*7.5));
      poly('#182c3e',-5,-2,-24,-9,-14,0,-26,11,-3,4);
      poly('#1d364d',-2,-1,6,-4,1,-19-flap,-15,-30-flap);
      oval(0,0,12,4.5,'#102e43',-.06);oval(1,2,9,2.5,'#eac698',-.12);
      oval(10,-2,5,4.1,'#173241');oval(12,-.3,3,2,'#c8744a');
      poly('#151e2a',13,-4,19,-1,13,-1);
      poly('#253848',7,-2,-3,-2,-18,9+flap,-32,12+flap,-14,12+flap,-3,7+flap);
    });
  }
  c=ctx;
  function animate(ms){
    if(motion)animation=requestAnimationFrame(animate);
    if(ms-last<1000/24||document.hidden)return;
    last=ms;const t=ms*.001;
    c.drawImage(back,0,0,W,H);
    if(passingBird)swallow(t);
    if(yard||g.gear.truck){
      const u=(t*33+W*.33)%(W+147)-70;
      group(u,382,.63*m,()=>{
        rect(-38,-17,79,14,'#a64f37');rect(-7,-30,31,15,'#af5132');rect(-3,-27,22,9,'#dae7d7');
        rect(-39,-20,28,5,'#f4cc81');rect(35,-14,7,4,'#fff5cc');rect(-39,-5,82,3,'#c5c3ab');
        for(const dx of [-24,24]){oval(dx,-3,8,8,'#362e2a');oval(dx,-3,3.5,3.5,'#b8b8a7')}
      });
    }
    if(yard&&g.started&&!storm&&w.temp>40&&w.temp<93)neighbor(t);
    c.drawImage(front,0,0,W,H);
    for(const o of hives){
      const h=o.h,u=o.x*W,v=o.y*H;
      if(h.dead||w.flight<=.07||h.snow>=3&&h.vent!=='upper')continue;
      const qty=h.adult?Math.min(47,Math.round((h.adult[3]/410+6)*w.flight)+(h.rob?16:0)):14;
      for(let i=0;i<qty;i++){
        const a=t*(.36+noise(11,i)*.43)+i*1.436,vary=(Math.sin(a)+1)*.5;
        const x=u+m*o.scale*(-17+Math.sin(a*2.4)*vary*175+Math.sin(i)*10);
        const y=v+m*o.scale*(-38-Math.pow(vary,1.6)*(60+noise(43,i)*150)+Math.cos(a*5+i)*5);
        oval(x,y,2.65,1.65,'#422e18',a);oval(x+.5,y,1.38,1.53,'#eaaa38',a);oval(x,y-2,2.35,1.1,'#fffcdbd9',Math.sin(a*33));
      }
    }
    if(perch){
      const offset=perch.x<.5?1:-1,xx=perch.x*W,yy=perch.y*H;
      const root=offset>0?-12:W+12;
      line(root,yy+6,xx,yy-24,'#503724',10*m);
      line(root,yy+1,xx,yy-28,'#87713d',4*m);
      line(xx-offset*32,yy-21,xx+offset*48,yy-39,'#63422b',4*m);
      for(let j=0;j<15;j++){
        const x=xx+offset*(25+noise(j,20)*47),y=yy-42+noise(j,18)*19;
        oval(x,y,(8+noise(2,j)*8)*m,4*m,j%2?'#416030':'#768634',Math.sin(j)*1.35);
      }
      const moving=swarms[0].attempted,fly=w.flight>.14&&!w.wet;
      for(let j=0;j<171;j++){
        const i=j*2.39,r=22*m*Math.sqrt(j/171),active=moving||fly&&j<9;
        const x=xx+Math.cos(i)*r+(active?Math.sin(t*1.73+i)*77:Math.sin(t+i)*1.3);
        const y=yy+Math.sin(i)*r*1.42+(active?Math.cos(t*1.77+i*5)*31:0);
        oval(x,y,3.45,2.45,j%4?'#3d291d':'#cb8f35',i);
        if(j%6===0)oval(x,y-1,3.4,1.6,'#f2edd47d',i);
      }
    }
    if(!storm)for(let j=0;j<4;j++){
      const x=(W*.21+j*29+t*10)%(W+38)-20,y=148+Math.sin(j*5)*12+Math.sin(t+j)*4;
      const up=Math.sin(t*3+j)*3;
      line(x-6,y-3-up,x,y,'#415b55',1.5);line(x,y,x+6,y-3-up,'#415b55',1.5);
    }
    if(w.wet)for(let j=0;j<120;j++){
      const x=noise(101,j)*W+Math.sin(t+j)*5,y=(noise(21,j)*H+t*(snow?42:402))%H;
      if(snow)oval(x,y,1.7,1.7,'#fffef1d7');else line(x,y,x-3,y+12,'#dfeced77',1.1);
    }
  }
  update(hives.map(o=>({...o,label:o.h.id?o.h.name:PLOTS[preview][0]})),perch?{...perch,id:swarms[0].id}:null);
  animate(0);
  return ()=>cancelAnimationFrame(animation);
}

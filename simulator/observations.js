import {pollenPlate,pollenScale} from './pollen-plate.js?v=1-24-0';
import {rimPlate,lidPlate,spiderPlate} from './jump-plate.js?v=1-24-0';
import {cellClue,isCupFace} from './queens.js?v=1-24-0';
import {droneCard,queenCard,cellNames,cellInfo,cellCards,drawSection,droneEyes} from './field-lens.js?v=1-24-0';
export {cellNames,cellInfo,cases};
import {cases,flatPest,mm} from '../hive-pests.js?v=health1';
import {flatBee} from '../hive-art.js';
import {drawComb,readCell,fieldWidth,frameMM} from './frame-surface.js?v=1-24-0';
import {frameCrowd,onComb} from './frame-motion.js?v=1-24-0';
import {clamp,noise} from './core.js?v=1-24-0';
import {planFace} from './comb-plan.js?v=1-24-0';
import {workers,brood} from './colony.js?v=1-24-0';

export const species=[
  ...cases.slice(0,3).map(x=>({name:x.title,size:x.size,body:x.lesson+' '+x.limits,features:x.parts.map(p=>p[0]).join(' · '),scale:x.scale,span:x.span})),
  {name:'Worker honey bee',size:'Worker • about 13 mm in this model',features:'Antennae · paired wings · pollen baskets',body:'Workers tend brood, process food, guard the door and forage. A pollen load hints at forage, but cannot establish queen status.',scale:5,span:20},
  {name:'Queen honey bee',size:'Illustrative queen • about 17 mm',features:'Long abdomen · six legs · smooth back',body:'The queen lays eggs. A queen seen on one visit may be unmated or taking a brood break. Fresh eggs are a clue to recent laying.',scale:5,span:23},
  {name:'Jumping spider',size:'Family Salticidae • 9 mm model body',features:'Eight walking legs · large front eyes · short palps',body:'A visual hunter stalks flies and other small prey, then pounces. It uses silk but does not build a capture web. Some larger jumpers take a bee occasionally. A healthy colony usually barely notices. Counts here are game events, never a real daily feeding rate.',scale:2,span:20},
  queenCard,
  {name:'Fly',size:'Representative fly • about 6 mm',features:'One pair of wings · large eyes · six legs',body:'This small visitor is possible food for a jumping spider. A fly resting on the rim does not diagnose trouble in the hive.',scale:1,span:8},
  droneCard,...cellCards
];
export function frameData(g,h,n,side,layer='body',waxPixels=4){
  const seed=g.seed+h.id*491+n*241+side*97+(layer==='super'?503:layer==='expansion'?733:0);
  const layout=planFace(h,layer,n,side,seed);
  const {upper,outside,storage,stores,formed,profile}=layout,comb=drawComb(layout.comb,layout.wood,waxPixels);
  // Each queen has one location on this day. A mother and a young
  // daughter can occupy different frames during quiet supersedure.
  const first=g.day<12||g.difficulty==='easy',position=noise(g.seed,g.day,h.id+807);
  const queenFace=first?0:Math.floor(noise(g.seed,g.day,h.id+809)*2);
  const queenBox=h.superCells?.[0]?'super':h.parts.expansion&&brood(h)>=8400&&!first&&position>.63?'expansion':'body';
  const center=Math.floor(h.width/2);
  const queenN=center+(first||queenBox==='super'?0:Math.floor(position*4)-1);
  const primary=layer===queenBox&&n===queenN&&side===queenFace&&['laying','virgin'].includes(h.queen);
  const younger=h.royal?.mother&&h.royal.step!=='cell'&&layer==='body'&&n===(queenN===center+1?center:center+1)&&side!==queenFace;
  const queen=!!(primary||younger);
  const specimens=[];
  if(h.mites>0&&(h.mites>=4||noise(g.seed,g.day,h.id)<Math.min(.55,h.mites*.08))&&n===Math.floor(h.width/2))specimens.push(0);
  if(h.beetles>1&&(n===1||h.beetles>=5))specimens.push(1);
  if(h.moth>1&&(n===h.width||h.moth>=4))specimens.push(2);
  const pests=specimens.map(index=>({index,mode:'frame',part:-1,site:{x:cases[index].x,y:cases[index].y}}));
  const clue=cellClue(h);
  const cup=!outside&&isCupFace(h,n,side,layer)?{
    u:clue===3?.53:.69,v:Math.max(.082,(clue===3?.49:.82)*formed),
    kind:clue===3?'Replacement cell':clue===2?'Developing queen cell':'Empty queen cup',
    full:clue>=2
  }:null;
  // One visible drone is a representative example, never a count. Give
  // it a separate place on the comb, away from the queen and pest models.
  const males=h.males||0;
  const showMale=males>0&&layer!=='super'&&!outside&&(
    (males>=80&&n===Math.floor(h.width/2)&&side===0)||
    noise(seed,g.day,384)<clamp(males/1800,.005,.39));
  const bees=frameCrowd({seed:seed+g.day*253,height:comb.height,count:workers(h),queen,drone:showMale,
    cup,pests,storage,formed,outside,fullness:stores,attended:h.queen==='laying'});
  return {comb,bees,pests,queen:bees.some(b=>b.queen),cup,drone:bees.some(b=>b.drone),outside,layer,storage,upper,profile};
}
// Same evidence and specimen controls on the illustrated, low-power path.
export function illustrated(canvas){
  const c=canvas.getContext('2d');
  let frame=null,projected=[],pose=null;
  function draw(state,t){
    const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(devicePixelRatio,1.5);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingQuality='high';c.clearRect(0,0,w,h);
    const {stage,subject,zoom,yaw,pitch}=state;
    const target=subject!==null?400:stage==='frame'?570:460;
    const k=Math.min(w/target,h/(stage==='frame'&&subject===null?315:410))*zoom;
    const cx=w/2+state.x,cy=h/2+state.y;
    const spin=yaw+pitch*.35;
    projected=[];c.save();c.translate(cx,cy);c.rotate(spin);c.scale(k,k);
    const mark=(x,y,index)=>projected.push({x:cx+k*(x*Math.cos(spin)-y*Math.sin(spin)),y:cy+k*(x*Math.sin(spin)+y*Math.cos(spin)),index});
    let grip=null,pins=[];
    const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
    pose={cx,cy,k,spin,width:state.width};
    if(subject!==null){
      if(subject<3)flatPest(c,{index:subject,mode:'specimen',part:-1});
      else if(subject===5){
        pins=spiderPlate(c,414/species[5].span).map(([x,y],i)=>({
          x:cx+k*(x*Math.cos(spin)-y*Math.sin(spin)),y:cy+k*(x*Math.sin(spin)+y*Math.cos(spin)),i
        }));
      }
      else if(subject===7){
        for(const d of [-1,1]){
          for(let j=-1;j<=1;j++)box(0,j*45,d*102,5,'#352e26');
          c.beginPath();c.ellipse(0,0,54,126,0,0,Math.PI*2);c.fillStyle='#284848';c.fill();
          c.beginPath();c.ellipse(d*59,39,35,123,-d*.46,0,Math.PI*2);c.fillStyle='#b5ececc4';c.fill();
          c.beginPath();c.ellipse(d*23,-105,26,37,0,0,Math.PI*2);c.fillStyle='#993729';c.fill();
        }
      }
      else if(subject===3&&state.detail===3){pollenPlate(c,state.loadTime);pins[3]={x:cx,y:cy,i:3}}
      else if(subject===6||subject>=9)drawSection(c,subject,state.study,!!frame?.cup?.full);
      else {
        flatBee(c,0,0,subject===3?268:290,0,subject===4);
        if(subject===8)droneEyes(c,0,0,290,0);
      }
    }else if(state.rim){
      rimPlate(c,state.rimTime,state.hunt,.68,mark,state.trace);
    }else if(stage==='frame'&&frame){
      const factor=490/fieldWidth,depth=frame.comb.height*factor;
      box(-266,-depth/2-16,532,depth+32,'#a66328');box(-277,-depth/2-27,554,22,'#f5c378');
      c.drawImage(frame.comb.canvas,-245,-depth/2,490,depth);
      for(const b of frame.bees){
        const p=onComb(b,t,state),x=p.x*factor-245,y=p.y*factor-depth/2;
        const length=(b.drone?15:13)*factor;
        flatBee(c,x,y,length,p.angle,b.queen);if(b.drone)droneEyes(c,x,y,length,p.angle);
        mark(x,y,b.queen?4:b.drone?8:3);
      }
      if(frame.cup){
        const a=frame.cup,x=(a.u-.5)*490,y=(a.v-.5)*depth;
        c.fillStyle='#cd7c28';c.beginPath();c.ellipse(x,y,5.2,a.full?12:5.5,0,0,Math.PI*2);c.fill();
        c.fillStyle='#804620';c.beginPath();c.ellipse(x,y+3,3,2,0,0,Math.PI*2);c.fill();mark(x,y,6);
      }
      for(const p of frame.pests){
        const x=(p.site.x-.5)*490,y=(p.site.y-.5)*depth,f=frameMM/mm;
        c.save();c.translate(x,y);c.scale(f,f);c.translate(-x,-(p.site.y-.5)*210);
        flatPest(c,p);c.restore();mark(x,y,p.index);
      }
    }else{
      box(-152,-94,304,234,'#825531');box(-168,138,336,20,'#ad7e44');
      for(let j=0;j<state.width;j++)box(-140,-90+j*13,280,10,'#f3bd6a');
      if(stage==='open'){
        const bx=0,by=-90+(state.frame-1)*13,shift=95*(state.pull||0);
        if(state.cloth){
          box(-145,-92,290,Math.max(0,by+90),'#7fb5a5');
          box(-145,by+13,290,Math.max(0,42-by-13),'#7fb5a5');
        }
        box(-140,by,280,11,'#663814');
        if(shift>0)box(-127,by-shift+6,254,shift,'#b77631');
        box(-141,by-shift,282,10,'#ffae21');
        if(state.ready)grip={x:cx+k*(bx*Math.cos(spin)-(by-shift)*Math.sin(spin)),y:cy+k*(bx*Math.sin(spin)+(by-shift)*Math.cos(spin))};
      }
      box(-152,42,304,93,'#ebc571');box(-151,87,302,43,'#efdfba');box(-57,113,114,9,'#46311f');
      if(stage==='closed')box(-165,-120,330,163,'#a1b2a9');
      else if(state.spider||state.trace==='traces'){c.save();c.translate(-106,36);lidPlate(c,490/fieldWidth,state.trace);c.restore();mark(-106,36,5)}
    }
    c.restore();
    const unit=subject===3&&state.detail===3?pollenScale(state.loadTime):subject===3?268/13:subject===4?345/17:subject===8?290/15:
      subject>=9?160/5.3*(state.study===4?.8:1):subject===6?13:subject!==null?414/species[subject].span:490/fieldWidth;
    const vy=stage==='closed'?(state.held==='smoker'?115:-35):stage==='open'?-85+(state.frame-1)*13:0;
    const tool={x:cx-vy*k*Math.sin(spin),y:cy+vy*k*Math.cos(spin)};
    return {marks:projected,pins,grip,tool,scale:k*(subject===null&&state.rim?.68:unit)};
  }
  function hit(x,y){
    if(!frame||!pose)return null;
    const {cx,cy,k,spin}=pose;
    const u=((x-cx)*Math.cos(spin)+(y-cy)*Math.sin(spin))/(490*k)+.5;
    const v=(-(x-cx)*Math.sin(spin)+(y-cy)*Math.cos(spin))/(490*frame.comb.height/fieldWidth*k)+.5;
    return readCell(frame.comb,u,v);
  }
  function pickBar(x,y){
    if(!pose)return null;
    const {cx,cy,k,spin}=pose;
    const u=((x-cx)*Math.cos(spin)+(y-cy)*Math.sin(spin))/k;
    const v=(-(x-cx)*Math.sin(spin)+(y-cy)*Math.cos(spin))/k;
    const i=Math.floor((v+90)/13)+1;
    return Math.abs(u)<=140&&i>0&&i<=pose.width?i:null;
  }
  return {mode:'Illustrated',draw,hit,pickBar,setFrame:f=>{frame=f},dispose(){}};
}

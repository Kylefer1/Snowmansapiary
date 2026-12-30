import {cases,flatPest,mm} from '../hive-pests.js?v=health1';
import {combArt,beesOnFrame,beePose,flatBee,cellAt} from '../hive-art.js';
import {clamp,noise,sum} from './core.js?v=1-2';
import {superRoom,built} from './woodware.js?v=1-2';
import {workers,brood} from './colony.js?v=1-2';

export const species=[
  ...cases.slice(0,3).map(x=>({name:x.title,size:x.size,body:x.lesson+' '+x.limits,features:x.parts.map(p=>p[0]).join(' · '),scale:x.scale,span:x.span})),
  {name:'Worker honey bee',size:'Worker • about 13 mm in this model',features:'Antennae · paired wings · pollen baskets',body:'Workers tend brood, process food, guard the door and forage. A pollen load hints at forage, but cannot establish queen status.',scale:5,span:20},
  {name:'Queen honey bee',size:'Illustrative queen • about 17 mm',features:'Long abdomen · six legs · smooth back',body:'The queen lays eggs. A queen seen on one visit may be unmated or taking a brood break. Fresh eggs are a clue to recent laying.',scale:5,span:23},
  {name:'Jumping spider',size:'Family Salticidae • 9 mm model body',features:'Eight walking legs · large front eyes · short palps',body:'A visual hunter stalks flies and other small prey, then pounces. It uses silk but does not build a capture web. Some larger jumpers take a bee occasionally. A healthy colony usually barely notices. Counts here are game events, never a real daily feeding rate.',scale:2,span:20},
  null, // index 6 is the interactive queen cell
  {name:'Fly',size:'Representative fly • about 6 mm',features:'One pair of wings · large eyes · six legs',body:'This small visitor is possible food for a jumping spider. A fly resting on the rim does not diagnose trouble in the hive.',scale:1,span:8}
];
export const cellNames=['Fresh egg','Curled larva','Capped brood','Pollen stores','Capped honey','Empty cell'];
export const cellInfo=['A tiny upright egg suggests recent laying.','A nurse-fed larva rests in an open cell.','A developing bee lies under a tan wax cap. Look at the patch, not just one cell.','Workers store pollen for the nursery.','Pale wax covers ripened stores. Leave the colony a reserve.','An empty cell can be newly emerged, unused or part of a patchy brood pattern.'];
export function frameData(g,h,n,side,layer='body'){
  const storage=layer==='super'||(layer==='expansion'&&brood(h)<8400);
  const seed=g.seed+h.id*491+n*241+side*97+(layer==='super'?503:layer==='expansion'?733:0);
  const center=Math.abs(n-(h.width+1)/2)/h.width;
  const upper=layer==='super'&&center<=.08&&!!h.superCells?.some(x=>x);
  const ages=upper?h.superCells:h.superCells?h.eggs.map((x,i)=>x-h.superCells[i]):h.eggs;
  const outside=storage||center>.32,eggs=sum(ages.slice(0,3)),larva=sum(ages.slice(3,9)),capped=sum(ages.slice(9));
  const crowd=clamp(brood(h)/16000,.21,1);
  const formed=built(h.parts[layer==='body'?'frames':layer]);
  const stores=layer==='super'?clamp(h.crop/Math.max(1,superRoom(h)),0,.99):clamp(h.honey/850,.02,.96);
  const comb=combArt((u,v,row,col)=>{
    const j=noise(seed,row,col),r=Math.hypot(u-.46-.06*side,(v-.59)*.58)+j*.043;
    if(formed<1&&v>formed+(j-.5)*.05)return 5;
    if(j<(h.viral>.8?.14:.036))return 5;
    if(upper&&r<.16){
      if(eggs&&u<.46)return 0;
      if(larva&&v<.6)return 1;
      return capped?2:larva?1:0;
    }
    if(layer==='super')return h.crop&&j<stores*1.4&&v<.38+stores?4:5;
    if(outside)return j<stores+.05&&v<.4+stores*.65?4:h.pollen>25&&j>.86?3:5;
    if(r<.37*crowd){
      if(eggs&&Math.hypot(u-.43,v-.55)<.125)return 0;
      if(larva&&Math.hypot(u-.59,v-.58)<.137)return 1;
      if(capped)return 2;
      if(larva||eggs)return larva?1:0;
    }
    if(r<.45*crowd&&h.pollen>3)return 3;
    return h.honey&&v<stores*.74&&j<.86?4:5;
  });
  // A queen has one location per simulated day. The opening lesson puts her in the center.
  const first=g.day<12||g.difficulty==='easy',position=noise(g.seed,g.day,h.id+807);
  const queenFace=first?0:Math.floor(noise(g.seed,g.day,h.id+809)*2);
  const queenBox=h.superCells?.[0]?'super':h.parts.expansion&&brood(h)>=8400&&!first&&position>.63?'expansion':'body';
  const queen=layer===queenBox&&n===Math.floor(h.width/2)+(first||queenBox==='super'?0:Math.floor(position*4)-1)&&side===queenFace&&['laying','virgin'].includes(h.queen);
  const bees=beesOnFrame(seed).slice(0,Math.round(clamp(workers(h)/790,8,48)));
  bees[0].queen=queen;
  const specimens=[];
  if(h.mites>0&&(h.mites>=4||noise(g.seed,g.day,h.id)<Math.min(.55,h.mites*.08))&&n===Math.floor(h.width/2))specimens.push(0);
  if(h.beetles>1&&(n===1||h.beetles>=5))specimens.push(1);
  if(h.moth>1&&(n===h.width||h.moth>=4))specimens.push(2);
  const pests=specimens.map(index=>({index,mode:'frame',part:-1,site:{x:cases[index].x,y:cases[index].y}}));
  const clear=bees.filter(b=>b.queen||!pests.some(p=>Math.hypot(p.site.x-b.u,(p.site.y-b.v)*.43)<.055));
  const cup=!outside&&(h.cells>0||h.queen==='raising')?{
    u:h.queen==='raising'?.53:.69,v:h.queen==='raising'?.49:.82,
    kind:h.queen==='raising'?'Replacement cell':h.cells>=4?'Developing queen cell':'Empty queen cup',
    full:h.queen==='raising'||h.cells>=4
  }:null;
  return {comb,bees:clear,pests,queen,cup,outside,layer,storage,upper};
}
function spider2d(c){
  c.save();c.scale(17,17);c.lineCap='round';c.lineJoin='round';
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(s,-1+i*.72);c.lineTo(s*(4.2+Math.sin(i)*1.3),-4+i*2.5);c.lineTo(s*(6+Math.sin(i)*1.3),-5+i*3.2);c.strokeStyle='#704832';c.lineWidth=.87;c.stroke();
    }
  }
  function oval(x,y,a,b,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
  oval(0,2,2.7,3.2,'#9a724e');oval(0,-1.65,3.4,2.86,'#69452f');
  for(const s of [-1,1]){
    oval(s*1.28,-2.27,1.15,1.15,'#211d21');oval(s*1.28-.3,-2.55,.31,.31,'white');
    oval(s*2.75,-1.7,.48,.48,'#1b1512');oval(s*.83,-4.2,.67,.94,'#70b0a1');
  }
  c.restore();
}
// Same evidence and specimen controls on the illustrated, low-power path.
export function illustrated(canvas){
  const c=canvas.getContext('2d');
  let frame=null,projected=[],pose=null;
  function draw(state,t){
    const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(devicePixelRatio,1.5);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    const {stage,subject,zoom,yaw,pitch}=state;
    const target=subject!==null?400:stage==='frame'?570:460;
    const k=Math.min(w/target,h/(stage==='frame'&&subject===null?315:410))*zoom;
    const cx=w/2+state.x,cy=h/2+state.y;
    const spin=yaw+pitch*.35;
    projected=[];c.save();c.translate(cx,cy);c.rotate(spin);c.scale(k,k);
    const mark=(x,y,index)=>projected.push({x:cx+k*(x*Math.cos(spin)-y*Math.sin(spin)),y:cy+k*(x*Math.sin(spin)+y*Math.cos(spin)),index});
    let grip=null;
    const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
    pose={cx,cy,k,spin,width:state.width};
    if(subject!==null){
      if(subject<3)flatPest(c,{index:subject,mode:'specimen',part:-1});
      else if(subject===5)spider2d(c);
      else if(subject===7){
        for(const d of [-1,1]){
          for(let j=-1;j<=1;j++)box(0,j*45,d*102,5,'#352e26');
          c.beginPath();c.ellipse(0,0,54,126,0,0,Math.PI*2);c.fillStyle='#284848';c.fill();
          c.beginPath();c.ellipse(d*59,39,35,123,-d*.46,0,Math.PI*2);c.fillStyle='#b5ececc4';c.fill();
          c.beginPath();c.ellipse(d*23,-105,26,37,0,0,Math.PI*2);c.fillStyle='#993729';c.fill();
        }
      }
      else flatBee(c,0,0,subject===3?268:290,0,subject===4);
    }else if(stage==='frame'&&frame){
      box(-266,-122,532,244,'#a66328');box(-277,-134,554,22,'#f5c378');
      c.drawImage(frame.comb.canvas,-245,-105,490,210);
      for(const b of frame.bees){
        const p=beePose(b,t),x=(p.u-.5)*490,y=(p.v-.5)*210;
        flatBee(c,x,y,13*mm*490/3.59,p.angle,b.queen);mark(x,y,b.queen?4:3);
      }
      if(frame.cup){
        const a=frame.cup,x=(a.u-.5)*490,y=(a.v-.5)*210;
        c.fillStyle='#cd7c28';c.beginPath();c.ellipse(x,y,8,a.full?21:8,0,0,Math.PI*2);c.fill();
        c.fillStyle='#804620';c.beginPath();c.ellipse(x,y+5,5,3,0,0,Math.PI*2);c.fill();mark(x,y,6);
      }
      for(const p of frame.pests){flatPest(c,p);mark((p.site.x-.5)*490,(p.site.y-.5)*210,p.index)}
    }else{
      box(-152,-94,304,234,'#825531');box(-168,138,336,20,'#ad7e44');
      for(let j=0;j<state.width;j++)box(-140,-90+j*13,280,10,'#f3bd6a');
      if(stage==='open'){
        const bx=0,by=-90+(state.frame-1)*13,shift=95*(state.pull||0);
        box(-140,by,280,11,'#663814');
        if(shift>0)box(-127,by-shift+6,254,shift,'#b77631');
        box(-141,by-shift,282,10,'#ffae21');
        if(state.ready)grip={x:cx+k*(bx*Math.cos(spin)-(by-shift)*Math.sin(spin)),y:cy+k*(bx*Math.sin(spin)+(by-shift)*Math.cos(spin))};
      }
      box(-152,42,304,93,'#ebc571');box(-151,87,302,43,'#efdfba');box(-57,113,114,9,'#46311f');
      if(stage==='closed')box(-165,-120,330,163,'#a1b2a9');
      else if(state.spider){c.save();c.translate(-106,36);c.scale(.14,.14);spider2d(c);c.restore();mark(-106,36,5)}
    }
    c.restore();
    return {marks:projected,grip,scale:k*(subject!==null?414/species[subject].span:mm*490/3.59)};
  }
  function hit(x,y){
    if(!frame||!pose)return null;
    const {cx,cy,k,spin}=pose;
    const u=((x-cx)*Math.cos(spin)+(y-cy)*Math.sin(spin))/(490*k)+.5;
    const v=(-(x-cx)*Math.sin(spin)+(y-cy)*Math.cos(spin))/(210*k)+.5;
    return u>=0&&u<=1&&v>=0&&v<=1?cellAt(frame.comb.spots,u,v):null;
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

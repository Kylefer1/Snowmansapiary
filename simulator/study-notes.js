// Field notebook pins. A pin has one stable key per topic and uses no
// simulation RNG or transaction ID. It captures only visible observations.
// No hive name, player notes, search terms or hidden biology are stored.
import {outstanding,openBills,dueIn} from './supplier-bills.js?v=1-23-4';
import {receivable} from './buyers.js?v=1-23-4';
import {observedGrids} from './face-log.js?v=1-23-4';
import {inventory} from './pollen-watch.js?v=1-23-4';
import {activeFrameRecord} from './frame-rack.js?v=1-23-4';
import {check,choice,amount,hive,sky} from './core.js?v=1-23-4';

export const shelves={
  brood:'Brood & queens',
  door:'At the entrance',
  season:'Through the year',
  health:'Health & monitoring',
  business:'Honey & business'
};
export const index={
  mites:{group:'health',kind:'sample',title:"What does a mite count mean?"},
  brood:{group:'brood',kind:'visit',title:"A patch of empty cells"},
  queen:{group:'brood',kind:'visit',title:"Two queens in one hive?"},
  gap:{group:'brood',kind:'visit',title:"When will new eggs appear?"},
  swarm:{group:'door',kind:'gate',title:"Where will the swarm go?"},
  robbing:{group:'door',kind:'gate',title:"Busy entrance or a raid?"},
  pollen:{group:'door',kind:'loads',title:"What do loaded legs tell us?"},
  nutrition:{group:'brood',kind:'grid',title:"Can a heavy hive run short of pollen?"},
  dearth:{group:'season',kind:'weather',title:"Flowers with little nectar"},
  grain:{group:'brood',kind:'rack',title:"Would you replace this dark comb?"},
  overnight:{group:'door',kind:'summer',title:"Can the hive cool down overnight?"},
  water:{group:'door',kind:'gate',title:"A beard of bees in the heat"},
  winter:{group:'season',kind:'sample',title:"The workers that see spring"},
  condensation:{group:'season',kind:'weather',title:"Snow, air and a wet cover"},
  stores:{group:'season',kind:'stores',title:"Food the cluster can reach"},
  history:{group:'health',kind:'outcome',title:"What happened to this colony?"},
  pests:{group:'health',kind:'visit',title:"Who damaged the comb?"},
  spider:{group:'door',kind:'lid',title:"Under the lid with a jumper"},
  handling:{group:'health',kind:'visit',title:"Reading a disturbed colony"},
  protection:{group:'health',kind:'kit',title:"Can guards still sting?"},
  sensor:{group:'health',kind:'sensor',title:"Can a scale count bees?"},
  coverage:{group:'health',kind:'coverage',title:"How many workers fit on a face?"},
  space:{group:'brood',kind:'visit',title:"Space the bees can use"},
  honey:{group:'business',kind:'honey',title:"Which stores can I sell?"},
  stall:{group:'business',kind:'honey',title:"What did the stall earn?"},
  terms:{group:'business',kind:'bills',title:"What if the customer pays late?"},
  debt:{group:'business',kind:'money',title:"Cash today, bills tomorrow"},
  brand:{group:'business',kind:'brand',title:"Artwork, marks and notices"},
  weather:{group:'season',kind:'weather',title:"Does a wet forecast rule out flight?"}
};
import {decisions,encounters} from './lid.js?v=1-23-4';
const recordBounds={
  outcome:[[0,4],[0,6],[0,6],[0,6],[0,1]],
  grid:[[1,10],[0,1],[0,1],...Array(7).fill([0,144])],
  loads:[[0,12],[0,12],[0,12],[0,12],[0,12],[0,5],[0,3]],
  kit:[[0,2],[2,80],[0,1],[0,1],[0,1],[0,3],[0,1],[0,1]],
  coverage:[[1,10],[0,1],[0,2],[0,1728],[0,3000]],
  lid:[[0,3],[0,3],[0,30],[0,30],[0,7],[0,7]],
  sample:[[0,300],[0,1],[0,1]],
  visit:[[0,1],[0,1],[0,3],[0,1],[0,1],[0,1000000],[0,1000000],[0,3],[0,80],[0,1],[0,1]],
  stores:[[0,1000000],[0,1000000]],
  rack:[[0,2],[1,10],[8,10],[0,2],[0,4],[0,1],[0,1]],
  summer:[[-40,160],[0,100],[0,1200],[0,4],[0,2],[0,1],[0,1]],
  gate:[[-40,140],[0,90],[0,3],[0,5]],
  sensor:[[0,10000000],[0,10000000],[0,10000000],[0,1],[0,1000000],[-1,100]],
  weather:[[-40,140],[0,90],[0,100],[0,240]],
  honey:[[0,1e13],[0,1e13],[0,1e13]],
  bills:[[0,1e13],[0,1e13],[0,120000],[0,2],[-1,44]],
  money:[[0,1e13],[0,1e13],[0,1e13],[0,1e13]],
  brand:[[0,1],[0,1],[0,1]]
};
export const traffic=['Still','Light','Steady','Busy'];
export const modes=['Quiet entrance','Heat & bearding','Fighting at the door','Nectar traffic','Orientation flights','Returning worker'];
const modesById=['quiet','fan','struggle','rush','circuit','worker'];
const bit=v=>v?1:0;

export function reference(g,key,sheet){
  const {kind}=index[choice(key,index)];
  if(!g?.started)return null;
  const h=hive(g),today=g.day;
  const record=(values,when=today,stand=0)=>({day:today,when,stand,values});
  const observed=(x,values)=>x&&x.day>=0&&x.day<=today?record(values,x.day,h.id):null;
  switch(kind){
    case 'kit':{
      const v=g.keeper?.visits.find(x=>x.stand===h?.id&&x.day<=today);
      return v?observed(v,[['owner','mae','staff'].indexOf(v.person),v.duration,bit(v.suit),bit(v.heavy),
        bit(v.cuff>=60||v.fabric>=60),v.times.length,bit(v.rough),bit(v.stung)]):null;
    }
    case 'coverage':{
      for(const r of h?.history||[]){
        const f=r.survey?.sheets.find(q=>q.guess!==undefined);
        if(f&&r.day<=today)return observed(r,[f.frame,f.side,['body','expansion','super'].indexOf(f.layer),f.shown,f.guess]);
      }
      return null;
    }
    case 'sample':{
      const r=h?.sample;
      return r?observed(r,[r.count,bit(r.used),bit(r.inProgress)]):null;
    }
    case 'visit':case 'stores':{
      const r=h?.reading;
      if(!r)return null;
      // The journal supplies observable traces. Neither the infestation
      // counters nor a keeper's free-text notes belong in a snapshot.
      const traces=bit(r.text.includes('silken tunnels'))+2*bit(r.text.includes('dark beetles by the rim'));
      return observed(r,kind==='stores'?[r.food,r.adult]:
        [bit(r.central),bit(r.central&&r.eggs),r.cell||0,bit(r.central&&r.uneven),bit(r.transferred),r.food,r.adult,
         traces,r.handling?.minutes||0,bit(r.handling?.rough),bit(r.handling?.work?.chilled)]);
    }
    case 'lid':{
      const r=h?.lid?.visits?.[0];
      return r?observed(r,[encounters.indexOf(r.kind),1+decisions.indexOf(r.decision),
        r.bees,r.flies,r.recentBees,r.recentFlies]):null;
    }
    case 'outcome':{
      const files=[h?.caseFile,...g.archive.map(a=>a.caseFile)].filter(r=>r&&r.day<=today);
      files.sort((a,b)=>b.day-a.day||b.id-a.id);
      const r=sheet===undefined?files[0]:files.find(t=>t.id===Number(sheet));
      if(!r){
        check(sheet===undefined,'Choose a saved colony record.');
        return null;
      }
      const n=i=>r.evidence.filter(v=>v[1]===i).length;
      return record([['dead','left','removed','joined','test'].indexOf(r.kind),n(0),n(1),n(2),bit(r.held)],r.day,r.stand);
    }
    case 'grid':{
      const views=observedGrids(h,today);
      if(sheet===undefined&&!views.length)return null;
      const entry=views[amount(sheet??0,0,views.length-1)];
      const {frame,side,layer}=entry.face;
      return observed(entry,[frame,side,bit(layer==='expansion'),...entry.counts]);
    }
    case 'loads':{
      const r=h?.wild?.observed.find(x=>x.day<=today&&x.arrivals);
      if(!r)return null;
      const {count}=inventory(r.arrivals);
      return observed(r,[...count,modesById.indexOf(r.mode),traffic.indexOf(r.traffic)]);
    }
    case 'rack':{
      const frames=[];
      for(const [box,k] of ['frames','expansion','super'].entries()){
        const p=h?.parts[k];
        if(p?.rack)for(const [n,f] of p.rack.entries()){
          // The latest grade and drawing band are snapshots. Neither
          // growth since the visit nor simulated brood exposure is visible.
          const evidence=activeFrameRecord(g,h,k,p,f);
          if(evidence)frames.push({day:evidence.day,box,n,f,p});
        }
      }
      frames.sort((a,b)=>b.day-a.day||a.box-b.box||a.n-b.n);
      const x=sheet===undefined?frames[0]:frames.find(a=>a.f.id===Number(sheet));
      if(!x){
        check(sheet===undefined,'Choose a checked frame from this stand.');
        return null;
      }
      const {box,n,f,p}=x;
      return observed(x,[box,n+1,p.width,['deep','medium','shallow'].indexOf(p.depth),
        f.view,bit(f.seen>=35),bit(f.unknown)]);
    }
    case 'summer':{
      const files=(h?.wild?.observed||[]).filter(x=>x.day>=0&&x.day<=today&&x.sun);
      const r=sheet===undefined?files[0]:files.find(x=>x.id===Number(sheet));
      if(!r){
        check(sheet===undefined,'Choose a saved entrance visit.');
        return null;
      }
      const s=r.sun;
      return observed(r,[s.high,s.rh,s.places,s.stops,s.fan,bit(r.shade),bit(r.mode==='fan')]);
    }
    case 'gate':{
      const r=h?.wild?.observed[0];
      return r?observed(r,[r.temp,r.wind,traffic.indexOf(r.traffic),modesById.indexOf(r.mode)]):null;
    }
    case 'sensor':{
      const s=h?.monitor,r=s?.readout;
      if(!r||r.low<0||r.low>r.approx||r.high<r.approx||r.mass<0)return null;
      return observed(r,[r.approx,r.low,r.high,bit(h.dead||s.broken||!s.battery||s.preJump||r.day!==today),r.mass,r.traffic??-1]);
    }
    case 'weather':{
      const w=sky(g);
      return record([w.temp,w.wind,w.humidity,Math.round(w.light*10)]);
    }
    case 'honey':return record([g.bulk,g.batches.reduce((n,x)=>n+x.qty,0),g.marketSales]);
    case 'bills':{
      const due=openBills(g);
      return record([g.cash,receivable(g),outstanding(g),due.length,due.length?Math.max(0,dueIn(g,due[0])):-1]);
    }
    case 'money':return record([g.cash,g.income,g.expenses,g.loan?.balance||0]);
    case 'brand':return record([bit(g.registered),bit(g.mark),bit(g.mark?.stage==='registered')]);
  }
}
export function writeReading(g,a){
  const key=choice(a.key,index),pins=g.studyPins||[];
  const prev=pins.findIndex(p=>p.key===key);
  check(g.started&&!g.retired,'A pin needs an active career.');
  if(a.remove===true){
    check(prev>=0,'This reading is no longer pinned.');
    pins.splice(prev,1);if(!pins.length)delete g.studyPins;
    return 'Pin removed. Your journal entries are unchanged.';
  }
  check(prev<0,'Remove the earlier pin before saving a new example.');
  check(Number.isInteger(a.example)&&(key!=='mites'||Number.isInteger(a.count)),'Choose a valid example.');
  const example=amount(a.example,0,1);
  const pin={key,example,day:g.day,record:reference(g,key,a.sheet)};
  if(key==='mites')pin.count=amount(a.count,0,300);
  pins.unshift(pin);g.studyPins=pins;
  return 'Example pinned in Journal.';
}
export function verifyPins(g){
  if(g.studyPins===undefined)return;
  const ok=x=>check(x,'Invalid field library record.');
  const int=(x,low,high)=>ok(Number.isSafeInteger(x)&&x>=low&&x<=high);
  const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  ok(Array.isArray(g.studyPins)&&g.studyPins.length>0&&g.studyPins.length<=Object.keys(index).length&&g.started);
  const seen=new Set();
  for(const p of g.studyPins){
    ok(plain(p)&&typeof p.key==='string'&&Object.hasOwn(index,p.key)&&!seen.has(p.key));
    seen.add(p.key);int(p.example,0,1);int(p.day,0,g.lab?36524:g.day);
    const counter=p.key==='mites';
    ok(Object.keys(p).length===(counter?5:4));
    if(counter)int(p.count,0,300);
    const r=p.record;if(r===null)continue;
    ok(plain(r)&&Object.keys(r).length===4&&r.day===p.day);
    int(r.when,0,r.day);int(r.stand,0,g.serial);
    // Existing jumper pins carry the four values from entrance observations.
    const kind=p.key==='spider'&&r.values?.length===4?'gate':index[p.key].kind;
    const perHive=['sample','visit','gate','sensor','stores','lid','coverage','kit','loads','grid','outcome','summer','rack'].includes(kind);
    ok(perHive===!!r.stand);
    const limits=recordBounds[kind];
    ok(Array.isArray(r.values)&&r.values.length===limits.length);
    limits.forEach(([lo,hi],i)=>int(r.values[i],lo,hi));
    const [a,b,c,d,e]=r.values;
    if(kind==='sensor')ok(b<=a&&a<=c&&(r.when===r.day||d));
    if(kind==='visit'){
      ok((a||!(b||c||d||e))&&(!e||b));
      const [minutes,rough,chilled]=r.values.slice(8);
      ok(minutes>=2||!(minutes||rough||chilled));
    }
    if(kind==='lid'){
      const f=r.values[5];ok((a!==3||!b)&&c+d<=30&&e+f<=7&&e<=c&&f<=d&&c+d-e-f<=23);
    }
    if(kind==='outcome')ok((g.lab||a!==4)&&(a!==2||e)&&(a!==3||!e));
    if(kind==='grid')ok(r.values.slice(3).reduce((n,v)=>n+v,0)===144);
    if(kind==='loads'){
      const total=a+b+c+d+e;
      const mode=r.values[5],traffic=r.values[6];
      ok(total<=[0,4,8,12][traffic]&&(!(mode===0||mode===2)||!total));
    }
    if(kind==='rack')ok([8,10].includes(c)&&b<=c&&(a===2?d>0:!d));
    if(kind==='summer')ok(!!c===!!d&&(a>=86||c>0));
    if(kind==='bills')ok((d===0?c===0&&e===-1:c>0&&e>=0)&&(!g.strict||!d));
    if(kind==='kit')ok(!a||c&&d&&!e);
    if(kind==='brand')ok(!c||b);
  }
}

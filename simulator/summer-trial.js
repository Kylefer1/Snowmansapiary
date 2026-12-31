// The two teaching yards are deliberately held steady. They use the same
// hardware, water and heat equations as play. No campaign state enters.
import {choice,amount} from './core.js?v=1-23-3';
import {yardWater,thermalDay,summerDay} from './summer.js?v=1-23-3';

export const phases=['First light','Afternoon','Dusk','Night'];
export const contrasts={
  nights:['Overnight cooling','Cool night','Warm night',
    'Both afternoons have the same heat. Change only the cooling available after dusk. On which morning does the difference first appear?',
    'Follow the heat left at dawn. Stores and bees can take up heat again after cooling down. A warm night leaves less room to absorb more.'],
  mass:['Honey in the hive','16 lb stored','64 lb stored',
    'Give one colony more capped honey. Keep the bees, night air and incoming heat the same. Look for a change before the second evening.',
    'Heavier stores can absorb more heat in the model. This example holds everything else still. Real stores, hive design, space and colony strength can change together.'],
  drink:['Water nearby','Distant water','Basin nearby',
    'Keep the same dry landscape and add one nearby basin. How quickly do the bees switch? Compare the first and fourth days.',
    'Workers can find another source. A local supply can shorten trips and leave more time for flower visits. It does not create flowers, fill a feeder or guarantee a crop.'],
  crowd:['Sharing one source','One basin','Three basins',
    'Three similar colonies share a station. Change the number of basins. Do they need all that space on the first afternoon?',
    'New visitors learn the route over several days. Compare the total taken at the station with the amount taken by one hive. The site has one shared limit.'],
  shade:['Afternoon sun','Full sun','Shade cloth',
    'Move the same teaching stand into afternoon shade. Keep the outside air and the water route constant. Which number changes first?',
    'Shade reduces incoming heat in this exercise. Outdoor air stays the same. Hive color, roof, season, ventilation and local climate can change the result in a real yard.'],
  opening:['Entrance width','Open entrance','Reduced entrance',
    'Keep the same air, water and colony. Compare the heat carried away when the opening is narrower.',
    'A smaller entrance can be easier to defend. The model also restricts air movement. Real airflow depends on many openings and on where the bees fan.'],
  damp:['Air moisture','Drier air','Humid air',
    'Keep water and shade the same. Compare the amount spread with the heat removed. Do those measures always change together?',
    'Evaporation depends on the surrounding air. Here the same water has less cooling effect in humid air. Outside humidity is a proxy. It does not measure humidity over each cell.']
};
function setup(key,second){
  const on=k=>key===k&&second;
  const stations=key==='drink'?(second?1:0):on('crowd')?3:1;
  const l={key:'yard',extraBasins:Math.max(0,stations-1),improved:{water:stations?1:0,shade:on('shade')}};
  const hives=Array.from({length:key==='crowd'?3:1},(_,n)=>({
    id:n+1,plot:3,reduced:on('opening'),site:'yard',parts:{},honey:key==='mass'?(second?1024:256):710,
    adult:[7600,7100,3700,8500,1100],eggs:Array(21).fill(950),drones:Array(24).fill(40)
  }));
  // A prescribed hot interval, not a Kansas station reading. The imposed
  // low is used for overnight release only. It never changes daylight.
  const w={temp:104,low:key==='nights'?(second?87:66):82,wind:8,humidity:on('damp')?80:35,
    flow:.24,drought:true,flight:.35,wet:false,snow:false};
  return {l,hives,w,stations};
}
export function testYard(key,second){
  choice(key,contrasts);
  const {l,hives,w,stations}=setup(key,second),days=[];
  const first=hives[0];
  for(let day=1;day<=6;day++){
    const p=yardWater(hives,l,w);
    const r=p.rows[0],result=thermalDay(r,w,p.avg,p.peak);
    const total=p.rows.reduce((v,x)=>v+x.station,0);
    for(const entry of p.rows)summerDay({day},entry.h,w,l,{r:entry,avg:p.avg,peak:p.peak});
    const {q,before,room,incoming,absorb,fan,evaporate,left,release,warm}=result;
    days.push({day,count:hives.length,stations,total,supply:p.supply,ask:p.demand,near:r.near,far:r.far,care:r.care,cool:r.cool,
      honey:first.honey,low:w.low,high:w.temp,rh:w.humidity,shade:!!l.improved.shade,reduced:first.reduced,
      q,before,room,incoming,absorb,fan,evaporate,left,release,warm,effort:first.summer.work});
  }
  return days;
}
export function comparison(key,day){
  const index=amount(Number(day),1,6)-1;
  return [testYard(key,false)[index],testYard(key,true)[index]];
}

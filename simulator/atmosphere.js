// Fictional district weather. Each station represents a point, never a whole state.
// The monthly station observations and the game's response functions have
// different roles. See SOURCES.md for units, thresholds and scope.
import {BLOOMS,DAY,EPOCH} from './data.js?v=1-23-1';
import {noise} from './noise.js?v=1-23-1';

// NOAA NCEI USW00003928 (Wichita, Kansas), 1991–2020.
// [mean daily high, low, average °F, water equivalent inches, days with
// at least 0.01, 0.10, 0.50, 1.00 in., snow inches, days with >=0.1 in. snow].
const wichita=[
  [43.9,22.5,33.2,0.85,4.8,1.8,0.5,0.1,2.7,2.7],
  [48.9,26.3,37.6,1.2,5.3,2.7,0.7,0.1,3.6,2.2],
  [59.1,35.7,47.4,2.3,7.4,3.9,1.5,0.6,2.1,1],
  [68.3,44.8,56.5,3.1,8.3,5.1,2,1,0.2,0.3],
  [77.5,55.9,66.7,5.17,11.3,7.2,3.8,1.7,0,0],
  [87.9,65.9,76.9,4.93,9.5,7.1,3.6,1.8,0,0],
  [92.6,70.4,81.5,3.98,8.3,5.6,2.7,1.3,0,0],
  [91,68.8,79.9,4.3,8.2,5.1,2.9,1.8,0,0],
  [83.3,60.1,71.7,3.05,6.9,4,1.5,0.8,0,0],
  [70.8,47.2,59,2.85,6.6,4.3,1.9,0.8,0.2,0.2],
  [57,34.7,45.8,1.36,5.1,2.5,0.7,0.4,0.8,0.6],
  [45.8,25.4,35.6,1.22,5.4,2.4,0.9,0.3,3.1,2.2]
];
// NOAA NCEI USC00144695 (Liberal, Kansas), 1991–2020, same columns.
const liberal=[
  [47.6,19.7,33.7,0.47,2.2,1.3,0.2,0,3.5,1.7],
  [51,22.2,36.6,0.4,2.3,1.3,0.2,0,1.8,1.4],
  [60.7,30.3,45.5,1.2,3.8,2.7,0.7,0.2,2.3,1.1],
  [69.6,38.7,54.2,1.8,5.1,3.7,1.1,0.3,0.4,0.2],
  [78.7,49.8,64.2,2.66,6.1,4.3,1.4,0.5,0.1,0],
  [88.8,60.3,74.6,3.31,6.8,5.1,2.4,1.1,0,0],
  [93.2,65.1,79.1,3.2,7,5.5,2.1,0.8,0,0],
  [91.2,63.6,77.4,2.72,6.5,4.3,1.6,0.8,0,0],
  [83.9,55,69.5,1.53,4.1,3,0.8,0.3,0,0],
  [71.5,42.2,56.8,2.29,3.8,3.1,1.3,0.6,0.7,0.3],
  [58.3,28.6,43.4,0.73,2.7,1.7,0.4,0.2,1,0.5],
  [47.4,20.8,34.1,0.8,2.8,1.8,0.5,0.2,4.6,1.6]
];
export const normals={wichita,liberal};
export const stationMode=g=>g.climate==='liberal'||g.climate==='wichita';
const tau=2*Math.PI;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const sum=a=>a.reduce((x,y)=>x+y,0);
const days=new Map();
// NOAA solar geometry at local solar noon, level horizon. Hours, rounded
// to tenths. Elevation, trees, cloud and terrain are separate processes.
export function daylight(j,n,lat=37.6544){
  const latitude=lat*Math.PI/180;
  const a=tau*(j-1)/n;
  const decl=.006918-.399912*Math.cos(a)+.070257*Math.sin(a)-.006758*Math.cos(2*a)+
    .000907*Math.sin(2*a)-.002697*Math.cos(3*a)+.00148*Math.sin(3*a);
  const cos=Math.cos(90.833*Math.PI/180)/(Math.cos(latitude)*Math.cos(decl))-
    Math.tan(latitude)*Math.tan(decl);
  return Math.round(Math.acos(clamp(cos,-1,1))*240/Math.PI)/10;
}
// Join adjacent months continuously, with a quadratic whose average on the
// discrete days equals the monthly mean even for a leap February.
function center(normals,m,k,i,n){
  const x=(i-.5)/n,mid=normals[m][k];
  const l=(normals[(m+11)%12][k]+mid)/2,r=(normals[(m+1)%12][k]+mid)/2;
  return l+(r-l)*x+(mid-(l+r)/2)*6*x*(1-x)/(1+.5/n**2);
}
export function skyBase(d,climate){
  const west=climate==='liberal',series=west?liberal:wichita;
  const dt=new Date(EPOCH+d*DAY),y=dt.getUTCFullYear();
  const j=(+dt-Date.UTC(y,0,0))/DAY,year=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/DAY;
  const key=j+(year===365?0:370)+(west?750:0);
  if(days.has(key))return days.get(key);
  const m=dt.getUTCMonth(),i=dt.getUTCDate(),n=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  const t=(j-108)*Math.PI*2/365;
  const blooms=BLOOMS.filter(([,start,end])=>j>=start&&j<=end);
  const bloom=clamp(sum(blooms.map(b=>b[3])),0,1.85);
  const pollen=clamp(sum(blooms.map(b=>b[4])),0,1.35);
  const [,,,inches,wet,light,medium,heavy]=series[m];
  // The rounded Liberal normal has no one-inch category in January or
  // February, so solve for the 0.10–0.49 inch bin instead of a missing tail.
  const midDepth=heavy ? .23 : (inches-.04*(wet-light)-.69*medium)/(light-medium);
  const tail=heavy?(inches-.04*(wet-light)-.23*(light-medium)-.69*(medium-heavy))/heavy:1;
  const values={j,t,m,west,midDepth,blooms:blooms.map(b=>b[0]),bloom,pollen,daylight:daylight(j,year,west?37.0308:37.6544),
    moist:.14+.085*Math.sin(t+.9),low:center(series,m,1,i,n),high:center(series,m,0,i,n),
    wet:wet/n,light:light/n,medium:medium/n,heavy:heavy/n,tail,inSeason:j>105&&j<268};
  days.set(key,values);return values;
}
// The original random keys, time steps and formulas remain available so a
// saved campaign can play the same weather sequence across updates.
export function randomWeather(seed,d,k){
  const step=k===44?Math.floor(d/6):k===59?Math.floor((d+8)/26):
    k===1952?Math.floor((d+1)/2):k===1954?Math.floor((d+1)/3):d;
  return noise(seed,step,k);
}
export const overrideAt=(g,d)=>g.lab&&d<=g.weatherUntil?g.weather:'natural';
export const imposedDry=(g,d)=>g.lab&&d<=g.dryUntil;
function environment(b,temp,wind,gust,wet,snow,drought,flight,humidity,light,clear,override,extra){
  const flow=override==='dearth'?0:b.bloom*(drought?.18:1);
  const name=snow?'Snow':wet?'Rain':wind>28?'Gusts':temp<33?'Freeze':(extra?.high??temp)>=96?'Heat':
    drought?'Drought':flow<.34&&temp>=55?'Dearth':clear?'Sunny':'Fair';
  return {temp,wind,gust,wet,snow,drought,flight,flow,pollen:b.pollen*(drought?.34:1),blooms:b.blooms.slice(),name,
    humidity,light,j:b.j,...extra};
}
function prairie(b,r,override,dry){
  const {t}=b,front=r(44);
  let temp=Math.round(57+27*Math.sin(t)+(front-.5)*16+(r(1)-.5)*12);
  let wind=Math.round(4+r(2)*17),wet=r(3)<b.moist;
  let drought=(r(59)<.13&&b.inSeason)||dry;
  let snow=wet&&temp<=32;
  if(override!=='natural'){
    drought=override==='drought';snow=override==='snow';wet=snow||override==='rain';
    temp=({heat:104,freeze:17,snow:24,drought:92,sun:78,dearth:83,rain:63,wind:69})[override];
    wind=override==='wind'?32:9;
  }
  if(drought){wet=false;snow=false}
  const flight=temp<49||snow||wind>28?0:clamp((temp-46)/17)*clamp((110-temp)/17)*(wet?.18:1)*clamp((29-wind)/10);
  const gust=override==='wind'?41:override==='natural'&&wet&&r(1717)<.18?32+Math.floor(r(1721)*14):wind+Math.floor(r(1719)*7);
  return environment(b,temp,wind,gust,wet,snow,drought,flight,Math.round(wet?91:drought?24:36+38*r(9)),
    Math.round((12+2.55*Math.sin(t+.46))*10)/10,r(5)<.48,override);
}
// Dry spells lower the chance of precipitation, without guaranteeing a dry
// day. Normalize over the two regimes to retain the monthly wet-day target.
export const dryRatio=(b,dry)=>dry ? .34 : b.inSeason?(1-.13*.34)/.87:1;
const depth=(b,rank,r)=>{
  if(rank>=b.wet)return 0;
  const x=r(1961);
  const inches=rank<b.heavy?1+3*(b.tail-1)*x*x:rank<b.medium ? .5+.49*x**(30/19):
    rank<b.light ? .1+.39*x**(.39/(b.midDepth-.1)-1):.01+.08*x**(5/3);
  return Math.round(inches*100)/100;
};
// These nine daylight samples, temperature curve, cloud, wind and rain
// weights are a teaching model. They are not measured flight thresholds.
const sun=[.16,.45,.72,.91,1,.93,.74,.5,.15];
const heat=[.16,.38,.56,.75,.89,.98,1,.92,.78];
// A high temperature can be short-lived. The entrance shows peak stress,
// while the colony pays for the average cooling effort across daylight.
export function thermalLoad(w,wholeDay=false){
  if(!wholeDay||w.high===undefined)return clamp(((w.high??w.temp)-86)/19);
  let stress=0;
  for(const x of heat)stress+=clamp((w.low+x*(w.high-w.low)-86)/19);
  return stress/heat.length;
}
// One classic collection day is the unit, calibrated against viable starts.
// Stations apply the fraction of suitable weather to a variable day length.
export const dayWeight=w=>w.high===undefined?1:w.light/11.25;
export function opportunity(low,high,wind,cloud,water,snow,trace){
  if(snow&&!trace)return 0;
  const off=clamp((wind-8)/19);
  const shelter=1-.92*off*off;
  const rainLoss=water?clamp(.22+water*.78,0,.97):0;
  let total=0;
  for(let i=0;i<sun.length;i++){
    const light=sun[i]*(1-.67*cloud);
    const at=low+heat[i]*(high-low);
    const good=clamp((at-48-(1-light)*6)/13)*clamp((111-at)/15);
    const sample=good*clamp(light*2.95);
    if(trace)trace.push({temp:Math.round(at),flight:snow?0:clamp(sample*clamp((30-wind)/8)*shelter*(1-rainLoss))});
    total+=sample;
  }
  return snow?0:clamp(total/8*clamp((30-wind)/8)*shelter*(1-rainLoss));
}
function station(b,r,dry){
  const arid=b.inSeason&&r(59)<.13||dry;
  const factor=dryRatio(b,arid)*(.6+.8*r(1952));
  const inches=dry?0:depth(b,r(3)/factor,r);
  const wet=inches>0;
  const warmth=(1+Math.sin(b.t))/2;
  const fronts=.64*(r(44)-.5)+.53*(r(1954)-.5)+.46*(r(1)-.5);
  const anomaly=(32-(b.west?9:11)*warmth+10*4*warmth*(1-warmth))*fronts;
  const dryHeat=3*((arid?1:0)-(b.inSeason?.13:0));
  const rainShift=(wet?1:0)-b.wet;
  const range=(r(1956)-.5)*6-3*rainShift;
  const high=Math.round(b.high+anomaly+dryHeat+range-1.5*rainShift);
  const low=Math.round(b.low+anomaly*(b.west?1-.35*Math.sin(Math.PI*warmth)**2:1)+dryHeat-range);
  const temp=Math.round((high+low)/2);
  const snow=wet&&temp<=(b.west?37:34);
  // The day can include both rain and snow. This game represents neither
  // vertical air layers nor a measured snow-to-liquid ratio at the hive.
  const frozen=snow?clamp(((b.west?45:41)-temp)/14)*(.52+.48*r(1962)):0;
  const snowIn=snow?Math.max(.1,Math.round(inches*frozen*((b.west?9:6)+5*r(1963)+3*clamp((35-temp)/20))*10)/10):0;
  // A regional Dodge City proxy for wind in the Liberal option. The NWS
  // comparison has no Liberal wind normal. Only Wichita uses a local one.
  const wind=Math.max(0,Math.round((b.west?12.3:11.5)+13*(r(2)-.5)+9*(r(1953)-.5)+
    10*((r(1964)<.035?1:0)-.035)+2*rainShift));
  const gust=wind+Math.floor(r(1719)*12)+(wet&&r(1717)<.18?9+Math.floor(r(1721)*12):0);
  const cover=clamp(r(5)*.86+rainShift*.53-(arid?.18:0)+.07);
  const clouds=Math.round(cover*100);
  const humidity=Math.round(clamp(33+32*r(9)+17*cover+(wet?17:0)-(arid?18:0),10,100));
  const flight=opportunity(low,high,wind,cover,inches,snow);
  return environment(b,temp,wind,gust,wet,snow,arid,flight,humidity,b.daylight,cover<.36,'natural',
    {low,high,clouds,inches,snowIn});
}
export function fromSignal(b,r,measured,override,dry){
  // Imposed scenes keep the original exact conditions even in a station-based save.
  if(measured&&override==='natural')return station(b,r,dry);
  return prairie(b,r,override,dry);
}
export function sky(g,d=g.day){
  return fromSignal(skyBase(d,g.climate),k=>randomWeather(g.seed,d,k),stationMode(g),overrideAt(g,d),imposedDry(g,d));
}

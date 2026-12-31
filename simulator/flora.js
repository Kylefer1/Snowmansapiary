// Approximate flowering windows for the fictional county. A field is a
// stand of plants across the foraging range, never a real mapped property.
// Sources, region and uncertainty are described in SOURCES.md.
import {BLOOMS,SITES} from './data.js?v=1-23-3';
import {clamp,noise,date,sky,sum,site} from './core.js?v=1-23-3';

// Coefficients for a county-level gameplay trial, including phenology
// shoulders (days), not field estimates of honey or plant response.
export const landRules={
  dryPoint:35,dryPenalty:.43,rainFactor:.74,rainSupply:24,
  opening:4,finish:5,nectarLimit:2.06,cutDays:13,collect:.00232
};
export const plants=[
  ['willow','Stream bank','Hanging catkins offer an early pollen source. Cold can keep the foragers inside.',.72],
  ['fruit','Orchard rows','Short-lived blossoms supply nectar and pollen early in brood rearing. A warm week can move the peak.',.94],
  ['clover','Prairie rise','Look for small florets circling each spike. This patch bridges spring and summer.',.77],
  ['alfalfa','Hay field','A hay cutting can interrupt flowering. Leave room in your plans for the field to regrow.',1.36],
  ['sunflower','Field edge','The flower head holds many small florets. A field of bright petals can still have little nectar.',1.12],
  ['goldenrod','Old pasture','Golden clusters may help rebuild stores in fall. Check the soil and the returning flights.',1.05],
  ['aster','Road verge','Late flowers can offer nectar and pollen until the weather closes the season.',.68]
].map(([key,patch,note,distance],i)=>{
  const [name,start,end,nectar,pollen]=BLOOMS[i];
  return {key,name,patch,note,distance,start,end,nectar,pollen};
});

// Relative landscape cover for each plant in the same order as BLOOMS.
// The planted strip capacity and the limits below are gameplay values.
export const districts={
  yard:{mix:[1,1,1,1,1,1,1],beds:2,offset:0,water:1,crop:.18,area:1},
  orchard:{mix:[.6,1.55,.64,.64,.51,.72,.82],beds:3,offset:-2,water:1.03,crop:.78,area:3},
  prairie:{mix:[.3,.41,1.37,.91,1.25,1.14,1.28],beds:4,offset:2,water:.93,crop:.5,area:7},
  range:{mix:[1.12,.72,1.04,1.22,1.18,1.16,.97],beds:5,offset:1,water:1.12,crop:.65,area:16}
};
export const plots={
  creek:{name:'Willow row',cost:1750,hours:3,days:110,peak:280,unit:.3,plants:['willow'],life:'perennial',
    note:'A slow investment for early pollen. The row takes more than one growing season to reach its full potential.'},
  meadow:{name:'Prairie strip',cost:1450,hours:3,days:48,peak:190,unit:.37,plants:['clover','goldenrod'],life:'perennial',
    note:'An established stand can bridge part of the summer gap. The first season is usually modest.'},
  heads:{name:'Annual sunflowers',cost:725,hours:2,days:42,peak:66,unit:.41,plants:['sunflower'],life:'annual',
    note:'A quick crop with one flowering season. A late sowing can miss its window. Clear the spent bed to plant again.'},
  late:{name:'Autumn plugs',cost:1120,hours:2,days:27,peak:78,unit:.36,plants:['goldenrod','aster'],life:'perennial',
    note:'Established nursery plants settle faster than seed. They contribute only during the local fall bloom.'}
};
export const border={name:'Flower border',days:35,peak:68,unit:.19,plants:['clover','sunflower','aster'],life:'perennial'};
export const plotType=k=>k==='border'?border:plots[k];
export function planted(key){
  return {key,growth:0,condition:100,spent:false};
}
export function initialField(g,l,throughDay=g.day){
  const beds=[];
  if(l.improved.blooms){
    // A legacy purchase is retained. No events, lost workers or nectar
    // are reconstructed for the days preceding this save.
    const growth=Math.min(border.peak,Math.max(0,throughDay-l.improved.blooms+1));
    beds.push({...planted('border'),growth});
  }
  return {moisture:66,dry:0,water:0,lastWater:-1,coordination:false,beds,
    next:null,closed:0,drift:0,loss:0,history:[],events:[]};
}
export const field=(g,l=site(g))=>l.field||initialField(g,l);
export const densityAt=(g,l)=>g.hives.reduce((n,h)=>n+Number(h.site===l.key&&!h.dead),0);
export const growthOf=(bed,p=plotType(bed.key))=>bed.spent||bed.growth<p.days||!bed.condition?0:
  (.24+.76*clamp((bed.growth-p.days)/(p.peak-p.days)))*bed.condition/100;
export function groundName(q){
  return q<19?'Parched':q<38?'Dry soil':q<78?'Moist soil':'Saturated';
}
export const abundance=q=>q<=0?'None':q<.55?'Sparse':q<1.12?'Moderate':'Abundant';
export function timing(g,l,p){
  const district=districts[l.key],year=date(g.day).getUTCFullYear();
  const spring=noise(g.seed,year,816);
  const shift=Math.round(9*(spring-.5)+district.offset+4*(noise(g.seed,year,p.start+610)-.5));
  return {start:p.start+shift,end:p.end+shift};
}
export function fieldReport(g,l=site(g),w=sky(g),n=densityAt(g,l)){
  const f=field(g,l),district=districts[l.key],land=SITES[l.key],j=w.j;
  const hardStop=g.lab&&g.weather==='dearth'&&g.day<=g.weatherUntil;
  const dry=clamp(1-f.moisture/landRules.dryPoint),rain=w.wet&&!w.snow;
  const washing=w.inches===undefined?1:clamp(w.inches*3.3,.08,1);
  const nectar=(hardStop?0:w.drought?.18:1)*(1-landRules.dryPenalty*dry)*(rain?washing===1?landRules.rainFactor:1-(1-landRules.rainFactor)*washing:1);
  const pollen=(hardStop?0:w.drought?.34:1)*(1-.27*dry)*(rain?1-.19*washing:1);
  const sources=plants.map((p,i)=>{
    const {start,end}=timing(g,l,p),final=end-Math.floor(Math.min(9,f.dry*.38));
    const cut=p.key==='alfalfa'&&f.closed>0;
    const bloom=cut?0:clamp(Math.min((j-start+1)/landRules.opening,(final-j+1)/landRules.finish));
    const base=district.mix[i]*bloom;
    let near=0;
    for(const bed of f.beds){
      const spec=plotType(bed.key);
      if(spec.plants.includes(p.key))near+=spec.unit*growthOf(bed,spec)*bloom;
    }
    const irrigation=f.water>0||f.lastWater>=0&&g.day-f.lastWater<=10?1:1-.44*dry;
    const reach=land.range*p.distance*(1+.44*dry);
    const native=p.nectar*base*nectar;
    const extra=near*irrigation*nectar;
    const dust=(p.pollen*base+near*irrigation)*pollen;
    return {key:p.key,p,cut,start,end:final,bloom,reach,base,near,extra,
      flow:native+extra,pollen:dust,weight:native+extra+.4*dust};
  });
  const total=sum(sources.map(x=>x.weight));
  const reach=total?sum(sources.map(x=>x.weight*x.reach*(x.base+.16*x.near)/Math.max(.001,x.base+x.near)))/total:land.range*1.84;
  const nectarIndex=Math.min(landRules.nectarLimit,sum(sources.map(x=>x.flow-x.extra)))+Math.min(.62,sum(sources.map(x=>x.extra)));
  const pollenIndex=Math.min(1.65,sum(sources.map(x=>x.pollen)));
  const capacity=total?Math.max(1,Math.round(land.cap*(.4+.47*clamp((nectarIndex+pollenIndex*.4)/1.6)))):0;
  // Crowding raises search time even if the standing rules allow more boxes.
  const strain=capacity?clamp((n-capacity)/land.cap)*.62:0;
  const distance=total?Math.round(reach*100)/100:0;
  const factor=(1-strain)*land.nectar/(1+distance*.08);
  const flow=nectarIndex*factor,pollenHere=pollenIndex*factor;
  const homes=sources.filter(x=>x.bloom>0);
  const dominant=homes.filter(x=>x.weight>0).sort((a,b)=>b.weight-a.weight)[0]?.key;
  return {density:n,capacity,distance,strain,flow,pollen:pollenHere,sources,hardStop,dry,rain,
    dominant,moisture:f.moisture,blooms:homes.map(x=>x.p.name)};
}
// Preserve the county meteorology for flight, treatment and sale conditions.
// Only land-dependent biological processes consume the site forage indices.
export function localSky(g,l=site(g),w=sky(g),n){
  if(w.district===l.key)return w;
  const {flow,pollen,blooms}=fieldReport(g,l,w,n);
  return {...w,flow,pollen,blooms,district:l.key};
}

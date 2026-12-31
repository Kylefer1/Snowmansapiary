// All randomness is local to this date and seed. Forecasts never run a
// colony, infer its losses, or consume the calendar's event stream.
import {noise} from './noise.js?v=1-23-4';
import {dryRatio,fromSignal,imposedDry,overrideAt,randomWeather,sky,skyBase,stationMode} from './atmosphere.js?v=1-23-4';

export const members=39;
export const favorable=.5;
export const gustWatch=32;
const wetName=w=>w.snow?'Snow':w.wet?'Rain':w.name;
const ratio=(k,n)=>n?k/n:null;
const percent=p=>Math.round(p*100);
const unit=x=>Math.max(0,Math.min(1,x));
// A didactic probabilistic signal. A channel can be replaced by independent
// noise before a bounded reading error. Because both original and replacement
// are uniform, the inverse is a mixture of the prior and a truncated interval.
// Width and trust are tuning choices, not published forecast accuracies.
function readings(g,day,lead){
  const a=Object.create(null);
  const radius=.058+.061*(lead-1),trust=.962-.064*(lead-1);
  const sample=(k,s)=>noise(g.seed,day,3000000+lead*300000+k*83+s);
  function band(k){
    if(a[k])return a[k];
    const raw=sample(k,0)<trust?randomWeather(g.seed,day,k):sample(k,1);
    const signal=raw+(2*sample(k,2)-1)*radius;
    const min=unit(signal-radius),max=unit(signal+radius);
    return a[k]={min,range:max-min};
  }
  function quantile(k,x){
    const {min,range}=band(k);
    return x<trust?min+range*x/trust:(x-trust)/(1-trust);
  }
  function less(k,limit){
    const {min,range}=band(k);
    const probability=range>0?unit((limit-min)/range):+(min<limit);
    return trust*probability+(1-trust)*unit(limit);
  }
  // Independent posterior draws. The observed sequence is never inserted
  // as an ensemble member, even for tomorrow.
  return {less,quantile,scenario:i=>k=>quantile(k,sample(k,3+i))};
}
function precipitation(b,signals,fromStation,dry){
  if(dry)return 0;
  const p=b.inSeason?signals.less(59,.13):0;
  if(!fromStation)return (1-p)*signals.less(3,b.moist);
  // Marginalize the two-day moisture pattern as well as the drought state.
  let sum=0;
  for(let i=0;i<40;i++){
    const factor=b.wet*(.6+.8*signals.quantile(1952,(i+.5)/40));
    sum+=p*signals.less(3,factor*dryRatio(b,true))+(1-p)*signals.less(3,factor*dryRatio(b,false));
  }
  return sum/40;
}
export function observed(w){
  return {temp:w.temp,wind:w.wind,gust:w.gust,wet:w.wet,snow:w.snow,dry:w.drought,good:w.flight>=favorable};
}
export function projection(g,issued,day){
  const lead=day-issued,base=skyBase(day,g.climate),control=overrideAt(g,day);
  const dry=imposedDry(g,day),fromStation=stationMode(g);
  if(!Number.isInteger(lead)||lead<0||lead>6)throw Error('Choose a day in this outlook.');
  if(!lead||control!=='natural'){
    const w=sky(g,day);
    return {day,name:wetName(w),temp:w.temp,min:w.temp,max:w.temp,wet:w.wet?100:0,
      wind:w.wind,gust:w.gust,blow:w.gust>=gustWatch?members:0,good:w.flight>=favorable?members:0,
      snow:w.snow?members:0,dry:w.drought?members:0,test:control!=='natural'||dry,exact:true};
  }
  const r=readings(g,day,lead);
  const temp=[],wind=[],gust=[];
  let snow=0,arid=0,good=0,blow=0,heat=0,freeze=0;
  for(let i=0;i<members;i++){
    const w=fromSignal(base,r.scenario(i),fromStation,'natural',dry);
    temp.push(w.temp);wind.push(w.wind);gust.push(w.gust);
    arid+=+w.drought;snow+=+w.snow;good+=+(w.flight>=favorable);
    blow+=+(w.gust>=gustWatch);freeze+=+(w.temp<33);heat+=+((w.high??w.temp)>=96);
  }
  const middle=a=>a.sort((x,y)=>x-y)[(members-1)/2];
  const at=middle(temp),peak=middle(gust);
  const wet=dry?0:Math.min(99,Math.max(1,percent(precipitation(base,r,fromStation,dry))));
  const name=snow>19?'Snow':wet>=50?'Rain':blow>19?'Gusts':freeze>19?'Freeze':heat>19?'Heat':
    arid>19?'Drought':wet>20?'Mixed':'Fair';
  return {day,name,temp:at,min:temp[3],max:temp[35],wet,wind:middle(wind),gust:peak,blow,good,
    snow,dry:arid,test:dry,exact:false};
}
export function forecast(g,n=7){
  return Array.from({length:n},(_,i)=>projection(g,g.day,g.day+i));
}

export const historyLimit=16;
export const atPlan=g=>g.weatherStop===g.day;
export const controlled=(g,d=g.day)=>overrideAt(g,d)!=='natural'||imposedDry(g,d);
export function fileOutlook(g){
  const notes=g.outlooks??=[];
  if(notes[0]?.issued===g.day)throw Error('An outlook is already saved today.');
  const days=forecast(g).slice(1);
  // One issue per date in this save. No event ID, work hours or money are
  // consumed by copying an observation. Each day has a single outcome.
  notes.unshift({issued:g.day,climate:g.climate,days,seen:[]});
  if(notes.length>historyLimit)notes.pop();
  return 'Outlook saved. Advance the calendar to check the six forecasts.';
}
export function checkDay(g,w){
  if(g.weatherStop<g.day)delete g.weatherStop;
  for(const sheet of g.outlooks||[]){
    const lead=g.day-sheet.issued;
    if(lead>6)break;
    if(lead<1||sheet.seen.length!==lead-1)continue;
    sheet.seen.push({...observed(w),test:controlled(g)||g.climate!==sheet.climate});
  }
}
export function score(notes,lead=0){
  const bins=Array.from({length:5},()=>({n:0,p:0,wet:0}));
  let n=0,ignored=0,inside=0,meanError=0,brier=0,wet=0;
  for(const entry of notes){
    entry.seen.forEach((o,i)=>{
      if(lead&&lead!==i+1)return;
      const f=entry.days[i];
      if(o.test||f.test){ignored++;return}
      n++;
      const p=f.wet/100,b=bins[Math.min(4,Math.floor(p*5))];
      b.n++;b.p+=p;b.wet+=+o.wet;
      wet+=+o.wet;brier+=(p-o.wet)**2;
      inside+=+(o.temp>=f.min&&o.temp<=f.max);
      meanError+=Math.abs(f.temp-o.temp);
    });
  }
  return {n,ignored,wet,inside,meanError:ratio(meanError,n),brier:ratio(brier,n),bins};
}

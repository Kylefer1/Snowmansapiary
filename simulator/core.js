import {EPOCH, DAY, MONTHS, WEEK, SEASONS, PROFILES, EVENTS, SITES, BLOOMS} from './data.js?v=1-11';

export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const sum=a=>a.reduce((p,c)=>p+c,0);
export const countLabel=(n,word,plural=word+'s')=>n+' '+(+n===1?word:plural);
export const dollars=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
export const weight=n=>Number((n/16).toFixed(2))+' lb';
export const date=d=>new Date(EPOCH+d*DAY);
// Same month and day in the game's first April–March cycle. Use a scenario
// time zone so changing device location does not move any established save.
export function localSeasonDay(now=Date.now()){
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'numeric',day:'numeric'});
  const a=Object.fromEntries(fmt.formatToParts(new Date(now)).map(x=>[x.type,Number(x.value)]));
  return Math.round((Date.UTC(a.month<4?2028:2027,a.month-1,a.day)-EPOCH)/DAY);
}
export const careerDays=(g,d=g.day)=>Math.max(0,d-(g.founded??0));
export const yday=d=>Math.floor((+date(d)-Date.UTC(date(d).getUTCFullYear(),0,0))/DAY);
export const season=d=>SEASONS[Math.floor((date(d).getUTCMonth()+1)%12/3)];
export const stamp=(d,long=false)=>{const t=date(d);return WEEK[t.getUTCDay()]+', '+MONTHS[t.getUTCMonth()]+' '+t.getUTCDate()+(long?', '+t.getUTCFullYear():'')};
export const marketIn=d=>(6-date(d).getUTCDay()+7)%7;
export const profile=g=>({...PROFILES[g.difficulty],...g.custom});
export const hive=g=>g.hives.find(h=>h.id===g.selected);
export const site=g=>g.sites.find(l=>l.key===g.location);
export const active=g=>g.hives.filter(h=>!h.dead);
export const countAt=(g,k)=>g.hives.filter(h=>h.site===k).length;
export const id=g=>++g.serial;
export function check(ok,msg){if(!ok)throw new Error(msg)}
export function amount(n,min,max){
  n=Number(n);check(Number.isSafeInteger(n)&&n>=min&&n<=max,`Choose a whole number from ${min} to ${max}.`);return n;
}
export function choice(v,list){check(Array.isArray(list)?list.includes(v):typeof v==='string'&&Object.hasOwn(list,v),'Choose an available option.');return v}
export function label(s,limit=32){s=String(s??'').trim().replace(/\s+/g,' ');check(s.length>0&&s.length<=limit&&!/[<>\u0000-\u001f]/u.test(s),'Use a short fictional name or note without angle brackets.');return s}
// Independent weather and event streams keep rendering and navigation from consuming randomness.
export function noise(seed,t,k=0){
  let x=seed^Math.imul(t+371,0x9e3779b1)^Math.imul(k+11,0x85ebca6b);
  x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0)/4294967296;
}
export const roll=(g,h,k)=>noise(g.seed,g.day,(h?.id||0)*811+k);
export function log(g,text,h=null,kind='field'){
  const row={id:id(g),day:g.day,kind,text,hive:h?.id||0};
  g.log.unshift(row);g.log.length=Math.min(225,g.log.length);
  if(h){h.notes.unshift(row);h.notes.length=Math.min(g.hives.length>150?10:50,h.notes.length)}
  return row;
}
export function award(g,key){
  if(!Object.hasOwn(g.milestones,key)){
    g.milestones[key]=g.day;log(g,EVENTS[key],null,'milestone');
  }
}
export function cash(g,cents,text,type=cents<0?'expense':'sales'){
  check(Number.isSafeInteger(cents),'Invalid transaction.');
  if(cents<0&&type!=='developer'&&g.lab&&g.infinite)cash(g,-cents,'Developer funds','developer');
  check(g.cash+cents>=0,`You need ${dollars(-cents-g.cash)} more for that. No charge made.`);
  const row={id:id(g),day:g.day,cents,text,type,balance:g.cash+cents};
  g.cash+=cents;g.ledger.unshift(row);
  if(type==='expense')g.expenses-=cents;
  if(type==='sales')g.income+=cents;
  if(g.ledger.length>850){
    // Also recover the carry for older saves with a compacted cash book.
    if(!g.ledgerCarry){
      let sales=g.income,expenses=g.expenses;
      for(const r of g.ledger){
        if(r.type==='sales')sales-=r.cents;
        if(r.type==='expense')expenses+=r.cents;
      }
      g.ledgerCarry={sales,expenses};
    }
    const last=g.ledger.pop();g.broughtForward+=last.cents;
    if(last.type==='sales')g.ledgerCarry.sales+=last.cents;
    if(last.type==='expense')g.ledgerCarry.expenses-=last.cents;
  }
  return row;
}
export const crewHours=g=>g.staff.arrears?0:g.staff.count*(5+g.staff.level*3);
export function hours(g,n){
  check(g.hours>=n,`That takes ${n} work ${n===1?'hour':'hours'}. Advance a day or assign work to a crew.`);g.hours-=n;
}
export function message(g,from,subject,body,tag='notice',fee=0){
  const mail={id:id(g),day:g.day,from,subject,body,tag,fee,result:'',verified:false};
  g.mail.unshift(mail);g.mail.length=Math.min(g.mail.length,65);return mail;
}
export function land(key){return {key,improved:{},nuisance:0,permit:true,value:SITES[key].price,arrears:0}}
export function travel(g,key){
  const p=SITES[key];
  return (!p.miles||g.routes[key]===g.day)?{hours:0,cost:0}:{hours:p.miles>20?2:1,cost:Math.round(p.miles*(g.gear.truck?39:85))};
}
export function attendSite(g,key){
  check(g.day>=g.restUntil||(g.staff.count&&!g.staff.arrears)||g.helpUntil>=g.day,'Take a confidence break, hire help, or work on the business today.');
  const q=travel(g,key);
  if(q.cost){
    cash(g,-q.cost,'Round trip to '+SITES[key].name);
    hours(g,q.hours);g.routes[key]=g.day;
  }
}
export function sky(g,d=g.day){
  const j=yday(d),t=(j-108)*Math.PI*2/365;
  const r=n=>noise(g.seed,d,n);
  const front=noise(g.seed,Math.floor(d/6),44);
  const override=g.lab&&d<=g.weatherUntil?g.weather:'natural';
  let temp=Math.round(57+27*Math.sin(t)+(front-.5)*16+(r(1)-.5)*12);
  let wind=Math.round(4+r(2)*17),wet=r(3)<(.14+.085*Math.sin(t+.9));
  let drought=(noise(g.seed,Math.floor((d+8)/26),59)<.13&&j>105&&j<268)||g.dryUntil>=d;
  let snow=wet&&temp<=32;
  if(override!=='natural'){
    drought=override==='drought';snow=override==='snow';wet=snow||override==='rain';
    temp=({heat:104,freeze:17,snow:24,drought:92,sun:78,dearth:83,rain:63,wind:69})[override];
    wind=override==='wind'?32:9;
  }
  if(drought)wet=false;
  const blooms=BLOOMS.filter(([,start,end])=>j>=start&&j<=end);
  const bloom=clamp(sum(blooms.map(b=>b[3])),0,1.85);
  const pollen=clamp(sum(blooms.map(b=>b[4])),0,1.35);
  const flow=override==='dearth'?0:bloom*(drought?.18:1);
  const flight=temp<49||snow||wind>28?0:clamp((temp-46)/17)*clamp((110-temp)/17)*(wet?.18:1)*clamp((29-wind)/10);
  const name=snow?'Snow':wet?'Rain':wind>28?'Gusts':temp<33?'Freeze':temp>=96?'Heat':drought?'Drought':flow<.34&&temp>=55?'Dearth':r(5)<.48?'Sunny':'Fair';
  const gust=override==='wind'?41:override==='natural'&&wet&&r(1717)<.18?32+Math.floor(r(1721)*14):wind+Math.floor(r(1719)*7);
  return {temp,wind,gust,wet,snow,drought,flight,flow,pollen:pollen*(drought?.34:1),blooms:blooms.map(b=>b[0]),name,
    humidity:Math.round(wet?91:drought?24:36+38*r(9)),light:Math.round((12+2.55*Math.sin(t+.46))*10)/10,j};
}
export function forecast(g,n=7){
  return Array.from({length:n},(_,i)=>{
    const w=sky(g,g.day+i),uncertainty=Math.ceil(i*.85);
    return {day:g.day+i,gust:w.gust,name:i>1&&noise(g.seed,g.day,i+40)<.24?'Mixed':w.name,
      temp:w.temp+Math.round((noise(g.seed,g.day,i+80)-.5)*uncertainty*2),uncertainty};
  });
}

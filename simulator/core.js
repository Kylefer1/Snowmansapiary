import {EPOCH, DAY, MONTHS, WEEK, SEASONS, PROFILES, EVENTS, SITES} from './data.js?v=1-23-4';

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
import {noise} from './noise.js?v=1-23-4';
export {noise};
export {sky} from './atmosphere.js?v=1-23-4';
export {forecast} from './outlook.js?v=1-23-4';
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

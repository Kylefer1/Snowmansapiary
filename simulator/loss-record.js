// Stand history. Rows use seven simulated days to bound memory in big
// yards. Only the post-loss view and the teaching copies can read them.
// Ordinary play sees actual visit, doorway and adult sample records instead.
import {id,sum,check} from './core.js?v=1-23-4';
import {SITES} from './data.js?v=1-23-4';

export const conditions=Object.freeze({
  gap:1,lean:2,raid:4,hunger:8,position:16,wet:32,brood:64,
  pressure:128,pause:256,depart:512,snow:1024,hold:2048
});
const bits=conditions;
const emerged=h=>sum(h.adult)+h.males;
const developing=h=>sum(h.eggs)+sum(h.drones);
const energy=h=>h.honey+h.feed;
const missing=h=>(h.conflict?.honeyOz||0)+(h.conflict?.feedOz||0);
export const woodCredit=h=>h.quarantine||h.caseFile?.held?0:Math.floor(2500*h.parts.body.condition/100);

// First/last day, signals, adult and food endpoints, food taken, defenders,
// days with a shortfall, young lost to pollen stress, first shortfall,
// first theft, first gap, emergences, brood endpoints, first inaccessible
// reserve. First occurrences are 1-based offsets within the row.
export function startDay(g,h){
  const rows=h.journey??=[];
  let q=rows.at(-1);
  if(q&&q[1]+1!==g.day){rows.length=0;q=null}
  if(!q||g.day-q[0]>=7){
    const a=emerged(h),f=energy(h),b=developing(h);
    q=[g.day,g.day,0,a,a,f,f,0,0,0,0,0,0,0,0,b,b,0];
    rows.push(q);
    const limit=g.hives.length>150?16:26;
    if(rows.length>limit)rows.splice(0,rows.length-limit);
  }
  return [q,missing(h),h.conflict?.defenders||0,h.born];
}
export function finishDay(g,h,w,at,gap,short,isolation,young,blocked){
  const [q,previous,guards,born]=at;
  const taken=missing(h)-previous;
  const offset=g.day-q[0]+1;
  q[1]=g.day;q[4]=emerged(h);q[6]=energy(h);
  q[7]+=taken;q[8]+=(h.conflict?.defenders||0)-guards;
  q[9]+=Number(short>0);q[10]+=young;
  if(short>0&&!q[11])q[11]=offset;
  if(taken&&!q[12])q[12]=offset;
  if(gap&&!q[13])q[13]=offset;
  q[14]+=h.born-born;q[16]=developing(h);
  if(isolation&&!q[17])q[17]=offset;
  // These flags indicate actual simulated context, never a diagnosis.
  if(gap)q[2]|=bits.gap;
  if(w.flow<.55&&w.flight>.16&&!w.wet)q[2]|=bits.lean;
  if(taken)q[2]|=bits.raid;
  if(short)q[2]|=bits.hunger;
  if(isolation)q[2]|=bits.position;
  if(h.damp>1)q[2]|=bits.wet;
  if(young)q[2]|=bits.brood;
  if(h.viral>.7)q[2]|=bits.pressure;
  if(h.queen!=='laying'||h.breakDays)q[2]|=bits.pause;
  if(blocked)q[2]|=bits.snow;
  if(h.quarantine)q[2]|=bits.hold;
}
export function nightCount(g,h){
  const q=h.journey?.at(-1);
  if(!q||q[1]!==g.day||h.dead)return;
  // A first swarm and neighbor contacts can occur after the brood cycle.
  q[4]=emerged(h);q[6]=energy(h);
  if(h.lastSwarm===g.day)q[2]|=bits.depart;
}

const byDay=(a,b)=>b[0]-a[0]||a[1]-b[1];
export function observed(h,until){
  const rows=[],within=r=>r&&r.day<=until;
  const visits=h.history?.length?h.history:h.reading?[h.reading]:[];
  for(const r of visits.filter(within).slice(0,6)){
    rows.push([r.day,0,r.adult,r.food,r.central?(r.eggs?2:1):0,r.brood]);
  }
  for(const r of [h.sample,...(h.previousSamples||[])].filter(within).slice(0,6)){
    rows.push([r.day,1,r.count,Number(!!r.inProgress)]);
  }
  for(const r of (h.conflict?.notes||[]).filter(within).slice(0,6)){
    const flags=Number(r.gap)+Number(r.sticky)*2+Number(r.mode==='struggle')*4+
      Number(r.crumbs)*8+Number(r.reduced)*16;
    rows.push([r.day,2,flags]);
  }
  return rows.sort(byDay);
}

export const endings=['dead','left','removed','joined','test'];
export function closeRecord(g,h,kind){
  const i=endings.indexOf(kind);
  check(i>=0&&(kind!=='test'||g.lab),'Invalid colony outcome.');
  const tally=g.outcomes??=[0,0,0,0,0];
  tally[i]++;
  const report={
    id:id(g),stand:h.id,site:h.site,kind,day:g.day,held:h.quarantine,
    evidence:observed(h,g.day),weeks:h.journey||[],
    end:[emerged(h),developing(h),h.honey,h.feed,h.harvested,g.cash]
  };
  delete h.journey;
  return report;
}
export function saveRecord(g,h,payment){
  const entry={name:h.name,reason:h.dead,day:h.deathDay,notes:h.notes.slice(0,8)};
  if(h.caseFile){
    entry.caseFile=h.caseFile;
    entry.clearance=[g.day,payment?.id||0,payment?.cents||0];
  }
  g.archive.unshift(entry);g.archive.length=Math.min(50,g.archive.length);
}

export function checkRecords(g,unique){
  const ok=x=>check(x,'Invalid colony history.');
  const natural=(x,hi=1e13)=>ok(Number.isSafeInteger(x)&&x>=0&&x<=hi);
  const group=(a,n)=>ok(Array.isArray(a)&&a.length<=n);
  const vector=(a,n)=>{group(a,n);ok(a.length===n);for(const x of a)natural(x)};
  const dates=x=>natural(x,g.lab?36524:g.day);
  const checkWeeks=(w,last)=>{
    group(w,26);let end;
    for(const r of w){
      vector(r,18);
      const [start,until,flags]=r,n=until-start+1;
      ok(n>=1&&n<=7&&until<=last&&flags<=4095&&(end===undefined||end+1===start));
      ok(r[9]<=n&&r[11]<=n&&r[12]<=n&&r[13]<=n&&r[17]<=n);
      ok(!!r[9]===!!r[11]&&!!r[7]===!!r[12]&&(!r[17]||r[11]&&r[11]<=r[17]));
      for(const [bit,i] of [[bits.gap,13],[bits.raid,7],[bits.hunger,9],[bits.brood,10],[bits.position,17]])
        ok(!!(flags&bit)===!!r[i]);
      end=until;
    }
  };
  const count=[0,0,0,0,0],receipts=new Set(),closed=new Set();
  const read=(r,day,live)=>{
    ok(r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).length===9);
    unique(r);dates(r.day);
    ok(r.day===day&&typeof r.held==='boolean'&&Object.hasOwn(SITES,r.site));
    natural(r.stand,r.id-1);ok(r.stand&&!closed.has(r.stand));closed.add(r.stand);
    if(live)ok(live.dead&&live.id===r.stand&&live.site===r.site&&!live.journey);
    else ok(!g.hives.some(h=>h.id===r.stand));
    const k=endings.indexOf(r.kind);
    ok(k>=0&&(g.lab||r.kind!=='test')&&(!r.held||r.kind!=='joined')&&(r.kind!=='removed'||r.held));
    count[k]++;
    vector(r.end,6);checkWeeks(r.weeks,r.day);
    group(r.evidence,18);let date=day;
    for(const a of r.evidence){
      group(a,6);natural(a[1],2);vector(a,[6,4,3][a[1]]);
      ok(a[0]<=date);date=a[0];
      if(a[1]===0)ok(a[4]<=2&&a[2]<=1e6&&a[3]<=1e6&&a[5]<=1e6);
      if(a[1]===1)ok(a[2]<=300&&a[3]<=1);
      if(a[1]===2)ok(a[2]<=31);
    }
  };
  for(const h of g.hives){
    if(h.journey!==undefined){ok(!h.dead);checkWeeks(h.journey,g.day)}
    if(h.caseFile!==undefined){read(h.caseFile,h.deathDay,h);ok(h.caseFile.kind!=='joined')}
  }
  group(g.archive,50);
  for(const a of g.archive){
    if(a.caseFile===undefined){ok(a.clearance===undefined);continue}
    read(a.caseFile,a.day,null);
    ok((a.kind==='joined')===(a.caseFile.kind==='joined'));
    if(a.kind==='joined'){ok(a.clearance===undefined);continue}
    vector(a.clearance,3);
    const [day,ref,cents]=a.clearance;
    dates(day);ok((g.lab||day>=a.day)&&cents<=2500&&!!cents===!!ref&&(!a.caseFile.held||!ref));
    if(!ref)continue;
    ok(ref>a.caseFile.id&&ref<=g.serial&&!receipts.has(ref));receipts.add(ref);
    const row=g.ledger.find(x=>x.id===ref);
    if(row)ok(row.cents===cents&&row.day===day&&row.type==='asset'&&row.text==='Salvaged woodware');
    else ok(g.ledger.length===850&&ref<g.ledger.at(-1).id);
  }
  if(g.outcomes!==undefined){
    vector(g.outcomes,5);
    ok(g.outcomes.every((n,i)=>n>=count[i])&&sum(g.outcomes)<=g.serial&&(g.lab||!g.outcomes[4]));
  }else ok(!sum(count));
}

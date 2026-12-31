// A notebook records only distinct faces the player actually brought up.
// Bits 0–5 match the comb legend. Bits 0–8 in 'seen' are sighted specimens.
import {check,amount,choice} from './core.js?v=1-23-2';

export const boxes=['body','expansion','super'];
export const cupNames=['','Empty queen cup','Developing queen cell','Replacement cell'];
export const faceKey=r=>r.layer+'/'+r.frame+'-'+r.side;
export const sighted=(mask,i)=>!!(mask&(1<<i));
// An overlay that uses the artwork already in the keeper's hands. On a
// deep, record every fifth cell across and every fifth row down. Code 6
// keeps undrawn positions distinct from drawn but empty cells (code 5).
export function bandGrid(comb){
  if(comb.cols!==80||comb.rows!==44||!comb.grid)return '';
  let encoded='';
  for(let r=1;r<44;r+=5)for(let c=2;c<80;c+=5){
    const item=comb.grid[r*80+c];
    encoded+=!item||item.what<0||item.u<0||item.u>1||item.v<0||item.v>1?'6':item.what;
  }
  return encoded;
}
export function gridCounts(record){
  const counts=[0,0,0,0,0,0,0];
  for(const ch of record.bands)counts[+ch]++;
  return counts;
}
export function observedGrids(h,today){
  const rows=[];
  for(const r of h?.history||[]){
    if(r.day<0||r.day>today)continue;
    for(const face of r.records||[]){
      if(face.bands)rows.push({day:r.day,face,counts:gridCounts(face),key:faceKey(face)});
    }
  }
  return rows;
}
export function recordFace(log,f,frame,side){
  const key=faceKey({layer:f.layer,frame,side});
  if(log.has(key))return log.get(key);
  let types=0;
  for(const c of f.comb.spots){
    if(c.u>=0&&c.v>=0&&c.u<=1&&c.v<=1)types|=1<<c.what;
  }
  const record={layer:f.layer,frame,side,types,seen:0,cup:f.cup?cupNames.indexOf(f.cup.kind):0};
  const bands=f.layer==='super'?'':bandGrid(f.comb);
  if(bands)record.bands=bands;
  log.set(key,record);
  return record;
}
export function validateReport(records,width,frames=20){
  check(Array.isArray(records)&&records.length>0&&records.length<=frames*2,'Invalid face log.');
  const faces=new Set(),bars=new Set();
  for(const r of records){
    check(!!r&&typeof r==='object','Invalid frame entry.');
    choice(r.layer,boxes);
    if(r.sketchWorkers!==undefined)check(r.sketchWorkers===true,'Invalid worker sketch request.');
    for(const [name,lo,hi] of [['frame',1,width],['side',0,1],['types',1,63],['seen',0,511],['cup',0,3]]){
      check(Number.isInteger(r[name]),'Invalid frame evidence.');amount(r[name],lo,hi);
    }
    if(r.bands!==undefined){
      check(r.layer!=='super'&&typeof r.bands==='string'&&/^[0-6]{144}$/.test(r.bands)&&r.bands.length===144,'Invalid food grid.');
      for(const ch of r.bands)check(ch==='6'||sighted(r.types,+ch),'The food grid and face record disagree.');
    }
    check(!sighted(r.seen,6)||r.cup>0,'A queen cup was missing from the observed frame.');
    const id=faceKey(r);
    check(!faces.has(id),'Duplicate frame face.');faces.add(id);bars.add(r.layer+'/'+r.frame);
  }
  check(bars.size<=frames,'Too many distinct frame lifts.');
}
export function evidence(h,records,frames){
  validateReport(records,h.width,frames);
  let types=0,broodTypes=0,seen=0,cup=0;
  const layers=new Set(),faces=new Set();
  for(const r of records){
    check(!!h.parts[r.layer],'This box was not installed.');
    layers.add(r.layer);faces.add(r.frame+'-'+r.side);
    types|=r.types;seen|=r.seen;
    if(r.layer!=='super'&&Math.abs(r.frame-(h.width+1)/2)/h.width<=.32){
      broodTypes|=r.types;cup=Math.max(cup,r.cup);
    }
  }
  return {records:structuredClone(records),types,broodTypes,seen,cup,
    layers:[...layers],faces:[...faces],upper:records.some(r=>r.layer==='super'&&(r.types&7))};
}

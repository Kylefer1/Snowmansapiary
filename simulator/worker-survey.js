// A survey is an observation model. None of its weights, reference values
// or pictures can put a worker into the business ledger or the hive.
import {noise,clamp,sum,id,check,hive,amount} from './core.js?v=1-23-2';
import {built} from './woodware.js?v=1-23-2';
import {exitOpen} from './winter.js?v=1-23-2';
import {boxes,faceKey} from './face-log.js?v=1-23-2';

// Side dimensions in mm match frame-surface.js. The slots control the art.
// The comparison table is transcribed separately from BEEBOOK Table 2.
export const panels={deep:{height:202,rows:16},medium:{height:130,rows:10},shallow:{height:105,rows:8}};
export const comparisons={north:{area:880,bees:1215},europe:{area:880,bees:1100},shallow:{area:461,bees:640}};
export const faceWidth=425,across=74,tiles=10,maxGuess=3000;
export const seats=depth=>across*panels[depth].rows;
export const sketchArea=depth=>faceWidth*panels[depth].height/100;
export const sizeLimit=depth=>Math.floor(seats(depth)*1.46);
export const surveyIndex=2200; // original coarse whole-frame index retained across save upgrades
const profile=(h,key)=>key!=='super'?'deep':h.parts.super.depth;
const limitInt=(n,lo,hi)=>clamp(Math.round(n),lo,hi);
const seedFor=(g,h,i)=>1+Math.floor(2147483645*noise(g.seed,g.day,h.id*101+i+17400));

// Apportion a breathing snapshot of the workforce across actual frames.
// Accounting is done before drawing. Those not on visible comb stay out of
// the exercise, even when all of the available faces have been sketched.
export function distribution(g,h,w){
  const workers=sum(h.adult);
  const mode=exitOpen(h)?clamp(w.flight*(1-.19*h.stress)):0;
  const takeoff=mode*(.37+.35*noise(g.seed,g.day,h.id+17309));
  const out=limitInt(h.adult[3]*takeoff,0,workers);
  const home=workers-out;
  const elsewhere=limitInt(home*(.049+.079*noise(g.seed,g.day,h.id+17311)),0,home);
  const possible=home-elsewhere;
  const faces=[];
  const totalBrood=sum(h.eggs)+sum(h.drones);
  for(const layer of boxes){
    if(!h.parts[layer])continue;
    const depth=profile(h,layer);
    const wood=h.parts[layer==='body'?'frames':layer];
    const builtArea=built(wood);
    const use=layer==='body'?1:layer==='super'?.09+.28*clamp((h.crop+h.nectar)/550)+
      .13*mode+.19*clamp(sum(h.superCells||[])/1800):.28+.53*clamp(totalBrood/15500);
    for(let frame=1;frame<=h.width;frame++)for(const side of [0,1]){
      const seed=seedFor(g,h,faces.length);
      const edge=Math.abs((2*frame-1+side*.64-.32)/h.width-1);
      const middle=1-clamp(edge);
      const patch=.26+Math.pow(middle,.72)*(.60+.48*clamp(totalBrood/14500));
      const cool=1-(1-clamp((w.temp-31)/35))*.74*edge;
      const measure=use*patch*cool*(.21+.79*builtArea)*(.81+.39*noise(seed,1))*panels[depth].height/202;
      faces.push({layer,frame,side,depth,seed,measure});
    }
  }
  const total=sum(faces.map(f=>f.measure));
  let allocated=0,excess=0,part=0;
  for(const f of faces){
    part+=f.measure;
    const stop=Math.round(possible*part/total);
    const limit=sizeLimit(f.depth);
    f.present=Math.min(stop-allocated,limit);
    excess+=stop-allocated-f.present;
    allocated=stop;
    // Preserve observer uncertainty. A drawing has an answer for this
    // picture only, not an answer to "how many live bees are in my hive?"
    f.shown=limitInt(f.present*(.925+.15*noise(f.seed,2)),0,limit);
    f.density=limitInt(54+f.shown/seats(f.depth)*52+noise(f.seed,3)*23+(w.temp<52?11:0),46,146);
  }
  return {out,elsewhere:elsewhere+excess,faces,traffic:mode<.08?'still':mode<.54?'some':'busy'};
}
export function capture(g,h,w,visit,duration){
  const marked=visit?.records.filter(r=>r.sketchWorkers);
  if(!marked?.length)return;
  check(marked.length<=duration-2,'The worker drawings exceed the time on this visit.');
  const {faces,traffic}=distribution(g,h,w);
  const map=new Map(faces.map(f=>[faceKey(f),f]));
  const sheets=marked.map(r=>{
    const f=map.get(faceKey(r));check(f,'Only a lifted face can be drawn.');
    const {layer,frame,side,depth,seed,shown,density}=f;
    return {layer,frame,side,depth,seed,shown,density};
  });
  return {id:id(g),traffic,temp:w.temp,sheets};
}
// A single answer can be filed per observed side. Practice and redraws
// never call this function. The current reading and history can be distinct
// objects after JSON import, even if they originally shared a reference.
export function fileCount(g,a){
  const h=hive(g),visit=h?.history?.find(r=>r.survey?.id===a.id);
  check(visit?.survey&&h.id===a.stand,'Select the original hive and recorded visit.');
  check(Number.isSafeInteger(a.index)&&Number.isSafeInteger(a.guess),'Enter a whole worker count.');
  const i=amount(a.index,0,visit.survey.sheets.length-1);
  const sheet=visit.survey.sheets[i];
  check(sheet.guess===undefined,'This drawing already has an estimate.');
  sheet.guess=amount(a.guess,0,maxGuess);
  if(h.reading?.survey?.id===a.id)h.reading.survey.sheets[i].guess=sheet.guess;
  return 'Estimate filed with this visit. Hive and work time unchanged.';
}
export function checkSurveys(h,unique){
  const bounded=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  for(const r of h.history||[]){
    const marked=r.records?.filter(f=>f.sketchWorkers)||[];
    if(!marked.length){check(r.survey===undefined,'Drawings need a visit record.');continue}
    const s=r.survey;
    check(s&&Array.isArray(s.sheets)&&s.sheets.length===marked.length&&marked.length<=r.handling.minutes-2,
      'Missing or duplicate worker drawings.');
    unique(s);
    check(['still','some','busy'].includes(s.traffic)&&bounded(s.temp,-100,220),'Invalid survey conditions.');
    for(const [i,f] of s.sheets.entries()){
      check(f&&faceKey(f)===faceKey(marked[i])&&f.side===marked[i].side&&f.frame===marked[i].frame&&
        f.layer===marked[i].layer&&typeof f.depth==='string'&&Object.hasOwn(panels,f.depth)&&
        (f.layer==='super'?f.depth!=='deep':f.depth==='deep'),'Drawing and observed frame differ.');
      check(bounded(f.seed,1,2147483646)&&bounded(f.shown,0,sizeLimit(f.depth))&&bounded(f.density,46,146)&&
        (f.guess===undefined||bounded(f.guess,0,maxGuess)),'Invalid worker drawing.');
    }
  }
  if(h.reading?.survey!==undefined||h.reading?.records?.some(f=>f.sketchWorkers)){
    const r=h.history?.[0];
    check(r?.survey&&r.day===h.reading?.day&&JSON.stringify(r.survey)===JSON.stringify(h.reading.survey)&&
      JSON.stringify(r.records)===JSON.stringify(h.reading.records),'The current worker drawings differ from the last visit.');
  }
}

export function surveyLedger(h){
  const rows=[];
  for(const r of h?.history||[])if(r.survey){
    const s=r.survey;
    for(const [i,f] of s.sheets.entries())rows.push({day:r.day,id:s.id,index:i,key:s.id+'-'+i,stand:h.id,
      temp:s.temp,traffic:s.traffic,f});
  }
  return rows;
}
export function errorStats(entries){
  const errors=entries.filter(e=>Number.isInteger(e.guess)).map(e=>e.guess-e.shown);
  const n=errors.length;
  if(!n)return {n:0,signed:null,absolute:null};
  return {n,signed:sum(errors)/n,absolute:sum(errors.map(Math.abs))/n};
}

import {drawRack,drawnShare} from './frame-rack.js?v=1-24-0';
// All prices, fit penalties, wear and labor are gameplay estimates.
// Pine and cypress are exterior woods. Foundation refers to the comb only.
import {PARTS,VENDORS} from './data.js?v=1-24-0';
import {amount,choice,clamp,roll,log,countLabel,stamp} from './core.js?v=1-24-0';

export const woods={
  pine:{label:'Pine',mult:1,weather:1,note:'Low upfront cost. Watch the finish.'},
  cypress:{label:'Cypress',mult:1.29,weather:.56,note:'More weather resistance for exterior wood.'}
};
export const starters={
  wax:{label:'Wax foundation',mult:1,start:46,note:'A partial head start on new comb.'},
  guide:{label:'Starter guide • no foundation',mult:.83,start:8,note:'Less material, slower and more variable development.'},
  reinforced:{label:'Reinforced foundation',mult:1.13,start:36,note:'Costs more. Less edge damage in the extractor.'}
};
export const exterior=k=>['body','board','cover','expansion','super'].includes(k);
export const framed=k=>['frames','expansion','super'].includes(k);
export const isShallow=p=>p?.depth==='shallow';
export const validDepth=(k,d)=>d===PARTS[k][2]||(k==='super'&&d==='shallow');
export const woodName=p=>woods[p.wood||'pine'].label;
export const shallowCap=(p,width)=>p?.originalRoom??(isShallow(p)?65*width:p?.foundation?92*width:920);
export const superRoom=h=>h.parts.super?Math.floor(shallowCap(h.parts.super,h.width)*built(h.parts.super)):0;
export const built=drawnShare;
export const superMass=p=>p?(isShallow(p)?16:25):0;
export const spaceName=n=>n<60?'Tight':n>90?'Wide':'Clear';
export const defective=p=>p.condition<65||(p.gap!==undefined&&spaceName(p.gap)!=='Clear');
export const repairable=p=>p.gap!==undefined&&spaceName(p.gap)!=='Clear';
export const namedPart=(k,p)=>k==='super'&&isShallow(p)?'Shallow super & frames':PARTS[k][0];
export const vendorNotes={
  coop:'“They exchanged a bent box. Orders arrive together, though a storm once slowed mine.”',
  surplus:'“Some real bargains alongside uneven edges. I check every delivery.”',
  mill:'“Well matched corners and a longer exchange window. I still check the fit.”'
};
export function partPlan(a,g){
  const key=choice(a.key,PARTS),width=choice(Number(a.width),[8,10]);
  const build=a.type==='build',qty=build?1:amount(a.qty,1,40);
  const vendor=build?'self':choice(a.vendor,VENDORS);
  const depth=key==='super'?choice(a.depth??'medium',['medium','shallow']):PARTS[key][2];
  const wood=exterior(key)?choice(a.wood||'pine',woods):null;
  const foundation=framed(key)?choice(a.foundation||'wax',starters):null;
  const finish=!!wood&&!!a.finish;
  const base=PARTS[key][1]*(depth==='shallow'?.76:1)*(woods[wood]?.mult||1)*(starters[foundation]?.mult||1);
  const unit=Math.round(base*(build?.56:VENDORS[vendor][1]))+(finish?260:0);
  const time=build?3+Number(finish):VENDORS[vendor][2]+(g.difficulty==='realistic'?2:0);
  const spec={key,width,depth,qty,vendor,unit,...(wood?{wood,finish}:{}),...(foundation?{foundation}:{})};
  const line=namedPart(key,spec)+' • '+width+' frames'+(wood?' • '+woods[wood].label+(finish?' with finish':''):'')+(foundation?' • '+starters[foundation].label:'');
  return {spec,line,cost:unit*qty+(build?0:350),time,when:build?countLabel(time,'work hour'):'Expected '+stamp(g.day+time)+' before any freight delays'};
}

// Each delivered unit has an independent grade and fit. A vendor affects
// the distribution and terms. Even the mill can ship a defective part.
export function makePart(g,o,index,partId){
  const self=o.vendor==='self';
  const target=self?Math.min(98,66+g.skill):VENDORS[o.vendor][3];
  const condition=self?target:clamp(Math.round(target+(roll(g,o,index)-.55)*35-(roll(g,o,index+100)<.12?45:0)),20,100);
  const tolerance=self?Math.max(9,21-g.skill*.4):{mill:17,coop:22,surplus:34}[o.vendor];
  const depth=o.depth||PARTS[o.key][2];
  const p={id:partId,key:o.key,width:o.width,age:0,condition,depth,paid:o.unit??Math.round(PARTS[o.key][1]*VENDORS[o.vendor][1]),vendor:o.vendor,
    returnBy:self||o.vendor==='surplus'?-1:g.day+(o.vendor==='mill'?30:14)};
  // A pending order from beta 1.0/1.1 has no extra options and keeps its original terms.
  if(!o.unit)return p;
  if(exterior(o.key)||framed(o.key))p.gap=clamp(75+Math.round((roll(g,o,200+index)*2-1)*tolerance),35,115);
  if(o.wood){p.wood=o.wood;p.finish=o.finish?100:0}
  if(o.foundation){p.foundation=o.foundation;p.drawn=starters[o.foundation].start}
  return p;
}
export function delayed(g,o,w){
  if(!o.unit||o.late||!(w.snow||w.wind>26||w.wet)||roll(g,o,311)>({coop:.26,surplus:.6,mill:.18})[o.vendor])return false;
  o.late=true;o.due=g.day+(w.snow?2:1);
  log(g,VENDORS[o.vendor][0]+' shipment delayed by weather. Revised delivery '+stamp(o.due)+'. Freight was already paid.',null,'yard');
  return true;
}

export function fitIssues(h){
  let tight=0,wide=0,exposed=false,sticky=0;
  for(const key of ['board','body','frames','expansion','super','cover']){
    const p=h.parts[key];
    if(!p||p.gap===undefined)continue;
    sticky=Math.max(sticky,p.resin||0,p.bridge||0);
    if(p.gap<60)tight++;
    if(p.gap>90)wide++;
    if(exterior(key)&&(p.condition<38||p.gap>101))exposed=true;
  }
  return {tight,wide,exposed,sticky};
}
export function woodDay(g,h,w,flight=w.flight){
  let workload=0;
  // Existing sets use one progress value until individual frames are mapped.
  for(const key of ['board','body','frames','expansion','super','cover']){
    const p=h.parts[key];
    if(p?.rack)workload+=drawRack(g,h,w,key,p,flight);
    if(!p||p.gap===undefined)continue;
    if(p.wood){
      p.finish=Math.max(0,p.finish-(w.wet?.51:.08));
      const unprotected=p.finish<18||(h.damp>2&&p.finish<44);
      if(w.wet&&unprotected){
        p.condition=Math.max(0,p.condition-.22*woods[p.wood].weather);
        if(roll(g,h,544+key.length)<.09*woods[p.wood].weather)p.gap=Math.min(115,p.gap+1);
      }
    }
    if(p.gap<60)p.resin=clamp((p.resin||0)+(w.temp>52?.85:.12),0,100);
    if(p.gap>90&&w.temp>60)p.bridge=clamp((p.bridge||0)+w.flow*.53,0,100);
    if(p.rack||p.drawn===undefined||p.drawn>=100)continue;
    const effort=w.flow*w.flight*clamp((h.adult[0]+h.adult[1])/4400)*clamp((h.honey+h.feed-80)/165);
    if(effort<=0)continue;
    const gain=Math.min(100-p.drawn,Math.ceil(effort*(p.foundation==='guide'?2.6:4.1)));
    p.drawn+=gain;
    // Work on comb competes with foraging. No free food is created.
    workload+=gain;
    if(p.drawn===100)log(g,namedPart(key,p)+' is fully drawn. More comb is available.',h,'yard');
  }
  return clamp(workload*.023,0,.46);
}
export function partGate(h,p,broodAbove){
  if(h.parts[p.key]?.turn)return 'Release the marked edge frame before moving this set.';
  if(h.quarantine)return 'Movement hold. Review the brood concern before changing parts.';
  if(!validDepth(p.key,p.depth)||p.width!==h.width)return 'Width or depth mismatch. No part installed.';
  if(p.gap!==undefined&&(p.gap<47||p.gap>104))return 'This joint is too far out of fit. True the spare or return it first.';
  if(p.condition<26)return 'Too damaged to carry a stack. Return or rebuild this component.';
  if(p.key==='excluder'&&!h.parts.super)return 'Add a honey super first.';
  if(p.key==='super'&&h.drain)return 'Remove the in-hive collection module before replacing this super.';
  if(p.key==='super'&&h.parts.super&&(h.crop>0||broodAbove))return 'This super still holds floral stores or brood. Leave it in place until it is clear.';
  if(p.key==='expansion'&&h.parts.expansion)return 'Store the existing extra deep first. The capacity check protects bees, brood and food.';
  if(p.key==='frames'&&built(p)<1&&(h.eggs.some(Boolean)||h.drones.some(Boolean)))return 'The deep has developing brood. Wait for a brood gap.';
  return '';
}

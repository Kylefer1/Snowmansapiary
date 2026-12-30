import {preferred,drawCharge,harvestPlan,finishExtraction,serviceDrain} from './extraction.js?v=1-2';
import {crewHours,check,choice,amount,label,hive,marketIn,roll,log,cash,hours,id,award,message,sum,dollars,weight,sky,stamp,countLabel} from './core.js?v=1-2';
import {harvestable,recommended} from './colony.js?v=1-2';
import {attend} from './apiary.js?v=1-2';
import {GEAR} from './data.js?v=1-2';

export const sizes=[8,16,32];
export const jarCost={8:54,16:68,32:94};
export const validStamp=v=>typeof v==='string'&&/^[01]{64}$/.test(v)&&v.includes('1');
export const labelCost={hand:8,printed:22,thermal:5,inkjet:11};

export function printingCost(qty){
  const n=amount(qty,1,100000);
  // Cash needed for full packs, including unused labels and required servicing.
  return {hand:n*8,printed:n*22,
    inkjet:GEAR.inkjet[1]+440*(Math.ceil(n/40)-1)+650*Math.floor((n-1)/200),
    thermal:GEAR.printer[1]+500*(Math.ceil(n/100)-1)+1600*Math.floor((n-1)/500)};
}

export const jarPrice={8:700,16:1200,32:2150};
export const styles=['Sprig','Sunrise','Honeycomb','Wing','Custom'];
export const colors=['Clover','Indigo','Rust','Plum'];
export const jarCount=(g,size)=>sum(g.batches.filter(b=>b.size===size).map(b=>b.qty));
export const allJars=g=>sum(g.batches.map(b=>b.qty));
export const jarOz=g=>sum(g.batches.map(b=>b.qty*b.size));
export const marketCost=g=>(g.gear.canopy?0:500)+700+(g.gear.truck?200:300);
export const packCost=(size,kind)=>jarCost[size]+16+labelCost[kind];
export const cashPackCost=(size,kind)=>packCost(size,kind)-(['thermal','inkjet'].includes(kind)?labelCost[kind]:0);
export const orderQty=g=>g.gear.warehouse?500:96;
export function extractCost(g,n){return drawCharge(preferred(g),n)}
export function forecastDemand(g,size,price){
  const w=sky(g),target=jarPrice[size];
  return Math.max(0,Math.floor((9+Math.min(26,g.loyal/3)+Math.min(12,g.reputation*.12))*
    (w.wet?.64:1)*(size===32?.6:1)*(1.93-price/target)*(.83+g.quality*.002)));
}
function consume(g,size,qty){
  check(jarCount(g,size)>=qty,'That many sealed jars are not on hand.');
  let remaining=qty,basis=0;
  for(const b of g.batches)if(b.size===size&&remaining){
    const n=Math.min(b.qty,remaining);
    const total=b.basis??b.unit*b.qty;
    const cost=Math.round(total*n/b.qty);
    b.basis=total-cost;b.qty-=n;remaining-=n;basis+=cost;
  }
  g.batches=g.batches.filter(b=>b.qty>0);g.soldOz+=qty*size;return basis;
}
function reputation(g,n){
  g.reputation=Math.max(0,Math.min(100,g.reputation+n));g.loyal=Math.max(0,g.loyal+(n>0?2:-1));
}
export function market(g,a,delegated=false,seller=0){
  const size=choice(+a.size,sizes),price=amount(a.price,100,7500);
  check(!marketIn(g.day),'The farmers market is open on simulated Saturdays.');
  check(g.lastMarket!==g.day,'This Saturday’s market is complete. Leftovers are still yours.');
  const stock=jarCount(g,size);
  check(stock,'Bottle honey in this size before taking a stall.');
  if(g.difficulty==='realistic')check(g.permitUntil>=g.day,'Renew your fictional market permit at the desk first.');
  if(!delegated)hours(g,4);
  const fee=marketCost(g)+seller;
  cash(g,-marketCost(g),'Market • stall $7, travel '+(g.gear.truck?'$2':'$3')+(g.gear.canopy?'':', canopy, sign & table $5'));
  if(seller)cash(g,-seller,'Shared market seller');
  const sales=Math.min(stock,Math.max(0,Math.floor(forecastDemand(g,size,price)*(.84+roll(g,null,70)*.42))));
  const cost=consume(g,size,sales);
  if(sales){
    cash(g,sales*price,'Saturday market • '+sales+' × '+size+' oz');
    award(g,'market');reputation(g,sales>=4?4:1);
    if(g.marketSales===0)message(g,'grocery@fair.example','A repeat customer','Your first customer told the corner store. The farm gate is open, and bulk buyers will want a track record.');
  }else reputation(g,-1);
  g.price[size]=price;g.lastMarket=g.day;g.marketSales+=sales;
  g.receipt={day:g.day,size,stock,sales,price,fee,cost,margin:sales*price-fee-cost};
  const msg=`Market sold ${sales} of ${countLabel(stock,'jar')}. ${dollars(sales*price-fee-cost)} after stall, travel, packaging and extraction.`;
  log(g,msg,null,'market');return msg;
}
export function honey(g,a){
  const h=hive(g),key=a.key;
  switch(a.type){
    case 'drain':attend(g,h);return serviceDrain(g,h,key);
    case 'harvest':{
      attend(g,h);
      const plan=harvestPlan(g,h,a.method,a.qty),{n,fee,net}=plan;check(!plan.issue,plan.issue);
      check(h.parts.super,'Add a matching super before taking a crop.');
      check(h.reading&&g.day-h.reading.day<=21,'Inspect the frames first. The most recent visit must be within 21 game days.');
      check(!h.hold&&!h.quarantine,'The crop is on hold. Check your journal.');
      check(n<=harvestable(h),'There is not enough ripened floral honey above the minimum holdback.');
      check(n<=recommended(h)||a.accept,'That dips into the winter planning reserve. Reduce the amount or explicitly accept the risk.');
      hours(g,plan.work);cash(g,-fee,'Extraction • '+plan.name+' and supplies');
      const quality=Math.round(Math.max(40,98-h.beetles*3-h.damp*3-(h.parts.frames.condition<50?9:0)-(plan.spill?4:0)));
      g.quality=Math.round((g.quality*g.bulk+quality*net)/(g.bulk+net));g.bulk+=net;g.bulkCost+=fee;
      h.honey-=n;h.crop-=n;h.harvested+=n;g.harvested+=n;g.discarded+=plan.spill;
      finishExtraction(g,h,plan);award(g,'harvest');
      const msg=plan.name+' • '+weight(net)+' to storage. '+(plan.spill?plan.spill+' oz lost to leaks. ':'')+weight(h.honey)+' floral stores remain, plus '+weight(h.feed)+' supplemental food.';
      log(g,msg,h,'harvest');return msg;
    }
    case 'brand':{
      const name=label(a.name);
      if(name!==g.name){check(!g.mark||['abandoned','refused'].includes(g.mark.stage),'The mark is active. Review it before renaming.');g.name=name;g.reputation=Math.max(0,g.reputation-3)}
      if(a.art==='Custom'){
        check(validStamp(a.motif),'Add a mark to the custom stamp or select a standard design.');
        g.motif=a.motif;
      }
      g.art=choice(a.art,styles);g.ink=choice(a.ink,colors);g.proof=true;
      return 'Label proof approved for new batches. Existing labels keep their original identity.';
    }
    case 'design':check(!g.artwork,'A designer has already completed the artwork.');cash(g,-4500,'Commission original label artwork');g.artwork=true;reputation(g,4);return 'Original illustration commissioned. This does not register a name.';
    case 'sheets':check(g.gear.inkjet,'You need the inkjet first.');cash(g,-440,'Ink and 40 sheet labels');g.sheetStock=(g.sheetStock||0)+40;return 'Ink and sheets loaded.';
    case 'inkService':check(g.gear.inkjet&&g.inkPrints,'Print labels before servicing the inkjet.');cash(g,-650,'Inkjet service');g.inkPrints=0;return 'Inkjet serviced.';
    case 'roll':check(g.gear.printer,'Buy a thermal printer first.');cash(g,-500,'100 thermal labels');g.roll+=100;return 'Roll loaded.';
    case 'printerService':check(g.gear.printer,'Buy a thermal printer first.');cash(g,-1600,'Printer service');g.prints=0;return 'Print head serviced.';
    case 'jars':{
      const n=amount(a.qty,1,orderQty(g)),size=choice(+a.size,sizes),kind=choice(key,labelCost);
      check(g.proof,'Review a label proof before buying supplies.');
      if(kind==='thermal'){
        check(g.gear.printer&&g.roll>=n&&g.prints+n<=500,'Check your printer, label roll and 500-label service limit.');
        g.roll-=n;g.prints+=n;
      }
      if(kind==='inkjet'){
        check(g.gear.inkjet&&g.sheetStock>=n&&g.inkPrints+n<=200,'Check the inkjet, sheets and 200-label service limit.');
        g.sheetStock-=n;g.inkPrints+=n;
      }
      const unit=packCost(size,kind);
      cash(g,-cashPackCost(size,kind)*n,n+' × glass, lids and '+kind+' labels');
      const packs=g.packs.find(p=>p.kind===kind&&p.size===size&&p.name===g.name&&p.art===g.art&&p.ink===g.ink&&(g.art!=='Custom'||p.motif===g.motif));
      if(packs)packs.qty+=n;
      else g.packs.push({id:id(g),size,qty:n,kind,unit,name:g.name,art:g.art,ink:g.ink,...(g.art==='Custom'?{motif:g.motif}:{})});
      return n+' complete packaging sets stored. Each has a jar, a lid and one label.';
    }
    case 'bottle':{
      const p=g.packs.find(b=>b.id===Number(a.id));check(p,'Choose a packaging lot first.');
      const n=amount(a.qty,1,p.qty),oz=n*p.size;
      check(g.bulk>=oz,'Insufficient extracted honey for this batch.');
      check(g.quality>=53,'The lot failed quality review. Set it aside.');
      const time=Math.ceil(n/(g.gear.warehouse?120:p.kind==='hand'?12:26));
      hours(g,time);
      const fee=Math.round(g.bulkCost*oz/g.bulk);
      g.bulk-=oz;g.bulkCost-=fee;p.qty-=n;
      const batch={...p,id:id(g),day:g.day,qty:n,unit:p.unit+Math.round(fee/n),basis:p.unit*n+fee,quality:g.quality};
      g.batches.push(batch);g.packs=g.packs.filter(p=>p.qty);
      return `Lot ${batch.id} sealed. ${n} × ${p.size} oz, about ${dollars(batch.unit)} each before selling fees.`;
    }
    case 'discard':{
      check(g.bulk>0,'No stored crop.');g.discarded+=g.bulk;g.bulk=g.bulkCost=0;g.quality=100;
      return 'Bulk lot removed from sale and recorded as waste.';
    }
    case 'market':return market(g,a);
    case 'delegateMarket':{
      if(g.autoMarket){g.autoMarket=null;return 'Recurring market cover stopped.'}
      check(crewHours(g)>0||g.mode==='calendar','Hire a helper or use calendar mode for flexible market cover.');
      g.autoMarket={size:choice(+a.size,sizes),price:amount(a.price,100,7500)};
      return 'Cover arranged for Saturdays with stock and sufficient cash. A shared seller costs $4 without staff.';
    }
    case 'direct':{
      check(g.marketSales,'Start with a farmers market sale.');
      check(g.directDay!==g.day,'Today’s farm gate customers already visited.');
      const size=choice(+a.size,sizes),n=Math.min(1+Math.floor(g.loyal/16),jarCount(g,size));
      check(n>0,'No stock in that size.');hours(g,1);consume(g,size,n);
      cash(g,n*jarPrice[size],'Farm gate sale • '+countLabel(n,'jar'));g.directDay=g.day;reputation(g,1);
      return countLabel(n,'jar')+' sold at the gate.';
    }
    case 'wax':{
      check(g.marketSales&&g.wax>=4,'Collect at least 4 oz of cappings wax after your market debut.');
      const n=g.wax;hours(g,1);g.wax=0;cash(g,Math.floor(n*1500/16),'Filtered wax • '+n+' oz');return 'Wax sold to a candle maker.';
    }
    case 'wholesale':{
      check(g.marketSales>=12&&g.reputation>=10,'Build a record of 12 market jars and 10 reputation first.');
      const n=amount(a.qty,10,200)*16;
      check(g.bulk>=n&&g.quality>=75,'The buyer needs more high-grade bulk honey.');
      hours(g,2);g.bulkCost-=Math.round(g.bulkCost*n/g.bulk);g.bulk-=n;g.soldOz+=n;
      cash(g,-(g.gear.truck?500:1200),'Bulk delivery');cash(g,n/16*705,'Wholesale • '+weight(n));award(g,'wholesale');
      return 'Bulk delivery accepted.';
    }
    case 'fulfill':{
      const o=g.webOrders.find(x=>x.id===+a.id);check(o&&o.until>=g.day,'This order has closed.');
      hours(g,1);consume(g,16,o.qty);cash(g,-o.shipping,'Parcel postage and packing');cash(g,o.price*o.qty,'Web order '+o.id);
      g.webOrders=g.webOrders.filter(x=>x!==o);reputation(g,3);award(g,'web');return 'Parcel shipped. Customer review added.';
    }
    default:throw new Error('Unknown honey house action.');
  }
}
export function sellDay(g,w){
  if(g.bulk&&!g.gear.warehouse&&w.temp>91&&roll(g,null,101)<.15){
    g.quality=Math.max(40,g.quality-2);
    if(g.quality<=76)log(g,'The hot shed is degrading the bulk lot. Check quality before packing.',null,'market');
  }
  if(!marketIn(g.day)&&g.autoMarket&&g.lastMarket!==g.day&&jarCount(g,g.autoMarket.size)){
    const covered=crewHours(g)-(g.staff.used||0)>=4;
    const fee=covered?0:400;
    if(!covered&&g.mode!=='calendar'){
      log(g,'No paid helper available. You can still attend this Saturday in person.',null,'market');
    }else if((g.infinite||g.cash>=marketCost(g)+fee)&&(g.difficulty!=='realistic'||g.permitUntil>=g.day)){
      if(covered)g.staff.used=(g.staff.used||0)+4;
      market(g,g.autoMarket,true,fee);
    }else log(g,'Market cover skipped. Check the permit and stall budget.',null,'market');
  }
  if(g.web&&g.web.until>=g.day&&g.web.shop&&g.marketSales&&g.webOrders.length<4&&g.day%5===0){
    const chance=(g.web.host==='plus'?.78:.52)*(g.web.photo?1:.64)+g.reputation*.001+(g.adsUntil>=g.day?.16:0);
    if(roll(g,null,112)<chance){
      const o={id:id(g),qty:2+Math.floor(roll(g,null,113)*5),price:1450,shipping:g.gear.warehouse?480:620,until:g.day+12};
      g.webOrders.push(o);message(g,'orders@store.example','Order '+o.id,o.qty+' one-pound jars requested by '+stamp(o.until)+'. Check shipping in Market.');
    }
  }
  for(const o of g.webOrders.filter(o=>o.until<g.day)){reputation(g,-3);log(g,'Order '+o.id+' expired unfilled. Local reputation slipped.',null,'market')}
  g.webOrders=g.webOrders.filter(o=>o.until>=g.day);
}

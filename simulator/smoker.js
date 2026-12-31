// Game balance in action minutes only. Smoke exposure is separate from the remaining fuel.
// One existing workshop fuel unit represents one prepared charge of pine needles.
import {check} from './core.js?v=1-23-4';
export const fuels=Object.freeze({
  grass:{name:'Dry yard grass',units:0,burn:5,puffs:1},
  pine:{name:'Dry pine needles',units:1,burn:20,puffs:3}
});
export const charges=loads=>loads.reduce((n,l)=>n+fuels[l.kind].units,0);
export function remaining(load,minute){
  if(!load||load.out!==null||minute<load.lit)return 0;
  return Math.max(0,fuels[load.kind].burn-(minute-load.lit));
}
export function canPuff(load,minute){
  return remaining(load,minute)>0&&load.used<fuels[load.kind].puffs;
}
export function verifySmoker(loads,times,duration,stock){
  // Legacy visits had no charge records. Keep the original per-puff accounting for them.
  check(Array.isArray(loads)&&loads.length<=12&&Array.isArray(times)&&times.length<=3,'Check the fuel record.');
  let previous=0,next=0,spent=0;
  for(const l of loads){
    check(l&&typeof l.kind==='string'&&Object.hasOwn(fuels,l.kind),'Check the smoker fuel.');
    const f=fuels[l.kind];
    check(Number.isInteger(l.lit)&&l.lit>previous&&Number.isInteger(l.out)&&l.out>=l.lit&&
      l.out<=duration-2&&Number.isInteger(l.used)&&l.used>=0&&l.used<=f.puffs,'Check the burn times.');
    for(let i=0;i<l.used;i++){
      const t=times[next++];
      check(Number.isInteger(t)&&t>l.lit&&t<=l.out&&t<=l.lit+f.burn,'The smoker is out. Refill and light it first.');
    }
    previous=l.out;spent+=f.units;
  }
  check(next===times.length,'Check the fuel record.');
  check(spent<=stock,'Restock smoker fuel first.');
  return spent;
}
export function kitState(){
  return {pick:'',filled:'',loads:[],wait:false,rested:false,tray:false,closing:false};
}
export const litLoad=(kit,time)=>remaining(kit.loads.at(-1),time)?kit.loads.at(-1):null;
export function putOut(kit,time){
  const last=kit.loads.at(-1);
  if(last&&last.out===null)last.out=Math.min(time,last.lit+fuels[last.kind].burn);
  kit.filled='';kit.tray=false;kit.pick='';
}
export function ignite(kit,time,stock){
  const kind=kit.filled;
  if(!Object.hasOwn(fuels,kind)||litLoad(kit,time)||kit.loads.length>=12||stock-charges(kit.loads)<fuels[kind].units)return false;
  putOut(kit,time);
  kit.loads.push({kind,lit:time,out:null,used:0});
  kit.pick='smoker';return true;
}

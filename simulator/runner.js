import {syncClock,transition} from './engine.js?v=1-24-0';

function local(game,action,now){
  if(action!==null)return transition(game,action,now);
  const snapshot=structuredClone(game);
  return {game:snapshot,result:syncClock(snapshot,now)};
}
function large(game,action){
  if(action?.type==='developer'&&action.key==='scale')return +action.value>=100;
  if(game.hives.length<80)return false;
  return !action||action.type==='advance'||(action.type==='developer'&&['step','market'].includes(action.key));
}
// The fallback replays against the untouched state only if the worker cannot
// run. A rejected simulation action returns an explicit failure and is not retried.
export async function runAction(game,action,now=Date.now()){
  if(!large(game,action)||typeof Worker==='undefined')return local(game,action,now);
  let worker;
  const status=document.querySelector('#busy');
  if(status){
    status.hidden=false;
    status.textContent=action?.key==='scale'?'Preparing the new stands…':'Updating the colonies and books…';
  }
  try{
    const reply=await new Promise(resolve=>{
      let timer;
      const done=output=>{clearTimeout(timer);resolve(output)};
      try{
        worker=new Worker(new URL('./simulation-worker.js?v=1-24-0',import.meta.url),{type:'module',name:'apiary-day'});
        worker.onmessage=e=>done(e.data);
        worker.onmessageerror=()=>done(null);
        worker.onerror=e=>{e.preventDefault();done(null)};
        timer=setTimeout(()=>done(null),45000);
        worker.postMessage({game,action,now});
      }catch{done(null)}
    });
    if(reply?.failure)throw new Error(reply.failure);
    if(!reply)return local(game,action,now);
    return reply;
  }finally{
    worker?.terminate();
    if(status)status.hidden=true;
  }
}

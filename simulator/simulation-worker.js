// A worker gets its own structured clone. Only the main thread can commit it.
import {apply,syncClock} from './engine.js?v=1-23-3';

self.onmessage=({data:{game,action,now}})=>{
  try{
    const result=action===null?syncClock(game,now):apply(game,action,now);
    self.postMessage({game,result});
  }catch(error){self.postMessage({failure:error.message})}
};

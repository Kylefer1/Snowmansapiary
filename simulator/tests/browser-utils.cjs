const assert=require('node:assert/strict');
const db='snowmans-apiary.simulator.v1';
async function record(p,slot='campaign-1'){
  const result=await p.evaluate(async([db,slot])=>{
    const opened=indexedDB.open(db);
    return new Promise((resolve,reject)=>{
      opened.onsuccess=()=>{const conn=opened.result;const q=conn.transaction('slots').objectStore('slots').get(slot);
        q.onsuccess=()=>{conn.close();resolve(q.result?{rev:q.result.rev,raw:q.result.raw}:null)};
        q.onerror=()=>reject(q.error)};
      opened.onerror=()=>reject(opened.error);
    });
  },[db,slot]);
  return result?{rev:result.rev,g:JSON.parse(result.raw)}:null;
}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const noOverflow=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal page overflow at '+p.viewportSize().width);
async function changed(p,fn,slot='campaign-1'){
  const prior=(await record(p,slot))?.rev||0;
  await fn();
  for(let attempt=0;attempt<65;attempt++){
    const r=await record(p,slot);
    if(r&&r.rev>prior){await p.waitForTimeout(60);return r.g}
    if(await p.locator('#toast.warning.on').count())throw new Error('Action failed • '+await p.locator('#toast').textContent());
    await sleep(80);
  }
  throw new Error('No save after '+fn.toString()+' • '+(await p.locator('#toast').textContent())+' • '+await p.locator('#alerts').textContent());
}
module.exports={db,record,sleep,noOverflow,changed};

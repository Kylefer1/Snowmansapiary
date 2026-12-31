const assert=require('node:assert/strict'),P=require('./queen-progression'),M=require('./queen-migration'),W=require('./queen-wagon');
assert.deepEqual([1,2,3,4,5].map(P.bonusMultiplier),[2,3,5,8,12]);
assert.equal(P.bonusMultiplier(0),2);assert.equal(P.bonusMultiplier(20),12);
for(let tier=1;tier<=5;tier++){
 let m=P.bonusMultiplier(tier);
 for(let [Cls,opts,arrival] of [[M.Migration,{},10],[M.Migration,{scenic:true},10],[W.Wagon,{},12]]){
  let game=new Cls({...opts,waxMultiplier:m});game.start();assert.equal(game.wax,0);
  game.collected=5;assert.equal(game.wax,m);
  game.queen.x=game.routeLength*.25;assert.equal(game.wax,2*m);
  const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  const store=new P.Store(storage);store.begin('test');assert.equal(store.credit(game),2*m);assert.equal(store.credit(game),0);
  game.queen.x=game.routeLength;game.collected=game.totalMarks;game.home=true;
  let max=(4+Math.floor(game.totalMarks/5)+arrival)*m;assert.equal(game.wax,max);
  assert.equal(store.credit(game),max-2*m);assert.equal(store.credit(game),0);assert.equal(store.data.beeswax,max);store.begin("fresh-replay");assert.equal(store.credit(game),max);assert.equal(store.data.beeswax,max*2);
  console.log('tier',tier,game.stage,'maximum',max);
 }
}
let game=new M.Migration({waxMultiplier:NaN});assert.equal(game.wax,0);
assert.equal(P.earned({stage:5,time:60,kills:30,wave:1,challengeBossKills:0}),15);
console.log('PASS: reward progression, partial rewards, completion, no duplicate credits, campaign unchanged.');
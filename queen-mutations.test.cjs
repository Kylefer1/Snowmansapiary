/* Run with node --test queen-mutations.test.cjs. Only in-memory saves. */
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {Game,STAGES}=require('./queen-engine');
const M=require('./queen-mutations'),P=require('./queen-progression');
function fixture(standard=5,wave=45){
  const entries=new Map([
    [P.KEY,JSON.stringify({beeswax:95000,earned:98000,upgrades:{guard:3,sting:2,explosive:4},equipped:3,run:{id:'older',credited:3}})],
    [P.CAMPAIGN_KEY,JSON.stringify({unlocked:standard,autoRecovery:true,best:{5:{wave,kills:5000},migration:{marks:32,time:51},wagon:{marks:49,time:120}}})]
  ]);
  const storage={getItem:k=>entries.get(k),setItem:(k,s)=>entries.set(k,s)};
  return new P.Store(storage);
}
function win(s,stage){
  return P.recordCampaign(s.campaign,{stage,wave:STAGES[stage].waves,kills:7,state:'won',campaignComplete:true});
}
test('An old wave 45 alone or a defeat does not grant a victory, a proven Endless run does',()=>{
  const s=fixture();
  assert.equal(s.highest,5);
  assert.equal(s.build('queen').sting,2);
  assert.equal(s.build('snowman').explosive,3);
  assert.equal(s.data.run.id,'older');
  assert.equal(s.campaign.autoRecovery,true);
  assert.equal(fixture(5,46).highest,6);
  assert.equal(fixture(4).canEnter(6),false);
  assert.equal(s.canEnter(5),true);
  P.recordCampaign(s.campaign,{stage:5,wave:45,kills:7000,state:'lost',campaignComplete:false});
  assert.equal(s.canEnter(6),false);
  assert.equal(win(s,6),false);
  assert.equal(win(s,5),true);
  assert.equal(s.campaign.best[5].kills,7000);
  assert.equal(s.highest,6);
  assert.equal(s.saveCampaign(),true);
  const again=new P.Store(s.storage);
  assert.equal(again.highest,6);
  assert.deepEqual(again.campaign.best.wagon,{marks:49,time:120});
  assert.deepEqual(again.campaign.best.migration,{marks:32,time:51});
});
test('No mutation before the gate. Traits persist in every arena and campaign. Farm tier stays at five',()=>{
  let s=fixture();
  for(const id of Object.keys(M.mutations))assert.equal(s.mutate(id,M.mutations[id].character||'queen'),false);
  win(s,5);
  assert.equal(s.mutate('hornets','snowman'),false);
  assert.equal(s.mutate('pulse','queen'),false);
  assert.equal(s.mutate('hornets','queen'),true);
  assert.equal(s.mutate('hornets','queen'),false);
  assert.equal(s.mutate('hail','snowman'),true);
  win(s,6);
  assert.equal(s.highest,7);assert.equal(s.mutate('pulse','queen'),true);
  assert.equal(s.mutate('shell','queen'),false);
  win(s,7);assert.equal(s.highest,8);
  assert.equal(s.mutate('shell','snowman'),true);
  assert.equal(win(s,8),true);
  s.saveCampaign();s=new P.Store(s.storage);
  assert.equal(s.data.beeswax,95000-9600-9000-18000-24000);
  assert.equal(s.highest,8);
  assert.equal(s.campaign.unlocked,5);assert.equal(P.bonusMultiplier(s.campaign.unlocked),12);
  assert.ok(s.campaign.best[8].cleared);assert.equal(s.canEnter(9),false);
  for(let stage=1;stage<=8;stage++)for(const character of ['queen','snowman']){
    const game=new Game({stage,character,permanent:s.build(character)});
    assert.equal(game.hornets,character==='queen');
    assert.equal(!!game.permanent.hail,character==='snowman');
    assert.ok(game.permanent.shell&&game.permanent.pulse);
    assert.ok(game.weaponLoadout().length<=5);
  }
});
test('Insufficient balance and failed writes keep the previous balance',()=>{
  const s=fixture(5,46);
  s.data.beeswax=9599;
  assert.ok(!s.mutate('hornets','queen'));
  s.data.beeswax++;
  s.storage.setItem=()=>{throw Error('full')};
  assert.ok(!s.mutate('hornets','queen'));
  assert.equal(s.data.beeswax,9600);
  assert.equal(s.active('hornets','queen'),false);
});
test('Taming keeps a single boss chest, hostile targets take triple guard damage and extra strikes',()=>{
  const g=new Game({permanent:{hornets:true}}).start();
  const h=g._spawnEnemy('hornet',{boss:true,x:1500,y:1300});
  g._shotAt(h,10);
  assert.equal(g.shots[0].damage,30);
  assert.equal(g.shots[0].pierce,4);assert.equal(g.shots[0].type,'loyal');
  g._damage(h,h.hp*.86);g._damage(h,99999);
  assert.equal(g.tamed,1);assert.equal(g.shots.length,7);
  assert.equal(g.kills,1);
  assert.equal(g.drops.filter(d=>d.type==='chest').length,1);
  const normal=new Game();normal._shotAt(normal._spawnEnemy('mite'),10);
  assert.equal(normal.shots[0].type,'guard');assert.equal(normal.shots[0].damage,10);
});
test('Pulse fires with the stationary ability, clears hostile shots, respects later arrivals, pauses and recovers',()=>{
  for(const character of ['queen','snowman']){
    const g=new Game({stage:6,character,permanent:{pulse:true}}).start();
    g._scheduleBosses();const boss=g.enemies[0],bug=g._spawnEnemy('mite',{x:1480,y:1300});
    g._enemyShot(boss,1);M.cast(g,boss);
    g.specialCharge=.999;g._special(.1);
    assert.equal(bug.stunned,10);
    assert.equal(boss.stunned,2);
    assert.ok(g.specialCooldown>=35);
    assert.equal(g.mutant.casts.length,0);
    assert.equal(g.shots.some(s=>s.life>0&&s.faction==='enemy'),false);
    const late=g._spawnEnemy('mite');assert.ok(!late.stunned);
    g.pause();g.step(.25);assert.equal(bug.stunned,10);
    g.resume();g._enemies(2.1);assert.equal(boss.stunned,0);assert.ok(bug.stunned>7);
    g._enemies(8);assert.equal(bug.stunned,0);
    assert.equal(g.drainEvents().filter(e=>e.type==='pheromone').length,1);
  }
});
test('Amber shield blocks once, and the snowman fires the seven bonus blades',()=>{
  const g=new Game({character:'snowman',permanent:{shell:true,hail:true}}).start();
  const foe=g._spawnEnemy('mite',{x:1370,y:1320});
  g._snowballs(foe,1);assert.equal(g.shots.filter(s=>s.type==='ice'&&s.armorPower===3).length,7);
  assert.equal(g._hurtPlayer(15,'acid'),0);assert.equal(g.shellTime,24);assert.equal(foe.hp,0);
  g.queen.inv=0;assert.equal(g._hurtPlayer(15,'acid'),15);
});
test('Warning shapes and safe zones match their damage tests',()=>{
  const g=new Game({stage:8});
  for(const type of ['bloodmoon','rime','eclipse']){
    M.cast(g,{id:1,x:1280,y:1300,type});const a=g.mutant.casts.pop();
    assert.equal(M.inHazard(a,g.queen),type!=='eclipse');
    assert.equal(M.inHazard(a,{x:1300,y:1420}),type==='eclipse');
    assert.ok(!M.inHazard(a,{x:1300,y:1560}));
  }
});
for(const stage of [6,7,8])test('Arena '+stage+' spawns packs, shields twice, grants wax once and continues into Endless',()=>{
  const g=new Game({stage,permanent:{hornets:true},random:()=>.45}).start();
  const s=fixture(5,46);s.begin('fight');
  for(let wave=1;wave<=g.stageInfo.waves;wave++){
    g.wave=wave;g.time=30*(wave-1);g._scheduleBosses();
    assert.equal(g.enemies.filter(e=>e.mutant).length,M.packsAt(g,wave));
    for(const enemy of g.enemies)g._damage(enemy,1e8);
    g.enemies=[];g.drops=[];g.shots=[];
  }
  assert.ok(g.mutant.cleared>=15);
  const before=s.credit(g);assert.ok(before>0);assert.equal(s.credit(g),0);
  g.time=g.stageInfo.duration;assert.equal(g._bossScheduleComplete(),false);
  g._scheduleBosses();const last=g.enemies.find(e=>e.final);
  assert.equal(last.type,g.stageInfo.boss);
  for(let i=0;i<2;i++){
    g._damage(last,1e9);const hp=last.hp;
    g._damage(last,1e9);assert.equal(last.hp,hp);assert.ok(hp>0);
    g._scheduleBosses();
    assert.equal(g.mutant.escortIds.size,g.stageInfo.wardens);
    assert.notEqual(g._nearest(g.queen),last);
    for(const boss of g.enemies.filter(e=>e.escort&&e.hp>0))g._damage(boss,1e9);
    assert.ok(!M.warded(g,last));
  }
  g._damage(last,1e9);g.step(1/60);
  assert.equal(g.state,'won');assert.equal(g.mutant.cleared,g.mutant.sent);
  assert.ok(s.credit(g)>=g.stageInfo.clearWax);assert.equal(s.credit(g),0);
  assert.ok(g.continueEndless());g.step(.1);assert.ok(g.endless);
  // The first Endless wave after wave 15 earns the normal five-wave increment.
  assert.equal(s.credit(g),g.stageInfo.waves%5===0?3*g.stageInfo.baseWax:0);
  assert.equal(s.credit(g),0);
});
test('Both new locale files load with the real game dictionaries and the shared language controller',()=>{
  const html=fs.readFileSync(path.join(__dirname,'queen-survivor.html'),'utf8');
  const ctx=vm.createContext({});
  for(const [,file] of html.matchAll(/<script[^>]+src="([^"?]+)[^"]*"/g)){
    const code=fs.readFileSync(path.join(__dirname,file),'utf8'),script=new vm.Script(code,{filename:file});
    if(/^(es-|de-|queen-mutations-(de|es)|language\.js)/.test(file))script.runInContext(ctx);
  }
  for(const t of [ctx.ApiaryLanguage.spanish,ctx.ApiaryLanguage.german]){
    for(const d of [...Object.values(M.stages),...Object.values(M.mutations),...Object.values(M.enemies)]){
      assert.notEqual(t(d.name),d.name);
      assert.notEqual(t(d.description),d.description);
    }
    for(const line of ['Locked','Mutation arenas & upgrades','View permanent mutations','Eclipse Throne · 1 mutant boss defeated','Eclipse Throne · 3 mutant bosses defeated','Royal Tempest · Open a boss chest','Boss chest · Replaces Royal Guard + Thunder Lance','650 more beeswax','Pheromone Pulse · 10s','Final boss health','LOCKED · Beat Bloodmoon Hollow to unlock'])assert.notEqual(t(line),line);
  }
  for(const art of ['mutation-realms','mutation-atlas']){
    const data=fs.readFileSync(path.join(__dirname,'queen-art',art+'.webp'));
    assert.equal(data.toString('ascii',8,12),'WEBP');
  }
});

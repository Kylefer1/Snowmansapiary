/* Queen of the Meadow: deterministic simulation, independent of the browser. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require("./queen-mutations"));
  else root.MeadowEngine=factory(root.MeadowMutations);
})(typeof globalThis!=='undefined'?globalThis:this,function(M){
'use strict';
const WORLD=2600,TAU=Math.PI*2,MAX_ENEMIES=210,MAX_FLOOD=650,MAX_SHOTS=360,MAX_DROPS=320,MAX_ZONES=65,MAX_SWARM=80,WEAPON_LIMIT=5;
const WEAPONS={
  guard:{name:'Guard Bees',description:'Launch loyal bees at the nearest threat. Each rank strengthens the volley.',color:'#f6cd69'},
  jelly:{name:'Royal Jelly',description:'Restore health over time and increase your maximum health.',color:'#eab1c9'},
  pollen:{name:'Pollen Bombs',description:'Explosive pollen strikes groups of enemies with a growing blast.',color:'#ebb656'},
  propolis:{name:'Propolis',description:'Leave resin pools that slow pursuers and wear them down.',color:'#b78645'},
  orbit:{name:'Orbiting Bees',description:'A living ring of defenders damages nearby enemies.',color:'#e8d37b'},
  wing:{name:'Wingbeat',description:'Release a sweeping pulse that damages and pushes enemies away.',color:'#b6dce1'},
  lance:{name:'Stinger Lance',description:'Fire a narrow spear that pierces a line of enemies. Higher ranks add damage and piercing.',color:'#e5be67'},
  disc:{name:'Wax Disc',description:'Throw a spinning wax disc that curves back to you. It can hit each enemy once going out and once returning.',color:'#edc16c'},
  bolt:{name:'Honey Bolt',description:'Arc lightning between nearby enemies. Higher ranks add damage and more jumps.',color:'#a2dfeb'},
  pickup:{name:'Nectar Reach',description:'Draw pickups from farther away. Each rank adds 25% of your starting reach, up to 2.25 times the reach at rank five.',color:'#b6df9a',utility:true}
};
const FUSIONS={
  royal:{name:'Royal Guard',pair:['guard','jelly'],description:'A piercing royal volley with stronger recovery.',color:'#ffdb84'},
  bloom:{name:'Sticky Bloom',pair:['pollen','propolis'],description:'Pollen explosions leave broad, damaging resin pools.',color:'#daa65b'},
  shield:{name:'Swarm Shield',pair:['orbit','wing'],description:'A wider swarm lashes nearby enemies and pushes them back.',color:'#b8e5da'},
  storm:{name:'Thunder Lance',pair:['lance','bolt'],description:'Piercing lances chain lightning through the targets they strike.',color:'#a8e8f0'}
};
const ULTIMATES={
 tempest:{name:'Royal Tempest',pair:['royal','storm'],description:'Royal Guard + Thunder Lance. Homing royal bees pierce bosses and chain lightning between them, with stronger recovery.',color:'#b9edff'},
 cataclysm:{name:'Hive Cataclysm',pair:['bloom','shield'],description:'Sticky Bloom + Swarm Shield. A wide guardian ring, crushing resin blooms and repeated shockwaves punish groups of bosses.',color:'#dfb2fa'}
};
const CHARACTERS={queen:{name:'Queen Bee',description:'Lead with loyal defenders. Starts with Guard Bees at rank two.',weapon:'guard',rank:2},snowman:{name:'Snowman',description:'Protect the meadow with snow. Starts with Wingbeat as a volley of snowballs.',weapon:'wing',rank:1}};
function weaponInfo(id,character='queen'){if(id==='wing'&&character==='snowman')return {...WEAPONS.wing,name:'Wingbeat: Snowballs',description:'Throw a fan of snowballs toward the nearest threat. Higher ranks add snowballs, damage and a stronger shove.'};return WEAPONS[id];}
function fusionInfo(id,character='queen'){if(id==='shield'&&character==='snowman')return {...FUSIONS.shield,name:'Blizzard Swarm',description:'A wide ring of guard bees pushes enemies away while the snowman keeps throwing powerful snowball volleys.'};return FUSIONS[id];}
const ENEMIES={
  mite:{name:'Rust Mite',description:'A direct pursuer that grows dangerous in crowds.',color:'#a94936',hp:21,speed:69,r:12,xp:1,behavior:'chase'},
  varroa:{name:'Varroa Mite',description:'A quick crawling mite. Contact briefly slows your defender in this game, so keep clear of clusters.',color:'#a46942',hp:18,speed:112,r:10,xp:2,behavior:'scuttle'},
  moth:{name:'Ash Moth',description:'Weaves through the meadow on a swaying flight path.',color:'#ada18b',hp:27,speed:83,r:14,xp:2,behavior:'weave'},
  beetle:{name:'Ironback Beetle',description:'A separate silver shell bar must break before ordinary hits can damage its health. Explosive upgrades break armor faster.',color:'#687373',hp:72,speed:43,r:20,xp:4,behavior:'armor',armor:.28},
  wasp:{name:'Lance Wasp',description:'Stops and sights its target before a fast charge.',color:'#cc973d',hp:39,speed:87,r:15,xp:3,behavior:'charge'},
  spitter:{name:'Acid Spitter',description:'Backs away and spits a streak of bright green acid. Sidestep the droplet before it splashes on you.',color:'#95ad64',hp:40,speed:56,r:17,xp:3,behavior:'ranged'},
  splitter:{name:'Brood Carrier',description:'Breaks apart into a cluster of fast broodlings.',color:'#957456',hp:65,speed:54,r:21,xp:4,behavior:'split'},
  gnat:{name:'Needle Gnat',description:'Fast flankers that gather in packs. A gnat dies after landing a hit.',color:'#b6b5a3',hp:12,speed:119,r:8,xp:1,behavior:'swarm',diesOnHit:true},
  broodling:{name:'Broodling',description:'A tiny attacker released by a Brood Carrier. It dies after landing a hit.',color:'#b68e6d',hp:11,speed:103,r:8,xp:1,behavior:'skitter',diesOnHit:true},
  hornet:{name:'Crown Hornet',description:'Spits a fan of acid before charging. Slip between the droplets and watch for the gnats it summons.',color:'#c66b36',hp:480,speed:61,r:34,xp:28,behavior:'boss'}
};
const STAGES={
  1:{id:1,name:"Meadow's Edge",waves:30,duration:900,description:'Survive thirty waves and defeat the final Crown Hornet.',color:'#7b925d'},
  2:{id:2,name:'Thistle Dusk',waves:35,duration:1050,description:'Thirty-five waves of aggressive dusk swarms.',color:'#79657e'},
  3:{id:3,name:'Crownfall Arena',waves:20,duration:600,description:'Extreme challenge: twenty waves of relentless bosses and reinforcements. Double base beeswax, 3 per arena boss, and 100 for clearing the stage.',color:'#9d759e',bossArena:true},
  4:{id:4,name:'Ashfall March',waves:40,duration:1200,description:'Nightmare swarms. Forty waves, massed beetles and carriers, and packs of hornet bosses. Built for permanent upgrades. Double beeswax and a 180-beeswax clear bonus.',color:'#a39164',horde:true,enemyCap:360,packSize:4,spawnFactor:1.5,healthFactor:2.2,speedFactor:1.1,damageFactor:1.2,unlockOffset:6,surgeEvery:90},
  5:{id:5,name:'The Last Apiary',waves:45,duration:1350,description:'The final endurance test. Forty-five waves of overwhelming swarms, frequent surges and multiple bosses. Bring your permanent upgrades. Triple beeswax and a 300-beeswax clear bonus.',color:'#c57b75',horde:true,enemyCap:480,packSize:6,spawnFactor:1.8,healthFactor:3,speedFactor:1.18,damageFactor:1.45,unlockOffset:10,surgeEvery:65}
};
if(M){Object.assign(ENEMIES,M.enemies);Object.assign(STAGES,M.stages);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
function segmentDistance2(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?clamp(((x-ax)*dx+(y-ay)*dy)/l,0,1):0;return (x-ax-dx*t)**2+(y-ay-dy*t)**2;}
// Keep spawn distances in the regular gameplay range even in Map view.
function spawnView(view){
  const scale=Math.min(1,(view.zoom??1)/.5);
  return {width:view.width*scale,height:view.height*scale};
}
// First intersection of a path with a circle centered at the origin.
function firstCircleContact(startX,startY,endX,endY,radius){
  const offset=startX**2+startY**2-radius**2;
  if(offset<=0)return 0;
  const dx=endX-startX,dy=endY-startY;
  const approach=startX*dx+startY*dy;
  if(approach>=0)return null;
  const discriminant=approach**2-(dx**2+dy**2)*offset;
  if(discriminant<0)return null;
  const time=offset/(-approach+Math.sqrt(discriminant));
  return time<=1?time:null;
}
class Game{
  constructor({random=Math.random,stage=1,character='queen',autoRecovery=false,permanent={}}={}){
    this.random=typeof random==='function'?random:Math.random;this.stage=STAGES[stage]?Number(stage):1;this.stageInfo=STAGES[this.stage];
    this.character=CHARACTERS[character]?character:'queen';this.autoRecovery=!!autoRecovery;this.state='ready';this.queen={x:1300,y:1300,px:1300,py:1300,hp:120,max:120,inv:0,vx:0,vy:0,angle:-Math.PI/2,throwTime:0};
    this.time=0;this.wave=1;this.level=1;this.xp=0;this.need=8;this.kills=0;this.arenaBossKills=0;this._arenaSupportClock=4;
    this.weapons=Object.fromEntries(Object.keys(WEAPONS).map(id=>[id,0]));this.weapons[CHARACTERS[this.character].weapon]=CHARACTERS[this.character].rank;this.fused={royal:false,bloom:false,shield:false,storm:false};
    this.ultimates={tempest:false,cataclysm:false};this._arenaBossCounts=new Map();this._hordeBossCounts=new Map();this.challengeBossKills=0;this.surgeTime=0;this.surgeWarning=0;this._surgeNext=this.stageInfo.surgeEvery||Infinity;
    if(this.stage===3){for(const fusion of Object.values(FUSIONS))for(const id of fusion.pair)this.weapons[id]=5;for(const id of Object.keys(this.fused))this.fused[id]=true;this.weapons.disc=3;this.weapons.pickup=3;this.queen.hp=this.queen.max=220;}
    this.enemies=[];this.hives=[];this.shots=[];this.drops=[];this.zones=[];this.events=[];this.options=[];this.pendingReward=null;
    this.superWeaponTime=0;this.swarmBees=[];this._superTimer=0;this._swarmOrigin={x:1300,y:1300};this._hiveClock=45;this._hiveTravel=0;
    this.pressureTime=0;this._quietTime=0;this._pressureCooldown=30;this._recentKills=[];this.outbreakState='idle';this.outbreakTime=0;this._outbreakNext=this._range(540,565);this._outbreakSpawn=0;this._outbreakBudget=0;this.viewport={width:1000,height:700};
    this.permanent=permanent;this.specialCharge=0;this.specialCooldown=0;this.specialTime=0;this.specialHealing=0;this._spearTimer=0;this._resilienceCooldown=0;this._royalTimer=0;
    const hpBonus=Math.max(0,Math.min(5,Number(permanent.health)||0))*20;this.queen.max+=hpBonus;this.queen.hp+=hpBonus;
    if(this.character==='queen')this.weapons.guard=Math.max(this.weapons.guard,Math.min(5,2+(Number(permanent.guard)||0)));
    this.hornets=!!(M&&this.character==='queen'&&permanent.hornets);
    this.shellTime=0;this.pulseTime=0;this.tamed=0;
    if(this.stageInfo.mutation)M.start(this);
    this._arenaHealthLimit=this.queen.max+(this.stage===5?40:60);
    this.dashCooldown=0;this.input={x:0,y:0,aimX:0,aimY:0};this.endless=false;this.campaignComplete=false;this._nextId=1;this._spawn=.3;this._pity=0;this._bossWaves=new Set();this._timers={guard:0,pollen:1.2,propolis:1,wing:this.character==='snowman'?0:1,lance:.2,disc:.8,bolt:.5,tempest:0,cataclysm:.5,nova:1};this._resumeState='playing';this._dashTime=0;this._dashX=0;this._dashY=-1;
  }
  _random(){return clamp(finite(this.random(),.5),0,.999999999);}
  _range(a,b){return a+(b-a)*this._random();}
  _event(type,x,y,extra={}){
    // A dense swarm can fill the effects queue before the player's hit is processed.
    if(this.events.length>=180){
      if(!extra.player)return;
      const replace=this.events.findIndex(e=>e.type==='hit'&&!e.player||e.type==='sting'||e.tiny);
      if(replace<0)return;
      this.events.splice(replace,1);
    }
    this.events.push({type,x,y,...extra});
  }
  drainEvents(){const out=this.events;this.events=[];return out;}
  setViewport(width,height,x,y,zoom=1){
    const scale=clamp(finite(zoom,1),.04,1.35);
    const maxSpan=6000*Math.max(1,.5/scale);
    this.viewport={
      width:clamp(finite(width,1000),280,maxSpan),
      height:clamp(finite(height,700),240,maxSpan),
      x:Number.isFinite(x)?x:null,
      y:Number.isFinite(y)?y:null,
      zoom:scale
    };
  }
  _swarmView(){const v=this.viewport;return {x:v.x??this.queen.x,y:v.y??this.queen.y,width:v.width,height:v.height,zoom:v.zoom||1};}
  _visibleToSwarm(e){const v=this._swarmView();return Math.abs(e.x-v.x)<=v.width/2&&Math.abs(e.y-v.y)<=v.height/2;}
  swarmHiveMarker(view=this._swarmView()){
    const z=view.zoom||1,origin=this._swarmOrigin,left=view.x-view.width/2+44/z,right=view.x+view.width/2-44/z,top=view.y-view.height/2+Math.min(165/z,view.height*.42),bottom=view.y+view.height/2-Math.min(90/z,view.height*.25);
    const x=clamp(origin.x,left,right),y=clamp(origin.y,top,bottom);return {x,y,pinned:x!==origin.x||y!==origin.y};
  }
  pickupRadius(type='xp'){return (type==='chest'?100:155)*(1+(this.weapons.pickup||0)*.25+(Number(this.permanent.reach)||0)*.1);}
  start(){if(this.state==='ready'){this.state='playing';this._event('wave',this.queen.x,this.queen.y,{wave:1});}return this;}
  pause(){if(this.state==='playing'){this._resumeState=this.state;this.state='paused';}return this.state;}
  resume(){if(this.state==='paused')this.state=this._resumeState;return this.state;}
  dash(){return false;} // Specials charge automatically; retained as a safe input compatibility hook.
  step(dt,input){
    if(this.state!=='playing')return;
    dt=clamp(finite(dt),0,.25);if(!dt)return;
    if(input)for(const k of ['x','y','aimX','aimY'])this.input[k]=clamp(finite(input[k]),-1,1);
    let left=dt;while(left>1e-8&&this.state==='playing'){const slice=Math.min(left,1/60);this._tick(slice);left-=slice;}
  }
  _tick(dt){
    const q=this.queen;q.px=q.x;q.py=q.y;this.time+=dt;q.inv=Math.max(0,q.inv-dt);q.throwTime=Math.max(0,q.throwTime-dt);this.dashCooldown=Math.max(0,this.dashCooldown-dt);this.superWeaponTime=Math.max(0,this.superWeaponTime-dt);
    q.slowTime=Math.max(0,(q.slowTime||0)-dt);const raw=Math.hypot(this.input.x,this.input.y),n=Math.max(1,raw),speed=192*(q.slowTime>0?.72:1);
    const tx=this.input.x/n*speed,ty=this.input.y/n*speed,ease=1-Math.exp(-13*dt);
    q.vx+=(tx-q.vx)*ease;q.vy+=(ty-q.vy)*ease;
    if(raw>.05)q.angle=Math.atan2(this.input.y,this.input.x);
    if(this._dashTime>0){this._dashTime=Math.max(0,this._dashTime-dt);q.x+=this._dashX*720*dt;q.y+=this._dashY*720*dt;}else{q.x+=q.vx*dt;q.y+=q.vy*dt;}
    q.x=clamp(q.x,22,WORLD-22);q.y=clamp(q.y,22,WORLD-22);
    this._hiveTravel+=Math.hypot(q.x-q.px,q.y-q.py);this._hiveClock=Math.max(0,this._hiveClock-dt);
    for(const hive of this.hives){hive.px=hive.x;hive.py=hive.y;hive.hit=Math.max(0,hive.hit-dt);}
    if(this._hiveClock<=1e-7&&this._hiveTravel>=200&&this.hives.length<2&&(this.endless||this.time<this.stageInfo.duration)){
      if(this._spawnHive()){this._hiveClock=this._range(70,95);this._hiveTravel=0;}
    }
    const nextWave=this.endless?1+Math.floor(this.time/30):Math.min(this.stageInfo.waves,1+Math.floor((this.time+1e-7)/30));
    if(nextWave!==this.wave){this.wave=nextWave;this._event('wave',q.x,q.y,{wave:this.wave});}
    const spawning=this.endless||this.time<this.stageInfo.duration;
    this._challenge(dt,spawning);
    this._scheduleBosses();
    if(this.stage===3)this._arenaSupport(dt);
    if(spawning&&(this.stage!==3||this.endless)){
      this._spawn-=dt;
      if(this._spawn<=0){const tier=this.endlessTier(),packs=(this.stageInfo.horde||this.mutant)?Math.min(10,this.stageInfo.packSize+Math.floor(this.wave/10))+Math.min(5,Math.floor(tier/8)):1+Math.min(7,Math.floor(tier/4));for(let i=0;i<packs;i++)this._spawnWavePack();this._spawn=this.spawnInterval();}
    }
    this.shellTime=Math.max(0,this.shellTime-dt);
    this.pulseTime=Math.max(0,this.pulseTime-dt);
    this._special(dt);
    this._weapons(dt);
    this._swarm(dt);
    if(this.mutant)M.tick(this,dt);
    this._enemies(dt);
    this._projectiles(dt);
    this._areas(dt);
    this.enemies=this.enemies.filter(e=>e.hp>0);
    this.hives=this.hives.filter(e=>e.hp>0);
    this.shots=this.shots.filter(s=>s.life>0);
    this.zones=this.zones.filter(z=>z.life>0);
    if(q.hp<=0){q.hp=0;this.state='lost';return;}
    this._loot(dt);
    if(this.state==='playing')this._checkLevel();
    if(!this.endless&&this.time>=this.stageInfo.duration&&this.enemies.length===0&&this._bossScheduleComplete()){this.campaignComplete=true;this.state='won';this._event('victory',q.x,q.y,{stage:this.stage});}
  }
  endlessTier(){return this.endless?Math.max(0,this.wave-this.stageInfo.waves):0;}
  endlessDamage(){return 1+this.endlessTier()*.0025;}
  spawnInterval(){return Math.max(.055,Math.max(.16,.87-this.wave*.025)/(this.stageInfo.spawnFactor||(this.stage===2?1.2:1))/(1+this.endlessTier()*.045)/(this.pressureTime>0?2.2:1)/(this.surgeTime>0?1.55:1));}
  enemyLimit(){return this.stageInfo.enemyCap||MAX_ENEMIES;}
  challengeDamage(){return (this.stageInfo.damageFactor||1)*this.endlessDamage();}
  limitedRecovery(){return this.stage===3||!!this.stageInfo.horde||!!this.mutant;}
  hordeBossCount(wave){return (this.stage===5?3:2)+Math.floor(wave/15);}
  arenaBossCount(wave){return Math.min(10,4+Math.floor((wave-1)/3)+(this.endless?Math.floor(Math.max(0,wave-this.stageInfo.waves)/5):0));}
  _scheduleBosses(){
    if(this.mutant)return M.schedule(this);
    if(this.stageInfo.horde){
      let living=this.enemies.filter(e=>e.boss&&e.hp>0).length;
      for(let wave=5;wave<=this.wave&&living<8;wave+=5){let count=this._hordeBossCounts.get(wave)||0;const needed=this.hordeBossCount(wave);while(count<needed&&living<8){const boss=this._spawnEnemy('hornet',{boss:true,final:!this.endless&&wave===this.stageInfo.waves});if(!boss)return;boss.hordeBoss=true;boss.hp*=1.5;boss.max=boss.hp;count++;living++;this._hordeBossCounts.set(wave,count);}if(count===needed)this._bossWaves.add(wave);}return;
    }
    if(this.stage!==3){for(let wave=5;wave<=this.wave;wave+=5){if(this._bossWaves.has(wave))continue;const boss=this._spawnEnemy('hornet',{boss:true,final:!this.endless&&wave===this.stageInfo.waves});if(boss)this._bossWaves.add(wave);break;}return;}
    let living=this.enemies.filter(e=>e.boss&&e.hp>0).length;
    for(let wave=1;wave<=this.wave&&living<10;wave++){
      const needed=this.arenaBossCount(wave);let count=this._arenaBossCounts.get(wave)||0;
      const v=spawnView(this.viewport);
      while(count<needed&&living<10){const angle=wave*2.2+count*TAU/needed,rx=clamp(v.width*.4,170,560),ry=clamp(v.height*.38,170,400),x=clamp(this.queen.x+Math.cos(angle)*rx,60,WORLD-60),y=clamp(this.queen.y+Math.sin(angle)*ry,60,WORLD-60);const boss=this._spawnEnemy('hornet',{boss:true,final:!this.endless&&wave===this.stageInfo.waves,x,y});if(!boss)return;const role=(wave+count-1)%3;boss.arenaBoss=true;boss.bossRole=role;boss.name=['Crown Charger','Acid Regent','Brood Sovereign'][role];boss.color=['#e2a15f','#b0d79a','#d5ade8'][role];boss.hp*=(8+Math.min(wave,20)*.16)+(role===2?.6:0);boss.max=boss.hp;boss.speed*=1.35;boss.timer=1.1+count*.45;boss.behavior=role===1?'ranged':'boss';count++;living++;this._arenaBossCounts.set(wave,count);}
    }
  }
  _arenaSupport(dt){
    this._arenaSupportClock-=dt;if(this._arenaSupportClock>0||(!this.endless&&this.time>=this.stageInfo.duration))return;
    this._arenaSupportClock=2.5;const living=this.enemies.filter(e=>!e.boss&&e.hp>0).length;if(living>=72)return;
    const count=Math.min(4,1+Math.floor(this.wave/7),72-living),pool=['wasp','spitter','beetle','varroa'];for(let i=0;i<count;i++)this._spawnEnemy(pool[(this.wave+i+Math.floor(this.time/2.5))%pool.length]);
  }
  _bossScheduleComplete(){
    if(this.mutant)return !!this.mutant.finalId&&this.mutant.phase===3&&this.mutant.cleared===this.mutant.sent;
    if(this.stageInfo.horde){for(let wave=5;wave<=this.stageInfo.waves;wave+=5)if((this._hordeBossCounts.get(wave)||0)<this.hordeBossCount(wave))return false;return true;}
    if(this.stage===3){for(let wave=1;wave<=this.stageInfo.waves;wave++)if((this._arenaBossCounts.get(wave)||0)<this.arenaBossCount(wave))return false;return true;}
    for(let wave=5;wave<=this.stageInfo.waves;wave+=5)if(!this._bossWaves.has(wave))return false;return true;
  }
  fusionConsumed(id){return Object.entries(ULTIMATES).some(([key,def])=>this.ultimates[key]&&def.pair.includes(id));}
  fusionActive(id){return !!this.fused[id]&&!this.fusionConsumed(id);}
  readyFusions(){return Object.keys(FUSIONS).filter(id=>!this.fused[id]&&FUSIONS[id].pair.every(key=>this.weapons[key]>=5));}
  weaponLoadout(){
    const ingredients=new Set(Object.entries(FUSIONS).filter(([id])=>this.fused[id]).flatMap(([,def])=>def.pair));
    return [...Object.keys(WEAPONS).filter(id=>!WEAPONS[id].utility&&this.weapons[id]>0&&!ingredients.has(id)),...Object.keys(FUSIONS).filter(id=>this.fusionActive(id)),...Object.keys(ULTIMATES).filter(id=>this.ultimates[id])];
  }
  readyUltimates(){return (this.stage===3||this.mutant)?Object.keys(ULTIMATES).filter(id=>!this.ultimates[id]&&ULTIMATES[id].pair.every(f=>this.fusionActive(f))):[];}
  _challenge(dt,spawning){
    this.surgeTime=Math.max(0,this.surgeTime-dt);
    if(this.surgeWarning>0){this.surgeWarning=Math.max(0,this.surgeWarning-dt);if(!this.surgeWarning&&spawning){this.surgeTime=15;this._event('hordesurge',this.queen.x,this.queen.y,{phase:'active'});}}
    if(this.stageInfo.horde&&spawning&&this.time>=this._surgeNext){this.surgeWarning=4;this._surgeNext=this.time+this.stageInfo.surgeEvery;this._event('hordesurge',this.queen.x,this.queen.y,{phase:'warning'});}
    this.pressureTime=Math.max(0,this.pressureTime-dt);this._pressureCooldown=Math.max(0,this._pressureCooldown-dt);
    while(this._recentKills.length&&this._recentKills[0]<this.time-12)this._recentKills.shift();
    if(this.outbreakState==='warning'){
      this.outbreakTime=Math.max(0,this.outbreakTime-dt);
      if(this.outbreakTime<=0){this.outbreakState='flood';this.outbreakTime=18;this._outbreakBudget=480;this._outbreakSpawn=0;for(let i=0;i<190;i++)this._spawnFloodMoth();this._event('outbreak',this.queen.x,this.queen.y,{phase:'flood'});}
    }else if(this.outbreakState==='flood'){
      this.outbreakTime=Math.max(0,this.outbreakTime-dt);this._outbreakSpawn-=dt;
      if(this._outbreakSpawn<=0){for(let i=0;i<10;i++)this._spawnFloodMoth();this._outbreakSpawn=.38;}
      if(this.outbreakTime<=0){this.outbreakState='idle';this._event('outbreak',this.queen.x,this.queen.y,{phase:'passed'});}
    }else if(spawning&&(this.stage!==3||this.endless)&&this.time>=this._outbreakNext&&(this.endless||this.stageInfo.duration-this.time>35)){
      this.outbreakState='warning';this.outbreakTime=3.5;this._outbreakNext=this.time+this._range(570,690);this.pressureTime=0;this._quietTime=0;this._pressureCooldown=55;this._event('outbreak',this.queen.x,this.queen.y,{phase:'warning'});
    }
    if(!spawning||this.outbreakState!=='idle'||this.queen.hp<this.queen.max*.35){this._quietTime=0;return;}
    const strong=Object.values(this.weapons).reduce((n,v)=>n+v,0)>=10||Object.values(this.fused).some(Boolean);
    const nearby=this.enemies.filter(e=>e.hp>0&&dist2(e,this.queen)<470**2).length;
    if(strong&&nearby<6&&this._recentKills.length>=6&&this.pressureTime<=0&&this._pressureCooldown<=0)this._quietTime+=dt;
    else this._quietTime=Math.max(0,this._quietTime-dt*.7);
    if(this._quietTime>=16){this.pressureTime=12;this._pressureCooldown=60;this._quietTime=0;this._event('pressure',this.queen.x,this.queen.y,{duration:12});}
  }
  _spawnFloodMoth(){
    if(this._outbreakBudget<=0||this.enemies.length>=MAX_FLOOD)return null;
    const view=spawnView(this.viewport);
    const q=this.queen,a=this._range(0,TAU),rx=Math.max(240,view.width*.52),ry=Math.max(250,view.height*.52),band=this._range(.75,1.18);
    let x=clamp(q.x+Math.cos(a)*rx*band,16,WORLD-16),y=clamp(q.y+Math.sin(a)*ry*band,16,WORLD-16);
    if(Math.hypot(x-q.x,y-q.y)<200){x=clamp(q.x-Math.cos(a)*300,16,WORLD-16);y=clamp(q.y-Math.sin(a)*300,16,WORLD-16);}
    const e=this._spawnEnemy('moth',{x,y,outbreak:true});if(!e)return null;
    e.name='Miller Moth';e.outbreak=true;e.behavior='outbreak';e.r=5;e.hp=e.max=6+Math.min(8,this.wave*.25);e.speed=this._range(195,235);e.floodLife=this._range(30,40);this._outbreakBudget--;return e;
  }
  _targets(){return this.hives.length?this.enemies.concat(this.hives):this.enemies;}
  _nearest(point,range=Infinity,exclude){
    // Guards protect the queen before spending a volley on an abandoned hive.
    for(const pool of [this.enemies,this.hives]){let target=null,best=range*range;for(const e of pool){if(e.hp<=0||(exclude&&exclude.has(e.id))||(e.mutant&&M.warded(this,e)))continue;const d=dist2(point,e);if(d<best){best=d;target=e;}}if(target)return target;}return null;
  }
  _spawnHive(){
    if(this.hives.length>=2)return null;const q=this.queen,distance=this._range(300,400);
    for(let i=0;i<16;i++){const a=q.angle+i*TAU/16+this._range(-.15,.15),x=q.x+Math.cos(a)*distance,y=q.y+Math.sin(a)*distance;
      if(x<85||x>WORLD-85||y<85||y>WORLD-85||this.hives.some(h=>dist2(h,{x,y})<180**2))continue;
      const hp=80+this.wave*5,hive={id:this._nextId++,type:'wildHive',name:'Abandoned Hive',x,y,px:x,py:y,hp,max:hp,r:25,hit:0,angle:0,color:'#d6ad56'};this.hives.push(hive);return hive;
    }return null;
  }
  _damageHive(hive,amount){
    if(hive.hp<=0||!Number.isFinite(amount)||amount<=0)return;hive.hp-=amount;hive.hit=.12;
    if(hive.hp>0)return;hive.hp=0;const roll=this._random(),kind=roll<.45?'honeycomb':roll<.75?'super':'magnet';
    this._event('hive',hive.x,hive.y,{healing:kind==='honeycomb',dropType:kind});this._event('kill',hive.x,hive.y,{enemyType:'wildHive',color:'#d6ad56',radius:25,angle:0});this._drop(kind,hive.x,hive.y,kind==='honeycomb'?35:10,{originX:hive.x,originY:hive.y});
  }
  _spawnWavePack(){
    if(this.enemies.length>=this.enemyLimit()-(this.stageInfo.horde?8:0))return;
    if(this.mutant)return M.wavePack(this);
    const unlock=this.wave+(this.stageInfo.unlockOffset||(this.stage===2?4:0)),pool=['mite','moth'];
    if(unlock>=2)pool.push('gnat','varroa');if(unlock>=3)pool.push('beetle');if(unlock>=4)pool.push('wasp');if(unlock>=6)pool.push('spitter');if(unlock>=8)pool.push('splitter');
    const type=pool[Math.floor(this._random()*pool.length)],first=this._spawnEnemy(type);
    if(type==='gnat'&&first)for(let i=0;i<2;i++)this._spawnEnemy('gnat',{x:clamp(first.x+this._range(-35,35),20,WORLD-20),y:clamp(first.y+this._range(-35,35),20,WORLD-20)});
    if(this.wave>12&&this._random()<.18)this._spawnEnemy('mite');
  }
  _spawnEnemy(type,opts={}){
    if(this.enemies.length>=(opts.outbreak?MAX_FLOOD:this.enemyLimit()-((this.stageInfo.horde||this.mutant)&&!opts.boss?8:0)))return null;
    const def=ENEMIES[type];if(!def)return null;
    const a=this._range(0,TAU),radius=this._range(600,760),q=this.queen;
    let x=finite(opts.x,clamp(q.x+Math.cos(a)*radius,25,WORLD-25)),y=finite(opts.y,clamp(q.y+Math.sin(a)*radius,25,WORLD-25));
    // At a world edge a clamped spawn can be too close; choose the opposite side instead.
    if(opts.x===undefined&&Math.hypot(x-q.x,y-q.y)<370){x=clamp(q.x-Math.cos(a)*650,25,WORLD-25);y=clamp(q.y-Math.sin(a)*650,25,WORLD-25);}
    const tier=this.wave-1,hpTier=this.endless?Math.min(tier,this.stageInfo.waves-1):tier,stageFactor=this.stageInfo.healthFactor||(this.stage===3?1.95:this.stage===2?1.55:1),hp=def.hp*(1+hpTier*.12+hpTier*hpTier*.006)*stageFactor*(1+this.endlessTier()*.005)*(opts.final||opts.boss&&this.endlessTier()>0?1.5:1);
    const e={id:this._nextId++,type,name:def.name,x,y,px:x,py:y,hp,max:hp,speed:def.speed*Math.min(1.62,1+tier*.025)*(this.stageInfo.speedFactor||(this.stage===2?1.06:1)),r:def.r,boss:!!opts.boss,final:!!opts.final,armor:def.armor||0,hit:0,angle:Math.atan2(q.y-y,q.x-x),phase:this._range(0,TAU),timer:type==='hornet'?2:this._range(1.4,2.7),mode:'approach',chargeX:0,chargeY:0,color:def.color,behavior:def.behavior};
    e.armorMax=type==='weevil'?hp:type==='beetle'?hp*.65:0;e.armorHp=e.armorMax;e.gustClock=type==='hornet'?7+(e.id%4):0;e.gustWarning=0;e.frozen=0;
    this.enemies.push(e);return e;
  }
  _damage(e,amount,armorPower=1){
    if(e.type==='wildHive'){this._damageHive(e,amount);return;}
    if(e.hp<=0||!Number.isFinite(amount)||amount<=0)return;
    if(e.mutant&&M.warded(this,e))return;
    if(e.markTime>0)amount*=1.2;const before=e.hp;let remaining=amount;
    if(e.armorHp>0){
      const absorbed=Math.min(e.armorHp,remaining*armorPower);e.armorHp-=absorbed;
      remaining=Math.max(0,remaining-absorbed/armorPower);
      if(e.armorHp<=0){
        this._event('armorbreak',e.x,e.y,{radius:e.r+20,color:'#c5e5ed'});
        if(e.type==='weevil'&&!e.frozen&&!e.stunned)for(let i=0;i<4;i++)this._enemyShot(e,e.phase+i*TAU/4);
      }
    }
    if(e.final&&e.mutant)remaining=M.limitHit(this,e,remaining);
    e.hp-=remaining;e.hit=.1;
    if(this.character==='queen'&&this.specialTime>0&&this._royalDamage){const heal=Math.min(Math.max(0,before-Math.max(0,e.hp))*.01,Math.max(0,18-this.specialHealing));this.specialHealing+=heal;this.queen.hp=Math.min(this.queen.max,this.queen.hp+heal);}
    if(amount>=5)this._event('hit',e.x,e.y,{enemyType:e.type,color:e.color,radius:e.r});
    const tame=this.hornets&&e.type==='hornet'&&e.hp<=e.max*.15;
    if(e.hp>0&&!tame)return;
    if(this.character==='snowman'&&e.frozen>0&&this.specialTime>0){const heal=Math.min(2,Math.max(0,24-this.specialHealing));this.specialHealing+=heal;this.queen.hp=Math.min(this.queen.max,this.queen.hp+heal);}
    e.hp=0;if(e.arenaBoss)this.arenaBossKills++;if(e.hordeBoss)this.challengeBossKills++;this.kills++;this._pity++;this._recentKills.push(this.time);
    if(e.mutant)M.slain(this,e);
    if(tame)M.convert(this,e);
    else this._event('kill',e.x,e.y,{enemyType:e.type,boss:e.boss,color:e.color,radius:e.r,angle:e.angle,tiny:!!e.outbreak});
    this._drop('xp',e.x,e.y,ENEMIES[e.type].xp+(e.boss?Math.floor(this.wave/3):0));
    if(e.boss||(this.stage!==3&&(this._pity>=180||this._random()<.003))){this._drop('chest',e.x+15,e.y+5,1,{bossChest:(this.stage===3||!!this.mutant)&&e.boss});this._pity=0;}
    else if(this._random()<(this.mutant ? .012 : .065))this._drop('health',e.x-8,e.y+10,10);
    if(e.type==='splitter')for(let i=0;i<3;i++)this._spawnEnemy('broodling',{x:clamp(e.x+this._range(-20,20),20,WORLD-20),y:clamp(e.y+this._range(-20,20),20,WORLD-20)});
  }
  _drop(type,x,y,value,extra={}){
    if(this.drops.length>=MAX_DROPS){
      const xp=this.drops.find(d=>d.type==='xp');
      if(type==='xp'&&xp){xp.value+=value;return;}
      if(xp)this.drops.splice(this.drops.indexOf(xp),1);
      else if(type==='chest'){
        const expendable=this.drops.find(d=>d.type!=='chest'&&!d.carried);
        if(expendable)this.drops.splice(this.drops.indexOf(expendable),1);
        else{const stack=this.drops.find(d=>d.type==='chest'&&!!d.bossChest===!!extra.bossChest)||this.drops.find(d=>d.type==='chest');if(stack){stack.value+=value;if(extra.bossChest)stack.bossChest=true;}return;}
      }else return;
    }
    this.drops.push({id:this._nextId++,type,x,y,px:x,py:y,value,age:0,...extra});
  }
  _addShot(s){if(this.shots.length<MAX_SHOTS)this.shots.push({id:this._nextId++,px:s.x,py:s.y,r:5,hit:new Set(),...s});}
  guardDamageMultiplier(){return this.character==='queen'?1+clamp(finite(Number(this.permanent.sting)),0,5)*.35:1;}
  _shotAt(target,damage,royal=false,spread=0){
    const q=this.queen,aim=Math.hypot(this.input.aimX,this.input.aimY)>.18;
    let a=aim?Math.atan2(this.input.aimY,this.input.aimX):Math.atan2(target.y-q.y,target.x-q.x);a+=spread;
    if(this.hornets)return M.hornet(this,q,target,damage*this.guardDamageMultiplier(),a,royal?4:1,aim);
    this._addShot({type:royal?'royal':'guard',x:q.x,y:q.y,vx:Math.cos(a)*235,vy:Math.sin(a)*235,life:5,flightPhase:this._range(0,TAU),baseAngle:a,flightAge:0,damage:damage*this.guardDamageMultiplier(),pierce:royal?4:1,targetId:target.id,homing:!aim,angle:a,color:royal?'#ffe29d':'#f2c76b'});
  }
  _launchSwarm(count,x,y){
    for(let i=0;i<count&&this.swarmBees.length<MAX_SWARM;i++){
      const phase=this._range(0,TAU),bx=x+Math.cos(phase)*this._range(2,16),by=y+Math.sin(phase)*this._range(2,16);
      this.swarmBees.push({id:this._nextId++,x:bx,y:by,px:bx,py:by,vx:Math.cos(phase)*110,vy:Math.sin(phase)*110,angle:phase,phase,speed:this._range(195,275),life:12,delay:i*.025,targetId:null,stingSpent:false});
    }
  }
  _activateSwarm(drop){
    this.superWeaponTime=10;this._superTimer=1.1;this._swarmOrigin={x:finite(drop.originX,drop.x),y:finite(drop.originY,drop.y)};
    this._launchSwarm(36,this._swarmOrigin.x,this._swarmOrigin.y);
    this._event('power',this.queen.x,this.queen.y,{originX:this._swarmOrigin.x,originY:this._swarmOrigin.y,color:'#baf4da',radius:45});
  }
  _swarm(dt){
    if(!this.swarmBees.length)return;const living=new Map(this.enemies.filter(e=>e.hp>0&&this._visibleToSwarm(e)&&!(e.mutant&&M.warded(this,e))).map(e=>[e.id,e]));
    for(const bee of this.swarmBees){
      bee.px=bee.x;bee.py=bee.y;bee.life-=dt;if(this.superWeaponTime<=0&&!(bee.royalCall&&this.specialTime>0))bee.life=Math.min(bee.life,1);if(bee.life<=0||bee.stingSpent)continue;
      if(bee.delay>0){bee.delay=Math.max(0,bee.delay-dt);continue;}
      if(bee.collector){
        let drop=!bee.cargo?this.drops.find(d=>d.id===bee.dropId&&!d.taken):null;
        if(!drop&&!bee.cargo){drop=this.drops.filter(d=>!d.taken&&!d.carried&&['xp','health','honeycomb'].includes(d.type)&&dist2(d,this.queen)<600**2).sort((a,b)=>dist2(a,bee)-dist2(b,bee))[0];if(drop){drop.carried=bee.id;bee.dropId=drop.id;}}
        const dest=bee.cargo?this.queen:drop;
        if(dest){const a=Math.atan2(dest.y-bee.y,dest.x-bee.x),d=Math.hypot(dest.x-bee.x,dest.y-bee.y),bend=Math.sin(this.time*5+bee.phase)*Math.min(.5,d/100);bee.vx=Math.cos(a+bend)*bee.speed;bee.vy=Math.sin(a+bend)*bee.speed;bee.x+=bee.vx*dt;bee.y+=bee.vy*dt;bee.angle=a+bend;if(d<18){if(bee.cargo){if(bee.cargo.type==='xp')this.xp+=bee.cargo.value;else this.queen.hp=Math.min(this.queen.max,this.queen.hp+bee.cargo.value);bee.life=0;}else{bee.cargo={type:drop.type,value:drop.value};drop.taken=true;}}continue;}
      }
      let target=living.get(bee.targetId);
      if(!target||target.hp<=0){let best=Infinity;target=null;for(const e of living.values()){if(e.hp<=0)continue;const d=dist2(e,bee);if(d<best){best=d;target=e;}}bee.targetId=target?.id??null;}
      let tx,ty;
      if(target){const distance=Math.hypot(target.x-bee.x,target.y-bee.y)||1,curve=(Math.sin(this.time*3.1+bee.phase)*.75+Math.sin(this.time*5.7+bee.id)*.25)*Math.min(150,distance*.65);tx=target.x-(target.y-bee.y)/distance*curve;ty=target.y+(target.x-bee.x)/distance*curve;}
      else{const a=this.time*1.4+bee.phase,r=85+(bee.id%7)*22;tx=this.queen.x+Math.cos(a)*r;ty=this.queen.y+Math.sin(a)*r;}
      const dx=tx-bee.x,dy=ty-bee.y,d=Math.hypot(dx,dy)||1,ease=1-Math.exp(-4.5*dt);
      bee.vx+=(dx/d*bee.speed-bee.vx)*ease;bee.vy+=(dy/d*bee.speed-bee.vy)*ease;bee.x=clamp(bee.x+bee.vx*dt,0,WORLD);bee.y=clamp(bee.y+bee.vy*dt,0,WORLD);bee.angle=Math.atan2(bee.vy,bee.vx);
      if(target&&target.hp>0&&segmentDistance2(target.x,target.y,bee.px,bee.py,bee.x,bee.y)<(target.r+7)**2){this._royalDamage=!!bee.royalCall;this._damage(target,45+this.wave*3);this._royalDamage=false;bee.stingSpent=true;bee.life=0;this._event('sting',bee.x,bee.y,{color:'#f3dba2',radius:6});}
    }
    for(const bee of this.swarmBees)if(bee.life<=0&&bee.cargo)this._drop(bee.cargo.type,bee.x,bee.y,bee.cargo.value);
    this.swarmBees=this.swarmBees.filter(b=>b.life>0&&!b.stingSpent);
  }
  _weapons(dt){
    const q=this.queen,w={...this.weapons},f={...this.fused};for(const id of Object.keys(FUSIONS))if(this.fusionConsumed(id)){f[id]=false;for(const key of FUSIONS[id].pair)w[key]=0;}for(const k of Object.keys(this._timers))this._timers[k]-=dt;
    if(this.superWeaponTime>0){this._superTimer-=dt;if(this._superTimer<=0){this._launchSwarm(9,this._swarmOrigin.x,this._swarmOrigin.y);this._superTimer=1.1;}}
    if(w.jelly||f.royal)q.hp=Math.min(q.max,q.hp+(f.royal?2.6:w.jelly*.38)*dt*(this.limitedRecovery()?.3:1));
    if((w.guard||f.royal)&&this._timers.guard<=0){
      const target=this._nearest(q,900);if(target){const count=f.royal?5:1+Math.floor(w.guard/2);for(let i=0;i<count;i++)this._shotAt(target,f.royal?66:16+w.guard*8,f.royal,(i-(count-1)/2)*.11);this._timers.guard=f.royal?.72:Math.max(.85,2-w.guard*.22);}
    }
    if((w.pollen||f.bloom)&&this._timers.pollen<=0){const target=this._nearest(q,750);if(target){const a=Math.atan2(target.y-q.y,target.x-q.x);this._addShot({type:'pollen',x:q.x,y:q.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,angle:a,life:2.4,damage:f.bloom?105:28+w.pollen*13,pierce:1,blast:f.bloom?128:52+w.pollen*11,sticky:f.bloom,color:'#e7b45b'});this._timers.pollen=f.bloom?1.5:Math.max(1.7,3-w.pollen*.15);}}
    if(w.propolis&&!f.bloom&&this._timers.propolis<=0){this._zone(q.x,q.y,36+w.propolis*8,4,5+w.propolis*4,'propolis',.48);this._timers.propolis=2.5;}
    if(this.character==='snowman'&&(w.wing||f.shield)&&this._timers.wing<=0){const target=this._nearest(q,850);if(target){this._snowballs(target,f.shield?5:w.wing);this._timers.wing=(f.shield?1.05:Math.max(1.25,1.9-w.wing*.1))*[1,1.12,1.3,1.55,2.1][this.permanent.explosive||0];}}
    else if(w.wing&&!f.shield&&this._timers.wing<=0){const r=80+w.wing*17;this._burst(q.x,q.y,r,w.wing*17);for(const e of this.enemies){const d=Math.hypot(e.x-q.x,e.y-q.y);if(e.hp>0&&d<r+e.r&&d>0){e.x=clamp(e.x+(e.x-q.x)/d*65,10,WORLD-10);e.y=clamp(e.y+(e.y-q.y)/d*65,10,WORLD-10);}}this._timers.wing=3.7;}
    if((w.lance||f.storm)&&this._timers.lance<=0){const target=this._nearest(q,950);if(target){const a=this._aimAngle(target);this._addShot({type:'lance',x:q.x,y:q.y,vx:Math.cos(a)*680,vy:Math.sin(a)*680,angle:a,life:1.7,damage:f.storm?95:26+w.lance*14,pierce:f.storm?8:1+w.lance,r:4,chain:f.storm?4:0,color:f.storm?'#b5eff4':'#e8bc62'});this._timers.lance=f.storm?1.25:Math.max(1.45,2.4-w.lance*.14);}}
    if(w.disc&&this._timers.disc<=0){const target=this._nearest(q,700);if(target){const a=this._aimAngle(target);this._addShot({type:'disc',x:q.x,y:q.y,vx:Math.cos(a)*310,vy:Math.sin(a)*310,angle:a,life:3,age:0,returning:false,damage:15+w.disc*12,pierce:9999,r:12,color:'#e3bd6e'});this._timers.disc=Math.max(1.9,3.8-w.disc*.25);}}
    if(w.bolt&&!f.storm&&this._timers.bolt<=0){const target=this._nearest(q,500);if(target){this._chainLightning(q,target,1+w.bolt,15+w.bolt*11);this._timers.bolt=Math.max(1.7,3.4-w.bolt*.22);}}
    if(w.orbit||f.shield){const count=f.shield?9:w.orbit+1,r=f.shield?104:64;for(let i=0;i<count;i++){const a=this.time*2.5+i*TAU/count,p={x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r};for(const e of this._targets()){if(e.hp>0&&dist2(e,p)<(e.r+13)**2){this._damage(e,(f.shield?115:20+w.orbit*10)*dt);if(f.shield&&e.type!=='wildHive'){const d=Math.hypot(e.x-q.x,e.y-q.y)||1;e.x+=(e.x-q.x)/d*95*dt*((e.arenaBoss||e.mutant) ? .2 : 1);e.y+=(e.y-q.y)/d*95*dt*((e.arenaBoss||e.mutant) ? .2 : 1);}}}}}
    this._ultimateWeapons(dt);
  }
  _ultimateWeapons(dt){
    const q=this.queen;
    if(this.ultimates.tempest){q.hp=Math.min(q.max,q.hp+3.3*dt*(this.limitedRecovery()?.3:1));if(this._timers.tempest<=0){const target=this._nearest(q,1100);if(target){const angle=this._aimAngle(target);for(let i=-3;i<=3;i++){const a=angle+i*.14;this._addShot({type:'tempest',loyal:this.hornets,x:q.x,y:q.y,vx:Math.cos(a)*640,vy:Math.sin(a)*640,angle:a,life:2.5,damage:175*this.guardDamageMultiplier()*(this.hornets?3:1),pierce:this.hornets?9:6,chain:4,homing:true,targetId:target.id,r:7,color:'#b9edff'});}this._timers.tempest=1.1;}}}
    if(this.ultimates.cataclysm){
      if(this._timers.cataclysm<=0){const target=this._nearest(q,950);if(target){const x=target.x,y=target.y;for(const e of [...this._targets()])if(e.hp>0&&dist2(e,{x,y})<(170+e.r)**2)this._damage(e,220);this._zone(x,y,170,4,80,'cataclysm',.36);this._event('burst',x,y,{radius:170,color:'#dfb2fa'});if(this.character==='snowman')this._snowballs(target,5);this._timers.cataclysm=1.6;}}
      if(this._timers.nova<=0){for(const e of [...this._targets()])if(e.hp>0&&dist2(e,q)<(240+e.r)**2)this._damage(e,245);this._event('burst',q.x,q.y,{radius:240,color:'#dfb2fa'});this._timers.nova=3.3;}
      for(let i=0;i<12;i++){const a=this.time*2.8+i*TAU/12,p={x:q.x+Math.cos(a)*142,y:q.y+Math.sin(a)*142};for(const e of this._targets())if(e.hp>0&&dist2(e,p)<(e.r+18)**2)this._damage(e,185*dt);}
    }
  }
  _aimAngle(target){return Math.hypot(this.input.aimX,this.input.aimY)>.18?Math.atan2(this.input.aimY,this.input.aimX):Math.atan2(target.y-this.queen.y,target.x-this.queen.x);}
  _snowballs(target,rank){const q=this.queen,angle=this._aimAngle(target),count=3+Math.floor(rank/2),tier=clamp(this.permanent.explosive||0,0,4),scale=[1,1.25,1.65,2.3,3.8][tier],blast=[0,35,55,85,155][tier];q.throwAngle=angle;q.throwTime=.42;if(this.permanent.hail)M.hail(this,angle);for(let i=0;i<count;i++){const a=angle+(i-(count-1)/2)*.16;this._addShot({type:'snowball',x:q.x,y:q.y,vx:Math.cos(a)*400,vy:Math.sin(a)*400,angle:a,life:2.2,damage:(18+rank*12)*scale,pierce:1,r:7,knockback:35+rank*5,blast,tier,armorPower:tier>=2?2:1,color:'#dceef3'});}this._event('throw',q.x,q.y,{angle});}
  _special(dt){
    const q=this.queen;this._resilienceCooldown=Math.max(0,this._resilienceCooldown-dt);if(this.permanent.reserves&&q.hp<q.max*.3&&this._resilienceCooldown<=0){q.inv=Math.max(q.inv,this.permanent.reserves*2);this._resilienceCooldown=45;this._event('royalcall',q.x,q.y,{radius:95,color:'#f0d78c'});}this.specialCooldown=Math.max(0,this.specialCooldown-dt);this.specialTime=Math.max(0,this.specialTime-dt);
    const moving=Math.hypot(this.input.x,this.input.y)>.08||Math.hypot(q.vx,q.vy)>22;
    const threatened=this.enemies.some(e=>e.hp>0&&this._visibleToSwarm(e));
    const chargeNeed=Math.max(3.5,6-(Number(this.permanent.focus)||0)*.5);
    if(this.specialCooldown<=0&&threatened&&!moving)this.specialCharge=Math.min(1,this.specialCharge+dt/chargeNeed);
    else if(moving)this.specialCharge=Math.max(0,this.specialCharge-dt*.45);
    if(this.specialCharge>=1){
      this.specialCharge=0;this.specialCooldown=this.character==='snowman'?42:35;this.specialTime=this.character==='snowman'?10:8;this.specialHealing=0;
      if(this.character==='snowman'){for(const e of this.enemies)if(e.hp>0&&this._visibleToSwarm(e)){e.frozen=e.boss?1.5:10;e.blizzardMarked=true;}this._event('blizzard',q.x,q.y,{radius:340,color:'#bcecff'});}
      else{this._royalTimer=0;this._event('royalcall',q.x,q.y,{radius:180,color:'#f0d78c'});}
      if(this.permanent.pulse)M.pulse(this);
    }
    if(this.character==='queen'&&this.specialTime>0){
      this._royalTimer-=dt;if(this._royalTimer<=0){const before=this.swarmBees.length;this._launchSwarm(10,q.x,q.y);for(const b of this.swarmBees.slice(before)){b.royalCall=true;b.collector=b.id%3===0;}this._royalTimer=1.2;}
      // Scouts retrieve loose XP and healing; chests remain deliberate choices.
      // Collectors carry eligible drops back individually; normal pickup reach still works.
    }
    this._spearTimer-=dt;const rank=clamp(this.permanent.spear||0,0,3);
    if(this.character==='snowman'&&rank&&this._spearTimer<=0){const target=this._nearest(q,1100);if(target){const a=this._aimAngle(target);this._addShot({type:'ice',x:q.x,y:q.y,vx:Math.cos(a)*570,vy:Math.sin(a)*570,angle:a,life:2.2,r:7,damage:75+rank*45,pierce:3+rank*2,armorPower:1.5,color:'#c4f2ff'});this._event('icefire',q.x,q.y,{angle:a});this._spearTimer=3.8-rank*.25;}}
    if(this.character==='queen'&&this.permanent.command){this._commandTimer=(this._commandTimer||0)-dt;if(this._commandTimer<=0){const target=this._nearest(q,800);if(target){target.markTime=4;this._event('command',target.x,target.y,{radius:45,color:'#ffdc83'});}this._commandTimer=12;}}
  }
  _chainLightning(origin,first,count,damage,alreadyHit){const used=new Set(alreadyHit||[]);let target=first,from=origin;for(let i=0;i<count&&target;i++){if(target.hp<=0||used.has(target.id))break;used.add(target.id);this._event('lightning',from.x,from.y,{endX:target.x,endY:target.y,color:'#b6edf1',radius:7});this._damage(target,damage*(1-i*.09));from=target;target=this._nearest(from,210,used);}return used;}
  _zone(x,y,r,life,damage,kind,slow=1){if(this.zones.length>=MAX_ZONES)this.zones.shift();if(kind==='propolis'||kind==='bloom')r*=1.15;this.zones.push({id:this._nextId++,x,y,r,life,max:life,damage,kind,type:kind,slow:slow<1,slowFactor:slow,color:kind==='bloom'?'#dcb164':'#a47946'});}
  _burst(x,y,r,damage,sticky=false,armorPower=1){this._event('burst',x,y,{radius:r,color:sticky?'#dcb164':'#f2d590'});for(const e of [...this._targets()])if(e.hp>0&&dist2(e,{x,y})<(r+e.r)**2)this._damage(e,damage,armorPower);this._zone(x,y,r,sticky?3.8:.3,sticky?29:0,sticky?'bloom':'pulse',sticky?.43:1);}
  _enemies(dt){
    const q=this.queen;
    for(const e of [...this.enemies]){
      if(e.hp<=0)continue;e.px=e.x;e.py=e.y;e.hit=Math.max(0,e.hit-dt);e.markTime=Math.max(0,(e.markTime||0)-dt);
      if(e.stunned>0||e.frozen>0){
        e.stunned=Math.max(0,(e.stunned||0)-dt);e.frozen=Math.max(0,e.frozen-dt);continue;
      }
      e.timer-=dt;
      if(e.boss&&!e.mutant){e.gustClock-=dt;if(e.gustWarning>0){e.gustWarning-=dt;if(e.gustWarning<=0){const dx=q.x-e.x,dy=q.y-e.y,d=Math.hypot(dx,dy)||1,dot=(dx/d)*e.gustX+(dy/d)*e.gustY;if(d<650&&dot>Math.cos(.8)){q.vx+=e.gustX*300;q.vy+=e.gustY*300;q.x=clamp(q.x+e.gustX*70,22,WORLD-22);q.y=clamp(q.y+e.gustY*70,22,WORLD-22);this.specialCharge=Math.max(0,this.specialCharge-.25);}this._event('gust',e.x,e.y,{angle:Math.atan2(e.gustY,e.gustX),radius:260,color:'#d9ebc0'});e.gustClock=11+(e.id%4);}}else if(e.gustClock<=0&&dist2(e,q)<650**2){const d=Math.hypot(q.x-e.x,q.y-e.y)||1;e.gustX=(q.x-e.x)/d;e.gustY=(q.y-e.y)/d;e.gustWarning=1.4;this._event('gustwarning',e.x,e.y,{angle:Math.atan2(e.gustY,e.gustX)});}}
      let dx=q.x-e.x,dy=q.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,speed=e.speed;if(e.gustWarning>0)speed*=.1;if(e.blizzardMarked&&e.boss&&this.specialTime>0)speed*=.65;
      e.angle=Math.atan2(dy,dx);if(this.pressureTime>0&&!e.outbreak)speed*=1.3;if(e.arenaBoss||this.stageInfo.horde||this.mutant){let slow=1;for(const z of this.zones)if(z.slow&&dist2(e,z)<(z.r+e.r*.4)**2)slow=Math.min(slow,z.slowFactor);speed*=Math.max((e.arenaBoss||e.mutant) ? .72 : e.hordeBoss ? .65 : .32,slow);}else for(const z of this.zones)if(z.slow&&dist2(e,z)<(z.r+e.r*.4)**2)speed*=z.slowFactor;
      if(e.behavior==='weave'){const weave=Math.sin(this.time*3.2+e.phase)*.85;dx=ux-uy*weave;dy=uy+ux*weave;}
      else if(e.behavior==='swarm'){const flank=Math.sin(this.time*1.8+e.phase)*.65;dx=ux-uy*flank;dy=uy+ux*flank;}
      else if(e.behavior==='skitter'){const jitter=Math.sin(this.time*9+e.phase)*.35;dx=ux-uy*jitter;dy=uy+ux*jitter;}
      else if(e.behavior==='scuttle'){const jitter=Math.sin(this.time*12+e.phase)*.55;dx=ux-uy*jitter;dy=uy+ux*jitter;speed*=.8+Math.max(0,Math.sin(this.time*4+e.phase))*.5;}
      else if(e.behavior==='outbreak'){e.floodLife-=dt;if(e.floodLife<=0){e.hp=0;continue;}dx=ux-uy*Math.sin(e.phase+this.time*4)*.14;dy=uy+ux*Math.sin(e.phase+this.time*4)*.14;}
      else if(e.behavior==='ranged'){
        if(e.timer<=0&&d<650){const a=Math.atan2(uy,ux);if(e.type==='eclipse'){const fan=e.final?4:2;for(let i=-fan;i<=fan;i++)this._enemyShot(e,a+i*.24);}
        else if(e.arenaBoss)for(let i=-3;i<=3;i++)this._enemyShot(e,a+i*.18);else this._enemyShot(e,a);e.timer=e.mutant?(e.final?1.8:2.9):e.arenaBoss?Math.max(1.1,1.7-Math.min(this.wave,20)*.025):Math.max(.9,2.7-this.wave*.025);}
        if(d<250){dx=-ux;dy=-uy;}else if(d<340){dx=-uy*.5;dy=ux*.5;}else{dx=ux;dy=uy;}
      }else if(e.behavior==='charge'||e.behavior==='boss'){
        if(e.mode==='telegraph'){speed=0;dx=dy=0;if(e.timer<=0){e.mode='charge';e.timer=e.boss?.65:.48;}}
        else if(e.mode==='charge'){dx=e.chargeX;dy=e.chargeY;speed=e.arenaBoss?420:e.boss?340:375;if(e.timer<=0){e.mode='approach';e.timer=e.arenaBoss?1.65:e.boss?2.4:2.1;}}
        else{dx=ux;dy=uy;if(e.timer<=0&&d<700){e.mode='telegraph';e.timer=e.boss?.85:.65;e.chargeX=ux;e.chargeY=uy;if(e.boss&&!e.mutant){for(let i=-2;i<=2;i++)this._enemyShot(e,e.angle+i*.22);if(this.enemies.length<190)for(let i=0;i<(e.bossRole===2?6:3);i++)this._spawnEnemy('gnat',{x:e.x+this._range(-30,30),y:e.y+this._range(-30,30)});}}}
      }else{dx=ux;dy=uy;}
      const norm=Math.hypot(dx,dy)||1;e.x=clamp(e.x+dx/norm*speed*dt,8,WORLD-8);e.y=clamp(e.y+dy/norm*speed*dt,8,WORLD-8);
      if(q.inv<=0&&segmentDistance2(q.x,q.y,e.px,e.py,e.x,e.y)<(e.r+13)**2){
        const damage=e.outbreak?2:e.arenaBoss?64:e.boss?24:e.type==='gnat'||e.type==='varroa'?6:10;
        this._hurtPlayer(damage*this.challengeDamage(),e.type);
        if(e.type==='varroa')q.slowTime=.65;
        if(ENEMIES[e.type].diesOnHit){
          e.hp=0;
          this._event('contactBreak',e.x,e.y,{color:e.color,radius:e.r,angle:e.angle});
        }
      }
    }
  }
  _hurtPlayer(amount,source){
    const q=this.queen;
    if(q.inv>0||q.hp<=0)return 0;
    if(this.permanent.shell&&this.shellTime<=0&&amount>0){M.block(this);return 0;}
    const damage=Math.min(q.hp,amount);
    q.hp-=damage;
    q.inv=.64;
    this._event('hit',q.x,q.y,{player:true,source,damage,color:'#ff856d',radius:18});
    return damage;
  }
  _enemyShot(e,a){
    const speed=e.mutant?235:e.arenaBoss?250:205;
    this._addShot({type:'acid',faction:'enemy',x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,angle:a,life:4.2,damage:(e.arenaBoss?38:e.boss?14:9)*this.challengeDamage(),pierce:1,r:6,color:'#d4ff39'});
  }
  _projectiles(dt){
    for(const s of this.shots){
      if(s.life<=0)continue;s.flightPhase=s.flightPhase??s.id*.73;s.baseAngle=s.baseAngle??Math.atan2(s.vy,s.vx);s.px=s.x;s.py=s.y;s.life-=dt;
      if(s.type==='disc'){s.age+=dt;if(!s.returning&&s.age>=.65){s.returning=true;s.hit.clear();}if(s.returning){const dx=this.queen.x-s.x,dy=this.queen.y-s.y,n=Math.hypot(dx,dy)||1;if(n<20){s.life=0;continue;}const ease=1-Math.exp(-13*dt);s.vx+=(dx/n*440-s.vx)*ease;s.vy+=(dy/n*440-s.vy)*ease;}else{const a=Math.atan2(s.vy,s.vx)+dt*.8;s.vx=Math.cos(a)*310;s.vy=Math.sin(a)*310;}s.angle=Math.atan2(s.vy,s.vx);}
      if(s.type==='guard'||s.type==='royal'||s.type==='loyal'){
        s.flightAge=(s.flightAge||0)+dt;let target=this._targets().find(e=>e.id===s.targetId&&e.hp>0&&!s.hit.has(e.id)&&!(e.mutant&&M.warded(this,e)));
        if(s.homing&&!target){target=this._nearest(s,1000,s.hit);s.targetId=target?.id;}
        const base=s.homing&&target?Math.atan2(target.y-s.y,target.x-s.x):s.baseAngle;
        const distance=target?Math.hypot(target.x-s.x,target.y-s.y):400;
        const a=base+Math.sin(s.flightAge*5+s.flightPhase)*Math.min(.6,distance/160);
        const speed=s.type==='loyal'?445:235,ease=1-Math.exp(-(s.type==='loyal'?18:8)*dt);s.vx+=(Math.cos(a)*speed-s.vx)*ease;s.vy+=(Math.sin(a)*speed-s.vy)*ease;s.angle=Math.atan2(s.vy,s.vx);
      }else if(s.homing){let target=this._targets().find(e=>e.id===s.targetId&&e.hp>0&&!s.hit.has(e.id)&&!(e.mutant&&M.warded(this,e)));if(!target){target=this._nearest(s,850,s.hit);if(target)s.targetId=target.id;}if(target){const a=Math.atan2(target.y-s.y,target.x-s.x),speed=Math.hypot(s.vx,s.vy)||520;s.vx=Math.cos(a)*speed;s.vy=Math.sin(a)*speed;s.angle=a;}}
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.faction==='enemy'){
        const q=this.queen;
        const contact=firstCircleContact(s.px-q.px,s.py-q.py,s.x-q.x,s.y-q.y,13+s.r);
        if(contact!==null){
          s.x=s.px+(s.x-s.px)*contact;
          s.y=s.py+(s.y-s.py)*contact;
          s.life=0;
          const damage=this._hurtPlayer(s.damage,s.type);
          this._event('contactBreak',s.x,s.y,{player:true,source:s.type,blocked:damage===0,color:s.color,radius:s.r,angle:s.angle});
        }
        continue;
      }
      const hits=this._targets().filter(e=>e.hp>0&&!s.hit.has(e.id)&&!(e.mutant&&M.warded(this,e))&&segmentDistance2(e.x,e.y,s.px,s.py,s.x,s.y)<(e.r+s.r)**2).sort((a,b)=>dist2(a,{x:s.px,y:s.py})-dist2(b,{x:s.px,y:s.py}));
      for(const e of hits){if(e.hp<=0)continue;s.hit.add(e.id);if(s.blast){this._burst(e.x,e.y,s.blast,s.damage,s.sticky,s.armorPower||1);s.life=0;break;}this._damage(e,s.damage,s.armorPower||1);if(s.chain){const next=this._nearest(e,210,s.hit);if(next){const chained=this._chainLightning(e,next,s.chain,s.damage*.55,s.hit);for(const id of chained)s.hit.add(id);}}if(s.knockback&&e.type!=='wildHive'&&e.hp>0){e.x=clamp(e.x+Math.cos(s.angle)*s.knockback*((e.arenaBoss||e.mutant) ? .2 : 1),10,WORLD-10);e.y=clamp(e.y+Math.sin(s.angle)*s.knockback*((e.arenaBoss||e.mutant) ? .2 : 1),10,WORLD-10);}if(s.type==='snowball')this._event('snowhit',e.x,e.y,{color:'#dceef3'});if(--s.pierce<=0){s.life=0;break;}}
      if(s.life<=0&&s.blast&&!s.hit.size)this._burst(s.x,s.y,s.blast,s.damage,s.sticky,s.armorPower||1);
    }
  }
  _areas(dt){for(const z of this.zones){z.life-=dt;if(z.damage>0)for(const e of [...this._targets()])if(e.hp>0&&dist2(e,z)<(z.r+e.r*.5)**2)this._damage(e,z.damage*dt);}}
  _loot(dt){
    const q=this.queen;let chest=null;
    for(const d of this.drops){if(d.carried&&!this.swarmBees.some(b=>b.id===d.carried&&b.life>0))d.carried=null;if(d.carried)continue;d.px=d.x;d.py=d.y;d.age+=dt;let n=Math.hypot(d.x-q.x,d.y-q.y);const magnet=this.pickupRadius(d.type);
      if((d.magnetized||n<magnet)&&n>1){const travel=Math.min(n,(d.magnetized?Math.max(420,Math.min(1550,n*2.3)):Math.max(230,n*4))*dt);d.x+=(q.x-d.x)/n*travel;d.y+=(q.y-d.y)/n*travel;n=Math.hypot(d.x-q.x,d.y-q.y);}
      if(n<25){d.taken=true;if(d.type==='chest'&&!chest){chest={...d,value:1};if(d.value>1){d.value--;d.taken=false;}}else if(d.type==='xp')this.xp+=d.value;else if(d.type==='health'||d.type==='honeycomb')q.hp=Math.min(q.max,q.hp+d.value);else if(d.type==='super')this._activateSwarm(d);else if(d.type==='magnet'){let count=0;for(const xp of this.drops)if(xp.type==='xp'&&!xp.taken){xp.magnetized=true;count++;}this._event('magnet',q.x,q.y,{count});}else if(d.type==='chest')d.taken=false;}
    }
    this.drops=this.drops.filter(d=>!d.taken);if(chest)this.collectChest(chest);
  }
  _eligible(){const room=this.weaponLoadout().length<WEAPON_LIMIT;return Object.keys(WEAPONS).filter(k=>(this.weapons[k]>0||WEAPONS[k].utility||room)&&this.weapons[k]<5&&!Object.keys(FUSIONS).some(f=>this.fused[f]&&FUSIONS[f].pair.includes(k)));}
  _shuffle(array){for(let i=array.length-1;i>0;i--){const j=Math.floor(this._random()*(i+1));[array[i],array[j]]=[array[j],array[i]];}return array;}
  _upgradeOption(id){const currentRank=this.weapons[id],rank=currentRank+1,info=weaponInfo(id,this.character);return {id,name:info.name,currentRank,rank,description:`${rank===5?'Reach maximum rank.':`Gain rank ${rank}.`} ${info.description}`,color:info.color};}
  refreshUpgradeOptions(){
    if(this.state!=='levelup')return this.options;
    const eligible=this._eligible(),valid=new Set(eligible),ids=[...new Set(this.options.filter(o=>WEAPONS[o.id]&&valid.has(o.id)).map(o=>o.id))].slice(0,3);
    if(ids.length<Math.min(3,eligible.length))for(const id of this._shuffle(eligible.filter(id=>!ids.includes(id)))){if(ids.length>=3)break;ids.push(id);}
    this.options=ids.map(id=>this._upgradeOption(id));
    if(this.options.length<3)this.options.push({id:'reserves',name:'Royal Reserves',description:this.limitedRecovery()?`Gain up to 3 maximum health (run growth cap: ${this.stage===5?40:60}) and recover 10 health.`:'Gain 12 maximum health and recover 35 health.',color:'#ddb1b7'});
    if(this.options.length<3)this.options.push({id:'recovery',name:'Meadow Recovery',description:this.limitedRecovery()?'Recover 12% of your maximum health.':'Recover half your maximum health.',color:'#a9bf81'});
    return this.options;
  }
  _recoveryValues(){return this.limitedRecovery()?{maxGain:Math.max(0,Math.min(3,this._arenaHealthLimit-this.queen.max)),reservesHeal:10,recoveryHeal:this.queen.max*.12}:{maxGain:12,reservesHeal:35,recoveryHeal:this.queen.max*.5};}
  _applyRecovery(id){const q=this.queen,v=this._recoveryValues();if(id==='reserves'){q.max+=v.maxGain;q.hp=Math.min(q.max,q.hp+v.reservesHeal);return true;}if(id==='recovery'){q.hp=Math.min(q.max,q.hp+v.recoveryHeal);return true;}return false;}
  _autoRecoveryLevel(){
    if(!this.autoRecovery||this.state!=='levelup'||!this.options.length||this.options.some(o=>!['reserves','recovery'].includes(o.id)))return false;
    const q=this.queen,v=this._recoveryValues(),heal=Math.min(q.max-q.hp,v.recoveryHeal),reserves=Math.min(q.max+v.maxGain-q.hp,v.reservesHeal),id=heal>reserves?'recovery':'reserves';
    this._applyRecovery(id);this.options=[];this.state='playing';this._event('autoRecovery',q.x,q.y,{reward:id,source:'levelup'});return true;
  }
  setAutoRecovery(value){
    this.autoRecovery=!!value;
    if(this.autoRecovery&&this.state==='levelup'){this.refreshUpgradeOptions();if(this._autoRecoveryLevel())this._checkLevel();}
    else if(this.autoRecovery&&this.state==='chest'&&this.pendingReward?.id==='cache'&&!this.pendingReward.fusion)this.claimReward();
    return this.autoRecovery;
  }
  _checkLevel(){
    if(this.state!=='playing'||this.xp<this.need)return false;
    do{
      this.xp-=this.need;this.level++;this.need=8+(this.level-1)*4+Math.floor((this.level-1)**1.35);
      this.options=this._shuffle(this._eligible()).slice(0,3).map(id=>this._upgradeOption(id));this.state='levelup';this.refreshUpgradeOptions();
      if(!this._autoRecoveryLevel())break;
    }while(this.xp>=this.need);
    return true;
  }
  _applyWeapon(id){if(!WEAPONS[id]||!this._eligible().includes(id))return false;this.weapons[id]++;if(id==='jelly'){this.queen.max+=8;this.queen.hp=Math.min(this.queen.max,this.queen.hp+16);}return true;}
  chooseUpgrade(id,expectedCurrentRank){
    if(this.state!=='levelup')return false;
    this.refreshUpgradeOptions();if(!this.options.some(o=>o.id===id))return false;
    if(WEAPONS[id]&&expectedCurrentRank!==undefined&&expectedCurrentRank!==this.weapons[id])return false;
    if(!this._applyRecovery(id)&&!this._applyWeapon(id))return false;
    this.options=[];this.state='playing';this._checkLevel();return true;
  }
  collectChest(drop){
    if(this.state!=='playing')return false;
    if(drop){const index=this.drops.indexOf(drop);if(index>=0)this.drops.splice(index,1);}
    const ultimate=drop?.bossChest?this.readyUltimates():[];
    const fusion=this.readyFusions();
    if(ultimate.length){const id=ultimate[Math.floor(this._random()*ultimate.length)],def=ULTIMATES[id];this.pendingReward={id,name:def.name,description:def.description.replace('Swarm Shield',fusionInfo('shield',this.character).name),ultimate:true,color:def.color};}
    else if(fusion.length){const id=fusion[Math.floor(this._random()*fusion.length)],def=fusionInfo(id,this.character);this.pendingReward={id,name:def.name,description:def.description,fusion:true,color:def.color};}
    else{const eligible=this._eligible(),owned=eligible.filter(k=>this.weapons[k]>0),pool=owned.length?owned:eligible;if(pool.length){const id=pool[Math.floor(this._random()*pool.length)];this.pendingReward={id,name:weaponInfo(id,this.character).name,description:`Bonus rank ${this.weapons[id]+1}/5 and ${this.limitedRecovery()?14:20} health.`,fusion:false,color:WEAPONS[id].color};}else this.pendingReward={id:'cache',name:'Royal Cache',description:this.limitedRecovery()?'Recover 6 health. Challenge caches do not increase maximum health.':'Gain 15 maximum health and recover 50 health.',color:'#f1d091'};}
    this.state='chest';this._event('chest',drop?drop.x:this.queen.x,drop?drop.y:this.queen.y,{reward:this.pendingReward.name,fusion:!!this.pendingReward.fusion});
    if(this.autoRecovery&&this.pendingReward.id==='cache')this.claimReward();return true;
  }
  claimReward(){
    if(this.state!=='chest'||!this.pendingReward)return false;const reward=this.pendingReward;
    if(reward.ultimate){if(!this.readyUltimates().includes(reward.id))return false;this.ultimates[reward.id]=true;this.queen.hp=Math.min(this.queen.max,this.queen.hp+(this.stage===3||this.mutant?30:60));this._event('ultimate',this.queen.x,this.queen.y,{name:reward.name,color:reward.color});}
    else if(reward.fusion){if(!this.readyFusions().includes(reward.id))return false;this.fused[reward.id]=true;this.queen.hp=Math.min(this.queen.max,this.queen.hp+30);this._event('fusion',this.queen.x,this.queen.y,{id:reward.id,name:reward.name,color:reward.color});}
    else if(reward.id==='cache'){this.queen.max+=this.limitedRecovery()?0:15;this.queen.hp=Math.min(this.queen.max,this.queen.hp+(this.limitedRecovery()?6:50));if(this.autoRecovery)this._event('autoRecovery',this.queen.x,this.queen.y,{reward:'cache',source:'chest'});}
    else{if(!this._applyWeapon(reward.id))return false;this.queen.hp=Math.min(this.queen.max,this.queen.hp+(this.limitedRecovery()?14:20));}
    this.pendingReward=null;this.state='playing';this._checkLevel();return true;
  }
  continueEndless(){if(this.state!=='won')return false;this.endless=true;this.state='playing';this.queen.hp=Math.max(this.queen.hp,this.queen.max*.6);return true;}
}
return {Game,WEAPONS,FUSIONS,ULTIMATES,ENEMIES,STAGES,CHARACTERS,weaponInfo,fusionInfo,WORLD,WEAPON_LIMIT,segmentDistance2};
});

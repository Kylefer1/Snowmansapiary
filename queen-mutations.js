/* Queen of the Meadow 2 | Kyle Fer • Snowman's Apiary
   Campaign data and battle rules. No storage, timers or canvas calls here. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.MeadowMutations=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const TAU=2*Math.PI;
const sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const enemies={
  lacewing:{name:'Blood Lacewing',description:'Darts across your path in a red zigzag. Change direction before the pack closes.',color:'#ff7282',hp:34,speed:128,r:13,xp:2,behavior:'swarm'},
  weevil:{name:'Thorn Weevil',description:'Its shell absorbs a full health bar of damage. Get clear when it breaks. The shell sprays acid in four directions.',color:'#72e6ad',hp:67,speed:70,r:18,xp:4,behavior:'armor'},
  bloodmoon:{name:'Bloodmoon Moth',description:'Marks the ground under you. Leave the solid pink circle before the white rim closes.',color:'#ff7096',hp:720,speed:79,r:36,xp:34,behavior:'weave'},
  rime:{name:'Rimebreaker',description:'A plated beetle that fractures the ground. Step sideways out of the blue strip before it splits.',color:'#73e6ff',hp:945,speed:80,r:37,xp:39,behavior:'charge'},
  eclipse:{name:'Eclipse Matriarch',description:'Spits acid and scorches a ring. Stay in the open center or escape past the outer edge.',color:'#ffb34f',hp:1120,speed:95,r:39,xp:42,behavior:'ranged'}
};
const stages={
  6:{id:6,name:'Bloodmoon Hollow',boss:'bloodmoon',waves:12,color:'#ff8ca3',floor:'#311f2a',
    description:'Red lacewings hunt in packs. Keep moving out of the moths’ marked circles.',
    enemyCap:310,packSize:4,spawnFactor:1.55,healthFactor:3.3,speedFactor:1.10,damageFactor:1.55,
    bosses:2,wardens:2,baseWax:4,bossWax:32,clearWax:800},
  7:{id:7,name:'The Glass Burrow',boss:'rime',waves:15,color:'#80e3ff',floor:'#132936',
    description:'Armored weevils burst into acid. Dodge the fracture lines while the moths hunt you.',
    enemyCap:350,packSize:5,spawnFactor:1.8,healthFactor:3.9,speedFactor:1.14,damageFactor:1.75,
    bosses:3,wardens:2,baseWax:5,bossWax:42,clearWax:1200},
  8:{id:8,name:'Eclipse Throne',boss:'eclipse',waves:18,color:'#ffbc66',floor:'#251d34',
    description:'All three broods attack together. Hold the center of the hollow rings or get outside them.',
    enemyCap:410,packSize:6,spawnFactor:2.05,healthFactor:4.5,speedFactor:1.18,damageFactor:2,
    bosses:4,wardens:3,baseWax:6,bossWax:55,clearWax:1800}
};
for(const stage of Object.values(stages)){
  stage.mutation=true;
  stage.duration=stage.waves*30;
  stage.pool=['bloodmoon','rime','eclipse'].slice(0,stage.id-5);
}
const mutations={
  hornets:{name:'Hornet Allegiance',art:'loyal',stage:6,cost:9600,character:'queen',
    description:'Your guard volleys become homing hornets with triple damage and three extra strikes. Crown Hornets below 15% health switch sides and send out a loyal flight. Mutant bosses resist taming.'},
  hail:{name:'Glacier Heart',art:'rime',stage:6,cost:9000,character:'snowman',
    description:'Every snowball volley adds seven ice blades. Each blade tears through six targets for 190 damage and deals triple damage to armor.'},
  pulse:{name:'Pheromone Pulse',art:'bloodmoon',stage:7,cost:18000,
    description:'Royal Call and Blizzard also clear incoming acid and stun every enemy already in the arena for 10 seconds. Mutant bosses recover after 2 seconds. New arrivals can still attack.'},
  shell:{name:'Amber Carapace',art:'weevil',stage:8,cost:24000,
    description:'A golden shield absorbs one hit, then shatters for 480 damage nearby. It grows back after 24 seconds.'}
};
const art={bloodmoon:0,rime:1,eclipse:2,loyal:3,lacewing:4,weevil:5};
const attacks={
  bloodmoon:'Leave the circle',
  rime:'Sidestep the fracture',
  eclipse:'Stay inside the eye or outside the ring'
};
const cohorts=[
  ['lacewing','lacewing','lacewing','varroa','wasp','beetle','spitter','moth'],
  ['weevil','weevil','lacewing','lacewing','beetle','wasp','varroa','spitter','moth'],
  ['lacewing','lacewing','weevil','weevil','varroa','wasp','spitter','splitter','moth']
];
function start(g){
  const m=g.mutant={sent:0,cleared:0,nextPack:0,finalId:0,phase:0,casts:[],cooldown:3,serial:0,escortIds:new Set()};
  // Start strong without filling all five slots. Cache recipes still depend on the player's picks.
  const first=g.character==='queen'?'guard':'wing';
  g.weapons[first]=5;
  g.weapons.pickup=2;
  g.weapons[g.character==='queen'?'jelly':'orbit']=3;
  g.queen.max+=60;
  g.queen.hp=g.queen.max;
  return m;
}
function wavePack(g){
  const pool=cohorts[g.stage-6];
  return g._spawnEnemy(pool[Math.floor(g._random()*pool.length)]);
}
function boss(g,kind,final=false,escort=false){
  const e=g._spawnEnemy(kind,{boss:true,final});
  if(!e)return null;
  e.mutant=true;
  e.escort=escort;
  // Elites grow more slowly than the last queen and its two bodyguard phases.
  const scale=final?8+g.stage-6:escort ? .52 : 1;
  e.hp*=scale;
  e.max=e.hp;
  e.r*=final?1.46:escort?.85:1;
  e.armorMax=e.armorHp=kind==='rime'?e.hp*(final ? .18 : .32):0;
  e.timer=2+g._random()*1.5;
  g.mutant.sent++;
  return e;
}
function packsAt(g,wave){
  if(wave===1)return 1;
  if(wave%2!==0)return 0;
  return g.stageInfo.bosses+Math.min(2,Math.floor(wave/8));
}
function schedule(g){
  const m=g.mutant,info=g.stageInfo;
  // Reinforcements enter in batches. Reserved slots let a pack enter even at the crowd limit.
  if(!g.endless&&g.time>=info.duration){
    if(!m.finalId){
      const last=boss(g,info.boss,true);
      if(last){m.finalId=last.id;m.phase=1;g._event('ascend',last.x,last.y,{name:last.name});}
    }
    const last=g.enemies.find(e=>e.id===m.finalId&&e.hp>0);
    if(last&&last.wardPending){
      while(last.wardPending>0){
        const i=(m.phase+last.wardPending-1)%info.pool.length;
        const ally=boss(g,info.pool[i],false,true);
        if(!ally)return;
        m.escortIds.add(ally.id);last.wardPending--;
      }
    }
    return;
  }
  // Limit simultaneous bosses. Unsent reinforcements expire at the next wave.
  if(m.nextPack!==g.wave){
    m.nextPack=g.wave;
    // An ordinary Crown Hornet can turn against the brood if the queen has Allegiance.
    if(g.wave%3===0)g._spawnEnemy('hornet',{boss:true});
    m.owed=packsAt(g,g.wave);
  }
  if(!m.owed)return;
  let living=0;
  for(const e of g.enemies)if(e.boss&&e.hp>0)living++;
  while(m.owed&&living<7){
    const i=(m.sent+info.pool.length-1)%info.pool.length;
    if(!boss(g,info.pool[i]))break;
    m.owed--;living++;
  }
}
function warded(g,e){return e.final&&e.mutant&&(e.wardPending>0||g.mutant.escortIds.size>0);}
function limitHit(g,e,damage){
  if(warded(g,e))return 0;
  const m=g.mutant;
  if(m.phase>=3)return damage;
  const gate=e.max*(3-m.phase)/3;
  if(e.hp-damage>gate)return damage;
  m.phase++;
  e.wardPending=g.stageInfo.wardens;
  g._event('ward',e.x,e.y,{radius:e.r,color:e.color});
  return Math.max(0,e.hp-gate);
}
function slain(g,e){
  const m=g.mutant;
  m.cleared++;
  m.escortIds.delete(e.id);
  m.casts=m.casts.filter(a=>a.source!==e.id);
  if(e.escort&&!m.escortIds.size&&!g.enemies.some(b=>b.final&&b.wardPending>0))g._event('exposed',e.x,e.y);
}
function cast(g,e){
  const m=g.mutant,q=g.queen;
  const warning=(e.type==='rime'?1.55:e.type==='eclipse'?1.95:1.45);
  const x=q.x,y=q.y;
  const a={type:e.type,source:e.id,x,y,angle:Math.atan2(y-e.y,x-e.x),left:warning,warning,color:e.color,
    inner:e.type==='eclipse'?80:0,r:e.type==='rime'?48:e.type==='eclipse'?178:105,
    power:e.final?39:27};
  m.casts.push(a);
}
function inHazard(a,q){
  const dx=q.x-a.x,dy=q.y-a.y;
  if(a.type==='rime')return Math.abs(dy*Math.cos(a.angle)-dx*Math.sin(a.angle))<=a.r;
  const d=dx*dx+dy*dy;
  return d>=a.inner*a.inner&&d<=a.r*a.r;
}
function tick(g,dt){
  const m=g.mutant;
  for(const a of m.casts){
    a.left-=dt;
    if(a.left>0)continue;
    if(inHazard(a,g.queen))g._hurtPlayer(a.power*g.challengeDamage(),a.type);
    g._event('burst',a.x,a.y,{color:a.color,radius:a.r});
  }
  if(m.casts.some(a=>a.left<=0))m.casts=m.casts.filter(a=>a.left>0);
  m.cooldown-=dt;
  if(m.cooldown>0)return;
  const pool=g.enemies.filter(e=>e.mutant&&e.hp>0&&!e.frozen&&!e.stunned);
  if(!pool.length){m.cooldown=.25;return;}
  const last=pool.find(e=>e.final);
  const caster=last&&m.serial%2===0?last:pool[m.serial%pool.length];
  cast(g,caster);
  // The final brood uses its own attack and calls back earlier patterns.
  if(last&&last===caster&&m.phase>=2&&g.stage>6&&m.serial%4===2){
    const echo=g.stage===7?'bloodmoon':m.phase===3?'rime':'bloodmoon';
    // Widen the eye so the moon mark leaves a safe inner band.
    const a=m.casts.at(-1);
    if(echo==='bloodmoon'&&a.type==='eclipse')a.inner=134;
    cast(g,{type:echo,id:last.id,x:last.x,y:last.y,color:enemies[echo].color});
  }
  m.serial++;
  // Space the final combinations so the player can dodge both attacks.
  m.cooldown=Math.max(1.55,4.1-(g.stage-6)*.6-Math.min(g.wave,18)*.033-(last ? .35 : 0));
}
function pulse(g){
  for(const e of g.enemies)if(e.hp>0)e.stunned=e.mutant?2:10;
  for(const shot of g.shots)if(shot.faction==='enemy')shot.life=0;
  if(g.mutant){g.mutant.casts.length=0;g.mutant.cooldown=Math.max(3,g.mutant.cooldown);}
  g.pulseTime=10;
  g._event('pheromone',g.queen.x,g.queen.y,{radius:310,color:'#94ffed'});
}
function hornet(g,origin,target,damage,angle,pierce,aim){
  g._addShot({type:'loyal',x:origin.x,y:origin.y,vx:Math.cos(angle)*445,vy:Math.sin(angle)*445,
    r:10,life:4.3,flightPhase:g._range(0,TAU),baseAngle:angle,flightAge:0,damage:damage*3,
    pierce:pierce+3,armorPower:2,targetId:target?.id,homing:!aim,angle,color:'#81f7ee'});
}
function convert(g,e){
  g.tamed++;
  g._event('tamed',e.x,e.y,{radius:100,color:'#77edda'});
  const target=g._nearest(e,1300);
  for(let i=0;i<6;i++)hornet(g,e,target,85*g.guardDamageMultiplier(),i*TAU/6,3,false);
}
function hail(g,angle){
  for(let i=-3;i<=3;i++){
    const a=angle+i*.2;
    g._addShot({type:'ice',x:g.queen.x,y:g.queen.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,
      r:7,life:1.8,angle:a,damage:190,pierce:6,armorPower:3,color:'#9fe6ff'});
  }
}
function block(g){
  g.shellTime=24;g.queen.inv=.8;
  for(const e of [...g.enemies])if(e.hp>0&&sq(e,g.queen)<(185+e.r)**2)g._damage(e,480);
  g._event('shellbreak',g.queen.x,g.queen.y,{radius:185,color:'#ffcc5a'});
}
return {enemies,stages,mutations,art,attacks,start,wavePack,schedule,warded,limitHit,slain,cast,inHazard,tick,pulse,hornet,convert,hail,block,packsAt};
});

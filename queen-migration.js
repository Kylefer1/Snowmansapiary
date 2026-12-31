/* Hive Migration | Kyle Fer · Snowman's Apiary
 * A continuous route, separate from the five survival stages and their saves. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./queen-engine.js'));
 else if(root.MeadowEngine)root.MeadowMigration=factory(root.MeadowEngine);
})(typeof globalThis!=='undefined'?globalThis:this,function(engine){
'use strict';
const {Game,ENEMIES}=engine;
const LENGTH=11200,COUNT=80,SCENIC_COUNT=140,GUARDS=12,TRAVEL=140,LANDING=3.3;
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const legs=['Clover fields','Willow Creek','Golden ridge','The apiary'];
function trail(x){
 return Math.sin(x*.0054)*75+Math.cos(x*.0025)*37+Math.cos(x*.012+.73)*13;
}
class Migration extends Game{
 constructor({random,permanent={},scenic=false,waxMultiplier=1}={}){
   super({random,character:'queen',permanent});
   this.waxMultiplier=Number.isFinite(waxMultiplier)?Math.max(1,Math.min(12,Math.floor(waxMultiplier))):1;this.bonus=this.migration=true;this.scenic=!!scenic;this.stage=scenic?'scenic':'migration';
   this.stageInfo={name:scenic?'Hive Migration · Scenic route':'Hive Migration'};
   this.routeLength=scenic?19600:LENGTH;this.collected=0;this.leg=0;
   this.guards=[];this.workers=[];this.marks=[];this.motes=[];
   this.totalMarks=scenic?SCENIC_COUNT:COUNT;this.nextAttack=435;this.attackNumber=0;
   this.departure=0;this.settling=0;this.home=false;
   this.banner=0;this.message='';this.interceptions=0;
   this.aimed=false;this.damageTaken=0;
   this.commandClock=0;
   Object.assign(this.queen,{x:0,y:0,px:0,py:0,angle:0});
   for(let i=0;i<this.totalMarks;i++){
     const x=286+i*(this.routeLength-740)/(this.totalMarks-1);
     this.marks.push({id:i,x,y:trail(x),picked:false});
   }
   for(let i=0;i<98;i++){
     const a=i*2.39996,r=Math.sqrt((i+.5)/98);
     const y=54*Math.sin(a)*r-23;
     const x=-33+Math.cos(a)*r*(32-y*.19);
     this.workers.push({px:x,py:y,x,y,angle:0,phase:this._range(0,TAU),slot:i,
       originX:x,originY:y,lag:this._range(.1,1),size:this._range(10,16),
       lateral:this._range(-1,1),delay:.005*i,inside:false});
   }
   for(let i=0;i<GUARDS;i++)this.addGuard(true);
 }
 start(){
   if(this.state==='ready')this.state='playing';
   return this;
 }
 addGuard(first=false){
   const i=this.guards.length,q=this.queen;
   const x=first?-24+Math.cos(i*2.4)*27:q.x-52,y=first?Math.sin(i*2.4)*35-14:q.y;
   this.guards.push({x,y,px:x,py:y,angle:0,slot:i,phase:i*2.39996,
     target:null,cooldown:0,flash:0,inside:false});
 }
 get progress(){return Math.min(1,this.queen.x/this.routeLength);}
 get location(){return this.home?'Home':this.settling?'Landing':legs[this.leg];}
 get wax(){return this.waxMultiplier*(Math.floor(this.progress*4)+Math.floor(this.collected/5)+(this.home?10:0));}
 get ready(){return this.guards.filter(g=>!g.target&&g.cooldown<=0).length;}
 announce(message,seconds=2.5){this.message=message;this.banner=seconds;}
 _tick(dt){
   const q=this.queen;
   q.px=q.x;q.py=q.y;this.time+=dt;q.inv=Math.max(0,q.inv-dt);
   this.banner=Math.max(0,this.banner-dt);
   this.departure=ease(this.time/1.9);
   this.commandClock=Math.max(0,this.commandClock-dt);
   if(this.settling>0){
     this._arrive(dt);
   }else{
     const remaining=this.routeLength-q.x,ramp=ease(this.time/1.3);
     const glide=clamp(remaining/300,0,1);
     const forward=TRAVEL+this.input.x*40;
     q.vx=ramp*forward*(.6+.4*glide);
     q.vy+=(this.input.y*206-q.vy)*(1-Math.exp(-15*dt));
     q.x=Math.min(this.routeLength,q.x+dt*q.vx);
     q.y=clamp(q.y+dt*q.vy,-144,144)*Math.pow(glide,dt*3);
     q.angle=Math.atan2(q.y-q.py,Math.max(.15,q.x-q.px))*.62;
     const nextLeg=Math.min(3,Math.floor(this.progress*4));
     if(nextLeg!==this.leg){
       this.leg=nextLeg;this.announce(['','Cross the creek','Over the wheat fields','Look for the hive'][this.leg]+'  ·  +'+this.waxMultiplier+' beeswax');
       this._event('checkpoint',q.x,q.y);
     }
     this._collectMarks();
     if(q.x>=this.nextAttack&&remaining>620)this._attack();
     this._approach(dt,remaining);
     this._sendGuards(dt);
     this._contacts();
     if(q.hp<=0){q.hp=0;this.state='lost';return;}
     if(q.x>=this.routeLength){
       this.settling=.0001;this.enemies=[];
       q.vx=q.vy=0;q.angle=0;q.y=0;
       this.announce('The workers have found a home',2.4);
       this._event('landing',q.x,q.y);
     }
   }
   this._follow(dt);
   for(const p of this.motes){
     p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy+=68*dt;
   }
   this.motes=this.motes.filter(p=>p.life>0);
 }
 _collectMarks(){
   const q=this.queen,reach=43+(this.permanent.reach||0)*4;
   for(const m of this.marks){
     if(m.x>q.x+reach)break;
     if(m.picked||m.x<q.x-reach||distance(q,m)>reach)continue;
     m.picked=true;this.collected++;
     this.spark(m.x,m.y,'#ffdf6a',9);
     const guard=this.collected%10===0;
     if(guard){
       this.addGuard();q.hp=Math.min(q.max,q.hp+8);
       this.announce('New guard  ·  '+this.guards.length+' flying with you');
     }
     this._event('trail',m.x,m.y,{guard,bonus:this.collected%5===0});
   }
 }
 _attack(){
   const q=this.queen,n=++this.attackNumber;
   const heavy=n%5===0;
   const number=heavy?5+this.leg:2+this.leg%2+Math.floor(this._random()*3);
   const start=this._range(-104,104);
   for(let i=0;i<number;i++){
     const kind=heavy&&i===0?'hornet':(n+i)%4===0?'wasp':i%2===0?'moth':'gnat';
     const def=ENEMIES[kind];
     const x=q.x+350+i*29+this._range(0,50);
     const y=clamp(start+(i-(number-1)/2)*49+this._range(-23,23),-175,175);
     const hp=kind==='hornet'?158+this.leg*16:kind==='wasp'?56:kind==='moth'?34:17;
     this.enemies.push({id:this._nextId++,type:kind,x,y,px:x,py:y,hp,max:hp,phase:this._range(0,TAU),
       hit:0,age:0,r:kind==='hornet'?24:def.r,angle:Math.PI,mark:0,speed:this._range(75,129)+this.leg*7+(kind==='gnat'?57:0)});
   }
   this.nextAttack=q.x+this._range(412,612)-this.leg*55+(heavy?127:0);
 }
 _approach(dt,remaining){
   const q=this.queen;
   for(const e of this.enemies){
     e.px=e.x;e.py=e.y;e.age+=dt;e.hit=Math.max(0,e.hit-dt);e.mark=Math.max(0,e.mark-dt);
     const dx=q.x-e.x,dy=q.y-e.y,d=Math.max(1,Math.hypot(dx,dy));
     if(remaining<330){e.x-=190*dt;e.y+=Math.sign(e.y||1)*190*dt;continue;}
     const zigzag=Math.sin(e.phase+this.time*5.4)*Math.min(1,d/140);
     const speed=e.speed*(e.type==='wasp'&&d<195?1.75:1);
     e.x+=speed*dx/d*dt;e.y+=dt*(dy/d*speed+zigzag*(e.type==='moth'?101:39));
     e.angle=Math.atan2(e.y-e.py,e.x-e.px);
   }
 }
 _sendGuards(dt){
   const q=this.queen,aim=this.input,dir=Math.hypot(aim.aimX,aim.aimY);
   this.aimed=dir>.2;
   const damage=(22+this.weapons.guard*3)*this.guardDamageMultiplier();
   // Existing interceptors reserve only the damage they can actually land.
   // Released targets can be reassigned during the same simulation step.
   for(const e of this.enemies)e.reserved=0;
   for(const g of this.guards){
     if(g.target?.hp>0&&this.enemies.includes(g.target))g.target.reserved+=damage;else g.target=null;
   }
   if(this.permanent.command&&this.commandClock<=0&&this.enemies.length){
     const lead=this.enemies.reduce((a,e)=>a.hp>e.hp?a:e);
     lead.mark=4;this.commandClock=12;
   }
   for(const g of this.guards){
     g.cooldown=Math.max(0,g.cooldown-dt);g.flash=Math.max(0,g.flash-dt);
     g.px=g.x;g.py=g.y;
     if(g.target?.hp<=0)g.target=null;
     if(!g.target&&!g.cooldown){
       let score=Infinity;
       for(const e of this.enemies){
         if(e.hp<=e.reserved||distance(q,e)>266+(this.aimed?38:0)||e.x<q.x-90)continue;
         const closeness=distance(q,e);
         const aimScore=this.aimed?((e.x-q.x)*aim.aimX+(e.y-q.y)*aim.aimY)/Math.max(1,dir*closeness):0;
         const s=closeness+distance(g,e)*.26-aimScore*115;
         if(s<score){score=s;g.target=e;}
       }
       if(g.target)g.target.reserved+=damage;
     }
     const e=g.target,phase=g.phase+this.time*1.62;
     const tx=e?e.x:q.x+this.departure*(Math.cos(phase)*(69+g.slot%3*19)+17);
     const ty=e?e.y:q.y+this.departure*(Math.sin(phase*1.02)*(58+g.slot%4*8));
     const dx=tx-g.x,dy=ty-g.y,d=Math.max(.01,Math.hypot(dx,dy));
     const bend=Math.sin(g.phase+this.time*9)*Math.min(1,d/79)*(e ? .27 : .18);
     const speed=e?324:Math.min(398,6.4*d+14);
     const travel=Math.min(d,dt*speed);
     g.x+=travel*(dx-dy*bend)/d;g.y+=travel*(dy+dx*bend)/d;
     g.angle=Math.atan2(g.y-g.py,g.x-g.px);
     if(e&&distance(g,e)<e.r+11){
       g.flash=.19;g.target=null;g.cooldown=1.1;
       e.hp-=damage*(e.mark>0?1.2:1);e.hit=.12;this.interceptions++;
       this.spark(e.x,e.y,e.hp<=0?'#f7b053':'#ffe9a2',e.hp<=0?9:3);
       this._event(e.hp<=0?'kill':'sting',e.x,e.y,{enemyType:e.type,tiny:e.type==='gnat'});
       if(e.hp<=0)this.kills++;
     }
   }
 }
 _contacts(){
   const q=this.queen;
   for(const e of this.enemies){
     if(e.hp<=0||distance(e,q)>e.r+17)continue;
     e.hp=0;
     const cost=e.type==='hornet'?14:e.type==='gnat'?4:7;
     this.damageTaken+=this._hurtPlayer(cost,'contact');
     if(this.permanent.reserves&&q.hp/q.max<.35&&this.time>=(this.reliefAt||0)){
       q.inv=2*this.permanent.reserves;this.reliefAt=this.time+45;
     }
     this.spark(e.x,e.y,'#ff825d',10);
   }
   this.enemies=this.enemies.filter(e=>e.hp>0&&e.x>q.x-160&&Math.abs(e.y)<240);
 }
 _follow(dt){
   const q=this.queen;
   for(const b of this.workers){
     b.px=b.x;b.py=b.y;
     if(this.settling){this._landBee(b,b.lag*1.38,.84);continue;}
     const p=this.time*2.6+b.phase,t=ease((this.time-.12-b.delay)/1.85);
     const x=q.x-33-b.lag*116+Math.sin(p*1.25)*24;
     const spread=Math.sqrt(Math.max(0,1-(2*b.lag-1)**2));
     const y=q.y+b.lateral*(24+57*spread)+17*Math.sin(p+b.lag*5)+Math.sin(p*.5)*12;
     const speed=(1-Math.exp(-dt*(4.5+8*(1-b.lag))));
     b.x+=(b.originX+(x-b.originX)*t-b.x)*speed;
     b.y+=(b.originY+(y-b.originY)*t-b.y)*speed;
     const dir=Math.atan2(b.y-b.py,Math.max(.75,b.x-b.px));
     b.angle=b.phase+t*Math.atan2(Math.sin(dir-b.phase),Math.cos(dir-b.phase));
   }
 }
 _landBee(b,lag,duration){
   if(!b.arrival)b.arrival={x:b.x,y:b.y};
   const t=ease((this.settling-lag)/duration);
   b.x=b.arrival.x+(this.routeLength-b.arrival.x)*t;
   b.y=b.arrival.y*(1-t)+Math.sin(t*Math.PI)*(b.slot%2?1:-1)*29;
   b.angle=Math.atan2(-b.y,this.routeLength-b.x);
   b.inside=t>=1;
 }
 _arrive(dt){
   this.settling+=dt;
   for(const g of this.guards){
     g.target=null;g.px=g.x;g.py=g.y;
     this._landBee(g,.08+.07*g.slot,.87);
   }
   if(this.settling>=LANDING){
     this.home=true;this.state='won';
     this._event('home',this.routeLength,0);
   }
 }
 spark(x,y,color,count){
   for(let i=0;i<count&&this.motes.length<125;i++){
     const a=this._range(0,TAU),speed=this._range(38,128);
     this.motes.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.42,color});
   }
 }
}
return {Migration,LENGTH,COUNT,SCENIC_COUNT,GUARDS,LANDING,legs,trail};
});

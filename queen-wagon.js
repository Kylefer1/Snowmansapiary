/* Moonlight Move | Kyle Fer · Snowman's Apiary
 * The Snowman pulls the wagon. Its hive follows his turns a little later. */
(function(root,make){
 if(typeof module==='object'&&module.exports)module.exports=make(require('./queen-engine.js'));
 else if(root.MeadowEngine)root.MeadowWagon=make(root.MeadowEngine);
})(typeof globalThis!=='undefined'?globalThis:this,function(engine){
'use strict';
const {Game}=engine;
const LENGTH=13740,COUNT=90,STOP=3.6,TAU=2*Math.PI;
const legs=['The barn','Windmill','Pond path','Orchard'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function path(x){
 return 65*Math.sin(x*.0064)+22*Math.sin(x*.003+.5)+10*Math.sin(x*.012-1);
}
class Wagon extends Game{
 constructor({random,permanent={},waxMultiplier=1}={}){
   super({random,character:'snowman',permanent});
   this.waxMultiplier=Number.isFinite(waxMultiplier)?Math.max(1,Math.min(12,Math.floor(waxMultiplier))):1;this.bonus=true;this.wagon=true;this.stage='wagon';
   this.stageInfo={name:'Moonlight Move'};
   this.routeLength=LENGTH;this.totalMarks=COUNT;
   this.leg=0;this.collected=0;this.nextAttack=420;this.raid=0;
   this.banner=0;this.message='';this.settling=0;this.home=false;
   this.volley=0;this.shield=0;this.damageTaken=0;
   this.marks=[];this.motes=[];this.rings=[];
   this.cart={x:-91,y:0,px:-91,py:0};
   this.aimed=false;
   Object.assign(this.queen,{x:0,y:0,px:0,py:0,angle:0});
   for(let i=0;i<COUNT;i++){
     const x=260+i*(LENGTH-650)/(COUNT-1);
     this.marks.push({x,y:path(x),id:i,picked:false});
   }
 }
 start(){if(this.state==='ready')this.state='playing';return this;}
 get progress(){return Math.min(1,this.queen.x/LENGTH);}
 get location(){return this.home?'Home':this.settling?'Arriving':legs[this.leg];}
 get wax(){return this.waxMultiplier*(Math.floor(this.progress*4)+Math.floor(this.collected/5)+(this.home?12:0));}
 announce(message,duration=2.1){this.message=message;this.banner=duration;}
 _tick(dt){
   this.time+=dt;this.banner=Math.max(0,this.banner-dt);
   const q=this.queen,c=this.cart;
   for(const o of [q,c]){o.px=o.x;o.py=o.y;}
   q.inv=Math.max(0,q.inv-dt);q.throwTime=Math.max(0,q.throwTime-dt);
   this.volley=Math.max(0,this.volley-dt);this.shield=Math.max(0,this.shield-dt);
   if(this.settling){
     this.settling+=dt;
     if(this.settling>=STOP){
       this.state='won';this.home=true;
       this._event('home',c.x,c.y);
     }
   }else{
     const distanceLeft=LENGTH-q.x;
     q.vx=(130+36*this.input.x)*ease(this.time/.88)*(.28+.72*ease(distanceLeft/210));
     q.vy+=(this.input.y*185-q.vy)*(1-Math.exp(-14*dt));
     q.x=Math.min(LENGTH,q.x+q.vx*dt);
     q.y=clamp(q.y+q.vy*dt,-113,113)*Math.pow(clamp(distanceLeft/260,0,1),dt*4);
     c.y+=(q.y-c.y)*(1-Math.exp(-6*dt));
     c.x=q.x-Math.sqrt(Math.max(0,91*91-(q.y-c.y)**2));
     const leg=Math.min(3,Math.floor(this.progress*4));
     if(this.leg!==leg){
       this.leg=leg;this._event('checkpoint',q.x,q.y);
       if(leg===2)this.announce('You watch the pond · +'+this.waxMultiplier+' beeswax',3.4);
       else this.announce((leg===1?'Past the windmill':'Head for the blossoms')+'  ·  +'+this.waxMultiplier+' beeswax');
     }
     this._catchLights();
     if(q.x>=this.nextAttack&&distanceLeft>700)this._raid();
     this._defend(dt);
     this._dive(dt);
     if(q.hp<=0){q.hp=0;this.state='lost';return;}
     if(q.x>=LENGTH){
       this.settling=.0001;this.shots=[];this.enemies=[];
       q.vx=q.vy=q.y=c.y=0;c.x=q.x-91;
       this._event('landing',q.x,q.y);
       this.announce('Safe under the blossoms',3);
     }
   }
   for(const p of this.motes){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt;}
   this.motes=this.motes.filter(p=>p.life>0);
   for(const r of this.rings)r.life-=dt;
   this.rings=this.rings.filter(r=>r.life>0);
 }
 _catchLights(){
   const q=this.queen,reach=38+4*(this.permanent.reach||0);
   for(const m of this.marks){
     if(m.x>q.x+reach)break;
     if(m.picked||m.x<q.x-reach||distance(m,q)>reach)continue;
     m.picked=true;this.collected++;
     this.spark(m.x,m.y,'#fff488',10);
     const boost=this.collected%10===0;
     if(boost){
       this.shield=4;q.hp=Math.min(q.max,q.hp+10);
       this.announce('Lantern shield  ·  4 seconds');
     }
     this._event('trail',m.x,m.y,{guard:boost,bonus:this.collected%5===0});
   }
 }
 _raid(){
   const q=this.queen,n=++this.raid;
   const count=2+Number(this.leg>0)+Number(n%3===0)+Number(this.leg>1)+Number(this.leg===2&&n%2===0);
   const side=n%2?1:-1;
   for(let i=0;i<count;i++){
     const x=q.x+268+this._range(0,42)+i*22;
     const y=clamp(this._range(-74,74)+side*(i%2?68:-68),-138,138);
     const heavy=i===0&&n%3===0;
     const id=this._nextId++,type=id%5?'waxMoth':'mosquito';
     this.enemies.push({id,x,y,px:x,py:y,type,heavy,
       hp:heavy?2:1,phase:this._range(0,TAU),angle:Math.PI,
       size:heavy?1.26:1,age:0,hit:0,swoop:0,windup:0,delay:i*.28,
       flank:i%2===0?side:-side,offset:60+this._range(0,66),vx:0,vy:0});
   }
   this.nextAttack=q.x+this._range(438,524)-(this.leg===2?69:0);
 }
 _defend(dt){
   const q=this.queen,rank=this.permanent.explosive||0;
   const dir=Math.hypot(this.input.aimX,this.input.aimY);
   this.aimed=dir>.2;
   if(this.volley<=0){
     let target=null,score=Infinity;
     for(const e of this.enemies){
       const d=distance(e,q);
       if(!e.hp||e.swoop>.65||d>254||this.shots.some(s=>s.target===e))continue;
       const aim=((e.x-q.x)*this.input.aimX+(e.y-q.y)*this.input.aimY)/Math.max(1,dir*d);
       const priority=distance(e,this.cart)-(e.windup||e.swoop?56:0)-(this.aimed?aim*110:0);
       if(priority<score){score=priority;target=e;}
     }
     if(target){
       q.throwTime=.36;q.angle=Math.atan2(target.y-q.y,target.x-q.x);
       const x=q.x+20,y=q.y-11;
       this.shots.push({x,y,px:x,py:y,life:1.35,target});
       this.volley=.79+rank*.033;
     }
   }
   for(const s of this.shots){
     const e=s.target;s.px=s.x;s.py=s.y;s.life-=dt;
     if(!e.hp){s.life=0;continue;}
     const d=Math.max(.01,distance(s,e)),step=Math.min(1,dt*494/d);
     s.x+=(e.x-s.x)*step;s.y+=(e.y-s.y)*step;
     if(d<=13){
       s.life=0;const reach=[0,24,34,48,70][rank]||0;
       this.rings.push({x:e.x,y:e.y,size:18+reach,life:.29});
       for(const bug of this.enemies)if(bug.hp>0&&(bug===e||distance(bug,e)<=reach)){
         bug.hit=.15;bug.hp=Math.max(0,bug.hp-(bug===e&&rank>=2?2:1));
         this.spark(bug.x,bug.y,'#dbf8ff',bug.hp?4:10);
         if(!bug.hp)this.kills++;
         this._event(bug.hp?'sting':'kill',bug.x,bug.y,{enemyType:bug.type,tiny:true});
       }
     }
   }
   this.shots=this.shots.filter(s=>s.life>0);
 }
 _dive(dt){
   const q=this.queen,c=this.cart;
   for(const e of this.enemies){
     if(!e.hp)continue;
     e.px=e.x;e.py=e.y;e.age+=dt;e.hit=Math.max(0,e.hit-dt);
     if(e.swoop){
       // Commit to the marked line. Steering away after the warning works.
       e.swoop+=dt;e.x+=dt*(q.vx+e.vx);e.y+=dt*e.vy;
     }else if(e.windup){
       e.windup-=dt;e.x+=dt*q.vx;
       if(e.windup<=0){
         e.swoop=.001;e.windup=0;
         const dx=c.x-e.x,dy=c.y-e.y,d=Math.max(1,Math.hypot(dx,dy));
         e.vx=dx*330/d;e.vy=dy*330/d;
       }
     }else{
       const t=e.age;
       const a=c.x+e.offset+Math.sin(e.phase+4*t)*18;
       const b=c.y+e.flank*(74+Math.sin(e.phase+4*t)*20);
       e.x+=dt*(q.vx+clamp((a-e.x)*3,-242,166));
       e.y+=dt*clamp((b-e.y)*4,-191,191);
       if(e.age>1.43+e.delay&&distance(e,c)<184)e.windup=.48;
     }
     if(e.windup)e.angle=Math.atan2(c.y-e.y,c.x-e.x);
     else e.angle=Math.atan2(e.y-e.py,e.x-e.px-dt*q.vx);
     if(this.shield>0&&distance(e,c)<59){
       e.hp=0;this.kills++;this.spark(e.x,e.y,'#fcff98',12);this._event('kill',e.x,e.y,{enemyType:e.type,tiny:true});
     }else if(e.swoop&&distance(e,c)<32){
       e.hp=0;
       this.damageTaken+=this._hurtPlayer(e.heavy?15:11,e.type);
       this.spark(e.x,e.y,'#ff976b',11);
     }
   }
   this.enemies=this.enemies.filter(e=>e.hp>0&&e.x>q.x-223&&e.age<5&&e.swoop<1.13);
 }
 spark(x,y,color,count){
   for(let i=0;i<count&&this.motes.length<100;i++){
     const a=this._range(0,TAU),speed=this._range(30,104);
     this.motes.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.45,color});
   }
 }
}
return {Wagon,LENGTH,COUNT,legs,path};
});

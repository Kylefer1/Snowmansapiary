/* Inside the Hive | Kyle Fer | Snowman's Apiary
   Use CSS pixels for input, independent of the WebGL drawing resolution. */
export function tapSize(e){
 if(e.pointerType==='touch')return Math.min(16,Math.max(11,.46*Math.max(e.width||1,e.height||1)));
 return e.pointerType==='pen'?6:4;
}

export function hiveGestures({press,release,drag,pinch,pick}){
 const points=new Map();
 let moved=false,multi=false;
 const pair=()=>{
   const [a,b]=points.values();
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y)};
 };
 function start(e,pin=null){
   if(e.button!==0||points.has(e.pointerId))return false;
   if(!points.size)moved=multi=false;
   else multi=true;
   const x=e.clientX,y=e.clientY;
   points.set(e.pointerId,{x,y,px:x,py:y,r:tapSize(e),pin,touch:e.pointerType!=='mouse'});
   press?.(e.pointerId);
   return true;
 }
 function move(e){
   const p=points.get(e.pointerId);
   if(!p)return;
   const prev=points.size===2?pair():null;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   p.x=e.clientX;p.y=e.clientY;
   if(points.size>2)return;
   if(prev){
     const next=pair();
     if(prev.span>5&&next.span>5)pinch(next.span/prev.span,prev,next);
     return;
   }
   const offset=Math.hypot(p.x-p.px,p.y-p.py);
   if(!moved){
     if(offset<=p.r)return;
     // Use only the motion outside the tap allowance so the model never jumps.
     const extra=1-p.r/offset;
     moved=true;drag((p.x-p.px)*extra,(p.y-p.py)*extra);
   }else if(dx||dy)drag(dx,dy);
 }
 function end(e){
   const p=points.get(e.pointerId);
   if(!p)return;
   points.delete(e.pointerId);
   if(points.size===1){
     const last=points.values().next().value;
     last.px=last.x;last.py=last.y;moved=false;
   }
   release?.(e.pointerId);
   if(e.type!=='pointerup'||moved||multi||points.size)return;
   // The pad of a finger can roll between contact and lift. Select the
   // point the visitor first touched, including a moving marker.
   if(Math.hypot(e.clientX-p.px,e.clientY-p.py)>p.r)return;
   pick(p.px,p.py,p.touch?p.r:0,p.pin);
 }
 function clear(){
   const ids=[...points.keys()];points.clear();moved=multi=false;
   for(const id of ids)release?.(id);
 }
 return {start,move,end,clear};
}

// Distance from a finger to a projected body axis, including the tips.
export function axisDistance(x,y,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);
}

export function beeTarget(x,y,bees,reach,challenge){
 let best=-1,score=Infinity;
 for(let i=0;i<bees.length;i++){
   const {a,b,r}=bees[i],d=axisDistance(x,y,a,b);
   // In Find the queen the only targets are bees. In the other view
   // leave space around each silhouette for the neighboring cells.
   const extra=challenge?Math.max(8,reach*1.35):reach?Math.min(8,reach*.62):3;
   if(d>r+extra)continue;
   const s=(d-r)*.86+Math.hypot(x-(a.x+b.x)/2,y-(a.y+b.y)/2)*.14;
   if(s<score){best=i;score=s;}
 }
 return best;
}

// Empty corners of a textured wing shouldn't intercept a tap on a leg.
// Sample its opacity from one small cached mask per source image.
const masks=new WeakMap();
export function wingCovers(hit){
 const img=hit.object.material?.map?.image;
 if(!img||!hit.uv||!img.getContext)return true;
 let mask=masks.get(img);
 if(!mask){
   const c=document.createElement('canvas');
   c.width=192;c.height=80;
   const g=c.getContext('2d');
   g.drawImage(img,0,0,c.width,c.height);
   mask=g.getImageData(0,0,c.width,c.height)?.data;
   if(!mask)return true;
   masks.set(img,mask);
 }
 const x=Math.max(0,Math.min(191,Math.floor(hit.uv.x*192)));
 const y=Math.max(0,Math.min(79,Math.floor((1-hit.uv.y)*80)));
 return mask[(x+y*192)*4+3]>=22;
}

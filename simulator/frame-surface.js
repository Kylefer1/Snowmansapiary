// Working area inside the timber, in illustrative mm. Box depths follow
// the three profiles in SOURCES.md. These drawings are not cutting plans.
import {combArt,sheet} from '../hive-art.js';
import {clamp} from './core.js?v=1-24-0';

export const profileMM={
  deep:{height:202,box:244},
  medium:{height:130,box:168},
  shallow:{height:105,box:144}
};
export const fieldWidth=425,pitchMM=5.3;
export const shapeKey=(h,layer)=>layer==='super'?h.parts.super?.depth==='shallow'?'shallow':'medium':'deep';
const dy=pitchMM*Math.sqrt(3)/2;
export const sceneWidth=3.59,frameMM=sceneWidth/fieldWidth;
const kinds=6,variants=12,size=46;
let atlas=null;

// Cache small wax samples from the site's existing illustrated comb.
// A deep face has more rows, never stretched cells or enlarged bees.
function waxTiles(){
  const image=sheet(size*variants,size*kinds),c=image.getContext('2d');
  const sample=combArt((u,v,row,col)=>Math.abs(col+row)%kinds),used=Array(kinds).fill(0);
  for(const {u,v,what} of sample.spots){
    if(u<.04||u>.96||v<.04||v>.96||used[what]>=variants)continue;
    const x=size*(used[what]+.5),y=size*(what+.5);used[what]++;
    c.save();c.beginPath();
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3;
      c.lineTo(x+21.12*Math.cos(a),y+21.12*Math.sin(a));
    }
    c.closePath();c.clip();
    c.drawImage(sample.canvas,x-u*sample.canvas.width,y-v*sample.canvas.height);
    c.restore();
  }
  return image;
}
export function cellGrid(profile,field){
  const height=profileMM[profile].height,spots=[],grid=[];
  const rows=Math.floor(height/dy),cols=Math.floor(fieldWidth/pitchMM+.5);
  const left=(fieldWidth-(cols-.5)*pitchMM)/2,top=(height-(rows-1)*dy)/2;
  for(let row=0;row<rows;row++){
    for(let col=0;col<cols;col++){
      const u=(left+pitchMM*(col+.5*(row&1)))/fieldWidth,v=(top+row*dy)/height;
      const what=field(u,v,row,col);
      const spot={u,v,what};
      grid.push(spot);
      if(what>=0)spots.push(spot);
    }
  }
  return {grid,spots,height,rows,cols,left,top};
}
export function readCell(comb,u,v){
  if(u<0||v<0||u>1||v>1)return null;
  const {grid,rows,cols,height,left,top}=comb;
  let best=null,distance=Infinity;
  // A hexagon's nearest centre can be in the adjacent staggered row.
  const near=Math.round((v*height-top)/dy);
  for(let row=Math.max(0,near-1);row<=Math.min(rows-1,near+1);row++){
    const col=clamp(Math.round((u*fieldWidth-left)/pitchMM-.5*(row&1)),0,cols-1);
    const spot=grid[row*cols+col];
    const d=((spot.u-u)*fieldWidth)**2+((spot.v-v)*height)**2;
    if(d<distance){best=spot.what;distance=d}
  }
  return best;
}
export function drawComb(comb,part,pixel=4){
  const w=fieldWidth*pixel,h=comb.height*pixel;
  const canvas=sheet(w,h),c=canvas.getContext('2d');
  const width=size*pitchMM*pixel/(Math.sqrt(3)*21);
  const guide=part.foundation==='guide',base=c.createLinearGradient(0,0,w,h);
  base.addColorStop(0,guide?'#24443e':'#f2d177');
  base.addColorStop(1,guide?'#15342f':'#bd8138');
  c.fillStyle=base;c.fillRect(0,0,w,h);
  if(part.foundation==='reinforced'){
    c.fillStyle='#6c5a4696';for(let y=16*pixel;y<h;y+=31.25*pixel)c.fillRect(0,y,w,.75*pixel);
  }
  atlas??=waxTiles();
  for(let i=0;i<comb.spots.length;i++){
    const {u,v,what}=comb.spots[i],id=(i*31+Math.floor(u*997)+Math.round(v*1021))%variants;
    c.drawImage(atlas,id*size,what*size,size,size,u*w-width/2,v*h-width/2,width,width);
  }
  // Repeated modeled brood occupancy shades the older central wax.
  // The tint cannot establish age, brood health or contamination.
  if(part.service){
    const tone=c.createRadialGradient(w*.50,h*.53,0,w*.5,h*.53,w*.44);
    tone.addColorStop(0,'rgba(83,31,13,'+Math.min(.36,part.service*.0018)+')');
    tone.addColorStop(1,'rgba(83,31,13,0)');
    c.fillStyle=tone;c.fillRect(0,0,w,h);
  }
  if(part.edgeWear>=35){
    c.fillStyle='#58311c';
    const end=h*.44,span=part.edgeWear/100*w*.044;
    c.beginPath();c.moveTo(0,end-span);c.lineTo(span*.5,end-span*.28);
    c.lineTo(span*.3,end);c.lineTo(span,end+span*.32);c.lineTo(0,end+span*.72);
    c.closePath();c.fill();
  }
  return {...comb,canvas};
}

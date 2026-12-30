// Original lateral diagrams in the same nominal mm as the reference models.
// Side views turn in their own plane. Each landmark has a diagram anchor.
const locations={
  worker:[[-4.33,.76],[-7.2,2.52],[2.32,3.11],[3.22,-2.37],[-1.14,1.78],[5.24,.18]],
  wasp:[[-5.23,.37],[.19,.1],[.8,3.5],[3.44,.22],[1.92,-3.08]],
  ant:[[2.04,.71],[-.27,.07],[.58,-.36],[-1.37,.18]]
};
export function diagramView(w,b,s,view){
  const unit=b/view.span,rot=s.yaw+.23+(s.pitch-.34)*.5;
  const [cx,cy]=locations[s.study][s.part]||[0,0];
  const anchors=locations[s.study].map(([x,y])=>({
    x:w/2+unit*((x-cx)*Math.cos(rot)+(y-cy)*Math.sin(rot)),
    y:b/2+unit*((x-cx)*Math.sin(rot)-(y-cy)*Math.cos(rot))
  }));
  return {...view,unit,rot,cx,cy,anchors};
}
export function drawDiagram(c,w,b,s,v){
  const bg=c.createRadialGradient(w*.49,b*.36,1,w*.5,b*.5,w*.74);
  bg.addColorStop(0,'#a08850');bg.addColorStop(1,'#143d39');
  c.fillStyle=bg;c.fillRect(0,0,w,b);
  c.save();c.translate(w/2,b/2);c.rotate(v.rot);c.scale(v.unit,-v.unit);c.translate(-v.cx,-v.cy);
  c.lineCap='round';c.lineJoin='round';
  const black='#1a1515',chestnut='#382419',gold='#ffc136',cream='#fce6b1',ochre='#c37834';
  function dot(x,y,w,h,fill,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,2*Math.PI);c.fillStyle=fill;c.fill();
  }
  function stroke(color,width,x,y,...rest){
    c.beginPath();c.moveTo(x,y);
    for(let k=0;k<rest.length;k+=2)c.lineTo(rest[k],rest[k+1]);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function wing(x,y,a,b){
    c.save();c.translate(x,y);c.rotate(a);c.scale(b,b);
    dot(3.8,0,4,1.07,'#fffbe3aa');
    c.lineWidth=.069;c.strokeStyle='#56432f';c.stroke();
    stroke('#74522bc4',.061,.1,0,3,.56,6.4,.44,7.68,.11);
    stroke('#74522bd4',.06,.22,-.14,2.4,0,4,-.48,5.7,-.18,6.4,.44);
    stroke('#74522bc4',.06,2.4,0,3,.56,4.91,.52,5.7,-.18,6.8,-.61);
    stroke('#74522bc4',.06,4,-.48,4.2,-1.04);c.restore();
  }
  if(s.study==='ant'){
    for(const d of [-1,1]){
      for(let j=0;j<3;j++){
        const x=(j-1)*.86+.34;
        stroke(d===1?black:'#54351f',.082,.28,-.08,x+.18*d,-.08+d*.16,x+(j-1)*.32+d*.29,-.91);
      }
      stroke(black,.074,1.61,.28,2.04,.71+d*.09,2.55,.46+d*.14);
    }
    dot(-1.22,0,.86,.68,chestnut);dot(-1.39,.24,.56,.26,'#5c3620');
    dot(-.27,-.04,.37,.29,black);dot(-.27,.1,.22,.18,chestnut);
    dot(.39,.02,.69,.41,chestnut);dot(.25,.16,.4,.15,'#69442c');
    dot(1.36,.04,.6,.55,chestnut);dot(1.53,.14,.13,.18,black);dot(1.48,.21,.048,.052,'#ddcbb6');
    stroke(black,.075,1.78,-.1,2,-.22,2.02,-.38);
  }else{
    const bee=s.study==='worker';
    for(const d of [-1,1]){
      for(let j=0;j<3;j++){
        if(bee&&j===2&&d===1)continue;
        const x=-3.34+j*1.57;
        stroke(d>0?black:'#493220',.34,x,-.45,x+.86*(j-1),-1.34,x+2.71+(j-2)*1.42+d*.35,-3.59,
          x+3.72+(j-2)*1.65+d*.46,-4.03);
        if(!bee)stroke(gold,.25,x+.86*(j-1),-1.34,x+2.71+(j-2)*1.42+d*.35,-3.59);
      }
      stroke(black,.14,-5.33,.54,-7.2,2.24+d*.29,-8.54,1.79+d*.34);
    }
    dot(2.16,0,3,.57,black);dot(3.49,0,3.24,1.85,bee?ochre:gold,-.12);
    c.save();c.clip();
    for(let j=0;j<6;j++){
      const x=.52+j*1.12;
      c.beginPath();c.moveTo(x,2.3);c.quadraticCurveTo(x+1.62,0,x-.12,-2.4);
      c.lineWidth=bee ? .65 : .41;c.strokeStyle=bee?chestnut:black;c.stroke();
      if(bee){
        c.beginPath();c.moveTo(x+.35,2.3);c.quadraticCurveTo(x+1.91,0,x+.19,-2.4);
        c.lineWidth=.14;c.strokeStyle=cream;c.stroke();
      }
    }
    c.restore();
    dot(-1.95,.07,bee?2.59:2.16,1.95,bee?'#8c5629':black);
    if(bee){
      for(let j=0;j<147;j++){
        const a=j*2.4,r=.95*Math.sqrt(j/147),x=-1.95+Math.cos(a)*2.7*r,y=.07+Math.sin(a)*2.1*r;
        stroke(j%4?'#ecc56b95':'#603412',.086,x,y,x+.26,y+.28);
      }
      stroke(black,.4,-.71,-.54,1.94,-1.74,3.38,-2.7,4.58,-3.67);
      dot(3.22,-2.37,1.05,.82,'#f18719',-.34);dot(3.3,-2.14,.68,.41,gold,-.34);
    }else{
      dot(-3.1,1.11,.39,.62,gold,.19);dot(-1.24,1.17,.77,.44,gold,-.22);
      dot(-2.11,-.61,.92,.43,gold,.34);
    }
    dot(-4.87,0,1.57,1.74,bee?chestnut:gold);
    dot(-6.05,-1.24,.61,.48,black);dot(bee?-4.44:-5.12,.21,1.01,1.23,black,-.48);
    dot(bee?-4.72:-5.35,.74,.38,.2,'#807465',.61);
    wing(-1.75,1.01,.18,.88);wing(-2.31,1.45,bee ? .26 : .58,1.07);
  }
  c.restore();
}

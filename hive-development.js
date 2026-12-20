/* A side cut through a single worker cell, with the opening at the right. */
import {clamp, mix} from './hive-art.js';
export function larvaPose(day,t){
  const growth=clamp((day-3)/5,0,1),straight=clamp((day-8)/3,0,1);
  const a=2.74+5.08*t,r=.125+.446*growth;
  return {
    x:mix(-1.68+.47*growth+Math.cos(a)*r,-1.71+t*2.82,straight),
    y:mix(Math.sin(a)*r-.28*(1-growth),-.14+.105*Math.cos(t*5.6),straight),
    r:(.045+.197*growth+.2*straight)*Math.pow(Math.max(0,Math.sin(t*Math.PI)),.3)*(.955+.045*Math.cos(t*72))
  };
}
export function drawLife(g,day){
 const oval=(x,y,rx,ry,c,r=0)=>{
   g.beginPath();g.ellipse(x,y,rx,ry,r,0,2*Math.PI);g.fillStyle=c;g.fill();
 };
 const wall=g.createLinearGradient(0,-104,0,104);
 for(const [i,c] of ['#fff1af','#d69735','#8e4e13','#633412','#723914','#cd7820','#f8cc62'].entries())wall.addColorStop(i/6,c);
 g.fillStyle=wall;g.beginPath();g.moveTo(-214,-104);g.lineTo(157,-104);g.lineTo(157,104);g.lineTo(-214,104);g.lineTo(-234,0);g.closePath();g.fill();
 for(const y of [-104,104]){
   g.fillStyle='#ffdb79';g.fillRect(-216,y-6,384,10);
 }
 g.strokeStyle='#ffcd66';g.lineWidth=10;g.beginPath();g.moveTo(-214,-104);g.lineTo(-235,0);g.lineTo(-214,104);g.stroke();
 if(day<4){
   oval(-185,day*8,32,8,'#fff6de',day*.22);
 }else if(day<12){
   for(let i=0;i<84;i++){
     const {x,y,r}=larvaPose(day,i/83);
     oval(x*100,y*100,r*100,r*100,i%7<1?'#dbb183':'#fff1d6');
     if(i%7===4)oval(x*100,y*100-r*55,r*54,r*30,'#fffaf0');
   }
 }else{
   g.save();g.translate(day===21?124:-17,0);g.scale(.88,.88);
   const brown=day>=18,body=brown?'#73451e':'#ffedd2';
   oval(-77,0,104,55,body);
   for(let i=0;i<6;i++)oval(-136+i*23,0,19,47+7*Math.sin(i/6*Math.PI),brown?'#be8c4b':'#f1dab1');
   oval(43,0,63,59,body);oval(129,5,44,46,body);
   oval(143,-3,24,32,day<14?'#d4b997':day<17?'#a56375':'#201415');
   g.strokeStyle=brown?'#413121':'#dcc396';g.lineCap='round';g.lineWidth=6;
   for(const y of [-1,1]){g.beginPath();g.moveTo(149,0);g.lineTo(174,y*26);g.lineTo(184,y*43);g.stroke();}
   for(let j=0;j<3;j++){g.beginPath();g.moveTo(65-j*22,15);g.lineTo(56-j*32,44);g.lineTo(-17-j*38,53);g.stroke();}
   oval(-29,-29,105,23,'#fff2ce9e',.12);
   g.restore();
 }
 if(day>=9){
   g.fillStyle='#d19243';
   if(day<21){g.fillRect(152,-104,21,208);oval(171,0,12,102,'#ecb363');}
   else{g.fillRect(152,-104,21,29);g.fillRect(152,75,21,29);}
 }
}

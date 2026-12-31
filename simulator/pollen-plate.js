// A lateral drawing of the near legs. All positions, the pellet fall
// and the scale bar come from the same pose as the rotatable study.
import {top,hinge,heel,footTip,cellCenter,cellRadius,lip,bodyUnit,anchor,positions,bringIn} from './pellet-poses.js?v=1-23-3';
const tau=2*Math.PI;
const size=t=>t===-1?273:t===-2?232:153;
export const pollenScale=t=>size(t)/bodyUnit;
export function pollenPlate(c,t){
  const target=anchor(t),state=positions(t),packed=t>=0,inner=t===-1;
  const unit=size(t);
  const map=p=>{
    const [x,y]=packed?bringIn(p):p;
    return [(inner?-1:1)*(x-target[0])*unit,(target[1]-y)*unit];
  };
  function stroke(a,b,width,color){
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function oval([x,y],w,h,tone,a=0,rim=''){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=tone;c.fill();
    if(rim){c.strokeStyle=rim;c.lineWidth=1.3;c.stroke()}
  }
  function joint(a,b,width){
    const x=map(a),y=map(b);
    stroke(x,y,unit*width,'#281b17');
    stroke(x,y,unit*width*.76,'#643823');
    stroke([x[0],x[1]-width*unit*.21],[y[0],y[1]-width*unit*.21],width*unit*.13,'#a57144');
    oval(x,width*unit*.43,width*unit*.39,'#8e5730',0,'#3e2116');
  }
  function face(p1,p2,fn){
    const [x,y]=map(p1),[u,v]=map(p2);
    c.save();c.translate(x,y);
    c.rotate(Math.atan2(v-y,u-x)-Math.PI/2);
    c.scale(unit,Math.hypot(v-y,u-x));
    fn();c.restore();
  }
  c.save();c.lineCap='round';
  if(packed){
    const x=(cellCenter-target[0])*unit,y=(target[1]-lip)*unit,w=unit*cellRadius*.866;
    const wax=c.createLinearGradient(x-w,y,x+w,y);
    wax.addColorStop(0,'#db993d');wax.addColorStop(.25,'#ac6420');
    wax.addColorStop(.5,'#e19032');wax.addColorStop(.75,'#ad651d');wax.addColorStop(1,'#ffc660');
    c.fillStyle=wax;c.fillRect(x-w,y,2*w,unit*.86);
    stroke([x-w,y],[x+w,y],6,'#ffd88b');
    for(const side of [-1,1]){
      stroke([x+side*w,y],[x+side*w,y+.86*unit],4.5,'#ebac49');
      stroke([x+side*w*.48,y],[x+side*w*.48,y+.86*unit],2,'#9c6128');
    }
  }
  joint([.196,-.446,.49],top,.175);
  joint(heel,footTip,.059);
  face(heel,footTip,()=>{
    for(let i=0;i<4;i++)oval([0,.16+.22*i],.037,.104,i%2?'#562e1a':'#7f4528');
    for(const side of [-1,1])stroke([0,.99],[.044*side,1.19],.022,'#201617');
  });
  face(hinge,heel,()=>{
    oval([0,.51],.148,.53,'#291913');oval([0,.49],.13,.48,inner?'#754524':'#62331c');
    if(inner){
      for(let i=0;i<10;i++){
        const y=.128+.077*i;
        for(let j=-7;j<=7;j++){
          const x=j*.015*(1-.48*(1-4*y*(1-y)));
          stroke([x,y],[x+.017,y+.055],.007,(i+j)%3?'#e3af5c':'#ffe1a8');
        }
      }
      oval([.065,.028],.066,.084,'#cf8442');
    }
  });
  oval(map(hinge),.054*unit,.067*unit,'#935732');
  face(top,hinge,()=>{
    const grad=c.createLinearGradient(-.14,0,.14,.02);
    grad.addColorStop(0,'#27190f');grad.addColorStop(.37,'#724424');grad.addColorStop(.97,'#2d1910');
    c.beginPath();c.moveTo(-.046,.015);c.bezierCurveTo(-.069,.09,-.238,.747,-.133,.916);
    c.quadraticCurveTo(.017,1.057,.137,.919);c.bezierCurveTo(.222,.729,.074,.045,.04,.014);
    c.closePath();c.fillStyle=grad;c.fill();c.lineWidth=.012;c.strokeStyle='#251814';c.stroke();
    for(const sign of [-1,1]){
      for(let i=0;i<40;i++){
        const a=.11+.795*i/40;
        const x=sign*(.042+.124*Math.sin(1.94*a));
        c.beginPath();c.moveTo(x,a);
        c.quadraticCurveTo(x+sign*.063,a+.049,x+sign*(inner?.064:-.062),a+.084);
        c.strokeStyle=i%3===0?'#995818':'#ffd47c';c.lineWidth=.004;c.stroke();
      }
    }
    if(inner)for(let i=-6;i<=6;i++)stroke([i*.016,.941],[i*.015-.019,1.048],.009,'#311e17');
    else stroke([.001,.881],[.025,.759],.011,'#fbc873');
  });
  if(packed){
    const [x,y]=map(state.pellet),w=.209*unit,h=.322*unit;
    c.save();c.translate(x,y);c.rotate(-.474+.17*state.angle);
    const skin=c.createRadialGradient(-w*.38,-h*.31,w*.22,0,0,h);
    skin.addColorStop(0,'#ffd046');skin.addColorStop(.73,'#e69013');skin.addColorStop(1,'#b75b0c');
    oval([0,0],w,h,skin,0,'#9a4915');
    for(let i=0;i<245;i++){
      const a=i*2.4,r=Math.sqrt(i/245);
      oval([w*r*Math.sin(a),h*r*Math.cos(a)],.9+(i%7)*.14,1.27,i%3?'#ffe397':'#a94f0a');
    }
    c.restore();
    for(let i=0;i<4;i++)joint(state.middle[i],state.middle[i+1],[.141,.108,.084,.053][i]);
    oval(map(state.middle[4]),4,4,'#422a1b');
  }
  c.restore();
}

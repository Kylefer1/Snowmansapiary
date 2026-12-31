// Original field sketches for paired teaching cases. All numbers in these
// drawings are illustrative. A case is never generated from a hidden hive.
import {example} from './queen-art.js?v=1-23-4';
const colors=['#f0b24b','#fbdda1','#825024','#f9f2d8','#416e5a','#163f3a','#6ac6af','#192922'];
const [amber,glow,wood,cream,sage,pine,mint,ink]=colors;
const n=(length,fn)=>Array.from({length},(_,i)=>fn(i)).join('');
const fmt=x=>typeof x==='number'?Math.round(x*10)/10:x;
const P=(d,fill,edge='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L=(d,edge=cream,w=2)=>P(d,'none',edge,w);
const E=(x,y,rx,ry,c,a=0)=>`<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${c}" transform="rotate(${a} ${fmt(x)} ${fmt(y)})"/>`;
const B=(x,y,w,h,c,r=4)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" rx="${r}" fill="${c}"/>`;
const group=(x,y,shape,scale=1,angle=0)=>`<g transform="translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(angle)}) scale(${scale})">${shape}</g>`;
const use=(id,x,y,size=1,a=0)=>group(x,y,`<use href="#book-${id}"/>`,size,a);
const symbol=(id,shape)=>`<g id="book-${id}">${shape}</g>`;
const silk='#dfeee3';
function insect(fly=false,returning=false){
  const half=flip=>group(0,0,
    L('M12 -2L25 -10L41 -8 M2 -4L3 -21L15 -32 '+(returning?'':'M-1 -8L-22 -25L-40 -23')+'M27 -3L40 -13L52 -8',ink,2.4)+
    (fly?'':E(-25,-22,24,8,'#cbf6ef9c',29))+
    P('M5 -4C-8 -27 -32 -48 -47 -35Q-53 -13 0 -2Z','#d8eee8c9','#fffde6',1.2)+
    L('M0 -5L-20 -18L-40 -32 M-20 -18L-37 -20M-24 -21L-23 -31L-9 -21L-15 -14','#685e4999',1.2),
    flip?'1 -1':1);
  const abdomen=fly?E(-20,0,22,14,'#3a706e')+L('M-21 -10Q-27 0 -21 10',ink,3):
    P('M-5 -12Q-25 -27 -56 -1Q-26 26 -5 12Z','url(#book-wax-color)',ink,1.5)+
    L('M-18 -14Q-26 -1 -18 14M-31 -12Q-38 0 -31 12M-43 -7Q-48 0 -43 7',ink,5.3);
  return abdomen+half(false)+half(true)+E(2,0,16,15,fly?pine:'url(#book-fur)')+
    n(24,i=>L('M'+(-8+i%8*3)+' '+(-9+Math.floor(i/8)*7)+'l-2 3','#fae3a26b',1.3))+
    E(24,0,12,13,ink)+n(2,i=>E(24,(i?1:-1)*8,9,fly?8:5,fly?'#8c4835':'#101d1e')+E(26,(i?1:-1)*8,3.5,1.8,'#cedad093'));
}
const comb=mode=>n(9,j=>n(18,i=>{
  const x=i*26+(j%2)*13,y=j*22;
  const t=(i*43+j*29+3*i*j)%49;
  const near=(x-205)**2+2.4*(y-93)**2<29000;
  let id=t%8===0?'pale':'wax';
  if(mode==='brood')id=!near?'pale':Math.hypot(x-210,y-87)<58?'open':'wax';
  if(mode==='spots')id=t>24||!near?'open':'wax';
  if(mode==='wet'||mode==='empty')id=t>31?'wax':'open';
  if(mode==='drawn')id='open';
  if(mode==='blank')id='base';
  if(mode==='far'||mode==='near')id=x>(mode==='near'?192:340)?'pale':'open';
  const item=use(id,x,y);
  if(mode==='brood'&&near&&id==='open'&&t<15)return item+group(x,y,L('M-6 1Q-5 -6 4 -5Q10 6 -1 6',cream,5));
  return item;
}));
function defs(){
  const grad=(name,colors)=>`<radialGradient id="book-${name}" cx=".36" cy=".29" r=".85">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  const cell=(id,fill,stroke)=>symbol(id,P('M0 -14.8L12.9 -7.4V7.4L0 14.8L-12.9 7.4V-7.4Z',fill,stroke,1.65)+
    L('M-10 -4L0 -10L8 -6','#fff6c64a',1.8));
  return '<defs>'+grad('wax-color',[glow,'#deb253','#a36328'])+grad('fur',['#ffd478','#b67630','#472712'])+
    grad('air',['#4f7962','#285249','#122f2c'])+grad('body',['#696853','#3d3c2e','#192724'])+
    grad('drop',['#fffdeb','#9cecf8','#4189a2'])+grad('mite-color',['#e7885b','#a93e27','#662315'])+
    symbol('bee',insect())+symbol('fly',insect(true))+
    cell('pale','#f9e2ab','#c9954c')+cell('wax','url(#book-wax-color)','#bb7734')+cell('open','#4b2b17','#d7923c')+
    cell('base','#e7ac4a','#f5cf77')+symbol('jar',jar())+
    symbol('drip',P('M0 -15C-4 -6 -10 -1 -9 5A9 9 0 1 0 9 5C10 -1 3 -6 0 -15','url(#book-drop)'))+
    symbol('mite',n(8,i=>group(0,0,L('M2 0Q8 3 16 -1','#612417',1.3),1,25+i*43))+E(0,0,14,9,'url(#book-mite-color)')+E(-3,-4,5,2,'#ffd7a794')+L('M-11 4Q1 9 11 2','#662315'))+
    '</defs>';
}
function cluster(x,y,size=1){
  return group(x,y,E(0,0,58,46,'#513217')+n(92,i=>{
    const t=i*2.4,r=Math.sqrt(i)*6.3,dx=r*Math.sin(t),dy=.76*r*Math.cos(t);
    return E(dx,dy,6.4,4.4,i%5===1?'#d28738':i%2?'#a3652a':'#644423',i*41%180)+
      E(dx+1,dy-1,1.7,1.9,i%7?ink:amber);
  })+n(6,i=>use('bee',-39+i*13,i%2?11:-17,.21,i*163)),size);
}
function jar(){
  return B(-20,-23,40,54,'#cbd6c7',10)+B(-17,-18,34,46,'url(#book-wax-color)',8)+B(-18,-29,36,11,ink)+B(-16,-27,32,2,wood)+
    B(-18,-6,36,19,cream,2)+P('M-6 4L0 -2L6 4L0 10Z',sage)+L('M-13 -13v31','#fffbea7d',2);
}
function studies(key,b){
  if(key==='grain'){
    const old=!b,back=old?'#632f1b':'#d7a55b',light=old?'#c98c42':'#ffe59c';
    const cells=n(108,i=>{
      const x=i%18,y=Math.floor(i/18);
      const sealed=old&&Math.hypot((x-8.4)/1.8,y-3)<2.3&&i%5!==1;
      return group(66+x*17+(y%2)*8.5,56+y*15,
        P('M0 -10l8.6 5v10L0 10l-8.6 -5v-10Z',sealed?'#c58338':back,light,1.15)+
        (sealed?L('M-5 1q1 -6 6 -6',glow,1.6):L('M-5 2v-5l5 -3',old?'#894323':'#ebc172',2)));
    });
    const split=b?L('M377 28l-9 19 8 8-12 17 9 3-4 11',ink,4):'';
    return B(0,0,440,192,'#285451',0)+B(32,41,378,130,'#102924')+
      B(44,34,348,117,'#be7942')+B(55,45,325,102,back)+cells+
      B(35,24,368,17,'#f0c382')+B(22,21,394,11,'#ffdd9c')+B(45,142,348,13,'#e1a05c')+
      B(41,38,15,110,'#f2b461')+B(373,38,16,110,'#f2b461')+split+
      E(49,41,2,2,ink)+E(382,41,2,2,ink)+use('bee',130,87,.57,-53)+
      use('bee',277,70,.5,29)+use('bee',249,113,.46,154);
  }
  if(key==='overnight'){
    const sky=b?'#734c60':'#22485b';
    const stars=n(24,i=>E(8+((i*89)%422),8+(i*i*13)%88,1.25,1.25,cream));
    const cells=n(48,i=>{
      const hot=b?i%6!==0:i%6===3&&i<24;
      return group(125+i%12*17+(i%24>11?8:0),83+Math.floor(i/12)*14,
        P('M0 -9l8 4v10l-8 4 -8 -4v-10Z',hot?'#ee9248':'#528a99',hot?glow:'#bae6db',1));
    });
    const plume=n(b?2:6,i=>group(140+30*i,21,L('M0 30Q-8 20 0 14T0 0M-5 4L0 0l5 5',b?glow:mint,2)));
    return B(0,0,440,192,sky,0)+stars+E(54,45,24,24,cream)+E(65,36,23,22,sky)+
      P('M0 141Q200 103 440 149V192H0Z',pine)+B(98,62,245,91,'#a97942')+
      B(112,70,218,71,ink)+cells+B(84,54,272,11,glow)+B(87,151,267,10,sage)+
      B(110,161,10,25,wood)+B(319,161,10,25,wood)+plume+use('bee',206,101,.58,-32)+use('bee',247,117,.5,22);
  }
  if(key==='terms'){
    const blue='#245e68',rust='#ad4c29';
    const y=n=>132-n*.34;
    const dot=(x,v,c)=>E(x,y(v),6,6,c)+E(x,y(v),2,2,cream);
    const mark=(x,v,c,t)=>dot(x,v,c)+`<text x="${x}" y="${y(v)+(v<0?23:-12)}" text-anchor="middle" font-size="15" font-weight="700" fill="${c}">${t}</text>`;
    const route=b?'H152V145.6H360V84.4':'H136V40.2H152V84.4';
    const line=b?rust:blue;
    return B(0,0,440,192,'#efe4c9')+B(12,9,416,174,'#fffaf0',8)+
      B(30,132,380,41,'#fbe7d8',2)+n(22,i=>L('M'+(40+i*17)+' 23v143','#efe7d5',1))+
      L('M30 132H410',ink,1.4)+L('M40 101.4'+route+'H399',line,4)+
      mark(48,90,blue,'$90')+(b?mark(152,-40,rust,'−$40'):mark(136,270,blue,'$270'))+
      mark(391,140,blue,'$140')+group(278,53,use('bee',0,0,.45,-16));
  }
  if(key==='history'){
    if(!b){
      const frame=n(9,j=>n(18,i=>use((i*11+j*13)%7?'open':'wax',i*26+(j%2)*13,j*22)));
      const tunnels=n(12,i=>group(i*2,11+i*5,L('M-50 16Q100 -21 139 64T330 96Q372 110 457 58',silk,i%4===0?2.8:1.2),1,i%4-2));
      const larvae=group(141,90,n(11,i=>E(i*7,-Math.sin(i/3)*10,i===10?6:7,i===10?5:10,i===10?wood:i%2?glow:cream)),1.15,19);
      return frame+tunnels+larvae+group(0,0,L('M-5 185L452 185','#ad6f3b',24));
    }
    const boards=B(0,0,445,160,'#935931')+B(0,18,438,85,'#c89150')+
      n(6,i=>L('M0 '+(23+i*14)+'Q180 '+(14+i*13)+' 450 '+(26+i*14),'#b5783b',1.8))+
      P('M0 43L123 51 210 37 296 48 355 26 357 33 308 60 216 49 120 55 0 45Z',ink)+
      B(85,100,271,24,ink,2)+P('M0 126H438L444 168H-8Z','#bc7b40')+
      n(61,i=>group(29+i*31%365,131+(i*17%33),P('M-2 -2L5 0 1 3 -2 1Z',i%2?glow:cream),.45+(i%4)*.24,i*23));
    return boards+use('bee',163,39,.78,31)+use('bee',256,52,.89,196)+
      use('bee',72,121,.77,18)+use('bee',111,137,.64,187)+use('bee',361,111,.72,205);
  }
  if(key==='nutrition'){
    if(!b){
      const patch=n(9,j=>n(18,i=>{
        const x=i*26+(j%2)*13,y=j*22;
        const r=Math.hypot(x-218,(y-121)*1.68)+8*Math.sin(i*43+j*29);
        if(r>163)return use('pale',x,y);
        if(r>130)return use('open',x,y)+((i+j)%5?
          group(x,y,E(0,1,10.9,10.6,(j+i)%2?'#d17425':'#efac2d')+
            n(15,k=>E((k*7%13)-5,(k*9%11)-5,1.4,1,[glow,wood,amber][k%3]))):'');
        if(r>92)return use('wax',x,y);
        return use('open',x,y)+group(x,y,L('M6 -3C4-11-8-9-8 0S2 10 6 4L4 1',cream,5.8),.6+(i*37+j*73)%29/90,22*i);
      }));
      return patch+use('bee',77,137,1.02,-24)+use('bee',320,119,.89,153);
    }
    const rails=n(4,i=>group(0,i*54-12,B(0,0,440,44,'#bc8047',1)+
        n(6,j=>L('M-2 '+(6+j*6)+'q122 -9 221 -2t231 1',j%3?'#d39452':'#996033',1.4))));
    const paper=P('M89 38L292 23 347 42 362 151 151 167 79 120Z','#ffedbd','#8e613d',2)+
      P('M79 120L149 127 151 167Z','#e7c58c')+L('M88 42L148 62 345 43M149 62L149 126','#cea771',2)+
      n(27,i=>E(98+i*83%218,48+i*47%74,1+i%3,2,i%2?amber:wood));
    return rails+paper+use('bee',281,95,1.15,165)+use('bee',97,126,.98,-45)+use('bee',377,42,.76,78);
  }
  if(key==='pollen'){
    if(!b){
      const groupAt=(i)=>{
        const loaded=i===0||i===2;
        const w=group(0,3,insect(false,true),1,-90);
        const legs=n(2,j=>group(0,0,
          L('M7 2L27 11 20 29 36 45',ink,5)+L('M7 1L27 10 20 29 36 45',wood,2.3)+
          P('M27 8Q32 20 19 34Q12 31 24 10Z',ink,wood)+
          (loaded?E(25,22,9,14,'#faa414',24)+E(23,18,4,7,'#ffd34c',32)+
            L('M20 23L22 25M27 27L28 25M23 13L25 14',cream,1.5):''),j?'1 1':'-1 1'));
        const leaves=i===1?P('M-55 1Q-12 -15 53 27Q6 65 -55 1',pine,sage,2)+
          L('M-57 4Q-13 20 42 26M-5 18L-22 5M-12 17L-32 25',mint,1.6):'';
        return group(64+i*104,90+(i%2?8:-13),w+legs+leaves,.96);
      };
      return B(0,0,440,24,wood,0)+B(0,18,440,9,glow,0)+B(24,22,392,9,pine,4)+
        n(4,groupAt)+L('M25 166H415',glow,2)+n(4,i=>E(64+i*104,166,5,5,i===1?mint:cream));
    }
    return B(0,0,440,192,pine,0)+
      n(3,i=>group(85+i*132,128,
        P('M-64 -20Q-62 43 0 57Q62 44 64 -20L59 -20Q51 33 0 44Q-55 32 -59 -20Z',glow,wood,1.8)+
        P('M-59 -19Q-50 39 0 44Q51 34 59 -19Z','#975323')+
        (i!==1?E(0,22,36,10,'#cf7220')+E(8,19,28,8,amber):'')))+
      group(235,39,
        E(-52,-54,63,39,ink,7)+L('M-66 -22Q-48 -14 -40 -74',amber,11)+
        L('M-12 -9L-51 10 -16 41 21 52 32 68',wood,10)+
        L('M-15 -9L-53 10 -14 42 21 53 32 68',ink,5)+
        E(-36,29,9,24,ink,-42)+E(-2,49,8,18,wood,-65)+
        n(9,i=>L('M'+(-48+i*3)+' '+(15+i*3)+'l-7 6',glow,1.3))+
        L('M-111 -3L-92 24 -67 33 -54 47',ink,6)+
        L('M-111 -3L-92 24 -67 33 -54 47',wood,3))+
      E(191,126,14,23,'#ed9924',-31)+E(188,119,8,12,'#ffc953',-38)+
      n(24,i=>E(191+Math.sin(i*2.3)*10,126+Math.cos(i*1.8)*13,1.2,1.4,i%2?cream:wood))+
      L('M221 99Q232 125 219 144M216 134L218 146 230 142',cream,2.2)+
      group(349,80,use('bee',0,0,.94,92)+L('M-23 35L-29 46M-7 32L2 45',ink,4),.97);
  }
  if(key==='protection'){
    const top=B(0,130,440,62,'#9a522a')+n(6,i=>B(7+i*76,125,66,70,'#693319')+B(9+i*76,131,59,62,glow));
    if(!b){
      const cuff=B(-40,-76,78,84,'#fbeba0')+B(-42,-6,82,13,wood);
      const fingers=B(-38,3,76,37,amber,14)+n(4,i=>B(-38+i*19,27,17,38-i*2,amber,7))+
        group(30,19,B(-3,-9,42,22,'#c27e2e',9),1,50);
      return top+P('M26 93H410V146H26Z',wood)+B(19,91,404,14,'#fac473')+
        group(98,68,cuff+fingers,1,-9)+group(360,57,cuff+fingers,'-1 1',9)+use('bee',213,115,.53,39);
    }
    return top+n(3,i=>L('M'+(202+i*16)+' 139q-26 -16 2 -33t-2 -46','#eeeeee98',7))+
      P('M5 33Q103 -7 148 46L137 161Q90 191 19 146Z','#203e3b',cream,6)+
      n(19,i=>L('M'+(15+6.6*i)+' 41l4 '+(100+15*Math.sin(i/7)),'#e1edc657',.9))+
      B(0,23,171,16,glow,8)+use('bee',126,71,.48,103)+use('bee',182,100,.5,231)+
      use('bee',222,48,.6,195)+use('bee',353,92,.59,-49)+use('bee',269,156,.43,102);
  }
  if(key==='coverage'){
    const cloud=n(9,j=>n(19,i=>{
      const dx=(i-9)/9.4,dy=(j-4)/4.32;
      if(dx*dx+dy*dy>1.02||!b&&(i+2*j)%3===0)return '';
      const x=218+dx*183+Math.sin(j*13+i)*3,y=93+dy*81+Math.cos(i*13+j)*3;
      if(b&&(i*2+j*5)%7<2){
        const tail=E(2,0,4.8,4.4,'#482b19')+E(-2,0,4.8,3.8,'url(#book-wax-color)')+
          L('M-1 -3Q-3 0-1 3M-4 -2.6Q-6 0-4 2.6',ink,1.4)+
          L('M0 -2L3 -5L6 -4M0 2L3 5L6 4',ink,.65)+E(1,0,2.2,3,'url(#book-fur)');
        return group(x,y,tail,1.26,85+(i*j)%39);
      }
      return use('bee',x,y,.177,(i+j)%3?82+(i*j)%24:260+j*3);
    }));
    return comb('empty')+cloud+B(0,0,440,7,wood)+B(0,184,440,8,wood)+
      n(4,i=>L('M'+(i+1)*88+' 8v175',cream,1.2))+L('M0 96H440',cream,1.2);
  }
  if(key==='mites'){
    if(!b)return comb('empty')+use('bee',230,92,2.05,-9)+use('mite',217,86,.91,-18);
    return L('M78 30H362M78 162H362','#9cc6a1',1.2)+
      n(3,i=>group(100+i*119,65,n(100,j=>E(j%10*7-30,Math.floor(j/10)*7-20,2.4,2.4,'#f0e6be'))+
        use('mite',-15,69,.75,-5)+use('mite',15,69,.75,12)));
  }
  if(key==='brood')return comb(b?'spots':'brood')+use('bee',b?93:267,106,1.16,b?56:-28)+use('bee',345,161,.9,203);
  if(key==='gap'){
    if(b)return comb('drawn')+n(32,i=>E(104+(i%8)*26+(Math.floor(i/8)%2)*13,44+Math.floor(i/8)*22,1.8,6,cream,i%3*14));
    return n(5,i=>group(i*12,26+i*32,L('M-50 1Q120 -20 222 2T414 -1Q447 -19 406 -21','#98d8db7a',3)))+
      use('bee',216,85,1.36,-9)+B(0,159,440,34,wood)+B(112,151,230,18,ink);
  }
  if(key==='space')return comb(b?'drawn':'blank')+B(0,0,440,21,wood)+B(0,173,440,19,wood)+B(0,16,440,4,amber)+
    B(10,20,13,155,'#a26931')+B(417,20,13,155,'#a26931')+use('bee',185,100,1.6,-21);
  if(key==='stores')return comb(b?'far':'near')+cluster(128,108,1.24);
  if(key==='pests'){
    const silkLines=n(8,i=>group(i*5,28+i*10,L('M-40 50Q84 -39 206 24T430 7',silk,2),1,i%3*6-4));
    const grub=group(220,90,n(12,i=>{
      const x=i*14-77,y=16*Math.cos(i*.42);
      return E(x,y,14,18-i*.19,b?'#fbefbd':'#e2d5ad',i*7)+
        (b?n(2,j=>L('M'+(x+j*8)+' '+fmt(y-7)+'l-4 -10',wood,2)):'')+
        (!b&&[2,4,5,6,7].includes(i)?E(x,y+15,4.6,5.1,'#ceb890'):'')+
        (i>7&&i<11?L('M'+x+' '+fmt(y+9)+'l-6 11 4 4',ink,3):'');
    })+E(85,5,11,12,wood),1.35,-5);
    return comb('wet')+(b?n(13,i=>use('drip',23+i*34,122+31*Math.sin(i*28),1.3)) : silkLines)+grub;
  }
  return '';
}
function flowers(b){
  const bloom=(x,y,r)=>{
    const stem=L(`M${x} ${y}q-15 33 12 160`,b?'#927337':'#a4c878',5);
    const head=group(x,y,n(14,i=>group(0,0,E(0,-24,9,18,i%2?'#edaf40':'#fadc68'),1,i*360/14))+
      E(0,0,20,20,wood)+n(49,i=>E(Math.cos(i*2.4)*Math.sqrt(i)*2.5,Math.sin(i*2.4)*Math.sqrt(i)*2.5,1.6,1.6,i%3?ink:amber)),r,b?23:-10);
    return stem+head;
  };
  const ground=P('M-10 132Q122 109 221 144T470 111V200H0Z',b?'#b99556':'#59936a');
  return ground+(b?E(342,52,34,34,glow)+n(4,i=>group(i*125,158,L('M-7 38l28 -17 33 -3 -6 -16',wood,3))) :
    n(47,i=>group((i*113)%461,(i*37)%160,L('M4 -6l-11 28','#b9e4e4a3',2))))+
    bloom(34,95,.88)+bloom(281,112,.78)+bloom(131,b?133:77,1.34)+
    (b?use('bee',247,46,.71,-20):use('drip',163,105,.83,9));
}
function spider(b){
  const leg=flip=>group(0,0,
    [
      'M13 14Q30 30 47 35L66 29L85 38L96 41',
      'M2 17Q17 41 27 49L43 55L51 66L64 68',
      'M-10 20Q-14 32 -16 52L-7 61L-11 73L-5 77',
      'M-19 18Q-31 34 -48 42L-66 42L-84 54L-96 54'
    ].map((curve,i)=>L(curve,'#161e19',i?8:10)+L(curve,'#645946',i?5:6)+L(curve,'#ac956f',1.35)).join(''),flip?'1 -1':1);
  const glint=x=>E(x,0,11,11,'#091819')+E(x-2,-3,4,4,'#fbffeb')+E(x+5,3,1.7,1.6,'#83cab7');
  const fur=n(35,i=>group(0,0,L('M-4 -27l3 -8','#e5dda3a6',1.25),1,i*10.2));
  const body=E(-44,0,38,28,'url(#book-body)')+L('M-64 -15L-56 0L-64 16','#ecd6a4',7)+
    E(-42,0,9,6,'#eae1ba')+leg(true)+leg(false)+E(0,0,35,32,'url(#book-body)')+fur+
    n(2,i=>group(27,i?-23:23,E(-25,0,3,3,'#111917')+E(-15,3,2.7,2.7,'#081d1c')+E(-5,0,6,6,'#101613')+E(-6,1,2,2,cream)+E(19,i?6:-6,11,6,'#c8c395',i?35:-35)))+
    group(28,0,glint(-11)+glint(11),1,90);
  return B(0,0,440,192,'#ad7841')+n(19,i=>group(0,i*11,L('M-5 3Q84 -6 197 2T440 1',i%2?'#eab57077':'#73441e88',2)))+
    E(132,108,87,57,'#52321472')+group(139,94,body,.98,4)+use(b?'bee':'fly',335,106,b?1.16:.81,19);
}
function weatherStudy(windy){
  // Flying workers, a passing cloud and the exposed flower margin.
  const sun=group(340,47,n(12,i=>group(0,0,L('M0 -29v-10',glow,2.8),1,i*30))+
    E(0,0,24,24,'#ffdc77')+E(-6,-6,13,13,'#ffe9ad'));
  const hills=P('M0 126Q135 59 262 115T445 84V192H0Z','#639268')+
    P('M0 122Q171 180 340 126T455 135V192H0Z','#345f48');
  const meadow=n(10,i=>{
    const a=i%2?-3:7,j=i%3;
    return group(25+44*i,202-j*4,L('M0 0Q-6 -18 0 -60','#b9cf7a',2.7)+
      E(6,-32,12,4,'#81ad56',-31)+E(-7,-20,13,4,'#8bb25c',24)+
      n(9,k=>group(0,-60,E(0,-9,4.2,8.4,j===1?'#e8c3db':glow),1,k*40))+
      E(0,-60,7.2,7.2,j===1?'#b3574e':'#794623')+
      E(-1,-62,4.3,3.4,amber),.61+.08*j+.031*i,windy?38+a:-a);
  });
  const cloud=group(79,44,E(0,4,72,14,'#9fbcb9')+E(-38,-2,26,16,silk)+E(-6,-11,35,23,silk)+
    E(32,-6,27,17,silk)+E(16,1,53,13,'#b8cecc'));
  if(windy)return sun+hills+meadow+use('bee',233,104,.68,-13)+
    L('M18 39H218q35 -2 27 -20q-9 -16 -28 0M52 53h136q33 0 27 18q-5 15 -25 6',cream,3.2)+
    L('M112 97h40M15 98h80q13 0 14 -11q-2 -14 -18 -8M273 88h106q30 0 29 -19q-5 -16 -20 -12',mint,2.4);
  return sun+hills+cloud+meadow+n(15,i=>use('drip',20+(i*39)%127,74+Math.floor(i/5)*22+i%4,.39,17))+
    L('M157 141Q197 71 256 89T325 57',mint,2.2)+use('bee',208,90,.65,-17)+
    use('bee',284,88,.53,-8)+use('bee',383,116,.72,19);
}
function exterior(key,b){
  if(key==='weather')return weatherStudy(b);
  const box=B(57,9,321,112,'#e8bc68')+B(62,17,310,91,'#f3d89a')+
    L('M71 29H365M71 85H365','#fff1cc')+B(108,91,224,23,'#142222')+
    B(37,115,360,20,'#a46632')+B(37,115,360,6,glow)+B(57,135,321,17,wood,2);
  if(key==='robbing'){
    const pairs=x=>use('bee',x,99,.54,-7)+use('bee',x+38,110,.55,199);
    const loops=n(3,i=>group(58+i*121,0,L('M150 103C-27 198 -25 57 44 49Q78 42 68 93','#ecf8ee',2)+use('bee',39,51,.5,-15)));
    return box+(b?pairs(121)+pairs(203)+pairs(273)+use('bee',362,55,.6,36)+
      L('M378 22l-7 9 9 12 -6 11 5 17',ink,2.5)+n(17,i=>B(88+i*14,124+Math.sin(i*3)*4,6,4,glow,1)):loops);
  }
  if(key==='water'){
    if(!b)return box+cluster(209,133,.97)+n(4,i=>use('bee',107+i*70,74,.52,-81+i*11))+
      n(4,i=>group(84+i*70,47,L('M16 -31q-9 6 0 14t0 16M25 -24q-9 7 0 15',pine,2)));
    return L('M-20 46Q146 96 260 16L480 21','#724325',27)+L('M90 59Q142 73 280 19','#ce8b43',7)+
      cluster(211,94,1.18)+cluster(221,139,.56)+use('bee',82,139,.49,-71)+use('bee',374,104,.47,9);
  }
  if(key==='swarm'){
    return L('M61 5L48 185M130 5L120 185M23 42L166 42M27 140H162',wood,10)+cluster(98,97,.89)+
      n(3,i=>group(279,33+i*63,
        L(`M-142 ${61-i*63}Q-66 ${i===1?-8:i===2?1:-28} 51 0`,b&&i===1?glow:'#96c591',b&&i===1?6:2)+
        L('M86 -27Q54 8 80 31','#bc915f',43)+E(71,0,13,21,ink)+
        n(b?(i===1?6:1):2,j=>use('bee',42-j*25,(j%2?7:-6)+(1-i)*j*6,.31,i*19))));
  }
  if(key==='condensation'){
    const entry=E(204,111,23,17,ink)+L('M200 109Q225 102 242 118T298 102',mint,3);
    const cover=group(220,16,B(-187,-12,374,19,sage)+B(-192,-3,385,12,silk),1,b?-3:0);
    const snow=P(b?'M0 68Q59 56 150 103T351 69L440 81V200H0Z':'M0 109Q88 111 171 159T354 147L440 127V200H0Z','#d8e9e2');
    return box+entry+cover+snow+(b?n(8,i=>use('drip',96+i*36,39+i%3*12,.76)):'')+
      n(36,i=>E((i*67)%439,(i*83)%190,2.6,2.6,'#fcfefa'));
  }
  if(key==='handling'){
    return B(46,36,348,142,'#ce9458')+n(9,i=>B(59+i*36,42,30,126,'#865124')+B(62+i*36,44,24,122,glow))+
      n(b?4:1,i=>group(69+i*79,0,B(0,18,72,125,wood)+B(-4,14,80,9,amber)+n(6,j=>use('wax',35,34+j*19,.66))+
        use('bee',28,94,.43,73),1,i*2))+(b?'':B(157,29,248,146,'#b2d0bf')+
        n(22,i=>L('M'+(166+i*11)+' 38v128','#8ab4a4')))+
      n(b?8:1,i=>use('bee',38+i*53,139+Math.sin(2*i)*24,.41,i*103));
  }
}
function chart(key,b){
  const axes=L('M41 18V153H401','#a1c7ad',2)+n(3,i=>group(41,43+35*i,L('M0 0h354','#c7e9d630',1)));
  if(key==='winter'||key==='sensor'){
    const xStep=i=>51+i*53;
    const ys=key==='winter'?(b?[53,42,39,71,96,119,123]:[129,123,126,122,127,125,123]):(b?[121,107,70,63]:[72,60,50,41,119,113,109]);
    const plot=ys.map((y,i)=>(i?'L':'M')+xStep(i)+' '+y).join(' ');
    return axes+P(plot+'V152H51Z','#f8c64f29')+L(plot,glow,3.8)+
      ys.map((y,i)=>E(xStep(i),y,6,6,amber)+E(xStep(i)-1,y-1,2,2,cream)).join('')+
      (key==='winter'?use('mite',386,35,.84,16):b?B(289,67,58,33,silk)+B(293,71,50,25,pine)+B(348,78,7,12,silk)+B(297,75,7,17,'#f2926c'):
        L('M229 45v65m-9 -10 9 10 10 -10',cream,3)+B(282,19,69,42,glow)+B(290,36,53,5,wood));
  }
  if(key==='debt'){
    return axes+n(2,i=>{
      const y=(b?[109,90]:[120,100])[i];
      return B(113+i*127,152-y,75,y,i?amber:mint,3)+
        `<text x="${151+i*127}" y="${177}" text-anchor="middle" font-size="19" font-weight="650" fill="${cream}">${y*10}</text>`;
    });
  }
  if(key==='honey')return b?comb('empty')+B(142,8,155,188,'#234739d9',22)+
    `<text x="220" y="145" fill="${glow}" text-anchor="middle" font-size="147" font-family="Georgia">?</text>`:
    B(16,141,408,14,wood)+n(6,i=>use('jar',54+i*66,97,1.38));
  if(key==='stall')return B(20,144,400,19,wood)+B(36,35,13,128,wood)+B(390,35,13,128,wood)+
    n(9,i=>B(15+i*45,2,46,42,i%2?cream:'#cb6440',8))+n(10,i=>group(80+i%5*70,67+Math.floor(i/5)*53,
      b&&i>1?B(-18,-15,36,38,'#99aa992b')+L('M-12 0h24','#b0c4a7'):use('jar',0,0,.82)));
  if(key==='brand')return B(100,19,145,162,glow,9)+B(83,13,145,165,cream,9)+
    n(6,i=>B(99,38+i*20,91+(i*21)%33,6,sage,2))+
    B(197,56,182,112,'#da9855')+P('M197 56L285 128L379 56Z',glow)+
    E(286,121,32,32,b?'#984130':'#226651')+
    (b?L('M286 102v22m0 11v2',cream,7):L('M268 122l13 11 23 -26',cream,6));
}
export function sceneFor(key,choice){
  const b=!!choice;
  // The queen desk can be visible behind a dialog. Isolate every SVG paint ID.
  if(key==='queen')return example(b?3:0).replaceAll('q-','book-nest-').replace('class="queenPlate"','class="caseIllustration"');
  const content=studies(key,b)||(key==='dearth'?flowers(b):key==='spider'?spider(b):exterior(key,b)||chart(key,b));
  if(!content)throw Error('Missing case illustration.');
  return `<svg class="caseIllustration" viewBox="0 0 440 192" aria-hidden="true" focusable="false">
    ${defs()}${B(0,0,440,192,'url(#book-air)',0)}${content}</svg>`;
}

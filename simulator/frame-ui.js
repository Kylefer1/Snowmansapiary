// Workshop interface: show only the most recent observed condition, never live hidden damage or stores.
import {dollars,stamp} from './core.js?v=1-23-4';
import {frameSizes,frameOptions,frameBoxes,frameStock,resale,bandName,activeFrameRecord,freshFrame,readyTag,matchDepth,inProgress} from './frame-rack.js?v=1-23-4';
import {box,fold,form,fields,hidden,select,hint,tag,line,esc} from './ui.js?v=1-23-4';
import {lessonLink} from './reader.js?v=1-23-4';
const sizes=Object.fromEntries(Object.entries(frameSizes).map(([k,v])=>[k,v.name+' • '+v.label+' in end bar']));
const options=Object.fromEntries(Object.entries(frameOptions).map(([k,v])=>[k,v[0]]));
const label=f=>sizes[f.depth]+' • '+options[f.kind]+' • #'+f.id;
const command=(key,inputs,caption)=>form('frameWork',inputs,caption,key);
const part=(key,n)=>hidden('box',key)+hidden('slot',n);
const mark=(key,n,action,caption)=>command(action,part(key,n),caption);
export function frameDesk(g,h,jump=''){
  const stock=frameStock(g);
  const shelf=box('Loose frames',hint('Single frames only. A new frame has no drawn cells.')+
    command('buy',fields(select('depth','Frame depth',sizes,'deep'),select('foundation','Foundation',options,'wax'))+
    select('qty','Quantity',{1:'1',4:'4',10:'10'},1),'Review purchase')+
    (stock.length?fold('Unused frame shelf',stock.map(f=>line(esc(label(f)),esc(dollars(resale(f.paid))+' resale'),
    command('sell',hidden('blank',f.id),'Review sale'))).join(''),stock.length<5):hint('No unused frames on the shelf.'))+
    lessonLink('grain'));
  const yard=box('Frame records',jump+hint('Tap a bar above. ? Unchecked · ✓ Checked · ! Repair · ◆ Marked')+(!h||h.dead?hint('Select a living colony first.'):
    Object.entries(frameBoxes).filter(([k])=>h.parts[k]).map(([k,title])=>renderBox(g,h,k,title,stock)).join('')));
  return '<div class="columns frameDesk">'+yard+shelf+'</div>';
}
function renderBox(g,h,k,title,stock){
  const p=h.parts[k],rack=p.rack||[],fresh=rack.length&&rack.every(f=>freshFrame(g,h,k,p,f));
  const same=stock.filter(f=>!matchDepth(p.depth,f.depth).change);
  const rows=rack.map((f,i)=>{
    const n=i+1,e=activeFrameRecord(g,h,k,p,f),current=freshFrame(g,h,k,p,f),isMarked=p.turn?.n===n;
    const seen=e?tag(stamp(e.day,true))+line('Last observed comb',bandName(f))+line('Last observed edge',f.seen>=35?'Repair indicated':'No repair indicated'):hint('No inspection record for this stand.');
    const controls=(current&&f.seen>=35?mark(k,n,'mend','Review edge repair'):'')+
      (isMarked?mark(k,n,'release','Release mark'):current&&k!=='super'&&!inProgress(h)&&(n===1||n===h.width)?mark(k,n,'mark','Mark for renewal'):'')+
      (current&&(k==='super'||isMarked&&readyTag(p))?(same.length?
      command('fit',part(k,n)+select('blank','Matching loose frame',Object.fromEntries(same.map(b=>[b.id,label(b)])),same[0].id),'Review replacement'):
      hint('No loose frame of matching depth.')):'');
    return '<details data-slot="'+n+'"><summary>Frame '+n+(isMarked?' • Marked':'')+'</summary>'+seen+controls+'</details>';
  }).join('');
  return '<details data-box="'+k+'" open><summary>'+title+'</summary>'+hint(esc(sizes[p.depth]+' • '+h.width+' frames'))+
    (!fresh?mark(k,1,'map','Review box check'):tag('Checked today'))+
    (p.turn?hint(readyTag(p)?'The marked outer frame was checked clear. Review replacement before fitting.':'The marked outer frame is still reserved. Wait, then check again.'):'')+
    (rack.length?'<div class="rackRows">'+rows+'</div>':hint('Check this box to record its individual frames.'))+'</details>';
}

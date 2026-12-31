import {CLIMATES,MONTHS} from './data.js?v=1-24-0';
import {forecast,sky,stamp,date,marketIn,clamp} from './core.js?v=1-24-0';
import {normals,stationMode,opportunity} from './atmosphere.js?v=1-24-0';
import {score,members,atPlan} from './outlook.js?v=1-24-0';
import {button as b,row,lead,box,hint,fold,tag,list,nav,weatherIcon,icon} from './ui.js?v=1-24-0';
import {lessonLink} from './reader.js?v=1-24-0';

const f=t=>t+'°F',wind=n=>n+' mph',count=n=>n+' / '+members;
const mark=day=>`<time>${stamp(day,true)}</time>`;
const state=(k,key,caption,pressed,style='')=>b(k,caption,key,style+(pressed?' active':''),'aria-pressed="'+pressed+'"');
const climate=g=>CLIMATES[g.climate];
const condition=w=>w.snow?'Snow':w.wet?'Rain':'Dry';
const units=(lo,hi)=>lo===hi?f(lo):lo+' – '+f(hi);
const risk=w=>w.drought?'Dry spell':w.wet?'Wet day':'No rain or snow';
export function summaryWeather(g,week){
  const gusts=week.find(p=>p.blow>=8);
  return `<div class="forecast rainWeek">${week.map((p,i)=>b('weatherDesk',
    '<small>'+(i?stamp(p.day).slice(0,3):'Today')+'</small>'+weatherIcon(p.name)+
    '<strong>'+p.temp+'°</strong><span>'+(i&&!p.exact?p.wet+'%':p.name)+'</span>',i,i?'':'today')).join('')}</div>
    <div class="rainKey"><span>Temperature • chance of rain or snow</span>
      ${b('weatherDesk','Weather notebook '+icon('arrow',16),1,'small')}</div>
    ${gusts?hint('<span>Watch for gusts</span> • '+mark(gusts.day)+'. <span>Check exposed stands for movement. A flight screen or strap can help.</span>'):''}
    ${g.lab&&week.some(p=>p.test)?hint('Some days use your developer weather controls.'):''}`;
}
export function doorWeather(g){
  return '<ul class="doorWeather">'+forecast(g,6).slice(1).map(p=>
    `<li><time>${stamp(p.day)}</time><strong>${p.exact?p.name:p.wet+'%'}</strong><span>${units(p.min,p.max)}</span></li>`
  ).join('')+'</ul>'+hint('Chance of rain or snow and a range of possible game temperatures. A developer override shows its fixed conditions.')+
    row(b('weatherDesk','Weather notebook',1),b('landscape','Forage map'));
}
export function weatherNotice(g){
  if(!atPlan(g)||g.retired)return '';
  return `<div class="serviceAlert wxDue"><strong>Weather stop reached</strong>
    ${row(b('weatherDesk','Check today',0),b('weatherStop','Dismiss stop','clear'))}</div>`;
}
// One point per game day. The temperature band describes uncertainty in
// a single daily value, not the expected daily high and low.
function chart(week,pick){
  const hi=Math.max(...week.map(x=>x.max))+5,lo=Math.min(...week.map(x=>x.min))-4;
  const x=i=>50+100*i,y=t=>Math.round(34+120*(hi-t)/(hi-lo));
  const line=key=>week.map((v,i)=>[x(i),y(v[key])]);
  const top=line('max'),low=line('min'),middle=line('temp');
  const shape=[...top,...[...low].reverse()].join(' ');
  return `<svg class="skyGraph" viewBox="0 0 700 240" aria-hidden="true" focusable="false">
    <rect x="${pick*100+6}" y="1" width="88" height="238" rx="14" fill="var(--soft)"/>
    <path d="M11 41H689M11 94H689M11 147H689M11 230H689" fill="none" stroke="var(--line)" stroke-dasharray="6 6"/>
    <polygon points="${shape}" fill="var(--wxLeaf)" fill-opacity=".24"/>
    <polyline points="${middle.join(' ')}" stroke="var(--wxLeaf)" stroke-width="4" stroke-linejoin="round" fill="none"/>
    ${week.map((p,i)=>{
      const height=Math.round(53*p.wet/100),at=x(i);
      return `<g><path d="M${at} ${top[i][1]}V${low[i][1]}" stroke="var(--wxLeaf)" stroke-width="2.5"/>
      <circle cx="${at}" cy="${middle[i][1]}" r="${i===pick?9:6}" fill="${i===pick?'var(--yellow)':'var(--cream)'}" stroke="var(--wxLeaf)" stroke-width="3"/>
      <text x="${at}" y="${top[i][1]-13}" class="graphNumber">${p.temp}°</text>
      <rect x="${at-18}" y="${229-height}" width="36" height="${Math.max(1,height)}" rx="5" fill="var(--wxBlue)" opacity="${p.wet?1:.2}"/></g>`;
    }).join('')}
  </svg><div class="skyTicks" aria-hidden="true">${week.map((p,i)=>`<span class="${i===pick?'selected':''}">${stamp(p.day).slice(0,3)}</span>`).join('')}</div>`;
}
function schedule(g,p){
  if(g.retired||p.day>36524)return '';
  const due=g.weatherStop,planned=Number.isInteger(due)&&due>g.day;
  const chosen=p.day===due;
  return `<div class="skyStop">
    ${planned?tag('Planned stop','gold')+' '+mark(due):''}
    ${row(p.day>g.day&&!chosen?b('weatherStop',planned?'Move stop here':'Stop on this day',p.day,'primary'):'',
      planned?b('weatherStop','Cancel stop','clear'):'')}
    ${(p.day>g.day||planned)?hint(g.mode==='calendar'?'Real time enters vacation pause here. No login or reminder required.':'The next advance or Run stops here. A care window may stop it earlier.'):''}
  </div>`;
}
function dayParts(w){
  const traces=[];
  opportunity(w.low,w.high,w.wind,w.clouds/100,w.inches,w.snow,traces);
  const windows=['Early daylight','Middle of day','Late daylight'].map((label,i)=>{
    const part=traces.slice(i*3,i*3+3);
    const rated=part.reduce((n,v)=>n+v.flight,0)/3;
    const labelText=rated>=.5?'Favorable':rated>.005?'Limited':'Quiet';
    return `<li><div><strong>${label}</strong><span>${labelText}</span></div>
      <div class="skyCells">${part.map(v=>`<span>${f(v.temp)}<i aria-hidden="true"><b style="width:${Math.round(v.flight*100)}%"></b></i></span>`).join('')}</div></li>`;
  });
  return fold('Flight through the day',
    hint('Each row spans a third of daylight. Longer bars mean more opportunity to fly. The three temperatures come from a model of that part of the day.')+
    '<ol class="skyTrace">'+windows.join('')+'</ol>'+
    hint('The game gives foragers more time on longer days. They still need flowers, suitable conditions and a clear exit.')+
    hint('The entrance can show peak heat. The colony spends energy on cooling across the day. Providing water and shade can ease that load.')+
    hint('The game spreads daily wind, cloud and precipitation across the whole day. Real showers, clear spells and gusts can change the picture within minutes.'));
}
function weekView(g,u){
  const week=forecast(g),w=sky(g);
  const pick=clamp((u.weatherDay??g.day+1)-g.day,0,6),p=week[pick];
  const saved=g.outlooks[0]?.issued===g.day;
  const markDay=week.map((s,i)=>state('wxLead',s.day,
    `<small>${i===0?'Today':stamp(s.day).slice(0,3)}</small>${weatherIcon(s.name)}
    <strong>${s.temp}°</strong><small>${i&&!s.exact?s.wet+'%':s.name}</small>`,i===pick,'wxDay')).join('');
  const chartCard=box('',`<div class="sectionHead"><h3>Seven-day outlook</h3>${tag(climate(g))}</div>
    <div class="chartKey"><span>Temperature and range</span><span>Rain or snow</span></div>
    ${chart(week,pick)}<div class="skyDays" role="group" aria-label="Choose a day">${markDay}</div>
    ${hint(stationMode(g)?'The line follows the daily midpoint in °F. Shading shows the range of forecasts for that midpoint. It is separate from the daily low and high.':
      'The line follows the daily game temperature in °F. Shading shows the range of forecasts for that value.')}
    ${hint('Percentages refer to a wet day here. They do not describe how much rain will fall or how long it will last.')}
    ${row(g.retired?'':saved?tag('Saved today'):b('saveOutlook','Save this outlook','','primary'),b('weatherTab','Compare with observations','archive'))}
    ${hint('A copy costs no money or work hours. The last 16 issues stay with this save.')}
    `,'skyCard');
  let facts;
  if(!pick){
    const local=w.high!==undefined;
    facts=list([['Game temperature',f(w.temp)],['District',risk(w)],
      ...(local?[['Low & high',units(w.low,w.high)],['Precipitation',w.inches.toFixed(2)+' in'],['Snowfall',w.snowIn.toFixed(1)+' in'],['Cloud cover',w.clouds+'%']]:[]),
      ['Wind',wind(w.wind)],['Peak gust',wind(w.gust)],['Humidity',w.humidity+'%'],['Daylight',w.light+' h'],
      ['Flight weather',w.flight>=.5?'Favorable':w.flight?'Limited':'Quiet']])+
      (local?hint('Precipitation includes the water in snow. Adding the two depths would count that water twice.'):hint('This weather pattern models a wet or dry day without measuring the depth.'))+
      hint(w.flight>=.5?'A good day for flight cannot guarantee nectar or a strong colony. Check the landing board and the forage map.':
      'Weather alone can quiet an entrance. Check for an obstruction and compare another day before drawing conclusions.')+(local?dayParts(w):'');
  }else if(p.exact){
    facts=list([['Game temperature',f(p.temp)],['Wind',wind(p.wind)],['Peak gust',wind(p.gust)],['Conditions',p.name]])+
      hint('Your developer setting fixes these conditions. This day is excluded from the forecast score.');
  }else{
    facts=list([['Middle estimate',f(p.temp)],['Forecast range',units(p.min,p.max)],['Rain or snow',p.wet+'%'],
      ['Typical wind',wind(p.wind)],['Typical peak gust',wind(p.gust)]])+
      '<h4>Out of 39 possible days</h4>'+
      list([['Favorable for flight',count(p.good)],['Gust of 32 mph or more',count(p.blow)],['Snow',count(p.snow)],['Dry spell',count(p.dry)]])+
      hint('Each row counts the same group of possibilities. Several things can happen on one day. Even a count of zero can miss a rare event.')+
      (p.test?hint('This day includes a developer weather setting. It stays out of the score.'):'' );
  }
  const selected=box('',`<div class="skyChosen" aria-live="polite">
    <div class="kicker">${!pick?'Observed today':p.exact?'Fixed by developer':'One day in the outlook'}</div>
    <h3>${stamp(p.day,true)}</h3>${marketIn(p.day)===0?tag('Market day','gold'):''}
    ${facts}</div>${schedule(g,p)}`,'skyCard');
  return `<div class="weatherGrid">${chartCard}${selected}</div>`;
}

function issueView(g,u){
  const notes=g.outlooks;
  if(!notes.length)return box('A place for your forecasts',
    hint('Save an outlook, then advance at your own pace. Each day is recorded once. Vacation pauses the calendar and the observations.')+
    row(b('weatherTab','View the outlook','week','primary')),'skyCard');
  const entry=notes.find(v=>v.issued===u.readIssue)||notes[0];
  const rounds=notes.map(e=>state('readIssue',e.issued,stamp(e.issued,true),entry===e,'small')).join('');
  const checks=entry.days.map((p,i)=>{
    const o=entry.seen[i],controlled=p.test||o?.test;
    const covered=o&&o.temp>=p.min&&o.temp<=p.max;
    return `<li><div><strong>${stamp(p.day)}</strong>
      ${!o?tag('Awaiting day'):controlled?tag('Test conditions'):covered?tag('In range'):tag('Outside range','warn')}</div>
      <div><small>Forecast</small><span>${units(p.min,p.max)}</span><span>${p.wet}% <span>wet</span></span></div>
      <div><small>Observed</small>${o?`<span>${f(o.temp)}</span><span>${condition(o)}</span>`:'—'}</div>
      <details><summary>Flight and gusts</summary>${list([
        ['Favorable for flight',count(p.good)],['Typical peak gust',wind(p.gust)],
        ...(o?[['Flight weather',o.good?'Favorable':'Limited or quiet'],['Peak gust',wind(o.gust)]]:[])
      ])}</details></li>`;
  }).join('');
  const left=box('',`<p class="kicker">Saved outlook</p><h3>${stamp(entry.issued,true)}</h3>
    ${tag(CLIMATES[entry.climate])}
    ${notes.length>1?fold('Other saved issues',row(rounds)):''}
    <ul class="weatherRows">${checks}</ul>`,'skyCard');
  const leadBy=u.wxScore||1,v=score(notes,leadBy);
  const choices=[1,2,3,4,5,6].map(k=>state('scoreLead',k,'+'+k,k===leadBy,'small')).join('');
  const trace=v.bins.map((bin,i)=>{
    const frac=n=>bin.n?Math.round(100*n/bin.n)+'%':'—';
    return `<tr><th scope="row">${20*i}–${20*i+19}%</th><td>${bin.n}</td><td>${frac(bin.p)}</td><td>${frac(bin.wet)}</td></tr>`;
  }).join('');
  const right=box('Checking the outlooks',
    hint('Choose how many days ahead. These results use all saved issues at that lead time, with one score per date.')+
    '<div class="leadChoices" role="group" aria-label="Days ahead">'+choices+'</div>'+
    (v.n?`<div aria-live="polite">${list([['Days checked',v.n],['Temperature in range',v.inside+' / '+v.n],
      ['Average absolute error',f(v.meanError.toFixed(1))],['Precipitation Brier score',v.brier.toFixed(3)]])}
      <table class="skyScores"><caption>Chance of rain or snow</caption>
      <thead><tr><th>Chance</th><th>Days</th><th>Mean</th><th>Wet</th></tr></thead><tbody>${trace}</tbody></table></div>`:
      hint('No completed days at this lead time yet. Advance the game or check a shorter lead.'))+
    (v.ignored?tag('Test conditions excluded')+' × '+v.ignored:'')+
    hint('A few dates can be misleading. Even a useful forecast can miss. Compare the average chance in each row with the fraction that turned wet.')+
    fold('How to read the score',
      hint('For a wet day use 1, for a dry day use 0. Subtract the outcome from the forecast as a fraction. Square the difference, then average those squares. A smaller Brier score is better.')+
      hint('A 30% forecast gives 0.09 on a dry day and 0.49 on a wet one. To judge a 30% forecast fairly, look at many similar days.')+
      hint('The band runs from the fourth to the thirty-sixth of 39 estimates in order. The midpoint estimate is the twentieth. Rounding means ties are possible.')),'skyCard');
  return '<div class="weatherGrid">'+left+right+'</div>';
}
function stationView(g,u){
  const selected=u.weatherMonth??date(g.day).getUTCMonth();
  const ribbon=MONTHS.map((m,i)=>state('weatherMonth',i,m,i===selected,'small')).join('');
  function profile(key){
    const norm=normals[key][selected],c=g.climate===key;
    const [hi,lo,temp,precip,wet,,,heavy,snow]=norm;
    return `<article><p class="kicker">${key==='liberal'?'Southwest Kansas':'South-central Kansas'}</p>
      <h3>${key==='liberal'?'Liberal':'Wichita'}</h3>${c?tag('Your station'):''}
      ${list([['Average daily high',f(hi.toFixed(1))],['Average daily low',f(lo.toFixed(1))],['Monthly mean',f(temp.toFixed(1))],
        ['Precipitation',precip.toFixed(2)+' in'],['Wet days',wet.toFixed(1)],['Days with at least 1 inch',heavy.toFixed(1)],
        ['Snowfall',snow.toFixed(1)+' in']])}
      <div class="skyMeasure" aria-hidden="true"><i style="width:${(wet/12*100).toFixed(1)}%"></i></div>
      ${hint('Wet days per month • scale to 12')}</article>`;
  }
  return `<div class="weatherGrid">${box('Station normals',
    hint('NOAA • 1991–2020. Average days per month can be fractional. A wet day here records at least 0.01 inch of precipitation, including melted snow.')+
    '<div class="monthChoices" role="group" aria-label="Month to compare">'+ribbon+'</div>'+
    '<div class="stations" aria-live="polite">'+profile('liberal')+profile('wichita')+'</div>','skyCard')}
    ${box('Two points on the plains',
      tag(climate(g))+
      hint('These are station averages across 30 years. They describe a climate. They cannot tell you which game days will be wet.')+
      hint('The Wichita option uses a local wind average. Liberal borrows a regional estimate from Dodge City. The original prairie model keeps its earlier seasonal pattern.')+
      hint('Choose the weather model under More campaign settings before buying bees. Developer Options can change it in a separate test save.')+
      hint('The yard, sowing dates, stress from heat and soil response are fictional. Each site has its own forage but shares district weather.')+
      fold('Where the game simplifies weather',
        hint('For the station options, high and low temperatures give a daily midpoint used in care decisions. Nine samples during daylight estimate flight. Wind, cloud, rain, snow and heat can limit the window.')+
        hint('Water near the hive can help with cooling even when there is no rain. Rain can refill dry soil while temporarily reducing flight. A bloom does not guarantee a crop.')+
        hint('A daily game forecast cannot show every shower or gust. The model does not resolve air layers or drifting snow. Use the observation at your hive before deciding what to do.'))+
      row(lessonLink('weather'),lessonLink('water')),'skyCard')}</div>`;
}
export function weatherDesk(g,u){
  const tab=u.weatherTab||'week';
  const tabs=Object.entries({week:'Outlook',archive:'Saved issues',stations:'Kansas stations'}).map(([k,t])=>state('weatherTab',k,t,tab===k,'small'));
  return `<section class="page weatherDesk">
    <div class="sectionHead">${nav('yard',icon('back')+' Apiary','plain')}${lessonLink('weather')}</div>
    ${lead('Kansas • game weather','Weather notebook','Plan a check, compare forecasts and look for reasons the entrance might be quiet.')}
    <div class="weatherTabs">${tabs.join('')}</div>
    ${tab==='archive'?issueView(g,u):tab==='stations'?stationView(g,u):weekView(g,u)}
    ${hint('Fictional forecasts only. No device location, live conditions or outside alerts are used.')}
  </section>`;
}

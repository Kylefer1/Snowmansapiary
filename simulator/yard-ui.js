import {caseLink} from './loss-ui.js?v=1-24-0';
import {summerDesk} from './summer-ui.js?v=1-24-0';
import {dietDesk} from './nutrition-ui.js?v=1-24-0';
import {keeperDesk,coverageHelp} from './keeper-ui.js?v=1-24-0';
import {surveyEntry} from './survey-ui.js?v=1-24-0';
import {scaleEntry,scaleDesk} from './scale-ui.js?v=1-24-0';
import {weatherDesk,summaryWeather} from './weather-ui.js?v=1-24-0';
import {lidHistory} from './lid-ui.js?v=1-24-0';
import {miteDesk,benchButton} from './mite-ui.js?v=1-24-0';
import {doorDesk} from './door-ui.js?v=1-24-0';
import {winterDesk} from './winter-ui.js?v=1-24-0';
import {foodHeft,lowerBlocked,iced} from './winter.js?v=1-24-0';
import {lessonLink} from './reader.js?v=1-24-0';
import {forageView,fieldButton} from './field-ui.js?v=1-24-0';
import {swarmDesk,clusterList,arrivalNote} from './swarm-ui.js?v=1-24-0';
import {localSky} from './flora.js?v=1-24-0';
import {queenDesk} from './queen-ui.js?v=1-24-0';
import {watchBoard} from './gate-ui.js?v=1-24-0-q2';
import {watchReport,visitorRisk} from './gate-ecology.js?v=1-24-0';
import {PREP} from './ground.js?v=1-24-0';
import {survey,preparation,relocate,levelView} from './ground-ui.js?v=1-24-0';
import {PROFILES,CLIMATES,STANDS,PLOTS,OFFERS,SITES,IMPROVEMENTS,FEEDERS,TREATMENTS,MONTHS,QUEENS} from './data.js?v=1-24-0';
import {localSeasonDay,stamp,season,sky,forecast,dollars,hive,site,countAt,active,marketIn,profile,weight,date,sum,countLabel} from './core.js?v=1-24-0';
import {entrance,workers,brood,food,recommended,harvestable,sampleText,pressure,standLoad} from './colony.js?v=1-24-0';
import {planner,recentChanges,recentReport} from './calendar.js?v=1-24-0';
import {offerPrice,nucPlan} from './apiary.js?v=1-24-0';
import {trendView} from './trends.js?v=1-24-0';
import {combineCheck,candidates,mergeFee,mergeHours} from './recovery.js?v=1-24-0';
import {allJars} from './honey.js?v=1-24-0';
import {button as b,esc,playerCopy,hiveName,icon,weatherIcon,tag,line,tabs,sub,nav,lead,row,box,fold,form,select,input,number,tick,fields,hidden,submit,list,meter,mentor,hint,entries} from './ui.js?v=1-24-0';

export const siteTitles=g=>Object.fromEntries(g.sites.map(l=>[l.key,SITES[l.key].name]));
export const hiveTitles=g=>Object.fromEntries(g.hives.filter(h=>h.site===g.location).map(h=>[h.id,h.name+(h.dead?' • lost':'')]));
function recentScreen(g,mobile=false){
  const rows=recentChanges(g).slice(0,2);
  return `<aside class="yardRecent ${mobile?'yardRecentMobile':'yardRecentScene'}" aria-label="Recent changes">
    <strong>Recent changes</strong>${rows.length?rows.map(e=>`<p title="${esc(e.text)}">${esc(stamp(e.day,true))}: ${esc(e.text)}</p>`).join(''):'<p>No recent changes.</p>'}</aside>`;
}
export function landscape(g,u){
  const w=sky(g);
  return `<div class="landscape ${!g.started?'preview':''}"><canvas id="yard" aria-label="Painted Kansas apiary with hives, surrounding fields, a road, wildflowers, trees and nearby houses."></canvas><div id="stands"></div>
    <div class="sceneLabel">${icon('pin',16)}${g.started?SITES[g.location].name:u.climate==='wichita'?'Wichita, Kansas':'Liberal, Kansas'} <i></i> ${season(g.started?g.day:u.intro?u.firstDay||0:0)}</div>
    ${!g.started?`<div class="sceneTitle"><small>Snowman’s Apiary</small><h1 translate="no" data-player-copy>Beekeeping<br>Simulator<span>.</span></h1></div>
      <span class="previewNote">${u.intro===2?'Stand preview • '+STANDS[u.stand].name:u.climate==='wichita'?'South-central Kansas • Your future backyard':'Southwest Kansas • Your future backyard'}</span>`:
    `<div class="skyLabel">${weatherIcon(w.name)}<strong>${w.temp}°F</strong>${w.name}</div>
    ${recentScreen(g)}<span class="previewNote yardIdentity">${playerCopy(g.name)} <i></i> ${countAt(g,g.location)} of ${SITES[g.location].cap} stands</span>`}
  </div>`;
}
export function startView(g,u){
  const d=PROFILES[u.difficulty],offer=OFFERS[u.offer];
  const prep=PREP[u.prep],stand=STANDS[u.stand];
  const total=offerPrice({...g,difficulty:u.difficulty},u.offer,u.refit)+stand.cents+prep.price;
  const effort=2+stand.hours+prep.hours;
  const welcome=`<div class="introTop">${tag('New campaign')}<span class="wallet">${icon('cash')} ${dollars(g.cash)}</span></div>
    <h2>${g.endowment?'Begin another chapter.':'Start with $400.'}</h2>
    <p>${g.endowment?'Your buyout proceeds can fund a new yard.':'Your own backyard, one used hive and a promise. From here on, the bees and the business pay their way.'}</p>
    <form data-form="intro">
    ${input('name','Apiary name',u.name,'required maxlength="32" autocomplete="off"')}
    <fieldset><legend>How should time pass?</legend><div class="choices">
    ${[['season','Season','Step through days or weeks.'],['calendar','Real time','A real day is a game day.']].map(([key,title,detail])=>`<label><input type="radio" name="mode" value="${key}" ${u.mode===key?'checked':''}><span><strong>${title}</strong><small>${detail}</small></span></label>`).join('')}</div></fieldset>
    <div id="anchorSeason" ${u.mode==='calendar'?'':'hidden'}>
    ${tick('align','Begin in the current Kansas season',!!u.align)}
    ${hint('Optional • start '+stamp(localSeasonDay(),true)+' in the game calendar. Otherwise your first spring starts April 1. Each real 24 hours advances one day until paused.')}
    </div>
    <fieldset><legend>Difficulty</legend><div class="choices compact">${Object.entries(PROFILES).map(([k,p])=>`<label><input type="radio" name="difficulty" value="${k}" ${u.difficulty===k?'checked':''}><span>${p.title}</span></label>`).join('')}</div>
    <small id="profile">${d.detail}</small></fieldset>
    ${fold('More campaign settings',tick('strict','Strictly self-funded • no later loans',u.strict)+tick('sideTrade','Allow paid equipment work and a future shop',u.sideTrade)+
      select('climate','Regional model',CLIMATES,u.climate)+
      hint('Original prairie keeps the classic game pattern. The station options use 1991–2020 averages in a fictional season. This choice stays with the campaign.')+
      number('seed','World seed • 713 favors an early harvest in Original prairie',u.seed,1,2147483646))}
    ${submit('Meet Mae & choose a hive '+icon('arrow'),'primary wide big')}
    </form>
    <small class="center">Any pace. No streaks. Take a vacation pause whenever you need it.</small>`;
  const sale=`<div class="introTop">${b('introBack',icon('back')+' Setup','0','plain')}<span class="wallet">${dollars(g.cash)} to spend</span></div>
    ${lead('Retirement sale','Mae’s last hives')}
    ${mentor('I’m hanging up my veil. Every kit includes bees, a queen, a bottom board, covers, a deep with frames, a jacket, veil, fitted gloves, smoker and hive tool. Check the seams before you choose.')}
    <div class="offers">${Object.entries(OFFERS).map(([k,o])=>`<button type="button" data-action="offer" data-key="${k}" aria-pressed="${u.offer===k}" class="offer ${u.offer===k?'picked':''}"><span>${o.name}<small>${o.width} frames • ${o.condition}% wood condition</small></span><strong>${dollars(offerPrice({...g,difficulty:u.difficulty},k,false))}</strong></button>`).join('')}</div>
    <p class="saleNote">${offer.story}</p>
    ${u.firstDay?hint('Calendar handover • '+stamp(u.firstDay,true)+'. Mae transfers a seasonally established colony. Starting stores belong to the bees.'):''}
    ${u.offer==='mismatch'?tick('refit','Replace incompatible cover and frames • $65',u.refit):''}
    ${row(g.negotiated?tag(g.deal?'Discount applied':'Final prices'):b('bargain','Offer 1 h of help'),b('toPlot','Plan the stand '+icon('arrow'),'','primary',u.offer==='mismatch'&&!u.refit?'disabled':''))}`;
  const setup=`<div class="introTop">${b('introBack',icon('back')+' Offers','1','plain')}${tag(offer.name)}</div>
    ${lead('Home lot • four stands','Choose your spot','The wind comes from the west. Keep access clear and watch how the ground settles.')}
    <form data-form="purchase">
    ${survey(u)}
    <fieldset><legend>Foundation</legend><div class="offers">${Object.entries(STANDS).map(([k,o])=>`<button type="button" data-action="stand" data-key="${k}" aria-pressed="${u.stand===k}" class="offer ${u.stand===k?'picked':''}"><span>${o.name}<small>${o.hours} h • ${({ground:'Moisture and contact risk',blocks:'Heavy, broad ant access',timber:'Elevated, weathers slowly',metal:'Narrow feet, adjustable'})[k]}</small></span><strong>${dollars(o.cents)}</strong></button>`).join('')}</div></fieldset>
    ${preparation(u)}
    ${list([['Setup time',effort+' of '+g.hours+' h'],['Hours left',g.hours-effort+' h'],['Kit, base & prep',dollars(total)],['Cash left',dollars(g.cash-total)]])}
    ${total>g.cash?hint('Choose a different kit, base or ground plan to save '+dollars(total-g.cash)+'.',true):submit('Buy & settle the hive '+icon('arrow'),'wide primary big')}
    </form>`;
  return `<div class="intro">${landscape(g,u)}<div class="startPane">${[welcome,sale,setup][u.intro]}</div></div>`;
}
export function calendar(g,u){
  const w=localSky(g),next=marketIn(g.day),flowers=w.blooms,week=forecast(g);
  return `<section class="calendar"><div class="sectionHead"><h3>Seven-day outlook</h3>${tag(next===1?'Market tomorrow':next?'Market in '+next+' days':g.lastMarket===g.day?'Market complete':'Market today','gold')}</div>
    ${summaryWeather(g,week)}
    <p class="bloom"><strong>${w.flow<.55?'Lean forage':'In bloom'}</strong> ${flowers.join(', ')||'No significant bloom'} ${w.drought?'• drought limits nectar':''}</p>
    ${fieldButton(site(g))}
    ${planner(g,u)}${recentReport(g)}
    ${fold('Weather & season notes',list([['Wind',w.wind+' mph'],['Peak gust',w.gust+' mph'],['Humidity',w.humidity+'%'],['Daylight',w.light+' h'],['Flight',w.flight>.65?'Good':w.flight?'Limited':'Quiet']])+hint('Forecasts get less certain farther out. Spring favors buildup and swarming. Check flow and food through summer. Plan mite monitoring and stores before fall. Watch entrances and moisture in winter.'))}
    </section>`;
}
function guidance(g,h){
  if(h.dead)return 'Check the last few entries. Salvage usable parts, take a repair job, or try another career in an empty save slot.';
  if(h.quarantine)return h.review?'The county review is pending. Check your inbox after four game days.':'There is a movement hold. Check Health to request an independent brood review.';
  if(g.swarms.length&&!g.swarms.some(s=>s.site===g.location))return 'A cluster landed at '+SITES[g.swarms[0].site].name+'. Switch properties for a closer look.';
  if(g.swarms.length)return 'A cluster has landed nearby. Catching it takes a carrier, a spare hive and room on a stand. You can also let it go.';
  if(h.rob)return 'The fighting is different from normal orientation flights. Guard the entrance and remove exposed feed.';
  if(iced(h))return 'Ice can close the lower entrance. Compare the rim and exit in the Winter notebook.';
  if(h.snow>2)return 'Check the lower entrance. Snow, moisture and a small winter cluster can combine to make trouble.';
  if(food(h)<100)return 'This box feels light. Check the feeder and the forecast before you take anything out.';
  if(sky(g).temp<50)return 'Start outside. A chilly opening can cost the brood warmth. Watch the entrance and check shelter and stores.';
  if(!h.reading)return 'Lift a middle frame with your hive tool. A little patch of eggs tells us more than seeing one bee fly past.';
  if(g.bulk>0)return 'A clean jar, a lid and a label for each sale. Proof the name, buy sets, then bottle your crop in the Honey house.';
  if(allJars(g)>0)return 'The farmers market runs on game Saturdays. Leave room in your budget for the booth and the drive.';
  if(h.mites>=2.4&&(!h.sample||g.day-h.sample.day>35))return 'A frame can look busy while mites build up. A sample in Health gives a better estimate.';
  if(h.sample&&h.sample.count>=7&&!h.sample.used)return 'Check management options in Health and plan a second sample. Different windows have different costs.';
  if(recommended(h)>=16)return 'There may be a surplus. Visit the Honey house to weigh up a harvest and the stores you’ll leave behind.';
  if(h.reading.pressure||h.cells>=4)return 'The landing board is busy. Look for congestion. Extra room or a well-timed split can help, but swarming is still possible.';
  if(!h.parts.super)return 'A matching medium super creates storage space. Keep an eye on the reserve before committing the money.';
  if(g.day<60)return 'Give them time to build up. Step a week or two at a time, watch the forecast and check back around the main summer flow.';
  return 'Keep notes between visits. Take only surplus floral honey. Some seasons are for building a stronger colony.';
}
function care(key,text,cls=''){return b('care',text,key,cls)}
function recovery(g,h){
  const local=candidates(g);
  if(!local.length)return '';
  const eligible=local.find(d=>!combineCheck(g,d)),selected=eligible||local[0];
  return fold('Consolidate a weak colony',
    hint('Receiving hive • '+esc(h.name)+'. A weaker, queenless neighbor on this property may be able to join it. The colony checks are simplified for play. An absence of eggs alone cannot confirm queen loss.')+
    hint('The two hives need the same width, room for food and brood, recent central frame checks and new samples. Active holds or health concerns block the transfer. The receiving queen stays. The other hive’s honey becomes reserve.')+
    form('combine',select('id','Smaller colony',Object.fromEntries(local.map(d=>[d.id,d.name])),selected.id)+
      `<p class="hint" id="mergeReason" role="status">${esc(combineCheck(g,selected)||'Eligible for a simulated review and transfer.')}</p>`+
      hint('Review and supplies • '+dollars(mergeFee)+' + travel • '+mergeHours+' h. A sound empty kit and extra boxes can be salvaged. Accessories on the retired stand may be lost.'),'Review consolidation'),!!eligible);
}
export function yardActions(g,h){
  const live=h&&!h.dead;
  return `<div class="yardQuick" role="group" aria-label="Hive actions">
    ${live?b('inspect',icon('eye')+' Inspect hive','','primary')+b('watch','Watch entrance')+sub('health','Health')+sub('site','Ground')+sub('monitor','Monitor'):''}
     ${sub('map','All stands')}${sub('weatherDesk','Weather')}</div>`;
}
function home(g,h){
  if(h.dead)return lead('Vacated stand',hiveName(h.name),esc(h.dead))+hint('This loss remains in the journal. Contaminated equipment has no salvage value.',true)+row(caseLink(h),b('retireBox','Clear the stand','','danger'),nav('journal','Read history'));
  const w=sky(g),guide=g.settings.mentor;
  const human=h.reading;
  const swarm=clusterList(g)+arrivalNote(g,h);
  const next=h.quarantine?sub('health','Brood review'):h.reading?.pressure||h.cells>=4?sub('health','Review space'):g.bulk?nav('honey','Bottle honey'):allJars(g)?nav('market','Plan market'):recommended(h)>=16?nav('honey','Review surplus'):!h.sample?sub('health','Check health'):sub('site','Stand & site');
  return `<div class="sectionHead"><h2>${hiveName(h.name)}</h2>${tag(h.width+' frames • '+(h.parts.expansion?'two deeps':'one deep')+(h.parts.super?' + super':''))}</div>
    <p>${esc(entrance(g,h,w))}</p>
    ${swarm}
    ${list([['Heft',foodHeft(h)],['Flight',watchReport(g,h,w).traffic],['Last visit',human?stamp(human.day).split(', ')[1]:'None'],['Stand',STANDS[h.stand].name]])}
    ${human?`<div class="reading"><p class="kicker">Last frame check • ${g.day===human.day?'Today':countLabel(g.day-human.day,'day')+' ago'}</p><p>${esc(human.text)}</p><small><span>Worker frame equivalents</span> ≈ ${human.adult} • ${human.food} <span>lb stores</span></small></div>`:''}
    ${row(sub('map','Add a colony'),(w.high??w.temp)>=86||g.lab?b('summerDesk','Summer notebook'):'',b('keeperDesk','Keeper’s bench'),b('queenDesk','Queen notebook'),h.rob||h.spill>.12||h.conflict?.pressure>.25||g.lab?b('doorDesk','Entrance notebook'):'',w.light<12.3||lowerBlocked(h)||g.lab?b('winterDesk','Winter notebook'):'',next)}
    ${guide?mentor(guidance(g,h)):''}
    ${coverageHelp(g)}
    ${fold('Hive name',form('nameHive',input('name','Name on the stand',h.name,'required maxlength="18" autocomplete="off"'),'Save name'))}
    ${fold('Keeper & tools',list([['Skill',g.skill+' / 30'],['Confidence',g.confidence+' / 100'],['Stings',g.stings],['Smoker fuel',g.fuel]])+hint('Good handling can reduce risk. No level grants immunity to stings. Visits use simulated actions, never wall-clock speed.'))}`;
}
function health(g,h){
  const sample=h.sample;
  return lead('Health & stores','Read the signs')+hint('One visible mite cannot establish the burden. A simulated adult sample gives a noisy estimate. No real-world treatment instructions.')+
  (h.quarantine?box('Brood review',hint('Irregular brood can have several causes. This fictional movement hold also stops bee sales, parts transfers and harvest. Mite treatments cannot clear it.',true)+(h.review?hint('Inspector reply expected '+stamp(h.review.due)+'.'):care('review','Request inspection • 1 h','primary'))):'')+
  box('Mite notebook',`<p>${sampleText(h)}</p>${sample?tag((sample.day===g.day?'Today':countLabel(g.day-sample.day,'day')+' old')+(sample.used?' • used':'')):''}${h.course?hint('Management in progress • '+countLabel(h.course.days,'day')+' left.'):''}${row(care('sample','Sample • $3','primary'),care('clean','Clean up • $5'))}`+
    benchButton(h)+lessonLink('mites')+fold('Management choices',Object.entries(TREATMENTS).map(([k,[t,price,d,desc]])=>line(t,d+' game days • '+desc,b('treat',dollars(price),k))).join('')+hint('Use current labels and qualified local guidance outside this simulation. A fresh sample is required after any intervention.'),!!sample))+
  box('Food & conflict',row(b('doorDesk','Entrance notebook','','primary'),b('dietDesk','Pollen & brood'))+
    (h.portion?hint('There is a protein portion on this hive. Harvest is on hold.'):hint('Check pollen near the brood as well as the weight of the hive.'))+list([['Supplement',weight(h.feed)],['Feeder',h.feeder?FEEDERS[h.feeder][0]:'None'],['Entrance',h.reduced?'Reduced':'Open'],['Spills',h.spill>.12?'Sticky':'Clear']])+
    (h.feeder?form('feed',number('qty','Pounds to add • capacity '+FEEDERS[h.feeder][2]/16+' lb',1,1,8),'Refill • '+(h.feeder==='solid'?'$2.40':'$1.28')+' / lb'):'')+
    row(care('reduce','Guard entrance'),care('open','Open up'),care('trim','Clear spills'),h.feed?care('emptyFeed','Empty feeder • 1 h','quiet'):'')+
    lessonLink('robbing')+fold('Feeder choices',Object.entries(FEEDERS).map(([k,[name,cost,cap,,details]])=>line(name,details+' '+cap/16+' lb capacity.',h.feeder===k?tag('Fitted'):b('feeder',dollars(cost),k))).join(''),!h.feeder&&food(h)<140))+
  fold('Room to grow',spaceOptions(h),!!(h.reading?.pressure||h.cells>=4))+
  fold('Queen & reproduction',hint('A split transfers workers, young brood and food to a compatible spare hive. The donor keeps her queen. The new colony must raise and mate a successor.')+
    row(b('split','Make a split'),b('queenDesk','Queen notebook'))+
    (h.line?hint('Introduced stock • '+QUEENS[h.line.key][0]+'. '+countLabel(h.line.age,'day')+' since arrival. Check eggs and brood to see how the colony responds.'):'')+
    hint('Replacement queens take time to settle. Existing workers keep their traits until new generations emerge. Variation and weather still matter.')+
    Object.entries(QUEENS).map(([k,[name,price,,,copy]])=>line(name,copy,b('requeen',dollars(price),k))).join(''))+
  recovery(g,h)+
  fold('Winter preparation',row(b('winterDesk','Winter notebook','','primary'))+hint('A clear entrance and moisture control matter together. An upper entrance is one possible design. A quilt offers another option. Watch food demand during long cold spells.')+
    list([['Insulation',h.insulated?'Fitted':'None'],['Ventilation',h.vent],['Lower entrance',iced(h)?'Ice':h.snow>=3?'Banked':'Clear'],['Rim',h.damp>2?'Wet':h.damp>.75?'Damp':'Dry']])+
    row(care('snow','Clear snow'),care('winter','Wrap • $17'),care('quilt','Quilt • $8.50'),care('upper','Upper exit • $5.50'))+
    lessonLink('condensation')+hint('Mae’s seasonal bundle includes leveling, ant barriers, insulation, a guard, a quilt, a top feeder and seam repair. Food is extra.')+care('provision','Season care package • $55'));
}
function spaceOptions(h){
  return hint('An extra deep gives the brood nest room to expand. It adds 34 lb of woodware, takes more bees to defend and cannot guarantee a swarm stays home. A super holds saleable floral surplus.')+
    row(h.parts.expansion?b('putAway','Store extra deep • 2 h'):care('expansion','Second deep • $36.50'),h.parts.super?tag('Super fitted'):care('super','Matching super • $38'))+
    (h.parts.super?(h.parts.excluder?hint('Queen excluder fitted • '+Math.round(h.parts.excluder.condition)+'% condition.') : row(care('excluder','Queen excluder • $12')))+hint('Optional grid. A crowded queen may lay in the two middle honey frames. A sound grid limits new laying there. Brood already present still needs time to emerge.'):'')+
    hint('A used or workshop-built box must match '+h.width+' frames. Store an extra box only when bees, brood and food fit safely below.');
}
function terrain(g,h){
  const l=site(g),p=SITES[l.key],plot=PLOTS[h.plot%4];
  return lead('Site plan',esc(plot[0]),esc(plot[1]))+
  levelView(h)+
  list([['Stand',STANDS[h.stand].name],['Stand wear',Math.round(100-h.wear)+'%'],['Stand planning load',Math.round(standLoad(h))+' / '+STANDS[h.stand].limit+' lb']])+
  hint('This conservative load allowance helps plan for equipment and stores. A platform reading can differ.')+
  (standLoad(h)>STANDS[h.stand].limit?hint('Above the stand rating. Watch for settlement and consider a stronger base.',true):'')+
  fold('Box capacity & load',spaceOptions(h))+
  row(care('level','Quick level • $3 / 2 h'),care('repair','Repair • $11'),care('trim','Trim grass'),care('barrier','Ant barriers • $4.50'))+
  hint('Cross-slope is measured side to side. Rain settles soft soil. Grass can bridge a barrier. Watch broad block contacts after spills.')+
  relocate(g,h)+
  fold('Change the foundation',hint('Replace the current base and level the stack. The old stand and ant barriers are retired. An access path saves an hour.')+
    Object.entries(STANDS).filter(([k])=>k!==h.stand).map(([k,p])=>line(p.name,p.limit+' lb rating • '+(p.hours+(l.improved.access?1:2))+' h',b('stand',dollars(p.cents),k))).join(''))+
  row(b('summerDesk','Summer notebook'))+
  fold('Lot improvements',list([['Acreage',p.acres],['Stands',countAt(g,l.key)+' / '+p.cap],['Neighbor pressure',Math.round(l.nuisance)+' / 100'],['Forage range',p.range+' mi']])+Object.entries(IMPROVEMENTS).map(([k,[title,price,time,copy]])=>line(title,copy+' '+time+' h.',l.improved[k]?tag('Done'):b('improve',price?dollars(price):'Visit',k))).join(''),true);
}
function monitor(g,h,u){
  const s=h.monitor,r=s?.readout,prev=s?.series?.at(-2);
  const offline=s&&(s.broken||!s.battery||s.preJump||r?.day<g.day);
  const lastBrood=h.reading?.central?h.reading:h.history?.find(x=>x.central&&x.day<=g.day);
  const delta=prev?(r.delta>0?'+':'')+r.delta.toLocaleString():'—';
  return lead('Remote readings','Colony estimates','Traffic, weight and the last brood check help estimate strength. They cannot replace a mite sample.')+
    scaleEntry(s)+surveyEntry(h,'monitor')+hint('Fitting or servicing a monitor takes one work hour plus any site travel.')+
    (!r?hint('Complete three gentle inspection days or your first market sale to qualify.')+care('monitor','Fit monitor • $109','primary'):
    tag((offline?'STALE • '+(s.preJump?'before jump':s.broken?'sensor fault':!s.battery?'battery empty':'service needed'):'Reporting')+' • '+stamp(r.day,true),offline?'warn':'')+
    `<h3>${r.low.toLocaleString()}–${r.high.toLocaleString()} adult bees</h3>`+
    list([['Estimate',r.approx.toLocaleString()],[prev?'Since '+stamp(prev[0]):'Change',delta],['Total weight',r.mass+' lb'],['Traffic index',r.traffic===undefined?'—':r.traffic+' / 100'],['Inside air',r.temp+'°F'],['Humidity',r.humidity+'%']])+
    hint('<span>Brood at last central check</span> • '+(lastBrood?'<span>About</span> '+lastBrood.brood+' <span>brood face equivalents</span>, '+stamp(lastBrood.day):'<span>unobserved</span>')+'.')+
    line('Battery • '+s.battery+'%',offline?'New readings resume after service.':'The estimated range widens as the battery runs down.',care('service','Service • $9.50'))+
    trendView(s,u.metric)+
    (s.trace?.length?hint('The most recent air and humidity readings come from the probe near the middle.'):'')+
    lessonLink('sensor')+fold('How to read the monitor',hint('An adult estimate includes workers and drones. The shaded band is an approximate range, with more uncertainty as the equipment ages. The figure can change even when little happens.')+
      hint('Traffic is a game index from 0 to 100. Cold or snow can quiet a healthy colony. Sudden crowding around the entrance can also mean fighting. Watch the entrance and compare weight, recent brood observations and weather.')))+
    fold('Wildlife log',lidHistory(g,h)+lessonLink('spider')+
    entries(h.notes.filter(x=>x.kind==='wildlife').slice(0,6)));
}
function nucDiagram(){
  const view=width=>{
    const first=Math.floor((width-5)/2);
    return '<svg viewBox="0 0 140 43" style="max-width:150px;width:100%;height:auto" role="img" aria-label="'+width+' frames">'+
      '<rect x="2" y="4" width="136" height="35" rx="4" fill="none" stroke="currentColor"/>'+
      Array.from({length:width},(_,i)=>'<rect x="'+(6+i*128/width)+'" y="8" width="'+(128/width-2)+'" height="27" rx="2" fill="'+(i>=first&&i<first+5?'#c78b2d':'none')+'" stroke="currentColor"/>').join('')+'</svg>';
  };
  return hint('Illustration: keep the five nuc frames together in their original order near the center.')+
    row('<div>'+tag('10 frames')+view(10)+'</div>','<div>'+tag('8 frames')+view(8)+'</div>')+
    hint('<span style="color:#c78b2d;font-weight:bold">■</span> <span>Five nuc frames</span> · <span>Additional frames</span>');
}
function overview(g){
  const install=nucPlan(g);
  const here=g.hives.filter(h=>h.site===g.location),p=SITES[g.location];
  const alerts=here.filter(h=>h.cold?.alert===g.day||h.dead||h.quarantine||h.rob||lowerBlocked(h)||food(h)<120||h.damp>1||h.leak||visitorRisk(h));
  return lead('Stand map',p.name,p.notes)+list([['Hives here',here.length+' / '+p.cap],['Living, all sites',active(g).length],['Needs a look',alerts.length],['Staff checks',g.staff.last]])+
    box('Add a colony',hint('The local nuc has five deep frames. Both standard deep kits fit; a medium box is too shallow. A kit includes matching box, frames, covers and stand.')+
      hint('Confirm to buy and install immediately on a new stand at this site. No delivery or separate opening step.')+
      nucDiagram()+(install.issue?hint(install.issue,true):tag('Compatible deep kit ready'))+
      row(b('nuc','Install in 10-frame kit • '+dollars(install.cost),'','primary',install.issue?'disabled':''),b('nucWidth','Install in 8-frame kit • '+dollars(install.cost),'8','',install.issue?'disabled':''))+
      row(b('buy','Buy spare kit • $88','spare'),nav('office','Find land')))+
    (install.trip.cost?hint('Travel included'+' • '+dollars(install.trip.cost)+' • '+install.time+' h'):'')+
    hint('A new nuc, split or caught swarm needs a spare kit. Choose any stand below to visit it. The yard shows up to eight stands at once.')+
    (g.location==='yard'?fold('Neighborhood swarm reports',hint('Watch for a passing cluster in spring and early summer. Sightings are optional, never guaranteed, and appear only in this game. Your own swarms are tracked separately.')+
      row(b('swarmWatch',g.swarmWatch?'Stop reports':'Watch for swarms'),g.gear.net?tag('Carrier ready'):b('buy','Carrier • $16','net')),!!g.swarmWatch):'')+
    fold('Priority observations',alerts.slice(0,12).map(h=>line(hiveName(h.name),esc(entrance(g,h,sky(g))),b('select','View',h.id))).join('')||hint('No urgent exterior signs.'),alerts.length>0)+
    (here.length?select('jumpHive','Select a stand',hiveTitles(g),g.selected):'')+
    (here.length>8?hint('Use the stand selector to bring another group into view.'):'');
}
export function apiary(g,u){
  const h=hive(g);
  if(u.section==='summerDesk'&&h&&!h.dead)return summerDesk(g,h,u);
  if(u.section==='dietDesk'&&h&&!h.dead)return dietDesk(g,h,u);
  if(u.section==='keeperDesk'&&h&&!h.dead)return keeperDesk(g,h,u);
  if(u.section==='scaleDesk'&&h&&!h.dead)return scaleDesk(g,h,u);
  if(u.section==='weatherDesk')return weatherDesk(g,u);
  if(u.section==='miteDesk'&&h&&!h.dead)return miteDesk(g,h,u);
  if(u.section==='doorDesk'&&h&&!h.dead)return doorDesk(g,h,u);
  if(u.section==='winterDesk'&&h&&!h.dead)return winterDesk(g,h,u);
  if(u.section==='queenDesk'&&h&&!h.dead)return queenDesk(g,h,u);
  if(u.section==='scouts')return swarmDesk(g,u);
  if(u.section==='forage')return forageView(g,u);
  if(u.section==='watch'&&h&&!h.dead)return watchBoard(g,h);
  const main=!h||u.section==='map'?overview(g):h.dead?home(g,h):u.section==='health'?health(g,h):u.section==='site'?terrain(g,h):u.section==='monitor'?monitor(g,h,u):home(g,h);
  return `<div class="yardGrid"><div class="yardColumn">${landscape(g,u)}${recentScreen(g,true)}${yardActions(g,h)}${calendar(g,u)}</div><section class="workspace">
  ${(g.sites.length>1||countAt(g,g.location)>1)?fields(select('location','Property',siteTitles(g),g.location),h?select('jumpHive','Colony',hiveTitles(g),g.selected):''):''}
  ${tabs({home:'Hive',health:'Health',site:'Ground',monitor:'Monitor',map:'All stands'},h?u.section:'map')}
  ${!h||h.dead||u.section==='map'?clusterList(g):''}${main}</section></div>`;
}

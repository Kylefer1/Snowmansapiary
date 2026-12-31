import {dietControls} from './nutrition-ui.js?v=1-24-0';
import {doorControls,fightPause} from './door-ui.js?v=1-24-0';
import {winterControls,winterWatch} from './winter-ui.js?v=1-24-0';
import {SITES,PROFILES,DEV_SEEDS,WEATHER,CLIMATES} from './data.js?v=1-24-0';
import {hive,stamp,date,dollars} from './core.js?v=1-24-0';
import {brood,workers} from './colony.js?v=1-24-0';
import {SLOTS} from './vault.js?v=1-24-0';
import {siteTitles,hiveTitles} from './yard-ui.js?v=1-24-0';
import {button as b,esc,playerCopy,icon,tag,line,nav,lead,row,box,fold,form,select,input,number,tick,fields,hidden,submit,list,hint,options} from './ui.js?v=1-24-0';
export const pretty=slot=>slot==='developer'?'Developer save':'Campaign '+slot.at(-1);
const dev=(k,txt,v='',kind='')=>b('developer',txt,k,kind,`data-value="${esc(v)}"`);
const mapTitles=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,v.name||v.title]));
export const quality={auto:'Automatic',high:'High • 3D detail',low:'Light • 3D',flat:'Illustrated • 2D'};
export function saves(g,u){
  const slots=box('Local saves',hint('Stored in this browser on this device. Export a copy before clearing site data or moving devices.')+
    SLOTS.map(k=>{
      const r=u.meta[k];
      return line(pretty(k)+(k===u.slot?' • Current':''),r?playerCopy(r.name)+' • '+stamp(r.day,true):'Empty',row(
        r?b('load',k===u.slot?'Reload':'Open',k):k!=='developer'?b('load','New game',k):nav('developer','Create copy'),
        r?b('export','Export',k,'quiet'):'',r&&k!=='developer'?b('restart','Restart',k,'quiet'):''));
    }).join('')+
    row(b('import','Import file'),b('backup','Make backup'),b('export','Export current',u.slot))+
    fold('Restore a local snapshot',hint('Every action keeps one previous version. Manual backups and pre-change snapshots are separate. Restore never changes another game.')+
      row(b('restore','Previous version','previous'),b('restore','Manual backup','backup'),b('restore','Before major change','safety'))+
      (u.hasLegacy?hint('Your original pre-update file is still available. Download it to open with the earlier version.')+row(b('legacy','Export pre-update save'),...(u.earlier||[]).map(n=>b('prior','Export schema '+n,n))):''))+
    (g.retired&&g.exitValue&&!g.lab?b('enterprise','Start over with sale proceeds','','primary'):''));
  const prefs=g.settings;
  const appearance=`<label>Appearance<select data-appearance-picker>${Object.entries({system:'Match device',light:'Light',dark:'Dark'}).map(([v,title])=>`<option value="${v}" ${document.documentElement.dataset.appearance===v?'selected':''}>${title}</option>`).join('')}</select></label>`;
  const settings=box('Playback, sound & display',appearance+hint('Applies immediately to every save on this browser.')+form('settings',select('quality','Inspection graphics',quality,prefs.quality)+
      select('speed','Season playback speed', {slow:'Slow • about 2 seconds per day',regular:'Regular • about a second per day',fast:'Fast • about 2 days per second'},prefs.speed||'regular')+
    tick('sound','Inspection buzz',prefs.sound)+tick('ambient','Outdoor ambience',prefs.ambient)+tick('motion','Gentle motion',prefs.motion)+tick('mentor','Mae’s field notes',prefs.mentor),'Apply settings')+
    hint('Changing inspection graphics saves these preferences immediately. Open a new inspection to see the difference. Audio starts only after an interaction. The illustrated mode uses the same findings as the 3D model.'))+
    box('Time & vacation',hint('Season mode waits for you. Real time simulates one game day per elapsed 24 hours, with a 45-day cap and stops for swarms or losses. Switching clocks preserves the current game date.')+
      (g.started?fold('Vacation at sightings',hint('Optional in real time. A new swarm can start vacation pause automatically. Resume from the yard when you are ready.')+b('pauseOnSwarm',g.pauseOnSwarm?'Stop automatic vacation':'Pause at new swarms','','','aria-pressed="'+!!g.pauseOnSwarm+'"')):'')+
      (g.started?winterWatch(g)+fightPause(g):'')+
      row(b('pause',g.paused?'End vacation':'Vacation pause'),b('mode',g.mode==='calendar'?'Use Season mode':'Use Real time',g.mode==='calendar'?'season':'calendar')));
  const difficulty=box('Difficulty',form('difficulty',select('key','Profile',mapTitles(PROFILES),g.difficulty)+Object.values(PROFILES).map(v=>hint('<strong>'+v.title+'</strong> • '+v.detail)).join('')+
    fold('Custom overrides',tick('custom','Use custom risk and recovery',!!g.custom.risk)+number('risk','Risk scale %',Math.round((g.custom.risk||1)*100),50,160)+number('grace','Swarm window • days',g.custom.grace||3,2,9)+tick('rest','Confidence recovery days',g.custom.rest??false)),'Change difficulty'))+
    box('About this beta',hint('The county is fictional. Costs, harvest reserves, risk indices and outcomes are game assumptions. No actual treatment, legal, lending or medical advice. No real accounts or transactions.')+
      `<p><a href="field-guide.html">Field notes, sources & limitations</a></p>`+nav('developer','Developer Options'));
  return `<section class="page">${lead('Device & play style','Saves & settings',pretty(u.slot)+' • '+(u.vault?'Autosaves after each action':'Memory only • please export'))}<div class="columns">${slots}<div>${settings}</div><div>${difficulty}</div></div></section>`;
}
export function developer(g,u){
  const h=hive(g),test=g.lab;
  const intro=`<section class="page">${lead('Beta testing controls','Developer Options',test?'You are in a separate local test save. Developer actions take a recovery snapshot.':'Try infinite money, jump through seasons, stress-test a colony or explore advanced business features. No changes flow back to your campaign.')}`;
  const scenarios=box('Seeded scenarios',hint('Each preset replaces only the developer save. You can export your current test first.')+
    Object.entries({spring:'First spring',gate:'First flights & barn swallow',meadow:'Dry meadow',alert:'Crop alert',wasps:'Yellowjackets in a dearth',raids:'Two stands in a dearth',tray:'Ants on the sampling tray',jumper:'A jumper on the rim',outlook:'A changeable week in Liberal',scale:'An unexplained gain',survey:'Two views of the brood nest',keeper:'Worn cuffs in a dearth',pollen:'Three days at the entrance',bands:'Equal honey, different pollen',cooling:'Three stands in the heat',grain:'One worn end bar',seam:'A gap under the cover',tracks:'Tracks under the stand',nursery:'Cold spring & queen cups',change:'Mother and daughter',flight:'Windy mating window',rescue:'A borrowed frame',dry:'Drought & low flow',swarm:'Swarm in the yard',scouts:'The scouts decide',high:'Beyond reach',winter:'Snowbound hive',gap:'Honey across a gap',legacy:'Autumn left a mark',pests:'Mites, beetle, moth & spider',shop:'Equipment counter',returns:'Feeder returns & warranties',commercial:'201 hives & a crew',office:'Office action & fake fee',recovery:'Weak queenless neighbor',harvest:'Harvest with worn seals',delivery:'Two lots & delivery terms',terms:'One day between two bills'}).map(([key,title])=>line(title,'Seed '+DEV_SEEDS[key],b('scenario','Load',key))).join('')+
    (test?b('resetLab','Reset test save','','danger'):''),'tint');
  if(!test)return intro+`<div class="split">${box('Start a test copy',hint('Campaign, ledger, milestones and inventory remain separate. The copy starts in manual Season mode. If you haven’t bought bees, the test copy gets a starter hive.')+
    row(b('fork','Copy to Developer Options','','primary'),u.meta.developer?b('load','Resume test save','developer'):'',g.started?b('export','Export campaign',u.slot):''))}${scenarios}</div></section>`;
  const money=box('Test funds',list([['Balance',dollars(g.cash)],['Infinite money',g.infinite?'On':'Off']])+
    dev('infinite',g.infinite?'Turn off infinite money':'Turn on infinite money','','primary')+
    form('developer',fields(select('key','Operation',{cash:'Set exact cash',add:'Add cash'},'cash'),number('money','Dollars',500,0,100000000,.01)),'Update cash')+
    hint('Infinite money records an offsetting developer credit for each cost. Sales still post normally.'));
  const time=box('Clock & weather',row(b('pause',g.paused?'Resume':'Pause'),dev('step','Step 1 day',1),dev('step','Step 7 days',7),dev('step','Step 30 days',30))+
    hint('Step runs the full model even while paused. Jumps reposition the calendar without charging for skipped days.')+
    row(...['Spring','Summer','Fall','Winter'].map((title,i)=>b('season',title,[3,6,9,12][i])))+
    form('warp',input('date','Jump to game date',date(g.day).toISOString().slice(0,10),'required type="date" min="2027-04-01" max="2127-03-01"'),'Jump to date')+
    hint('Jumping to another date clears weather stops and saved outlooks in this test copy. Other records remain subject to their normal date rules.')+
    form('developer',select('value','Regional model',CLIMATES,g.climate),'Change weather model','climate')+
    hint('Changing the weather model releases fixed weather and drought. Saved issues keep their original forecasts.')+
    form('developer',fields(select('value','Weather',options(WEATHER),g.weather),number('days','Next days',14,1,366)),'Apply weather','weather'));
  const colony=box('Colony state',fields(select('location','Site',siteTitles(g),g.location),h?select('jumpHive','Hive',hiveTitles(g),g.selected):'')+
    (h?form('developer',fields(number('workers','Workers',Math.max(workers(h),500),500,95000),number('males','Drones',h.males,0,6000))+
      fields(number('brood','Brood',Math.min(52000,brood(h)),0,52000),select('queen','Queen',options(['laying','virgin','raising','absent']),h.queen))+
      fields(number('honey','Floral lb',Math.floor(h.honey/16),0,500),number('feed','Feed lb',Math.floor(h.feed/16),0,100))+
      fields(number('mites','Mites per 100',Math.round(h.mites*10)/10,0,45,.1),number('viral','Viral stress',Math.round(h.viral*10)/10,0,6,.1))+
      fields(number('beetles','Beetle pressure',Math.round(h.beetles),0,12),number('moth','Moth pressure',Math.round(h.moth),0,12))+
      tick('quarantine','Suspect brood disease • movement hold',h.quarantine)+hint('Applies all fields, redistributes age groups and clears old readings. A lost colony is revived. A protein portion on the hive will be discarded.'),'Apply colony values','colony')+dietControls(h)+winterControls(h)+doorControls(h)+(!h.dead?row(b('miteDesk','Sampling bench')):'')+
      (!h.dead&&h.queen==='laying'?fold('Test an aging queen',
        form('developer',fields(number('value','Queen age in days',Math.min(2400,h.queenAge),0,2400),number('wear','Laying stress index',Math.round((h.decline||0)*100),0,80))+
          hint('The 0–80 scale is fictional. Raise the age and index to explore an uneven brood pattern without forcing a replacement.'),'Set queen condition','queenCondition')):''):hint('Select a populated property first.')));
  const triggers=box('Reproduce an event',row(...Object.entries({swarm:'Swarm',visitor:'Visiting swarm',robbing:'Robbing',ants:'Ant trail',wasp:'Yellowjackets',mouse:'Mouse signs',skunk:'Night scratches',cut:'Hay cutting',drift:'Crop alert',spider:'Spider',silk:'Silk retreat',molt:'Molting retreat',cup:'Empty queen cup',charged:'Developing queen cell',change:'Start supersedure',orphan:'Queen loss',bee:'Single bee catch',fly:'Fly catch',sting:'Sting',handling:'Rough handling',sensor:'Sensor failure',tare:'Scale drift',loss:'Colony loss',clear:'Resolve events'}).map(([k,t])=>dev('event',t,k,k==='loss'?'danger':'')))+hint('One prey event per day. Resolving a nearby swarm returns its actual workers and queen.'));
  const goods=box('Inventory & land',dev('unlock','Unlock gear, skills, monitor & trade','','primary')+
    form('developer',fields(number('value','Open tank honey lb',Math.floor(g.bulk/16),0,100000),number('wax','Wax oz',g.wax,0,100000))+number('spares','Spare hive kits',g.gear.spare||0,0,1000),'Set inventory','inventory')+
    form('developer',select('value','Property',mapTitles(SITES),'orchard'),'Add property','property')+
    form('developer',number('value','Ranch hives to add',100,1,1000),'Add colonies','scale'));
  const paperwork=box('Sales & paperwork',dev('market','Stage Saturday with 12 jars','','primary')+hint('Simulates through the next available Saturday and supplies a test batch.')+
    row(...['action','publication','opposed','allowance','registered','scam'].map(k=>dev('paper',k==='scam'?'Fake demand':k==='action'?'Office action':k,k)))+
    dev('lateBuyer','Delay next buyer payment by 14 days')+
    hint('One unpaid wholesale receipt moves once. No other deposit or bill changes.')+
    row(nav('market','Visit market'),nav('office','Open desk'),b('cashDesk','Cash calendar')));
  return intro+row(b('campaign','Return to campaign','','primary'),b('export','Export test',u.slot),b('restore','Restore pre-change copy','safety'))+
    `<div class="columns"><div>${money}${time}${paperwork}</div><div>${colony}${triggers}</div><div>${goods}${scenarios}</div></div></section>`;
}

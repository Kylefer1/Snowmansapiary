/* Created by Kyle Fer | Snowman's Apiary | snowmansapiary.com */
'use strict';
(()=>{
const $=s=>document.querySelector(s),canvas=$('#arena'),overlay=$('#overlay'),dialog=$('#dialog');
if(!window.MeadowMutations||!window.MeadowProgression||!window.MeadowEngine||!window.MeadowControls||!window.MeadowRenderer){dialog.textContent='The game could not finish loading. Refresh the page to try again.';return;}
const progression=new MeadowProgression.Store((()=>{try{return localStorage}catch{return null}})());
const {UPGRADES}=MeadowProgression;
const {Game,WEAPONS,FUSIONS,ULTIMATES,ENEMIES,STAGES,CHARACTERS,weaponInfo,fusionInfo,WEAPON_LIMIT}=MeadowEngine;
const atlas=new Image();atlas.src='queen-art/insect-atlas.webp';const props=new Image();props.src='queen-art/hive-pickups.webp';
const heroes=new Image();heroes.src='queen-art/defenders-weapons.webp';
const mites=new Image();mites.src='queen-art/varroa-accurate.webp';
const renderer=new MeadowRenderer.Renderer(canvas,atlas,props,heroes,mites),audio=window.MeadowAudio?new MeadowAudio.Audio():null;
const music=window.MeadowMusic?MeadowMusic.mount(document,audio):null;
let selectedCharacter='queen',menuScreen='characters',gameSpeed=1,game=null,last=0,accumulator=0,lastHud=0,viewKey='',reel=null,reelGeneration=0,toastTimer,assetsReady=false,loadoutKey='',saved=progression.campaign;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;$('#gentle').checked=reduced;$('#sound').checked=true;
let soundStarting=null,soundRevision=0,soundFailureShown=false;
function ensureSound(){
 if(!audio||!$('#sound').checked)return Promise.resolve(false);if(audio.enabled&&(!audio.context||audio.context.state==='running'))return Promise.resolve(true);if(soundStarting){audio.unlock?.();return soundStarting;}
 const revision=soundRevision,pending=audio.setEnabled(true).then(ok=>{if(revision!==soundRevision||!$('#sound').checked)return false;if(!ok){if(!soundFailureShown)notify('Tap Test sound effects in Audio to retry.');soundFailureShown=true;}else soundFailureShown=false;return ok;}).catch(()=>{if(revision===soundRevision&&!soundFailureShown){notify('Tap Test sound effects in Audio to retry.');soundFailureShown=true;}return false;}).finally(()=>{if(soundStarting===pending)soundStarting=null});soundStarting=pending;return pending;
}
function unlockSound(event){if(event.target?.closest?.('#sound'))return;ensureSound();}
document.addEventListener('pointerdown',unlockSound,{capture:true,passive:true});document.addEventListener('click',unlockSound,{capture:true});document.addEventListener('keydown',event=>{if(!event.repeat&&['Enter',' '].includes(event.key))unlockSound(event)},{capture:true});
function save(){return progression.saveCampaign()}
function element(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el}
function notify(text,duration=4000){$('#toast').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',duration)}
function beginDialog(kicker,title,description){dialog.classList.remove('mutationDialog');dialog.replaceChildren();dialog.append(element('p',kicker,'kicker'),element('h1',title));dialog.querySelector('h1').id='dialogTitle';if(description)dialog.append(element('p',description,'menuIntro'));overlay.hidden=false;controls.setEnabled(false);document.body.classList.add('modal');reelGeneration++;reel=null;return dialog}
function action(name,fn,primary=false){const b=element('button',name,primary?'primary':'');b.type='button';b.onclick=fn;return b}
function actions(...buttons){const row=element('div',undefined,'dialogActions');row.append(...buttons);dialog.append(row)}
function weaponDef(id){return weaponInfo(id,game?.character||selectedCharacter)}
function fusionDef(id){return fusionInfo(id,game?.character||selectedCharacter)}
function fusionRecipe(id,ultimate=false){
 const def=ultimate?ULTIMATES[id]:fusionDef(id),card=element('section',undefined,'fusionRecipe'),row=element('div',undefined,'recipeEquation');
 card.setAttribute('aria-label',def.name+' recipe');
 def.pair.forEach((key,index)=>{if(index)row.append(element('b','+','recipeSymbol'));const name=ultimate?fusionDef(key).name:weaponDef(key).name,owned=ultimate?game?.fusionActive(key):game?.weapons[key]||0,part=element('div',undefined,'recipePart');part.append(guideImage(key,name),element('strong',name),element('small',ultimate?(owned?'FUSION OWNED':'FUSION NEEDED'):`${owned} / 5`));row.append(part)});
 row.append(element('b','→','recipeSymbol'));const result=element('div',undefined,'recipePart recipeResult');result.append(guideImage(id,def.name),element('strong',def.name),element('small',ultimate?'SUPER WEAPON':'FUSED WEAPON'));row.append(result);card.append(row);
 const complete=ultimate?game?.ultimates[id]:game?.fused[id],ready=ultimate?game?.readyUltimates().includes(id):game?.readyFusions().includes(id);card.classList.toggle('recipeReady',!!ready);card.classList.toggle('recipeComplete',!!complete);
 card.append(element('p',complete?'FORGED · Your ingredients have combined.':ready?ultimate?'READY · Open a boss chest.':'READY · Open a treasure chest to combine these weapons.':ultimate?'Combine both fusions in a boss chest in Crownfall or a mutation arena.':'Reach rank 5 with both ingredients, then open a chest.','recipeStatus'));return card;
}
function buildStatus(){
 const used=game.weaponLoadout().length,section=element('section',undefined,'buildStatus');section.append(element('strong',`WEAPON SLOTS ${used} / ${WEAPON_LIMIT}`),element('p',used>=WEAPON_LIMIT?'Loadout full. Improve your equipped weapons or forge a fusion to free one slot.':'Choose your next weapon carefully. Each new weapon uses one slot.'));
 section.append(element('small','Nectar Reach, permanent character perks and temporary swarms do not use weapon slots.'));return section;
}
function fusionProgress(){
 const wrap=element('section',undefined,'fusionProgress');wrap.append(element('h2','Plan your fusions'));
 const ids=Object.keys(FUSIONS).filter(id=>FUSIONS[id].pair.some(key=>game.weapons[key]>0)||game.fused[id]);for(const id of ids)wrap.append(fusionRecipe(id));return wrap;
}
function defenderArt(id,label){
 const art=guideImage(id,label);
 if(id==='queen'){
   art.classList.add('queenPortrait');
   art.style.backgroundSize='353.17% 300%';
   art.style.backgroundPosition='0% 0%';
 }
 return art;
}
function guideImage(kind,label){
 if(M?.art[kind]!==undefined){
   const index=M.art[kind],icon=element('span',undefined,'manualArt mutantIcon');
   icon.style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*100)+'%';
   icon.setAttribute('role','img');icon.setAttribute('aria-label',label);
   return icon;
 }
 if(['firecracker','heavy','dynamite','overkill','snowshot'].includes(kind)){const img=element('img',undefined,'manualArt upgradeImage');img.src='queen-art/'+kind+'.webp';img.alt=label;return img;}
 if(ULTIMATES[kind]){const pair=ULTIMATES[kind].pair,art=guideImage(pair[0],label),second=guideImage(pair[1],'');art.classList.add('ultimateArt');second.setAttribute('role','presentation');second.setAttribute('aria-hidden','true');art.append(second);return art;}
 const el=element('span',undefined,'manualArt');el.setAttribute('role','img');el.setAttribute('aria-label',label);
 const weapons=['guard','jelly','pollen','propolis','orbit','wing','royal','bloom','shield'];
 const extra={snowman:0,lance:3,disc:4,bolt:5,storm:5}[kind]??(kind==='wing'&&(game?.character||selectedCharacter)==='snowman'?1:undefined);
 if(extra!==undefined){el.style.backgroundImage='url("queen-art/defenders-weapons.webp")';el.style.backgroundSize='300% 200%';el.style.backgroundPosition=`${extra%3*50}% ${Math.floor(extra/3)*100}%`;}
 else if(weapons.includes(kind)){const index=weapons.indexOf(kind);el.style.backgroundImage='url("queen-art/weapon-icons.webp")';el.style.backgroundSize='300% 300%';el.style.backgroundPosition=`${index%3*50}% ${Math.floor(index/3)*50}%`;}
 else{const propIndex={wildHive:0,honeycomb:1,super:2,magnet:2,pickup:2}[kind],prop=propIndex!==undefined,rect=prop?[propIndex*724,0,724,724]:(MeadowRenderer.rects?.[kind]||[0,0,362,362]),size=72,scale=Math.min(size/rect[2],size/rect[3]);el.style.backgroundImage=`url("queen-art/${prop?'hive-pickups':'insect-atlas'}.webp")`;el.style.backgroundSize=`${(prop?2172:1448)*scale}px ${(prop?724:1086)*scale}px`;el.style.backgroundPosition=`${(76-rect[2]*scale)/2-rect[0]*scale}px ${(76-rect[3]*scale)/2-rect[1]*scale}px`;}
 return el;
}
function focusDialog(){dialog.scrollTop=0;dialog.focus({preventScroll:true})}
const flightAvailable=!!(window.MeadowMigration&&window.MeadowFlightArt);
const wagonAvailable=!!(window.MeadowWagon&&window.MeadowWagonArt);
let flightOrigin='characters',arenaZoom=null;
function restoreArena(){
 if(arenaZoom!==null){
   game=null;
   controls.setZoom(arenaZoom);renderer.zoom=renderer.targetZoom;
   arenaZoom=null;
 }
 $('#xpMeter').setAttribute('aria-label','Experience');
 $('#specialMeter').setAttribute('aria-label','Stationary special charge');
 $('#loadout').setAttribute('aria-label','Equipped abilities');
}
function flightEntry(){
 if(!flightAvailable&&!wagonAvailable)return;
 const wrapper=element('section',undefined,'bonusChoice');
 wrapper.append(element('p','Want to farm some beeswax? These short bonus games earn more as you unlock campaign stages.','farmHint'),element('div','Bonus levels · Replay anytime for beeswax','bonusTitle'),element('div',`Bonus reward tier ${saved.unlocked} · ${MeadowProgression.bonusMultiplier(saved.unlocked)}× beeswax`,'routePayout'));
 const pair=element('div',undefined,'bonusPair');
 function tile(wagon){
   const card=action('',()=>flightBriefing(menuScreen,wagon?'wagon':'migration'));
   card.className='flightEntry'+(wagon?' wagonEntry':'');card.disabled=!assetsReady;
   const symbol=defenderArt(wagon?'snowman':'queen','');
   symbol.setAttribute('aria-hidden','true');
   const text=element('span');
   text.append(element('small',wagon?'NIGHT RIDE  ·  SNOWMAN':'BONUS FLIGHT  ·  QUEEN BEE'),element('strong',wagon?'Moonlight Move':'Hive Migration'));
   card.append(symbol,text,element('span','→','flightGo'));pair.append(card);
 }
 if(flightAvailable)tile(false);
 if(wagonAvailable)tile(true);
 wrapper.append(pair);dialog.append(wrapper);
}
function flightGuide(){
 const link=element('a','See how real swarms move →','flightLearn');
 link.href='inside-the-hive.html#swarm';dialog.append(link);
}
function flightBriefing(origin='characters',id='migration'){
 const wagon=id==='wagon',scenic=id==='scenic',multiplier=MeadowProgression.bonusMultiplier(saved.unlocked);
 flightOrigin=origin;menuScreen=id;viewKey=id;game=null;
 mapButton.hidden=true;$('#runHud').hidden=true;$('#pause').disabled=true;
 document.body.className='menu';
 if(wagon)beginDialog('Bonus level  ·  Snowman','Moonlight Move','Wax moths are after the hive. Pull it across the moonlit yard to the flowering trees.');
 else beginDialog('Bonus flight  ·  Queen Bee','Hive Migration','Leave the cluster on the branch and bring your swarm to a new hive across Willow Creek.');
 document.body.classList.remove('modal');
 const panel=element('div',undefined,'flightBrief'+(wagon?' nightBrief':''));
 const trail=element('div',undefined,'flightRoute');
 for(const name of wagon?MeadowWagon.legs:MeadowMigration.legs)trail.append(element('span',name));
 const notes=element('div',undefined,'flightNotes');
 const row=(tag,text)=>{const p=element('p');p.append(element('strong',tag),element('span',text));notes.append(p);};
 if(wagon){
   row('Steer the wagon','You walk right automatically. Drag up or down, move your mouse, or use the arrow keys. Right speeds up and left slows down. The wagon follows your turns.');
   row("Catch fireflies",`Every 5 fireflies earn ${multiplier} beeswax. Every 10 restore up to 10 hive health and light a shield for 4 seconds. Earn ${multiplier} beeswax at each quarter and ${12*multiplier} on arrival.`);
   row('Watch for dives','You throw automatically. Use the aim stick to pick a direction. When a red line appears, wait for the dive, then dodge. More moths fly near the pond.');
 }else{
   row('Steer the queen','Fly right automatically. Drag up or down, move your mouse, or use WASD or the arrows. Right speeds you up. Left slows you down.');
   row("Follow the gold",`Every 5 gold markers earn ${multiplier} beeswax. Every 10 add a guard and heal up to 8 health. Earn ${multiplier} more beeswax at each quarter of the route.`);
   row("Trust your escort",`Start with 12 guards. They attack on their own. Use the aim stick to favor a direction. Reach the hive for ${10*multiplier} extra beeswax.`);
 }
 panel.append(trail);
 if(!wagon){
   const options=element('div',undefined,'bonusRoutes');
   for(const [key,label] of [['migration','Short flight · 1:25'],['scenic','Scenic route · 2:25']]){
     const choice=action(label,()=>flightBriefing(origin,key));
     choice.setAttribute('aria-pressed',String(key===id));options.append(choice);
   }
   panel.append(options);
 }
 const total=wagon?MeadowWagon.COUNT:scenic?MeadowMigration.SCENIC_COUNT:MeadowMigration.COUNT;
 panel.append(element('div',`Bonus reward tier ${saved.unlocked} · ${multiplier}× beeswax`,'routePayout'));
 panel.append(element('div',(wagon?'About 1:50 · ':'')+total+(wagon?' fireflies':' gold markers')+' · Up to '+(((wagon?16:14)+Math.floor(total/5))*multiplier)+' beeswax','routePayout'),notes);
 dialog.append(panel);
 const best=saved.best[id];
 if(best)dialog.append(element('p','Personal best · '+best.marks+' of '+total+(wagon?' fireflies':' markers')+' · '+formatTime(best.time),'bestRun'));
 const play=action(assetsReady?(wagon?'Pull the wagon →':'Leave the cluster →'):'Loading artwork…',()=>startBonus(id),true);play.disabled=!assetsReady;
 actions(play,action(origin==='stages'?'Back to stages':'Back to characters',origin==='stages'?stageSelect:characterSelect));
 if(!wagon)flightGuide();focusDialog();
}
function startBonus(id){
 const wagon=id==='wagon';
 if(!assetsReady||!(wagon?wagonAvailable:flightAvailable))return;
 clearTimeout(toastTimer);$('#toast').textContent='';
 selectedCharacter=wagon?'snowman':'queen';renderer.previewCharacter=selectedCharacter;
 if(arenaZoom===null)arenaZoom=controls.zoom||1;
 const Route=wagon?MeadowWagon.Wagon:MeadowMigration.Migration;
 game=new Route({permanent:progression.build(selectedCharacter),scenic:id==='scenic',waxMultiplier:MeadowProgression.bonusMultiplier(saved.unlocked)}).start();
 progression.begin(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
 renderer.reset();controls.reset();controls.setZoom(1);renderer.zoom=1;
 accumulator=0;last=performance.now();viewKey='';loadoutKey='';
 $('#runHud').hidden=false;document.body.className=wagon?'migrating hauling':'migrating';
 $('.healthMeter').setAttribute('aria-label',wagon?'Hive health':'Queen health');
 $('#xpMeter').setAttribute('aria-label',wagon?'Distance to the orchard completed':'Distance to the hive completed');
 $('#specialMeter').setAttribute('aria-label',wagon?'Fireflies toward next shield':'Gold markers toward next guard');
 $('#loadout').setAttribute('aria-label',wagon?'Wagon and fireflies':'Swarm');
 syncView();hud();canvas.focus({preventScroll:true});audio?.cue('wave');
}
function flightHud(){
 const g=game,q=g.queen,pct=Math.floor(g.progress*100),marks=g.collected,wagon=g.wagon;
 const alert=$('#eventAlert'),message=g.banner>0&&g.state==='playing'?g.message:'';
 alert.className='';if(alert.textContent!==message)alert.textContent=message;
 $('#waveText').textContent=g.location.toUpperCase();$('#timeText').textContent=formatTime(g.time);
 $('#levelText').textContent=wagon?'YARD  →':'HIVE  →';$('#xpText').textContent=pct+'%';
 $('#xp').style.width=g.progress*100+'%';$('#xpMeter').setAttribute('aria-valuenow',String(pct));
 $('#healthText').textContent=(wagon?'Hive ♥ ':'♥ ')+Math.ceil(q.hp)+' / '+q.max;
 $('#healthText').setAttribute('aria-label',(wagon?'Hive ':'Queen ')+Math.ceil(q.hp)+' of '+q.max);
 $('#healthFill').style.width=Math.max(0,q.hp/q.max*100)+'%';
 $('.healthMeter').classList.toggle('lowHealth',q.hp/q.max<=.35);
 $('.healthMeter').classList.toggle('criticalHealth',q.hp/q.max<=.18);
 $('#healthText').classList.toggle('criticalText',q.hp/q.max<=.18);
 const key=g.stage+'-'+(wagon?g.kills:g.guards.length)+'-'+marks;
 if(key!==loadoutKey){
   loadoutKey=key;
   $('#loadout').replaceChildren(element('span',wagon?g.kills+' stopped':g.guards.length+' guards','abilityTag'),element('span',marks+' / '+g.totalMarks+(wagon?' fireflies':' gold'),'abilityTag'));
 }
 const filled=marks===g.totalMarks?10:marks%10;
 $('#specialLabel').textContent=g.settling?'HOME':wagon?'LANTERN':'ESCORT';
 $('#specialFill').style.width=filled*10+'%';$('#specialMeter').setAttribute('aria-valuenow',String(filled*10));
 $('#specialText').textContent=g.settling?'Settling in':g.shield>0?'Shield · '+Math.ceil(g.shield)+'s':marks===g.totalMarks?'Trail complete':(10-filled)+(wagon?' to shield':' to next guard');
 $('#waxRun').textContent='+'+g.wax+' beeswax';
}
function flightEnd(won){
 const g=game,wagon=g.wagon;
 progression.credit(g);
 const previous=saved.best[g.stage];
 let best=false;
 if(won&&(!previous||previous.marks<g.collected||previous.marks===g.collected&&g.time<previous.time)){
   saved.best[g.stage]={marks:g.collected,time:g.time};best=true;
 }
 const persisted=save(),pct=Math.floor(g.progress*100)+'%';
 const result=wagon?(won?'The hive is safe under the flowering trees. By sunrise, the bees will have a whole orchard to explore.':'The wagon made it '+pct+' of the way. Follow the fireflies to earn a shield and repair the hive.'):
   (won?'Your queen is inside. The last of the workers are settling in, ready to build new comb.':'The swarm made it '+pct+' of the way. Follow the gold to recruit more guards.');
 beginDialog(g.stageInfo.name+'  ·  '+formatTime(g.time),won?'Home at last':wagon?'Wagon stalled':'Flight interrupted',result);
 dialog.append(element('p',g.collected+' / '+g.totalMarks+(wagon?' fireflies  ·  ':' gold markers  ·  '+g.guards.length+' guards  ·  ')+g.kills+' threats stopped','flightResults'));
 if(best)dialog.append(element('p',wagon?'New best ride!':'New best flight!','bestRun'));
 dialog.append(element('p','+'+g.wax+' beeswax  ·  '+progression.data.beeswax+' available','waxBalance'));
 if(!persisted||!progression.persisted)dialog.append(element('p','Saving is unavailable. Your progress lasts for this visit.','saveWarning'));
 actions(action(wagon?'Ride again':'Fly again',()=>startBonus(g.stage),true),action('Choose a stage',stageSelect),action('Characters & upgrades',characterSelect));
 if(!wagon)flightGuide();audio?.cue(won?'victory':'defeat');focusDialog();
}
function pauseFlight(){
 const wagon=game.wagon,name=game.stageInfo.name,mode=wagon?'ride':'flight';
 const hint=wagon?'Catch fireflies and dodge the wax moths. A few mosquitoes are out here too.':'Steer up or down through the gold. Your guards will intercept the attackers.';
 beginDialog(name+'  ·  '+Math.floor(game.progress*100)+'%',wagon?'Parked in the yard':'The swarm is waiting',hint+' You keep the beeswax you’ve earned if you leave.');
 function resume(){pause();canvas.focus({preventScroll:true});}
 actions(action('Resume '+mode,resume,true),action('Leave '+mode,()=>{
   beginDialog(name,'Leave the '+mode+'?','Your beeswax stays with you. The next '+mode+' starts back at the '+(wagon?'barn.':'cluster.'));
   actions(action(wagon?'Keep moving':'Keep flying',resume,true),action('End '+mode,characterSelect));focusDialog();
 }));
 focusDialog();
}
// Mutation arenas have their own screen. The five-stage campaign remains the route payout key.
const M=window.MeadowMutations;
let mutationOrigin='characters',mutationTab='arenas';
function mutationEntry(){
 if(!M)return;
 const card=action('',()=>mutationsMenu(menuScreen));card.disabled=!assetsReady;
 card.className='mutationEntry';
 const words=element('span');
 words.append(element('small','ENDGAME  ·  AFTER THE BLOOM'),element('strong','Mutation arenas & upgrades'),element('span',progression.highest<6?'Clear The Last Apiary to enter':saved.best[8]?.cleared?'All three arenas cleared':STAGES[progression.highest].name));
 const portrait=guideImage('loyal','');portrait.setAttribute('aria-hidden','true');
 card.append(portrait,words,element('b','→'));
 dialog.append(card);
}
function mutationToolbar(tab){
 const top=element('div',undefined,'mutationTools');
 const back=action('← Back',()=>mutationOrigin==='stages'?stageSelect():characterSelect());
 top.append(back,element('strong',`BEESWAX · ${progression.data.beeswax}`,'mutWallet'));
 const nav=element('div',undefined,'mutationNav');
 for(const [key,label] of [['arenas','Arenas'],['genes','Mutations']]){
    const b=action(label,()=>mutationsMenu(mutationOrigin,key));
    b.setAttribute('aria-pressed',String(key===tab));nav.append(b);
 }
 top.append(nav);dialog.append(top);
}
function mutationsMenu(origin='characters',tab='arenas',message=''){
 if(!M)return;
 if(game)progression.credit(game);
 game=null;menuScreen='mutations';mutationOrigin=origin;mutationTab=tab;viewKey='mutations';
 controls.setEnabled(false);document.body.className='menu';mapButton.hidden=true;
 $('#runHud').hidden=true;$('#pause').disabled=true;$('#eventAlert').textContent='';audio?.update(null);
 beginDialog('Queen of the Meadow 2.1','After the Bloom');
 document.body.className='menu';dialog.classList.add('mutationDialog');
 mutationToolbar(tab);
 if(message){const msg=element('p',message,'mutationMessage');msg.setAttribute('role','status');dialog.append(msg);}
 if(tab==='arenas')arenaCards();else mutationStore();
 focusDialog();
}
function arenaCards(){
 dialog.append(element('p','Survive the waves. Break both shields by hunting the gold-marked wardens. Defeat the last boss and clear the field.','mutationLead'));
 if(progression.highest===5&&saved.best[5]?.wave===45)dialog.append(element('p','This older record shows wave 45 without a clear. Win The Last Apiary again to open the first arena.','mutationMessage'));
 const grid=element('div',undefined,'realmGrid');
 for(const [key,def] of Object.entries(M.stages)){
   const id=Number(key),open=progression.canEnter(id),cleared=saved.best[id]?.cleared;
   const card=element('article',undefined,'realmCard realm'+id+(open?'':' locked'));
   card.style.setProperty('--tint',def.color);
   const scene=element('div',undefined,'realmImage');
   const icon=guideImage(def.boss,M.enemies[def.boss].name);
   scene.append(icon,element('span',cleared?'CLEARED':open?'OPEN':'LOCKED','realmState'),element('b','0'+id));
   const info=element('div',undefined,'realmInfo');
   info.append(element('h2',def.name),element('strong',M.enemies[def.boss].name),element('p',def.description));
   const facts=element('dl',undefined,'realmFacts');
   for(const [name,value] of [['Waves',def.waves],['Base wax',def.baseWax+'×'],['Per mutant boss','+'+def.bossWax],['Clear bonus','+'+def.clearWax]]){
     facts.append(element('dt',name),element('dd',String(value)));
   }
   info.append(facts);
   const b=action(open?(cleared?'Replay arena':'Enter arena'):`LOCKED · Beat ${STAGES[id-1].name} to unlock`,()=>{if(open&&assetsReady)start(id)},open);
   b.disabled=!open||!assetsReady;
   info.append(b);card.append(scene,info);grid.append(card);
 }
 dialog.append(grid);
 const pick=element('div',undefined,'mutationPlayer');
 pick.append(element('span',`Playing as ${CHARACTERS[selectedCharacter].name}`),action('Change character',characterSelect));
 dialog.append(pick,element('p','Start with a rank-five main weapon, rank-three fusion partner and rank-two Nectar Reach. Boss chests can forge super weapons. You keep all earned wax after a loss.','safetyNote'));
}
function mutationStore(){
 const choose=element('div',undefined,'mutationPlayer');
 for(const [key,d] of Object.entries(CHARACTERS)){
   const b=action(d.name,()=>{selectedCharacter=key;renderer.previewCharacter=key;mutationsMenu(mutationOrigin,'genes')});
   b.setAttribute('aria-pressed',String(key===selectedCharacter));choose.append(b);
 }
 dialog.append(choose,element('p','Permanent in every campaign stage and mutation arena. No weapon slot needed. Shared traits work for both defenders.','mutationLead'));
 const grid=element('div',undefined,'genesGrid');
 for(const [id,d] of Object.entries(M.mutations)){
   if(d.character&&d.character!==selectedCharacter)continue;
   const bought=progression.active(id,selectedCharacter),open=progression.canEnter(d.stage);
   const card=element('article',undefined,'geneCard'+(bought?' owned':''));
   const copy=element('div',undefined,'geneText'),price=element('div',undefined,'genePrice');
   copy.append(element('small',d.character?CHARACTERS[d.character].name:'Both defenders'),element('h2',d.name),element('p',d.description));
   const buy=action(bought?'Active':!open?'Locked':progression.data.beeswax<d.cost?'Save more wax':'Unlock mutation',()=>confirmMutation(id),true);
   buy.disabled=bought||!open||progression.data.beeswax<d.cost;
   price.append(element('strong',d.cost+' beeswax'),buy);
   if(!bought){
     const need=element('small',open?'Available':`LOCKED · Beat ${STAGES[d.stage-1].name} to unlock`);
     if(open&&progression.data.beeswax<d.cost)need.textContent=(d.cost-progression.data.beeswax)+' more beeswax';
     price.append(need);
   }
   card.append(guideImage(d.art,d.name),copy,price);grid.append(card);
 }
 dialog.append(grid);
}
function confirmMutation(id){
 const d=M.mutations[id];
 beginDialog('Permanent mutation',d.name,d.description);
 const selected=selectedCharacter;
 dialog.append(guideImage(d.art,d.name),element('p',d.character?CHARACTERS[d.character].name:'Both defenders','menuIntro'),
   element('p',`BEESWAX · ${progression.data.beeswax} → ${progression.data.beeswax-d.cost}`,'waxBalance'));
 actions(action('Cancel',()=>mutationsMenu(mutationOrigin,'genes')),action('Buy for '+d.cost+' beeswax',()=>{
    const ok=progression.mutate(id,selected);
    if(ok)audio?.cue('fusion');
    mutationsMenu(mutationOrigin,'genes',ok?'Mutation active. It will carry into your next run.':'Purchase could not be saved. No beeswax spent.');
 },true));focusDialog();
}
function mutantTally(n){
 return n===1?'1 mutant boss defeated':n+' mutant bosses defeated';
}
function mutationStatus(g){
 const m=g.mutant,last=m.finalId&&g.enemies.find(e=>e.id===m.finalId),bar=$('#mutationMeter');
 if(last){
   if(bar.hidden||bar.dataset.boss!==last.type){
     bar.hidden=false;bar.dataset.boss=last.type;bar.style.setProperty('--tint',last.color);
     $('#mutantName').textContent=last.name;
   }
   const pct=Math.ceil(100*last.hp/last.max);
   if(bar.dataset.pct!==String(pct)){
     bar.dataset.pct=String(pct);
     $('#mutantLife').textContent=pct+'%';
     $('#mutationMeter .mutantBar').setAttribute('aria-valuenow',String(pct));
     $('#mutationMeter i').style.width=pct+'%';
   }
 }else if(!bar.hidden)bar.hidden=true;
 if(m.casts.length)return [...new Set(m.casts.map(c=>M.attacks[c.type]))].join(' · ');
 if(last&&M.warded(g,last))return 'Break the shield · Defeat the gold wardens';
 if(last)return 'Shield down · Attack the boss';
 if(m.finalId&&!g.endless)return 'Finish the remaining enemies';
 return g.stageInfo.name+' · '+mutantTally(m.cleared);
}
function mutationEvent(e){
 if(e.type==='ascend'){notify(e.name+' · '+'Final battle');audio?.cue('boss');}
 else if(e.type==='ward'){notify('Break the shield · Defeat the gold wardens');audio?.cue('boss',.7);}
 else if(e.type==='exposed'){notify('Shield down · Attack the boss');audio?.cue('armorbreak');}
 else if(e.type==='pheromone'){notify('Pheromone Pulse · Swarm stunned',1800);audio?.cue('fusion',.65);}
 else if(e.type==='tamed'){notify('A Crown Hornet joined your guard',1600);audio?.cue('reward',.5);}
 else if(e.type==='shellbreak'){notify('Amber shield absorbed the hit',1400);audio?.cue('armorbreak');}
}

function characterSelect(){
 if(game)progression.credit(game);restoreArena();game=null;menuScreen='characters';viewKey='characters';loadoutKey='';controls.setEnabled(false);mapButton.hidden=true;document.body.className='menu';$('#runHud').hidden=true;$('#pause').disabled=true;$('#dash').disabled=true;$('#eventAlert').textContent='';audio?.update(null);
 beginDialog('Queen of the Meadow 2','Choose your defender','Each character has different permanent upgrades. Choose one, spend your beeswax, then continue to the stages.');document.body.classList.remove('modal');
 const cards=element('div',undefined,'characterCards');for(const [id,hero] of Object.entries(CHARACTERS)){const b=element('button',undefined,'characterCard '+id);b.type='button';b.disabled=!assetsReady;const art=defenderArt(id,hero.name);b.append(art,element('strong',hero.name),element('span',hero.description),element('small',id==='queen'?'UNIQUE UPGRADES · Guard training, Royal Sting, command, resilience':'UNIQUE UPGRADES · Explosive snowballs, Snow Shot'));b.setAttribute('aria-pressed',String(selectedCharacter===id));if(selectedCharacter===id)b.classList.add('selectedCharacter');b.onclick=()=>{selectedCharacter=id;renderer.previewCharacter=id;characterSelect();showCharacterUpgrades()};cards.append(b);}dialog.append(cards);
 dialog.append(element('p','Guard Bees aim for nearby enemies. The Snowman throws spreading snowball volleys that shove enemies back. Both can learn the new Stinger Lance, Wax Disc and Honey Bolt.','menuHelp'));if(!assetsReady)dialog.append(element('p','Loading defender artwork…','assetStatus'));
 const hint=element('p',`${CHARACTERS[selectedCharacter].name} selected. Scroll down to choose character-specific upgrades before starting. Shared upgrades work for both defenders.`,'upgradeHint');hint.id='selectedUpgradeHint';dialog.append(hint);
 const menuActions=element('div',undefined,'dialogActions characterActions');menuActions.append(action('View '+CHARACTERS[selectedCharacter].name+' upgrades',showCharacterUpgrades),action('Continue with '+CHARACTERS[selectedCharacter].name,stageSelect,true));dialog.append(menuActions);permanentShop();mutationEntry();flightEntry();actions(action('Weapons & enemies',fieldGuide));focusDialog();
}
function permanentShop(){
 const build=progression.build(selectedCharacter),balance=element('p',`BEESWAX · ${progression.data.beeswax}`,'waxBalance');dialog.append(balance);
 dialog.append(element('p','Earn one beeswax per 20 seconds survived, one per 15 defeats, and three per five waves. Crownfall doubles those earnings, adds three per arena boss, and awards 100 for a clear. Ashfall doubles base earnings and awards 180 for a clear; The Last Apiary triples base earnings and awards 300. Their hornet bosses add two and three beeswax respectively. Earned beeswax stays after a loss. Saves belong to this browser and device. Clearing site data removes them.','safetyNote'));
 if(!progression.persisted)dialog.append(element('p','Saving is unavailable here. Your purchases last for this visit.','saveWarning'));
 const ranks=element('div',undefined,'startingRanks');for(const [id,w] of Object.entries(WEAPONS)){const base=id===CHARACTERS[selectedCharacter].weapon?CHARACTERS[selectedCharacter].rank:0,rank=id==='guard'&&selectedCharacter==='queen'?2+build.guard:base;ranks.append(element('span',`${weaponInfo(id,selectedCharacter).name}: ${rank}/5`));}ranks.append(element('span',`Snow Shot: ${build.spear}/3`));
 const characterHeading=element('h2',CHARACTERS[selectedCharacter].name+' upgrades');characterHeading.id='characterUpgradeHeading';characterHeading.tabIndex=-1;dialog.append(characterHeading,element('p','These permanent upgrades belong to '+CHARACTERS[selectedCharacter].name+'. Choose what fits your next run.','upgradeSectionHelp'));
 if(progression.canEnter(6)){
   const shortcut=action('View permanent mutations',()=>mutationsMenu('characters','genes'));
   shortcut.className='mutationShortcut';shortcut.disabled=!assetsReady;
   dialog.append(shortcut);
 }
 const shop=element('div',undefined,'permanentGrid'),sharedShop=element('div',undefined,'permanentGrid');for(const [id,def] of Object.entries(UPGRADES)){
  if(def.character&&def.character!==selectedCharacter)continue;const current=progression.data.upgrades[id],next=Math.min(current+1,def.max),maxed=current===def.max,card=element('article',undefined,'permanentCard'),art=id==='explosive'?['firecracker','heavy','dynamite','overkill'][Math.min(3,current)]:def.art;
  card.append(guideImage(art,def.name),element('h3',id==='explosive'?def.names[next]:def.name),element('p',`Owned: ${id==='explosive'?def.names[current]:current+' / '+def.max}`,'rank'),element('p',def.description(next)));
  const buy=action(maxed?'Fully upgraded':`Buy for ${def.costs[current]} beeswax`,()=>{if(progression.buy(id,selectedCharacter)){audio?.cue('reward');characterSelect();}else notify('That upgrade is not available.');});buy.disabled=maxed||progression.data.beeswax<def.costs[current];card.append(buy);(def.shared?sharedShop:shop).append(card);
 }dialog.append(shop,element('h2','Shared upgrades'),element('p','These purchases improve both characters.','upgradeSectionHelp'),sharedShop,element('h2','Starting weapon ranks'),ranks);
 if(selectedCharacter==='snowman'){
  const row=element('div',undefined,'equipmentRow');for(let tier=0;tier<=progression.data.upgrades.explosive;tier++){const b=action(UPGRADES.explosive.names[tier],()=>{progression.equip(tier);characterSelect();});b.setAttribute('aria-pressed',String(tier===progression.data.equipped));row.append(b);}dialog.append(element('h2','Equipped snowballs'),row);
 }
 dialog.append(element('p',selectedCharacter==='queen'?'Royal Call: hold still for six seconds to summon helpers. Their stings heal 1% of actual health damage, up to 18 health per activation. Helpers retrieve nearby nectar and healing drops. 35-second recharge.':'Blizzard: hold still for six seconds to freeze visible ordinary enemies for ten seconds. Bosses freeze briefly, then move slower. Frozen kills restore two health, up to 24 per activation. 42-second recharge.','menuHelp'));
}
function showCharacterUpgrades(){const target=$('#characterUpgradeHeading');if(!target)return;target.scrollIntoView?.({block:'start',behavior:'auto'});target.focus({preventScroll:true});}
function stageSelect(){
 restoreArena();
 menuScreen='stages';game=null;loadoutKey='';viewKey='menu';controls.setEnabled(false);mapButton.hidden=true;document.body.className='menu';$('#runHud').hidden=true;$('#pause').disabled=true;$('#dash').disabled=true;audio?.update(null);$('#eventAlert').textContent='';
 beginDialog('Snowman’s Apiary presents','Queen of the Meadow 2','Keep moving. Gather nectar, grow your swarm and fight through the meadow. Every 30 seconds brings a stronger wave.');document.body.classList.remove('modal');
 mutationEntry();
 flightEntry();
 const cards=element('div',undefined,'stageCards');
 for(let id=1;id<=MeadowProgression.STANDARD;id++){const stage=STAGES[id],locked=!progression.canEnter(id),b=element('button',undefined,`stageCard ${id===5?'lastApiary':id===4?'ashfall':id===3?'crownfall':id===2?'dusk':''}`);b.type='button';b.disabled=locked;const artwork=element('span',undefined,'stageArtwork stageArtwork'+id);artwork.setAttribute('aria-hidden','true');b.append(artwork,element('span',`STAGE 0${id}`,'stageNum'),element('strong',stage.name),element('small',stage.description),element('span',locked?`LOCKED · Beat ${STAGES[id-1].name} to unlock`:`${stage.waves} waves · ${Math.round(stage.duration/60*10)/10} minutes + final clear`,'stageStatus'));b.onclick=()=>start(id);cards.append(b)}
 dialog.append(element('p',`Playing as ${CHARACTERS[selectedCharacter].name}`,'selectedHero'),element('p',`${WEAPON_LIMIT} weapon slots. Fusing two weapons frees one slot. Nectar Reach and permanent character perks stay separate.`,'loadoutHelp'),cards);
 const best=saved.best[1];if(best)dialog.append(element('p',`Best meadow run: wave ${Math.min(STAGES[1].waves,best.wave||1)} · ${best.kills||0} enemies defeated`,'bestRun'));
 dialog.append(element('p','Mouse follows your pointer. WASD or arrows also move. Attacks aim automatically; on touchscreens, use the left stick or touch the playfield and drag to move. The right stick aims. Stand still with enemies nearby to fill your special meter. Royal Call summons helpers; Blizzard freezes foes. Movement drains unfinished charge.','menuHelp'),element('p','Upgrade both matching abilities to rank five, then find a chest for a fusion. Explore for abandoned hives: break them for healing honeycomb, a temporary royal swarm, or an XP Sweep that draws in all nectar already on the map. Pinch or use the mouse wheel to zoom. Tap Map to see the full arena and tap again to return to your previous zoom. Set game speed from 1× to 4× at the top. Beat Thistle Dusk to unlock Crownfall Arena. That extreme boss stage starts with all four fusions; boss chests combine them into two super weapons. Crownfall awards double base beeswax, three per arena boss and a 100-beeswax clear bonus. Clear it to unlock Ashfall March, then face The Last Apiary. These nightmare stages start with your character weapon, not free fusions. They bring much larger swarms, boss packs and announced surges. Permanent upgrades are strongly recommended; passive healing and repeatable maximum-health growth are limited. Ordinary enemy chests are rarer in the first two stages; bosses always drop one. Endless steadily increases groups and spawn rate, with only 0.5% more health and 0.25% more damage per wave beyond the normal stage limit. Stage unlocks and best runs are saved in this browser.','safetyNote'));
 actions(action('Change character',characterSelect),action('Weapons & enemies',fieldGuide));dialog.append(element('p','Fantasy combat inspired by insects. Weapon effects are not beekeeping advice.','safetyNote'));
 if(!assetsReady){const p=element('p','Loading insect artwork…','assetStatus');dialog.append(p);for(const b of cards.children)b.disabled=true}
 focusDialog();
}
function start(stage,character=selectedCharacter){
 if(!assetsReady||!progression.canEnter(stage)||!STAGES[stage])return;
 selectedCharacter=CHARACTERS[character]?character:'queen';renderer.previewCharacter=selectedCharacter;game=new Game({stage,character:selectedCharacter,autoRecovery:saved.autoRecovery,permanent:progression.build(selectedCharacter)}).start();progression.begin(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));$('.healthMeter')?.setAttribute('aria-label',CHARACTERS[selectedCharacter].name+' health');renderer.reset();accumulator=0;last=performance.now();viewKey='';loadoutKey='';$('#runHud').hidden=false;document.body.className='';controls.reset();syncView();hud();canvas.focus({preventScroll:true});notify(game.mutant?game.stageInfo.description:stage===3?'Defeat bosses and collect their purple caches to forge super weapons.':'Collect nectar and earn beeswax. Hold still to charge your special, then keep moving!');audio?.cue('wave')}
function pause(){if(!game)return;if(game.state==='playing')game.pause();else if(game.state==='paused')game.resume();syncView()}
const mapButton=$('#mapView');
let fullMap=false,previousZoom=1;
function updateZoom(zoom){
 renderer.setZoom(zoom);
 $('#zoomReset').textContent=`Zoom ${Math.round(zoom*100)}%`;
 fullMap=zoom<=renderer.fitZoom()+1e-6;
 if(!fullMap)previousZoom=zoom;
 mapButton.setAttribute('aria-pressed',String(fullMap));
 mapButton.title=fullMap?'Return to previous zoom':'Fit the whole arena';
}
const controls=new MeadowControls.Controls({
 canvas,moveStick:$('#moveStick'),aimStick:$('#aimStick'),dragIndicator:$('#dragMove'),
 minZoom:()=>game?.bonus ? .7 : renderer.fitZoom(),onZoom:updateZoom,onPause:pause,
 onDash:()=>{if(game?.state==='playing'){const input=controls.getInput(renderer.playerScreenX??innerWidth/2,renderer.playerScreenY??innerHeight/2);game.dash(input.x,input.y)}}
});
function resizeArena(){
 const zoom=fullMap?0:controls.zoom;
 renderer.resize();
 controls.setZoom(zoom);
}
canvas.tabIndex=0;
function setSpeed(value){gameSpeed=Math.max(1,Math.min(4,Math.round(Number(value)||1)));$('#speed').textContent=gameSpeed+'×';$('#speed').setAttribute('aria-label',`Game speed ${gameSpeed} times. Change speed`);accumulator=0;}
$('#speed').onclick=()=>{setSpeed(gameSpeed%4+1);notify(`Game speed: ${gameSpeed}×`)};
$('#zoomReset').onclick=()=>controls.setZoom(1);
mapButton.onclick=()=>{
 const fit=renderer.fitZoom();
 if(fullMap)controls.setZoom(previousZoom>fit+1e-6?previousZoom:1);
 else controls.setZoom(fit);
 canvas.focus({preventScroll:true});
};
$('#pause').onclick=pause;$('#dash').onclick=()=>{if(game?.state==='playing'){const input=controls.getInput(renderer.playerScreenX??innerWidth/2,renderer.playerScreenY??innerHeight/2);game.dash(input.x,input.y)}};
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();resizeArena()}catch{notify('Fullscreen is not available here. The game still works in the browser.')}};
$('#sound').addEventListener('change',async e=>{const revision=++soundRevision;if(!audio){e.target.checked=false;notify('Sound is unavailable in this browser.');return}if(!e.target.checked){soundStarting=null;audio.setEnabled(false);return}const ok=await ensureSound();if(ok&&e.target.checked&&revision===soundRevision)audio.cue('reward')});
const audioPanel=$('#audioSettings');$('#audioOptions').onclick=()=>{audioPanel.hidden=!audioPanel.hidden;$('#audioOptions').setAttribute('aria-expanded',String(!audioPanel.hidden));};$('#closeAudio').onclick=()=>{audioPanel.hidden=true;$('#audioOptions').setAttribute('aria-expanded','false');$('#audioOptions').focus();};
try{const value=localStorage.getItem('meadow-effects-volume');if(value!==null&&Number.isFinite(Number(value)))$('#effectsVolume').value=String(Math.max(0,Math.min(100,Number(value))));}catch{}
function effectsVolume(){const value=Math.max(0,Math.min(100,Number($('#effectsVolume').value)||0));audio?.setVolume(value/100);$('#effectsVolumeValue').textContent=value+'%';try{localStorage.setItem('meadow-effects-volume',String(value));}catch{}}
$('#effectsVolume').addEventListener('input',effectsVolume);effectsVolume();
async function previewEffects(){const status=$('#audioStatus');if(!$('#sound').checked){status.textContent='Turn on Effects below to test them.';return;}const ok=await ensureSound();if(!ok){status.textContent='Tap Test sound effects again to enable audio.';return;}if(audio.volume===0){status.textContent='Raise the Sound effects slider to hear the test.';return;}audio.cue('burst',1);status.textContent='Playing a sound effect. Music stays on if enabled.';}
$('#testEffects').onclick=previewEffects;$('#effectsVolume').addEventListener('change',previewEffects);
$('#gentle').addEventListener('change',()=>{renderer.fx=[];renderer.stains=[];renderer.shake=0;if(reel&&$('#gentle').checked)finishReel()});
addEventListener('resize',resizeArena);document.addEventListener('fullscreenchange',resizeArena);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game?.state==='playing'){game.pause();syncView()}if(document.hidden)audio?.update(null)});
document.addEventListener('keydown',e=>{if(game?.state!=='paused'||e.repeat||!['p','escape'].includes(e.key.toLowerCase())||e.target.closest?.('button,input,a,textarea,select'))return;e.preventDefault();pause();canvas.focus({preventScroll:true})});
dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const items=Array.from(dialog.querySelectorAll('button:not(:disabled),a[href],input')).filter(el=>el.getClientRects().length);if(!items.length){e.preventDefault();return}const first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
function fieldGuide(){
 const fromMenu=!game,returnMenu=menuScreen;if(game?.state==='playing')game.pause();
 beginDialog('Field notes','Know your swarm','Dodge the bright green acid. A red number shows how much health you lost. When the ring around you absorbs a follow-up hit, you’ll see “Blocked.” These enemies and abilities are part of the game.');
 const section=element('div',undefined,'manualGrid');for(const id of Object.keys(WEAPONS)){const w=weaponDef(id),card=element('article'),heading=element('div',undefined,'manualHeading');heading.append(guideImage(id,w.name),element('h2',w.name));card.append(heading,element('p',w.description));const fusion=Object.values(FUSIONS).find(f=>f.pair.includes(id));card.append(element('small',fusion?`Rank 5 + ${weaponDef(fusion.pair.find(p=>p!==id)).name} rank 5 → ${fusionDef(Object.keys(FUSIONS).find(key=>FUSIONS[key]===fusion)).name}`:w.utility?'Passive upgrade. Five ranks, no fusion required.':'Standalone weapon. Five ranks, no fusion required.'));section.append(card)}dialog.append(element('p',`${WEAPON_LIMIT} weapon slots. A fusion replaces its two ingredients and frees a slot. Nectar Reach, permanent perks and temporary swarms do not count.`,'loadoutHelp'),section);
 const fusionCards=element('div',undefined,'manualGrid');for(const id of Object.keys(FUSIONS)){const fusion=fusionDef(id),card=element('article'),heading=element('div',undefined,'manualHeading');heading.append(guideImage(id,fusion.name),element('h2',fusion.name));card.append(heading,element('p',fusion.description),fusionRecipe(id));fusionCards.append(card)}dialog.append(element('h2','Weapon fusions'),fusionCards);
 const ultimateCards=element('div',undefined,'manualGrid');for(const [id,def] of Object.entries(ULTIMATES)){const card=element('article'),heading=element('div',undefined,'manualHeading');heading.append(guideImage(id,def.name),element('h2',def.name));card.append(heading,element('p',def.description.replace('Swarm Shield',fusionDef('shield').name)),element('small','Boss chest · Replaces '+def.pair.map(key=>fusionDef(key).name).join(' + ')));ultimateCards.append(card)}dialog.append(element('h2','Boss-stage super weapons'),element('p','In Crownfall and the three mutation arenas, open a boss chest while you have both fusions to forge a super weapon.'),element('p','Crownfall Arena begins with all four normal fusions. Boss chests forge the two recipes below. Chargers rush you, Acid Regents spit wide volleys from a distance, and Brood Sovereigns summon reinforcements. Every boss still drops a chest. Later arena caches heal 6 without increasing maximum health. Passive regeneration is reduced, and bosses resist slowing and knockback. Reinforcements keep arriving between boss waves.'),ultimateCards);
 const list=element('dl',undefined,'enemyList');for(const [id,e] of Object.entries(ENEMIES)){const entry=element('div',undefined,'enemyEntry'),term=element('dt');term.append(guideImage(id==='guard'?'guard':id,e.name),element('span',e.name));entry.append(term,element('dd',e.description));list.append(entry)}dialog.append(element('h2','What’s coming'),list);
 const finds=element('dl',undefined,'enemyList');for(const [kind,name,description] of [['wildHive','Abandoned Hive','An uncommon find while traveling. Break it open with your weapons for healing honeycomb, a Royal Swarm, or an XP Sweep.'],['honeycomb','Healing Honeycomb','Collect it to restore 35 health, up to your maximum.'],['magnet','XP Sweep','Draws every nectar pickup already on the map toward your defender. New nectar drops still use your usual pickup reach.'],['moth','Miller Moth Outbreak','An occasional warning precedes hundreds of tiny Ash Moths. They rush in for a short burst, have little health and deal light contact damage. Keep an escape route.'],['super','Royal Swarm','A burst of individual bees leaves the broken hive and hunts enemies for ten seconds. Each bee has one sting and hunts visible enemies, switching targets if its target dies or leaves the screen. The swarm hive stays visible until the attack finishes.']]){const entry=element('div',undefined,'enemyEntry'),term=element('dt');term.append(guideImage(kind,name),element('span',name));entry.append(term,element('dd',description));finds.append(entry)}dialog.append(element('h2','Finds in the meadow'),finds);actions(action(fromMenu?returnMenu==='characters'?'Back to characters':'Back to stages':game.state==='levelup'?'Back to upgrades':'Back to pause',()=>{if(fromMenu){if(returnMenu==='characters')characterSelect();else stageSelect();}else{viewKey='';syncView()}}));focusDialog();
}
function autoRecoveryOption(){
 const section=element('div',undefined,'autoRecoverySetting'),label=element('label'),input=element('input');input.type='checkbox';input.checked=game?game.autoRecovery:saved.autoRecovery;input.id='autoRecoveryChoice';label.append(input,element('span','Auto-collect recovery rewards'));
 section.append(label,element('p',game?.limitedRecovery()?`Choose the larger challenge heal when hurt. Reserves add up to 3 maximum health, capped at ${game?.stage===5?40:60} extra for the run; caches heal 6 without increasing maximum health. Weapon upgrades and fusions still pause the game.`:'Choose the larger heal when hurt, or Royal Reserves for more maximum health. Collect Royal Cache chests automatically. Weapon upgrades and fusions still pause the game.','safetyNote'));
 input.addEventListener('change',()=>{saved.autoRecovery=input.checked;save();if(game){const before=game.state;game.setAutoRecovery(input.checked);if(game.state!==before){viewKey='';syncView();if(game.state==='playing')canvas.focus({preventScroll:true});}hud();}});dialog.append(section);
}
function levelDialog(){
 const options=game.refreshUpgradeOptions();beginDialog(`Level ${game.level}`,'Choose your next upgrade','Each card shows your current rank. Rank 5 abilities are finished and cannot be selected again.');audio?.cue('level');dialog.append(buildStatus());
 if(options.every(option=>['reserves','recovery'].includes(option.id)))autoRecoveryOption();
 const choices=element('div',undefined,'choices');for(const option of options){const b=action('',()=>{if(!game.chooseUpgrade(option.id,option.currentRank))return;viewKey='';syncView();if(game.state==='playing')canvas.focus({preventScroll:true})});const rank=WEAPONS[option.id]?(option.currentRank===0?'NEW ABILITY':`CURRENT RANK ${option.currentRank} / 5`):'RECOVERY';b.append(element('span',rank,'rank'),element('strong',option.name));if(option.rank)b.append(element('span',option.rank===5?'Next: maximum rank':'Next: rank '+option.rank,'nextRank'));b.append(element('small',option.description));const recipe=Object.entries(FUSIONS).find(([,def])=>def.pair.includes(option.id));if(recipe){const [id,def]=recipe,partner=def.pair.find(key=>key!==option.id),owned=game.weapons[partner]>0;b.append(element('small',`Pair with ${weaponDef(partner).name} → ${fusionDef(id).name}.`,'fusionHint'));if(option.currentRank===0&&owned)b.append(element('span','FUSION PARTNER EQUIPPED','pairBadge'));else if(!owned&&game.weaponLoadout().length+(option.currentRank===0?1:0)>=WEAPON_LIMIT)b.append(element('small','That partner will need a free weapon slot.','fusionHint'));}choices.append(b);}dialog.append(choices,fusionProgress());actions(action('View fusion recipes',fieldGuide));focusDialog();
}

function chestDialog(){
 const reward=game.pendingReward;if(!reward)return;
 beginDialog(reward.ultimate?(game.mutant?'Mutation treasure':'Crownfall boss treasure'):reward.fusion?'A rare discovery':'Meadow treasure',reward.ultimate?'Forge a super weapon':'Open the cache',reward.ultimate?'Two fusions become one super weapon. Combat is paused while you open this chest.':reward.fusion?'Two rank-five weapons become one stronger weapon, freeing one slot.':'A little help for the next wave. Your game is paused while you open this.');if(reward.id==='cache')autoRecoveryOption();const rewardArt=reward.ultimate||reward.fusion?fusionRecipe(reward.id,!!reward.ultimate):null;if(rewardArt){rewardArt.hidden=true;dialog.append(rewardArt);}
 const reelBox=element('div',undefined,'rewardReel'),marker=element('span','▼','reelMarker'),label=element('div','?','reelLabel');reelBox.append(marker,label);dialog.append(reelBox);
 const details=element('p','Opening…','rewardDetail');details.setAttribute('aria-live','polite');dialog.append(details);
 const collect=action('Opening…',()=>{if(!game.claimReward())return;audio?.cue(reward.fusion||reward.ultimate?'fusion':'reward');viewKey='';reel=null;syncView();if(game.state==='playing')canvas.focus({preventScroll:true})},true);collect.disabled=true;const skip=action('Skip animation',finishReel);actions(collect,skip);
 const eligible=game._eligible(),owned=eligible.filter(id=>game.weapons[id]>0);
 const names=reward.ultimate?game.readyUltimates().map(id=>ULTIMATES[id].name):reward.fusion?Object.entries(FUSIONS).filter(([id,f])=>!game.fused[id]&&f.pair.every(key=>game.weapons[key]>=5)).map(([id])=>fusionDef(id).name):(owned.length?owned:eligible).map(id=>weaponDef(id).name);if(!names.includes(reward.name))names.push(reward.name);
 // The animation reveals a reward already selected by the game. It never changes odds or consumes currency.
 const sequence=Array.from({length:23},(_,i)=>names[i%names.length]);sequence.push(reward.name);
 reel={generation:reelGeneration,start:performance.now(),duration:2600,sequence,index:-1,label,details,collect,skip,box:reelBox,reward,art:rewardArt};audio?.cue('chest');if($('#gentle').checked)finishReel();focusDialog();
}
function animateReel(now){if(!reel||reel.done)return;const progress=Math.min(1,(now-reel.start)/reel.duration),ease=1-(1-progress)**3,index=Math.min(reel.sequence.length-1,Math.floor(ease*reel.sequence.length));if(index!==reel.index){reel.index=index;reel.label.textContent=reel.sequence[index];if(!$('#gentle').checked&&reel.label.animate)reel.label.animate([{transform:'translateY(-37px)',opacity:.3},{transform:'translateY(0)',opacity:1}],{duration:100+progress*180,easing:'ease-out'});if(index%4===0)audio?.cue('hit',.2)}if(progress>=1)finishReel()}
function finishReel(){if(!reel||reel.done)return;reel.done=true;if(reel.art){reel.art.hidden=false;reel.art.classList.add('fusionReveal');reel.art.querySelector('.recipeStatus').textContent='READY TO FORGE · Two weapons become one. One slot will be freed.';}reel.label.textContent=reel.reward.name;reel.box.classList.add('landed');reel.details.textContent=reel.reward.description;reel.details.classList.toggle('rewardRare',!!(reel.reward.fusion||reel.reward.ultimate));reel.collect.textContent=reel.reward.ultimate?'Forge super weapon':reel.reward.fusion?'Awaken fusion':'Collect reward';reel.collect.disabled=false;reel.skip.hidden=true;audio?.cue(reel.reward.fusion||reel.reward.ultimate?'fusion':'reward')}
function record(){progression.credit(game);MeadowProgression.recordCampaign(saved,game);return save()}
function endDialog(won){
 const persisted=record();beginDialog(won?'The meadow is yours':'The run is over',won?'Queen of the Meadow':game.character==='snowman'?'One cool defender':'A queen worth remembering',`${CHARACTERS[game.character].name} · Stage ${game.stage} · Wave ${game.wave}${game.endless?'':' / '+game.stageInfo.waves} · ${formatTime(game.time)} · ${game.kills} enemies defeated.`);audio?.cue(won?'victory':'defeat');
 dialog.append(element('p',`Beeswax earned this run: ${MeadowProgression.earned(game)} · Available: ${progression.data.beeswax}`,'waxBalance'));
 if(!progression.persisted)dialog.append(element('p','This browser could not save your beeswax. Progress lasts for this visit.','safetyNote'));
 if(won&&STAGES[game.stage+1])dialog.append(element('p',STAGES[game.stage+1].name+(persisted?' is unlocked. It will stay unlocked in this browser.':' is unlocked for this visit. This browser could not save the unlock.')));
 if(game.mutant)dialog.append(element('p',mutantTally(game.mutant.cleared),'selectedHero'));
 if(won&&game.stage===8)dialog.append(element('p','All three arenas cleared','mutationMessage'));
 const b=[action('Characters & upgrades',characterSelect,true),action('Choose a stage',stageSelect),action('Try this stage again',()=>start(game.stage))];if(M&&(game.mutant||game.stage===5&&won))b.unshift(action('Mutation arenas',()=>mutationsMenu('stages')));if(won&&STAGES[game.stage+1])b.unshift(action('Play '+STAGES[game.stage+1].name,()=>start(game.stage+1),true));if(won)b.push(action('Continue into Endless',()=>{game.continueEndless();viewKey='';syncView();canvas.focus({preventScroll:true})}));actions(...b);focusDialog();
}
function syncView(){
 if(!game)return;const key=[game.state,game.level,game.pendingReward?.id||''].join('|');if(key===viewKey)return;viewKey=key;const playing=game.state==='playing';mapButton.hidden=!playing||!!game.bonus;$('#pause').disabled=!['playing','paused'].includes(game.state);$('#pause').textContent=game.state==='paused'?'Resume':'Pause';controls.setEnabled(playing);document.body.classList.toggle('modal',!playing);document.body.classList.remove('menu');
 if(playing){overlay.hidden=true;accumulator=0;reelGeneration++;reel=null;return}
 if(game.bonus){
   if(game.state==='paused')pauseFlight();else flightEnd(game.state==='won');
   return;
 }
 if(game.state==='levelup')levelDialog();else if(game.state==='chest')chestDialog();else if(game.state==='paused'){beginDialog('Paused','Take a breather','Your run is safe here.');autoRecoveryOption();actions(action('Resume',()=>{game.resume();syncView();canvas.focus({preventScroll:true})},true),action('Weapons & enemies',fieldGuide),action('End run',()=>{beginDialog('Leave this run?','Return to stages','Your current build will be lost. Your saved stage unlocks will stay.');actions(action('Keep playing',()=>{viewKey='';syncView()}),action('End run',()=>{progression.credit(game);characterSelect();}))}));focusDialog()}else if(game.state==='won')endDialog(true);else if(game.state==='lost')endDialog(false);
}
function formatTime(t){return `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`}
function hud(){
 if(game)progression.credit(game);
 const meter=$('#mutationMeter');
 if(!game?.mutant&&!meter.hidden)meter.hidden=true;
 const alert=$('#eventAlert');if(!game){if(alert.textContent)alert.textContent='';delete alert.dataset.message;return;}if(game.bonus){flightHud();return;}const message=game.mutant?mutationStatus(game):game.outbreakState==='warning'?'MILLER MOTH OUTBREAK INCOMING · Keep moving':game.outbreakState==='flood'?'MILLER MOTH OUTBREAK · Clear a path':game.pressureTime>0?'MEADOW SURGE · Faster enemies for a short burst':game.surgeWarning>0?'SWARM SURGE INCOMING · Find an escape route':game.surgeTime>0?'SWARM SURGE · Hold your ground or break through':game.stageInfo.horde?`${game.stageInfo.name.toUpperCase()} · ${game.enemies.filter(e=>e.hp>0).length} ENEMIES`:game.stage===3?`CROWNFALL · ${game.enemies.filter(e=>e.boss&&e.hp>0).length} BOSSES HUNTING YOU`:'';if(alert.dataset.message!==message||(message&&!alert.textContent)){alert.textContent=message;alert.dataset.message=message;}
 alert.className=game.mutant?.casts.length||game.outbreakState==='warning'||game.surgeWarning>0?'warning':'';const q=game.queen,ratio=Math.max(0,Math.min(100,game.xp/game.need*100));$('#healthText').textContent=`♥ ${Math.ceil(q.hp)} / ${q.max}`;$('#healthFill').style.width=`${Math.max(0,q.hp/q.max*100)}%`;$('#waveText').textContent=`${game.endless?'ENDLESS ':''}WAVE ${game.wave}${game.endless?'':' / '+game.stageInfo.waves}`;$('#timeText').textContent=formatTime(game.time);$('#levelText').textContent=`LV ${game.level}`;$('#xp').style.width=`${ratio}%`;$('#xpMeter').setAttribute('aria-valuenow',String(Math.round(ratio)));$('#xpText').textContent=`${game.xp} / ${game.need}`;const fraction=q.hp/q.max;$('.healthMeter').classList.toggle('lowHealth',fraction<=.35);$('.healthMeter').classList.toggle('criticalHealth',fraction<=.18);$('#healthText').classList.toggle('criticalText',fraction<=.18);$('#healthText').setAttribute('aria-label',(fraction<=.18?'Critical health. ':fraction<=.35?'Low health. ':'')+Math.ceil(q.hp)+' of '+q.max);
 const special=game.character==='snowman'?'BLIZZARD':'ROYAL CALL';$('#specialLabel').textContent=special;$('#specialFill').style.width=`${game.specialCharge*100}%`;$('#specialMeter').setAttribute('aria-valuenow',String(Math.round(game.specialCharge*100)));$('#specialText').textContent=game.specialTime>0?special+' ACTIVE':game.specialCooldown>0?'Recharging '+Math.ceil(game.specialCooldown)+'s':'Hold still to charge '+Math.round(game.specialCharge*100)+'%';$('#waxRun').textContent='Beeswax '+progression.data.beeswax;
 const key=JSON.stringify([game.weapons,game.fused,game.ultimates,Math.ceil(game.superWeaponTime||0),game.autoRecovery,Math.ceil(game.shellTime),Math.ceil(game.pulseTime),game.tamed]);if(key!==loadoutKey){loadoutKey=key;const row=$('#loadout');row.replaceChildren();row.append(element('span',`WEAPONS ${game.weaponLoadout().length}/${WEAPON_LIMIT}`,'abilityTag slotsTag'));for(const id of game.readyUltimates())row.append(element('span',ULTIMATES[id].name+' · Open a boss chest','abilityTag fusionReadyTag'));
  if(game.hornets)row.append(element('span','Hornet Allegiance','abilityTag allied'));
 if(game.permanent.hail)row.append(element('span','Glacier Heart','abilityTag allied'));
 if(game.pulseTime>0)row.append(element('span','Pheromone Pulse · '+Math.ceil(game.pulseTime)+'s','abilityTag allied'));
 if(game.permanent.shell)row.append(element('span',game.shellTime?'Amber Carapace · '+Math.ceil(game.shellTime)+'s':'Amber Carapace','abilityTag allied'));
 if(game.autoRecovery)row.append(element('span','AUTO RECOVERY','abilityTag'));for(const id of game.readyFusions()){const chip=element('span','FUSION READY · '+fusionDef(id).name+' · find a chest','abilityTag fusionReadyTag');chip.title=FUSIONS[id].pair.map(key=>weaponDef(key).name+' 5/5').join(' + ');row.append(chip)}for(const [id,rank] of Object.entries(game.weapons)){if(!rank||Object.entries(FUSIONS).some(([f,d])=>game.fused[f]&&d.pair.includes(id)))continue;row.append(element('span',`${weaponDef(id).name} ${rank}/5`,'abilityTag'))}for(const id of Object.keys(FUSIONS))if(game.fusionActive(id))row.append(element('span',`${fusionDef(id).name} ✦`,'abilityTag fused'));for(const [id,owned] of Object.entries(game.ultimates))if(owned)row.append(element('span',ULTIMATES[id].name+' ◆','abilityTag ultimateTag'));if(game.superWeaponTime>0)row.append(element('span',`ROYAL SWARM · ${Math.ceil(game.superWeaponTime)}s`,'abilityTag fused'))}}
function events(){for(const event of game.drainEvents()){
 if(game.bonus){
   if(event.player)renderer.emit(event,true);
   if(event.type==='trail')audio?.cue(event.guard?'level':'reward',event.guard ? .6 : .25);
   else if(event.type==='checkpoint'||event.type==='landing')audio?.cue('wave',.62);
   else if(event.type==='sting'||event.type==='hit')audio?.cue('hit',event.player?.9:.22);
   else if(event.type==='kill')audio?.cue('kill',.42);
   continue;
 }
 renderer.emit(event,$('#gentle').checked);
 mutationEvent(event);
 if(event.type==='wave'&&game.mutant){
   if(event.wave!==1)notify('Wave '+event.wave+' · '+game.stageInfo.name,2000);
   audio?.cue(event.wave%2===0?'boss':'wave',.7);
 }
 else if(event.type==='wave'){notify(game.stageInfo.horde&&event.wave%5===0?`Wave ${event.wave}: a pack of ${game.hordeBossCount(event.wave)} Crown Hornets is coming.`:game.stage===3?`Boss wave ${event.wave}: stay clear of overlapping charges.`:event.wave%5===0?`Wave ${event.wave}: a Crown Hornet is hunting you.`:`Wave ${event.wave}`);audio?.cue(game.stage===3||event.wave%5===0?'boss':'wave')}
 else if(event.type==='fusion'||event.type==='ultimate'){const def=event.type==='fusion'?FUSIONS[event.id]:Object.values(ULTIMATES).find(d=>d.name===event.name),names=def?.pair.map(id=>event.type==='fusion'?weaponDef(id).name:fusionDef(id).name).join(' + ');notify(`${names} → ${event.name}. FUSION FORGED!`,6500);audio?.cue('fusion');renderer.emit({...event,type:'burst',radius:210},$('#gentle').checked)}
 else if(event.type==='hordesurge'){notify(event.phase==='warning'?'Swarm surge in four seconds. Find an escape route!':'The swarm is surging!',5000);audio?.cue(event.phase==='warning'?'boss':'wave')}
 else if(event.type==='power'){notify('Royal Swarm! Bees are bursting from the hive.');audio?.cue('fusion');renderer.emit({...event,type:'swarmEmerge'},$('#gentle').checked)}
 else if(event.type==='magnet'){notify(`XP Sweep! Drawing in ${event.count} nectar pickups.`);audio?.cue('reward');renderer.emit({...event,type:'burst',radius:160,color:'#b9ef9f'},$('#gentle').checked)}
 else if(event.type==='autoRecovery'){audio?.cue('reward',.3)}
 else if(event.type==='hive'){notify(event.dropType==='magnet'?'An XP Sweep dropped!':event.healing?'Honeycomb dropped. Pick it up to heal.':'A Royal Swarm power-up dropped!');audio?.cue('chest')}
 else if(event.type==='pressure'){notify('The meadow stirs. A short surge is coming!');audio?.cue('wave')}
 else if(event.type==='outbreak'){notify(event.phase==='warning'?'Miller Moth Outbreak incoming! Keep an escape route.':event.phase==='flood'?'Miller moths! Keep moving and clear a path.':'The outbreak is passing.');audio?.cue(event.phase==='warning'?'boss':'wave')}
 else if(['armorbreak','gust','blizzard','royalcall','icefire'].includes(event.type)){audio?.cue(event.type);if(event.type==='gustwarning')notify('Hornet gust! Move out of its wind path.')}
 else if(event.type==='gustwarning'){notify('Hornet gust! Move out of its wind path.');audio?.cue('boss',.6)}
 else if(event.type==='hit'&&event.player){
  hud();
  audio?.cue(event.source==='acid'?'acid':'hit');
 }
 else if(['hit','kill','burst','dash','sting','lightning','snowhit'].includes(event.type))audio?.cue(['sting','lightning','snowhit'].includes(event.type)?'hit':event.type,event.tiny?.2:event.boss?2:1)
}}

function frame(now){const dt=Math.min(.1,Math.max(0,(now-last)/1000||0));last=now;const running=game?.state==='playing';if(running){accumulator=Math.min(.4,accumulator+dt*gameSpeed);game.setViewport(renderer.w/(renderer.zoom||1),renderer.h/(renderer.zoom||1),renderer.cameraX,renderer.cameraY,renderer.zoom||1);const input=controls.getInput(renderer.playerScreenX??innerWidth/2,renderer.playerScreenY??innerHeight/2);while(accumulator>=1/60&&game.state==='playing'){game.step(1/60,input);accumulator-=1/60;}events();syncView()}else accumulator=0;
 const gentle=$('#gentle').checked,alpha=running?Math.min(1,accumulator*60):1;
 if(game?.bonus){
   if(running)renderer.clock+=dt;
   renderer.simTime=game.time;
   renderer.zoom+=(renderer.targetZoom-renderer.zoom)*(1-Math.exp(-12*dt));
   (game.wagon?MeadowWagonArt:MeadowFlightArt).render(renderer,game,alpha,dt,gentle);
 }else renderer.render(game,alpha,dt,gentle);
 animateReel(now);audio?.update(game);if(now-lastHud>100){hud();lastHud=now}requestAnimationFrame(frame)}
let atlasReady=atlas.complete&&!!atlas.naturalWidth,heroesReady=heroes.complete&&!!heroes.naturalWidth,mitesReady=mites.complete&&!!mites.naturalWidth;
function artworkLoaded(){assetsReady=atlasReady&&heroesReady&&mitesReady;if(!game){if(menuScreen==='mutations')mutationsMenu(mutationOrigin,mutationTab);else if(['migration','scenic','wagon'].includes(menuScreen))flightBriefing(flightOrigin,menuScreen);else if(menuScreen==='characters')characterSelect();else stageSelect();}}
mites.onload=()=>{mitesReady=true;artworkLoaded()};mites.onerror=()=>{mitesReady=true;artworkLoaded();notify('The mite artwork could not load. Refresh to try again.')};
atlas.onload=()=>{atlasReady=true;artworkLoaded()};heroes.onload=()=>{heroesReady=true;artworkLoaded()};
atlas.onerror=()=>{atlasReady=true;artworkLoaded();notify('Some insect artwork could not load. Refresh to try again.')};heroes.onerror=()=>{heroesReady=true;artworkLoaded();notify('The defender artwork could not load. Refresh to try again.')};
assetsReady=atlasReady&&heroesReady&&mitesReady;
if(wagonAvailable&&window.location?.hash==='#wagon')flightBriefing('characters','wagon');
else if(flightAvailable&&window.location?.hash==='#scenic')flightBriefing('characters','scenic');
else if(flightAvailable&&window.location?.hash==='#migration')flightBriefing();
else characterSelect();
requestAnimationFrame(frame);
})();

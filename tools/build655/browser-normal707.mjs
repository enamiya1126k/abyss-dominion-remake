import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {loadNativeRuntime} from '../build631/native-harness.mjs';
const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const OUT=path.join(ROOT,'artifacts/build651-browser');
await fs.mkdir(OUT,{recursive:true});
const runtime=await loadNativeRuntime(ROOT);
const key='abyss-dominion-remake-v001';
const cases=[
 {id:'first',floor:1,areas:0,cleared:false,ending:false},
 {id:'chapter-two',floor:100,areas:2,cleared:false,ending:false},
 {id:'mother-pending',floor:100,areas:5,cleared:false,ending:false},
 {id:'mother-won',floor:100,areas:5,cleared:true,ending:false},
 {id:'complete',floor:100,areas:5,cleared:true,ending:true},
 {id:'mixed',floor:100,areas:5,cleared:true,ending:true}
];
const oldPoison=runtime.imports.allLearnedSkills(runtime.imports.createMonster('acid_slime',{level:40})).find(s=>s.status?.id==='poison'&&s.power>0);
assert.ok(oldPoison,'Existing acid slime poison skill');
function fixture(c){
 const s=structuredClone(runtime.defaultState);
 s.appVersion='3.1.315';s.player.currentFloor=1;s.player.maxFloor=c.floor;s.player.inRun=false;s.activeBattle=null;
 if(c.id==='mixed'){
  const old=runtime.imports.createMonster('acid_slime',{level:40,nickname:'旧章・酸スライム',equippedSkills:[oldPoison.id],skillLoadoutInitialized:true});
  s.monsters=[old];s.party=[old.id];s.equipment=[];delete s.player.homePartySlots;
 }
 if(c.ending){s.monsters=Array.from({length:4},()=>runtime.imports.createMonster('slime',{level:50,attribute:'fire'}));s.party=s.monsters.map(m=>m.id);const sword=runtime.imports.createEquipment('weapon',{rarity:'R',affixes:[{id:'atkPct',value:5,quality:'normal',locked:false}]});sword.id='city-test-sword';s.equipment=[sword];s.player.gold=50000000;s.player.crystals=500;s.inventory.abyssKeys=100;s.inventory.captureCrystals=10;delete s.player.homePartySlots;}
 s.settings.explorePartyHudCollapsed=true;s.settings.contextualGuide={disabled:true};s.settings.audioEnabled=false;s.settings.autoBattle=false;s.settings.battleSpeed=4;
 s.campaign100.finalUnlocked=c.floor===100;s.campaign100.finalCompleted=c.floor===100;
 if(c.floor===100){
  s.chapterTwo376={introComplete:true,epilogueComplete:true,clears:1,serial:0,run:null,areaClears378:Object.fromEntries(Array.from({length:c.areas},(_,i)=>[i,1])),runs378:{},endingComplete378:c.areas===5,alliance380:{presentationAcknowledged396:true},dungeonHint377:false};
  s.primordial422={phase:c.cleared?'cleared':'ready',cleared:c.cleared,endingRead:c.ending,introRead:true,completionSeen424:c.ending,position:{x:10,y:19},dialogues:{}};
 }
 for(let i=0;i<50;i++){
  const scene=runtime.imports.nextCampaignStoryScene(s);
  if(!scene)break;
  runtime.imports.acknowledgeCampaignStoryScene(s,scene.id);
 }
 assert.equal(runtime.imports.nextCampaignStoryScene(s),null,'All already-read story scenes in synthetic fixture');
 assert.equal(runtime.imports.chapterThreeUnlocked632(s),c.ending);
 return s;
}
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'};

const observer=String.raw`
;Object.defineProperty(globalThis,'__normalBattleObserve708',{value:()=>normalBattle708&&battle?{normal:battle.normalCityBattle708,gm:Boolean(globalThis.__practiceBoot450),id:battle.cityGuardianTicket681?.guardianId,live:realSave708.state===save.state,ready:battle.guideReady,party:battle.party.length}:null});
Object.defineProperty(globalThis,'__combatInfo711',{value:()=>normalBattle708&&battle?{
 turn:battle.turn,stage:battle.royalCampaignTicket691?.stage,auto:battle.auto,busy:battle.busy,
 members:battle.party.map(m=>({id:m.id,hp:m.currentHp,atk:calculatedStats(m).atk,weapon:m.equipment?.weaponRight,
  effects:['_equipmentSkills','_equipmentAuthorities','_abyssSkillEffects'].every(k=>Object.hasOwn(m,k)&&!Object.prototype.propertyIsEnumerable.call(m,k))})),
 enemies:battle.enemies.map(e=>({id:e.cityGuardian681,hp:e.hp,max:e.maxHp}))
}:null});
// Synthetic observer only. Set a non-default magnification before the real tap.
Object.defineProperty(globalThis,'__zoom714',{value:()=>{
 game.camera.z=Math.min(2.25,game.camera.z*1.08);game.camera.clamp(game.world);
 return game.camera.z;
}});
Object.defineProperty(globalThis,'__normalObserve707',{value:(destination=null)=>{
 if(!game?.normal707||!game.running)return null;
 const r=chapterThreeNormalSession707.displayRun(),w=game.world,canvas=game.canvas,rect=canvas.getBoundingClientRect();
 const v={zoom:game.camera.z,position:{x:game.player.x,y:game.player.y},moving:game.player.path.length,interior:r.interiorId,objects:w.objects.map(o=>({id:o.id,x:o.x,y:o.y,type:o.type})),gm:Boolean(globalThis.__practiceBoot450)};
 if(destination){
  const goal={x:destination.x,y:destination.y},doors=w.objects.filter(o=>['door','exit'].includes(o.type)&&!(o.x===goal.x&&o.y===goal.y)&&!(o.x===game.player.x&&o.y===game.player.y));
  const copy={...w,tiles:w.tiles.map(row=>row.slice())};for(const d of doors)copy.tiles[d.y][d.x]=1;
  const route=path(copy,game.player,goal),candidates=route.length?route:[goal];
  v.taps=candidates.slice(0,12).map(p=>{
   const a=game.camera.world((p.x+.5)*TILE,(p.y+.5)*TILE),x=a.x*rect.width/canvas.width,y=a.y*rect.height/canvas.height;
   const hit=chapterThreeCityModules649.worldModule.cityTarget649(r,p),final=p.x===goal.x&&p.y===goal.y;
   return {x,y,world:p,final,valid:x>5&&y>5&&x<rect.width-5&&y<rect.height-5&&document.elementFromPoint(rect.left+x,rect.top+y)===canvas&&(!hit||(final&&hit.id===destination.id))};
  }).filter(v=>v.valid);
 }
 return v;
}});
`;
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://fixture.local');
  if(u.pathname==='/favicon.ico'){res.writeHead(204);return res.end();}
  const file=path.resolve(ROOT,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
  if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end();}
  let data=await fs.readFile(file);
  if(file===path.join(ROOT,'src/main.js')){
   const source=data.toString('utf8'),marker='normalModule.openNormalChapterThree707(save,{statsFor';
   assert.ok(source.includes(marker));
   // Only the synthetic test response fixes the summon roll; shipped rates
   // and the actual native combat engine remain unchanged.
   data=Buffer.from(source.replace(marker,'normalModule.openNormalChapterThree707(save,{random:()=>0,statsFor')+observer);
  }
  // Synthetic local test only: enable the compile-time release switch in the
  // response. The actual repository file remains disabled and is asserted.
  if(file===path.join(ROOT,'src/chapterThree/ChapterThreeGate632.js')){
   const source=data.toString('utf8');assert.match(source,/CHAPTER_THREE_PUBLIC_ENABLED706=false/);
   data=Buffer.from(source.replace('CHAPTER_THREE_PUBLIC_ENABLED706=false','CHAPTER_THREE_PUBLIC_ENABLED706=true'));
  }
  res.writeHead(200,{'content-type':types[path.extname(file)]??'application/octet-stream','cache-control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
let browser,context,page;const errors=[],diagnostics=[];
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const attach=async state=>{
 context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ja-JP',hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
 await context.addInitScript(({state,key,origin})=>{
  for(let proto=navigator;proto;proto=Object.getPrototypeOf(proto)){const descriptor=Object.getOwnPropertyDescriptor(proto,'serviceWorker');if(descriptor?.configurable)delete proto.serviceWorker;}
  Object.defineProperty(globalThis,'WebSocket',{value:undefined,configurable:true});
  if(location.origin===origin&&window===window.top&&!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('abyss-dominion-online-display-name','検証用冒険者');}
 },{state,key,origin});
 await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 page=await context.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(String(e)));page.on('console',msg=>{if(['warn','error'].includes(msg.type())&&/normal city|Chapter III/i.test(msg.text())){diagnostics.push(msg.text());console.log(msg.text());}});page.on('dialog',d=>d.accept());
 };
 await attach(fixture(cases.find(c=>c.id==='complete')));
 const boot=async()=>{await page.waitForFunction(()=>window.__abyssBootComplete||window.__abyssRuntimeFailure625);assert.equal(await page.evaluate(()=>window.__abyssRuntimeFailure625??null),null);};
 const read=()=>page.evaluate(()=>window.__normalObserve707?.());
 const raw=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const open=async()=>{await page.locator('#openExplore').tap();const modal=page.locator('.departure-modal').last();await modal.waitFor();await modal.locator('[data-depart-tab="chapterThree"]').tap();await modal.locator('[data-ch3-normal707]').tap();await page.waitForFunction(()=>window.__normalObserve707?.());assert.equal((await read()).gm,false);assert.equal(await page.locator('.practice-frame-shell450').count(),0);};
 const get=async id=>{const o=(await read()).objects.find(o=>o.id===id);assert.ok(o,id);return o;};
 const canvas=()=>page.locator('#gameCanvas');
 const walk=async(destination,interaction=null)=>{
  for(let step=0;step<100;step++){
   const v=await page.evaluate(d=>window.__normalObserve707(d),destination),tap=v.taps.at(-1);
   assert.ok(tap,'no visible tap '+JSON.stringify({destination,position:v.position}));
   const box=await canvas().boundingBox();await page.touchscreen.tap(box.x+tap.x,box.y+tap.y);
   if(tap.final&&interaction){await interaction.waitFor();return;}
   if(tap.final&&['door','exit'].includes(destination.type)){await page.waitForFunction(old=>{const n=window.__normalObserve707?.();return n&&n.interior!==old;},v.interior);return;}
   await page.waitForFunction(p=>{const n=window.__normalObserve707?.();return n&&!n.moving&&n.position.x===p.x&&n.position.y===p.y;},tap.world);
   if(tap.final)return;
  }
  throw Error('too many touch steps');
 };
 await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await boot();await open();
 const initial=await raw();assert.ok(initial.chapterThree706);assert.equal(initial.chapterThree706.capital.interior,null);
 const map714=page.locator('[data-city-journal680]');
 await page.locator('#miniMapToggle').tap();
 await map714.locator('[data-city-route-target714="gate:harbor_road"]').tap();
 assert.equal(await map714.locator('[data-city-quest-destination682="main"][aria-pressed="true"]').count(),1);
 assert.match(await map714.locator('[data-city-route714]').textContent(),/東門・ネレヴァス/);
 assert.equal(await map714.locator('svg [data-city-marker-object682] circle[stroke-dasharray]').count(),1);
 await map714.getByRole('button',{name:'冒険手帳を閉じる'}).tap();
 await walk(await get('door:exchange'));assert.equal((await raw()).chapterThree706.capital.interior,'exchange');
 const zoom714=await page.evaluate(()=>window.__zoom714());
 const service=page.locator('[data-city-service662="exchange"]');await walk(await get('npc:inside:exchange'),service);
 assert.equal((await read()).zoom,zoom714,'zoom survives normal NPC remount');
 const painted714=()=>page.waitForFunction(()=>{
  const canvas=document.getElementById('gameCanvas');
  return canvas?.getContext('2d').getImageData(canvas.width>>1,canvas.height>>1,1,1).data[3]===255;
 });
 await painted714();
 await service.locator('[data-city-service-secondary662]').fill('2');
 await service.locator('[data-city-service-confirm662]').tap();await service.locator('[data-city-service-pay662]').tap();await service.waitFor({state:'detached'});
 assert.equal((await read()).zoom,zoom714,'zoom survives facility purchase');
 const paid=await raw();assert.equal(paid.player.gold,initial.player.gold-2000000);assert.equal(paid.player.crystals,initial.player.crystals+2);assert.equal(paid.chapterThree706.capital.exchange,2);
 await page.screenshot({path:path.join(OUT,'707-normal-exchange.png')});
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 assert.equal((await read()).interior,'exchange');assert.deepEqual((await read()).position,paid.chapterThree706.position);
 for(const [button,back] of [['pauseParty','backFormation'],['fieldEquipment','backEquipmentHome'],['pauseItems','backInventory']]){
  await page.locator('#'+button).tap();await page.locator('#'+back).tap();await page.waitForFunction(()=>window.__normalObserve707?.());assert.deepEqual((await read()).position,paid.chapterThree706.position);
 }
 const exit=(await read()).objects.find(x=>x.type==='exit');await walk(exit);assert.equal((await raw()).chapterThree706.capital.interior,null);
 await page.locator('#returnHome').tap();await page.locator('#openExplore').waitFor();await open();assert.equal((await read()).interior,null);
 assert.equal((await raw()).player.crystals,paid.player.crystals);
 let guardian=page.locator('[data-city-guardian681]');await walk(await get('gate:forest_road'),guardian);
 const beforeBattle=await raw();assert.equal(beforeBattle.chapterThree706.guardian,null);
 const tip712=guardian.locator('[data-guardian-advice712="elvard"]');
 assert.match(await tip712.textContent(),/炎 4体/);
 assert.match(await guardian.textContent(),/援軍から外れます/);
 assert.ok(await guardian.evaluate(panel=>panel.scrollWidth<=panel.clientWidth+1),'guardian advice fits the mobile panel');
 await guardian.locator('[data-city-guardian-fight681]').tap();await page.waitForFunction(()=>window.__normalBattleObserve708?.()?.ready===true||document.querySelector('.game-toast')?.textContent?.includes('戦闘')||document.querySelector('.game-toast')?.textContent?.includes('オンライン')||document.querySelector('.game-toast')?.textContent?.includes('準備'));
 const active=await page.evaluate(()=>window.__normalBattleObserve708());assert.deepEqual(active,{normal:true,gm:false,id:'elvard',live:false,ready:true,party:4});
 assert.deepEqual(await raw(),beforeBattle,'native battle start must not write ordinary save');
 await page.screenshot({path:path.join(OUT,'708-normal-guardian.png')});
 await page.locator('#escapeBattle').tap();await guardian.locator('[data-city-guardian-result681="撤退"]').waitFor();
 const retreated=await raw();assert.equal(retreated.chapterThree706.guardian.attempts,1);assert.equal(retreated.chapterThree706.guardian.cleared,false);
 assert.equal(retreated.player.crystals,beforeBattle.player.crystals);assert.deepEqual(retreated.codex,beforeBattle.codex);
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 assert.equal((await raw()).chapterThree706.guardian.attempts,1);assert.deepEqual(errors,[]);
 // Seed a separate save from the actual retreat checkpoint. Strengthen the
 // synthetic team AFTER the initial enemy basis is fixed, so the native
 // battle can prove a real victory without changing production balance.
 const boosted=structuredClone(retreated);
 for(const m of boosted.monsters.filter(m=>boosted.party.includes(m.id))){
  m.plus=5000;m.currentHp=null;m.currentMp=null;
  // Slime's limit-break ATK growth rounds to zero. Use a reproducible
  // test-only native weapon, then verify its effective stats after reload.
  const weapon=runtime.imports.createEquipment('weapon',{rarity:'R',weaponType:'sword',base:{name:'検証用の剣',stats:{atk:20000,matk:20000,spd:500,accuracy:80}},affixes:[]});
  weapon.id='710-'+m.id;weapon.equippedBy=m.id;boosted.equipment.push(weapon);
  m.equipment={...m.equipment,weaponRight:weapon.id};
 }
 delete boosted.player.homePartySlots;
 await context.close();await attach(boosted);
 await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await boot();await open();
 guardian=page.locator('[data-city-guardian681]');
 await walk(await get('gate:forest_road'),guardian);
 const beforeWin=await raw();
 await guardian.locator('[data-city-guardian-fight681]').tap();
 await page.waitForFunction(()=>window.__normalBattleObserve708?.()?.ready===true);
 const combat=await page.evaluate(()=>window.__combatInfo711());
 assert.equal(combat.members.length,4);
 assert.ok(combat.members.every(m=>m.effects&&m.weapon==='710-'+m.id&&m.atk>combat.enemies[0].max),JSON.stringify(combat));
 await page.locator('#toggleBattleAuto').tap();
 await page.waitForFunction(()=>window.__combatInfo711()?.auto===true||!!document.querySelector('[data-city-guardian-result681]'));
 await guardian.locator('[data-city-guardian-result681]').waitFor({timeout:90000});
 assert.equal(await guardian.locator('[data-city-guardian-result681]').getAttribute('data-city-guardian-result681'),'勝利');
 console.log('Normal Elvard victory');
 const won=await raw();assert.equal(won.chapterThree706.guardian.cleared,true);assert.equal(won.chapterThree706.guardian.attempts,2);
 const weapons=won.equipment.filter(e=>e.id.startsWith('710-'));
 assert.equal(weapons.length,4);
 assert.equal(weapons.reduce((n,e)=>n+(e.mastery?.bySpecies?.chapter3_elvard??0),0),1);
 assert.equal(weapons.reduce((n,e)=>n+(e.mastery?.bySpecies?.slime??0),0),0);
 assert.deepEqual(won.codex,beforeWin.codex);
 await page.screenshot({path:path.join(OUT,'710-normal-victory.png')});
 await guardian.getByRole('button',{name:'探索へ戻る'}).tap();
 let journal=page.locator('[data-city-journal680]');
 await page.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="preparation"]').tap();
 await journal.locator('[data-chapter-reward703]').tap();await journal.waitFor({state:'detached'});
 const rewarded=await raw();assert.equal(rewarded.player.crystals,won.player.crystals+100);assert.deepEqual(rewarded.chapterThree706.progressClaims,['elvard']);
 await page.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="summon"]').tap();
 const odds713=await journal.locator('[data-city-journal-content680]').textContent();
 assert.match(odds713,/解禁 1\/5体.*1体あたり2%.*確定枠なし/s);
 for(const n of [1,10]){
  const pull=journal.locator('[data-guardian-summon702="'+n+'"]'),left=rewarded.player.crystals-100*n;
  assert.equal(await pull.isDisabled(),left<0);
  assert.ok((await pull.textContent()).includes((left<0?'不足 ':'召喚後 ')+Math.abs(left).toLocaleString('ja-JP')+'個'));
  assert.ok(await pull.evaluate(b=>b.scrollWidth<=b.clientWidth+1));
 }
 await journal.locator('[data-guardian-summon702="1"]').tap();
 await journal.getByText('獲得しました。編成・装備・魔法陣から確認できます。').waitFor();
 const summoned=await raw(),ally=summoned.monsters.find(m=>m.speciesId==='guardian_elvard702');
 assert.ok(ally,'real summon UI must create the native guardian');assert.equal(summoned.player.crystals,rewarded.player.crystals-100);assert.equal(summoned.chapterThree706.summon.draws,1);assert.equal(summoned.chapterThree706.summon.tickets,1);
 await page.screenshot({path:path.join(OUT,'710-normal-summon.png')});
 await journal.getByRole('button',{name:'冒険手帳を閉じる'}).tap();
 await page.locator('#pauseParty').tap();
 await page.locator('[data-formation-replace]').first().tap();
 await page.locator('[data-formation-pick="'+ally.id+'"]').tap();
 await page.locator('[data-formation-plain-replace]').tap();
 console.log('Normal summon and party change');
 const formed=await raw();assert.ok(formed.party.includes(ally.id));assert.equal(formed.party.length,4);
 await page.locator('#backFormation').tap();await page.waitForFunction(()=>window.__normalObserve707?.());
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 const restored=await raw();assert.ok(restored.party.includes(ally.id));assert.deepEqual(restored.chapterThree706.progressClaims,['elvard']);assert.equal(restored.chapterThree706.summon.draws,1);
 await page.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="preparation"]').tap();
 assert.equal(await journal.locator('[data-chapter-reward703]').isDisabled(),true);
 await journal.getByRole('button',{name:'冒険手帳を閉じる'}).tap();
 assert.deepEqual(errors,[]);
 // Use the newly summoned ally and the three surviving boosted fixture members.
 // No injected battle results. Each wave currently starts in manual mode.
 const commander711=async()=>{
  await walk(await get('defense:royal_marshal'),guardian);
  assert.equal(await guardian.getAttribute('data-regional-trial686'),'royal_marshal');
  assert.match(await guardian.locator('[data-royal-readiness703]').textContent(),/奇数ターンは闇、偶数ターンは光/);
  assert.match(await guardian.locator('[data-defense-support690]').textContent(),/全5部隊・国王/);
 };
 let story711=page.locator('[data-royal-story691]');
 const advance711=async mode=>{
  await story711.waitFor();
  assert.equal(await story711.getAttribute('data-royal-story691'),mode);
  const count=Number(await story711.getAttribute('data-royal-story-count700'));
  assert.ok(Number.isInteger(count)&&count>0&&count<=50);
  for(let i=0;i<count;i++){
   if(mode==='departure'&&i===count-1){
    const teaser=story711.locator('[data-chapter-four-teaser705]');
    await teaser.waitFor();assert.match(await teaser.textContent(),/第4章 実装作業中/);
   }
   await story711.locator('[data-royal-story-next691]').tap();
  }
  await story711.waitFor({state:'detached'});
 };
 await commander711();
 assert.match(await guardian.locator('[data-defense-support690]').textContent(),/4\/5/);
 const beforeRoyal711=await raw();
 assert.equal(beforeRoyal711.chapterThree706.royal,null);
 await guardian.locator('[data-royal-campaign-open691]').tap();
 await advance711('intro');
 // Leave during wave two. The first wave has actual kills, but the
 // campaign hasn't ended. Reload must restore the entire pre-fight ledger.
 await page.waitForFunction(()=>window.__normalBattleObserve708?.()?.ready===true&&window.__combatInfo711()?.stage===1);
 await page.locator('#toggleBattleAuto').tap();
 await page.waitForFunction(()=>window.__combatInfo711()?.stage===2,null,{timeout:90000});
 const ledger711=s=>({chapter:s.chapterThree706,party:s.party,gold:s.player.gold,crystals:s.player.crystals,
  vitals:s.monsters.filter(m=>s.party.includes(m.id)).map(m=>[m.id,m.currentHp,m.currentMp]),
  mastery:s.equipment.map(e=>[e.id,e.mastery]),potions:s.inventory.potions});
 assert.deepEqual(ledger711(await raw()),ledger711(beforeRoyal711));
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 assert.equal(await page.evaluate(()=>window.__normalBattleObserve708()),null);
 assert.deepEqual(ledger711(await raw()),ledger711(beforeRoyal711),'wave-two reload returns to the army briefing without partial rewards');
 console.log('Normal interrupted campaign restored');
 await commander711();await guardian.locator('[data-royal-campaign-open691]').tap();
 await advance711('intro');
 for(let stage=1;stage<=6;stage++){
  await page.waitForFunction(n=>document.querySelector('[data-royal-story691="ending"]')||
   (window.__normalBattleObserve708?.()?.ready===true&&window.__combatInfo711()?.stage===n),stage,{timeout:90000});
  const wave=await page.evaluate(()=>window.__normalBattleObserve708?.());
  assert.ok(wave?.normal&&wave.ready&&!wave.gm&&!wave.live,'ordinary wave '+stage+' must run on a detached save');
  assert.equal(wave.party,4);
  const details=await page.evaluate(()=>window.__combatInfo711());
  assert.equal(details.enemies.length,stage===6?1:4);
  assert.ok(details.members.some(m=>m.id===ally.id),'summoned guardian participates in royal battle');
  assert.ok(details.members.every(m=>m.effects));
  console.log('Normal royal battle',stage,'/ 6');
  assert.deepEqual((await raw()).chapterThree706,beforeRoyal711.chapterThree706,'no partial write in wave '+stage);
  const auto=page.locator('#toggleBattleAuto');
  if(!details.auto)await auto.tap();
 }
 await story711.waitFor({timeout:90000});
 const afterRoyal711=await raw(),campaign711=afterRoyal711.chapterThree706.royal;
 assert.equal(campaign711.wins,1);assert.equal(campaign711.attempts,1);
 assert.equal(campaign711.ending.outcome,'victory');assert.equal(campaign711.ending.stage,6);
 assert.deepEqual(campaign711.ending.support,['nerevas','gradios','velx','alzeon']);
 assert.deepEqual(campaign711.firstEnding,campaign711.ending);
 assert.equal(campaign711.endingRead,false);assert.deepEqual(afterRoyal711.party,beforeRoyal711.party);
 assert.deepEqual(afterRoyal711.codex,beforeRoyal711.codex);
 await page.screenshot({path:path.join(OUT,'711-normal-royal-victory.png')});
 await advance711('ending');
 const readRoyal711=(await raw()).chapterThree706.royal;
 assert.equal(readRoyal711.endingRead,true);assert.equal(readRoyal711.firstEndingRead,true);
 await commander711();await guardian.locator('[data-royal-departure-open700]').tap();
 await advance711('departure');
 const epilogue711=await raw();
 assert.equal(epilogue711.chapterThree706.royal.aftermath.departureRead,true);
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 const reloaded711=await raw();
 await page.locator('#resourceHelp').tap();
 assert.doesNotMatch(await journal.innerText(),/GM砦|GM限定|試遊可/);
 await journal.getByRole('button',{name:'冒険手帳を閉じる'}).tap();
 assert.deepEqual(reloaded711.chapterThree706.royal,epilogue711.chapterThree706.royal);
 assert.deepEqual(reloaded711.party,epilogue711.party);
 await commander711();
 assert.equal(await guardian.locator('[data-past-travel704]').count(),0);
 assert.equal(await guardian.locator('[data-royal-departure-open700]').isEnabled(),true);
 await guardian.getByRole('button',{name:'探索へ戻る'}).tap();
 await page.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="preparation"]').tap();
 await journal.locator('[data-chapter-reward703]').tap();await journal.waitFor({state:'detached'});
 const finalClaim711=await raw();
 assert.equal(finalClaim711.player.crystals,reloaded711.player.crystals+200);
 assert.deepEqual([...finalClaim711.chapterThree706.progressClaims].sort(),['elvard','ending','royal_win']);
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 assert.deepEqual((await raw()).chapterThree706.progressClaims,finalClaim711.chapterThree706.progressClaims);
 assert.equal((await raw()).player.crystals,finalClaim711.player.crystals);
 assert.deepEqual(errors,[]);

 // A second isolated save goes through actual defeats. Speed alone lets
 // the tester switch on auto before the opponent acts, without forcing HP
 // or a particular verdict after boot.
 const fragile=structuredClone(retreated);
 const scout=runtime.imports.createMonster('slime',{level:1,attribute:'fire'});
 scout.currentHp=1;scout.currentMp=0;
 const shoes=runtime.imports.createEquipment('weapon',{rarity:'R',weaponType:'sword',base:{name:'検証用の軽剣',stats:{spd:300}},affixes:[]});
 shoes.equippedBy=scout.id;scout.equipment={...scout.equipment,weaponRight:shoes.id};
 fragile.monsters=[scout];fragile.party=[scout.id];fragile.equipment=[shoes];
 fragile.settings.autoBattle=false;delete fragile.player.homePartySlots;
 await context.close();await attach(fragile);await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await boot();await open();
 guardian=page.locator('[data-city-guardian681]');story711=page.locator('[data-royal-story691]');journal=page.locator('[data-city-journal680]');
 await walk(await get('gate:forest_road'),guardian);
 await guardian.locator('[data-city-guardian-fight681]').tap();
 await page.waitForFunction(()=>window.__normalBattleObserve708?.()?.ready===true);
 await page.locator('#toggleBattleAuto').tap();
 await guardian.locator('[data-city-guardian-result681="敗北"]').waitFor({timeout:60000});
 const lost=await raw();assert.equal(lost.chapterThree706.guardian.cleared,false);assert.equal(lost.chapterThree706.guardian.attempts,2);
 assert.equal(lost.chapterThree706.guardian.last,'敗北');assert.ok(lost.monsters[0].currentHp>1);
 assert.deepEqual(lost.chapterThree706.progressClaims,[]);assert.equal(lost.player.crystals,retreated.player.crystals);
 assert.equal(await guardian.locator('[data-city-guardian-travel684]').count(),0);
 await guardian.getByRole('button',{name:'探索へ戻る'}).tap();
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 assert.deepEqual((await raw()).chapterThree706.guardian,lost.chapterThree706.guardian);
 await commander711();assert.match(await guardian.locator('[data-defense-support690]').textContent(),/5\/5/);
 await guardian.locator('[data-royal-campaign-open691]').tap();await advance711('intro');
 await page.waitForFunction(()=>window.__normalBattleObserve708?.()?.ready===true);await page.locator('#toggleBattleAuto').tap();
 await story711.waitFor({timeout:90000});
 const defeated=await raw();assert.equal(defeated.chapterThree706.royal.wins,0);assert.equal(defeated.chapterThree706.royal.firstEnding.outcome,'defeat');
 assert.equal(defeated.chapterThree706.royal.endingRead,false);
 await page.screenshot({path:path.join(OUT,'711-normal-royal-defeat.png')});
 await advance711('ending');
 await page.locator('#resourceHelp').tap();assert.equal(await journal.locator('[data-city-journal-tab680="summon"]').count(),0);
 await journal.locator('[data-city-journal-tab680="preparation"]').tap();
 await journal.locator('[data-chapter-reward703]').tap();await journal.waitFor({state:'detached'});
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 const lossRestored=await raw();assert.equal(lossRestored.chapterThree706.royal.firstEnding.outcome,'defeat');
 assert.equal(lossRestored.chapterThree706.royal.endingRead,true);assert.deepEqual(lossRestored.chapterThree706.progressClaims,['ending']);
 assert.equal(lossRestored.player.crystals,defeated.player.crystals+100);
 assert.equal(lossRestored.chapterThree706.royal.wins,0);assert.deepEqual(errors,[]);
 console.log('Normal guardian and royal defeats, first ending and independent reward restored');
 // Check free conversation in a separate normal save without affecting the battles above.
 await context.close();await attach(fixture(cases.find(c=>c.id==='complete')));
 await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await boot();await open();
 await walk(await get('door:tavern'));
 const action714=page.locator('[data-city-hospitality-open678]');
 await walk(await get('npc:inside:tavern'),action714);
 await painted714();
 await action714.tap();
 const tavern714=page.locator('[data-city-hospitality678="tavern"]');
 const gold714=(await raw()).player.gold;
 for(const [i,id,name] of [[1,'harbor','ネレヴァス'],[2,'mine','グラディオス']]){
  await tavern714.locator('[data-city-hospitality-action678="rumor:'+id+'"]').tap();
  assert.ok((await tavern714.locator('[data-city-hospitality-summary678]').textContent()).includes(name));
  assert.ok((await tavern714.locator('[data-city-hospitality-journal678]').textContent()).includes('街道情報 '+i+'/5'));
 }
 await page.screenshot({path:path.join(OUT,'714-normal-tavern.png')});
 await tavern714.getByRole('button',{name:'施設を閉じる'}).tap();
 await page.reload({waitUntil:'domcontentloaded'});await boot();await open();
 const restored714=await raw();
 assert.equal(restored714.player.gold,gold714);
 assert.deepEqual(restored714.chapterThree706.capital.hospitality.rumors,['harbor','mine']);
 assert.deepEqual(errors,[]);
 console.log('Normal map focus, paused background, zoom and tavern records restored');
 await fs.writeFile(path.join(OUT,'707-normal-report.json'),JSON.stringify({passed:true,scope:'Chromium synthetic save, real canvas touches, ordinary entry, purchase, reload, menu return, home return, native guardian retreat and reload, actual victory with strengthened synthetic party, mastery, first reward, deterministic test-only summon, formation, mid-campaign reload, six royal battles, ending, prologue, guardian and royal defeats, rewards and reload',errors},null,2));
}catch(error){
 const combat=await page?.evaluate(()=>window.__combatInfo711?.()).catch(()=>null);
 console.error('Normal chapter III browser diagnostics',JSON.stringify({combat,errors,diagnostics}));
 await page?.screenshot({path:path.join(OUT,'707-normal-failure.png')}).catch(()=>{});await fs.writeFile(path.join(OUT,'707-normal-report.json'),JSON.stringify({passed:false,error:String(error),combat,errors,diagnostics,toast:await page?.locator('.game-toast').textContent({timeout:500}).catch(()=>null)},null,2));throw error;}
finally{await context?.close();await browser?.close();await new Promise(resolve=>server.close(resolve));}


import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createHash} from 'node:crypto';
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
const cityObserver651="\n;Object.defineProperty(globalThis,'__cityObserve651',{value:(destination=null)=>{\n if(!game?.city649||!chapterThreeCityRun649||!game.running)return null;\n const r=chapterThreeCityRun649,w=game.world,canvas=game.canvas,rect=canvas.getBoundingClientRect();\n const result={past704:chapterThreeCityModules649.worldModule.pastRecord704(r),guardianOwned702:save.state.monsters.filter(m=>m.speciesId?.startsWith('guardian_')).map(m=>({speciesId:m.speciesId,skills:allLearnedSkills(m).map(s=>s.id),visual:monsterSpriteUrl(m,'idle1'),hp:calculatedStats(m).hp})),position:{x:game.player.x,y:game.player.y},moving:game.player.path.length,interior:r.interiorId,region684:chapterThreeCityModules649.worldModule.forestRegionRecord684(r),harbor687:chapterThreeCityModules649.worldModule.harborRecord687(r),mine688:chapterThreeCityModules649.worldModule.mineRecord688(r),trade689:chapterThreeCityModules649.worldModule.tradeRecord689(r),history690:chapterThreeCityModules649.worldModule.historyRecord690(r),historyOpen690:w.historyOpened690===true,historyGear690:save.state.equipment.filter(i=>i.historyReward690).map(i=>i.historyReward690),historyCircles690:(save.state.magicCircles?.instances??[]).filter(i=>i.circleId==='ch3_alzeon_remembrance690').map(i=>i.circleId),defense690:chapterThreeCityModules649.worldModule.defenseBrief690(r),finale691:chapterThreeCityModules649.worldModule.royalCampaignStatus691(r),royalAttack691:w.royalAttack691===true,tradeOpen689:w.tradeOpened689===true,tradeGear689:save.state.equipment.filter(i=>i.tradeReward689).map(i=>i.tradeReward689),tradeCircles689:(save.state.magicCircles?.instances??[]).filter(i=>i.circleId==='ch3_velx_covenant689').map(i=>i.circleId),mineGear688:save.state.equipment.filter(i=>i.mineReward688).map(i=>i.mineReward688),mineCircles688:(save.state.magicCircles?.instances??[]).filter(i=>i.circleId==='ch3_gradios_oath688').map(i=>i.circleId),mineOpen688:w.mineOpened688===true,harborGear687:save.state.equipment.filter(i=>i.harborReward687).map(i=>i.harborReward687),harborCircles687:(save.state.magicCircles?.instances??[]).filter(i=>i.circleId==='ch3_nerevas_tide687').map(i=>i.circleId),regionalGear686:save.state.equipment.filter(i=>i.regionalReward686).map(i=>i.regionalReward686),forestGear685:save.state.equipment.filter(i=>i.filneaReward685).map(i=>({name:i.name,tag:i.filneaReward685,slots:i.affixes.length})),forestCircles685:(save.state.magicCircles?.instances??[]).filter(i=>i.circleId==='ch3_elvard_canopy685').map(i=>i.circleId),visited:r.visited.slice(),entered:r.entered.slice(),clues:r.clues.slice(),archiveOpen:r.archiveOpen,hospitality678:r.hospitality678??null,gold678:save.state.player.gold,memoryFunds698:{gold:save.state.player.gold,crystals:save.state.player.crystals,abyssKeys:save.state.inventory?.abyssKeys??0},markers682:game.cityQuestMarkers682??[],objects:w.objects.map(o=>({id:o.id,x:o.x,y:o.y,type:o.type,key:o.key}))};\n if(destination?.fixtureId){\n  const b=w.buildings.find(b=>b.id===destination.fixtureId&&!b.door);result.fixtureTaps=[];\n  if(b)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){\n   const a=game.camera.world((x+.5)*TILE,(y+.5)*TILE),sx=a.x*rect.width/canvas.width,sy=a.y*rect.height/canvas.height;\n   if(sx>5&&sy>5&&sx<rect.width-5&&sy<rect.height-5&&document.elementFromPoint(rect.left+sx,rect.top+sy)===canvas){\n    const hit=chapterThreeCityModules649.worldModule.cityTarget649(r,{x,y});if(hit?.type==='fixture'&&hit.fixtureId===b.id)result.fixtureTaps.push({x:sx,y:sy});\n   }\n  }\n  return result;\n }\n if(destination){\n  const goal={x:destination.x,y:destination.y},doors=w.objects.filter(o=>['door','exit'].includes(o.type)&&!(o.x===goal.x&&o.y===goal.y)&&!(o.x===game.player.x&&o.y===game.player.y));\n  const copy={...w,tiles:w.tiles.map(row=>row.slice())};for(const d of doors)copy.tiles[d.y][d.x]=1;\n  const route=path(copy,game.player,goal),candidates=route.length?route:[goal];\n  result.taps=candidates.slice(0,12).map(p=>{\n   const a=game.camera.world((p.x+.5)*TILE,(p.y+.5)*TILE),x=a.x*rect.width/canvas.width,y=a.y*rect.height/canvas.height;\n   const hit=chapterThreeCityModules649.worldModule.cityTarget649(r,p);\n   const final=p.x===goal.x&&p.y===goal.y;\n   return {x,y,world:p,final,valid:x>5&&y>5&&x<rect.width-5&&y<rect.height-5&&document.elementFromPoint(rect.left+x,rect.top+y)===canvas&&(!hit||(final&&hit.id===destination.id))};\n  }).filter(v=>v.valid);\n }\n return result;\n}});\n";
const server=http.createServer(async(req,res)=>{
 try{const u=new URL(req.url,'http://fixture.local');if(u.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const file=path.resolve(ROOT,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
  if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
  let data=await fs.readFile(file);if(file===path.join(ROOT,'src/main.js'))data=Buffer.from(data.toString('utf8')+cityObserver651+"\n;globalThis.__cityGrantForestVictory684=()=>{const r=chapterThreeCityRun649,b=globalThis.__practiceBoot450;if(battle||!game?.city649)return false;const trial=beginCityGuardian681(save.state,r,{boot:b,statsFor:calculatedStats,mpFor:maxMp});if(!trial)return false;return settleCityGuardian681(save.state,r,trial.ticket,{cityGuardianTicket681:trial.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'elvard',hp:0}],party:save.state.monsters},'勝利',{boot:b}).ok;};\n;globalThis.__cityGrantRegionalVictory686=id=>{const r=chapterThreeCityRun649,b=globalThis.__practiceBoot450;if(battle||!game?.city649)return false;const t=beginRegionalTrial686(save.state,r,{boot:b,statsFor:calculatedStats,mpFor:maxMp,id});if(!t)return false;return settleRegionalTrial686(save.state,r,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp:0}],party:save.state.monsters},'勝利',{boot:b}).ok;};\n;globalThis.__royalBattle691=()=>battle?.royalCampaignTicket691?{stage:battle.royalCampaignTicket691.stage,ready:battle.guideReady&&!battle.busy&&currentTurnEntry(battle)?.type==='ally',enemyCount:battle.enemies.length,continuing:battle.continuingSpecialWave===true,support:battle.royalCampaignTicket691.defenseSupport690.count}:null;\n;globalThis.__royalSettle691=outcome=>{if(!battle?.royalCampaignTicket691||!battle.guideReady||battle.busy)return false;if(outcome==='勝利'){for(const e of battle.enemies)e.hp=0;}else if(outcome==='敗北'){for(const m of battle.party)m.currentHp=0;}else return false;finishPractice450(outcome);return true;};\n;globalThis.__cityBattle681=()=>battle?.cityGuardianTicket681?{ready:battle.guideReady&&!battle.busy&&currentTurnEntry(battle)?.type==='ally',turn:battle.turn,index:battle.queueIndex,hp:battle.enemies[0]?.hp,broken:elvardBroken681(battle,battle.enemies[0]),char:battle.enemies[0]?.elvardCombat681?.char??0,phase:battle.enemies[0]?.elvardCombat681?.phase??1}:null;\n");if(file===path.join(ROOT,'src/chapterThree/ChapterThreeGm633.js'))data=Buffer.from(data.toString('utf8').replace(/GM_PREVIEW_DIGEST655='[a-f0-9]{64}'/,"GM_PREVIEW_DIGEST655='"+createHash('sha256').update(fixtureCode).digest('hex')+"'"));res.writeHead(200,{'content-type':types[path.extname(file)]??'application/octet-stream','cache-control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;

const report={scope:'Real game boot and Canvas rendering on Chromium using synthetic saves. Local GM code; network authentication must not occur; no real iPhone. Navigation by actual canvas touch only.',checks:[],failures:[]};
const fixtureCode='T'.repeat(43),wrongCode='W'.repeat(43),grant='A'.repeat(43),trusted='https://stumble-mountain-lego.ngrok-free.dev';
const pick=s=>({player:{gold:s.player.gold,crystals:s.player.crystals,maxFloor:s.player.maxFloor,currentFloor:s.player.currentFloor,inRun:s.player.inRun},monsters:s.monsters,party:s.party,inventory:s.inventory,equipment:s.equipment,chapterTwo376:s.chapterTwo376,primordial422:s.primordial422,activeBattle:s.activeBattle??null,records:s.records});
// Validate all five rings on the actual battle DOM, not just their source files.
async function verifyGuardianCircle691(child,id){
 const selector='[data-guardian-circle692="'+id+'"]';
 await child.waitForFunction(selector=>{const i=document.querySelector(selector+' img');return i?.complete&&i.naturalWidth===256&&i.naturalHeight===256;},selector);
 const v=await child.evaluate(selector=>{
  const ring=document.querySelector(selector),img=ring.querySelector('img'),s=getComputedStyle(img);
  const [ox,oy]=s.transformOrigin.split(' ').map(parseFloat);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {w:ring.offsetWidth,h:ring.offsetHeight,iw:img.offsetWidth,ih:img.offsetHeight,ox,oy,animation:s.animationName,duration:s.animationDuration,delay:parseFloat(s.animationDelay),imageRendering:s.imageRendering,guardianRendering:getComputedStyle(ring.closest('.enemy-combatant').querySelector('.battle-enemy-visual img')).imageRendering,reduced};
 },selector);
 assert.equal(v.imageRendering,'pixelated',id+' circle must retain crisp pixels');assert.equal(v.guardianRendering,'pixelated',id+' guardian must retain crisp pixels');
 assert.ok(v.w>0&&v.w<=160&&Math.abs(v.w-v.h)<=1,id+' circle must remain square and bounded');
 assert.ok(Math.abs(v.iw-v.ih)<=1&&Math.abs(v.ox-v.iw/2)<=1&&Math.abs(v.oy-v.ih/2)<=1,id+' circle must rotate around its center');
 if(v.reduced)assert.equal(v.animation,'none',id+' reduced motion must stop ring rotation');
 else{assert.equal(v.animation,'guardianOrbit691');assert.equal(v.duration,'28s');assert.ok(v.delay<=0&&v.delay>=-28);}
}
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const spec of [{width:320,height:568,ending:false},{width:390,height:844,ending:false},{width:320,height:568,ending:true},{width:390,height:844,ending:true}]){
  const c=cases.find(c=>c.id===(spec.ending?'complete':'mother-won')),label=spec.width+'-'+c.id;
  const context=await browser.newContext({viewport:{width:spec.width,height:spec.height},deviceScaleFactor:2,locale:'ja-JP',timezoneId:'Asia/Tokyo',hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  const requests=[],errors=[],trace=[],cityAssetRequests=[];let childRef=null;
  await context.addInitScript(({state,key,origin})=>{
   for(let proto=navigator;proto;proto=Object.getPrototypeOf(proto)){const descriptor=Object.getOwnPropertyDescriptor(proto,'serviceWorker');if(descriptor?.configurable)delete proto.serviceWorker;}
   Object.defineProperty(globalThis,'WebSocket',{value:undefined,configurable:true});
   const nativeDraw=CanvasRenderingContext2D.prototype.drawImage;window.__cityDraw651={tiles:0,sprites:0,generated:{},atlas:{},outdoor:{},npc:{},detail:{},inspect:{},quest:{}};
   CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
    const result=nativeDraw.call(this,source,...args);
    if(args.length===8&&source instanceof HTMLImageElement&&source.naturalWidth>0){
     const name=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia669\/(terrain|furniture-a|furniture-b)\.webp$/)?.[1];
     if(name&&(name==='terrain'||this.canvas.id==='gameCanvas'))window.__cityDraw651.atlas[name]=(window.__cityDraw651.atlas[name]??0)+1;
     const outdoor=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia670\/(outdoor-[abc])\.webp$/)?.[1];
     if(outdoor&&this.canvas.id==='gameCanvas'){const key=outdoor+':'+args.slice(0,4).join(',');window.__cityDraw651.outdoor[key]=(window.__cityDraw651.outdoor[key]??0)+1;}
     const quest=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia677\/(quest-[0-2])\.webp$/)?.[1];
     if(quest&&this.canvas.id==='gameCanvas'){const key=quest+':'+args.slice(0,4).join(',');window.__cityDraw651.quest[key]=(window.__cityDraw651.quest[key]??0)+1;}
     const inspect=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia675\/(props-[0-2])\.webp$/)?.[1];
     if(inspect&&this.canvas.id==='gameCanvas'){const key=inspect+':'+args.slice(0,4).join(',');window.__cityDraw651.inspect[key]=(window.__cityDraw651.inspect[key]??0)+1;}
     const detail=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia672\/(detail-[0-3])\.webp$/)?.[1];
     if(detail&&(detail==='detail-3'||this.canvas.id==='gameCanvas')){window.__cityDraw651.detail[detail]=(window.__cityDraw651.detail[detail]??0)+1;}
     const npc=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia671\/(npc-[0-3])\.webp$/)?.[1];
     if(npc&&this.canvas.id==='gameCanvas'){const key=npc+':'+args.slice(0,4).join(',');window.__cityDraw651.npc[key]=(window.__cityDraw651.npc[key]??0)+1;}
    }
    if(this.canvas.id==='gameCanvas'){if(source instanceof HTMLCanvasElement)window.__cityDraw651.tiles++;if(source instanceof HTMLImageElement&&source.naturalWidth>0){window.__cityDraw651.sprites++;const name=new URL(source.src,location.href).pathname.match(/\/assets\/chapter-three\/aurecia(?:667|668)\/(cottage|inn|tree|fountain|forge|armory|jeweler|church|library|tavern)\.webp$/)?.[1];if(name)window.__cityDraw651.generated[name]=(window.__cityDraw651.generated[name]??0)+1;}}
    return result;
   };
   if(location.origin===origin&&window===window.top){localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('abyss-dominion-online-display-name','検証用冒険者');}
  },{state:fixture(c),key,origin});
  await context.route('**/*',async route=>{
   const req=route.request(),url=req.url();
   if(url.startsWith(origin+'/'))return route.continue();
   if(url===trusted+'/chapter-three/gm-auth'||url===trusted+'/chapter-three/gm-preview'){
    const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type, ngrok-skip-browser-warning','content-type':'application/json','cache-control':'no-store'};
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    if(req.method()!=='POST')return route.fulfill({status:405,headers,body:'{}'});
    const data=req.postDataJSON();requests.push({path:new URL(url).pathname,keys:Object.keys(data)});
    if(url.endsWith('gm-auth'))return route.fulfill({status:data.code===fixtureCode?200:401,headers,body:JSON.stringify(data.code===fixtureCode?{ok:true,token:grant,expiresIn:300}:{ok:false})});
    return route.fulfill({status:data.token===grant?200:401,headers,body:JSON.stringify(data.token===grant?{ok:true,scope:'chapter-three-isolation-smoke',scenario:'mirror-battle'}:{ok:false})});
   }
   return route.abort();
  });
  const page=await context.newPage();page.setDefaultTimeout(25000);page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
  page.on('request',req=>{if(/\/assets\/chapter-three\/aurecia(?:667|668|669|670|671|672|675|677)\//.test(new URL(req.url()).pathname))cityAssetRequests.push(req.url());});
  const shot=async suffix=>page.screenshot({path:path.join(OUT,label+'-'+suffix+'.png')});
  try{
   await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__abyssBootComplete||window.__abyssRuntimeFailure625);
   assert.equal(await page.evaluate(()=>window.__abyssRuntimeFailure625??null),null);
   await page.locator('#openExplore').tap();const modal=page.locator('.departure-modal').last();await modal.waitFor();
   assert.equal(cityAssetRequests.length,0,'GM-only images must not load in ordinary home or departure UI');
   if(!c.ending){assert.equal(await modal.locator('[data-depart-tab="chapterThree"]').count(),0);assert.equal(requests.length,0);report.checks.push({label,result:'pass: no Chapter III entry before Chapter II ending'});continue;}
   await modal.locator('[data-depart-tab="chapterThree"]').tap();const input=modal.locator('[data-ch3-gm-code]'),submit=modal.locator('[data-ch3-city-submit]');
   assert.ok(await submit.isVisible());assert.equal(await input.getAttribute('type'),'password');
   await input.fill(wrongCode);await submit.tap();await page.waitForFunction(()=>document.querySelector('[data-ch3-gm-status]')?.textContent.includes('一致しません'));assert.equal(await page.locator('.practice-frame-shell450').count(),0);
   assert.equal(cityAssetRequests.length,0,'Wrong GM code must not load city images');
   const parentBefore=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   await input.fill(fixtureCode);await submit.tap();await page.locator('.practice-frame-shell450 iframe').waitFor();
   const frame=page.frameLocator('.practice-frame-shell450 iframe'),child=page.frames().find(f=>f.parentFrame()===page.mainFrame());assert.ok(child);childRef=child;
   await child.waitForFunction(()=>window.__practiceReady450&&window.__cityObserve651?.(),null,{timeout:30000});
   const canvas=frame.locator('#gameCanvas');await canvas.waitFor();
   await child.evaluate(()=>{
    window.__cityPointerTrace652=[];
    for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
     window.__cityPointerTrace652.push({type,target:e.target?.id||e.target?.tagName||'',x:e.clientX,y:e.clientY,pointerType:e.pointerType});
     if(window.__cityPointerTrace652.length>40)window.__cityPointerTrace652.shift();
    },true);
   });
   // Compact controls above the walkable area; no AUTO button or permanent combat-power panel.
   await child.waitForFunction(()=>{
    const c=document.querySelector('#gameCanvas')?.getBoundingClientRect();
    return c&&c.bottom<=Math.min(window.innerHeight,document.querySelector('.explore-nav').getBoundingClientRect().top)+1&&['miniMapToggle','toggleExplorePartyHud','resourceHelp'].every(id=>document.getElementById(id).getBoundingClientRect().bottom<=c.top+1);
   });
   const geometry=await child.evaluate(()=>{const c=document.querySelector('#gameCanvas').getBoundingClientRect();return {ratio:c.height/window.innerHeight,canvasHeight:c.height,viewport:innerHeight,power:getComputedStyle(document.querySelector('#exploreCombatPower')).display,auto:!!document.querySelector('#exploreAutoToggle')};});
   assert.ok(geometry.ratio>=(spec.width===320?.62:.68),JSON.stringify(geometry));assert.equal(geometry.power,'none');assert.equal(geometry.auto,false);
   assert.deepEqual(await frame.locator('.explore-nav button').evaluateAll(nodes=>nodes.map(n=>n.id)),['pauseParty','fieldEquipment','pauseItems','centerCamera','returnHome']);
   assert.equal(await frame.locator('[data-city648-dialog]').count(),0);
   await child.waitForFunction(()=>window.__cityDraw651.tiles>10&&window.__cityDraw651.sprites>0,null,{timeout:20000});
   // Require actual HTMLImageElement draws, not just a successful procedural fallback.
   await child.waitForFunction(()=>window.__cityDraw651.generated.tree>0&&window.__cityDraw651.generated.fountain>0,null,{timeout:20000});
   const decodedArt=await child.evaluate(async()=>{
    const names=['cottage','inn','tree','fountain','forge','armory','jeweler','church','library','tavern'];
    return Promise.all(names.map(async name=>{
     const img=new Image();img.src=new URL('./assets/chapter-three/'+(['cottage','inn','tree','fountain'].includes(name)?'aurecia667':'aurecia668')+'/'+name+'.webp',document.baseURI).href;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
     const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data;let transparent=0,visible=0;
     for(let i=3;i<rgba.length;i+=4){if(rgba[i]===0)transparent++;if(rgba[i]>128)visible++;}
     return {name,width:img.naturalWidth,height:img.naturalHeight,transparent:transparent>0,visible:visible>0};
    }));
   });
   assert.deepEqual(decodedArt,[{"name":"cottage","width":144,"height":136,"transparent":true,"visible":true},{"name":"inn","width":160,"height":134,"transparent":true,"visible":true},{"name":"tree","width":72,"height":73,"transparent":true,"visible":true},{"name":"fountain","width":96,"height":88,"transparent":true,"visible":true},{"name":"forge","width":160,"height":148,"transparent":true,"visible":true},{"name":"armory","width":160,"height":156,"transparent":true,"visible":true},{"name":"jeweler","width":160,"height":153,"transparent":true,"visible":true},{"name":"church","width":151,"height":160,"transparent":true,"visible":true},{"name":"library","width":160,"height":134,"transparent":true,"visible":true},{"name":"tavern","width":160,"height":155,"transparent":true,"visible":true}]);
   await child.waitForFunction(()=>window.__cityDraw651.atlas.terrain>0,null,{timeout:20000});
   const decodedAtlas=await child.evaluate(async()=>Promise.all(['terrain','furniture-a','furniture-b'].map(async name=>{
    const img=new Image();img.src=new URL('./assets/chapter-three/aurecia669/'+name+'.webp',document.baseURI).href;await img.decode();
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
    const rgba=ctx.getImageData(0,0,c.width,c.height).data;
    let transparent=0,visible=0;for(let i=3;i<rgba.length;i+=4){if(rgba[i]===0)transparent++;if(rgba[i]>128)visible++;}
    return {name,width:c.width,height:c.height,transparent:transparent>0,visible:visible>0};
   })));
   assert.deepEqual(decodedAtlas,[{name:'terrain',width:240,height:80,transparent:false,visible:true},{name:'furniture-a',width:240,height:80,transparent:true,visible:true},{name:'furniture-b',width:240,height:80,transparent:true,visible:true}]);
   const decodedOutdoor=await child.evaluate(async()=>{
    const cells=[
     ['outdoor-a',[[2,5,108,105],[114,6,108,104],[226,5,108,105]]],
     ['outdoor-b',[[2,9,108,101],[115,2,105,108],[226,13,108,97]]],
     ['outdoor-c',[[2,3,108,107],[137,2,61,108],[226,15,108,95]]]
    ];
    return Promise.all(cells.map(async([name,rects])=>{
     const img=new Image();img.src=new URL('./assets/chapter-three/aurecia670/'+name+'.webp',document.baseURI).href;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
     return {name,width:canvas.width,height:canvas.height,visibleCells:rects.map(rect=>{
      const rgba=ctx.getImageData(...rect).data;let transparent=0,visible=0;
      for(let i=3;i<rgba.length;i+=4){if(rgba[i]===0)transparent++;if(rgba[i]>128)visible++;}
      return transparent>0&&visible>0;
     })};
    }));
   });
   assert.deepEqual(decodedOutdoor,['outdoor-a','outdoor-b','outdoor-c'].map(name=>({name,width:336,height:112,visibleCells:[true,true,true]})));
   await child.waitForFunction(()=>window.__cityDraw651.outdoor['outdoor-c:137,2,61,108']>0,null,{timeout:20000});
   const decodedNPC=await child.evaluate(async()=>{
    return Promise.all(['npc-0','npc-1','npc-2','npc-3'].map(async name=>{
     const img=new Image();img.src=new URL('./assets/chapter-three/aurecia671/'+name+'.webp',document.baseURI).href;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
     return {name,width:canvas.width,height:canvas.height,cells:[0,1,2,3].map(i=>{
      const rgba=ctx.getImageData(i*36,0,36,44).data;let transparent=0,visible=0;
      for(let k=3;k<rgba.length;k+=4){if(rgba[k]===0)transparent++;if(rgba[k]>128)visible++;}
      return transparent>0&&visible>0;
     })};
    }));
   });
   assert.deepEqual(decodedNPC,['npc-0','npc-1','npc-2','npc-3'].map(name=>({name,width:144,height:44,cells:[true,true,true,true]})));
   await child.waitForFunction(()=>Object.keys(window.__cityDraw651.npc).length>0,null,{timeout:20000});
   const decodedDetail=await child.evaluate(async()=>Promise.all(['detail-0','detail-1','detail-2','detail-3'].map(async name=>{
    const img=new Image();img.src=new URL('./assets/chapter-three/aurecia672/'+name+'.webp',document.baseURI).href;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
    return {name,width:canvas.width,height:canvas.height,cells:[0,1,2,3].map(i=>{
     const rgba=ctx.getImageData(i*64,0,64,64).data;let transparent=0,visible=0;
     for(let k=3;k<rgba.length;k+=4){if(rgba[k]===0)transparent++;if(rgba[k]>128)visible++;}
     return visible>0&&(name==='detail-3'?transparent===0:transparent>0);
    })};
   })));
   assert.deepEqual(decodedDetail,['detail-0','detail-1','detail-2','detail-3'].map(name=>({name,width:256,height:64,cells:[true,true,true,true]})));
   await child.waitForFunction(()=>window.__cityDraw651.detail['detail-0']>0,null,{timeout:20000});
   const decodedInspect=await child.evaluate(async()=>Promise.all(['props-0','props-1','props-2'].map(async name=>{
    const img=new Image();img.src=new URL('./assets/chapter-three/aurecia675/'+name+'.webp',document.baseURI).href;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
    return {name,width:canvas.width,height:canvas.height,cells:[0,1,2,3].map(i=>{
     const rgba=ctx.getImageData(i*40,0,40,40).data;let transparent=0,visible=0;
     for(let k=3;k<rgba.length;k+=4){if(rgba[k]===0)transparent++;if(rgba[k]>128)visible++;}
     return visible>0&&transparent>0;
    })};
   })));
   assert.deepEqual(decodedInspect,['props-0','props-1','props-2'].map(name=>({name,width:160,height:40,cells:[true,true,true,true]})));
   await child.waitForFunction(()=>window.__cityDraw651.inspect['props-0:80,0,40,40']>0,null,{timeout:20000});
   const decodedQuest=await child.evaluate(async()=>Promise.all(['quest-0','quest-1','quest-2'].map(async name=>{
    const img=new Image();img.src=new URL('./assets/chapter-three/aurecia677/'+name+'.webp',document.baseURI).href;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
    return {name,width:canvas.width,height:canvas.height,cells:[0,1,2,3].map(i=>{
     const rgba=ctx.getImageData(i*64,0,64,64).data;let transparent=0,visible=0;
     for(let k=3;k<rgba.length;k+=4){if(rgba[k]===0)transparent++;if(rgba[k]>128)visible++;}
     return visible>0&&transparent>0;
    })};
   })));
   assert.deepEqual(decodedQuest,['quest-0','quest-1','quest-2'].map(name=>({name,width:256,height:64,cells:[true,true,true,true]})));
   const read=()=>child.evaluate(()=>window.__cityObserve651());
   const getObject=async id=>{const v=(await read()).objects.find(o=>o.id===id);assert.ok(v,'missing '+id);return v};
   const dismiss=async()=>{const m=frame.locator('.game-modal').last();await m.waitFor();await m.locator('[data-modal-primary]').tap();await m.waitFor({state:'detached'});};
   const dialogue=frame.locator('[data-city-dialogue657]');
   const dismissDialogue=async()=>{await dialogue.waitFor();for(let i=0;i<25&&await dialogue.count();i++)await dialogue.locator('[data-city-dialogue-advance657]').tap();assert.equal(await dialogue.count(),0);};
   const walkTo=async (destination,interaction=dialogue)=>{
    for(let step=0;step<100;step++){
     const v=await child.evaluate(d=>window.__cityObserve651(d),destination);
     assert.ok(v);
     const tap=v.taps.at(-1);
     assert.ok(tap,'no visible tap to '+JSON.stringify(destination)+' from '+JSON.stringify(v.position));
     const box=await canvas.boundingBox();assert.ok(box);
     trace.push({destination:destination.id,from:v.position,tap,screen:{x:box.x+tap.x,y:box.y+tap.y}});
     // A real touch at the calculated absolute pixel, rather than locator
     // auto-scrolling a canvas between coordinate sampling and dispatch.
     await page.touchscreen.tap(box.x+tap.x,box.y+tap.y);
     if(tap.final){
      if(['door','exit'].includes(destination.type))await child.waitForFunction(old=>{const n=window.__cityObserve651();return n&&(n.interior!==old.interior||n.region684.active!==old.region||n.region684.room!==old.room||n.harbor687.active!==old.harbor||n.harbor687.room!==old.harborRoom||n.mine688.active!==old.mine||n.mine688.room!==old.mineRoom||n.trade689.active!==old.trade||n.trade689.room!==old.tradeRoom||n.history690.active!==old.history||n.history690.room!==old.historyRoom||n.past704.active!==old.past||n.past704.room!==old.pastRoom);},{past:v.past704.active,pastRoom:v.past704.room,interior:v.interior,region:v.region684.active,room:v.region684.room,harbor:v.harbor687.active,harborRoom:v.harbor687.room,mine:v.mine688.active,mineRoom:v.mine688.room,trade:v.trade689.active,tradeRoom:v.trade689.room,history:v.history690.active,historyRoom:v.history690.room},{timeout:25000});
      else if(destination.id)await interaction.waitFor({timeout:25000});
      else await child.waitForFunction(p=>{const n=window.__cityObserve651();return n&&!n.moving&&n.position.x===p.x&&n.position.y===p.y},tap.world,{timeout:25000});
      return;
     }
     await child.waitForFunction(p=>{const n=window.__cityObserve651();return n&&!n.moving&&n.position.x===p.x&&n.position.y===p.y},tap.world,{timeout:25000});
    }
    throw Error('too many touch steps');
   };
   await shot('arrival');
   assert.equal(await frame.locator('#miniMap').isVisible(),false);
   const hud=await child.evaluate(()=>{const a=document.querySelector('.v2-hud-title').getBoundingClientRect(),b=document.querySelector('.v2-hud-resources').getBoundingClientRect();return {titleBottom:a.bottom,resourcesTop:b.top}});
   assert.ok(hud.titleBottom<=hud.resourcesTop+1,JSON.stringify(hud));
   const journal=frame.locator('[data-city-journal680]');const closeJournal=async()=>{await journal.getByRole('button',{name:'冒険手帳を閉じる'}).tap();await journal.waitFor({state:'detached'});};
   await frame.locator('#miniMapToggle').tap();await journal.locator('.chapter-two-map-dialog').waitFor();assert.equal(await frame.locator('.game-modal').count(),0);assert.equal(await journal.locator('[data-city-map-marker682="main"][data-city-marker-object682="gate:forest_road"]').getAttribute('data-city-marker-object682'),'gate:forest_road');assert.equal(await journal.locator('[data-city-facility682="north_avenue"]').textContent(),'案内所');assert.equal((await read()).markers682.find(m=>m.kind==='main').objectId,'gate:forest_road');await shot('map682');await closeJournal();
   await frame.locator('#resourceHelp').tap();await journal.waitFor();assert.match(await journal.textContent(),/旅人案内所のミレイ/);await journal.locator('[data-city-quest-locate682="main"]').tap();assert.equal(await journal.locator('[data-city-map-marker682="main"][data-city-marker-object682="gate:forest_road"]').getAttribute('data-city-marker-object682'),'gate:forest_road');await journal.locator('[data-city-journal-tab680="quests"]').tap();assert.ok(await child.evaluate(()=>document.querySelector('.explore-nav').inert));await journal.locator('[data-city-journal-tab680="discoveries"]').tap();assert.match(await journal.textContent(),/発見 0\/7/);await shot('journal680');await closeJournal();
   await walkTo(await getObject('npc:plaza'));assert.match(await dialogue.textContent(),/勇者/);assert.equal(await frame.locator('.game-modal').count(),0);assert.ok(await canvas.isVisible());
   const during=await read();assert.ok(await child.evaluate(()=>document.querySelector('.explore-nav').inert));await page.keyboard.press('ArrowLeft');assert.deepEqual((await read()).position,during.position);
   await shot('npc');await dismissDialogue();assert.ok(!(await child.evaluate(()=>document.querySelector('.explore-nav').inert)));
   if(spec.width===390){
    const guardian=frame.locator('[data-city-guardian681]');await walkTo(await getObject('gate:forest_road'),guardian);assert.equal((await read()).hospitality678,null);assert.equal(await guardian.locator('[data-city-guardian-fight681]').isEnabled(),true);assert.equal(await frame.locator('.battle-screen').count(),0);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});await walkTo(await getObject('gate:forest_road'),guardian);assert.equal(await frame.locator('.battle-screen').count(),0);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     await walkTo(await getObject('defense:royal_marshal'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'royal_marshal');assert.match(await guardian.locator('[data-defense-support690]').textContent(),/5\/5/);assert.match(await guardian.locator('[data-defense-support690]').textContent(),/HP −40%/);assert.equal(await frame.locator('.battle-screen').count(),0);await shot('defense690-all-aid');await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});

    await walkTo(await getObject('resident659:elma'));assert.match(await dialogue.textContent(),/案内人 エルマ/);assert.match(await dialogue.textContent(),/ようこそ/);await shot('resident659-first');await dismissDialogue();
    await walkTo(await getObject('resident659:elma'));assert.match(await dialogue.textContent(),/東西の商店街/);const outside=frame.locator('[data-city-dialogue-backdrop679]');await outside.tap({position:{x:10,y:10}});await dialogue.waitFor({state:'detached'});assert.equal(await outside.count(),0);assert.ok(!(await child.evaluate(()=>document.querySelector('.explore-nav').inert)));
    await walkTo(await getObject('discovery666:plaza_bowl'));assert.match(await dialogue.textContent(),/噴水脇の石皿/);assert.equal(await dialogue.locator('[data-city-quest-art677="water"]').count(),1);await shot('water-token677');await dismissDialogue();
    await walkTo(await getObject('discovery666:plaza_bowl'));assert.match(await dialogue.textContent(),/すでに受け取っている/);await dismissDialogue();
    await frame.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="discoveries"]').tap();assert.match(await journal.textContent(),/水滴の木札/);assert.match(await journal.textContent(),/木札 1\/3/);await closeJournal();
    assert.ok(!(await read()).objects.some(o=>o.id==='discovery666:garden_cache'));
    await walkTo(await getObject('resident659:puru'));await dismissDialogue();await shot('plaza-discovery666');
    await walkTo(await getObject('door:church'));assert.equal((await read()).interior,'church');assert.ok(await child.evaluate(()=>window.__cityDraw651.generated.church>0),'Church must use the generated facade during approach');await child.waitForFunction(()=>window.__cityDraw651.quest['quest-0:64,0,64,64']>0,null,{timeout:20000});await shot('church');
    const pew=await child.evaluate(()=>window.__cityObserve651({fixtureId:'furniture:5'}));assert.ok(pew.fixtureTaps.length,'pew must be tappable');
    const pewBox=await canvas.boundingBox(),pewTap=pew.fixtureTaps.at(-1);
    await page.touchscreen.tap(pewBox.x+pewTap.x,pewBox.y+pewTap.y);await dialogue.waitFor({timeout:25000});assert.match(await dialogue.textContent(),/長椅子/);await shot('furniture-inspection677');await dismissDialogue();
    await walkTo(await getObject('npc:inside:church'));await dismissDialogue();
    assert.ok(!(await read()).objects.some(o=>o.id==='prop:inside:church:prayer_record'));
    await walkTo(await getObject('prop:inside:church:altar'));await dismissDialogue();assert.ok((await read()).clues.some(s=>s.endsWith(':altar')));await child.waitForFunction(()=>window.__cityDraw651.atlas['furniture-b']>0,null,{timeout:20000});await child.waitForFunction(()=>window.__cityDraw651.detail['detail-1']>0&&window.__cityDraw651.detail['detail-3']>0,null,{timeout:20000});await shot('church-atlas669');
    await walkTo(await getObject('prop:inside:church:painting'));await dismissDialogue();
    await walkTo(await getObject('exit:church'));assert.equal((await read()).interior,null);
    await walkTo(await getObject('door:library'));await walkTo(await getObject('prop:inside:library:chronicle'));await dismissDialogue();await child.waitForFunction(()=>window.__cityDraw651.atlas['furniture-a']>0,null,{timeout:20000});await shot('library-atlas669');await walkTo(await getObject('exit:library'));
    const workshop=frame.locator('[data-city-workshop661]');
    await walkTo(await getObject('door:weapon'));await walkTo(await getObject('npc:inside:weapon'),workshop);
    assert.match(await workshop.textContent(),/武器屋・刻印工房/);assert.ok(await child.evaluate(()=>document.querySelector('.explore-nav').inert));
    await workshop.locator('[data-city-workshop-equipment661]').selectOption('city-test-sword');await workshop.locator('[data-city-workshop-mode679]').selectOption('upgrade');await workshop.locator('[data-city-workshop-affix661]').selectOption('atkPct');
    assert.match(await workshop.locator('[data-city-workshop-cost661]').textContent(),/魔晶石 10 個/);
    const confirm=workshop.locator('[data-city-workshop-confirm661]'),pay=workshop.locator('[data-city-workshop-pay661]');
    await confirm.tap();assert.equal(await confirm.isDisabled(),true);assert.equal(await pay.isVisible(),true);assert.match(await workshop.locator('[data-city-workshop-slots661]').textContent(),/1\/4/);
    await pay.tap();assert.match(await workshop.locator('[data-city-workshop-slots661]').textContent(),/1\/4/);assert.match(await workshop.locator('[data-city-workshop-status661]').textContent(),/ATK \+6%/);assert.match(await workshop.locator('[data-city-workshop-cost661]').textContent(),/魔晶石 13 個/);await confirm.tap();await pay.tap();assert.match(await workshop.locator('[data-city-workshop-status661]').textContent(),/ATK \+7%/);
    await workshop.locator('[data-city-workshop-mode679]').selectOption('unlock');assert.match(await workshop.locator('[data-city-workshop-cost661]').textContent(),/2,000,000 G/);assert.equal(await workshop.locator('[data-city-workshop-affix661]').isVisible(),false);await confirm.tap();await pay.tap();assert.match(await workshop.locator('[data-city-workshop-slots661]').textContent(),/2\/4/);assert.match(await workshop.locator('[data-city-workshop-status661]').textContent(),/スロット解放/);await shot('weapon-workshop');
    await workshop.getByRole('button',{name:'工房を閉じる'}).tap();await workshop.waitFor({state:'detached'});await child.waitForFunction(()=>window.__cityObserve651()?.interior==='weapon');
    await walkTo(await getObject('exit:weapon'));assert.equal((await read()).interior,null);
    const service=frame.locator('[data-city-service662]');
    await walkTo(await getObject('door:exchange'));assert.ok(await child.evaluate(()=>window.__cityDraw651.outdoor['outdoor-a:2,5,108,105']>0),'Exchange must use the generated facade during approach');await walkTo(await getObject('npc:inside:exchange'),service);
    assert.match(await service.textContent(),/通貨交換/);await service.locator('[data-city-service-secondary662]').fill('2');
    assert.match(await service.locator('[data-city-service-summary662]').textContent(),/2,000,000 G/);
    await service.locator('[data-city-service-confirm662]').tap();await service.locator('[data-city-service-pay662]').tap();assert.match(await service.locator('[data-city-service-status662]').textContent(),/両替が完了/);
    await service.locator('[data-city-service-primary662]').selectOption('sellCapture');await service.locator('[data-city-service-secondary662]').fill('2');assert.match(await service.locator('[data-city-service-summary662]').textContent(),/250,000 G/);await service.locator('[data-city-service-confirm662]').tap();await service.locator('[data-city-service-pay662]').tap();assert.match(await service.locator('[data-city-service-status662]').textContent(),/両替が完了/);
    await service.locator('[data-city-service-primary662]').selectOption('sellKey');await service.locator('[data-city-service-secondary662]').fill('2');assert.match(await service.locator('[data-city-service-summary662]').textContent(),/2,000,000 G/);await service.locator('[data-city-service-confirm662]').tap();await service.locator('[data-city-service-pay662]').tap();assert.match(await service.locator('[data-city-service-status662]').textContent(),/両替が完了/);
    await shot('exchange');await service.getByRole('button',{name:'施設を閉じる'}).tap();await service.waitFor({state:'detached'});await child.waitForFunction(()=>window.__cityObserve651()?.interior==='exchange');await walkTo(await getObject('exit:exchange'));
    await walkTo(await getObject('door:east_market'));await walkTo(await getObject('npc:inside:east_market'),service);
    assert.match(await service.textContent(),/雑貨屋・旅の道具/);
    await service.locator('[data-city-service-primary662]').selectOption('abyssKeys');await service.locator('[data-city-service-secondary662]').fill('2');
    assert.match(await service.locator('[data-city-service-summary662]').textContent(),/4,000,000 G/);
    await service.locator('[data-city-service-confirm662]').tap();await service.getByRole('button',{name:'確認を取り消す'}).tap();assert.equal(await service.locator('[data-city-service-pay662]').isVisible(),false);
    await service.locator('[data-city-service-confirm662]').tap();await service.locator('[data-city-service-pay662]').tap();assert.match(await service.locator('[data-city-service-status662]').textContent(),/深淵の鍵 を 2 個購入/);
    await shot('supplies');await service.getByRole('button',{name:'施設を閉じる'}).tap();await service.waitFor({state:'detached'});await child.waitForFunction(()=>window.__cityObserve651()?.interior==='east_market');await walkTo(await getObject('exit:east_market'));
    await walkTo(await getObject('door:nursery'));await child.waitForFunction(()=>window.__cityDraw651.detail['detail-2']>0,null,{timeout:20000});assert.ok(await child.evaluate(()=>window.__cityDraw651.outdoor['outdoor-b:2,9,108,101']>0),'Nursery must use the generated facade during approach');await walkTo(await getObject('npc:inside:nursery'),service);assert.match(await service.textContent(),/技能訓練/);
    assert.match(await service.locator('[data-city-service-summary662]').textContent(),/EXP ＋100/);await service.locator('[data-city-service-confirm662]').tap();await service.locator('[data-city-service-pay662]').tap();assert.match(await service.locator('[data-city-service-status662]').textContent(),/熟練EXP ＋100/);
    await shot('nursery');await service.getByRole('button',{name:'施設を閉じる'}).tap();await service.waitFor({state:'detached'});await child.waitForFunction(()=>window.__cityObserve651()?.interior==='nursery');await walkTo(await getObject('exit:nursery'));
    const hospitality=frame.locator('[data-city-hospitality678]');
    const useFacility=async room=>{await walkTo(await getObject('door:'+room));await walkTo(await getObject('npc:inside:'+room));await dialogue.locator('[data-city-hospitality-open678]').tap();await hospitality.waitFor();assert.equal(await hospitality.getAttribute('data-city-hospitality678'),room);};
    const chooseHospitality=async id=>{await hospitality.locator('[data-city-hospitality-action678="'+id+'"]').tap();if(['buy','rest','eat'].includes(id))await hospitality.locator('[data-city-hospitality-confirm678]').tap();assert.equal(await hospitality.locator('[data-city-hospitality-pay678]').count(),0);};
    const leaveFacility=async room=>{await hospitality.getByRole('button',{name:'施設を閉じる'}).tap();await hospitality.waitFor({state:'detached'});await child.waitForFunction(id=>window.__cityObserve651()?.interior===id,room);await walkTo(await getObject('exit:'+room));};
    await useFacility('west_market');assert.match(await hospitality.textContent(),/焼きたての旅支度/);
    const bakeryGold=(await read()).gold678;await chooseHospitality('buy');assert.match(await hospitality.locator('[data-city-hospitality-status678]').textContent(),/旅のパンを1個購入/);assert.equal((await read()).gold678,bakeryGold-2000);assert.equal((await read()).hospitality678.bread,1);await shot('bakery678');await leaveFacility('west_market');
    await useFacility('inn');assert.match(await hospitality.textContent(),/安息の宿/);
    if(await hospitality.locator('[data-city-hospitality-confirm678]').isEnabled()){await chooseHospitality('rest');assert.match(await hospitality.locator('[data-city-hospitality-status678]').textContent(),/休息が完了/);}
    else assert.match(await hospitality.textContent(),/万全/);
    await shot('inn678');await leaveFacility('inn');
    await useFacility('tavern');assert.match(await hospitality.textContent(),/街道の噂と依頼/);await chooseHospitality('rumor:harbor');assert.equal((await read()).hospitality678.rumors.includes('harbor'),true);await chooseHospitality('meal-start');assert.equal((await read()).hospitality678.meal,'accepted');await shot('tavern678');await leaveFacility('tavern');
    await walkTo(await getObject('resident659:rosa'));assert.equal(await dialogue.locator('[data-city-quest-art677="bread"]').count(),1);let sawMeal=false;for(let i=0;i<24&&await dialogue.count();i++){if(/旅人の昼食/.test(await dialogue.textContent())){sawMeal=true;break;}await dialogue.locator('[data-city-dialogue-advance657]').tap();}assert.ok(sawMeal,'Quest update must appear on a later dialogue page');await dismissDialogue();assert.equal((await read()).hospitality678.meal,'delivered');assert.equal((await read()).hospitality678.bread,0);
    await useFacility('tavern');const mealGold=(await read()).gold678;await chooseHospitality('meal-report');assert.equal((await read()).hospitality678.meal,'complete');assert.equal((await read()).gold678,mealGold+3000);await leaveFacility('tavern');
    await walkTo(await getObject('door:memorial'));assert.equal((await read()).interior,'memorial');assert.equal((await read()).archiveOpen,false);await shot('memorial-before');
    await walkTo(await getObject('prop:inside:memorial:portrait'));await dismissDialogue();assert.equal((await read()).archiveOpen,true);await shot('memorial-open');
    await walkTo(await getObject('prop:inside:memorial:record'));await dismissDialogue();assert.ok((await read()).clues.some(s=>s.endsWith(':record')));
    await walkTo(await getObject('exit:memorial'));assert.equal((await read()).interior,null);
    await walkTo(await getObject('door:church'));await walkTo(await getObject('npc:inside:church'));await dismissDialogue();
    await walkTo(await getObject('prop:inside:church:altar'));await dismissDialogue();
    await shot('church-room-open');await walkTo(await getObject('prop:inside:church:prayer_record'));assert.match(await dialogue.textContent(),/古い祈りの記録/);await dismissDialogue();
    await shot('church-room-record');await walkTo(await getObject('exit:church'));assert.equal((await read()).interior,null);
    await useFacility('north_avenue');assert.equal((await read()).markers682.find(m=>m.quests.includes('story')).objectId,'npc:inside:north_avenue');await chooseHospitality('story-start');assert.equal((await read()).hospitality678.prologue,'started');assert.match(await hospitality.textContent(),/1\/5/);await shot('guide678');await leaveFacility('north_avenue');assert.equal((await read()).markers682.find(m=>m.quests.includes('story')).objectId,'door:tavern');
    await frame.locator('#resourceHelp').tap();assert.match(await journal.textContent(),/旅人の昼食/);assert.match(await journal.textContent(),/街道情報 1\/5/);await journal.locator('[data-city-journal-tab680="roads"]').tap();assert.match(await journal.textContent(),/蒼海竜ネレヴァス/);await shot('roads680');await closeJournal();
    await useFacility('tavern');for(const id of ['forest','mine','trade','history'])await chooseHospitality('rumor:'+id);await leaveFacility('tavern');
    await useFacility('north_avenue');await chooseHospitality('story-finish');assert.equal((await read()).hospitality678.prologue,'complete');await leaveFacility('north_avenue');assert.equal((await read()).markers682.find(m=>m.kind==='main').objectId,'gate:forest_road');
    await walkTo(await getObject('gate:forest_road'),guardian);assert.equal(await frame.locator('.battle-screen').count(),0);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
    await frame.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="roads"]').tap();assert.match(await journal.textContent(),/情報登録 1\/5/);assert.match(await journal.textContent(),/再生・毒・持久戦/);await shot('guardian-brief680');await closeJournal();
    const gateBefore=(await read()).position;
    await walkTo(await getObject('gate:forest_road'),guardian);assert.equal(await frame.locator('.battle-screen').count(),0);assert.match(await guardian.textContent(),/樹冠の守り/);
    await child.waitForFunction(()=>{const i=document.querySelector('[data-city-guardian-art681]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});
    assert.equal(await guardian.locator('[data-city-guardian-fight681]').isEnabled(),true);await shot('elvard681-preview');
    await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});assert.deepEqual((await read()).position,gateBefore);
    await walkTo(await getObject('gate:forest_road'),guardian);
    await child.evaluate(()=>{window.__poses683=new Set();const observe=()=>{for(const i of document.querySelectorAll('.city-elvard-unit681 [data-elvard-sprite681]'))window.__poses683.add(i.dataset.frame);};new MutationObserver(observe).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-frame']});observe();});
    await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});
    await child.waitForFunction(()=>Array.from(document.querySelectorAll('.enemy-combatant img[data-monster-custom]')).some(i=>i.src.includes('/guardians681/elvard-')&&i.complete&&i.naturalWidth===512),null,{timeout:20000});
    assert.match(await frame.locator('.battle-screen').textContent(),/森護神エルヴァード/);
    assert.equal(await frame.locator('.city-elvard-unit681.floor-boss-enemy').count(),1);assert.equal(await frame.locator('[data-elvard-sprite681]').count(),1);
    const frames=await child.evaluate(async()=>Promise.all(['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(async name=>{const i=new Image();i.src='assets/chapter-three/guardians681/elvard-'+name+'.webp';await i.decode();return [name,i.naturalWidth,i.naturalHeight];})));assert.ok(frames.every(([,w,h])=>w===512&&h===512));await verifyGuardianCircle691(child,'elvard');await shot('elvard683-battle');assert.equal(await frame.locator('.elvard-circle683').count(),1);assert.ok(await child.evaluate(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.city-elvard-unit681 .battle-enemy-visual')).transform).a<0),'source-right artwork must face left in the enemy slot');
    // This fixture normally emulates reduced motion. Verify that it suppresses
     // automatic idle cycling, then enable normal motion for the animation test.
     assert.equal(await child.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);
     await child.waitForTimeout(1100);
     assert.equal(await child.evaluate(()=>window.__poses683.has('idle2')&&window.__poses683.has('idle3')),false,'reduced motion must not run idle animation');
     await page.emulateMedia({reducedMotion:'no-preference'});
     await child.waitForFunction(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches);await verifyGuardianCircle691(child,'elvard');
     await child.waitForFunction(()=>window.__poses683?.has('idle2')&&window.__poses683?.has('idle3'),null,{timeout:15000});
    await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});
    assert.equal(await frame.locator('[data-command="capture"]').isDisabled(),true);
    let sawBreak=false;
    for(let k=0;k<12;k++){
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});
     const actionBefore=await child.evaluate(()=>window.__cityBattle681());await frame.locator('[data-command="attack"]').tap();
     await child.waitForFunction(old=>{const b=window.__cityBattle681();return b&&b.ready&&(b.turn>old.turn||b.index!==old.index||b.hp<old.hp);},actionBefore,{timeout:40000});
     const after=await child.evaluate(()=>window.__cityBattle681());if(after.broken){sawBreak=true;break;}
    }
    assert.ok(sawBreak,'three actual fire hits must open the bark armor');assert.ok(await child.evaluate(()=>window.__poses683.has('damage')),'actual hits must show the native damage pose');assert.match(await frame.locator('.special-battle-strip').textContent(),/樹皮崩壊/);await shot('elvard681-break');
     const sawAction683=()=>child.evaluate(()=>['walk1','walk2','attack'].some(p=>window.__poses683.has(p)));
     for(let k=0;k<4&&!await sawAction683();k++){await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});const before=await child.evaluate(()=>window.__cityBattle681());await frame.locator('[data-command="attack"]').tap();await child.waitForFunction(old=>{const b=window.__cityBattle681();return b&&b.ready&&(b.turn>old.turn||b.index!==old.index||b.hp<old.hp);},before,{timeout:40000});}
     assert.ok(await sawAction683(),'enemy action must display an actual attack or casting pose');
    await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);
    await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});await child.waitForFunction(()=>window.__cityObserve651?.());assert.deepEqual((await read()).position,gateBefore);
    // Use a synthetic settled victory only in the local test server to exercise
    // the real receipt validator and actual mobile travel controls. No live
    // battle win or production bypass is claimed by this fixture.
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await child.evaluate(()=>window.__cityGrantForestVictory684()),true);
    await walkTo(await getObject('gate:forest_road'),guardian);
    await guardian.locator('[data-city-guardian-travel684]').tap();
    await child.waitForFunction(()=>window.__cityObserve651()?.region684.active,null,{timeout:30000});
    assert.equal((await read()).region684.visits,1);assert.match(await frame.locator('[data-ch2-help]').textContent(),/フィルネア/);
    await shot('filnea684-arrival');
    const cityFacadeArt697=await child.evaluate(async paths=>Promise.all(paths.map(async p=>{const img=new Image();img.src=p;await img.decode();return [p,img.naturalWidth,img.naturalHeight];})),["assets/chapter-three/polish697/filnea-workshop.webp","assets/chapter-three/polish697/filnea-shrine.webp","assets/chapter-three/polish697/filnea-lodge.webp","assets/chapter-three/polish697/riveria-shipyard.webp","assets/chapter-three/polish697/riveria-lighthouse.webp","assets/chapter-three/polish697/riveria-inn.webp","assets/chapter-three/polish697/granbel-forge.webp","assets/chapter-three/polish697/granbel-control.webp","assets/chapter-three/polish697/granbel-inn.webp","assets/chapter-three/polish697/mercadia-guild.webp","assets/chapter-three/polish697/mercadia-archive.webp","assets/chapter-three/polish697/mercadia-inn.webp","assets/chapter-three/polish697/valdia-sanctuary.webp","assets/chapter-three/polish697/valdia-memorial.webp","assets/chapter-three/polish697/valdia-inn.webp"]);assert.equal(cityFacadeArt697.length,15);assert.ok(cityFacadeArt697.every(([,w,h])=>w===256&&h===256));
    // Additional city memory is an optional, independent quest. No reward/guardian shortcut.

    const detailArt699=await child.evaluate(async paths=>Promise.all(paths.map(async p=>{const img=new Image();img.src=p;await img.decode();return [p,img.naturalWidth,img.naturalHeight];})),["assets/chapter-three/polish699/filnea-workshop-furniture.webp","assets/chapter-three/polish699/filnea-shrine-furniture.webp","assets/chapter-three/polish699/filnea-lodge-furniture.webp","assets/chapter-three/polish699/riveria-shipyard-furniture.webp","assets/chapter-three/polish699/riveria-lighthouse-furniture.webp","assets/chapter-three/polish699/riveria-inn-furniture.webp","assets/chapter-three/polish699/granbel-forge-furniture.webp","assets/chapter-three/polish699/granbel-control-furniture.webp","assets/chapter-three/polish699/granbel-inn-furniture.webp","assets/chapter-three/polish699/mercadia-guild-furniture.webp","assets/chapter-three/polish699/mercadia-archive-furniture.webp","assets/chapter-three/polish699/mercadia-inn-furniture.webp","assets/chapter-three/polish699/valdia-sanctuary-furniture.webp","assets/chapter-three/polish699/valdia-memorial-furniture.webp","assets/chapter-three/polish699/valdia-inn-furniture.webp","assets/chapter-three/polish699/regional-residents.webp"]);assert.equal(detailArt699.length,16);assert.ok(detailArt699.every(([p,w,h])=>p.endsWith('/regional-residents.webp')?w===288&&h===320:w===128&&h===112));
    await walkTo(await getObject('memory697:filnea:keeper'));await dismissDialogue();assert.ok((await read()).markers682.some(m=>m.objectId==='memory697:filnea:clue-a'));
    await walkTo(await getObject('memory697:filnea:clue-a'));await dismissDialogue();await walkTo(await getObject('door:filnea-shrine'));
    await walkTo(await getObject('memory697:filnea:clue-b'));await dismissDialogue();await walkTo(await getObject('exit:filnea-shrine'));
    await walkTo(await getObject('memory697:filnea:keeper'));await dismissDialogue();assert.ok(!(await read()).markers682.some(m=>m.objectId==='memory697:filnea:secret'));
    const memoryBefore698=(await read()).memoryFunds698;await walkTo(await getObject('memory697:filnea:secret'));await dismissDialogue();
    const memoryAfter698=(await read()).memoryFunds698;assert.deepEqual(memoryAfter698,{gold:memoryBefore698.gold+500000,crystals:memoryBefore698.crystals+10,abyssKeys:memoryBefore698.abyssKeys+1});
    await walkTo(await getObject('memory697:filnea:secret'));await dismissDialogue();assert.deepEqual((await read()).memoryFunds698,memoryAfter698);await frame.locator('#resourceHelp').tap();await journal.waitFor();await journal.locator('[data-city-journal-tab680="discoveries"]').tap();assert.match(await journal.textContent(),/森護神への感謝状/);await closeJournal();await shot('filnea697-memory');

    // Actual shared inventory renderer must resolve old saved artwork to the new files.
    const equipmentArt696=await child.evaluate(async paths=>{const {equipmentVisual}=await import('./src/ui/components/EquipmentVisual.js?v=3.1.61-build381');return Promise.all(paths.map(async p=>{const item={name:'地域装備',slot:'weapon',visualAsset:p.replace(/\.webp$/,'.svg')};const node=document.createElement('div');node.innerHTML=equipmentVisual(item);const img=node.querySelector('img');if(!img)throw Error('No equipment image: '+p);await img.decode();return [img.getAttribute('src'),img.naturalWidth,img.naturalHeight];}));},["assets/chapter-three/filnea685/spear.webp","assets/chapter-three/filnea685/armor.webp","assets/chapter-three/guardians686/valgrow-amulet.webp","assets/chapter-three/riveria687/trident.webp","assets/chapter-three/riveria687/armor.webp","assets/chapter-three/riveria687/pearl.webp","assets/chapter-three/granbel688/hammer.webp","assets/chapter-three/granbel688/armor.webp","assets/chapter-three/granbel688/gear.webp","assets/chapter-three/mercadia689/staff.webp","assets/chapter-three/mercadia689/mantle.webp","assets/chapter-three/mercadia689/seal.webp","assets/chapter-three/valdia690/sword.webp","assets/chapter-three/valdia690/armor.webp","assets/chapter-three/valdia690/crown.webp"]);assert.equal(equipmentArt696.length,15);assert.deepEqual(equipmentArt696.map(x=>x[0]),["assets/chapter-three/filnea685/spear.webp","assets/chapter-three/filnea685/armor.webp","assets/chapter-three/guardians686/valgrow-amulet.webp","assets/chapter-three/riveria687/trident.webp","assets/chapter-three/riveria687/armor.webp","assets/chapter-three/riveria687/pearl.webp","assets/chapter-three/granbel688/hammer.webp","assets/chapter-three/granbel688/armor.webp","assets/chapter-three/granbel688/gear.webp","assets/chapter-three/mercadia689/staff.webp","assets/chapter-three/mercadia689/mantle.webp","assets/chapter-three/mercadia689/seal.webp","assets/chapter-three/valdia690/sword.webp","assets/chapter-three/valdia690/armor.webp","assets/chapter-three/valdia690/crown.webp"]);assert.ok(equipmentArt696.every(([,w,h])=>w===256&&h===256));
    const filneaArt=await child.evaluate(async()=>Promise.all(['workshop','shrine','lodge','spear','armor','circle'].map(async name=>{const i=new Image();i.src='assets/chapter-three/filnea685/'+name+(name==='circle'?'.webp':'.svg');await i.decode();return [name,i.naturalWidth,i.naturalHeight];})));assert.ok(filneaArt.every(([name,w,h])=>w===(name==='circle'?256:96)&&h===w));
    await walkTo(await getObject('filnea:guide'));await dismissDialogue();
    await walkTo(await getObject('door:filnea-workshop'));assert.equal((await read()).region684.room,'workshop');await shot('filnea685-workshop');
    await walkTo(await getObject('filnea:workshop-master'));await dismissDialogue();assert.equal((await read()).region684.quests.branch,'accepted');
    await walkTo(await getObject('exit:filnea-workshop'));await walkTo(await getObject('filnea:stone'));await dismissDialogue();
    await walkTo(await getObject('filnea:spring'));await dismissDialogue();
    assert.deepEqual((await read()).region684.discoveries,['filnea:stone','filnea:spring']);
    assert.ok(!(await read()).objects.some(o=>o.id==='filnea:hidden-cache'));
    await walkTo(await getObject('door:filnea-workshop'));await walkTo(await getObject('filnea:workshop-master'));await dismissDialogue();
    assert.deepEqual((await read()).forestGear685.map(i=>i.tag),['branch']);
    await walkTo(await getObject('filnea:workshop-master'));await dismissDialogue();assert.equal((await read()).forestGear685.length,1);
    await walkTo(await getObject('exit:filnea-workshop'));await walkTo(await getObject('door:filnea-shrine'));await walkTo(await getObject('filnea:shrine-keeper'));await dismissDialogue();
    await walkTo(await getObject('filnea:relief'));await dismissDialogue();await walkTo(await getObject('filnea:shrine-keeper'));await dismissDialogue();
    assert.deepEqual((await read()).forestCircles685,['ch3_elvard_canopy685']);await shot('filnea685-shrine');
    await walkTo(await getObject('exit:filnea-shrine'));assert.ok((await read()).objects.some(o=>o.id==='filnea:hidden-cache'));assert.ok(!(await read()).markers682.some(m=>m.objectId==='filnea:hidden-cache'));
    await walkTo(await getObject('filnea:hidden-cache'));await dismissDialogue();assert.deepEqual((await read()).forestGear685.map(i=>i.tag),['branch','bark']);
    await walkTo(await getObject('door:filnea-lodge'));await walkTo(await getObject('filnea:innkeeper'));await dialogue.locator('[data-city-hospitality-open678]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.region684.room==='lodge'&&!document.querySelector('[data-city-dialogue657]'));await shot('filnea685-lodge');
    await walkTo(await getObject('exit:filnea-lodge'));assert.equal((await read()).region684.entered.length,3);
     const regionalArt=await child.evaluate(async()=>Promise.all(['nerevas','valgrow'].flatMap(id=>['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(async pose=>{const i=new Image();i.src='assets/chapter-three/guardians686/'+id+'-'+pose+'.webp';await i.decode();return [id,pose,i.naturalWidth,i.naturalHeight];}))));assert.equal(regionalArt.length,16);assert.ok(regionalArt.every(([, ,w,h])=>w===512&&h===512));
     await walkTo(await getObject('filnea:keeper'));await dismissDialogue();assert.ok((await read()).markers682.some(m=>m.objectId==='filnea:boss-valgrow'));
     await walkTo(await getObject('filnea:boss-valgrow'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'valgrow');assert.equal(await guardian.locator('[data-valgrow-reward686]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="valgrow"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});assert.match(await frame.locator('.special-battle-strip').textContent(),/棘殻/);assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="valgrow"]');const v=img.closest('.battle-enemy-visual');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(v).transform).a<0;}),'Valgrow must be crisp and face the party');await shot('valgrow686-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});assert.deepEqual((await read()).regionalGear686,[]);
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('valgrow')),true);await walkTo(await getObject('filnea:boss-valgrow'),guardian);await guardian.locator('[data-valgrow-reward686]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.regionalGear686?.includes('valgrow'));assert.deepEqual((await read()).regionalGear686,['valgrow']);
     await walkTo(await getObject('filnea:boss-valgrow'),guardian);assert.equal(await guardian.locator('[data-valgrow-reward686]').count(),0);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
    await frame.locator('#miniMapToggle').tap();assert.match(await journal.textContent(),/森林都市フィルネア/);await closeJournal();
    await walkTo(await getObject('exit:filnea'));assert.equal((await read()).region684.active,false);
    assert.deepEqual((await read()).position,{x:2,y:36});
    await walkTo(await getObject('gate:forest_road'),guardian);
    await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.region684.active);
    assert.deepEqual((await read()).region684.discoveries,['filnea:stone','filnea:spring','filnea:relief']);assert.deepEqual((await read()).region684.claimed,['branch','canopy','bark']);
    await walkTo(await getObject('exit:filnea'));
    await walkTo(await getObject('gate:harbor_road'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'nerevas');assert.equal(await guardian.locator('[data-city-guardian-travel684]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="nerevas"]');return i?.complete&&i.naturalWidth===512;});assert.match(await frame.locator('.special-battle-strip').textContent(),/満潮|中潮|干潮/);assert.equal(await frame.locator('.city-regional-unit686.floor-boss-enemy').count(),1);assert.equal(await frame.locator('[data-guardian-circle692="nerevas"]').count(),1);assert.match(await frame.locator('[data-regional-sprite686="nerevas"]').getAttribute('src'),/\.webp\?/);assert.ok(await child.evaluate(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.city-polished-unit692 .battle-enemy-visual')).transform).a<0),'guardian faces party');await child.waitForFunction(()=>{const i=document.querySelector('[data-guardian-circle692="nerevas"] img');return i?.complete&&i.naturalWidth===256;});await verifyGuardianCircle691(child,'nerevas');await shot('nerevas686-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     // Synthetic settled wins exist only in this test HTTP server. Travel, quests,
     // native reward claims and the new battle/retreat use actual mobile controls.
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('nerevas')),true);
     await walkTo(await getObject('gate:harbor_road'),guardian);
     await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.harbor687.active,null,{timeout:30000});
     assert.equal((await read()).harbor687.visits,1);assert.match(await frame.locator('[data-ch2-help]').textContent(),/リヴェリア/);
     const coastalArt=await child.evaluate(async()=>Promise.all(['shipyard','lighthouse','inn','ship','trident','armor','circle','pearl'].map(async name=>{const i=new Image();i.src='assets/chapter-three/riveria687/'+name+(name==='circle'?'.webp':'.svg');await i.decode();return [name,i.naturalWidth,i.naturalHeight];})));
     assert.equal(coastalArt.length,8);assert.ok(coastalArt.every(([name,w,h])=>w===(name==='circle'?256:128)&&h===w));
     const bossArt=await child.evaluate(async()=>Promise.all(['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(async pose=>{const i=new Image();i.src='assets/chapter-three/riveria687/thalass-'+pose+'.webp';await i.decode();return [pose,i.naturalWidth,i.naturalHeight];})));
     assert.ok(bossArt.every(([,w,h])=>w===512&&h===512));await shot('riveria687-arrival');
     await walkTo(await getObject('riveria:guide'));await dismissDialogue();
     await walkTo(await getObject('door:riveria-shipyard'));assert.equal((await read()).harbor687.room,'shipyard');await walkTo(await getObject('riveria:shipwright'));await dismissDialogue();
     await walkTo(await getObject('exit:riveria-shipyard'));await walkTo(await getObject('riveria:cargo'));await dismissDialogue();await walkTo(await getObject('riveria:tide-mark'));await dismissDialogue();
     await walkTo(await getObject('door:riveria-shipyard'));await walkTo(await getObject('riveria:shipwright'));await dismissDialogue();assert.deepEqual((await read()).harborGear687,['trident']);await shot('riveria687-shipyard');
     await walkTo(await getObject('exit:riveria-shipyard'));await walkTo(await getObject('door:riveria-lighthouse'));await walkTo(await getObject('riveria:lighthouse-keeper'));await dismissDialogue();
     await walkTo(await getObject('riveria:beacon'));await dismissDialogue();assert.equal((await read()).harbor687.beaconLit,false);
     await walkTo(await getObject('riveria:chart'));await dismissDialogue();await walkTo(await getObject('riveria:beacon'));await dismissDialogue();assert.equal((await read()).harbor687.beaconLit,true);
     await walkTo(await getObject('riveria:lighthouse-keeper'));await dismissDialogue();assert.deepEqual((await read()).harborCircles687,['ch3_nerevas_tide687']);await shot('riveria687-lighthouse');
     await walkTo(await getObject('exit:riveria-lighthouse'));assert.ok(!(await read()).markers682.some(m=>m.objectId==='riveria:sunken-cache'));
     await walkTo(await getObject('riveria:sunken-cache'));await dismissDialogue();assert.deepEqual((await read()).harborGear687,['trident','scale']);
     await walkTo(await getObject('riveria:warden'));await dismissDialogue();assert.ok((await read()).markers682.some(m=>m.objectId==='riveria:boss-thalass'));
     await walkTo(await getObject('riveria:boss-thalass'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'thalass');assert.equal(await guardian.locator('[data-thalass-reward687]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="thalass"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="thalass"]');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(img.closest('.battle-enemy-visual')).transform).a<0;}),'Thalass must be crisp and face the party');
     assert.match(await frame.locator('.special-battle-strip').textContent(),/物理耐性|魔法耐性/);await shot('thalass687-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.deepEqual((await read()).regionalGear686,['valgrow']);assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('thalass')),true);
     await walkTo(await getObject('riveria:boss-thalass'),guardian);await guardian.locator('[data-thalass-reward687]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.regionalGear686?.includes('thalass'));
     await walkTo(await getObject('door:riveria-inn'));await walkTo(await getObject('riveria:innkeeper'));await dialogue.locator('[data-city-hospitality-open678]').tap();
     await child.waitForFunction(()=>window.__cityObserve651()?.harbor687.room==='inn'&&!document.querySelector('[data-city-dialogue657]'));await walkTo(await getObject('exit:riveria-inn'));assert.equal((await read()).harbor687.entered.length,3);
     await frame.locator('#miniMapToggle').tap();assert.match(await journal.textContent(),/港湾都市リヴェリア/);await closeJournal();
     await walkTo(await getObject('exit:riveria'));assert.equal((await read()).harbor687.active,false);
     await walkTo(await getObject('gate:harbor_road'),guardian);await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.harbor687.active);
     assert.deepEqual((await read()).harbor687.claimed,['trident','tide','scale']);assert.deepEqual((await read()).region684.claimed,['branch','canopy','bark']);await walkTo(await getObject('exit:riveria'));
     await walkTo(await getObject('gate:mine_road'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'gradios');assert.equal(await guardian.locator('[data-city-guardian-travel684]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="gradios"]');return i?.complete&&i.naturalWidth===512;});assert.match(await frame.locator('.special-battle-strip').textContent(),/鋼殻/);assert.equal(await frame.locator('.city-regional-unit686.floor-boss-enemy').count(),1);assert.equal(await frame.locator('.gradios-circle691').count(),1);assert.equal(await frame.locator('.steel-plates691 i').count(),3);assert.ok(await child.evaluate(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.city-gradios-unit691 .battle-enemy-visual')).transform).a<0),'Gradios faces the party');assert.match(await frame.locator('[data-regional-sprite686="gradios"]').getAttribute('src'),/\.webp\?/);await child.evaluate(()=>{window.__gradiosFrames691=new Set();const observe=()=>{const i=document.querySelector('[data-regional-sprite686="gradios"]');if(i)window.__gradiosFrames691.add(i.dataset.frame);};new MutationObserver(observe).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-frame']});observe();});await page.emulateMedia({reducedMotion:'no-preference'});await child.waitForFunction(()=>['idle1','idle2','idle3'].every(p=>window.__gradiosFrames691.has(p)),null,{timeout:15000});await page.emulateMedia({reducedMotion:'reduce'});await verifyGuardianCircle691(child,'gradios');await shot('gradios688-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('gradios')),true);await walkTo(await getObject('gate:mine_road'),guardian);await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.mine688.active,null,{timeout:30000});assert.equal((await read()).mine688.visits,1);assert.equal((await read()).mineOpen688,false);assert.match(await frame.locator('[data-ch2-help]').textContent(),/グランベル/);await shot('granbel688-arrival');
     const mineArt=await child.evaluate(async()=>Promise.all(['forge','control','inn','ore','cart','hammer','armor','circle','gear'].map(async name=>{const i=new Image();i.src='assets/chapter-three/granbel688/'+name+(name==='circle'?'.webp':'.svg');await i.decode();return [name,i.naturalWidth,i.naturalHeight];})));assert.ok(mineArt.every(([name,w,h])=>w===(name==='circle'?256:128)&&h===w));
     const mineBossArt=await child.evaluate(async()=>Promise.all(['gradios','ferrogon'].flatMap(id=>['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(async pose=>{const i=new Image();i.src='assets/chapter-three/granbel688/'+id+'-'+pose+'.webp';await i.decode();return [id,pose,i.naturalWidth,i.naturalHeight];}))));assert.equal(mineBossArt.length,16);assert.ok(mineBossArt.every(([id, ,w,h])=>w===512&&h===512));
     await walkTo(await getObject('granbel:warden'));await dismissDialogue();assert.ok((await read()).markers682.some(m=>m.objectId==='door:granbel-control'));assert.ok(!(await read()).markers682.some(m=>m.objectId==='granbel:boss-ferrogon'));
     await walkTo(await getObject('door:granbel-forge'));await walkTo(await getObject('granbel:smith'));await dismissDialogue();await walkTo(await getObject('exit:granbel-forge'));
     await walkTo(await getObject('granbel:ore'));await dismissDialogue();await walkTo(await getObject('granbel:crystal'));await dismissDialogue();
     await walkTo(await getObject('door:granbel-forge'));await walkTo(await getObject('granbel:smith'));await dismissDialogue();assert.deepEqual((await read()).mineGear688,['hammer']);await walkTo(await getObject('exit:granbel-forge'));
     await walkTo(await getObject('door:granbel-control'));await walkTo(await getObject('granbel:control-keeper'));await dismissDialogue();await walkTo(await getObject('granbel:power'));await dismissDialogue();assert.equal((await read()).mine688.powered,false);
     await walkTo(await getObject('granbel:blueprint'));await dismissDialogue();await walkTo(await getObject('granbel:power'));await dismissDialogue();assert.equal((await read()).mine688.powered,true);
     await walkTo(await getObject('granbel:control-keeper'));await dismissDialogue();assert.deepEqual((await read()).mineCircles688,['ch3_gradios_oath688']);await walkTo(await getObject('exit:granbel-control'));assert.equal((await read()).mineOpen688,true);await shot('granbel688-open-mine');
     assert.ok(!(await read()).markers682.some(m=>m.objectId==='granbel:sealed-cache'));await walkTo(await getObject('granbel:sealed-cache'));await dismissDialogue();assert.deepEqual((await read()).mineGear688,['hammer','plate']);
     await walkTo(await getObject('granbel:boss-ferrogon'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'ferrogon');assert.equal(await guardian.locator('[data-ferrogon-reward688]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="ferrogon"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="ferrogon"]');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(img.closest('.battle-enemy-visual')).transform).a<0;}),'Ferrogon must be crisp and face the party');assert.match(await frame.locator('.special-battle-strip').textContent(),/熱量/);await shot('ferrogon688-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.deepEqual((await read()).regionalGear686,['valgrow','thalass']);assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('ferrogon')),true);
     await walkTo(await getObject('granbel:boss-ferrogon'),guardian);await guardian.locator('[data-ferrogon-reward688]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.regionalGear686?.includes('ferrogon'));
     await walkTo(await getObject('door:granbel-inn'));await walkTo(await getObject('granbel:innkeeper'));await dialogue.locator('[data-city-hospitality-open678]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.mine688.room==='inn'&&!document.querySelector('[data-city-dialogue657]'));
     await walkTo(await getObject('exit:granbel-inn'));assert.equal((await read()).mine688.entered.length,3);await frame.locator('#miniMapToggle').tap();assert.match(await journal.textContent(),/鉱山都市グランベル/);await closeJournal();
     await walkTo(await getObject('exit:granbel'));assert.equal((await read()).mine688.active,false);await walkTo(await getObject('gate:mine_road'),guardian);await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.mine688.active);assert.deepEqual((await read()).mine688.claimed,['hammer','oath','plate']);assert.equal((await read()).mineOpen688,true);assert.deepEqual((await read()).harbor687.claimed,['trident','tide','scale']);await walkTo(await getObject('exit:granbel'));
     await walkTo(await getObject('gate:trade_road'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'velx');assert.equal(await guardian.locator('[data-city-guardian-travel684]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="velx"]');return i?.complete&&i.naturalWidth===512;});assert.match(await frame.locator('.special-battle-strip').textContent(),/双印/);assert.equal(await frame.locator('[data-guardian-circle692="velx"]').count(),1);assert.match(await frame.locator('[data-regional-sprite686="velx"]').getAttribute('src'),/\.webp\?/);assert.ok(await child.evaluate(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.city-polished-unit692 .battle-enemy-visual')).transform).a<0),'guardian faces party');await child.waitForFunction(()=>{const i=document.querySelector('[data-guardian-circle692="velx"] img');return i?.complete&&i.naturalWidth===256;});await verifyGuardianCircle691(child,'velx');await shot('velx689-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});assert.match(await guardian.textContent(),/撤退/);await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('velx')),true);await walkTo(await getObject('gate:trade_road'),guardian);await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.trade689.active,null,{timeout:30000});assert.equal((await read()).tradeOpen689,false);await shot('mercadia689-arrival');
     const tradeArt=await child.evaluate(async()=>Promise.all(['guild','archive','inn','staff','mantle','circle','seal',...['velx','mercadia_mimic'].flatMap(id=>['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(p=>id+'-'+p))].map(async name=>{const i=new Image();i.src='assets/chapter-three/mercadia689/'+name+(name==='circle'||name.startsWith('velx-')||name.startsWith('mercadia_mimic-')?'.webp':'.svg');await i.decode();return [name,i.naturalWidth,i.naturalHeight];})));assert.equal(tradeArt.length,23);assert.ok(tradeArt.every(([name,w,h])=>w===h&&(name.startsWith('velx-')||name.startsWith('mercadia_mimic-')?w===512:name==='circle'?w===256:w===128||w===256)));
     await walkTo(await getObject('mercadia:invoice'));await dismissDialogue();await walkTo(await getObject('mercadia:seal'));await dismissDialogue();
     await walkTo(await getObject('door:mercadia-archive'));await walkTo(await getObject('mercadia:archivist'));await dismissDialogue();await walkTo(await getObject('mercadia:audit'));await dismissDialogue();assert.equal((await read()).trade689.audited,false);
     await walkTo(await getObject('mercadia:register'));await dismissDialogue();await walkTo(await getObject('mercadia:audit'));await dismissDialogue();assert.equal((await read()).trade689.audited,true);await walkTo(await getObject('mercadia:archivist'));await dismissDialogue();assert.deepEqual((await read()).tradeCircles689,['ch3_velx_covenant689']);await walkTo(await getObject('exit:mercadia-archive'));assert.equal((await read()).tradeOpen689,true);await shot('mercadia689-open-warehouse');
     await walkTo(await getObject('mercadia:boss-mimic'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'mercadia_mimic');assert.equal(await guardian.locator('[data-mercadia-reward689]').count(),0);await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="mercadia_mimic"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="mercadia_mimic"]');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(img.closest('.battle-enemy-visual')).transform).a<0;}),'Vaul must be crisp and face the party');await shot('vaur689-battle');await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('mercadia_mimic')),true);await walkTo(await getObject('mercadia:boss-mimic'),guardian);await guardian.locator('[data-mercadia-reward689]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.regionalGear686?.includes('mercadia_mimic'));await walkTo(await getObject('exit:mercadia'));assert.equal((await read()).trade689.active,false);

     await walkTo(await getObject('gate:historic_road'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'alzeon');assert.equal(await guardian.locator('[data-city-guardian-travel684]').count(),0);
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="alzeon"]');return i?.complete&&i.naturalWidth===512;});assert.match(await frame.locator('.special-battle-strip').textContent(),/聖鎧/);assert.equal(await frame.locator('[data-guardian-circle692="alzeon"]').count(),1);assert.match(await frame.locator('[data-regional-sprite686="alzeon"]').getAttribute('src'),/\.webp\?/);assert.ok(await child.evaluate(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.city-polished-unit692 .battle-enemy-visual')).transform).a<0),'guardian faces party');await child.waitForFunction(()=>{const i=document.querySelector('[data-guardian-circle692="alzeon"] img');return i?.complete&&i.naturalWidth===256;});await verifyGuardianCircle691(child,'alzeon');await shot('alzeon690-battle');
     await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('alzeon')),true);await walkTo(await getObject('gate:historic_road'),guardian);await guardian.locator('[data-city-guardian-travel684]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.history690.active,null,{timeout:30000});assert.equal((await read()).historyOpen690,false);await shot('valdia690-arrival');
     const historyArt=await child.evaluate(async()=>Promise.all(['sanctuary','memorial','inn','sword','armor','circle','crown','medal',...['alzeon','valdia_wraith','royal_marshal'].flatMap(id=>['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(p=>id+'-'+p))].map(async name=>{const i=new Image();i.src='assets/chapter-three/valdia690/'+name+(name==='circle'||['alzeon-','valdia_wraith-','royal_marshal-'].some(p=>name.startsWith(p))?'.webp':'.svg');await i.decode();return [name,i.naturalWidth,i.naturalHeight];})));assert.equal(historyArt.length,32);assert.ok(historyArt.every(([name,w,h])=>w===h&&(['alzeon-','valdia_wraith-','royal_marshal-'].some(p=>name.startsWith(p))?w===512:name==='circle'?w===256:w===128||w===256)));
     await walkTo(await getObject('valdia:crest'));await dismissDialogue();await walkTo(await getObject('valdia:epitaph'));await dismissDialogue();
     await walkTo(await getObject('door:valdia-memorial'));await walkTo(await getObject('valdia:historian'));await dismissDialogue();await walkTo(await getObject('valdia:reconcile'));await dismissDialogue();assert.equal((await read()).history690.reconciled,false);
     await walkTo(await getObject('valdia:chronicle'));await dismissDialogue();await walkTo(await getObject('valdia:reconcile'));await dismissDialogue();assert.equal((await read()).history690.reconciled,true);await walkTo(await getObject('valdia:historian'));await dismissDialogue();assert.deepEqual((await read()).historyCircles690,['ch3_alzeon_remembrance690']);await walkTo(await getObject('exit:valdia-memorial'));assert.equal((await read()).historyOpen690,true);await shot('valdia690-palace-open');
     await walkTo(await getObject('valdia:boss-wraith'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'valdia_wraith');await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="valdia_wraith"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="valdia_wraith"]');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(img.closest('.battle-enemy-visual')).transform).a<0;}),'Regnas must be crisp and face the party');await shot('regnas690-battle');await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('valdia_wraith')),true);await walkTo(await getObject('valdia:boss-wraith'),guardian);await guardian.locator('[data-valdia-reward690]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.regionalGear686?.includes('valdia_wraith'));await walkTo(await getObject('exit:valdia'));assert.equal((await read()).history690.active,false);
     await walkTo(await getObject('defense:royal_marshal'),guardian);assert.equal(await guardian.getAttribute('data-regional-trial686'),'royal_marshal');assert.match(await guardian.locator('[data-defense-support690]').textContent(),/0\/5/);await shot('defense690-no-aid');
     await guardian.locator('[data-city-guardian-fight681]').tap();await frame.locator('.battle-screen').waitFor({timeout:30000});await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="royal_marshal"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512&&i.src.includes('v=3.1.364-royal695-dark');});assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="royal_marshal"]');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(img.closest('.battle-enemy-visual')).transform).a<0;}),'Valzen must be crisp and face the party');assert.match(await frame.locator('.special-battle-strip').textContent(),/守護者援軍 0\/5/);await shot('defense690-battle');await child.waitForFunction(()=>window.__cityBattle681()?.ready,null,{timeout:30000});await frame.locator('#escapeBattle').tap();await guardian.waitFor({timeout:30000});await guardian.getByRole('button',{name:'探索へ戻る'}).tap();await guardian.waitFor({state:'detached'});
     assert.equal(await child.evaluate(()=>window.__cityGrantRegionalVictory686('royal_marshal')),true);await walkTo(await getObject('defense:royal_marshal'),guardian);await guardian.locator('[data-defense-reward690]').tap();await child.waitForFunction(()=>window.__cityObserve651()?.defense690.cleared&&window.__cityObserve651()?.regionalGear686?.includes('royal_marshal'));assert.equal((await read()).defense690.count,0);

     // Only this fixture server can synthesize victory/defeat; real UI launches all six native battles.
     const story=frame.locator('[data-royal-story691]'),advanceStory=async mode=>{
      await story.waitFor();assert.equal(await story.getAttribute('data-royal-story691'),mode);
      const count=Number(await story.getAttribute('data-royal-story-count700'));assert.ok(count>0);for(let i=0;i<count;i++){if(mode==='departure'&&i===count-1){assert.match(await story.locator('[data-chapter-four-teaser705]').textContent(),/第4章 実装作業中/);assert.equal(await story.locator('[data-chapter-four-teaser705]').isVisible(),true);await shot('chapter4-prologue705');}if(mode==='intro'&&i===2){assert.equal(await story.locator('[data-royal-character692]').count(),4);await child.waitForFunction(()=>Array.from(document.querySelectorAll('[data-royal-character692] img')).length===4&&Array.from(document.querySelectorAll('[data-royal-character692] img')).every(i=>i.complete&&i.naturalWidth>0));}await story.locator('[data-royal-story-next691]').tap();}await story.waitFor({state:'detached'});
     };
     await walkTo(await getObject('defense:royal_marshal'),guardian);await guardian.locator('[data-royal-campaign-open691]').tap();await story.waitFor();assert.match(await story.textContent(),/国王の恐れ/);await shot('finale691-intro');await advanceStory('intro');
     await child.waitForFunction(()=>window.__royalBattle691()?.stage===1&&window.__royalBattle691()?.ready,null,{timeout:30000});assert.equal((await child.evaluate(()=>window.__royalBattle691())).enemyCount,4);
     const troopArt695=await child.evaluate(async()=>Promise.all(['royal_blade','royal_shield','royal_mage','royal_medic','royal_hunter'].flatMap(id=>['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(async pose=>{const i=new Image();i.src='assets/chapter-three/finale691/'+id+'-'+pose+'.webp';await i.decode();return [id,pose,i.naturalWidth,i.naturalHeight];}))));assert.equal(troopArt695.length,40);assert.ok(troopArt695.every(([,,w,h])=>w===512&&h===512));
     const verifyRoyalTroops695=async()=>{await child.waitForFunction(()=>{const a=[...document.querySelectorAll('.city-royal-troop695 [data-regional-sprite686]')];return a.length===4&&a.every(i=>i.complete&&i.naturalWidth===512&&i.naturalHeight===512&&getComputedStyle(i).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(i.closest('.battle-enemy-visual')).transform).a<0);},null,{timeout:30000});assert.equal(await frame.locator('.city-royal-troop695').count(),4);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);};await verifyRoyalTroops695();await shot('finale691-wave1');
     assert.equal(await child.evaluate(()=>window.__royalSettle691('敗北')),true);await story.waitFor();assert.match(await story.textContent(),/敗れた戦線/);assert.equal((await read()).finale691.ending.outcome,'defeat');await shot('finale691-defeat');await advanceStory('ending');assert.equal((await read()).finale691.endingRead,true);assert.equal((await read()).royalAttack691,false);
     const citizenArt700=await child.evaluate(async()=>Promise.all(['001_slime','002_baby_slime','004_bat','006_skeleton','018_frost_slime','028_orc','032_stone_golem'].flatMap(folder=>['idle1','idle2','idle3'].map(pose=>[folder,pose])).map(async ([folder,pose])=>{const img=new Image();img.src='assets/monsters/'+folder+'/'+pose+'.png';await img.decode();return [folder,img.naturalWidth,img.naturalHeight];})));assert.ok(citizenArt700.every(([,w,h])=>w>0&&h>0));
     await walkTo(await getObject('resident659:noa'));assert.match(await frame.locator('.city-dialogue657').textContent(),/祈るスライム|市民の記録/);await dismissDialogue();await shot('finale700-changed-citizen');
     await walkTo(await getObject('resident659:lino'));assert.match(await frame.locator('.city-dialogue657').textContent(),/花籠|市民の記録/);await dismissDialogue();
     await walkTo(await getObject('defense:royal_marshal'),guardian);const relief701=guardian.locator('[data-royal-relief701]');assert.equal(await relief701.isEnabled(),true);await relief701.tap();assert.match(await relief701.textContent(),/救護連絡済み 1人/);assert.equal(await relief701.isEnabled(),false);await guardian.locator('[data-royal-departure-open700]').tap();await story.waitFor();assert.match(await story.textContent(),/鏡の向こうの救難信号/);await advanceStory('departure');
     await walkTo(await getObject('defense:royal_marshal'),guardian);await guardian.locator('[data-royal-campaign-open691]').tap();await advanceStory('intro');
     for(let stage=1;stage<=6;stage++){
      await child.waitForFunction(n=>window.__royalBattle691()?.stage===n&&window.__royalBattle691()?.ready,stage,{timeout:30000});
      const r=await child.evaluate(()=>window.__royalBattle691());assert.equal(r.enemyCount,stage===6?1:4);assert.equal(r.continuing,stage>1);if(stage<=5)await verifyRoyalTroops695();
      if(stage===6){await child.waitForFunction(()=>{const i=document.querySelector('[data-regional-sprite686="royal_king"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512;});const kingArt=await child.evaluate(async()=>Promise.all(['idle1','idle2','idle3','walk1','walk2','attack','damage','down'].map(async pose=>{const i=new Image();i.src='assets/chapter-three/finale691/royal_king-'+pose+'.webp';await i.decode();return [pose,i.naturalWidth,i.naturalHeight];})));assert.equal(kingArt.length,8);assert.ok(kingArt.every(([,w,h])=>w===512&&h===512));assert.equal(await frame.locator('.city-regional-pixel-unit693').count(),1);assert.equal(await frame.locator('[data-guardian-circle692]').count(),0);assert.ok(await child.evaluate(()=>{const img=document.querySelector('[data-regional-sprite686="royal_king"]');return getComputedStyle(img).imageRendering==='pixelated'&&new DOMMatrixReadOnly(getComputedStyle(img.closest('.battle-enemy-visual')).transform).a<0;}),'The human king must be crisp and face the party');assert.match(await frame.locator('.special-battle-strip').textContent(),/最終戦 6\/6/);await shot('finale691-king');}
      assert.equal(await child.evaluate(()=>window.__royalSettle691('勝利')),true);
     }
     await story.waitFor();assert.match(await story.textContent(),/王冠の落日/);assert.equal((await read()).finale691.ending.outcome,'victory');assert.equal((await read()).finale691.firstEnding.outcome,'defeat');
      assert.match(await story.textContent(),/模擬再戦/);await advanceStory('ending');assert.equal((await read()).finale691.endingRead,true);
     await frame.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="summon"]').tap();assert.match(await journal.textContent(),/五護神召喚/);const crystals702=(await read()).memoryFunds698.crystals;assert.ok(crystals702>=100);await child.evaluate(()=>{window.__randomOriginal702=Math.random;Math.random=()=>0;});try{await journal.locator('[data-guardian-summon702="1"]').tap();assert.match(await journal.textContent(),/森護神エルヴァード/);const owned=(await read()).guardianOwned702;assert.equal(owned.length,1);assert.equal(owned[0].speciesId,'guardian_elvard702');assert.equal(owned[0].skills.length,4);assert.ok(owned[0].hp>0);assert.match(owned[0].visual,/elvard.*idle1/);assert.equal((await read()).memoryFunds698.crystals,crystals702-100);await shot('summon702');}finally{await child.evaluate(()=>{Math.random=window.__randomOriginal702;delete window.__randomOriginal702;});}await closeJournal();await child.waitForFunction(()=>window.__cityObserve651?.());
     await frame.locator('#resourceHelp').tap();await journal.locator('[data-city-journal-tab680="preparation"]').tap();assert.match(await journal.textContent(),/初回攻略報酬/);const wallet703=(await read()).memoryFunds698.crystals;assert.equal(await journal.locator('[data-chapter-reward703]').isEnabled(),true);await journal.locator('[data-chapter-reward703]').tap();assert.equal((await read()).memoryFunds698.crystals,wallet703+1000);assert.equal(await journal.locator('[data-chapter-reward703]').isEnabled(),false);await shot('preparation703');await closeJournal();await child.waitForFunction(()=>window.__cityObserve651?.());
     await walkTo(await getObject('defense:royal_marshal'),guardian);const cross704=guardian.locator('[data-past-travel704]');assert.equal(await cross704.isVisible(),true);await cross704.tap();await child.waitForFunction(()=>window.__cityObserve651()?.past704.active);
     await child.evaluate(async()=>{const i=new Image();i.src='assets/monsters/048_dark_knight/idle1.png';await i.decode();});await shot('past704-fortress');
     await walkTo(await getObject('past:warden'));assert.match(await dialogue.textContent(),/境界監視隊長|種族/);await dismissDialogue();
     await walkTo(await getObject('door:past-infirmary'));assert.equal((await read()).past704.room,'past-infirmary');await walkTo(await getObject('past:lino'));assert.match(await dialogue.textContent(),/花を抱くスライム|生存確認/);await shot('past704-refugee');await dismissDialogue();assert.equal((await read()).past704.protected,1);await walkTo(await getObject('exit:past-infirmary'));await walkTo(await getObject('exit:past'));assert.equal((await read()).past704.active,false);assert.equal((await read()).past704.protected,1);
     const beforeMenu=(await read()).position;
    for(const [button,back] of [['pauseParty','backFormation'],['fieldEquipment','backEquipmentHome'],['pauseItems','backInventory']]){
     await frame.locator('#'+button).tap();await frame.locator('#'+back).tap();await child.waitForFunction(()=>window.__cityObserve651?.());assert.deepEqual((await read()).position,beforeMenu);
    }
   }
   await shot('return');
   await frame.locator('#returnHome').tap();await page.locator('.practice-frame-shell450').waitFor({state:'detached'});
   assert.deepEqual(pick(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)),pick(parentBefore));
   assert.deepEqual(requests,[],'local GM code must not contact the server');assert.deepEqual(errors,[]);
   report.checks.push({label,result:'pass',requests:requests.length,scope:spec.width===390?'full city loop + menus + save isolation':'arrival + NPC + save isolation',generatedArt:decodedArt,atlas:decodedAtlas,outdoor:decodedOutdoor,npc:decodedNPC,detail:decodedDetail,inspect:decodedInspect,quest:decodedQuest});
  }catch(error){const lastState=await childRef?.evaluate(()=>window.__cityObserve651?.()).catch(()=>null);report.failures.push({label,error:String(error),pageErrors:errors,lastState:lastState?{position:lastState.position,moving:lastState.moving,interior:lastState.interior,archiveOpen:lastState.archiveOpen}:null,trace:trace.slice(-8),pointers:await childRef?.evaluate(()=>window.__cityPointerTrace652??[]).catch(()=>[])??[]});await shot('failure').catch(()=>{});}
  finally{await context.close();}
 }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(path.join(OUT,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
assert.deepEqual(report.failures,[]);
assert.equal(report.checks.length,4);

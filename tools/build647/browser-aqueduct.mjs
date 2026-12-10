import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {loadNativeRuntime} from '../build631/native-harness.mjs';

const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const OUT=path.join(ROOT,'artifacts/build647-browser');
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
 s.settings.contextualGuide={disabled:true};s.settings.audioEnabled=false;s.settings.autoBattle=false;s.settings.battleSpeed=4;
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
const server=http.createServer(async(req,res)=>{
 try{const u=new URL(req.url,'http://fixture.local');if(u.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const file=path.resolve(ROOT,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
  if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
  const data=await fs.readFile(file);res.writeHead(200,{'content-type':types[path.extname(file)]??'application/octet-stream','cache-control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;

const report={scope:'Real production boot and reused exploration and battle UI in practice iframe on Chromium with synthetic saves. GM HTTP replies mocked in browser; real server handler exercised by separate HTTP tests. No external server, no user data, no real Safari.',checks:[],failures:[]};
const fixtureCode='fixture_only_not_a_real_gm_secret_123456',wrongCode='fixture_wrong_code_not_a_real_secret_12345',grant='A'.repeat(43),trusted='https://stumble-mountain-lego.ngrok-free.dev';
const pick=s=>({player:{gold:s.player.gold,crystals:s.player.crystals,maxFloor:s.player.maxFloor,currentFloor:s.player.currentFloor,inRun:s.player.inRun},monsters:s.monsters,party:s.party,inventory:s.inventory,equipment:s.equipment,chapterTwo376:s.chapterTwo376,primordial422:s.primordial422,activeBattle:s.activeBattle??null,records:s.records});
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const viewport of [{width:320,height:568},{width:390,height:844}])for(const c of cases.filter(x=>x.id==='mother-won'||x.id==='complete'||(x.id==='mixed'&&viewport.width===390))){
  const label=viewport.width+'-'+c.id;
  const context=await browser.newContext({viewport,locale:'ja-JP',timezoneId:'Asia/Tokyo',hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  const requests=[],errors=[],artResponses=[],propResponses=[],monsterResponses=[];
  await context.addInitScript(({state,key,origin})=>{
   for(let proto=navigator;proto;proto=Object.getPrototypeOf(proto)){const descriptor=Object.getOwnPropertyDescriptor(proto,'serviceWorker');if(descriptor?.configurable)delete proto.serviceWorker;}
   Object.defineProperty(globalThis,'WebSocket',{value:undefined,configurable:true});
   // Resource Timing does not reliably expose img fetches in srcdoc frames.
   // Observe successful calls of the native Canvas renderer, never fake them.
   const drawn=new Set(),propDraws=new Set(),monsterDraws=new Set(),nativeDraw=CanvasRenderingContext2D.prototype.drawImage;
   Object.defineProperty(window,'__monsterDraws637',{value:monsterDraws});
   Object.defineProperty(window,'__propDraws636',{value:propDraws});
   Object.defineProperty(window,'__terrainDraws635',{value:drawn});
   const aqueductDraws=new Set();Object.defineProperty(window,'__aqueductDraws643',{value:aqueductDraws});
   CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
    const result=nativeDraw.call(this,source,...args);
    const url=source?.currentSrc||source?.src;
    if(typeof url==='string'&&source.naturalWidth>0){if(url.includes('/assets/ui/chapter-three/frontier-'))drawn.add(url);if(url.includes('/assets/ui/chapter-three/aqueduct-'))aqueductDraws.add(url);if(url.includes('/assets/ui/chapter-three/prop-'))propDraws.add(url);if(url.includes('/assets/ui/chapter-three/monster-'))monsterDraws.add(url);}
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
  const page=await context.newPage();page.setDefaultTimeout(25000);
  page.on('response',response=>{if(response.url().includes('/assets/ui/chapter-three/frontier-'))artResponses.push({url:response.url(),status:response.status()});if(response.url().includes('/assets/ui/chapter-three/prop-'))propResponses.push({url:response.url(),status:response.status()});if(response.url().includes('/assets/ui/chapter-three/monster-'))monsterResponses.push({url:response.url(),status:response.status()});});
  page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
  try{
   await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__abyssBootComplete||window.__abyssRuntimeFailure625);
   assert.equal(await page.evaluate(()=>window.__abyssRuntimeFailure625??null),null);
   await page.locator('#openExplore').tap();
   const modal=page.locator('.departure-modal').last();await modal.waitFor();
   if(!c.ending){
    assert.equal(await modal.locator('[data-depart-tab="chapterThree"]').count(),0);assert.equal(await page.locator('[data-ch3-gm-form]').count(),0);assert.equal(requests.length,0);assert.deepEqual(artResponses,[]);assert.deepEqual(propResponses,[]);assert.deepEqual(monsterResponses,[]);
   }else{
    await modal.locator('[data-depart-tab="chapterThree"]').tap();
    const form=modal.locator('[data-ch3-gm-form]'),input=form.locator('[data-ch3-gm-code]'),submit=form.locator('[data-ch3-gm-submit]');
    assert.equal(await input.getAttribute('type'),'password');
    const geometry=await form.evaluate(el=>({width:innerWidth,scroll:el.scrollWidth,client:el.clientWidth,right:el.getBoundingClientRect().right}));
    assert.ok(geometry.scroll<=geometry.client+2&&geometry.right<=geometry.width+2,JSON.stringify(geometry));
    await page.screenshot({path:path.join(OUT,label+'-form.png')});
    await input.fill(wrongCode);await submit.tap();await page.waitForFunction(()=>document.querySelector('[data-ch3-gm-status]')?.textContent.includes('一致しません'));
    assert.equal(await input.inputValue(),'');assert.equal(await page.locator('.practice-frame-shell450').count(),0);assert.equal(requests.length,1);
    const parentBefore=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    await input.fill(fixtureCode);await submit.tap();await page.locator('.practice-frame-shell450 iframe').waitFor();
    const frame=page.frameLocator('.practice-frame-shell450 iframe');
    await frame.locator('.explore-screen').waitFor({timeout:30000});
    assert.match(await frame.locator('[data-ch2-help]').textContent(),/国境の入口/);
    assert.equal(await input.inputValue(),'');
    const child=page.frames().find(f=>f.parentFrame()===page.mainFrame());
    assert.ok(child,'Expected isolated child');await child.waitForFunction(()=>window.__practiceReady450===true);
    const nav=await frame.locator('.explore-nav button').evaluateAll(nodes=>nodes.map(n=>n.id));
    assert.deepEqual(nav,['pauseParty','fieldEquipment','pauseItems','centerCamera','returnHome']);
    const verifyArt=async kind=>{
     const asset='assets/ui/chapter-three/frontier-'+kind+'-635.png';
     assert.equal(await frame.locator('.explore-screen').getAttribute('data-scenery'),'chapter-three-frontier-'+kind);
     await child.waitForFunction(asset=>[...window.__terrainDraws635].some(url=>url.includes(asset)),asset,{timeout:20000});
     assert.ok(artResponses.some(r=>r.url.includes(asset)&&r.status===200),kind+' production renderer loaded original PNG');
     const dims=await child.evaluate(async asset=>{const image=new Image();image.src=new URL(asset,document.baseURI).href;await image.decode();return [image.naturalWidth,image.naturalHeight];},asset+'?v=3.1.314-build635');
     assert.deepEqual(dims,[768,384]);
     await child.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    };
    const verifyProps=async kinds=>{
     await child.waitForFunction(kinds=>kinds.every(kind=>[...window.__propDraws636].some(url=>url.includes('/prop-'+kind+'-636.png'))),kinds,{timeout:20000});
     for(const kind of kinds)assert.ok(propResponses.some(r=>r.url.includes('/prop-'+kind+'-636.png')&&r.status===200),'Scenery drawn from actual PNG: '+kind);
    };
    await verifyArt('wilderness');await verifyProps(['waystone','banner','broken-wall']);
    const storyList=frame.locator('[data-frontier-story-list641]');
    const storyModal=frame.locator('.frontier-story-modal641');
    const readStory=async(id,{resume=0,replay=false}={})=>{
     await frame.locator('[data-ch2-help]').tap();await storyList.waitFor();
     const choice=storyList.locator('[data-frontier-story641="'+id+'"]');
     assert.equal(await choice.isEnabled(),true);await choice.tap();await storyModal.waitFor();
     assert.equal(await storyModal.getAttribute('data-frontier-story-line641'),String(resume));
     const art=await storyModal.locator('.campaign-story-presentation').evaluate(el=>el.style.getPropertyValue('--story-backdrop').replace(/^url\(['"]?/, '').replace(/['"]?\)$/, ''));
     assert.ok(art.includes('story-'+id+'-641.svg'));
     await child.evaluate(async src=>{const img=new Image();img.src=new URL(src,document.baseURI).href;await img.decode();if(img.naturalWidth!==320||img.naturalHeight!==180)throw Error('Story backdrop decode failed');},art);
     await page.screenshot({path:path.join(OUT,label+'-story-'+id+(replay?'-replay':'')+'.png')});
     for(let i=resume;i<6;i++){
      assert.equal(await storyModal.getAttribute('data-frontier-story-line641'),String(i));
      assert.ok((await storyModal.locator('[data-story-text]').textContent()).length>5);
      await storyModal.locator('[data-modal-primary]').tap();
     }
     await storyModal.waitFor({state:'detached'});await frame.locator('.explore-screen').waitFor();
    };
    if(c.id==='mixed'){
     await frame.locator('[data-ch2-help]').tap();await storyList.waitFor();
     assert.equal(await storyList.locator('[data-frontier-story641="watch"]').isEnabled(),false);
     assert.equal(await storyList.locator('[data-frontier-story641="gate"]').isEnabled(),false);
     assert.equal(await frame.locator('[data-frontier-open-gate642]').count(),0);
     assert.equal(await frame.locator('[data-aqueduct-enter643]').count(),0);
     await storyList.locator('[data-frontier-story641="dawn"]').tap();await storyModal.waitFor();
     assert.match(await storyModal.locator('[data-story-text]').textContent(),/こちらにも、朝が届いた/);
     await storyModal.locator('[data-modal-primary]').tap();
     assert.equal(await storyModal.getAttribute('data-frontier-story-line641'),'1');
     await storyModal.locator('[data-modal-dismiss]').tap();await storyModal.waitFor({state:'detached'});
     await readStory('dawn',{resume:1});
     await readStory('dawn',{replay:true});
    }

    await page.screenshot({path:path.join(OUT,label+'-field.png')});
    await frame.locator('#miniMap').tap();const map=frame.locator('.chapter-two-map-dialog');await map.waitFor();
    await page.screenshot({path:path.join(OUT,label+'-map.png')});
    await map.locator('[data-ch2-map-room="1"]').tap();
    await child.waitForFunction(()=>document.querySelector('[data-ch2-help]')?.textContent.includes('石畳の分岐路'),null,{timeout:40000});
    await verifyArt('road');await verifyProps(['supply-crates']);await page.screenshot({path:path.join(OUT,label+'-road.png')});
    await frame.locator('#pauseParty').tap();
    // The existing formation UI must expose the three loans only inside the child.
    const childSpecies=await child.evaluate(async()=>{
      const {SPECIES}=await import(new URL('./src/data/species.js',document.baseURI).href);
      return ['frontier_gardo638','frontier_veira638','frontier_lumea638'].map(id=>[SPECIES[id]?.name,Object.keys(SPECIES).includes(id)]);
    });
    assert.deepEqual(childSpecies,[['鉄砦獣ガルド',false],['裂風狼ヴェイラ',false],['灯晶蛾ルメア',false]]);
    const parentSpecies=await page.evaluate(async()=>{
      const {SPECIES}=await import(new URL('./src/data/species.js',document.baseURI).href);
      return ['frontier_gardo638','frontier_veira638','frontier_lumea638'].map(id=>Boolean(SPECIES[id]));
    });
    assert.deepEqual(parentSpecies,[false,false,false]);
    await frame.locator('[data-formation-add]').first().tap();
    const picker=frame.locator('.formation-picker');
    await picker.waitFor();
    for(const name of ['鉄砦獣ガルド','裂風狼ヴェイラ','灯晶蛾ルメア'])assert.equal(await picker.locator('[data-formation-pick]').filter({hasText:name}).count(),1);
    await picker.locator('[data-formation-pick]').filter({hasText:'裂風狼ヴェイラ'}).tap();
    const member=frame.locator('.formation-member').filter({hasText:'裂風狼ヴェイラ'});
    await member.waitFor();
    await page.screenshot({path:path.join(OUT,label+'-mixed-party.png')});
    await member.locator('[data-formation-skills]').tap();
    const skill=frame.locator('.skill-screen [data-skill-id="frontier638-pursuit"]');
    await skill.waitFor();assert.match(await skill.textContent(),/蝕風の牙/);
    await page.screenshot({path:path.join(OUT,label+'-loan-skill.png')});
    await frame.locator('#backSkillHome').tap();await member.waitFor();
    if(c.id!=='mixed')await member.locator('[data-formation-remove]').tap();
    await frame.locator('#backFormation').tap();
    await frame.locator('[data-ch2-help]').waitFor();assert.match(await frame.locator('[data-ch2-help]').textContent(),/石畳の分岐路/);
    await frame.locator('#fieldEquipment').tap();await frame.locator('#backEquipmentHome').tap();
    await frame.locator('[data-ch2-help]').waitFor();await frame.locator('#pauseItems').tap();await frame.locator('#backInventory').tap();await frame.locator('[data-ch2-help]').waitFor();
    await frame.locator('#miniMap').tap();await map.waitFor();await map.locator('[data-ch2-map-room="2"]').tap();
    await child.waitForFunction(()=>document.querySelector('[data-ch2-help]')?.textContent.includes('休息の泉'),null,{timeout:40000});
    await verifyArt('spring');await page.screenshot({path:path.join(OUT,label+'-spring.png')});
    await frame.locator('#exploreAutoToggle').tap();
    await frame.locator('.chapter-two-reward-modal').waitFor({timeout:120000});
    assert.match(await frame.locator('.chapter-two-reward-modal').textContent(),/検証用宝箱/);
    const receipt=frame.locator('[data-frontier-equipment-receipt640]');
    const receiptText=await receipt.textContent();
    assert.match(receiptText,/境界石殻の盾/);assert.match(receiptText,/蝕風毒晶の指輪/);assert.match(receiptText,/灯晶の導杖/);
    await frame.locator('.game-modal').filter({hasText:'国境守備隊'}).waitFor({timeout:120000});
    await child.evaluate(()=>{
     const seen=new Set();Object.defineProperty(window,'__skillBanners637',{value:seen});
     const observe=()=>{for(const el of document.querySelectorAll('.battle-cinematic-banner strong'))seen.add(el.textContent);};
     new MutationObserver(observe).observe(document.getElementById('app'),{childList:true,subtree:true});observe();
    });
    // Observe the encounter introduction before the first command is sent.
    await child.evaluate(()=>{Math.random=()=>.12;});
    await frame.locator('.game-modal').filter({hasText:'国境守備隊'}).locator('[data-modal-primary]').tap();
    await frame.locator('.battle-screen').waitFor({timeout:30000});
    assert.match(await frame.locator('.battle-screen').textContent(),/国境守備隊/);
    const ids=await frame.locator('.enemy-combatant').evaluateAll(nodes=>nodes.map(n=>n.id));assert.deepEqual(ids,['enemy-enemy-frontier-0','enemy-enemy-frontier-1','enemy-enemy-frontier-2']);
    const names=await frame.locator('.enemy-card-name').allTextContents();
    for(const name of ['鉄砦獣ガルド','裂風狼ヴェイラ','灯晶蛾ルメア'])assert.ok(names.includes(name),JSON.stringify(names));
    await child.waitForFunction(()=>{
     const imgs=[...document.querySelectorAll('.battle-enemy-visual img')].filter(img=>img.src.includes('/chapter-three/monster-'));
     return imgs.length===3&&imgs.every(img=>img.complete&&img.naturalWidth===128);
    },null,{timeout:20000});
    await child.waitForFunction(()=>[...window.__skillBanners637].some(t=>t.includes('部隊戦'))&&!document.querySelector('.battle-cinematic-banner'),null,{timeout:20000});
    await frame.locator('[data-command="guard"]').waitFor();
    await page.screenshot({path:path.join(OUT,label+'-battle.png')});

    if(c.id==='mixed'){
     // Real existing poison skill and new ally attack, through unchanged battle controls.
     // Fixed random input is scoped to the synthetic browser fixture only.
     await child.evaluate(()=>{
      Math.random=()=>.12;
      const hits=[];Object.defineProperty(window,'__frontierHits639',{value:hits});
      const observe=()=>{for(const el of document.querySelectorAll('.floating-number')){const label=el.getAttribute('aria-label');if(label?.includes('毒追撃')&&!hits.includes(label))hits.push(label);}};
      new MutationObserver(observe).observe(document.getElementById('app'),{childList:true,subtree:true});observe();
     });
     const target=frame.locator('.enemy-combatant').filter({hasText:'鉄砦獣ガルド'}),guard=frame.locator('[data-command="guard"]');
     await guard.waitFor();
     // Tapping the already-selected enemy deliberately opens its detail modal.
     // Select via the sprite only if it is not selected; never tap its status chips.
     const selectGuard=async()=>{
      if(!(await target.evaluate(el=>el.classList.contains('targeted'))))await target.locator('.side-unit-sprite').tap();
      await target.evaluate(el=>{if(!el.classList.contains('targeted'))throw Error('Guard target not selected');});
      assert.equal(await frame.locator('.battle-status-detail-modal').count(),0);
     };
     assert.equal(await frame.locator('.battle-party .battle-unit').filter({hasText:'裂風狼ヴェイラ'}).count(),1);
     let appliedOldPoison=false,triggered=false;
     for(let step=0;step<10&&!triggered;step++){
      await guard.waitFor({timeout:50000});
      const turn=await child.evaluate(()=>({round:document.querySelector('.round-label b')?.textContent,actor:document.querySelector('.battle-party .battle-unit.active')?.id,name:document.querySelector('.battle-command-head h2')?.textContent}));
      assert.ok(turn.actor&&turn.name,'Active ally turn');
      if(turn.name.includes('酸スライム')&&!appliedOldPoison){
       await selectGuard();await frame.locator('[data-command="skill"]').tap();
       await frame.locator('[data-skill-id="'+oldPoison.id+'"]').tap();
       await target.locator('.status-chip.poison').waitFor({timeout:40000});
       appliedOldPoison=true;
      }else if(turn.name.includes('ヴェイラ')&&appliedOldPoison){
       assert.ok(await target.locator('.status-chip.poison').count(),'Poison from previous old-unit action is still active');
       await selectGuard();await frame.locator('[data-command="skill"]').tap();
       await frame.locator('[data-skill-id="frontier638-pursuit"]').tap();
       await child.waitForFunction(()=>window.__frontierHits639.length>0,null,{timeout:40000});
       assert.match((await child.evaluate(()=>window.__frontierHits639))[0],/毒追撃.*-\d/);
       triggered=true;
       await page.screenshot({path:path.join(OUT,label+'-old-poison-new-pursuit.png')});
      }else await guard.tap();
      await child.waitForFunction(t=>{const actor=document.querySelector('.battle-party .battle-unit.active')?.id,round=document.querySelector('.round-label b')?.textContent;return Boolean(document.querySelector('[data-command="guard"]')&&actor&&(actor!==t.actor||round!==t.round));},turn,{timeout:50000});
     }
     assert.ok(appliedOldPoison&&triggered,'Existing poison and new ally bonus executed in native battle');
     // Complete the synthetic fight through native auto battle, then inspect its actual settlement and rematch.
     await frame.locator('#toggleBattleAuto').tap();
     await frame.locator('.battle-contribution-modal').waitFor({timeout:150000});
     await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
     const victory=frame.locator('.game-modal').filter({hasText:'模擬戦・勝利'});
     await victory.waitFor({timeout:30000});
     const training=victory.locator('[data-frontier-training639]');
     await training.waitFor();assert.match(await training.textContent(),/EXP \+/);assert.match(await training.textContent(),/累計訓練勝利 1回/);
     await page.screenshot({path:path.join(OUT,label+'-training-victory.png')});
     await victory.locator('[data-modal-primary]').tap();await frame.locator('.explore-screen').waitFor();
     await frame.locator('[data-ch2-help]').tap();await storyList.waitFor();
     assert.equal(await storyList.locator('[data-frontier-story641="watch"]').isEnabled(),true);
     assert.equal(await storyList.locator('[data-frontier-story641="gate"]').isEnabled(),false);
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     await readStory('watch');await readStory('gate');
     await frame.locator('[data-ch2-help]').tap();
     await frame.locator('[data-frontier-story-ready641]').waitFor();
     assert.match(await storyList.textContent(),/3\/3/);
     const rematch=frame.locator('[data-frontier-rematch639]');await rematch.waitFor();
     await rematch.tap();await frame.locator('.battle-screen').waitFor({timeout:30000});
     if(await frame.locator('#toggleBattleAuto').getAttribute('aria-pressed')==='true')await frame.locator('#toggleBattleAuto').tap();
     await frame.locator('[data-command="guard"]').waitFor({timeout:50000});

    }else{
    // The command may be present before the intro finishes. Retry only while
    // the first manual turn remains active and no action has started.
    const seenAll=()=>['鉄砦の陣','灯晶の胞子','蝕風の牙'].every(name=>[...window.__skillBanners637].some(t=>t.includes(name)));
    const firstTurn=await child.evaluate(()=>({round:document.querySelector('.round-label b')?.textContent,actor:document.querySelector('.battle-party .battle-unit.active')?.id}));
    for(let attempt=0;attempt<5;attempt++){
     if(await child.evaluate(seenAll))break;
     const ready=await child.evaluate(t=>document.querySelector('.round-label b')?.textContent===t.round&&document.querySelector('.battle-party .battle-unit.active')?.id===t.actor&&Boolean(document.querySelector('[data-command="guard"]'))&&!document.querySelector('.battle-cinematic-banner'),firstTurn);
     if(!ready)break;
     await frame.locator('[data-command="guard"]').tap();
     try{await child.waitForFunction(t=>document.querySelector('.battle-party .battle-unit.active')?.id!==t.actor||document.querySelector('.round-label b')?.textContent!==t.round||Boolean(document.querySelector('.floating-number.guard')),firstTurn,{timeout:2000});break;}catch(error){if(error.name!=='TimeoutError')throw error;}
    }
    await child.waitForFunction(seenAll,null,{timeout:40000});
    await frame.locator('[data-command="guard"]').waitFor({timeout:40000});
    }
    await page.screenshot({path:path.join(OUT,label+'-skills.png')});
    await frame.locator('#escapeBattle').tap();
    await frame.locator('.battle-contribution-modal').locator('[data-modal-primary]').tap();
    await frame.locator('.game-modal').filter({hasText:'模擬戦・撤退'}).locator('[data-modal-primary]').tap();
    await frame.locator('.explore-screen').waitFor();
    assert.match(await frame.locator('[data-ch2-help]').textContent(),/要塞前広場/);
    await verifyArt('fortress');await verifyProps(['fortress-gate','watchtower']);await page.screenshot({path:path.join(OUT,label+'-fortress.png')});
    assert.equal(new Set(artResponses.filter(r=>r.status===200).map(r=>new URL(r.url).pathname)).size,4);
    assert.equal(new Set(propResponses.filter(r=>r.status===200).map(r=>new URL(r.url).pathname)).size,6);
    await child.waitForFunction(()=>[...window.__monsterDraws637].some(url=>url.includes('/monster-gardo-637.png')),null,{timeout:20000});
    assert.equal(new Set(monsterResponses.filter(r=>r.status===200).map(r=>new URL(r.url).pathname)).size,3);
    if(c.id==='complete'&&viewport.width===390){
     await frame.locator('#fieldEquipment').tap();
     const tabs=frame.locator('.equipment-target-list [data-equipment-target]');
     await tabs.first().tap();
     for(const [slot,name,subslot,art] of [['armor','境界石殻の盾','armorSupport','stone-shield'],['accessory','蝕風毒晶の指輪','accessoryFinger','venom-ring'],['weapon','灯晶の導杖','weaponRight','lume-staff']]){
      await frame.locator('[data-equipment-slot="'+slot+'"]').tap();
      const card=frame.locator('[data-equipment-card-id]').filter({hasText:name});await card.waitFor();
      const id=await card.getAttribute('data-equipment-card-id');
      const image=card.locator('.equipment-direct-art img');assert.ok((await image.getAttribute('src')).includes('gear-'+art+'-640.svg'));
      await image.evaluate(async img=>{await img.decode();if(img.naturalWidth!==32)throw Error('Original icon decode failed');});
      await card.locator('[data-equip][data-subslot="'+subslot+'"]').tap();
      const equipped=frame.locator('[data-equipped-item="'+id+'"]');await equipped.waitFor();assert.match(await equipped.textContent(),new RegExp(name));
     }
     await page.screenshot({path:path.join(OUT,label+'-frontier-gear.png')});
     await frame.locator('#backEquipmentHome').tap();await frame.locator('.explore-screen').waitFor();
    }
    if(c.id==='mixed'){
     await frame.locator('[data-ch2-help]').tap();
     await frame.locator('[data-frontier-open-gate642]').tap();
     const gate=frame.locator('[data-frontier-gate-body642]');
     await gate.waitFor();
     await gate.locator('[data-frontier-sigil642="light"]').tap();
     assert.match(await gate.locator('[data-frontier-gate-feedback642]').textContent(),/順序が違います/);
     assert.equal(await gate.locator('[data-frontier-boss-start642]').count(),0);
     await gate.locator('[data-frontier-sigil642="stone"]').tap();assert.match(await gate.textContent(),/紋様 1\/3/);
     await gate.locator('[data-frontier-sigil642="venom"]').tap();assert.match(await gate.textContent(),/紋様 2\/3/);
     await gate.locator('[data-frontier-sigil642="light"]').tap();
     await gate.locator('[data-frontier-boss-start642]').waitFor();assert.match(await gate.textContent(),/封門機兵オルヴェン/);
     await gate.locator('img').evaluate(async img=>{await img.decode();if(img.naturalWidth!==128)throw Error('Boss art decode failed');});
     await page.screenshot({path:path.join(OUT,label+'-three-sigils.png')});
     await child.evaluate(()=>{window.__skillBanners637.clear();});
     await gate.locator('[data-frontier-boss-start642]').tap();
     const strip=frame.locator('.special-battle-strip');
     await strip.waitFor();assert.match(await strip.textContent(),/三紋装甲 3\/3.*45%/);
     const enemy=frame.locator('#enemy-enemy-frontier-boss642');
     await enemy.waitFor();assert.match(await enemy.textContent(),/封門機兵オルヴェン/);
     await child.waitForFunction(()=>[...window.__skillBanners637].some(t=>t.includes('部隊戦'))&&!document.querySelector('.battle-cinematic-banner'),null,{timeout:30000});
     if(await frame.locator('#toggleBattleAuto').getAttribute('aria-pressed')==='true')await frame.locator('#toggleBattleAuto').tap();
     const attack=frame.locator('[data-command="attack"]');await attack.waitFor({timeout:30000});
     await page.screenshot({path:path.join(OUT,label+'-boss-battle.png')});
     // Use real native commands; the only fixed input is the existing fixture RNG.
     for(let attempt=0;attempt<4;attempt++){
      if(!/三紋装甲 3\/3/.test(await strip.textContent()))break;
      await attack.tap();
      try{await child.waitForFunction(()=>!/三紋装甲 3\/3/.test(document.querySelector('.special-battle-strip')?.textContent??'')&&Boolean(document.querySelector('.battle-screen')),null,{timeout:5000});break;}catch(error){if(error.name!=='TimeoutError')throw error;await attack.waitFor({timeout:30000});}
     }
     assert.match(await strip.textContent(),/三紋装甲 [012]\/3/);
     await page.screenshot({path:path.join(OUT,label+'-boss-armor-break.png')});
     await frame.locator('#escapeBattle').tap();
     await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
     const withdrawn=frame.locator('.game-modal').filter({hasText:'模擬戦・撤退'});
     await withdrawn.waitFor();assert.match(await withdrawn.locator('[data-frontier-boss-result642]').textContent(),/再挑戦/);
     assert.equal(await withdrawn.locator('[data-frontier-training639]').count(),0);
     await withdrawn.locator('[data-modal-primary]').tap();
     await frame.locator('.explore-screen').waitFor();await frame.locator('[data-ch2-help]').tap();
     await frame.locator('[data-frontier-open-gate642]').tap();
     await gate.locator('[data-frontier-boss-start642]').waitFor();
     assert.equal(await frame.locator('[data-aqueduct-enter643]').count(),0);
     await child.evaluate(()=>{window.__skillBanners637.clear();});
     await gate.locator('[data-frontier-boss-start642]').tap();
     await frame.locator('.battle-screen').waitFor();
     await child.waitForFunction(()=>[...window.__skillBanners637].some(t=>t.includes('部隊戦'))&&!document.querySelector('.battle-cinematic-banner'),null,{timeout:30000});
     if(await frame.locator('#toggleBattleAuto').getAttribute('aria-pressed')!=='true')await frame.locator('#toggleBattleAuto').tap();
     await frame.locator('.battle-contribution-modal').waitFor({timeout:180000});
     await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
     const cleared=frame.locator('.game-modal').filter({hasText:'模擬戦・勝利'});
     await cleared.waitFor();assert.match(await cleared.locator('[data-frontier-boss-result642]').textContent(),/撃破記録を更新/);
     await cleared.locator('[data-modal-primary]').tap();await frame.locator('.explore-screen').waitFor();
     const enter=async()=>{
      await frame.locator('[data-ch2-help]').tap();await frame.locator('[data-aqueduct-enter643]').tap();
      await frame.locator('.explore-screen[data-scenery^="chapter-three-aqueduct-"]').waitFor();
     };
     await enter();
     assert.match(await frame.locator('[data-ch2-help]').textContent(),/門の向こう岸/);
     await frame.locator('[data-ch2-help]').tap();
     assert.equal(await frame.locator('[data-aqueduct-boss-start647]').count(),0);
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     assert.deepEqual(await frame.locator('.explore-nav button').evaluateAll(nodes=>nodes.map(n=>n.id)),nav);
     await child.waitForFunction(()=>[...window.__aqueductDraws643].some(url=>url.includes('/aqueduct-canal-643.svg')),null,{timeout:20000});
     await page.screenshot({path:path.join(OUT,label+'-aqueduct-entry.png')});
     await frame.locator('#pauseParty').tap();
     assert.equal(await frame.locator('.formation-member').filter({hasText:'裂風狼ヴェイラ'}).count(),1);
     await frame.locator('#backFormation').tap();await frame.locator('.explore-screen[data-scenery^="chapter-three-aqueduct-"]').waitFor();
     await frame.locator('#miniMap').tap();await map.waitFor();
     // The shared map deliberately shows only visited rooms and their adjacent frontier.
     assert.deepEqual(await map.locator('[data-ch2-map-room]').evaluateAll(nodes=>nodes.map(n=>n.dataset.ch2MapRoom)),['0','1']);
     assert.match(await map.locator('[data-ch2-map-room="0"]').textContent(),/門の向こう岸/);
     assert.match(await map.locator('[data-ch2-map-room="1"]').textContent(),/未探索の区画/);
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     const receipt643=frame.locator('[data-aqueduct-receipt643]');
     const ensureAuto=async()=>{if(await frame.locator('#exploreAutoToggle').getAttribute('aria-pressed')!=='true')await frame.locator('#exploreAutoToggle').tap();};
     const encounters=[
      ['water-watch646','水位の記録',['水鎧蟹リヴァル','記晶魚セフィル']],
      ['archive-watch646','通行の記録',['記晶魚セフィル','刻輪鳥クロノア']],
      ['clock-watch646','時刻の記録',['水鎧蟹リヴァル','刻輪鳥クロノア']]
     ];
     const engage=async(id,names)=>{
      await ensureAuto();
      const prompt=frame.locator('[data-aqueduct-encounter646="'+id+'"]');await prompt.waitFor({timeout:100000});
      for(const name of names)assert.match(await prompt.textContent(),new RegExp(name));
      assert.equal(await receipt643.count(),0);
      await child.evaluate(()=>window.__skillBanners637.clear());
      await frame.locator('.game-modal').filter({has:prompt}).locator('[data-modal-primary]').tap();
      await frame.locator('.battle-screen').waitFor({timeout:30000});
      assert.deepEqual(await frame.locator('.enemy-combatant').evaluateAll(nodes=>nodes.map(n=>n.id)),['enemy-enemy-aqueduct-0','enemy-enemy-aqueduct-1']);
      assert.deepEqual(await frame.locator('.enemy-card-name').allTextContents(),names);
      await child.waitForFunction(()=>{const imgs=[...document.querySelectorAll('.battle-enemy-visual img')];return imgs.length===2&&imgs.every(i=>i.src.includes('-646.svg')&&i.complete&&i.naturalWidth===128);},null,{timeout:20000});
      await child.waitForFunction(()=>[...window.__skillBanners637].some(t=>t.includes('部隊戦'))&&!document.querySelector('.battle-cinematic-banner'),null,{timeout:30000});
     };
     for(const [index,[id,record,names]] of encounters.entries()){
      await engage(id,names);
      if(index===0){
       await page.screenshot({path:path.join(OUT,label+'-aqueduct-battle.png')});
       await frame.locator('#escapeBattle').tap();
       await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
       const retreat=frame.locator('.game-modal').filter({hasText:'模擬戦・撤退'});await retreat.waitFor();
       assert.match(await retreat.locator('[data-aqueduct-battle-result646]').textContent(),/未解放.*再挑戦/);
       assert.equal(await retreat.locator('[data-frontier-training639]').count(),0);
       await retreat.locator('[data-modal-primary]').tap();
       await frame.locator('.explore-screen[data-scenery^="chapter-three-aqueduct-"]').waitFor();
       await engage(id,names);
      }
      if(await frame.locator('#toggleBattleAuto').getAttribute('aria-pressed')!=='true')await frame.locator('#toggleBattleAuto').tap();
      await frame.locator('.battle-contribution-modal').waitFor({timeout:180000});
      await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
      const win=frame.locator('.game-modal').filter({hasText:'模擬戦・勝利'});await win.waitFor({timeout:30000});
      const result=win.locator('[data-aqueduct-battle-result646]');
      assert.match(await result.textContent(),/観測端末が解放/);
      assert.ok((await result.textContent()).includes('守備隊撃破 '+(index+1)+'/3'));
      assert.equal(await win.locator('[data-frontier-training639]').count(),0);
      await page.screenshot({path:path.join(OUT,label+'-'+id+'-victory.png')});
      await win.locator('[data-modal-primary]').tap();
      await frame.locator('.explore-screen[data-scenery^="chapter-three-aqueduct-"]').waitFor();
      await ensureAuto();
      await receipt643.filter({hasText:record}).waitFor({timeout:100000});
      await frame.locator('.game-modal').filter({has:receipt643}).waitFor({state:'detached',timeout:20000});
     }
     await receipt643.locator('[data-aqueduct-complete643]').waitFor({timeout:100000});
     await page.screenshot({path:path.join(OUT,label+'-aqueduct-complete.png')});
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     await frame.locator('#miniMap').tap();await map.waitFor();
     assert.deepEqual(await map.locator('[data-ch2-map-room]').evaluateAll(nodes=>nodes.map(n=>n.dataset.ch2MapRoom)),['0','1','2','3','4','5']);
     assert.equal(await map.locator('[data-ch2-map-room]').filter({hasText:'未探索の区画'}).count(),0);
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     await frame.locator('[data-ch2-help]').tap();const aqueductHelp=frame.locator('[data-aqueduct-help643]');
     await aqueductHelp.waitFor();assert.match(await aqueductHelp.textContent(),/観測記録 3\/3/);assert.match(await aqueductHelp.locator('[data-aqueduct-wins646]').textContent(),/撃破 3\/3/);
     const beginBoss=async()=>{
      const prompt=frame.locator('[data-aqueduct-boss-prompt647]');
      await prompt.waitFor({timeout:30000});
      for(const name of ['黎明時守アクレイア','水位の復元核','刻時の加速核'])assert.match(await prompt.textContent(),new RegExp(name));
      await child.evaluate(()=>window.__skillBanners637.clear());
      await frame.locator('.game-modal').filter({has:prompt}).locator('[data-modal-primary]').tap();
      await frame.locator('.battle-screen').waitFor({timeout:30000});
      assert.deepEqual(await frame.locator('.enemy-combatant').evaluateAll(nodes=>nodes.map(n=>n.id)),['enemy-enemy-aqueduct-boss-0','enemy-enemy-aqueduct-boss-1','enemy-enemy-aqueduct-boss-2']);
      assert.deepEqual(await frame.locator('.enemy-card-name').allTextContents(),['黎明時守アクレイア','水位の復元核','刻時の加速核']);
      await child.waitForFunction(()=>{const imgs=[...document.querySelectorAll('.battle-enemy-visual img')];return imgs.length===3&&imgs.every(i=>i.src.includes('-647.svg')&&i.complete&&i.naturalWidth===128);},null,{timeout:20000});
      assert.match(await frame.locator('.special-battle-strip').textContent(),/復元核 稼働.*加速核 稼働/);
      await child.waitForFunction(()=>[...window.__skillBanners637].some(t=>t.includes('部隊戦'))&&!document.querySelector('.battle-cinematic-banner'),null,{timeout:30000});
     };
     await aqueductHelp.locator('[data-aqueduct-boss-start647]').tap();
     await beginBoss();
     await page.screenshot({path:path.join(OUT,label+'-aqueduct-boss.png')});
     await frame.locator('#escapeBattle').tap();
     await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
     const bossRetreat=frame.locator('.game-modal').filter({hasText:'模擬戦・撤退'});
     await bossRetreat.waitFor({timeout:30000});
     assert.match(await bossRetreat.locator('[data-aqueduct-boss-result647]').textContent(),/未撃破.*再挑戦/);
     assert.equal(await bossRetreat.locator('[data-frontier-training639]').count(),0);
     await bossRetreat.locator('[data-modal-primary]').tap();
     await frame.locator('.explore-screen[data-scenery^="chapter-three-aqueduct-"]').waitFor();
     await frame.locator('[data-ch2-help]').tap();await aqueductHelp.waitFor();
     assert.equal(await aqueductHelp.locator('[data-aqueduct-boss-cleared647]').count(),0);
     await aqueductHelp.locator('[data-aqueduct-return643]').tap();
     await frame.locator('.explore-screen[data-scenery="chapter-three-frontier-fortress"]').waitFor();
     await enter();assert.match(await frame.locator('[data-ch2-help]').textContent(),/黎明の制御室/);
     await frame.locator('[data-ch2-help]').tap();await aqueductHelp.waitFor();
     assert.match(await aqueductHelp.textContent(),/観測記録 3\/3/);assert.match(await aqueductHelp.locator('[data-aqueduct-wins646]').textContent(),/撃破 3\/3/);
     await aqueductHelp.locator('[data-aqueduct-boss-start647]').waitFor();
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     // Native automatic exploration must now find the newly spawned boss.
     await ensureAuto();await beginBoss();
     await child.evaluate(()=>{
      const strips=new Set();Object.defineProperty(window,'__boss647Strips',{value:strips});
      const observe=()=>{const e=document.querySelector('.special-battle-strip');if(e)strips.add(e.textContent);};
      new MutationObserver(observe).observe(document.getElementById('app'),{childList:true,subtree:true,characterData:true});observe();
     });
     if(await frame.locator('#toggleBattleAuto').getAttribute('aria-pressed')==='true')await frame.locator('#toggleBattleAuto').tap();
     await frame.locator('[data-command="attack"]').waitFor({timeout:50000});
     const core=frame.locator('#enemy-enemy-aqueduct-boss-1');
     if(!(await core.evaluate(el=>el.classList.contains('targeted'))))await core.locator('.side-unit-sprite').tap();
     assert.ok(await core.evaluate(el=>el.classList.contains('targeted')));
     await frame.locator('[data-command="attack"]').tap();
     // Enable ordinary auto battle after a real targeted attack.
     await frame.locator('#toggleBattleAuto').waitFor({timeout:50000});
     if(await frame.locator('#toggleBattleAuto').getAttribute('aria-pressed')!=='true')await frame.locator('#toggleBattleAuto').tap();
     await frame.locator('.battle-contribution-modal').waitFor({timeout:240000});
     await frame.locator('.battle-contribution-modal [data-modal-primary]').tap();
     const bossWin=frame.locator('.game-modal').filter({hasText:'模擬戦・勝利'});await bossWin.waitFor({timeout:30000});
     assert.match(await bossWin.locator('[data-aqueduct-boss-result647]').textContent(),/水路制覇/);
     assert.equal(await bossWin.locator('[data-frontier-training639]').count(),0);
     assert.ok((await child.evaluate(()=>[...window.__boss647Strips])).some(t=>t.includes('復元核 停止')||t.includes('加速核 停止')),'Native battle updates core status');
     await page.screenshot({path:path.join(OUT,label+'-aqueduct-boss-victory.png')});
     await bossWin.locator('[data-modal-primary]').tap();
     await frame.locator('.explore-screen[data-scenery^="chapter-three-aqueduct-"]').waitFor();
     assert.match(await frame.locator('[data-ch2-help]').textContent(),/水路・制覇/);
     await frame.locator('[data-ch2-help]').tap();await aqueductHelp.waitFor();
     await aqueductHelp.locator('[data-aqueduct-boss-cleared647]').waitFor();
     assert.equal(await aqueductHelp.locator('[data-aqueduct-boss-start647]').count(),0);
     await aqueductHelp.locator('[data-aqueduct-return643]').tap();
     await frame.locator('.explore-screen[data-scenery="chapter-three-frontier-fortress"]').waitFor();
     await enter();await frame.locator('[data-ch2-help]').tap();await aqueductHelp.waitFor();
     await aqueductHelp.locator('[data-aqueduct-boss-cleared647]').waitFor();
     assert.equal(await aqueductHelp.locator('[data-aqueduct-boss-start647]').count(),0);
     await frame.locator('.game-modal').last().locator('[data-modal-primary]').tap();
     const drawn643=await child.evaluate(()=>[...window.__aqueductDraws643]);
     for(const kind of ['canal','archive','clock','chamber','terminal','control'])assert.ok(drawn643.some(u=>u.includes('/aqueduct-'+kind+'-643.svg')),'Actual canvas drew '+kind);
    }
    await child.evaluate(k=>{localStorage.setItem(k,'child-only-fixture');sessionStorage.setItem('child-only','test');},key);
    const parentDuring=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual(pick(parentDuring),pick(parentBefore));
    await frame.locator('#returnHome').tap();await page.locator('.practice-frame-shell450').waitFor({state:'detached'});
    const parentAfter=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    assert.deepEqual(pick(parentAfter),pick(parentBefore));assert.equal(await page.evaluate(()=>sessionStorage.getItem('child-only')),null);
    assert.deepEqual(requests,[{path:'/chapter-three/gm-auth',keys:['code']},{path:'/chapter-three/gm-auth',keys:['code']},{path:'/chapter-three/gm-preview',keys:['token']}]);
   }
   assert.deepEqual(errors,[]);
   report.checks.push({label,ok:true});
  }catch(error){report.failures.push({label,error:String(error.stack??error),pageErrors:errors});await page.screenshot({path:path.join(OUT,'failure-'+label+'.png')}).catch(()=>{});}
  finally{await context.close();}
 }
}catch(error){report.failures.push({error:String(error.stack??error)});}
finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(path.join(OUT,'report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({passed:report.checks.length,failures:report.failures},null,2));assert.equal(report.failures.length,0);

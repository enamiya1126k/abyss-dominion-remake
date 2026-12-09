// Narrow UI smoke: the unmodified production index/importmap/main boots a
// constructed native checkpoint, then opens the existing enemy detail dialog.
// New localhost browser contexts only. No real save or external game server.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadNativeRuntime,runNativeBattle} from './native-harness.mjs';
import {fixtureState} from './fixture.mjs';

const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const OUT=process.env.BUILD631_BROWSER_OUTPUT??path.join(ROOT,'artifacts/build631-browser');
const VERSION='3.1.310-build631';
const MODULES=['src/main.js','src/battle/EnemyAI.js','src/battle/BattleRules.js','src/battle/CombatRules631.js','src/battle/OrdinaryEnemyTactics631.js','src/core/OrdinaryEnemyLoadout631.js'];
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'};
const report={version:VERSION,scope:'Unmodified production index, importmap, save-startup, main and enemy-detail handlers. Constructed normal encounter checkpoint; no user data. ServiceWorker and WebSocket are unavailable in this isolated UI smoke. Offline-cache/online-server behavior is outside this check.',checks:[],viewports:[],geometry:[],pageErrors:[],consoleErrors:[],warnings:[],resourceErrors:[],externalRequests:[],requestedResources:[],failures:[]};

async function prepareFixture(){
 const html=await fs.readFile(path.join(ROOT,'index.html'),'utf8'),imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1]??'{}').imports;
 assert.ok(imports,'Production importmap missing');
 for(const module of MODULES){assert.equal(imports['./'+module],'./'+module+'?v='+VERSION,module);const aliases=Object.entries(imports).filter(([key])=>key.split('?')[0]==='./'+module);assert.ok(aliases.every(([,value])=>value==='./'+module+'?v='+VERSION),'Stale aliases: '+module);}
 report.checks.push('All changed combat modules resolve to Build631 in the production importmap');
 const runtime=await loadNativeRuntime(ROOT);
 const result=await runNativeBattle(runtime,{floor:60,seed:631,makeState:fixtureState({floor:60,partyIds:['slime'],circles:false,skills:'basic'}),entries:context=>[context.prepareEnemyEntry({speciesId:'fairy',level:600,boss:false,ordinaryEncounter631:true},60)],captureOnly:true});
 const state=result.state,battle=state.activeBattle,enemy=battle?.enemies?.[0];
 assert.equal(battle?.combatRules631,631);assert.equal(enemy?.build631?.version,631);assert.equal(enemy.build631.role,'support');assert.equal(enemy.enemyCombatGear631.length,6);
 state.settings.autoBattle=false;state.settings.audioEnabled=false;state.settings.exploreAutoMode='off';
 battle.auto=false;battle.actionCommitted=false;battle.queueIndex=battle.turnQueue.findIndex(entry=>entry.type==='ally');
 assert.ok(battle.queueIndex>=0,'Manual ally turn required for a static detail check');
 // A real committed support action gives the dialog a nonzero MP cost and CT
 // to display. This is synthetic checkpoint setup, not a browser game action.
 const cost=runtime.imports.ordinaryEnemyActionCost631(enemy,'packMend');
 enemy.currentMp-=cost;assert.ok(runtime.imports.commitOrdinaryEnemyAction631(enemy,'packMend',battle.turn));
 const meta={id:enemy.id,name:enemy.name,speciesId:enemy.speciesId,mp:enemy.currentMp,maxMp:enemy.maxMp,slots:6,gear:enemy.enemyCombatGear631.map(item=>({name:item.name,level:item.level,plus:item.plus})),skills:runtime.imports.ordinaryEnemyActions631(enemy).map(action=>({action,label:action==='attack'?'通常攻撃':action==='guard'?'ガード':runtime.imports.specialActionInfo(action)?.label??action,cost:runtime.imports.ordinaryEnemyActionCost631(enemy,action),remaining:runtime.imports.ordinaryEnemyActionRemaining631(enemy,action,battle.turn)}))};
 report.fixture=meta;report.checks.push('Native startBattle produced a normal Build631 support enemy with six combat items and committed MP/CT');
 const saveKey=(await fs.readFile(path.join(ROOT,'src/core/config.js'),'utf8')).match(/export const SAVE_KEY="([^"]+)"/)?.[1];assert.ok(saveKey);
 return{state,meta,saveKey};
}

async function settle(page){await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
async function noHorizontalOverflow(page,label,selector){
 const geometry=await page.locator(selector).evaluate(root=>{
  const rect=root.getBoundingClientRect(),elements=[root,...root.querySelectorAll('.game-modal-card,.game-modal-body,.battle-status-special364,details,p,summary')];
  const overflows=elements.filter(el=>el.getClientRects().length&&getComputedStyle(el).display!=='none'&&el.scrollWidth>el.clientWidth+2).map(el=>({tag:el.tagName,className:el.className,text:el.textContent.slice(0,100),width:el.clientWidth,scrollWidth:el.scrollWidth}));
  return{viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,left:rect.left,right:rect.right,width:rect.width,overflows};
 });
 report.geometry.push({label,...geometry});assert.ok(geometry.documentWidth<=geometry.viewport+2,label+': document overflow '+JSON.stringify(geometry));
 assert.ok(geometry.left>=-2&&geometry.right<=geometry.viewport+2,label+': outside viewport '+JSON.stringify(geometry));
 assert.equal(geometry.overflows.length,0,label+': text overflow '+JSON.stringify(geometry.overflows));
}

async function main(){
 await fs.mkdir(OUT,{recursive:true});
 let browser,server;
 try{
  const fixture=await prepareFixture();
  if(process.argv.includes('--prepare-only')){report.mode='prepare-only';return;}
  let playwright;
  try{playwright=await import('playwright');}
  catch{playwright=await import(pathToFileURL(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES??'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright/index.mjs')).href);}
  const requested=new Set();
  server=http.createServer(async(req,res)=>{
   try{
    const url=new URL(req.url,'http://fixture.local');
    if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
    const pathname=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname),full=path.resolve(ROOT,'.'+pathname);
    if(!full.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
    requested.add(pathname);
    const content=await fs.readFile(full);res.writeHead(200,{'content-type':(MIME[path.extname(full)]??'application/octet-stream')+';charset=utf-8','cache-control':'no-store'});res.end(content);
   }catch{res.writeHead(404);res.end('Not found');}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
  let executablePath=process.env.BUILD631_CHROMIUM;
  if(!executablePath){try{await fs.access('/usr/lib/chromium/chromium');executablePath='/usr/lib/chromium/chromium';}catch{}}
  browser=await playwright.chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
  for(const viewport of [{width:320,height:568},{width:390,height:844}]){
   const label=viewport.width+'x'+viewport.height,loadedModules=new Set();report.viewports.push(viewport);
   const context=await browser.newContext({viewport,locale:'ja-JP',timezoneId:'Asia/Tokyo',hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
   await context.addInitScript(({state,saveKey,origin})=>{
    // Feature-unavailable environment: do not register workers, warm the full
    // offline manifest or connect a ranking service from this synthetic save.
    for(let proto=navigator;proto;proto=Object.getPrototypeOf(proto)){const descriptor=Object.getOwnPropertyDescriptor(proto,'serviceWorker');if(descriptor?.configurable)delete proto.serviceWorker;}
    Object.defineProperty(globalThis,'WebSocket',{value:undefined,configurable:true});
    if(location.origin===origin)localStorage.setItem(saveKey,JSON.stringify(state));
   },{state:fixture.state,saveKey:fixture.saveKey,origin});
   await context.route('**/*',route=>{const url=route.request().url();if(url.startsWith(origin+'/'))return route.continue();report.externalRequests.push({label,url});return route.abort();});
   const page=await context.newPage();page.setDefaultTimeout(12000);
   page.on('pageerror',error=>report.pageErrors.push({label,error:String(error)}));
   page.on('console',message=>{const entry={label,text:message.text(),location:message.location()};if(message.type()==='error')report.consoleErrors.push(entry);else if(message.type()==='warning')report.warnings.push(entry);});
   page.on('response',response=>{const url=new URL(response.url());if(response.status()>=400)report.resourceErrors.push({label,url:response.url(),status:response.status()});if(url.pathname.startsWith('/src/')&&url.pathname.endsWith('.js'))loadedModules.add(url.pathname+url.search);});
   page.on('requestfailed',request=>report.resourceErrors.push({label,url:request.url(),failure:request.failure()?.errorText}));
   try{
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__abyssBootComplete||window.__abyssRuntimeFailure625);
    assert.equal(await page.evaluate(()=>window.__abyssRuntimeFailure625??null),null,'Production startup entered runtime recovery');
    assert.equal(await page.locator('#save-protection621,#runtime-recovery625').count(),0);
    await page.locator('.battle-screen').waitFor();await settle(page);
    assert.equal(await page.evaluate(()=>Boolean(navigator.serviceWorker)||typeof WebSocket!=='undefined'),false,'Isolated network-feature setup failed');
    for(const module of MODULES){const urls=[...loadedModules].filter(url=>url.split('?')[0]==='/'+module);assert.deepEqual(urls,['/'+module+'?v='+VERSION],label+' module '+module);}
    report.checks.push(label+' production boot and actual module requests use Build631');
    await noHorizontalOverflow(page,label+' battle','.battle-screen');
    await page.waitForFunction(()=>{const images=[...document.querySelectorAll('.battle-screen img[data-monster-sprite]')];return images.length>=2&&images.every(image=>image.complete&&image.naturalWidth>0);});
    const sprites=await page.locator('.battle-screen img[data-monster-sprite]').evaluateAll(images=>images.map(image=>({src:image.getAttribute('src'),loaded:image.complete&&image.naturalWidth>0,failed:image.dataset.spriteFailed==='1'})));
    assert.ok(sprites.length>=2&&sprites.every(sprite=>sprite.loaded&&!sprite.failed),JSON.stringify(sprites));
    await page.screenshot({path:path.join(OUT,'battle-'+viewport.width+'.png')});
    await page.locator('[data-enemy-target]').filter({has:page.locator('[data-monster-species="fairy"]')}).tap();
    const modal=page.locator('.battle-status-detail-modal');await modal.waitFor();await settle(page);
    assert.ok((await modal.textContent()).includes('回復支援型'));
    assert.match(await modal.textContent(),new RegExp('MP\\s*'+fixture.meta.mp+'\\s*/\\s*'+fixture.meta.maxMp));
    await modal.locator('summary').filter({hasText:'戦闘装備'}).tap();
    const gear=modal.locator('details').filter({has:page.locator('summary',{hasText:'戦闘装備'})});
    assert.equal(await gear.getAttribute('open'),'');
    const gearText=await gear.textContent();assert.ok(gearText.includes('6部位'));
    for(const item of fixture.meta.gear)assert.ok(gearText.includes(item.name+' Lv.'+item.level+' ＋'+item.plus),item.name);
    await modal.locator('summary').filter({hasText:'使用する技'}).tap();
    const skills=modal.locator('details').filter({has:page.locator('summary',{hasText:'使用する技'})});assert.equal(await skills.getAttribute('open'),'');
    const skillText=await skills.textContent();
    for(const skill of fixture.meta.skills)assert.ok(skillText.includes(skill.label+'：基本MP '+skill.cost),skill.label);
    const mend=fixture.meta.skills.find(skill=>skill.action==='packMend');assert.ok(skillText.includes('再使用待ち '+mend.remaining+'ターン'));assert.ok(skillText.includes('残り1回'));
    await settle(page);await noHorizontalOverflow(page,label+' expanded enemy detail','.battle-status-detail-modal');
    await modal.locator('.game-modal-body').evaluate(element=>{element.scrollTop=0;});await page.screenshot({path:path.join(OUT,'enemy-detail-'+viewport.width+'.png')});
    await skills.locator('p').last().scrollIntoViewIfNeeded();await noHorizontalOverflow(page,label+' skill list end','.battle-status-detail-modal');
    if(viewport.width===390)await page.screenshot({path:path.join(OUT,'enemy-skills-390.png')});
    report.checks.push(label+' existing enemy tap opens actual MP, six gear items, owned skills, costs, cooldown and revive limit without horizontal overflow');
    await modal.locator('[data-modal-primary]').tap();assert.equal(await modal.count(),0);assert.equal(await page.locator('.battle-screen').count(),1);
    report.checks.push(label+' existing close control returns to the battle');
   }catch(error){report.failures.push({label,error:error.stack??String(error)});await page.screenshot({path:path.join(OUT,'failure-'+viewport.width+'.png')}).catch(()=>{});}
   await context.close();
  }
  report.requestedResources=[...requested].sort();
  assert.equal(report.pageErrors.length,0,'Page errors: '+JSON.stringify(report.pageErrors));assert.equal(report.consoleErrors.length,0,'Console errors: '+JSON.stringify(report.consoleErrors));
  assert.equal(report.resourceErrors.length,0,'Resource errors: '+JSON.stringify(report.resourceErrors));assert.equal(report.externalRequests.length,0,'External requests: '+JSON.stringify(report.externalRequests));assert.equal(report.failures.length,0,'Viewport smoke failed');
 }catch(error){report.failures.push({error:error.stack??String(error)});process.exitCode=1;}
 finally{
  await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));
  await fs.writeFile(path.join(OUT,'report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({checks:report.checks.length,failures:report.failures.length,pageErrors:report.pageErrors.length,consoleErrors:report.consoleErrors.length,resourceErrors:report.resourceErrors.length,output:OUT}));
 }
}
await main();

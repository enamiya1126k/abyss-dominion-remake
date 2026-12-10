import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {loadNativeRuntime} from '../build631/native-harness.mjs';

const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const OUT=path.join(ROOT,'artifacts/build632-browser');
await fs.mkdir(OUT,{recursive:true});
const runtime=await loadNativeRuntime(ROOT);
const key='abyss-dominion-remake-v001';
const cases=[
 {id:'first',floor:1,areas:0,cleared:false,ending:false},
 {id:'chapter-two',floor:100,areas:2,cleared:false,ending:false},
 {id:'mother-pending',floor:100,areas:5,cleared:false,ending:false},
 {id:'mother-won',floor:100,areas:5,cleared:true,ending:false},
 {id:'complete',floor:100,areas:5,cleared:true,ending:true}
];
function fixture(c){
 const s=structuredClone(runtime.defaultState);
 s.appVersion='3.1.310';s.player.currentFloor=1;s.player.maxFloor=c.floor;s.player.inRun=false;s.activeBattle=null;
 s.settings.contextualGuide={disabled:true};s.settings.audioEnabled=false;s.settings.autoBattle=false;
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
const report={scope:'Production index/importmap/main, real Chromium, synthetic saves only. Service worker disabled; external network blocked. Does not exercise an actual player save or iPhone Safari.',checks:[],failures:[]};
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const viewport of [{width:320,height:568},{width:390,height:844}])for(const c of cases){
  const label=viewport.width+'-'+c.id;
  const context=await browser.newContext({viewport,locale:'ja-JP',timezoneId:'Asia/Tokyo',hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await context.addInitScript(({state,key,origin})=>{
   for(let proto=navigator;proto;proto=Object.getPrototypeOf(proto)){const descriptor=Object.getOwnPropertyDescriptor(proto,'serviceWorker');if(descriptor?.configurable)delete proto.serviceWorker;}
   Object.defineProperty(globalThis,'WebSocket',{value:undefined,configurable:true});
   if(location.origin===origin){localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('abyss-dominion-online-display-name','検証用冒険者');}
  },{state:fixture(c),key,origin});
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const page=await context.newPage();page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',error=>errors.push(String(error)));
  try{
   await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__abyssBootComplete||window.__abyssRuntimeFailure625);
   assert.equal(await page.evaluate(()=>window.__abyssRuntimeFailure625??null),null);
   await page.locator('#openExplore').waitFor();
   await page.locator('#openExplore').tap();
   const modal=page.locator('.departure-modal').last();await modal.waitFor();
   const tabs=await modal.locator('[data-depart-tab]').evaluateAll(nodes=>nodes.map(n=>n.dataset.departTab));
   assert.deepEqual(tabs,c.id==='first'?[]:c.ending?['first','royal','chapterTwo','chapterThree']:['first','royal','chapterTwo']);
   if(c.id==='first')assert.equal(await modal.locator('#floorSelect').count(),1);
   if(c.ending){
    await modal.locator('[data-depart-tab="chapterThree"]').tap();
    assert.match(await modal.textContent(),/第3章実装作業中！/);
    assert.equal(await modal.locator('[data-modal-primary]').textContent(),'閉じる');
    await page.evaluate(()=>document.fonts.ready);
    const geometry=await modal.locator('.game-modal-card').evaluate(card=>{
     const rect=card.getBoundingClientRect(),body=card.querySelector('.game-modal-body');
     const tabs=[...card.querySelectorAll('[data-depart-tab]')].map(b=>({width:b.clientWidth,scrollWidth:b.scrollWidth,right:b.getBoundingClientRect().right}));
     return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,bodyWidth:body.clientWidth,bodyScroll:body.scrollWidth,tabs};
    });
    assert.ok(geometry.docWidth<=geometry.width+2&&geometry.left>=-2&&geometry.right<=geometry.width+2&&geometry.top>=-2&&geometry.bottom<=geometry.height+2,JSON.stringify(geometry));
    assert.ok(geometry.bodyScroll<=geometry.bodyWidth+2&&geometry.tabs.every(t=>t.scrollWidth<=t.width+2&&t.right<=geometry.width+2),JSON.stringify(geometry));
    await page.screenshot({path:path.join(OUT,label+'.png')});
    await modal.locator('[data-depart-tab="chapterTwo"]').tap();assert.equal(await modal.locator('[data-chapter-three-gate]').count(),0);
    await modal.locator('[data-depart-tab="chapterThree"]').tap();await modal.locator('[data-modal-primary]').tap();
    assert.equal(await page.locator('.departure-modal').count(),0);
    assert.equal(await page.locator('#openExplore').count(),1);
   }else{
    assert.equal(await page.locator('[data-chapter-three-gate]').count(),0);
    await page.screenshot({path:path.join(OUT,label+'.png')});
    await modal.locator('[data-modal-dismiss]').tap();
   }
   const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.equal(saved.schemaVersion,84);assert.equal(saved.player.inRun,false);
   assert.equal(saved.primordial422?.cleared===true,c.cleared);
   assert.equal(saved.primordial422?.endingRead===true,c.ending);
   assert.equal(Object.hasOwn(saved,'chapterThree632'),false);
   assert.deepEqual(errors,[]);
   report.checks.push({label,tabs,ok:true});
  }catch(error){report.failures.push({label,error:String(error.stack??error),pageErrors:errors});await page.screenshot({path:path.join(OUT,'failure-'+label+'.png')}).catch(()=>{});}
  finally{await context.close();}
 }
}catch(error){report.failures.push({error:String(error.stack??error)});}
finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(path.join(OUT,'report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({passed:report.checks.length,failures:report.failures},null,2));assert.equal(report.failures.length,0);

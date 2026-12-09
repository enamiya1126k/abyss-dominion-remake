import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

// Isolated presentation/interaction checks. No game boot, persistent save,
// service worker, battle, account, or external application connection is run.
const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const OUT=path.join(ROOT,'artifacts/build628-browser');
fs.mkdirSync(OUT,{recursive:true});
const read=name=>fs.readFileSync(path.join(ROOT,name),'utf8');
function between(source,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,'Missing production source boundary: '+start);
 return source.slice(a,b);
}
const scriptModule=source=>source.replace(/^import[^\n]*\n/gm,'').replace(/^export (?=(?:const|function|class)\b)/gm,'');
const main=read('src/main.js'),endgame=read('src/core/EndgameSystem.js');
const modal=scriptModule(read('src/ui/components/Modal.js'));
const icons=between(main,'const UI_EMOJI_ICONS=new Map([','function escapeAttribute(');
const closeHelpers=between(main,'function topModal()','function bindBackdropTapClose(');
const dismissHandlers=main.split('\n').filter(line=>line.startsWith('document.addEventListener("click",e=>{const b=e.target.closest?.("[data-modal-dismiss]")')||line.startsWith('document.addEventListener("keydown",event=>{if(event.key!=="Escape")'));
assert.equal(dismissHandlers.length,2,'Both production X/Escape handlers must be included');
const gate=between(main,'function manualAttemptCounter628(','function openEventHub(');
const noticeUi=between(main,'function openNoticeCenter(','function resetGauntletAttempt(');
const quota=scriptModule([
 endgame.match(/^export const MANUAL_ENDGAME_DAILY_LIMIT=.*$/m)?.[0]??'',
 between(endgame,'export function teamBattleDayKey(','export function dailyTeamAttempts('),
 between(endgame,'export function manualEndgameChallengeStatus(','export function consumeManualEndgameChallenge(')
].join('\n'));
assert.ok(quota.includes('MANUAL_ENDGAME_DAILY_LIMIT=3'));
const characters=scriptModule(read('src/data/endgameUltimates.js'))+'\n'+scriptModule(read('src/data/endgameCharacters.js'));
const notices=scriptModule(read('src/core/NoticeSystem.js'));
const stylesheetLinks=[...read('index.html').matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map(m=>m[0]);
assert.ok(stylesheetLinks.some(link=>link.includes('build628-trial-status.css')));

const prelude=String.raw`
const app=document.getElementById('app');
const NativeDate=Date;
let fixtureNow=NativeDate.parse('2026-12-09T14:59:00.000Z');
window.Date=class FixtureDate extends NativeDate {
 constructor(...args){super(...(args.length?args:[fixtureNow]));}
 static now(){return fixtureNow;}
};
const fixtureCase=new URL(location.href).searchParams.get('case')||'zero';
const fakeStats={saves:0,challenges:[],navigation:[]};
const game=null;
const save={state:{player:{gold:884632,crystals:417},endgame:{emergency:{manualChallenges:{dailyKey:'2026-12-09',dailyAttempts:fixtureCase==='one'?2:3,unlocks:{}}}}},save(){fakeStats.saves++;return true;}};
// The complete production character text is used below. Art is a semantic
// pixel-icon placeholder: sprite animation/content is outside this UI change.
function pixelIcon(name,className=''){return '<span class="home-pixel-icon icon-'+name+(className?' '+className:'')+'" aria-hidden="true"></span>';}
function attributeVisual(name,{className=''}={}){return pixelIcon('summon',className);}
function monsterVisual(subject,fallback,{className=''}={}){return '<span class="monster-visual emoji-only '+className+'" data-fixture-art="placeholder"><span class="monster-visual-fallback">'+pixelIcon('summon')+'</span></span>';}
function normalizeEndgameState(state){return state.endgame;}
function normalizeFloorBossChallengeState(){}
const FLOOR_BOSS_CATALOG=Array.from({length:90},(_,index)=>({id:'fixture-floor-'+index,floor:index+1}));
const SPECIES={};
function floorBossChallengeStatus(){return {unlocked:false,fragments:0,victories:0};}
function floorBossDisplayFloor(boss){return boss.floor;}
function triggerEmergencyEncounter(id,options){fakeStats.challenges.push({id,options});}
function triggerFloorBossChallenge(id){fakeStats.navigation.push({type:'floor',id});}
function openFloorBossExchange(id){fakeStats.navigation.push({type:'exchange',id});}
function openEndgameForge(){fakeStats.navigation.push({type:'forge'});}
function skillEffectSummary(skill){return skill.description||'';}
function equipmentSubslotLabel(slot){return ({weaponRight:'右手',weaponLeft:'左手',accessoryNeck:'首',accessoryFinger:'指',armorBody:'胴',armorSupport:'補助'})[slot]||slot;}
function syncCollectionRewardInbox(){}
function syncAchievementRewardInbox(){}
function rewardInboxCard(){throw new Error('Unexpected inbox item in empty-inbox fixture');}
function openTutorialBook(){fakeStats.navigation.push({type:'tutorial'});}
function openCodexHub(){fakeStats.navigation.push({type:'codex'});}
Object.defineProperty(window,'localStorage',{get(){throw new Error('Persistent storage is forbidden in this fixture');}});
Object.defineProperty(window,'sessionStorage',{get(){throw new Error('Persistent storage is forbidden in this fixture');}});
window.fetch=()=>{throw new Error('Application fetch is forbidden in this fixture');};
window.WebSocket=class{constructor(){throw new Error('WebSocket is forbidden in this fixture');}};
`;
const epilogue=String.raw`
function showGate(){app.querySelectorAll('.game-modal').forEach(node=>node.remove());openEndgameTrialPicker();topModal().querySelector('[data-boss-gate-tab="endgame"]').click();pixelizeUiEmoji(app);}
function showNotices(maintenance=false){app.querySelectorAll('.game-modal').forEach(node=>node.remove());setServerMaintenanceState(save.state,maintenance);openNoticeCenter();pixelizeUiEmoji(app);}
window.__fixture={stats:fakeStats,state:save.state,showGate,showNotices,
 setTime(value){fixtureNow=NativeDate.parse(value);},
 status(){return manualEndgameChallengeStatus(save.state);},
 noticeIds(){return activeNoticeDefinitions(save.state).map(entry=>entry.id);},
 archivedIds:NOTICE_DEFINITIONS.filter(entry=>entry.archived===true).map(entry=>entry.id)
};
showGate();
window.__fixture.ready=true;
`;
const fixtureScript=[prelude,characters,'const ENDGAME_BOSSES=ENDGAME_CHARACTERS;',quota,notices,modal,icons,closeHelpers,...dismissHandlers,gate,noticeUi,epilogue].join('\n');
new vm.Script(fixtureScript,{filename:'Build628 isolated production UI fixture'});
if(process.argv.includes('--check-fixture')){
 console.log('Build628 fixture assembled and parsed; '+stylesheetLinks.length+' production stylesheets.');
 process.exit(0);
}
const {chromium}=await import('playwright');
const fixtureHtml='<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/"><title>Build628 isolated UI fixture</title>'+stylesheetLinks.join('\n')+'</head><body><div id="app"></div><script>'+fixtureScript.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/'){res.writeHead(200,{'Content-Type':mime['.html'],'Cache-Control':'no-store'});res.end(fixtureHtml);return;}
 const file=path.resolve(ROOT,'.'+decodeURIComponent(pathname));
 if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
 try{const stat=fs.statSync(file);if(!stat.isFile())throw new Error('not a file');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'public, max-age=3600'});fs.createReadStream(file).pipe(res);}
 catch{res.writeHead(404);res.end('Fixture resource unavailable');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const report={engine:'Chromium',productionStylesheets:stylesheetLinks.length,
 fixture:'Actual production gate, dossier, dismiss handlers, quota/day functions, character text, notice UI/data, and all CSS. Fixed in-memory normalized state, art placeholders and encounter boundary spy. No storage or external connections; battle/quota consumption is not simulated.',
 viewports:[],checks:[],scrollports:[],scrollRestorations:[],failures:[],pageErrors:[],resourceErrors:[],externalRequests:[]};
let browser;
async function frames(page){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
async function check(name,fn){await fn();report.checks.push(name);}
async function loaded(page,kind='zero'){
 await page.goto(origin+'/?case='+kind,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.__fixture?.ready);
 await page.evaluate(()=>document.fonts.ready);await frames(page);
}
async function modalGeometry(page){
 const data=await page.locator('.game-modal').last().evaluate(modal=>{
  const card=modal.querySelector('.game-modal-card'),body=modal.querySelector('.game-modal-body');
  const rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
  return {width:body.clientWidth,scrollWidth:body.scrollWidth,viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,
   card:rect(card),close:rect(modal.querySelector('[data-modal-dismiss]')),back:rect(modal.querySelector('[data-modal-primary]')),
   counter:[...modal.querySelectorAll('.manual-attempt-counter628')].map(el=>({width:el.clientWidth,scrollWidth:el.scrollWidth}))};
 });
 assert.ok(data.scrollWidth<=data.width+1,JSON.stringify(data));
 assert.ok(data.documentWidth<=data.viewport.width+1,JSON.stringify(data));
 for(const rect of [data.card,data.close,data.back]){
  assert.ok(rect.left>=-1&&rect.right<=data.viewport.width+1,JSON.stringify(data));
  assert.ok(rect.top>=-1&&rect.bottom<=data.viewport.height+1,JSON.stringify(data));
 }
 for(const counter of data.counter)assert.ok(counter.scrollWidth<=counter.width+1,JSON.stringify(data));
 assert.ok(data.close.width>=43&&data.close.height>=43,JSON.stringify(data));
}
async function checkRemaining(page,remaining){
 const data=await page.locator('.boss-gate-modal-v2').evaluate(modal=>({
  value:modal.querySelector('[data-endgame-attempts-value628]').textContent,
  endedVisible:!modal.querySelector('[data-endgame-ended628]').hidden,
  endedText:modal.querySelector('[data-endgame-ended628]').textContent,
  counterText:modal.querySelector('.manual-attempt-counter628').textContent,
  tab:modal.querySelector('[data-boss-gate-tab="endgame"] em').textContent,
  challenges:[...modal.querySelectorAll('[data-endgame-challenge]')].map(button=>({disabled:button.disabled,text:button.querySelector('[data-endgame-availability628]').textContent,normal:button.querySelector('[data-endgame-availability628]').dataset.availableLabel})),
  details:[...modal.querySelectorAll('[data-endgame-detail]')].map(button=>button.disabled)
 }));
 assert.equal(data.value,remaining+'／3回');assert.equal(data.endedVisible,remaining===0);
 assert.equal(data.endedText,'本日の挑戦は終了');assert.equal(data.tab,'残'+remaining);
 assert.match(data.counterText,/全キャラクター・全段階で共通/);assert.match(data.counterText,/毎日0時〈日本時間〉に回復/);
 assert.equal(data.challenges.length,17);assert.ok(data.details.every(value=>!value));
 for(const button of data.challenges){assert.equal(button.disabled,remaining===0);assert.equal(button.text,remaining===0?'本日の挑戦は終了':button.normal);}
}
async function bottomReachable(page,selector,target){
 const data=await page.evaluate(({selector,target})=>{
  const scroller=document.querySelector(selector);scroller.scrollTop=scroller.scrollHeight;
  const end=document.querySelector(target),r=scroller.getBoundingClientRect(),t=end.getBoundingClientRect(),ancestors=[];
  let visibleTop=0,visibleBottom=innerHeight;
  for(let el=end.parentElement;el;el=el.parentElement){
   const style=getComputedStyle(el),rect=el.getBoundingClientRect();
   ancestors.push({tag:el.tagName,className:el.className,panel:el.dataset.bossGatePanel||null,selected:el===scroller,
    display:style.display,overflowX:style.overflowX,overflowY:style.overflowY,touchAction:style.touchAction,
    clientHeight:el.clientHeight,scrollHeight:el.scrollHeight,scrollTop:el.scrollTop,top:rect.top,bottom:rect.bottom});
   if(/^(?:auto|scroll|hidden|clip|overlay)$/.test(style.overflowY)){
    visibleTop=Math.max(visibleTop,rect.top+el.clientTop);visibleBottom=Math.min(visibleBottom,rect.top+el.clientTop+el.clientHeight);
   }
  }
  const hit=document.elementFromPoint((t.left+t.right)/2,(t.top+t.bottom)/2);
  return {selector,max:scroller.scrollHeight-scroller.clientHeight,top:scroller.scrollTop,endTop:t.top,endBottom:t.bottom,
   viewportBottom:r.bottom,viewportTop:r.top,visibleTop,visibleBottom,hitTarget:hit===end||end.contains(hit),ancestors};
 },{selector,target});
 report.scrollports.push({viewport:page.viewportSize(),...data});
 assert.ok(Math.abs(data.max-data.top)<=2,JSON.stringify(data));
 assert.ok(data.endBottom<=data.visibleBottom+2&&data.endTop>=data.visibleTop-2,JSON.stringify(data));
 assert.ok(data.hitTarget,'The last detail button must be visible and hit-testable: '+JSON.stringify(data));
}
async function openDetail(page,index=5){
 const button=page.locator('.boss-gate-modal-v2 [data-endgame-detail]').nth(index);
 await button.scrollIntoViewIfNeeded();await button.focus();await frames(page);
 await page.evaluate(()=>{
  // Build263 gives each tab panel its own vertical scrollport. The common
  // modal body contains that panel and need not itself have a scroll range.
  const gate=document.querySelector('.boss-gate-modal-v2'),scroller=gate.querySelector('[data-boss-gate-panel="endgame"]');
  const style=getComputedStyle(scroller);
  window.__returnSnapshot={gate,scroller,scroll:scroller.scrollTop,opener:document.activeElement,attempts:window.__fixture.status().dailyAttempts,
   scrollport:{selector:'[data-boss-gate-panel="endgame"]',overflowX:style.overflowX,overflowY:style.overflowY,
    clientHeight:scroller.clientHeight,scrollHeight:scroller.scrollHeight}};
 });
 await button.click();await page.waitForFunction(()=>document.querySelectorAll('.game-modal').length===2);await frames(page);
 assert.equal(await page.locator('.endgame-character-bible').count(),1);
}
async function closeDetail(page,method){
 if(method==='escape')await page.keyboard.press('Escape');
 else await page.locator('.game-modal').last().locator(method==='x'?'[data-modal-dismiss]':'[data-modal-primary]').click();
 await page.waitForFunction(()=>document.querySelectorAll('.game-modal').length===1);await frames(page);
 const data=await page.evaluate(()=>{
  const before=window.__returnSnapshot,gate=document.querySelector('.boss-gate-modal-v2'),scroller=gate?.querySelector('[data-boss-gate-panel="endgame"]');
  return {scrollport:before.scrollport,requested:before.scroll,scroll:scroller?.scrollTop,maxScroll:Math.max(0,scroller.scrollHeight-scroller.clientHeight),sameGate:gate===before.gate,sameScroller:scroller===before.scroller,
   sameFocus:document.activeElement===before.opener,tab:gate.querySelector('[data-boss-gate-tab].active')?.dataset.bossGateTab,
   remaining:window.__fixture.status().remaining,saves:window.__fixture.stats.saves,challenges:window.__fixture.stats.challenges.length};
 });
 const expected=Math.min(Math.max(0,data.requested),data.maxScroll);
 report.scrollRestorations.push({viewport:page.viewportSize(),method,expected,clamped:expected!==data.requested,...data});
 assert.ok(data.sameGate&&data.sameScroller&&data.sameFocus,JSON.stringify(data));
 assert.equal(data.tab,'endgame');assert.ok(Math.abs(data.scroll-expected)<=2,JSON.stringify(data));
 assert.equal(data.saves,0);assert.equal(data.challenges,0);
}
try{
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:844,height:390}]){
  report.viewports.push(viewport);const label=viewport.width+'x'+viewport.height;
  const context=await browser.newContext({viewport,locale:'ja-JP',timezoneId:'Asia/Tokyo',reducedMotion:'reduce'});
  await context.route('**/*',route=>{
   const url=route.request().url();if(url.startsWith(origin+'/'))return route.continue();
   report.externalRequests.push({viewport:label,url});return route.abort();
  });
  const page=await context.newPage();page.setDefaultTimeout(8000);
  page.on('pageerror',error=>report.pageErrors.push({viewport:label,error:String(error)}));
  page.on('response',response=>{if(response.status()>=400)report.resourceErrors.push({viewport:label,url:response.url(),status:response.status(),type:response.request().resourceType()});});
  page.on('requestfailed',request=>report.resourceErrors.push({viewport:label,url:request.url(),failure:request.failure()?.errorText,type:request.resourceType()}));
  try{
   await loaded(page);
   await check(label+' zero remaining, ended labels, details available',()=>checkRemaining(page,0));
   await check(label+' gate geometry',()=>modalGeometry(page));
   if(viewport.width===390)await page.screenshot({path:path.join(OUT,'gate-zero-390.png')});
   await check(label+' end of gate scroll is reachable',()=>bottomReachable(page,'.boss-gate-modal-v2 [data-boss-gate-panel="endgame"]','.endgame-gate-entry:last-child [data-endgame-detail]'));
   for(const [index,method] of ['primary','x','escape'].entries()){
    await openDetail(page,5+index);
    await check(label+' dossier geometry '+method,()=>modalGeometry(page));
    if(viewport.width===390&&index===0)await page.screenshot({path:path.join(OUT,'dossier-390.png')});
    await check(label+' detail return preserves DOM, scroll and focus '+method,()=>closeDetail(page,method));
    await check(label+' zero quota unchanged after '+method,()=>checkRemaining(page,0));
   }
   await check(label+' tabs still respond after details',async()=>{
    await page.locator('[data-boss-gate-tab="floor"]').click();
    assert.equal(await page.locator('[data-boss-gate-panel="floor"]').isVisible(),true);
    assert.equal(await page.locator('[data-boss-gate-panel="endgame"]').isVisible(),false);
    await page.locator('[data-boss-gate-tab="endgame"]').click();await checkRemaining(page,0);
   });
   await openDetail(page,1);await page.evaluate(()=>window.__fixture.setTime('2026-12-09T15:00:00.000Z'));
   await check(label+' JST midnight return restores 3 attempts without rebuilding gate',async()=>{await closeDetail(page,'primary');await checkRemaining(page,3);});
   await loaded(page,'one');await checkRemaining(page,1);
   await openDetail(page,2);await closeDetail(page,'x');
   await check(label+' details consume no attempts and challenge has one handler',async()=>{
    await checkRemaining(page,1);
    assert.equal(await page.evaluate(()=>window.__fixture.status().dailyAttempts),2);
    const button=page.locator('[data-endgame-challenge]').first(),id=await button.getAttribute('data-endgame-challenge');
    await button.click();
    const stats=await page.evaluate(()=>window.__fixture.stats);
    assert.deepEqual(stats.challenges,[{id,options:{returnScreen:'home',manual:true}}]);
    assert.equal(stats.saves,0);assert.equal(await page.locator('.boss-gate-modal-v2').count(),0);
   });
   await loaded(page);await page.evaluate(()=>window.__fixture.showNotices());await frames(page);
   await check(label+' current notice count, archived absent and three current guides',async()=>{
    const data=await page.evaluate(()=>({ids:[...document.querySelectorAll('[data-notice-id]')].map(el=>el.dataset.noticeId),archived:window.__fixture.archivedIds,
     all:document.querySelector('[data-notice-filter="all"] small').textContent,updates:document.querySelector('[data-notice-filter="update"] small').textContent,
     gift:document.querySelectorAll('.daily-gift').length}));
    assert.deepEqual(data.ids,['build628-endgame-attempt-display','tutorial-guide','codex-guide']);
    assert.ok(data.ids.every(id=>!data.archived.includes(id)));assert.equal(data.all,'4');assert.equal(data.updates,'3');assert.equal(data.gift,1);
   });
   await check(label+' notice geometry',()=>modalGeometry(page));
   if(viewport.width===390)await page.screenshot({path:path.join(OUT,'notices-390.png')});
   await check(label+' live server notice remains conditional',async()=>{
    await page.evaluate(()=>window.__fixture.showNotices(true));
    assert.equal(await page.locator('[data-notice-id="server-maintenance-live"]').count(),1);
    assert.equal(await page.locator('[data-notice-filter="maintenance"] small').textContent(),'1');
    await page.locator('[data-notice-filter="maintenance"]').click();
    assert.equal(await page.locator('[data-notice-id="server-maintenance-live"]').isVisible(),true);
    await page.locator('[data-modal-primary]').click();assert.equal(await page.locator('.game-modal').count(),0);
   });
  }catch(error){report.failures.push({viewport:label,error:error.stack||String(error)});await page.screenshot({path:path.join(OUT,'failure-'+label+'.png')}).catch(()=>{});}
  await context.close();
 }
 assert.equal(report.pageErrors.length,0,'Browser page errors: '+JSON.stringify(report.pageErrors));
 assert.equal(report.resourceErrors.length,0,'CSS/image/resource failures: '+JSON.stringify(report.resourceErrors));
 assert.equal(report.externalRequests.length,0,'External fixture requests: '+JSON.stringify(report.externalRequests));
 assert.equal(report.failures.length,0,'Viewport checks failed');
}catch(error){report.failures.push({error:error.stack||String(error)});process.exitCode=1;}
finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve));
 fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({checks:report.checks.length,failures:report.failures.length,pageErrors:report.pageErrors.length,resourceErrors:report.resourceErrors.length,output:OUT}));
}

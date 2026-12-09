import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

// A presentation fixture only. No application boot, real save, service worker,
// account, external API, or production random reward calculation is started.
const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const OUT=path.join(ROOT,'artifacts/build627-browser');
fs.mkdirSync(OUT,{recursive:true});
const read=name=>fs.readFileSync(path.join(ROOT,name),'utf8');
function between(source,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,'Missing production source boundary: '+start);
 return source.slice(a,b);
}
const main=read('src/main.js');
const shopSource=read('src/ui/screens/ShopScreen.js');
const shop=shopSource.slice(shopSource.indexOf('function marketStatus(')).replace(/export function /g,'function ');
assert.ok(shopSource.includes('function marketStatus(')&&shop.includes('function ShopScreen('));
const modal=read('src/ui/components/Modal.js').replace(/export function /g,'function ');
const constants=between(read('src/core/SecretRoomSystem.js'),'export const SECRET_ROOM_CHANCE','const MARKET_RARITIES=').replace(/export const /g,'const ');
const icons=between(main,'const UI_EMOJI_ICONS=new Map([','function escapeAttribute(');
const closeHelpers=between(main,'function topModal()','function bindTapAnywhereClose(');
const casino=between(main,'function leaveSecretRoom()','function openSecretRoomInn()');
const stylesheetLinks=[...read('index.html').matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map(m=>m[0]);
assert.ok(stylesheetLinks.some(link=>link.includes('build627-secret-room.css')));
assert.ok(stylesheetLinks.some(link=>link.includes('build627-casino.css')));

const prelude=String.raw`
const app=document.getElementById('app');
const fixtureCase=new URL(location.href).searchParams.get('case')||'normal';
const longCase=fixtureCase==='long';
const fakeStats={saves:0,spins:0,navigation:null,toasts:[]};
const large=Number.MAX_SAFE_INTEGER;
const history=longCase?Array.from({length:20},(_,index)=>({
 multiplier:index%3===0?0:index%3===1?1:999,
 net:index%3===0?-large:index%3===1?0:large,
 bet:large,payout:large,digits:[9,9,9],crystalCost:0
})):[];
const fixtureRoom=fixtureCase==='empty'?null:{floor:24,rested:longCase,
 offers:Array.from({length:6},()=>({sold:false})),recoveryPurchased:{},
 casino:{entryPaid:longCase,lastBet:1000,spins:longCase?987654321:0,wins:longCase?123456789:0,
 netGold:longCase?-large:0,bestMultiplier:longCase?999:0,history,
 lastResult:longCase?{multiplier:999,payout:large,net:large,bet:large,digits:[9,9,9],crystalCost:0}:null}
};
const save={state:{player:{gold:fixtureCase==='disabled'?0:longCase?large:884632,
 crystals:fixtureCase==='disabled'?0:200}},save(){fakeStats.saves++;return true;}};
let onlineSecretRoomContext=null;
const onlinePartyController=null;
let screen='shop';
const premiumCrystalCost=value=>value*10; // Fixed fixture currency input, not an economy test.
const activeSecretRoom=()=>fixtureRoom;
const casinoBetLimit=()=>longCase?large:100000;
const exploreAutoActive=()=>false;
function runSecretRoomAuto(){throw new Error('Auto exploration must not run in this fixture');}
function go(next){fakeStats.navigation=next;}
function showToast(message){fakeStats.toasts.push(message);}
function openSecretRoomInn(){fakeStats.navigation='inn';}
function openDarkMarket(){fakeStats.navigation='market';}
function attributeVisual(){throw new Error('Unexpected attribute icon in this fixture');}
function spinSecretRoomCasino(state,bet){
 fakeStats.spins++;
 const room=fixtureRoom.casino;
 const crystalCost=room.entryPaid?0:100;
 if(!(bet>0)||bet>state.player.gold||state.player.crystals<crystalCost)return {ok:false,message:'Fixture funds unavailable'};
 const result={ok:true,multiplier:2,digits:[0,0,2],bet,payout:bet*2,net:bet,crystalCost};
 state.player.gold+=bet;state.player.crystals-=crystalCost;
 room.entryPaid=true;room.lastBet=bet;room.lastResult=result;room.spins++;room.wins++;
 room.netGold+=bet;room.bestMultiplier=Math.max(room.bestMultiplier,2);room.history.push(result);
 return result;
}
Object.defineProperty(window,'localStorage',{get(){throw new Error('Persistent storage is forbidden in this fixture');}});
window.fetch=()=>{throw new Error('Application fetch is forbidden in this fixture');};
window.WebSocket=class{constructor(){throw new Error('WebSocket is forbidden in this fixture');}};
`;
const epilogue=String.raw`
function render(){app.innerHTML=ShopScreen(save.state);bindShop();pixelizeUiEmoji(app);}
window.__fixture={stats:fakeStats,state:save.state,room:fixtureRoom,render};
render();
window.__fixture.ready=true;
`;
const fixtureScript=[prelude,constants,modal,shop,icons,closeHelpers,casino,epilogue].join('\n');
new vm.Script(fixtureScript,{filename:'Build627 isolated production UI fixture'});
const fixtureHtml='<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/"><title>Build627 isolated visual fixture</title>'+stylesheetLinks.join('\n')+'</head><body><div id="app"></div><script>'+fixtureScript.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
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
const report={engine:'Chromium',productionStylesheets:stylesheetLinks.length,fixture:'Production shop/modal/casino/emoji functions; synthetic state and deterministic spin; no localStorage or external application connections',viewports:[],checks:[],scrollRestorations:[],failures:[],pageErrors:[],resourceErrors:[],externalRequests:[]};
let browser;
async function frames(page){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
async function check(name,fn){await fn();report.checks.push(name);}
async function loaded(page,kind='normal'){
 await page.goto(origin+'/?case='+kind,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.__fixture?.ready);
 await page.evaluate(()=>document.fonts.ready);
 await frames(page);
}
async function shopGeometry(page){
 const data=await page.evaluate(()=>{
  const p=document.querySelector('.secret-room-screen>.page'),r=p.getBoundingClientRect();
  const targets=[...p.querySelectorAll('.spread,.secret-room-wallet,.secret-room-grid>button,.secret-room-note,.panel.empty')];
  return {width:p.clientWidth,scrollWidth:p.scrollWidth,viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,
   overflow:targets.filter(el=>{const t=el.getBoundingClientRect();return t.left<r.left-1||t.right>r.right+1;}).map(el=>el.className)};
 });
 assert.ok(data.scrollWidth<=data.width+1,JSON.stringify(data));
 assert.ok(data.documentWidth<=data.viewport+1,JSON.stringify(data));
 assert.deepEqual(data.overflow,[]);
}
async function casinoGeometry(page){
 const data=await page.evaluate(()=>{
  const body=document.querySelector('.casino-modal-v2 .game-modal-body'),card=body.parentElement,r=body.getBoundingClientRect();
  const targets=[...body.querySelectorAll('.casino-panel,.casino-panel>*')];
  const rect=el=>{const t=el.getBoundingClientRect();return {left:t.left,right:t.right,top:t.top,bottom:t.bottom,width:t.width,height:t.height};};
  return {width:body.clientWidth,scrollWidth:body.scrollWidth,card:rect(card),viewport:{width:innerWidth,height:innerHeight},
   close:rect(card.querySelector('[data-modal-dismiss]')),back:rect(card.querySelector('[data-modal-primary]')),
   overflow:targets.filter(el=>{const t=el.getBoundingClientRect();return t.left<r.left-1||t.right>r.right+1;}).map(el=>el.className),
   inputFont:parseFloat(getComputedStyle(body.querySelector('#casinoBet')).fontSize)};
 });
 assert.ok(data.scrollWidth<=data.width+1,JSON.stringify(data));
 assert.deepEqual(data.overflow,[]);
 for(const rect of [data.card,data.close,data.back]){
  assert.ok(rect.left>=-1&&rect.right<=data.viewport.width+1,JSON.stringify(data));
  assert.ok(rect.top>=-1&&rect.bottom<=data.viewport.height+1,JSON.stringify(data));
 }
 assert.ok(data.close.width>=43&&data.close.height>=43,JSON.stringify(data));
 assert.ok(data.inputFont>=16,JSON.stringify(data));
}
async function bottomReachable(page,selector,target){
 const data=await page.evaluate(({selector,target})=>{
  const scroller=document.querySelector(selector);scroller.scrollTop=scroller.scrollHeight;
  const end=document.querySelector(target),r=scroller.getBoundingClientRect(),t=end.getBoundingClientRect();
  return {max:scroller.scrollHeight-scroller.clientHeight,top:scroller.scrollTop,endBottom:t.bottom,viewportBottom:r.bottom,endTop:t.top,viewportTop:r.top};
 },{selector,target});
 assert.ok(Math.abs(data.max-data.top)<=2,JSON.stringify(data));
 assert.ok(data.endBottom<=data.viewportBottom+2&&data.endBottom>=data.viewportTop,JSON.stringify(data));
}
async function openCasino(page){
 await page.locator('[data-shop-menu="casino"]').scrollIntoViewIfNeeded();
 const before=await page.locator('.secret-room-screen>.page').evaluate(el=>el.scrollTop);
 await page.locator('[data-shop-menu="casino"]').click();
 await page.locator('.casino-modal-v2').waitFor();
 await frames(page);return before;
}
async function closed(page,before){
 await page.locator('.casino-modal-v2').waitFor({state:'detached'});await frames(page);
 const after=await page.evaluate(()=>{
  const scroller=document.querySelector('.secret-room-screen>.page');
  return {scroll:scroller.scrollTop,maxScroll:Math.max(0,scroller.scrollHeight-scroller.clientHeight),
   scrollHeight:scroller.scrollHeight,clientHeight:scroller.clientHeight,
   viewport:{width:innerWidth,height:innerHeight},spins:__fixture.stats.spins,
   focused:document.activeElement?.dataset.shopMenu};
 });
 // A completed spin can replace a two-line entry description with a shorter
 // summary. Restoration is then bounded by the new page's legal scroll range.
 const expected=Math.min(Math.max(0,before),after.maxScroll);
 const restoration={requested:before,expected,clamped:expected!==before,...after};
 report.scrollRestorations.push(restoration);
 assert.ok(Math.abs(expected-after.scroll)<=2,JSON.stringify(restoration));
 assert.equal(after.focused,'casino');
}
try{
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:844,height:390}]){
  const label=viewport.width+'x'+viewport.height;
  const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP'});
  const page=await context.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',error=>report.pageErrors.push({viewport:label,error:String(error)}));
  page.on('response',response=>{if(response.status()>=400)report.resourceErrors.push({viewport:label,status:response.status(),url:response.url()});});
  await context.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();report.externalRequests.push(route.request().url());return route.abort();});
  report.viewports.push(viewport);
  try{
   await loaded(page);
   await check(label+' shop horizontal fit',()=>shopGeometry(page));
   if(viewport.width===390)await page.screenshot({path:path.join(OUT,'shop-390.png')});
   await check(label+' shop note reachable',()=>bottomReachable(page,'.secret-room-screen>.page','.secret-room-note'));
   const before=await openCasino(page);
   await check(label+' casino fit and close controls',()=>casinoGeometry(page));
   if(viewport.width===390)await page.screenshot({path:path.join(OUT,'casino-390-top.png')});
   await check(label+' casino history reachable',()=>bottomReachable(page,'.casino-modal-v2 .game-modal-body','.casino-history'));
   await check(label+' real BET presets and speed handler',async()=>{
    await page.locator('[data-casino-bet="1000"]').click();assert.equal(await page.locator('#casinoBet').inputValue(),'1000');
    await page.locator('[data-casino-bet="10pct"]').click();assert.equal(await page.locator('#casinoBet').inputValue(),'10000');
    await page.locator('#casinoBet').fill('1234');await page.locator('#casinoSpeed').click();
    assert.equal(await page.locator('#casinoBet').inputValue(),'1234');assert.match(await page.locator('#casinoSpeed').innerText(),/高速/);
    await page.locator('#casinoSpeed').click();assert.match(await page.locator('#casinoSpeed').innerText(),/通常/);
   });
   if(viewport.width===390){await page.locator('#casinoBet').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(OUT,'casino-390-controls.png')});}
   await check(label+' real return restores shop focus and scroll',async()=>{await page.locator('[data-modal-primary]').click();await closed(page,before);});
   const busyBefore=await openCasino(page);
   await check(label+' busy spin permits X without duplicate settlement',async()=>{
    await page.locator('#casinoBet').fill('50');await page.locator('#spinCasino').click();
    assert.equal(await page.locator('.casino-modal-v2').getAttribute('aria-busy'),'true');
    assert.equal(await page.locator('#spinCasino').isDisabled(),true);
    assert.equal(await page.locator('[data-modal-primary]').isEnabled(),true);
    assert.equal(await page.locator('[data-modal-dismiss]').isEnabled(),true);
    await page.locator('[data-modal-dismiss]').click();await closed(page,busyBefore);
    await page.waitForTimeout(1450);assert.equal(await page.locator('.casino-modal-v2').count(),0);
    assert.deepEqual(await page.evaluate(()=>({saves:__fixture.stats.saves,spins:__fixture.stats.spins})),{saves:1,spins:1});
   });
   await check(label+' leave route handler',async()=>{await page.locator('#leaveShop').click();assert.equal(await page.evaluate(()=>__fixture.stats.navigation),'explore');});
   await loaded(page,'long');
   await check(label+' long shop amounts fit',()=>shopGeometry(page));
   await check(label+' long shop note reachable',()=>bottomReachable(page,'.secret-room-screen>.page','.secret-room-note'));
   await openCasino(page);
   await check(label+' long casino amounts fit',()=>casinoGeometry(page));
   await check(label+' full history and last row reachable',async()=>{
    await bottomReachable(page,'.casino-modal-v2 .game-modal-body','.casino-history');
    await bottomReachable(page,'.casino-history-list','.casino-history-row:last-child');
    const overflow=await page.locator('.casino-history-list').evaluate(el=>el.scrollWidth-el.clientWidth);assert.ok(overflow<=1,String(overflow));
   });
   if(viewport.width===390)await page.screenshot({path:path.join(OUT,'casino-390-long-history.png')});
   if(viewport.width===390){
    await loaded(page,'disabled');await openCasino(page);
    await check(label+' insufficient funds keeps exits available',async()=>{
     assert.equal(await page.locator('#spinCasino').isDisabled(),true);assert.equal(await page.locator('#casinoBet').isDisabled(),true);
     assert.equal(await page.locator('[data-modal-primary]').isEnabled(),true);assert.equal(await page.locator('[data-modal-dismiss]').isEnabled(),true);
     await casinoGeometry(page);await page.locator('[data-modal-primary]').click();assert.equal(await page.locator('.casino-modal-v2').count(),0);
    });
   }
   if(viewport.width===320){await loaded(page,'empty');await check(label+' missing-room fallback fit',()=>shopGeometry(page));assert.equal(await page.locator('#leaveShop').isVisible(),true);}
  }catch(error){
   report.failures.push({viewport:label,error:String(error),stack:error.stack});
   await page.screenshot({path:path.join(OUT,'failure-'+label+'.png')}).catch(()=>{});
  }finally{await context.close();}
 }
 const relevantErrors=report.resourceErrors.filter(row=>/\.css(?:\?|$)|assets\/ui\/build437\/|assets\/ui\/home-ui-icons/.test(row.url));
 if(report.pageErrors.length)report.failures.push({error:'Browser JavaScript errors',details:report.pageErrors});
 if(relevantErrors.length)report.failures.push({error:'Required stylesheet or decoration assets unavailable',details:relevantErrors});
 if(report.externalRequests.length)report.failures.push({error:'Unexpected external resource requests were blocked',details:[...new Set(report.externalRequests)]});
}catch(error){report.failures.push({error:String(error),stack:error.stack});}
finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve));
 report.passed=report.failures.length===0;
 fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({passed:report.passed,checks:report.checks.length,failures:report.failures,output:OUT},null,2));
 if(!report.passed)process.exitCode=1;
}

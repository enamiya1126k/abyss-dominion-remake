import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {pathToFileURL} from 'node:url';
import {ROOT,HERO_NAMES,HERO_QUOTES,heroBattle,loadProduction,renderBattle,productionStylesheets} from './fixture.mjs';

const OUT=process.env.BUILD629_BROWSER_OUTPUT??path.join(ROOT,'artifacts/build629-browser');
await fs.mkdir(OUT,{recursive:true});
let playwright;
try{playwright=await import('playwright');}
catch{playwright=await import(pathToFileURL(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES??'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright/index.mjs')).href);}
const api=await loadProduction(),links=await productionStylesheets();
const report={engine:'Chromium',productionStylesheets:links.length,fixture:'Actual production BattleScreen, campaign hero header, sprite/catalog resolver, icons and all CSS in index order. Fixed in-memory battle model. No game boot, persistent save, gameplay action or external connection.',viewports:[],checks:[],geometry:[],portraits:[],failures:[],pageErrors:[],resourceErrors:[],externalRequests:[]};
const mime={'.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
function fixturePage(url){
 const hero=url.searchParams.get('hero')??'myth_rion',variant=url.searchParams.get('variant')??'normal';
 const quote=variant==='authored'?'「ディフィカルト。でも、難しい方がおもしろいやろ。」':variant==='long'?'「'+('情報も勝ち筋も、ここでまとめて回収するよ。').repeat(12)+' / 勝利への計画ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789」':variant==='injection'?'「<img src=x onerror="window.headerInjection=1"> & <script>window.headerInjection=2</script>」':'「'+HERO_QUOTES[hero]+'」';
 const battle=heroBattle(hero,{specialSubtitle:quote+' / 与えた傷は永久保存',turn:variant==='large-round'?1000000:1,escapePending:variant==='pending',auto:variant==='auto'});
 const meta={hero,quote,variant};
 return'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Build629 isolated battle header verification</title>'+links.map(x=>x.html).join('\n')+'</head><body><div id="app" class="battle-active">'+renderBattle(api,battle)+'</div><script>'+String.raw`
 Object.defineProperty(window,'localStorage',{get(){throw Error('Persistent storage forbidden in UI fixture');}});
 Object.defineProperty(window,'sessionStorage',{get(){throw Error('Persistent storage forbidden in UI fixture');}});
 window.fetch=()=>{throw Error('Application fetch forbidden in UI fixture');};
 window.WebSocket=class{constructor(){throw Error('WebSocket forbidden in UI fixture');}};
 window.__fixture={clicks:{},meta:`+JSON.stringify(meta).replaceAll('<','\u003c')+String.raw`};
 for(const id of ['toggleBattleAuto','battleSpeed','escapeBattle'])document.getElementById(id)?.addEventListener('click',()=>{window.__fixture.clicks[id]=(window.__fixture.clicks[id]??0)+1;});
 window.__fixture.ready=true;
 `+'</script></body></html>';
}
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://fixture.local');
  if(url.pathname==='/'){res.writeHead(200,{'content-type':'text/html;charset=utf-8'});res.end(fixturePage(url));return;}
  if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const full=path.resolve(ROOT,'.'+decodeURIComponent(url.pathname));
  if(!full.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
  const content=await fs.readFile(full);res.writeHead(200,{'content-type':mime[path.extname(full)]??'application/octet-stream'});res.end(content);
 }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
const frames=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const check=async(label,fn)=>{await fn();report.checks.push(label);};
async function loaded(page,hero='myth_rion',variant='normal'){
 await page.goto(origin+'/?hero='+hero+'&variant='+variant,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.__fixture?.ready);await page.evaluate(()=>document.fonts.ready);await frames(page);
}
async function geometry(page,label){
 const data=await page.locator('.campaign-hero-header629').evaluate(header=>{
  const rect=el=>{const r=el.getBoundingClientRect();return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const buttons=[...header.querySelectorAll('button')].map(el=>({id:el.id,disabled:el.disabled,rect:rect(el)}));
  const quote=header.querySelector('.campaign-hero-header629__quote'),portrait=header.querySelector('.campaign-hero-header629__portrait img');
  return{viewport:{width:innerWidth,height:innerHeight},header:rect(header),scrollWidth:header.scrollWidth,clientWidth:header.clientWidth,
   documentWidth:document.documentElement.scrollWidth,buttons,quote:quote?{rect:rect(quote),width:quote.clientWidth,scrollWidth:quote.scrollWidth,height:quote.clientHeight,scrollHeight:quote.scrollHeight,text:quote.textContent,overflowY:getComputedStyle(quote).overflowY,lineClamp:getComputedStyle(quote).webkitLineClamp}:null,
   portrait:portrait?{rect:rect(portrait),src:portrait.getAttribute('src'),currentSrc:portrait.currentSrc,complete:portrait.complete,width:portrait.naturalWidth,height:portrait.naturalHeight}:null};
 });
 report.geometry.push({label,...data});
 assert.ok(data.scrollWidth<=data.clientWidth+1,JSON.stringify(data));
 assert.ok(data.documentWidth<=data.viewport.width+1,JSON.stringify(data));
 assert.ok(data.header.left>=-1&&data.header.right<=data.viewport.width+1,JSON.stringify(data));
 assert.ok(data.quote&&data.quote.scrollWidth<=data.quote.width+1,JSON.stringify(data));
 assert.ok(!data.quote.lineClamp||data.quote.lineClamp==='none','Speech must not be line-clamped');
 for(const b of data.buttons){assert.ok(b.rect.width>=43&&b.rect.height>=43,JSON.stringify(b));assert.ok(b.rect.left>=data.header.left-1&&b.rect.right<=data.header.right+1,JSON.stringify(b));}
 assert.ok(data.portrait?.complete&&data.portrait.width>0&&data.portrait.height>0,JSON.stringify(data.portrait));
 report.portraits.push({label,...data.portrait});
 return data;
}
async function controlReachable(page,id){
 const button=page.locator('#'+id);await button.scrollIntoViewIfNeeded();await frames(page);
 const d=await button.evaluate(el=>{
  const r=el.getBoundingClientRect();let top=0,bottom=innerHeight,left=0,right=innerWidth;
  for(let a=el.parentElement;a;a=a.parentElement){const c=getComputedStyle(a),b=a.getBoundingClientRect();
   if(/^(auto|scroll|hidden|clip|overlay)$/.test(c.overflowY)){top=Math.max(top,b.top+a.clientTop);bottom=Math.min(bottom,b.top+a.clientTop+a.clientHeight);}
   if(/^(auto|scroll|hidden|clip|overlay)$/.test(c.overflowX)){left=Math.max(left,b.left+a.clientLeft);right=Math.min(right,b.left+a.clientLeft+a.clientWidth);}
  }
  const hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
  return{top:r.top,bottom:r.bottom,left:r.left,right:r.right,visibleTop:top,visibleBottom:bottom,visibleLeft:left,visibleRight:right,hit:hit===el||el.contains(hit)};
 });
 assert.ok(d.top>=d.visibleTop-2&&d.bottom<=d.visibleBottom+2&&d.left>=d.visibleLeft-2&&d.right<=d.visibleRight+2&&d.hit,id+':'+JSON.stringify(d));
}
async function fullQuoteReachable(page){
 const quote=page.locator('.campaign-hero-header629__quote');
 const d=await quote.evaluate(el=>{
  for(let a=el;a&&a!==document.body;a=a.parentElement)if(/^(auto|scroll)$/.test(getComputedStyle(a).overflowY))a.scrollTop=a.scrollHeight;
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let last=null;while(walker.nextNode())if(walker.currentNode.textContent.length)last=walker.currentNode;
  const range=document.createRange();range.setStart(last,last.length-1);range.setEnd(last,last.length);const r=range.getBoundingClientRect();
  let top=0,bottom=innerHeight;
  for(let a=el;a;a=a.parentElement)if(/^(auto|scroll|hidden|clip|overlay)$/.test(getComputedStyle(a).overflowY)){const b=a.getBoundingClientRect();top=Math.max(top,b.top+a.clientTop);bottom=Math.min(bottom,b.top+a.clientTop+a.clientHeight);}
  return{endTop:r.top,endBottom:r.bottom,top,bottom,text:el.textContent,expected:window.__fixture.meta.quote};
 });
 assert.equal(d.text,d.expected);assert.ok(d.endTop>=d.top-2&&d.endBottom<=d.bottom+2,JSON.stringify(d));
}
try{
 let executablePath=process.env.BUILD629_CHROMIUM;
 if(!executablePath){try{await fs.access('/usr/lib/chromium/chromium');executablePath='/usr/lib/chromium/chromium';}catch{}}
 browser=await playwright.chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:844,height:390}]){
  const label=viewport.width+'x'+viewport.height;report.viewports.push(viewport);
  const context=await browser.newContext({viewport,locale:'ja-JP',timezoneId:'Asia/Tokyo',reducedMotion:'reduce',hasTouch:true});
  await context.route('**/*',route=>{const url=route.request().url();if(url.startsWith(origin+'/'))return route.continue();report.externalRequests.push({label,url});return route.abort();});
  const page=await context.newPage();page.setDefaultTimeout(8000);
  page.on('pageerror',error=>report.pageErrors.push({label,error:String(error)}));
  page.on('response',response=>{if(response.status()>=400)report.resourceErrors.push({label,url:response.url(),status:response.status()});});
  page.on('requestfailed',request=>report.resourceErrors.push({label,url:request.url(),failure:request.failure()?.errorText}));
  try{
   for(const [hero,name]of Object.entries(HERO_NAMES)){
    await loaded(page,hero);
    await check(label+' '+hero+' actual portrait, complete speech and header geometry',async()=>{
     const d=await geometry(page,label+' '+hero);assert.ok(d.portrait.src.includes('/'+hero+'/idle1.png'));
     assert.equal(await page.locator('.campaign-hero-header629').getAttribute('data-campaign-hero629'),hero);
     assert.ok((await page.locator('.campaign-hero-header629').textContent()).includes(name));
     assert.equal(await page.locator('.campaign-hero-header629__quote').textContent(),'「'+HERO_QUOTES[hero]+'」');
     assert.equal(await page.locator('.special-battle-strip.campaignHero').count(),0);
     await fullQuoteReachable(page);
    });
    await check(label+' '+hero+' three controls are touch reachable and run once',async()=>{
     for(const id of ['toggleBattleAuto','battleSpeed','escapeBattle']){await controlReachable(page,id);await page.locator('#'+id).tap();}
     assert.deepEqual(await page.evaluate(()=>window.__fixture.clicks),{toggleBattleAuto:1,battleSpeed:1,escapeBattle:1});
    });
    if(viewport.width===390){await page.locator('.battle-screen').evaluate(el=>{el.scrollTop=0;});await page.screenshot({path:path.join(OUT,'hero-'+hero+'-390.png')});}
   }
   await loaded(page);
   await check(label+' keyboard tab order and activation keep auto/speed/retreat semantics',async()=>{
    await page.locator('#toggleBattleAuto').focus();await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'battleSpeed');await page.keyboard.press('Space');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'escapeBattle');await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(()=>window.__fixture.clicks),{toggleBattleAuto:1,battleSpeed:1,escapeBattle:1});
   });
   await loaded(page,'myth_rion','pending');
   await check(label+' pending retreat stays disabled',async()=>{assert.equal(await page.locator('#escapeBattle').isDisabled(),true);assert.equal(await page.locator('#escapeBattle').textContent(),'撤退待ち');await geometry(page,label+' pending');});
   await loaded(page,'myth_rion','auto');
   await check(label+' auto enabled state stays announced',async()=>{assert.equal(await page.locator('#toggleBattleAuto').getAttribute('aria-pressed'),'true');assert.ok((await page.locator('#toggleBattleAuto').textContent()).includes('有効'));});
   await loaded(page,'myth_yori','authored');
   await check(label+' approved より quote remains verbatim and readable',async()=>{
    await geometry(page,label+' approved quote');await fullQuoteReachable(page);
    assert.equal(await page.locator('.campaign-hero-header629__quote').textContent(),'「ディフィカルト。でも、難しい方がおもしろいやろ。」');
   });
   if(viewport.width===390)await page.screenshot({path:path.join(OUT,'hero-myth_yori-cycle2-390.png')});
   for(const variant of ['long','large-round','injection']){
    await loaded(page,'myth_rion',variant);
    await check(label+' '+variant+' remains readable without overflow or injected nodes',async()=>{
     await geometry(page,label+' '+variant);await fullQuoteReachable(page);
     for(const id of ['toggleBattleAuto','battleSpeed','escapeBattle'])await controlReachable(page,id);
     assert.equal(await page.evaluate(()=>window.headerInjection),undefined);
     assert.equal(await page.locator('.campaign-hero-header629__quote img,.campaign-hero-header629__quote script').count(),0);
    });
    if(variant==='long'&&viewport.width===390)await page.screenshot({path:path.join(OUT,'hero-long-390.png')});
   }
   await loaded(page);
   await check(label+' 200 percent text enlargement retains complete quote and controls',async()=>{
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');await frames(page);await geometry(page,label+' enlarged text');await fullQuoteReachable(page);
    for(const id of ['toggleBattleAuto','battleSpeed','escapeBattle'])await controlReachable(page,id);
   });
  }catch(error){report.failures.push({viewport:label,error:error.stack??String(error)});await page.screenshot({path:path.join(OUT,'failure-'+label+'.png')}).catch(()=>{});}
  await context.close();
 }
 assert.equal(report.pageErrors.length,0,'Page errors: '+JSON.stringify(report.pageErrors));
 assert.equal(report.resourceErrors.length,0,'Resource errors: '+JSON.stringify(report.resourceErrors));
 assert.equal(report.externalRequests.length,0,'External requests: '+JSON.stringify(report.externalRequests));
 assert.equal(report.failures.length,0,'Viewport checks failed');
}catch(error){report.failures.push({error:error.stack??String(error)});process.exitCode=1;}
finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve));
 await fs.writeFile(path.join(OUT,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({checks:report.checks.length,failures:report.failures.length,pageErrors:report.pageErrors.length,resourceErrors:report.resourceErrors.length,output:OUT}));
}

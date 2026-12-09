import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
import {ROOT,heroBattle,loadProduction,productionStylesheets,FIXTURE_INVENTORY,FIXTURE_SETTINGS} from '../build629/fixture.mjs';

const OUT=process.env.BUILD630_BROWSER_OUTPUT??path.join(ROOT,'artifacts/build630-browser');
const FLOOR=55,VIEWPORTS=[{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:844,height:390}];
const api=await loadProduction(),links=await productionStylesheets();
const isFix=link=>/\/build630-lightning-background\.css(?:\?|$)/.test(link.href);
const beforeLinks=links.filter(link=>!isFix(link));
assert.equal(links.filter(isFix).length,1,'Production index must load the new stylesheet exactly once');
assert.ok(isFix(links.at(-1)),'The fix must retain its final position in production CSS order');

// Read the real campaign room profiles without importing the game, save or
// connection layer. Duplicate thunder/lightning aliases share one CSS theme.
const profilesModule=new vm.SourceTextModule(await fs.readFile(path.join(ROOT,'src/core/Campaign100System.js'),'utf8'));
await profilesModule.link(()=>{throw Error('Campaign profile fixture must not import runtime services');});
await profilesModule.evaluate();
const profiles=new Map(Object.values(profilesModule.namespace.CAMPAIGN_ROOM_PROFILES).map(profile=>[profile.battleTheme,profile]));
const themes=['lightning',...[...profiles.keys()].filter(theme=>theme!=='lightning')];

function ordinaryBattle(theme){
 const profile=profiles.get(theme);assert.ok(profile,'Unknown campaign background: '+theme);
 const party=heroBattle().party;
 const enemies=['goblin','skeleton'].map((speciesId,index)=>({
  id:'fixture-enemy-'+index,speciesId,name:['ゴブリン','スケルトン'][index],level:FLOOR,
  hp:1840,maxHp:2300,currentMp:65,maxMp:90,stats:{...party[index].stats},
  role:'attacker',boss:false,uncapturable:false,combatRarity:'SR',element:profile.combatAttribute,color:'#b8a47e',
 }));
 return{party,enemies,turn:1,turnQueue:[
  {id:party[0].id,type:'ally',name:party[0].name,spd:120},
  ...enemies.map(enemy=>({id:enemy.id,type:'enemy',name:enemy.name,spd:110})),
 ],queueIndex:0,specialBattle:false,auto:false,escapePending:false,battleTheme:theme,species:{},
 biomeBattle:{id:'campaign-section-'+profile.id,name:profile.name+'属性区画',primary:profile.combatAttribute,
  theme:profile.battleTheme,accent:'#9d89bf',favorable:[profile.combatAttribute],adverse:[],matchupOnly:true},
 };
}
const renderBattle=theme=>api.BattleScreen(ordinaryBattle(theme),FIXTURE_INVENTORY,FIXTURE_SETTINGS,FLOOR);
// Keep the escape literal in HTML source; raw </script> must never reach it.
const inlineJson=value=>JSON.stringify(value).replaceAll('<',String.raw`\u003c`);
function fixturePage(theme,version){
 assert.ok(version==='before'||version==='after');
 const css=version==='before'?beforeLinks:links;
 return'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Build630 isolated lightning background comparison</title>'+css.map(link=>link.html).join('\n')+'</head><body><div id="app" class="battle-active">'+renderBattle(theme)+'</div><script>'+String.raw`
 Object.defineProperty(window,'localStorage',{get(){throw Error('Persistent storage forbidden in UI fixture');}});
 Object.defineProperty(window,'sessionStorage',{get(){throw Error('Persistent storage forbidden in UI fixture');}});
 window.fetch=()=>{throw Error('Application fetch forbidden in UI fixture');};
 window.WebSocket=class{constructor(){throw Error('WebSocket forbidden in UI fixture');}};
 window.__fixture=`+inlineJson({floor:FLOOR,theme,version,ready:true})+';</script></body></html>';
}

// Commas within gradients and quoted URLs are not layer separators. CSSOM can
// return a shorter declaration list; CSS repeats it to cover the image layers.
function cssList(value){
 let depth=0,quote='',start=0;const items=[];
 for(let index=0;index<value.length;index++){
  const char=value[index];
  if(quote){if(char==='\\')index++;else if(char===quote)quote='';continue;}
  if(char==='"'||char==="'"){quote=char;continue;}
  if(char==='(')depth++;else if(char===')')depth--;
  else if(char===','&&depth===0){items.push(value.slice(start,index).trim());start=index+1;}
 }
 items.push(value.slice(start).trim());return items;
}
const effectiveLayers=(value,count)=>{const list=cssList(value);return Array.from({length:count},(_,index)=>list[index%list.length]);};

async function selfCheck(){
 assert.deepEqual(cssList('radial-gradient(circle at 50% 24%, red, transparent), linear-gradient(black, transparent), url("a,b.png")'),['radial-gradient(circle at 50% 24%, red, transparent)','linear-gradient(black, transparent)','url("a,b.png")']);
 assert.deepEqual(effectiveLayers('auto, cover',3),['auto','cover','auto']);
 assert.deepEqual(effectiveLayers('cover',3),['cover','cover','cover']);
 assert.deepEqual(effectiveLayers('0% 0%, 50% 50%',3),['0% 0%','50% 50%','0% 0%']);
 assert.deepEqual(effectiveLayers('no-repeat',3),['no-repeat','no-repeat','no-repeat']);
 assert.equal(inlineJson('</script>').includes('<'),false);
 await Promise.all(links.map(link=>fs.access(path.join(ROOT,new URL(link.href,'http://fixture.local').pathname))));
 for(const theme of themes){
  const before=fixturePage(theme,'before'),after=fixturePage(theme,'after'),markup=renderBattle(theme);
  assert.ok(markup.includes('battle-theme-'+theme));assert.ok(markup.includes('data-floor-band="2"'));
  assert.ok(markup.includes('55階・遭遇戦'));assert.ok(!markup.includes('campaign-hero-header629'));
  assert.ok(!/class="[^"]*\bspecial-battle\b/.test(markup));
  assert.equal(after.replace('\n'+links.find(isFix).html,'').replace('"version":"after"','"version":"before"'),before);
  for(const html of [before,after]){
   const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,1);
   new vm.Script(scripts[0][1]);
  }
  for(const match of markup.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g))await fs.access(path.join(ROOT,new URL(match[1],'http://fixture.local').pathname));
 }
 return{themes,viewports:VIEWPORTS,floor:FLOOR,beforeStylesheets:beforeLinks.length,afterStylesheets:links.length,fixture:'actual production BattleScreen; ordinary battle; fixed in-memory party and enemies'};
}
const fixtureProof=await selfCheck();
if(process.argv.includes('--self-check')){console.log(JSON.stringify(fixtureProof,null,2));process.exit(0);}

await fs.mkdir(OUT,{recursive:true});
const report={engine:'Chromium',...fixtureProof,fixture:fixtureProof.fixture+'; all production CSS in index order, with only Build630 CSS removed for before. No game boot, save, battle action or external connection.',checks:[],comparisons:[],screenshots:[],failures:[],pageErrors:[],resourceErrors:[],externalRequests:[]};
const mime={'.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://fixture.local');
  if(url.pathname==='/'){res.writeHead(200,{'content-type':'text/html;charset=utf-8'});res.end(fixturePage(url.searchParams.get('theme')??'lightning',url.searchParams.get('version')??'after'));return;}
  if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const full=path.resolve(ROOT,'.'+decodeURIComponent(url.pathname));
  if(!full.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
  const content=await fs.readFile(full);res.writeHead(200,{'content-type':mime[path.extname(full)]??'application/octet-stream'});res.end(content);
 }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const backgroundProperties=['background-image','background-size','background-position','background-repeat','background-color','background-origin','background-clip','background-attachment','background-blend-mode','filter','opacity','transform','z-index','inset'];
const geometrySelectors=['.battle-screen','.battle-header','.turn-order','.side-battle-arena','.battle-biome-badge','.battle-party','.enemy-party','.battle-command','#toggleBattleAuto','#battleSpeed','#escapeBattle','[data-battle-detail]','[data-enemy-target]','.side-unit-sprite','.side-unit-card','.battle-bar'];
const check=(label,fn)=>{fn();report.checks.push(label);};
async function snapshot(page,theme,version){
 await page.goto(origin+'/?theme='+theme+'&version='+version,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.__fixture?.ready);
 await page.evaluate(async()=>{
  await document.fonts.ready;
  await Promise.all([...document.images].map(image=>image.decode()));
  // Freeze at a deterministic point without replacing production CSS. Finish
  // finite entrance effects and pause continuous decorative motion at phase 0.
  for(const animation of document.getAnimations()){
   const timing=animation.effect?.getComputedTiming();animation.pause();
   animation.currentTime=Number.isFinite(timing?.endTime)?timing.endTime:0;
  }
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 });
 return page.evaluate(async({backgroundProperties,geometrySelectors})=>{
  const arena=document.querySelector('.side-battle-arena'),style=getComputedStyle(arena,'::before');
  const background=Object.fromEntries(backgroundProperties.map(property=>[property,style.getPropertyValue(property)]));
  const artwork=await Promise.all([...background['background-image'].matchAll(/url\("?([^"\)]+)"?\)/g)].map(async match=>{
   const image=new Image();image.src=match[1];await image.decode();return{src:image.src,width:image.naturalWidth,height:image.naturalHeight};
  }));
  const geometry=geometrySelectors.map(selector=>({selector,items:[...document.querySelectorAll(selector)].map(element=>{
   const rect=element.getBoundingClientRect();return{id:element.id,rect:Object.fromEntries(['x','y','width','height'].map(key=>[key,rect[key]]))};
  })}));
  return{meta:window.__fixture,stylesheets:[...document.querySelectorAll('link[rel="stylesheet"]')].map(link=>link.getAttribute('href')),background,artwork,geometry,
   documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,arenaText:arena.textContent,headerText:document.querySelector('.battle-header').textContent};
 },{backgroundProperties,geometrySelectors});
}
function equalGeometry(before,after){
 assert.equal(before.documentWidth,after.documentWidth,'Document width changed');
 for(let selectorIndex=0;selectorIndex<before.geometry.length;selectorIndex++){
  const oldGroup=before.geometry[selectorIndex],newGroup=after.geometry[selectorIndex];
  assert.equal(oldGroup.selector,newGroup.selector);assert.equal(oldGroup.items.length,newGroup.items.length,oldGroup.selector);
  assert.ok(oldGroup.items.length>0,'Missing geometry subject: '+oldGroup.selector);
  oldGroup.items.forEach((oldItem,index)=>{
   const newItem=newGroup.items[index];assert.equal(oldItem.id,newItem.id);
   for(const key of ['x','y','width','height'])assert.ok(Math.abs(oldItem.rect[key]-newItem.rect[key])<.1,oldGroup.selector+' '+oldItem.id+' '+key+': '+oldItem.rect[key]+' -> '+newItem.rect[key]);
  });
 }
 assert.equal(before.headerText,after.headerText);assert.equal(before.arenaText,after.arenaText);
}
async function screenshot(page,version){
 for(const [kind,capture]of [['full',file=>page.screenshot({path:file,fullPage:true})],['arena',file=>page.locator('.side-battle-arena').screenshot({path:file})]]){
  const filename='lightning-'+version+'-390-'+kind+'.png';await capture(path.join(OUT,filename));report.screenshots.push(filename);
 }
}
let browser;
try{
 let playwright;try{playwright=await import('playwright');}
 catch{playwright=await import(pathToFileURL(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES??'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright/index.mjs')).href);}
 let executablePath=process.env.BUILD630_CHROMIUM;
 if(!executablePath){try{await fs.access('/usr/lib/chromium/chromium');executablePath='/usr/lib/chromium/chromium';}catch{}}
 browser=await playwright.chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
 for(const viewport of VIEWPORTS){
  const label=viewport.width+'x'+viewport.height;
  const context=await browser.newContext({viewport,locale:'ja-JP',timezoneId:'Asia/Tokyo',reducedMotion:'reduce',hasTouch:true});
  await context.route('**/*',route=>{const url=route.request().url();if(url.startsWith(origin+'/'))return route.continue();report.externalRequests.push({label,url});return route.abort();});
  const page=await context.newPage();page.setDefaultTimeout(10000);
  page.on('pageerror',error=>report.pageErrors.push({label,url:page.url(),error:String(error)}));
  page.on('response',response=>{if(response.status()>=400)report.resourceErrors.push({label,url:response.url(),status:response.status()});});
  page.on('requestfailed',request=>report.resourceErrors.push({label,url:request.url(),failure:request.failure()?.errorText}));
  // The fix has no viewport-dependent rule. Other room themes need one
  // representative viewport; lightning itself is checked at all four sizes.
  for(const theme of viewport.width===390?themes:['lightning']){
   try{
    const before=await snapshot(page,theme,'before');if(theme==='lightning'&&viewport.width===390)await screenshot(page,'before');
    const after=await snapshot(page,theme,'after');if(theme==='lightning'&&viewport.width===390)await screenshot(page,'after');
    report.comparisons.push({viewport,label,theme,before,after});
    check(label+' '+theme+' exact production CSS order',()=>{
     assert.deepEqual(before.stylesheets,beforeLinks.map(link=>link.href));assert.deepEqual(after.stylesheets,links.map(link=>link.href));
    });
    check(label+' '+theme+' unchanged UI geometry and text',()=>equalGeometry(before,after));
    check(label+' '+theme+' live background artwork',()=>{
     assert.equal(before.artwork.length,1);assert.deepEqual(before.artwork,after.artwork);assert.ok(after.artwork[0].width>0&&after.artwork[0].height>0);
    });
    if(theme==='lightning'){
     const layerCount=cssList(after.background['background-image']).length;
     check(label+' lightning three image layers retained',()=>{
      assert.equal(layerCount,3);assert.equal(before.background['background-image'],after.background['background-image']);
      assert.ok(after.artwork[0].src.endsWith('/assets/ui/battle/boss-throne.png'));
     });
     check(label+' lightning before reproduces unfitted image layer',()=>{
      assert.match(effectiveLayers(before.background['background-size'],layerCount)[2],/^auto(?: auto)?$/);
      assert.equal(effectiveLayers(before.background['background-position'],layerCount)[2],'0% 0%');
      assert.match(effectiveLayers(before.background['background-repeat'],layerCount)[2],/^repeat(?: repeat)?$/);
     });
     check(label+' lightning all three layers cover, center, no-repeat',()=>{
      assert.deepEqual(effectiveLayers(after.background['background-size'],layerCount),['cover','cover','cover']);
      assert.deepEqual(effectiveLayers(after.background['background-position'],layerCount),['50% 50%','50% 50%','50% 50%']);
      assert.deepEqual(effectiveLayers(after.background['background-repeat'],layerCount),['no-repeat','no-repeat','no-repeat']);
     });
     check(label+' lightning other background properties unchanged',()=>{
      for(const property of backgroundProperties.filter(property=>!['background-size','background-position','background-repeat'].includes(property)))assert.equal(before.background[property],after.background[property],property);
     });
    }else check(label+' '+theme+' complete background properties unchanged',()=>assert.deepEqual(before.background,after.background));
   }catch(error){report.failures.push({viewport:label,theme,error:error.stack??String(error)});await page.screenshot({path:path.join(OUT,'failure-'+theme+'-'+label+'.png')}).catch(()=>{});}
  }
  await context.close();
 }
 check('No page errors',()=>assert.equal(report.pageErrors.length,0,JSON.stringify(report.pageErrors)));
 check('No missing or failed resources',()=>assert.equal(report.resourceErrors.length,0,JSON.stringify(report.resourceErrors)));
 check('No external requests',()=>assert.equal(report.externalRequests.length,0,JSON.stringify(report.externalRequests)));
 assert.equal(report.failures.length,0,'Background comparison failed');
}catch(error){report.failures.push({error:error.stack??String(error)});process.exitCode=1;}
finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve));
 await fs.writeFile(path.join(OUT,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({checks:report.checks.length,comparisons:report.comparisons.length,failures:report.failures.length,pageErrors:report.pageErrors.length,resourceErrors:report.resourceErrors.length,output:OUT}));
}

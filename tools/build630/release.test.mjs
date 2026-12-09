import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {NOTICE_DEFINITIONS} from '../../src/core/NoticeSystem.js';

const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const BASE='51aecc3d67fc88b70197b7765fefa193679485a5';
const VERSION='3.1.309-build630';
const SHEET='src/Styles/build630-lightning-background.css';
const read=path=>fs.readFileSync(new URL(path,new URL('../../',import.meta.url)),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:4*1024*1024});
// CI must fetch this exact commit before running the gate; do not use a moving ref.
const before=path=>git('show',BASE+':'+path);
const previousHtml=before('index.html'),html=read('index.html');
const mapPattern=/<script type="importmap">([\s\S]*?)<\/script>/;
const previousMap=previousHtml.match(mapPattern),currentMap=html.match(mapPattern);
const previousImports=JSON.parse(previousMap[1]).imports,imports=JSON.parse(currentMap[1]).imports;
const modules=['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/worldRaid/WorldRaidOfflineCache430.js','src/worldRaid/OfflineReadiness621.js'];

test('All gameplay, saves, main, BattleScreen, old CSS and existing artwork remain unchanged',()=>{
 const allowed=new Set([SHEET,...modules.filter(path=>path!=='src/main.js')]);
 const changed=git('diff','--name-only',BASE,'--','src','assets').trim().split('\n').filter(Boolean);
 assert.deepEqual(changed.filter(path=>!allowed.has(path)),[],'Only release metadata, notices and the added CSS may change');
});

test('The patch adds exactly three declarations scoped to the lightning arena background',()=>{
 const css=read(SHEET).replace(/\/\*[\s\S]*?\*\//g,'');
 assert.match(css,/^\s*\.side-battle-v2\.battle-theme-lightning \.side-battle-arena::before\s*\{[^{}]+\}\s*$/);
 const declarations=css.slice(css.indexOf('{')+1,css.lastIndexOf('}')).split(';').map(value=>value.trim()).filter(Boolean);
 assert.equal(declarations.length,3);
 assert.deepEqual(declarations.map(value=>value.split(':')[0].trim()).sort(),['background-position','background-repeat','background-size']);
});

test('Index retains all existing aliases, 316 stylesheet URLs and boot logic outside the release identities',()=>{
 const normalized={...imports};
 for(const path of modules){
  const base='./'+path,target=base+'?v='+VERSION;
  assert.equal(imports[base],target);assert.equal(imports[target],target);
  for(const key of Object.keys(previousImports))if(key.split('?')[0]===base)assert.equal(imports[key],target,key);
  for(const key of Object.keys(normalized))if(key.split('?')[0]===base){
   if(Object.hasOwn(previousImports,key))normalized[key]=previousImports[key];else delete normalized[key];
  }
 }
 assert.deepEqual(normalized,previousImports);
 const stylesheetUrls=source=>[...source.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(stylesheetUrls(previousHtml).length,316);
 assert.deepEqual(stylesheetUrls(html),[...stylesheetUrls(previousHtml),'./'+SHEET+'?v='+VERSION]);
 assert.match(html,/const ASSET_VERSION = "3\.1\.309";/);
 assert.match(html,/const ASSET_BUILD = "build630";/);
 assert.equal(html.match(/world-raid-offline630-sw\.js/g)?.length,2,'Both registration and worker takeover must target Build630');
 const restored=html.replace(currentMap[1],previousMap[1])
  .replace('\n<link rel="stylesheet" href="./'+SHEET+'?v='+VERSION+'">','')
  .replace('const ASSET_VERSION = "3.1.309";','const ASSET_VERSION = "3.1.308";')
  .replace('const ASSET_BUILD = "build630";','const ASSET_BUILD = "build629";')
  .replaceAll('world-raid-offline630-sw.js','world-raid-offline629-sw.js');
 assert.equal(restored,previousHtml);
});

test('Version, worker and offline preparation change only the exact release identifiers',()=>{
 assert.equal(read('src/core/config.js'),before('src/core/config.js').replace('APP_VERSION="3.1.308"','APP_VERSION="3.1.309"'));
 assert.equal(read('world-raid-offline630-sw.js'),before('world-raid-offline629-sw.js')
  .replaceAll('build629','build630').replaceAll('__offline-ready629','__offline-ready630')
  .replaceAll('build:629','build:630').replaceAll('record?.build===629','record?.build===630'));
 assert.equal(read('src/worldRaid/WorldRaidOfflineCache430.js'),before('src/worldRaid/WorldRaidOfflineCache430.js')
  .replace('const OFFLINE_BUILD622=629;','const OFFLINE_BUILD622=630;')
  .replaceAll('world-raid-offline629-','world-raid-offline630-').replaceAll('Build 629','Build 630'));
 assert.equal(read('src/worldRaid/OfflineReadiness621.js'),before('src/worldRaid/OfflineReadiness621.js').replaceAll('build:629','build:630'));
});

test('Offline manifest retains all 1174 entries and appends only the lightning correction stylesheet',()=>{
 const oldManifest=before('world-raid-offline629-assets.json'),previous=JSON.parse(oldManifest),assets=JSON.parse(read('world-raid-offline630-assets.json'));
 assert.equal(read('world-raid-offline629-assets.json'),oldManifest);
 assert.equal(previous.length,1174);assert.equal(assets.length,1175);
 assert.deepEqual(assets,[...previous,'./'+SHEET]);assert.equal(new Set(assets).size,assets.length);
});

test('The new notice is first and every previous notice, visibility rule and reward function is retained',()=>{
 const old=before('src/core/NoticeSystem.js'),current=read('src/core/NoticeSystem.js');
 const firstOldId=old.match(/\bid:"([^"]+)"/)[1],oldStart='\n {\n  id:"'+firstOldId+'",';
 assert.equal(NOTICE_DEFINITIONS[0].id,'build630-lightning-background');
 assert.equal(NOTICE_DEFINITIONS[1].id,firstOldId);
 assert.ok(current.indexOf(oldStart)>old.indexOf(oldStart));
 assert.equal(current.slice(current.indexOf(oldStart)),old.slice(old.indexOf(oldStart)));
});

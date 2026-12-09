import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {NOTICE_DEFINITIONS} from '../../src/core/NoticeSystem.js';

const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const BASE='5b2a51483b44d457ff3fcc19b5c0511fc37dd9a0';
const VERSION='3.1.310-build631';
const read=path=>fs.readFileSync(new URL(path,new URL('../../',import.meta.url)),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:8*1024*1024});
const before=path=>git('show',BASE+':'+path);
const oldModules=['src/main.js','src/battle/BattleRules.js','src/battle/EnemyAI.js','src/core/config.js','src/core/NoticeSystem.js','src/worldRaid/WorldRaidOfflineCache430.js','src/worldRaid/OfflineReadiness621.js'];
const newModules=['src/battle/CombatRules631.js','src/battle/OrdinaryEnemyTactics631.js','src/core/OrdinaryEnemyLoadout631.js'];
const modules=[...oldModules,...newModules];
const html=read('index.html'),previousHtml=before('index.html'),mapPattern=/<script type="importmap">([\s\S]*?)<\/script>/;
const previousMap=previousHtml.match(mapPattern),currentMap=html.match(mapPattern);
const previousImports=JSON.parse(previousMap[1]).imports,imports=JSON.parse(currentMap[1]).imports;

test('Runtime changes stay within ordinary battle logic and release integration; saves, rewards, assets and authored modes are retained',()=>{
 const allowed=new Set(modules);
 const changed=git('diff','--name-only',BASE,'--','src','assets').trim().split('\n').filter(Boolean);
 assert.deepEqual(changed.filter(path=>!allowed.has(path)),[]);
 for(const path of modules)execFileSync(process.execPath,['--check',path],{cwd:ROOT});
 const main=read('src/main.js');
 assert.match(main,/combatRules631/);
 assert.match(main,/enemy\.hiddenCapturePressure=.*equipped:Boolean\(prepared\.equipped\)/);
 const captureLine=source=>source.split('\n').find(line=>line.includes('const equipmentCaptureBonus='));
 assert.equal(captureLine(main),captureLine(before('src/main.js')));
 assert.match(main,/ordinaryEnemyDetail631\(enemy\)/);
});

test('Every old alias resolves to the new changed module and all unrelated import aliases and 317 stylesheets stay intact',()=>{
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
 const styles=source=>[...source.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(styles(html).length,317);assert.deepEqual(styles(html),styles(previousHtml));
 assert.match(html,/const ASSET_VERSION = "3\.1\.310";/);assert.match(html,/const ASSET_BUILD = "build631";/);
 assert.equal(html.match(/world-raid-offline631-sw\.js/g)?.length,2);
 const restored=html.replace(currentMap[1],previousMap[1])
  .replace('const ASSET_VERSION = "3.1.310";','const ASSET_VERSION = "3.1.309";')
  .replace('const ASSET_BUILD = "build631";','const ASSET_BUILD = "build630";')
  .replaceAll('world-raid-offline631-sw.js','world-raid-offline630-sw.js');
 assert.equal(restored,previousHtml);
});

test('Version, worker and offline preparation retain their behavior apart from release identities',()=>{
 assert.equal(read('src/core/config.js'),before('src/core/config.js').replace('APP_VERSION="3.1.309"','APP_VERSION="3.1.310"'));
 assert.equal(read('world-raid-offline631-sw.js'),before('world-raid-offline630-sw.js')
  .replaceAll('build630','build631').replaceAll('__offline-ready630','__offline-ready631')
  .replaceAll('build:630','build:631').replaceAll('record?.build===630','record?.build===631'));
 assert.equal(read('world-raid-offline630-sw.js'),before('world-raid-offline630-sw.js'));
 assert.equal(read('src/worldRaid/WorldRaidOfflineCache430.js'),before('src/worldRaid/WorldRaidOfflineCache430.js')
  .replace('const OFFLINE_BUILD622=630;','const OFFLINE_BUILD622=631;')
  .replaceAll('world-raid-offline630-','world-raid-offline631-').replaceAll('Build 630','Build 631'));
 assert.equal(read('src/worldRaid/OfflineReadiness621.js'),before('src/worldRaid/OfflineReadiness621.js').replaceAll('build:630','build:631'));
});

test('Offline manifest retains all 1175 entries and appends only the three battle modules',()=>{
 const old=before('world-raid-offline630-assets.json'),previous=JSON.parse(old),assets=JSON.parse(read('world-raid-offline631-assets.json'));
 assert.equal(read('world-raid-offline630-assets.json'),old);
 assert.equal(previous.length,1175);assert.equal(assets.length,1178);
 assert.deepEqual(assets,[...previous,'./src/battle/CombatRules631.js','./src/battle/OrdinaryEnemyTactics631.js','./src/core/OrdinaryEnemyLoadout631.js']);
 assert.equal(new Set(assets).size,assets.length);
});

test('The new balance notice is first and historical articles, visibility, read state and reward functions remain byte-identical',()=>{
 const old=before('src/core/NoticeSystem.js'),current=read('src/core/NoticeSystem.js');
 const firstOldId=old.match(/\bid:"([^"]+)"/)[1],oldStart='\n {\n  id:"'+firstOldId+'",';
 assert.equal(NOTICE_DEFINITIONS[0].id,'build631-ordinary-enemy-tactics');
 assert.equal(NOTICE_DEFINITIONS[1].id,firstOldId);
 assert.equal(current.slice(current.indexOf(oldStart)),old.slice(old.indexOf(oldStart)));
 assert.ok(NOTICE_DEFINITIONS[0].details.some(value=>value.includes('途中保存')));
 assert.ok(NOTICE_DEFINITIONS[0].details.some(value=>value.includes('捕獲')));
});

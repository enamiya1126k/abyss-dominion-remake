import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const ROOT=new URL('../../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,ROOT),'utf8');
const sha256=value=>createHash('sha256').update(value).digest('hex');
const baseline=JSON.parse(read('tools/build620/fixtures/release619.json'));
const changed=JSON.parse(read('tools/build620/changed-modules.json'));
const html=read('index.html');
const imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const entryScript=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
  .map(match=>match[1]).find(source=>source.includes('const ASSET_VERSION'));
const VERSION='3.1.299-build620';
const WORKER='world-raid-offline620-sw.js';
assert.ok(entryScript,'The actual application boot script is required');

test('All retained Build619 aliases resolve to one Build620 identity for each changed module',()=>{
  assert.deepEqual([...changed].sort(),Object.keys(baseline.aliasSuffixes).sort());
  const assets=new Set(JSON.parse(read('world-raid-offline620-assets.json'))
    .map(path=>path.replace(/^\.\//,'').split('?')[0]));
  for(const path of changed){
    const base='./'+path,target=base+'?v='+VERSION;
    assert.equal(imports[base],target,path+' unversioned import');
    assert.equal(imports[target],target,path+' canonical self-alias');
    for(const suffix of baseline.aliasSuffixes[path])
      assert.equal(imports[base+suffix],target,'Historical alias '+base+suffix);
    for(const [alias,value]of Object.entries(imports))
      if(alias.split('?')[0]===base)assert.equal(value,target,alias);
    assert.ok(assets.has(path),path+' remains in the offline asset list');
  }
});

test('Config, worker and offline preparation change only release identifiers from Build619',()=>{
  const config=read('src/core/config.js').replace('APP_VERSION="3.1.299"','APP_VERSION="3.1.298"');
  assert.match(read('src/core/config.js'),/APP_VERSION="3\.1\.299"/);
  assert.equal(sha256(config),baseline.sourceHashes['src/core/config.js'],
    'Save key, save schema and every balance configuration remain unchanged');
  const worker=read(WORKER).replaceAll('build620','build619');
  assert.match(read(WORKER),/const CACHE='abyss-world-offline-build620'/);
  assert.equal(sha256(worker),baseline.sourceHashes['world-raid-offline619-sw.js'],
    'Worker behavior is unchanged');
  const offline=read('src/worldRaid/WorldRaidOfflineCache430.js')
    .replaceAll('world-raid-offline620-','world-raid-offline619-');
  assert.equal(sha256(offline),baseline.sourceHashes['src/worldRaid/WorldRaidOfflineCache430.js'],
    'Offline preparation behavior is unchanged');
});

test('Offline assets preserve every Build619 item and add only the new display module and two stylesheets',()=>{
  const assets=JSON.parse(read('world-raid-offline620-assets.json'));
  const added=new Set(baseline.newAssets);
  assert.equal(assets.length,baseline.assetCount+added.size);
  for(const path of added){
    assert.equal(assets.filter(entry=>entry===path).length,1,path);
    assert.ok(fs.existsSync(new URL(path,ROOT)),path+' exists');
  }
  assert.equal(sha256(JSON.stringify(assets.filter(path=>!added.has(path)))),
    baseline.assetEntriesSha256,'All old assets and their order remain intact');
});

test('The two scoped stylesheets load once after all existing styles without changing their order',()=>{
  const links=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)]
    .map(match=>match[1]);
  const added=baseline.newStyles.map(path=>'./'+path+'?v='+VERSION);
  for(const url of added)assert.equal(links.filter(value=>value===url).length,1,url);
  assert.deepEqual(links.slice(-added.length),added,'New scoped rules follow existing overrides');
  assert.equal(sha256(JSON.stringify(links.filter(url=>!added.includes(url)))),
    baseline.stylesheetUrlsSha256,'Every prior stylesheet and version stays unchanged');
});

test('Build619 manual-trial removal code and all of its module identities are retained',()=>{
  assert.equal(sha256(read('src/battle/TrialAdaptation415.js')),
    baseline.sourceHashes['src/battle/TrialAdaptation415.js']);
  const trialAliases=Object.fromEntries(Object.entries(imports)
    .filter(([alias])=>alias.split('?')[0]==='./src/battle/TrialAdaptation415.js'));
  assert.deepEqual(trialAliases,baseline.retainedTrialAliases);
});

test('The actual boot script differs from Build619 only by release identifiers',()=>{
  const restored=entryScript
    .replace('const ASSET_VERSION = "3.1.299"','const ASSET_VERSION = "3.1.298"')
    .replace('const ASSET_BUILD = "build620"','const ASSET_BUILD = "build619"')
    .replaceAll('world-raid-offline620-sw.js','world-raid-offline619-sw.js');
  assert.equal(sha256(restored),baseline.bootSha256);
});

test('Every changed module, the worker and the actual boot script compile without running the game',()=>{
  for(const path of changed)
    assert.doesNotThrow(()=>new vm.SourceTextModule(read(path),{identifier:path}),path);
  assert.doesNotThrow(()=>new vm.SourceTextModule(entryScript,{identifier:'index.html boot'}));
  assert.doesNotThrow(()=>new vm.Script(read(WORKER),{filename:WORKER}));
});

const settle=async()=>{for(let i=0;i<20;i++)await new Promise(resolve=>setImmediate(resolve));};
async function boot(previous,{delayActivation=false}={}){
  const base='https://example.test/abyss-dominion-remake/';
  const saveKey=read('src/core/config.js').match(/SAVE_KEY="([^"]+)"/)[1];
  const saved=JSON.stringify({
    schema:84,player:{gold:4028366,currentFloor:36},party:['one','two','three','four'],
    activeBattle:{turn:7,manualEndgameChallenge:true,specialBattleType:'emergency',
      preludeChoiceId:'manifest100',
      trialAdaptation415:{version:1,tier:'manifest100',units:{one:{hp:12345}}}}
  });
  const preserved=new Map([[saveKey,saved],['abyss-test-pending-result','unclaimed'],
    ['unrelated-preference','keep']]);
  const stored=new Map([...preserved,['abyss-dominion-asset-version',previous]]);
  const events={order:[],deleted:[],unregistered:[],registered:[],imported:[],
    prepared:0,writes:[],removed:[]};
  const caches={
    async keys(){events.order.push('cache-keys');return ['abyss-world-offline-build619','unrelated-app'];},
    async delete(name){events.order.push('delete:'+name);events.deleted.push(name);return true;}
  };
  const listeners=new Set();
  const worker={
    controller:{scriptURL:base+(delayActivation?'world-raid-offline619-sw.js':WORKER)},
    async getRegistrations(){return [base,base+'other-app/'].map(scope=>({scope,
      async unregister(){events.unregistered.push(scope);events.order.push('unregister:'+scope);return true;}}));},
    async register(url,options){
      events.registered.push({url,scope:options.scope,updateViaCache:options.updateViaCache});
      events.order.push('register:'+url);return {};
    },
    addEventListener(name,listener){assert.equal(name,'controllerchange');listeners.add(listener);},
    removeEventListener(name,listener){assert.equal(name,'controllerchange');listeners.delete(listener);}
  };
  const timers=new Set();
  const window={caches};
  const context=vm.createContext({
    URL,console,window,caches,document:{baseURI:base},location:{href:base},
    navigator:{serviceWorker:worker},
    setTimeout(callback,ms){const timer=setTimeout(callback,ms);timers.add(timer);return timer;},
    clearTimeout(timer){timers.delete(timer);clearTimeout(timer);},
    localStorage:{
      getItem:key=>stored.get(key)??null,
      setItem(key,value){events.writes.push(key);events.order.push('write:'+key);stored.set(key,String(value));},
      removeItem(key){events.removed.push(key);stored.delete(key);},
      clear(){events.removed.push('*');stored.clear();}
    }
  });
  const module=new vm.SourceTextModule(entryScript,{
    context,identifier:'actual Build620 boot',
    async importModuleDynamically(specifier){
      events.imported.push(specifier);events.order.push('import:'+specifier);
      const offline=specifier.includes('WorldRaidOfflineCache430');
      const dependency=new vm.SyntheticModule(offline?['prepareOfflineCache430']:[],function(){
        if(offline)this.setExport('prepareOfflineCache430',async()=>{
          events.prepared++;events.order.push('prepare-offline');
        });
      },{context});
      await dependency.link(()=>{});await dependency.evaluate();return dependency;
    }
  });
  try{
    await module.link(()=>{});await module.evaluate();await settle();
    if(delayActivation){
      assert.equal(events.imported.length,0,'No module imports while the old Build619 worker controls this page');
      assert.notEqual(window.__abyssBootComplete,true);
      assert.equal(listeners.size,1,'Boot waits for controllerchange');
      events.order.push('activate:build620');worker.controller={scriptURL:base+WORKER};
      for(const listener of [...listeners])listener();
      await settle();
    }
    assert.equal(window.__abyssBootComplete,true);
    assert.equal(listeners.size,0,'Activation listener is removed');
    assert.equal(timers.size,0,'Activation timeout is removed');
    assert.deepEqual(events.removed,[],'Neither saves nor pending results are removed');
    for(const [key,value]of preserved)assert.equal(stored.get(key),value,'Preserved storage '+key);
    return {events,stored,base};
  }finally{
    for(const timer of timers)clearTimeout(timer);
  }
}

test('An installed Build619 waits for Build620 activation, then loads once and preserves all save data',async()=>{
  const {events,stored,base}=await boot(baseline.baselineVersion,{delayActivation:true});
  assert.deepEqual(events.deleted,['abyss-world-offline-build619']);
  assert.deepEqual(events.unregistered,[base],'Unrelated worker scopes remain registered');
  assert.deepEqual(events.registered,[{url:'./'+WORKER,scope:'./',updateViaCache:'none'}]);
  assert.equal(events.imported[0],base+'src/main.js?v='+VERSION);
  assert.equal(events.imported.filter(path=>path.includes('/src/main.js')).length,1);
  assert.equal(events.prepared,1);
  assert.deepEqual(events.writes,['abyss-dominion-asset-version']);
  assert.equal(stored.get('abyss-dominion-asset-version'),VERSION);
  const stages=['delete:abyss-world-offline-build619','unregister:'+base,'register:./'+WORKER,
    'activate:build620','import:'+base+'src/main.js?v='+VERSION,'prepare-offline']
    .map(stage=>events.order.indexOf(stage));
  assert.ok(stages.every((at,i)=>at>=0&&(i===0||at>stages[i-1])),JSON.stringify(events.order));
});

test('Reopening Build620 keeps its cache and saves without repeating offline preparation',async()=>{
  const {events,stored,base}=await boot(VERSION);
  assert.deepEqual(events.deleted,[]);
  assert.deepEqual(events.unregistered,[]);
  assert.deepEqual(events.writes,[]);
  assert.equal(events.prepared,0);
  assert.equal(stored.get('abyss-dominion-asset-version'),VERSION);
  assert.equal(events.imported[0],base+'src/main.js?v='+VERSION);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const ROOT=new URL('../../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,ROOT),'utf8');
const sha256=s=>createHash('sha256').update(s).digest('hex');
const html=read('index.html');
const imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const changed=JSON.parse(read('tools/build618/changed-modules.json'));
const oldAliases=JSON.parse(read('tools/build618/fixtures/release617-aliases.json')).aliases;
const manifest617=JSON.parse(read('BUILD617_MANIFEST.json'));
const originalHash=p=>{
  const entry=manifest617.files.find(f=>f.path===p);
  assert.ok(entry,'Build617 manifest must identify '+p);
  return entry.sha256;
};
const entryScript=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
  .map(m=>m[1]).find(source=>source.includes('const ASSET_VERSION'));
assert.ok(entryScript,'The real entry script is required');

test('Every retained Build617 alias and the new aliases resolve to one Build618 module identity',()=>{
  assert.deepEqual(changed.sort(),Object.keys(oldAliases).sort());
  const assets=new Set(JSON.parse(read('world-raid-offline618-assets.json')).map(p=>p.replace(/^\.\//,'').split('?')[0]));
  for(const p of changed){
    const base='./'+p,target=base+'?v=3.1.297-build618';
    assert.equal(imports[base],target,p);
    assert.equal(imports[target],target,'The new self-alias must be canonical');
    for(const alias of oldAliases[p])assert.equal(imports[alias],target,'Historical alias '+alias);
    for(const [alias,value]of Object.entries(imports))if(alias.split('?')[0]===base)assert.equal(value,target,alias);
    assert.ok(assets.has(p),p+' must remain available offline');
  }
});

test('Configuration and offline machinery differ from Build617 only by release identifiers',()=>{
  const config=read('src/core/config.js').replace('APP_VERSION="3.1.297"','APP_VERSION="3.1.296"');
  assert.equal(sha256(config),originalHash('src/core/config.js'),'All balance settings, save key and schema are unchanged');
  const worker=read('world-raid-offline618-sw.js').replaceAll('build618','build617');
  assert.equal(sha256(worker),originalHash('world-raid-offline617-sw.js'),'Worker behavior is unchanged');
  const offline=read('src/worldRaid/WorldRaidOfflineCache430.js').replaceAll('world-raid-offline618-','world-raid-offline617-');
  assert.equal(sha256(offline),originalHash('src/worldRaid/WorldRaidOfflineCache430.js'),'Offline preparation behavior is unchanged');
  assert.equal(sha256(read('world-raid-offline618-assets.json')),originalHash('world-raid-offline617-assets.json'),'The full offline asset list is identical');
});

test('Changed module sources, worker and real boot script compile without executing the game',()=>{
  for(const p of ['src/ui/screens/FormationScreen.js','src/core/config.js','src/worldRaid/WorldRaidOfflineCache430.js'])
    assert.doesNotThrow(()=>new vm.SourceTextModule(read(p),{identifier:p}),p);
  assert.doesNotThrow(()=>new vm.SourceTextModule(entryScript,{identifier:'index.html boot'}));
  assert.doesNotThrow(()=>new vm.Script(read('world-raid-offline618-sw.js'),{filename:'world-raid-offline618-sw.js'}));
});

const settle=async()=>{for(let i=0;i<20;i++)await new Promise(resolve=>setImmediate(resolve));};
async function boot(previous,{delayActivation=false}={}){
  const base='https://example.test/abyss-dominion-remake/';
  const saveKey=read('src/core/config.js').match(/SAVE_KEY="([^"]+)"/)[1];
  const saved=JSON.stringify({schema:84,player:{gold:4028366,currentFloor:36},party:['one','two','three','four'],battle:{turn:7,resume:true}});
  const preserved=new Map([[saveKey,saved],['abyss-test-pending-result','unclaimed'],['unrelated-preference','keep']]);
  const stored=new Map([...preserved,['abyss-dominion-asset-version',previous]]);
  const events={order:[],deleted:[],unregistered:[],registered:[],imported:[],prepared:0,writes:[],removed:[]};
  const caches={
    async keys(){events.order.push('cache-keys');return ['abyss-world-offline-build617','unrelated-app'];},
    async delete(name){events.order.push('delete:'+name);events.deleted.push(name);return true;}
  };
  const listeners=new Set();
  const worker={
    controller:{scriptURL:base+(delayActivation?'world-raid-offline617-sw.js':'world-raid-offline618-sw.js')},
    async getRegistrations(){return [base,base+'other-app/'].map(scope=>({scope,async unregister(){events.unregistered.push(scope);events.order.push('unregister:'+scope);return true;}}));},
    async register(url){events.registered.push(url);events.order.push('register:'+url);return {};},
    addEventListener(name,listener){assert.equal(name,'controllerchange');listeners.add(listener);},
    removeEventListener(name,listener){assert.equal(name,'controllerchange');listeners.delete(listener);}
  };
  const window={caches};
  const context=vm.createContext({
    URL,console,setTimeout,clearTimeout,window,caches,document:{baseURI:base},location:{href:base},navigator:{serviceWorker:worker},
    localStorage:{
      getItem:key=>stored.get(key)??null,
      setItem(key,value){events.writes.push(key);events.order.push('write:'+key);stored.set(key,String(value));},
      removeItem(key){events.removed.push(key);stored.delete(key);},
      clear(){events.removed.push('*');stored.clear();}
    }
  });
  const module=new vm.SourceTextModule(entryScript,{
    context,identifier:'real Build618 boot',
    async importModuleDynamically(specifier){
      events.imported.push(specifier);events.order.push('import:'+specifier);
      const offline=specifier.includes('WorldRaidOfflineCache430');
      const dependency=new vm.SyntheticModule(offline?['prepareOfflineCache430']:[],function(){
        if(offline)this.setExport('prepareOfflineCache430',async()=>{events.prepared++;events.order.push('prepare-offline');});
      },{context});
      await dependency.link(()=>{});await dependency.evaluate();return dependency;
    }
  });
  await module.link(()=>{});await module.evaluate();await settle();
  if(delayActivation){
    assert.equal(events.imported.length,0,'No game module may import while Build617 still controls the page');
    assert.notEqual(window.__abyssBootComplete,true);
    assert.equal(listeners.size,1,'Boot must wait for controllerchange');
    events.order.push('activate:build618');
    worker.controller={scriptURL:base+'world-raid-offline618-sw.js'};
    for(const listener of [...listeners])listener();
    await settle();
  }
  assert.equal(window.__abyssBootComplete,true);
  assert.equal(listeners.size,0,'Activation listener is cleaned up');
  assert.deepEqual(events.removed,[],'No local save or pending result is removed');
  for(const [key,value]of preserved)assert.equal(stored.get(key),value,'Preserved storage '+key);
  return {events,stored,base};
}

test('An installed Build617 waits for Build618 activation before loading and keeps all saved data',async()=>{
  const {events,stored,base}=await boot('3.1.296-build617',{delayActivation:true});
  assert.deepEqual(events.deleted,['abyss-world-offline-build617']);
  assert.deepEqual(events.unregistered,[base],'Other service-worker scopes are untouched');
  assert.deepEqual(events.registered,['./world-raid-offline618-sw.js']);
  assert.equal(events.imported[0],base+'src/main.js?v=3.1.297-build618');
  assert.equal(events.prepared,1);
  assert.deepEqual(events.writes,['abyss-dominion-asset-version']);
  assert.equal(stored.get('abyss-dominion-asset-version'),'3.1.297-build618');
  const stages=['delete:abyss-world-offline-build617','unregister:'+base,'register:./world-raid-offline618-sw.js','activate:build618','import:'+base+'src/main.js?v=3.1.297-build618','prepare-offline'].map(s=>events.order.indexOf(s));
  assert.ok(stages.every((at,i)=>at>=0&&(i===0||at>stages[i-1])),JSON.stringify(events.order));
});

test('Opening Build618 again retains its cache and saved data without rerunning offline preparation',async()=>{
  const {events,stored}=await boot('3.1.297-build618');
  assert.deepEqual(events.deleted,[]);
  assert.deepEqual(events.unregistered,[]);
  assert.deepEqual(events.writes,[]);
  assert.equal(events.prepared,0);
  assert.equal(stored.get('abyss-dominion-asset-version'),'3.1.297-build618');
  assert.match(events.imported[0],/src\/main\.js\?v=3\.1\.297-build618$/);
});

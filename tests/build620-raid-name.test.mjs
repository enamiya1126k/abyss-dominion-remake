import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const escape=value=>String(value??'').replace(/[&<>"']/g,character=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[character]));
const dependencies={
  './WorldRaidRankingView429.js':{worldRaidRankingCard441:()=>''},
  './WorldRaidLimit437.js':{raidRoundLimit437:()=>99},
  './WorldRaidQuota435.js':{raidQuota435:()=>({fresh:true,remaining:3,today:0,older:0})},
  '../ui/screens/OnlinePartyScreen.js':{escapeOnlineHtml:escape},
  '../core/RaidPresentation.js':{raidSpriteBase:id=>'./assets/online/raid/'+id},
  '../ui/components/Modal.js':{Modal:()=>''},
  '../ui/components/GameChrome.js':{pixelIcon:()=>''},
  './WorldRaidOfflineView430.js':{worldRaidOfflineView430:()=>''}
};
const context=vm.createContext({});
const module=new vm.SourceTextModule(fs.readFileSync(
  new URL('../src/worldRaid/WorldRaidView432.js',import.meta.url),'utf8'),{context});
await module.link(specifier=>{
  const exports=dependencies[specifier];
  assert.ok(exports,'Unexpected view dependency: '+specifier);
  return new vm.SyntheticModule(Object.keys(exports),function(){
    for(const [name,value]of Object.entries(exports))this.setExport(name,value);
  },{context});
});
await module.evaluate();
const render=boss=>module.namespace.raidLobby432({
  state:{campaign:{id:'raid-test',sequence:1,boss,hp:467236,maxHp:50000000},remaining:3,available:true},
  offline:{bank:()=>({}),available:()=>[],time:()=>0},
  connected:()=>true,supported:()=>true,getState:()=>({onlineParty:{raidMaterials:4}}),
  transport:{selfId:'player-test'},ranking429:{campaign:{id:'raid-test'},page:0,rows:[]}
});
const sha256=text=>createHash('sha256').update(text).digest('hex');
// Full lobby output captured from Build619 (59db724) with the same stable dependencies.
const oldLobbyHashes={
  'abyss-amalga':'92f417b9d0d16e6e3b3d81f457f30e61d6116035c0c2b5822ad4c2555065ce45',
  'zero-sovereign':'ff08eb6e0f770459e424afc5a01199138032aab9e4f5ab16f317e78b422e05c9',
  'vajra-beast':'34dec05bce6b7df10dcc3e25f118055a2dd8a62334441fab446e7122a0042232'
};

test('Abyss Amalga has separate title/name lines and its full accessible name',()=>{
  const boss=Object.freeze({id:'abyss-amalga',name:'終焉融骸・アビス＝マルガ'});
  const html=render(boss);
  assert.match(html,/<h2 class="raid-boss-name620" aria-label="終焉融骸・アビス＝マルガ">/);
  assert.match(html,/<span class="raid-boss-epithet620">終焉融骸<\/span>/);
  assert.match(html,/<span class="raid-boss-proper620">アビス＝マルガ<\/span>/);
  assert.match(html,/<img[^>]+alt="終焉融骸・アビス＝マルガ"/);
  const restored=html.replace(/<h2 class="raid-boss-name620"[^>]*>[\s\S]*?<\/h2>/,
    '<h2>終焉融骸・アビス＝マルガ</h2>');
  assert.equal(sha256(restored),oldLobbyHashes[boss.id],
    'Every image, frame, HP/quota, action and remaining lobby element is unchanged');
});

for(const boss of [
  {id:'zero-sovereign',name:'零界凍皇・ニヴル＝レギア'},
  {id:'vajra-beast',name:'雷獄天獣・ヴァジュリオン'}
])test(boss.name+' retains byte-identical Build619 lobby markup',()=>{
  assert.equal(sha256(render(Object.freeze(boss))),oldLobbyHashes[boss.id]);
});

test('The split requires both the exact boss ID and exact name; fallback names stay escaped',()=>{
  for(const boss of [
    {id:'another-boss',name:'終焉融骸・アビス＝マルガ'},
    {id:'abyss-amalga',name:'別名・<b>更新</b> & "記録"'}
  ]){
    const html=render(Object.freeze(boss));
    assert.doesNotMatch(html,/raid-boss-name620|raid-boss-epithet620|raid-boss-proper620/);
    assert.ok(html.includes('<h2>'+escape(boss.name)+'</h2>'));
    assert.ok(!html.includes('<b>更新</b>'));
  }
});

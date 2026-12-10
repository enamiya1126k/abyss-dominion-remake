import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import * as gate from '../src/chapterThree/ChapterThreeGate632.js';
const BASE='05125348e5fd634fb09ea922f041aaaba6076507',ROOT=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,ROOT),'utf8');
const old=p=>execFileSync('git',['show',BASE+':'+p],{cwd:ROOT,encoding:'utf8',maxBuffer:4*1024*1024});
const current=read('src/main.js'),baseline=old('src/main.js');
const select=s=>s.slice(s.indexOf('function openChapterTwoDestinations('),s.indexOf('function openRoyalMemory379('));
function open(source,complete,{mode='chapterTwo',area=5}={}){
 const state={chapterTwo376:{areaClears378:{0:1,1:1,2:1,3:1,4:1},runs378:{},endingComplete378:true},primordial422:{cleared:true,endingRead:complete},party:[],monsters:[]};
 const body={innerHTML:''},primary={textContent:'',onclick:null},modal={classList:{add(){}},removed:false,remove(){this.removed=true;},querySelector(sel){return sel==='.game-modal-body'?body:sel==='[data-modal-primary]'?primary:null;},querySelectorAll(sel){if(sel!=='[data-depart-tab]')return [];const buttons=[...body.innerHTML.matchAll(/data-depart-tab="([^"]+)"/g)].map(m=>({dataset:{departTab:m[1]}}));modal.buttons=buttons;return buttons;}};
 const ctx={...gate,app:{insertAdjacentHTML(){}},Modal:()=>'',topModal:()=>modal,save:{state},battle:null,chapterTwoUnlocked:()=>true,chapterTwoState:s=>s.chapterTwo376,chapterTwoAreaUnlocked:()=>true,CHAPTER_TWO_AREAS:Array.from({length:5},(_,id)=>({id,name:'Area '+id,skin:'forest',level:1000})),motherUnlocked422:()=>true,MOTHER_ENEMY422:{level:5000},MOTHER_ROOM422:'mother.png',departureChoice379:opts=>JSON.stringify(opts),departureParty379:()=>'<div>PARTY</div>',chapterTwoElitePanel393:()=>'<div>ELITE</div>',openExploreFloorSelector:()=>{modal.first=true;},enterMotherRoom422:()=>{modal.mother=true;},enterChapterTwoForest:()=>{modal.second=true;},enterCampaignFinalFloor:()=>{modal.royal=true;}};
 vm.runInNewContext(select(source)+'\nopenChapterTwoDestinations({mode,area});',{...ctx,mode,area});
 return {state,body,primary,modal,click:tab=>{const button=modal.buttons.find(b=>b.dataset.departTab===tab);assert.ok(button,tab);button.onclick();}};
}
test('locked actual departure function yields exactly the Build631 HTML and routes',()=>{
 for(const mode of ['chapterTwo','royal'])for(const area of [0,1,2,3,4,5]){
  const a=open(baseline,false,{mode,area}),b=open(current,false,{mode,area});
  assert.equal(b.body.innerHTML,a.body.innerHTML);
  assert.equal(b.primary.textContent,a.primary.textContent);
  assert.deepEqual(b.modal.buttons.map(x=>x.dataset.departTab),['first','royal','chapterTwo']);
  a.primary.onclick();b.primary.onclick();
  for(const name of ['mother','second','royal'])assert.equal(b.modal[name],a.modal[name]);
 }
});
test('completed save enters the real new tab, switches back and closes without starting a run',()=>{
 const s=open(current,true);
 assert.deepEqual(s.modal.buttons.map(b=>b.dataset.departTab),['first','royal','chapterTwo','chapterThree']);
 s.click('chapterThree');assert.match(s.body.innerHTML,/第3章実装作業中！/);assert.equal(s.primary.textContent,'閉じる');
 s.click('chapterTwo');assert.doesNotMatch(s.body.innerHTML,/data-chapter-three-gate/);
 assert.match(s.body.innerHTML,/原初の聖胎/);
 s.click('chapterThree');s.primary.onclick();assert.ok(s.modal.removed);
 assert.equal(s.modal.mother,undefined);assert.equal(s.modal.second,undefined);assert.equal(s.modal.royal,undefined);
});
test('gate permission is rechecked after the modal was opened',()=>{
 const s=open(current,true);s.state.primordial422.endingRead=false;s.click('chapterThree');
 assert.doesNotMatch(s.body.innerHTML,/data-chapter-three-gate|data-depart-tab="chapterThree"/);
});
test('changes are limited to gate, notices and release integration',()=>{
 const changed=execFileSync('git',['diff','--name-only',BASE,'HEAD','--','src','assets','online-server'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').sort();
 assert.deepEqual(changed,['src/chapterThree/ChapterThreeGate632.js','src/core/NoticeSystem.js','src/core/config.js','src/main.js','src/worldRaid/OfflineReadiness621.js','src/worldRaid/WorldRaidOfflineCache430.js']);
 assert.equal(read('src/core/config.js'),old('src/core/config.js').replace('APP_VERSION="3.1.310"','APP_VERSION="3.1.311"'));
 assert.equal(current.slice(0,current.indexOf('function openChapterTwoDestinations(')).replace("import {chapterThreeUnlocked632,chapterThreeTab632,chapterThreeColumns632,chapterThreeGateMarkup632} from './chapterThree/ChapterThreeGate632.js';\n",''),baseline.slice(0,baseline.indexOf('function openChapterTwoDestinations(')));
 assert.equal(current.slice(current.indexOf('function openRoyalMemory379(')),baseline.slice(baseline.indexOf('function openRoyalMemory379(')));
 const paths=JSON.parse(read('world-raid-offline632-assets.json')),prior=JSON.parse(read('world-raid-offline631-assets.json'));
 assert.deepEqual(paths,[...prior,'./src/chapterThree/ChapterThreeGate632.js']);
 const imports=s=>JSON.parse(s.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
 const priorMap=imports(old('index.html')),next=imports(read('index.html')),modified=['./src/main.js','./src/core/config.js','./src/core/NoticeSystem.js','./src/worldRaid/WorldRaidOfflineCache430.js','./src/worldRaid/OfflineReadiness621.js'];
 for(const [key,value] of Object.entries(priorMap))assert.equal(next[key],modified.includes(key.split('?')[0])?key.split('?')[0]+'?v=3.1.311-build632':value,key);
 assert.equal(next['./src/chapterThree/ChapterThreeGate632.js'],'./src/chapterThree/ChapterThreeGate632.js?v=3.1.311-build632');
});

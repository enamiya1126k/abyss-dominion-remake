import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createCityRun649,cityRememberPosition649,cityInteract649,cityJournal680,
 cityQuestDestinations682,cityQuestMarkers682,cityMapMarkup649,
 enterForest684,enterHarbor687,enterMine688,enterTrade689,enterHistory690,
} from '../src/chapterThree/CityWorld649.js';
import {withNormalChapterThreeDraft706} from '../src/chapterThree/ChapterThreeSaveCodec706.js';
import {exportChapterThreeCheckpoint706,restoreChapterThreeCheckpoint706} from '../src/chapterThree/ChapterThreePersistence706.js';

const cities=[
 ['filnea','forest_road',enterForest684,'workshop','workshop-master','branch','stone','spring'],
 ['riveria','harbor_road',enterHarbor687,'shipyard','shipwright','trident','cargo','tide-mark'],
 ['granbel','mine_road',enterMine688,'forge','smith','hammer','ore','crystal'],
 ['mercadia','trade_road',enterTrade689,'guild','guildmaster','staff','invoice','seal'],
 ['valdia','historic_road',enterHistory690,'sanctuary','armorer','sword','crest','epitaph']
];
const basis=[{level:100,mp:200,hp:500,atk:100,matk:100,def:50,mdef:50,spd:50}];
const reload=run=>restoreChapterThreeCheckpoint706(JSON.parse(JSON.stringify(exportChapterThreeCheckpoint706(run,basis)))).run;
function fixture(){
 const data=exportChapterThreeCheckpoint706(createCityRun649(),basis);
 data.capital.briefings=cities.map(c=>c[1]);
 data.guardian={attempts:1,cleared:true,last:'勝利'};
 for(const id of ['nerevas','gradios','velx','alzeon'])data.trials[id]={record:{...data.guardian,rewarded:false},support:null};
 return restoreChapterThreeCheckpoint706(data).run;
}
function touch(run,id){
 const obj=run.world.objects.find(o=>o.id===id);
 assert.ok(obj&&cityRememberPosition649(run,obj),id);
 const result=cityInteract649(run,obj);assert.ok(result.ok,id);return result;
}
function travel(run,[city,road,enter]){
 touch(run,'gate:'+road);
 const state={};assert.ok(withNormalChapterThreeDraft706(state,run,b=>enter(state,run,b)),city);
}
const selected=(run,focus,overview=false)=>cityQuestMarkers682(run,{overview,focus}).filter(m=>m.selected).map(m=>m.objectId);

for(const city of cities)test('714: '+city[0]+' accepted quest follows real doors and gates after a save and return',()=>{
 const [id,road,,room,npc,quest,first,second]=city,goal=id+'-'+quest,inside=id+'-'+room;
 let run=fixture();
 assert.deepEqual(selected(run,goal),[]);
 travel(run,city);touch(run,'door:'+inside);
 assert.deepEqual(selected(run,goal),[]);
 touch(run,id+':'+npc);
 assert.deepEqual(selected(run,goal),['exit:'+inside]);
 assert.deepEqual(selected(run,goal,true).sort(),[id+':'+first,id+':'+second].sort());
 touch(run,'exit:'+inside);touch(run,id+':'+first);touch(run,'exit:'+id);
 run=reload(run);
 const journal=cityJournal680(run);
 assert.match(journal.active.find(q=>q.id===goal).next,/から.+へ/);
 assert.equal(cityQuestDestinations682(run,journal).find(q=>q.id===goal).target,'gate:'+road);
 assert.deepEqual(selected(run,goal),['gate:'+road]);
 touch(run,'door:church');
 assert.deepEqual(selected(run,goal),['exit:church']);
 assert.deepEqual(selected(run,goal,true),['gate:'+road]);
 touch(run,'exit:church');travel(run,city);
 assert.deepEqual(selected(run,goal),[id+':'+second]);
 touch(run,id+':'+second);
 assert.deepEqual(selected(run,goal),['door:'+inside]);
 touch(run,'door:'+inside);
 assert.deepEqual(selected(run,goal),[id+':'+npc]);
});

test('714: multiple regions and the capital share one real exit without marking unaccepted or secret locations',()=>{
 let run=fixture();
 touch(run,'npc:residence_w');travel(run,cities[0]);
 touch(run,'memory697:filnea:keeper');
 touch(run,'door:filnea-workshop');touch(run,'filnea:workshop-master');touch(run,'exit:filnea-workshop');
 touch(run,'exit:filnea');
 const gate=cityQuestMarkers682(run).filter(m=>m.objectId==='gate:forest_road');
 assert.equal(gate.length,1);assert.deepEqual(gate[0].quests.sort(),['filnea-branch','memory697:filnea:quest']);
 travel(run,cities[1]);touch(run,'door:riveria-shipyard');run=reload(run);
 const before=exportChapterThreeCheckpoint706(run,basis);
 for(const id of ['necklace','filnea-branch','memory697:filnea:quest']){
  assert.deepEqual(selected(run,id),['exit:riveria-shipyard']);
  assert.deepEqual(selected(run,id,true),['exit:riveria']);
 }
 assert.equal(cityQuestMarkers682(run).length,1);
 assert.match(cityJournal680(run).active.find(q=>q.id==='filnea-branch').next,/アウレシア.*西門.*フィルネア/);
 assert.deepEqual(exportChapterThreeCheckpoint706(run,basis),before);
 touch(run,'exit:riveria-shipyard');touch(run,'exit:riveria');
 assert.deepEqual(selected(run,'necklace'),['prop:park:root']);
 travel(run,cities[0]);touch(run,'memory697:filnea:clue-a');
 touch(run,'door:filnea-shrine');touch(run,'memory697:filnea:clue-b');touch(run,'exit:filnea-shrine');
 touch(run,'memory697:filnea:keeper');
 assert.ok(run.world.objects.some(o=>o.memory697==='secret'));
 assert.deepEqual(selected(run,'memory697:filnea:quest'),[]);
 assert.doesNotMatch(JSON.stringify(cityQuestDestinations682(run)),/filnea-canopy|:secret|hidden-cache|boss-valgrow/);
});

test('714: selecting an individual gate or clue focuses one real object while quest links show all usable stops',()=>{
 const run=createCityRun649(),focus={id:'main',target:'gate:trade_road'};
 assert.equal(selected(run,'main').length,5);
 assert.deepEqual(selected(run,focus),['gate:trade_road']);
 assert.equal(cityMapMarkup649(run,{focus}).match(/stroke-dasharray=/g)?.length,1);
 touch(run,'door:church');touch(run,'npc:inside:church');
 assert.deepEqual(selected(run,focus),['exit:church']);
 assert.deepEqual(selected(run,focus,true),['gate:trade_road']);
 const clue={id:'history',target:'prop:inside:memorial:portrait'};
 assert.deepEqual(selected(run,clue,true),['door:memorial']);
 assert.deepEqual(selected(run,{...clue,id:'main'},true),[]);
 assert.deepEqual(selected(run,{...clue,target:'prop:inside:memorial:record'},true),[]);
});

for(const [city,room,npc,record,first,second] of [
 [cities[3],'archive','archivist','register','隊商の荷札','偽造印章'],
 [cities[4],'memorial','historian','chronicle','騎士団の紋章','追悼の墓碑']
])test('714: '+city[0]+' NPC sends a returning player to missing outdoor clues before the final puzzle',()=>{
 const run=fixture(),id=city[0];
 travel(run,city);touch(run,'door:'+id+'-'+room);
 touch(run,id+':'+npc);touch(run,id+':'+record);
 const reply=touch(run,id+':'+npc);
 assert.equal(reply.text,'未確認：'+first+'、'+second);
});

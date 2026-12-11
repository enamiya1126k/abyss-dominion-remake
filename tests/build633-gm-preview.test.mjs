import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chapterThreeUnlocked632,chapterThreeGateMarkup632,chapterThreeTab632} from '../src/chapterThree/ChapterThreeGate632.js';
import {authorizeChapterThreeGm633,prepareChapterThreePreview633,bindChapterThreeGm633} from '../src/chapterThree/ChapterThreeGm633.js';
const SERVER_URL='https://stumble-mountain-lego.ngrok-free.dev',code='fixture_only_not_a_real_gm_secret_123456',token='A'.repeat(43);
const state=(complete=true)=>({player:{inRun:false,gold:42,crystals:7},chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:complete},party:['a','b'],monsters:[{id:'a',speciesId:'slime',level:50,currentHp:11,currentMp:2},{id:'b',speciesId:'fairy',level:60,currentHp:22,currentMp:3}],inventory:{potions:3},equipment:[{id:'weapon'}],settings:{autoBattle:true,exploreAutoMode:'on'},activeBattle:null});
const statsFor=()=>({hp:100,atk:40,matk:30,def:20,mdef:10,spd:5});
const mpFor=()=>30;
function reply(status,body){return {status,json:async()=>body};}
test('no third-chapter UI or preview preparation before the full Chapter II ending',()=>{
 const s=state(false),before=structuredClone(s);assert.equal(chapterThreeUnlocked632(s),false);assert.equal(chapterThreeTab632(s),'');assert.equal(chapterThreeGateMarkup632(s),'');assert.equal(prepareChapterThreePreview633(s,{statsFor,mpFor}).ok,false);assert.deepEqual(s,before);
 const eligible=state();assert.match(chapterThreeGateMarkup632(eligible),/type="password"/);assert.match(chapterThreeGateMarkup632(eligible),/第3章実装作業中！/);
});
test('GM auth sends only the code then the grant, not the player save; no token returned to caller',async()=>{
 const calls=[],fetchImpl=async(url,options)=>{calls.push({url,options});return calls.length===1?reply(200,{ok:true,token}):reply(200,{ok:true,scope:'chapter-three-isolation-smoke',scenario:'mirror-battle'});};
 const r=await authorizeChapterThreeGm633({code,serverUrl:SERVER_URL,fetchImpl});assert.deepEqual(r,{ok:true,scenario:'mirror-battle'});assert.equal(calls.length,2);
 assert.equal(calls[0].url,SERVER_URL+'/chapter-three/gm-auth');assert.equal(calls[1].url,SERVER_URL+'/chapter-three/gm-preview');
 assert.deepEqual(JSON.parse(calls[0].options.body),{code});assert.deepEqual(JSON.parse(calls[1].options.body),{token});
 for(const c of calls){assert.equal(c.options.method,'POST');assert.equal(c.options.credentials,'omit');assert.equal(c.options.cache,'no-store');assert.equal(c.options.redirect,'error');assert.equal(c.options.referrerPolicy,'no-referrer');assert.equal(c.url.includes(code),false);}
});
test('bad credentials, stale servers, rate limits and wrong scenarios fail closed',async()=>{
 let n=0;const invalid=await authorizeChapterThreeGm633({code:'short',serverUrl:SERVER_URL,fetchImpl:async()=>{n++;}});assert.equal(invalid.reason,'invalid');assert.equal(n,0);
 for(const [status,reason] of [[401,'denied'],[429,'limited'],[503,'unavailable'],[403,'unavailable']]){
  const r=await authorizeChapterThreeGm633({code,serverUrl:SERVER_URL,fetchImpl:async()=>reply(status,{ok:false})});assert.equal(r.ok,false);assert.equal(r.reason,reason);
 }
 assert.equal((await authorizeChapterThreeGm633({code,serverUrl:'http://example.test',fetchImpl:async()=>{n++;}})).ok,false);
 assert.equal((await authorizeChapterThreeGm633({code,serverUrl:SERVER_URL,fetchImpl:async()=>({status:200,json:async()=>{throw Error('old HTML');}})})).ok,false);
 let i=0;assert.equal((await authorizeChapterThreeGm633({code,serverUrl:SERVER_URL,fetchImpl:async()=>++i===1?reply(200,{ok:true,token}):reply(200,{ok:true,scope:'wrong',scenario:'mirror-battle'})})).ok,false);
});
test('preview preparation clones the full save, uses existing monsters only, and keeps real state untouched',()=>{
 const source=state(),before=structuredClone(source),r=prepareChapterThreePreview633(source,{statsFor,mpFor});
 assert.equal(r.ok,true);assert.equal(r.opponent.party.length,2);assert.equal(r.opponent.party[0].speciesId,'slime');assert.equal(r.opponent.party[0].duel.stats.atk,22);
 assert.equal(r.state.settings.autoBattle,false);assert.equal(r.state.settings.exploreAutoMode,'off');
 r.state.monsters[0].currentHp=0;r.state.player.gold+=10;r.state.inventory.potions=0;r.state.equipment.length=0;
 assert.deepEqual(source,before);
 assert.equal(prepareChapterThreePreview633({...source,activeBattle:{}},{statsFor,mpFor}).ok,false);
 assert.equal(prepareChapterThreePreview633({...source,player:{inRun:true}},{statsFor,mpFor}).ok,false);
 assert.equal(prepareChapterThreePreview633({...source,party:[]},{statsFor,mpFor}).ok,false);
});
function fakeForm(s,authorize,launch){
 const input={value:code},button={disabled:false},status={textContent:''};let submit;
 const form={isConnected:true,querySelector:sel=>({'[data-ch3-gm-code]':input,'[data-ch3-gm-submit]':button,'[data-ch3-gm-status]':status})[sel],addEventListener:(type,fn)=>{assert.equal(type,'submit');submit=fn;}};
 const modal={isConnected:true,querySelector:()=>form};
 bindChapterThreeGm633(modal,{getState:()=>s,canLaunch:()=>true,serverUrl:SERVER_URL,authorize,launch});
 return {form,modal,input,button,status,submit:()=>submit({preventDefault(){}})};
}
test('closing the form during authorization, changing progression, or wrong code never launches',async()=>{
 for(const kind of ['close','locked','denied','success']){
  const s=state();let finish,launches=0;const f=fakeForm(s,()=>new Promise(r=>finish=r),async()=>{launches++;return{ok:true};});
  const pending=f.submit();assert.equal(f.input.value,'');assert.equal(f.button.disabled,true);
  if(kind==='close'){f.form.isConnected=false;f.modal.isConnected=false;}if(kind==='locked')s.primordial422.endingRead=false;
  finish(kind==='denied'?{ok:false,message:'denied'}:{ok:true,scenario:'mirror-battle'});await pending;
  assert.equal(launches,kind==='success'?1:0);
  if(kind!=='close')assert.equal(f.button.disabled,false);
 }
});
test('production entry uses the fixed server and existing practice iframe; save schema stays 84',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),main=read('src/main.js'),config=read('src/core/config.js');
 assert.match(main,/serverUrl:DEFAULT_ONLINE_SERVER_URL,launch:async scenario/);
 assert.match(main,/openPracticeFrame450\(\{state:prepared\.state,opponent:prepared\.opponent/);
 assert.match(config,/SAVE_SCHEMA_VERSION=84/);assert.equal(config.match(/export const APP_VERSION="([^"]+)"/)?.[1],read("index.html").match(/^\s*const ASSET_VERSION = "([^"]+)"/m)?.[1]);
 const old=JSON.parse(read('world-raid-offline632-assets.json')),next=JSON.parse(read('world-raid-offline633-assets.json'));assert.deepEqual(next,[...old,'./src/chapterThree/ChapterThreeGm633.js']);
});

test('Build633 notice is restricted to complete Chapter II saves and respects unread history',async()=>{
 const {activeNoticeDefinitions,unreadNoticeIds,markAllNoticesRead,markNoticeRead}=await import('../src/core/NoticeSystem.js');
 const s=state(false),id='build633-chapter-three-gm-preview';
 assert.equal(activeNoticeDefinitions(s).some(n=>n.id===id),false);
 markAllNoticesRead(s);assert.equal(s.notices.readIds.includes(id),false);
 markNoticeRead(s,id);assert.equal(s.notices.readIds.includes(id),false);
 s.primordial422.endingRead=true;
 assert.ok(activeNoticeDefinitions(s).some(n=>n.id===id));assert.equal(unreadNoticeIds(s).includes(id),true);
 markNoticeRead(s,id);assert.equal(unreadNoticeIds(s).includes(id),false);
});

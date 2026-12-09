import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT,HERO_NAMES,HERO_QUOTES,heroBattle,loadProduction,renderBattle} from '../tools/build629/fixture.mjs';

const api=await loadProduction(),baseline=await loadProduction({baseline:true});
const {campaignHeroBattleHeaderModel629:model,CampaignHeroBattleHeader629:header}=api.header;
const copy=value=>JSON.parse(JSON.stringify(value));
const button=(html,id)=>html.match(new RegExp('<button\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?</button>'))?.[0];
const text=(html)=>html.replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');

for(const [heroId,name]of Object.entries(HERO_NAMES)){
 test(`${name}: correct identity, original speech, and existing idle portrait`,async()=>{
  const battle=heroBattle(heroId),before=copy(battle),data=model(battle),markup=renderBattle(api,battle);
  assert.equal(data.heroId,heroId);assert.equal(data.name,name);
  assert.equal(data.quote,'「'+HERO_QUOTES[heroId]+'」');
  assert.equal(data.persistenceNote,'与えた傷は永久保存');
  assert.equal(data.spriteUrl,api.sprites.monsterSpriteUrl(heroId,'idle'));
  assert.match(data.spriteUrl,new RegExp('assets/monsters/'+heroId+'/idle1\\.png'));
  const bytes=await fs.readFile(path.join(ROOT,data.spriteUrl.replace(/^\.\//,'').split('?')[0]));
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  assert.equal((markup.match(/data-campaign-hero629=/g)??[]).length,1);
  assert.ok(!markup.includes('class="special-battle-strip campaignHero"'),'Old duplicate hero banner is removed');
  assert.equal(text(markup).split(HERO_QUOTES[heroId]).length-1,1,'Speech is not duplicated');
  assert.equal(text(markup).split('与えた傷は永久保存').length-1,1,'Retention note appears once');
  assert.deepEqual(battle,before,'Rendering must not mutate the active battle');
 });
}

test('only the final authored retention suffix is separated; internal slashes and quote marks stay intact',()=>{
 const quote='「情報 / 勝ち筋 / 与えた傷は永久保存、どれも忘れない。『いこうぜ！』」';
 const data=model(heroBattle('myth_rion',{specialSubtitle:quote+' / 与えた傷は永久保存'}));
 assert.equal(data.quote,quote);assert.equal(data.persistenceNote,'与えた傷は永久保存');
 const withoutSuffix=model(heroBattle('myth_rion',{specialSubtitle:quote}));
 assert.equal(withoutSuffix.quote,quote);assert.equal(withoutSuffix.persistenceNote,'');
});

test('the approved second-encounter より quote is preserved verbatim',()=>{
 const quote='「ディフィカルト。でも、難しい方がおもしろいやろ。」';
 const battle=heroBattle('myth_yori',{specialSubtitle:quote+' / 与えた傷は永久保存'});
 assert.equal(model(battle).quote,quote);
 assert.equal(model(battle).persistenceNote,'与えた傷は永久保存');
 assert.equal(text(header(battle)).split(quote).length-1,1);
});

test('retained save identity can be obtained from the encounter enemy when the battle field is absent',()=>{
 for(const heroId of Object.keys(HERO_NAMES)){
  const battle=heroBattle(heroId);delete battle.campaignHeroId;
  assert.equal(model(battle).heroId,heroId);
 }
});

test('dynamic subtitle HTML is displayed as text and cannot introduce elements or handlers',()=>{
 const injection='「<img src=x onerror="globalThis.headerInjection=1"> & <script>alert(1)</script>」';
 const markup=header(heroBattle('myth_rion',{specialSubtitle:injection+' / 与えた傷は永久保存'}));
 assert.ok(markup.includes('&lt;img'),'HTML text is escaped');
 assert.ok(markup.includes('&amp;'),'Ampersands are escaped');
 assert.ok(!/<img\b[^>]*\bonerror\s*=/.test(markup),'Speech cannot become an image handler');
 assert.ok(!/<script\b/i.test(markup),'Speech cannot become a script');
 assert.ok(text(markup).includes(injection),'Visible speech is preserved');
});

test('all auto, speed and retreat controls keep their existing IDs and pending semantics',()=>{
 for(const auto of [false,true])for(const escapePending of [false,true])for(const speed of [.5,1,2,4]){
  const battle=heroBattle('myth_rion',{auto,escapePending}),settings={battleSpeed:speed};
  const updated=renderBattle(api,battle,settings),old=renderBattle(baseline,battle,settings);
  for(const id of ['toggleBattleAuto','battleSpeed','escapeBattle']){
   assert.equal((updated.match(new RegExp('id="'+id+'"','g'))??[]).length,1,id+' exists once');
   assert.equal(button(updated,id),button(old,id),id+' keeps the existing control contract');
  }
 }
});

for(const type of [undefined,'campaignFinal','royalSolo434','mother422','chapterTwo','emergency','team','gauntlet','floorBoss']){
 test(`unrelated battle ${type??'ordinary'} renders exactly as Build628`,()=>{
  const battle=heroBattle('myth_rion',{specialBattle:Boolean(type),specialBattleType:type,specialTitle:type?'Fixture '+type:null,specialSubtitle:'Existing battle guidance',campaignHeroId:null});
  const input=copy(battle);
  assert.equal(renderBattle(api,battle),renderBattle(baseline,input));
 });
}

test('online battles retain their separate synchronization, speed, and exit controls',()=>{
 for(const mode of ['explore','raid','team'])for(const autoAvailable of [false,true]){
  const battle=heroBattle('myth_rion',{onlineMode:mode,onlineAutoAvailable:autoAvailable,worldRaid428:mode==='raid',speed:mode==='raid'?16:2});
  assert.equal(renderBattle(api,battle),renderBattle(baseline,copy(battle)));
 }
});

test('long unbroken speech and a large round count remain complete in the returned markup',()=>{
 const quote='「'+('次の勝利へ').repeat(48)+'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789」';
 const battle=heroBattle('myth_rion',{specialSubtitle:quote+' / 与えた傷は永久保存',turn:1000000});
 const data=model(battle),markup=header(battle);
 assert.equal(data.quote,quote);assert.ok(text(markup).includes(quote));
 assert.ok(text(markup).replaceAll(',','').includes('1000000'));
});
